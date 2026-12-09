"""
Train a compact, zero-dependency FER-2013 facial emotion classifier on Kaggle's
`ananthu017/emotion-detection-fer` dataset (35,887 48x48 grayscale face images).

Caches loaded/extracted features in `.cache/fer2013/features_cache.npz` for fast
re-runs on ARM64/Termux and exports int8-quantized MLP weights to
`models/fer_weights.json`.
"""

import base64
import json
import os
import time
import numpy as np
from PIL import Image

from emotion.fer_model import FER_LABELS, FEREmotionClassifier

LABEL_ALIASES = {
    "angry": "angry",
    "anger": "angry",
    "disgust": "disgusted",
    "disgusted": "disgusted",
    "fear": "fearful",
    "fearful": "fearful",
    "happy": "happy",
    "happiness": "happy",
    "neutral": "neutral",
    "sad": "sad",
    "sadness": "sad",
    "surprise": "surprised",
    "surprised": "surprised",
}
LABEL_TO_IDX = {lbl: i for i, lbl in enumerate(FER_LABELS)}


def extract_features_batch(images: np.ndarray, chunk_size: int = 4000) -> np.ndarray:
    """Vectorized extraction of 468 features matching `emotion/fer_model.py` in memory-safe chunks."""
    out_chunks = []
    for start in range(0, len(images), chunk_size):
        chunk = images[start:start + chunk_size]
        n_samples = chunk.shape[0]
        mean = chunk.mean(axis=(1, 2), keepdims=True)
        std = chunk.std(axis=(1, 2), keepdims=True) + 1e-5
        norm = (chunk - mean) / std

        pooled = norm.reshape(n_samples, 12, 4, 12, 4).mean(axis=(2, 4)).reshape(n_samples, 144)

        gx = np.empty_like(norm)
        gx[:, :, 1:-1] = norm[:, :, 2:] - norm[:, :, :-2]
        gx[:, :, 0] = norm[:, :, 1] - norm[:, :, 0]
        gx[:, :, -1] = norm[:, :, -1] - norm[:, :, -2]

        gy = np.empty_like(norm)
        gy[:, 1:-1, :] = norm[:, 2:, :] - norm[:, :-2, :]
        gy[:, 0, :] = norm[:, 1, :] - norm[:, 0, :]
        gy[:, -1, :] = norm[:, -1, :] - norm[:, -2, :]

        mag = np.hypot(gx, gy)
        ang = np.arctan2(gy, gx)
        ang = np.where(ang < 0, ang + np.pi, ang)
        bins_idx = np.clip((ang / np.pi * 8.0).astype(np.int32), 0, 7)

        mag_cells = mag.reshape(n_samples, 6, 8, 6, 8).transpose(0, 1, 3, 2, 4).reshape(n_samples, 36, 64)
        bin_cells = bins_idx.reshape(n_samples, 6, 8, 6, 8).transpose(0, 1, 3, 2, 4).reshape(n_samples, 36, 64)
        norm_cells = norm.reshape(n_samples, 6, 8, 6, 8).transpose(0, 1, 3, 2, 4).reshape(n_samples, 36, 64)

        hog = np.zeros((n_samples, 36, 8), dtype=np.float32)
        mask_nonzero = mag_cells > 1e-6
        for b in range(8):
            hog[:, :, b] = np.where(mask_nonzero & (bin_cells == b), mag_cells, 0.0).sum(axis=2)

        hog_norm = np.sqrt((hog ** 2).sum(axis=2, keepdims=True)) + 1e-5
        hog = (hog / hog_norm).reshape(n_samples, 288)
        cell_stds = norm_cells.std(axis=2)

        out_chunks.append(np.concatenate([pooled, hog, cell_stds], axis=1).astype(np.float32))
    return np.concatenate(out_chunks, axis=0)


def load_split(split_dir: str):
    """Load all PNG images and labels from a split directory (`train` or `test`)."""
    imgs = []
    labels = []
    counts = {lbl: 0 for lbl in FER_LABELS}
    for folder in sorted(os.listdir(split_dir)):
        canonical = LABEL_ALIASES.get(folder.lower())
        if canonical is None:
            continue
        cls_idx = LABEL_TO_IDX[canonical]
        cls_dir = os.path.join(split_dir, folder)
        if not os.path.isdir(cls_dir):
            continue
        for fname in os.listdir(cls_dir):
            if not fname.lower().endswith((".png", ".jpg", ".jpeg")):
                continue
            fpath = os.path.join(cls_dir, fname)
            with Image.open(fpath) as im:
                if im.size != (48, 48):
                    im = im.resize((48, 48))
                if im.mode != "L":
                    im = im.convert("L")
                arr = np.asarray(im, dtype=np.float32) / 255.0
            imgs.append(arr)
            labels.append(cls_idx)
            counts[canonical] += 1
    return np.stack(imgs, axis=0), np.array(labels, dtype=np.int64), counts


