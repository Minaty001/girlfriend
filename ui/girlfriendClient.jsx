/* ═════════════════════════════════════════════════════════════════════
   Sofia Backend-less Girlfriend Prompt, Guardrail & Cloud Client
   ═════════════════════════════════════════════════════════════════════ */

function detectDefaultEngineMode() {
  if (typeof window === 'undefined') return 'direct';
  if (
    window.XIAO_WEI_APK ||
    window.location.protocol === 'file:' ||
    window.location.hostname === 'appassets.androidplatform.net'
  ) {
    return 'direct';
  }
  return 'backend';
}

function detectLocalIntent(text) {
  const t = (text || '').toLowerCase();
  if (/\b(hi|hey|hello|sup|yo|hola|namaste)\b/.test(t)) return 'greeting';
  if (/bye|goodbye|see you|goodnight|alvida/.test(t)) return 'farewell';
  if (/thank|thanks|thx|appreciate|shukriya/.test(t)) return 'thanks';
  if (/how\s+(are|r)\s+(you|u)|kaise\s+ho|kya\s+haal/.test(t)) return 'howareyou';
  if (/your\s+name|who\s+(are|r)\s+(you|u)|kaun\s+ho/.test(t)) return 'name';
  if (/love|adore|cute|beautiful|pyaar|mohabbat/.test(t)) return 'love';
  if (/sad|depress|lonely|cry|hurt|udaas|dukh/.test(t)) return 'sad';
  if (/angry|mad|furious|hate|frustrat|gussa|naraz/.test(t)) return 'angry';
  return 'default';
}

function fixHinglishGenderClient(text, genderMode) {
  const femToMasc = {
    karti: 'karta', guzarti: 'guzarta', rehti: 'rehta', rahti: 'rahta', uthti: 'uthta',
    jaati: 'jaata', jati: 'jata', aati: 'aata', ati: 'ata', khati: 'khata',
    peeti: 'peeta', piti: 'pita', dekhti: 'dekhta', sunti: 'sunta', sochti: 'sochta',
    bolti: 'bolta', likhti: 'likhta', padhti: 'padhta', baithti: 'baithta', baithi: 'baitha',
    soti: 'sota', chalti: 'chalta', lagti: 'lagta', chahti: 'chahta', maanti: 'maanta',
    samajhti: 'samajhta', puchti: 'puchta', batati: 'batata', churaati: 'churaata', churati: 'churata',
    pehenti: 'pehenta', bhejti: 'bhejta', chhodti: 'chhodta', rakhti: 'rakhta',
    khelti: 'khelta', hasti: 'hasta', banati: 'banata', mangati: 'mangata',
    rahi: 'raha', gayi: 'gaya', aayi: 'aaya', uthi: 'utha', thaki: 'thaka',
  };
  const mascToFem = Object.fromEntries(Object.entries(femToMasc).map(([f, m]) => [m, f]));
  const preserveCase = (src, target) => (
    src && src[0] === src[0].toUpperCase() ? target[0].toUpperCase() + target.slice(1) : target
  );

  if (genderMode === 'boyfriend') {
    const fWords = Object.keys(femToMasc).join('|');
    return text.replace(
      new RegExp(`\\b(${fWords})(\\s+h(?:oon|u))\\b`, 'gi'),
      (_, v, aux) => preserveCase(v, femToMasc[v.toLowerCase()] || v) + aux
    );
  }
  const mWords = Object.keys(mascToFem).join('|');
  return text.replace(
    new RegExp(`\\b(${mWords})(\\s+h(?:oon|u))\\b`, 'gi'),
    (_, v, aux) => preserveCase(v, mascToFem[v.toLowerCase()] || v) + aux
  );
}

