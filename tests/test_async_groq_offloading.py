import ast
import unittest
from pathlib import Path


class AsyncAIProviderOffloadingTests(unittest.TestCase):
    def test_async_routes_do_not_call_synchronous_ai_clients_directly(self):
        source = Path("main.py").read_text(encoding="utf-8")
        tree = ast.parse(source)
        blocking_calls = []
        synchronous_provider_calls = {
            "groq_client.chat.completions.create",
            "gemini_client.models.generate_content",
        }

        class ProviderCallVisitor(ast.NodeVisitor):
            def __init__(self):
                self.in_async_function = False

            def visit_AsyncFunctionDef(self, node):
                previous = self.in_async_function
                self.in_async_function = True
                self.generic_visit(node)
                self.in_async_function = previous

            def visit_FunctionDef(self, node):
                # Synchronous helpers may safely run inside a worker thread.
                previous = self.in_async_function
                self.in_async_function = False
                self.generic_visit(node)
                self.in_async_function = previous

            def visit_Call(self, node):
                call_name = ast.unparse(node.func)
                if self.in_async_function and call_name in synchronous_provider_calls:
                    blocking_calls.append((node.lineno, call_name))
                self.generic_visit(node)

        ProviderCallVisitor().visit(tree)
        self.assertEqual(
            blocking_calls,
            [],
            "Synchronous AI SDK calls must be dispatched through run_in_threadpool "
            "when called from async routes.",
        )


if __name__ == "__main__":
    unittest.main()
