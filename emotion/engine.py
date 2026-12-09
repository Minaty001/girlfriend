"""
Deep Emotion Engine — Multi-layer emotional analysis.

Implements the 4-layer architecture:
  Layer 1 — Surface emotion (compiled regex classifier + optional FER-2013 facial fusion)
  Layer 2 — Subtext detection (SubtextAnalyzer: sarcasm, irony, passive aggression, hidden needs)
  Layer 3 — Need assessment (NeedAssessor: comfort, reassurance, celebration, advice, etc.)
  Layer 4 — Contextual arc (cross-turn and state emotional trajectory)

Works out-of-the-box on Termux and minimal hardware with zero heavy ML deps.
"""

import re
from .subtext import SubtextAnalyzer
from .needs import NeedAssessor


# Raw keyword patterns covering all 7 FER-2013 emotions + companion 'loved'
_RAW_EMOTION_KEYWORDS = {
    "happy": [
        r"\bhappy\b", r"\bjoy\b", r"\bglad\b", r"\bdelighted\b",
        r"\bwonderful\b", r"\bamazing\b", r"\bgreat\b", r"\bfantastic\b",
        r"\bexcellent\b", r"\bawesome\b", r"\bexcited\b", r"\bthrilled\b",
        r"\boverjoyed\b", r"\bcheerful\b", r"\beuphoric\b", r"\blaughing\b",
        r"\bsmiling\b", r"\blol\b", r"\blmao\b", r"\bhaha\b", r"\bkhush\b",
    ],
    "sad": [
        r"\bsad\b", r"\bdepress\w*\b", r"\bunhappy\b", r"\bmiserable\b",
        r"\bcry\b", r"\bcrying\b", r"\btears?\b", r"\bheartbroken\b",
        r"\blonely\b", r"\bempty\b", r"\bhurt\b", r"\bpain\b",
        r"\bsorrow\b", r"\bgrief\b", r"\bgrieving\b", r"\bdisappointed\b",
        r"\bdown\b", r"\blow\b", r"\bfeeling blue\b", r"\bweep\b",
        r"\budaas\b", r"\bdukh\b", r"\btanha\b",
    ],
    "angry": [
        r"\bangry\b", r"\bmad\b", r"\bfurious\b", r"\benraged\b",
        r"\bhate\b", r"\bhatred\b", r"\bannoy\w*\b", r"\birritat\w*\b",
        r"\bfrustrat\w*\b", r"\brage\b", r"\bfume\b", r"\bwrath\b",
        r"\bhostile\b", r"\btoxics?\b", r"\bpissed\b",
        r"\bgussa\b", r"\bnaraz\b", r"\bkhafa\b",
    ],
    "fearful": [
        r"\bscared\b", r"\bafraid\b", r"\bfrightened\b", r"\bterrified\b",
        r"\banxious\b", r"\bnervous\b", r"\bworried\b", r"\bpanic\w*\b",
        r"\bdread\b", r"\bfear\b", r"\bhorrified\b", r"\buneasy\b",
        r"\bapprehensive\b", r"\bchinta\b", r"\bdar\b",
    ],
    "disgusted": [
        r"\bdisgust\w*\b", r"\bgross\b", r"\bnasty\b", r"\brevolting\b",
        r"\bsickening\b", r"\byuck\b", r"\bew+\b", r"\bpathetic\b",
        r"\bghin\b", r"\bbekaar\b",
    ],
    "surprised": [
        r"\bsurprised\b", r"\bshocked\b", r"\bamazed\b", r"\bastonished\b",
        r"\bstunned\b", r"\bstaggered\b", r"\bincredulous\b",
        r"\bwow\b", r"\bomg\b", r"\bno way\b", r"\breally\?",
        r"\byou're kidding\b", r"\bhaqeeqat\b",
    ],
    "loved": [
        r"\blove\b", r"\bloved\b", r"\badore[sd]?\b", r"\bcherish\b",
        r"\bcare about\b", r"\bappreciate\b",
        r"\bpyaar\b", r"\bmohabbat\b", r"\bishq\b",
    ],
}

# Pre-compiled patterns for fast runtime matching
_COMPILED_EMOTION_KEYWORDS = {
    emo: [re.compile(p, re.I) for p in pats]
    for emo, pats in _RAW_EMOTION_KEYWORDS.items()
}

_POS_WORDS = frozenset({"good", "nice", "okay", "fine", "well", "better", "best", "thanks", "thank", "sweet", "cool"})
_NEG_WORDS = frozenset({"bad", "terrible", "awful", "horrible", "worst", "ugly", "stupid", "suck", "tired", "ugh"})

# Map FER-2013 canonical labels to Xiao Wei emotion system labels
FER_TO_COMPANION = {
    "angry": "angry",
    "disgust": "angry",
    "disgusted": "angry",
    "fear": "fearful",
    "fearful": "fearful",
    "happy": "happy",
    "neutral": "neutral",
    "sad": "sad",
    "surprise": "surprised",
    "surprised": "surprised",
}


