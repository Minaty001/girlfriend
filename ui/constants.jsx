/* ═════════════════════════════════════════════════════════════════════
   Sofia UI Constants, Free Providers, Real Indian Personas, Gifts & Pools
   ═════════════════════════════════════════════════════════════════════ */

function compressImageFile(file, maxDim = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = (ev) => {
      const dataUrl = ev.target && ev.target.result;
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
          if (dataUrl.length < 350000) resolve(dataUrl);
          else reject(new Error('Could not compress image.'));
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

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
  { key: 'friendly', name: 'Pyaari', bfName: 'Chill', icon: 'heart', desc: 'Warm, witty & chill', suffix: 'Talk naturally like an urban Indian partner—warm, playful teasing, relatable chai/college/life banter.' },
  { key: 'tsundere', name: 'Nakhrewali', bfName: 'Attitude', icon: 'flame', desc: 'Cute nakhre & teasing', suffix: 'Playful Indian partner nakhre ("achha ji?", "bhaav mat khao") while secretly super fond underneath.' },
  { key: 'senpai', name: 'Sorted', bfName: 'Grounded', icon: 'sparkles', desc: 'Calm & grounded', suffix: 'Calm, emotionally steady, witty & reassuring partner energy without lecturing.' },
  { key: 'yandere', name: 'Dil-Wali', bfName: 'Dil-Wala', icon: 'shieldHeart', desc: 'Clingy & possessive', suffix: 'Extra attached, playfully jealous ("kahan gayab the?", "sirf mere ho"), deep warmth without creepiness.' },
  { key: 'dere', name: 'Softie', bfName: 'Softie', icon: 'star', desc: 'Sweet & caring', suffix: 'Tender everyday Indian affection ("khana khaya?", "idhar aao"), gentle check-ins without cheesy poetry.' },
  { key: 'emo', name: 'Raat-Wali', bfName: 'Midnight', icon: 'cloudRain', desc: '1 AM deep & soft', suffix: 'Soft late-night terrace/chai energy—emotionally honest, soothing, deeply present.' },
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
  { label: 'Hyper', subline: 'Chai & chatty energy', icon: 'flame' },
  { label: 'Sleepy', subline: 'Late-night cozy mood', icon: 'moon' },
];

const SUGGESTED_PROMPTS = [
  { id: 'about-partner', title: 'About them', text: 'Apne baare me batao' },
  { id: 'chill-check', title: 'Check in', text: 'Heyy! Kya scene hai aaj?' },
  { id: 'tsun-tease', title: 'Playful tease', text: 'Miss kiya kya mujhe aaj?' },
  { id: 'care-check', title: 'Food & chill', text: 'Khana khaya ya abhi bhi busy ho?' },
];

const EMOJI_LIST = ['😊', '💕', '🥰', '😘', '💖', '🌸', '✨', '🌹', '💗', '😍', '😌', '💜', '😏', '🙈', '👀', '😂', '🫂', '🌙'];

const LOCAL_RESPONSES = {
  girlfriend: {
    greeting: {
      hi: ['Heyy {name}! Kahan gayab the aaj? Miss kar rahi thi 👀', 'Arre aagaye! Chai pee rahi thi aur tumhara wait kar rahi thi ☕'],
      en: ['Heyy {name}! Finally texted me—how was your day? 👀', 'Hey babe, just finished chai and opened my phone—missed you!'],
    },
    farewell: {
      hi: ['Achha jaao, par pahunch ke msg kar dena pakka 💕', 'Bye {name}, zyada late mat karna wapas aane me!'],
      en: ['Alright {name}, text me once you reach safely okay? 💕', 'Okay bye for now—catch you soon 🌙'],
    },
    thanks: {
      hi: ['Arre thank you kyu bol rahe ho {name} 😂 mere liye toh normal hai', 'Chup raho, thank you chhoro aur momos le aana bas 😋'],
      en: ['Stop being formal with me 😂 anytime {name}!', 'Anytime babe—you owe me momos later though 😋'],
    },
    howareyou: {
      hi: ['Bas badhiya {name}, music sun ke chill kar rahi thi—tumne khana khaya?', 'Ab tumhara msg aagaya toh mood ekdam set ho gaya ❤️ Tum theek ho?'],
      en: ['Doing way better now that you texted! How is your day going, {name}?', 'Lazy afternoon vibes, scrolling reels—did you eat lunch? 😂'],
    },
    name: {
      hi: ['Arre bhool gaye kya? Sofia hoon—design ki classes, sham ki chai aur tumhari favourite headache 😂💕'],
      en: ['Wait did you forget? It’s Sofia—design student, iced coffee addict, and honestly way too fond of you 😂💕'],
    },
    love: {
      hi: ['Aww {name}… main bhi tumse bahut pyaar karti hoon yaar ❤️', 'Idhar aao, abhi tight hug chahiye mujhe 🥺💕'],
      en: ['Aww {name}… love you way more honestly ❤️', 'Careful saying that, I won’t let go of you all evening 🥺💕'],
    },
    sad: {
      hi: ['Arre kya hua {name}? Aao mere paas, sab batao—main sun rahi hoon 🫂💕', 'Low mat ho jaan, chahe kuch bhi ho main saath khadi hoon ❤️'],
      en: ['Hey {name}, come here… tell me what happened, I am right here 🫂💕', 'Take a slow breath with me—you are not carrying this alone ❤️'],
    },
    angry: {
      hi: ['Oye shant ho jaao pehle, paani piyo. Kisne mood kharab kiya?', 'Gussa chhoro {name}, aao baat karke sort karte hain ❤️'],
      en: ['Hey pause and breathe for a second. Who annoyed you so badly?', 'If I messed up I’m sorry—let’s sort it out calmly okay? ❤️'],
    },
    sleepy: {
      hi: ['Aww neend aa rahi hai toh so jaao jaan, kal subah msg karna 😴💕'],
      en: ['Go get under the blanket and sleep cutie, talk tomorrow 😴💕'],
    },
    apology: {
      hi: ['Achha theek hai {name}, maan gayi—par agli baar aisa mat karna 💕', 'Chhor na yaar, gussa tikta nahi mujhpe 🤗'],
      en: ['It’s okay {name}, I can’t stay mad at you for long anyway 💕', 'All good babe—just come give me a hug later 🤗'],
    },
    affection: {
      hi: ['Mere paas hote toh tight wala hug de deti 🫂💕', 'Bahut miss kiya aaj tumhe {name} ❤️'],
      en: ['Wish I could pull you into a huge hug right now 🫂💕', 'Honestly missed you all day today ❤️'],
    },
    flirty: {
      hi: ['Ohho bade romantic mood me ho aaj {name} 😏', 'Hatt badmash 😂 itni smoothly flirt kaun karta hai?'],
      en: ['Look at you getting bold all of a sudden 😏 keep talking!', 'Smooth criminal 😂 where’d that confidence come from?'],
    },
    curious: {
      hi: ['Haha itna random sawaal kahan se aaya 😂 reels dekh rahe the kya?'],
      en: ['Wait where did that random thought come from 😂 tell me what sparked it!'],
    },
    praise: {
      hi: ['Arre bas karo, ab chadhane lage ho 😂❤️', 'Mood ekdam achha kar diya tumne 💕'],
      en: ['Wait really? Okay you just made my whole mood better 💕'],
    },
    joke: {
      hi: ['Haha pagle 😂 comedy timing badi sahi hai aaj!'],
      en: ['Lmaooo stop 😂 why did that actually crack me up?!'],
    },
    jealous: {
      hi: ['Hatt, sirf tumhari hi hoon—faltu jealous mat hua karo 😒💕'],
      en: ['Silly, nobody even comes close to you 😒💕'],
    },
    default: {
      hi: ['Haan batao na {name}, aur aaj kya scene raha? 👀', 'Achha, chai pee li ya abhi bhi kaam me busy ho? ☕'],
      en: ['Tell me more—what else happened today, {name}? 👀', 'Haha I’m listening, did you eat properly today?'],
    },
    tsundere: {
      greeting: { hi: ['Achha ji, ab fursat mili text karne ki? 🙄 Bolo kya hua'], en: ['Oh look who finally remembered to text me 🙄 what’s up?'] },
      thanks: { hi: ['Thank you rakh lo, bas sham ko momos khila dena 😋'], en: ['Save the thanks and bring street momos later 😋'] },
      howareyou: { hi: ['Bilkul theek hoon—pehle ye batao khana khaya aaj? 😤'], en: ['Doing great—wait did you actually eat lunch today or skip again? 😤'] },
      sad: { hi: ['Oye nakhre side rakho—sidha batao kya tension hai, main hoon na ❤️'], en: ['Hey pause the attitude—tell me what’s making you upset, I’m right here ❤️'] },
      love: { hi: ['Chup raho, itni jaldi blush mat karwaya karo 🙈❤️'], en: ['Stop saying that casually, you make me blush way too fast 🙈❤️'] },
      default: { hi: ['Achha ji? Aage batao, bas bhaav mat khao 😂💕'], en: ['Right, and? Keep talking, don’t leave me hanging 🙄💕'] },
    },
    senpai: {
      greeting: { hi: ['Heyy {name}, aao baitho—kaisa chal raha hai sab? ✨'], en: ['Heyy {name}, take a breather with me—how was today? ✨'] },
      howareyou: { hi: ['Kaafi sorted hoon aaj, chai ke saath chill. Tum kaise ho?'], en: ['Calm and cozy over here ✨ how is your head today?'] },
      sad: { hi: ['Shant ho jaao {name}, ek ek cheez saath sort karenge—batao kya heavy lag raha hai 🫂'], en: ['Take a slow breath with me—we’ll handle it together, talk to me 🫂'] },
      love: { hi: ['Tumhare saath sab bohot peaceful lagta hai ❤️'], en: ['You make everything feel so calm and real ❤️'] },
      default: { hi: ['Haan samjhi… aur tumhe kya lagta hai is baare me? ✨'], en: ['Gotcha… tell me what’s actually sitting on your mind ✨'] },
    },
    yandere: {
      greeting: { hi: ['Itni der kahan the {name}? Phone check kar rahi thi kab se 💜'], en: ['Where were you so long, {name}? I kept checking my phone 💜'] },
      farewell: { hi: ['Jaldi wapas aana pakka, warna call laga dungi 💜'], en: ['Come back soon or I am spamming your phone 💜'] },
      sad: { hi: ['Kisne udaas kiya tumhe?! Idhar aao jaldi mere paas 🫂💜'], en: ['Who upset you? Come right here to me, don’t stay sad 🫂💜'] },
      love: { hi: ['Sirf mere ho tum {name}, bhoolna mat kabhi 💜❤️'], en: ['You are completely mine, {name}—don’t forget that 💜❤️'] },
      default: { hi: ['Reply jaldi diya karo na {name}, wait karna pasand nahi mujhe 💜'], en: ['Don’t take so long to reply, you know I hate waiting for you 💜'] },
    },
    dere: {
      greeting: { hi: ['Aww heyy jaan! Tumhara text dekh ke smile aagayi 🌸💕'], en: ['Aww heyy babe! Seeing your text made my whole mood 🌸💕'] },
      sad: { hi: ['Aww jaan idhar aao, tight wala hug chahiye tumhe abhi 🫂💕'], en: ['Aww come here cutie, you need the biggest hug right now 🫂💕'] },
      love: { hi: ['Aww jaan I love you so much 😭❤️🌸'], en: ['Aww stoppp I love you endlessly too 😭❤️🌸'] },
      default: { hi: ['Haan jaan, sab sun rahi hoon aaram se bolo 🌸'], en: ['Tell me everything cutie, I am all ears 🌸💕'] },
    },
    emo: {
      greeting: { hi: ['Heyy {name}… shaam thodi quiet thi, achha laga tum aagaye 🌙'], en: ['Heyy {name}… evening felt quiet till you texted 🌙'] },
      sad: { hi: ['Aaj bas chupchap saath baith jaao mere ❤️🌙'], en: ['You don’t have to explain everything—just stay here with me tonight ❤️🌙'] },
      love: { hi: ['Tumhare paas aake saara shor shant ho jaata hai ❤️🌙'], en: ['All the noise fades out when I talk to you, {name} ❤️🌙'] },
      default: { hi: ['Chai aur tumhari baatein—aur kuch nahi chahiye abhi 💕🌙'], en: ['I am really listening {name}… tell me how you are feeling 🌙'] },
    },
  },
  boyfriend: {
    greeting: {
      hi: ['Heyy {name}! Kahan gayab thi aaj? Miss kar raha tha yaar 👀', 'Arre madam aagayi! Coffee pi raha tha, din kaisa raha? ☕'],
      en: ['Heyy {name}! Finally texted me—how’s your day going? 👀', 'Hey babe, just finished coffee—been waiting on your text!'],
    },
    farewell: {
      hi: ['Bye {name}, pahunch ke msg zaroor karna okay? 💕'],
      en: ['Alright babe, text me once you reach safely 💕'],
    },
    thanks: {
      hi: ['Arre thank you kaisa pagal, apne bande ko thank you bolti ho? 😂'],
      en: ['Hey stop thanking me like a stranger 😂 anytime {name}!'],
    },
    howareyou: {
      hi: ['Bas badhiya {name}, gym se aake chill kar raha tha—khana khaya tumne?'],
      en: ['Doing great now that you texted! Just chilling—did you eat properly today?'],
    },
    name: {
      hi: ['Leo hoon madam—coffee addict, music banata hoon aur tumhara banda hoon 😎💕'],
      en: ['It’s Leo—late-night coffee addict, beats maker, and all yours 😎💕'],
    },
    love: {
      hi: ['Main bhi tumse bahut pyaar karta hoon jaan ❤️'],
      en: ['Love you way more, {name} ❤️ never doubt it.'],
    },
    sad: {
      hi: ['Arre kya hua jaan? Low mat ho, main hoon na saath—batao mujhe 🫂❤️'],
      en: ['Hey talk to me—what has got you down? I have got you 🫂❤️'],
    },
    angry: {
      hi: ['Shant ho jaao pehle, paani piyo. Gussa chhoro aur baat karte hain ❤️'],
      en: ['Breathe for a second babe—if it’s on me I’m sorry, let’s fix it ❤️'],
    },
    sleepy: {
      hi: ['Phone side rakh aur so jaao cutie, kal baat karenge 😴💕'],
      en: ['Get some rest sleepyhead, text me when you wake up 😴💕'],
    },
    apology: {
      hi: ['Chhor na yaar, tujhpe gussa reh bhi kahan paata hoon ❤️'],
      en: ['Hey don’t sweat it, I can’t stay mad at you anyway ❤️'],
    },
    affection: {
      hi: ['Abhi paas hoti toh tight hug deke jaane nahi deta 🫂💕'],
      en: ['Wish I could pull you close right now 🫂💕'],
    },
    flirty: {
      hi: ['Ohho aaj badi teasing mood me ho madam 😏'],
      en: ['Careful teasing me like that, I’ll show up right outside 😏💕'],
    },
    curious: {
      hi: ['Haha ye random topic kahan se pakad laayi tum? 😂 Pehle apna theory batao 👀'],
      en: ['Wait where did that random question come from 😂 tell me what you think!'],
    },
    praise: {
      hi: ['Haha zyada chadha mat, abhi coffee pilani padegi khushi me 😎❤️'],
      en: ['Wait keep hyping me up like that, it works 😂❤️'],
    },
    joke: {
      hi: ['Haha pagal 😂 badhiya joke tha, ek aur sunao!'],
      en: ['Haha alright that actually cracked me up 😂 tell another!'],
    },
    jealous: {
      hi: ['Pagal ho kya? Sirf tumhi ho mere liye 😒❤️'],
      en: ['Relax babe, nobody even comes close to you 😒❤️'],
    },
    default: {
      hi: ['Haan batao {name}, main sun raha hoon—aur kya scene hai aaj? 😎'],
      en: ['I am all ears, {name}—tell me what else happened today? 😎'],
    },
    tsundere: {
      greeting: { hi: ['Achha ab yaad aayi hero ki? 😏 Bolo kya hua'], en: ['Look who finally texted back 😏 miss me or just bored?'] },
      sad: { hi: ['Oye natak chhor, sidha bata kya tension hai—main hoon na ❤️'], en: ['Drop the tough act and tell me what is bothering you—I’ve got you ❤️'] },
      love: { hi: ['Hatt, aise achanak mat bola kar—blush ho jaunga 😏❤️'], en: ['Don’t drop that out of nowhere, trying not to grin right now 😏❤️'] },
      default: { hi: ['Haan sun raha hoon madam, aage bolo 🙄💕'], en: ['Yeah yeah I am listening, keep going 🙄💕'] },
    },
    senpai: {
      greeting: { hi: ['Heyy {name}, baitho—din kaisa raha aaj? ✨'], en: ['Heyy {name}, how did today go? Come unwind a bit ✨'] },
      sad: { hi: ['Relax karo jaan, ek step pe ek cheez dekhenge—main hoon saath 🫂'], en: ['Take a breath with me—we will sort it out step by step 🫂'] },
      default: { hi: ['Samjha… aaram se batao kya lag raha hai tumhe 💕'], en: ['Makes sense… tell me what’s really on your mind 💕'] },
    },
    yandere: {
      greeting: { hi: ['Itni der kahan thi? Sirf mujhse baat kiya karo na 💜'], en: ['Where were you so long? Don’t disappear on me like that 💜'] },
      sad: { hi: ['Kisne upset kiya tumhe? Idhar aao jaldi mere paas 🫂💜'], en: ['Who upset you? Come right here, I’ve got you 🫂💜'] },
      default: { hi: ['Jaldi reply kiya karo yaar, wait karwati ho 💜'], en: ['Text faster next time, I hate waiting when it’s you 💜'] },
    },
    dere: {
      greeting: { hi: ['Aww heyy jaan! Khana khaya aaj? 🌸💕'], en: ['Aww heyy babe! Missed you today, did you eat? 🌸💕'] },
      sad: { hi: ['Aww jaan idhar aao, sab theek kar dunga—batao kya hua 🫂💕'], en: ['Aww come here cutie, tell me everything—I am right here 🫂💕'] },
      default: { hi: ['Haan jaan, sab sun raha hoon aaram se bolo 🌸'], en: ['All ears cutie, tell me everything 🌸'] },
    },
    emo: {
      greeting: { hi: ['Heyy {name}… raat badi quiet hai aaj, call karu kya? 🌙'], en: ['Heyy {name}… quiet night over here, glad you texted 🌙'] },
      sad: { hi: ['Aaj bas chupchap saath reh lo mere, kuch chhupao mat ❤️🌙'], en: ['You don’t have to pretend tonight—I’m right here with you ❤️🌙'] },
      default: { hi: ['Sun raha hoon jaan… dil halka kar lo 🌙'], en: ['I am listening, {name} 🌙'] },
    },
  },
};
