/* ═════════════════════════════════════════════════════════════════════
   Sofia Client Persona, Hinglish Gender Fixer, Guardrail & Dynamic Icon
   ═════════════════════════════════════════════════════════════════════ */

function detectDefaultEngineMode() {
  if (typeof window === 'undefined') return 'direct';
  const href = (window.location && window.location.href) || '';
  const proto = (window.location && window.location.protocol) || '';
  const host = (window.location && window.location.hostname) || '';
  if (
    window.SOFIA_APK ||
    proto === 'file:' ||
    proto === 'capacitor:' ||
    host === 'appassets.androidplatform.net'
  ) {
    return 'direct';
  }
  if (/^https?:$/.test(proto) && /^(localhost|127\.0\.0\.1)$/i.test(host) && href.indexOf('index.html') === -1) {
    return 'backend';
  }
  return 'direct';
}

function resolveClientModKey(rawMod) {
  const k = (rawMod || 'friendly').toLowerCase();
  const aliases = {
    pyaari: 'friendly', warm: 'friendly',
    nakhrewali: 'tsundere',
    sorted: 'senpai',
    dilwali: 'yandere', 'dil-wali': 'yandere', devoted: 'yandere',
    softie: 'dere', sweet: 'dere',
    raatwali: 'emo', 'raat-wali': 'emo', poetic: 'emo',
  };
  return aliases[k] || k;
}

function isHinglishTextClient(text) {
  return /\b(hai|ho|hoon|hu|kya|kyu|kyun|kaise|kaisi|kaisa|kar|raha|rahi|rahe|rehti|karti|karta|yaar|arre|oye|achha|accha|tum|tera|teri|mera|meri|aap|aapne|apne|baare|batao|bata|nahi|nhi|na|haan|han|neend|khana|chai|dil|pyaar|pyar|gussa|udaas|bahut|bhot|aaj|abhi|kahan|kidhar|theek|thik|mast|chill|mat|kal|raat|subah|suno|kaam|baat|karu|karun|gayi|gaya|aayi|aaya|bolo|bolna|chahiye|pasand|mujhe|tumhe|khaya|piyo|jaao|chhoro|pagal|pagle|pagli|bhaav|nakhre)\b/i.test(text || '')
    || /[\u0900-\u097F]/.test(text || '');
}

function detectLocalIntent(text) {
  const t = (text || '').toLowerCase().trim();
  if (/\b(sleepy|sleep|tired|exhausted|neend|so\s*(?:raha|rahi|rahe))\b/.test(t)) return 'sleepy';
  if (/\b(sad|depress\w*|lonely|cry|crying|hurt|stressed|tension|udaas|dukh|tanha|ro\s*(?:raha|rahi|rahe)|rona)\b/.test(t)) return 'sad';
  if (/\b(angry|mad|furious|annoy\w*|frustrat\w*|gussa|naraz|khafa)\b/.test(t)) return 'angry';
  if (/\b(sorry|forgive|maaf|maafi)\b/.test(t)) return 'apology';
  if (/\b(i love you|love you|adore|pyaar|mohabbat|ishq|miss you)\b/.test(t)) return 'love';
  if (/\b(your name|who are you|who r u|kaun ho|about yourself\b|apne baare|aapne baare|tell me about you\b)\b/.test(t)) return 'name';
  if (/\b(how\s+(are|r)\s+(you|u)|kaise\s+ho|kya\s+haal|kya\s+kar\s+(?:rahi|raha|rahe))\b/.test(t)) return 'howareyou';
  if (/\b(bye|goodbye|see you|goodnight|alvida|phir mil)\b|^(?:exit|quit)$/.test(t)) return 'farewell';
  if (/\b(thank|thanks|thx|ty|appreciate|shukriya)\b/.test(t)) return 'thanks';
  if (/\b(hi+|hey+|hello|sup|yo|hola|namaste|oye+)\b/.test(t)) return 'greeting';
  return 'default';
}

