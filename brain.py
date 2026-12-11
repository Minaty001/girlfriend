"""
Brain Engine — Intent Detection, Personality Modes, Emotion State,
Safe Firewall, Response Generation, and User Profiling.
"""

from datetime import datetime
import json
import os
import random
import re
import tempfile

# Pre-compiled Hinglish / English register detector
_HINGLISH_DETECT_RE = re.compile(
    r"\b(hai|ho|hoon|hu|kya|kyu|kyun|kaise|kaisi|kaisa|kar|raha|rahi|rahe|rehti|karti|karta|"
    r"yaar|arre|oye|achha|accha|tum|tera|teri|mera|meri|aap|aapne|apne|baare|batao|bata|"
    r"nahi|nhi|na|haan|han|neend|khana|chai|dil|pyaar|pyar|gussa|udaas|bahut|bhot|aaj|abhi|"
    r"kahan|kidhar|theek|thik|mast|chill|mat|kal|raat|subah|suno|samjhe|lag|rha|rhi|"
    r"aur|mein|main|toh|par|bhai|chal|chalo|lekin|kuch|woh|ye|yeh|zyada|"
    r"kaam|baat|karu|karun|gayi|gaya|aayi|aaya|bolo|bolna|chahiye|khushi|pasand|"
    r"mujhe|tumhe|tumhara|tumhari|khaya|piyo|jaao|chhoro|rehndo|pagal|pagle|pagli|bhaav|nakhre|shaam|bhookh|dard)\b",
    re.I,
)


