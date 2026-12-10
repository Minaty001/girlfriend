"""
Deep Emotion Engine — Multi-layer Affective Appraisal & State Transition Engine.

Implements:
  Layer 1 — Surface affect (regex + context guards + optional FER-2013 facial fusion)
  Layer 2 — Subtext & passive-aggression detection (SubtextAnalyzer)
  Layer 3 — Emotional need & ESConv turn strategy selection (NeedAssessor)
  Layer 4 — Russell Circumplex (Valence, Arousal) smooth transitions & multi-turn arc
"""

import re
from .subtext import SubtextAnalyzer
from .needs import NeedAssessor

_SAFE_DOWN_LOW_CONTEXT = re.compile(
    r"\b(calm down|slow down|write down|sit down|turn down|low battery|low power|low volume|low light|low ping)\b",
    re.I,
)

_RAW_EMOTION_KEYWORDS = {
    "happy": [
        r"\bhappy\b", r"\bjoy\b", r"\bglad\b", r"\bdelighted\b",
        r"\bwonderful\b", r"\bamazing\b", r"\bgreat\b", r"\bfantastic\b",
        r"\bexcellent\b", r"\bawesome\b", r"\bexcited\b", r"\bthrilled\b",
        r"\bcheerful\b", r"\blaughing\b", r"\bsmiling\b", r"\blol\b", r"\blmao\b", r"\bhaha\b",
        r"\bkhush\b", r"\bmaza aaya\b", r"\bbadiya\b", r"\bbadhiya\b", r"\bmast\b",
    ],
    "sad": [
        r"\bsad\b", r"\bdepress\w*\b", r"\bunhappy\b", r"\bmiserable\b",
        r"\bcry\b", r"\bcrying\b", r"\btears?\b", r"\bheartbroken\b",
        r"\blonely\b", r"\bempty\b", r"\bhurt\b", r"\bpain\b",
        r"\bsorrow\b", r"\bgrief\b", r"\bgrieving\b", r"\bdisappointed\b",
        r"\bfeeling (?:down|low|blue)\b", r"\bfeeling tired\b",
        r"\budaas\b", r"\bdukh\b", r"\btanha\b", r"\bakel[aei]\b",
        r"\bmann nahi\b", r"\bdimag kharab\b", r"\bro raha\b", r"\bro rahi\b",
    ],
    "angry": [
        r"\bangry\b", r"\bmad\b", r"\bfurious\b", r"\benraged\b",
        r"\bhate\b", r"\bhatred\b", r"\bannoy\w*\b", r"\birritat\w*\b",
        r"\bfrustrat\w*\b", r"\brage\b", r"\bpissed\b",
        r"\bgussa\b", r"\bnaraz\b", r"\bkhafa\b",
    ],
    "fearful": [
        r"\bscared\b", r"\bafraid\b", r"\bfrightened\b", r"\bterrified\b",
        r"\banxious\b", r"\bnervous\b", r"\bworried\b", r"\bpanic\w*\b",
        r"\bdread\b", r"\bfear\b", r"\buneasy\b", r"\bstressed\b", r"\btension\b",
        r"\bchinta\b", r"\bdar lag\b",
    ],
    "disgusted": [
        r"\bdisgust\w*\b", r"\bgross\b", r"\bnasty\b",
        r"\bsickening\b", r"\byuck\b", r"\bpathetic\b", r"\bghin\b", r"\bbekaar\b",
    ],
    "surprised": [
        r"\bsurprised\b", r"\bshocked\b", r"\bamazed\b", r"\bastonished\b",
        r"\bwow\b", r"\bomg\b", r"\bno way\b", r"\bsach me\?", r"\bhaqeeqat\b",
    ],
    "loved": [
        r"\bi love you\b", r"\blove you\b", r"\badore[sd]?\b", r"\bcherish\b",
        r"\bmiss you\b", r"\bmissed you\b", r"\bpyaar\b", r"\bmohabbat\b", r"\bishq\b",
    ],
}

_COMPILED_EMOTION_KEYWORDS = {
    emo: [re.compile(p, re.I) for p in pats]
    for emo, pats in _RAW_EMOTION_KEYWORDS.items()
}

# Leave bare "ok"/"okay"/"fine" out of _POS_WORDS so passive-aggressive sulks don't mask mood/FER
_POS_WORDS = frozenset({"good", "nice", "better", "best", "sweet", "cool", "yay", "lovely"})
_NEG_WORDS = frozenset({"bad", "terrible", "awful", "horrible", "worst", "ugh", "exhausted", "drain"})

# Russell Circumplex prototypes: emotion -> (valence [-1..1], arousal [-1..1])
_EMOTION_VA = {
    "neutral": (0.10, 0.00),
    "happy": (0.78, 0.55),
    "excited": (0.85, 0.85),
    "loved": (0.90, 0.35),
    "playful": (0.68, 0.50),
    "surprised": (0.25, 0.78),
    "sad": (-0.75, -0.45),
    "embarrassed": (-0.30, 0.45),
    "fearful": (-0.65, 0.62),
    "angry": (-0.72, 0.78),
    "disgusted": (-0.68, 0.32),
    "jealous": (-0.42, 0.48),
    "sleepy": (0.05, -0.75),
}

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


_NEGATED_EMO_RE = re.compile(
    r"\bnot\s+(?:feeling\s+)?(?:sad|angry|mad|upset|scared|worried|happy|anxious|depressed|lonely|tired)\b"
    r"|\b(?:udaas|gussa|naraz|khush|sad)\s+nahi\b",
    re.I,
)