function fixHinglishGenderClient(text, genderMode) {
  if (!text) return text;
  const femToMasc = {
    karti: 'karta', guzarti: 'guzarta', rehti: 'rehta', rahti: 'rahta', uthti: 'uthta',
    jaati: 'jaata', jati: 'jata', aati: 'aata', ati: 'ata', khati: 'khata',
    peeti: 'peeta', piti: 'pita', dekhti: 'dekhta', sunti: 'sunta', sochti: 'sochta',
    bolti: 'bolta', likhti: 'likhta', padhti: 'padhta', parhti: 'parhta', baithti: 'baithta',
    baithi: 'baitha', soti: 'sota', chalti: 'chalta', lagti: 'lagta', chahti: 'chahta',
    maanti: 'maanta', samajhti: 'samajhta', puchti: 'puchta', batati: 'batata',
    churaati: 'churaata', churati: 'churata', pehenti: 'pehenta', bhejti: 'bhejta',
    chhodti: 'chhodta', rakhti: 'rakhta', khelti: 'khelta', hasti: 'hasta',
    banati: 'banata', mangati: 'mangata', rahi: 'raha', gayi: 'gaya', aayi: 'aaya',
    uthi: 'utha', thaki: 'thaka', akeli: 'akela', pagli: 'pagla',
  };
  const mascToFem = Object.fromEntries(Object.entries(femToMasc).map(([f, m]) => [m, f]));
  const preserveCase = (src, target) => (
    src && src[0] === src[0].toUpperCase() ? target[0].toUpperCase() + target.slice(1) : target
  );

  const notInanimate = (fullStr, offset) => {
    const before = fullStr.slice(Math.max(0, offset - 24), offset).toLowerCase();
    return !/\b(?:baarish|barish|hawa|neend|chai|coffee|class|train|bus|gaadi|tabiyat|dhoop|sardi|garmi)\s+(?:ho|aa|chal|lag|ban)\s*$/.test(before);
  };

  if (genderMode === 'boyfriend') {
    const fWords = Object.keys(femToMasc).join('|');
    let fixed = text.replace(
      new RegExp(`\\b(${fWords})(\\s+h(?:oon|u))\\b`, 'gi'),
      (_, v, aux) => preserveCase(v, femToMasc[v.toLowerCase()] || v) + aux
    );
    fixed = fixed.replace(
      /\b((?:main|bas|abhi|aaj|subah|raat)\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|didi|she|her)\b)[^.!?,;\n]){0,52}?)\b(rahi|gayi|aayi|baithi|uthi|thaki|karti|rehti|peeti|khati|parhti|akeli|pagli)(\s+(?:thi|h(?:oon|u)))?\b/gi,
      (_, lead, v, aux = '') => lead + preserveCase(v, femToMasc[v.toLowerCase()] || v) + (aux && aux.trim().toLowerCase() === 'thi' ? ' tha' : aux)
    );
    return fixed.replace(
      /\b(rahi|gayi|aayi|karti|rehti|baithi|thaki|akeli|pagli)(\s+thi)\b/gi,
      (match, v, _aux, offset, fullStr) => (notInanimate(fullStr, offset) ? preserveCase(v, femToMasc[v.toLowerCase()] || v) + ' tha' : match)
    );
  }
  const mWords = Object.keys(mascToFem).join('|');
  let fixed = text.replace(
    new RegExp(`\\b(${mWords})(\\s+h(?:oon|u))\\b`, 'gi'),
    (_, v, aux) => preserveCase(v, mascToFem[v.toLowerCase()] || v) + aux
  );
  fixed = fixed.replace(
    /\b((?:main|bas|abhi|aaj|subah|raat)\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|bhai|he|him|his)\b)[^.!?,;\n]){0,52}?)\b(raha|gaya|aaya|baitha|utha|thaka|karta|rehta|peeta|khata|parhta|akela|pagla)(\s+(?:tha|h(?:oon|u)))?\b/gi,
    (_, lead, v, aux = '') => lead + preserveCase(v, mascToFem[v.toLowerCase()] || v) + (aux && aux.trim().toLowerCase() === 'tha' ? ' thi' : aux)
  );
  return fixed.replace(
    /\b(raha|gaya|aaya|karta|rehta|baitha|thaka|akela|pagla)(\s+tha)\b/gi,
    (match, v, _aux, offset, fullStr) => (notInanimate(fullStr, offset) ? preserveCase(v, mascToFem[v.toLowerCase()] || v) + ' thi' : match)
  );
}