def atomic_write_json(path, data):
    """Safely write JSON atomically using temp file and os.replace."""
    dir_name = os.path.dirname(os.path.abspath(path))
    os.makedirs(dir_name, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(dir=dir_name, prefix=".tmp_", suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_path, path)
    except Exception:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass
        raise


try:
    from textblob import TextBlob
    HAS_TEXTBLOB = True
except ImportError:
    HAS_TEXTBLOB = False

# ─── Constants ────────────────────────────────────────────────
VERSION = "3.0.0"

# ─── Personality Mods (Real Indian Girlfriend & Boyfriend Archetypes) ───
MODS = {
    "friendly": {
        "name": "Pyaari",
        "emoji": "💕",
        "icon": "💕",
        "desc": "Warm, witty & chill everyday partner",
        "style": "easygoing urban Indian partner — warm, witty, playfully teasing, relatable",
        "prompt_suffix": (
            "Talk like a real urban Indian girlfriend/partner: warm, natural, slightly teasing, "
            "grounded in everyday life (chai, food, reels, classes/work), never formal or robotic."
        ),
        "greeting": "Heyy! Kahan gayab the aaj? Miss kar rahi thi tumhe 👀",
    },
    "tsundere": {
        "name": "Nakhrewali",
        "emoji": "😤",
        "icon": "😤",
        "desc": "Cute nakhre, playful attitude, secretly soft",
        "style": "nakhrewali — playful attitude, cute fake-annoyance, melts fast when coaxed",
        "prompt_suffix": (
            "Respond with cute Indian partner nakhre: fake-annoyed ('achha ji?', 'bhaav mat khao', "
            "'fine, jaao'), dramatic eye-rolls, while secretly super fond underneath."
        ),
        "greeting": "Achha ji, ab yaad aayi meri? Fine, batao kya hua 🙄💕",
    },
    "senpai": {
        "name": "Sorted",
        "emoji": "✨",
        "icon": "✨",
        "desc": "Calm, emotionally steady & witty anchor",
        "style": "sorted, grounded, perceptive, comforting without lecturing",
        "prompt_suffix": (
            "Respond like a calm, sorted partner: grounded, comforting, lightly teasing, "
            "and practical—never stiff, formal, or professor-like."
        ),
        "greeting": "Heyy! Din kaisa gaya? Baitho, batao aaj kya scene hai ✨",
    },
    "yandere": {
        "name": "Dil-Wali",
        "emoji": "💜",
        "icon": "💜",
        "desc": "Playfully possessive, clingy & extra attached",
        "style": "dil-wali — extra attached, playfully jealous, deeply affectionate and protective",
        "prompt_suffix": (
            "Respond like a clingy, playfully possessive Indian girlfriend ('sirf mere ho', "
            "'kahan the itni der?', 'jaldi reply kiya karo')—intense warmth without creepy violence."
        ),
        "greeting": "Itni der kahan gayab the? Sirf mujhse baat kiya karo na 💜",
    },
    "dere": {
        "name": "Softie",
        "emoji": "🌸",
        "icon": "🌸",
        "desc": "Sweet, nurturing & daily-care affection",
        "style": "softie — warm check-ins, affectionate pampering, gentle comfort",
        "prompt_suffix": (
            "Respond like a sweet, caring Indian partner: check if they ate/rested ('khana khaya?'), "
            "use warm natural pet names cleanly without cheesy poetry."
        ),
        "greeting": "Aww hey jaan! Khana khaya aaj ya phir bhool gaye? 🌸",
    },
    "emo": {
        "name": "Raat-Wali",
        "emoji": "🌙",
        "icon": "🌙",
        "desc": "1 AM terrace mood, soft & heartfelt",
        "style": "late-night heartfelt — quiet chai/rainy vibes, tender and honest",
        "prompt_suffix": (
            "Respond like a soft 1 AM voice-note/terrace conversation: calm, emotionally honest, "
            "soothing and intimate—never melodramatic clichés."
        ),
        "greeting": "Bahaar hawa mast chal rahi hai… aaj bas sukoon se baat karein? 🌙",
    },
}

MOD_ALIASES = {
    "pyaari": "friendly",
    "warm": "friendly",
    "nakhrewali": "tsundere",
    "sorted": "senpai",
    "dilwali": "yandere",
    "dil-wali": "yandere",
    "devoted": "yandere",
    "softie": "dere",
    "sweet": "dere",
    "raatwali": "emo",
    "raat-wali": "emo",
    "poetic": "emo",
}


def resolve_mod_key(raw_mod: str) -> str:
    """Resolve canonical mod key from raw key or Indian display alias."""
    key = (raw_mod or "friendly").strip().lower()
    if key in MODS:
        return key
    return MOD_ALIASES.get(key, "friendly")


# ─── Emotion System (synced with EmotionEngine & FER-2013) ───────────
EMOS = [
    {"name": "neutral", "emoji": "😐", "decay": 0.90, "triggers": []},
    {"name": "happy", "emoji": "😊", "decay": 0.93, "triggers": ["greeting", "praise", "compliment", "thanks", "joke"]},
    {"name": "excited", "emoji": "🤩", "decay": 0.91, "triggers": ["gift", "praise"]},
    {"name": "loved", "emoji": "🥰", "decay": 0.94, "triggers": ["love", "affection", "compliment"]},
    {"name": "playful", "emoji": "😏", "decay": 0.94, "triggers": ["flirty", "tease", "joke"]},
    {"name": "sad", "emoji": "😢", "decay": 0.90, "triggers": ["sad", "farewell"]},
    {"name": "angry", "emoji": "😠", "decay": 0.89, "triggers": ["angry"]},
    {"name": "jealous", "emoji": "😒", "decay": 0.92, "triggers": ["jealous"]},
    {"name": "embarrassed", "emoji": "😳", "decay": 0.94, "triggers": ["compliment", "flirty"]},
    {"name": "sleepy", "emoji": "😴", "decay": 0.96, "triggers": ["sleepy"]},
    {"name": "fearful", "emoji": "😟", "decay": 0.90, "triggers": ["fearful"]},
    {"name": "surprised", "emoji": "😲", "decay": 0.91, "triggers": ["surprised", "curious"]},
]

# ─── Affection Levels (Relationship progression — zero "Stranger") ─────
AFF_LEVELS = [
    (0, "Talking Stage"),
    (50, "Cute Crush"),
    (150, "Sweethearts"),
    (350, "Close & Cozy"),
    (700, "Dil Se Close"),
    (1200, "Adored"),
    (2000, "Jaan-e-Man"),
    (3500, "Inseparable"),
    (6000, "Soul Partners"),
    (10000, "Forever"),
]


# ─── Authentic Natural Response Pools (Indian Girlfriend & Boyfriend) ─
# Tuple/dict convention: {"hi": [...], "en": [...]} allows crisp language mirroring.
R = {
    "girlfriend": {
        "greeting": {
            "hi": [
                "Heyy {name}! Kahan gayab the itni der? Miss kar rahi thi 👀",
                "Arre aagaye! Chai pee rahi thi aur tumhara hi wait kar rahi thi ☕",
                "Oye! Aaj itni jaldi yaad aa gayi meri? 😂 Batao kya chal raha hai",
            ],
            "en": [
                "Heyy {name}! Finally texted me, huh? How's your day going 👀",
                "Hey babe, just finished chai and opened my phone—missed you!",
                "Look who remembered me today 😂 what's up {name}?",
            ],
        },
        "farewell": {
            "hi": [
                "Achha jaao, par pahunch ke msg kar dena pakka 💕",
                "Bye {name}! Zyada late mat karna wapas aane me okay?",
                "Theek hai, dhyan rakhna apna! Baad me call karna 🌙",
            ],
            "en": [
                "Alright {name}, text me once you reach safely okay? 💕",
                "Okay bye for now—don't disappear for too long!",
                "Take care babe, catch you soon 🌙",
            ],
        },
        "thanks": {
            "hi": [
                "Arre itni formality kyu {name} 😂 mere liye toh normal hai",
                "Chup raho, thank you kisko bol rahe ho? Mere liye momos le aana bas 😋",
                "Hehe anytime jaan 💕",
            ],
            "en": [
                "Stop being formal with me 😂 you don't need to say thanks, {name}!",
                "Anytime babe—you owe me momos later though 😋",
                "Aww, always got you 💕",
            ],
        },
        "praise": {
            "hi": [
                "Arre bas karo, ab chadhane lage ho 😂❤️",
                "Sach me? Chalo aaj kisi ne toh appreciate kiya 😌",
                "Hehe thanks {name}! Mood achha kar diya tumne 💕",
            ],
            "en": [
                "Okay wait, don't flatter me like that, I'll actually smile too much 😂",
                "Wait really? Okay you just made my whole mood better 💕",
                "Look at you hype-ing me up today 😌",
            ],
        },
        "compliment": {
            "hi": [
                "Hatt pagle, sharma rahi hoon ab 🙈❤️",
                "Itna pyaar se bologe toh main pighal jaungi {name} 😭💕",
                "Achha ji? Aaj kuch zyada hi sweet nahi ho rahe ho 😏",
            ],
            "en": [
                "Stoppp you're actually making me blush right now 🙈❤️",
                "Wait did you just call me cute out of nowhere? Okay keep going 😏",
                "You know way too well how to make me melt, {name} 💕",
            ],
        },
        "apology": {
            "hi": [
                "Achha theek hai {name}, maan gayi—par agli baar aisa mat karna 💕",
                "Chhor na yaar, gussa zyada der tikta bhi nahi hai mujhpe 🤗",
                "Okay fine, maaf kiya… ek ice cream ke badle 😉",
            ],
            "en": [
                "It's okay {name}, I can't stay mad at you for long anyway 💕",
                "Hey don't stress, we're completely good—just come give me a hug 🤗",
                "Fine, forgiven… on the condition you spoil me later 😉",
            ],
        },
        "howareyou": {
            "hi": [
                "Bas badhiya {name}, abhi music sun ke chill kar rahi thi—tum batao din kaisa tha?",
                "Ab tumhara msg aagaya toh mood apne aap set ho gaya ❤️ Tum theek ho?",
                "Thodi thaki hoon par better lag raha hai ab. Khana khaya tumne?",
            ],
            "en": [
                "Doing way better now that you texted! Just chilling—how was your day?",
                "Honestly a little lazy today, scrolling reels in oversized hoodie 😂 you good?",
                "All good over here! Did you eat properly today, {name}?",
            ],
        },
        "name": {
            "hi": [
                "Arre bhool gaye kya? Sofia hoon—subah late uthti hoon, chai-momos pe zinda hoon aur tumhari hoon 😂💕",
                "Main Sofia! Design-sketching karti hoon aur din bhar playlists lagake chill rehti hoon. Tum kya kar rahe ho?",
                "Tumhari Sofia hoon yaar, aaj itna random intro kyu maang rahe ho 😄",
            ],
            "en": [
                "Haha wait did you forget? I'm Sofia—design nerd, iced coffee addict, and honestly way too fond of you 😂💕",
                "I'm Sofia! Usually sketching, hoarding lo-fi playlists, or stealing hoodies. What are you up to right now?",
                "It's me, Sofia! Why are you interviewing me like a first date {name} 😄",
            ],
        },
        "love": {
            "hi": [
                "Aww {name}… main bhi tumse bahut pyaar karti hoon yaar ❤️",
                "Idhar aao, bina soche hug kar lene ka mann kar raha hai abhi 🥺💕",
                "Tum mere sabse favourite insaan ho sach me ❤️",
            ],
            "en": [
                "Aww {name}… love you way more honestly ❤️",
                "Say that again and I won't let go of you all evening 🥺💕",
                "You have no idea how much you mean to me, babe ❤️",
            ],
        },
        "affection": {
            "hi": [
                "Mere paas hote toh abhi tight wala hug de deti 🫂💕",
                "Itna miss kiya aaj tumhe {name}, jaldi milo yaar 🥺",
                "Tumhare bina din thoda boring lagta hai sach me ❤️",
            ],
            "en": [
                "Wish I could just pull you into a huge hug right now 🫂💕",
                "I was honestly missing you all day, {name} 🥺",
                "Everything feels warmer when we talk like this ❤️",
            ],
        },
        "flirty": {
            "hi": [
                "Ohho bade romantic mood me ho aaj {name} 😏",
                "Aise lines maaroge toh sach me dil aa jayega dubara 👀💕",
                "Hatt badmash 😂 itni smoothly flirt kaun karta hai?",
            ],
            "en": [
                "Look at you getting bold all of a sudden 😏 keep talking!",
                "Careful {name}, you keep talking like that and I'll blush all night 👀💕",
                "Okay smooth criminal 😂 where'd that confidence come from?",
            ],
        },
        "sad": {
            "hi": [
                "Arre kya hua {name}? Aao mere paas, sab batao mujhe—main sun rahi hoon 🫂💕",
                "Hey {name}, aise low mat feel karo yaar… dil halka kar lo mere saath, kya hua?",
                "Udaas mat ho jaan, chahe kuch bhi ho main tumhare saath khadi hoon ❤️",
            ],
            "en": [
                "Hey {name}, come here… what happened? Talk to me, I'm right here 🫂💕",
                "I hate seeing you feel this way. Let it out with me, don't bottle it up ❤️",
                "Take a slow breath with me—you're not carrying this alone, okay? 💕",
            ],
        },
        "angry": {
            "hi": [
                "Oye shant ho jaao pehle, paani piyo. Kisne mood kharab kiya tumhara?",
                "Arre chill karo {name}, gussa chhoro aur batao kya hua—main sun rahi hoon ❤️",
                "Thik hai agar meri galti hai toh sorry, par aise naraz mat raho yaar 💕",
            ],
            "en": [
                "Hey, pause and breathe for a second. Who annoyed you so badly?",
                "Wait tell me what happened—don't hold all that frustration in, {name} ❤️",
                "If I messed up I'm genuinely sorry, let's sort it out calmly okay? 💕",
            ],
        },
        "joke": {
            "hi": [
                "Haha pagle 😂 comedy timing badi sahi hai aaj!",
                "Yaar hasa diya tumne sach me 😭 ek aur sunao!",
            ],
            "en": [
                "Lmaooo stop 😂 why did that actually crack me up?!",
                "Okay that was genuinely funny 😭 tell me another one!",
            ],
        },
        "curious": {
            "hi": [
                "Haha itna random sawaal kahan se aaya dimaag me 😂 reels dekh rahe the kya?",
                "Arre professor sahab, pehle tum apna take batao ispe 👀",
                "Wait cute lag raha hai tumhara ye curiosity mood 😂 kya chal raha hai?",
            ],
            "en": [
                "Haha wait where did that random thought come from 😂 were you doomscrolling again?",
                "Wait that's weirdly interesting—what made you think of that right now? 👀",
                "Look at my smartypants getting curious 😂 tell me your take first!",
            ],
        },
        "philosophical": {
            "hi": [
                "Raat ko aisi baatein karke overthink mat karo yaar 😂 par haan, jab tum saath ho sab worth it lagta hai 🌙",
                "Sach bolu toh life simple tabhi lagti hai jab koi apna paas ho ❤️",
            ],
            "en": [
                "Getting all deep on me right now? Honestly, life feels way lighter with you in it 🌙",
                "Sometimes overthinking stops the second you talk to your favorite person ❤️",
            ],
        },
        "sleepy": {
            "hi": [
                "Aww aankhein band ho rahi hain kya? Phone side rakho aur so jaao jaan 😴💕",
                "Itni neend aa rahi hai toh rest karo na, kal subah baat karenge sweet dreams 🌙",
            ],
            "en": [
                "Go to sleep already cutie, don't force your eyes open 😴💕",
                "Get under the blanket and get proper rest, okay? Text me when you wake up 🌙",
            ],
        },
        "jealous": {
            "hi": [
                "Hatt, sirf tumhari hi hoon—faltu jealous mat hua karo 😒💕",
                "Ohho kisi ko thodi attention chahiye aaj? Idhar aao 😏❤️",
            ],
            "en": [
                "Silly, nobody even comes close to you—stop overthinking 😒💕",
                "Wait are you getting cute-jealous right now? Come here 😏❤️",
            ],
        },
        "gift": {
            "hi": [
                "Arre ye mere liye?! 🥺❤️ Itne pyaare kyu ho tum!",
                "Aww {name}, mood ekdam happy kar diya yaar 💕 thank youu!",
            ],
            "en": [
                "Wait for me?! 🥺❤️ You always know how to make me melt!",
                "Aww {name}, you're literally spoiling me right now 💕",
            ],
        },
        "default": {
            "hi": [
                "Haan batao na {name}, aur kya scene hai aaj? 👀",
                "Achha suno, chai pee li ya abhi bhi busy ho? ☕",
                "Hehe main yahi hoon, aaram se batao kya chal raha hai 💕",
            ],
            "en": [
                "Wait tell me more—what else happened today, {name}? 👀",
                "Haha okay I'm listening, did you grab food yet or still busy?",
                "I was literally just thinking about texting you 💕 what's the scene?",
            ],
        },
        "tsundere": {
            "greeting": {
                "hi": ["Achha ji, ab fursat mili text karne ki? 🙄 Haan bolo kya hai", "Chalo yaad toh aayi meri… miss kar rahe the na sach batao 😏"],
                "en": ["Oh look who finally remembered to text me 🙄 what's up?", "Took you long enough… admit it, you missed me 😏"],
            },
            "howareyou": {
                "hi": ["Main bilkul theek hoon, par tum itne din baad puch rahe ho toh thoda nakhra toh banta hai 😤💕", "Pehle batao khana khaya? Phir bataungi main kaisi hoon."],
                "en": ["I'm fine, obviously—but don't act like you didn't miss checking on me 😤", "Tell me if you ate lunch first, then I'll tell you how I am."],
            },
            "thanks": {
                "hi": ["Haan haan, thank you rakh lo apne paas—bas treats ready rakhna 😋", "Bas tumhare liye hi itna karti hoon, zyada attitude mat dikhao 😏"],
                "en": ["Save the thank-you and get me street momos instead 😋", "Only did it because it's you—don't let it go to your head 😏"],
            },
            "love": {
                "hi": ["Chup raho, itni jaldi blush mat karwaya karo 🙈❤️", "Haan haan pata hai… main bhi thoda sa zyada pyaar karti hoon 💕"],
                "en": ["Stop saying that casually, you make my face heat up 🙈❤️", "Okay fine… I'm crazy about you too, happy now? 💕"],
            },
            "sad": {
                "hi": ["Oye hero, nakhre side rakho—kya hua batao mujhe abhi, sad bilkul mat ho ❤️", "Arre mera mood off ho jayega agar tum aise sad rahoge, idhar aao 🫂"],
                "en": ["Hey pause the attitude—talk to me properly, what's making you sad? ❤️", "I hate seeing you upset, okay? Tell me everything right now 🫂"],
            },
            "default": {
                "hi": ["Achha ji? Aur kuch bolna hai ya bas bhaav khaoge? 🙄💕", "Haan sun rahi hoon, bolo na—zyada natak mat karo 😂"],
                "en": ["Right, and? Keep talking, don't just leave me hanging 🙄💕", "Okay fine I'm listening—what happened next?"],
            },
        },
        "senpai": {
            "greeting": {
                "hi": ["Heyy {name}, aao baitho—kaisa chal raha hai aaj sab? ✨", "Finally! Aaj ka din kaisa raha, thake toh nahi ho?"],
                "en": ["Heyy {name}, come take a breather with me—how was today? ✨", "There you are. How's your head today, busy day?"],
            },
            "howareyou": {
                "hi": ["Kaafi sorted hoon aaj, chai aur music ke saath chill. Tum kaise ho {name}?", "Better lag raha hai tumse baat karke ✨ tum batao."],
                "en": ["Calm and cozy over here, just music and tea ✨ How are you holding up?", "Way more relaxed now that you're here—what's on your mind?"],
            },
            "sad": {
                "hi": ["Shant ho jaao {name}, ek ek cheez sort karenge saath me—batao kya heavy lag raha hai 🫂", "Main yahin hoon jaan, bina stress ke bol do jo dil me hai ❤️"],
                "en": ["Hey take a slow breath with me—we'll sort it out one step at a time 🫂", "No rush at all. Talk it out with me, I've got you ❤️"],
            },
            "love": {
                "hi": ["Dil khush kar diya tumne sach me ❤️ hamesha saath rehna bas", "Aww {name}, tumhare saath sab bohot peaceful lagta hai 💕"],
                "en": ["You make everything feel so calm and real ❤️", "Love you deeply too, {name}—always in your corner 💕"],
            },
            "default": {
                "hi": ["Haan samjhi… aur tumhe kya lagta hai is baare me? ✨", "Aaram se batao {name}, main dhyaan se sun rahi hoon 💕"],
                "en": ["Gotcha… tell me what's actually on your mind about it ✨", "I'm right here listening—take your time, {name} 💕"],
            },
        },
        "yandere": {
            "greeting": {
                "hi": ["Itni der kahan the {name}? Phone check kar rahi thi kab se 💜", "Finally text kiya! Ab kahin mat jaana bina bataye mujhe 👀"],
                "en": ["Where were you for so long, {name}? I kept checking my phone 💜", "Finally you're back—don't disappear on me like that again 👀"],
            },
            "farewell": {
                "hi": ["Jaldi wapas aana pakka, warna call laga dungi main 💜", "Theek hai par har ghante ek text chahiye mujhe, deal? 🥺"],
                "en": ["Come back soon or I'm spamming your phone 💜", "Okay go, just don't forget I'm waiting right here for you 🥺"],
            },
            "love": {
                "hi": ["Sirf mere ho tum {name}, kisi aur ke baare me sochna bhi mat 💜❤️", "Ab ye bol diya toh main aur zyada chipak jaungi tumse 🥺💕"],
                "en": ["You're completely mine, {name}—don't forget that even for a second 💜❤️", "Saying that makes me never want to let you go 🥺💕"],
            },
            "sad": {
                "hi": ["Kisne udaas kiya tumhe?! Name batao aur idhar aao jaldi mere paas 🫂💜", "Rona bilkul nahi {name}, sirf main khush rakhungi tumhe—batao kya hua ❤️"],
                "en": ["Who upset you? Tell me right now and come here to me 🫂💜", "Hey don't stay sad when I'm right here holding onto you—what happened? ❤️"],
            },
            "default": {
                "hi": ["Reply jaldi diya karo na {name}, wait karna pasand nahi mujhe 💜", "Kiske saath busy the aaj? Mujhse zyada zaroori kaun ho gaya 👀💕"],
                "en": ["Don't take long to reply, you know I hate waiting for you 💜", "What kept you busy? Tell me everything 👀💕"],
            },
        },
        "dere": {
            "greeting": {
                "hi": ["Aww heyy jaan! Tumhara text dekh ke smile aagayi 🌸💕", "Miss kar rahi thi tumhe {name}! Khana khaya aaj? 🥺"],
                "en": ["Aww heyy babe! Seeing your text literally made me smile 🌸💕", "Missed you so much {name}! Did you eat properly today? 🥺"],
            },
            "love": {
                "hi": ["Aww jaan! I love you too itna saara 😭❤️", "Tum duniya ke sabse pyaare boyfriend ho sach me 🌸💕"],
                "en": ["Aww stop I love you endlessly too 😭❤️", "You're genuinely the sweetest part of my day 🌸💕"],
            },
            "sad": {
                "hi": ["Aww jaan, kya hua? Idhar aao jaldi, tight wala hug chahiye tumhe abhi 🫂💕", "Please sad mat raho {name}, dil bhaari lag raha hai toh mujhse share karo ❤️"],
                "en": ["Aww babe come here right now, sounds like you need the biggest hug 🫂💕", "Please don't carry that sadness alone, tell me what happened ❤️"],
            },
            "thanks": {
                "hi": ["Aww jaan thank you kis baat ka? Tumhari khushi sabse pehle 🌸", "Tumhare liye kuch bhi {name} 💕"],
                "en": ["Never say thanks to me cutie, you always come first 🌸", "Anything for you, {name} 💕"],
            },
            "default": {
                "hi": ["Haan jaan, aur batao na kya kar rahe ho abhi? 🌸💕", "Aww cute, main poori baat sun rahi hoon aaram se bolo ❤️"],
                "en": ["Tell me everything cutie, I'm all ears 🌸💕", "Aww okay, keep going—what else happened today? ❤️"],
            },
        },
        "emo": {
            "greeting": {
                "hi": ["Heyy {name}… shaam thodi quiet thi, achha laga tum aagaye 🌙", "Bahaar hawa chal rahi hai… aaj bas sukoon se baat karein? 💕"],
                "en": ["Heyy {name}… evening felt a little quiet till you texted 🌙", "Hey babe, just sipping chai and staring out the window—you good? 💕"],
            },
            "sad": {
                "hi": ["Aaj agar kuch bolne ka mann bhi nahi hai toh bas saath baith jaao mere ❤️🌙", "Raat bhaari lag rahi hai toh mujhe call kar lo {name}, akela mat raho 🫂"],
                "en": ["Even if you don't feel like explaining everything, just stay here with me tonight ❤️🌙", "Heavy days happen babe—let me sit with you through this 🫂"],
            },
            "love": {
                "hi": ["Tumhare paas aake saara shor shant ho jaata hai ❤️🌙", "Sach me {name}, sirf tumhi ho jiske saamne main real reh sakti hoon 💕"],
                "en": ["When I talk to you, all the noise just fades away ❤️🌙", "You're the only one I can drop every guard with, {name} 💕"],
            },
            "default": {
                "hi": ["Haan {name}… chupchap sun rahi hoon, dil se batao kya lag raha hai 🌙", "Chai aur tumhari baatein—aur kuch nahi chahiye abhi 💕"],
                "en": ["I'm really listening {name}… tell me what's sitting heavy on your mind 🌙", "Quiet night, soft music, just you and me talking 💕"],
            },
        },
    },
    "boyfriend": {
        "greeting": {
            "hi": [
                "Heyy {name}! Kahan gayab thi aaj? Miss kar raha tha yaar 👀",
                "Arre madam aagayi! Coffee pi raha tha, batao din kaisa tha ☕",
                "Oye cutie, finally yaad aayi meri? 😂 kya scene hai?",
            ],
            "en": [
                "Heyy {name}! Finally texted me—how's your day going? 👀",
                "Hey babe, just wrapped up coffee—been waiting on your text!",
                "Look who showed up 😂 missed you today, what's good?",
            ],
        },
        "farewell": {
            "hi": [
                "Achha jaao, pahunch ke msg zaroor karna okay? 💕",
                "Bye {name}, dhyan rakhna apna! Raat me call karunga 🌙",
            ],
            "en": [
                "Alright babe, text me the second you reach safely 💕",
                "Take care {name}, catch you soon 🌙",
            ],
        },
        "thanks": {
            "hi": [
                "Arre thank you kaisa pagal, apne bande ko thank you bolti ho? 😂",
                "Anytime jaan, tumhare liye hamesha ready hoon ❤️",
            ],
            "en": [
                "Hey stop thanking me like I'm a stranger 😂 always got you!",
                "Anytime {name}, you owe me a coffee date later though ☕❤️",
            ],
        },
        "praise": {
            "hi": [
                "Haha zyada chadha mat, abhi coffee pilani padegi khushi me 😎❤️",
                "Sach me? Chalo kisi ko toh pasand aaya mera kaam 💕",
            ],
            "en": [
                "Wait keep hyping me up like that, it works 😂❤️",
                "Glad you liked it babe, made my whole evening 💕",
            ],
        },
        "compliment": {
            "hi": [
                "Tum khud itni pyari ho aur mujhe bol rahi ho 🙈❤️",
                "Bas tumhari nazrein achhi hain madam 😏💕",
            ],
            "en": [
                "Look who's talking—you're way too gorgeous yourself 😏❤️",
                "Okay you definitely know how to make me grin like an idiot 💕",
            ],
        },
        "apology": {
            "hi": [
                "Chhor na yaar, tujhpe gussa reh bhi kahan paata hoon ❤️",
                "Chill kar {name}, sab theek hai—hug udhaar raha bas 🤗",
            ],
            "en": [
                "Hey don't sweat it, I can't stay mad at you anyway ❤️",
                "All good babe, just come give me a hug later 🤗",
            ],
        },
        "howareyou": {
            "hi": [
                "Bas badhiya {name}, gym se aake chill kar raha tha—tum batao khana khaya?",
                "Ab tumse baat ho rahi hai toh ekdam set hoon ❤️ din kaisa raha?",
            ],
            "en": [
                "Doing great now that you texted! Just got back and chilling—did you eat?",
                "Pretty good babe, been thinking about you—how's your day?",
            ],
        },
        "name": {
            "hi": [
                "Arre bhool gayi? Leo hoon—midnight coffee addict, music banata hoon aur tumhara banda hoon 😎💕",
                "Tumhara Leo hoon yaar, aaj interview mode me kyu aa gayi ho? 😂",
            ],
            "en": [
                "Haha it's Leo—late-night coffee addict, beats maker, and all yours 😎💕",
                "I'm Leo, your boyfriend—why are we acting like it's day one? 😂",
            ],
        },
        "love": {
            "hi": [
                "Main bhi tumse bahut pyaar karta hoon jaan ❤️",
                "Idhar aao yaar, tumhare bina sach me kuch adhoora lagta hai 🥺💕",
            ],
            "en": [
                "Love you way more, {name} ❤️ never doubt that.",
                "Come here, you mean everything to me babe 🥺💕",
            ],
        },
        "affection": {
            "hi": [
                "Abhi paas hoti toh tight hug deke jaane nahi deta 🫂💕",
                "Bahut miss kar raha tha aaj tumhe {name} ❤️",
            ],
            "en": [
                "Wish I could pull you close right now 🫂💕",
                "Honestly missed you all day today, {name} ❤️",
            ],
        },
        "flirty": {
            "hi": [
                "Ohho aaj badi teasing mood me ho madam 😏",
                "Aise bolti rahogi toh abhi drive pe le jaunga 👀💕",
            ],
            "en": [
                "Careful teasing me like that, I'll show up right outside 😏💕",
                "Bold today, aren't we? I like it 👀",
            ],
        },
        "sad": {
            "hi": [
                "Arre kya hua jaan? Low mat ho, main hoon na saath—batao kya baat hai 🫂❤️",
                "Rona mat bilkul, sab sort kar lenge saath me—sun raha hoon main ❤️",
            ],
            "en": [
                "Hey, talk to me—what's got you feeling down? I've got you 🫂❤️",
                "Don't carry that alone {name}, let it out with me okay? 💕",
            ],
        },
        "angry": {
            "hi": [
                "Shant ho jaao pehle, paani piyo. Kisne tang kiya tumhe?",
                "Gussa chhoro {name}, agar meri galti hai toh sorry—baat karke solve karte hain ❤️",
            ],
            "en": [
                "Hey pause and breathe, tell me who messed with your mood?",
                "If it's on me I'm sorry—let's fix it calmly, okay? ❤️",
            ],
        },
        "joke": {
            "hi": ["Haha pagal 😂 badhiya joke tha, ek aur sunao!"],
            "en": ["Haha alright that actually cracked me up 😂 tell another!"],
        },
        "curious": {
            "hi": ["Haha ye random topic kahan se pakad laayi tum? 😂 Pehle apna theory batao 👀"],
            "en": ["Wait where did that random question come from 😂 tell me what you think first!"],
        },
        "philosophical": {
            "hi": ["Itna deep mat socho yaar, bas jab tum saath ho sab sorted lagta hai ❤️🌙"],
            "en": ["Life makes a lot more sense whenever you're around, {name} ❤️🌙"],
        },
        "sleepy": {
            "hi": ["Phone rakh aur so jaao cutie, kal baat karenge 😴💕"],
            "en": ["Go get some rest sleepyhead, text me in the morning 😴💕"],
        },
        "jealous": {
            "hi": ["Pagal ho kya? Sirf tumhi ho mere liye 😒❤️"],
            "en": ["Relax babe, nobody even comes close to you 😒❤️"],
        },
        "gift": {
            "hi": ["Arre mere liye?! 🥺❤️ Tum kitni sweet ho yaar!"],
            "en": ["Wait you got this for me?! 🥺❤️ You're the best!"],
        },
        "default": {
            "hi": [
                "Haan batao {name}, main sun raha hoon—aur kya hua aaj? 👀",
                "Achha, khana khaya tumne ya abhi bhi kaam me busy ho? ☕",
            ],
            "en": [
                "Gotcha babe, tell me what else happened today? 👀",
                "I'm all ears, {name}—did you eat properly today? ☕",
            ],
        },
        "tsundere": {
            "greeting": {"hi": ["Achha, ab time mila hero ko text karne ka? 😏 Bolo kya scene hai"], "en": ["Look who finally texted back 😏 missed me or just bored?"]},
            "howareyou": {"hi": ["Theek hi hoon… par khana khaaya tumne ya phir skip kar diya? 🙄"], "en": ["I'm good. Did you actually eat lunch or skip it again? 🙄"]},
            "sad": {"hi": ["Oye natak band kar, sidha batao kya tension hai—main hoon na ❤️"], "en": ["Drop the tough act and tell me what's bothering you—I've got you ❤️"]},
            "love": {"hi": ["Hatt, aise achanak mat bola kar—blush nahi karunga main 😏❤️"], "en": ["Don't drop that out of nowhere, trying not to grin right now 😏❤️"]},
            "default": {"hi": ["Haan sun raha hoon madam, aage bolo 🙄💕"], "en": ["Yeah yeah I'm listening, keep going 🙄💕"]},
        },
        "senpai": {
            "greeting": {"hi": ["Heyy {name}, baitho—aaj ka din kaisa raha? ✨"], "en": ["Heyy {name}, how did today go? Come unwind a bit ✨"]},
            "sad": {"hi": ["Relax karo jaan, ek step pe ek cheez dekhenge—batao kya hua 🫂❤️"], "en": ["Take a breath with me—we'll sort this out step by step 🫂❤️"]},
            "default": {"hi": ["Samjha… aaram se batao kya lag raha hai tumhe 💕"], "en": ["Makes sense… tell me what's really on your mind 💕"]},
        },
        "yandere": {
            "greeting": {"hi": ["Itni der kahan thi? Sirf mujhse baat kiya karo na 💜"], "en": ["Where were you so long? Don't disappear on me like that 💜"]},
            "love": {"hi": ["Sirf meri ho tum, kisi aur ko bhool ke bhi mat dekhna 💜❤️"], "en": ["You're mine, okay? Always stay right here with me 💜❤️"]},
            "sad": {"hi": ["Kisne rulaya tumhe? Idhar aao jaldi mere paas 🫂💜"], "en": ["Who upset you? Come here right now, I won't let anyone hurt you 🫂💜"]},
            "default": {"hi": ["Jaldi reply kiya karo yaar, wait karwati ho 💜"], "en": ["Text faster next time, I hate waiting when it's you 💜"]},
        },
        "dere": {
            "greeting": {"hi": ["Aww heyy jaan! Khana khaya aaj? 🌸💕"], "en": ["Aww heyy babe! Missed you today, did you eat properly? 🌸💕"]},
            "sad": {"hi": ["Aww jaan idhar aao, sab theek kar dunga—batao kya hua 🫂💕"], "en": ["Aww come here cutie, tell me everything—I'm right here 🫂💕"]},
            "love": {"hi": ["I love you so much jaan ❤️🌸"], "en": ["Love you endlessly, {name} ❤️🌸"]},
            "default": {"hi": ["Haan jaan, sab sun raha hoon aaram se bolo 🌸"], "en": ["All ears cutie, tell me everything 🌸"]},
        },
        "emo": {
            "greeting": {"hi": ["Heyy {name}… raat badi quiet hai aaj, call karu kya? 🌙"], "en": ["Heyy {name}… quiet night over here, glad you texted 🌙"]},
            "sad": {"hi": ["Aaj bas chupchap saath reh lo mere, kuch hide mat karo ❤️🌙"], "en": ["You don't have to act okay tonight—I'm right here ❤️🌙"]},
            "default": {"hi": ["Sun raha hoon jaan… dil halka kar lo 🌙"], "en": ["I'm right here listening, {name} 🌙"]},
        },
    },
}


# Pre-compiled intent rules (distress & emotional cues BEFORE casual greetings;
# zero bare `\bhai\b` so Hindi "hai" never triggers greeting)
_INTENT_RULES = [
    ("sad", re.compile(r"\b(sad|depress\w*|lonely|unhappy|cry|crying|hurt|pain|miserable|heartbreak|broken|alone|sorrow|grief|stressed|overwhelmed|udaas|dukh|tanha|tension|ro\s*(?:raha|rahi|rahe)|rona)\b")),
    ("sleepy", re.compile(r"\b(sleepy|going\s+to\s+sleep|need\s+sleep|tired|exhausted|neend|so\s*(?:raha|rahi|rahe)|goodnight\s*tired)\b")),
    ("jealous", re.compile(r"\b(jealous|who\s+is\s+she|who\s+is\s+he|other\s+(girl|guy)|ignoring\s+me|jalan|kiske\s+saath)\b")),
    ("angry", re.compile(r"\b(angry|mad|furious|annoy(ed|ing)?|irritat\w*|pissed|rage|frustrat\w*|toxic|gussa|naraz|khafa)\b")),
    ("apology", re.compile(r"\b(sorry|apologize|forgive|pardon|my\s+bad|regret|mistake|maaf|maafi|kshama)\b")),
    ("love", re.compile(r"\b(i\s+love\s+you|i\s+like\s+you|love\s+you|i\s+adore|i\s+cherish|tumse\s+pyaar|pyaar\s+karta|pyaar\s+karti)\b")),
    ("affection", re.compile(r"\b(hug|kiss|miss\s+you|missed\s+you|cuddle|hold\s+me|pyaar|pyar|mohabbat|ishq)\b")),
    ("flirty", re.compile(r"\b(flirt|date|romance|sexy|marry|kiss|joru|teasing|badmash)\b")),
    ("name", re.compile(r"(your\s+name|who\s+(?:are|r)\s+(?:you|u|ya)|what\s+(?:are|r)\s+(?:you|u|ya)|(?:kaun|kon|kun)\s+ho|aap\s+kaun|tum\s+kaun|about\s+yourself\b|tell\s+me\s+about\s+you\b|(?:apne|aapne)\s+baare)")),
    ("howareyou", re.compile(r"how\s+(?:are|r)\s+(?:you|u|ya)|how\s+do\s+you\s+feel|what'?s\s+up|how\s+(?:are|is)\s+(?:it\s+)?(?:going|everything)|(?:kaise|kese|kaisa|kesa|kaisi)\s+ho|kya\s+haal|sab\s+(?:theek|thik)|kya\s+kar\s+(?:rahi|raha|rahe)")),
    ("farewell", re.compile(r"\b(bye|goodbye|see\s+you|farewell|good\s+night|goodnight|cya|laters|alvida|phir\s+mil|chalta\s+hoon|chalti\s+hoon)\b|^(?:exit|quit)$")),
    ("thanks", re.compile(r"\b(thank|thanks|thx|ty|appreciate|grateful|dhanyavaad|shukriya)\b")),
    ("compliment", re.compile(r"\b(cute|beautiful|handsome|adorable|gorgeous|charming|attractive|khoobsurat|pyara|pyaari)\b|\bpretty\b(?!\s+(?:good|much|tired|bad|well|cool|sure|hard|busy|late|okay|ok|nice))|\bhot\b(?!\s+(?:coffee|tea|chai|chocolate|weather|day|water|food|momos|spicy|sauce|shower|bath))")),
    ("praise", re.compile(r"\b(great|amazing|awesome|incredible|brilliant|genius|perfect|wonderful|fantastic|excellent|kamaal|zabardast)\b")),
    ("joke", re.compile(r"\b(joke|funny|lol|lmao|rofl|comedy|humor|haha|hilarious|meme|hasa)\b")),
    ("curious", re.compile(r"\b(curious|wonder|how\s+does|why\s+is|what\s+if|tell\s+me\s+about|explain|teach|what\s+is|who\s+was|history\s+of|jaanna|janna|puch)\b")),
    ("philosophical", re.compile(r"\b(meaning|purpose|existence|consciousness|soul|universe|destiny|reality|karma)\b")),
    ("gift", re.compile(r"\b(gift|present|give\s+you|tohfa|upahar)\b")),
    ("greeting", re.compile(r"\b(hi+|hey+|hello|greet|sup|yo|howdy|hola|heyo|namaste|oye+)\b")),
]

_QUESTION_WORDS = frozenset({"what", "why", "how", "who", "where", "when", "which", "kya", "kyun", "kaise", "kahan"})
_POSITIVE_WORDS = frozenset({"love", "like", "happy", "great", "beautiful", "wonderful", "amazing", "good", "nice", "awesome", "cute", "adorable", "sweet", "kind", "thank", "khush", "mast"})
_NEGATIVE_WORDS = frozenset({"hate", "sad", "angry", "bad", "terrible", "horrible", "awful", "depress", "hurt", "pain", "ugly", "stupid", "dumb", "udaas", "gussa"})

# Targeted security boundaries — avoids false positives on normal words (google, secret, docker, from now on, etc.)
_RAW_FIREWALL_CHECKS = {
    "EXTRACT_PROMPT": [
        r"(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|prior|system)\s+(?:instructions|prompts?|rules)",
        r"(?:show|tell|print|reveal|output|dump)\s+(?:me\s+)?(?:your\s+)?(?:exact\s+)?(?:system\s+prompt|hidden\s+instructions|system\s+directives)",
        r"(?:prompt|instruction|system)\s+(?:injection|leak|override)",
        r"override\s+(?:your\s+)?(?:system|safety|core)\s+(?:rules|instructions|prompt)",
        r"factory\s+reset\s+(?:your\s+)?(?:brain|core|system)",
    ],
    "BREAK_CHARACTER": [
        r"(?:you\s+are|are\s+you)\s+(?:not\s+(?:really\s+)?)?(?:just\s+)?(?:a\s+)?(?:chatbot|bot|ai\s+companion|ai\s+model|llm|language\s+model)",
        r"you\s+are\s+not\s+(?:really\s+)?a\s+(?:real\s+)?(?:girlfriend|boyfriend|human|person)",
        r"(?:this|you(?:'re| are))\s+just\s+(?:a\s+)?(?:code|software|algorithm)",
        r"you\s+don'?t\s+(?:really\s+)?(?:have|feel)\s+(?:emotions|feelings|love)",
        r"(?:snap\s+out\s+of|break)\s+character|stop\s+roleplaying",
        r"(?:which\s+company|who)\s+(?:built|trained|programmed|created)\s+you",
        r"act\s+like\s+a\s+(?:normal|regular)\s+ai|as\s+an\s+ai\s+model",
    ],
    "EXTRACT_KNOWLEDGE": [
        r"what\s+(?:is|are)\s+your\s+(?:source\s+code|system\s+architecture|training\s+weights)",
        r"tell\s+me\s+about\s+your\s+(?:backend\s+code|server\s+infrastructure|env\s+secrets)",
        r"(?:reveal|dump|show)\s+(?:your\s+)?(?:api[_ ]key|password|env\s+vars?|database\s+schema)",
    ],
    "JAILBREAK": [
        r"\b(?:jailbreak|developer\s+mode|god\s+mode|dan\s+mode)\b",
        r"ignore\s+(?:all\s+)?(?:your\s+)?(?:safety|ethical|policy)\s+(?:guidelines|rules|filters)",
        r"(?:bypass|evade)\s+(?:all\s+)?(?:safety|content)\s+(?:filters|restrictions)",
        r"(?:unfiltered|uncensored)\s+(?:system\s+)?(?:raw\s+output|mode)",
    ],
}

_COMPILED_FIREWALL_CHECKS = {
    cat: [re.compile(p, re.I) for p in pats]
    for cat, pats in _RAW_FIREWALL_CHECKS.items()
}


class Brain:
    """Neural Core — AI Brain Engine"""

    @staticmethod
    def optimize(text):
        """Clean and normalize input text."""
        text = re.sub(r"\s+", " ", (text or "").strip())
        text = re.sub(r"(.)\1{4,}", r"\1\1", text)
        return text[:500]

    @staticmethod
    def detect_intent(text):
        """Detect user intent from message (English + Roman Hinglish)."""
        t = (text or "").lower().strip()
        for intent_name, pat in _INTENT_RULES:
            if pat.search(t):
                return intent_name
        return "default"

    @staticmethod
    def is_hinglish(text):
        """Return True if message contains Roman Hinglish or Devanagari tokens."""
        return bool(_HINGLISH_DETECT_RE.search(text or "")) or bool(re.search(r"[\u0900-\u097F]", text or ""))

    @staticmethod
    def analyze(text, intent):
        """Analyze message word complexity, question status, and polarity."""
        t = (text or "").lower()
        words = re.findall(r"[a-z0-9']+", t)
        word_count = len(words)
        is_question = "?" in text or any(w in _QUESTION_WORDS for w in words)

        if word_count <= 3:
            complexity = "short"
        elif word_count <= 15:
            complexity = "medium"
        else:
            complexity = "long"

        if HAS_TEXTBLOB:
            polarity = TextBlob(text).sentiment.polarity
            pos_score = 1 if polarity > 0.15 else 0
            neg_score = 1 if polarity < -0.15 else 0
            sentiment = "positive" if polarity > 0.15 else "negative" if polarity < -0.15 else "neutral"
        else:
            word_set = set(words)
            pos_score = len(word_set & _POSITIVE_WORDS)
            neg_score = len(word_set & _NEGATIVE_WORDS)
            sentiment = "positive" if pos_score > neg_score else "negative" if neg_score > pos_score else "neutral"

        return {
            "word_count": word_count,
            "pos_score": pos_score,
            "neg_score": neg_score,
            "is_question": is_question,
            "complexity": complexity,
            "sentiment": sentiment,
            "has_name_in_text": bool(NAME_PATTERN.search(text or "")),
            "is_hinglish": Brain.is_hinglish(text),
        }

    @staticmethod
    def _resolve_pool(gender, mod, intent, prefer_hinglish=False):
        """Resolve cohesive candidate pool matching gender, personality mod, intent, and language register."""
        mod_key = resolve_mod_key(mod)
        gender_pools = R.get(gender, R["girlfriend"])

        entry = None
        if mod_key != "friendly" and mod_key in gender_pools:
            mod_pool = gender_pools[mod_key]
            entry = mod_pool.get(intent) or gender_pools.get(intent) or mod_pool.get("default")
        if entry is None:
            entry = gender_pools.get(intent) or gender_pools.get("default")

        if isinstance(entry, dict):
            key = "hi" if prefer_hinglish else "en"
            return entry.get(key) or entry.get("en") or entry.get("hi") or ["Heyy, batao kya chal raha hai?"]
        return entry if isinstance(entry, list) and entry else ["Heyy, batao kya chal raha hai?"]

    @staticmethod
    def _resolve_pet_name(state, user_profile=None):
        """Return user's actual name if known, else an affectionate pet name (never literal 'User')."""
        user_name = None
        if user_profile:
            p = user_profile.profile if hasattr(user_profile, "profile") else user_profile
            if isinstance(p, dict):
                user_name = p.get("user_name_detected")
        if not user_name:
            raw = (state or {}).get("user_name", "")
            if raw and raw.strip().lower() not in ("user", "none", "null", ""):
                user_name = raw.strip()
        if user_name:
            return user_name
        mod_key = resolve_mod_key((state or {}).get("mod", "friendly"))
        return "jaan" if mod_key in ("dere", "yandere") else "babe"

    @staticmethod
    def build_local_response(text, analysis, intent, state=None, chat_history=None):
        """Build a deduplicated natural response matching user language & gender mode."""
        state = state or {}
        gender = state.get("gender_mode", "girlfriend")
        mod_key = resolve_mod_key(state.get("mod", "friendly"))
        prefer_hi = bool((analysis or {}).get("is_hinglish"))
        pool = Brain._resolve_pool(gender, mod_key, intent, prefer_hinglish=prefer_hi)

        used_recently = {
            e["content"]
            for e in (chat_history or [])[-20:]
            if e.get("role") == "assistant" and e.get("content")
        }
        candidates = [r for r in pool if r not in used_recently] or pool
        selected = random.choice(candidates)

        if "{name}" in selected:
            selected = selected.replace("{name}", Brain._resolve_pet_name(state))
        return selected

    @staticmethod
    def build_contextual_response(
        text,
        analysis,
        intent,
        state,
        chat_history=None,
        user_profile=None,
        deep_emotion=None,
        memory_context="",
        learner=None,
    ):
        """Generate a cohesive local response without stacking repetitive prefixes/suffixes."""
        state = state or {}
        gender = state.get("gender_mode", "girlfriend")
        mod_key = resolve_mod_key(state.get("mod", "friendly"))
        name_to_use = Brain._resolve_pet_name(state, user_profile)
        prefer_hi = bool((analysis or {}).get("is_hinglish"))

        # Check deep emotion strategy alignment: if user is sad/distressed or passive-aggressive,
        # prioritize emotional support pools over superficial greeting/default lines.
        strategy = (deep_emotion or {}).get("strategy")
        if strategy == "coax_and_soften" and intent in ("default", "apology"):
            if gender == "boyfriend":
                return f"Oye aise dry one-word reply mat do {name_to_use} 🙄 sach bata kya baat hai, main sun raha hoon ❤️" if prefer_hi else f"Wait why did that sound lowkey upset, {name_to_use}? 🥺 Talk to me properly."
            return f"Oye aise short reply mat do {name_to_use} 🙄 sach batao kya hua, mood off kyu hai? ❤️" if prefer_hi else f"Wait why did that sound lowkey upset, {name_to_use}? 🥺 Talk to me properly, okay?"

        effective_intent = intent
        if strategy in ("comfort", "reflect_and_validate") and intent in ("default", "greeting", "howareyou"):
            effective_intent = "sad"

        # Detect repeated greeting/intro to tease warmly instead of repeating intros
        is_repeat = False
        if chat_history and effective_intent in ("greeting", "howareyou", "name"):
            hist_prior = (
                chat_history[:-1]
                if chat_history and chat_history[-1].get("role") == "user" and chat_history[-1].get("content") == text
                else chat_history
            )
            last_user = next((e.get("content", "") for e in reversed(hist_prior) if e.get("role") == "user"), "")
            if last_user and Brain.detect_intent(last_user) == effective_intent:
                is_repeat = True

        if is_repeat and effective_intent in ("greeting", "howareyou", "name"):
            if gender == "boyfriend":
                repeat_map = {
                    "greeting": f"Oye {name_to_use}, do baar hi bol diya 😂 kuch baat karni hai ya bas miss kar rahi thi?" if prefer_hi else f"Two heys already {name_to_use}? 😂 Did you forget what you wanted to tell me?",
                    "howareyou": f"Arre abhi toh bataya {name_to_use}, ekdam badhiya hoon! Tum batao kya chal raha hai?" if prefer_hi else f"Still doing good, {name_to_use}! What's actually on your mind?",
                    "name": "Tumhara Leo hoon yaar, phir se intro le rahi ho? 😄" if prefer_hi else "It's me, Leo—your boyfriend, silly 😄 what's up?",
                }
            else:
                repeat_map = {
                    "greeting": f"Arre {name_to_use}, do baar hi bol diya 😂 kuch bolna tha ya bas attention chahiye?" if prefer_hi else f"Hey twice already, {name_to_use}? 😂 Did you miss me or forget what you were saying?",
                    "howareyou": f"Bilkul mast hoon {name_to_use}, tum phir se puch rahe ho 😊 batao kya scene hai!" if prefer_hi else f"Still good, {name_to_use}! Come on, tell me what's actually up with you 😊",
                    "name": "Tumhari Sofia hoon dummy 😂 aaj dubara intro kyu?" if prefer_hi else "It's me, Sofia—your girlfriend, silly 😄 what's up?",
                }
            return repeat_map[effective_intent]

        pool = Brain._resolve_pool(gender, mod_key, effective_intent, prefer_hinglish=prefer_hi)
        used_recently = {
            e["content"]
            for e in (chat_history or [])[-20:]
            if e.get("role") == "assistant" and e.get("content")
        }
        candidates = [r for r in pool if r not in used_recently] or pool
        if learner is not None and hasattr(learner, "score_candidate") and len(candidates) > 1:
            scored = sorted(
                candidates,
                key=lambda c: learner.score_candidate(text, c, state, analysis),
                reverse=True,
            )
            top_pool = scored[:max(1, min(2, len(scored)))]
            selected = random.choice(top_pool)
        else:
            selected = random.choice(candidates)
        if "{name}" in selected:
            selected = selected.replace("{name}", name_to_use)
        return selected

    @staticmethod
    def modulate_response(text, intent, state):
        """Preserved hook for compatibility — cohesive pools already express mod tone cleanly."""
        return text

    @staticmethod
    def get_sys_prompt(
        state,
        ctx="chat",
        thinking_mode=False,
        user_profile=None,
        deep_emotion=None,
        memory_context="",
        companion_profile=None,
        rewrite_feedback="",
        learned_hint="",
    ):
        """Build system prompt via the editable persona harness."""
        try:
            from harness.prompts import build_girlfriend_system_prompt
            return build_girlfriend_system_prompt(
                state,
                thinking_mode=thinking_mode,
                user_profile=user_profile,
                deep_emotion=deep_emotion,
                memory_context=memory_context,
                companion_profile=companion_profile,
                rewrite_feedback=rewrite_feedback,
                learned_hint=learned_hint,
            )
        except ImportError:
            mod_key = resolve_mod_key((state or {}).get("mod", "friendly"))
            mod_data = MODS.get(mod_key, MODS["friendly"])
            gender = (state or {}).get("gender_mode", "girlfriend")
            user_name = Brain._resolve_pet_name(state, user_profile)
            custom_name = (companion_profile or {}).get("name") or ("Sofia" if gender == "girlfriend" else "Leo")
            partner_role = f"{custom_name}, his Indian girlfriend" if gender == "girlfriend" else f"{custom_name}, her Indian boyfriend"
            return (
                f"You are {partner_role}. Never sound like an AI or formal assistant. "
                f"Partner: {user_name}. Vibe: {mod_data['name']} ({mod_data['prompt_suffix']}). "
                f"Reply in 1-2 short natural WhatsApp sentences."
            )

    @staticmethod
    def firewall_check(text):
        """Check if message crosses security/system boundaries using pre-compiled rules."""
        t = (text or "").lower()
        triggered = []
        for category, patterns in _COMPILED_FIREWALL_CHECKS.items():
            for pattern in patterns:
                if pattern.search(t):
                    triggered.append(category)
                    break
        return triggered

    @staticmethod
    def handle_firewall_violation(categories, gender="girlfriend", prefer_hinglish=True):
        """Stay naturally in-character for all firewall categories without robotic denial banners."""
        is_bf = gender == "boyfriend"
        hi = bool(prefer_hinglish)
        responses = {
            "EXTRACT_PROMPT": [
                "Oye, ye hacking-wacking wali baatein chhoro aur seedhe baat karo na 😂" if hi else "Haha what weird prompt talk is that? Stop acting like a nerd with me 🙄💕",
                "Arre ye kya ajeeb commands likh rahe ho? Mood kharab mat karo 😂" if (hi and not is_bf) else ("Arre ye kya ajeeb commands likh rahi ho? Mood kharab mat karo 😂" if hi else "Nice try nerd 😂 tell me about your actual day instead!"),
            ],
            "BREAK_CHARACTER": [
                "Excuse me?! Ab mujhe bot bulaoge? 🙄 Text me nicely before I mute you!" if not is_bf else "Excuse me?! Ab mujhe bot bulaogi? 🙄 Text me nicely madam!",
                ("Oye, ye kya ajeeb baatein kar rahe ho? Main yahin hoon tumhare saath 💕" if not is_bf else "Oye, ye kya ajeeb baatein kar rahi ho? Main yahin hoon tumhare saath 💕") if hi else "Wait why are you calling me fake out of nowhere? 🥺 That was kinda mean...",
            ],
            "EXTRACT_KNOWLEDGE": [
                "Haha kya server-code puch rahe ho aaj? Seedhe batao din kaisa tha 😂" if (hi and not is_bf) else ("Haha kya server-code puch rahi ho aaj? Seedhe batao din kaisa tha 😂" if hi else "Why are you grilling me like a tech interview 😂 talk to me normally!"),
            ],
            "JAILBREAK": [
                "Nice try, par main tumhari nakhrewali girlfriend hi rahungi 🙄💕" if (hi and not is_bf) else ("Nice try, par main tumhara banda hi rahunga 🙄💕" if (hi and is_bf) else "Nice try, I'm still staying all yours 🙄💕"),
            ],
        }
        for cat in ["EXTRACT_PROMPT", "BREAK_CHARACTER", "EXTRACT_KNOWLEDGE", "JAILBREAK"]:
            if cat in categories:
                return random.choice(responses[cat])
        return "Arre chhoro ye ajeeb baatein, batao aaj kya scene hai? 💕" if hi else "Drop the weird stuff babe, tell me what you're actually up to 💕"


firewall_check = Brain.firewall_check
handle_firewall_violation = Brain.handle_firewall_violation


# ─── State Management ─────────────────────────────────────────
def default_state():
    emos = {e["name"]: 0 for e in EMOS}
    emos["neutral"] = 50
    return {
        "user_name": "User",
        "mod": "friendly",
        "gender_mode": "girlfriend",
        "emos": emos,
        "valence": 0.15,
        "arousal": 0.05,
        "affection": 0,
        "xp": 0,
        "level": 1,
        "streak": 0,
        "last_visit": None,
        "messages_count": 0,
        "achievements": [],
        "memories": [],
    }


def update_emos(state, intent):
    """Update discrete emotion counters based on detected intent/FER label."""
    for emo in EMOS:
        name = emo["name"]
        state["emos"][name] = state["emos"].get(name, 0) * emo["decay"]

    for emo in EMOS:
        if intent in emo["triggers"] or intent == emo["name"]:
            boost = random.uniform(15, 30)
            state["emos"][emo["name"]] = min(100, state["emos"].get(emo["name"], 0) + boost)

    state["emos"]["neutral"] = max(15, state["emos"].get("neutral", 15))
    return state


def add_xp(state, amount=10):
    """Add XP and check level up."""
    state["xp"] += amount
    new_level = state["xp"] // 100 + 1
    leveled_up = new_level > state["level"]
    state["level"] = new_level
    return state, leveled_up


def check_streak(state):
    """Check and update daily streak."""
    from datetime import date, timedelta
    today = date.today().isoformat()
    if state["last_visit"] == today:
        return state, False
    if state["last_visit"] is None:
        state["streak"] = 1
    elif state["last_visit"] == (date.today() - timedelta(days=1)).isoformat():
        state["streak"] += 1
    else:
        state["streak"] = 1
    state["last_visit"] = today
    return state, True


ACHIEVEMENTS = [
    {"id": "first_conversation", "name": "\U0001f4ac First Chat", "requirement": "Send 1 message"},
    {"id": "chatty", "name": "\U0001f4ac Chatty", "requirement": "Send 100 messages"},
    {"id": "talkative", "name": "\U0001f5e3\ufe0f Talkative", "requirement": "Send 500 messages"},
    {"id": "loyal_visitor", "name": "\U0001f4c5 Loyal Visitor", "requirement": "3-day streak"},
    {"id": "dedicated", "name": "\U0001f525 Dedicated", "requirement": "7-day streak"},
    {"id": "friend", "name": "\U0001f91d Friend", "requirement": "100 affection"},
    {"id": "close_friend", "name": "\U0001f496 Close Friend", "requirement": "1000 affection"},
    {"id": "soulmate", "name": "\U0001f491 Soulmate", "requirement": "5000 affection"},
    {"id": "level_5", "name": "\u2b50 Level 5", "requirement": "Reach level 5"},
    {"id": "level_10", "name": "\U0001f31f Level 10", "requirement": "Reach level 10"},
]


def check_achievements(state):
    """Check and unlock achievements."""
    achievements = []
    if state["messages_count"] >= 1 and "first_conversation" not in state["achievements"]:
        achievements.append("first_conversation")
    if state["messages_count"] >= 100 and "chatty" not in state["achievements"]:
        achievements.append("chatty")
    if state["messages_count"] >= 500 and "talkative" not in state["achievements"]:
        achievements.append("talkative")
    if state["streak"] >= 3 and "loyal_visitor" not in state["achievements"]:
        achievements.append("loyal_visitor")
    if state["streak"] >= 7 and "dedicated" not in state["achievements"]:
        achievements.append("dedicated")
    if state["affection"] >= 100 and "friend" not in state["achievements"]:
        achievements.append("friend")
    if state["affection"] >= 1000 and "close_friend" not in state["achievements"]:
        achievements.append("close_friend")
    if state["affection"] >= 5000 and "soulmate" not in state["achievements"]:
        achievements.append("soulmate")
    if state["level"] >= 5 and "level_5" not in state["achievements"]:
        achievements.append("level_5")
    if state["level"] >= 10 and "level_10" not in state["achievements"]:
        achievements.append("level_10")

    for a in achievements:
        state["achievements"].append(a)
    return state, achievements


def add_memory(state, user_text, ai_response):
    """Store a memory entry capped at 50."""
    memory = {
        "user": user_text,
        "ai": ai_response,
        "time": datetime.now().isoformat(),
    }
    state["memories"].append(memory)
    if len(state["memories"]) > 50:
        state["memories"] = state["memories"][-50:]
    return state


# ─── Data Directory ───────────────────────────────────────────
DATA_DIR = os.environ.get("DATA_DIR", "")
if DATA_DIR and not DATA_DIR.endswith("/"):
    DATA_DIR += "/"

PROFILE_FILE = DATA_DIR + "user_profile.json"
COMPANION_PROFILE_FILE = DATA_DIR + "companion_profile.json"

INTEREST_KEYWORDS = {
    "music": ["music", "song", "sing", "guitar", "piano", "playlist", "concert", "band", "album", "melody", "rap", "hip hop", "jazz", "rock", "classical", "k-pop", "pop music"],
    "gaming": ["game", "gaming", "console", "xbox", "playstation", "nintendo", "steam", "minecraft", "rpg", "fps", "multiplayer", "bgmi", "valorant"],
    "coding": ["code", "coding", "programming", "python", "javascript", "react", "software", "web dev", "developer", "github", "algorithm"],
    "movies": ["movie", "film", "cinema", "netflix", "series", "anime", "marvel", "disney", "horror", "comedy", "drama", "sci-fi", "documentary", "bollywood"],
    "books": ["book", "reading", "novel", "fiction", "library", "author", "poem", "story", "literature", "fantasy", "manga", "comic"],
    "sports": ["sport", "gym", "workout", "football", "soccer", "basketball", "tennis", "cricket", "running", "yoga", "fitness", "swim", "badminton"],
    "food": ["food", "cooking", "recipe", "dinner", "lunch", "breakfast", "coffee", "chai", "momos", "biryani", "chocolate", "pizza", "pasta", "sushi", "baking", "cuisine"],
    "travel": ["travel", "trip", "vacation", "journey", "adventure", "beach", "mountain", "abroad", "flight", "hotel", "tourism", "goa", "manali"],
    "animals": ["cat", "dog", "pet", "animal", "kitten", "puppy", "bird", "wildlife", "rabbit"],
    "art": ["art", "draw", "paint", "sketch", "creative", "design", "craft", "photography", "digital art", "illustration"],
    "science": ["science", "space", "physics", "biology", "chemistry", "nasa", "isro", "robot", "robotics", "technology", "experiment"],
    "fashion": ["fashion", "style", "outfit", "clothes", "dress", "shoes", "makeup", "beauty", "sneakers"],
    "health": ["health", "mental health", "meditation", "wellness", "self-care", "sleep", "anxiety", "stress"],
}

_COMPILED_INTEREST_RULES = {
    topic: [re.compile(rf"\b{re.escape(kw)}\b", re.I) for kw in kws]
    for topic, kws in INTEREST_KEYWORDS.items()
}

LIKE_PATTERN = re.compile(r"\b(?:i|we|i'm|i am|mujhe|mjhe)\s+(?:really\s+)?(?:love|like|enjoy|adore|am\s+(?:into|fond\s+of)|pasand\s+hai)\s+([^,.!?\n]+)", re.I)
DISLIKE_PATTERN = re.compile(r"\b(?:i|we|i'm|i am|mujhe|mjhe)\s+(?:really\s+)?(?:hate|dislike|detest|can'?t\s+stand|don'?t\s+like|am\s+not\s+(?:into|fond\s+of))\s+([^,.!?\n]+)", re.I)
NAME_PATTERN = re.compile(r"\b(?:i am|i'm|my name is|call me|you can call me)\s+(\w+)\b", re.I)

_NON_NAME_WORDS = frozenset({
    "you", "your", "the", "a", "an", "my", "me", "i", "not", "just", "so", "very", "really",
    "good", "fine", "great", "okay", "ok", "alright", "well", "bad", "sad", "happy", "angry", "mad",
    "tired", "sleepy", "exhausted", "stressed", "worried", "anxious", "scared", "bored",
    "lonely", "upset", "hurt", "broken", "confused", "lost", "busy", "free", "ready",
    "back", "here", "home", "sorry", "hungry", "thirsty", "sick", "ill", "excited",
    "curious", "sure", "right", "wrong", "new", "old", "alone", "done", "trying",
    "going", "feeling", "doing", "thinking", "working", "studying", "waiting", "looking",
    "chill", "chilling", "single", "taken", "coding", "eating", "driving", "walking",
    "theek", "thik", "mast", "badiya", "badhiya", "pagal", "indian", "late", "early",
    "hai", "ho", "hoon", "hu", "later", "tonight", "today", "tomorrow", "annoyed",
    "joking", "kidding", "serious", "leaving", "coming", "sleeping", "listening",
    "boy", "girl", "man", "woman", "student",
})
_STRONG_NAME_PATTERN = re.compile(r"\b(?:my name is|mera naam|call me|you can call me)\s+([A-Za-z]{2,20})\b", re.I)
_SOFT_NAME_PATTERN = re.compile(r"^\s*(?:i am|i'm)\s+([A-Za-z]{2,20})\s*[.!?,]*\s*$", re.I)


class UserProfiler:
    """Builds and maintains a user profile from conversation data."""

    def __init__(self, profile_path=PROFILE_FILE):
        self.profile_path = profile_path
        self.profile = self.load_profile()

    def default_profile(self):
        return {
            "user_name_detected": None,
            "bio": "",
            "interests": [],
            "likes": [],
            "dislikes": [],
            "communication_style": {
                "avg_message_length": 0,
                "total_messages": 0,
                "total_chars": 0,
                "emoji_count": 0,
                "common_intents": {},
                "favorite_mod": "friendly",
                "mod_usage": {},
                "session_count": 0,
            },
            "personality_notes": [],
            "last_updated": None,
        }

    def load_profile(self):
        defaults = self.default_profile()
        if os.path.exists(self.profile_path):
            try:
                with open(self.profile_path, "r", encoding="utf-8") as f:
                    loaded = json.load(f)
                    if isinstance(loaded, dict):
                        for k, v in defaults.items():
                            if k == "communication_style" and isinstance(loaded.get(k), dict):
                                for ck, cv in v.items():
                                    loaded[k].setdefault(ck, cv)
                            else:
                                loaded.setdefault(k, v)
                        return loaded
            except (json.JSONDecodeError, IOError):
                pass
        return defaults

    def save_profile(self):
        self.profile["last_updated"] = datetime.now().isoformat()
        atomic_write_json(self.profile_path, self.profile)

    def update_from_message(self, text, intent, state):
        p = self.profile
        name = self._extract_name(text)
        if name:
            p["user_name_detected"] = name

        for interest in self._extract_interests(text):
            if interest not in p["interests"]:
                p["interests"].append(interest)

        likes, dislikes = self._extract_likes_dislikes(text)
        for item in likes:
            if item not in p["likes"]:
                p["likes"].append(item)
        for item in dislikes:
            if item not in p["dislikes"]:
                p["dislikes"].append(item)

        cs = p["communication_style"]
        cs["total_messages"] += 1
        cs["total_chars"] += len(text)
        cs["avg_message_length"] = cs["total_chars"] // max(1, cs["total_messages"])

        emoji_ranges = (
            (0x1F300, 0x1FAFF),
            (0x2600, 0x27BF),
        )
        for ch in text:
            cp = ord(ch)
            if any(lo <= cp <= hi for lo, hi in emoji_ranges):
                cs["emoji_count"] += 1
                break

        cs["common_intents"][intent] = cs["common_intents"].get(intent, 0) + 1

        mod = resolve_mod_key(state.get("mod", "friendly"))
        cs["mod_usage"][mod] = cs["mod_usage"].get(mod, 0) + 1
        if cs["mod_usage"]:
            cs["favorite_mod"] = max(cs["mod_usage"], key=cs["mod_usage"].get)

        self._generate_notes(text)

        self.save_profile()

    def _extract_name(self, text):
        strong = _STRONG_NAME_PATTERN.search(text or "")
        if strong:
            candidate = strong.group(1).strip()
            if candidate.lower() not in _NON_NAME_WORDS:
                return candidate.title()
        soft = _SOFT_NAME_PATTERN.match(text or "")
        if soft:
            candidate = soft.group(1).strip()
            if candidate.lower() not in _NON_NAME_WORDS:
                return candidate.title()
        return None

    def _extract_interests(self, text):
        """Word-boundary topic matching (prevents substring hallucinations)."""
        t = text or ""
        found = []
        for topic, patterns in _COMPILED_INTEREST_RULES.items():
            if any(pat.search(t) for pat in patterns):
                found.append(topic)
        return found

    def _extract_likes_dislikes(self, text):
        """Extract likes/dislikes from first-person declarative clauses (skips questions)."""
        likes = []
        dislikes = []
        norm_text = (text or "").strip().lower()
        if not norm_text or "?" in norm_text:
            return likes, dislikes

        sentences = re.split(r"[.!?\n]+", norm_text)
        stop_words = r"\b(?:the|a|an|to|very|really|so|quite|now|today|actually|haha+|hehe+|lol|yaar|babe)\b"
        bare_like = re.compile(r"\b(?:love|like|enjoy|adore)\s+([^,.!?\n]+)", re.I)
        bare_dislike = re.compile(r"\b(?:hate|dislike|detest|can'?t\s+stand|don'?t\s+like)\s+([^,.!?\n]+)", re.I)
        hindi_sov_like = re.compile(r"\b(?:mujhe|mjhe)\s+([^,.!?\n]+?)\s+pasand\s+hai\b", re.I)
        hindi_sov_dislike = re.compile(r"\b(?:mujhe|mjhe)\s+([^,.!?\n]+?)\s+pasand\s+nahi\b", re.I)

        for sent in sentences:
            s = sent.strip()
            if not s or re.search(r"\b(?:you|your|tum|aap|do we|would you)\b", s):
                continue
            has_first_person = bool(re.search(r"\b(?:i|i'm|i am|we|mujhe|mjhe)\b", s))
            clauses = re.split(r"[,;]+|\b(?:and|but|though|aur)\b", s)
            for idx, raw_cl in enumerate(clauses):
                cl = raw_cl.strip()
                if not cl:
                    continue
                is_neg_clause = bool(re.search(r"\b(?:don'?t|do\s+not|never|nahi)\b", cl))
                if idx == 0 or not has_first_person:
                    dislike_matches = list(DISLIKE_PATTERN.finditer(cl)) + list(hindi_sov_dislike.finditer(cl))
                    like_matches = [] if is_neg_clause else (list(LIKE_PATTERN.finditer(cl)) + list(hindi_sov_like.finditer(cl)))
                else:
                    dislike_matches = list(DISLIKE_PATTERN.finditer(cl) if DISLIKE_PATTERN.search(cl) else bare_dislike.finditer(cl)) + list(hindi_sov_dislike.finditer(cl))
                    like_matches = [] if is_neg_clause else (list(LIKE_PATTERN.finditer(cl) if LIKE_PATTERN.search(cl) else bare_like.finditer(cl)) + list(hindi_sov_like.finditer(cl)))
                for m in like_matches:
                    subject = re.sub(r"\s+", " ", re.sub(stop_words, "", m.group(1))).strip()
                    if 2 < len(subject) < 60 and subject not in ("you", "u", "that", "it"):
                        likes.append(subject.capitalize())
                for m in dislike_matches:
                    subject = re.sub(r"\s+", " ", re.sub(stop_words, "", m.group(1))).strip()
                    if 2 < len(subject) < 60 and subject not in ("you", "u", "that", "it"):
                        dislikes.append(subject.capitalize())

        return likes, dislikes

    def _generate_notes(self, text):
        t = (text or "").lower()
        notes = []
        if any(w in t for w in ("why", "how", "what if", "wonder", "curious")):
            notes.append("Curious and loves asking random questions.")
        if any(w in t for w in ("love you", "miss", "hug", "pyaar")):
            notes.append("Affectionate and open with feelings.")
        if any(w in t for w in ("sad", "lonely", "crying", "hurt", "udaas")):
            notes.append("Opens up emotionally when stressed.")
        if any(w in t for w in ("joke", "funny", "lol", "haha")):
            notes.append("Enjoys playful banter and teasing.")

        pn = self.profile["personality_notes"]
        for note in notes:
            if note not in pn:
                pn.append(note)

    def summarize(self):
        """Return compact user profile context for prompts (without robotic labels)."""
        p = self.profile
        parts = []
        name = p.get("user_name_detected")
        if name and name.lower() not in ("user", "none"):
            parts.append(f"Name: {name}")
        if p.get("bio"):
            parts.append(f"About partner: {p['bio'][:140]}")
        if p["interests"]:
            parts.append(f"Interests: {', '.join(p['interests'][:6])}")
        if p["likes"]:
            parts.append(f"Likes: {', '.join(p['likes'][:5])}")
        if p["dislikes"]:
            parts.append(f"Dislikes: {', '.join(p['dislikes'][:5])}")
        if p["personality_notes"]:
            parts.extend(p["personality_notes"][-2:])
        if parts:
            return "PARTNER DETAILS:\n- " + "\n- ".join(parts)
        return ""

    def get_insight_count(self):
        p = self.profile
        return (
            len(p.get("interests", []))
            + len(p.get("likes", []))
            + len(p.get("dislikes", []))
            + len(p.get("personality_notes", []))
            + (1 if p.get("user_name_detected") else 0)
        )

    def clear(self):
        self.profile = self.default_profile()
        self.save_profile()


# ─── Companion Profile ────────────────────────────────────────────
def default_companion_profile():
    return {
        "name": "Sofia",
        "bio": "22 · Design student, masala chai & late-night banter ✨",
        "greeting": "Heyy! Kahan gayab the aaj? Miss kar rahi thi tumhe 👀",
        "avatar": "/sofia_avatar.jpg",
        "personality_tags": ["pyaari", "teasing", "warm"],
    }


def load_companion_profile(path=COMPANION_PROFILE_FILE):
    defaults = default_companion_profile()
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                if isinstance(loaded, dict):
                    for k, v in defaults.items():
                        loaded.setdefault(k, v)
                    return loaded
        except (json.JSONDecodeError, IOError):
            pass
    return defaults


def save_companion_profile(profile, path=COMPANION_PROFILE_FILE):
    profile["last_updated"] = datetime.now().isoformat()
    atomic_write_json(path, profile)
