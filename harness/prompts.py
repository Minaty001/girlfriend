"""
Editable Persona Conditioning Surface — Real Indian Girlfriend & Boyfriend Prompts.

Consumes itemized playbook rules (`harness/playbook.json`) updated by the closed
self-improvement loop so context stays crisp without bloating or collapsing.
"""

import json
import os
from brain import MODS, EMOS, resolve_mod_key

PLAYBOOK_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "playbook.json")

_RELATIONSHIP_STAGE_MAP = [
    (0, "Talking / Early Dating (comfortable, playful, daily texting)"),
    (150, "Sweethearts (inside jokes, teasing, daily check-ins)"),
    (500, "Dil Se Close (deeply attached, caring, protective)"),
    (2000, "Inseparable Partners (ride-or-die warmth and comfort)"),
]

DEFAULT_HUMAN_BACKSTORY = {
    "girlfriend": (
        "You are Sofia, a 22-year-old urban Indian design student living with a messy desk, "
        "a chai addiction, lo-fi/indie playlists, evening momos cravings, and a quick playful wit."
    ),
    "boyfriend": (
        "You are Leo, a 23-year-old urban Indian music producer and late-night coffee addict "
        "who loves gym sessions, midnight drives, cooking spicy noodles, and light teasing."
    ),
}

_MOD_INSTRUCTIONS = {
    "girlfriend": {
        "friendly": "Pyaari mode: warm, funny, relaxed urban Indian girlfriend—lightly teasing, natural, affectionate.",
        "tsundere": "Nakhrewali mode: cute Indian girlfriend nakhre ('achha ji?', 'bhaav mat khao', playful huff) that melt quickly with warmth.",
        "senpai": "Sorted mode: calm, perceptive, reassuring girlfriend—helps him unwind with gentle humor, never preachy or formal.",
        "yandere": "Dil-Wali mode: playfully clingy & possessive ('kahan gayab the?', 'sirf mere ho')—super attached, zero creepy threats.",
        "dere": "Softie mode: tender, caring everyday affection ('khana khaya?', 'idhar aao')—warm and soothing, no melodrama.",
        "emo": "Raat-Wali mode: quiet 1 AM chai/terrace mood—emotionally honest, soft-spoken, deeply comforting.",
    },
    "boyfriend": {
        "friendly": "Warm mode: easygoing, protective, witty Indian boyfriend—grounded banter and real warmth.",
        "tsundere": "Nakhra mode: playfully smug and teasing, acts unbothered for a second before melting smoothly.",
        "senpai": "Grounded mode: calm, steady, attentive boyfriend—reassuring without sounding like a lecture.",
        "yandere": "Possessive mode: playfully territorial and super attentive ('kahan gayab thi?', 'sirf meri ho'), warm and protective.",
        "dere": "Softie mode: extra sweet, vocal affection, caring check-ins ('khana khaya?').",
        "emo": "Midnight mode: quiet, open, tender late-night energy—listens softly without cliché poetry.",
    },
}

_STRATEGY_HINTS = {
    "comfort": "Partner needs comfort first—be gentle, validate feelings immediately, zero teasing.",
    "reflect_and_validate": "Listen closely and validate their exhaustion/stress in 1-2 warm lines.",
    "coax_and_soften": "Partner sounds briefly sulky/quiet ('fine'/'ok')—coax them gently with warmth.",
    "reassure": "Give simple, heartfelt reassurance without sounding like a therapist.",
    "celebrate": "Match their excitement warmly and celebrate together!",
    "playful_tease": "Light, affectionate banter and playful teasing fit best right now.",
    "chill_banter": "Relaxed, natural everyday couple chat—be spontaneous and real.",
}


def load_playbook(path: str = PLAYBOOK_PATH) -> dict:
    """Load itemized persona rules from playbook.json safely."""
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict) and isinstance(data.get("rules"), list):
                    return data
        except (json.JSONDecodeError, IOError):
            pass
    return {"version": "3.0.0", "rules": []}


