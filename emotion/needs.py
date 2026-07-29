"""
User Need Assessment — Layer 3 of the Emotion Engine.

Determines what the user needs right now based on detected emotion,
subtext, and conversation context.

Needs include: comfort, advice, validation, distraction, humor,
celebration, connection, venting.
"""


class NeedAssessor:
    """Assesses what the user needs from the current interaction."""

    def assess(self, surface: dict, subtext: dict) -> list:
        """Return a ranked list of user needs.

        Args:
            surface: output from surface classifier
                    (keys: emotion, intensity)
            subtext: output from subtext analyzer
                    (keys: sarcasm_score, hidden_need, ...)

        Returns:
            list of need labels, highest priority first.
        """
        needs = []
        emotion = surface.get("emotion", "neutral")
        intensity = surface.get("intensity", 0.5)
        hidden = (subtext or {}).get("hidden_need")

        if emotion in ("sad", "angry", "fearful", "disgusted"):
            needs.append("comfort")
        if emotion == "anxious" or hidden == "needs_reassurance":
            needs.append("reassurance")
        if emotion == "surprised" and intensity > 0.6:
            needs.append("celebration" if intensity > 0.8 else "connection")
        if hidden == "needs_advice":
            needs.append("advice")
        if hidden == "needs_distraction":
            needs.append("distraction")
        if subtext and subtext.get("sarcasm_score", 0) > 0.5:
            needs.append("humor")
        if emotion == "neutral" and intensity < 0.3:
            needs.append("connection")

        if not needs:
            needs.append("connection")

        return needs
