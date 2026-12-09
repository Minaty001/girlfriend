"""
User Need Assessment — Layer 3 of the Emotion Engine.

Determines what the user needs right now based on detected emotion,
subtext, and conversation context.

Needs include: comfort, reassurance, celebration, advice, distraction,
humor, venting, connection.
"""


class NeedAssessor:
    """Assesses what the user needs from the current interaction."""

    def assess(self, surface: dict, subtext: dict = None) -> list:
        """Return a ranked list of user needs.

        Args:
            surface: output from surface classifier (keys: emotion, intensity)
            subtext: output from subtext analyzer (keys: sarcasm_score, hidden_need, passive_aggression)

        Returns:
            list of unique need labels, highest priority first.
        """
        needs = []
        emotion = (surface or {}).get("emotion", "neutral")
        intensity = float((surface or {}).get("intensity", 0.5))
        sub = subtext or {}
        hidden = sub.get("hidden_need")

        if emotion in ("sad", "angry", "fearful", "disgusted"):
            needs.append("comfort")
        if emotion in ("fearful", "anxious") or hidden == "needs_reassurance" or sub.get("passive_aggression"):
            needs.append("reassurance")
        if emotion in ("happy", "surprised") and intensity > 0.65:
            needs.append("celebration")
        if hidden == "needs_advice":
            needs.append("advice")
        if hidden == "needs_distraction":
            needs.append("distraction")
        if hidden == "needs_venting":
            needs.append("venting")
        if sub.get("sarcasm_score", 0.0) > 0.5:
            needs.append("humor")
        if emotion in ("loved", "neutral") and not needs:
            needs.append("connection")

        if not needs:
            needs.append("connection")

        # Preserve order while deduplicating
        return list(dict.fromkeys(needs))
