/* ═════════════════════════════════════════════════════════════════════
   Sofia v3.1 — Modular App Shell & State Coordinator
   Composes ui/constants.jsx, ui/girlfriendClient.jsx, ui/components.jsx,
   and ui/modals.jsx into a unified offline/APK/Termux chat experience.
   ═════════════════════════════════════════════════════════════════════ */

const App = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || detectDefaultEngineMode());
  const [currentMod, setCurrentMod] = useState(() => localStorage.getItem('currentMod') || 'friendly');
  const [currentGenderMode, setCurrentGenderMode] = useState(() => localStorage.getItem('genderMode') || 'girlfriend');
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('localChatHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lastActiveModeLabel, setLastActiveModeLabel] = useState('Ready');
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Modals
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showFerModal, setShowFerModal] = useState(false);
  const [showTinyAiModal, setShowTinyAiModal] = useState(false);
  const [showTinyTtsModal, setShowTinyTtsModal] = useState(false);
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Local Tiny AI (10M–500M GGUF) State
  const [tinyAiStatus, setTinyAiStatus] = useState(() => (window.LocalTinyAI ? window.LocalTinyAI.getStatus() : { loaded: false, url: '', name: '', savedUrl: '' }));
  const [cachedTinyModels, setCachedTinyModels] = useState([]);
  const [tinyDownloadProgress, setTinyDownloadProgress] = useState(null);
  const [tinyDownloadingId, setTinyDownloadingId] = useState('');
  const [tinyError, setTinyError] = useState('');

  // Local Offline Tiny TTS State
  const [tinyTtsStatus, setTinyTtsStatus] = useState(() => (window.LocalTinyTTS ? window.LocalTinyTTS.getStatus() : { loaded: false, voiceId: '', name: '', savedId: '' }));
  const [cachedTtsVoices, setCachedTtsVoices] = useState([]);
  const [ttsDownloadProgress, setTtsDownloadProgress] = useState(null);
  const [ttsDownloadingId, setTtsDownloadingId] = useState('');
  const [ttsError, setTtsError] = useState('');
  const [brainStatus, setBrainStatus] = useState(() => (typeof IdleBrainEngine !== 'undefined' ? IdleBrainEngine.getStatus() : null));

  // Provider & Model State
  const [backendUrl, setBackendUrl] = useState(() => localStorage.getItem('backendUrl') || window.location.origin);
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('appAuthToken') || '');
  const [apiProvider, setApiProvider] = useState(() => localStorage.getItem('apiProvider') || 'pollinations');
  const [thinkingMode, setThinkingMode] = useState(() => localStorage.getItem('thinkingMode') === 'true');
  const [pollinationsModel, setPollinationsModel] = useState(() => localStorage.getItem('pollinationsModel') || 'openai-fast');
  const [groqKey, setGroqKey] = useState(() => localStorage.getItem('groqKey') || '');
  const [groqModel, setGroqModel] = useState(() => localStorage.getItem('groqModel') || 'qwen/qwen3.8-27b');
  const [openrouterKey, setOpenrouterKey] = useState(() => localStorage.getItem('openrouterKey') || '');
  const [openrouterModel, setOpenrouterModel] = useState(() => localStorage.getItem('openrouterModel') || 'google/gemma-4-31b-it:free');
  const [opencodeZenKey, setOpencodeZenKey] = useState(() => localStorage.getItem('opencodeZenKey') || '');
  const [opencodeZenModel, setOpencodeZenModel] = useState(() => localStorage.getItem('opencodeZenModel') || 'deepseek-v4.1-flash-free');
  const [backendProvidersInfo, setBackendProvidersInfo] = useState(null);
  const [apiTestStatus, setApiTestStatus] = useState(null);

  // Settings modal temp state
  const [tempBackendUrl, setTempBackendUrl] = useState(backendUrl);
  const [tempAuthToken, setTempAuthToken] = useState(authToken);
  const [tempApiProvider, setTempApiProvider] = useState(apiProvider);
  const [tempThinkingMode, setTempThinkingMode] = useState(thinkingMode);
  const [tempPollinationsModel, setTempPollinationsModel] = useState(pollinationsModel);
  const [tempGroqKey, setTempGroqKey] = useState(groqKey);
  const [tempGroqModel, setTempGroqModel] = useState(groqModel);
  const [tempOpenrouterKey, setTempOpenrouterKey] = useState(openrouterKey);
  const [tempOpenrouterModel, setTempOpenrouterModel] = useState(openrouterModel);
  const [tempOpencodeZenKey, setTempOpencodeZenKey] = useState(opencodeZenKey);
  const [tempOpencodeZenModel, setTempOpencodeZenModel] = useState(opencodeZenModel);
  const [tempMode, setTempMode] = useState(mode);
  const [tempTheme, setTempTheme] = useState(theme);

  // Memories & Tone
  const [memories, setMemories] = useState(() => {
    try {
      const saved = localStorage.getItem('userMemories');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['Masala chai', 'Late-night drives'];
  });
  const [responseStyle, setResponseStyle] = useState(() => localStorage.getItem('responseStyle') || 'cozy');
  const [ttsEnabled, setTtsEnabled] = useState(() => localStorage.getItem('ttsEnabled') === 'true');

  // Profile State
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');
  const [userBio, setUserBio] = useState(() => localStorage.getItem('userBio') || '');
  const [companionName, setCompanionName] = useState(() => localStorage.getItem('companionName') || 'Sofia');
  const [companionBio, setCompanionBio] = useState(() => localStorage.getItem('companionBio') || '22 · Design student, masala chai & late-night banter ✨');
  const [companionGreeting, setCompanionGreeting] = useState(() => localStorage.getItem('companionGreeting') || '');
  const [companionAvatar, setCompanionAvatar] = useState(() => localStorage.getItem('companionAvatar') || 'sofia_avatar.jpg');

  const [tempUserName, setTempUserName] = useState(userName);
  const [tempUserBio, setTempUserBio] = useState(userBio);
  const [tempCompanionName, setTempCompanionName] = useState(companionName);
  const [tempCompanionBio, setTempCompanionBio] = useState(companionBio);
  const [tempCompanionAvatar, setTempCompanionAvatar] = useState(companionAvatar);

  // Mood & FER-2013
  const [moodVal, setMoodVal] = useState(0);
  const [ferResult, setFerResult] = useState(null);
  const [ferBusy, setFerBusy] = useState(false);
  const [ferError, setFerError] = useState('');
  const [ferPreviewUrl, setFerPreviewUrl] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState('user');
  const [liveScanActive, setLiveScanActive] = useState(false);
  const ferEmaRef = useRef(null);
  const [giftNote, setGiftNote] = useState('');

  // Bond Metrics
  const [localState, setLocalState] = useState(() => {
    try {
      const saved = localStorage.getItem('localState');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { affection: 0, level: 1, xp: 0, streak: 1, messagesCount: 0, achievements: [] };
  });

  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const typingIntervals = useRef({});
  const seenAchievementsRef = useRef(new Set(localState.achievements || []));
  const toastTimerRef = useRef(null);
  const camSeqRef = useRef(0);
  const isSendingRef = useRef(false);
  const ferModalOpenRef = useRef(false);
  ferModalOpenRef.current = showFerModal;

  const getAuthHeaders = useCallback((extra = {}, tokenOverride = null) => {
    const tok = (tokenOverride !== null ? tokenOverride : authToken || '').trim();
    const h = { ...extra };
    if (tok) h.Authorization = `Bearer ${tok}`;
    return h;
  }, [authToken]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        streamRef.current = null;
      }
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3800);
  }, []);

  // Theme & Storage Sync
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('localState', JSON.stringify(localState));
    const current = localState.achievements || [];
    const newlyUnlocked = current.filter((k) => !seenAchievementsRef.current.has(k));
    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach((k) => seenAchievementsRef.current.add(k));
      const meta = ACHIEVEMENT_META[newlyUnlocked[0]];
      showToast(`Milestone unlocked: ${meta ? meta.title : newlyUnlocked[0]}`);
    }
  }, [localState, showToast]);

  useEffect(() => { localStorage.setItem('userMemories', JSON.stringify(memories)); }, [memories]);
  useEffect(() => { localStorage.setItem('currentMod', currentMod); }, [currentMod]);
  useEffect(() => { localStorage.setItem('genderMode', currentGenderMode); }, [currentGenderMode]);
  useEffect(() => {
    localStorage.setItem('responseStyle', responseStyle);
    localStorage.setItem('ttsEnabled', ttsEnabled ? 'true' : 'false');
  }, [responseStyle, ttsEnabled]);
  useEffect(() => {
    const slice = messages.slice(-80);
    try {
      localStorage.setItem('localChatHistory', JSON.stringify(slice));
    } catch (e) {
      // Strip embedded image payloads if quota is exceeded so text history still persists
      try {
        const textOnly = slice.map((m) => (m.mediaUrl ? { ...m, mediaUrl: null } : m));
        localStorage.setItem('localChatHistory', JSON.stringify(textOnly));
      } catch (inner) {}
    }
  }, [messages]);

  const refreshTinyCache = useCallback(async () => {
    if (!window.LocalTinyAI) return;
    const list = await window.LocalTinyAI.listCachedModels();
    setCachedTinyModels(list);
    setTinyAiStatus(window.LocalTinyAI.getStatus());
  }, []);

  const refreshTinyTtsCache = useCallback(async () => {
    if (!window.LocalTinyTTS) return;
    const list = await window.LocalTinyTTS.listCachedVoices();
    setCachedTtsVoices(list);
    setTinyTtsStatus(window.LocalTinyTTS.getStatus());
  }, []);

  // Keep browser/Android app title, favicon icon, and Recent Apps identity synced automatically
  useEffect(() => {
    syncDynamicAppIdentity(companionName, companionAvatar);
  }, [companionName, companionAvatar]);

  useEffect(() => {
    if (window.FEREngine) {
      window.FEREngine.loadWeights('models/fer_weights.json').catch(() => {});
    }
    refreshTinyCache();
    refreshTinyTtsCache();
    if (window.LocalTinyTTS) {
      window.LocalTinyTTS.ensureLoadedSavedVoice().then((ok) => {
        if (ok) refreshTinyTtsCache();
      }).catch(() => {});
    }
    if (mode === 'tiny_local' && window.LocalTinyAI) {
      window.LocalTinyAI.ensureLoadedSavedModel().then((ok) => {
        if (ok) refreshTinyCache();
      }).catch(() => {});
    }
    return () => Object.values(typingIntervals.current).forEach(clearInterval);
  }, []);

  useEffect(() => {
    if (showTinyAiModal) {
      setTinyError('');
      refreshTinyCache();
    }
  }, [showTinyAiModal, refreshTinyCache]);

  useEffect(() => {
    if (showTinyTtsModal) {
      setTtsError('');
      refreshTinyTtsCache();
    }
  }, [showTinyTtsModal, refreshTinyTtsCache]);

  // Sync Temp Settings Buffers
  useEffect(() => {
    if (showSettingsModal) {
      setTempBackendUrl(backendUrl);
      setTempAuthToken(authToken);
      setTempApiProvider(apiProvider);
      setTempThinkingMode(thinkingMode);
      setTempPollinationsModel(pollinationsModel);
      setTempGroqKey(groqKey);
      setTempGroqModel(groqModel);
      setTempOpenrouterKey(openrouterKey);
      setTempOpenrouterModel(openrouterModel);
      setTempOpencodeZenKey(opencodeZenKey);
      setTempOpencodeZenModel(opencodeZenModel);
      setTempMode(mode);
      setTempTheme(theme);
      setApiTestStatus(null);
    }
  }, [showSettingsModal]);

  useEffect(() => {
    if (showEditProfile) {
      setTempUserName(userName);
      setTempUserBio(userBio);
      setTempCompanionName(companionName);
      setTempCompanionBio(companionBio);
      setTempCompanionAvatar(companionAvatar);
    }
  }, [showEditProfile]);

  // Backend Hydration
  const fetchBackendState = useCallback(async (url) => {
    try {
      const res = await fetch(`${url}/state`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setLocalState({
          affection: data.affection,
          level: data.level,
          xp: data.xp % 100,
          streak: data.streak,
          messagesCount: data.messages_count,
          achievements: data.achievements || [],
        });
        if (data.mod) setCurrentMod(resolveClientModKey(data.mod));
        if (data.gender_mode === 'girlfriend' || data.gender_mode === 'boyfriend') {
          setCurrentGenderMode(data.gender_mode);
        }
      }
    } catch (e) {}
  }, [getAuthHeaders]);

  const fetchBackendProviders = useCallback(async (url) => {
    try {
      const res = await fetch(`${url}/providers`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setBackendProvidersInfo(data);
        if (data.active_provider && !localStorage.getItem('apiProviderUserSet')) {
          setApiProvider(data.active_provider);
        }
        if (data.selected_models) {
          if (data.selected_models.groq) setGroqModel(data.selected_models.groq);
          if (data.selected_models.openrouter) setOpenrouterModel(data.selected_models.openrouter);
          if (data.selected_models.opencode_zen) setOpencodeZenModel(data.selected_models.opencode_zen);
          if (data.selected_models.pollinations) setPollinationsModel(data.selected_models.pollinations);
        }
      }
    } catch (e) {}
  }, [getAuthHeaders]);

  const loadChatHistory = useCallback(async (url) => {
    try {
      const res = await fetch(`${url}/history`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.history && data.history.length > 0) {
          setMessages(
            data.history.map((entry, i) => ({
              id: `hist-${i}-${entry.timestamp || i}`,
              role: entry.role === 'user' ? 'user' : 'ai',
              text: entry.content,
              type: 'text',
              timestamp: new Date(entry.timestamp || Date.now()),
            }))
          );
          return true;
        }
      }
    } catch (e) {}
    return false;
  }, [getAuthHeaders]);

  const fetchProfile = useCallback(async (url) => {
    try {
      const res = await fetch(`${url}/profile/me`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUserName(data.user.user_name || '');
          setUserBio(data.user.bio || '');
        }
        if (data.companion) {
          if (data.companion.name) setCompanionName(data.companion.name);
          if (data.companion.bio !== undefined) setCompanionBio(data.companion.bio);
          if (data.companion.greeting !== undefined) setCompanionGreeting(data.companion.greeting);
          if (data.companion.avatar) setCompanionAvatar(data.companion.avatar.replace(/^\//, ''));
        }
      }
    } catch (e) {}
  }, [getAuthHeaders]);

  const fetchBrainStatus = useCallback(async (url) => {
    if (mode === 'backend') {
      try {
        const res = await fetch(`${url}/brain/status`, { headers: getAuthHeaders() });
        if (res.ok) {
          setBrainStatus(await res.json());
          return;
        }
      } catch (e) {}
    }
    setBrainStatus(IdleBrainEngine.getStatus());
  }, [mode, getAuthHeaders]);

  const handleConsolidateBrain = useCallback(async () => {
    if (mode === 'backend') {
      try {
        const res = await fetch(`${backendUrl}/brain/consolidate`, { method: 'POST', headers: getAuthHeaders() });
        if (res.ok) {
          const data = await res.json();
          await fetchBrainStatus(backendUrl);
          showToast(data.replayed > 0 ? `Learned from ${data.replayed} chat turns` : 'Brain is already up to date');
          return;
        }
      } catch (e) {}
    }
    const res = IdleBrainEngine.consolidate(memories);
    if (Array.isArray(res.memories)) setMemories(res.memories);
    setBrainStatus(res.brainStatus);
    showToast(res.replayed > 0 ? `Idle brain learned from ${res.replayed} turns` : 'Brain is already up to date');
  }, [mode, backendUrl, getAuthHeaders, fetchBrainStatus, memories, showToast]);

  const handleForgetBrain = useCallback(async () => {
    if (mode === 'backend') {
      try {
        const res = await fetch(`${backendUrl}/brain/forget`, { method: 'POST', headers: getAuthHeaders() });
        if (res.ok) {
          const d = await res.json();
          if (d.brain) setBrainStatus(d.brain);
          showToast('Learned brain memory cleared');
          return;
        }
      } catch (e) {}
    }
    setBrainStatus(IdleBrainEngine.forgetAll());
    showToast('Learned brain memory cleared');
  }, [mode, backendUrl, getAuthHeaders, showToast]);

  useEffect(() => {
    if (mode === 'backend') {
      fetchBackendState(backendUrl);
      fetchBackendProviders(backendUrl);
      loadChatHistory(backendUrl);
      fetchProfile(backendUrl);
      fetchBrainStatus(backendUrl);
    } else {
      setBrainStatus(IdleBrainEngine.getStatus());
    }
  }, [mode, backendUrl, fetchBackendState, fetchBackendProviders, loadChatHistory, fetchProfile, fetchBrainStatus]);

  // Automatic zero-interruption idle consolidation loop for offline/APK modes
  useEffect(() => {
    if (mode === 'backend' || isTyping || !brainStatus || !brainStatus.pending_episodes) return;
    const timer = setTimeout(() => {
      const runIdle = () => {
        const res = IdleBrainEngine.consolidate(memories);
        if (Array.isArray(res.memories) && res.replayed > 0) setMemories(res.memories);
        setBrainStatus(res.brainStatus);
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runIdle, { timeout: 2000 });
      } else {
        runIdle();
      }
    }, 25000);
    return () => clearTimeout(timer);
  }, [mode, isTyping, messages.length, brainStatus, memories]);

  useEffect(() => {
    if (messages.length === 0) {
      const hasCustomBfGreeting = companionGreeting && !/miss kar rahi thi|chill kar rahi/i.test(companionGreeting);
      const welcome = currentGenderMode === 'girlfriend'
        ? (companionGreeting || 'Heyy! Kahan gayab the aaj? Miss kar rahi thi tumhe 👀')
        : (hasCustomBfGreeting ? companionGreeting : 'Heyy! Just finished coffee—kaisa chal raha hai din? ☕');
      setMessages([{ id: 'welcome-msg', role: 'ai', text: welcome, type: 'text', timestamp: new Date() }]);
    }
  }, [currentGenderMode, messages.length, companionGreeting]);

  // Auto-Scroll & Textarea Auto-Resize
  const scrollToBottom = useCallback((smooth = true) => {
    const el = chatContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  useEffect(() => {
    if (!showScrollBottom) {
      requestAnimationFrame(() => scrollToBottom(false));
    }
  }, [messages, isTyping, showScrollBottom, scrollToBottom]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(128, textareaRef.current.scrollHeight)}px`;
    }
  }, [inputValue]);

  const speakText = useCallback((text, forceSpeak = false) => {
    if (!ttsEnabled && !forceSpeak) return;
    const clean = (text || '')
      .replace(/\[Thinking:[\s\S]*?\]\s*/g, '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<think>[\s\S]*$/gi, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/[*_`~#]/g, '')
      .replace(/\(\+\d+\s*affection\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return;
    const fallbackSysSpeak = () => {
      const pitch = currentGenderMode === 'boyfriend' ? 0.94 : 1.12;
      const lang = isHinglishTextClient(clean) ? 'hi-IN' : 'en-IN';
      try {
        if (window.SofiaAndroid && typeof window.SofiaAndroid.speakNative === 'function') {
          const started = window.SofiaAndroid.speakNative.length >= 3
            ? window.SofiaAndroid.speakNative(clean, pitch, lang)
            : window.SofiaAndroid.speakNative(clean);
          if (started) return;
        }
      } catch (e) {}
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = lang;
        utter.pitch = pitch;
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    };
    if (window.LocalTinyTTS && window.LocalTinyTTS.isLoaded()) {
      let fellBack = false;
      const triggerOnce = () => { if (!fellBack) { fellBack = true; fallbackSysSpeak(); } };
      window.LocalTinyTTS.speak(clean, { onError: triggerOnce }).then((ok) => {
        if (!ok) triggerOnce();
      });
      return;
    }
    fallbackSysSpeak();
  }, [ttsEnabled, currentGenderMode]);

  const spokenTurnRef = useRef(false);

  const simulateTypewriter = useCallback((text, msgId) => {
    let idx = 0;
    let typed = '';
    if (typingIntervals.current[msgId]) clearInterval(typingIntervals.current[msgId]);
    const step = text.length > 160 ? 3 : 2;
    typingIntervals.current[msgId] = setInterval(() => {
      setMessages((prev) => {
        if (!prev.some((m) => m.id === msgId)) {
          clearInterval(typingIntervals.current[msgId]);
          delete typingIntervals.current[msgId];
          return prev;
        }
        if (idx < text.length) {
          typed += text.slice(idx, idx + step);
          idx += step;
          return prev.map((m) => (m.id === msgId ? { ...m, text: typed } : m));
        }
        clearInterval(typingIntervals.current[msgId]);
        delete typingIntervals.current[msgId];
        return prev;
      });
    }, 15);
  }, []);

  const getActiveProviderConfig = useCallback((overrideProvider = null) => {
    const def = FREE_PROVIDERS[overrideProvider || apiProvider] || FREE_PROVIDERS.pollinations;
    const modelMap = {
      pollinations: pollinationsModel,
      groq: groqModel,
      openrouter: openrouterModel,
      opencode_zen: opencodeZenModel,
    };
    const keyMap = { pollinations: '', groq: groqKey, openrouter: openrouterKey, opencode_zen: opencodeZenKey };
    return { ...def, model: modelMap[def.id] || def.defaultModel, apiKey: (keyMap[def.id] || '').trim() };
  }, [apiProvider, pollinationsModel, groqModel, openrouterModel, opencodeZenModel, groqKey, openrouterKey, opencodeZenKey]);

  const computeLocalResponse = useCallback((text) => {
    const intent = detectLocalIntent(text);
    const modKey = resolveClientModKey(currentMod);
    const genderPools = LOCAL_RESPONSES[currentGenderMode] || LOCAL_RESPONSES.girlfriend;
    let rawPool = genderPools[intent] || genderPools.default;
    if (modKey !== 'friendly' && genderPools[modKey]) {
      rawPool = genderPools[modKey][intent] || genderPools[modKey].default || rawPool;
    }
    let pool = rawPool;
    if (rawPool && !Array.isArray(rawPool) && typeof rawPool === 'object') {
      const reg = isHinglishTextClient(text) ? 'hi' : 'en';
      pool = rawPool[reg] || rawPool.en || rawPool.hi || ['Heyy, batao kya chal raha hai?'];
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const cleanName = userName && !/^(user|none|null)$/i.test(userName.trim())
      ? userName.trim()
      : (modKey === 'dere' || modKey === 'yandere' ? 'jaan' : 'babe');
    return { response: chosen.replace(/\{name\}/g, cleanName), intent };
  }, [currentGenderMode, currentMod, userName]);

  const updateLocalMetrics = useCallback((intent, bonusAff = 0) => {
    setLocalState((prev) => {
      let affGained = bonusAff;
      if (bonusAff === 0) {
        if (['love', 'affection', 'flirty'].includes(intent)) affGained = 6;
        else if (intent === 'angry') affGained = -3;
        else if (['thanks', 'greeting'].includes(intent)) affGained = 3;
        else affGained = 2;
      }
      const nextAffection = Math.min(10000, Math.max(0, prev.affection + affGained));
      const nextMessagesCount = prev.messagesCount + 1;
      const totalXp = prev.xp + (prev.level - 1) * 100 + 10;
      const nextLevel = Math.floor(totalXp / 100) + 1;
      const nextXp = totalXp % 100;
      const nextAch = [...(prev.achievements || [])];
      if (nextMessagesCount >= 1 && !nextAch.includes('first_conversation')) nextAch.push('first_conversation');
      if (nextMessagesCount >= 100 && !nextAch.includes('chatty')) nextAch.push('chatty');
      if (nextAffection >= 100 && !nextAch.includes('friend')) nextAch.push('friend');
      if (nextAffection >= 1000 && !nextAch.includes('close_friend')) nextAch.push('close_friend');
      if (nextAffection >= 5000 && !nextAch.includes('soulmate')) nextAch.push('soulmate');
      if (nextLevel >= 5 && !nextAch.includes('level_5')) nextAch.push('level_5');
      if (nextLevel >= 10 && !nextAch.includes('level_10')) nextAch.push('level_10');
      return { affection: nextAffection, level: nextLevel, xp: nextXp, streak: prev.streak || 1, messagesCount: nextMessagesCount, achievements: nextAch };
    });
  }, []);

  const callDirectCloudProvider = useCallback(async (userText, historySnapshot, callOpts = {}) => {
    const forceNoThink = !!callOpts.isCall;
    const cfg = getActiveProviderConfig();
    if (cfg.requiresKey && !cfg.apiKey) throw new Error(`${cfg.name} API key not configured`);

    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    if (cfg.id === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin || 'https://sofia.app';
      headers['X-Title'] = companionName || 'Sofia';
    }

    const recentMsgs = historySnapshot
      .filter((m) => m.type === 'text' && m.text)
      .slice(-16)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
    const anchors = recentMsgs.length < 6 ? getDirectFewShotMessages(currentGenderMode, currentMod) : [];
    const isReasoningModel = /gpt-oss|qwen|reasoning|big-pickle|r1/i.test(cfg.model || '');

    const promptCtx = {
      companionName,
      companionBio,
      currentMod,
      currentGenderMode,
      responseStyle,
      moodLabel: (MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label) || 'Cozy',
      affection: localState.affection,
      memories,
      ferResult,
      userName,
      userBio,
      learnedHint: IdleBrainEngine.summarizePrompt(),
    };

    const effectiveThinking = forceNoThink ? false : thinkingMode;
    const runRequest = async (sysPrompt) => {
      const payload = {
        model: cfg.model,
        messages: [{ role: 'system', content: sysPrompt }, ...anchors, ...recentMsgs, { role: 'user', content: userText }],
        temperature: effectiveThinking ? 0.7 : 0.85,
        max_tokens: effectiveThinking ? 1200 : (isReasoningModel ? 520 : 160),
      };
      if (effectiveThinking && (cfg.id === 'openrouter' || cfg.id === 'opencode_zen')) payload.reasoning = { enabled: true };
      const res = await fetch(cfg.url, { method: 'POST', headers, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(`${cfg.name} HTTP ${res.status}`);
      const data = await res.json();
      const msg = data?.choices?.[0]?.message || {};
      let content = (msg.content || '').trim();
      let reasoning = (msg.reasoning || msg.reasoning_content || '').trim();
      const inlineThink = content.match(/<think>([\s\S]*?)<\/think>/i);
      if (inlineThink) {
        if (!reasoning) reasoning = inlineThink[1].trim();
        content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      }
      content = content.replace(/<think>[\s\S]*$/gi, '').trim();
      if (effectiveThinking && reasoning && content) return `[Thinking: ${reasoning}]\n\n${content}`;
      return content;
    };

    let rawReply = await runRequest(buildDirectSystemPrompt(promptCtx));
    const guard = enforceGirlfriendReplyClient(rawReply, userText, currentGenderMode);
    if (guard.needsRewrite) {
      const genderHint = currentGenderMode === 'girlfriend'
        ? "Use strictly FEMININE Hindi verbs (karti/rehti/rahi, NEVER karta/rehta/raha)."
        : "Use strictly MASCULINE Hindi verbs (karta/rehta/raha, NEVER karti/rehti/rahi).";
      rawReply = await runRequest(
        buildDirectSystemPrompt({
          ...promptCtx,
          rewriteFeedback: `Your draft failed persona check ("${rawReply.slice(0, 120)}"). Rewrite in MAX 1-2 short WhatsApp sentences matching partner language, using 'tum'. ${genderHint} Zero anime/AI tone.`,
        })
      );
      const guard2 = enforceGirlfriendReplyClient(rawReply, userText, currentGenderMode);
      if (!guard2.needsRewrite && guard2.clean) return guard2.clean;
      return computeLocalResponse(userText).response;
    }
    return guard.clean;
  }, [getActiveProviderConfig, currentGenderMode, companionName, companionBio, currentMod, responseStyle, moodVal, localState.affection, memories, ferResult, userName, userBio, thinkingMode, computeLocalResponse]);

  const callTinyLocalAI = useCallback(async (userText, historySnapshot) => {
    if (!window.LocalTinyAI) throw new Error('Tiny AI engine not available');
    const sys = buildDirectSystemPrompt({
      companionName,
      companionBio,
      currentMod,
      currentGenderMode,
      responseStyle,
      moodLabel: (MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label) || 'Cozy',
      affection: localState.affection,
      memories: memories.slice(-3),
      ferResult,
      userName,
      userBio,
      learnedHint: IdleBrainEngine.summarizePrompt(),
    });
    const recentMsgs = historySnapshot
      .filter((m) => m.type === 'text' && m.text)
      .slice(-6)
      .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
    const rawReply = await window.LocalTinyAI.generateReply(
      [{ role: 'system', content: sys }, ...recentMsgs, { role: 'user', content: userText }],
      { nPredict: 72, temperature: 0.72, companionName, genderMode: currentGenderMode }
    );
    const guard = enforceGirlfriendReplyClient(rawReply, userText, currentGenderMode);
    if (!guard.needsRewrite && guard.clean) return guard.clean;
    return computeLocalResponse(userText).response;
  }, [companionName, companionBio, currentMod, currentGenderMode, responseStyle, moodVal, localState.affection, memories, ferResult, userName, userBio, computeLocalResponse]);

  const generateCallReply = useCallback(async (spokenText) => {
    const callCue = `[Phone call: reply in 1 super short natural spoken sentence, under 15 words, zero emojis] ${spokenText}`;
    if (mode === 'backend') {
      try {
        const cfg = getActiveProviderConfig();
        const res = await fetch(`${backendUrl}/chat`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            message: spokenText,
            mod: currentMod,
            gender_mode: currentGenderMode,
            api_provider: apiProvider,
            model: cfg.model,
            thinking_mode: false,
            is_voice_call: true,
            response_style: responseStyle,
            mood_state: (MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label) || 'Cozy',
            user_name: userName || 'User',
          }),
        });
        if (res.ok) {
          const data = await res.json();
          await fetchBackendState(backendUrl);
          if (data.response) return data.response;
        }
      } catch (e) {}
    }
    if (mode === 'tiny_local') {
      try {
        return await callTinyLocalAI(callCue, messages);
      } catch (e) {}
    }
    if (mode === 'direct' || mode === 'backend') {
      try {
        return await callDirectCloudProvider(callCue, messages, { isCall: true });
      } catch (e) {}
    }
    return computeLocalResponse(spokenText).response;
  }, [mode, backendUrl, currentMod, currentGenderMode, apiProvider, responseStyle, moodVal, userName, getActiveProviderConfig, fetchBackendState, callTinyLocalAI, callDirectCloudProvider, messages, computeLocalResponse]);

  const callSession = useCallSession({
    companionName,
    currentGenderMode,
    onGenerateCallReply: generateCallReply,
    onCallTranscriptTurn: useCallback((heard, reply) => {
      setMessages((prev) => [
        ...prev,
        { id: `cu-${Date.now()}`, role: 'user', text: heard, type: 'text', timestamp: new Date() },
        { id: `ca-${Date.now() + 1}`, role: 'ai', text: reply, type: 'text', timestamp: new Date() },
      ]);
      if (mode !== 'backend') {
        updateLocalMetrics(detectLocalIntent(heard));
      }
    }, [mode, updateLocalMetrics]),
    onCallSummary: useCallback((summaryText) => {
      showToast(summaryText);
    }, [showToast]),
    onErrorToast: showToast,
  });

  const handleDownloadTinyModel = useCallback(async (modelEntryOrUrl) => {
    if (!window.LocalTinyAI) return;
    const isStr = typeof modelEntryOrUrl === 'string';
    const busyKey = isStr ? '__custom__' : modelEntryOrUrl.id;
    setTinyError('');
    setTinyDownloadingId(busyKey);
    setTinyDownloadProgress({ loaded: 0, total: 0, percent: 0, stage: 'downloading' });
    try {
      const res = await window.LocalTinyAI.downloadAndLoadModel(modelEntryOrUrl, (p) => setTinyDownloadProgress(p));
      await refreshTinyCache();
      setMode('tiny_local');
      setTempMode('tiny_local');
      localStorage.setItem('mode', 'tiny_local');
      setLastActiveModeLabel(`Tiny AI · ${res.name}`);
      showToast(`Loaded offline: ${res.name}`);
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setTinyError('Download cancelled.');
      } else {
        setTinyError(err?.message || 'Failed to download/load model');
      }
    } finally {
      setTinyDownloadingId('');
      setTinyDownloadProgress(null);
    }
  }, [refreshTinyCache, showToast]);

  const handleLoadLocalTinyFile = useCallback(async (file) => {
    if (!window.LocalTinyAI) return;
    setTinyError('');
    setTinyDownloadingId('__file__');
    setTinyDownloadProgress({ loaded: file.size, total: file.size, percent: 100, stage: 'loading' });
    try {
      const res = await window.LocalTinyAI.loadLocalGgufFile(file, (p) => setTinyDownloadProgress(p));
      await refreshTinyCache();
      setMode('tiny_local');
      setTempMode('tiny_local');
      localStorage.setItem('mode', 'tiny_local');
      setLastActiveModeLabel(`Tiny AI · ${res.name}`);
      showToast(`Loaded local file: ${res.name}`);
    } catch (err) {
      setTinyError(err?.message || 'Failed to load .gguf file');
    } finally {
      setTinyDownloadingId('');
      setTinyDownloadProgress(null);
    }
  }, [refreshTinyCache, showToast]);

  const handleDeleteTinyModel = useCallback(async (url) => {
    if (!window.LocalTinyAI) return;
    try {
      await window.LocalTinyAI.deleteCachedModel(url);
      await refreshTinyCache();
      showToast('Cached tiny model removed');
    } catch (err) {
      setTinyError(err?.message || 'Could not remove cached model');
    }
  }, [refreshTinyCache, showToast]);

  const handleDownloadTinyTtsVoice = useCallback(async (voiceEntry) => {
    if (!window.LocalTinyTTS) return;
    setTtsError('');
    setTtsDownloadingId(voiceEntry.id);
    setTtsDownloadProgress({ loaded: 0, total: 0, percent: 0, stage: 'downloading' });
    try {
      const res = await window.LocalTinyTTS.downloadAndLoadVoice(voiceEntry, (p) => setTtsDownloadProgress(p));
      await refreshTinyTtsCache();
      setTtsEnabled(true);
      showToast(`Offline voice active: ${res.name}`);
    } catch (err) {
      if (err && err.name === 'AbortError') {
        setTtsError('Voice download cancelled.');
      } else {
        setTtsError(err?.message || 'Failed to download/load offline voice');
      }
    } finally {
      setTtsDownloadingId('');
      setTtsDownloadProgress(null);
    }
  }, [refreshTinyTtsCache, showToast]);

  const handleDeleteTinyTtsVoice = useCallback(async (voiceId) => {
    if (!window.LocalTinyTTS) return;
    try {
      await window.LocalTinyTTS.deleteCachedVoice(voiceId);
      await refreshTinyTtsCache();
      showToast('Cached offline voice removed');
    } catch (err) {
      setTtsError(err?.message || 'Could not remove cached voice');
    }
  }, [refreshTinyTtsCache, showToast]);

  const handleTestTinyTtsVoice = useCallback(() => {
    if (!window.LocalTinyTTS) return;
    const spk = (companionName || '').trim() || (currentGenderMode === 'boyfriend' ? 'Leo' : 'Sofia');
    const sample = currentGenderMode === 'boyfriend'
      ? `Heyy, main ${spk} hoon! Tum kaisi ho, aaj ka din kaisa raha?`
      : `Heyy, main ${spk} hoon! Tum kaise ho, let us talk offline together.`;
    window.LocalTinyTTS.speak(sample, {
      onError: (e) => setTtsError(e?.message || 'Voice synthesis failed'),
    });
  }, [currentGenderMode, companionName]);

  const handleSendMessage = useCallback(async (textToSend, customType = 'text', customMedia = null) => {
    if (isSendingRef.current) return;
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text && !customMedia) return;
    isSendingRef.current = true;
    if (customType === 'text') setInputValue('');
    setShowScrollBottom(false);

    const newUserMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      type: customType,
      mediaUrl: customMedia,
      timestamp: new Date(),
      duration: customType === 'voice' ? '0:04' : null,
    };

    const historyBefore = [...messages];
    setMessages((prev) => [...prev, newUserMessage]);
    setIsTyping(true);

    try {
      let responseText = '';
      let companionType = 'text';
      let companionMedia = null;

      if (customType === 'image') {
        responseText = currentGenderMode === 'boyfriend'
          ? 'Nice click! Lookin good—saved this in mind 🥰'
          : 'Cute pic! Saved that straight to my mind 🥰';
        setLastActiveModeLabel('Media');
      } else if (mode === 'backend') {
        try {
          const cfg = getActiveProviderConfig();
          const res = await fetch(`${backendUrl}/chat`, {
            method: 'POST',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              message: text,
              mod: currentMod,
              gender_mode: currentGenderMode,
              api_provider: apiProvider,
              model: cfg.model,
              thinking_mode: thinkingMode,
              response_style: responseStyle,
              mood_state: (MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label) || 'Cozy',
              user_name: userName || 'User',
              face_emotion: ferResult ? { emotion: ferResult.emotion, confidence: ferResult.confidence } : null,
            }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          responseText = data.response;
          setLastActiveModeLabel(`Server · ${data.mode}`);
          await fetchBackendState(backendUrl);
        } catch (err) {
          try {
            responseText = await callDirectCloudProvider(text, historyBefore);
            setLastActiveModeLabel(`Direct · ${getActiveProviderConfig().name}`);
            updateLocalMetrics(detectLocalIntent(text));
          } catch (directErr) {
            const local = computeLocalResponse(text);
            responseText = local.response;
            setLastActiveModeLabel('Offline');
            updateLocalMetrics(local.intent);
          }
        }
      } else if (mode === 'tiny_local') {
        try {
          responseText = await callTinyLocalAI(text, historyBefore);
          const curStatus = window.LocalTinyAI ? window.LocalTinyAI.getStatus() : tinyAiStatus;
          setLastActiveModeLabel(`Tiny AI · ${curStatus?.name || 'Local'}`);
          updateLocalMetrics(detectLocalIntent(text));
        } catch (tinyErr) {
          const local = computeLocalResponse(text);
          responseText = local.response;
          setLastActiveModeLabel('Offline Rules');
          updateLocalMetrics(local.intent);
          showToast('Download a 10M–500M model in Tiny AI Manager first');
        }
      } else if (mode === 'direct') {
        try {
          responseText = await callDirectCloudProvider(text, historyBefore);
          setLastActiveModeLabel(`Direct · ${getActiveProviderConfig().name}`);
          updateLocalMetrics(detectLocalIntent(text));
        } catch (err) {
          const local = computeLocalResponse(text);
          responseText = local.response;
          setLastActiveModeLabel('Offline Fallback');
          updateLocalMetrics(local.intent);
        }
      } else {
        const local = computeLocalResponse(text);
        responseText = local.response;
        setLastActiveModeLabel('Offline');
        updateLocalMetrics(local.intent);
      }

      const companionMsgId = `a-${Date.now() + 1}`;
      setMessages((prev) => [
        ...prev,
        { id: companionMsgId, role: 'ai', text: companionType === 'text' ? '' : responseText, type: companionType, mediaUrl: companionMedia, timestamp: new Date() },
      ]);
      setIsTyping(false);

      if (mode === 'backend') {
        fetchBrainStatus(backendUrl);
      } else if (customType === 'text') {
        IdleBrainEngine.recordEpisode({
          userText: text,
          aiReply: responseText,
          intent: detectLocalIntent(text),
          mod: currentMod,
          gender: currentGenderMode,
        });
        setBrainStatus(IdleBrainEngine.getStatus());
      }

      if (companionType === 'text') {
        const shouldSpeak = spokenTurnRef.current;
        spokenTurnRef.current = false;
        simulateTypewriter(responseText, companionMsgId);
        speakText(responseText, shouldSpeak);
      } else {
        spokenTurnRef.current = false;
      }
    } catch (e) {
      spokenTurnRef.current = false;
      setIsTyping(false);
    } finally {
      isSendingRef.current = false;
    }
  }, [inputValue, messages, mode, backendUrl, currentMod, currentGenderMode, apiProvider, thinkingMode, userName, ferResult, tinyAiStatus, responseStyle, moodVal, getAuthHeaders, getActiveProviderConfig, fetchBackendState, fetchBrainStatus, callDirectCloudProvider, callTinyLocalAI, updateLocalMetrics, computeLocalResponse, simulateTypewriter, speakText, showToast]);

  const chatDictation = useChatDictation({
    speechLang: callSession.speechLang,
    onFinalTranscript: useCallback((spokenText) => {
      spokenTurnRef.current = true;
      handleSendMessage(spokenText, 'text');
    }, [handleSendMessage]),
    onErrorToast: showToast,
  });

  useEffect(() => {
    if (callSession.activeCall) chatDictation.stopDictation();
  }, [callSession.activeCall, chatDictation.stopDictation]);

  const handleSendGift = useCallback(async (gift) => {
    setShowGiftModal(false);
    let reply = `${gift.emoji} Thank you for the ${gift.label}! (+${gift.points} affection)`;
    if (giftNote.trim()) reply += ` "${giftNote.trim()}"`;

    if (mode === 'backend') {
      try {
        const res = await fetch(`${backendUrl}/gift`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ gift_type: gift.id, message: giftNote.trim() }),
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.response;
          await fetchBackendState(backendUrl);
        }
      } catch (e) { updateLocalMetrics('gift', gift.points); }
    } else {
      updateLocalMetrics('gift', gift.points);
    }

    setGiftNote('');
    setMessages((prev) => [
      ...prev,
      { id: `gu-${Date.now()}`, role: 'user', text: `Sent a gift: ${gift.emoji} ${gift.label}`, type: 'text', timestamp: new Date() },
      { id: `ga-${Date.now() + 1}`, role: 'ai', text: reply, type: 'text', timestamp: new Date() },
    ]);
    speakText(reply);
  }, [giftNote, mode, backendUrl, fetchBackendState, updateLocalMetrics, speakText]);

  const stopCamera = useCallback(() => {
    camSeqRef.current += 1;
    setLiveScanActive(false);
    ferEmaRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try { t.stop(); } catch (e) {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      try { videoRef.current.srcObject = null; } catch (e) {}
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async (facingOverride) => {
    setFerError('');
    const seq = ++camSeqRef.current;
    const facing = typeof facingOverride === 'string' ? facingOverride : cameraFacing;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setFerError('Live camera unavailable here — tap Snap Photo or Upload Selfie below.');
        return;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        streamRef.current = null;
      }
      const attempts = [
        { video: { facingMode: { ideal: facing }, width: { ideal: 480 }, height: { ideal: 480 } }, audio: false },
        { video: { facingMode: facing }, audio: false },
        { video: true, audio: false },
      ];
      let stream = null;
      let lastErr = null;
      for (const constraints of attempts) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (stream) break;
        } catch (err) {
          lastErr = err;
        }
      }
      if (!stream) throw lastErr || new Error('Could not open camera');
      if (seq !== camSeqRef.current || !ferModalOpenRef.current) {
        stream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        return;
      }
      ferEmaRef.current = null;
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      if (seq !== camSeqRef.current) return;
      const msg = err && err.name === 'NotAllowedError'
        ? 'Camera permission denied — tap Snap Photo or Upload Selfie below.'
        : 'Camera unavailable on this device — tap Snap Photo or Upload Selfie below.';
      setFerError(msg);
    }
  }, [cameraFacing]);

  useEffect(() => {
    if (!cameraActive || !streamRef.current) return;
    const v = videoRef.current;
    if (!v) return;
    if (v.srcObject !== streamRef.current) {
      v.srcObject = streamRef.current;
    }
    const playNow = () => { v.play().catch(() => {}); };
    v.onloadedmetadata = playNow;
    playNow();
  }, [cameraActive]);

  const toggleCameraFacing = useCallback(() => {
    const next = cameraFacing === 'user' ? 'environment' : 'user';
    setCameraFacing(next);
    if (cameraActive) startCamera(next);
  }, [cameraFacing, cameraActive, startCamera]);

  const analyzeFerFromSource = useCallback(async (dataUrlOrVideo, isVideo = false, options = {}) => {
    const silent = !!options.silent;
    if (!silent) setFerBusy(true);
    setFerError('');
    try {
      let result = null;
      if (isVideo) {
        const videoEl = videoRef.current;
        if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) {
          if (silent) return;
          throw new Error('Camera warming up — wait 1 second and tap Capture again.');
        }
        if (window.FEREngine) {
          const model = await window.FEREngine.loadWeights('models/fer_weights.json');
          result = window.FEREngine.predictMultiView
            ? await window.FEREngine.predictMultiView(videoEl, model, { includePreview: !silent, includePixels: !silent && mode === 'backend' })
            : window.FEREngine.predictGrayscale48(window.FEREngine.imageElementToGrayscale48(videoEl), model);
        }
        if (silent && result && result.probabilities) {
          const prev = ferEmaRef.current;
          const smoothed = {};
          let bestLbl = result.emotion;
          let bestVal = -1;
          Object.keys(result.probabilities).forEach((lbl) => {
            const cur = result.probabilities[lbl] || 0;
            const val = prev ? (0.55 * (prev[lbl] || 0) + 0.45 * cur) : cur;
            smoothed[lbl] = Number(val.toFixed(4));
            if (val > bestVal) { bestVal = val; bestLbl = lbl; }
          });
          ferEmaRef.current = smoothed;
          result = {
            ...result,
            emotion: bestLbl,
            emoji: (window.FEREngine && window.FEREngine.FER_EMOJIS && window.FEREngine.FER_EMOJIS[bestLbl]) || result.emoji,
            confidence: Number(bestVal.toFixed(4)),
            probabilities: smoothed,
          };
        } else if (!silent) {
          const c = document.createElement('canvas');
          c.width = 240;
          c.height = 240;
          const vW = videoEl.videoWidth;
          const vH = videoEl.videoHeight;
          const side = Math.min(vW, vH);
          const ctx = c.getContext('2d');
          if (cameraFacing === 'user') {
            ctx.translate(240, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(videoEl, (vW - side) / 2, (vH - side) / 2, side, side, 0, 0, 240, 240);
          setFerPreviewUrl(c.toDataURL('image/jpeg', 0.85));
        }
      } else if (typeof dataUrlOrVideo === 'string') {
        setFerPreviewUrl(dataUrlOrVideo);
        if (window.FEREngine) {
          result = await window.FEREngine.predictFromDataUrl(dataUrlOrVideo, 'models/fer_weights.json', { includePixels: !silent && mode === 'backend' });
        } else if (mode === 'backend') {
          const res = await fetch(`${backendUrl}/emotion/fer`, {
            method: 'POST',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ image_base64: dataUrlOrVideo, apply_to_state: true }),
          });
          if (res.ok) result = await res.json();
        }
      }
      if (!result) throw new Error('FER weights not available');
      setFerResult(result);
      if (result.emotion === 'happy') setMoodVal(2);
      else if (result.emotion === 'sad' || result.emotion === 'tired') setMoodVal(3);
      else if (result.emotion === 'surprised') setMoodVal(1);
      else setMoodVal(0);

      if (!silent && mode === 'backend') {
        const ferPayload = result.pixels
          ? { pixels: result.pixels, apply_to_state: true }
          : (typeof dataUrlOrVideo === 'string' ? { image_base64: dataUrlOrVideo, apply_to_state: true } : null);
        if (ferPayload) {
          fetch(`${backendUrl}/emotion/fer`, {
            method: 'POST',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(ferPayload),
          }).catch(() => {});
        }
      }
    } catch (err) {
      if (!silent) setFerError(err.message || 'FER analysis failed');
    } finally {
      if (!silent) setFerBusy(false);
    }
  }, [mode, backendUrl, cameraFacing]);

  useEffect(() => {
    if (!showFerModal || !cameraActive || !liveScanActive) return;
    let cancelled = false;
    let timerId = null;
    const tick = async () => {
      if (cancelled) return;
      await analyzeFerFromSource(null, true, { silent: true });
      if (!cancelled) timerId = setTimeout(tick, 900);
    };
    tick();
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [showFerModal, cameraActive, liveScanActive, analyzeFerFromSource]);

  const clearFerScan = useCallback(() => {
    ferEmaRef.current = null;
    setFerResult(null);
    setFerPreviewUrl('');
    setFerError('');
  }, []);

  const testProviderConnection = useCallback(async () => {
    setApiTestStatus({ loading: true, ok: null, msg: 'Testing connection...' });
    try {
      const def = FREE_PROVIDERS[tempApiProvider];
      const modelMap = { pollinations: tempPollinationsModel, groq: tempGroqModel, openrouter: tempOpenrouterModel, opencode_zen: tempOpencodeZenModel };
      const keyMap = { pollinations: '', groq: tempGroqKey, openrouter: tempOpenrouterKey, opencode_zen: tempOpencodeZenKey };
      const key = (keyMap[def.id] || '').trim();
      if (def.requiresKey && !key && tempMode === 'direct') {
        setApiTestStatus({ loading: false, ok: false, msg: `Enter your ${def.name} API key first.` });
        return;
      }
      if (tempMode === 'backend') {
        const res = await fetch(`${tempBackendUrl}/health`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const h = await res.json();
        const provRes = await fetch(`${tempBackendUrl}/providers`, { headers: getAuthHeaders({}, tempAuthToken) });
        if (provRes.status === 401 || provRes.status === 403) {
          throw new Error('Server requires valid APP_AUTH_TOKEN');
        }
        const serverHasKey = provRes.ok ? !!((await provRes.json())?.configured?.[def.id]) : false;
        if (def.requiresKey && !key && !serverHasKey) {
          setApiTestStatus({ loading: false, ok: true, msg: `Server OK, but enter ${def.name} API key or save it in .env.` });
        } else {
          setApiTestStatus({ loading: false, ok: true, msg: `Connected (${h.provider}, FER ${h.fer_ready ? 'ready' : 'off'})` });
        }
      } else {
        const headers = { 'Content-Type': 'application/json' };
        if (key) headers.Authorization = `Bearer ${key}`;
        if (def.id === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin || 'https://sofia.app';
          headers['X-Title'] = companionName || 'Sofia';
        }
        const res = await fetch(def.url, {
          method: 'POST',
          headers,
          body: JSON.stringify({ model: modelMap[def.id], messages: [{ role: 'user', content: 'Say OK in 2 words.' }], max_tokens: 120 }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const reply = (data?.choices?.[0]?.message?.content || data?.choices?.[0]?.message?.reasoning || 'OK').slice(0, 48);
        setApiTestStatus({ loading: false, ok: true, msg: `${def.name} OK: "${reply}"` });
      }
    } catch (err) {
      setApiTestStatus({ loading: false, ok: false, msg: `Error: ${err.message}` });
    }
  }, [tempApiProvider, tempPollinationsModel, tempGroqModel, tempOpenrouterModel, tempOpencodeZenModel, tempGroqKey, tempOpenrouterKey, tempOpencodeZenKey, tempMode, tempBackendUrl]);

  const saveSettings = useCallback(async () => {
    setBackendUrl(tempBackendUrl);
    setAuthToken(tempAuthToken);
    setApiProvider(tempApiProvider);
    setThinkingMode(tempThinkingMode);
    setPollinationsModel(tempPollinationsModel);
    setGroqKey(tempGroqKey);
    setGroqModel(tempGroqModel);
    setOpenrouterKey(tempOpenrouterKey);
    setOpenrouterModel(tempOpenrouterModel);
    setOpencodeZenKey(tempOpencodeZenKey);
    setOpencodeZenModel(tempOpencodeZenModel);
    setMode(tempMode);
    setTheme(tempTheme);

    localStorage.setItem('backendUrl', tempBackendUrl);
    localStorage.setItem('appAuthToken', tempAuthToken);
    localStorage.setItem('apiProvider', tempApiProvider);
    localStorage.setItem('apiProviderUserSet', '1');
    localStorage.setItem('thinkingMode', tempThinkingMode ? 'true' : 'false');
    localStorage.setItem('pollinationsModel', tempPollinationsModel);
    localStorage.setItem('groqKey', tempGroqKey);
    localStorage.setItem('groqModel', tempGroqModel);
    localStorage.setItem('openrouterKey', tempOpenrouterKey);
    localStorage.setItem('openrouterModel', tempOpenrouterModel);
    localStorage.setItem('opencodeZenKey', tempOpencodeZenKey);
    localStorage.setItem('opencodeZenModel', tempOpencodeZenModel);
    localStorage.setItem('mode', tempMode);
    localStorage.setItem('theme', tempTheme);

    if (tempMode === 'backend') {
      try {
        await fetch(`${tempBackendUrl}/settings`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }, tempAuthToken),
          body: JSON.stringify({
            mod: currentMod,
            gender_mode: currentGenderMode,
            api_provider: tempApiProvider,
            thinking_mode: tempThinkingMode,
            pollinations_model: tempPollinationsModel,
            groq_key: tempGroqKey.trim(),
            groq_model: tempGroqModel,
            openrouter_key: tempOpenrouterKey.trim(),
            openrouter_model: tempOpenrouterModel,
            opencode_zen_key: tempOpencodeZenKey.trim(),
            opencode_zen_model: tempOpencodeZenModel,
          }),
        });
        await fetchBackendState(tempBackendUrl);
        await fetchBackendProviders(tempBackendUrl);
      } catch (e) {}
    }
    if (tempMode !== 'tiny_local' && window.LocalTinyAI && window.LocalTinyAI.isLoaded()) {
      window.LocalTinyAI.unload().then(() => refreshTinyCache()).catch(() => {});
    }
    setShowSettingsModal(false);
    showToast('Settings saved');
  }, [tempBackendUrl, tempApiProvider, tempThinkingMode, tempPollinationsModel, tempGroqKey, tempGroqModel, tempOpenrouterKey, tempOpenrouterModel, tempOpencodeZenKey, tempOpencodeZenModel, tempMode, tempTheme, currentMod, currentGenderMode, fetchBackendState, showToast]);

  const saveEditProfile = useCallback(async () => {
    const cleanPartnerName = (tempCompanionName || '').trim() || 'Sofia';
    const cleanPartnerBio = (tempCompanionBio || '').trim();
    const cleanUserName = (tempUserName || '').trim();
    const cleanUserBio = (tempUserBio || '').trim();
    const cleanAvatar = tempCompanionAvatar || 'sofia_avatar.jpg';

    setUserName(cleanUserName);
    setUserBio(cleanUserBio);
    setCompanionName(cleanPartnerName);
    setCompanionBio(cleanPartnerBio);
    setCompanionAvatar(cleanAvatar);

    let storageOk = true;
    try {
      localStorage.setItem('userName', cleanUserName);
      localStorage.setItem('userBio', cleanUserBio);
      localStorage.setItem('companionName', cleanPartnerName);
      localStorage.setItem('companionBio', cleanPartnerBio);
      localStorage.setItem('companionAvatar', cleanAvatar);
    } catch (e) {
      storageOk = false;
      try {
        localStorage.setItem('companionAvatar', 'sofia_avatar.jpg');
      } catch (inner) {}
    }

    syncDynamicAppIdentity(cleanPartnerName, cleanAvatar);

    if (mode === 'backend') {
      try {
        await fetch(`${backendUrl}/profile/me`, {
          method: 'PUT',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ user_name: cleanUserName, bio: cleanUserBio }),
        });
        await fetch(`${backendUrl}/profile/companion`, {
          method: 'PUT',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ name: cleanPartnerName, bio: cleanPartnerBio, avatar: cleanAvatar }),
        });
      } catch (e) {}
    }

    setShowEditProfile(false);
    showToast(storageOk ? `Updated identity to ${cleanPartnerName}` : 'Profile updated (photo too large for local storage)');
  }, [tempUserName, tempUserBio, tempCompanionName, tempCompanionBio, tempCompanionAvatar, mode, backendUrl, showToast]);

  const handleReset = useCallback(async () => {
    if (!window.confirm('Reset conversation and bond progress?')) return;
    Object.values(typingIntervals.current).forEach((id) => clearInterval(id));
    typingIntervals.current = {};
    if (mode === 'backend') {
      try { await fetch(`${backendUrl}/reset`, { method: 'POST', headers: getAuthHeaders() }); } catch (e) {}
    }
    const blank = { affection: 0, level: 1, xp: 0, streak: 1, messagesCount: 0, achievements: [] };
    seenAchievementsRef.current = new Set();
    setLocalState(blank);
    setFerResult(null);
    setFerPreviewUrl('');
    const defaultMems = ['Masala chai', 'Late-night drives'];
    setMemories(defaultMems);
    localStorage.setItem('userMemories', JSON.stringify(defaultMems));
    setMessages([]);
    localStorage.removeItem('localChatHistory');
    localStorage.setItem('localState', JSON.stringify(blank));
    setBrainStatus(IdleBrainEngine.forgetAll());
    if (mode === 'backend') {
      fetchProfile(backendUrl);
      fetchBackendState(backendUrl);
      fetchBrainStatus(backendUrl);
    }
    showToast('Conversation reset');
  }, [mode, backendUrl, showToast, fetchProfile, fetchBackendState]);

  const intimacyInfo = useMemo(() => {
    const pts = localState.affection || 0;
    if (pts < 150) return { name: 'Sweethearts', nextMin: 0, nextMax: 150, color: 'from-rose-400 to-pink-500' };
    if (pts < 500) return { name: 'Close & Cozy', nextMin: 150, nextMax: 500, color: 'from-pink-500 to-rose-500' };
    if (pts < 2000) return { name: 'Head Over Heels', nextMin: 500, nextMax: 2000, color: 'from-rose-500 to-fuchsia-500' };
    return { name: 'Inseparable', nextMin: 2000, nextMax: 10000, color: 'from-purple-500 to-pink-500' };
  }, [localState.affection]);

  const intimacyProgress = useMemo(() => {
    const range = intimacyInfo.nextMax - intimacyInfo.nextMin;
    return Math.min(100, Math.max(0, ((localState.affection - intimacyInfo.nextMin) / range) * 100));
  }, [localState.affection, intimacyInfo]);

  const activeProviderCfg = FREE_PROVIDERS[apiProvider] || FREE_PROVIDERS.pollinations;

  return (
    <div
      className="flex w-full overflow-hidden font-body app-shell-height"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <ToastBanner toast={toastMsg} onDismiss={() => setToastMsg('')} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden animate-fade-in"
          style={{ backgroundColor: 'var(--color-scrim)' }}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <SidebarPanel
        sidebarOpen={sidebarOpen}
        onCloseSidebar={() => setSidebarOpen(false)}
        mode={mode}
        lastActiveModeLabel={lastActiveModeLabel}
        companionAvatar={companionAvatar}
        companionName={companionName}
        companionBio={companionBio}
        currentGenderMode={currentGenderMode}
        onChangeGender={(g) => {
          setCurrentGenderMode(g);
          const defaultGfBio = '22 · Design student, masala chai & late-night banter ✨';
          const defaultBfBio = '23 · Music producer, late-night coffee & long drives ✨';
          const isDefaultName = !companionName || companionName === 'Sofia' || companionName === 'Leo';
          const nextName = isDefaultName ? (g === 'boyfriend' ? 'Leo' : 'Sofia') : companionName;
          const isDefaultBio = !companionBio || companionBio === defaultGfBio || companionBio === defaultBfBio;
          const nextBio = isDefaultBio ? (g === 'boyfriend' ? defaultBfBio : defaultGfBio) : companionBio;
          if (isDefaultName) {
            setCompanionName(nextName);
            localStorage.setItem('companionName', nextName);
          }
          if (isDefaultBio) {
            setCompanionBio(nextBio);
            localStorage.setItem('companionBio', nextBio);
          }
          if (mode === 'backend') {
            fetch(`${backendUrl}/settings`, {
              method: 'POST',
              headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ gender_mode: g }),
            }).catch(() => {});
            if (isDefaultName || isDefaultBio) {
              fetch(`${backendUrl}/profile/companion`, {
                method: 'PUT',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ name: nextName, bio: nextBio }),
              }).catch(() => {});
            }
          }
        }}
        currentMod={currentMod}
        onChangeMod={(m) => {
          setCurrentMod(m);
          if (mode === 'backend') {
            fetch(`${backendUrl}/settings`, {
              method: 'POST',
              headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ mod: m }),
            }).catch(() => {});
          }
        }}
        moodVal={moodVal}
        onChangeMood={setMoodVal}
        ferResult={ferResult}
        intimacyInfo={intimacyInfo}
        intimacyProgress={intimacyProgress}
        localState={localState}
        memories={memories}
        onAddMemory={(tag) => setMemories((p) => (p.includes(tag) ? p : [...p, tag]))}
        onRemoveMemory={(tag) => setMemories((p) => p.filter((t) => t !== tag))}
        ttsEnabled={ttsEnabled}
        onToggleTts={() => setTtsEnabled((v) => !v)}
        responseStyle={responseStyle}
        onChangeStyle={setResponseStyle}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenEditProfile={() => { setSidebarOpen(false); setShowEditProfile(true); }}
        onOpenFer={() => { setSidebarOpen(false); setShowFerModal(true); }}
        onOpenSettings={() => { setSidebarOpen(false); setShowSettingsModal(true); }}
        onOpenTinyAi={() => { setSidebarOpen(false); setShowTinyAiModal(true); }}
        tinyAiStatus={tinyAiStatus}
        onOpenTinyTts={() => { setSidebarOpen(false); setShowTinyTtsModal(true); }}
        tinyTtsStatus={tinyTtsStatus}
        brainStatus={brainStatus}
        onConsolidateBrain={handleConsolidateBrain}
        onForgetBrain={handleForgetBrain}
        onReset={handleReset}
      />

      <main className="flex-1 flex flex-col h-full relative z-10 min-w-0">
        <TopAppBar
          sidebarOpen={sidebarOpen}
          onOpenSidebar={() => setSidebarOpen(true)}
          companionAvatar={companionAvatar}
          companionName={companionName}
          currentMod={currentMod}
          currentGenderMode={currentGenderMode}
          providerName={mode === 'tiny_local' ? (tinyAiStatus?.name || 'Tiny AI') : mode === 'local' ? 'Offline Rules' : activeProviderCfg.name}
          isTyping={isTyping}
          ferResult={ferResult}
          moodLabel={MOOD_STATES[moodVal].label}
          onOpenFer={() => setShowFerModal(true)}
          onOpenGift={() => setShowGiftModal(true)}
          onStartCall={callSession.startCall}
          onOpenSettings={() => setShowSettingsModal(true)}
        />

        <div className="flex-1 relative overflow-hidden flex flex-col">
          <div
            ref={chatContainerRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            onScroll={(e) => {
              const el = e.currentTarget;
              setShowScrollBottom(el.scrollHeight - el.scrollTop - el.clientHeight > 120);
            }}
            className="flex-1 overflow-y-auto overscroll-contain px-3 sm:px-6 pt-4 pb-3 space-y-2.5 max-w-3xl w-full mx-auto"
          >
            {messages.map((msg, idx) => {
              const prev = idx > 0 ? messages[idx - 1] : null;
              const isConsecutive = !!prev && prev.role === msg.role && new Date(msg.timestamp) - new Date(prev.timestamp) < 120000;
              return (
                <ChatMessageBubble
                  key={msg.id}
                  msg={msg}
                  isConsecutive={isConsecutive}
                  companionAvatar={companionAvatar}
                  companionName={companionName}
                  userName={userName}
                  onOpenLightbox={setActiveLightboxImage}
                />
              );
            })}

            {messages.length <= 1 && <QuickStarters providerName={mode === 'tiny_local' ? (tinyAiStatus?.name || 'Tiny AI') : mode === 'local' ? 'Offline Rules' : activeProviderCfg.name} onSelect={handleSendMessage} />}

            {isTyping && (
              <div className="flex gap-2.5 items-center mt-2">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-pastelPink-200 dark:border-plum-700 shrink-0">
                  <img src={companionAvatar} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="bubble-ai rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5" aria-label={`${companionName} is typing`}>
                  <span className="w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot" />
                  <span className="w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot" />
                  <span className="w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot" />
                </div>
              </div>
            )}
          </div>

          {showScrollBottom && (
            <button
              type="button"
              onClick={() => { setShowScrollBottom(false); scrollToBottom(true); }}
              aria-label="Scroll to latest message"
              className="touch-target absolute bottom-3 right-4 z-20 rounded-full surface-modal flex items-center justify-center text-pastelPink-600 dark:text-plum-200 btn-press"
            >
              <Icon name="chevronDown" className="w-5 h-5" />
            </button>
          )}
        </div>

        <ChatComposer
          companionName={companionName}
          companionAvatar={companionAvatar}
          inputValue={inputValue}
          onChangeInput={setInputValue}
          onSend={handleSendMessage}
          isListening={chatDictation.isListening}
          listeningPartial={chatDictation.partialText}
          onToggleVoice={chatDictation.toggleDictation}
          showEmojiPicker={showEmojiPicker}
          onToggleEmojiPicker={() => setShowEmojiPicker((v) => !v)}
          onInsertEmoji={(em) => {
            setInputValue((p) => p + em);
            setShowEmojiPicker(false);
            textareaRef.current?.focus();
          }}
          onErrorToast={showToast}
          textareaRef={textareaRef}
        />
      </main>

      <FerScannerModal
        isOpen={showFerModal}
        onClose={() => { stopCamera(); setShowFerModal(false); }}
        companionName={companionName}
        cameraActive={cameraActive}
        cameraFacing={cameraFacing}
        liveScanActive={liveScanActive}
        onToggleLiveScan={() => setLiveScanActive((v) => !v)}
        onToggleFacing={toggleCameraFacing}
        ferBusy={ferBusy}
        ferPreviewUrl={ferPreviewUrl}
        ferError={ferError}
        ferResult={ferResult}
        videoRef={videoRef}
        onStartCamera={startCamera}
        onStopCamera={stopCamera}
        onAnalyze={analyzeFerFromSource}
        onClearScan={clearFerScan}
        onSyncChat={() => {
          const emoText = `I just scanned my expression (${ferResult.emotion}). How are you feeling with me right now?`;
          stopCamera();
          setShowFerModal(false);
          handleSendMessage(emoText);
        }}
      />

      <GiftTrayModal
        isOpen={showGiftModal}
        onClose={() => setShowGiftModal(false)}
        companionName={companionName}
        giftNote={giftNote}
        onChangeGiftNote={setGiftNote}
        onSendGift={handleSendGift}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        tempTheme={tempTheme}
        setTempTheme={setTempTheme}
        tempMode={tempMode}
        setTempMode={setTempMode}
        tempBackendUrl={tempBackendUrl}
        setTempBackendUrl={setTempBackendUrl}
        tempAuthToken={tempAuthToken}
        setTempAuthToken={setTempAuthToken}
        tempApiProvider={tempApiProvider}
        setTempApiProvider={setTempApiProvider}
        tempPollinationsModel={tempPollinationsModel}
        setTempPollinationsModel={setTempPollinationsModel}
        tempGroqKey={tempGroqKey}
        setTempGroqKey={setTempGroqKey}
        tempGroqModel={tempGroqModel}
        setTempGroqModel={setTempGroqModel}
        tempOpenrouterKey={tempOpenrouterKey}
        setTempOpenrouterKey={setTempOpenrouterKey}
        tempOpenrouterModel={tempOpenrouterModel}
        setTempOpenrouterModel={setTempOpenrouterModel}
        tempOpencodeZenKey={tempOpencodeZenKey}
        setTempOpencodeZenKey={setTempOpencodeZenKey}
        tempOpencodeZenModel={tempOpencodeZenModel}
        setTempOpencodeZenModel={setTempOpencodeZenModel}
        tempThinkingMode={tempThinkingMode}
        setTempThinkingMode={setTempThinkingMode}
        backendProvidersInfo={backendProvidersInfo}
        apiTestStatus={apiTestStatus}
        onTestConnection={testProviderConnection}
        onOpenTinyAi={() => { setShowSettingsModal(false); setShowTinyAiModal(true); }}
        tinyAiStatus={tinyAiStatus}
        onOpenTinyTts={() => { setShowSettingsModal(false); setShowTinyTtsModal(true); }}
        tinyTtsStatus={tinyTtsStatus}
        onSave={saveSettings}
      />

      <TinyAiModal
        isOpen={showTinyAiModal}
        onClose={() => setShowTinyAiModal(false)}
        tinyAiStatus={tinyAiStatus}
        cachedModels={cachedTinyModels}
        downloadProgress={tinyDownloadProgress}
        downloadingId={tinyDownloadingId}
        tinyError={tinyError}
        onDownloadModel={handleDownloadTinyModel}
        onCancelDownload={() => { if (window.LocalTinyAI) window.LocalTinyAI.cancelActiveDownload(); }}
        onDeleteModel={handleDeleteTinyModel}
        onLoadLocalFile={handleLoadLocalTinyFile}
      />

      <TinyTtsModal
        isOpen={showTinyTtsModal}
        onClose={() => setShowTinyTtsModal(false)}
        tinyTtsStatus={tinyTtsStatus}
        cachedVoices={cachedTtsVoices}
        downloadProgress={ttsDownloadProgress}
        downloadingId={ttsDownloadingId}
        ttsError={ttsError}
        currentGenderMode={currentGenderMode}
        speechLang={callSession.speechLang}
        onDownloadVoice={handleDownloadTinyTtsVoice}
        onCancelDownload={() => { if (window.LocalTinyTTS) window.LocalTinyTTS.cancelActiveDownload(); }}
        onDeleteVoice={handleDeleteTinyTtsVoice}
        onTestVoice={handleTestTinyTtsVoice}
      />

      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        tempCompanionAvatar={tempCompanionAvatar}
        setTempCompanionAvatar={setTempCompanionAvatar}
        tempCompanionName={tempCompanionName}
        setTempCompanionName={setTempCompanionName}
        tempCompanionBio={tempCompanionBio}
        setTempCompanionBio={setTempCompanionBio}
        tempUserName={tempUserName}
        setTempUserName={setTempUserName}
        tempUserBio={tempUserBio}
        setTempUserBio={setTempUserBio}
        onSave={saveEditProfile}
      />

      <CallOverlayModal
        activeCall={callSession.activeCall}
        companionAvatar={companionAvatar}
        companionName={companionName}
        callStatus={callSession.callStatus}
        callPhase={callSession.callPhase}
        callTime={callSession.callTime}
        isMuted={callSession.isMuted}
        speakerOn={callSession.speakerOn}
        videoOn={callSession.videoOn}
        micLevel={callSession.micLevel}
        liveTranscript={callSession.liveTranscript}
        companionLine={callSession.companionLine}
        speechAvailable={callSession.speechAvailable}
        speechStatusMsg={callSession.speechStatusMsg}
        speechLang={callSession.speechLang}
        onChangeSpeechLang={callSession.setSpeechLang}
        onTapOrb={callSession.tapCallOrb}
        callVideoRef={callSession.callVideoRef}
        onToggleMute={callSession.toggleMute}
        onToggleSpeaker={callSession.toggleSpeaker}
        onToggleVideo={callSession.toggleVideo}
        onSendCallText={callSession.sendCallUtterance}
        onEndCall={callSession.endCall}
      />

      <LightboxModal imageUrl={activeLightboxImage} onClose={() => setActiveLightboxImage(null)} />
    </div>
  );
};

class UIErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errMsg: error?.message || 'Unexpected UI error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center bg-cream-50 dark:bg-plum-950 text-slate-900 dark:text-white">
          <div className="surface-modal max-w-sm w-full rounded-3xl p-6 space-y-4">
            <h2 className="font-heading font-bold text-lg">Something went wrong</h2>
            <p className="text-xs opacity-80 break-words">{this.state.errMsg}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errMsg: '' })}
              className="w-full min-h-[44px] rounded-xl bg-pastelPink-500 text-white text-xs font-bold"
            >
              Recover Screen
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(
  <UIErrorBoundary>
    <App />
  </UIErrorBoundary>
);
