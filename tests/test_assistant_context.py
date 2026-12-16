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
        self.queries = []

    async def query_raw(self, query, *params):
        self.query = query
        self.params = params
        self.queries.append((query, params))
        if '"booglyWorkspaceContextConsent" AS enabled' in query:
            return [{"enabled": True}]
        if '"booglyContextConsent" = TRUE' in query:
            return self.rows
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
        self.assertTrue(any('"booglyContextConsent" = TRUE' in query for query, _ in database.queries))

    async def test_empty_saved_profile_returns_no_context(self):
        database = FakeDatabase([{"careerSummary": None, "skills": "  "}])

        context = await load_boogly_career_context(database, "user-123")

        self.assertIsNone(context)



class FakeWorkspaceDatabase:
    def __init__(self, workspace_consent=True, career_consent=True, profile=None, applications=None, roadmaps=None, application_summary=None):
        self.workspace_consent = workspace_consent
        self.career_consent = career_consent
        self.profile = profile or []
        self.applications = applications or []
        self.roadmaps = roadmaps or []
        self.application_summary = application_summary
        self.queries = []

    async def query_raw(self, query, *params):
        self.queries.append((query, params))
        if '"booglyWorkspaceContextConsent" AS enabled' in query:
            return [{"enabled": self.workspace_consent}]
        if '"booglyContextConsent" = TRUE' in query:
            return self.profile if self.career_consent else []
        if 'FROM "User"' in query:
            return self.profile
        if 'COUNT(*) FILTER' in query:
            return self.application_summary or [{
                "totalApplications": len(self.applications),
                "saved": 0, "applied": len(self.applications),
                "phoneScreen": 0, "interviewing": 0, "offered": 0,
                "rejected": 0, "withdrawn": 0, "followUpsDue": 0,
            }]
        if 'COUNT(*) FILTER' in query:
            return self.application_summary or [{
                "totalApplications": len(self.applications),
                "saved": 0, "applied": len(self.applications),
                "phoneScreen": 0, "interviewing": 0, "offered": 0,
                "rejected": 0, "withdrawn": 0, "followUpsDue": 0,
            }]
        if 'FROM "Application"' in query:
            return self.applications
        if 'FROM "Roadmap" roadmap' in query:
            return self.roadmaps
        raise AssertionError("Unexpected query")


class AssistantWorkspaceContextTests(unittest.IsolatedAsyncioTestCase):
    async def test_disabled_consent_stops_before_workspace_queries(self):
        database = FakeWorkspaceDatabase(workspace_consent=False, career_consent=False)

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIsNone(context)
        self.assertFalse(any('FROM "Application"' in query for query, _ in database.queries))
        self.assertFalse(any('FROM "Roadmap" roadmap' in query for query, _ in database.queries))
        self.assertIn('"booglyWorkspaceContextConsent" AS enabled', database.queries[0][0])

    async def test_workspace_permission_off_keeps_profile_permission_separate(self):
        database = FakeWorkspaceDatabase(
            workspace_consent=False,
            career_consent=True,
            profile=[{"skills": "C#, SQL"}],
        )

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIn("C#, SQL", context)
        self.assertFalse(any('FROM "Application"' in query for query, _ in database.queries))
        self.assertFalse(any('FROM "Roadmap" roadmap' in query for query, _ in database.queries))

    async def test_large_workspace_context_is_bounded_and_keeps_useful_records(self):
        long_text = "X" * 2000
        applications = [
            {
                "company": f"Company {index}",
                "position": "Junior Developer",
                "status": "APPLIED",
                "createdAt": "2026-12-01",
                "followUpAt": None,
                "nextAction": long_text,
                "fitAssessment": {
                    "roleTitle": "Junior Developer",
                    "assessment": long_text,
                    "strengths": [long_text] * 8,
                    "gaps": [long_text] * 8,
                },
            }
            for index in range(12)
        ]
        roadmaps = [
            {
                "roadmapId": f"roadmap-{index // 24}",
                "roadmapTitle": f"Roadmap {index // 24}",
                "readinessScore": 50,
                "projectTitle": f"Project {index // 6}",
                "projectDescription": long_text,
                "projectLevel": "Intermediate",
                "taskLabel": long_text,
                "taskCompleted": False,
            }
            for index in range(80)
        ]
        database = FakeWorkspaceDatabase(
            workspace_consent=True,
            career_consent=True,
            profile=[{"careerSummary": long_text, "skills": long_text}],
            applications=applications,
            roadmaps=roadmaps,
        )

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIsNotNone(context)
        self.assertLessEqual(len(context), 14000)
        self.assertIn("Company 0", context)
        self.assertIn("Roadmap 0", context)
        self.assertNotIn("X" * 1000, context)

    async def test_workspace_context_remains_empty_when_both_permissions_have_no_data(self):
        database = FakeWorkspaceDatabase(
            workspace_consent=True,
            career_consent=False,
        )

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIsNone(context)

    async def test_workspace_context_includes_application_fit_and_learning_progress(self):
        database = FakeWorkspaceDatabase(
            workspace_consent=True,
            career_consent=True,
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


    async def test_workspace_context_includes_user_scoped_aggregate_application_pipeline(self):
        database = FakeWorkspaceDatabase(
            workspace_consent=True,
            career_consent=False,
            application_summary=[{
                "totalApplications": 15,
                "saved": 2,
                "applied": 8,
                "phoneScreen": 1,
                "interviewing": 2,
                "offered": 1,
                "rejected": 1,
                "withdrawn": 0,
                "followUpsDue": 3,
            }],
        )

        context = await load_boogly_workspace_context(database, "user-123")

        self.assertIn('"totalApplications": 15', context)
        self.assertIn('"applied": 8', context)
        self.assertIn('"interviewing": 2', context)
        self.assertIn('"followUpsDue": 3', context)
        overview_query = next(query for query, _ in database.queries if 'COUNT(*) FILTER' in query)
        self.assertIn('WHERE "userId" = $1', overview_query)
        self.assertIn('"followUpAt" <= CURRENT_DATE', overview_query)
        self.assertEqual(
            next(params for query, params in database.queries if 'COUNT(*) FILTER' in query),
            ("user-123",),
        )


if __name__ == "__main__":
    unittest.main()
