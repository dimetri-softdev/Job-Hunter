import unittest

from api.schemas.assistant import AssistantChatRequest, PublicAssistantRequest
from api.services.assistant_product import (
    ASSISTANT_PRODUCT_GUIDE,
    BOOGLY_CORE_PROMPT,
    INTERVIEW_FEEDBACK_COACHING_GUIDE,
    LEARNING_COACHING_GUIDE,
    JOB_SEARCH_STRATEGY_GUIDE,
    assistant_page_context,
)


class AssistantProductTests(unittest.TestCase):
    def test_chat_history_accepts_complete_assistant_replies_over_input_limit(self):
        long_reply = "Boogly response " * 200
        self.assertGreater(len(long_reply), 2000)
        signed_in = AssistantChatRequest(
            message="Check my job fit",
            history=[{"role": "assistant", "content": long_reply}],
        )
        public = PublicAssistantRequest(
            message="Can you explain that?",
            history=[{"role": "assistant", "content": long_reply}],
        )

        self.assertEqual(signed_in.history[0].content, long_reply)
        self.assertEqual(public.history[0].content, long_reply)

    def test_chat_history_rejects_extremely_large_messages(self):
        oversized_reply = "x" * 6001
        with self.assertRaises(ValueError):
            AssistantChatRequest(
                message="Continue",
                history=[{"role": "assistant", "content": oversized_reply}],
            )

    def test_signed_in_and_public_requests_accept_current_page(self):
        signed_in = AssistantChatRequest(
            message="How do I use this?",
            page="/applications",
        )
        public = PublicAssistantRequest(
            message="What is this page?",
            page="/guide",
        )

        self.assertEqual(signed_in.page, "/applications")
        self.assertEqual(public.page, "/guide")

    def test_known_pages_and_application_subpages_get_safe_navigation_hints(self):
        self.assertIn("Job applications", assistant_page_context("/applications"))
        detail_context = assistant_page_context("/applications/application-123")
        self.assertIn("Job applications", detail_context)
        self.assertIn("(/applications)", detail_context)
        self.assertNotIn("application-123", detail_context)
        self.assertIn("Admin dashboard", assistant_page_context("/admin"))

    def test_unknown_or_malformed_paths_do_not_become_prompt_context(self):
        for path in (None, "/unlisted", "/applications/../admin", "/settings?tab=billing"):
            with self.subTest(path=path):
                self.assertIsNone(assistant_page_context(path))

    def test_boogly_personality_prioritizes_specific_honest_career_guidance(self):
        self.assertIn("You are Boogly, BOOGLE's AI career co-pilot", BOOGLY_CORE_PROMPT)
        self.assertIn("Never invent qualifications, experience, achievements", BOOGLY_CORE_PROMPT)
        self.assertIn("Ask at most one focused follow-up question", BOOGLY_CORE_PROMPT)
        self.assertIn("user-selected context explicitly attached", BOOGLY_CORE_PROMPT)
        self.assertIn("The user remains in control", BOOGLY_CORE_PROMPT)

    def test_boogly_response_standards_prioritize_direct_specific_and_evidence_based_help(self):
        self.assertIn("Answer the user's actual question or complete the requested task first", BOOGLY_CORE_PROMPT)
        self.assertIn("Separate confirmed facts, reasonable interpretations, and unknown information", BOOGLY_CORE_PROMPT)
        self.assertIn("Prefer the most recent explicit user correction", BOOGLY_CORE_PROMPT)
        self.assertIn("Do not force headings, bullet lists, feature recommendations", BOOGLY_CORE_PROMPT)
        self.assertIn("For application drafts", BOOGLY_CORE_PROMPT)
        self.assertIn("For interview coaching", BOOGLY_CORE_PROMPT)
        self.assertIn("For technical or learning questions", BOOGLY_CORE_PROMPT)

    def test_interview_feedback_guide_calibrates_each_rubric_dimension(self):
        normalized_guide = " ".join(INTERVIEW_FEEDBACK_COACHING_GUIDE.split())
        self.assertIn("Relevance: judge whether the answer addresses the actual question", normalized_guide)
        self.assertIn("Clarity: judge whether the explanation is understandable", normalized_guide)
        self.assertIn("Problem-solving: judge the reasoning", normalized_guide)
        self.assertIn("Specificity: judge whether the answer includes relevant, concrete details", normalized_guide)
        self.assertIn("A score of 5 means especially strong", normalized_guide)
        self.assertIn("A score of 3 is a genuine middle rating", normalized_guide)
        self.assertIn("Keep strengths, improvements, and rubric scores consistent", normalized_guide)


    def test_learning_coach_guides_evidence_based_teaching_and_practical_progress(self):
        normalized_guide = " ".join(LEARNING_COACHING_GUIDE.split())
        for expected in (
            "Separate demonstrated skills, partially demonstrated skills, and unknowns",
            "Treat unknowns as questions to verify, not confirmed weaknesses",
            "Prioritize learning by relevance to the user's stated target",
            "For beginners, define the concept, explain prerequisites",
            "Each task should have a concrete deliverable and a simple completion check",
            "diagnose the immediate blocker first",
            "Do not invent assessment results, skill levels, learning history",
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, normalized_guide)

    def test_learning_coach_guide_is_used_by_chat_and_roadmap_generators(self):
        from pathlib import Path

        source = (Path(__file__).resolve().parents[1] / "main.py").read_text()
        self.assertIn("+ LEARNING_COACHING_GUIDE", source)
        self.assertIn("LEARNING_COACHING_GUIDE,", source)
        self.assertIn("observable completion check", source)
        self.assertIn("Do not invent candidate experience", source)
        self.assertIn("LEARNING_COACHING_GUIDE if mode == \"career\" else \"\"", source)
        self.assertIn("not an assessment of the candidate's actual", source)
        self.assertIn("no candidate skill evidence is supplied", source)
        self.assertNotIn(r'valid JSON.\\n\\n" + LEARNING_COACHING_GUIDE', source)

    def test_product_guide_covers_billing_without_claiming_private_account_access(self):
        self.assertIn("Live checkout creates real payments", ASSISTANT_PRODUCT_GUIDE)
        self.assertIn("both permissions are off by default", ASSISTANT_PRODUCT_GUIDE.lower())
        self.assertIn("Product-help mode never receives saved career/workspace", ASSISTANT_PRODUCT_GUIDE)
        self.assertIn("unless it is actually present in the context attached", ASSISTANT_PRODUCT_GUIDE)
        self.assertIn("BOOGLE is a career-development and job-search platform", ASSISTANT_PRODUCT_GUIDE)
        self.assertNotIn("JobHunter is a job-search and career-planning website", ASSISTANT_PRODUCT_GUIDE)
        self.assertNotIn("does not currently offer checkout", ASSISTANT_PRODUCT_GUIDE)


    def test_job_search_strategy_uses_pipeline_evidence_and_respects_data_limits(self):
        normalized_guide = " ".join(JOB_SEARCH_STRATEGY_GUIDE.split())
        for expected in (
            "status counts across the user's applications",
            "detailed records are only a bounded recent sample",
            "State the sample size and limits",
            "Never invent application counts, employer responses, deadlines",
            "The user remains in control",
        ):
            with self.subTest(expected=expected):
                self.assertIn(expected, normalized_guide)

    def test_job_search_strategy_guide_is_only_attached_in_career_mode(self):
        from pathlib import Path

        source = (Path(__file__).resolve().parents[1] / "main.py").read_text()
        self.assertIn("JOB_SEARCH_STRATEGY_GUIDE,", source)
        self.assertIn('JOB_SEARCH_STRATEGY_GUIDE if mode == "career" else ""', source)


if __name__ == "__main__":
    unittest.main()
