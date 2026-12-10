"""
Vector Memory Store — ChromaDB-backed semantic memory (optional).

Provides add_memory() and retrieve_context() for RAG-style
conversation history recall.

⚠️ Requires `chromadb` and `sentence-transformers`:
  pip install chromadb sentence-transformers

On Termux, these are heavy ARM64 builds. Install only if needed.
The module raises ImportError at first use if deps are missing.
"""

from datetime import datetime
import os
import re
import uuid


class VectorMemory:
    """Semantic memory with ChromaDB vector storage.

    Wraps ChromaDB to store conversation memories as embeddings
    with metadata (emotion tag, importance, timestamp) and retrieve
    the most relevant ones via semantic search.

    Dependencies (lazy-loaded, not required at import time):
      - chromadb
      - sentence-transformers
    """

    def __init__(self, collection_name="sofia_memories", persist_dir=None):
        self.collection_name = collection_name
        self.persist_dir = persist_dir
        self._client = None
        self._collection = None

    def _ensure_deps(self):
        """Eagerly check chromadb and sentence_transformers are importable."""
        import importlib.util
        if importlib.util.find_spec("chromadb") is None:
            raise ImportError("chromadb is not installed")
        if importlib.util.find_spec("sentence_transformers") is None:
            raise ImportError("sentence_transformers is not installed")

    @property
    def collection(self):
        """Lazy-init ChromaDB collection."""
        if self._collection is None:
            try:
                import chromadb
                from chromadb.utils import embedding_functions
            except ImportError as e:
                raise ImportError(
                    "VectorMemory requires 'chromadb' and 'sentence-transformers'.\n"
                    "Install: pip install chromadb sentence-transformers\n"
                    "On Termux these need several hundred MB — skip if not needed."
                ) from e

            if self.persist_dir and hasattr(chromadb, "PersistentClient"):
                os.makedirs(self.persist_dir, exist_ok=True)
                self._client = chromadb.PersistentClient(path=self.persist_dir)
            else:
                self._client = chromadb.Client()
            self._ef = embedding_functions.SentenceTransformerEmbeddingFunction(
                model_name="all-MiniLM-L6-v2"
            )
            self._collection = self._client.get_or_create_collection(
                name=self.collection_name,
                embedding_function=self._ef,
            )
        return self._collection

    def add_memory(
        self,
        user_text: str,
        ai_response: str,
        emotion_tag: str = "neutral",
        importance: float = 0.5,
    ) -> str:
        """Store a single conversation turn as a vector memory.

        Args:
            user_text: The user's message.
            ai_response: The AI's reply.
            emotion_tag: Detected primary emotion for this turn.
            importance: 0.0 (trivial) to 1.0 (critical memory).

        Returns:
            The assigned memory ID.
        """
        raw_ai = re.sub(r"\[Thinking:[\s\S]*?\]\s*", "", ai_response or "").strip()
        lines = raw_ai.splitlines()
        snippet = lines[0][:80] if lines else ""
        doc = f"Partner shared ({emotion_tag}): {user_text} — remembered context: {snippet}" if snippet else f"Partner shared ({emotion_tag}): {user_text}"
        mem_id = str(uuid.uuid4())
        self.collection.add(
            documents=[doc],
            metadatas=[{
                "emotion": emotion_tag,
                "importance": importance,
                "timestamp": datetime.now().isoformat(),
            }],
            ids=[mem_id],
        )
        return mem_id

    def retrieve_context(self, query: str, n_results: int = 5) -> list:
        """Retrieve the most semantically relevant memory documents safely when count < n_results."""
        cnt = self.collection.count()
        if cnt <= 0:
            return []
        results = self.collection.query(
            query_texts=[query],
            n_results=min(n_results, cnt),
        )
        if results and results.get("documents"):
            return results["documents"][0]
        return []

    def count(self) -> int:
        """Return the total number of stored memories."""
        return self.collection.count()

    def clear(self):
        """Clear all memories from the Chroma collection."""
        if self._collection is not None and hasattr(self, "_client"):
            self._client.delete_collection(name=self.collection_name)
            self._collection = None
