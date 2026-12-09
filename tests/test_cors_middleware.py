import ast
import unittest
import sys
import types
from decimal import Decimal
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException
from fastapi.testclient import TestClient
from fastapi.routing import APIRoute

from api.routes.payfast import PayFastSettings, create_payfast_router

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

    def test_unexpected_exception_returns_safe_server_error(self):
        def raise_unexpected_error():
            raise RuntimeError("database password must not be exposed")

        main.app.add_api_route(
            "/__test/unexpected-error",
            raise_unexpected_error,
            methods=["GET"],
        )
        with patch.object(main.logger, "exception") as log_exception:
            response = TestClient(
                main.app,
                raise_server_exceptions=False,
            ).get("/__test/unexpected-error")

        self.assertEqual(response.status_code, 500)
        self.assertEqual(
            response.json(),
            {"detail": "An unexpected server error occurred. Please try again later."},
        )
        self.assertNotIn("database password", response.text)
        log_exception.assert_called_once()

    def test_payfast_router_attaches_rate_limit_to_customer_billing_actions(self):
        async def fake_current_user():
            return "test-user"

        async def fake_rate_limit():
            return None

        router = create_payfast_router(
            db=object(),
            get_current_user=fake_current_user,
            settings=PayFastSettings(
                mode="sandbox",
                merchant_id=None,
                merchant_key=None,
                passphrase=None,
                return_url=None,
                cancel_url=None,
                notify_url=None,
            ),
            prices={"starter": {"monthly": Decimal("29"), "yearly": Decimal("290")}},
            rate_limit_dependency=fake_rate_limit,
        )

        expected = {
            ("/api/v1/billing/checkout", "POST"),
            ("/api/v1/billing/payfast/change", "POST"),
            ("/api/v1/billing/payfast/change", "DELETE"),
            ("/api/v1/billing/payfast/cancel", "POST"),
            ("/api/v1/billing/payfast/cancel", "DELETE"),
        }
        found = set()

        for route in router.routes:
            if not isinstance(route, APIRoute):
                continue
            for method in (route.methods or set()) & {"POST", "DELETE"}:
                key = (route.path, method)
                if key in expected:
                    dependency_calls = {
                        dependency.call for dependency in route.dependant.dependencies
                    }
                    self.assertIn(fake_rate_limit, dependency_calls)
                    found.add(key)
                if route.path == "/api/v1/billing/payfast/itn":
                    dependency_calls = {
                        dependency.call for dependency in route.dependant.dependencies
                    }
                    self.assertNotIn(fake_rate_limit, dependency_calls)

        self.assertEqual(found, expected)

    def test_main_registers_payfast_router_with_billing_rate_limit(self):
        source = Path(main.__file__).read_text(encoding="utf-8")
        syntax_tree = ast.parse(source)
        calls = [
            node
            for node in ast.walk(syntax_tree)
            if isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "create_payfast_router"
        ]

        self.assertEqual(len(calls), 1)
        registration = calls[0]
        self.assertTrue(
            any(
                isinstance(argument, ast.Name)
                and argument.id == "enforce_billing_rate_limit"
                for argument in registration.args
            )
            or any(
                keyword.arg == "rate_limit_dependency"
                and isinstance(keyword.value, ast.Name)
                and keyword.value.id == "enforce_billing_rate_limit"
                for keyword in registration.keywords
            ),
            "PayFast router must receive enforce_billing_rate_limit.",
        )


if __name__ == "__main__":
    unittest.main()
