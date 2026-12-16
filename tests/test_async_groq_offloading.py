import ast
import unittest
from pathlib import Path


class AsyncGroqOffloadingTests(unittest.TestCase):
    def test_async_routes_do_not_call_the_synchronous_groq_client_directly(self):
        source = Path("main.py").read_text(encoding="utf-8")
        tree = ast.parse(source)
        blocking_calls = []

        class GroqCallVisitor(ast.NodeVisitor):
            def __init__(self):
                self.in_async_function = False

            def visit_AsyncFunctionDef(self, node):
                previous = self.in_async_function
                self.in_async_function = True
                self.generic_visit(node)
                self.in_async_function = previous

            def visit_FunctionDef(self, node):
                # A synchronous helper may safely run inside a worker thread.
                previous = self.in_async_function
                self.in_async_function = False
                self.generic_visit(node)
                self.in_async_function = previous

            def visit_Call(self, node):
                if (
                    self.in_async_function
                    and ast.unparse(node.func) == "groq_client.chat.completions.create"
                ):
                    blocking_calls.append(node.lineno)
                self.generic_visit(node)

        GroqCallVisitor().visit(tree)
        self.assertEqual(
            blocking_calls,
            [],
            "Synchronous Groq SDK calls must be dispatched through run_in_threadpool "
            "when called from async routes.",
        )


if __name__ == "__main__":
    unittest.main()
