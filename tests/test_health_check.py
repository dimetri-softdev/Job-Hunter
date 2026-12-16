import asyncio
import json
import unittest
from unittest.mock import patch

import main


class HealthyDatabase:
    def __init__(self):
        self.queries = []

    async def query_raw(self, query):
        self.queries.append(query)
        return [{"result": 1}]


class UnavailableDatabase:
    async def query_raw(self, query):
        raise RuntimeError("database connection failed")


class HealthCheckTests(unittest.TestCase):
    def test_boogly_core_prompt_is_imported_for_signed_in_chat(self):
        self.assertIn("You are Boogly, BOOGLE's AI career co-pilot", main.BOOGLY_CORE_PROMPT)

    def test_reports_ready_when_database_query_succeeds(self):
        database = HealthyDatabase()

        with patch.object(main, "db", database):
            result = asyncio.run(main.health_check())

        self.assertEqual(result, {"status": "ok"})
        self.assertEqual(
            database.queries,
            [
                'SELECT "booglyContextConsent", "booglyWorkspaceContextConsent" '
                'FROM "User" LIMIT 0'
            ],
        )

    def test_reports_unavailable_without_exposing_database_error(self):
        with (
            patch.object(main, "db", UnavailableDatabase()),
            patch.object(main.logger, "exception") as log_exception,
        ):
            result = asyncio.run(main.health_check())

        self.assertEqual(result.status_code, 503)
        self.assertEqual(
            json.loads(result.body),
            {"status": "unavailable"},
        )
        log_exception.assert_called_once()

    def test_health_route_is_not_in_openapi_schema(self):
        health_routes = [
            route for route in main.app.routes
            if getattr(route, "path", None) == "/health"
        ]

        self.assertEqual(len(health_routes), 1)
        self.assertEqual(health_routes[0].methods, {"GET"})
        self.assertFalse(health_routes[0].include_in_schema)



class MissingAssistantSchemaDatabase:
    async def query_raw(self, query):
        raise RuntimeError('column "booglyWorkspaceContextConsent" does not exist')


class HealthSchemaReadinessTests(unittest.TestCase):
    def test_reports_unavailable_when_required_boogly_columns_are_missing(self):
        with (
            patch.object(main, "db", MissingAssistantSchemaDatabase()),
            patch.object(main.logger, "exception") as log_exception,
        ):
            result = asyncio.run(main.health_check())

        self.assertEqual(result.status_code, 503)
        self.assertEqual(json.loads(result.body), {"status": "unavailable"})
        log_exception.assert_called_once()


if __name__ == "__main__":
    unittest.main()
