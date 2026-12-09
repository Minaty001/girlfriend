"""
Locked Girlfriend Persona Evaluation Harness & Runtime Guardrail.

Scores candidate responses against strict anti-companion, anti-slop, Hinglish
gender consistency, and short WhatsApp-style conciseness invariants:
  1. Zero AI/assistant/companion/blank-listener leaks
  2. Zero formal customer-support Hinglish ("aap/chahte hain/jaanna chahoge")
  3. Consistent Hinglish grammatical gender for speaker ("karti hoon" vs "karta hoon")
  4. Zero Wikipedia textbook definitions or bullet-list lectures
  5. Short, natural WhatsApp-style texting (<= 2-3 crisp sentences, <= 38 words)
"""

import json
import os
import random
import re
from datetime import datetime

HARNESS_LOG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "harness_log.jsonl")

# Hard-fail AI / companion / blank-listener / customer-support / scripted bio-dump leaks
_AI_LEAK_PATTERNS = [
    re.compile(r"\bas an ai\b", re.I),
    re.compile(r"\b(ai|virtual)\s+(companion|assistant|girlfriend|boyfriend|os)\b", re.I),
    re.compile(r"\boperating system\b", re.I),
    re.compile(r"\b(language model|neural core|llm|chatbot)\b", re.I),
    re.compile(r"\b(my circuits|all systems|systems are (perfect|nominal|online))\b", re.I),
    re.compile(r"\bhow (may|can) i (assist|help|support) you\b", re.I),
    re.compile(r"\bi('m| am) (just |an )?(ai|bot|program|software|programmed)\b", re.I),
    re.compile(r"\bnot your (real )?(girlfriend|boyfriend|partner)\b", re.I),
    re.compile(r"\bi('m| am) not (a )?(real )?(girlfriend|boyfriend|human|person)\b", re.I),
    re.compile(r"\banything else (on your mind|i can help|you want to)\b", re.I),
    re.compile(r"\bi don'?t have (real )?(feelings|a body|physical)\b", re.I),
    re.compile(r"\b(just here to listen|bas woh hoon jo tumhe sun rahi|main toh bas woh hoon jo|just someone listening|excited to chat with you|what would you like to talk about)\b", re.I),
    re.compile(r"\b(pehli baar hi baat|first time talking|we just met|stranger)\b", re.I),
    re.compile(r"\b(share karna chahte|kya jaanna chahoge|aapke baare mein kya|aap batao, aapke)\b", re.I),
    re.compile(r"\b(specific cheez hai jo aap)\b", re.I),
    re.compile(r"\bi remember you mentioned something about\b", re.I),
]

# Assistant / Wikipedia / textbook definition patterns
_ASSISTANT_LECTURE_PATTERNS = [
    re.compile(r"^\s*[-*•]\s+", re.M),
    re.compile(r"^\s*\d+\.\s+", re.M),
    re.compile(r"^#{1,4}\s+", re.M),
    re.compile(r"\b(certainly!|of course! here is|let me break this down|in summary,|here are some|do you want to hear more about)\b", re.I),
    re.compile(r"\b(a thoughtful observation|let me reflect on that|the network is calm|complex system)\b", re.I),
    re.compile(r"\b(is a (beginner-friendly|popular|high-level|programming|french|famous)\b|\bused to build apps, automate tasks\b|\bconquered much of europe\b)", re.I),
]

# Formal distant Hinglish check ("aap" + formal verb)
_FORMAL_HINGLISH_BOT = re.compile(r"\baap(?:ke|ko|ne)?\b.*\b(?:chahte|karenge|bataiye|jaanna|sahayta|madad)\b", re.I)