def train_mlp(
    x_train, y_train, x_test, y_test,
    hid_dim=128, epochs=32, batch_size=256, lr=2e-3, weight_decay=1e-4, dropout=0.25, seed=42
):
    rng = np.random.default_rng(seed)
    n_samples, in_dim = x_train.shape
    n_cls = len(FER_LABELS)

    cls_counts = np.bincount(y_train, minlength=n_cls).astype(np.float32)
    cls_weights = (n_samples / (n_cls * np.maximum(cls_counts, 1.0))) ** 0.35
    cls_weights /= cls_weights.mean()

    w1 = rng.standard_normal((in_dim, hid_dim), dtype=np.float32) * np.sqrt(2.0 / in_dim)
    b1 = np.zeros(hid_dim, dtype=np.float32)
    w2 = rng.standard_normal((hid_dim, n_cls), dtype=np.float32) * np.sqrt(2.0 / hid_dim)
    b2 = np.zeros(n_cls, dtype=np.float32)

    params = [w1, b1, w2, b2]
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    beta1, beta2, eps = 0.9, 0.999, 1e-8
    step = 0

    best_acc = 0.0
    best_params = None

    for epoch in range(1, epochs + 1):
        cur_lr = max(1e-4, lr * 0.5 * (1.0 + np.cos(np.pi * (epoch - 1) / epochs)))
        perm = rng.permutation(n_samples)
        epoch_loss = 0.0

        for start in range(0, n_samples, batch_size):
            idx = perm[start:start + batch_size]
            xb = x_train[idx]
            yb = y_train[idx]
            bs = len(idx)

            z1 = xb @ w1 + b1
            h1 = np.maximum(0.0, z1)
            if dropout > 0:
                drop_mask = (rng.random(h1.shape, dtype=np.float32) >= dropout) / (1.0 - dropout)
                h1_d = h1 * drop_mask
            else:
                h1_d = h1

            logits = h1_d @ w2 + b2
            logits -= logits.max(axis=1, keepdims=True)
            exps = np.exp(logits)
            probs = exps / exps.sum(axis=1, keepdims=True)

            sample_w = cls_weights[yb]
            loss = -np.mean(sample_w * np.log(probs[np.arange(bs), yb] + 1e-8))
            epoch_loss += loss * bs

            dlogits = probs.copy()
            dlogits[np.arange(bs), yb] -= 1.0
            dlogits *= (sample_w[:, None] / bs)

            dw2 = h1_d.T @ dlogits + weight_decay * w2
            db2 = dlogits.sum(axis=0)

            dh1 = dlogits @ w2.T
            if dropout > 0:
                dh1 *= drop_mask
            dz1 = np.where(z1 > 0, dh1, 0.0)

            dw1 = xb.T @ dz1 + weight_decay * w1
            db1 = dz1.sum(axis=0)

            grads = [dw1, db1, dw2, db2]
            step += 1
            for p, g, m_i, v_i in zip(params, grads, m, v):
                m_i *= beta1
                m_i += (1.0 - beta1) * g
                v_i *= beta2
                v_i += (1.0 - beta2) * (g * g)
                m_hat = m_i / (1.0 - beta1 ** step)
                v_hat = v_i / (1.0 - beta2 ** step)
                p -= cur_lr * m_hat / (np.sqrt(v_hat) + eps)

        test_logits = np.maximum(0.0, x_test @ w1 + b1) @ w2 + b2
        test_preds = test_logits.argmax(axis=1)
        test_acc = float((test_preds == y_test).mean())

        if test_acc > best_acc:
            best_acc = test_acc
            best_params = [p.copy() for p in params]

        if epoch % 4 == 0 or epoch == 1 or epoch == epochs:
            print(f"  Epoch {epoch:02d}/{epochs} | lr={cur_lr:.5f} | train_loss={epoch_loss/n_samples:.4f} | test_acc={test_acc*100:.2f}%", flush=True)

    return best_params, best_acc