class EmotionEngine:
    """Analyzes partner mood across 4 affective layers + smooth Russell (Valence, Arousal) transitions."""

    def __init__(self, max_arc_history: int = 20):
        self.subtext_analyzer = SubtextAnalyzer()
        self.need_assessor = NeedAssessor()
        self.max_arc_history = max_arc_history
        self._arc_history = []
        self._last_va = (0.12, 0.05)

    def clear(self):
        self._arc_history.clear()
        self._last_va = (0.12, 0.05)

    async def analyze(self, text: str, context: dict = None) -> dict:
        ctx = context or {}
        surface = await self._surface_classifier(text)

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

        # Project surface + subtext onto Russell Circumplex (Valence, Arousal) with inertia
        target_v, target_a = _EMOTION_VA.get(surface["emotion"], (0.0, 0.0))
        if subtext.get("passive_aggression"):
            target_v = min(target_v, -0.38)
            target_a = min(target_a, -0.10)
        scale = 0.45 + 0.55 * float(surface.get("intensity", 0.5))
        target_v *= scale
        target_a *= scale

        state_obj = ctx.get("state") or {}
        prev_v = float(state_obj.get("valence", self._last_va[0]))
        prev_a = float(state_obj.get("arousal", self._last_va[1]))
        smooth_v = round(max(-1.0, min(1.0, 0.35 * prev_v + 0.65 * target_v)), 3)
        smooth_a = round(max(-1.0, min(1.0, 0.35 * prev_a + 0.65 * target_a)), 3)
        self._last_va = (smooth_v, smooth_a)

        strategy = self._select_esconv_strategy(surface, subtext, needs, smooth_v)

        self._arc_history.append((surface["emotion"], surface["intensity"], smooth_v))
        if len(self._arc_history) > self.max_arc_history:
            self._arc_history = self._arc_history[-self.max_arc_history:]

        arc = await self._emotional_arc(ctx)

        return {
            "primary": surface.get("emotion", "neutral"),
            "intensity": round(float(surface.get("intensity", 0.5)), 2),
            "valence": smooth_v,
            "arousal": smooth_a,
            "strategy": strategy,
            "subtext": subtext,
            "needs": needs,
            "arc": arc,
            "face_emotion": face_emo,
        }

    def _select_esconv_strategy(self, surface: dict, subtext: dict, needs: list, valence: float) -> str:
        emo = surface.get("emotion", "neutral")
        if subtext.get("passive_aggression"):
            return "coax_and_soften"
        if "comfort" in needs or emo in ("sad", "fearful", "disgusted"):
            return "comfort"
        if "venting" in needs or valence < -0.35:
            return "reflect_and_validate"
        if "reassurance" in needs or "advice" in needs:
            return "reassure"
        if "celebration" in needs or emo in ("happy", "excited"):
            return "celebrate"
        if "humor" in needs or emo in ("loved", "surprised"):
            return "playful_tease"
        return "chill_banter"

    async def _surface_classifier(self, text: str) -> dict:
        t = _NEGATED_EMO_RE.sub(" ", _SAFE_DOWN_LOW_CONTEXT.sub(" ", (text or "").lower()))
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
                return {"emotion": "happy", "intensity": min(1.0, 0.35 + pos_count * 0.12)}
            if neg_count > pos_count:
                return {"emotion": "sad", "intensity": min(1.0, 0.4 + neg_count * 0.12)}
            return {"emotion": "neutral", "intensity": 0.3}

        priority = {"loved": 7, "sad": 6, "fearful": 5, "angry": 4, "disgusted": 3, "surprised": 2, "happy": 1}
        best = max(scores, key=lambda e: (scores[e], priority.get(e, 0)))
        intensity = min(1.0, 0.35 + (scores[best] * 0.2))
        return {"emotion": best, "intensity": intensity}

    async def _subtext_analyzer(self, text: str, context: dict) -> dict:
        return await self.subtext_analyzer.analyze(text, context)

    async def _emotional_arc(self, context: dict = None) -> dict:
        state = (context or {}).get("state", {})
        emos = state.get("emos", {})
        if not emos and not self._arc_history:
            return {"trend": "stable", "recurring_triggers": [], "mood_pattern": "neutral"}

        trend = "stable"
        if len(self._arc_history) >= 3:
            recent_v = sum(x[2] for x in self._arc_history[-2:]) / 2.0
            prev_v = sum(x[2] for x in self._arc_history[-4:-2]) / max(1, len(self._arc_history[-4:-2]))
            if recent_v - prev_v > 0.18:
                trend = "rising"
            elif prev_v - recent_v > 0.18:
                trend = "falling"

        neg_set = ("sad", "angry", "fearful", "disgusted", "jealous")
        pos_set = ("happy", "surprised", "loved", "excited", "playful")

        if emos:
            emo_name, _ = max(emos.items(), key=lambda x: x[1])
            intense_emotions = {k: v for k, v in emos.items() if k != "neutral" and v >= 40}
            if len(intense_emotions) >= 3:
                mood_pattern = "volatile"
            elif emo_name in neg_set:
                mood_pattern = "negative"
            elif emo_name in pos_set:
                mood_pattern = "positive"
            else:
                mood_pattern = "neutral"
        else:
            last_emo = self._arc_history[-1][0]
            mood_pattern = "negative" if last_emo in neg_set else ("positive" if last_emo in pos_set else "neutral")

        counts = {}
        for item in self._arc_history:
            emo = item[0]
            if emo != "neutral":
                counts[emo] = counts.get(emo, 0) + 1
        recurring = [k for k, v in sorted(counts.items(), key=lambda x: -x[1]) if v >= 2][:3]

        return {"trend": trend, "recurring_triggers": recurring, "mood_pattern": mood_pattern}

    def _assess_needs(self, surface: dict, subtext: dict) -> list:
        return self.need_assessor.assess(surface, subtext)
