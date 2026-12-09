"""
Subtext & Sarcasm Detection — Layer 2 of the Emotion Engine.

Detects sarcasm, irony, passive aggression, and hidden emotional needs
from linguistic cues with zero external dependencies (Termux-safe).
"""

import re

_SARCASM_PATTERNS = [
    re.compile(r"\b(yeah right|sure thing|oh great|oh wonderful|totally fine|just great|love that for me)\b", re.I),
    re.compile(r"\b(obviously|clearly|wow thanks|thanks a lot|big help)\b", re.I),
    re.compile(r"(?:\.{3,}|!{3,}|\?!)"),
]

_PASSIVE_AGGRESSIVE_PATTERNS = [
    re.compile(r"^\s*(fine|whatever|k|ok|okay|sure|nothing|never ?mind|forget it)[.!]*\s*$", re.I),
    re.compile(r"\b(do whatever you want|if you say so|doesn'?t matter|don'?t worry about me|i guess)\b", re.I),
]

_HIDDEN_NEED_PATTERNS = {
    "needs_advice": re.compile(
        r"\b(what should i|should i|how do i|help me decide|confused|don'?t know what to do|kya karu|samajh nahi)\b",
        re.I,
    ),
    "needs_reassurance": re.compile(
        r"\b(am i|do you still|will it be|scared|worried|nervous|not good enough|messing up|fail|dar lag)\b",
        re.I,
    ),
    "needs_distraction": re.compile(
        r"\b(bored|distract me|cheer me up|tell me a joke|bore ho raha|kuch sunao|entertain)\b",
        re.I,
    ),
    "needs_venting": re.compile(
        r"\b(just need to talk|listen to me|rough day|tired of everything|so done|had enough|exhausted)\b",
        re.I,
    ),
}


class SubtextAnalyzer:
    """Analyzes user messages for subtext, sarcasm, passive aggression, and hidden needs."""

    async def analyze(self, text: str, context: dict = None) -> dict:
        """Detect subtext in a user message.

        Returns:
            dict with keys:
              - sarcasm_score (float 0-1)
              - hidden_need (str or None)
              - passive_aggression (bool)
              - irony (bool)
        """
        t = (text or "").strip()
        if not t:
            return {
                "sarcasm_score": 0.0,
                "hidden_need": None,
                "passive_aggression": False,
                "irony": False,
            }

        sarcasm_hits = sum(1 for pat in _SARCASM_PATTERNS if pat.search(t))
        passive_aggression = any(pat.search(t) for pat in _PASSIVE_AGGRESSIVE_PATTERNS)

        # Irony cue: positive word paired with negative punctuation/context or "lol"/"haha" in distress
        has_pos = bool(re.search(r"\b(great|fine|good|amazing|awesome|nice|lovely)\b", t, re.I))
        has_neg = bool(re.search(r"\b(hate|worst|ruined|broken|terrible|tired|ugh|sigh|sad)\b", t, re.I))
        irony = (has_pos and has_neg) or (sarcasm_hits >= 2)

        sarcasm_score = min(1.0, (sarcasm_hits * 0.32) + (0.25 if irony else 0.0) + (0.2 if passive_aggression else 0.0))

        hidden_need = None
        for need_label, pat in _HIDDEN_NEED_PATTERNS.items():
            if pat.search(t):
                hidden_need = need_label
                break

        if hidden_need is None and passive_aggression:
            hidden_need = "needs_reassurance"

        return {
            "sarcasm_score": round(sarcasm_score, 2),
            "hidden_need": hidden_need,
            "passive_aggression": passive_aggression,
            "irony": irony,
        }