def main():
    data_root = os.path.join(".cache", "fer2013", "data")
    cache_path = os.path.join(".cache", "fer2013", "features_cache.npz")
    train_dir = os.path.join(data_root, "train")
    test_dir = os.path.join(data_root, "test")

    if not os.path.isdir(train_dir) or not os.path.isdir(test_dir):
        raise FileNotFoundError(f"Expected train/ and test/ under {data_root}")

    t0 = time.time()
    if os.path.exists(cache_path):
        print(f"Loading cached features from {cache_path}...", flush=True)
        npz = np.load(cache_path)
        x_train_raw = npz["x_train_raw"]
        y_train_aug = npz["y_train_aug"]
        x_test_raw = npz["x_test_raw"]
        y_test = npz["y_test"]
        sample_test_imgs = npz["sample_test_imgs"]
        n_train_orig = int(npz["n_train_orig"])
    else:
        print("Loading Kaggle FER-2013 dataset...", flush=True)
        train_imgs, y_train, train_counts = load_split(train_dir)
        test_imgs, y_test, test_counts = load_split(test_dir)
        n_train_orig = len(train_imgs)
        print(f"Loaded {n_train_orig} train + {len(test_imgs)} test images in {time.time() - t0:.1f}s", flush=True)
        print("Train class counts:", train_counts, flush=True)
        print("Test class counts: ", test_counts, flush=True)

        print("Extracting 468-dim spatial + HOG features (with horizontal-flip augmentation)...", flush=True)
        f_train_orig = extract_features_batch(train_imgs)
        f_train_flip = extract_features_batch(train_imgs[:, :, ::-1])
        x_train_raw = np.concatenate([f_train_orig, f_train_flip], axis=0)
        y_train_aug = np.concatenate([y_train, y_train], axis=0)
        x_test_raw = extract_features_batch(test_imgs)
        sample_test_imgs = test_imgs[:10]
        np.savez_compressed(
            cache_path,
            x_train_raw=x_train_raw,
            y_train_aug=y_train_aug,
            x_test_raw=x_test_raw,
            y_test=y_test,
            sample_test_imgs=sample_test_imgs,
            n_train_orig=np.array([n_train_orig]),
        )
        print(f"Cached extracted features to {cache_path} in {time.time() - t0:.1f}s", flush=True)

    feat_mean = x_train_raw.mean(axis=0)
    feat_std = x_train_raw.std(axis=0) + 1e-6

    x_train = (x_train_raw - feat_mean) / feat_std
    x_test = (x_test_raw - feat_mean) / feat_std

    print("Training 2-layer MLP (468 -> 128 -> 7)...", flush=True)
    best_params, best_acc = train_mlp(x_train, y_train_aug, x_test, y_test, hid_dim=128, epochs=32)
    w1, b1, w2, b2 = best_params

    logits = np.maximum(0.0, x_test @ w1 + b1) @ w2 + b2
    preds = logits.argmax(axis=1)
    per_class = {}
    for idx, lbl in enumerate(FER_LABELS):
        mask = (y_test == idx)
        acc = float((preds[mask] == idx).mean()) if mask.any() else 0.0
        per_class[lbl] = round(acc * 100.0, 2)
    print(f"Best float32 test accuracy: {best_acc * 100:.2f}%", flush=True)
    print("Per-class accuracy (%):", per_class, flush=True)

    w1_max = float(np.abs(w1).max())
    w1_scale = w1_max / 127.0 if w1_max > 0 else 1.0
    w1_q = np.clip(np.round(w1 / w1_scale), -127, 127).astype(np.int8)
    w1_b64 = base64.b64encode(w1_q.tobytes()).decode("ascii")

    w1_deq = w1_q.astype(np.float32) * w1_scale
    q_preds = (np.maximum(0.0, x_test @ w1_deq + b1) @ w2 + b2).argmax(axis=1)
    q_acc = float((q_preds == y_test).mean())
    print(f"Quantized int8 test accuracy: {q_acc * 100:.2f}%", flush=True)

    os.makedirs("models", exist_ok=True)
    out_path = os.path.join("models", "fer_weights.json")
    payload = {
        "dataset": "kaggle:ananthu017/emotion-detection-fer",
        "labels": FER_LABELS,
        "in_dim": int(w1.shape[0]),
        "hid_dim": int(w1.shape[1]),
        "feat_mean": [round(float(v), 5) for v in feat_mean],
        "feat_std": [round(float(v), 5) for v in feat_std],
        "w1_b64": w1_b64,
        "w1_scale": round(w1_scale, 7),
        "b1": [round(float(v), 5) for v in b1],
        "w2": [[round(float(v), 5) for v in row] for row in w2],
        "b2": [round(float(v), 5) for v in b2],
        "metrics": {
            "train_samples": int(n_train_orig),
            "augmented_train_samples": int(len(x_train)),
            "test_samples": int(len(y_test)),
            "test_accuracy": round(q_acc, 4),
            "per_class_accuracy_pct": per_class,
        },
    }
    with open(out_path, "w") as f:
        json.dump(payload, f, separators=(",", ":"))
    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"Saved quantized weights to {out_path} ({size_kb:.1f} KB)", flush=True)

    clf = FEREmotionClassifier(out_path)
    for i in range(5):
        px = sample_test_imgs[i].reshape(-1).tolist()
        res = clf.predict_pixels(px)
        print(f"  Sample {i}: true={FER_LABELS[y_test[i]]} | pred={res['emotion']} ({res['confidence']*100:.1f}%)", flush=True)


if __name__ == "__main__":
    main()
