"""
Deep Emotion Engine — Multi-layer emotional analysis.

Implements the 4-layer architecture from NEXT-LEVEL.md:
  Layer 1 — Surface emotion (fast keyword classifier, no ML deps)
  Layer 2 — Subtext detection (sarcasm, hidden needs)
  Layer 3 — Need assessment (what the user needs right now)
  Layer 4 — Contextual arc (cross-session emotional trajectory)

Keyword classifier works out-of-the-box on Termux and anywhere
without ML dependencies. No PyTorch/chromadb required here.
"""

import re


# Keyword maps for zero-dep surface emotion detection
_EMOTION_KEYWORDS = {
    "happy": [
        r"\bhappy\b", r"\bjoy\b", r"\bglad\b", r"\bdelighted\b",
        r"\bwonderful\b", r"\bamazing\b", r"\bgreat\b", r"\bfantastic\b",
        r"\bexcellent\b", r"\bawesome\b", r"\bexcited\b", r"\bthrilled\b",
        r"\boverjoyed\b", r"\bcheerful\b", r"\beuphoric\b", r"\blaughing\b",
        r"\bsmiling\b", r"\blol\b", r"\blmao\b", r"\bhaha\b",
    ],
    "sad": [
        r"\bsad\b", r"\bdepress\b", r"\bunhappy\b", r"\bmiserable\b",
        r"\bcry\b", r"\bcrying\b", r"\btears?\b", r"\bheartbroken\b",
        r"\blonely\b", r"\bempty\b", r"\bhurt\b", r"\bpain\b",
        r"\bsorrow\b", r"\bgrief\b", r"\bgrieving\b", r"\bdisappointed\b",
        r"\bdown\b", r"\blow\b",
        r"\bfeeling blue\b", r"\bweep\b",
        r"\budaas\b", r"\bdukh\b", r"\btanha\b",
    ],
    "angry": [
        r"\bangry\b", r"\bmad\b", r"\bfurious\b", r"\benraged\b",
        r"\bhate\b", r"\bhatred\b", r"\bannoy\b", r"\birritat\b",
        r"\bfrustrat\b", r"\brage\b", r"\bfume\b", r"\bwrath\b",
        r"\bhostile\b", r"\btoxics?\b", r"\bpissed\b",
        r"\bgussa\b", r"\bnaraz\b", r"\bkhafa\b",
    ],
    "fearful": [
        r"\bscared\b", r"\bafraid\b", r"\bfrightened\b", r"\bterrified\b",
        r"\banxious\b", r"\bnervous\b", r"\bworried\b", r"\bpanic\b",
        r"\bdread\b", r"\bfear\b", r"\bhorrified\b", r"\buneasy\b",
        r"\bapprehensive\b", r"\bterrified\b",
        r"\bchinta\b", r"\bdar\b",
    ],
    "surprised": [
        r"\bsurprised\b", r"\bshocked\b", r"\bamazed\b", r"\bastonished\b",
        r"\bstunned\b", r"\bstaggered\b", r"\bincredulous\b",
        r"\bwow\b", r"\bomg\b", r"\bno way\b", r"\breally\?",
        r"\byou're kidding\b",
    ],
    "loved": [
        r"\blove\b", r"\bloved\b", r"\badored\b", r"\bcherish\b",
        r"\bcare about\b", r"\bappreciate\b",
        r"\bpyaar\b", r"\bmohabbat\b", r"\bishq\b",
    ],
    "neutral": [],
}