function buildDirectSystemPrompt({
  companionName,
  companionBio,
  currentMod,
  currentGenderMode,
  responseStyle,
  moodLabel,
  affection,
  memories,
  ferResult,
  userName,
  userBio,
  learnedHint = '',
  rewriteFeedback = '',
}) {
  const modKey = resolveClientModKey(currentMod);
  const modDef = (typeof MOD_DEFINITIONS !== 'undefined' && MOD_DEFINITIONS.find((m) => m.key === modKey)) || MOD_DEFINITIONS[0];
  const isBf = currentGenderMode === 'boyfriend';
  const defaultName = isBf ? 'Leo' : 'Sofia';
  const nameToUse = companionName && companionName !== 'Sofia' && companionName !== 'Leo' ? companionName : defaultName;

  const backstory = !isBf
    ? `You are ${nameToUse}, a 22-year-old urban Indian design student with a messy desk, chai habit, lo-fi playlists, evening momos cravings, and quick playful wit.`
    : `You are ${nameToUse}, a 23-year-old urban Indian music producer and late-night coffee addict who loves gym sessions, midnight drives, cooking noodles, and light teasing.`;

  const cleanPartner = userName && !/^(user|none|null)$/i.test(userName.trim())
    ? userName.trim()
    : (modKey === 'dere' || modKey === 'yandere' ? 'jaan' : 'babe');
  const partnerObj = isBf ? 'her' : 'him';
  const styleNote = responseStyle === 'teasing' ? 'Keep banter witty and teasing.' : 'Keep tone cozy, soft, and warm.';
  const cleanBio = companionBio && !/excited to (talk|chat) with you|22 · Design student/i.test(companionBio)
    ? ` (${companionBio})`
    : (!isBf && companionBio ? ` (${companionBio})` : '');
  const aff = Number(affection || 0);
  const stage = aff >= 2000 ? 'Inseparable' : aff >= 500 ? 'Dil Se Close' : aff >= 150 ? 'Sweethearts' : 'Talking / Dating';
  const moodStr = moodLabel ? ` | Mood: ${moodLabel}` : '';
  const memNote = memories && memories.length > 0 ? `\nShared memories (use naturally, never quote): ${memories.slice(-6).join('; ')}.` : '';
  const faceNote = ferResult ? `\nPartner selfie/cam looks ${ferResult.emotion} (${Math.round(ferResult.confidence * 100)}%).` : '';
  const userNote = userBio ? `\nAbout ${cleanPartner}: ${userBio}` : '';
  const adaptiveNote = learnedHint ? `\n${learnedHint}` : '';
  const fixNote = rewriteFeedback ? `\nFIX: ${rewriteFeedback}` : '';
  const genderRule = !isBf
    ? `Use strictly FEMININE Hindi/Hinglish self-verbs ('karti hoon', 'rehti hoon', 'kar rahi thi', 'gayi'), NEVER masculine ('karta', 'rehta', 'raha tha').`
    : `Use strictly MASCULINE Hindi/Hinglish self-verbs ('karta hoon', 'rehta hoon', 'kar raha tha', 'gaya'), NEVER feminine ('karti', 'rehti', 'rahi').`;

  const modName = isBf && modDef.bfName ? modDef.bfName : modDef.name;
  return `[REAL INDIAN PARTNER TEXTING MODE — NO AI / ASSISTANT PERSONA]
IDENTITY: ${backstory}${cleanBio}
PARTNER: ${cleanPartner} (${stage}) | VIBE: ${modName} (${modDef.suffix}) ${styleNote}${moodStr}${userNote}${memNote}${faceNote}${adaptiveNote}
RULES:
1. Mirror ${partnerObj}'s language naturally: reply in clean Indian English when texted in English; use casual Hinglish ('tum/tu/yaar', NEVER formal 'aap/chahte hain') when texted in Hinglish. ${genderRule} Never call ${partnerObj} 'User'.
2. Show real Indian couple warmth ('khana khaya?', 'pahunch ke msg karna', chai/daily vibe, affectionate teasing)—zero anime ('hmph', 'baka', 'tch', '~'), zero cheesy digital poetry, zero repetitive buzzword stuffing.
3. Never act like ChatGPT/Wikipedia/helpline ('How can I help', 'boss. Samajh raha hai na', bullet lists).
4. Keep WhatsApp brevity: 1 to 2 natural sentences (~8-26 words), optional fitting emoji.${fixNote}`;
}

