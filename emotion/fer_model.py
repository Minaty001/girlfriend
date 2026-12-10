"""
FER-2013 Facial Emotion Recognition — Pure-Python / Optional-NumPy Inference Engine.

Loads compact quantized MLP weights trained on Kaggle FER-2013 (48x48 grayscale faces)
from `models/fer_weights.json` and runs fast inference with zero PyTorch/TF deps.
"""

import base64
import io
import json
import math
import os
from typing import Optional

try:
    from PIL import Image, ImageOps
    Image.MAX_IMAGE_PIXELS = 16_000_000
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

FER_LABELS = ["angry", "disgusted", "fearful", "happy", "neutral", "sad", "surprised"]
FER_EMOJIS = {
    "angry": "😠",
    "disgusted": "🤢",
    "fearful": "😨",
    "happy": "😊",
    "neutral": "😐",
    "sad": "😢",
    "surprised": "😲",
}


def extract_fer_features_py(gray_48x48: list) -> list:
    """Extract 468 multi-scale facial expression features from a 48x48 float [0..1] list.

    Features:
      1. 12x12 pooled intensity grid (144)
      2. 6x6 cell x 8-bin gradient orientation histogram (288)
      3. 6x6 cell contrast std (36)
    """
    n = 48
    # Per-image brightness/contrast normalization
    mean = sum(gray_48x48) / 2304.0
    var = sum((v - mean) ** 2 for v in gray_48x48) / 2304.0
    std = math.sqrt(var) + 1e-5
    norm = [(v - mean) / std for v in gray_48x48]

    feats = []

    # 1. 12x12 average pooled grid (4x4 blocks)
    for gy in range(12):
        y0 = gy * 4
        for gx in range(12):
            x0 = gx * 4
            s = 0.0
            for dy in range(4):
                row = (y0 + dy) * n + x0
                s += norm[row] + norm[row + 1] + norm[row + 2] + norm[row + 3]
            feats.append(s / 16.0)

    # 2. Compute gradients for 6x6 cells (8x8 pixels each) + 8 orientation bins
    gx_arr = [0.0] * 2304
    gy_arr = [0.0] * 2304
    for y in range(n):
        ym = max(0, y - 1)
        yp = min(n - 1, y + 1)
        row = y * n
        for x in range(n):
            xm = max(0, x - 1)
            xp = min(n - 1, x + 1)
            gx_arr[row + x] = norm[row + xp] - norm[row + xm]
            gy_arr[row + x] = norm[yp * n + x] - norm[ym * n + x]

    cell_stds = []
    pi = math.pi
    for cy in range(6):
        y0 = cy * 8
        for cx in range(6):
            x0 = cx * 8
            bins = [0.0] * 8
            c_sum = 0.0
            c_sq = 0.0
            for dy in range(8):
                row = (y0 + dy) * n + x0
                for dx in range(8):
                    idx = row + dx
                    val = norm[idx]
                    c_sum += val
                    c_sq += val * val
                    dxv = gx_arr[idx]
                    dyv = gy_arr[idx]
                    mag = math.hypot(dxv, dyv)
                    if mag > 1e-6:
                        ang = math.atan2(dyv, dxv)
                        if ang < 0:
                            ang += pi
                        b = int((ang / pi) * 8.0)
                        if b >= 8:
                            b = 7
                        bins[b] += mag
            b_norm = math.sqrt(sum(b * b for b in bins)) + 1e-5
            feats.extend(b / b_norm for b in bins)
            c_mean = c_sum / 64.0
            c_var = max(0.0, (c_sq / 64.0) - (c_mean * c_mean))
            cell_stds.append(math.sqrt(c_var))

    feats.extend(cell_stds)
    return feats


