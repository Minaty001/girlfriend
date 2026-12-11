/* ═════════════════════════════════════════════════════════════════════
   Sofia Call Manager (useCallSession Hook)
   Optimizes & manages Voice/Video calls: single shared AudioContext,
   native Android & Web Speech Recognition + TTS turn loop, camera PiP,
   live captions, zero-leak hardware cleanup, and Escape hangup.
   ═════════════════════════════════════════════════════════════════════ */

const { useState, useEffect, useRef, useMemo, useCallback, memo } = React;

const SPEECH_LANG_OPTIONS = [
  { id: 'en-IN', label: 'EN-IN' },
  { id: 'hi-IN', label: 'HI' },
  { id: 'en-US', label: 'EN-US' },
];

function startUnifiedSpeechCapture({
  lang = 'en-IN',
  onState,
  onMicLevel,
  onPartial,
  onResult,
  onError,
  onPermission,
}) {
  let stopped = false;
  let webRec = null;
  let pulseTimer = null;

  const stop = (keepPermCallback = false, skipHardwareStop = false) => {
    if (stopped) return;
    stopped = true;
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = null;
    }
    if (!skipHardwareStop) {
      try {
        if (window.SofiaAndroid && typeof window.SofiaAndroid.stopNativeListen === 'function') {
          window.SofiaAndroid.stopNativeListen();
        }
      } catch (e) {}
    }
    if (window.__onNativeSpeechState) window.__onNativeSpeechState = null;
    if (window.__onNativeSpeechStatus) window.__onNativeSpeechStatus = null;
    if (window.__onNativeMicLevel) window.__onNativeMicLevel = null;
    if (window.__onNativeSpeechPartial) window.__onNativeSpeechPartial = null;
    if (window.__onNativeSpeechResult) window.__onNativeSpeechResult = null;
    if (window.__onNativeSpeechError) window.__onNativeSpeechError = null;
    if (!keepPermCallback && window.__onNativeAudioPermission) window.__onNativeAudioPermission = null;
    if (webRec) {
      const activeRec = webRec;
      webRec = null;
      try {
        activeRec.onresult = null;
        activeRec.onerror = null;
        activeRec.onend = null;
        if (!skipHardwareStop) activeRec.stop();
      } catch (e) {}
    }
    if (onMicLevel) onMicLevel(0);
  };

  // Prefer native Android SpeechRecognizer in APK
  if (typeof window !== 'undefined' && window.SofiaAndroid && typeof window.SofiaAndroid.startNativeListen === 'function') {
    let nativeStatus = '';
    window.__onNativeSpeechState = (st) => {
      if (!stopped && onState) onState(st);
    };
    window.__onNativeSpeechStatus = (status) => {
      nativeStatus = status || '';
    };
    window.__onNativeMicLevel = (lvl) => {
      if (!stopped && onMicLevel) onMicLevel(lvl);
    };
    window.__onNativeSpeechPartial = (partial) => {
      if (!stopped && partial && onPartial) onPartial(partial);
    };
    window.__onNativeSpeechResult = (finalText) => {
      if (stopped) return;
      stop(false, true);
      if (finalText && onResult) onResult(finalText);
    };
    window.__onNativeAudioPermission = (granted) => {
      if (onPermission) onPermission(!!granted);
    };
    window.__onNativeSpeechError = (errCode) => {
      if (stopped) return;
      stop(false, true);
      let kind = 'unknown';
      if (errCode === 9) kind = 'permission-denied';
      else if (errCode === 6 || errCode === 7) kind = 'no-speech';
      else if (errCode === 5 || errCode === 8) kind = 'busy';
      else if (errCode === 1 || errCode === 2) kind = 'network';
      else if (errCode === 12 || errCode === 13) kind = 'unavailable';
      if (onError) onError(kind, errCode);
    };

    try {
      const res = window.SofiaAndroid.startNativeListen(lang);
      const started = res === true || res === 'started';
      const status = (typeof res === 'string' && res !== 'started') ? res : nativeStatus;
      if (started) {
        if (onState) onState('listening');
        return stop;
      }
      stop(status === 'permission_needed');
      if (status === 'permission_needed') {
        if (onError) onError('permission-denied', 9);
        return () => {};
      }
      if (status === 'unavailable') {
        if (onError) onError('unavailable', -2);
        return () => {};
      }
    } catch (e) {
      stop();
    }
  }

  // Browser Web Speech API fallback
  const SpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (SpeechRec) {
    try {
      let delivered = false;
      const rec = new SpeechRec();
      rec.lang = lang || 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        if (stopped) return;
        if (onState) onState('listening');
        pulseTimer = setInterval(() => {
          if (!stopped && onMicLevel) {
            onMicLevel(22 + Math.floor(Math.random() * 28));
          }
        }, 180);
      };
      rec.onresult = (event) => {
        if (stopped || delivered) return;
        const last = event.results[event.results.length - 1];
        const t = (last?.[0]?.transcript || '').trim();
        if (t && onPartial) onPartial(t);
        if (last?.isFinal && t) {
          delivered = true;
          stop(false, true);
          if (onResult) onResult(t);
        }
      };
      rec.onerror = (ev) => {
        if (stopped || delivered) return;
        const code = ev?.error || '';
        stop(false, true);
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          if (onError) onError('permission-denied', code);
        } else if (code === 'no-speech' || code === 'aborted') {
          if (onError) onError('no-speech', code);
        } else if (code === 'network') {
          if (onError) onError('network', code);
        } else {
          if (onError) onError('unknown', code);
        }
      };
      rec.onend = () => {
        if (stopped || delivered) return;
        stop(false, true);
        if (onError) onError('no-speech', 'ended');
      };

      webRec = rec;
      rec.start();
      if (onState) onState('listening');
      return stop;
    } catch (e) {
      stop();
    }
  }

  if (onError) onError('unavailable', 'no-speech-api');
  return () => {};
}

