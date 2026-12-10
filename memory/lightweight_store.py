"""
Lightweight Memory Store — Zero-dependency semantic-style recall for Termux/ARM64.

Provides the same add_memory() / retrieve_context() interface as VectorMemory,
persisting memories to a compact JSON file and scoring relevance with TF-IDF
cosine similarity + recency boost. Works everywhere with pure Python.
"""

import json
import math
import os
import re
import uuid
from collections import Counter
from datetime import datetime

_TOKEN_RE = re.compile(r"[^\W_']+(?:'[^\W_']+)?", re.UNICODE)
_STOPWORDS = frozenset({
    "i", "me", "my", "you", "your", "we", "the", "a", "an", "is", "are", "was",
    "were", "be", "to", "of", "and", "or", "in", "on", "at", "for", "with", "it",
    "that", "this", "user", "ai", "do", "did", "have", "has", "so", "just",
})


def _tokenize(text: str) -> list:
    return [tok for tok in _TOKEN_RE.findall((text or "").lower()) if len(tok) > 1 and tok not in _STOPWORDS]


from brain import atomic_write_json


class LightweightMemory:
    """Zero-dependency TF-IDF semantic memory store persisted to JSON."""

    def __init__(self, path: str = "memories_index.json", max_items: int = 400):
        self.path = path
        self.max_items = max_items
        self._items = self._load()
        self._df = Counter()
        self._rebuild_df()

    def _rebuild_df(self):
        self._df.clear()
        for item in self._items:
            self._df.update(set(item.get("tokens", [])))

    def _ensure_deps(self):
        return True

    def _load(self) -> list:
        if os.path.exists(self.path):
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        return data[-self.max_items:]
            except (json.JSONDecodeError, IOError):
                pass
        return []

    def _save(self):
        atomic_write_json(self.path, self._items[-self.max_items:])

    def add_memory(
        self,
        user_text: str,
        ai_response: str,
        emotion_tag: str = "neutral",
        importance: float = 0.5,
    ) -> str:
        raw_ai = re.sub(r"\[Thinking:[\s\S]*?\]\s*", "", ai_response or "").strip()
        lines = raw_ai.splitlines()
        snippet = lines[0][:80] if lines else ""
        doc = f"Partner shared ({emotion_tag}): {user_text} — remembered context: {snippet}" if snippet else f"Partner shared ({emotion_tag}): {user_text}"
        mem_id = str(uuid.uuid4())
        tokens = _tokenize(f"{user_text} {snippet} {emotion_tag}")
        self._items.append({
            "id": mem_id,
            "doc": doc,
            "tokens": tokens,
            "emotion": emotion_tag,
            "importance": float(importance),
            "timestamp": datetime.now().isoformat(),
        })
        self._df.update(set(tokens))
        while len(self._items) > self.max_items:
            evicted = self._items.pop(0)
            for tok in set(evicted.get("tokens", [])):
                if self._df[tok] <= 1:
                    self._df.pop(tok, None)
                else:
                    self._df[tok] -= 1
        self._save()
        return mem_id

    def retrieve_context(self, query: str, n_results: int = 5) -> list:
        if not self._items:
            return []
        q_tokens = _tokenize(query)
        if not q_tokens:
            return [item["doc"] for item in self._items[-n_results:]]

        n_docs = len(self._items)
        q_tf = Counter(q_tokens)
        q_vec = {
            tok: (cnt / len(q_tokens)) * (math.log((n_docs + 1) / (self._df.get(tok, 0) + 1)) + 1.0)
            for tok, cnt in q_tf.items()
        }
        q_norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0

        scored = []
        for idx, item in enumerate(self._items):
            toks = item.get("tokens", [])
            if not toks:
                continue
            d_tf = Counter(toks)
            d_vec = {
                tok: (cnt / len(toks)) * (math.log((n_docs + 1) / (self._df.get(tok, 0) + 1)) + 1.0)
                for tok, cnt in d_tf.items()
            }
            dot = sum(q_vec[t] * d_vec.get(t, 0.0) for t in q_vec)
            if dot <= 0:
                continue
            d_norm = math.sqrt(sum(v * v for v in d_vec.values())) or 1.0
            cos_sim = dot / (q_norm * d_norm)
            recency_bonus = 0.05 * (idx / max(1, n_docs))
            imp_bonus = 0.05 * float(item.get("importance", 0.5))
            scored.append((cos_sim + recency_bonus + imp_bonus, item["doc"]))

        scored.sort(key=lambda x: -x[0])
        return [doc for _, doc in scored[:n_results]]

    def count(self) -> int:
        return len(self._items)

    def clear(self):
        self._items = []
        self._df.clear()
        self._save()