class FEREmotionClassifier:
    """Loads trained FER-2013 MLP weights and classifies facial expressions."""

    def __init__(self, weights_path: Optional[str] = None):
        if weights_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            weights_path = os.path.join(base_dir, "models", "fer_weights.json")
        self.weights_path = weights_path
        self._model = None

    def _load(self):
        if self._model is not None:
            return self._model
        if not os.path.exists(self.weights_path):
            return None
        with open(self.weights_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        # Decode int8 quantized W1 if present
        if "w1_b64" in data:
            raw = base64.b64decode(data["w1_b64"])
            w1_int8 = [b - 256 if b > 127 else b for b in raw]
            scale = float(data["w1_scale"])
            in_dim = int(data["in_dim"])
            hid_dim = int(data["hid_dim"])
            w1 = [
                [w1_int8[i * hid_dim + j] * scale for j in range(hid_dim)]
                for i in range(in_dim)
            ]
        else:
            w1 = data["w1"]

        self._model = {
            "labels": data.get("labels", FER_LABELS),
            "mean": data["feat_mean"],
            "std": data["feat_std"],
            "w1": w1,
            "b1": data["b1"],
            "w2": data["w2"],
            "b2": data["b2"],
            "metrics": data.get("metrics", {}),
        }
        return self._model

    def is_ready(self) -> bool:
        return self._load() is not None

    def predict_pixels(self, gray_48x48: list) -> dict:
        """Predict emotion from 2304 normalized [0..1] grayscale pixels."""
        if len(gray_48x48) != 2304:
            raise ValueError(f"Expected 2304 pixels (48x48), got {len(gray_48x48)}")

        model = self._load()
        if model is None:
            return {
                "emotion": "neutral",
                "emoji": "😐",
                "confidence": 0.0,
                "probabilities": {lbl: 0.0 for lbl in FER_LABELS},
                "trained_model_loaded": False,
            }

        feats = extract_fer_features_py(gray_48x48)
        f_mean = model["mean"]
        f_std = model["std"]
        x = [(feats[i] - f_mean[i]) / (f_std[i] + 1e-6) for i in range(len(feats))]

        w1 = model["w1"]
        b1 = model["b1"]
        hid_dim = len(b1)
        h = [0.0] * hid_dim
        for j in range(hid_dim):
            s = b1[j]
            for i in range(len(x)):
                s += x[i] * w1[i][j]
            h[j] = s if s > 0.0 else 0.0

        w2 = model["w2"]
        b2 = model["b2"]
        n_cls = len(b2)
        logits = [0.0] * n_cls
        for k in range(n_cls):
            s = b2[k]
            for j in range(hid_dim):
                s += h[j] * w2[j][k]
            logits[k] = s

        max_l = max(logits)
        exps = [math.exp(l - max_l) for l in logits]
        sum_e = sum(exps) or 1.0
        probs = [e / sum_e for e in exps]

        labels = model["labels"]
        best_idx = max(range(n_cls), key=lambda i: probs[i])
        best_label = labels[best_idx]
        return {
            "emotion": best_label,
            "emoji": FER_EMOJIS.get(best_label, "😐"),
            "confidence": round(probs[best_idx], 4),
            "probabilities": {labels[i]: round(probs[i], 4) for i in range(n_cls)},
            "trained_model_loaded": True,
        }

    def predict_image_bytes(self, raw_bytes: bytes) -> dict:
        """Decode image bytes (PNG/JPEG/WebP), portrait-crop, contrast-normalize, and classify with TTA."""
        if not HAS_PIL:
            raise RuntimeError("Pillow (PIL) is required on the backend to decode uploaded images.")
        try:
            img = Image.open(io.BytesIO(raw_bytes))
            img = ImageOps.exif_transpose(img).convert("L")
            if max(img.size) > 1024:
                img.thumbnail((1024, 1024), Image.Resampling.BILINEAR)
        except Exception as exc:
            raise ValueError(f"Unsupported or oversized image: {exc}") from exc
        w, h = img.size
        min_side = min(w, h)
        if min_side <= 0:
            raise ValueError("Image has empty dimensions")
        side = min(min_side, max(min(min_side, 48), int(round(min_side * 0.72)))) if min_side > 72 else min_side
        sx = max(0, min(w - side, (w - side) // 2))
        sy = max(0, min(h - side, int(round((h - side) * 0.36))))
        if side < w or side < h:
            img = img.crop((sx, sy, sx + side, sy + side))
        img = img.resize((48, 48), Image.Resampling.BILINEAR)

        get_px = getattr(img, "get_flattened_data", img.getdata)
        pixels = [p / 255.0 for p in get_px()]
        sp = sorted(pixels)
        p_low = sp[int(len(sp) * 0.02)]
        p_high = sp[int(len(sp) * 0.98)]
        span = p_high - p_low
        if span >= 0.04:
            gain = min(3.2, 1.0 / span)
            pixels = [max(0.0, min(1.0, (p - p_low) * gain)) for p in pixels]

        res_a = self.predict_pixels(pixels)
        if not res_a.get("trained_model_loaded"):
            return res_a

        flipped = []
        for y in range(48):
            row = y * 48
            for x in range(48):
                flipped.append(pixels[row + (47 - x)])
        res_b = self.predict_pixels(flipped)

        merged = {}
        for lbl in res_a["probabilities"]:
            p = 0.65 * res_a["probabilities"][lbl] + 0.35 * res_b["probabilities"].get(lbl, 0.0)
            merged[lbl] = round(p, 4)
        best_lbl = max(merged, key=lambda k: merged[k])
        return {
            "emotion": best_lbl,
            "emoji": FER_EMOJIS.get(best_lbl, "😐"),
            "confidence": merged[best_lbl],
            "probabilities": merged,
            "trained_model_loaded": True,
        }