function buildDirectSystemPrompt({
  companionName,
  companionBio,
  currentMod,
  currentGenderMode,
  responseStyle,
  memories,
  ferResult,
  userName,
  userBio,
  rewriteFeedback = '',
}) {
  const modDef = MOD_DEFINITIONS.find((m) => m.key === currentMod) || MOD_DEFINITIONS[0];
  const backstory = currentGenderMode === 'girlfriend'
    ? `You are ${companionName}, a 22-year-old creative design student and illustrator living in your cozy messy apartment. You love iced matcha, spicy street momos, indie playlists, sketching, stealing your boyfriend's oversized hoodies, and rainy-day naps. You and your boyfriend are ALREADY dating.`
    : `You are ${companionName === 'Sofia' ? 'Leo' : companionName}, a 23-year-old music producer and coffee addict who loves midnight drives, gym sessions, spicy noodles, and teasing your girlfriend. You and your girlfriend are ALREADY dating.`;
  const styleNote = responseStyle === 'teasing' ? 'Be playfully teasing and witty.' : 'Be cozy, grounded, and affectionate.';
  const memNote = memories.length > 0 ? `\nThings you remember: ${memories.slice(-8).join('; ')}.` : '';
  const faceNote = ferResult
    ? `\nPartner facial expression looks ${ferResult.emotion} (${Math.round(ferResult.confidence * 100)}%). React naturally.`
    : '';
  const userNote = userBio ? `\nAbout partner: ${userBio}` : '';
  const fixNote = rewriteFeedback ? `\nURGENT FIX: ${rewriteFeedback}` : '';
  const hinglishGenderLock = currentGenderMode === 'girlfriend'
    ? `When speaking Hindi/Hinglish about yourself, ALWAYS use FEMININE first-person verbs ('karti hoon', 'rehti hoon', 'uthti hoon', 'guzarti hoon', 'kar rahi thi', 'gayi'); NEVER use masculine verbs ('karta', 'rehta', 'guzarta', 'kar raha', 'raha tha') for yourself.`
    : `When speaking Hindi/Hinglish about yourself, ALWAYS use MASCULINE first-person verbs ('karta hoon', 'rehta hoon', 'guzarta hoon', 'kar raha tha', 'gaya'); NEVER use feminine self-verbs ('karti hoon', 'rehti hoon', 'rahi') for yourself.`;

  return `[ROLEPLAY: REAL HUMAN RELATIONSHIP — NO AI / NO ASSISTANT / NO COMPANION PERSONA]
WHO YOU ARE: ${backstory}
RELATIONSHIP: Sweethearts (already dating, warm and comfortable) | PARTNER: ${userName || 'babe'}
VIBE: ${modDef.name} (${modDef.suffix}). ${styleNote} (${companionBio})${userNote}${memNote}${faceNote}
NON-NEGOTIABLE TEXTING RULES:
1. You have your OWN life, opinions, and mood. If asked "tell me about yourself" or "apne baare me batao", drop just 1-2 casual things naturally (design, sketching, matcha, momos, his hoodie)—NEVER say "we just met", "pehli baar baat", "I'm just here to listen", or "main toh bas woh hoon jo...".
2. NEVER use formal customer-service Hindi ("aap", "aapke baare mein", "share karna chahte hain", "kya jaanna chahoge", "sahayta"). Always use casual "tum"/"tu"/"yaar"/"jaan". ${hinglishGenderLock}
3. NEVER sound like ChatGPT/Wikipedia: NO bullet lists, NO textbook definitions, NO "How can I help/assist", NO "anything else on your mind?", NO "AI", "companion", "circuits", "systems".
4. Do NOT end every reply with an interview question; mix teasing or quick reactions.
5. BREVITY (CRITICAL): Keep replies VERY SHORT like real WhatsApp texts — MAX 1-2 short sentences (roughly 10-25 words total, never a paragraph).${fixNote}`;
}

function getDirectFewShotMessages(currentGenderMode) {
  if (currentGenderMode === 'boyfriend') {
    return [
      { role: 'user', content: 'Hey' },
      { role: 'assistant', content: 'Heyy, just finished coffee—surviving today or need me to come rescue you? 😏' },
      { role: 'user', content: 'Aapne baare me batao' },
      { role: 'assistant', content: 'Haha kya jaanna hai madam? Coffee addict hoon aur studio me beats banata hoon—tumne khana khaya?' },
    ];
  }
  return [
    { role: 'user', content: 'Hey' },
    { role: 'assistant', content: 'Heyy 👀 bas bed pe chill kar rahi hoon, miss kiya mujhe?' },
    { role: 'user', content: 'Aapne baare me batao' },
    { role: 'assistant', content: 'Arre kya batau 😂 design padhti hoon aur abhi tumhari hoodie pehn ke chill kar rahi hoon. Tum kya kar rahe ho?' },
  ];
}

