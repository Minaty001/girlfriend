/* ═════════════════════════════════════════════════════════════════════
   Sofia On-Device Tiny LLM Engine (Wllama WASM + OPFS Model Cache)
   Strictly scoped to 10M–500M parameter GGUF models downloaded directly
   inside the Android 7.0+ APK or browser with zero backend required.
   ═════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const TINY_MODEL_CATALOG = [
    {
      id: 'stories-15m',
      name: 'TinyLlama Stories 15M',
      params: '15M',
      paramsM: 15,
      quant: 'Q4_0',
      sizeMB: 18.2,
      chatCapable: false,
      badge: 'Ultra Tiny · 18 MB',
      desc: 'Smallest 15M GGUF test model — instant download & RAM friendly.',
      url: 'https://huggingface.co/ggml-org/models/resolve/main/tinyllamas/stories15M-q4_0.gguf',
    },
    {
      id: 'smollm2-135m',
      name: 'SmolLM2 135M Instruct',
      params: '135M',
      paramsM: 135,
      quant: 'Q4_K_M',
      sizeMB: 100.6,
      chatCapable: true,
      recommended: true,
      badge: 'Recommended · 101 MB',
      desc: 'Fastest true instruction-chat LLM for Android phones.',
      url: 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q4_K_M.gguf',
    },
    {
      id: 'smollm2-135m-q8',
      name: 'SmolLM2 135M Instruct (HQ)',
      params: '135M',
      paramsM: 135,
      quant: 'Q8_0',
      sizeMB: 138.1,
      chatCapable: true,
      badge: '135M High Precision · 138 MB',
      desc: '8-bit quantized SmolLM2-135M for sharper English replies.',
      url: 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q8_0.gguf',
    },
    {
      id: 'lfm2-350m',
      name: 'Liquid LFM2 350M',
      params: '350M',
      paramsM: 350,
      quant: 'Q4_K_M',
      sizeMB: 218.7,
      chatCapable: true,
      badge: '350M Hybrid · 219 MB',
      desc: 'Fast Liquid hybrid architecture optimized for mobile RAM.',
      url: 'https://huggingface.co/LiquidAI/LFM2-350M-GGUF/resolve/main/LFM2-350M-Q4_K_M.gguf',
    },
    {
      id: 'smollm2-360m',
      name: 'SmolLM2 360M Instruct',
      params: '360M',
      paramsM: 360,
      quant: 'Q4_K_M',
      sizeMB: 258.1,
      chatCapable: true,
      badge: '360M Chat · 258 MB',
      desc: 'Balanced on-device chat coherence and natural replies.',
      url: 'https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF/resolve/main/SmolLM2-360M-Instruct-Q4_K_M.gguf',
    },
    {
      id: 'qwen25-500m-q3',
      name: 'Qwen 2.5 500M Instruct (Compact)',
      params: '500M',
      paramsM: 500,
      quant: 'Q3_K_M',
      sizeMB: 412.0,
      chatCapable: true,
      badge: '500M Hinglish · 412 MB',
      desc: 'Supports casual Hindi/Hinglish & roleplay best under 500M.',
      url: 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q3_k_m.gguf',
    },
    {
      id: 'qwen25-500m-q4',
      name: 'Qwen 2.5 500M Instruct',
      params: '500M',
      paramsM: 500,
      quant: 'Q4_K_M',
      sizeMB: 468.6,
      chatCapable: true,
      badge: '500M Max Quality · 469 MB',
      desc: 'Highest quality 0.5B parameter GGUF model (needs ~750 MB free RAM).',
      url: 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf',
    },
  ];

  let _modPromise = null;
  let _wllama = null;
  let _loadedUrl = '';
  let _loadedName = '';
  let _abortController = null;

  async function _loadModule() {
    if (!_modPromise) {
      const mjsUrl = new URL('vendor/wllama/wllama.mjs', global.location.href).href;
      _modPromise = import(mjsUrl);
    }
    return _modPromise;
  }

  function _getWasmAssets() {
    const wasmUrl = new URL('vendor/wllama/wllama.wasm', global.location.href).href;
    return { 'single-thread/wllama.wasm': wasmUrl };
  }

  function validateTinyModelUrl(url) {
    const clean = (url || '').trim();
    if (!clean) throw new Error('Model URL cannot be empty.');
    if (!clean.startsWith('https://')) throw new Error('Only HTTPS GGUF URLs are allowed.');
    if (!/\.gguf(\?|$)/i.test(clean)) throw new Error('Only quantized .gguf files are supported.');
    // Reject obvious >500M parameter models (0.6B, 1B, 1.5B, 3B, 7B, etc.)
    const overLimit = clean.match(/(?:^|[-_/])(0\.[6-9]b|[1-9](?:\.\d+)?b|\d{4,}m)(?:[-_./]|$)/i);
    if (overLimit) {
      throw new Error(`Model tag "${overLimit[1]}" exceeds the 10M–500M tiny model limit.`);
    }
    return clean;
  }

  async function _createWllamaInstance() {
    const mod = await _loadModule();
    const { Wllama, LoggerWithoutDebug } = mod;
    return {
      mod,
      instance: new Wllama(_getWasmAssets(), {
        suppressNativeLog: true,
        allowOffline: true,
        logger: LoggerWithoutDebug,
      }),
    };
  }

  async function listCachedModels() {
    try {
      const { mod } = await _loadModule();
      const mm = new mod.ModelManager({ allowOffline: true });
      const models = await mm.getModels();
      return models.map((m) => ({
        url: m.url,
        sizeMB: +(m.size / (1024 * 1024)).toFixed(1),
        bytes: m.size,
      }));
    } catch (e) {
      return [];
    }
  }

  async function unload() {
    if (_wllama) {
      try {
        await _wllama.exit();
      } catch (e) {}
      _wllama = null;
      _loadedUrl = '';
      _loadedName = '';
    }
  }

  function cancelActiveDownload() {
    if (_abortController) {
      _abortController.abort();
      _abortController = null;
    }
  }

  async function downloadAndLoadModel(modelUrlOrEntry, onProgress) {
    const entry = typeof modelUrlOrEntry === 'string'
      ? TINY_MODEL_CATALOG.find((m) => m.id === modelUrlOrEntry || m.url === modelUrlOrEntry)
      : modelUrlOrEntry;

    const url = validateTinyModelUrl(entry ? entry.url : modelUrlOrEntry);
    const label = entry ? `${entry.name} (${entry.params})` : url.split('/').pop();

    cancelActiveDownload();
    _abortController = new AbortController();

    await unload();
    const { instance } = await _createWllamaInstance();

    try {
      await instance.loadModelFromUrl(url, {
        useCache: true,
        n_ctx: 1024,
        n_batch: 128,
        n_threads: 1,
        signal: _abortController.signal,
        progressCallback: ({ loaded, total }) => {
          if (typeof onProgress === 'function') {
            const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
            onProgress({ loaded, total, percent: pct, stage: pct >= 100 ? 'loading' : 'downloading' });
          }
        },
      });
    } catch (err) {
      try { await instance.exit(); } catch (e) {}
      _abortController = null;
      throw err;
    }

    _abortController = null;
    _wllama = instance;
    _loadedUrl = url;
    _loadedName = label;

    try {
      localStorage.setItem('tinyLocalModelUrl', url);
      localStorage.setItem('tinyLocalModelName', label);
    } catch (e) {}

    return { url, name: label };
  }

  async function loadLocalGgufFile(file, onProgress) {
    if (!file) throw new Error('Select a .gguf file.');
    if (!/\.gguf$/i.test(file.name)) throw new Error('Only .gguf model files are supported.');
    if (file.size > 560 * 1024 * 1024) {
      throw new Error('File exceeds ~550 MB limit for 10M–500M quantized tiny models.');
    }
    const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (header.length < 4 || header[0] !== 0x47 || header[1] !== 0x47 || header[2] !== 0x55 || header[3] !== 0x46) {
      throw new Error('Selected file is not a valid GGUF model (missing GGUF header).');
    }

    await unload();
    const { instance } = await _createWllamaInstance();
    if (typeof onProgress === 'function') {
      onProgress({ loaded: file.size, total: file.size, percent: 100, stage: 'loading' });
    }
    await instance.loadModel([file], { n_ctx: 1024, n_batch: 128, n_threads: 1 });
    _wllama = instance;
    _loadedUrl = `file://${file.name}`;
    _loadedName = file.name;
    return { url: _loadedUrl, name: _loadedName };
  }

  async function deleteCachedModel(url) {
    if (_loadedUrl === url) {
      await unload();
    }
    const { mod } = await _loadModule();
    const mm = new mod.ModelManager({ allowOffline: true });
    await mm.cacheManager.delete(url);
    if (localStorage.getItem('tinyLocalModelUrl') === url) {
      localStorage.removeItem('tinyLocalModelUrl');
      localStorage.removeItem('tinyLocalModelName');
    }
  }

  function isLoaded() {
    return !!(_wllama && _wllama.isModelLoaded());
  }

  function getStatus() {
    return {
      loaded: isLoaded(),
      url: _loadedUrl,
      name: _loadedName || localStorage.getItem('tinyLocalModelName') || '',
      savedUrl: localStorage.getItem('tinyLocalModelUrl') || '',
    };
  }

  async function ensureLoadedSavedModel(onProgress) {
    if (isLoaded()) return true;
    const saved = localStorage.getItem('tinyLocalModelUrl');
    if (!saved || saved.startsWith('file://')) return false;
    const cached = await listCachedModels();
    if (!cached.some((c) => c.url === saved)) return false;
    await downloadAndLoadModel(saved, onProgress);
    return true;
  }

  async function generateReply(chatMessages, options = {}) {
    if (!isLoaded()) {
      const restored = await ensureLoadedSavedModel();
      if (!restored) throw new Error('No local tiny model loaded yet.');
    }

    const nPredict = options.nPredict || 72;
    const sampling = {
      temp: typeof options.temperature === 'number' ? options.temperature : 0.72,
      top_p: 0.9,
      top_k: 40,
      penalty_repeat: 1.15,
    };

    try {
      const text = await _wllama.createChatCompletion(chatMessages, {
        nPredict,
        sampling,
        useCache: true,
      });
      return (text || '').trim();
    } catch (chatErr) {
      // Retry without stale KV cache if context filled up before falling back to raw completion
      try {
        const trimmed = chatMessages.filter((m, i) => m.role === 'system' || i >= chatMessages.length - 3);
        const retryText = await _wllama.createChatCompletion(trimmed, {
          nPredict,
          sampling,
          useCache: false,
        });
        if (retryText && retryText.trim()) return retryText.trim();
      } catch (retryErr) {}
      // Base tiny models without a chat template (e.g. stories15M) fall back cleanly
      const revUser = [...chatMessages].reverse().find((m) => m.role === 'user');
      const lastUser = (revUser && revUser.content) || 'Hey!';
      const speakerLabel = options.companionName || (options.genderMode === 'boyfriend' ? 'Leo' : 'Sofia');
      const rawPrompt = `${lastUser}\n${speakerLabel}: `;
      const text = await _wllama.createCompletion(rawPrompt, {
        nPredict: 48,
        sampling,
      });
      return (text || '').trim();
    }
  }

  global.LocalTinyAI = {
    CATALOG: TINY_MODEL_CATALOG,
    validateTinyModelUrl,
    listCachedModels,
    downloadAndLoadModel,
    loadLocalGgufFile,
    deleteCachedModel,
    cancelActiveDownload,
    unload,
    isLoaded,
    getStatus,
    ensureLoadedSavedModel,
    generateReply,
  };
})(typeof window !== 'undefined' ? window : globalThis);
