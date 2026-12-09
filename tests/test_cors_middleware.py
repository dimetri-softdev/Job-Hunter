import unittest
import sys
import types
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from fastapi.testclient import TestClient
from fastapi.routing import APIRoute

if "main" in sys.modules:
    import main
else:
    prisma_stub = types.ModuleType("prisma")
    prisma_stub.Prisma = type("Prisma", (), {})
    with patch.dict(sys.modules, {"prisma": prisma_stub}):
        import main


class CorsMiddlewareTests(unittest.TestCase):
    def test_cors_headers_are_added_to_early_write_auth_errors(self):
        frontend_origin = "https://job-hunter-nmln.onrender.com"
        with patch.object(
            main, "billing_is_enabled", AsyncMock(return_value=True)
        ), patch.object(
            main,
            "get_current_user",
            AsyncMock(
                side_effect=HTTPException(
                    status_code=401,
                    detail="Authentication required.",
                )
            ),
        ):
            response = TestClient(main.app).post(
                "/api/v1/applications/match",
                headers={"Origin": frontend_origin},
            )

        self.assertEqual(response.status_code, 401)
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            frontend_origin,
        )

    def test_payfast_account_actions_use_shared_rate_limit_dependency(self):
        rate_limited_routes = {
            ("/api/v1/billing/checkout", "POST"),
            ("/api/v1/billing/payfast/change", "POST"),
            ("/api/v1/billing/payfast/change", "DELETE"),
            ("/api/v1/billing/payfast/cancel", "POST"),
            ("/api/v1/billing/payfast/cancel", "DELETE"),
        }
        discovered_routes = set()

        for route in main.app.routes:
            if not isinstance(route, APIRoute):
                continue

            route_methods = route.methods or set()
            route_key = (route.path, next(iter(route_methods & {"POST", "DELETE"}), None))
            if route_key in rate_limited_routes:
                dependency_calls = {
                    dependency.call for dependency in route.dependant.dependencies
                }
                self.assertIn(main.enforce_billing_rate_limit, dependency_calls)
                discovered_routes.add(route_key)

        self.assertEqual(discovered_routes, rate_limited_routes)

        for route in main.app.routes:
            if isinstance(route, APIRoute) and route.path in {
                "/api/v1/billing/payfast/itn",
                "/api/v1/internal/payfast/cancellations/process",
            }:
                dependency_calls = {
                    dependency.call for dependency in route.dependant.dependencies
                }
                self.assertNotIn(main.enforce_billing_rate_limit, dependency_calls)


if __name__ == "__main__":
    unittest.main()