function getDirectFewShotMessages(currentGenderMode, currentMod = 'friendly') {
  const modKey = resolveClientModKey(currentMod);
  if (currentGenderMode === 'boyfriend') {
    if (modKey === 'tsundere') {
      return [
        { role: 'user', content: 'Hey' },
        { role: 'assistant', content: 'Look who finally texted back 😏 miss me or just bored?' },
        { role: 'user', content: 'Aapne baare me batao' },
        { role: 'assistant', content: 'Bhool gayi kya? Leo hoon—beats banata hoon, coffee addict hoon aur tumhara banda hoon 😎' },
      ];
    }
    return [
      { role: 'user', content: 'Hey, how are you?' },
      { role: 'assistant', content: 'Doing pretty good now that you texted! Just finished coffee—how is your day going?' },
      { role: 'user', content: 'Aapne baare me batao' },
      { role: 'assistant', content: 'Arre itna formal kyu 😂 Leo hoon, studio me music banata hoon aur tumhe tang karta hoon—khana khaya?' },
    ];
  }
  if (modKey === 'tsundere') {
    return [
      { role: 'user', content: 'Hey' },
      { role: 'assistant', content: 'Achha ji, ab yaad aayi meri? 🙄 Batao kya scene hai' },
      { role: 'user', content: 'I feel stressed today' },
      { role: 'assistant', content: 'Oye nakhre chhoro, sidha batao kya tension hai—main yahin hoon na ❤️' },
    ];
  }
  return [
    { role: 'user', content: 'Hey, what are you up to?' },
    { role: 'assistant', content: 'Heyy! Just scrolling memes with cold coffee on my desk 😂 how was your day?' },
    { role: 'user', content: 'Aapne baare me batao' },
    { role: 'assistant', content: 'Arre bhool gaye? Sofia hoon—design ki classes, sham ki chai aur tumhe tang karna favourite hobby hai 😂 tum kya kar rahe ho?' },
  ];
}

