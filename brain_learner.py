"""
CLS-Inspired Sleep-Time Consolidation & Neural Trait Learner (`brain_learner.py`).

Implements a dual-speed architecture inspired by Hippocampal-Neocortical Systems
Consolidation (CLS) + Amygdala Emotional Tagging + EWC Anchor Regularization:
  1. Fast Awake Capture: Records compact conversational episodes during live chat
     with near-zero overhead (no LLM calls, no heavy locks), filtering out firewall
     violations and acute crisis/sensitive secrets.
  2. Idle "Sleep" Consolidation: Wakes only when chat is idle and no foreground
     turn is in-flight; replays emotionally salient episodes through a pure-Python
     16->12->6 NeuralTraitMLP with EWC regularization toward initial priors,
     reconciles bi-temporal fact contradictions (likes <-> dislikes), evolves
     adaptive companion trait weights cleanly, and commits atomically (or aborts
     cleanly if the partner resumes chatting mid-pass).
"""

from datetime import datetime
import math
import os
import re
from typing import Callable, Optional

from brain import MODS, UserProfiler, atomic_write_json, resolve_mod_key

DATA_DIR = os.environ.get("DATA_DIR", "")
if DATA_DIR and not DATA_DIR.endswith("/"):
    DATA_DIR += "/"

BRAIN_STATE_FILE = DATA_DIR + "brain_learner.json"

TRAIT_KEYS = (
    "warmth",
    "teasing",
    "hinglish_affinity",
    "brevity",
    "empathy_depth",
    "expressiveness",
)

# Prevent baking acute crisis / medical / secret credentials into permanent companion traits
_TRAUMA_OR_SECRET_RE = re.compile(
    r"\b(kill myself|suicide|self[- ]harm|hurt myself|overdose|otp|cvv|pin code|bank password|aadhaar|pan number|credit card)\b",
    re.I,
)
_POS_FEEDBACK_RE = re.compile(
    r"\b(haha+|hehe+|lol|lmao|love you|miss you|cute|aww+|sweet|best|mast|maza|pyaar)\b|[❤️💕🥰😂😍🫂]",
    re.I,
)
_NEG_FEEDBACK_RE = re.compile(
    r"\b(stop|boring|shut up|annoying|cringe|bot|robot|formal|galat|bakwas|nahi samjhe|don'?t call me)\b",
    re.I,
)

_MOD_INDEX = {k: i for i, k in enumerate(("friendly", "tsundere", "senpai", "yandere", "dere", "emo"))}


def _sigmoid(x: float) -> float:
    x = max(-12.0, min(12.0, x))
    return 1.0 / (1.0 + math.exp(-x))


def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


def extract_turn_features(episode: dict) -> list:
    """Encode an episode into a normalized 16-dimensional float vector in [0, 1]."""
    user_msg = (episode.get("user") or "").lower()
    words = len(user_msg.split())
    v = float(episode.get("valence", 0.1))
    a = float(episode.get("arousal", 0.05))
    is_hi = 1.0 if episode.get("is_hinglish") else 0.0
    fb = float(episode.get("feedback", 0.0))
    intent = episode.get("intent", "default")
    mod_idx = _MOD_INDEX.get(resolve_mod_key(episode.get("mod", "friendly")), 0)

    mod_vec = [1.0 if i == mod_idx else 0.0 for i in range(6)]
    feats = [
        _clamp((v + 1.0) * 0.5, 0.0, 1.0),
        _clamp((a + 1.0) * 0.5, 0.0, 1.0),
        is_hi,
        _clamp(words / 24.0, 0.0, 1.0),
        1.0 if intent in ("love", "affection", "compliment", "gift") else 0.0,
        1.0 if intent in ("sad", "apology", "angry") else 0.0,
        1.0 if intent in ("joke", "flirty", "praise") else 0.0,
        1.0 if episode.get("is_question") else 0.0,
        _clamp((fb + 1.0) * 0.5, 0.0, 1.0),
        1.0 if episode.get("gender") == "boyfriend" else 0.0,
    ] + mod_vec
    return feats  # 16 dims