class EmotionEngine:
    """Analyzes user messages across 4 emotional layers.

    Layer 1 (surface classifier) uses keyword matching with zero
    external dependencies — works on Termux, offline, minimal hardware.
    """

    async def analyze(self, text: str, context: dict) -> dict:
        """Full 4-layer analysis of a user message.

        Args:
            text: The user's message text.
            context: Conversation context dict (user_id, state, history, etc.).

        Returns:
            dict with keys: primary, intensity, subtext, needs, arc
        """
        surface = await self._surface_classifier(text)
        subtext = await self._subtext_analyzer(text, context)
        arc = await self._emotional_arc(context)

        return {
            "primary": surface.get("emotion", "neutral"),
            "intensity": surface.get("intensity", 0.5),
            "subtext": subtext,
            "needs": self._assess_needs(surface, subtext),
            "arc": arc,
        }

    async def _surface_classifier(self, text: str) -> dict:
        """Layer 1 — Fast surface emotion via keyword matching.

        Zero external dependencies — pure regex. Works on Termux,
        offline, and on minimal hardware. Can be upgraded to a
        lightweight ML model later.

        Returns dict with 'emotion' (str) and 'intensity' (float 0-1).
        """
        t = text.lower()

        scores = {}
        for emotion, patterns in _EMOTION_KEYWORDS.items():
            if not patterns:
                continue
            score = sum(1 for p in patterns if re.search(p, t))
            if score > 0:
                scores[emotion] = score

        if not scores:
            # No keywords matched — detect polarity via basic lookup
            pos_words = {"good", "nice", "okay", "fine", "well", "better", "best", "thanks", "thank"}
            neg_words = {"bad", "terrible", "awful", "horrible", "worst", "ugly", "stupid", "suck"}
            words = set(t.split())
            pos_count = len(words & pos_words)
            neg_count = len(words & neg_words)
            if pos_count > neg_count:
                return {"emotion": "happy", "intensity": 0.4 + (pos_count * 0.1)}
            elif neg_count > pos_count:
                return {"emotion": "sad", "intensity": 0.4 + (neg_count * 0.1)}
            return {"emotion": "neutral", "intensity": 0.3}

        # Pick the emotion with the most keyword hits
        best = max(scores, key=scores.get)
        hit_count = scores[best]
        intensity = min(1.0, 0.3 + (hit_count * 0.2))

        return {"emotion": best, "intensity": intensity}

    async def _subtext_analyzer(self, text: str, context: dict) -> dict:
        """Layer 2 — Detect subtext (sarcasm, irony, hidden intent).

        Returns dict with 'sarcasm_score' (float 0-1), 'hidden_need' (str or None).
        TODO: use an LLM call or a dedicated model for deeper analysis.
        """
        return {"sarcasm_score": 0.0, "hidden_need": None}

    async def _emotional_arc(self, context: dict = None) -> dict:
        """Layer 4 — Cross-session emotional trajectory.

        Uses the current state's emotion values to detect a simple trend:
        - dominant emotion
        - intensity direction (rising/falling/stable)
        - mood pattern label

        Returns dict with trend, recurring triggers, mood pattern.
        """
        state = (context or {}).get("state", {})
        emos = state.get("emos", {})
        if not emos:
            return {
                "trend": "stable",
                "recurring_triggers": [],
                "mood_pattern": "neutral",
            }

        # Find dominant emotion and its value
        dominant = max(emos.items(), key=lambda x: x[1])
        emo_name, emo_value = dominant

        # Simple trend heuristic based on intensity
        if emo_value >= 60:
            trend = "rising"
        elif emo_value <= 20:
            trend = "falling"
        else:
            trend = "stable"

        # Mood pattern based on the dominant emotion
        intense_emotions = {k: v for k, v in emos.items() if v >= 40}
        if len(intense_emotions) >= 3:
            mood_pattern = "volatile"
        elif emo_name in ("sad", "angry", "fearful"):
            mood_pattern = "negative"
        elif emo_name in ("happy", "surprised", "loved"):
            mood_pattern = "positive"
        else:
            mood_pattern = "neutral"

        return {
            "trend": trend,
            "recurring_triggers": [],
            "mood_pattern": mood_pattern,
        }

    def _assess_needs(self, surface: dict, subtext: dict) -> list:
        """Layer 3 — Determine what the user needs right now.

        Returns a list of need labels such as:
        'comfort', 'advice', 'distraction', 'validation', 'humor', 'connection'
        """
        needs = []
        emotion = surface.get("emotion", "neutral")
        hidden = (subtext or {}).get("hidden_need")

        if emotion in ("sad", "angry", "fearful"):
            needs.append("comfort")
        if emotion == "anxious":
            needs.append("reassurance")
        if emotion == "happy" and surface.get("intensity", 0) > 0.7:
            needs.append("celebration")
        if hidden == "needs_advice":
            needs.append("advice")
        if hidden == "needs_distraction":
            needs.append("distraction")

        if not needs:
            needs.append("connection")

        return needs