class EmotionEngine:
    """Analyzes user messages (and optional facial emotion) across 4 emotional layers."""

    def __init__(self, max_arc_history: int = 20):
        self.subtext_analyzer = SubtextAnalyzer()
        self.need_assessor = NeedAssessor()
        self.max_arc_history = max_arc_history
        self._arc_history = []  # recent (emotion, intensity) observations

    def clear(self):
        """Reset recorded in-session emotional arc observations."""
        self._arc_history.clear()

    async def analyze(self, text: str, context: dict = None) -> dict:
        """Full 4-layer analysis of a user message (+ optional face_emotion in context)."""
        ctx = context or {}
        surface = await self._surface_classifier(text)

        # Blend optional facial emotion detected by FER-2013 model
        face_emo = ctx.get("face_emotion")
        if isinstance(face_emo, dict) and face_emo.get("emotion"):
            fer_label = FER_TO_COMPANION.get(face_emo["emotion"].lower(), face_emo["emotion"].lower())
            fer_conf = float(face_emo.get("confidence", 0.5))
            if surface["emotion"] == "neutral" and fer_conf >= 0.35:
                surface = {"emotion": fer_label, "intensity": min(1.0, max(surface["intensity"], fer_conf))}
            elif fer_label == surface["emotion"]:
                surface["intensity"] = min(1.0, surface["intensity"] + fer_conf * 0.25)

        subtext = await self._subtext_analyzer(text, ctx)
        needs = self._assess_needs(surface, subtext)

        self._arc_history.append((surface["emotion"], surface["intensity"]))
        if len(self._arc_history) > self.max_arc_history:
            self._arc_history = self._arc_history[-self.max_arc_history:]

        arc = await self._emotional_arc(ctx)

        return {
            "primary": surface.get("emotion", "neutral"),
            "intensity": round(float(surface.get("intensity", 0.5)), 2),
            "subtext": subtext,
            "needs": needs,
            "arc": arc,
            "face_emotion": face_emo,
        }

    async def _surface_classifier(self, text: str) -> dict:
        """Layer 1 — Fast surface emotion via pre-compiled keyword matching."""
        t = (text or "").lower()

        scores = {}
        for emotion, patterns in _COMPILED_EMOTION_KEYWORDS.items():
            score = sum(1 for p in patterns if p.search(t))
            if score > 0:
                scores[emotion] = score

        if not scores:
            words = set(re.findall(r"[a-z]+", t))
            pos_count = len(words & _POS_WORDS)
            neg_count = len(words & _NEG_WORDS)
            if pos_count > neg_count:
                return {"emotion": "happy", "intensity": min(1.0, 0.4 + pos_count * 0.1)}
            if neg_count > pos_count:
                return {"emotion": "sad", "intensity": min(1.0, 0.4 + neg_count * 0.1)}
            return {"emotion": "neutral", "intensity": 0.3}

        best = max(scores, key=scores.get)
        intensity = min(1.0, 0.3 + (scores[best] * 0.2))
        return {"emotion": best, "intensity": intensity}

    async def _subtext_analyzer(self, text: str, context: dict) -> dict:
        """Layer 2 — Delegate to SubtextAnalyzer."""
        return await self.subtext_analyzer.analyze(text, context)

    async def _emotional_arc(self, context: dict = None) -> dict:
        """Layer 4 — Cross-session & multi-turn emotional trajectory."""
        state = (context or {}).get("state", {})
        emos = state.get("emos", {})
        if not emos and not self._arc_history:
            return {
                "trend": "stable",
                "recurring_triggers": [],
                "mood_pattern": "neutral",
            }

        # Compute trend from recent turn history if available
        trend = "stable"
        if len(self._arc_history) >= 3:
            recent_avg = sum(x[1] for x in self._arc_history[-2:]) / 2.0
            prev_avg = sum(x[1] for x in self._arc_history[-4:-2]) / max(1, len(self._arc_history[-4:-2]))
            if recent_avg - prev_avg > 0.12:
                trend = "rising"
            elif prev_avg - recent_avg > 0.12:
                trend = "falling"

        if emos:
            emo_name, emo_value = max(emos.items(), key=lambda x: x[1])
            if trend == "stable":
                if emo_value >= 60:
                    trend = "rising"
                elif emo_value <= 20:
                    trend = "falling"

            intense_emotions = {k: v for k, v in emos.items() if v >= 40}
            if len(intense_emotions) >= 3:
                mood_pattern = "volatile"
            elif emo_name in ("sad", "angry", "fearful", "disgusted"):
                mood_pattern = "negative"
            elif emo_name in ("happy", "surprised", "loved", "excited", "playful"):
                mood_pattern = "positive"
            else:
                mood_pattern = "neutral"
        else:
            last_emo = self._arc_history[-1][0]
            mood_pattern = "negative" if last_emo in ("sad", "angry", "fearful", "disgusted") else (
                "positive" if last_emo in ("happy", "surprised", "loved") else "neutral"
            )

        # Recurring triggers from arc history (emotions seen >= 2 times)
        counts = {}
        for emo, _ in self._arc_history:
            if emo != "neutral":
                counts[emo] = counts.get(emo, 0) + 1
        recurring = [k for k, v in sorted(counts.items(), key=lambda x: -x[1]) if v >= 2][:3]

        return {
            "trend": trend,
            "recurring_triggers": recurring,
            "mood_pattern": mood_pattern,
        }

    def _assess_needs(self, surface: dict, subtext: dict) -> list:
        """Layer 3 — Delegate to NeedAssessor (single source of truth)."""
        return self.need_assessor.assess(surface, subtext)
