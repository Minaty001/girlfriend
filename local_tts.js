/* ═════════════════════════════════════════════════════════════════════
   Sofia Offline Tiny Neural TTS Engine (Piper VITS + ONNX Runtime WASM)
   Supports Hindi, Hinglish & English 100% offline via IndexedDB caching,
   with 6 voice variants and automatic hardware-aware recommendation.
   ═════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const DB_NAME = 'sofia_offline_tts_db';
  const DB_STORE = 'blobs';
  const HF_PIPER = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';

  const ENGINE_ASSETS = {
    piperDataKey: 'engine:piper_phonemize.data',
    piperDataUrl: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data',
    piperDataSizeMB: 18.1,
    ortWasmSimdKey: 'engine:ort-wasm-simd.wasm',
    ortWasmSimdUrl: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm',
    ortWasmSimdSizeMB: 10.5,
    ortWasmPlainKey: 'engine:ort-wasm.wasm',
    ortWasmPlainUrl: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/ort-wasm.wasm',
    ortWasmPlainSizeMB: 9.4,
  };

  const TTS_VOICE_CATALOG = [
    {
      id: 'en-amy-low',
      name: 'Amy Lite',
      lang: 'en_US',
      langLabel: 'English · Hinglish',
      gender: 'girlfriend',
      tier: 'lite',
      quality: 'low',
      sampleRate: 16000,
      sizeMB: 60.2,
      minRamGB: 1.5,
      minCores: 2,
      prefersSimd: false,
      hinglishMode: 'phonetic_en',
      badge: 'Ultra-Fast · 16 kHz',
      desc: 'Lowest CPU & RAM voice — fastest inference on older Android 7–9 and 2 GB phones.',
      onnxUrl: `${HF_PIPER}/en/en_US/amy/low/en_US-amy-low.onnx`,
      jsonUrl: `${HF_PIPER}/en/en_US/amy/low/en_US-amy-low.onnx.json`,
    },
    {
      id: 'hi-priyamvada-med',
      name: 'Priyamvada (Hindi & Hinglish)',
      lang: 'hi_IN',
      langLabel: 'Hindi · Hinglish',
      gender: 'girlfriend',
      tier: 'balanced',
      quality: 'medium',
      sampleRate: 22050,
      sizeMB: 60.6,
      minRamGB: 3,
      minCores: 4,
      prefersSimd: false,
      hinglishMode: 'devanagari_hi',
      badge: 'Best Hindi/Hinglish · 22 kHz',
      desc: 'Natural Indian female voice with built-in Hinglish-to-Hindi phonetic speech.',
      onnxUrl: `${HF_PIPER}/hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx`,
      jsonUrl: `${HF_PIPER}/hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx.json`,
    },
    {
      id: 'en-hfc-female-med',
      name: 'Sofia Clear',
      lang: 'en_US',
      langLabel: 'English · Hinglish',
      gender: 'girlfriend',
      tier: 'balanced',
      quality: 'medium',
      sampleRate: 22050,
      sizeMB: 60.3,
      minRamGB: 3,
      minCores: 4,
      prefersSimd: false,
      hinglishMode: 'phonetic_en',
      badge: 'Balanced · 22 kHz',
      desc: 'Crisp conversational female voice tuned for everyday English & Hinglish chat.',
      onnxUrl: `${HF_PIPER}/en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx`,
      jsonUrl: `${HF_PIPER}/en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx.json`,
    },
    {
      id: 'hi-rohan-med',
      name: 'Rohan (Hindi & Hinglish)',
      lang: 'hi_IN',
      langLabel: 'Hindi · Hinglish',
      gender: 'boyfriend',
      tier: 'balanced',
      quality: 'medium',
      sampleRate: 22050,
      sizeMB: 60.3,
      minRamGB: 3,
      minCores: 4,
      prefersSimd: false,
      hinglishMode: 'devanagari_hi',
      badge: 'Boyfriend Hindi · 22 kHz',
      desc: 'Warm Indian male voice built for Boyfriend mode in Hindi & Hinglish.',
      onnxUrl: `${HF_PIPER}/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx`,
      jsonUrl: `${HF_PIPER}/hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx.json`,
    },
    {
      id: 'en-gb-jenny-med',
      name: 'Jenny Expressive',
      lang: 'en_GB',
      langLabel: 'UK English · Soft',
      gender: 'girlfriend',
      tier: 'quality',
      quality: 'medium',
      sampleRate: 22050,
      sizeMB: 60.3,
      minRamGB: 4,
      minCores: 4,
      prefersSimd: true,
      hinglishMode: 'phonetic_en',
      badge: 'Expressive · 22 kHz',
      desc: 'Gentle studio British cadence suited for soft, sweet & poetic conversations.',
      onnxUrl: `${HF_PIPER}/en/en_GB/jenny_dioco/medium/en_GB-jenny_dioco-medium.onnx`,
      jsonUrl: `${HF_PIPER}/en/en_GB/jenny_dioco/medium/en_GB-jenny_dioco-medium.onnx.json`,
    },
    {
      id: 'en-lessac-high',
      name: 'Studio Neural HD',
      lang: 'en_US',
      langLabel: 'English HD',
      gender: 'girlfriend',
      tier: 'studio',
      quality: 'high',
      sampleRate: 22050,
      sizeMB: 108.6,
      minRamGB: 6,
      minCores: 6,
      prefersSimd: true,
      hinglishMode: 'phonetic_en',
      badge: 'Studio HD · 109 MB',
      desc: 'High-definition deep VITS voice for flagship 6 GB+ RAM devices & desktops.',
      onnxUrl: `${HF_PIPER}/en/en_US/lessac/high/en_US-lessac-high.onnx`,
      jsonUrl: `${HF_PIPER}/en/en_US/lessac/high/en_US-lessac-high.onnx.json`,
    },
  ];

  // ─── Hardware Capability Detection & Smart Recommender ───────────
  function _supportsWasmSimd() {
    try {
      if (typeof WebAssembly === 'undefined' || typeof WebAssembly.validate !== 'function') return false;
      // Minimal valid v128 WASM SIMD module probe
      return WebAssembly.validate(new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
        0x01, 0x05, 0x01, 0x60, 0x00, 0x01, 0x7b,
        0x03, 0x02, 0x01, 0x00,
        0x0a, 0x0a, 0x01, 0x08, 0x00, 0x41, 0x00, 0xfd, 0x0f, 0xfd, 0x62, 0x0b,
      ]));
    } catch (e) {
      return false;
    }
  }

  function detectDeviceProfile(overrides = null) {
    if (overrides && typeof overrides === 'object' && overrides.tier) {
      return overrides;
    }
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const ua = String(nav.userAgent || '');
    const isAndroid = /Android/i.test(ua);
    const isMobile = isAndroid || /Mobile|iPhone|iPad/i.test(ua);
    const cores = Math.max(1, Number(nav.hardwareConcurrency) || (isMobile ? 4 : 4));
    const ramGB = Number(nav.deviceMemory) || (isMobile ? 3 : 4);
    const wasmSimd = overrides && typeof overrides.wasmSimd === 'boolean'
      ? overrides.wasmSimd
      : _supportsWasmSimd();
    const finalRam = overrides && overrides.ramGB ? overrides.ramGB : ramGB;
    const finalCores = overrides && overrides.cores ? overrides.cores : cores;

    let tier = 'balanced';
    if (finalRam <= 2 || finalCores <= 2 || !wasmSimd) {
      tier = 'budget';
    } else if (finalRam >= 6 && finalCores >= 6 && wasmSimd) {
      tier = 'flagship';
    }

    return {
      ramGB: finalRam,
      cores: finalCores,
      wasmSimd,
      isAndroid,
      isMobile,
      tier,
      engineWasmMB: wasmSimd ? ENGINE_ASSETS.ortWasmSimdSizeMB : ENGINE_ASSETS.ortWasmPlainSizeMB,
    };
  }

  function recommendVoices({ genderMode = 'girlfriend', speechLang = 'en-IN', deviceProfile = null } = {}) {
    const dev = detectDeviceProfile(deviceProfile);
    const prefersHindiOrHinglish = speechLang === 'hi-IN' || speechLang === 'en-IN';
    const wantsPureEnglish = speechLang === 'en-US';

    const scored = TTS_VOICE_CATALOG.map((v) => {
      let score = 50;
      const reasons = [];

      // Hardware suitability
      if (dev.ramGB < v.minRamGB || dev.cores < v.minCores) {
        score -= 35;
        reasons.push(`heavy for ${dev.ramGB} GB RAM`);
      } else {
        score += 15;
      }
      if (v.prefersSimd && !dev.wasmSimd) {
        score -= 20;
      }
      if (dev.tier === 'budget' && v.tier === 'lite') {
        score += 32;
        reasons.push('16 kHz fast on low RAM');
      } else if (dev.tier === 'flagship' && v.tier === 'studio') {
        score += 22;
        reasons.push('Studio HD flagship CPU');
      } else if (dev.tier === 'flagship' && v.tier === 'quality') {
        score += 16;
        reasons.push('tuned for high-spec CPU');
      } else if (dev.tier === 'balanced' && v.tier === 'balanced') {
        score += 14;
      }

      // Gender persona match
      if (v.gender === genderMode) {
        score += 24;
      } else {
        score -= 30;
      }

      // Language / Hinglish match
      if (speechLang === 'hi-IN' && v.lang === 'hi_IN') {
        score += 28;
        reasons.push('native Hindi + Hinglish');
      } else if (prefersHindiOrHinglish && v.lang === 'hi_IN') {
        score += 20;
        reasons.push('best for Hinglish/Hindi');
      } else if (wantsPureEnglish && v.lang.startsWith('en_')) {
        score += v.lang === 'en_US' ? 24 : 20;
        reasons.push('crisp English');
      }

      return {
        ...v,
        matchScore: score,
        recommended: false,
        recommendReason: reasons.length > 0 ? reasons.slice(0, 2).join(' · ') : `${dev.ramGB} GB RAM · ${dev.cores} cores ready`,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    if (scored.length > 0) {
      scored[0].recommended = true;
      scored[0].recommendReason = `Best fit (${dev.ramGB} GB RAM · ${dev.cores} cores${dev.wasmSimd ? ' · SIMD' : ''})`;
    }

    return { device: dev, voices: scored, bestMatch: scored[0] || null };
  }

  // ─── Hinglish / Hindi / English Phonetic Text Engine ─────────────
  const HINGLISH_WORD_MAP = {
    main: 'मैं', mein: 'में', mujhe: 'मुझे', mujhko: 'मुझको', mera: 'मेरा', meri: 'मेरी', mere: 'मेरे',
    hum: 'हम', humara: 'हमारा', humari: 'हमारी',
    tum: 'तुम', tumhe: 'तुम्हें', tumko: 'तुम्हें', tumse: 'तुमसे', tumhara: 'तुम्हारा', tumhari: 'तुम्हारी', tumhare: 'तुम्हारे',
    tu: 'तू', tujhe: 'तुझे', tera: 'तेरा', teri: 'तेरी', tere: 'तेरे',
    aap: 'आप', aapka: 'आपका', aapki: 'आपकी', aapke: 'आपके',
    woh: 'वो', wo: 'वो', yeh: 'ये', ye: 'ये', uska: 'उसका', uski: 'उसकी',
    kya: 'क्या', kyu: 'क्यूँ', kyun: 'क्यूँ', kyunki: 'क्योंकि', kyunke: 'क्योंकि',
    kaise: 'कैसे', kaisi: 'कैसी', kaisa: 'कैसा', kab: 'कब', kahan: 'कहाँ', kaha: 'कहा', kaun: 'कौन', kon: 'कौन',
    koi: 'कोई', kuch: 'कुछ', sab: 'सब', sabhi: 'सभी',
    haan: 'हाँ', han: 'हाँ', ha: 'हाँ', nahi: 'नहीं', nhi: 'नहीं', na: 'ना', naa: 'ना', mat: 'मत',
    arre: 'अरे', oye: 'ओये', yaar: 'यार', jaan: 'जान', jaanu: 'जानू', pyaar: 'प्यार', pyar: 'प्यार',
    dil: 'दिल', mohabbat: 'मोहब्बत', ishq: 'इश्क़', khushi: 'ख़ुशी', khush: 'ख़ुश', udaas: 'उदास', gussa: 'गुस्सा', naraz: 'नाराज़',
    pagal: 'पागल', badmash: 'बदमाश', sona: 'सोना', neend: 'नींद', sapna: 'सपना',
    khana: 'खाना', khaya: 'खाया', khayi: 'खाई', pani: 'पानी', chai: 'चाय', bhookh: 'भूख',
    subah: 'सुबह', raat: 'रात', shaam: 'शाम', din: 'दिन', aaj: 'आज', kal: 'कल', abhi: 'अभी', ab: 'अब', phir: 'फिर', fir: 'फिर',
    bas: 'बस', bahut: 'बहुत', bohot: 'बहुत', bhot: 'बहुत', thoda: 'थोड़ा', thodi: 'थोड़ी', zyada: 'ज़्यादा', jyada: 'ज़्यादा',
    accha: 'अच्छा', achha: 'अच्छा', achi: 'अच्छी', acchi: 'अच्छी', theek: 'ठीक', thik: 'ठीक',
    badiya: 'बढ़िया', mast: 'मस्त', sahi: 'सही', galat: 'ग़लत', bura: 'बुरा',
    kar: 'कर', karo: 'करो', karti: 'करती', karta: 'करता', karte: 'करते', karna: 'करना', karne: 'करने',
    rahi: 'रही', raha: 'रहा', rahe: 'रहे', hoon: 'हूँ', hu: 'हूँ', hai: 'है', hain: 'हैं', ho: 'हो',
    tha: 'था', thi: 'थी', the: 'थे', gayi: 'गयी', gaya: 'गया', gaye: 'गये', aayi: 'आयी', aaya: 'आया', aaye: 'आये',
    dekh: 'देख', dekho: 'देखो', dekha: 'देखा', sun: 'सुन', suno: 'सुनो', bol: 'बोल', bolo: 'बोलो', bata: 'बता', batao: 'बताओ',
    samajh: 'समझ', samjho: 'समझो', lag: 'लग', laga: 'लगा', lagi: 'लगी', lagta: 'लगता', lagti: 'लगती',
    rehti: 'रहती', rehta: 'रहता', uthti: 'उठती', uthta: 'उठता', chalo: 'चलो', chal: 'चल',
    ghar: 'घर', kaam: 'काम', padh: 'पढ़', padhai: 'पढ़ाई', gaana: 'गाना', baat: 'बात', baatein: 'बातें',
    saath: 'साथ', paas: 'पास', door: 'दूर', aur: 'और', par: 'पर', lekin: 'लेकिन', agar: 'अगर', toh: 'तो',
    bhi: 'भी', sirf: 'सिर्फ़', pehle: 'पहले', baad: 'बाद', ke: 'के', ki: 'की', ka: 'का', ko: 'को', se: 'से', pe: 'पे',
    khali: 'खाली', bore: 'बोर', bhai: 'भाई', waise: 'वैसे', matlab: 'मतलब', sach: 'सच', jhooth: 'झूठ',
    namaste: 'नमस्ते', shukriya: 'शुक्रिया', alvida: 'अलविदा', bilkul: 'बिल्कुल', zaroor: 'ज़रूर',
  };

  function hinglishToDevanagari(text) {
    if (!text) return '';
    return String(text).replace(/\b[A-Za-z]{1,24}\b/g, (word) => {
      const low = word.toLowerCase();
      if (HINGLISH_WORD_MAP[low]) return HINGLISH_WORD_MAP[low];
      // Leave standard English words untouched so Hindi espeak phonemizer pronounces them cleanly
      return word;
    });
  }

  function smoothHinglishForEnglish(text) {
    const swaps = {
      nhi: 'nahee', nahi: 'nahee', kyu: 'kyoo', kyun: 'kyoon', kya: 'kyaa',
      hoon: 'hoo', hu: 'hoo', mujhe: 'mujhay', tumhe: 'tumhay', accha: 'achchaa',
      achha: 'achchaa', yaar: 'yaar', haan: 'haan', kaise: 'kaisay', kaisi: 'kaisee',
      karo: 'karoh', batao: 'bataao', suno: 'sunoh', dekho: 'dekhoh',
    };
    return String(text || '').replace(/\b[A-Za-z]+\b/g, (w) => swaps[w.toLowerCase()] || w);
  }

  function prepareTtsText(rawText, voiceEntry) {
    let clean = String(rawText || '')
      .replace(/\[Thinking:[\s\S]*?\]\s*/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[*_`~#]/g, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return '';

    const mode = voiceEntry ? voiceEntry.hinglishMode : 'phonetic_en';
    if (mode === 'devanagari_hi') {
      clean = hinglishToDevanagari(clean);
    } else {
      clean = smoothHinglishForEnglish(clean);
    }
    return clean;
  }

  // ─── Minimal Offline IndexedDB Storage (Android 7.0+ Safe) ───────
  function _openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is unavailable in this browser.'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open TTS storage'));
    });
  }

  async function _idbGet(key) {
    const db = await _openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => { try { db.close(); } catch (e) {} };
      tx.onerror = () => { try { db.close(); } catch (e) {} };
      tx.onabort = () => { try { db.close(); } catch (e) {} };
    });
  }

  async function _idbPut(key, val) {
    const db = await _openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(val, key);
      tx.oncomplete = () => { try { db.close(); } catch (e) {} resolve(); };
      tx.onerror = () => { try { db.close(); } catch (e) {} reject(tx.error); };
      tx.onabort = () => { try { db.close(); } catch (e) {} reject(tx.error || new Error('Aborted')); };
    });
  }

  async function _idbDel(key) {
    const db = await _openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(key);
      tx.oncomplete = () => { try { db.close(); } catch (e) {} resolve(); };
      tx.onerror = () => { try { db.close(); } catch (e) {} reject(tx.error); };
      tx.onabort = () => { try { db.close(); } catch (e) {} reject(tx.error || new Error('Aborted')); };
    });
  }

  async function _idbKeys() {
    try {
      const db = await _openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).getAllKeys();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => { try { db.close(); } catch (e) {} };
        tx.onerror = () => { try { db.close(); } catch (e) {} };
      });
    } catch (e) {
      return [];
    }
  }

  // ─── Streaming Download & Engine Loader ──────────────────────────
  let _abortController = null;
  let _scriptsLoaded = false;
  let _ortSession = null;
  let _voiceConfig = null;
  let _activeVoice = null;
  let _ortWasmBlobUrl = '';
  let _activeAudio = null;
  let _activeAudioUrl = '';
  let _speakToken = 0;

  function _loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (typeof document === 'undefined') {
        reject(new Error('Document unavailable'));
        return;
      }
      const existing = document.querySelector(`script[data-tts-src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      const el = document.createElement('script');
      el.src = src;
      el.async = true;
      el.dataset.ttsSrc = src;
      el.onload = () => {
        el.dataset.loaded = '1';
        resolve();
      };
      el.onerror = () => reject(new Error(`Failed to load runtime script: ${src}`));
      document.head.appendChild(el);
    });
  }

  async function _ensureRuntimeScripts() {
    if (_scriptsLoaded && global.ort && global.createPiperPhonemize) return;
    await _loadScriptOnce('vendor/tts/ort.wasm.min.js');
    await _loadScriptOnce('vendor/tts/piper_phonemize.js');
    if (!global.ort || !global.createPiperPhonemize) {
      throw new Error('Offline TTS WebAssembly libraries failed to initialize.');
    }
    _scriptsLoaded = true;
  }

  async function _fetchArrayBuffer(url, signal, onChunkProgress) {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url.split('/').pop()}`);
    if (!res.body || typeof res.body.getReader !== 'function') {
      const buf = await res.arrayBuffer();
      if (onChunkProgress) onChunkProgress(buf.byteLength, buf.byteLength);
      return buf;
    }
    const total = Number(res.headers.get('content-length')) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      if (onChunkProgress) onChunkProgress(loaded, total);
    }
    const merged = new Uint8Array(loaded);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return merged.buffer;
  }

  async function _getOrFetchAsset(key, url, signal, onProgress, labelStage) {
    const cached = await _idbGet(key);
    if (cached && cached.byteLength > 0) return cached;
    const buf = await _fetchArrayBuffer(url, signal, (loaded, total) => {
      if (onProgress) {
        const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
        onProgress({ loaded, total, percent: pct, stage: labelStage || 'downloading' });
      }
    });
    await _idbPut(key, buf);
    return buf;
  }

  function cancelActiveDownload() {
    if (_abortController) {
      _abortController.abort();
      _abortController = null;
    }
  }

  async function listCachedVoices() {
    const keys = await _idbKeys();
    const set = new Set(keys);
    return TTS_VOICE_CATALOG
      .filter((v) => set.has(`voice:${v.id}:onnx`) && set.has(`voice:${v.id}:json`))
      .map((v) => ({ id: v.id, name: v.name, sizeMB: v.sizeMB }));
  }

  async function unload() {
    stopSpeak();
    if (_ortSession && typeof _ortSession.release === 'function') {
      try { await _ortSession.release(); } catch (e) {}
    }
    _ortSession = null;
    _voiceConfig = null;
    _activeVoice = null;
  }

  async function _activateFromBuffers(voiceEntry, onnxBuf, jsonText) {
    await _ensureRuntimeScripts();
    const dev = detectDeviceProfile();
    const piperDataBuf = await _idbGet(ENGINE_ASSETS.piperDataKey);
    if (!piperDataBuf) {
      throw new Error('Offline speech engine data missing — re-download voice once while online.');
    }

    const createSessionWithWasm = async (useSimd) => {
      const wasmKey = useSimd ? ENGINE_ASSETS.ortWasmSimdKey : ENGINE_ASSETS.ortWasmPlainKey;
      const wasmUrl = useSimd ? ENGINE_ASSETS.ortWasmSimdUrl : ENGINE_ASSETS.ortWasmPlainUrl;
      let wasmBuf = await _idbGet(wasmKey);
      if (!wasmBuf && !useSimd) {
        // Fallback when SIMD WASM fails at runtime: try fetching/caching plain WASM
        wasmBuf = await _getOrFetchAsset(wasmKey, wasmUrl, _abortController ? _abortController.signal : undefined, null, 'engine');
      }
      if (!wasmBuf) throw new Error('Offline ONNX WASM engine missing.');
      if (_ortWasmBlobUrl) {
        try { URL.revokeObjectURL(_ortWasmBlobUrl); } catch (e) {}
      }
      _ortWasmBlobUrl = URL.createObjectURL(new Blob([wasmBuf], { type: 'application/wasm' }));
      const ort = global.ort;
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.simd = !!useSimd;
      ort.env.wasm.wasmPaths = useSimd
        ? { 'ort-wasm-simd.wasm': _ortWasmBlobUrl }
        : { 'ort-wasm.wasm': _ortWasmBlobUrl };
      return await ort.InferenceSession.create(onnxBuf, { executionProviders: ['wasm'] });
    };

    let session;
    try {
      session = await createSessionWithWasm(!!dev.wasmSimd);
    } catch (simdErr) {
      if (!dev.wasmSimd) throw simdErr;
      session = await createSessionWithWasm(false);
    }
    _ortSession = session;
    _voiceConfig = JSON.parse(jsonText);
    _activeVoice = voiceEntry;

    try {
      localStorage.setItem('tinyTtsVoiceId', voiceEntry.id);
      localStorage.setItem('tinyTtsVoiceName', voiceEntry.name);
    } catch (e) {}

    return { id: voiceEntry.id, name: voiceEntry.name };
  }

  async function downloadAndLoadVoice(voiceOrId, onProgress) {
    const entry = typeof voiceOrId === 'string'
      ? TTS_VOICE_CATALOG.find((v) => v.id === voiceOrId)
      : voiceOrId;
    if (!entry) throw new Error('Unknown offline TTS voice.');

    cancelActiveDownload();
    _abortController = new AbortController();
    const signal = _abortController.signal;

    const dev = detectDeviceProfile();
    const ortKey = dev.wasmSimd ? ENGINE_ASSETS.ortWasmSimdKey : ENGINE_ASSETS.ortWasmPlainKey;
    const ortUrl = dev.wasmSimd ? ENGINE_ASSETS.ortWasmSimdUrl : ENGINE_ASSETS.ortWasmPlainUrl;

    try {
      await _getOrFetchAsset(ortKey, ortUrl, signal, onProgress, 'engine');
      await _getOrFetchAsset(ENGINE_ASSETS.piperDataKey, ENGINE_ASSETS.piperDataUrl, signal, onProgress, 'phonemes');

      const jsonBuf = await _getOrFetchAsset(`voice:${entry.id}:json`, entry.jsonUrl, signal, null, 'config');
      const onnxBuf = await _getOrFetchAsset(`voice:${entry.id}:onnx`, entry.onnxUrl, signal, onProgress, 'downloading');

      if (onProgress) onProgress({ loaded: 0, total: 0, percent: 100, stage: 'loading' });
      const jsonText = new TextDecoder().decode(jsonBuf);
      await unload();
      const loaded = await _activateFromBuffers(entry, onnxBuf, jsonText);
      _abortController = null;
      return loaded;
    } catch (err) {
      _abortController = null;
      throw err;
    }
  }

  async function deleteCachedVoice(voiceId) {
    if (_activeVoice && _activeVoice.id === voiceId) {
      await unload();
    }
    await _idbDel(`voice:${voiceId}:onnx`);
    await _idbDel(`voice:${voiceId}:json`);
    if (localStorage.getItem('tinyTtsVoiceId') === voiceId) {
      localStorage.removeItem('tinyTtsVoiceId');
      localStorage.removeItem('tinyTtsVoiceName');
    }
  }

  async function ensureLoadedSavedVoice() {
    if (isLoaded()) return true;
    const savedId = localStorage.getItem('tinyTtsVoiceId');
    if (!savedId) return false;
    const entry = TTS_VOICE_CATALOG.find((v) => v.id === savedId);
    if (!entry) return false;
    const onnxBuf = await _idbGet(`voice:${entry.id}:onnx`);
    const jsonBuf = await _idbGet(`voice:${entry.id}:json`);
    if (!onnxBuf || !jsonBuf) return false;
    try {
      const jsonText = new TextDecoder().decode(jsonBuf);
      await _activateFromBuffers(entry, onnxBuf, jsonText);
      return true;
    } catch (e) {
      return false;
    }
  }

  // ─── Speech Phonemization & WAV Synthesis ────────────────────────
  async function _phonemizeText(text, espeakVoice) {
    if (!/[A-Za-z0-9\u0900-\u097F]/.test(String(text || ''))) return [];
    const piperDataBuf = await _idbGet(ENGINE_ASSETS.piperDataKey);
    if (!piperDataBuf) throw new Error('Phoneme data not cached.');

    const input = JSON.stringify([{ text }]);
    return await new Promise((resolve, reject) => {
      let settled = false;
      let lastErrMsg = '';
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error(lastErrMsg || 'Phonemizer timed out'));
        }
      }, 10000);
      const finish = (fn, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(val);
      };
      try {
        global.createPiperPhonemize({
          print: (out) => {
            try {
              const parsed = JSON.parse(out);
              finish(resolve, parsed.phoneme_ids || []);
            } catch (e) {
              finish(reject, e);
            }
          },
          printErr: (msg) => {
            if (msg) lastErrMsg = String(msg);
          },
          locateFile: (url) => (url.endsWith('.wasm') ? 'vendor/tts/piper_phonemize.wasm' : url),
          getPreloadedPackage: () => piperDataBuf.slice(0),
        }).then((mod) => {
          mod.callMain([
            '-l',
            espeakVoice || 'en-us',
            '--input',
            input,
            '--espeak_data',
            '/espeak-ng-data',
          ]);
          if (!settled) finish(reject, new Error(lastErrMsg || 'Phonemizer produced no output'));
        }).catch((err) => finish(reject, err));
      } catch (err) {
        finish(reject, err);
      }
    });
  }

  function _pcmToWavBuffer(samples, sampleRate) {
    const headerLen = 44;
    const buf = new ArrayBuffer(samples.length * 2 + headerLen);
    const v = new DataView(buf);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    v.setUint32(4, buf.byteLength - 8, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    writeStr(36, 'data');
    v.setUint32(40, samples.length * 2, true);
    let pos = headerLen;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(pos, s < 0 ? s * 32768 : s * 32767, true);
      pos += 2;
    }
    return buf;
  }

  async function synthesizeToWavBlob(rawText) {
    if (!isLoaded()) {
      const ok = await ensureLoadedSavedVoice();
      if (!ok) throw new Error('No offline TTS voice loaded.');
    }
    const clean = prepareTtsText(rawText, _activeVoice);
    if (!clean) throw new Error('Empty text for TTS.');

    const ort = global.ort;
    const cfg = _voiceConfig || {};
    const espeakVoice = (cfg.espeak && cfg.espeak.voice) || 'en-us';
    const sampleRate = (cfg.audio && cfg.audio.sample_rate) || (_activeVoice && _activeVoice.sampleRate) || 22050;
    const phonemeIds = await _phonemizeText(clean, espeakVoice);
    if (!phonemeIds.length) throw new Error('No phonemes produced.');

    if (typeof BigInt !== 'function' || typeof BigInt64Array !== 'function') {
      throw new Error('Offline Tiny TTS requires WebView BigInt support (Android 8+).');
    }

    const inf = cfg.inference || {};
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(phonemeIds.map((n) => BigInt(n))), [1, phonemeIds.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(phonemeIds.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([
        typeof inf.noise_scale === 'number' ? inf.noise_scale : 0.667,
        typeof inf.length_scale === 'number' ? inf.length_scale : 1.0,
        typeof inf.noise_w === 'number' ? inf.noise_w : 0.8,
      ]), [3]),
    };
    if (cfg.speaker_id_map && Object.keys(cfg.speaker_id_map).length > 0) {
      feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(0)]), [1]);
    }

    const out = await _ortSession.run(feeds);
    const pcm = out.output.data;
    return new Blob([_pcmToWavBuffer(pcm, sampleRate)], { type: 'audio/wav' });
  }

  function stopSpeak() {
    _speakToken += 1;
    if (_activeAudio) {
      try {
        _activeAudio.onended = null;
        _activeAudio.onerror = null;
        _activeAudio.pause();
        _activeAudio.src = '';
      } catch (e) {}
      _activeAudio = null;
    }
    if (_activeAudioUrl) {
      try { URL.revokeObjectURL(_activeAudioUrl); } catch (e) {}
      _activeAudioUrl = '';
    }
  }

  async function speak(rawText, { onStarted, onEnded, onError } = {}) {
    stopSpeak();
    const myToken = _speakToken;
    try {
      const wavBlob = await synthesizeToWavBlob(rawText);
      if (myToken !== _speakToken) return false;
      const url = URL.createObjectURL(wavBlob);
      if (myToken !== _speakToken) {
        try { URL.revokeObjectURL(url); } catch (e) {}
        return false;
      }
      const audio = new Audio(url);
      _activeAudio = audio;
      _activeAudioUrl = url;
      audio.onplay = () => {
        if (myToken === _speakToken && onStarted) onStarted();
      };
      audio.onended = () => {
        if (myToken !== _speakToken) return;
        stopSpeak();
        if (onEnded) onEnded();
      };
      audio.onerror = (ev) => {
        if (myToken !== _speakToken) return;
        stopSpeak();
        if (onError) onError(ev);
      };
      await audio.play();
      return true;
    } catch (err) {
      if (myToken !== _speakToken) return false;
      stopSpeak();
      if (onError) onError(err);
      return false;
    }
  }

  function isLoaded() {
    return !!(_ortSession && _activeVoice && _voiceConfig);
  }

  function getStatus() {
    return {
      loaded: isLoaded(),
      voiceId: (_activeVoice && _activeVoice.id) || '',
      name: (_activeVoice && _activeVoice.name) || localStorage.getItem('tinyTtsVoiceName') || '',
      savedId: localStorage.getItem('tinyTtsVoiceId') || '',
    };
  }

  global.LocalTinyTTS = {
    CATALOG: TTS_VOICE_CATALOG,
    ENGINE_ASSETS,
    detectDeviceProfile,
    recommendVoices,
    hinglishToDevanagari,
    smoothHinglishForEnglish,
    prepareTtsText,
    listCachedVoices,
    downloadAndLoadVoice,
    deleteCachedVoice,
    cancelActiveDownload,
    ensureLoadedSavedVoice,
    synthesizeToWavBlob,
    speak,
    stopSpeak,
    unload,
    isLoaded,
    getStatus,
  };
})(typeof window !== 'undefined' ? window : globalThis);