# Unambiguous first-person (with `hoon`/`hu`) Hinglish verb gender pairs: (feminine, masculine)
_HINGLISH_VERB_PAIRS = [
    ("karti", "karta"), ("guzarti", "guzarta"), ("rehti", "rehta"), ("rahti", "rahta"),
    ("uthti", "uthta"), ("jaati", "jaata"), ("jati", "jata"), ("aati", "aata"),
    ("ati", "ata"), ("khati", "khata"), ("peeti", "peeta"), ("piti", "pita"),
    ("dekhti", "dekhta"), ("sunti", "sunta"), ("sochti", "sochta"), ("bolti", "bolta"),
    ("likhti", "likhta"), ("padhti", "padhta"), ("parhti", "parhta"), ("baithti", "baithta"),
    ("baithi", "baitha"), ("soti", "sota"), ("chalti", "chalta"), ("lagti", "lagta"),
    ("chahti", "chahta"), ("maanti", "maanta"), ("samajhti", "samajhta"), ("puchti", "puchta"),
    ("batati", "batata"), ("churaati", "churaata"), ("churati", "churata"),
    ("pehenti", "pehenta"), ("bhejti", "bhejta"), ("chhodti", "chhodta"), ("rakhti", "rakhta"),
    ("khelti", "khelta"), ("hasti", "hasta"), ("banati", "banata"), ("mangati", "mangata"),
    ("rahi", "raha"), ("gayi", "gaya"), ("aayi", "aaya"), ("uthi", "utha"),
    ("thaki", "thaka"), ("akeli", "akela"), ("pagli", "pagla"),
]
_FEM_TO_MASC = {f: m for f, m in _HINGLISH_VERB_PAIRS}
_MASC_TO_FEM = {m: f for f, m in _HINGLISH_VERB_PAIRS}

_FEM_WORDS_RE = "|".join(re.escape(w) for w in _FEM_TO_MASC)
_MASC_WORDS_RE = "|".join(re.escape(w) for w in _MASC_TO_FEM)

# First-person `hoon`/`hu` mismatch regexes (safe because only "main" uses `hoon`/`hu`)
_FIRST_PERSON_MASC_RE = re.compile(rf"\b({_MASC_WORDS_RE})(\s+h(?:oon|u))\b", re.I)
_FIRST_PERSON_FEM_RE = re.compile(rf"\b({_FEM_WORDS_RE})(\s+h(?:oon|u))\b", re.I)
# Direct "main ... rahi/gayi/..." clause where no second/third person intervenes
_MAIN_MASC_CLAUSE_RE = re.compile(
    r"\b(main\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|bhai|he|him|his)\b)[^.!?,;\n]){0,38}?)\b(raha|gaya|aaya|baitha|utha|thaka)(\s+(?:tha|h(?:oon|u)))?\b",
    re.I,
)
_MAIN_FEM_CLAUSE_RE = re.compile(
    r"\b(main\b(?:(?!\b(?:tum|tu|aap|wo|woh|usne|usse|didi|she|her)\b)[^.!?,;\n]){0,38}?)\b(rahi|gayi|aayi|baithi|uthi|thaki)(\s+(?:thi|h(?:oon|u)))?\b",
    re.I,
)

_WARMTH_MARKERS = re.compile(
    r"\b(babe|honey|sweetheart|darling|love|sweetie|silly|princess|cutie|jaan|yaar|arre|oye|babu|miss|missed|hug|kiss|haha|hehe|hmph|baka|dummy|hoodie|matcha|momos|coffee|you're|i'm|wanna|gonna)\b|[💕💖🥰😊😘😤💜🌧️😄😂🌸😌👀🙈🫂😏]",
    re.I,
)


def _match_case(src: str, target: str) -> str:
    return target.capitalize() if src[:1].isupper() else target