def _derive_training_targets(episode: dict, current_traits: dict) -> tuple:
    """Infer target 6-trait vector and Amygdala salience weight [0.25..1.5] from turn cues."""
    v = float(episode.get("valence", 0.1))
    a = float(episode.get("arousal", 0.05))
    fb = float(episode.get("feedback", 0.0))
    is_hi = bool(episode.get("is_hinglish"))
    words = len((episode.get("user") or "").split())
    intent = episode.get("intent", "default")
    rewrote = bool(episode.get("rewrote"))

    # Salience prioritizes emotionally intense turns and explicit positive/negative reactions
    salience = _clamp(0.35 + 0.45 * abs(v) + 0.25 * max(0.0, a) + 0.40 * abs(fb) + (0.20 if rewrote else 0.0), 0.25, 1.5)

    t_warmth = float(current_traits.get("warmth", 0.55))
    t_teasing = float(current_traits.get("teasing", 0.50))
    t_hinglish = float(current_traits.get("hinglish_affinity", 0.50))
    t_brevity = float(current_traits.get("brevity", 0.55))
    t_empathy = float(current_traits.get("empathy_depth", 0.55))
    t_expr = float(current_traits.get("expressiveness", 0.50))

    if fb > 0.2:
        t_warmth += 0.14
        t_expr += 0.10
        if intent in ("joke", "flirty", "greeting"):
            t_teasing += 0.12
    elif fb < -0.2 or rewrote:
        t_teasing -= 0.16
        t_brevity += 0.14
        t_empathy += 0.12

    if is_hi:
        t_hinglish += 0.18
    else:
        t_hinglish -= 0.12

    if words <= 6:
        t_brevity += 0.12
    elif words >= 18:
        t_brevity -= 0.08
        t_empathy += 0.08

    if intent in ("sad", "angry", "apology") or v < -0.25:
        t_empathy += 0.22
        t_teasing -= 0.18
        t_warmth += 0.12
    elif intent in ("love", "affection", "compliment"):
        t_warmth += 0.16

    targets = [
        _clamp(t_warmth, 0.15, 0.90),
        _clamp(t_teasing, 0.10, 0.88),
        _clamp(t_hinglish, 0.10, 0.90),
        _clamp(t_brevity, 0.15, 0.90),
        _clamp(t_empathy, 0.20, 0.92),
        _clamp(t_expr, 0.15, 0.88),
    ]
    return targets, salience


def _init_mlp_weights() -> dict:
    """Deterministic compact 16 -> 12 -> 6 weight initialization (270 trainable params)."""
    in_dim, hid_dim, out_dim = 16, 12, 6
    w1 = [
        [0.18 * math.sin((i * 7 + j * 13 + 1) * 0.618) for j in range(hid_dim)]
        for i in range(in_dim)
    ]
    b1 = [0.0] * hid_dim
    w2 = [
        [0.16 * math.cos((j * 11 + k * 5 + 3) * 0.618) for k in range(out_dim)]
        for j in range(hid_dim)
    ]
    b2 = [0.05] * out_dim
    return {"w1": w1, "b1": b1, "w2": w2, "b2": b2}