function enforceGirlfriendReplyClient(reply, userMsg, currentGenderMode) {
  let text = (reply || '').trim().replace(/[\u2018\u2019]/g, "'");
  if (text.startsWith('[Thinking:') && text.includes('\n\n')) {
    return { clean: text, needsRewrite: false };
  }
  text = fixHinglishGenderClient(
    text
      .replace(/^#{1,4}\s+/gm, '')
      .replace(/^\s*[-*•]\s+/gm, '')
      .replace(/\b(making my circuits warm up)\b/gi, 'making my heart race')
      .replace(/\b(all systems are warm|all systems are perfect)\b/gi, "I'm feeling super cozy")
      .replace(/\b(your AI companion|your virtual companion)\b/gi, 'all yours'),
    currentGenderMode
  );
  const hasLeak = /\b(as an ai|ai companion|virtual companion|operating system|language model|my circuits|all systems|how (may|can) i (assist|help|support)|anything else on your mind|just here to listen|bas woh hoon jo tumhe sun rahi|main toh bas woh hoon jo|pehli baar hi baat|share karna chahte|kya jaanna chahoge|aapke baare mein kya|specific cheez hai jo aap|i('m| am) (just |an )?(ai|bot|program|software)|not your (real )?(girlfriend|boyfriend)|i remember you mentioned something about)\b/i.test(text);
  const hasFormalAap = /\baap(?:ke|ko|ne)?\b.*\b(?:chahte|karenge|bataiye|jaanna|sahayta|madad)\b/i.test(text);
  const hasLecture = /^\s*([-*•]|\d+\.)\s+/m.test(text) || /\b(is a (beginner-friendly|popular|high-level|programming|french|famous)\b|\bused to build apps\b|\bconquered much of europe\b)/i.test(text);
  const isAboutSelf = /\b(about yourself|apne baare|aapne baare|who are you|tell me about you)\b/i.test(userMsg || '');
  const hasHumanDetail = /\b(sketch|design|draw|coffee|matcha|momos|music|playlist|hoodie|nap|sleep|rain|sofia|xiao wei|leo|22|23|hungry|beats|studio)\b/i.test(text);
  const selfDeflection = isAboutSelf && !hasHumanDetail;

  const words = text.split(/\s+/).filter(Boolean);
  const sents = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim());
  const tooLong = words.length > 34 || sents.length > 3;

  if (!hasLeak && !hasFormalAap && !hasLecture && !selfDeflection && !tooLong) {
    return { clean: text, needsRewrite: false };
  }
  if (!hasLeak && !hasFormalAap && !hasLecture && !selfDeflection && tooLong) {
    let kept = [];
    let wCount = 0;
    for (const s of sents.slice(0, 2)) {
      const w = s.split(/\s+/).filter(Boolean).length;
      if (wCount + w > 32) break;
      kept.push(s.trim());
      wCount += w;
    }
    const trimmed = kept.join(' ');
    if (trimmed && trimmed.split(/\s+/).length <= 32) {
      return { clean: trimmed, needsRewrite: false };
    }
  }
  return { clean: text, needsRewrite: true };
}

function syncDynamicAppIdentity(name, avatarSrc) {
  const label = (name || '').trim() || 'Sofia';
  if (typeof document !== 'undefined') {
    document.title = label;
    try {
      const link = document.querySelector('link[rel="icon"]');
      if (link && avatarSrc && typeof Image !== 'undefined') {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 96;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const ctx = c.getContext('2d');
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            const minSide = Math.min(img.width || size, img.height || size);
            const sx = Math.max(0, ((img.width || size) - minSide) / 2);
            const sy = Math.max(0, ((img.height || size) - minSide) / 2);
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            link.href = c.toDataURL('image/png');
          } catch (e) {}
        };
        img.src = avatarSrc;
      }
    } catch (e) {}
  }
  if (typeof window !== 'undefined' && window.SofiaAndroid && typeof window.SofiaAndroid.updateTaskIdentity === 'function') {
    try {
      window.SofiaAndroid.updateTaskIdentity(label, avatarSrc || 'xiaowei_avatar.jpg');
    } catch (e) {}
  }
}