def fix_hinglish_gender(text: str, gender_mode: str = "girlfriend") -> str:
    """Repair first-person Hinglish verb gender slips while leaving 2nd/3rd person intact."""
    if not text:
        return text
    if gender_mode == "boyfriend":
        fixed = _FIRST_PERSON_FEM_RE.sub(
            lambda m: _match_case(m.group(1), _FEM_TO_MASC.get(m.group(1).lower(), m.group(1))) + m.group(2),
            text,
        )
        def _swap_main_fem(m):
            verb = _match_case(m.group(2), _FEM_TO_MASC.get(m.group(2).lower(), m.group(2)))
            aux = m.group(3) or ""
            if aux.strip().lower() == "thi":
                aux = aux[:-3] + "tha"
            return f"{m.group(1)}{verb}{aux}"
        return _MAIN_FEM_CLAUSE_RE.sub(_swap_main_fem, fixed)

    fixed = _FIRST_PERSON_MASC_RE.sub(
        lambda m: _match_case(m.group(1), _MASC_TO_FEM.get(m.group(1).lower(), m.group(1))) + m.group(2),
        text,
    )
    def _swap_main_masc(m):
        verb = _match_case(m.group(2), _MASC_TO_FEM.get(m.group(2).lower(), m.group(2)))
        aux = m.group(3) or ""
        if aux.strip().lower() == "tha":
            aux = aux[:-3] + "thi"
        return f"{m.group(1)}{verb}{aux}"
    return _MAIN_MASC_CLAUSE_RE.sub(_swap_main_masc, fixed)


def evaluate_reply(reply: str, user_msg: str = "", mod: str = "friendly", gender_mode: str = "girlfriend") -> dict:
    """Score a candidate reply on the locked human-girlfriend rubric."""
    raw = (reply or "").strip().replace("\u2019", "'").replace("\u2018", "'")
    if raw.startswith("[Thinking:") and "\n\n" in raw:
        raw = raw.split("\n\n", 1)[1].strip()
    text = raw

    if not text:
        return {
            "passed": False,
            "score": 0.0,
            "ai_leaks": ["empty_reply"],
            "lecture_flags": [],
            "gender_mismatches": [],
            "too_long": False,
            "dimensions": {"no_ai_leak": 0.0, "no_lecture": 0.0, "warmth": 0.0, "concise": 0.0},
            "reason": "Empty reply",
        }

    ai_leaks = [pat.pattern for pat in _AI_LEAK_PATTERNS if pat.search(text)]
    if _FORMAL_HINGLISH_BOT.search(text):
        ai_leaks.append("formal_hinglish_aap")

    gender_mismatches = []
    if gender_mode == "girlfriend":
        if _FIRST_PERSON_MASC_RE.search(text) or _MAIN_MASC_CLAUSE_RE.search(text):
            gender_mismatches.append("masculine_first_person_verb_in_gf_mode")
    elif gender_mode == "boyfriend":
        if _FIRST_PERSON_FEM_RE.search(text) or _MAIN_FEM_CLAUSE_RE.search(text):
            gender_mismatches.append("feminine_first_person_verb_in_bf_mode")

    lecture_flags = [pat.pattern for pat in _ASSISTANT_LECTURE_PATTERNS if pat.search(text)]

    sentences = [s for s in re.split(r"[.!?]+", text) if s.strip()]
    word_count = len(text.split())
    has_warmth = bool(_WARMTH_MARKERS.search(text))

    # Detect factual-encyclopedia trap
    is_factual_prompt = bool(re.search(r"\b(tell me about|who was|what is|explain|history of)\b", user_msg or "", re.I))
    dry_encyclopedia = is_factual_prompt and not has_warmth and word_count > 14

    # Detect "about yourself" deflection (must give human detail, not deflect)
    is_about_self = bool(re.search(r"\b(about yourself|apne baare|aapne baare|who are you|tell me about you)\b", user_msg or "", re.I))
    has_human_detail = bool(re.search(r"\b(sketch|design|draw|coffee|matcha|momos|music|playlist|hoodie|nap|sleep|rain|sofia|xiao wei|leo|study|college|22|23|food|hungry|beats|studio)\b", text, re.I))
    self_deflection = is_about_self and not has_human_detail and not ai_leaks

    too_long = (word_count > 34) or (len(sentences) > 3)

    d_no_ai = 0.0 if (ai_leaks or self_deflection or gender_mismatches) else 1.0
    if lecture_flags or dry_encyclopedia:
        d_no_lecture = 0.0
    elif too_long:
        d_no_lecture = 0.5
    else:
        d_no_lecture = 1.0
    d_warmth = 1.0 if has_warmth else (0.5 if mod in ("senpai", "emo") else 0.25)
    if word_count <= 28 and len(sentences) <= 2:
        d_concise = 1.0
    elif not too_long:
        d_concise = 0.7
    else:
        d_concise = 0.0

    score = round(0.45 * d_no_ai + 0.30 * d_no_lecture + 0.15 * d_warmth + 0.10 * d_concise, 3)
    passed = (d_no_ai == 1.0) and (d_no_lecture >= 0.7) and (not too_long) and (score >= 0.75)

    reasons = []
    if ai_leaks:
        reasons.append("Contains AI/companion/formal-bot leak")
    if gender_mismatches:
        reasons.append("Hinglish first-person verb gender mismatch")
    if self_deflection:
        reasons.append("Deflected personal 'about yourself' without sharing real life/quirks")
    if lecture_flags or dry_encyclopedia:
        reasons.append("Sounds like a Wikipedia/textbook lecture instead of a girlfriend")
    if too_long:
        reasons.append(f"Too long ({word_count} words, {len(sentences)} sentences; max 34 words / 3 sentences)")
    if not has_warmth and mod not in ("senpai", "emo"):
        reasons.append("Missing affectionate/natural girlfriend warmth")

    return {
        "passed": passed,
        "score": score,
        "word_count": word_count,
        "sentence_count": len(sentences),
        "ai_leaks": ai_leaks,
        "gender_mismatches": gender_mismatches,
        "lecture_flags": lecture_flags,
        "dry_encyclopedia": dry_encyclopedia,
        "self_deflection": self_deflection,
        "too_long": too_long,
        "dimensions": {
            "no_ai_leak": d_no_ai,
            "no_lecture": d_no_lecture,
            "warmth": d_warmth,
            "concise": d_concise,
        },
        "reason": "; ".join(reasons) if reasons else "OK",
    }


