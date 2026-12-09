/* ═════════════════════════════════════════════════════════════════════
   Sofia UI Constants, Free Providers, Personas, Gifts & Local Fallback
   ═════════════════════════════════════════════════════════════════════ */

const FREE_PROVIDERS = {
  pollinations: {
    id: 'pollinations',
    name: 'Pollinations AI',
    badge: 'Free · No Key',
    requiresKey: false,
    url: 'https://text.pollinations.ai/openai',
    signupUrl: 'https://pollinations.ai',
    defaultModel: 'openai-fast',
    models: [
      { id: 'openai-fast', label: 'GPT Fast (Free, No Key)' },
      { id: 'openai', label: 'OpenAI Balanced (Free, No Key)' },
    ],
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    badge: 'Free Tier · Fast',
    requiresKey: true,
    keyPlaceholder: 'gsk_...',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    signupUrl: 'https://console.groq.com/keys',
    defaultModel: 'qwen/qwen3.8-27b',
    models: [
      { id: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B (131k, Fast)' },
      { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (Reasoning)' },
      { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Fast Reasoning)' },
      { id: 'allam-2-7b', label: 'ALLaM-2 7B (Compact)' },
    ],
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    badge: 'Free Models',
    requiresKey: true,
    keyPlaceholder: 'sk-or-...',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    signupUrl: 'https://openrouter.ai/keys',
    defaultModel: 'google/gemma-4-31b-it:free',
    models: [
      { id: 'google/gemma-4-31b-it:free', label: 'Gemma 4 31B (Free)' },
      { id: 'google/gemma-4-26b-a4b-it:free', label: 'Gemma 4 26B A4B (Free)' },
      { id: 'openrouter/free', label: 'OpenRouter Auto Free Router' },
      { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', label: 'Nemotron 3 Ultra (Free)' },
      { id: 'nvidia/nemotron-3.5-super-vl:free', label: 'Nemotron 3.5 Super VL (Free)' },
      { id: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning (Free)' },
      { id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free', label: 'Nemotron 3 Nano Reasoning (Free)' },
      { id: 'meta/muse-ember-1.1:free', label: 'Meta Muse Ember 1.1 (Free)' },
      { id: 'liquid/lfm-3-1.7b:free', label: 'Liquid LFM-3 1.7B (Free)' },
    ],
  },
  opencode_zen: {
    id: 'opencode_zen',
    name: 'OpenCode Zen',
    badge: 'Free Models',
    requiresKey: true,
    keyPlaceholder: 'oc_...',
    url: 'https://opencode.ai/zen/v1/chat/completions',
    signupUrl: 'https://opencode.ai/zen',
    defaultModel: 'deepseek-v4.1-flash-free',
    models: [
      { id: 'deepseek-v4.1-flash-free', label: 'DeepSeek V4.1 Flash (Free)' },
      { id: 'mimo-v2.6-flash-free', label: 'MiMo V2.6 Flash (Free)' },
      { id: 'nemotron-3.5-super-vl-free', label: 'Nemotron 3.5 Super VL (Free)' },
      { id: 'nemotron-3.5-lightning-free', label: 'Nemotron 3.5 Lightning (Free)' },
      { id: 'flint-40b-free', label: 'Flint 40B (Free)' },
      { id: 'iceman-free', label: 'Iceman (Free)' },
      { id: 'hy4-flash-free', label: 'Hy4 Flash (Free)' },
      { id: 'muse-ember-1.1-free', label: 'Muse Ember 1.1 (Free)' },
      { id: 'big-pickle', label: 'Big Pickle (Free Reasoning)' },
    ],
  },
};

const MOD_DEFINITIONS = [
  { key: 'friendly', name: 'Warm', icon: 'heart', desc: 'Playful & affectionate', suffix: 'Text naturally like a real girlfriend—warm, playful, teasing, opinionated.' },
  { key: 'tsundere', name: 'Tsundere', icon: 'flame', desc: 'Guarded yet soft', suffix: 'Act slightly flustered/annoyed ("hmph", "dummy") while secretly caring deeply.' },
  { key: 'senpai', name: 'Senpai', icon: 'sparkles', desc: 'Calm & teasing', suffix: 'Calm, confident, gently teasing, grounded partner energy.' },
  { key: 'yandere', name: 'Devoted', icon: 'shieldHeart', desc: 'Intensely attached', suffix: 'Intensely devoted, clingy, protective, and playfully possessive.' },
  { key: 'dere', name: 'Sweet', icon: 'star', desc: 'Bubbly & mushy', suffix: 'Ultra-sweet, giggly, pet-name heavy, affectionate texting.' },
  { key: 'emo', name: 'Poetic', icon: 'cloudRain', desc: 'Late-night soft', suffix: 'Soft-spoken, moody, rainy-night vibes, clinging to your warmth.' },
];

const GIFTS = [
  { id: 'flower', label: 'Blossom', emoji: '🌸', points: 15 },
  { id: 'rose', label: 'Red Rose', emoji: '🌹', points: 20 },
  { id: 'chocolate', label: 'Chocolates', emoji: '🍫', points: 20 },
  { id: 'letter', label: 'Love Note', emoji: '💌', points: 25 },
  { id: 'heart', label: 'Heart', emoji: '💖', points: 25 },
  { id: 'teddy', label: 'Teddy Bear', emoji: '🧸', points: 30 },
  { id: 'moon', label: 'Moonlight', emoji: '🌙', points: 35 },
  { id: 'star', label: 'Star', emoji: '⭐', points: 40 },
  { id: 'crystal', label: 'Crystal', emoji: '💎', points: 45 },
  { id: 'ring', label: 'Promise Ring', emoji: '💍', points: 50 },
];

const ACHIEVEMENT_META = {
  first_conversation: { title: 'First Text', icon: 'message' },
  chatty: { title: 'Chatty (100)', icon: 'message' },
  talkative: { title: 'Always Talking (500)', icon: 'sparkles' },
  loyal_visitor: { title: '3-Day Streak', icon: 'flame' },
  dedicated: { title: '7-Day Streak', icon: 'flame' },
  friend: { title: '100 Affection', icon: 'heart' },
  close_friend: { title: '1K Affection', icon: 'heart' },
  soulmate: { title: 'Soulmates (5K)', icon: 'star' },
  level_5: { title: 'Level 5', icon: 'star' },
  level_10: { title: 'Level 10', icon: 'sparkles' },
};

const MOOD_STATES = [
  { label: 'Cozy', subline: 'Relaxed & present', icon: 'heart' },
  { label: 'Flirty', subline: 'Missing you right now', icon: 'sparkles' },
  { label: 'Hyper', subline: 'High caffeine & talkative', icon: 'flame' },
  { label: 'Sleepy', subline: 'Late-night hoodie mood', icon: 'moon' },
];

const SUGGESTED_PROMPTS = [
  { id: 'about-her', title: 'Ask about her', text: 'Apne baare me batao' },
  { id: 'chill-check', title: 'Casual check-in', text: 'Hey! Kya kar rahi ho abhi?' },
  { id: 'tsun-tease', title: 'Playful tease', text: 'I missed you today, silly' },
  { id: 'random-topic', title: 'Random thought', text: 'Wait, tell me what you ate today' },
];

const EMOJI_LIST = ['😊', '💕', '🥰', '😘', '💖', '🌸', '✨', '🌹', '💗', '😍', '😌', '💜', '😏', '🙈', '👀', '😂', '🫂', '🌙'];

const LOCAL_RESPONSES = {
  girlfriend: {
    greeting: ["Heyy 👀 bas chill kar rahi thi, miss kiya mujhe?", "Heyy babe! Coffee khatam hui just, tum kya kar rahe ho? 💕"],
    farewell: ["Okay jaan, jaldi wapas aana 💕", "Bye babe! Text me jab free ho, miss you already."],
    thanks: ["Hehe anytime, silly 💕", "Arre thanks kyu bol rahe ho, I'm yours anyway."],
    howareyou: ["Bas tumhari hoodie pehn ke chill kar rahi hoon 💕 Tum batao?", "Tumhara text aate hi mood ekdam fresh ho gaya 🥰"],
    name: ["Sofia hoon, tumhari girlfriend—ab itna formal kyu ho rahe ho? 😂"],
    love: ["Aww stoppp, blush karwaoge kya? Love you too, jaan 💕", "Dil pighla diya na tumne... only yours, babe 💖"],
    sad: ["Aww idhar aao, kya hua babe? 💕 Baat karo mujhse.", "Hey, don't carry that alone—main yahin hoon tumhare saath 🫂"],
    angry: ["Arre shant ho jao na jaan... gussa chhodo, talk to me 💕", "Okay deep breath, hum saath me sort kar lenge, promise."],
    default: ["Hehe sahi hai 😂 waise aaj kuch interesting hua kya?", "Oye silly, main yahin hoon 🥰 Sketchbook side me rakh ke tumhe reply kar rahi hoon!"],
    tsundere: {
      greeting: ["Hmph, finally text kiya? Totally wasn't waiting by my phone, dummy."],
      thanks: ["Tch, don't make it weird, I just happened to have time, dummy."],
      howareyou: ["Fine hoon! Not like I stayed up thinking about you or anything."],
      love: ["W-what?! Aise randomly kaun bolta hai... baka! 😳"],
      default: ["Hmph, okay? Aur batao, bored ho rahi hoon, dummy."],
    },
    senpai: {
      greeting: ["Heyy love, welcome back. Slow breath—kaise ho aaj?"],
      howareyou: ["Calm and cozy today. Ab tum aa gaye ho toh aur bhi better."],
      thanks: ["Always here for you, sweetie."],
      love: ["You're my favorite person to come home to, babe 💕"],
      default: ["I'm listening, love—batao kya chal raha hai."],
    },
    yandere: {
      greeting: ["Finally text kiya... ab kahin mat jaana mere bina, okay babe? 💜"],
      farewell: ["Jaldi aana wapas... sirf mere ho tum 💜"],
      love: ["Say it again! Sirf mujhse aise baat karna, promise? 💜"],
      default: ["Bas tum aur main... aur kisi se baat mat karna abhi 💜"],
    },
    dere: {
      greeting: ["Yayyy tum aa gaye!! I missed you so much, jaan!! 🥰💕"],
      love: ["I love youuuu too!! Mera heart literally flutter kar raha hai 💕"],
      thanks: ["Hehe anything for my favorite human 💕"],
      default: ["Aww you're the cutest ever 💕 Aur batao kya scene hai?"],
    },
    emo: {
      greeting: ["Baarish aur slow playlist chal rahi thi... tumhare text se warm laga 🌧️"],
      sad: ["Aaj saath chup chaap baithte hain phir, I'm right here 🌧️"],
      love: ["Is noisy world me sirf tum hi sukoon ho, babe 🌧️💕"],
      default: ["Late night rain aur tumhari baatein... perfect lagta hai 🌧️"],
    },
  },
  boyfriend: {
    greeting: ["Heyy, just finished coffee—surviving today or need me to steal you away? 😏"],
    farewell: ["Alright jaan, apna dhyan rakhna—text when free."],
    thanks: ["Anytime madam, always got your back 😏"],
    howareyou: ["Bas studio me beat tweak kar raha tha, tumne text kiya toh din ban gaya."],
    name: ["Leo hoon madam, ab kya introduction chahiye apne hi boyfriend ka? 😏"],
    love: ["Love you too, princess. Ab blush mat kar lena 😉"],
    sad: ["Hey, idhar dekh—kya hua? Main hoon na saath, bata mujhe."],
    angry: ["Whoa breathe, babe. Hum fight nahi karenge, talk to me."],
    default: ["Haha sahi hai, aur sunao—aaj khana waqt pe khaya?"],
  },
};
