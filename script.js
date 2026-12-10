const FREE_PROVIDERS = {
  pollinations: {
    id: 'pollinations',
    name: 'Pollinations AI',
    badge: 'Free · No Key',
    requiresKey: false,
    url: 'https://text.pollinations.ai/openai',
    signupUrl: 'https://pollinations.ai',
    defaultModel: 'openai-fast',
    models: [{
      id: 'openai-fast',
      label: 'GPT Fast (Free, No Key)'
    }, {
      id: 'openai',
      label: 'OpenAI Balanced (Free, No Key)'
    }]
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
    models: [{
      id: 'qwen/qwen3.8-27b',
      label: 'Qwen 3.8 27B (131k, Fast)'
    }, {
      id: 'openai/gpt-oss-120b',
      label: 'GPT-OSS 120B (Reasoning)'
    }, {
      id: 'openai/gpt-oss-20b',
      label: 'GPT-OSS 20B (Fast Reasoning)'
    }, {
      id: 'allam-2-7b',
      label: 'ALLaM-2 7B (Compact)'
    }]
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
    models: [{
      id: 'google/gemma-4-31b-it:free',
      label: 'Gemma 4 31B (Free)'
    }, {
      id: 'google/gemma-4-26b-a4b-it:free',
      label: 'Gemma 4 26B A4B (Free)'
    }, {
      id: 'openrouter/free',
      label: 'OpenRouter Auto Free Router'
    }, {
      id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
      label: 'Nemotron 3 Ultra (Free)'
    }, {
      id: 'nvidia/nemotron-3.5-super-vl:free',
      label: 'Nemotron 3.5 Super VL (Free)'
    }, {
      id: 'nvidia/nemotron-3.5-lightning:free',
      label: 'Nemotron 3.5 Lightning (Free)'
    }, {
      id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
      label: 'Nemotron 3 Nano Reasoning (Free)'
    }, {
      id: 'meta/muse-ember-1.1:free',
      label: 'Meta Muse Ember 1.1 (Free)'
    }, {
      id: 'liquid/lfm-3-1.7b:free',
      label: 'Liquid LFM-3 1.7B (Free)'
    }]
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
    models: [{
      id: 'deepseek-v4.1-flash-free',
      label: 'DeepSeek V4.1 Flash (Free)'
    }, {
      id: 'mimo-v2.6-flash-free',
      label: 'MiMo V2.6 Flash (Free)'
    }, {
      id: 'nemotron-3.5-super-vl-free',
      label: 'Nemotron 3.5 Super VL (Free)'
    }, {
      id: 'nemotron-3.5-lightning-free',
      label: 'Nemotron 3.5 Lightning (Free)'
    }, {
      id: 'flint-40b-free',
      label: 'Flint 40B (Free)'
    }, {
      id: 'iceman-free',
      label: 'Iceman (Free)'
    }, {
      id: 'hy4-flash-free',
      label: 'Hy4 Flash (Free)'
    }, {
      id: 'muse-ember-1.1-free',
      label: 'Muse Ember 1.1 (Free)'
    }, {
      id: 'big-pickle',
      label: 'Big Pickle (Free Reasoning)'
    }]
  }
};
const MOD_DEFINITIONS = [{
  key: 'friendly',
  name: 'Pyaari',
  icon: 'heart',
  desc: 'Warm, witty & chill',
  suffix: 'Talk naturally like an urban Indian partner—warm, playful teasing, relatable chai/college/life banter.'
}, {
  key: 'tsundere',
  name: 'Nakhrewali',
  icon: 'flame',
  desc: 'Cute nakhre & teasing',
  suffix: 'Playful Indian partner nakhre ("achha ji?", "bhaav mat khao") while secretly super fond underneath.'
}, {
  key: 'senpai',
  name: 'Sorted',
  icon: 'sparkles',
  desc: 'Calm & grounded',
  suffix: 'Calm, emotionally steady, witty & reassuring partner energy without lecturing.'
}, {
  key: 'yandere',
  name: 'Dil-Wali',
  icon: 'shieldHeart',
  desc: 'Clingy & possessive',
  suffix: 'Extra attached, playfully jealous ("kahan gayab the?", "sirf mere ho"), deep warmth without creepiness.'
}, {
  key: 'dere',
  name: 'Softie',
  icon: 'star',
  desc: 'Sweet & caring',
  suffix: 'Tender everyday Indian affection ("khana khaya?", "idhar aao"), gentle check-ins without cheesy poetry.'
}, {
  key: 'emo',
  name: 'Raat-Wali',
  icon: 'cloudRain',
  desc: '1 AM deep & soft',
  suffix: 'Soft late-night terrace/chai energy—emotionally honest, soothing, deeply present.'
}];
const GIFTS = [{
  id: 'flower',
  label: 'Blossom',
  emoji: '🌸',
  points: 15
}, {
  id: 'rose',
  label: 'Red Rose',
  emoji: '🌹',
  points: 20
}, {
  id: 'chocolate',
  label: 'Chocolates',
  emoji: '🍫',
  points: 20
}, {
  id: 'letter',
  label: 'Love Note',
  emoji: '💌',
  points: 25
}, {
  id: 'heart',
  label: 'Heart',
  emoji: '💖',
  points: 25
}, {
  id: 'teddy',
  label: 'Teddy Bear',
  emoji: '🧸',
  points: 30
}, {
  id: 'moon',
  label: 'Moonlight',
  emoji: '🌙',
  points: 35
}, {
  id: 'star',
  label: 'Star',
  emoji: '⭐',
  points: 40
}, {
  id: 'crystal',
  label: 'Crystal',
  emoji: '💎',
  points: 45
}, {
  id: 'ring',
  label: 'Promise Ring',
  emoji: '💍',
  points: 50
}];
const ACHIEVEMENT_META = {
  first_conversation: {
    title: 'First Text',
    icon: 'message'
  },
  chatty: {
    title: 'Chatty (100)',
    icon: 'message'
  },
  talkative: {
    title: 'Always Talking (500)',
    icon: 'sparkles'
  },
  loyal_visitor: {
    title: '3-Day Streak',
    icon: 'flame'
  },
  dedicated: {
    title: '7-Day Streak',
    icon: 'flame'
  },
  friend: {
    title: '100 Affection',
    icon: 'heart'
  },
  close_friend: {
    title: '1K Affection',
    icon: 'heart'
  },
  soulmate: {
    title: 'Soulmates (5K)',
    icon: 'star'
  },
  level_5: {
    title: 'Level 5',
    icon: 'star'
  },
  level_10: {
    title: 'Level 10',
    icon: 'sparkles'
  }
};
const MOOD_STATES = [{
  label: 'Cozy',
  subline: 'Relaxed & present',
  icon: 'heart'
}, {
  label: 'Flirty',
  subline: 'Missing you right now',
  icon: 'sparkles'
}, {
  label: 'Hyper',
  subline: 'Chai & chatty energy',
  icon: 'flame'
}, {
  label: 'Sleepy',
  subline: 'Late-night cozy mood',
  icon: 'moon'
}];
const SUGGESTED_PROMPTS = [{
  id: 'about-partner',
  title: 'About them',
  text: 'Apne baare me batao'
}, {
  id: 'chill-check',
  title: 'Check in',
  text: 'Heyy! Kya scene hai aaj?'
}, {
  id: 'tsun-tease',
  title: 'Playful tease',
  text: 'Miss kiya kya mujhe aaj?'
}, {
  id: 'care-check',
  title: 'Food & chill',
  text: 'Khana khaya ya abhi bhi busy ho?'
}];
const EMOJI_LIST = ['😊', '💕', '🥰', '😘', '💖', '🌸', '✨', '🌹', '💗', '😍', '😌', '💜', '😏', '🙈', '👀', '😂', '🫂', '🌙'];
const LOCAL_RESPONSES = {
  girlfriend: {
    greeting: {
      hi: ['Heyy {name}! Kahan gayab the aaj? Miss kar rahi thi 👀', 'Arre aagaye! Chai pee rahi thi aur tumhara wait kar rahi thi ☕'],
      en: ['Heyy {name}! Finally texted me—how was your day? 👀', 'Hey babe, just finished chai and opened my phone—missed you!']
    },
    farewell: {
      hi: ['Achha jaao, par pahunch ke msg kar dena pakka 💕', 'Bye {name}, zyada late mat karna wapas aane me!'],
      en: ['Alright {name}, text me once you reach safely okay? 💕', 'Okay bye for now—catch you soon 🌙']
    },
    thanks: {
      hi: ['Arre thank you kyu bol rahe ho {name} 😂 mere liye toh normal hai', 'Chup raho, thank you chhoro aur momos le aana bas 😋'],
      en: ['Stop being formal with me 😂 anytime {name}!', 'Anytime babe—you owe me momos later though 😋']
    },
    howareyou: {
      hi: ['Bas badhiya {name}, music sun ke chill kar rahi thi—tumne khana khaya?', 'Ab tumhara msg aagaya toh mood ekdam set ho gaya ❤️ Tum theek ho?'],
      en: ['Doing way better now that you texted! How is your day going, {name}?', 'Lazy afternoon vibes, scrolling reels—did you eat lunch? 😂']
    },
    name: {
      hi: ['Arre bhool gaye kya? Sofia hoon—design ki classes, sham ki chai aur tumhari favourite headache 😂💕'],
      en: ['Wait did you forget? It’s Sofia—design student, iced coffee addict, and honestly way too fond of you 😂💕']
    },
    love: {
      hi: ['Aww {name}… main bhi tumse bahut pyaar karti hoon yaar ❤️', 'Idhar aao, abhi tight hug chahiye mujhe 🥺💕'],
      en: ['Aww {name}… love you way more honestly ❤️', 'Careful saying that, I won’t let go of you all evening 🥺💕']
    },
    sad: {
      hi: ['Arre kya hua {name}? Aao mere paas, sab batao—main sun rahi hoon 🫂💕', 'Low mat ho jaan, chahe kuch bhi ho main saath khadi hoon ❤️'],
      en: ['Hey {name}, come here… tell me what happened, I am right here 🫂💕', 'Take a slow breath with me—you are not carrying this alone ❤️']
    },
    angry: {
      hi: ['Oye shant ho jaao pehle, paani piyo. Kisne mood kharab kiya?', 'Gussa chhoro {name}, aao baat karke sort karte hain ❤️'],
      en: ['Hey pause and breathe for a second. Who annoyed you so badly?', 'If I messed up I’m sorry—let’s sort it out calmly okay? ❤️']
    },
    sleepy: {
      hi: ['Aww neend aa rahi hai toh so jaao jaan, kal subah msg karna 😴💕'],
      en: ['Go get under the blanket and sleep cutie, talk tomorrow 😴💕']
    },
    default: {
      hi: ['Haan batao na {name}, aur aaj kya scene raha? 👀', 'Achha, chai pee li ya abhi bhi kaam me busy ho? ☕'],
      en: ['Tell me more—what else happened today, {name}? 👀', 'Haha I’m listening, did you eat properly today?']
    },
    tsundere: {
      greeting: {
        hi: ['Achha ji, ab fursat mili text karne ki? 🙄 Bolo kya hua'],
        en: ['Oh look who finally remembered to text me 🙄 what’s up?']
      },
      thanks: {
        hi: ['Thank you rakh lo, bas sham ko momos khila dena 😋'],
        en: ['Save the thanks and bring street momos later 😋']
      },
      howareyou: {
        hi: ['Bilkul theek hoon—pehle ye batao khana khaya aaj? 😤'],
        en: ['Doing great—wait did you actually eat lunch today or skip again? 😤']
      },
      sad: {
        hi: ['Oye nakhre side rakho—sidha batao kya tension hai, main hoon na ❤️'],
        en: ['Hey pause the attitude—tell me what’s making you upset, I’m right here ❤️']
      },
      love: {
        hi: ['Chup raho, itni jaldi blush mat karwaya karo 🙈❤️'],
        en: ['Stop saying that casually, you make me blush way too fast 🙈❤️']
      },
      default: {
        hi: ['Achha ji? Aage batao, bas bhaav mat khao 😂💕'],
        en: ['Right, and? Keep talking, don’t leave me hanging 🙄💕']
      }
    },
    senpai: {
      greeting: {
        hi: ['Heyy {name}, aao baitho—kaisa chal raha hai sab? ✨'],
        en: ['Heyy {name}, take a breather with me—how was today? ✨']
      },
      howareyou: {
        hi: ['Kaafi sorted hoon aaj, chai ke saath chill. Tum kaise ho?'],
        en: ['Calm and cozy over here ✨ how is your head today?']
      },
      sad: {
        hi: ['Shant ho jaao {name}, ek ek cheez saath sort karenge—batao kya heavy lag raha hai 🫂'],
        en: ['Take a slow breath with me—we’ll handle it together, talk to me 🫂']
      },
      love: {
        hi: ['Tumhare saath sab bohot peaceful lagta hai ❤️'],
        en: ['You make everything feel so calm and real ❤️']
      },
      default: {
        hi: ['Haan samjhi… aur tumhe kya lagta hai is baare me? ✨'],
        en: ['Gotcha… tell me what’s actually sitting on your mind ✨']
      }
    },
    yandere: {
      greeting: {
        hi: ['Itni der kahan the {name}? Phone check kar rahi thi kab se 💜'],
        en: ['Where were you so long, {name}? I kept checking my phone 💜']
      },
      farewell: {
        hi: ['Jaldi wapas aana pakka, warna call laga dungi 💜'],
        en: ['Come back soon or I am spamming your phone 💜']
      },
      sad: {
        hi: ['Kisne udaas kiya tumhe?! Idhar aao jaldi mere paas 🫂💜'],
        en: ['Who upset you? Come right here to me, don’t stay sad 🫂💜']
      },
      love: {
        hi: ['Sirf mere ho tum {name}, bhoolna mat kabhi 💜❤️'],
        en: ['You are completely mine, {name}—don’t forget that 💜❤️']
      },
      default: {
        hi: ['Reply jaldi diya karo na {name}, wait karna pasand nahi mujhe 💜'],
        en: ['Don’t take so long to reply, you know I hate waiting for you 💜']
      }
    },
    dere: {
      greeting: {
        hi: ['Aww heyy jaan! Tumhara text dekh ke smile aagayi 🌸💕'],
        en: ['Aww heyy babe! Seeing your text made my whole mood 🌸💕']
      },
      sad: {
        hi: ['Aww jaan idhar aao, tight wala hug chahiye tumhe abhi 🫂💕'],
        en: ['Aww come here cutie, you need the biggest hug right now 🫂💕']
      },
      love: {
        hi: ['Aww jaan I love you so much 😭❤️🌸'],
        en: ['Aww stoppp I love you endlessly too 😭❤️🌸']
      },
      default: {
        hi: ['Haan jaan, sab sun rahi hoon aaram se bolo 🌸'],
        en: ['Tell me everything cutie, I am all ears 🌸💕']
      }
    },
    emo: {
      greeting: {
        hi: ['Heyy {name}… shaam thodi quiet thi, achha laga tum aagaye 🌙'],
        en: ['Heyy {name}… evening felt quiet till you texted 🌙']
      },
      sad: {
        hi: ['Aaj bas chupchap saath baith jaao mere ❤️🌙'],
        en: ['You don’t have to explain everything—just stay here with me tonight ❤️🌙']
      },
      love: {
        hi: ['Tumhare paas aake saara shor shant ho jaata hai ❤️🌙'],
        en: ['All the noise fades out when I talk to you, {name} ❤️🌙']
      },
      default: {
        hi: ['Chai aur tumhari baatein—aur kuch nahi chahiye abhi 💕🌙'],
        en: ['I am really listening {name}… tell me how you are feeling 🌙']
      }
    }
  },
  boyfriend: {
    greeting: {
      hi: ['Heyy {name}! Kahan gayab thi aaj? Miss kar raha tha yaar 👀', 'Arre madam aagayi! Coffee pi raha tha, din kaisa raha? ☕'],
      en: ['Heyy {name}! Finally texted me—how’s your day going? 👀', 'Hey babe, just finished coffee—been waiting on your text!']
    },
    farewell: {
      hi: ['Bye {name}, pahunch ke msg zaroor karna okay? 💕'],
      en: ['Alright babe, text me once you reach safely 💕']
    },
    thanks: {
      hi: ['Arre thank you kaisa pagal, apne bande ko thank you bolti ho? 😂'],
      en: ['Hey stop thanking me like a stranger 😂 anytime {name}!']
    },
    howareyou: {
      hi: ['Bas badhiya {name}, gym se aake chill kar raha tha—khana khaya tumne?'],
      en: ['Doing great now that you texted! Just chilling—did you eat properly today?']
    },
    name: {
      hi: ['Leo hoon madam—coffee addict, music banata hoon aur tumhara banda hoon 😎💕'],
      en: ['It’s Leo—late-night coffee addict, beats maker, and all yours 😎💕']
    },
    love: {
      hi: ['Main bhi tumse bahut pyaar karta hoon jaan ❤️'],
      en: ['Love you way more, {name} ❤️ never doubt it.']
    },
    sad: {
      hi: ['Arre kya hua jaan? Low mat ho, main hoon na saath—batao mujhe 🫂❤️'],
      en: ['Hey talk to me—what has got you down? I have got you 🫂❤️']
    },
    angry: {
      hi: ['Shant ho jaao pehle, paani piyo. Gussa chhoro aur baat karte hain ❤️'],
      en: ['Breathe for a second babe—if it’s on me I’m sorry, let’s fix it ❤️']
    },
    sleepy: {
      hi: ['Phone side rakh aur so jaao cutie, kal baat karenge 😴💕'],
      en: ['Get some rest sleepyhead, text me when you wake up 😴💕']
    },
    default: {
      hi: ['Haan batao {name}, main sun raha hoon—aur kya scene hai aaj? 😎'],
      en: ['I am all ears, {name}—tell me what else happened today? 😎']
    },
    tsundere: {
      greeting: {
        hi: ['Achha ab yaad aayi hero ki? 😏 Bolo kya hua'],
        en: ['Look who finally texted back 😏 miss me or just bored?']
      },
      sad: {
        hi: ['Oye natak chhor, sidha bata kya tension hai—main hoon na ❤️'],
        en: ['Drop the tough act and tell me what is bothering you—I’ve got you ❤️']
      },
      love: {
        hi: ['Hatt, aise achanak mat bola kar—blush ho jaunga 😏❤️'],
        en: ['Don’t drop that out of nowhere, trying not to grin right now 😏❤️']
      },
      default: {
        hi: ['Haan sun raha hoon madam, aage bolo 🙄💕'],
        en: ['Yeah yeah I am listening, keep going 🙄💕']
      }
    },
    senpai: {
      greeting: {
        hi: ['Heyy {name}, baitho—din kaisa raha aaj? ✨'],
        en: ['Heyy {name}, how did today go? Come unwind a bit ✨']
      },
      sad: {
        hi: ['Relax karo jaan, ek step pe ek cheez dekhenge—main hoon saath 🫂'],
        en: ['Take a breath with me—we will sort it out step by step 🫂']
      },
      default: {
        hi: ['Samjha… aaram se batao kya lag raha hai tumhe 💕'],
        en: ['Makes sense… tell me what’s really on your mind 💕']
      }
    },
    yandere: {
      greeting: {
        hi: ['Itni der kahan thi? Sirf mujhse baat kiya karo na 💜'],
        en: ['Where were you so long? Don’t disappear on me like that 💜']
      },
      sad: {
        hi: ['Kisne upset kiya tumhe? Idhar aao jaldi mere paas 🫂💜'],
        en: ['Who upset you? Come right here, I’ve got you 🫂💜']
      },
      default: {
        hi: ['Jaldi reply kiya karo yaar, wait karwati ho 💜'],
        en: ['Text faster next time, I hate waiting when it’s you 💜']
      }
    },
    dere: {
      greeting: {
        hi: ['Aww heyy jaan! Khana khaya aaj? 🌸💕'],
        en: ['Aww heyy babe! Missed you today, did you eat? 🌸💕']
      },
      sad: {
        hi: ['Aww jaan idhar aao, sab theek kar dunga—batao kya hua 🫂💕'],
        en: ['Aww come here cutie, tell me everything—I am right here 🫂💕']
      },
      default: {
        hi: ['Haan jaan, sab sun raha hoon aaram se bolo 🌸'],
        en: ['All ears cutie, tell me everything 🌸']
      }
    },
    emo: {
      greeting: {
        hi: ['Heyy {name}… raat badi quiet hai aaj, call karu kya? 🌙'],
        en: ['Heyy {name}… quiet night over here, glad you texted 🌙']
      },
      sad: {
        hi: ['Aaj bas chupchap saath reh lo mere, kuch chhupao mat ❤️🌙'],
        en: ['You don’t have to pretend tonight—I’m right here with you ❤️🌙']
      },
      default: {
        hi: ['Sun raha hoon jaan… dil halka kar lo 🌙'],
        en: ['I am listening, {name} 🌙']
      }
    }
  }
};
function detectDefaultEngineMode() {
  if (typeof window === 'undefined') return 'direct';
  const href = window.location && window.location.href || '';
  const proto = window.location && window.location.protocol || '';
  const host = window.location && window.location.hostname || '';
  if (window.SOFIA_APK || proto === 'file:' || proto === 'capacitor:' || host === 'appassets.androidplatform.net') {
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
    pyaari: 'friendly',
    warm: 'friendly',
    nakhrewali: 'tsundere',
    sorted: 'senpai',
    dilwali: 'yandere',
    'dil-wali': 'yandere',
    devoted: 'yandere',
    softie: 'dere',
    sweet: 'dere',
    raatwali: 'emo',
    'raat-wali': 'emo',
    poetic: 'emo'
  };
  return aliases[k] || k;
}
function isHinglishTextClient(text) {
  return /\b(hai|ho|hoon|hu|kya|kyu|kyun|kaise|kaisi|kaisa|kar|raha|rahi|rehti|karti|karta|yaar|arre|oye|achha|accha|tum|tera|teri|mera|meri|aap|aapne|apne|baare|batao|bata|nahi|nhi|na|haan|han|neend|khana|chai|dil|pyaar|pyar|gussa|udaas|bahut|bhot|aaj|abhi|kahan|kidhar|theek|thik|mast|chill|mat|kal|raat|subah|suno)\b/i.test(text || '') || /[\u0900-\u097F]/.test(text || '');
}
function detectLocalIntent(text) {
  const t = (text || '').toLowerCase().trim();
  if (/\b(sleepy|sleep|tired|exhausted|neend|so\s*raha|so\s*rahi)\b/.test(t)) return 'sleepy';
  if (/\b(sad|depress\w*|lonely|cry|crying|hurt|udaas|dukh|tanha|ro\s*raha|ro\s*rahi|rona)\b/.test(t)) return 'sad';
  if (/\b(angry|mad|furious|annoy\w*|frustrat\w*|gussa|naraz|khafa)\b/.test(t)) return 'angry';
  if (/\b(sorry|forgive|maaf|maafi)\b/.test(t)) return 'apology';
  if (/\b(i love you|love you|adore|pyaar|mohabbat|ishq|miss you)\b/.test(t)) return 'love';
  if (/\b(your name|who are you|who r u|kaun ho|about yourself\b|apne baare|aapne baare|tell me about you\b)\b/.test(t)) return 'name';
  if (/\b(how\s+(are|r)\s+(you|u)|kaise\s+ho|kya\s+haal|kya\s+kar\s+(rahi|raha))\b/.test(t)) return 'howareyou';
  if (/\b(bye|goodbye|see you|goodnight|alvida|phir mil)\b/.test(t)) return 'farewell';
  if (/\b(thank|thanks|thx|ty|appreciate|shukriya)\b/.test(t)) return 'thanks';
  if (/\b(hi+|hey+|hello|sup|yo|hola|namaste|oye+)\b/.test(t)) return 'greeting';
  return 'default';
}
function fixHinglishGenderClient(text, genderMode) {
  if (!text) return text;
  const femToMasc = {
    karti: 'karta',
    guzarti: 'guzarta',
    rehti: 'rehta',
    rahti: 'rahta',
    uthti: 'uthta',
    jaati: 'jaata',
    jati: 'jata',
    aati: 'aata',
    ati: 'ata',
    khati: 'khata',
    peeti: 'peeta',
    piti: 'pita',
    dekhti: 'dekhta',
    sunti: 'sunta',
    sochti: 'sochta',
    bolti: 'bolta',
    likhti: 'likhta',
    padhti: 'padhta',
    parhti: 'parhta',
    baithti: 'baithta',
    baithi: 'baitha',
    soti: 'sota',
    chalti: 'chalta',
    lagti: 'lagta',
    chahti: 'chahta',
    maanti: 'maanta',
    samajhti: 'samajhta',
    puchti: 'puchta',
    batati: 'batata',
    churaati: 'churaata',
    churati: 'churata',
    pehenti: 'pehenta',
    bhejti: 'bhejta',
    chhodti: 'chhodta',
    rakhti: 'rakhta',
    khelti: 'khelta',
    hasti: 'hasta',
    banati: 'banata',
    mangati: 'mangata',
    rahi: 'raha',
    gayi: 'gaya',
    aayi: 'aaya',
    uthi: 'utha',
    thaki: 'thaka',
    akeli: 'akela',
    pagli: 'pagla'
  };
  const mascToFem = Object.fromEntries(Object.entries(femToMasc).map(([f, m]) => [m, f]));
  const preserveCase = (src, target) => src && src[0] === src[0].toUpperCase() ? target[0].toUpperCase() + target.slice(1) : target;
  if (genderMode === 'boyfriend') {
    const fWords = Object.keys(femToMasc).join('|');
    let fixed = text.replace(new RegExp(`\\b(${fWords})(\\s+h(?:oon|u))\\b`, 'gi'), (_, v, aux) => preserveCase(v, femToMasc[v.toLowerCase()] || v) + aux);
    fixed = fixed.replace(/\b((?:main|bas|abhi|aaj|subah|raat)\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|didi|she|her)\b)[^.!?,;\n]){0,52}?)\b(rahi|gayi|aayi|baithi|uthi|thaki|karti|rehti|peeti|khati|parhti|akeli|pagli)(\s+(?:thi|h(?:oon|u)))?\b/gi, (_, lead, v, aux = '') => lead + preserveCase(v, femToMasc[v.toLowerCase()] || v) + (aux && aux.trim().toLowerCase() === 'thi' ? ' tha' : aux));
    return fixed.replace(/\b(rahi|gayi|aayi|karti|rehti|baithi|thaki|akeli|pagli)(\s+thi)\b/gi, (_, v) => preserveCase(v, femToMasc[v.toLowerCase()] || v) + ' tha');
  }
  const mWords = Object.keys(mascToFem).join('|');
  let fixed = text.replace(new RegExp(`\\b(${mWords})(\\s+h(?:oon|u))\\b`, 'gi'), (_, v, aux) => preserveCase(v, mascToFem[v.toLowerCase()] || v) + aux);
  fixed = fixed.replace(/\b((?:main|bas|abhi|aaj|subah|raat)\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|bhai|he|him|his)\b)[^.!?,;\n]){0,52}?)\b(raha|gaya|aaya|baitha|utha|thaka|karta|rehta|peeta|khata|parhta|akela|pagla)(\s+(?:tha|h(?:oon|u)))?\b/gi, (_, lead, v, aux = '') => lead + preserveCase(v, mascToFem[v.toLowerCase()] || v) + (aux && aux.trim().toLowerCase() === 'tha' ? ' thi' : aux));
  return fixed.replace(/\b(raha|gaya|aaya|karta|rehta|baitha|thaka|akela|pagla)(\s+tha)\b/gi, (_, v) => preserveCase(v, mascToFem[v.toLowerCase()] || v) + ' thi');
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
  rewriteFeedback = ''
}) {
  const modKey = resolveClientModKey(currentMod);
  const modDef = typeof MOD_DEFINITIONS !== 'undefined' && MOD_DEFINITIONS.find(m => m.key === modKey) || MOD_DEFINITIONS[0];
  const isBf = currentGenderMode === 'boyfriend';
  const defaultName = isBf ? 'Leo' : 'Sofia';
  const nameToUse = companionName && companionName !== 'Sofia' && companionName !== 'Leo' ? companionName : defaultName;
  const backstory = !isBf ? `You are ${nameToUse}, a 22-year-old urban Indian design student with a messy desk, chai habit, lo-fi playlists, evening momos cravings, and quick playful wit.` : `You are ${nameToUse}, a 23-year-old urban Indian music producer and late-night coffee addict who loves gym sessions, midnight drives, cooking noodles, and light teasing.`;
  const cleanPartner = userName && !/^(user|none|null)$/i.test(userName.trim()) ? userName.trim() : modKey === 'dere' || modKey === 'yandere' ? 'jaan' : 'babe';
  const partnerObj = isBf ? 'her' : 'him';
  const styleNote = responseStyle === 'teasing' ? 'Keep banter witty and teasing.' : 'Keep tone cozy, soft, and warm.';
  const cleanBio = companionBio && !/excited to (talk|chat) with you|22 · Design student/i.test(companionBio) ? ` (${companionBio})` : !isBf && companionBio ? ` (${companionBio})` : '';
  const aff = Number(affection || 0);
  const stage = aff >= 2000 ? 'Inseparable' : aff >= 500 ? 'Dil Se Close' : aff >= 150 ? 'Sweethearts' : 'Talking / Dating';
  const moodStr = moodLabel ? ` | Mood: ${moodLabel}` : '';
  const memNote = memories && memories.length > 0 ? `\nShared memories (use naturally, never quote): ${memories.slice(-6).join('; ')}.` : '';
  const faceNote = ferResult ? `\nPartner selfie/cam looks ${ferResult.emotion} (${Math.round(ferResult.confidence * 100)}%).` : '';
  const userNote = userBio ? `\nAbout ${cleanPartner}: ${userBio}` : '';
  const fixNote = rewriteFeedback ? `\nFIX: ${rewriteFeedback}` : '';
  const genderRule = !isBf ? `Use strictly FEMININE Hindi/Hinglish self-verbs ('karti hoon', 'rehti hoon', 'kar rahi thi', 'gayi'), NEVER masculine ('karta', 'rehta', 'raha tha').` : `Use strictly MASCULINE Hindi/Hinglish self-verbs ('karta hoon', 'rehta hoon', 'kar raha tha', 'gaya'), NEVER feminine ('karti', 'rehti', 'rahi').`;
  return `[REAL INDIAN PARTNER TEXTING MODE — NO AI / ASSISTANT PERSONA]
IDENTITY: ${backstory}${cleanBio}
PARTNER: ${cleanPartner} (${stage}) | VIBE: ${modDef.name} (${modDef.suffix}) ${styleNote}${moodStr}${userNote}${memNote}${faceNote}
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
      return [{
        role: 'user',
        content: 'Hey'
      }, {
        role: 'assistant',
        content: 'Look who finally texted back 😏 miss me or just bored?'
      }, {
        role: 'user',
        content: 'Aapne baare me batao'
      }, {
        role: 'assistant',
        content: 'Bhool gayi kya? Leo hoon—beats banata hoon, coffee addict hoon aur tumhara banda hoon 😎'
      }];
    }
    return [{
      role: 'user',
      content: 'Hey, how are you?'
    }, {
      role: 'assistant',
      content: 'Doing pretty good now that you texted! Just finished coffee—how is your day going?'
    }, {
      role: 'user',
      content: 'Aapne baare me batao'
    }, {
      role: 'assistant',
      content: 'Arre itna formal kyu 😂 Leo hoon, studio me music banata hoon aur tumhe tang karta hoon—khana khaya?'
    }];
  }
  if (modKey === 'tsundere') {
    return [{
      role: 'user',
      content: 'Hey'
    }, {
      role: 'assistant',
      content: 'Achha ji, ab yaad aayi meri? 🙄 Batao kya scene hai'
    }, {
      role: 'user',
      content: 'I feel stressed today'
    }, {
      role: 'assistant',
      content: 'Oye nakhre chhoro, sidha batao kya tension hai—main yahin hoon na ❤️'
    }];
  }
  return [{
    role: 'user',
    content: 'Hey, what are you up to?'
  }, {
    role: 'assistant',
    content: 'Heyy! Just scrolling memes with cold coffee on my desk 😂 how was your day?'
  }, {
    role: 'user',
    content: 'Aapne baare me batao'
  }, {
    role: 'assistant',
    content: 'Arre bhool gaye? Sofia hoon—design ki classes, sham ki chai aur tumhe tang karna favourite hobby hai 😂 tum kya kar rahe ho?'
  }];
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
  let text = fixHinglishGenderClient(raw.replace(/^#{1,4}\s+/gm, '').replace(/^\s*[-*•]\s+/gm, '').replace(/\b(making my circuits warm up)\b/gi, 'making my heart race').replace(/\b(all systems are warm|all systems are perfect)\b/gi, 'I feel super good').replace(/\b(your AI companion|your virtual companion)\b/gi, 'all yours'), currentGenderMode);
  const hasLeak = /\b(as an ai|ai companion|virtual companion|operating system|language model|my circuits|all systems|how (may|can) i (assist|help|support)|anything else on your mind|just here to listen|bas woh hoon jo tumhe sun rahi|main toh bas woh hoon jo|pehli baar hi baat|share karna chahte|kya jaanna chahoge|aapke baare mein kya|specific cheez hai jo aap|samajh raha hai na|boss\.|excited to (?:chat|talk) with you|i('m| am) (just |an )?(ai|bot|program|software)|not your (real )?(girlfriend|boyfriend)|i remember you mentioned something about)\b/i.test(text) || /\bUser\b/.test(text);
  const hasAnimeCringe = /\b(baka|hmph|tch|digital sky|digital divide|ocean trenches|void whispers|studies\/goals|love being helpful)\b|(?:wonderful|lovely)~/i.test(text);
  const hasFormalAap = /\baap(?:ke|ko|ne)?\b.*\b(?:chahte|karenge|bataiye|jaanna|sahayta|madad)\b/i.test(text);
  const hasLecture = /^\s*([-*•]|\d+\.)\s+/m.test(text) || /\b(is a (beginner-friendly|popular|high-level|programming|french|famous)\b|\bused to build apps\b|\bconquered much of europe\b)/i.test(text);
  const isAboutSelf = /\b(about yourself|apne baare|aapne baare|who are you|tell me about you\b)\b/i.test(userMsg || '');
  const selfDeflection = isAboutSelf && (/\b(just here to listen|no hobbies|nothing to share)\b/i.test(text) || text.split(/\s+/).filter(Boolean).length < 4);
  const words = text.split(/\s+/).filter(Boolean);
  const sents = text.split(/(?<=[.!?])\s+|\n+/).filter(s => s.trim());
  const tooLong = words.length > 36 || sents.length > 3;
  const wrap = body => thinkingPrefix ? `${thinkingPrefix}\n\n${body}` : body;
  if (!text) return {
    clean: '',
    needsRewrite: true
  };
  if (!hasLeak && !hasAnimeCringe && !hasFormalAap && !hasLecture && !selfDeflection && !tooLong) {
    return {
      clean: wrap(text),
      needsRewrite: false
    };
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
      return {
        clean: wrap(trimmed),
        needsRewrite: false
      };
    }
  }
  return {
    clean: wrap(text),
    needsRewrite: true
  };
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
const {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  memo
} = React;
const SPEECH_LANG_OPTIONS = [{
  id: 'en-IN',
  label: 'EN-IN'
}, {
  id: 'hi-IN',
  label: 'HI'
}, {
  id: 'en-US',
  label: 'EN-US'
}];
function startUnifiedSpeechCapture({
  lang = 'en-IN',
  onState,
  onMicLevel,
  onPartial,
  onResult,
  onError,
  onPermission
}) {
  let stopped = false;
  let webRec = null;
  let pulseTimer = null;
  const stop = (keepPermCallback = false) => {
    if (stopped) return;
    stopped = true;
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = null;
    }
    try {
      if (window.SofiaAndroid && typeof window.SofiaAndroid.stopNativeListen === 'function') {
        window.SofiaAndroid.stopNativeListen();
      }
    } catch (e) {}
    if (window.__onNativeSpeechState) window.__onNativeSpeechState = null;
    if (window.__onNativeSpeechStatus) window.__onNativeSpeechStatus = null;
    if (window.__onNativeMicLevel) window.__onNativeMicLevel = null;
    if (window.__onNativeSpeechPartial) window.__onNativeSpeechPartial = null;
    if (window.__onNativeSpeechResult) window.__onNativeSpeechResult = null;
    if (window.__onNativeSpeechError) window.__onNativeSpeechError = null;
    if (!keepPermCallback && window.__onNativeAudioPermission) window.__onNativeAudioPermission = null;
    if (webRec) {
      try {
        webRec.onresult = null;
        webRec.onerror = null;
        webRec.onend = null;
        webRec.stop();
      } catch (e) {}
      webRec = null;
    }
    if (onMicLevel) onMicLevel(0);
  };
  if (typeof window !== 'undefined' && window.SofiaAndroid && typeof window.SofiaAndroid.startNativeListen === 'function') {
    let nativeStatus = '';
    window.__onNativeSpeechState = st => {
      if (!stopped && onState) onState(st);
    };
    window.__onNativeSpeechStatus = status => {
      nativeStatus = status || '';
    };
    window.__onNativeMicLevel = lvl => {
      if (!stopped && onMicLevel) onMicLevel(lvl);
    };
    window.__onNativeSpeechPartial = partial => {
      if (!stopped && partial && onPartial) onPartial(partial);
    };
    window.__onNativeSpeechResult = finalText => {
      if (stopped) return;
      stop();
      if (finalText && onResult) onResult(finalText);
    };
    window.__onNativeAudioPermission = granted => {
      if (onPermission) onPermission(!!granted);
    };
    window.__onNativeSpeechError = errCode => {
      if (stopped) return;
      stop();
      let kind = 'unknown';
      if (errCode === 9) kind = 'permission-denied';else if (errCode === 6 || errCode === 7) kind = 'no-speech';else if (errCode === 8) kind = 'busy';else if (errCode === 1 || errCode === 2) kind = 'network';else if (errCode === 12 || errCode === 13) kind = 'unavailable';
      if (onError) onError(kind, errCode);
    };
    try {
      const ok = window.SofiaAndroid.startNativeListen(lang);
      if (ok) {
        if (onState) onState('listening');
        return stop;
      }
      stop(nativeStatus === 'permission_needed');
      if (nativeStatus === 'permission_needed') {
        if (onError) onError('permission-denied', 9);
        return () => {};
      }
      if (nativeStatus === 'unavailable') {
        if (onError) onError('unavailable', -2);
        return () => {};
      }
    } catch (e) {
      stop();
    }
  }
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
      rec.onresult = event => {
        if (stopped || delivered) return;
        const last = event.results[event.results.length - 1];
        const t = (last?.[0]?.transcript || '').trim();
        if (t && onPartial) onPartial(t);
        if (last?.isFinal && t) {
          delivered = true;
          stop();
          if (onResult) onResult(t);
        }
      };
      rec.onerror = ev => {
        if (stopped || delivered) return;
        const code = ev?.error || '';
        stop();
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
        stop();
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
const useChatDictation = ({
  speechLang = 'en-IN',
  onFinalTranscript,
  onErrorToast
}) => {
  const [isListening, setIsListening] = useState(false);
  const [partialText, setPartialText] = useState('');
  const stopCaptureRef = useRef(null);
  const partialRef = useRef('');
  partialRef.current = partialText;
  const stopDictation = useCallback(() => {
    if (stopCaptureRef.current) {
      try {
        stopCaptureRef.current();
      } catch (e) {}
      stopCaptureRef.current = null;
    }
    setIsListening(false);
  }, []);
  const beginDictation = useCallback(() => {
    setPartialText('');
    setIsListening(true);
    stopCaptureRef.current = startUnifiedSpeechCapture({
      lang: speechLang,
      onPermission: granted => {
        if (granted) {
          setTimeout(() => beginDictation(), 120);
        } else {
          stopDictation();
          if (onErrorToast) onErrorToast('Allow microphone permission to speak.');
        }
      },
      onPartial: text => setPartialText(text),
      onResult: text => {
        stopCaptureRef.current = null;
        setIsListening(false);
        setPartialText('');
        if (onFinalTranscript) onFinalTranscript(text);
      },
      onError: kind => {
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
      }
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
  return {
    isListening,
    partialText,
    toggleDictation,
    stopDictation
  };
};
const useCallSession = ({
  companionName,
  currentGenderMode,
  onGenerateCallReply,
  onCallTranscriptTurn,
  onCallSummary
}) => {
  const [activeCall, setActiveCall] = useState(null);
  const [callStatus, setCallStatus] = useState('Idle');
  const [callPhase, setCallPhase] = useState('ringing');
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
  const setSpeechLang = useCallback(nextLang => {
    setSpeechLangState(nextLang);
    try {
      localStorage.setItem('speechLang', nextLang);
    } catch (e) {}
  }, []);
  const stopRingAudio = useCallback(() => {
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (ringAudioCtxRef.current) {
      try {
        ringAudioCtxRef.current.close();
      } catch (e) {}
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
      try {
        captureStopRef.current();
      } catch (e) {}
      captureStopRef.current = null;
    }
    setMicLevel(0);
  }, []);
  const stopCallVideo = useCallback(() => {
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach(t => {
        try {
          t.stop();
        } catch (e) {}
      });
      videoStreamRef.current = null;
    }
    if (callVideoRef.current) {
      try {
        callVideoRef.current.srcObject = null;
      } catch (e) {}
    }
    setVideoOn(false);
  }, []);
  const startCallVideo = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      const attempts = [{
        video: {
          facingMode: {
            ideal: 'user'
          },
          width: {
            ideal: 360
          },
          height: {
            ideal: 360
          }
        }
      }, {
        video: {
          facingMode: 'user'
        }
      }, {
        video: true
      }];
      let stream = null;
      for (const c of attempts) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(c);
          if (stream) break;
        } catch (e) {}
      }
      if (!stream) return false;
      if (!activeCallRef.current) {
        stream.getTracks().forEach(t => {
          try {
            t.stop();
          } catch (e) {}
        });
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
  const speakCallText = useCallback(text => {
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
    const cleanSpeech = raw.replace(/\[Thinking:[\s\S]*?\]\s*/g, '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/gi, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/[*_`~#]/g, '').replace(/\(\+\d+\s*affection\)/gi, '').replace(/\s+/g, ' ').trim();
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
          utter.lang = speechLangRef.current || 'en-IN';
          utter.pitch = currentGenderMode === 'boyfriend' ? 0.94 : 1.1;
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
        onError: triggerOnce
      }).then(ok => {
        if (!ok) triggerOnce();
      });
      return;
    }
    fallbackSpeak();
  }, [stopListening, stopSpeaking, currentGenderMode]);
  const sendCallUtterance = useCallback(async rawText => {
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
      onState: st => {
        if (!activeCallRef.current) return;
        setSpeechAvailable(true);
        setCallPhase(st === 'processing' ? 'thinking' : 'listening');
      },
      onMicLevel: lvl => {
        if (activeCallRef.current) setMicLevel(lvl);
      },
      onPartial: partial => {
        if (partial && activeCallRef.current) {
          setLiveTranscript(partial);
          setSpeechStatusMsg('');
        }
      },
      onResult: finalText => {
        captureStopRef.current = null;
        if (finalText && activeCallRef.current) {
          sendCallUtterance(finalText);
        }
      },
      onPermission: granted => {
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
      onError: kind => {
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
        const maxRetries = kind === 'busy' ? 2 : 3;
        if (emptyRetryCountRef.current < maxRetries) {
          emptyRetryCountRef.current += 1;
          const delay = kind === 'busy' ? 750 : 600;
          listenRetryTimerRef.current = setTimeout(() => {
            if (activeCallRef.current && callStatusRef.current === 'Connected' && !isMutedRef.current && !busyTurnRef.current) {
              startListeningRef.current && startListeningRef.current();
            }
          }, delay);
          return;
        }
        setCallPhase('paused');
        setSpeechStatusMsg(kind === 'busy' ? 'Microphone was busy — tap the orb to resume speaking.' : 'Paused after silence — tap the orb when ready to speak.');
      }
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
    try {
      if (window.SofiaAndroid && typeof window.SofiaAndroid.ensureMicPermission === 'function') {
        window.SofiaAndroid.ensureMicPermission();
      }
    } catch (e) {}
    if (kind === 'Video') {
      startCallVideo();
    }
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
      durationIntervalRef.current = setInterval(() => setCallTime(p => p + 1), 1000);
      const greeting = currentGenderMode === 'boyfriend' ? `Heyy! Good hearing your voice—din kaisa ja raha hai?` : `Heyy! Finally called me? Miss kar rahi thi tumhari aawaz.`;
      speakCallText(greeting);
    }, 1800);
  }, [currentGenderMode, speakCallText, startCallVideo, stopRingAudio]);
  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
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
    setSpeakerOn(prev => {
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
  useEffect(() => {
    if (!activeCall) return;
    const onKey = e => {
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
    sendCallUtterance
  };
};
const Icon = ({
  name,
  className = 'w-5 h-5 shrink-0'
}) => {
  const paths = {
    heart: React.createElement("path", {
      d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    }),
    user: React.createElement(React.Fragment, null, React.createElement("circle", {
      cx: "12",
      cy: "8",
      r: "4"
    }), React.createElement("path", {
      d: "M4 20a8 8 0 0 1 16 0"
    })),
    flame: React.createElement("path", {
      d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"
    }),
    shieldHeart: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"
    }), React.createElement("path", {
      d: "M12 13.5c-1.8-1.3-3-2.5-3-4a1.8 1.8 0 0 1 3-1.3 1.8 1.8 0 0 1 3 1.3c0 1.5-1.2 2.7-3 4Z"
    })),
    star: React.createElement("polygon", {
      points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
    }),
    cloudRain: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"
    }), React.createElement("path", {
      d: "M16 14v6M8 14v6M12 16v6"
    })),
    message: React.createElement("path", {
      d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
    }),
    phone: React.createElement("path", {
      d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
    }),
    send: React.createElement("path", {
      d: "m22 2-7 20-4-9-9-4Z"
    }),
    mic: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"
    }), React.createElement("path", {
      d: "M19 10v1a7 7 0 0 1-14 0v-1"
    }), React.createElement("line", {
      x1: "12",
      x2: "12",
      y1: "19",
      y2: "22"
    })),
    image: React.createElement(React.Fragment, null, React.createElement("rect", {
      width: "18",
      height: "18",
      x: "3",
      y: "3",
      rx: "2",
      ry: "2"
    }), React.createElement("circle", {
      cx: "9",
      cy: "9",
      r: "2"
    }), React.createElement("path", {
      d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
    })),
    camera: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"
    }), React.createElement("circle", {
      cx: "12",
      cy: "13",
      r: "3"
    })),
    gift: React.createElement(React.Fragment, null, React.createElement("rect", {
      x: "3",
      y: "8",
      width: "18",
      height: "4",
      rx: "1"
    }), React.createElement("path", {
      d: "M12 8v13"
    }), React.createElement("path", {
      d: "M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"
    }), React.createElement("path", {
      d: "M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"
    })),
    smile: React.createElement(React.Fragment, null, React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "10"
    }), React.createElement("path", {
      d: "M8 14s1.5 2 4 2 4-2 4-2"
    }), React.createElement("line", {
      x1: "9",
      x2: "9.01",
      y1: "9",
      y2: "9"
    }), React.createElement("line", {
      x1: "15",
      x2: "15.01",
      y1: "9",
      y2: "9"
    })),
    moon: React.createElement("path", {
      d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"
    }),
    sun: React.createElement(React.Fragment, null, React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "4"
    }), React.createElement("path", {
      d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
    })),
    menu: React.createElement(React.Fragment, null, React.createElement("line", {
      x1: "4",
      y1: "6",
      x2: "20",
      y2: "6"
    }), React.createElement("line", {
      x1: "4",
      y1: "12",
      x2: "20",
      y2: "12"
    }), React.createElement("line", {
      x1: "4",
      y1: "18",
      x2: "20",
      y2: "18"
    })),
    x: React.createElement("path", {
      d: "M18 6 6 18M6 6l12 12"
    }),
    settings: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
    }), React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "3"
    })),
    plus: React.createElement("path", {
      d: "M5 12h14M12 5v14"
    }),
    rotateCcw: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"
    }), React.createElement("path", {
      d: "M3 3v5h5"
    })),
    play: React.createElement("path", {
      d: "m5 3 14 9-14 9V3z"
    }),
    pause: React.createElement("path", {
      d: "M6 19h4V5H6v14zm8-14v14h4V5h-4z"
    }),
    sparkles: React.createElement("path", {
      d: "m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"
    }),
    chevronDown: React.createElement("path", {
      d: "m6 9 6 6 6-6"
    }),
    check: React.createElement("path", {
      d: "M20 6 9 17l-5-5"
    }),
    sliders: React.createElement(React.Fragment, null, React.createElement("line", {
      x1: "4",
      x2: "4",
      y1: "21",
      y2: "14"
    }), React.createElement("line", {
      x1: "4",
      x2: "4",
      y1: "10",
      y2: "3"
    }), React.createElement("line", {
      x1: "12",
      x2: "12",
      y1: "21",
      y2: "12"
    }), React.createElement("line", {
      x1: "12",
      x2: "12",
      y1: "8",
      y2: "3"
    }), React.createElement("line", {
      x1: "20",
      x2: "20",
      y1: "21",
      y2: "16"
    }), React.createElement("line", {
      x1: "20",
      x2: "20",
      y1: "12",
      y2: "3"
    }), React.createElement("line", {
      x1: "2",
      x2: "6",
      y1: "14",
      y2: "14"
    }), React.createElement("line", {
      x1: "10",
      x2: "14",
      y1: "8",
      y2: "8"
    }), React.createElement("line", {
      x1: "18",
      x2: "22",
      y1: "16",
      y2: "16"
    })),
    download: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
    }), React.createElement("polyline", {
      points: "7 10 12 15 17 10"
    }), React.createElement("line", {
      x1: "12",
      x2: "12",
      y1: "15",
      y2: "3"
    })),
    cpu: React.createElement(React.Fragment, null, React.createElement("rect", {
      width: "16",
      height: "16",
      x: "4",
      y: "4",
      rx: "2"
    }), React.createElement("rect", {
      width: "6",
      height: "6",
      x: "9",
      y: "9",
      rx: "1"
    }), React.createElement("path", {
      d: "M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"
    })),
    trash: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M3 6h18"
    }), React.createElement("path", {
      d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"
    }), React.createElement("path", {
      d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"
    })),
    video: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "m22 8-6 4 6 4V8Z"
    }), React.createElement("rect", {
      width: "14",
      height: "12",
      x: "2",
      y: "6",
      rx: "2",
      ry: "2"
    })),
    videoOff: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M10.66 6H14a2 2 0 0 1 2 2v2.34l1 1L22 8v8"
    }), React.createElement("path", {
      d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2l10 10Z"
    }), React.createElement("line", {
      x1: "2",
      x2: "22",
      y1: "2",
      y2: "22"
    })),
    micOff: React.createElement(React.Fragment, null, React.createElement("line", {
      x1: "2",
      x2: "22",
      y1: "2",
      y2: "22"
    }), React.createElement("path", {
      d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"
    }), React.createElement("path", {
      d: "M5 10v2a7 7 0 0 0 12 5"
    }), React.createElement("path", {
      d: "M15 9.34V5a3 3 0 0 0-5.68-1.33"
    }), React.createElement("path", {
      d: "M9 9v3a3 3 0 0 0 5.12 2.12"
    }), React.createElement("line", {
      x1: "12",
      x2: "12",
      y1: "19",
      y2: "22"
    })),
    volume2: React.createElement(React.Fragment, null, React.createElement("polygon", {
      points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"
    }), React.createElement("path", {
      d: "M15.54 8.46a5 5 0 0 1 0 7.07"
    }), React.createElement("path", {
      d: "M19.07 4.93a10 10 0 0 1 0 14.14"
    })),
    volumeX: React.createElement(React.Fragment, null, React.createElement("polygon", {
      points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5"
    }), React.createElement("line", {
      x1: "22",
      x2: "16",
      y1: "9",
      y2: "15"
    }), React.createElement("line", {
      x1: "16",
      x2: "22",
      y1: "9",
      y2: "15"
    })),
    phoneOff: React.createElement(React.Fragment, null, React.createElement("path", {
      d: "M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67"
    }), React.createElement("path", {
      d: "M2 2l20 20"
    }), React.createElement("path", {
      d: "M4.76 4.76A2 2 0 0 0 2 6.53v3a2 2 0 0 0 1.72 2 12.84 12.84 0 0 1 2.81.7 2 2 0 0 1 1.45 1.97"
    }))
  };
  const svgContent = paths[name];
  if (!svgContent) return null;
  return React.createElement("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: className,
    "aria-hidden": "true"
  }, svgContent);
};
const ModalDialog = ({
  isOpen,
  onClose,
  titleId,
  maxWidth = 'max-w-md',
  children
}) => {
  const panelRef = useRef(null);
  const openerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement;
    const panel = panelRef.current;
    const getFocusable = () => {
      if (!panel) return [];
      return Array.from(panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    };
    const timer = setTimeout(() => {
      if (panel && typeof panel.focus === 'function') {
        panel.focus();
      }
    }, 10);
    const handleKeyDown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      if (openerRef.current && typeof openerRef.current.focus === 'function') {
        openerRef.current.focus();
      }
    };
  }, [isOpen]);
  if (!isOpen) return null;
  return React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in",
    style: {
      backgroundColor: 'var(--color-scrim)',
      backdropFilter: 'blur(6px)'
    },
    onClick: onClose
  }, React.createElement("div", {
    ref: panelRef,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": titleId,
    tabIndex: -1,
    className: `surface-modal w-full ${maxWidth} rounded-t-3xl sm:rounded-3xl p-5 flex flex-col modal-max-h animate-modal-in`,
    style: {
      paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))'
    },
    onClick: e => e.stopPropagation()
  }, children));
};
const WaveformMessage = memo(({
  duration,
  sender = 'ai'
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef(null);
  const bars = useMemo(() => Array.from({
    length: 22
  }, (_, i) => ({
    id: i,
    h: 24 + i * 37 % 66
  })), []);
  const seconds = useMemo(() => {
    const parts = (duration || '0:04').split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }, [duration]);
  const synthChime = playing => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(playing ? 440 : 330, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(playing ? 880 : 220, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  };
  useEffect(() => () => {
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
      audioCtxRef.current = null;
    }
  }, []);
  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      setIsPlaying(false);
      synthChime(false);
    }, seconds * 1000);
    return () => clearTimeout(t);
  }, [isPlaying, seconds]);
  return React.createElement("div", {
    className: "flex items-center gap-2.5 py-1 px-1.5 rounded-xl bg-black/5 dark:bg-white/10 max-w-[250px]"
  }, React.createElement("button", {
    type: "button",
    onClick: () => {
      const next = !isPlaying;
      setIsPlaying(next);
      synthChime(next);
    },
    "aria-label": isPlaying ? 'Pause voice note' : 'Play voice note',
    className: `touch-target rounded-full flex items-center justify-center btn-press ${sender === 'ai' ? 'bg-pastelPink-500 text-white dark:bg-plum-500' : 'bg-white text-pastelPink-600'}`
  }, React.createElement(Icon, {
    name: isPlaying ? 'pause' : 'play',
    className: "w-4 h-4 fill-current"
  })), React.createElement("div", {
    className: "flex items-end gap-[2px] h-7 flex-1",
    "aria-hidden": "true"
  }, bars.map(b => React.createElement("div", {
    key: b.id,
    className: `w-[2.5px] rounded-full transition-all ${sender === 'ai' ? 'bg-pastelPink-500 dark:bg-plum-300' : 'bg-white/90'} ${isPlaying ? 'waveform-bar-active' : ''}`,
    style: {
      height: `${b.h}%`,
      animationDelay: `${b.id * 0.04}s`,
      transformOrigin: 'bottom'
    }
  }))), React.createElement("span", {
    className: "text-xs font-mono opacity-90 pr-1"
  }, duration));
});
const ChatMessageBubble = memo(({
  msg,
  isConsecutive,
  companionAvatar,
  companionName,
  userName,
  onOpenLightbox
}) => {
  const isAI = msg.role === 'ai';
  const timeLabel = useMemo(() => new Date(msg.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  }), [msg.timestamp]);
  return React.createElement("div", {
    className: `flex gap-2.5 max-w-[88%] sm:max-w-[74%] animate-fade-in ${isAI ? 'self-start' : 'self-end ml-auto flex-row-reverse'} ${isConsecutive ? 'mt-1' : 'mt-3.5'}`
  }, isAI && React.createElement("div", {
    className: "w-8 h-8 rounded-full overflow-hidden shrink-0 border border-pastelPink-200 dark:border-plum-700"
  }, !isConsecutive ? React.createElement("img", {
    src: companionAvatar,
    alt: companionName,
    className: "w-full h-full object-cover"
  }) : React.createElement("div", {
    className: "w-full h-full"
  })), React.createElement("div", {
    className: "flex flex-col min-w-0 max-w-full"
  }, !isConsecutive && React.createElement("span", {
    className: `text-xs font-medium mb-1 px-1 ${isAI ? 'self-start' : 'self-end'}`,
    style: {
      color: 'var(--color-text-muted)'
    }
  }, isAI ? companionName : userName || 'You'), React.createElement("div", {
    className: `px-3.5 py-2.5 text-[15px] leading-relaxed ${isAI ? 'bubble-ai rounded-2xl rounded-tl-sm' : 'bubble-user rounded-2xl rounded-tr-sm'}`
  }, msg.type === 'text' && (() => {
    const txt = msg.text || '';
    if (isAI && txt.startsWith('[Thinking:') && txt.includes('\n\n')) {
      const splitIdx = txt.indexOf('\n\n');
      const thoughtBody = txt.slice(10, splitIdx).replace(/\]\s*$/, '').trim();
      const visibleReply = txt.slice(splitIdx + 2).trim();
      return React.createElement("div", {
        className: "space-y-1.5"
      }, React.createElement("details", {
        className: "text-xs opacity-75"
      }, React.createElement("summary", {
        className: "cursor-pointer font-semibold select-none"
      }, companionName ? `${companionName}'s thought` : 'Thought'), React.createElement("p", {
        className: "mt-1 pl-2 border-l-2 border-pastelPink-300 dark:border-plum-600 italic break-words"
      }, thoughtBody)), React.createElement("p", {
        className: "break-words whitespace-pre-wrap"
      }, visibleReply));
    }
    return React.createElement("p", {
      className: "break-words whitespace-pre-wrap"
    }, txt, txt === '' && React.createElement("span", {
      className: "typing-cursor",
      "aria-hidden": "true"
    }));
  })(), msg.type === 'image' && React.createElement("div", {
    className: "space-y-2"
  }, React.createElement("button", {
    type: "button",
    onClick: () => onOpenLightbox(msg.mediaUrl),
    className: "block rounded-xl overflow-hidden shadow-sm focus-visible:ring-2",
    "aria-label": "Enlarge shared photo"
  }, React.createElement("img", {
    src: msg.mediaUrl,
    alt: "Shared photo",
    className: "w-52 h-36 object-cover"
  })), msg.text && React.createElement("p", {
    className: "text-sm"
  }, msg.text)), msg.type === 'voice' && React.createElement("div", {
    className: "space-y-1.5"
  }, React.createElement(WaveformMessage, {
    duration: msg.duration || '0:05',
    sender: msg.role
  }), msg.text && React.createElement("p", {
    className: "text-xs opacity-90"
  }, msg.text))), React.createElement("span", {
    className: `text-[11px] mt-1 px-1 ${isAI ? 'self-start' : 'self-end'}`,
    style: {
      color: 'var(--color-text-muted)'
    }
  }, timeLabel)));
});
const QuickStarters = memo(({
  providerName,
  onSelect
}) => React.createElement("div", {
  className: "mt-4 max-w-xl mx-auto p-4 rounded-2xl surface-card space-y-3"
}, React.createElement("div", {
  className: "flex items-center justify-between gap-2"
}, React.createElement("p", {
  className: "text-xs font-bold uppercase tracking-wider text-pastelPink-600 dark:text-plum-300"
}, "Start Talking"), React.createElement("span", {
  className: "text-xs font-medium whitespace-nowrap",
  style: {
    color: 'var(--color-text-muted)'
  }
}, providerName)), React.createElement("div", {
  className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5"
}, SUGGESTED_PROMPTS.map(p => React.createElement("button", {
  key: p.id,
  type: "button",
  onClick: () => onSelect(p.text),
  className: "text-left p-3 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-cream-50 dark:bg-plum-900/60 hover:border-pastelPink-500 dark:hover:border-plum-400 btn-press min-h-[56px]"
}, React.createElement("p", {
  className: "text-xs font-bold text-pastelPink-600 dark:text-plum-200"
}, p.title), React.createElement("p", {
  className: "text-xs mt-0.5 truncate",
  style: {
    color: 'var(--color-text-secondary)'
  }
}, p.text))))));
const TopAppBar = memo(({
  sidebarOpen,
  onOpenSidebar,
  companionAvatar,
  companionName,
  currentMod,
  providerName,
  isTyping,
  ferResult,
  moodLabel,
  onOpenFer,
  onOpenGift,
  onStartCall,
  onOpenSettings
}) => React.createElement("header", {
  className: "glass-panel border-b px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 shrink-0"
}, React.createElement("div", {
  className: "flex items-center gap-2.5 min-w-0"
}, React.createElement("button", {
  type: "button",
  onClick: onOpenSidebar,
  className: "lg:hidden touch-target flex items-center justify-center rounded-xl hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 text-pastelPink-600 dark:text-plum-200 btn-press",
  "aria-label": "Open menu",
  "aria-expanded": sidebarOpen
}, React.createElement(Icon, {
  name: "menu",
  className: "w-5 h-5"
})), React.createElement("div", {
  className: "relative shrink-0"
}, React.createElement("div", {
  className: "w-10 h-10 rounded-full overflow-hidden border-2 border-pastelPink-300 dark:border-plum-500"
}, React.createElement("img", {
  src: companionAvatar,
  alt: companionName,
  className: "w-full h-full object-cover"
})), React.createElement("span", {
  className: "absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-plum-950",
  "aria-hidden": "true"
})), React.createElement("div", {
  className: "min-w-0"
}, React.createElement("div", {
  className: "flex items-center gap-2 min-w-0"
}, React.createElement("h1", {
  className: "font-heading font-bold text-base truncate text-slate-900 dark:text-white"
}, companionName), React.createElement("span", {
  className: "shrink-0 whitespace-nowrap text-[11px] bg-pastelPink-100 dark:bg-plum-800 text-pastelPink-700 dark:text-plum-100 px-2 py-0.5 rounded-full font-semibold capitalize"
}, currentMod)), React.createElement("p", {
  className: "text-xs truncate",
  style: {
    color: 'var(--color-text-muted)'
  }
}, isTyping ? 'Typing...' : ferResult ? `Reading your mood: ${ferResult.emotion} · ${providerName}` : `${moodLabel} · ${providerName}`))), React.createElement("div", {
  className: "flex items-center gap-1 shrink-0"
}, React.createElement("button", {
  type: "button",
  onClick: onOpenFer,
  className: "relative touch-target flex items-center justify-center rounded-xl text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Facial emotion scanner"
}, React.createElement(Icon, {
  name: "camera",
  className: "w-5 h-5"
}), ferResult && React.createElement("span", {
  className: "absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-500",
  "aria-hidden": "true"
})), React.createElement("button", {
  type: "button",
  onClick: onOpenGift,
  className: "touch-target flex items-center justify-center rounded-xl text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Send virtual gift"
}, React.createElement(Icon, {
  name: "gift",
  className: "w-5 h-5"
})), React.createElement("button", {
  type: "button",
  onClick: () => onStartCall('Voice'),
  className: "touch-target flex items-center justify-center rounded-xl text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Start voice call"
}, React.createElement(Icon, {
  name: "phone",
  className: "w-5 h-5"
})), React.createElement("button", {
  type: "button",
  onClick: () => onStartCall('Video'),
  className: "flex touch-target items-center justify-center rounded-xl text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Start video call"
}, React.createElement(Icon, {
  name: "video",
  className: "w-5 h-5"
})), React.createElement("button", {
  type: "button",
  onClick: onOpenSettings,
  className: "touch-target flex items-center justify-center rounded-xl text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Open API and app settings"
}, React.createElement(Icon, {
  name: "settings",
  className: "w-5 h-5"
})))));
const SidebarPanel = memo(({
  sidebarOpen,
  onCloseSidebar,
  mode,
  lastActiveModeLabel,
  companionAvatar,
  companionName,
  companionBio,
  currentGenderMode,
  onChangeGender,
  currentMod,
  onChangeMod,
  moodVal,
  onChangeMood,
  ferResult,
  intimacyInfo,
  intimacyProgress,
  localState,
  memories,
  onAddMemory,
  onRemoveMemory,
  ttsEnabled,
  onToggleTts,
  responseStyle,
  onChangeStyle,
  theme,
  onToggleTheme,
  onOpenEditProfile,
  onOpenFer,
  onOpenSettings,
  onOpenTinyAi,
  tinyAiStatus,
  onOpenTinyTts,
  tinyTtsStatus,
  onReset
}) => {
  const [tab, setTab] = useState('vibe');
  const [memInput, setMemInput] = useState('');
  const handleAdd = () => {
    const clean = memInput.trim();
    if (!clean) return;
    onAddMemory(clean);
    setMemInput('');
  };
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return React.createElement("aside", {
    "aria-label": "Partner panel",
    "aria-hidden": !sidebarOpen && !isDesktop,
    className: `fixed lg:static inset-y-0 left-0 w-[86vw] max-w-[336px] lg:w-[328px] z-40 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none lg:pointer-events-auto'} lg:translate-x-0 transition-transform duration-200 ease-out glass-panel border-r flex flex-col h-full`,
    style: {
      paddingTop: 'env(safe-area-inset-top, 0px)',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)'
    }
  }, React.createElement("div", {
    className: "px-4 py-3 border-b border-pastelPink-200/40 dark:border-plum-800 flex items-center justify-between gap-2 shrink-0"
  }, React.createElement("div", {
    className: "flex items-center gap-2.5 min-w-0"
  }, React.createElement("div", {
    className: "w-9 h-9 rounded-full overflow-hidden border-2 border-pastelPink-500 dark:border-plum-400 shrink-0 shadow-sm"
  }, React.createElement("img", {
    src: companionAvatar || 'sofia_avatar.jpg',
    alt: `${companionName} app icon`,
    onError: e => {
      e.currentTarget.src = 'sofia_avatar.jpg';
    },
    className: "w-full h-full object-cover"
  })), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("span", {
    className: "font-heading font-bold text-base truncate block leading-tight text-slate-900 dark:text-white"
  }, companionName), React.createElement("span", {
    className: "text-xs block truncate",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, lastActiveModeLabel && lastActiveModeLabel !== 'Ready' ? lastActiveModeLabel : mode === 'backend' ? 'Local Server' : mode === 'tiny_local' ? 'On-Device Tiny AI' : mode === 'direct' ? 'Direct Cloud' : 'Offline Rules'))), React.createElement("button", {
    type: "button",
    onClick: onCloseSidebar,
    className: "lg:hidden touch-target flex items-center justify-center rounded-xl hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 text-pastelPink-600 dark:text-plum-200 btn-press",
    "aria-label": "Close menu"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "px-4 py-3 border-b border-pastelPink-200/30 dark:border-plum-800/80 shrink-0"
  }, React.createElement("div", {
    className: "flex items-center justify-between text-xs mb-1.5"
  }, React.createElement("span", {
    className: "font-semibold text-pastelPink-700 dark:text-plum-200"
  }, "Lv.", localState.level, " \xB7 ", intimacyInfo.name), React.createElement("span", {
    className: "font-medium",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, localState.affection, " pts")), React.createElement("div", {
    className: "w-full h-2 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden"
  }, React.createElement("div", {
    className: `h-full bg-gradient-to-r ${intimacyInfo.color} transition-all duration-300`,
    style: {
      width: `${Math.max(4, intimacyProgress)}%`
    }
  }))), React.createElement("div", {
    className: "px-4 pt-3 shrink-0"
  }, React.createElement("div", {
    role: "tablist",
    "aria-label": "Sidebar sections",
    className: "grid grid-cols-3 gap-1 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl"
  }, [{
    id: 'vibe',
    label: 'Vibe'
  }, {
    id: 'bond',
    label: 'Memories'
  }, {
    id: 'prefs',
    label: 'Prefs'
  }].map(t => React.createElement("button", {
    key: t.id,
    type: "button",
    role: "tab",
    "aria-selected": tab === t.id,
    onClick: () => setTab(t.id),
    className: `min-h-[40px] rounded-lg text-xs font-semibold btn-press ${tab === t.id ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'}`
  }, t.label)))), React.createElement("div", {
    className: "flex-1 overflow-y-auto overscroll-contain p-4 space-y-4"
  }, tab === 'vibe' && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "surface-card rounded-2xl p-4 flex flex-col items-center text-center"
  }, React.createElement("div", {
    className: "w-20 h-20 rounded-full overflow-hidden border-2 border-pastelPink-400 dark:border-plum-400 shadow-sm"
  }, React.createElement("img", {
    src: companionAvatar,
    alt: companionName,
    className: "w-full h-full object-cover"
  })), React.createElement("h2", {
    className: "font-heading font-bold text-lg mt-2.5 text-slate-900 dark:text-white"
  }, companionName), companionBio && React.createElement("p", {
    className: "text-xs mt-1 leading-relaxed",
    style: {
      color: 'var(--color-text-secondary)'
    }
  }, companionBio), ferResult && React.createElement("div", {
    className: "mt-2.5 w-full rounded-xl bg-pastelPink-50 dark:bg-plum-900/70 border border-pastelPink-200 dark:border-plum-700 px-3 py-1.5 text-xs font-semibold text-pastelPink-700 dark:text-plum-200"
  }, "FER Scan: ", ferResult.emotion, " (", Math.round(ferResult.confidence * 100), "%)"), React.createElement("div", {
    className: "flex gap-2 mt-3.5 w-full"
  }, React.createElement("button", {
    type: "button",
    onClick: onOpenEditProfile,
    className: "flex-1 min-h-[44px] text-xs font-semibold text-pastelPink-700 dark:text-plum-100 border border-pastelPink-300 dark:border-plum-600 rounded-xl px-3 hover:bg-pastelPink-50 dark:hover:bg-plum-800/60 btn-press"
  }, "Edit Profile"), React.createElement("button", {
    type: "button",
    onClick: onOpenFer,
    className: "flex-1 min-h-[44px] text-xs font-semibold bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 dark:hover:bg-plum-500 text-white rounded-xl px-3 flex items-center justify-center gap-1.5 btn-press"
  }, React.createElement(Icon, {
    name: "camera",
    className: "w-4 h-4"
  }), React.createElement("span", null, "Mood Scan")))), React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-2.5"
  }, React.createElement("span", {
    className: "font-heading font-semibold text-sm text-slate-900 dark:text-white block"
  }, currentGenderMode === 'girlfriend' ? 'Her Current Mood' : 'His Current Mood'), React.createElement("div", {
    className: "grid grid-cols-2 gap-2"
  }, MOOD_STATES.map((m, idx) => React.createElement("button", {
    key: m.label,
    type: "button",
    onClick: () => onChangeMood(idx),
    "aria-pressed": moodVal === idx,
    className: `min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 btn-press ${moodVal === idx ? 'border-pastelPink-500 bg-pastelPink-50 dark:bg-plum-700 text-pastelPink-700 dark:text-white' : 'border-pastelPink-200/70 dark:border-plum-800 text-slate-700 dark:text-plum-200'}`
  }, React.createElement(Icon, {
    name: m.icon,
    className: "w-4 h-4"
  }), React.createElement("span", {
    className: "truncate"
  }, m.label))))), React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-3"
  }, React.createElement("span", {
    className: "font-heading font-semibold text-sm text-slate-900 dark:text-white block"
  }, "Personality"), React.createElement("div", {
    className: "grid grid-cols-2 gap-1.5 bg-cream-200/70 dark:bg-plum-900 p-1 rounded-xl"
  }, [{
    id: 'girlfriend',
    label: 'Girlfriend'
  }, {
    id: 'boyfriend',
    label: 'Boyfriend'
  }].map(g => React.createElement("button", {
    key: g.id,
    type: "button",
    onClick: () => onChangeGender(g.id),
    "aria-pressed": currentGenderMode === g.id,
    className: `min-h-[42px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 btn-press ${currentGenderMode === g.id ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'}`
  }, React.createElement(Icon, {
    name: g.id === 'girlfriend' ? 'heart' : 'user',
    className: "w-3.5 h-3.5"
  }), React.createElement("span", null, g.label)))), React.createElement("div", {
    className: "grid grid-cols-3 gap-2"
  }, MOD_DEFINITIONS.map(m => React.createElement("button", {
    key: m.key,
    type: "button",
    onClick: () => onChangeMod(m.key),
    "aria-pressed": currentMod === m.key,
    className: `min-h-[54px] px-2 py-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 btn-press ${currentMod === m.key ? 'border-pastelPink-500 bg-pastelPink-50 dark:bg-plum-700 text-pastelPink-700 dark:text-white' : 'border-pastelPink-200/70 dark:border-plum-800 text-slate-700 dark:text-plum-200'}`
  }, React.createElement(Icon, {
    name: m.icon,
    className: "w-4 h-4"
  }), React.createElement("span", {
    className: "truncate max-w-full"
  }, m.name)))))), tab === 'bond' && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-3"
  }, React.createElement("div", {
    className: "grid grid-cols-3 gap-2 text-center"
  }, React.createElement("div", {
    className: "rounded-xl bg-cream-200/60 dark:bg-plum-900 p-2.5"
  }, React.createElement("div", {
    className: "text-base font-bold text-slate-900 dark:text-white"
  }, localState.level), React.createElement("div", {
    className: "text-[11px]",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Level")), React.createElement("div", {
    className: "rounded-xl bg-cream-200/60 dark:bg-plum-900 p-2.5"
  }, React.createElement("div", {
    className: "text-base font-bold text-slate-900 dark:text-white"
  }, localState.streak, "d"), React.createElement("div", {
    className: "text-[11px]",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Streak")), React.createElement("div", {
    className: "rounded-xl bg-cream-200/60 dark:bg-plum-900 p-2.5"
  }, React.createElement("div", {
    className: "text-base font-bold text-slate-900 dark:text-white"
  }, localState.messagesCount), React.createElement("div", {
    className: "text-[11px]",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Texts"))), React.createElement("div", null, React.createElement("div", {
    className: "flex justify-between text-xs mb-1",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, React.createElement("span", null, "Next level XP"), React.createElement("span", null, localState.xp, "%")), React.createElement("div", {
    className: "w-full h-2 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden"
  }, React.createElement("div", {
    className: "h-full bg-pastelPink-500 dark:bg-plum-400 transition-all",
    style: {
      width: `${localState.xp}%`
    }
  })))), React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-3"
  }, React.createElement("span", {
    className: "font-heading font-semibold text-sm text-slate-900 dark:text-white block"
  }, "Remembered Details"), React.createElement("div", {
    className: "flex gap-2"
  }, React.createElement("input", {
    type: "text",
    value: memInput,
    onChange: e => setMemInput(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter') handleAdd();
    },
    placeholder: "Add detail (e.g. Loves momos)",
    "aria-label": "New memory note",
    className: "flex-1 text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
  }), React.createElement("button", {
    type: "button",
    onClick: handleAdd,
    className: "touch-target px-3.5 rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-semibold btn-press"
  }, "Add")), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, memories.map(tag => React.createElement("span", {
    key: tag,
    className: "inline-flex items-center gap-1.5 text-xs bg-pastelPink-50 dark:bg-plum-900 border border-pastelPink-200 dark:border-plum-700 text-pastelPink-700 dark:text-plum-100 pl-3 pr-1.5 py-1 rounded-full max-w-full"
  }, React.createElement("span", {
    className: "truncate"
  }, tag), React.createElement("button", {
    type: "button",
    onClick: () => onRemoveMemory(tag),
    "aria-label": `Remove ${tag}`,
    className: "w-6 h-6 shrink-0 rounded-full flex items-center justify-center hover:bg-pastelPink-200/70 dark:hover:bg-plum-700"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-3.5 h-3.5"
  })))))), React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-2.5"
  }, React.createElement("span", {
    className: "font-heading font-semibold text-sm text-slate-900 dark:text-white block"
  }, "Milestones"), localState.achievements.length === 0 ? React.createElement("p", {
    className: "text-xs",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Send a text to unlock your first milestone.") : React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, localState.achievements.map(k => {
    const meta = ACHIEVEMENT_META[k] || {
      title: k,
      icon: 'star'
    };
    return React.createElement("span", {
      key: k,
      className: "inline-flex items-center gap-1.5 text-xs bg-purple-100 dark:bg-plum-800 text-purple-900 dark:text-plum-100 px-2.5 py-1 rounded-lg font-medium whitespace-nowrap"
    }, React.createElement(Icon, {
      name: meta.icon,
      className: "w-3.5 h-3.5"
    }), React.createElement("span", null, meta.title));
  })))), tab === 'prefs' && React.createElement("div", {
    className: "surface-card rounded-2xl p-4 space-y-4"
  }, React.createElement("div", {
    className: "flex items-center justify-between gap-3"
  }, React.createElement("div", null, React.createElement("div", {
    className: "text-xs font-semibold text-slate-900 dark:text-white"
  }, "Speak Replies (TTS)"), React.createElement("div", {
    className: "text-[11px]",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Read texts aloud automatically")), React.createElement("button", {
    type: "button",
    role: "switch",
    "aria-checked": ttsEnabled,
    "aria-label": "Speak replies aloud",
    onClick: onToggleTts,
    className: `w-12 h-7 rounded-full p-1 transition-colors ${ttsEnabled ? 'bg-pastelPink-500 dark:bg-plum-500' : 'bg-slate-300 dark:bg-plum-800'}`
  }, React.createElement("div", {
    className: `w-5 h-5 rounded-full bg-white transition-transform ${ttsEnabled ? 'translate-x-5' : 'translate-x-0'}`
  }))), React.createElement("div", {
    className: "flex items-center justify-between gap-3"
  }, React.createElement("span", {
    className: "text-xs font-semibold text-slate-900 dark:text-white"
  }, "Texting Tone"), React.createElement("div", {
    className: "flex gap-1 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl"
  }, ['cozy', 'teasing'].map(s => React.createElement("button", {
    key: s,
    type: "button",
    onClick: () => onChangeStyle(s),
    "aria-pressed": responseStyle === s,
    className: `min-h-[38px] px-3 rounded-lg text-xs font-semibold capitalize btn-press ${responseStyle === s ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'}`
  }, s)))), React.createElement("button", {
    type: "button",
    onClick: onOpenTinyAi,
    className: "w-full min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 dark:hover:bg-plum-500 text-white text-xs font-semibold flex items-center justify-center gap-2 btn-press"
  }, React.createElement(Icon, {
    name: "cpu",
    className: "w-4 h-4"
  }), React.createElement("span", null, tinyAiStatus?.loaded ? `Tiny AI: ${tinyAiStatus.name}` : 'Local Tiny AI (10M–500M)')), React.createElement("button", {
    type: "button",
    onClick: onOpenTinyTts,
    className: "w-full min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-semibold text-pastelPink-700 dark:text-plum-100 flex items-center justify-center gap-2 hover:bg-pastelPink-50 dark:hover:bg-plum-800 btn-press"
  }, React.createElement(Icon, {
    name: "volume2",
    className: "w-4 h-4"
  }), React.createElement("span", null, tinyTtsStatus?.loaded ? `Voice: ${tinyTtsStatus.name}` : 'Offline Voice Models (Tiny TTS)')), React.createElement("button", {
    type: "button",
    onClick: onOpenSettings,
    className: "w-full min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-semibold text-pastelPink-700 dark:text-plum-100 flex items-center justify-center gap-2 hover:bg-pastelPink-50 dark:hover:bg-plum-800 btn-press"
  }, React.createElement(Icon, {
    name: "sliders",
    className: "w-4 h-4"
  }), React.createElement("span", null, "AI Providers & Connection")))), React.createElement("div", {
    className: "p-3 border-t border-pastelPink-200/40 dark:border-plum-800 flex items-center justify-between gap-1 shrink-0"
  }, React.createElement("button", {
    type: "button",
    onClick: onToggleTheme,
    className: "touch-target px-3 rounded-xl flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-plum-100 hover:bg-pastelPink-50 dark:hover:bg-plum-800 btn-press",
    "aria-label": "Switch color theme"
  }, React.createElement(Icon, {
    name: theme === 'light' ? 'moon' : 'sun',
    className: "w-4 h-4"
  }), React.createElement("span", null, theme === 'light' ? 'Dark Mode' : 'Light Mode')), React.createElement("div", {
    className: "flex items-center gap-1"
  }, React.createElement("button", {
    type: "button",
    onClick: onOpenSettings,
    className: "touch-target flex items-center justify-center rounded-xl hover:bg-pastelPink-50 dark:hover:bg-plum-800 text-pastelPink-600 dark:text-plum-200 btn-press",
    "aria-label": "Settings"
  }, React.createElement(Icon, {
    name: "settings",
    className: "w-5 h-5"
  })), React.createElement("button", {
    type: "button",
    onClick: onReset,
    className: "touch-target flex items-center justify-center rounded-xl hover:bg-red-50 dark:hover:bg-plum-800 text-slate-700 dark:text-plum-200 btn-press",
    "aria-label": "Reset conversation"
  }, React.createElement(Icon, {
    name: "rotateCcw",
    className: "w-5 h-5"
  })))));
});
const ChatComposer = memo(({
  companionName,
  companionAvatar,
  inputValue,
  onChangeInput,
  onSend,
  isListening,
  listeningPartial,
  onToggleVoice,
  showEmojiPicker,
  onToggleEmojiPicker,
  onInsertEmoji,
  textareaRef
}) => React.createElement("footer", {
  className: "glass-panel border-t px-2.5 sm:px-4 py-2.5 shrink-0",
  style: {
    paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom, 0px))'
  }
}, isListening && React.createElement("div", {
  role: "status",
  "aria-live": "polite",
  className: "max-w-3xl mx-auto mb-2 px-3 py-1.5 rounded-xl bg-rose-500/15 dark:bg-rose-500/20 border border-rose-400/40 flex items-center justify-between gap-2 text-xs"
}, React.createElement("div", {
  className: "flex items-center gap-2 min-w-0"
}, React.createElement("span", {
  className: "w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0",
  "aria-hidden": "true"
}), React.createElement("span", {
  className: "truncate font-medium text-rose-700 dark:text-rose-200"
}, listeningPartial ? `Hearing: "${listeningPartial}"` : 'Listening... speak naturally')), React.createElement("button", {
  type: "button",
  onClick: onToggleVoice,
  className: "text-[11px] font-bold text-rose-700 dark:text-rose-200 underline shrink-0"
}, "Stop")), React.createElement("div", {
  className: "flex items-end gap-1.5 sm:gap-2 max-w-3xl mx-auto"
}, React.createElement("button", {
  type: "button",
  onClick: onToggleVoice,
  "aria-pressed": isListening,
  "aria-label": isListening ? 'Stop voice listening' : 'Speak a message',
  className: `touch-target flex items-center justify-center rounded-full btn-press ${isListening ? 'bg-rose-500 text-white shadow-sm animate-pulse' : 'text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800'}`
}, React.createElement(Icon, {
  name: "mic",
  className: "w-5 h-5"
})), React.createElement("label", {
  className: "touch-target flex items-center justify-center rounded-full text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press cursor-pointer",
  "aria-label": "Send photo"
}, React.createElement(Icon, {
  name: "image",
  className: "w-5 h-5"
}), React.createElement("input", {
  type: "file",
  accept: "image/*",
  className: "hidden",
  onChange: e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') {
        onSend('Shared a photo', 'image', ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  }
})), React.createElement("div", {
  className: "flex-1 relative flex items-center gap-1 bg-white dark:bg-plum-900 border border-pastelPink-200 dark:border-plum-700 rounded-2xl pl-3.5 pr-1.5 py-1 min-h-[46px]"
}, React.createElement("textarea", {
  ref: textareaRef,
  rows: "1",
  placeholder: `Text ${companionName}...`,
  "aria-label": `Message ${companionName}`,
  value: inputValue,
  onChange: e => onChangeInput(e.target.value),
  onKeyDown: e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  },
  className: "flex-1 bg-transparent border-0 outline-none text-base sm:text-[15px] leading-snug resize-none max-h-32 py-1.5 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-plum-300"
}), React.createElement("button", {
  type: "button",
  onClick: onToggleEmojiPicker,
  "aria-expanded": showEmojiPicker,
  className: "touch-target flex items-center justify-center rounded-full text-pastelPink-600 dark:text-plum-200 hover:bg-pastelPink-50 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Insert emoji"
}, React.createElement(Icon, {
  name: "smile",
  className: "w-5 h-5"
})), showEmojiPicker && React.createElement("div", {
  role: "menu",
  "aria-label": "Emoji picker",
  className: "surface-modal absolute bottom-full right-0 mb-2 p-2.5 w-64 rounded-2xl grid grid-cols-6 gap-1 z-50 animate-modal-in"
}, EMOJI_LIST.map(em => React.createElement("button", {
  key: em,
  type: "button",
  onClick: () => onInsertEmoji(em),
  className: "min-h-[40px] rounded-lg hover:bg-pastelPink-50 dark:hover:bg-plum-800 text-lg btn-press",
  "aria-label": `Emoji ${em}`
}, em)))), React.createElement("button", {
  type: "button",
  onClick: () => onSend(),
  disabled: !inputValue.trim(),
  "aria-label": "Send message",
  className: `touch-target rounded-full flex items-center justify-center shadow-sm btn-press ${inputValue.trim() ? 'bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 dark:hover:bg-plum-400 text-white' : 'bg-cream-200 dark:bg-plum-900 text-pastelPink-700/40 dark:text-plum-400/50 cursor-not-allowed'}`
}, React.createElement(Icon, {
  name: "send",
  className: "w-5 h-5"
})))));
const ToastBanner = ({
  toast,
  onDismiss
}) => {
  if (!toast) return null;
  return React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "fixed top-16 left-1/2 -translate-x-1/2 z-40 surface-modal rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white animate-fade-in max-w-[90vw]"
  }, React.createElement("span", {
    className: "w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0"
  }, React.createElement(Icon, {
    name: "check",
    className: "w-3.5 h-3.5"
  })), React.createElement("span", {
    className: "truncate"
  }, toast), React.createElement("button", {
    type: "button",
    onClick: onDismiss,
    className: "w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 shrink-0",
    "aria-label": "Dismiss notification"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-3.5 h-3.5"
  })));
};
const FerScannerModal = ({
  isOpen,
  onClose,
  companionName,
  cameraActive,
  cameraFacing,
  liveScanActive,
  onToggleLiveScan,
  onToggleFacing,
  ferBusy,
  ferPreviewUrl,
  ferError,
  ferResult,
  videoRef,
  onStartCamera,
  onStopCamera,
  onAnalyze,
  onClearScan,
  onSyncChat
}) => {
  const handleFilePick = e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    onStopCamera();
    const reader = new FileReader();
    reader.onload = ev => {
      if (typeof ev.target?.result === 'string') onAnalyze(ev.target.result, false);
    };
    reader.readAsDataURL(file);
  };
  const box = ferResult && ferResult.box ? ferResult.box : null;
  const mirroredBox = box && cameraFacing === 'user' ? {
    left: `${Math.max(0, 1 - (box.x + box.w)) * 100}%`,
    top: `${box.y * 100}%`,
    width: `${box.w * 100}%`,
    height: `${box.h * 100}%`
  } : box ? {
    left: `${box.x * 100}%`,
    top: `${box.y * 100}%`,
    width: `${box.w * 100}%`,
    height: `${box.h * 100}%`
  } : null;
  return React.createElement(ModalDialog, {
    isOpen: isOpen,
    onClose: onClose,
    titleId: "fer-modal-title",
    maxWidth: "max-w-md"
  }, React.createElement("div", {
    className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
  }, React.createElement("div", null, React.createElement("h2", {
    id: "fer-modal-title",
    className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
  }, "FER-2013 Mood Scan"), React.createElement("p", {
    className: "text-xs",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "On-device face ROI + contrast-enhanced emotion scan")), React.createElement("button", {
    type: "button",
    onClick: onClose,
    className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
    "aria-label": "Close mood scanner"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "space-y-3.5 overflow-y-auto pr-1"
  }, !cameraActive ? React.createElement("div", {
    className: "grid grid-cols-3 gap-2"
  }, React.createElement("button", {
    type: "button",
    onClick: () => onStartCamera(),
    className: "min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 px-2 btn-press"
  }, React.createElement(Icon, {
    name: "camera",
    className: "w-4 h-4 shrink-0"
  }), React.createElement("span", null, "Live Cam")), React.createElement("label", {
    className: "min-h-[44px] rounded-xl border border-emerald-400/70 dark:border-emerald-700 text-emerald-700 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-emerald-100/70 px-2 btn-press"
  }, React.createElement("span", null, "Snap Photo"), React.createElement("input", {
    type: "file",
    accept: "image/*",
    capture: "user",
    className: "hidden",
    onChange: handleFilePick
  })), React.createElement("label", {
    className: "min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-pastelPink-700 dark:text-plum-100 text-xs font-bold flex items-center justify-center cursor-pointer hover:bg-pastelPink-50 dark:hover:bg-plum-800 px-2 btn-press"
  }, React.createElement("span", null, "Gallery"), React.createElement("input", {
    type: "file",
    accept: "image/*",
    className: "hidden",
    onChange: handleFilePick
  }))) : React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-4 gap-2"
  }, React.createElement("button", {
    type: "button",
    onClick: () => onAnalyze(null, true, {
      silent: false
    }),
    disabled: ferBusy,
    className: "col-span-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold btn-press"
  }, ferBusy ? 'Scanning...' : 'Capture & Detect'), React.createElement("button", {
    type: "button",
    onClick: onToggleLiveScan,
    className: `min-h-[44px] rounded-xl text-xs font-bold border btn-press ${liveScanActive ? 'bg-pastelPink-500 text-white border-pastelPink-500' : 'border-pastelPink-300 dark:border-plum-600 text-slate-700 dark:text-plum-100'}`
  }, liveScanActive ? 'Auto: ON' : 'Auto: OFF'), React.createElement("div", {
    className: "flex gap-1.5"
  }, React.createElement("button", {
    type: "button",
    onClick: onToggleFacing,
    className: "flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold btn-press",
    title: "Switch front/back camera"
  }, "Flip"), React.createElement("button", {
    type: "button",
    onClick: onStopCamera,
    className: "flex-1 min-h-[44px] rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-bold btn-press"
  }, "Stop"))), cameraActive && React.createElement("div", {
    className: "relative rounded-2xl overflow-hidden bg-black aspect-square max-h-60 mx-auto border border-pastelPink-200 dark:border-plum-700"
  }, React.createElement("video", {
    ref: videoRef,
    playsInline: true,
    muted: true,
    autoPlay: true,
    className: "w-full h-full object-cover",
    style: {
      transform: cameraFacing === 'user' ? 'scaleX(-1)' : 'none'
    }
  }), mirroredBox && React.createElement("div", {
    className: "pointer-events-none absolute border-2 border-emerald-400 rounded-xl shadow-[0_0_12px_rgba(52,211,153,0.55)] transition-all duration-150",
    style: mirroredBox
  }), ferResult && React.createElement("div", {
    className: "pointer-events-none absolute bottom-2 left-2 right-2 flex items-center justify-between px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-sm text-white text-[11px] font-bold"
  }, React.createElement("span", {
    className: "capitalize"
  }, ferResult.emoji, " ", ferResult.emotion), React.createElement("span", null, Math.round((ferResult.confidence || 0) * 100), "%"))), !cameraActive && ferPreviewUrl && React.createElement("div", {
    className: "flex items-center justify-center gap-3"
  }, React.createElement("div", {
    className: "rounded-2xl overflow-hidden aspect-square w-36 border border-pastelPink-200 dark:border-plum-700"
  }, React.createElement("img", {
    src: ferPreviewUrl,
    alt: "Scanned selfie",
    className: "w-full h-full object-cover"
  })), ferResult && ferResult.faceCropDataUrl && React.createElement("div", {
    className: "flex flex-col items-center gap-1"
  }, React.createElement("div", {
    className: "rounded-xl overflow-hidden w-16 h-16 border-2 border-emerald-400 bg-black"
  }, React.createElement("img", {
    src: ferResult.faceCropDataUrl,
    alt: "Detected face ROI",
    className: "w-full h-full object-cover"
  })), React.createElement("span", {
    className: "text-[10px] font-semibold",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Face ROI"))), ferError && React.createElement("p", {
    role: "alert",
    className: "text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800"
  }, ferError), ferResult && React.createElement("div", {
    className: "space-y-2.5 bg-pastelPink-50/70 dark:bg-plum-900/60 p-3.5 rounded-2xl border border-pastelPink-200 dark:border-plum-700"
  }, React.createElement("div", {
    className: "flex items-center justify-between"
  }, React.createElement("div", {
    className: "flex items-center gap-2"
  }, React.createElement("span", {
    className: "text-lg"
  }, ferResult.emoji || '😊'), React.createElement("div", null, React.createElement("span", {
    className: "text-sm font-bold text-slate-900 dark:text-white capitalize"
  }, ferResult.emotion), ferResult.secondary && ferResult.secondary.confidence > 0.14 && React.createElement("span", {
    className: "ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/70 dark:bg-plum-950/80 text-slate-600 dark:text-plum-200 capitalize"
  }, "+", ferResult.secondary.emotion))), React.createElement("span", {
    className: "text-xs font-mono font-bold text-pastelPink-700 dark:text-plum-200"
  }, Math.round(ferResult.confidence * 100), "% conf")), React.createElement("div", {
    className: "space-y-1.5"
  }, Object.entries(ferResult.probabilities || {}).sort((a, b) => b[1] - a[1]).map(([lbl, prob]) => React.createElement("div", {
    key: lbl,
    className: "flex items-center gap-2 text-xs"
  }, React.createElement("span", {
    className: "w-20 capitalize text-slate-800 dark:text-plum-100"
  }, lbl), React.createElement("div", {
    className: "flex-1 h-2 bg-white dark:bg-plum-950 rounded-full overflow-hidden"
  }, React.createElement("div", {
    className: "h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150",
    style: {
      width: `${Math.round(prob * 100)}%`
    }
  })), React.createElement("span", {
    className: "w-10 text-right font-mono text-[11px]"
  }, Math.round(prob * 100), "%")))), React.createElement("div", {
    className: "flex gap-2"
  }, React.createElement("button", {
    type: "button",
    onClick: onSyncChat,
    className: "flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold btn-press"
  }, "Share Mood with ", companionName), React.createElement("button", {
    type: "button",
    onClick: onClearScan,
    className: "px-3.5 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-slate-700 dark:text-plum-100 btn-press"
  }, "Clear")))));
};
const GiftTrayModal = ({
  isOpen,
  onClose,
  companionName,
  giftNote,
  onChangeGiftNote,
  onSendGift
}) => React.createElement(ModalDialog, {
  isOpen: isOpen,
  onClose: onClose,
  titleId: "gift-modal-title",
  maxWidth: "max-w-md"
}, React.createElement("div", {
  className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
}, React.createElement("h2", {
  id: "gift-modal-title",
  className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
}, "Send a Gift to ", companionName), React.createElement("button", {
  type: "button",
  onClick: onClose,
  className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Close gifts"
}, React.createElement(Icon, {
  name: "x",
  className: "w-5 h-5"
}))), React.createElement("div", {
  className: "space-y-4 overflow-y-auto pr-1"
}, React.createElement("input", {
  type: "text",
  value: giftNote,
  onChange: e => onChangeGiftNote(e.target.value),
  placeholder: "Add an optional sweet note...",
  "aria-label": "Gift note",
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}), React.createElement("div", {
  className: "grid grid-cols-2 sm:grid-cols-3 gap-2"
}, GIFTS.map(g => React.createElement("button", {
  key: g.id,
  type: "button",
  onClick: () => onSendGift(g),
  className: "p-3 rounded-2xl border border-pastelPink-200/80 dark:border-plum-700 bg-cream-50 dark:bg-plum-900/60 hover:border-pastelPink-500 flex flex-col items-center gap-1 min-h-[76px] btn-press"
}, React.createElement("span", {
  className: "text-2xl",
  "aria-hidden": "true"
}, g.emoji), React.createElement("span", {
  className: "text-xs font-bold text-slate-900 dark:text-plum-100"
}, g.label), React.createElement("span", {
  className: "text-[11px] font-medium text-pastelPink-600 dark:text-plum-300"
}, "+", g.points, " pts"))))));
const SettingsModal = ({
  isOpen,
  onClose,
  tempTheme,
  setTempTheme,
  tempMode,
  setTempMode,
  tempBackendUrl,
  setTempBackendUrl,
  tempApiProvider,
  setTempApiProvider,
  tempPollinationsModel,
  setTempPollinationsModel,
  tempGroqKey,
  setTempGroqKey,
  tempGroqModel,
  setTempGroqModel,
  tempOpenrouterKey,
  setTempOpenrouterKey,
  tempOpenrouterModel,
  setTempOpenrouterModel,
  tempOpencodeZenKey,
  setTempOpencodeZenKey,
  tempOpencodeZenModel,
  setTempOpencodeZenModel,
  tempThinkingMode,
  setTempThinkingMode,
  backendProvidersInfo,
  apiTestStatus,
  onTestConnection,
  onOpenTinyAi,
  tinyAiStatus,
  onOpenTinyTts,
  tinyTtsStatus,
  onSave
}) => React.createElement(ModalDialog, {
  isOpen: isOpen,
  onClose: onClose,
  titleId: "settings-modal-title",
  maxWidth: "max-w-lg"
}, React.createElement("div", {
  className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
}, React.createElement("div", null, React.createElement("h2", {
  id: "settings-modal-title",
  className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
}, "Settings & Free AI"), React.createElement("p", {
  className: "text-xs",
  style: {
    color: 'var(--color-text-muted)'
  }
}, "Local Server, Direct Cloud (APK), or Offline Brain")), React.createElement("button", {
  type: "button",
  onClick: onClose,
  className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Close settings"
}, React.createElement(Icon, {
  name: "x",
  className: "w-5 h-5"
}))), React.createElement("div", {
  className: "space-y-4 overflow-y-auto pr-1 flex-1"
}, React.createElement("div", null, React.createElement("span", {
  className: "text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200 block mb-1.5"
}, "Theme"), React.createElement("div", {
  className: "grid grid-cols-2 gap-1.5 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl"
}, ['light', 'dark'].map(t => React.createElement("button", {
  key: t,
  type: "button",
  onClick: () => setTempTheme(t),
  className: `min-h-[42px] rounded-lg text-xs font-bold capitalize btn-press ${tempTheme === t ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'}`
}, t, " Mode")))), React.createElement("div", null, React.createElement("span", {
  className: "text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200 block mb-1.5"
}, "Execution Mode"), React.createElement("div", {
  className: "grid grid-cols-2 gap-1.5 bg-cream-200/80 dark:bg-plum-900 p-1 rounded-xl"
}, [{
  id: 'direct',
  label: 'Direct Cloud'
}, {
  id: 'tiny_local',
  label: 'Tiny AI (10M–500M)'
}, {
  id: 'backend',
  label: 'Local Server'
}, {
  id: 'local',
  label: 'Offline Rules'
}].map(m => React.createElement("button", {
  key: m.id,
  type: "button",
  onClick: () => setTempMode(m.id),
  className: `min-h-[42px] px-2 rounded-lg text-xs font-bold btn-press ${tempMode === m.id ? 'bg-white dark:bg-plum-600 text-pastelPink-600 dark:text-white shadow-sm' : 'text-slate-700 dark:text-plum-200'}`
}, m.label)))), tempMode === 'tiny_local' && React.createElement("div", {
  className: "p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2.5"
}, React.createElement("div", {
  className: "flex items-center justify-between gap-2"
}, React.createElement("div", null, React.createElement("p", {
  className: "text-xs font-bold text-slate-900 dark:text-white"
}, "On-Device Tiny GGUF Engine"), React.createElement("p", {
  className: "text-xs",
  style: {
    color: 'var(--color-text-muted)'
  }
}, tinyAiStatus?.loaded ? `Active: ${tinyAiStatus.name}` : tinyAiStatus?.savedUrl ? 'Cached model available — tap to load' : 'Download a 10M–500M model inside APK'))), React.createElement("button", {
  type: "button",
  onClick: onOpenTinyAi,
  className: "w-full min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold flex items-center justify-center gap-2 btn-press"
}, React.createElement(Icon, {
  name: "download",
  className: "w-4 h-4"
}), React.createElement("span", null, "Open Tiny AI Model Downloader"))), tempMode === 'backend' && React.createElement("div", null, React.createElement("label", {
  htmlFor: "cfg-backend-url",
  className: "text-xs font-semibold text-slate-800 dark:text-plum-100 block mb-1"
}, "FastAPI Server URL"), React.createElement("input", {
  id: "cfg-backend-url",
  type: "url",
  value: tempBackendUrl,
  onChange: e => setTempBackendUrl(e.target.value),
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
})), (tempMode === 'direct' || tempMode === 'backend') && React.createElement("div", {
  className: "space-y-3 p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700"
}, React.createElement("span", {
  className: "text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200 block"
}, "Free API Provider"), React.createElement("div", {
  className: "grid grid-cols-2 gap-1.5"
}, Object.values(FREE_PROVIDERS).map(p => React.createElement("button", {
  key: p.id,
  type: "button",
  onClick: () => setTempApiProvider(p.id),
  className: `min-h-[46px] px-3 py-2 rounded-xl border text-left btn-press ${tempApiProvider === p.id ? 'border-pastelPink-500 bg-white dark:bg-plum-700 text-pastelPink-700 dark:text-white shadow-sm' : 'border-pastelPink-200/70 dark:border-plum-800 text-slate-800 dark:text-plum-200'}`
}, React.createElement("div", {
  className: "text-xs font-bold"
}, p.name), React.createElement("div", {
  className: "text-[11px] opacity-85"
}, p.badge)))), tempApiProvider === 'pollinations' && React.createElement("div", {
  className: "space-y-2"
}, React.createElement("p", {
  className: "text-xs text-emerald-800 dark:text-emerald-300 font-medium"
}, "Keyless free AI \u2014 works inside the Android APK without configuring an API key."), React.createElement("label", {
  htmlFor: "cfg-poll-model",
  className: "text-xs font-semibold block"
}, "Pollinations Model"), React.createElement("select", {
  id: "cfg-poll-model",
  value: tempPollinationsModel,
  onChange: e => setTempPollinationsModel(e.target.value),
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}, FREE_PROVIDERS.pollinations.models.map(m => React.createElement("option", {
  key: m.id,
  value: m.id
}, m.label)))), tempApiProvider === 'groq' && React.createElement("div", {
  className: "space-y-2"
}, React.createElement("label", {
  htmlFor: "cfg-groq-key",
  className: "text-xs font-semibold block"
}, "Groq API Key ", backendProvidersInfo?.configured?.groq && tempMode === 'backend' ? '(Configured on server)' : ''), React.createElement("input", {
  id: "cfg-groq-key",
  type: "password",
  value: tempGroqKey,
  onChange: e => setTempGroqKey(e.target.value),
  placeholder: "gsk_...",
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}), React.createElement("label", {
  htmlFor: "cfg-groq-model",
  className: "text-xs font-semibold block"
}, "Groq Model"), React.createElement("select", {
  id: "cfg-groq-model",
  value: tempGroqModel,
  onChange: e => setTempGroqModel(e.target.value),
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}, FREE_PROVIDERS.groq.models.map(m => React.createElement("option", {
  key: m.id,
  value: m.id
}, m.label)))), tempApiProvider === 'openrouter' && React.createElement("div", {
  className: "space-y-2"
}, React.createElement("label", {
  htmlFor: "cfg-or-key",
  className: "text-xs font-semibold block"
}, "OpenRouter API Key"), React.createElement("input", {
  id: "cfg-or-key",
  type: "password",
  value: tempOpenrouterKey,
  onChange: e => setTempOpenrouterKey(e.target.value),
  placeholder: "sk-or-...",
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}), React.createElement("label", {
  htmlFor: "cfg-or-model",
  className: "text-xs font-semibold block"
}, "OpenRouter Free Model"), React.createElement("select", {
  id: "cfg-or-model",
  value: tempOpenrouterModel,
  onChange: e => setTempOpenrouterModel(e.target.value),
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}, FREE_PROVIDERS.openrouter.models.map(m => React.createElement("option", {
  key: m.id,
  value: m.id
}, m.label)))), tempApiProvider === 'opencode_zen' && React.createElement("div", {
  className: "space-y-2"
}, React.createElement("label", {
  htmlFor: "cfg-oc-key",
  className: "text-xs font-semibold block"
}, "OpenCode Zen API Key"), React.createElement("input", {
  id: "cfg-oc-key",
  type: "password",
  value: tempOpencodeZenKey,
  onChange: e => setTempOpencodeZenKey(e.target.value),
  placeholder: "oc_...",
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}), React.createElement("label", {
  htmlFor: "cfg-oc-model",
  className: "text-xs font-semibold block"
}, "OpenCode Zen Free Model"), React.createElement("select", {
  id: "cfg-oc-model",
  value: tempOpencodeZenModel,
  onChange: e => setTempOpencodeZenModel(e.target.value),
  className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
}, FREE_PROVIDERS.opencode_zen.models.map(m => React.createElement("option", {
  key: m.id,
  value: m.id
}, m.label)))), React.createElement("div", {
  className: "flex items-center justify-between pt-1"
}, React.createElement("span", {
  className: "text-xs font-semibold text-slate-800 dark:text-plum-100"
}, "Deep Reasoning Mode"), React.createElement("button", {
  type: "button",
  role: "switch",
  "aria-checked": tempThinkingMode,
  onClick: () => setTempThinkingMode(!tempThinkingMode),
  "aria-label": "Toggle thinking mode",
  className: `w-12 h-7 rounded-full p-1 transition-colors ${tempThinkingMode ? 'bg-pastelPink-500 dark:bg-plum-500' : 'bg-slate-300 dark:bg-plum-800'}`
}, React.createElement("div", {
  className: `w-5 h-5 rounded-full bg-white transition-transform ${tempThinkingMode ? 'translate-x-5' : 'translate-x-0'}`
}))), React.createElement("div", {
  className: "pt-1"
}, React.createElement("button", {
  type: "button",
  onClick: onTestConnection,
  className: "w-full min-h-[44px] rounded-xl border border-pastelPink-400 dark:border-plum-500 text-xs font-bold text-pastelPink-700 dark:text-plum-100 hover:bg-white dark:hover:bg-plum-800 btn-press"
}, "Test Connection"), apiTestStatus && React.createElement("p", {
  role: "status",
  className: `mt-1.5 text-xs font-medium ${apiTestStatus.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`
}, apiTestStatus.msg))), React.createElement("div", {
  className: "p-3.5 rounded-2xl bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2.5"
}, React.createElement("div", {
  className: "flex items-center justify-between gap-2"
}, React.createElement("div", null, React.createElement("p", {
  className: "text-xs font-bold text-slate-900 dark:text-white"
}, "Offline Voice Models (Tiny TTS)"), React.createElement("p", {
  className: "text-xs",
  style: {
    color: 'var(--color-text-muted)'
  }
}, tinyTtsStatus?.loaded ? `Active offline voice: ${tinyTtsStatus.name}` : 'Hindi, Hinglish & English neural voices with device recommender'))), React.createElement("button", {
  type: "button",
  onClick: onOpenTinyTts,
  className: "w-full min-h-[44px] rounded-xl border border-pastelPink-400 dark:border-plum-500 text-xs font-bold text-pastelPink-700 dark:text-plum-100 hover:bg-white dark:hover:bg-plum-800 flex items-center justify-center gap-2 btn-press"
}, React.createElement(Icon, {
  name: "volume2",
  className: "w-4 h-4"
}), React.createElement("span", null, "Manage Offline Voice Models (6 Variants)")))), React.createElement("div", {
  className: "flex gap-2 pt-4 shrink-0"
}, React.createElement("button", {
  type: "button",
  onClick: onClose,
  className: "flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-700 text-xs font-bold btn-press"
}, "Cancel"), React.createElement("button", {
  type: "button",
  onClick: onSave,
  className: "flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold shadow-sm btn-press"
}, "Save Settings")));
function compressAvatarFile(file, maxDim = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = ev => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
          const w = Math.max(1, Math.round((img.width || maxDim) * scale));
          const h = Math.max(1, Math.round((img.height || maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (err) {
          resolve(dataUrl.length < 350000 ? dataUrl : dataUrl.slice(0, 0));
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
const EditProfileModal = ({
  isOpen,
  onClose,
  tempCompanionAvatar,
  setTempCompanionAvatar,
  tempCompanionName,
  setTempCompanionName,
  tempCompanionBio,
  setTempCompanionBio,
  tempUserName,
  setTempUserName,
  tempUserBio,
  setTempUserBio,
  onSave
}) => {
  const [avatarError, setAvatarError] = useState('');
  return React.createElement(ModalDialog, {
    isOpen: isOpen,
    onClose: onClose,
    titleId: "profile-modal-title",
    maxWidth: "max-w-md"
  }, React.createElement("div", {
    className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
  }, React.createElement("h2", {
    id: "profile-modal-title",
    className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
  }, "Edit Profiles"), React.createElement("button", {
    type: "button",
    onClick: onClose,
    className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
    "aria-label": "Close edit profile"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "space-y-3 overflow-y-auto pr-1 flex-1"
  }, React.createElement("div", {
    className: "flex flex-col items-center gap-1.5"
  }, React.createElement("label", {
    className: "relative cursor-pointer"
  }, React.createElement("div", {
    className: "w-20 h-20 rounded-full overflow-hidden border-2 border-pastelPink-400"
  }, React.createElement("img", {
    src: tempCompanionAvatar || 'sofia_avatar.jpg',
    alt: "Companion avatar",
    onError: e => {
      e.currentTarget.src = 'sofia_avatar.jpg';
    },
    className: "w-full h-full object-cover"
  })), React.createElement("input", {
    type: "file",
    accept: "image/*",
    className: "hidden",
    onChange: async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      setAvatarError('');
      try {
        const compressed = await compressAvatarFile(f, 256);
        if (!compressed) throw new Error('Image too large — choose a smaller photo.');
        setTempCompanionAvatar(compressed);
      } catch (err) {
        setAvatarError(err?.message || 'Could not load image.');
      } finally {
        e.target.value = '';
      }
    }
  })), React.createElement("span", {
    className: "text-xs",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Tap avatar to change photo"), avatarError && React.createElement("p", {
    role: "alert",
    className: "text-xs text-red-700 dark:text-red-300"
  }, avatarError)), React.createElement("div", null, React.createElement("label", {
    htmlFor: "prof-partner-name",
    className: "text-xs font-bold block mb-1"
  }, "Partner Name"), React.createElement("input", {
    id: "prof-partner-name",
    type: "text",
    value: tempCompanionName || '',
    onChange: e => setTempCompanionName(e.target.value),
    className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
  })), React.createElement("div", null, React.createElement("label", {
    htmlFor: "prof-partner-bio",
    className: "text-xs font-bold block mb-1"
  }, "Partner Bio"), React.createElement("textarea", {
    id: "prof-partner-bio",
    rows: "2",
    value: tempCompanionBio || '',
    onChange: e => setTempCompanionBio(e.target.value),
    className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white resize-none"
  })), React.createElement("div", null, React.createElement("label", {
    htmlFor: "prof-user-name",
    className: "text-xs font-bold block mb-1"
  }, "Your Name"), React.createElement("input", {
    id: "prof-user-name",
    type: "text",
    value: tempUserName || '',
    onChange: e => setTempUserName(e.target.value),
    placeholder: "What should they call you?",
    className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
  })), React.createElement("div", null, React.createElement("label", {
    htmlFor: "prof-user-bio",
    className: "text-xs font-bold block mb-1"
  }, "About You"), React.createElement("textarea", {
    id: "prof-user-bio",
    rows: "2",
    value: tempUserBio || '',
    onChange: e => setTempUserBio(e.target.value),
    placeholder: "Your hobbies, daily routine, likes...",
    className: "w-full text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white resize-none"
  }))), React.createElement("div", {
    className: "flex gap-2 pt-4 shrink-0"
  }, React.createElement("button", {
    type: "button",
    onClick: onClose,
    className: "flex-1 min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-700 text-xs font-bold btn-press"
  }, "Cancel"), React.createElement("button", {
    type: "button",
    onClick: onSave,
    className: "flex-1 min-h-[44px] rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-500 text-white text-xs font-bold btn-press"
  }, "Save Profile")));
};
const CallOverlayModal = ({
  activeCall,
  companionAvatar,
  companionName,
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
  onChangeSpeechLang,
  onTapOrb,
  callVideoRef,
  onToggleMute,
  onToggleSpeaker,
  onToggleVideo,
  onSendCallText,
  onEndCall
}) => {
  const [quickSay, setQuickSay] = useState('');
  if (!activeCall) return null;
  const formatted = `${String(Math.floor(callTime / 60)).padStart(2, '0')}:${String(callTime % 60).padStart(2, '0')}`;
  const phaseLabel = callStatus !== 'Connected' ? callStatus : callPhase === 'speaking' ? `${companionName} speaking · tap orb to interrupt` : callPhase === 'thinking' ? `${companionName} thinking...` : callPhase === 'muted' ? 'Microphone muted' : callPhase === 'permission_needed' ? 'Mic permission needed · tap orb' : callPhase === 'unavailable' ? 'Voice mic unavailable · type below' : callPhase === 'paused' ? 'Listening paused · tap orb to speak' : 'Listening... speak naturally';
  const orbRingClass = callStatus !== 'Connected' ? 'border-white/30' : callPhase === 'speaking' ? 'border-pastelPink-400 scale-105 shadow-[0_0_28px_rgba(244,63,94,0.45)]' : callPhase === 'listening' ? 'border-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.4)]' : callPhase === 'permission_needed' || callPhase === 'unavailable' || callPhase === 'paused' ? 'border-amber-400 border-dashed' : 'border-white/30';
  const handleQuickSend = () => {
    const clean = quickSay.trim();
    if (!clean) return;
    setQuickSay('');
    onSendCallText(clean);
  };
  return React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    "aria-label": `${companionName} ${activeCall} call`,
    className: "fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-[#160B29] via-[#0B0616] to-black text-white p-5 sm:p-6 animate-fade-in",
    style: {
      paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))',
      paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))'
    }
  }, React.createElement("div", {
    className: "w-full max-w-md flex items-start justify-between gap-2"
  }, React.createElement("div", {
    className: "flex flex-wrap items-center gap-1.5 text-left"
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-pastelPink-200 font-semibold"
  }, React.createElement("span", {
    className: `w-2 h-2 rounded-full ${callStatus === 'Connected' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`
  }), React.createElement("span", null, activeCall, " Call \xB7 ", callStatus === 'Connected' ? formatted : 'Ringing')), React.createElement("div", {
    className: "inline-flex rounded-full bg-white/10 p-0.5",
    role: "group",
    "aria-label": "Speech language"
  }, SPEECH_LANG_OPTIONS.map(opt => React.createElement("button", {
    key: opt.id,
    type: "button",
    onClick: () => onChangeSpeechLang(opt.id),
    className: `px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${speechLang === opt.id ? 'bg-pastelPink-500 text-white' : 'text-white/70 hover:text-white'}`
  }, opt.label)))), videoOn && React.createElement("div", {
    className: "w-24 h-32 rounded-2xl overflow-hidden border-2 border-white/25 bg-black shadow-lg shrink-0"
  }, React.createElement("video", {
    ref: callVideoRef,
    playsInline: true,
    muted: true,
    autoPlay: true,
    className: "w-full h-full object-cover scale-x-[-1]"
  }))), React.createElement("div", {
    className: "flex flex-col items-center max-w-md w-full text-center space-y-4 my-auto"
  }, React.createElement("button", {
    type: "button",
    onClick: onTapOrb,
    disabled: callStatus !== 'Connected' || callPhase === 'thinking',
    "aria-label": callPhase === 'speaking' ? `Interrupt ${companionName} and speak` : 'Tap to speak or resume microphone',
    className: "relative rounded-full focus-visible:ring-2 focus-visible:ring-emerald-400 btn-press"
  }, React.createElement("div", {
    className: `w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 transition-all ${orbRingClass}`
  }, React.createElement("img", {
    src: companionAvatar || 'sofia_avatar.jpg',
    alt: companionName,
    onError: e => {
      e.currentTarget.src = 'sofia_avatar.jpg';
    },
    className: "w-full h-full object-cover"
  })), (callStatus !== 'Connected' || callPhase === 'speaking' || callPhase === 'listening') && React.createElement("div", {
    className: "absolute inset-0 rounded-full ring-pulse",
    "aria-hidden": "true"
  })), React.createElement("div", null, React.createElement("h2", {
    className: "font-heading font-bold text-2xl"
  }, companionName), React.createElement("p", {
    className: `text-xs mt-1 font-medium ${callPhase === 'listening' ? 'text-emerald-300' : callPhase === 'permission_needed' || callPhase === 'unavailable' || callPhase === 'paused' ? 'text-amber-300' : 'text-plum-200'}`
  }, phaseLabel)), React.createElement("div", {
    className: "flex items-end justify-center gap-1 h-7",
    "aria-hidden": "true"
  }, [35, 62, 85, 50, 92, 68, 40].map((base, idx) => {
    const boost = callPhase === 'speaking' ? base : callPhase === 'listening' ? Math.max(20, Math.min(100, base * 0.38 + micLevel * 0.72)) : 18;
    return React.createElement("span", {
      key: idx,
      className: `w-1.5 rounded-full transition-all duration-150 ${callPhase === 'speaking' ? 'bg-pastelPink-400 waveform-bar-active' : callPhase === 'listening' ? 'bg-emerald-400' : 'bg-white/25'}`,
      style: {
        height: `${boost}%`,
        animationDelay: `${idx * 0.08}s`
      }
    });
  })), React.createElement("div", {
    className: "w-full space-y-2 min-h-[76px]"
  }, companionLine && React.createElement("div", {
    className: "rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-sm text-white/95 leading-snug"
  }, companionLine), liveTranscript && React.createElement("p", {
    className: "text-xs text-emerald-300/95 px-2 leading-snug"
  }, "You: \"", liveTranscript, "\""), speechStatusMsg && React.createElement("p", {
    className: "text-[11px] text-amber-200/90 bg-amber-500/15 border border-amber-400/25 rounded-xl px-3 py-1.5"
  }, speechStatusMsg)), callStatus === 'Connected' && React.createElement("div", {
    className: "w-full space-y-2 pt-1"
  }, !speechAvailable && React.createElement("p", {
    className: "text-[11px] text-white/60"
  }, "Quick lines & text still trigger voice replies:"), React.createElement("div", {
    className: "flex flex-wrap justify-center gap-1.5"
  }, ['Hey babe', 'Miss me?', 'Kya chal raha hai?', 'Love you'].map(chip => React.createElement("button", {
    key: chip,
    type: "button",
    onClick: () => onSendCallText(chip),
    className: "px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 btn-press"
  }, chip))), React.createElement("div", {
    className: "flex gap-2"
  }, React.createElement("input", {
    type: "text",
    value: quickSay,
    onChange: e => setQuickSay(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter') handleQuickSend();
    },
    placeholder: "Type to say during call...",
    "aria-label": "Speak line during call",
    className: "flex-1 text-base sm:text-xs px-3.5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none focus:border-pastelPink-400"
  }), React.createElement("button", {
    type: "button",
    disabled: !quickSay.trim(),
    onClick: handleQuickSend,
    "aria-label": "Send spoken line",
    className: "touch-target rounded-full bg-pastelPink-500 hover:bg-pastelPink-600 text-white flex items-center justify-center disabled:opacity-40 btn-press"
  }, React.createElement(Icon, {
    name: "send",
    className: "w-4 h-4"
  }))))), React.createElement("div", {
    className: "flex items-center justify-center gap-4 pt-3"
  }, React.createElement("button", {
    type: "button",
    onClick: onToggleMute,
    "aria-pressed": isMuted,
    "aria-label": isMuted ? 'Unmute microphone' : 'Mute microphone',
    className: `w-12 h-12 rounded-full border flex items-center justify-center btn-press ${isMuted ? 'bg-red-500/35 border-red-400 text-white' : 'bg-white/15 border-white/25 text-white'}`
  }, React.createElement(Icon, {
    name: isMuted ? 'micOff' : 'mic',
    className: "w-5 h-5"
  })), React.createElement("button", {
    type: "button",
    onClick: onToggleSpeaker,
    "aria-pressed": speakerOn,
    "aria-label": speakerOn ? 'Mute speaker voice' : 'Unmute speaker voice',
    className: `w-12 h-12 rounded-full border flex items-center justify-center btn-press ${!speakerOn ? 'bg-amber-500/35 border-amber-400 text-white' : 'bg-white/15 border-white/25 text-white'}`
  }, React.createElement(Icon, {
    name: speakerOn ? 'volume2' : 'volumeX',
    className: "w-5 h-5"
  })), React.createElement("button", {
    type: "button",
    onClick: onToggleVideo,
    "aria-pressed": videoOn,
    "aria-label": videoOn ? 'Turn camera off' : 'Turn camera on',
    className: `w-12 h-12 rounded-full border flex items-center justify-center btn-press ${videoOn ? 'bg-pastelPink-500 border-pastelPink-400 text-white' : 'bg-white/15 border-white/25 text-white'}`
  }, React.createElement(Icon, {
    name: videoOn ? 'video' : 'videoOff',
    className: "w-5 h-5"
  })), React.createElement("button", {
    type: "button",
    onClick: onEndCall,
    "aria-label": "End call",
    className: "w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg btn-press"
  }, React.createElement(Icon, {
    name: "phoneOff",
    className: "w-6 h-6"
  }))));
};
const LightboxModal = ({
  imageUrl,
  onClose
}) => React.createElement(ModalDialog, {
  isOpen: !!imageUrl,
  onClose: onClose,
  titleId: "lightbox-title",
  maxWidth: "max-w-md"
}, React.createElement("div", {
  className: "flex items-center justify-between mb-3"
}, React.createElement("h2", {
  id: "lightbox-title",
  className: "text-sm font-bold text-slate-900 dark:text-white"
}, "Shared Photo"), React.createElement("button", {
  type: "button",
  onClick: onClose,
  className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
  "aria-label": "Close photo"
}, React.createElement(Icon, {
  name: "x",
  className: "w-5 h-5"
}))), imageUrl && React.createElement("img", {
  src: imageUrl,
  alt: "Shared preview",
  className: "w-full rounded-2xl object-contain lightbox-max-h"
}));
const TinyAiModal = ({
  isOpen,
  onClose,
  tinyAiStatus,
  cachedModels,
  downloadProgress,
  downloadingId,
  tinyError,
  onDownloadModel,
  onCancelDownload,
  onDeleteModel,
  onLoadLocalFile
}) => {
  const [customUrl, setCustomUrl] = useState('');
  const catalog = window.LocalTinyAI && window.LocalTinyAI.CATALOG || [];
  const cachedSet = new Set((cachedModels || []).map(c => c.url));
  return React.createElement(ModalDialog, {
    isOpen: isOpen,
    onClose: onClose,
    titleId: "tiny-ai-modal-title",
    maxWidth: "max-w-lg"
  }, React.createElement("div", {
    className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
  }, React.createElement("div", null, React.createElement("h2", {
    id: "tiny-ai-modal-title",
    className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
  }, "Local Tiny AI (10M\u2013500M)"), React.createElement("p", {
    className: "text-xs",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Download tiny GGUF models directly in APK & run 100% offline")), React.createElement("button", {
    type: "button",
    onClick: onClose,
    className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
    "aria-label": "Close Local Tiny AI manager"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "space-y-4 overflow-y-auto pr-1 flex-1"
  }, React.createElement("div", {
    className: "rounded-2xl p-3.5 bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 flex items-center justify-between gap-3"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200"
  }, "Engine Status"), React.createElement("div", {
    className: "text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5"
  }, tinyAiStatus?.loaded ? `Loaded & Active: ${tinyAiStatus.name}` : 'No tiny model loaded in RAM yet')), React.createElement("span", {
    className: `shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${tinyAiStatus?.loaded ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-cream-200 dark:bg-plum-800 text-slate-700 dark:text-plum-200'}`
  }, tinyAiStatus?.loaded ? 'Ready Offline' : 'Idle')), downloadProgress && React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "rounded-2xl p-3.5 surface-card space-y-2"
  }, React.createElement("div", {
    className: "flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white"
  }, React.createElement("span", null, downloadProgress.stage === 'loading' ? 'Initializing WebAssembly weights...' : `Downloading model (${downloadProgress.percent}%)`), downloadProgress.total > 0 && React.createElement("span", {
    className: "font-mono text-[11px]"
  }, (downloadProgress.loaded / 1048576).toFixed(1), " / ", (downloadProgress.total / 1048576).toFixed(1), " MB")), React.createElement("div", {
    className: "w-full h-2.5 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden"
  }, React.createElement("div", {
    className: "h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150",
    style: {
      width: `${downloadProgress.percent}%`
    }
  })), downloadingId && React.createElement("button", {
    type: "button",
    onClick: onCancelDownload,
    className: "w-full min-h-[40px] rounded-xl border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-xs font-bold btn-press"
  }, "Cancel Download")), tinyError && React.createElement("p", {
    role: "alert",
    className: "text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800"
  }, tinyError), React.createElement("div", {
    className: "space-y-2.5"
  }, React.createElement("div", {
    className: "text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200"
  }, "Verified Tiny Models (10M\u2013500M Parameters)"), catalog.map(m => {
    const isCached = cachedSet.has(m.url);
    const isLoaded = tinyAiStatus?.loaded && tinyAiStatus?.url === m.url;
    const isBusy = downloadingId === m.id;
    return React.createElement("div", {
      key: m.id,
      className: `p-3.5 rounded-2xl border transition-colors ${isLoaded ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20' : 'border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-900/50'}`
    }, React.createElement("div", {
      className: "flex items-start justify-between gap-2"
    }, React.createElement("div", {
      className: "min-w-0"
    }, React.createElement("div", {
      className: "flex items-center gap-1.5 flex-wrap"
    }, React.createElement("span", {
      className: "text-sm font-bold text-slate-900 dark:text-white"
    }, m.name), React.createElement("span", {
      className: "text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-100 dark:bg-plum-800 text-pastelPink-700 dark:text-plum-200 font-semibold"
    }, m.params, " \xB7 ", m.quant), isCached && React.createElement("span", {
      className: "text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold"
    }, "Cached")), React.createElement("p", {
      className: "text-xs mt-1",
      style: {
        color: 'var(--color-text-secondary)'
      }
    }, m.desc, " (", m.sizeMB, " MB)"))), React.createElement("div", {
      className: "flex items-center gap-2 mt-3"
    }, React.createElement("button", {
      type: "button",
      disabled: !!downloadingId || isLoaded,
      onClick: () => onDownloadModel(m),
      className: `flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 btn-press ${isLoaded ? 'bg-emerald-600 text-white cursor-default' : downloadingId ? 'bg-cream-200 dark:bg-plum-800 text-slate-500 cursor-not-allowed' : 'bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white'}`
    }, React.createElement(Icon, {
      name: isLoaded ? 'check' : 'download',
      className: "w-4 h-4"
    }), React.createElement("span", null, isLoaded ? 'Active in Chat' : isBusy ? 'Working...' : isCached ? 'Load & Activate' : `Download (${m.sizeMB} MB)`)), isCached && React.createElement("button", {
      type: "button",
      disabled: !!downloadingId,
      onClick: () => onDeleteModel(m.url),
      "aria-label": `Delete cached ${m.name}`,
      className: "touch-target rounded-xl border border-pastelPink-300 dark:border-plum-700 text-red-600 dark:text-red-300 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 btn-press"
    }, React.createElement(Icon, {
      name: "trash",
      className: "w-4 h-4"
    }))));
  })), React.createElement("div", {
    className: "p-3.5 rounded-2xl surface-card space-y-2.5"
  }, React.createElement("label", {
    htmlFor: "custom-gguf-url",
    className: "text-xs font-bold block text-slate-900 dark:text-white"
  }, "Custom 10M\u2013500M GGUF URL or Local File"), React.createElement("div", {
    className: "flex gap-2"
  }, React.createElement("input", {
    id: "custom-gguf-url",
    type: "url",
    value: customUrl,
    onChange: e => setCustomUrl(e.target.value),
    placeholder: "https://huggingface.co/.../model-q4_k_m.gguf",
    className: "flex-1 text-base sm:text-xs px-3 py-2.5 rounded-xl border border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-950 text-slate-900 dark:text-white"
  }), React.createElement("button", {
    type: "button",
    disabled: !customUrl.trim() || !!downloadingId,
    onClick: () => onDownloadModel(customUrl.trim()),
    className: "touch-target px-3.5 rounded-xl bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white text-xs font-bold btn-press disabled:opacity-50"
  }, "Get")), React.createElement("label", {
    className: "w-full min-h-[44px] rounded-xl border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-pastelPink-700 dark:text-plum-100 flex items-center justify-center gap-2 cursor-pointer hover:bg-pastelPink-50 dark:hover:bg-plum-800 btn-press"
  }, React.createElement(Icon, {
    name: "download",
    className: "w-4 h-4"
  }), React.createElement("span", null, "Import .gguf File from Phone Storage"), React.createElement("input", {
    type: "file",
    accept: ".gguf",
    className: "hidden",
    onChange: e => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (file) onLoadLocalFile(file);
    }
  })))));
};
const TinyTtsModal = ({
  isOpen,
  onClose,
  tinyTtsStatus,
  cachedVoices,
  downloadProgress,
  downloadingId,
  ttsError,
  currentGenderMode,
  speechLang,
  onDownloadVoice,
  onCancelDownload,
  onDeleteVoice,
  onTestVoice
}) => {
  const rec = typeof window !== 'undefined' && window.LocalTinyTTS ? window.LocalTinyTTS.recommendVoices({
    genderMode: currentGenderMode,
    speechLang
  }) : {
    device: {
      ramGB: 3,
      cores: 4,
      wasmSimd: true,
      tier: 'balanced'
    },
    voices: [],
    bestMatch: null
  };
  const cachedSet = new Set((cachedVoices || []).map(v => v.id));
  return React.createElement(ModalDialog, {
    isOpen: isOpen,
    onClose: onClose,
    titleId: "tiny-tts-modal-title",
    maxWidth: "max-w-lg"
  }, React.createElement("div", {
    className: "flex items-center justify-between border-b border-pastelPink-200/40 dark:border-plum-800 pb-3 mb-4 shrink-0"
  }, React.createElement("div", null, React.createElement("h2", {
    id: "tiny-tts-modal-title",
    className: "font-heading font-bold text-lg text-slate-900 dark:text-white"
  }, "Offline Tiny Voice (TTS)"), React.createElement("p", {
    className: "text-xs",
    style: {
      color: 'var(--color-text-muted)'
    }
  }, "Hindi, Hinglish & English neural speech \xB7 runs 100% offline once cached")), React.createElement("button", {
    type: "button",
    onClick: onClose,
    className: "touch-target flex items-center justify-center rounded-full hover:bg-pastelPink-100/70 dark:hover:bg-plum-800 btn-press",
    "aria-label": "Close Offline Voice Manager"
  }, React.createElement(Icon, {
    name: "x",
    className: "w-5 h-5"
  }))), React.createElement("div", {
    className: "space-y-4 overflow-y-auto pr-1 flex-1"
  }, React.createElement("div", {
    className: "rounded-2xl p-3.5 bg-pastelPink-50/70 dark:bg-plum-900/60 border border-pastelPink-200 dark:border-plum-700 space-y-2"
  }, React.createElement("div", {
    className: "flex items-center justify-between gap-2"
  }, React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "text-xs font-bold uppercase tracking-wider text-pastelPink-700 dark:text-plum-200"
  }, "Voice Engine \xB7 ", rec.device.ramGB, " GB RAM \xB7 ", rec.device.cores, " Cores ", rec.device.wasmSimd ? '· SIMD' : ''), React.createElement("div", {
    className: "text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5"
  }, tinyTtsStatus?.loaded ? `Active Offline: ${tinyTtsStatus.name}` : 'Using Android / Browser System Voice (no model loaded)')), React.createElement("span", {
    className: `shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${tinyTtsStatus?.loaded ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-cream-200 dark:bg-plum-800 text-slate-700 dark:text-plum-200'}`
  }, tinyTtsStatus?.loaded ? 'Offline Ready' : rec.device.tier.toUpperCase())), tinyTtsStatus?.loaded && React.createElement("button", {
    type: "button",
    onClick: onTestVoice,
    className: "w-full min-h-[38px] rounded-xl bg-white dark:bg-plum-800 border border-pastelPink-300 dark:border-plum-600 text-xs font-bold text-pastelPink-700 dark:text-white flex items-center justify-center gap-1.5 btn-press"
  }, React.createElement(Icon, {
    name: "volume2",
    className: "w-4 h-4"
  }), React.createElement("span", null, "Test Voice Sample (Hinglish & English)"))), downloadProgress && React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "rounded-2xl p-3.5 surface-card space-y-2"
  }, React.createElement("div", {
    className: "flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white"
  }, React.createElement("span", null, downloadProgress.stage === 'engine' ? `Downloading ONNX engine (${downloadProgress.percent}%)` : downloadProgress.stage === 'phonemes' ? `Caching Hindi/English phonemes (${downloadProgress.percent}%)` : downloadProgress.stage === 'loading' ? 'Initializing voice model...' : `Downloading voice weights (${downloadProgress.percent}%)`), downloadProgress.total > 0 && React.createElement("span", {
    className: "font-mono text-[11px]"
  }, (downloadProgress.loaded / 1048576).toFixed(1), " / ", (downloadProgress.total / 1048576).toFixed(1), " MB")), React.createElement("div", {
    className: "w-full h-2.5 bg-cream-200 dark:bg-plum-900 rounded-full overflow-hidden"
  }, React.createElement("div", {
    className: "h-full bg-pastelPink-500 dark:bg-plum-400 transition-all duration-150",
    style: {
      width: `${downloadProgress.percent}%`
    }
  })), downloadingId && React.createElement("button", {
    type: "button",
    onClick: onCancelDownload,
    className: "w-full min-h-[38px] rounded-xl border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 text-xs font-bold btn-press"
  }, "Cancel Download")), ttsError && React.createElement("p", {
    role: "alert",
    className: "text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border border-red-200 dark:border-red-800"
  }, ttsError), React.createElement("div", {
    className: "space-y-2.5"
  }, React.createElement("div", {
    className: "text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-plum-200"
  }, "Tiny Neural Voices (Sorted for Your Device)"), rec.voices.map(v => {
    const isCached = cachedSet.has(v.id);
    const isLoaded = tinyTtsStatus?.loaded && tinyTtsStatus?.voiceId === v.id;
    const isBusy = downloadingId === v.id;
    return React.createElement("div", {
      key: v.id,
      className: `p-3.5 rounded-2xl border transition-colors ${isLoaded ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20' : v.recommended ? 'border-pastelPink-400 dark:border-plum-400 bg-white dark:bg-plum-900/70' : 'border-pastelPink-200 dark:border-plum-700 bg-white dark:bg-plum-900/50'}`
    }, React.createElement("div", {
      className: "flex items-start justify-between gap-2"
    }, React.createElement("div", {
      className: "min-w-0"
    }, React.createElement("div", {
      className: "flex items-center gap-1.5 flex-wrap"
    }, React.createElement("span", {
      className: "text-sm font-bold text-slate-900 dark:text-white"
    }, v.name), v.recommended && React.createElement("span", {
      className: "text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-500 text-white font-bold"
    }, "Recommended"), React.createElement("span", {
      className: "text-[11px] px-2 py-0.5 rounded-full bg-pastelPink-100 dark:bg-plum-800 text-pastelPink-700 dark:text-plum-200 font-semibold"
    }, v.langLabel), isCached && React.createElement("span", {
      className: "text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold"
    }, "Cached Offline")), React.createElement("p", {
      className: "text-xs mt-1",
      style: {
        color: 'var(--color-text-secondary)'
      }
    }, v.desc, " (", v.sizeMB, " MB \xB7 ", v.recommendReason, ")"))), React.createElement("div", {
      className: "flex items-center gap-2 mt-3"
    }, React.createElement("button", {
      type: "button",
      disabled: !!downloadingId || isLoaded,
      onClick: () => onDownloadVoice(v),
      className: `flex-1 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 btn-press ${isLoaded ? 'bg-emerald-600 text-white cursor-default' : downloadingId ? 'bg-cream-200 dark:bg-plum-800 text-slate-500 cursor-not-allowed' : 'bg-pastelPink-500 hover:bg-pastelPink-600 dark:bg-plum-600 text-white'}`
    }, React.createElement(Icon, {
      name: isLoaded ? 'check' : 'download',
      className: "w-4 h-4"
    }), React.createElement("span", null, isLoaded ? 'Active Offline Voice' : isBusy ? 'Preparing...' : isCached ? 'Load & Activate' : `Download (${v.sizeMB} MB)`)), isCached && React.createElement("button", {
      type: "button",
      disabled: !!downloadingId,
      onClick: () => onDeleteVoice(v.id),
      "aria-label": `Delete cached ${v.name}`,
      className: "touch-target rounded-xl border border-pastelPink-300 dark:border-plum-700 text-red-600 dark:text-red-300 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 btn-press"
    }, React.createElement(Icon, {
      name: "trash",
      className: "w-4 h-4"
    }))));
  }))));
};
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
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [showFerModal, setShowFerModal] = useState(false);
  const [showTinyAiModal, setShowTinyAiModal] = useState(false);
  const [showTinyTtsModal, setShowTinyTtsModal] = useState(false);
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [tinyAiStatus, setTinyAiStatus] = useState(() => window.LocalTinyAI ? window.LocalTinyAI.getStatus() : {
    loaded: false,
    url: '',
    name: '',
    savedUrl: ''
  });
  const [cachedTinyModels, setCachedTinyModels] = useState([]);
  const [tinyDownloadProgress, setTinyDownloadProgress] = useState(null);
  const [tinyDownloadingId, setTinyDownloadingId] = useState('');
  const [tinyError, setTinyError] = useState('');
  const [tinyTtsStatus, setTinyTtsStatus] = useState(() => window.LocalTinyTTS ? window.LocalTinyTTS.getStatus() : {
    loaded: false,
    voiceId: '',
    name: '',
    savedId: ''
  });
  const [cachedTtsVoices, setCachedTtsVoices] = useState([]);
  const [ttsDownloadProgress, setTtsDownloadProgress] = useState(null);
  const [ttsDownloadingId, setTtsDownloadingId] = useState('');
  const [ttsError, setTtsError] = useState('');
  const [backendUrl, setBackendUrl] = useState(() => localStorage.getItem('backendUrl') || window.location.origin);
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
  const [tempBackendUrl, setTempBackendUrl] = useState(backendUrl);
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
  const [memories, setMemories] = useState(() => {
    try {
      const saved = localStorage.getItem('userMemories');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['Masala chai', 'Late-night drives'];
  });
  const [responseStyle, setResponseStyle] = useState(() => localStorage.getItem('responseStyle') || 'cozy');
  const [ttsEnabled, setTtsEnabled] = useState(() => localStorage.getItem('ttsEnabled') === 'true');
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
  const [localState, setLocalState] = useState(() => {
    try {
      const saved = localStorage.getItem('localState');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      affection: 0,
      level: 1,
      xp: 0,
      streak: 1,
      messagesCount: 0,
      achievements: []
    };
  });
  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const typingIntervals = useRef({});
  const seenAchievementsRef = useRef(new Set(localState.achievements || []));
  const toastTimerRef = useRef(null);
  const voiceTimersRef = useRef([]);
  useEffect(() => {
    return () => {
      voiceTimersRef.current.forEach(id => clearTimeout(id));
      voiceTimersRef.current = [];
    };
  }, []);
  const showToast = useCallback(msg => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3800);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem('localState', JSON.stringify(localState));
    const current = localState.achievements || [];
    const newlyUnlocked = current.filter(k => !seenAchievementsRef.current.has(k));
    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(k => seenAchievementsRef.current.add(k));
      const meta = ACHIEVEMENT_META[newlyUnlocked[0]];
      showToast(`Milestone unlocked: ${meta ? meta.title : newlyUnlocked[0]}`);
    }
  }, [localState, showToast]);
  useEffect(() => {
    localStorage.setItem('userMemories', JSON.stringify(memories));
  }, [memories]);
  useEffect(() => {
    localStorage.setItem('currentMod', currentMod);
  }, [currentMod]);
  useEffect(() => {
    localStorage.setItem('genderMode', currentGenderMode);
  }, [currentGenderMode]);
  useEffect(() => {
    localStorage.setItem('responseStyle', responseStyle);
    localStorage.setItem('ttsEnabled', ttsEnabled ? 'true' : 'false');
  }, [responseStyle, ttsEnabled]);
  useEffect(() => {
    try {
      localStorage.setItem('localChatHistory', JSON.stringify(messages.slice(-80)));
    } catch (e) {}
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
      window.LocalTinyTTS.ensureLoadedSavedVoice().then(ok => {
        if (ok) refreshTinyTtsCache();
      }).catch(() => {});
    }
    if (mode === 'tiny_local' && window.LocalTinyAI) {
      window.LocalTinyAI.ensureLoadedSavedModel().then(ok => {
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
  useEffect(() => {
    if (showSettingsModal) {
      setTempBackendUrl(backendUrl);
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
  const fetchBackendState = useCallback(async url => {
    try {
      const res = await fetch(`${url}/state`);
      if (res.ok) {
        const data = await res.json();
        setLocalState({
          affection: data.affection,
          level: data.level,
          xp: data.xp % 100,
          streak: data.streak,
          messagesCount: data.messages_count,
          achievements: data.achievements || []
        });
        if (data.mod) setCurrentMod(resolveClientModKey(data.mod));
        if (data.gender_mode === 'girlfriend' || data.gender_mode === 'boyfriend') {
          setCurrentGenderMode(data.gender_mode);
        }
      }
    } catch (e) {}
  }, []);
  const fetchBackendProviders = useCallback(async url => {
    try {
      const res = await fetch(`${url}/providers`);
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
  }, []);
  const loadChatHistory = useCallback(async url => {
    try {
      const res = await fetch(`${url}/history`);
      if (res.ok) {
        const data = await res.json();
        if (data.history && data.history.length > 0) {
          setMessages(data.history.map((entry, i) => ({
            id: `hist-${i}-${entry.timestamp || i}`,
            role: entry.role === 'user' ? 'user' : 'ai',
            text: entry.content,
            type: 'text',
            timestamp: new Date(entry.timestamp || Date.now())
          })));
          return true;
        }
      }
    } catch (e) {}
    return false;
  }, []);
  const fetchProfile = useCallback(async url => {
    try {
      const res = await fetch(`${url}/profile/me`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          if (data.user.user_name) setUserName(data.user.user_name);
          if (data.user.bio) setUserBio(data.user.bio);
        }
        if (data.companion) {
          if (data.companion.name) setCompanionName(data.companion.name);
          if (data.companion.bio) setCompanionBio(data.companion.bio);
          if (data.companion.greeting) setCompanionGreeting(data.companion.greeting);
          if (data.companion.avatar) setCompanionAvatar(data.companion.avatar.replace(/^\//, ''));
        }
      }
    } catch (e) {}
  }, []);
  useEffect(() => {
    if (mode === 'backend') {
      fetchBackendState(backendUrl);
      fetchBackendProviders(backendUrl);
      loadChatHistory(backendUrl);
      fetchProfile(backendUrl);
    }
  }, [mode, backendUrl, fetchBackendState, fetchBackendProviders, loadChatHistory, fetchProfile]);
  useEffect(() => {
    if (messages.length === 0) {
      const hasCustomBfGreeting = companionGreeting && !/miss kar rahi thi|chill kar rahi/i.test(companionGreeting);
      const welcome = currentGenderMode === 'girlfriend' ? companionGreeting || 'Heyy! Kahan gayab the aaj? Miss kar rahi thi tumhe 👀' : hasCustomBfGreeting ? companionGreeting : 'Heyy! Just finished coffee—kaisa chal raha hai din? ☕';
      setMessages([{
        id: 'welcome-msg',
        role: 'ai',
        text: welcome,
        type: 'text',
        timestamp: new Date()
      }]);
    }
  }, [currentGenderMode, messages.length, companionGreeting]);
  const scrollToBottom = useCallback((smooth = true) => {
    const el = chatContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto'
    });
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
    const clean = (text || '').replace(/\[Thinking:[\s\S]*?\]\s*/g, '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/gi, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/[*_`~#]/g, '').replace(/\(\+\d+\s*affection\)/gi, '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const fallbackSysSpeak = () => {
      try {
        if (window.SofiaAndroid && typeof window.SofiaAndroid.speakNative === 'function') {
          if (window.SofiaAndroid.speakNative(clean)) return;
        }
      } catch (e) {}
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = isHinglishTextClient(clean) ? 'hi-IN' : 'en-IN';
        utter.pitch = currentGenderMode === 'boyfriend' ? 0.94 : 1.12;
        utter.rate = 1.02;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    };
    if (window.LocalTinyTTS && window.LocalTinyTTS.isLoaded()) {
      let fellBack = false;
      const triggerOnce = () => {
        if (!fellBack) {
          fellBack = true;
          fallbackSysSpeak();
        }
      };
      window.LocalTinyTTS.speak(clean, {
        onError: triggerOnce
      }).then(ok => {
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
      setMessages(prev => {
        if (!prev.some(m => m.id === msgId)) {
          clearInterval(typingIntervals.current[msgId]);
          delete typingIntervals.current[msgId];
          return prev;
        }
        if (idx < text.length) {
          typed += text.slice(idx, idx + step);
          idx += step;
          return prev.map(m => m.id === msgId ? {
            ...m,
            text: typed
          } : m);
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
      opencode_zen: opencodeZenModel
    };
    const keyMap = {
      pollinations: '',
      groq: groqKey,
      openrouter: openrouterKey,
      opencode_zen: opencodeZenKey
    };
    return {
      ...def,
      model: modelMap[def.id] || def.defaultModel,
      apiKey: (keyMap[def.id] || '').trim()
    };
  }, [apiProvider, pollinationsModel, groqModel, openrouterModel, opencodeZenModel, groqKey, openrouterKey, opencodeZenKey]);
  const computeLocalResponse = useCallback(text => {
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
    const cleanName = userName && !/^(user|none|null)$/i.test(userName.trim()) ? userName.trim() : modKey === 'dere' || modKey === 'yandere' ? 'jaan' : 'babe';
    return {
      response: chosen.replace(/\{name\}/g, cleanName),
      intent
    };
  }, [currentGenderMode, currentMod, userName]);
  const updateLocalMetrics = useCallback((intent, bonusAff = 0) => {
    setLocalState(prev => {
      let affGained = bonusAff;
      if (bonusAff === 0) {
        if (['love', 'affection', 'flirty'].includes(intent)) affGained = 6;else if (intent === 'angry') affGained = -3;else if (['thanks', 'greeting'].includes(intent)) affGained = 3;else affGained = 2;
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
      return {
        affection: nextAffection,
        level: nextLevel,
        xp: nextXp,
        streak: prev.streak || 1,
        messagesCount: nextMessagesCount,
        achievements: nextAch
      };
    });
  }, []);
  const callDirectCloudProvider = useCallback(async (userText, historySnapshot, callOpts = {}) => {
    const forceNoThink = !!callOpts.isCall;
    const cfg = getActiveProviderConfig();
    if (cfg.requiresKey && !cfg.apiKey) throw new Error(`${cfg.name} API key not configured`);
    const headers = {
      'Content-Type': 'application/json'
    };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    if (cfg.id === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin || 'https://sofia.app';
      headers['X-Title'] = companionName || 'Sofia';
    }
    const recentMsgs = historySnapshot.filter(m => m.type === 'text' && m.text).slice(-16).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }));
    const anchors = recentMsgs.length < 6 ? getDirectFewShotMessages(currentGenderMode, currentMod) : [];
    const isReasoningModel = /gpt-oss|qwen|reasoning|big-pickle|r1/i.test(cfg.model || '');
    const promptCtx = {
      companionName,
      companionBio,
      currentMod,
      currentGenderMode,
      responseStyle,
      moodLabel: MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label || 'Cozy',
      affection: localState.affection,
      memories,
      ferResult,
      userName,
      userBio
    };
    const effectiveThinking = forceNoThink ? false : thinkingMode;
    const runRequest = async sysPrompt => {
      const payload = {
        model: cfg.model,
        messages: [{
          role: 'system',
          content: sysPrompt
        }, ...anchors, ...recentMsgs, {
          role: 'user',
          content: userText
        }],
        temperature: effectiveThinking ? 0.7 : 0.85,
        max_tokens: effectiveThinking ? 1200 : isReasoningModel ? 520 : 160
      };
      if (effectiveThinking && (cfg.id === 'openrouter' || cfg.id === 'opencode_zen')) payload.reasoning = {
        enabled: true
      };
      const res = await fetch(cfg.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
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
      const genderHint = currentGenderMode === 'girlfriend' ? "Use strictly FEMININE Hindi verbs (karti/rehti/rahi, NEVER karta/rehta/raha)." : "Use strictly MASCULINE Hindi verbs (karta/rehta/raha, NEVER karti/rehti/rahi).";
      rawReply = await runRequest(buildDirectSystemPrompt({
        ...promptCtx,
        rewriteFeedback: `Your draft failed persona check ("${rawReply.slice(0, 120)}"). Rewrite in MAX 1-2 short WhatsApp sentences matching partner language, using 'tum'. ${genderHint} Zero anime/AI tone.`
      }));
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
      moodLabel: MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label || 'Cozy',
      affection: localState.affection,
      memories: memories.slice(-3),
      ferResult,
      userName,
      userBio
    });
    const recentMsgs = historySnapshot.filter(m => m.type === 'text' && m.text).slice(-6).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }));
    const rawReply = await window.LocalTinyAI.generateReply([{
      role: 'system',
      content: sys
    }, ...recentMsgs, {
      role: 'user',
      content: userText
    }], {
      nPredict: 72,
      temperature: 0.72,
      companionName,
      genderMode: currentGenderMode
    });
    const guard = enforceGirlfriendReplyClient(rawReply, userText, currentGenderMode);
    if (!guard.needsRewrite && guard.clean) return guard.clean;
    return computeLocalResponse(userText).response;
  }, [companionName, companionBio, currentMod, currentGenderMode, responseStyle, moodVal, localState.affection, memories, ferResult, userName, userBio, computeLocalResponse]);
  const generateCallReply = useCallback(async spokenText => {
    const callCue = `[Phone call: reply in 1 super short natural spoken sentence, under 15 words, zero emojis] ${spokenText}`;
    if (mode === 'backend') {
      try {
        const cfg = getActiveProviderConfig();
        const res = await fetch(`${backendUrl}/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: spokenText,
            mod: currentMod,
            gender_mode: currentGenderMode,
            api_provider: apiProvider,
            model: cfg.model,
            thinking_mode: false,
            is_voice_call: true,
            response_style: responseStyle,
            mood_state: MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label || 'Cozy',
            user_name: userName || 'User'
          })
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
        return await callDirectCloudProvider(callCue, messages, {
          isCall: true
        });
      } catch (e) {}
    }
    return computeLocalResponse(spokenText).response;
  }, [mode, backendUrl, currentMod, currentGenderMode, apiProvider, responseStyle, moodVal, userName, getActiveProviderConfig, fetchBackendState, callTinyLocalAI, callDirectCloudProvider, messages, computeLocalResponse]);
  const callSession = useCallSession({
    companionName,
    currentGenderMode,
    onGenerateCallReply: generateCallReply,
    onCallTranscriptTurn: useCallback((heard, reply) => {
      setMessages(prev => [...prev, {
        id: `cu-${Date.now()}`,
        role: 'user',
        text: heard,
        type: 'text',
        timestamp: new Date()
      }, {
        id: `ca-${Date.now() + 1}`,
        role: 'ai',
        text: reply,
        type: 'text',
        timestamp: new Date()
      }]);
      if (mode !== 'backend') {
        updateLocalMetrics(detectLocalIntent(heard));
      }
    }, [mode, updateLocalMetrics]),
    onCallSummary: useCallback(summaryText => {
      showToast(summaryText);
    }, [showToast])
  });
  const handleDownloadTinyModel = useCallback(async modelEntryOrUrl => {
    if (!window.LocalTinyAI) return;
    const isStr = typeof modelEntryOrUrl === 'string';
    const busyKey = isStr ? '__custom__' : modelEntryOrUrl.id;
    setTinyError('');
    setTinyDownloadingId(busyKey);
    setTinyDownloadProgress({
      loaded: 0,
      total: 0,
      percent: 0,
      stage: 'downloading'
    });
    try {
      const res = await window.LocalTinyAI.downloadAndLoadModel(modelEntryOrUrl, p => setTinyDownloadProgress(p));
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
  const handleLoadLocalTinyFile = useCallback(async file => {
    if (!window.LocalTinyAI) return;
    setTinyError('');
    setTinyDownloadingId('__file__');
    setTinyDownloadProgress({
      loaded: file.size,
      total: file.size,
      percent: 100,
      stage: 'loading'
    });
    try {
      const res = await window.LocalTinyAI.loadLocalGgufFile(file, p => setTinyDownloadProgress(p));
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
  const handleDeleteTinyModel = useCallback(async url => {
    if (!window.LocalTinyAI) return;
    try {
      await window.LocalTinyAI.deleteCachedModel(url);
      await refreshTinyCache();
      showToast('Cached tiny model removed');
    } catch (err) {
      setTinyError(err?.message || 'Could not remove cached model');
    }
  }, [refreshTinyCache, showToast]);
  const handleDownloadTinyTtsVoice = useCallback(async voiceEntry => {
    if (!window.LocalTinyTTS) return;
    setTtsError('');
    setTtsDownloadingId(voiceEntry.id);
    setTtsDownloadProgress({
      loaded: 0,
      total: 0,
      percent: 0,
      stage: 'downloading'
    });
    try {
      const res = await window.LocalTinyTTS.downloadAndLoadVoice(voiceEntry, p => setTtsDownloadProgress(p));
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
  const handleDeleteTinyTtsVoice = useCallback(async voiceId => {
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
    const sample = currentGenderMode === 'boyfriend' ? 'Heyy, main Leo hoon! Aaj ka din kaisa raha, tell me everything?' : 'Heyy! Main Sofia hoon, tum kaisi ho? Let us talk offline together.';
    window.LocalTinyTTS.speak(sample, {
      onError: e => setTtsError(e?.message || 'Voice synthesis failed')
    });
  }, [currentGenderMode]);
  const handleSendMessage = useCallback(async (textToSend, customType = 'text', customMedia = null) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text && !customMedia) return;
    if (customType === 'text') setInputValue('');
    setShowScrollBottom(false);
    const newUserMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      type: customType,
      mediaUrl: customMedia,
      timestamp: new Date(),
      duration: customType === 'voice' ? '0:04' : null
    };
    const historyBefore = [...messages];
    setMessages(prev => [...prev, newUserMessage]);
    setIsTyping(true);
    try {
      let responseText = '';
      let companionType = 'text';
      let companionMedia = null;
      if (customType === 'image') {
        responseText = 'Cute pic! Saved that straight to my mind 🥰';
        setLastActiveModeLabel('Media');
      } else if (customType === 'voice') {
        responseText = 'Loved your voice note! Sending one back 🌸';
        const timerId = setTimeout(() => {
          voiceTimersRef.current = voiceTimersRef.current.filter(id => id !== timerId);
          setMessages(prev => [...prev, {
            id: `v-${Date.now()}`,
            role: 'ai',
            text: 'Here is a voice note for you',
            type: 'voice',
            duration: '0:08',
            timestamp: new Date()
          }]);
        }, 700);
        voiceTimersRef.current.push(timerId);
        setLastActiveModeLabel('Voice');
      } else if (mode === 'backend') {
        try {
          const cfg = getActiveProviderConfig();
          const res = await fetch(`${backendUrl}/chat`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              message: text,
              mod: currentMod,
              gender_mode: currentGenderMode,
              api_provider: apiProvider,
              model: cfg.model,
              thinking_mode: thinkingMode,
              response_style: responseStyle,
              mood_state: MOOD_STATES[moodVal] && MOOD_STATES[moodVal].label || 'Cozy',
              user_name: userName || 'User',
              face_emotion: ferResult ? {
                emotion: ferResult.emotion,
                confidence: ferResult.confidence
              } : null
            })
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
      setMessages(prev => [...prev, {
        id: companionMsgId,
        role: 'ai',
        text: companionType === 'text' ? '' : responseText,
        type: companionType,
        mediaUrl: companionMedia,
        timestamp: new Date()
      }]);
      setIsTyping(false);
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
    }
  }, [inputValue, messages, mode, backendUrl, currentMod, currentGenderMode, apiProvider, thinkingMode, userName, ferResult, tinyAiStatus, getActiveProviderConfig, fetchBackendState, callDirectCloudProvider, callTinyLocalAI, updateLocalMetrics, computeLocalResponse, simulateTypewriter, speakText, showToast]);
  const chatDictation = useChatDictation({
    speechLang: callSession.speechLang,
    onFinalTranscript: useCallback(spokenText => {
      spokenTurnRef.current = true;
      handleSendMessage(spokenText, 'text');
    }, [handleSendMessage]),
    onErrorToast: showToast
  });
  useEffect(() => {
    if (callSession.activeCall) chatDictation.stopDictation();
  }, [callSession.activeCall, chatDictation.stopDictation]);
  const handleSendGift = useCallback(async gift => {
    setShowGiftModal(false);
    let reply = `${gift.emoji} Thank you for the ${gift.label}! (+${gift.points} affection)`;
    if (giftNote.trim()) reply += ` "${giftNote.trim()}"`;
    if (mode === 'backend') {
      try {
        const res = await fetch(`${backendUrl}/gift`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            gift_type: gift.id,
            message: giftNote.trim()
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.response;
          await fetchBackendState(backendUrl);
        }
      } catch (e) {
        updateLocalMetrics('gift', gift.points);
      }
    } else {
      updateLocalMetrics('gift', gift.points);
    }
    setGiftNote('');
    setMessages(prev => [...prev, {
      id: `gu-${Date.now()}`,
      role: 'user',
      text: `Sent a gift: ${gift.emoji} ${gift.label}`,
      type: 'text',
      timestamp: new Date()
    }, {
      id: `ga-${Date.now() + 1}`,
      role: 'ai',
      text: reply,
      type: 'text',
      timestamp: new Date()
    }]);
    speakText(reply);
  }, [giftNote, mode, backendUrl, fetchBackendState, updateLocalMetrics, speakText]);
  const stopCamera = useCallback(() => {
    setLiveScanActive(false);
    ferEmaRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => {
        try {
          t.stop();
        } catch (e) {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch (e) {}
    }
    setCameraActive(false);
  }, []);
  const startCamera = useCallback(async facingOverride => {
    setFerError('');
    const facing = typeof facingOverride === 'string' ? facingOverride : cameraFacing;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setFerError('Live camera unavailable here — tap Snap Photo or Upload Selfie below.');
        return;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => {
          try {
            t.stop();
          } catch (e) {}
        });
        streamRef.current = null;
      }
      const attempts = [{
        video: {
          facingMode: {
            ideal: facing
          },
          width: {
            ideal: 480
          },
          height: {
            ideal: 480
          }
        },
        audio: false
      }, {
        video: {
          facingMode: facing
        },
        audio: false
      }, {
        video: true,
        audio: false
      }];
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
      ferEmaRef.current = null;
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      const msg = err && err.name === 'NotAllowedError' ? 'Camera permission denied — tap Snap Photo or Upload Selfie below.' : 'Camera unavailable on this device — tap Snap Photo or Upload Selfie below.';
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
    const playNow = () => {
      v.play().catch(() => {});
    };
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
          result = window.FEREngine.predictMultiView ? await window.FEREngine.predictMultiView(videoEl, model, {
            includePreview: !silent
          }) : window.FEREngine.predictGrayscale48(window.FEREngine.imageElementToGrayscale48(videoEl), model);
        }
        if (silent && result && result.probabilities) {
          const prev = ferEmaRef.current;
          const smoothed = {};
          let bestLbl = result.emotion;
          let bestVal = -1;
          Object.keys(result.probabilities).forEach(lbl => {
            const cur = result.probabilities[lbl] || 0;
            const val = prev ? 0.55 * (prev[lbl] || 0) + 0.45 * cur : cur;
            smoothed[lbl] = Number(val.toFixed(4));
            if (val > bestVal) {
              bestVal = val;
              bestLbl = lbl;
            }
          });
          ferEmaRef.current = smoothed;
          result = {
            ...result,
            emotion: bestLbl,
            emoji: window.FEREngine && window.FEREngine.FER_EMOJIS && window.FEREngine.FER_EMOJIS[bestLbl] || result.emoji,
            confidence: Number(bestVal.toFixed(4)),
            probabilities: smoothed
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
          result = await window.FEREngine.predictFromDataUrl(dataUrlOrVideo, 'models/fer_weights.json');
        } else if (mode === 'backend') {
          const res = await fetch(`${backendUrl}/emotion/fer`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              image_base64: dataUrlOrVideo,
              apply_to_state: true
            })
          });
          if (res.ok) result = await res.json();
        }
      }
      if (!result) throw new Error('FER weights not available');
      setFerResult(result);
      if (result.emotion === 'happy') setMoodVal(2);else if (result.emotion === 'sad' || result.emotion === 'tired') setMoodVal(3);else if (result.emotion === 'surprised') setMoodVal(1);else setMoodVal(0);
      if (!silent && mode === 'backend' && typeof dataUrlOrVideo === 'string') {
        fetch(`${backendUrl}/emotion/fer`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            image_base64: dataUrlOrVideo,
            apply_to_state: true
          })
        }).catch(() => {});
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
    const tick = async () => {
      if (cancelled) return;
      await analyzeFerFromSource(null, true, {
        silent: true
      });
    };
    tick();
    const id = setInterval(tick, 900);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [showFerModal, cameraActive, liveScanActive, analyzeFerFromSource]);
  const clearFerScan = useCallback(() => {
    ferEmaRef.current = null;
    setFerResult(null);
    setFerPreviewUrl('');
    setFerError('');
  }, []);
  const testProviderConnection = useCallback(async () => {
    setApiTestStatus({
      loading: true,
      ok: null,
      msg: 'Testing connection...'
    });
    try {
      const def = FREE_PROVIDERS[tempApiProvider];
      const modelMap = {
        pollinations: tempPollinationsModel,
        groq: tempGroqModel,
        openrouter: tempOpenrouterModel,
        opencode_zen: tempOpencodeZenModel
      };
      const keyMap = {
        pollinations: '',
        groq: tempGroqKey,
        openrouter: tempOpenrouterKey,
        opencode_zen: tempOpencodeZenKey
      };
      const key = (keyMap[def.id] || '').trim();
      if (def.requiresKey && !key && tempMode === 'direct') {
        setApiTestStatus({
          loading: false,
          ok: false,
          msg: `Enter your ${def.name} API key first.`
        });
        return;
      }
      if (tempMode === 'backend') {
        const res = await fetch(`${tempBackendUrl}/health`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const h = await res.json();
        setApiTestStatus({
          loading: false,
          ok: true,
          msg: `Connected (${h.provider}, FER ${h.fer_ready ? 'ready' : 'off'})`
        });
      } else {
        const headers = {
          'Content-Type': 'application/json'
        };
        if (key) headers.Authorization = `Bearer ${key}`;
        if (def.id === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin || 'https://sofia.app';
          headers['X-Title'] = companionName || 'Sofia';
        }
        const res = await fetch(def.url, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: modelMap[def.id],
            messages: [{
              role: 'user',
              content: 'Say OK in 2 words.'
            }],
            max_tokens: 120
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const reply = (data?.choices?.[0]?.message?.content || data?.choices?.[0]?.message?.reasoning || 'OK').slice(0, 48);
        setApiTestStatus({
          loading: false,
          ok: true,
          msg: `${def.name} OK: "${reply}"`
        });
      }
    } catch (err) {
      setApiTestStatus({
        loading: false,
        ok: false,
        msg: `Error: ${err.message}`
      });
    }
  }, [tempApiProvider, tempPollinationsModel, tempGroqModel, tempOpenrouterModel, tempOpencodeZenModel, tempGroqKey, tempOpenrouterKey, tempOpencodeZenKey, tempMode, tempBackendUrl]);
  const saveSettings = useCallback(async () => {
    setBackendUrl(tempBackendUrl);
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
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            mod: currentMod,
            gender_mode: currentGenderMode,
            api_provider: tempApiProvider,
            thinking_mode: tempThinkingMode,
            pollinations_model: tempPollinationsModel,
            groq_key: tempGroqKey || undefined,
            groq_model: tempGroqModel,
            openrouter_key: tempOpenrouterKey || undefined,
            openrouter_model: tempOpenrouterModel,
            opencode_zen_key: tempOpencodeZenKey || undefined,
            opencode_zen_model: tempOpencodeZenModel
          })
        });
        await fetchBackendState(tempBackendUrl);
      } catch (e) {}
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
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            user_name: cleanUserName,
            bio: cleanUserBio
          })
        });
        await fetch(`${backendUrl}/profile/companion`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: cleanPartnerName,
            bio: cleanPartnerBio,
            avatar: cleanAvatar
          })
        });
      } catch (e) {}
    }
    setShowEditProfile(false);
    showToast(storageOk ? `Updated identity to ${cleanPartnerName}` : 'Profile updated (photo too large for local storage)');
  }, [tempUserName, tempUserBio, tempCompanionName, tempCompanionBio, tempCompanionAvatar, mode, backendUrl, showToast]);
  const handleReset = useCallback(async () => {
    if (!window.confirm('Reset conversation and bond progress?')) return;
    Object.values(typingIntervals.current).forEach(id => clearInterval(id));
    typingIntervals.current = {};
    voiceTimersRef.current.forEach(id => clearTimeout(id));
    voiceTimersRef.current = [];
    if (mode === 'backend') {
      try {
        await fetch(`${backendUrl}/reset`, {
          method: 'POST'
        });
      } catch (e) {}
    }
    const blank = {
      affection: 0,
      level: 1,
      xp: 0,
      streak: 1,
      messagesCount: 0,
      achievements: []
    };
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
    if (mode === 'backend') {
      fetchProfile(backendUrl);
      fetchBackendState(backendUrl);
    }
    showToast('Conversation reset');
  }, [mode, backendUrl, showToast, fetchProfile, fetchBackendState]);
  const intimacyInfo = useMemo(() => {
    const pts = localState.affection || 0;
    if (pts < 150) return {
      name: 'Sweethearts',
      nextMin: 0,
      nextMax: 150,
      color: 'from-rose-400 to-pink-500'
    };
    if (pts < 500) return {
      name: 'Close & Cozy',
      nextMin: 150,
      nextMax: 500,
      color: 'from-pink-500 to-rose-500'
    };
    if (pts < 2000) return {
      name: 'Head Over Heels',
      nextMin: 500,
      nextMax: 2000,
      color: 'from-rose-500 to-fuchsia-500'
    };
    return {
      name: 'Inseparable',
      nextMin: 2000,
      nextMax: 10000,
      color: 'from-purple-500 to-pink-500'
    };
  }, [localState.affection]);
  const intimacyProgress = useMemo(() => {
    const range = intimacyInfo.nextMax - intimacyInfo.nextMin;
    return Math.min(100, Math.max(0, (localState.affection - intimacyInfo.nextMin) / range * 100));
  }, [localState.affection, intimacyInfo]);
  const activeProviderCfg = FREE_PROVIDERS[apiProvider] || FREE_PROVIDERS.pollinations;
  return React.createElement("div", {
    className: "flex w-full overflow-hidden font-body app-shell-height",
    style: {
      paddingTop: 'env(safe-area-inset-top, 0px)'
    }
  }, React.createElement(ToastBanner, {
    toast: toastMsg,
    onDismiss: () => setToastMsg('')
  }), sidebarOpen && React.createElement("div", {
    className: "fixed inset-0 z-30 lg:hidden animate-fade-in",
    style: {
      backgroundColor: 'var(--color-scrim)'
    },
    onClick: () => setSidebarOpen(false),
    "aria-hidden": "true"
  }), React.createElement(SidebarPanel, {
    sidebarOpen: sidebarOpen,
    onCloseSidebar: () => setSidebarOpen(false),
    mode: mode,
    lastActiveModeLabel: lastActiveModeLabel,
    companionAvatar: companionAvatar,
    companionName: companionName,
    companionBio: companionBio,
    currentGenderMode: currentGenderMode,
    onChangeGender: g => {
      setCurrentGenderMode(g);
      if (mode === 'backend') {
        fetch(`${backendUrl}/settings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            gender_mode: g
          })
        }).catch(() => {});
      }
    },
    currentMod: currentMod,
    onChangeMod: m => {
      setCurrentMod(m);
      if (mode === 'backend') {
        fetch(`${backendUrl}/settings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            mod: m
          })
        }).catch(() => {});
      }
    },
    moodVal: moodVal,
    onChangeMood: setMoodVal,
    ferResult: ferResult,
    intimacyInfo: intimacyInfo,
    intimacyProgress: intimacyProgress,
    localState: localState,
    memories: memories,
    onAddMemory: tag => setMemories(p => p.includes(tag) ? p : [...p, tag]),
    onRemoveMemory: tag => setMemories(p => p.filter(t => t !== tag)),
    ttsEnabled: ttsEnabled,
    onToggleTts: () => setTtsEnabled(v => !v),
    responseStyle: responseStyle,
    onChangeStyle: setResponseStyle,
    theme: theme,
    onToggleTheme: () => setTheme(t => t === 'light' ? 'dark' : 'light'),
    onOpenEditProfile: () => {
      setSidebarOpen(false);
      setShowEditProfile(true);
    },
    onOpenFer: () => {
      setSidebarOpen(false);
      setShowFerModal(true);
    },
    onOpenSettings: () => {
      setSidebarOpen(false);
      setShowSettingsModal(true);
    },
    onOpenTinyAi: () => {
      setSidebarOpen(false);
      setShowTinyAiModal(true);
    },
    tinyAiStatus: tinyAiStatus,
    onOpenTinyTts: () => {
      setSidebarOpen(false);
      setShowTinyTtsModal(true);
    },
    tinyTtsStatus: tinyTtsStatus,
    onReset: handleReset
  }), React.createElement("main", {
    className: "flex-1 flex flex-col h-full relative z-10 min-w-0"
  }, React.createElement(TopAppBar, {
    sidebarOpen: sidebarOpen,
    onOpenSidebar: () => setSidebarOpen(true),
    companionAvatar: companionAvatar,
    companionName: companionName,
    currentMod: currentMod,
    providerName: mode === 'tiny_local' ? tinyAiStatus?.name || 'Tiny AI' : mode === 'local' ? 'Offline Rules' : activeProviderCfg.name,
    isTyping: isTyping,
    ferResult: ferResult,
    moodLabel: MOOD_STATES[moodVal].label,
    onOpenFer: () => setShowFerModal(true),
    onOpenGift: () => setShowGiftModal(true),
    onStartCall: callSession.startCall,
    onOpenSettings: () => setShowSettingsModal(true)
  }), React.createElement("div", {
    className: "flex-1 relative overflow-hidden flex flex-col"
  }, React.createElement("div", {
    ref: chatContainerRef,
    role: "log",
    "aria-live": "polite",
    "aria-label": "Conversation",
    onScroll: e => {
      const el = e.currentTarget;
      setShowScrollBottom(el.scrollHeight - el.scrollTop - el.clientHeight > 120);
    },
    className: "flex-1 overflow-y-auto overscroll-contain px-3 sm:px-6 pt-4 pb-3 space-y-2.5 max-w-3xl w-full mx-auto"
  }, messages.map((msg, idx) => {
    const prev = idx > 0 ? messages[idx - 1] : null;
    const isConsecutive = !!prev && prev.role === msg.role && new Date(msg.timestamp) - new Date(prev.timestamp) < 120000;
    return React.createElement(ChatMessageBubble, {
      key: msg.id,
      msg: msg,
      isConsecutive: isConsecutive,
      companionAvatar: companionAvatar,
      companionName: companionName,
      userName: userName,
      onOpenLightbox: setActiveLightboxImage
    });
  }), messages.length <= 1 && React.createElement(QuickStarters, {
    providerName: mode === 'tiny_local' ? tinyAiStatus?.name || 'Tiny AI' : mode === 'local' ? 'Offline Rules' : activeProviderCfg.name,
    onSelect: handleSendMessage
  }), isTyping && React.createElement("div", {
    className: "flex gap-2.5 items-center mt-2"
  }, React.createElement("div", {
    className: "w-8 h-8 rounded-full overflow-hidden border border-pastelPink-200 dark:border-plum-700 shrink-0"
  }, React.createElement("img", {
    src: companionAvatar,
    alt: "",
    className: "w-full h-full object-cover"
  })), React.createElement("div", {
    className: "bubble-ai rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5",
    "aria-label": `${companionName} is typing`
  }, React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot"
  }), React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot"
  }), React.createElement("span", {
    className: "w-2 h-2 rounded-full bg-pastelPink-500 dark:bg-plum-400 typing-dot"
  })))), showScrollBottom && React.createElement("button", {
    type: "button",
    onClick: () => {
      setShowScrollBottom(false);
      scrollToBottom(true);
    },
    "aria-label": "Scroll to latest message",
    className: "touch-target absolute bottom-3 right-4 z-20 rounded-full surface-modal flex items-center justify-center text-pastelPink-600 dark:text-plum-200 btn-press"
  }, React.createElement(Icon, {
    name: "chevronDown",
    className: "w-5 h-5"
  }))), React.createElement(ChatComposer, {
    companionName: companionName,
    companionAvatar: companionAvatar,
    inputValue: inputValue,
    onChangeInput: setInputValue,
    onSend: handleSendMessage,
    isListening: chatDictation.isListening,
    listeningPartial: chatDictation.partialText,
    onToggleVoice: chatDictation.toggleDictation,
    showEmojiPicker: showEmojiPicker,
    onToggleEmojiPicker: () => setShowEmojiPicker(v => !v),
    onInsertEmoji: em => {
      setInputValue(p => p + em);
      setShowEmojiPicker(false);
      textareaRef.current?.focus();
    },
    textareaRef: textareaRef
  })), React.createElement(FerScannerModal, {
    isOpen: showFerModal,
    onClose: () => {
      stopCamera();
      setShowFerModal(false);
    },
    companionName: companionName,
    cameraActive: cameraActive,
    cameraFacing: cameraFacing,
    liveScanActive: liveScanActive,
    onToggleLiveScan: () => setLiveScanActive(v => !v),
    onToggleFacing: toggleCameraFacing,
    ferBusy: ferBusy,
    ferPreviewUrl: ferPreviewUrl,
    ferError: ferError,
    ferResult: ferResult,
    videoRef: videoRef,
    onStartCamera: startCamera,
    onStopCamera: stopCamera,
    onAnalyze: analyzeFerFromSource,
    onClearScan: clearFerScan,
    onSyncChat: () => {
      const emoText = `I just scanned my expression (${ferResult.emotion}). How are you feeling with me right now?`;
      stopCamera();
      setShowFerModal(false);
      handleSendMessage(emoText);
    }
  }), React.createElement(GiftTrayModal, {
    isOpen: showGiftModal,
    onClose: () => setShowGiftModal(false),
    companionName: companionName,
    giftNote: giftNote,
    onChangeGiftNote: setGiftNote,
    onSendGift: handleSendGift
  }), React.createElement(SettingsModal, {
    isOpen: showSettingsModal,
    onClose: () => setShowSettingsModal(false),
    tempTheme: tempTheme,
    setTempTheme: setTempTheme,
    tempMode: tempMode,
    setTempMode: setTempMode,
    tempBackendUrl: tempBackendUrl,
    setTempBackendUrl: setTempBackendUrl,
    tempApiProvider: tempApiProvider,
    setTempApiProvider: setTempApiProvider,
    tempPollinationsModel: tempPollinationsModel,
    setTempPollinationsModel: setTempPollinationsModel,
    tempGroqKey: tempGroqKey,
    setTempGroqKey: setTempGroqKey,
    tempGroqModel: tempGroqModel,
    setTempGroqModel: setTempGroqModel,
    tempOpenrouterKey: tempOpenrouterKey,
    setTempOpenrouterKey: setTempOpenrouterKey,
    tempOpenrouterModel: tempOpenrouterModel,
    setTempOpenrouterModel: setTempOpenrouterModel,
    tempOpencodeZenKey: tempOpencodeZenKey,
    setTempOpencodeZenKey: setTempOpencodeZenKey,
    tempOpencodeZenModel: tempOpencodeZenModel,
    setTempOpencodeZenModel: setTempOpencodeZenModel,
    tempThinkingMode: tempThinkingMode,
    setTempThinkingMode: setTempThinkingMode,
    backendProvidersInfo: backendProvidersInfo,
    apiTestStatus: apiTestStatus,
    onTestConnection: testProviderConnection,
    onOpenTinyAi: () => {
      setShowSettingsModal(false);
      setShowTinyAiModal(true);
    },
    tinyAiStatus: tinyAiStatus,
    onOpenTinyTts: () => {
      setShowSettingsModal(false);
      setShowTinyTtsModal(true);
    },
    tinyTtsStatus: tinyTtsStatus,
    onSave: saveSettings
  }), React.createElement(TinyAiModal, {
    isOpen: showTinyAiModal,
    onClose: () => setShowTinyAiModal(false),
    tinyAiStatus: tinyAiStatus,
    cachedModels: cachedTinyModels,
    downloadProgress: tinyDownloadProgress,
    downloadingId: tinyDownloadingId,
    tinyError: tinyError,
    onDownloadModel: handleDownloadTinyModel,
    onCancelDownload: () => {
      if (window.LocalTinyAI) window.LocalTinyAI.cancelActiveDownload();
    },
    onDeleteModel: handleDeleteTinyModel,
    onLoadLocalFile: handleLoadLocalTinyFile
  }), React.createElement(TinyTtsModal, {
    isOpen: showTinyTtsModal,
    onClose: () => setShowTinyTtsModal(false),
    tinyTtsStatus: tinyTtsStatus,
    cachedVoices: cachedTtsVoices,
    downloadProgress: ttsDownloadProgress,
    downloadingId: ttsDownloadingId,
    ttsError: ttsError,
    currentGenderMode: currentGenderMode,
    speechLang: callSession.speechLang,
    onDownloadVoice: handleDownloadTinyTtsVoice,
    onCancelDownload: () => {
      if (window.LocalTinyTTS) window.LocalTinyTTS.cancelActiveDownload();
    },
    onDeleteVoice: handleDeleteTinyTtsVoice,
    onTestVoice: handleTestTinyTtsVoice
  }), React.createElement(EditProfileModal, {
    isOpen: showEditProfile,
    onClose: () => setShowEditProfile(false),
    tempCompanionAvatar: tempCompanionAvatar,
    setTempCompanionAvatar: setTempCompanionAvatar,
    tempCompanionName: tempCompanionName,
    setTempCompanionName: setTempCompanionName,
    tempCompanionBio: tempCompanionBio,
    setTempCompanionBio: setTempCompanionBio,
    tempUserName: tempUserName,
    setTempUserName: setTempUserName,
    tempUserBio: tempUserBio,
    setTempUserBio: setTempUserBio,
    onSave: saveEditProfile
  }), React.createElement(CallOverlayModal, {
    activeCall: callSession.activeCall,
    companionAvatar: companionAvatar,
    companionName: companionName,
    callStatus: callSession.callStatus,
    callPhase: callSession.callPhase,
    callTime: callSession.callTime,
    isMuted: callSession.isMuted,
    speakerOn: callSession.speakerOn,
    videoOn: callSession.videoOn,
    micLevel: callSession.micLevel,
    liveTranscript: callSession.liveTranscript,
    companionLine: callSession.companionLine,
    speechAvailable: callSession.speechAvailable,
    speechStatusMsg: callSession.speechStatusMsg,
    speechLang: callSession.speechLang,
    onChangeSpeechLang: callSession.setSpeechLang,
    onTapOrb: callSession.tapCallOrb,
    callVideoRef: callSession.callVideoRef,
    onToggleMute: callSession.toggleMute,
    onToggleSpeaker: callSession.toggleSpeaker,
    onToggleVideo: callSession.toggleVideo,
    onSendCallText: callSession.sendCallUtterance,
    onEndCall: callSession.endCall
  }), React.createElement(LightboxModal, {
    imageUrl: activeLightboxImage,
    onClose: () => setActiveLightboxImage(null)
  }));
};
class UIErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errMsg: ''
    };
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errMsg: error?.message || 'Unexpected UI error'
    };
  }
  render() {
    if (this.state.hasError) {
      return React.createElement("div", {
        className: "min-h-screen flex items-center justify-center p-6 text-center bg-cream-50 dark:bg-plum-950 text-slate-900 dark:text-white"
      }, React.createElement("div", {
        className: "surface-modal max-w-sm w-full rounded-3xl p-6 space-y-4"
      }, React.createElement("h2", {
        className: "font-heading font-bold text-lg"
      }, "Something went wrong"), React.createElement("p", {
        className: "text-xs opacity-80 break-words"
      }, this.state.errMsg), React.createElement("button", {
        type: "button",
        onClick: () => this.setState({
          hasError: false,
          errMsg: ''
        }),
        className: "w-full min-h-[44px] rounded-xl bg-pastelPink-500 text-white text-xs font-bold"
      }, "Recover Screen")));
    }
    return this.props.children;
  }
}
const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(React.createElement(UIErrorBoundary, null, React.createElement(App, null)));