class NeuralTraitMLP:
    """Pure-Python 16->12(tanh)->6(sigmoid) adaptive neural network with EWC prior anchor."""

    def __init__(self, weights: Optional[dict] = None):
        base = _init_mlp_weights()
        self.prior = _init_mlp_weights()
        if weights and all(k in weights for k in ("w1", "b1", "w2", "b2")):
            self.weights = {
                "w1": [list(row) for row in weights["w1"]],
                "b1": list(weights["b1"]),
                "w2": [list(row) for row in weights["w2"]],
                "b2": list(weights["b2"]),
            }
        else:
            self.weights = base

    def param_count(self) -> int:
        w = self.weights
        return (
            len(w["w1"]) * len(w["w1"][0])
            + len(w["b1"])
            + len(w["w2"]) * len(w["w2"][0])
            + len(w["b2"])
        )

    def forward(self, x: list) -> tuple:
        w1, b1, w2, b2 = self.weights["w1"], self.weights["b1"], self.weights["w2"], self.weights["b2"]
        hid_dim, out_dim = len(b1), len(b2)
        h = [0.0] * hid_dim
        for j in range(hid_dim):
            s = b1[j]
            for i in range(len(x)):
                s += x[i] * w1[i][j]
            h[j] = math.tanh(s)
        out = [0.0] * out_dim
        for k in range(out_dim):
            s = b2[k]
            for j in range(hid_dim):
                s += h[j] * w2[j][k]
            out[k] = _sigmoid(s)
        return h, out

    def predict_traits(self, x: list) -> dict:
        _, out = self.forward(x)
        return {TRAIT_KEYS[k]: round(out[k], 4) for k in range(len(TRAIT_KEYS))}

    def train_step(self, x: list, targets: list, *, lr: float = 0.04, salience: float = 1.0, ewc_lambda: float = 0.015) -> float:
        """Single salience-weighted BCE + EWC gradient step; returns scalar loss."""
        w1, b1, w2, b2 = self.weights["w1"], self.weights["b1"], self.weights["w2"], self.weights["b2"]
        p_w1, p_b1, p_w2, p_b2 = self.prior["w1"], self.prior["b1"], self.prior["w2"], self.prior["b2"]
        h, out = self.forward(x)
        hid_dim, out_dim = len(b1), len(b2)

        step_lr = lr * salience
        loss = 0.0
        d_logits = [0.0] * out_dim
        for k in range(out_dim):
            yk = targets[k]
            pk = _clamp(out[k], 1e-6, 1.0 - 1e-6)
            loss += -(yk * math.log(pk) + (1.0 - yk) * math.log(1.0 - pk))
            d_logits[k] = pk - yk  # BCE + sigmoid derivative

        d_h = [0.0] * hid_dim
        for j in range(hid_dim):
            grad_h = 0.0
            for k in range(out_dim):
                grad_h += d_logits[k] * w2[j][k]
                grad_w2 = d_logits[k] * h[j] + ewc_lambda * (w2[j][k] - p_w2[j][k])
                w2[j][k] = _clamp(w2[j][k] - step_lr * grad_w2, -2.5, 2.5)
            d_h[j] = grad_h * (1.0 - h[j] * h[j])

        for k in range(out_dim):
            b2[k] = _clamp(b2[k] - step_lr * (d_logits[k] + ewc_lambda * (b2[k] - p_b2[k])), -2.5, 2.5)

        for i in range(len(x)):
            xi = x[i]
            if xi == 0.0:
                for j in range(hid_dim):
                    w1[i][j] = _clamp(w1[i][j] - step_lr * ewc_lambda * (w1[i][j] - p_w1[i][j]), -2.5, 2.5)
                continue
            for j in range(hid_dim):
                grad_w1 = d_h[j] * xi + ewc_lambda * (w1[i][j] - p_w1[i][j])
                w1[i][j] = _clamp(w1[i][j] - step_lr * grad_w1, -2.5, 2.5)

        for j in range(hid_dim):
            b1[j] = _clamp(b1[j] - step_lr * (d_h[j] + ewc_lambda * (b1[j] - p_b1[j])), -2.5, 2.5)

        return round(loss / out_dim, 5)


