/**
 * FER-2013 On-Device Facial Emotion Inference Engine (Pure JS)
 * Matches `emotion/fer_model.py` and `train_fer.py` feature extraction & quantized MLP.
 * Works offline in any browser or Android WebView with zero backend dependencies.
 */
(function (global) {
  const FER_LABELS = ["angry", "disgusted", "fearful", "happy", "neutral", "sad", "surprised"];
  const FER_EMOJIS = {
    angry: "😠",
    disgusted: "🤢",
    fearful: "😨",
    happy: "😊",
    neutral: "😐",
    sad: "😢",
    surprised: "😲",
  };

  let _cachedModel = null;

  function decodeBase64Int8(b64) {
    const binStr = atob(b64);
    const out = new Int8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      const byte = binStr.charCodeAt(i);
      out[i] = byte > 127 ? byte - 256 : byte;
    }
    return out;
  }

  function extractFeatures(gray48) {
    const n = 48;
    const total = 2304;
    let sum = 0;
    for (let i = 0; i < total; i++) sum += gray48[i];
    const mean = sum / total;

    let varSum = 0;
    for (let i = 0; i < total; i++) {
      const d = gray48[i] - mean;
      varSum += d * d;
    }
    const std = Math.sqrt(varSum / total) + 1e-5;

    const norm = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      norm[i] = (gray48[i] - mean) / std;
    }

    const feats = new Float32Array(468);
    let fIdx = 0;

    // 1. 12x12 pooled intensity grid (4x4 blocks)
    for (let gy = 0; gy < 12; gy++) {
      const y0 = gy * 4;
      for (let gx = 0; gx < 12; gx++) {
        const x0 = gx * 4;
        let s = 0;
        for (let dy = 0; dy < 4; dy++) {
          const row = (y0 + dy) * n + x0;
          s += norm[row] + norm[row + 1] + norm[row + 2] + norm[row + 3];
        }
        feats[fIdx++] = s / 16.0;
      }
    }

    // 2. Gradients for 6x6 cells (8x8 pixels each) + 8 orientation bins
    const gxArr = new Float32Array(total);
    const gyArr = new Float32Array(total);
    for (let y = 0; y < n; y++) {
      const ym = y > 0 ? y - 1 : 0;
      const yp = y < n - 1 ? y + 1 : n - 1;
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const xm = x > 0 ? x - 1 : 0;
        const xp = x < n - 1 ? x + 1 : n - 1;
        gxArr[row + x] = norm[row + xp] - norm[row + xm];
        gyArr[row + x] = norm[yp * n + x] - norm[ym * n + x];
      }
    }

    const cellStds = new Float32Array(36);
    let stdIdx = 0;
    const pi = Math.PI;

    for (let cy = 0; cy < 6; cy++) {
      const y0 = cy * 8;
      for (let cx = 0; cx < 6; cx++) {
        const x0 = cx * 8;
        const bins = new Float32Array(8);
        let cSum = 0;
        let cSq = 0;
        for (let dy = 0; dy < 8; dy++) {
          const row = (y0 + dy) * n + x0;
          for (let dx = 0; dx < 8; dx++) {
            const idx = row + dx;
            const val = norm[idx];
            cSum += val;
            cSq += val * val;
            const dxv = gxArr[idx];
            const dyv = gyArr[idx];
            const mag = Math.hypot(dxv, dyv);
            if (mag > 1e-6) {
              let ang = Math.atan2(dyv, dxv);
              if (ang < 0) ang += pi;
              let b = Math.floor((ang / pi) * 8.0);
              if (b >= 8) b = 7;
              bins[b] += mag;
            }
          }
        }
        let bSq = 0;
        for (let b = 0; b < 8; b++) bSq += bins[b] * bins[b];
        const bNorm = Math.sqrt(bSq) + 1e-5;
        for (let b = 0; b < 8; b++) feats[fIdx++] = bins[b] / bNorm;

        const cMean = cSum / 64.0;
        const cVar = Math.max(0.0, cSq / 64.0 - cMean * cMean);
        cellStds[stdIdx++] = Math.sqrt(cVar);
      }
    }

    for (let i = 0; i < 36; i++) feats[fIdx++] = cellStds[i];
    return feats;
  }

  async function loadWeights(url) {
    if (_cachedModel) return _cachedModel;
    const targetUrl = url || "models/fer_weights.json";
    const res = await fetch(targetUrl);
    if (!res.ok) throw new Error("Failed to load FER weights: " + res.status);
    const data = await res.json();
    const w1Int8 = data.w1_b64 ? decodeBase64Int8(data.w1_b64) : null;
    _cachedModel = {
      labels: data.labels || FER_LABELS,
      inDim: data.in_dim || 468,
      hidDim: data.hid_dim || 128,
      mean: data.feat_mean,
      std: data.feat_std,
      w1Int8,
      w1Scale: data.w1_scale || 1.0,
      w1: data.w1 || null,
      b1: data.b1,
      w2: data.w2,
      b2: data.b2,
      metrics: data.metrics || {},
    };
    return _cachedModel;
  }

  function predictGrayscale48(gray48, model) {
    const m = model || _cachedModel;
    if (!m) throw new Error("FER weights not loaded yet");

    const feats = extractFeatures(gray48);
    const inDim = m.inDim;
    const hidDim = m.hidDim;
    const x = new Float32Array(inDim);
    for (let i = 0; i < inDim; i++) {
      x[i] = (feats[i] - m.mean[i]) / (m.std[i] + 1e-6);
    }

    const h = new Float32Array(hidDim);
    if (m.w1Int8) {
      const scale = m.w1Scale;
      for (let j = 0; j < hidDim; j++) {
        let s = m.b1[j];
        for (let i = 0; i < inDim; i++) {
          s += x[i] * (m.w1Int8[i * hidDim + j] * scale);
        }
        h[j] = s > 0 ? s : 0;
      }
    } else {
      for (let j = 0; j < hidDim; j++) {
        let s = m.b1[j];
        for (let i = 0; i < inDim; i++) {
          s += x[i] * m.w1[i][j];
        }
        h[j] = s > 0 ? s : 0;
      }
    }

    const nCls = m.b2.length;
    const logits = new Float32Array(nCls);
    let maxL = -Infinity;
    for (let k = 0; k < nCls; k++) {
      let s = m.b2[k];
      for (let j = 0; j < hidDim; j++) {
        s += h[j] * m.w2[j][k];
      }
      logits[k] = s;
      if (s > maxL) maxL = s;
    }

    const exps = new Float32Array(nCls);
    let sumE = 0;
    for (let k = 0; k < nCls; k++) {
      const e = Math.exp(logits[k] - maxL);
      exps[k] = e;
      sumE += e;
    }

    const probs = {};
    let bestIdx = 0;
    let bestProb = -1;
    for (let k = 0; k < nCls; k++) {
      const p = exps[k] / (sumE || 1);
      probs[m.labels[k]] = Number(p.toFixed(4));
      if (p > bestProb) {
        bestProb = p;
        bestIdx = k;
      }
    }

    const bestLabel = m.labels[bestIdx];
    return {
      emotion: bestLabel,
      emoji: FER_EMOJIS[bestLabel] || "😐",
      confidence: Number(bestProb.toFixed(4)),
      probabilities: probs,
      trained_model_loaded: true,
    };
  }

  function imageElementToGrayscale48(imgOrVideo) {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");

    // Center-crop square region so face aspect ratio stays natural
    const w = imgOrVideo.videoWidth || imgOrVideo.naturalWidth || imgOrVideo.width || 48;
    const h = imgOrVideo.videoHeight || imgOrVideo.naturalHeight || imgOrVideo.height || 48;
    const side = Math.min(w, h);
    const sx = Math.max(0, (w - side) / 2);
    const sy = Math.max(0, (h - side) / 2);

    ctx.drawImage(imgOrVideo, sx, sy, side, side, 0, 0, 48, 48);
    const rgba = ctx.getImageData(0, 0, 48, 48).data;
    const gray = new Float32Array(2304);
    for (let i = 0, p = 0; i < 2304; i++, p += 4) {
      // Luminance weights matching PIL L conversion
      gray[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) / 255.0;
    }
    return gray;
  }

  async function predictFromDataUrl(dataUrl, weightsUrl) {
    const m = await loadWeights(weightsUrl);
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const gray = imageElementToGrayscale48(img);
          resolve(predictGrayscale48(gray, m));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error("Could not decode image for FER inference"));
      img.src = dataUrl;
    });
  }

  global.FEREngine = {
    FER_LABELS,
    FER_EMOJIS,
    loadWeights,
    extractFeatures,
    predictGrayscale48,
    imageElementToGrayscale48,
    predictFromDataUrl,
  };
})(typeof window !== "undefined" ? window : globalThis);
