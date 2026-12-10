/**
 * FER-2013 On-Device Facial Emotion Inference Engine (Pure JS)
 * Matches `emotion/fer_model.py` and `train_fer.py` feature extraction & quantized MLP.
 * Includes offline FaceDetector / YCbCr face ROI localization, contrast stretching,
 * and horizontal-mirror test-time augmentation (TTA) for live camera & selfie scans.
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
  let _faceDetector = undefined;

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

  function _getSourceDims(src) {
    if (!src) return { w: 0, h: 0 };
    const w = src.videoWidth || src.naturalWidth || src.width || 0;
    const h = src.videoHeight || src.naturalHeight || src.height || 0;
    return { w, h };
  }

  function normalizeContrast48(gray48) {
    const sorted = Array.from(gray48).sort((a, b) => a - b);
    const pLow = sorted[Math.floor(sorted.length * 0.02)] || 0;
    const pHigh = sorted[Math.floor(sorted.length * 0.98)] || 1;
    const span = pHigh - pLow;
    if (span < 0.04) return gray48;
    const gain = Math.min(3.2, 1.0 / span);
    const out = new Float32Array(gray48.length);
    for (let i = 0; i < gray48.length; i++) {
      const v = (gray48[i] - pLow) * gain;
      out[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
    return out;
  }

  function flipHorizontal48(gray48) {
    const out = new Float32Array(2304);
    for (let y = 0; y < 48; y++) {
      const row = y * 48;
      for (let x = 0; x < 48; x++) {
        out[row + x] = gray48[row + (47 - x)];
      }
    }
    return out;
  }

  function _fallbackPortraitBox(w, h) {
    const minSide = Math.min(w, h);
    const side = Math.min(minSide, Math.max(Math.min(minSide, 48), Math.round(minSide * 0.72)));
    const sx = Math.max(0, Math.min(w - side, Math.round((w - side) / 2)));
    const sy = Math.max(0, Math.min(h - side, Math.round((h - side) * 0.36)));
    return {
      sx,
      sy,
      side,
      srcW: w,
      srcH: h,
      normBox: { x: sx / w, y: sy / h, w: side / w, h: side / h, srcW: w, srcH: h },
      method: "center_crop",
    };
  }

  function detectSkinFaceBox(imgOrVideo) {
    const { w, h } = _getSourceDims(imgOrVideo);
    if (!w || !h) return _fallbackPortraitBox(48, 48);

    const scanW = 96;
    const scanH = Math.max(48, Math.round((96 * h) / w));
    const canvas = document.createElement("canvas");
    canvas.width = scanW;
    canvas.height = scanH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(imgOrVideo, 0, 0, scanW, scanH);
    const rgba = ctx.getImageData(0, 0, scanW, scanH).data;

    // Inspect upper 84% horizontally centered band to exclude neck/shoulders/edges
    const yLimit = Math.floor(scanH * 0.84);
    const xs = [];
    const ys = [];
    let lumSum = 0;
    let totalCount = 0;

    for (let y = 2; y < yLimit; y++) {
      for (let x = 4; x < scanW - 4; x++) {
        const idx = (y * scanW + x) * 4;
        const r = rgba[idx];
        const g = rgba[idx + 1];
        const b = rgba[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        lumSum += lum;
        totalCount++;
        if (lum < 32 || lum > 246) continue;
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        if (cb >= 77 && cb <= 128 && cr >= 133 && cr <= 176 && r > g && r > b) {
          xs.push(x);
          ys.push(y);
        }
      }
    }

    const avgLum = totalCount ? lumSum / totalCount : 128;
    const skinRatio = totalCount ? xs.length / totalCount : 0;
    if (xs.length < 35 || skinRatio < 0.035 || avgLum < 12) {
      return _fallbackPortraitBox(w, h);
    }

    xs.sort((a, b) => a - b);
    ys.sort((a, b) => a - b);
    const q = (arr, pct) => arr[Math.min(arr.length - 1, Math.max(0, Math.floor(arr.length * pct)))];

    const x0 = q(xs, 0.12);
    const x1 = q(xs, 0.88);
    const y0 = q(ys, 0.08);
    const y1 = q(ys, 0.85);
    const bw = Math.max(12, x1 - x0);
    const bh = Math.max(12, y1 - y0);
    const rawSide = Math.max(bw * 1.18, bh * 1.05);
    const scaleX = w / scanW;
    const scaleY = h / scanH;
    const side = Math.min(
      Math.min(w, h),
      Math.max(Math.min(w, h) * 0.36, rawSide * Math.max(scaleX, scaleY))
    );

    const cx = ((x0 + x1) * 0.5) * scaleX;
    const cy = (y0 * 0.44 + y1 * 0.56) * scaleY;
    const sx = Math.max(0, Math.min(w - side, Math.round(cx - side / 2)));
    const sy = Math.max(0, Math.min(h - side, Math.round(cy - side / 2)));

    return {
      sx,
      sy,
      side: Math.round(side),
      srcW: w,
      srcH: h,
      normBox: { x: sx / w, y: sy / h, w: side / w, h: side / h, srcW: w, srcH: h },
      method: "skin_roi",
      avgLum: Math.round(avgLum),
    };
  }

  async function detectFaceBox(imgOrVideo) {
    const { w, h } = _getSourceDims(imgOrVideo);
    if (!w || !h) {
      return _fallbackPortraitBox(48, 48);
    }

    if (_faceDetector === undefined && typeof global.FaceDetector === "function") {
      try {
        _faceDetector = new global.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      } catch (e) {
        _faceDetector = null;
      }
    }

    if (_faceDetector) {
      try {
        const faces = await _faceDetector.detect(imgOrVideo);
        if (faces && faces.length > 0 && faces[0].boundingBox) {
          const bb = faces[0].boundingBox;
          const cx = bb.x + bb.width * 0.5;
          const cy = bb.y + bb.height * 0.46;
          const side = Math.min(
            Math.min(w, h),
            Math.max(48, Math.max(bb.width, bb.height) * 1.24)
          );
          const sx = Math.max(0, Math.min(w - side, Math.round(cx - side / 2)));
          const sy = Math.max(0, Math.min(h - side, Math.round(cy - side / 2)));
          return {
            sx,
            sy,
            side: Math.round(side),
            srcW: w,
            srcH: h,
            normBox: { x: sx / w, y: sy / h, w: side / w, h: side / h, srcW: w, srcH: h },
            method: "face_detector",
          };
        }
      } catch (e) {
        // Fall through to offline YCbCr skin ROI localizer
      }
    }

    return detectSkinFaceBox(imgOrVideo);
  }

  function _cropSourceToCanvas(imgOrVideo, box, size) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(imgOrVideo, box.sx, box.sy, box.side, box.side, 0, 0, size, size);
    return { canvas, ctx };
  }

  function imageElementToGrayscale48(imgOrVideo, customBox = null) {
    const { w, h } = _getSourceDims(imgOrVideo);
    if (!w || !h) {
      throw new Error("Camera or image frame is empty — wait a moment and try again.");
    }
    const box = customBox || {
      sx: Math.max(0, (w - Math.min(w, h)) / 2),
      sy: Math.max(0, (h - Math.min(w, h)) / 2),
      side: Math.min(w, h),
    };
    const { ctx } = _cropSourceToCanvas(imgOrVideo, box, 48);
    const rgba = ctx.getImageData(0, 0, 48, 48).data;
    const gray = new Float32Array(2304);
    for (let i = 0, p = 0; i < 2304; i++, p += 4) {
      gray[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) / 255.0;
    }
    return normalizeContrast48(gray);
  }

  async function predictMultiView(imgOrVideo, model, options = {}) {
    const m = model || _cachedModel || (await loadWeights(options.weightsUrl));
    const { w, h } = _getSourceDims(imgOrVideo);
    if (!w || !h) {
      throw new Error("Camera frame is not ready yet — wait 1 second or upload a selfie.");
    }

    const box = await detectFaceBox(imgOrVideo);
    const grayOrig = imageElementToGrayscale48(imgOrVideo, box);
    const grayFlip = flipHorizontal48(grayOrig);

    const predA = predictGrayscale48(grayOrig, m);
    const predB = predictGrayscale48(grayFlip, m);

    const merged = {};
    let bestLabel = "neutral";
    let bestProb = -1;
    let secondLabel = "neutral";
    let secondProb = -1;

    for (let i = 0; i < m.labels.length; i++) {
      const lbl = m.labels[i];
      const p = 0.65 * (predA.probabilities[lbl] || 0) + 0.35 * (predB.probabilities[lbl] || 0);
      merged[lbl] = Number(p.toFixed(4));
      if (p > bestProb) {
        secondProb = bestProb;
        secondLabel = bestLabel;
        bestProb = p;
        bestLabel = lbl;
      } else if (p > secondProb) {
        secondProb = p;
        secondLabel = lbl;
      }
    }

    let faceCropDataUrl = "";
    if (options.includePreview !== false) {
      try {
        const preview = _cropSourceToCanvas(imgOrVideo, box, 96);
        faceCropDataUrl = preview.canvas.toDataURL("image/jpeg", 0.82);
      } catch (e) {}
    }

    return {
      emotion: bestLabel,
      emoji: FER_EMOJIS[bestLabel] || "😐",
      confidence: Number(bestProb.toFixed(4)),
      secondary: { emotion: secondLabel, confidence: Number(Math.max(0, secondProb).toFixed(4)) },
      probabilities: merged,
      box: box.normBox,
      detectionMethod: box.method,
      faceCropDataUrl,
      pixels: options.includePixels ? Array.from(grayOrig, (v) => Number(v.toFixed(4))) : undefined,
      trained_model_loaded: true,
    };
  }

  async function _decodeDataUrlImage(dataUrl) {
    if (typeof createImageBitmap === "function" && typeof fetch === "function") {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
        return { source: bmp, cleanup: () => bmp.close && bmp.close() };
      } catch (e) {
        // Fallback to standard Image element
      }
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ source: img, cleanup: () => {} });
      img.onerror = () => reject(new Error("Could not decode image for FER inference"));
      img.src = dataUrl;
    });
  }

  async function predictFromDataUrl(dataUrl, weightsUrl, options = {}) {
    const m = await loadWeights(weightsUrl);
    const decoded = await _decodeDataUrlImage(dataUrl);
    try {
      return await predictMultiView(decoded.source, m, { includePreview: true, includePixels: !!options.includePixels });
    } finally {
      decoded.cleanup();
    }
  }

  global.FEREngine = {
    FER_LABELS,
    FER_EMOJIS,
    loadWeights,
    extractFeatures,
    normalizeContrast48,
    flipHorizontal48,
    detectSkinFaceBox,
    detectFaceBox,
    predictGrayscale48,
    imageElementToGrayscale48,
    predictMultiView,
    predictFromDataUrl,
  };
})(typeof window !== "undefined" ? window : globalThis);