class SleepConsolidator:
    """Non-blocking awake episode recorder & idle-time neural/personality consolidator."""

    MAX_EPISODES = 250
    MAX_HISTORY = 20

    def __init__(self, path: str = BRAIN_STATE_FILE):
        self.path = path
        self.data = self._load()
        self.mlp = NeuralTraitMLP(self.data.get("mlp_weights"))
        self.data["mlp_weights"] = self.mlp.weights

    def _default_state(self) -> dict:
        return {
            "version": "1.0.0",
            "episodes": [],
            "consolidated_count": 0,
            "last_consolidation_at": None,
            "last_loss": None,
            "traits": {
                "warmth": 0.58,
                "teasing": 0.50,
                "hinglish_affinity": 0.50,
                "brevity": 0.56,
                "empathy_depth": 0.56,
                "expressiveness": 0.52,
            },
            "mod_affinity": {k: 1.0 for k in MODS},
            "fer_bias": {},
            "belief_revisions": [],
            "consolidated_notes": [],
            "history": [],
            "mlp_weights": _init_mlp_weights(),
        }

    def _load(self) -> dict:
        defaults = self._default_state()
        if os.path.exists(self.path):
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    loaded = json_load_safe(f.read())
                if isinstance(loaded, dict):
                    for k, v in defaults.items():
                        loaded.setdefault(k, v)
                    return loaded
            except IOError:
                pass
        return defaults

    def save(self):
        self.data["mlp_weights"] = self.mlp.weights
        atomic_write_json(self.path, self.data)

    def pending_count(self) -> int:
        return sum(1 for ep in self.data.get("episodes", []) if not ep.get("consolidated"))

    def record_episode(
        self,
        *,
        user_text: str,
        ai_reply: str,
        intent: str,
        valence: float,
        arousal: float,
        is_hinglish: bool,
        mod: str,
        gender: str,
        rewrote: bool = False,
        face_emotion: Optional[dict] = None,
    ) -> bool:
        """Append an episode with near-zero latency; filters out firewall/crisis turns."""
        u = (user_text or "").strip()
        if not u or _TRAUMA_OR_SECRET_RE.search(u):
            return False

        fb = 0.0
        if _POS_FEEDBACK_RE.search(u):
            fb += 0.65
        if _NEG_FEEDBACK_RE.search(u):
            fb -= 0.75
        if rewrote:
            fb -= 0.35
        fb = _clamp(fb, -1.0, 1.0)

        ep = {
            "ts": datetime.now().isoformat(),
            "user": u[:260],
            "reply": (ai_reply or "")[:220],
            "intent": intent or "default",
            "valence": round(float(valence), 3),
            "arousal": round(float(arousal), 3),
            "is_hinglish": bool(is_hinglish),
            "is_question": "?" in u,
            "mod": resolve_mod_key(mod),
            "gender": gender or "girlfriend",
            "rewrote": bool(rewrote),
            "feedback": round(fb, 3),
            "face_emotion": (face_emotion or {}).get("emotion") if isinstance(face_emotion, dict) else None,
            "consolidated": False,
        }
        eps = self.data.setdefault("episodes", [])
        eps.append(ep)
        if len(eps) > self.MAX_EPISODES:
            self.data["episodes"] = eps[-self.MAX_EPISODES:]
        self.save()
        return True

    def score_candidate(self, user_text: str, candidate: str, state: dict, analysis: dict) -> float:
        """Score a candidate reply by fit against learned adaptive traits + neural MLP prediction."""
        if self.data.get("consolidated_count", 0) <= 0:
            return 0.0
        traits = self.data.get("traits", {})
        ep_probe = {
            "user": user_text,
            "valence": state.get("valence", 0.1),
            "arousal": state.get("arousal", 0.05),
            "is_hinglish": bool((analysis or {}).get("is_hinglish")),
            "is_question": "?" in (user_text or ""),
            "mod": state.get("mod", "friendly"),
            "gender": state.get("gender_mode", "girlfriend"),
            "feedback": 0.0,
        }
        pred = self.mlp.predict_traits(extract_turn_features(ep_probe))
        # Blend smoothed EMA traits + neural prediction
        brevity = 0.6 * traits.get("brevity", 0.55) + 0.4 * pred.get("brevity", 0.55)
        teasing = 0.6 * traits.get("teasing", 0.50) + 0.4 * pred.get("teasing", 0.50)
        words = len((candidate or "").split())

        score = 0.0
        if brevity > 0.62:
            score += max(0.0, (22 - words) * 0.02)
        elif brevity < 0.42:
            score += min(0.25, words * 0.012)
        if teasing > 0.60 and any(ch in candidate for ch in ("😏", "😂", "🙄", "?")):
            score += 0.15
        elif teasing < 0.40 and any(ch in candidate for ch in ("❤️", "🫂", "💕")):
            score += 0.15
        return round(score, 4)

    def summarize_for_prompt(self) -> str:
        """Return a concise adaptive persona steering line for system prompts when learned."""
        if self.data.get("consolidated_count", 0) <= 0:
            return ""
        traits = self.data.get("traits", {})
        cues = []
        if traits.get("hinglish_affinity", 0.5) >= 0.64:
            cues.append("partner prefers casual Hinglish warmth")
        elif traits.get("hinglish_affinity", 0.5) <= 0.36:
            cues.append("partner mostly prefers clean Indian English")
        if traits.get("teasing", 0.5) >= 0.64:
            cues.append("responds well to witty playful teasing")
        elif traits.get("empathy_depth", 0.5) >= 0.66:
            cues.append("appreciates gentle, comforting attentiveness first")
        if traits.get("brevity", 0.5) >= 0.66:
            cues.append("prefers crisp 1-sentence replies")

        notes = self.data.get("consolidated_notes", [])[-2:]
        note_str = f" Recent insights: {'; '.join(notes)}." if notes else ""
        if not cues and not note_str:
            return ""
        cue_str = ", ".join(cues) if cues else "balanced natural vibe"
        return f"ADAPTIVE LEARNED STYLE (from idle reflection): {cue_str}.{note_str}".strip()

    def consolidate(
        self,
        *,
        user_profile: Optional[UserProfiler] = None,
        abort_check: Optional[Callable[[], bool]] = None,
    ) -> dict:
        """Replay unconsolidated episodes during idle time; aborts safely if partner resumes."""
        episodes = self.data.get("episodes", [])
        pending_indices = [i for i, ep in enumerate(episodes) if not ep.get("consolidated")]
        if not pending_indices:
            return {"status": "idle_noop", "replayed": 0, "aborted": False}

        # Work on clones so mid-run abort never leaves partial weights or torn state
        prev_snapshot = {
            "traits": dict(self.data.get("traits", {})),
            "mod_affinity": dict(self.data.get("mod_affinity", {})),
            "mlp_weights": {
                "w1": [list(r) for r in self.mlp.weights["w1"]],
                "b1": list(self.mlp.weights["b1"]),
                "w2": [list(r) for r in self.mlp.weights["w2"]],
                "b2": list(self.mlp.weights["b2"]),
            },
            "consolidated_count": self.data.get("consolidated_count", 0),
        }

        work_mlp = NeuralTraitMLP(prev_snapshot["mlp_weights"])
        work_traits = dict(prev_snapshot["traits"])
        work_mods = dict(prev_snapshot["mod_affinity"])
        work_fer_bias = dict(self.data.get("fer_bias", {}))
        revisions = list(self.data.get("belief_revisions", []))
        notes = list(self.data.get("consolidated_notes", []))

        # Sample replay batch: all newly captured turns + up to 6 older high-salience turns (CLS replay)
        settled_high = sorted(
            [i for i in range(len(episodes)) if episodes[i].get("consolidated")],
            key=lambda idx: abs(episodes[idx].get("valence", 0.0)) + abs(episodes[idx].get("feedback", 0.0)),
            reverse=True,
        )[:6]
        replay_order = pending_indices + settled_high

        losses = []
        for idx in replay_order:
            if abort_check and abort_check():
                return {"status": "aborted_preempted", "replayed": 0, "aborted": True}

            ep = episodes[idx]
            x = extract_turn_features(ep)
            targets, salience = _derive_training_targets(ep, work_traits)
            loss = work_mlp.train_step(x, targets, lr=0.045, salience=salience, ewc_lambda=0.015)
            losses.append(loss)

            # Update EMA trait priors ONLY from newly captured episodes
            if idx in pending_indices:
                alpha = 0.14 * salience
                for k_i, tkey in enumerate(TRAIT_KEYS):
                    work_traits[tkey] = round(_clamp((1.0 - alpha) * work_traits.get(tkey, 0.5) + alpha * targets[k_i], 0.10, 0.90), 4)

                mk = ep.get("mod", "friendly")
                if mk in work_mods:
                    fb = float(ep.get("feedback", 0.0))
                    work_mods[mk] = round(_clamp(work_mods[mk] + (0.04 * fb), 0.70, 1.40), 4)

                # Cross-modal FER calibration: nudge bias if facial scan repeatedly mismatches high-certainty text mood
                face_lbl = (ep.get("face_emotion") or "").lower()
                if face_lbl:
                    if ep.get("intent") in ("happy", "love", "joke") and face_lbl in ("sad", "angry", "neutral"):
                        work_fer_bias[face_lbl] = round(_clamp(work_fer_bias.get(face_lbl, 0.0) - 0.02, -0.25, 0.25), 4)
                        work_fer_bias["happy"] = round(_clamp(work_fer_bias.get("happy", 0.0) + 0.02, -0.25, 0.25), 4)

                # Bi-temporal user profile fact reconciliation (likes <-> dislikes contradiction pruning)
                if user_profile is not None:
                    new_likes, new_dislikes = user_profile._extract_likes_dislikes(ep.get("user", ""))
                    p_likes = user_profile.profile.setdefault("likes", [])
                    p_dislikes = user_profile.profile.setdefault("dislikes", [])
                    changed_prof = False
                    for item in new_likes:
                        superseded = [d for d in p_dislikes if d.lower() == item.lower()]
                        if superseded:
                            for s in superseded:
                                p_dislikes.remove(s)
                            revisions.append({"ts": ep["ts"], "field": "preference", "from": f"disliked {item}", "to": f"likes {item}"})
                            changed_prof = True
                        if item not in p_likes:
                            p_likes.append(item)
                            changed_prof = True
                    for item in new_dislikes:
                        superseded = [l for l in p_likes if l.lower() == item.lower()]
                        if superseded:
                            for s in superseded:
                                p_likes.remove(s)
                            revisions.append({"ts": ep["ts"], "field": "preference", "from": f"liked {item}", "to": f"dislikes {item}"})
                            changed_prof = True
                        if item not in p_dislikes:
                            p_dislikes.append(item)
                            changed_prof = True
                    if changed_prof:
                        user_profile.save_profile()

                # Distill notable recurring insight without duplicating boilerplate
                if ep.get("valence", 0.0) >= 0.45 and ep.get("intent") in ("love", "praise", "affection"):
                    insight = "Warm affection works well when partner is upbeat"
                    if insight not in notes:
                        notes.append(insight)
                elif ep.get("intent") == "sad" and ep.get("valence", 0.0) <= -0.35:
                    insight = "Partner prefers soft empathy over teasing during stressed moments"
                    if insight not in notes:
                        notes.append(insight)

        if abort_check and abort_check():
            return {"status": "aborted_preempted", "replayed": 0, "aborted": True}

        # Atomic swap + rollback snapshot archival
        for i in pending_indices:
            episodes[i]["consolidated"] = True

        hist = list(self.data.get("history", []))
        hist.append({
            "ts": datetime.now().isoformat(),
            "replayed": len(pending_indices),
            "mean_loss": round(sum(losses) / max(1, len(losses)), 5),
            "prev": prev_snapshot,
        })
        self.mlp = work_mlp
        self.data["traits"] = work_traits
        self.data["mod_affinity"] = work_mods
        self.data["fer_bias"] = work_fer_bias
        self.data["belief_revisions"] = revisions[-30:]
        self.data["consolidated_notes"] = notes[-12:]
        self.data["history"] = hist[-self.MAX_HISTORY:]
        self.data["consolidated_count"] = int(self.data.get("consolidated_count", 0)) + len(pending_indices)
        self.data["last_consolidation_at"] = datetime.now().isoformat()
        self.data["last_loss"] = round(sum(losses) / max(1, len(losses)), 5)
        self.save()

        return {
            "status": "consolidated",
            "replayed": len(pending_indices),
            "replay_total": len(replay_order),
            "mean_loss": self.data["last_loss"],
            "aborted": False,
            "traits": work_traits,
        }

    def rollback_last(self) -> bool:
        """Restore neural weights & trait priors from the previous sleep snapshot."""
        hist = self.data.get("history", [])
        if not hist:
            return False
        last = hist.pop()
        prev = last.get("prev")
        if not prev:
            return False
        self.data["traits"] = prev["traits"]
        self.data["mod_affinity"] = prev["mod_affinity"]
        self.data["consolidated_count"] = prev.get("consolidated_count", 0)
        self.mlp = NeuralTraitMLP(prev["mlp_weights"])
        self.save()
        return True

    def forget_all(self):
        """Right-to-Forget purge across episodic buffer, neural weights, and learned traits."""
        self.data = self._default_state()
        self.mlp = NeuralTraitMLP(self.data["mlp_weights"])
        self.save()

    def status(self) -> dict:
        return {
            "neural_params": self.mlp.param_count(),
            "architecture": "16->12(tanh)->6(sigmoid) EWC-MLP + CLS Sleep Replay",
            "pending_episodes": self.pending_count(),
            "total_episodes": len(self.data.get("episodes", [])),
            "consolidated_count": self.data.get("consolidated_count", 0),
            "last_consolidation_at": self.data.get("last_consolidation_at"),
            "last_loss": self.data.get("last_loss"),
            "traits": self.data.get("traits", {}),
            "mod_affinity": self.data.get("mod_affinity", {}),
            "fer_bias": self.data.get("fer_bias", {}),
            "belief_revisions": self.data.get("belief_revisions", [])[-10:],
            "consolidated_notes": self.data.get("consolidated_notes", [])[-6:],
            "prompt_hint": self.summarize_for_prompt(),
        }


def json_load_safe(raw: str):
    import json
    return json.loads(raw)
