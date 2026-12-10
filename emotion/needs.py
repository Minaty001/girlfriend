"""
User Need Assessment — Layer 3 of the Emotion Engine.

Determines what the user needs right now based on detected emotion,
subtext, and conversation context.
"""


class NeedAssessor:
    """Assesses what the user needs from the current interaction."""

    def assess(self, surface: dict, subtext: dict = None) -> list:
        needs = []
        emotion = (surface or {}).get("emotion", "neutral")
        intensity = float((surface or {}).get("intensity", 0.5))
        sub = subtext or {}
        hidden = sub.get("hidden_need")

        if emotion in ("sad", "angry", "fearful", "disgusted"):
            needs.append("comfort")
        if emotion == "fearful" or hidden == "needs_reassurance" or sub.get("passive_aggression"):
            needs.append("reassurance")
        if emotion in ("happy", "surprised") and intensity >= 0.65:
            needs.append("celebration")
        if hidden == "needs_advice":
            needs.append("advice")
        if hidden == "needs_distraction":
            needs.append("distraction")
        if hidden == "needs_venting":
            needs.append("venting")
        if sub.get("sarcasm_score", 0.0) >= 0.35 and not sub.get("passive_aggression"):
            needs.append("humor")
        if not needs:
            needs.append("connection")

        return list(dict.fromkeys(needs))
