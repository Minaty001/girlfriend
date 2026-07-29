"""
Text Embedding Service — Generates vector embeddings for any text (optional).

Wraps sentence-transformers for local embedding generation.
Used by VectorMemory when ChromaDB's built-in embedding function
is not sufficient for custom use cases.

⚠️ Requires `sentence-transformers` (and PyTorch):
  pip install sentence-transformers

On Termux (ARM64) this can be installed via pkg:
  pkg install python-pytorch python-numpy
  pip install sentence-transformers
"""


class Embedder:
    """Generates text embeddings using sentence-transformers.

    Provides a unified interface for embedding both queries and
    documents with the same underlying model.

    Dependencies (lazy-loaded, not required at import time):
      - sentence-transformers
      - torch (transitive dep)
    """

    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model_name = model_name
        self._model = None

    @property
    def model(self):
        """Lazy-load the sentence-transformers model."""
        if self._model is None:
            try:
                from sentence_transformers import SentenceTransformer
            except ImportError as e:
                raise ImportError(
                    "Embedder requires 'sentence-transformers'.\n"
                    "Install: pip install sentence-transformers\n"
                    "On Termux: pkg install python-pytorch python-numpy && "
                    "pip install sentence-transformers"
                ) from e

            self._model = SentenceTransformer(self.model_name)
        return self._model

    def embed(self, text: str) -> list:
        """Generate an embedding vector for a single text string.

        Returns:
            A list of floats (the embedding vector).
        """
        return self.model.encode(text).tolist()

    def embed_batch(self, texts: list) -> list:
        """Generate embeddings for a batch of texts.

        Returns:
            A list of embedding vectors.
        """
        return self.model.encode(texts).tolist()