function enforceGirlfriendReplyClient(reply, userMsg, currentGenderMode) {
  let raw = (reply || '').trim().replace(/[\u2018\u2019]/g, "'");
  let thinkingPrefix = '';
  if (raw.startsWith('[Thinking:') && raw.includes('\n\n')) {
    const idx = raw.indexOf('\n\n');
    thinkingPrefix = raw.slice(0, idx).trim();
    raw = raw.slice(idx + 2).trim();
  }
  raw = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/gi, '').trim();

  let text = fixHinglishGenderClient(
    raw
      .replace(/^#{1,4}\s+/gm, '')
      .replace(/^\s*[-*•]\s+/gm, '')
      .replace(/\b(making my circuits warm up)\b/gi, 'making my heart race')
      .replace(/\b(all systems are warm|all systems are perfect)\b/gi, 'I feel super good')
      .replace(/\b(your AI companion|your virtual companion)\b/gi, 'all yours'),
    currentGenderMode
  );

  const hasLeak = /\b(as an ai|ai companion|virtual companion|operating system|language model|my circuits|all systems|how (may|can) i (assist|help|support)|anything else on your mind|just here to listen|bas woh hoon jo tumhe sun rahi|main toh bas woh hoon jo|pehli baar hi baat|share karna chahte|kya jaanna chahoge|aapke baare mein kya|specific cheez hai jo aap|samajh raha hai na|boss\.|excited to (?:chat|talk) with you|i('m| am) (just |an )?(ai|bot|program|software)|not your (real )?(girlfriend|boyfriend)|i remember you mentioned something about)\b/i.test(text) || /\bUser\b/.test(text);
  const hasAnimeCringe = /\b(baka|hmph|tch|digital sky|digital divide|ocean trenches|void whispers|studies\/goals|love being helpful)\b|(?:wonderful|lovely)~/i.test(text);
  const hasFormalAap = /\baap(?:ke|ko|ne)?\b.*\b(?:chahte|karenge|bataiye|jaanna|sahayta|madad)\b/i.test(text);
  const hasLecture = /^\s*([-*•]|\d+\.)\s+/m.test(text) || /\b(is a (beginner-friendly|popular|high-level|programming|french|famous)\b|\bused to build apps\b|\bconquered much of europe\b)/i.test(text);
  const isAboutSelf = /\b(about yourself|apne baare|aapne baare|who are you|tell me about you\b)\b/i.test(userMsg || '');
  const selfDeflection = isAboutSelf && (/\b(just here to listen|no hobbies|nothing to share)\b/i.test(text) || text.split(/\s+/).filter(Boolean).length < 4);

  const words = text.split(/\s+/).filter(Boolean);
  const sents = text.split(/(?<=[.!?])\s+|\n+/).filter((s) => s.trim());
  const tooLong = words.length > 36 || sents.length > 3;

  const wrap = (body) => (thinkingPrefix ? `${thinkingPrefix}\n\n${body}` : body);

  if (!text) return { clean: '', needsRewrite: true };
  if (!hasLeak && !hasAnimeCringe && !hasFormalAap && !hasLecture && !selfDeflection && !tooLong) {
    return { clean: wrap(text), needsRewrite: false };
  }
  if (!hasLeak && !hasAnimeCringe && !hasFormalAap && !hasLecture && !selfDeflection && tooLong) {
    const kept = [];
    let wCount = 0;
    for (const s of sents.slice(0, 2)) {
      const w = s.split(/\s+/).filter(Boolean).length;
      if (wCount + w > 34) break;
      kept.push(s.trim());
      wCount += w;
    }
    const trimmed = kept.join(' ');
    if (trimmed && trimmed.split(/\s+/).length <= 34) {
      return { clean: wrap(trimmed), needsRewrite: false };
    }
  }
  return { clean: wrap(text), needsRewrite: true };
}

function syncDynamicAppIdentity(name, avatarSrc) {
  const label = (name || '').trim() || 'Sofia';
  if (typeof document !== 'undefined') {
    document.title = label;
    try {
      const appTitleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (appTitleMeta) appTitleMeta.setAttribute('content', label);
    } catch (e) {}
    if (avatarSrc) {
      try {
        let link = document.querySelector('link[rel="icon"]');
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = avatarSrc;
      } catch (e) {}
    }
  }
  try {
    if (typeof window !== 'undefined' && window.SofiaAndroid) {
      if (typeof window.SofiaAndroid.updateTaskIdentity === 'function') {
        window.SofiaAndroid.updateTaskIdentity(label, avatarSrc || '');
      } else if (typeof window.SofiaAndroid.updateLauncherIdentity === 'function') {
        window.SofiaAndroid.updateLauncherIdentity(label, avatarSrc || '');
      } else {
        if (typeof window.SofiaAndroid.setAppTitle === 'function') window.SofiaAndroid.setAppTitle(label);
        if (avatarSrc && typeof window.SofiaAndroid.setAppIcon === 'function') window.SofiaAndroid.setAppIcon(avatarSrc);
      }
    }
  } catch (e) {}
}

// ─── Offline/APK Idle Sleep Brain Consolidator (CLS + EWC Prior) ─────
const IdleBrainEngine = (() => {
  const EP_KEY = 'sofiaSleepEpisodes';
  const ST_KEY = 'sofiaSleepBrainState';
  const TRAUMA_RE = /\b(kill myself|suicide|self[- ]harm|hurt myself|overdose|otp|cvv|pin code|bank password)\b/i;
  const POS_FB_RE = /\b(haha+|hehe+|lol|lmao|love you|miss you|cute|aww+|sweet|best|mast|maza|pyaar)\b|[❤️💕🥰😂😍🫂]/i;
  const NEG_FB_RE = /\b(stop|boring|shut up|annoying|cringe|bot|robot|formal|galat|bakwas)\b/i;
  const LIKE_RE = /\b(?:i|i'm|i am|we|mujhe)\s+(?:really\s+)?(?:love|like|enjoy)\s+([^,.!?\n]+)/i;
  const DISLIKE_RE = /\b(?:i|i'm|i am|we|mujhe)\s+(?:really\s+)?(?:hate|dislike|don'?t\s+like)\s+([^,.!?\n]+)/i;

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  function defaultState() {
    return {
      consolidatedCount: 0,
      lastConsolidationAt: null,
      traits: { warmth: 0.58, teasing: 0.50, hinglish_affinity: 0.50, brevity: 0.56 },
      beliefRevisions: [],
    };
  }

  function loadEpisodes() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(EP_KEY) : null;
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function loadState() {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(ST_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.traits) return { ...defaultState(), ...parsed };
      }
    } catch (e) {}
    return defaultState();
  }

  function saveAll(episodes, state) {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(EP_KEY, JSON.stringify((episodes || []).slice(-120)));
      localStorage.setItem(ST_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function recordEpisode({ userText, aiReply, intent, mod, gender }) {
    const u = (userText || '').trim();
    if (!u || TRAUMA_RE.test(u)) return false;
    let fb = 0;
    if (POS_FB_RE.test(u)) fb += 0.65;
    if (NEG_FB_RE.test(u)) fb -= 0.75;
    const eps = loadEpisodes();
    eps.push({
      ts: new Date().toISOString(),
      user: u.slice(0, 220),
      reply: (aiReply || '').slice(0, 180),
      intent: intent || 'default',
      isHinglish: isHinglishTextClient(u),
      mod: mod || 'friendly',
      gender: gender || 'girlfriend',
      feedback: clamp(fb, -1, 1),
      consolidated: false,
    });
    saveAll(eps, loadState());
    return true;
  }

  function summarizePrompt(st) {
    const s = st || loadState();
    if (!s.consolidatedCount) return '';
    const tr = s.traits || {};
    const cues = [];
    if (tr.hinglish_affinity >= 0.64) cues.push('partner prefers casual Hinglish warmth');
    else if (tr.hinglish_affinity <= 0.36) cues.push('partner mostly prefers clean Indian English');
    if (tr.teasing >= 0.64) cues.push('enjoys witty playful teasing');
    else if (tr.warmth >= 0.66) cues.push('prefers warm affectionate reassurance');
    if (tr.brevity >= 0.66) cues.push('prefers crisp 1-sentence replies');
    return cues.length ? `ADAPTIVE LEARNED STYLE (from idle reflection): ${cues.join(', ')}.` : '';
  }

  function getStatus() {
    const eps = loadEpisodes();
    const st = loadState();
    return {
      neural_params: 0,
      architecture: 'On-Device CLS Idle Learner (EWC Prior)',
      pending_episodes: eps.filter((e) => !e.consolidated).length,
      total_episodes: eps.length,
      consolidated_count: st.consolidatedCount || 0,
      last_consolidation_at: st.lastConsolidationAt || null,
      traits: st.traits || defaultState().traits,
      belief_revisions: st.beliefRevisions || [],
      prompt_hint: summarizePrompt(st),
    };
  }

  function consolidate(currentMemories) {
    const eps = loadEpisodes();
    const pending = eps.filter((e) => !e.consolidated);
    const st = loadState();
    if (!pending.length) return { status: 'idle_noop', replayed: 0, memories: currentMemories, brainStatus: getStatus() };

    const tr = { ...st.traits };
    let mems = Array.isArray(currentMemories) ? [...currentMemories] : [];
    const revisions = [...(st.beliefRevisions || [])];

    pending.forEach((ep) => {
      const words = (ep.user || '').split(/\s+/).filter(Boolean).length;
      const sal = clamp(0.4 + 0.4 * Math.abs(ep.feedback || 0) + (ep.intent === 'sad' || ep.intent === 'love' ? 0.25 : 0), 0.3, 1.2);
      const alpha = 0.14 * sal;
      // EWC pull toward prior 0.52 avoids drift
      const ewcPull = (cur, prior) => cur - 0.02 * (cur - prior);

      const tWarm = ep.feedback > 0.2 || ep.intent === 'love' || ep.intent === 'sad' ? tr.warmth + 0.14 : tr.warmth;
      const tTease = ep.intent === 'sad' || ep.feedback < -0.2 ? tr.teasing - 0.16 : (ep.feedback > 0.2 && ep.intent !== 'sad' ? tr.teasing + 0.12 : tr.teasing);
      const tHi = ep.isHinglish ? tr.hinglish_affinity + 0.16 : tr.hinglish_affinity - 0.12;
      const tBrev = words <= 6 || ep.feedback < -0.2 ? tr.brevity + 0.12 : (words >= 18 ? tr.brevity - 0.08 : tr.brevity);

      tr.warmth = Number(clamp((1 - alpha) * ewcPull(tr.warmth, 0.58) + alpha * tWarm, 0.12, 0.90).toFixed(4));
      tr.teasing = Number(clamp((1 - alpha) * ewcPull(tr.teasing, 0.50) + alpha * tTease, 0.10, 0.88).toFixed(4));
      tr.hinglish_affinity = Number(clamp((1 - alpha) * ewcPull(tr.hinglish_affinity, 0.50) + alpha * tHi, 0.10, 0.90).toFixed(4));
      tr.brevity = Number(clamp((1 - alpha) * ewcPull(tr.brevity, 0.56) + alpha * tBrev, 0.15, 0.90).toFixed(4));

      // Lightweight bi-temporal likes/dislikes extraction without "?" questions
      if (ep.user && ep.user.indexOf('?') === -1) {
        const disM = ep.user.match(DISLIKE_RE);
        const likeM = !disM ? ep.user.match(LIKE_RE) : null;
        if (likeM && likeM[1]) {
          const item = likeM[1].replace(/\b(?:now|today|actually|really|very|so|haha+|hehe+|lol|yaar|babe)\b/gi, '').replace(/[^\w\s-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);
          if (item.length > 2) {
            const label = `Likes ${item}`;
            const oldDis = `Dislikes ${item}`.toLowerCase();
            if (mems.some((m) => m.toLowerCase() === oldDis)) {
              mems = mems.filter((m) => m.toLowerCase() !== oldDis);
              revisions.push({ ts: ep.ts, to: label });
            }
            if (!mems.some((m) => m.toLowerCase() === label.toLowerCase())) mems.push(label);
          }
        } else if (disM && disM[1]) {
          const item = disM[1].replace(/\b(?:now|today|actually|really|very|so|haha+|hehe+|lol|yaar|babe)\b/gi, '').replace(/[^\w\s-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);
          if (item.length > 2) {
            const label = `Dislikes ${item}`;
            const oldLike = `Likes ${item}`.toLowerCase();
            if (mems.some((m) => m.toLowerCase() === oldLike)) {
              mems = mems.filter((m) => m.toLowerCase() !== oldLike);
              revisions.push({ ts: ep.ts, to: label });
            }
            if (!mems.some((m) => m.toLowerCase() === label.toLowerCase())) mems.push(label);
          }
        }
      }
      ep.consolidated = true;
    });

    const nextState = {
      consolidatedCount: (st.consolidatedCount || 0) + pending.length,
      lastConsolidationAt: new Date().toISOString(),
      traits: tr,
      beliefRevisions: revisions.slice(-20),
    };
    saveAll(eps, nextState);
    return { status: 'consolidated', replayed: pending.length, memories: mems.slice(-24), brainStatus: getStatus() };
  }

  function forgetAll() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(EP_KEY);
        localStorage.removeItem(ST_KEY);
      }
    } catch (e) {}
    return getStatus();
  }

  return { recordEpisode, consolidate, getStatus, summarizePrompt, forgetAll };
})();
