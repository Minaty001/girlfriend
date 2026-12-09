# ─── Emotion Engine & FER-2013 Model ────────────────────────────
from .engine import EmotionEngine, FER_TO_COMPANION
from .fer_model import FEREmotionClassifier, FER_LABELS, FER_EMOJIS

__all__ = ["EmotionEngine", "FEREmotionClassifier", "FER_LABELS", "FER_EMOJIS", "FER_TO_COMPANION"]