const useChatDictation = ({ speechLang = 'en-IN', onFinalTranscript, onErrorToast }) => {
  const [isListening, setIsListening] = useState(false);
  const [partialText, setPartialText] = useState('');
  const stopCaptureRef = useRef(null);
  const partialRef = useRef('');
  partialRef.current = partialText;

  const stopDictation = useCallback(() => {
    if (stopCaptureRef.current) {
      try { stopCaptureRef.current(); } catch (e) {}
      stopCaptureRef.current = null;
    }
    setIsListening(false);
  }, []);

  const beginDictation = useCallback(() => {
    setPartialText('');
    setIsListening(true);
    stopCaptureRef.current = startUnifiedSpeechCapture({
      lang: speechLang,
      onPermission: (granted) => {
        if (granted) {
          setTimeout(() => beginDictation(), 120);
        } else {
          stopDictation();
          if (onErrorToast) onErrorToast('Allow microphone permission to speak.');
        }
      },
      onPartial: (text) => setPartialText(text),
      onResult: (text) => {
        stopCaptureRef.current = null;
        setIsListening(false);
        setPartialText('');
        if (onFinalTranscript) onFinalTranscript(text);
      },
      onError: (kind) => {
        stopCaptureRef.current = null;
        setIsListening(false);
        setPartialText('');
        if (kind === 'permission-denied' && onErrorToast) {
          onErrorToast('Allow microphone permission to speak.');
        } else if (kind === 'unavailable' && onErrorToast) {
          onErrorToast('Voice input unavailable on this device.');
        } else if (kind === 'no-speech' && onErrorToast) {
          onErrorToast("Didn't hear anything — tap mic and speak.");
        } else if (kind === 'network' && onErrorToast) {
          onErrorToast('Speech service needs network connection.');
        }
      },
    });
  }, [onErrorToast, onFinalTranscript, speechLang, stopDictation]);

  const toggleDictation = useCallback(() => {
    if (isListening) {
      const buffered = partialRef.current.trim();
      stopDictation();
      setPartialText('');
      if (buffered && onFinalTranscript) {
        onFinalTranscript(buffered);
      }
      return;
    }
    beginDictation();
  }, [isListening, onFinalTranscript, stopDictation, beginDictation]);

  useEffect(() => () => stopDictation(), [stopDictation]);

  return { isListening, partialText, toggleDictation, stopDictation };
};