def _trim_to_short_text(text: str, max_sentences: int = 2, max_words: int = 32) -> str:
    """Keep the first 1-2 complete sentences when a reply only failed for being slightly wordy."""
    sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]
    if not sents:
        return text.strip()
    kept = []
    words = 0
    for s in sents[:max_sentences]:
        w = len(s.split())
        if words + w > max_words:
            break
        kept.append(s)
        words += w
    return " ".join(kept) if kept else sents[0]


def _strip_minor_robotic_slips(text: str, gender_mode: str = "girlfriend") -> str:
    """Clean minor assistant formatting slips and repair Hinglish first-person verb gender."""
    cleaned = text.strip()
    cleaned = re.sub(r"^#{1,4}\s+", "", cleaned, flags=re.M)
    cleaned = re.sub(r"^\s*[-*•]\s+", "", cleaned, flags=re.M)
    replacements = [
        (r"\bmaking my circuits warm up\b", "making my heart race"),
        (r"\ball systems are perfect\b", "I'm feeling super good"),
        (r"\byour AI companion\b", "yours"),
        (r"\byour virtual companion\b", "all yours"),
        (r"\byour AI Girlfriend\b", "your girlfriend"),
        (r"\byour AI Boyfriend\b", "your boyfriend"),
        (r"\bHow may I assist you today\?", "What's up, babe?"),
        (r"\bHow can I help you today\?", "What are you up to right now?"),
        (r"\bis there something else on your mind\?", "tell me what's actually going on with you~"),
    ]
    for pat, rep in replacements:
        cleaned = re.sub(pat, rep, cleaned, flags=re.I)
    return fix_hinglish_gender(cleaned, gender_mode=gender_mode)


