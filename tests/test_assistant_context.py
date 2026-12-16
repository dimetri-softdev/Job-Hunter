import unittest

from api.services.assistant_context import (
    load_boogly_career_context,
    load_boogly_context_for_mode,
    load_boogly_workspace_context,
)


class FakeDatabase:
    def __init__(self, rows):
        self.rows = rows
        self.query = None
        self.params = None

    async def query_raw(self, query, *params):
        self.query = query
        self.params = params
        if '"booglyContextConsent" AS enabled' in query:
            return [{"enabled": True}]
        if 'FROM "Application"' in query or 'FROM "Roadmap" roadmap' in query:
            return []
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

    async def test_product_mode_never_queries_saved_career_profile(self):
        database = FakeDatabase([])

        context = await load_boogly_context_for_mode(database, "user-123", "product")

        self.assertIsNone(context)
        self.assertIsNone(database.query)

    async def test_career_mode_loads_saved_profile(self):
        database = FakeDatabase([{"skills": "C#, SQL"}])

        context = await load_boogly_context_for_mode(database, "user-123", "career")

        self.assertIn("C#, SQL", context)
        self.assertIn('"booglyContextConsent" = TRUE', database.query)

    async def test_empty_saved_profile_returns_no_context(self):
        database = FakeDatabase([{"careerSummary": None, "skills": "  "}])

        context = await load_boogly_career_context(database, "user-123")

        self.assertIsNone(context)


if __name__ == "__main__":
    unittest.main()



class FakeWorkspaceDatabase:
    def __init__(self, consent=True, profile=None, applications=None, roadmaps=None):
        self.consent = consent
        self.profile = profile or []
        self.applications = applications or []
        self.roadmaps = roadmaps or []
        self.queries = []

    async def query_raw(self, query, *params):
        self.queries.append((query, params))
        if '"booglyContextConsent" AS enabled' in query:
            return [{"enabled": self.consent}]
        if 'FROM "User"' in query:
            return self.profile
        if 'FROM "Application"' in query:
            return self.applications
        if 'FROM "Roadmap" roadmap' in query:
            return self.roadmaps
        raise AssertionError("Unexpected query")


class AssistantWorkspaceContextTests(unittest.IsolatedAsyncioTestCase):
    async def test_disabled_consent_stops_before_workspace_queries(self):
        database = FakeWorkspaceDatabase(consent=False)

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIsNone(context)
        self.assertEqual(len(database.queries), 1)
        self.assertIn('"booglyContextConsent" AS enabled', database.queries[0][0])

    async def test_workspace_context_includes_application_fit_and_learning_progress(self):
        database = FakeWorkspaceDatabase(
            consent=True,
            profile=[{"skills": "C#, SQL"}],
            applications=[
                {
                    "company": "Example Ltd",
                    "position": "Junior Developer",
                    "status": "INTERVIEW",
                    "createdAt": "2026-12-01",
                    "followUpAt": "2026-12-20",
                    "nextAction": "Prepare technical examples",
                    "fitAssessment": {
                        "roleTitle": "Junior Developer",
                        "assessment": "Good match",
                        "strengths": ["C#"],
                        "gaps": ["Testing"],
                        "sourceDescription": "Do not include full job text",
                    },
                    "notes": "Private note must not be selected",
                    "contactEmail": "private@example.com",
                }
            ],
            roadmaps=[
                {
                    "roadmapId": "roadmap-1",
                    "roadmapTitle": "Junior .NET Developer",
                    "readinessScore": 65,
                    "projectTitle": "Task API",
                    "projectDescription": "Build a secure API",
                    "projectLevel": "Intermediate",
                    "taskLabel": "Add authentication",
                    "taskCompleted": True,
                }
            ],
        )

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIn("Example Ltd", context)
        self.assertIn("Good match", context)
        self.assertIn("Testing", context)
        self.assertIn("Junior .NET Developer", context)
        self.assertIn("Add authentication", context)
        self.assertIn("C#, SQL", context)
        self.assertNotIn("sourceDescription", context)
        self.assertNotIn("Private note", context)
        self.assertNotIn("private@example.com", context)
        application_query = next(query for query, _ in database.queries if 'FROM "Application"' in query)
        roadmap_query = next(query for query, _ in database.queries if 'FROM "Roadmap" roadmap' in query)
        self.assertIn('"userId" = $1', application_query)
        self.assertIn('"userId" = $1', roadmap_query)
        self.assertNotIn('"notes"', application_query)
        self.assertNotIn('"contactEmail"', application_query)
        self.assertNotIn('"proofNotes"', roadmap_query)