const useCallSession = ({
  companionName,
  currentGenderMode,
  onGenerateCallReply,
  onCallTranscriptTurn,
  onCallSummary,
  onErrorToast,
}) => {
  const [activeCall, setActiveCall] = useState(null); // 'Voice' | 'Video' | null
  const [callStatus, setCallStatus] = useState('Idle'); // 'Calling...' | 'Connected'
  const [callPhase, setCallPhase] = useState('ringing'); // 'ringing' | 'listening' | 'thinking' | 'speaking' | 'muted' | 'paused' | 'permission_needed' | 'unavailable'
  const [callTime, setCallTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [videoOn, setVideoOn] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [companionLine, setCompanionLine] = useState('');
  const [speechAvailable, setSpeechAvailable] = useState(true);
  const [speechStatusMsg, setSpeechStatusMsg] = useState('');
  const [speechLang, setSpeechLangState] = useState(() => localStorage.getItem('speechLang') || 'en-IN');

  const callVideoRef = useRef(null);
  const videoStreamRef = useRef(null);
  const ringAudioCtxRef = useRef(null);
  const ringIntervalRef = useRef(null);
  const connectTimerRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const captureStopRef = useRef(null);
  const listenRetryTimerRef = useRef(null);
  const ttsSafetyTimerRef = useRef(null);
  useEffect(() => {
    if (!videoOn || !videoStreamRef.current) return;
    const v = callVideoRef.current;
    if (!v) return;
    if (v.srcObject !== videoStreamRef.current) v.srcObject = videoStreamRef.current;
    v.play().catch(() => {});
  }, [videoOn]);

  const activeCallRef = useRef(null);
  const callStatusRef = useRef('Idle');
  const callPhaseRef = useRef('ringing');
  const isMutedRef = useRef(false);
  const speakerOnRef = useRef(true);
  const busyTurnRef = useRef(false);
  const callTimeRef = useRef(0);
  const emptyRetryCountRef = useRef(0);
  const speechLangRef = useRef(speechLang);

  activeCallRef.current = activeCall;
  callStatusRef.current = callStatus;
  callPhaseRef.current = callPhase;
  isMutedRef.current = isMuted;
  speakerOnRef.current = speakerOn;
  callTimeRef.current = callTime;
  speechLangRef.current = speechLang;

  const setSpeechLang = useCallback((nextLang) => {
    setSpeechLangState(nextLang);
    speechLangRef.current = nextLang;
    try { localStorage.setItem('speechLang', nextLang); } catch (e) {}
    if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current && callPhaseRef.current === 'listening') {
      if (startListeningRef.current) startListeningRef.current();
    }
  }, []);

  const stopRingAudio = useCallback(() => {
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (ringAudioCtxRef.current) {
      try { ringAudioCtxRef.current.close(); } catch (e) {}
      ringAudioCtxRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsSafetyTimerRef.current) {
      clearTimeout(ttsSafetyTimerRef.current);
      ttsSafetyTimerRef.current = null;
    }
    window.__onNativeTtsDone = null;
    try {
      if (window.LocalTinyTTS && typeof window.LocalTinyTTS.stopSpeak === 'function') {
        window.LocalTinyTTS.stopSpeak();
      }
    } catch (e) {}
    try {
      if (window.SofiaAndroid && typeof window.SofiaAndroid.stopSpeakNative === 'function') {
        window.SofiaAndroid.stopSpeakNative();
      }
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }, []);

  const stopListening = useCallback(() => {
    if (listenRetryTimerRef.current) {
      clearTimeout(listenRetryTimerRef.current);
      listenRetryTimerRef.current = null;
    }
    if (captureStopRef.current) {
      try { captureStopRef.current(); } catch (e) {}
      captureStopRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const stopCallVideo = useCallback(() => {
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach((t) => {
        try { t.stop(); } catch (e) {}
      });
      videoStreamRef.current = null;
    }
    if (callVideoRef.current) {
      try { callVideoRef.current.srcObject = null; } catch (e) {}
    }
    setVideoOn(false);
  }, []);

  const startCallVideo = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      const attempts = [
        { video: { facingMode: { ideal: 'user' }, width: { ideal: 360 }, height: { ideal: 360 } } },
        { video: { facingMode: 'user' } },
        { video: true },
      ];
      let stream = null;
      for (const c of attempts) {
        try { stream = await navigator.mediaDevices.getUserMedia(c); if (stream) break; } catch (e) {}
      }
      if (!stream) return false;
      if (!activeCallRef.current) {
        stream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} });
        return false;
      }
      videoStreamRef.current = stream;
      setVideoOn(true);
      return true;
    } catch (e) {
      setVideoOn(false);
      return false;
    }
  }, []);

  const startListeningRef = useRef(null);

  const speakCallText = useCallback((text) => {
    const raw = (text || '').trim();
    setCompanionLine(raw);
    if (!raw || !speakerOnRef.current) {
      if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current) {
        listenRetryTimerRef.current = setTimeout(() => startListeningRef.current && startListeningRef.current(), 220);
      }
      return;
    }

    stopListening();
    stopSpeaking();
    setCallPhase('speaking');
    setSpeechStatusMsg('');

    const cleanSpeech = raw
      .replace(/\[Thinking:[\s\S]*?\]\s*/g, '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/<think>[\s\S]*$/gi, '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/[*_`~#]/g, '')
      .replace(/\(\+\d+\s*affection\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanSpeech) {
      if (!isMutedRef.current && startListeningRef.current) startListeningRef.current();
      return;
    }

    const wordCount = cleanSpeech.split(/\s+/).length;
    const startSafetyTimer = () => {
      if (ttsSafetyTimerRef.current) clearTimeout(ttsSafetyTimerRef.current);
      ttsSafetyTimerRef.current = setTimeout(onSpeechComplete, Math.max(4200, wordCount * 650));
    };

    const onSpeechComplete = () => {
      if (ttsSafetyTimerRef.current) {
        clearTimeout(ttsSafetyTimerRef.current);
        ttsSafetyTimerRef.current = null;
      }
      window.__onNativeTtsDone = null;
      if (!activeCallRef.current || callStatusRef.current !== 'Connected') return;
      if (!isMutedRef.current && startListeningRef.current) {
        listenRetryTimerRef.current = setTimeout(() => {
          if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current) {
            startListeningRef.current && startListeningRef.current();
          }
        }, 250);
      } else {
        setCallPhase('muted');
      }
    };

    const fallbackSpeak = () => {
      startSafetyTimer();
      const pitch = currentGenderMode === 'boyfriend' ? 0.94 : 1.1;
      const lang = speechLangRef.current || 'en-IN';
      if (window.SofiaAndroid && typeof window.SofiaAndroid.speakNative === 'function') {
        window.__onNativeTtsDone = onSpeechComplete;
        try {
          const started = window.SofiaAndroid.speakNative.length >= 3
            ? window.SofiaAndroid.speakNative(cleanSpeech, pitch, lang)
            : window.SofiaAndroid.speakNative(cleanSpeech);
          if (started) return;
        } catch (e) {}
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        try {
          const utter = new SpeechSynthesisUtterance(cleanSpeech);
          utter.lang = lang;
          utter.pitch = pitch;
          utter.rate = 1.02;
          utter.onend = onSpeechComplete;
          utter.onerror = onSpeechComplete;
          window.speechSynthesis.speak(utter);
          return;
        } catch (e) {}
      }

      if (ttsSafetyTimerRef.current) clearTimeout(ttsSafetyTimerRef.current);
      ttsSafetyTimerRef.current = setTimeout(onSpeechComplete, 1600);
    };

    // Start safety timer only once Tiny TTS finishes synthesizing or falls back
    if (window.LocalTinyTTS && window.LocalTinyTTS.isLoaded()) {
      let fellBack = false;
      const triggerOnce = () => {
        if (!fellBack && activeCallRef.current && callStatusRef.current === 'Connected') {
          fellBack = true;
          fallbackSpeak();
        }
      };
      window.LocalTinyTTS.speak(cleanSpeech, {
        onStarted: startSafetyTimer,
        onEnded: onSpeechComplete,
        onError: triggerOnce,
      }).then((ok) => {
        if (!ok) triggerOnce();
      });
      return;
    }

    fallbackSpeak();
  }, [stopListening, stopSpeaking, currentGenderMode]);

  const sendCallUtterance = useCallback(async (rawText) => {
    const text = (rawText || '').trim();
    if (!text || busyTurnRef.current || !activeCallRef.current) return;
    busyTurnRef.current = true;
    emptyRetryCountRef.current = 0;
    stopListening();
    setLiveTranscript(text);
    setSpeechStatusMsg('');
    setCallPhase('thinking');

    try {
      const reply = await onGenerateCallReply(text);
      if (!activeCallRef.current) return;
      if (onCallTranscriptTurn) onCallTranscriptTurn(text, reply);
      busyTurnRef.current = false;
      speakCallText(reply);
    } catch (e) {
      busyTurnRef.current = false;
      if (activeCallRef.current) {
        speakCallText("Wait say that again babe, signal cut out for a second.");
      }
    } finally {
      busyTurnRef.current = false;
    }
  }, [onGenerateCallReply, onCallTranscriptTurn, speakCallText, stopListening]);

  const startListening = useCallback(() => {
    if (!activeCallRef.current || callStatusRef.current !== 'Connected' || busyTurnRef.current) {
      return;
    }
    if (isMutedRef.current) {
      setCallPhase('muted');
      return;
    }
    stopListening();
    setSpeechStatusMsg('');

    captureStopRef.current = startUnifiedSpeechCapture({
      lang: speechLangRef.current,
      onState: (st) => {
        if (!activeCallRef.current) return;
        setSpeechAvailable(true);
        setCallPhase(st === 'processing' ? 'thinking' : 'listening');
      },
      onMicLevel: (lvl) => {
        if (activeCallRef.current) setMicLevel(lvl);
      },
      onPartial: (partial) => {
        if (partial && activeCallRef.current) {
          emptyRetryCountRef.current = 0;
          setLiveTranscript(partial);
          setSpeechStatusMsg('');
        }
      },
      onResult: (finalText) => {
        captureStopRef.current = null;
        if (finalText && activeCallRef.current) {
          sendCallUtterance(finalText);
        }
      },
      onPermission: (granted) => {
        if (!activeCallRef.current) return;
        if (granted) {
          setSpeechAvailable(true);
          emptyRetryCountRef.current = 0;
          setSpeechStatusMsg('');
          if (callStatusRef.current === 'Connected' && !isMutedRef.current) {
            listenRetryTimerRef.current = setTimeout(() => startListeningRef.current && startListeningRef.current(), 250);
          }
        } else {
          setSpeechAvailable(false);
          setCallPhase('permission_needed');
          setSpeechStatusMsg('Microphone permission denied — tap the orb to grant access.');
        }
      },
      onError: (kind) => {
        captureStopRef.current = null;
        if (!activeCallRef.current || callStatusRef.current !== 'Connected' || isMutedRef.current || busyTurnRef.current) return;

        if (kind === 'permission-denied') {
          setSpeechAvailable(false);
          setCallPhase('permission_needed');
          setSpeechStatusMsg('Allow microphone permission, then tap the orb to speak.');
          return;
        }
        if (kind === 'unavailable') {
          setSpeechAvailable(false);
          setCallPhase('unavailable');
          setSpeechStatusMsg('Speech service unavailable on this device — use quick lines below.');
          return;
        }
        if (kind === 'network') {
          setCallPhase('paused');
          setSpeechStatusMsg('Speech recognition needs internet — tap orb to retry.');
          return;
        }

        // Keep live call listening active seamlessly without auto-pausing on silence or recognizer reset
        emptyRetryCountRef.current += 1;
        const delay = kind === 'busy'
          ? 1100
          : emptyRetryCountRef.current >= 4
            ? 1400
            : 450;
        listenRetryTimerRef.current = setTimeout(() => {
          if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current) {
            startListeningRef.current && startListeningRef.current();
          }
        }, delay);
      },
    });
  }, [sendCallUtterance, stopListening]);

  startListeningRef.current = startListening;

  const tapCallOrb = useCallback(() => {
    if (!activeCallRef.current || callStatusRef.current !== 'Connected' || busyTurnRef.current) return;
    if (callPhaseRef.current === 'speaking') {
      stopSpeaking();
    }
    if (callPhaseRef.current === 'permission_needed' && window.SofiaAndroid && typeof window.SofiaAndroid.ensureMicPermission === 'function') {
      const ok = window.SofiaAndroid.ensureMicPermission();
      if (!ok) return;
    }
    emptyRetryCountRef.current = 0;
    setIsMuted(false);
    isMutedRef.current = false;
    setSpeechAvailable(true);
    setSpeechStatusMsg('');
    startListening();
  }, [startListening, stopSpeaking]);

  const endCall = useCallback(() => {
    const kind = activeCallRef.current;
    const dur = callTimeRef.current;
    const wasConnected = callStatusRef.current === 'Connected';

    if (connectTimerRef.current) {
      clearTimeout(connectTimerRef.current);
      connectTimerRef.current = null;
    }
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    stopRingAudio();
    stopListening();
    stopSpeaking();
    stopCallVideo();
    busyTurnRef.current = false;
    emptyRetryCountRef.current = 0;

    setActiveCall(null);
    setCallStatus('Idle');
    setCallPhase('ringing');
    setCallTime(0);
    setIsMuted(false);
    setLiveTranscript('');
    setCompanionLine('');
    setSpeechStatusMsg('');

    if (wasConnected && kind && onCallSummary) {
      const fmt = `${String(Math.floor(dur / 60)).padStart(2, '0')}:${String(dur % 60).padStart(2, '0')}`;
      onCallSummary(`${kind} call ended · ${fmt}`);
    }
  }, [onCallSummary, stopCallVideo, stopListening, stopRingAudio, stopSpeaking]);

  const startCall = useCallback((kind = 'Voice') => {
    if (activeCallRef.current) return;
    emptyRetryCountRef.current = 0;
    setActiveCall(kind);
    setCallStatus('Calling...');
    setCallPhase('ringing');
    setCallTime(0);
    setIsMuted(false);
    setSpeakerOn(true);
    setLiveTranscript('');
    setCompanionLine('');
    setSpeechAvailable(true);
    setSpeechStatusMsg('');

    // Pre-request Android mic permission while ringing so connect -> listen (and Video cam prompt) doesn't collide
    let micAlreadyOk = true;
    try {
      if (window.SofiaAndroid && typeof window.SofiaAndroid.ensureMicPermission === 'function') {
        micAlreadyOk = !!window.SofiaAndroid.ensureMicPermission();
      }
    } catch (e) {}

    if (kind === 'Video') {
      if (micAlreadyOk) {
        startCallVideo();
      } else {
        const prevHandler = window.__onNativeAudioPermission;
        window.__onNativeAudioPermission = (granted) => {
          if (typeof prevHandler === 'function') prevHandler(granted);
          if (activeCallRef.current === 'Video') startCallVideo();
        };
      }
    }

    // Single shared AudioContext ringback chime
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        ringAudioCtxRef.current = ctx;
        const playRingBurst = () => {
          try {
            const now = ctx.currentTime;
            [523.25, 659.25].forEach((freq, i) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, now + i * 0.16);
              gain.gain.setValueAtTime(0.035, now + i * 0.16);
              gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.24);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(now + i * 0.16);
              osc.stop(now + i * 0.16 + 0.24);
            });
          } catch (e) {}
        };
        playRingBurst();
        ringIntervalRef.current = setInterval(playRingBurst, 1800);
      }
    } catch (e) {}

    connectTimerRef.current = setTimeout(() => {
      stopRingAudio();
      setCallStatus('Connected');
      durationIntervalRef.current = setInterval(() => setCallTime((p) => p + 1), 1000);
      const greeting = currentGenderMode === 'boyfriend'
        ? `Heyy! Good hearing your voice—din kaisa ja raha hai?`
        : `Heyy! Finally called me? Miss kar rahi thi tumhari aawaz.`;
      speakCallText(greeting);
    }, 1800);
  }, [currentGenderMode, speakCallText, startCallVideo, stopRingAudio]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) {
        stopListening();
        setCallPhase('muted');
        setSpeechStatusMsg('');
      } else if (callStatusRef.current === 'Connected') {
        emptyRetryCountRef.current = 0;
        listenRetryTimerRef.current = setTimeout(() => startListeningRef.current && startListeningRef.current(), 120);
      }
      return next;
    });
  }, [stopListening]);

  const toggleSpeaker = useCallback(() => {
    setSpeakerOn((prev) => {
      const next = !prev;
      if (!next) stopSpeaking();
      return next;
    });
  }, [stopSpeaking]);

  const toggleVideo = useCallback(async () => {
    if (videoOn) {
      stopCallVideo();
    } else {
      const ok = await startCallVideo();
      if (!ok && onErrorToast) {
        onErrorToast('Camera unavailable or permission denied.');
      }
    }
  }, [onErrorToast, startCallVideo, stopCallVideo, videoOn]);

  // Escape hangs up active call cleanly + cleanup on unmount
  useEffect(() => {
    if (!activeCall) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        endCall();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCall, endCall]);

  useEffect(() => () => {
    stopRingAudio();
    stopListening();
    stopSpeaking();
    stopCallVideo();
    if (connectTimerRef.current) clearTimeout(connectTimerRef.current);
    if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
  }, [stopCallVideo, stopListening, stopRingAudio, stopSpeaking]);

  return {
    activeCall,
    callStatus,
    callPhase,
    callTime,
    isMuted,
    speakerOn,
    videoOn,
    micLevel,
    liveTranscript,
    companionLine,
    speechAvailable,
    speechStatusMsg,
    speechLang,
    setSpeechLang,
    callVideoRef,
    startCall,
    endCall,
    tapCallOrb,
    toggleMute,
    toggleSpeaker,
    toggleVideo,
    sendCallUtterance,
  };
};
