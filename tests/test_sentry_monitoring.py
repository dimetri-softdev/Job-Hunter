import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

import main


class SentryMonitoringTests(unittest.TestCase):
    def test_unhandled_exception_is_reported_and_safe_response_is_preserved(self):
        def raise_unexpected_error():
            raise RuntimeError("sensitive internal detail")

        main.app.add_api_route(
            "/__test/sentry-error",
            raise_unexpected_error,
            methods=["GET"],
        )

        with (
            patch.object(main.sentry_sdk, "capture_exception") as capture_exception,
            patch.object(main.logger, "exception"),
        ):
            response = TestClient(
                main.app,
                raise_server_exceptions=False,
            ).get("/__test/sentry-error")

        self.assertEqual(response.status_code, 500)
        self.assertEqual(
            response.json(),
            {
                "detail": (
                    "An unexpected server error occurred. "
                    "Please try again later."
                )
            },
        )
        self.assertNotIn("sensitive internal detail", response.text)
        capture_exception.assert_called_once()
        self.assertIsInstance(capture_exception.call_args.args[0], RuntimeError)

    def test_event_scrubber_removes_personal_and_request_data(self):
        event = {
            "user": {"id": "private-user-id", "email": "person@example.com"},
            "request": {
                "url": "https://api.example.com/private?token=secret#fragment",
                "headers": {"authorization": "Bearer secret"},
                "cookies": {"session": "secret"},
                "data": {"resume": "private CV content"},
                "query_string": "token=secret",
                "env": {"PRIVATE_SETTING": "secret"},
                "method": "POST",
            },
        }

        scrubbed = main._scrub_sentry_event(event, {})

        self.assertNotIn("user", scrubbed)
        self.assertEqual(
            scrubbed["request"],
            {
                "url": "https://api.example.com/private",
                "method": "POST",
            },
        )


if __name__ == "__main__":
    unittest.main()
