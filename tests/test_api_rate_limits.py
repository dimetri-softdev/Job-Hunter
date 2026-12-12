import asyncio
import re
import unittest
from datetime import datetime, timezone
from unittest.mock import patch

from fastapi import HTTPException

import main


class RateLimitDatabase:
    def __init__(self):
        self.buckets = {}
        self.cleanup_calls = []

    async def query_raw(self, query, *values):
        self.assert_atomic_query(query)
        _, scope, key_hash, window_start, _expires_at, limit = values
        key = (scope, key_hash, window_start)
        current = self.buckets.get(key, 0)
        if current >= limit:
            return []
        self.buckets[key] = current + 1
        return [{"requestCount": current + 1}]

    async def execute_raw(self, query, *values):
        self.cleanup_calls.append((query, values))

    @staticmethod
    def assert_atomic_query(query):
        if "ON CONFLICT" not in query or "RETURNING" not in query:
            raise AssertionError("Rate limit must use one atomic PostgreSQL upsert.")
        if "$4::TIMESTAMP(3)" not in query or "$5::TIMESTAMP(3)" not in query:
            raise AssertionError("Rate-limit datetime parameters must be explicitly cast to PostgreSQL timestamps.")


class FrozenDateTime(datetime):
    @classmethod
    def now(cls, tz=None):
        return cls(2026, 12, 8, 12, 0, 20, tzinfo=tz)


class ApiRateLimitTests(unittest.TestCase):
    def setUp(self):
        self.database = RateLimitDatabase()
        self.db_patch = patch.object(main, "db", self.database)
        self.db_patch.start()
        self.addCleanup(self.db_patch.stop)
        self.counter_patch = patch.object(main, "RATE_LIMIT_CLEANUP_COUNTER", 0)
        self.counter_patch.start()
        self.addCleanup(self.counter_patch.stop)

    def test_allows_requests_until_limit_is_reached(self):
        async def run():
            await main.enforce_api_rate_limit("test", "user-123", 2, 60)
            await main.enforce_api_rate_limit("test", "user-123", 2, 60)
            with self.assertRaises(HTTPException) as raised:
                await main.enforce_api_rate_limit("test", "user-123", 2, 60)
            return raised.exception

        error = asyncio.run(run())

        self.assertEqual(error.status_code, 429)
        self.assertIn("Retry-After", error.headers)
        self.assertGreaterEqual(int(error.headers["Retry-After"]), 1)

    def test_scopes_and_keys_have_independent_counters(self):
        async def run():
            await main.enforce_api_rate_limit("ai", "same-user", 1, 60)
            await main.enforce_api_rate_limit("feedback", "same-user", 1, 60)
            await main.enforce_api_rate_limit("ai", "different-user", 1, 60)

        asyncio.run(run())
        self.assertEqual(len(self.database.buckets), 3)

    def test_raw_user_identifiers_are_not_stored_as_rate_limit_keys(self):
        asyncio.run(main.enforce_api_rate_limit("ai", "sensitive-user-id", 1, 60))

        stored_key_hash = next(iter(self.database.buckets))[1]
        self.assertEqual(len(stored_key_hash), 64)
        self.assertRegex(stored_key_hash, re.compile(r"^[0-9a-f]{64}$"))
        self.assertNotIn("sensitive-user-id", stored_key_hash)

    def test_counter_uses_a_fixed_utc_window(self):
        with patch.object(main, "datetime", FrozenDateTime):
            asyncio.run(main.enforce_api_rate_limit("ai", "user-1", 2, 60))

        bucket_start = next(iter(self.database.buckets))[2]
        self.assertEqual(bucket_start, datetime(2026, 12, 8, 12, 0, 0))


if __name__ == "__main__":
    unittest.main()