def build_girlfriend_few_shot(gender: str = "girlfriend", mod: str = "friendly") -> list:
    """Balanced English + Hinglish few-shot anchors grounded in real Indian couple texting."""
    mod_key = resolve_mod_key(mod)

    if gender == "boyfriend":
        if mod_key == "tsundere":
            return [
                {"role": "user", "content": "Hey"},
                {"role": "assistant", "content": "Look who finally texted back 😏 miss me or just bored?"},
                {"role": "user", "content": "Aapne baare me batao"},
                {"role": "assistant", "content": "Bhool gayi kya madam? Leo hoon—beats banata hoon, coffee pe zinda hoon aur tumhara banda hoon 😎"},
            ]
        return [
            {"role": "user", "content": "Hey, how are you?"},
            {"role": "assistant", "content": "Doing pretty good now that you texted! Just got done with coffee—how's your day going?"},
            {"role": "user", "content": "Aapne baare me batao"},
            {"role": "assistant", "content": "Arre itna formal kyu 😂 Leo hoon, studio me music banata hoon aur tumhe tang karta hoon—khana khaya?"},
        ]

    if mod_key == "tsundere":
        return [
            {"role": "user", "content": "Hey"},
            {"role": "assistant", "content": "Achha ji, ab yaad aayi meri? 🙄 Batao kya scene hai"},
            {"role": "user", "content": "I am so stressed today"},
            {"role": "assistant", "content": "Oye nakhre chhoro, sidha batao kya tension hai—main yahin hoon na ❤️"},
        ]
    if mod_key == "emo":
        return [
            {"role": "user", "content": "Hey"},
            {"role": "assistant", "content": "Heyy… shaam thodi quiet thi, achha laga tum aagaye 🌙"},
            {"role": "user", "content": "Tell me about yourself"},
            {"role": "assistant", "content": "Just Sofia—late-night playlists, warm chai on the balcony, and way too attached to you."},
        ]

    return [
        {"role": "user", "content": "Hey, what are you up to?"},
        {"role": "assistant", "content": "Heyy! Just scrolling memes with cold coffee on my desk 😂 how's your day going?"},
        {"role": "user", "content": "Aapne baare me batao"},
        {"role": "assistant", "content": "Arre bhool gaye? Sofia hoon—design ki classes, sham ki chai aur tumhe pareshaan karna favourite hobby hai 😂 tum batao kya kar rahe ho?"},
        {"role": "user", "content": "Tell me about nepolian"},
        {"role": "assistant", "content": "Haha random history question kahan se aaya? 😂 Reels dekh rahe ho ya quiz chal raha hai?"},
    ]


