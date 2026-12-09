/* ═════════════════════════════════════════════════════════════════════
   Sofia Call Manager (useCallSession Hook)
   Optimizes & manages Voice/Video calls: single shared AudioContext,
   native Android & Web Speech Recognition + TTS turn loop, camera PiP,
   live captions, zero-leak hardware cleanup, and Escape hangup.
   ═════════════════════════════════════════════════════════════════════ */

const { useState, useEffect, useRef, useMemo, useCallback, memo } = React;

const useCallSession = ({
  companionName,
  currentGenderMode,
  onGenerateCallReply,
  onCallTranscriptTurn,
  onCallSummary,
}) => {
  const [activeCall, setActiveCall] = useState(null); // 'Voice' | 'Video' | null
  const [callStatus, setCallStatus] = useState('Idle'); // 'Calling...' | 'Connected'
  const [callPhase, setCallPhase] = useState('ringing'); // 'ringing' | 'listening' | 'thinking' | 'speaking' | 'muted'
  const [callTime, setCallTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [videoOn, setVideoOn] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [companionLine, setCompanionLine] = useState('');
  const [speechAvailable, setSpeechAvailable] = useState(true);

  const callVideoRef = useRef(null);
  const videoStreamRef = useRef(null);
  const ringAudioCtxRef = useRef(null);
  const ringIntervalRef = useRef(null);
  const connectTimerRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const recognitionRef = useRef(null);
  const ttsSafetyTimerRef = useRef(null);
  const activeCallRef = useRef(null);
  const callStatusRef = useRef('Idle');
  const isMutedRef = useRef(false);
  const speakerOnRef = useRef(true);
  const busyTurnRef = useRef(false);
  const callTimeRef = useRef(0);

  activeCallRef.current = activeCall;
  callStatusRef.current = callStatus;
  isMutedRef.current = isMuted;
  speakerOnRef.current = speakerOn;
  callTimeRef.current = callTime;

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
    try {
      if (window.SofiaAndroid && typeof window.SofiaAndroid.stopNativeListen === 'function') {
        window.SofiaAndroid.stopNativeListen();
      }
    } catch (e) {}
    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; recognitionRef.current.stop(); } catch (e) {}
      recognitionRef.current = null;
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
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 320 },
      });
      videoStreamRef.current = stream;
      setVideoOn(true);
      setTimeout(() => {
        if (callVideoRef.current) {
          callVideoRef.current.srcObject = stream;
          callVideoRef.current.play().catch(() => {});
        }
      }, 60);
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
        setTimeout(() => startListeningRef.current && startListeningRef.current(), 200);
      }
      return;
    }

    stopListening();
    stopSpeaking();
    setCallPhase('speaking');

    const cleanSpeech = raw
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
      .replace(/\[Thinking:[\s\S]*?\]\s*/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanSpeech) {
      if (!isMutedRef.current && startListeningRef.current) startListeningRef.current();
      return;
    }

    const onSpeechComplete = () => {
      if (ttsSafetyTimerRef.current) {
        clearTimeout(ttsSafetyTimerRef.current);
        ttsSafetyTimerRef.current = null;
      }
      if (!activeCallRef.current || callStatusRef.current !== 'Connected') return;
      if (!isMutedRef.current && startListeningRef.current) {
        startListeningRef.current();
      } else {
        setCallPhase('muted');
      }
    };

    const wordCount = cleanSpeech.split(/\s+/).length;
    ttsSafetyTimerRef.current = setTimeout(onSpeechComplete, Math.max(3200, wordCount * 520));

    // Prefer native Android TTS when running inside the APK
    if (window.SofiaAndroid && typeof window.SofiaAndroid.speakNative === 'function') {
      window.__onNativeTtsDone = onSpeechComplete;
      try {
        const started = window.SofiaAndroid.speakNative(cleanSpeech);
        if (started) return;
      } catch (e) {}
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        const utter = new SpeechSynthesisUtterance(cleanSpeech);
        utter.pitch = 1.12;
        utter.rate = 1.03;
        utter.onend = onSpeechComplete;
        utter.onerror = onSpeechComplete;
        window.speechSynthesis.speak(utter);
        return;
      } catch (e) {}
    }

    // Visual subtitle fallback if no TTS engine on device
    if (ttsSafetyTimerRef.current) clearTimeout(ttsSafetyTimerRef.current);
    ttsSafetyTimerRef.current = setTimeout(onSpeechComplete, 1600);
  }, [stopListening, stopSpeaking]);

  const sendCallUtterance = useCallback(async (rawText) => {
    const text = (rawText || '').trim();
    if (!text || busyTurnRef.current || !activeCallRef.current) return;
    busyTurnRef.current = true;
    stopListening();
    setLiveTranscript(text);
    setCallPhase('thinking');

    try {
      const reply = await onGenerateCallReply(text);
      if (!activeCallRef.current) return;
      if (onCallTranscriptTurn) onCallTranscriptTurn(text, reply);
      speakCallText(reply);
    } catch (e) {
      if (activeCallRef.current) {
        speakCallText("Wait say that again babe, signal cut out for a second.");
      }
    } finally {
      busyTurnRef.current = false;
    }
  }, [onGenerateCallReply, onCallTranscriptTurn, speakCallText, stopListening]);

  const startListening = useCallback(() => {
    if (!activeCallRef.current || callStatusRef.current !== 'Connected' || isMutedRef.current || busyTurnRef.current) {
      if (isMutedRef.current) setCallPhase('muted');
      return;
    }
    stopListening();

    // Prefer native Android SpeechRecognizer in APK
    if (window.SofiaAndroid && typeof window.SofiaAndroid.startNativeListen === 'function') {
      window.__onNativeSpeechState = (st) => {
        if (st === 'listening' && activeCallRef.current) setCallPhase('listening');
      };
      window.__onNativeMicLevel = (lvl) => {
        if (activeCallRef.current) setMicLevel(lvl);
      };
      window.__onNativeSpeechPartial = (partial) => {
        if (partial && activeCallRef.current) setLiveTranscript(partial);
      };
      window.__onNativeSpeechResult = (finalText) => {
        if (finalText && activeCallRef.current) sendCallUtterance(finalText);
      };
      window.__onNativeAudioPermission = (granted) => {
        setSpeechAvailable(!!granted);
        if (granted && activeCallRef.current && !isMutedRef.current) {
          setTimeout(() => startListeningRef.current && startListeningRef.current(), 250);
        } else if (!granted) {
          setCallPhase('muted');
        }
      };
      window.__onNativeSpeechError = (errCode) => {
        if (!activeCallRef.current || callStatusRef.current !== 'Connected' || isMutedRef.current || busyTurnRef.current) return;
        // Retry cleanly on speech timeout/no-match (6/7), stop on permission/unavailable (9)
        if (errCode === 9) {
          setSpeechAvailable(false);
          setCallPhase('muted');
          return;
        }
        setTimeout(() => {
          if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current) {
            startListeningRef.current && startListeningRef.current();
          }
        }, 550);
      };

      try {
        const ok = window.SofiaAndroid.startNativeListen();
        if (ok) {
          setSpeechAvailable(true);
          setCallPhase('listening');
          return;
        }
      } catch (e) {}
    }

    // Browser Web Speech API fallback
    const SpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'en-IN';
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.onstart = () => { if (activeCallRef.current) setCallPhase('listening'); };
        rec.onresult = (event) => {
          const last = event.results[event.results.length - 1];
          const t = last?.[0]?.transcript || '';
          if (t) setLiveTranscript(t);
          if (last?.isFinal && t.trim()) {
            sendCallUtterance(t);
          }
        };
        rec.onerror = (ev) => {
          if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
            setSpeechAvailable(false);
            setCallPhase('muted');
          }
        };
        rec.onend = () => {
          recognitionRef.current = null;
          if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current) {
            setTimeout(() => startListeningRef.current && startListeningRef.current(), 450);
          }
        };
        recognitionRef.current = rec;
        rec.start();
        setSpeechAvailable(true);
        setCallPhase('listening');
        return;
      } catch (e) {}
    }

    setSpeechAvailable(false);
    setCallPhase('listening');
  }, [sendCallUtterance, stopListening]);

  startListeningRef.current = startListening;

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

    setActiveCall(null);
    setCallStatus('Idle');
    setCallPhase('ringing');
    setCallTime(0);
    setIsMuted(false);
    setLiveTranscript('');
    setCompanionLine('');

    if (wasConnected && kind && onCallSummary) {
      const fmt = `${String(Math.floor(dur / 60)).padStart(2, '0')}:${String(dur % 60).padStart(2, '0')}`;
      onCallSummary(`${kind} call ended · ${fmt}`);
    }
  }, [onCallSummary, stopCallVideo, stopListening, stopRingAudio, stopSpeaking]);

  const startCall = useCallback((kind = 'Voice') => {
    if (activeCallRef.current) return;
    setActiveCall(kind);
    setCallStatus('Calling...');
    setCallPhase('ringing');
    setCallTime(0);
    setIsMuted(false);
    setSpeakerOn(true);
    setLiveTranscript('');
    setCompanionLine('');

    if (kind === 'Video') {
      startCallVideo();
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
      if (next) {
        stopListening();
        setCallPhase('muted');
      } else if (callStatusRef.current === 'Connected') {
        setTimeout(() => startListeningRef.current && startListeningRef.current(), 120);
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
      await startCallVideo();
    }
  }, [startCallVideo, stopCallVideo, videoOn]);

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
    callVideoRef,
    startCall,
    endCall,
    toggleMute,
    toggleSpeaker,
    toggleVideo,
    sendCallUtterance,
  };
};
