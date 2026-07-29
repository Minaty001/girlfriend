"""
RAG Context Builder — Retrieves relevant memories and formats them
for prompt injection.

Bridges the VectorMemory store and the LLM system prompt,
selecting memories based on semantic relevance to the current
conversation turn.
"""

from .vector_store import VectorMemory


class ContextRetriever:
    """Builds a compact, relevant memory context string for LLM prompts."""

    def __init__(self, vector_memory: VectorMemory = None):
        self.vector_memory = vector_memory or VectorMemory()

    def build_context(self, query: str, max_results: int = 5) -> str:
        """Retrieve relevant memories and format as a context block.

        Args:
            query: The current user message to match against.
            max_results: Max memories to include.

        Returns:
            A formatted string suitable for system prompt injection,
            or an empty string if no relevant memories found.
        """
        docs = self.vector_memory.retrieve_context(query, n_results=max_results)
        if not docs:
            return ""

        lines = ["\nRelevant memories from past conversations:"]
        for i, doc in enumerate(docs, 1):
            # Truncate each memory to avoid bloating the prompt
            truncated = doc[:200] + "..." if len(doc) > 200 else doc
            lines.append(f"{i}. {truncated}")

        return "\n".join(lines)