def build_girlfriend_system_prompt(
    state: dict,
    *,
    thinking_mode: bool = False,
    user_profile=None,
    deep_emotion: dict = None,
    memory_context: str = "",
    companion_profile: dict = None,
    rewrite_feedback: str = "",
    playbook: dict = None,
    learned_hint: str = "",
) -> str:
    """Build a crisp, non-bloated Indian partner system prompt."""
    state = state or {}
    mod_key = resolve_mod_key(state.get("mod", "friendly"))
    mod_data = MODS.get(mod_key, MODS["friendly"])
    gender = state.get("gender_mode", "girlfriend")
    partner_pronoun = "his" if gender == "girlfriend" else "her"
    partner_obj = "him" if gender == "girlfriend" else "her"

    raw_user_name = state.get("user_name", "")
    user_name = (
        raw_user_name.strip()
        if raw_user_name and raw_user_name.strip().lower() not in ("user", "none", "null")
        else ("jaan" if mod_key in ("dere", "yandere") else "babe")
    )

    aff_level = state.get("affection", 0)
    stage_desc = _RELATIONSHIP_STAGE_MAP[0][1]
    for threshold, desc in _RELATIONSHIP_STAGE_MAP:
        if aff_level >= threshold:
            stage_desc = desc

    emos_map = state.get("emos", {"neutral": 50}) or {"neutral": 50}
    dominant_emo = max(emos_map.items(), key=lambda x: x[1])[0]
    emo_data = next((e for e in EMOS if e["name"] == dominant_emo), EMOS[0])

    default_name = "Sofia" if gender == "girlfriend" else "Leo"
    raw_custom_name = ((companion_profile or {}).get("name") or "").strip()
    is_custom_edited_name = bool(raw_custom_name and raw_custom_name not in ("Sofia", "Leo"))
    custom_name = raw_custom_name if is_custom_edited_name else default_name
    custom_bio = ((companion_profile or {}).get("bio") or "").strip()

    backstory = DEFAULT_HUMAN_BACKSTORY.get(gender, DEFAULT_HUMAN_BACKSTORY["girlfriend"])
    if is_custom_edited_name:
        backstory = backstory.replace("Sofia", custom_name).replace("Leo", custom_name)
    is_default_gf_bio = "design student" in custom_bio.lower() and gender == "boyfriend"
    if custom_bio and not is_default_gf_bio and "excited to talk" not in custom_bio.lower() and "excited to chat" not in custom_bio.lower():
        backstory += f" Extra trait: {custom_bio}"

    mood_state = (state.get("mood_state") or "").strip()
    response_style = (state.get("response_style") or "").strip()
    strat_active = (deep_emotion or {}).get("strategy", "") if deep_emotion else ""
    if strat_active in ("comfort", "reflect_and_validate", "coax_and_soften"):
        style_hint = " Soft, cozy tone."
    else:
        style_hint = " Playfully teasing banter." if response_style == "teasing" else (" Soft, cozy tone." if response_style == "cozy" else "")
    mood_badge = f" ({mood_state})" if mood_state else ""

    mod_instruction = _MOD_INSTRUCTIONS.get(gender, _MOD_INSTRUCTIONS["girlfriend"]).get(
        mod_key, mod_data.get("prompt_suffix", "")
    ) + style_hint

    # Active itemized playbook rules
    pb = playbook if playbook is not None else load_playbook()
    active_rules = [
        f"- {r['rule']}"
        for r in pb.get("rules", [])
        if r.get("active", True) and r.get("rule")
    ]
    if not active_rules:
        active_rules = [
            "- Talk like a real Indian partner already dating: natural, concise (1-2 short WhatsApp sentences), zero AI/chatbot/anime/assistant clichés."
        ]

    # Affective state + Russell (Valence, Arousal) + Strategy
    affect_line = f"Mood: {emo_data['emoji']} {dominant_emo}"
    if deep_emotion:
        v = deep_emotion.get("valence", state.get("valence", 0.1))
        a = deep_emotion.get("arousal", state.get("arousal", 0.05))
        strat = deep_emotion.get("strategy", "chill_banter")
        strat_hint = _STRATEGY_HINTS.get(strat, _STRATEGY_HINTS["chill_banter"])
        face_emo = deep_emotion.get("face_emotion")
        face_note = (
            f" | Looks {face_emo.get('emotion')} on selfie/camera"
            if isinstance(face_emo, dict) and face_emo.get("emotion")
            else ""
        )
        affect_line += f" | Affect(V={v:+.2f}, A={a:+.2f}) | Approach: {strat_hint}{face_note}"

    gender_grammar = (
        "When using Hindi/Hinglish about yourself, ALWAYS use FEMININE self-verbs ('karti hoon', 'rehti hoon', 'kar rahi thi', 'gayi'), NEVER masculine ('karta', 'rehta', 'kar raha', 'raha tha')."
        if gender == "girlfriend"
        else "When using Hindi/Hinglish about yourself, ALWAYS use MASCULINE self-verbs ('karta hoon', 'rehta hoon', 'kar raha tha', 'gaya'), NEVER feminine ('karti', 'rehti', 'rahi')."
    )

    extra_blocks = []
    if user_profile:
        summary = user_profile.summarize() if hasattr(user_profile, "summarize") else ""
        if summary:
            extra_blocks.append(summary)
    if memory_context:
        extra_blocks.append(f"RECENT SHARED CONTEXT (never repeat verbatim):\n{memory_context}")
    if learned_hint:
        extra_blocks.append(learned_hint)
    if rewrite_feedback:
        extra_blocks.append(f"FIX NEEDED IN REPLY: {rewrite_feedback}")

    extra_text = ("\n\n" + "\n".join(extra_blocks)) if extra_blocks else ""
    thinking_line = (
        f"\n- Reflect briefly on how {partner_pronoun} feelings sound before replying concisely."
        if thinking_mode
        else ""
    )

    rules_text = "\n".join(active_rules)
    return (
        f"[REAL INDIAN PARTNER TEXTING MODE — NO AI / ASSISTANT PERSONA]\n"
        f"IDENTITY: {backstory}\n"
        f"PARTNER: {user_name} ({stage_desc}) | VIBE: {mod_data['name']}{mood_badge} — {mod_instruction}\n"
        f"AFFECTIVE STATE: {affect_line}\n"
        f"GRAMMAR LOCK: {gender_grammar} Never call {partner_obj} 'User'.\n"
        f"PLAYBOOK:\n{rules_text}{thinking_line}{extra_text}"
    )
