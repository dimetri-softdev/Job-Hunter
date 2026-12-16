import unittest

from api.services.assistant_context import load_boogly_career_context


class FakeDatabase:
    def __init__(self, rows):
        self.rows = rows
        self.query = None
        self.params = None

    async def query_raw(self, query, *params):
        self.query = query
        self.params = params
        return self.rows


class AssistantContextTests(unittest.IsolatedAsyncioTestCase):
    async def test_profile_is_loaded_only_with_persisted_consent_predicate(self):
        database = FakeDatabase(
            [
                {
                    "careerSummary": "Entry-level developer",
                    "skills": "C#, SQL",
                    "workHistory": None,
                    "education": "Diploma in IT",
                    "accomplishments": "",
                    "experienceLevel": "Student",
                    "targetRoles": "Junior .NET Developer",
                    "preferredLocation": "Gqeberha",
                    "workArrangement": "Hybrid",
                }
            ]
        )

        context = await load_boogly_career_context(database, "user-123")

        self.assertIn('"booglyContextConsent" = TRUE', database.query)
        self.assertEqual(database.params, ("user-123",))
        self.assertIn('"skills": "C#, SQL"', context)
        self.assertNotIn("workHistory", context)
        self.assertNotIn("accomplishments", context)

    async def test_disabled_consent_returns_no_context(self):
        database = FakeDatabase([])

        context = await load_boogly_career_context(database, "user-123")

        self.assertIsNone(context)
        self.assertIn('"booglyContextConsent" = TRUE', database.query)

    async def test_empty_saved_profile_returns_no_context(self):
        database = FakeDatabase([{"careerSummary": None, "skills": "  "}])

        context = await load_boogly_career_context(database, "user-123")

        self.assertIsNone(context)


if __name__ == "__main__":
    unittest.main()