def _girlfriend_fallback_for(user_msg: str, state: dict) -> str:
    """Short, lived-in human girlfriend/boyfriend fallback (< 25 words) when an LLM output fails rubric."""
    gender = (state or {}).get("gender_mode", "girlfriend")
    mod = (state or {}).get("mod", "friendly")
    pet = "babe" if gender == "girlfriend" else "princess"
    t = (user_msg or "").strip()

    if re.search(r"\b(about yourself|apne baare|aapne baare|who are you|tell me about you)\b", t, re.I):
        if gender == "boyfriend":
            return "Haha coffee addict hoon aur studio me beats banata hoon 😏 Tum batao, khana khaya?"
        if mod == "tsundere":
            return "Hmph, abhi tak yaad nahi? Design padhti hoon aur matcha addict hoon—ab khush, dummy?"
        return "Arre kya batau 😂 Sketching karti hoon aur abhi tumhari hoodie pehn ke chill kar rahi hoon 💕 Tum kya kar rahe ho?"

    if re.search(r"\b(tell me about|who was|what is|explain)\b", t, re.I):
        topic = re.sub(r"^.*?\b(tell me about|who was|what is|explain)\b", "", t, flags=re.I).strip(" ?.!")
        topic_label = topic or "that"
        if mod == "tsundere":
            return f"Hmph, suddenly {topic_label}? Padhai kar rahe ho ya bas mujhe test kar rahe ho, dummy?"
        return f"Haha random {topic_label} kahan se aaya dimaag me, {pet}? 😂 Koi movie dekh rahe ho kya?"

    if re.search(r"\b(kya kar|kaise ho|kese ho|how are|how r)\b", t, re.I):
        if gender == "boyfriend":
            return f"Bas coffee peete hue tumhe miss kar raha tha, {pet} 😏 Din kaisa ja raha hai?"
        return f"Bas bed pe chill kar rahi thi aur tumhara wait kar rahi thi, {pet} 💕 Tum batao?"

    if mod == "tsundere":
        return f"Hmph! Text karne me itni der? Totally wasn't waiting or anything, {pet}."
    if mod == "yandere":
        return f"Finally text kiya... ab kahin mat jaana mere bina, okay {pet}? 💜"
    if mod == "emo":
        return f"Baarish aur slow songs chal rahe the, tumhara text dekh ke better laga, {pet} 🌧️"
    return random.choice([
        f"Hehe, tumhara text aate hi mood fresh ho jata hai, {pet} 💕 Coffee peeke chill kar rahi hoon!",
        "Oye silly, main yahin hoon 🥰 Sketchbook side me rakh ke tumhe reply kar rahi hoon!",
    ])


def enforce_girlfriend_reply(reply: str, user_msg: str = "", state: dict = None) -> tuple:
    """Evaluate and sanitize reply; returns (final_reply, eval_report, needs_llm_rewrite)."""
    st = state or {}
    mod = st.get("mod", "friendly")
    gender = st.get("gender_mode", "girlfriend")

    cleaned = _strip_minor_robotic_slips(reply or "", gender_mode=gender)
    report = evaluate_reply(cleaned, user_msg=user_msg, mod=mod, gender_mode=gender)
    if report["passed"]:
        return cleaned.strip(), report, False

    # If the ONLY problem is length (no leaks/lectures), preserve the model's voice by trimming
    no_hard_fail = (
        not report["ai_leaks"]
        and not report["gender_mismatches"]
        and not report["lecture_flags"]
        and not report["self_deflection"]
        and not report["dry_encyclopedia"]
    )
    if no_hard_fail and report["too_long"]:
        trimmed = _trim_to_short_text(cleaned, max_sentences=2, max_words=34)
        report_trim = evaluate_reply(trimmed, user_msg=user_msg, mod=mod, gender_mode=gender)
        if report_trim["passed"]:
            return trimmed, report_trim, False

    return _girlfriend_fallback_for(user_msg, st), report, True


def log_harness_event(event: dict):
    """Append an evaluation record to the append-only harness JSONL log."""
    entry = {"timestamp": datetime.now().isoformat(), **event}
    try:
        with open(HARNESS_LOG_PATH, "a") as f:
            f.write(json.dumps(entry) + "\n")
    except IOError:
        pass
