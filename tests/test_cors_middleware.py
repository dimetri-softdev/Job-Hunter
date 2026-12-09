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

        def iter_api_routes(routes):
            for route in routes:
                if isinstance(route, APIRoute):
                    yield route
                    continue

                # Newer FastAPI versions may keep included routers nested
                # instead of flattening every APIRoute onto app.routes.
                nested_routes = getattr(route, "routes", None)
                if nested_routes:
                    yield from iter_api_routes(nested_routes)

                nested_router = getattr(route, "router", None)
                nested_router_routes = getattr(nested_router, "routes", None)
                if nested_router_routes:
                    yield from iter_api_routes(nested_router_routes)

        api_routes = list(iter_api_routes(main.app.routes))

        for route in api_routes:
            route_methods = route.methods or set()
            matching_methods = route_methods & {"POST", "DELETE"}
            for method in matching_methods:
                route_key = (route.path, method)
                if route_key in rate_limited_routes:
                    dependency_calls = {
                        dependency.call for dependency in route.dependant.dependencies
                    }
                    self.assertIn(main.enforce_billing_rate_limit, dependency_calls)
                    discovered_routes.add(route_key)

        self.assertEqual(discovered_routes, rate_limited_routes)

        for route in api_routes:
            if route.path in {
                "/api/v1/billing/payfast/itn",
                "/api/v1/internal/payfast/cancellations/process",
            }:
                dependency_calls = {
                    dependency.call for dependency in route.dependant.dependencies
                }
                self.assertNotIn(main.enforce_billing_rate_limit, dependency_calls)


if __name__ == "__main__":
    unittest.main()
