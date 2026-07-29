"""
Subtext & Sarcasm Detection — Layer 2 of the Emotion Engine.

Detects sarcasm, irony, passive aggression, and hidden emotional needs
that may not be visible from surface sentiment alone.

TODO: integrate an LLM-based classifier or a fine-tuned model.
"""


class SubtextAnalyzer:
    """Analyzes user messages for subtext and hidden meaning."""

    async def analyze(self, text: str, context: dict) -> dict:
        """Detect subtext in a user message.

        Returns:
            dict with keys:
              - sarcasm_score (float 0-1)
              - hidden_need (str or None)
              - passive_aggression (bool)
              - irony (bool)
        """
        return {
            "sarcasm_score": 0.0,
            "hidden_need": None,
            "passive_aggression": False,
            "irony": False,
        }
