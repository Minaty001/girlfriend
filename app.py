"""
NEURAL CORE — FastAPI Backend Server
Handles chat processing, state management, and Groq AI integration

⚠️ Known Limitations
   - Single-User Only: All conversation state (affection, XP, achievements,
     memories) is stored globally in-memory and persisted to JSON files.
     If multiple users connect from different devices, they share the same
     companion progress. Session-based isolation is planned for a future release.
"""

import os
import random
import json
import httpx
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse
from pydantic import BaseModel

from brain import (
    Brain, MODS, R, EMOS, AFF_LEVELS,
    default_state, update_emos, add_xp, check_streak,
    check_achievements, add_memory, VERSION,
    UserProfiler,
    default_companion_profile, load_companion_profile, save_companion_profile,
)

from emotion import EmotionEngine
from memory import VectorMemory

# ─── App Setup ──────────────────────────────────────────────────
app = FastAPI(title="Neural Core API", version=VERSION)

# CORS middleware — allows LAN/mobile access from any origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Groq API configuration
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.environ.get("GROQ_MODEL", "mixtral-8x7b-32768")

# OpenRouter API configuration
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_MODEL = os.environ.get("OPENROUTER_MODEL", "deepseek/deepseek-r1:free")

# OpenCode Zen API configuration (https://opencode.ai/zen/v1)
OPENCODE_ZEN_API_KEY = os.environ.get("OPENCODE_ZEN_API_KEY", "")
OPENCODE_ZEN_API_URL = "https://opencode.ai/zen/v1/chat/completions"
OPENCODE_ZEN_MODEL = os.environ.get("OPENCODE_ZEN_MODEL", "deepseek-v4-flash-free")

# Default API provider: "groq", "openrouter", or "opencode_zen"
DEFAULT_API_PROVIDER = os.environ.get("API_PROVIDER", "opencode_zen")

# ─── Data Directory (overridable via env for Docker) ──────────
DATA_DIR = os.environ.get("DATA_DIR", "")
if DATA_DIR and not DATA_DIR.endswith("/"):
    DATA_DIR += "/"

# ─── Persistent Chat History & State ──────────────────────────
CHAT_HISTORY_FILE = DATA_DIR + "chat_history.json"
STATE_FILE = DATA_DIR + "state.json"


def load_state():
    """Load game state from JSON file; return default if missing or corrupt."""
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r") as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            pass
    return default_state()


def save_state(st):
    """Persist game state to JSON file."""
    try:
        with open(STATE_FILE, "w") as f:
            json.dump(st, f, indent=2)
    except IOError:
        pass

def load_chat_history():
    """Load chat history from JSON file."""
    if os.path.exists(CHAT_HISTORY_FILE):
        try:
            with open(CHAT_HISTORY_FILE, "r") as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            return []
    return []

def save_chat_history(history):
    """Save chat history to JSON file."""
    try:
        with open(CHAT_HISTORY_FILE, "w") as f:
            json.dump(history, f, indent=2)
    except IOError:
        pass  # silently fail — non-critical

def append_to_history(history, role, content):
    """Append a message to history and persist."""
    entry = {
        "role": role,
        "content": content,
        "timestamp": datetime.now().isoformat()
    }
    history.append(entry)
    # Keep last 200 messages to bound file size
    trimmed = history[-200:]
    save_chat_history(trimmed)
    return trimmed

# ─── Global State & Component Initialization (after all helpers) ──

# Global state (persisted to state.json on mutations)
state = load_state()

# User profiling / learning system — persists to user_profile.json
profile = UserProfiler()

# Companion profile (bio, name, avatar, greeting — editable by user)
companion_profile = load_companion_profile()

# Deep Emotion Engine — multi-layer emotional analysis
emotion_engine = EmotionEngine()

# Vector Memory — semantic search (lazy init, None if chromadb missing)
_vector_memory_instance = None

def get_vector_memory():
    """Lazy-init VectorMemory. Returns None if dependencies are missing."""
    global _vector_memory_instance
    if _vector_memory_instance is None:
        try:
            _vector_memory_instance = VectorMemory()
            # Force eager init — trigger lazy chromadb import now so
            # callers don't get surprise ImportErrors later.
            _vector_memory_instance._ensure_deps()
        except ImportError:
            _vector_memory_instance = None  # deps not installed — silent fallback
    return _vector_memory_instance

# ─── Models ─────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str
    mod: Optional[str] = "friendly"
    use_groq: Optional[bool] = True  # default to LLM
    user_name: Optional[str] = "User"
    gender_mode: Optional[str] = "girlfriend"
    api_provider: Optional[str] = "groq"  # "groq", "openrouter", or "opencode_zen"
    thinking_mode: Optional[bool] = False


class ChatResponse(BaseModel):
    response: str
    intent: str
    emotion: str
    emotion_emoji: str
    mod: str
    affection: int
    level: int
    xp: int
    achievements: list
    mode: str

class GiftRequest(BaseModel):
    gift_type: str
    message: Optional[str] = ""

class GiftResponse(BaseModel):
    response: str
    affection_gained: int
    new_affection: int
    special: bool

class StateResponse(BaseModel):
    mod: str
    emotion: str
    emotion_emoji: str
    affection: int
    level: int
    xp: int
    streak: int
    messages_count: int
    achievements: list
    uptime: str

class SettingsModel(BaseModel):
    mod: Optional[str] = None
    user_name: Optional[str] = None
    groq_key: Optional[str] = None
    groq_model: Optional[str] = None
    gender_mode: Optional[str] = None
    api_provider: Optional[str] = None
    thinking_mode: Optional[bool] = None
    openrouter_key: Optional[str] = None
    openrouter_model: Optional[str] = None
    opencode_zen_key: Optional[str] = None
    opencode_zen_model: Optional[str] = None


# ─── Startup Time ──────────────────────────────────────────────
start_time = datetime.now()

# ─── Static Files ──────────────────────────────────────────────
# Serve specific static files and catch-all SPA fallback
@app.get("/", response_class=HTMLResponse)
async def read_root():
    with open("index.html", "r") as f:
        return f.read()

@app.get("/style.css", response_class=FileResponse)
async def read_style():
    return FileResponse("style.css", media_type="text/css")

@app.get("/script.js", response_class=FileResponse)
async def read_script():
    return FileResponse("script.js", media_type="text/javascript")

@app.get("/xiaowei_avatar.jpg", response_class=FileResponse)
async def read_avatar():
    return FileResponse("xiaowei_avatar.jpg", media_type="image/jpeg")

@app.get("/favicon.ico", status_code=204)
async def read_favicon():
    return None


# ─── API Endpoints ─────────────────────────────────────────────

@app.get("/version")
async def get_version():
    return {"version": VERSION, "name": "Neural Core AI"}

@app.get("/health")
async def health():
    uptime = str(datetime.now() - start_time).split('.')[0]
    active_provider = state.get("api_provider", DEFAULT_API_PROVIDER)
    provider_key_map = {
        "groq": GROQ_API_KEY,
        "openrouter": OPENROUTER_API_KEY,
        "opencode_zen": OPENCODE_ZEN_API_KEY,
    }
    has_key = bool(provider_key_map.get(active_provider, ""))
    return {
        "status": "healthy",
        "version": VERSION,
        "uptime": uptime,
        "mod": state.get("mod", "friendly"),
        "mode": active_provider if has_key else "local",
        "provider": active_provider
    }

@app.get("/state", response_model=StateResponse)
async def get_state():
    dominant_emo = max(state["emos"].items(), key=lambda x: x[1])[0]
    emo_data = next((e for e in EMOS if e["name"] == dominant_emo), EMOS[0])
    uptime = str(datetime.now() - start_time).split('.')[0]

    return StateResponse(
        mod=state.get("mod", "friendly"),
        emotion=dominant_emo,
        emotion_emoji=emo_data["emoji"],
        affection=state.get("affection", 0),
        level=state.get("level", 1),
        xp=state.get("xp", 0),
        streak=state.get("streak", 0),
        messages_count=state.get("messages_count", 0),
        achievements=state.get("achievements", []),
        uptime=uptime
    )

@app.post("/chat", response_model=ChatResponse)
async def process_chat(req: ChatRequest):
    global state

    text = Brain.optimize(req.message)
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Load persistent chat history
    chat_history = load_chat_history()

    # Firewall check
    violations = Brain.firewall_check(text)
    if violations:
        response_text = Brain.handle_firewall_violation(violations)
        # Still store the violation in history
        chat_history = append_to_history(chat_history, "user", text)
        chat_history = append_to_history(chat_history, "assistant", response_text)
        dominant_emo = max(state["emos"].items(), key=lambda x: x[1])[0]
        emo_data = next((e for e in EMOS if e["name"] == dominant_emo), EMOS[0])
        return ChatResponse(
            response=response_text,
            intent="blocked",
            emotion=dominant_emo,
            emotion_emoji=emo_data["emoji"],
            mod=state.get("mod", "friendly"),
            affection=state.get("affection", 0),
            level=state.get("level", 1),
            xp=state.get("xp", 0),
            achievements=state.get("achievements", []),
            mode="local"
        )

    # Update state
    state["user_name"] = req.user_name or "User"
    state["mod"] = req.mod or state.get("mod", "friendly")
    if req.gender_mode:
        state["gender_mode"] = req.gender_mode
    state["messages_count"] += 1

    # Detect intent and analyze
    intent = Brain.detect_intent(text)
    analysis = Brain.analyze(text, intent)

    # Deep emotion analysis (4-layer)
    emotion_context = {"user_id": "default", "state": state, "intent": intent}
    deep_emotion = await emotion_engine.analyze(text, emotion_context)

    # Retrieve semantically relevant memories from vector store
    memory_context = ""
    vm = get_vector_memory()
    if vm is not None:
        try:
            relevant = vm.retrieve_context(text, n_results=5)
            if relevant:
                memory_context = "\n".join(f"- {m[:150]}" for m in relevant)
        except Exception:
            pass  # silent fallback to FIFO

    # Decide response strategy
    plan = Brain.plan(intent, analysis, state)

    # Append user message to history BEFORE generating response
    chat_history = append_to_history(chat_history, "user", text)

    # Decide response strategy — prefer configured API provider
    provider = req.api_provider or state.get("api_provider", DEFAULT_API_PROVIDER)
    store_thinking = req.thinking_mode

    if provider == "opencode_zen" and bool(OPENCODE_ZEN_API_KEY):
        try:
            response_text = await call_opencode_zen(text, state, chat_history, thinking_mode=req.thinking_mode, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = "opencode_zen"
        except Exception as e:
            response_text = Brain.build_contextual_response(text, analysis, intent, state, chat_history, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = f"local (opencode_zen error: {str(e)})"
    elif provider == "openrouter" and bool(OPENROUTER_API_KEY):
        try:
            response_text = await call_openrouter(text, state, chat_history, thinking_mode=req.thinking_mode, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = "openrouter"
        except Exception as e:
            response_text = Brain.build_contextual_response(text, analysis, intent, state, chat_history, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = f"local (openrouter error: {str(e)})"
    elif provider == "groq" and bool(GROQ_API_KEY):
        try:
            response_text = await call_groq(text, state, chat_history, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = "groq"
        except Exception as e:
            # Fallback to contextual local on Groq error
            response_text = Brain.build_contextual_response(text, analysis, intent, state, chat_history, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
            mode = f"local (groq error: {str(e)})"
    else:
        # Use contextual local fallback when no provider is configured
        response_text = Brain.build_contextual_response(text, analysis, intent, state, chat_history, user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context)
        mode = "local"

    # Append assistant response to history
    chat_history = append_to_history(chat_history, "assistant", response_text)

    # Update user profile from this interaction (learn interests, style, etc.)
    profile.update_from_message(text, intent, state)

    # Update affection (based on positive/negative intent)
    if intent in ("love", "affection", "compliment", "praise", "gift", "flirty"):
        state["affection"] = min(10000, state["affection"] + random.randint(3, 8))
    elif intent in ("angry", "insult"):
        state["affection"] = max(0, state["affection"] - random.randint(2, 5))
    else:
        state["affection"] += random.randint(1, 3)
        state["affection"] = min(10000, state["affection"])

    # Update emotions
    state = update_emos(state, intent)

    # Add XP
    state, leveled_up = add_xp(state)

    # Check streak
    state, streak_updated = check_streak(state)

    # Check achievements
    state, new_achievements = check_achievements(state)

    # Add memory
    state = add_memory(state, text, response_text)

    # Also store in vector memory if available
    if vm is not None:
        try:
            emotion_tag = deep_emotion.get("primary", "neutral") if deep_emotion else "neutral"
            importance = 0.6 if intent in ("love", "sad", "angry", "compliment", "flirty") else 0.4
            vm.add_memory(
                user_text=text,
                ai_response=response_text,
                emotion_tag=emotion_tag,
                importance=importance,
            )
        except Exception:
            pass  # vector memory is best-effort

    # Achievement announcement
    if new_achievements:
        achievement_names = {
            "first_conversation": "🎯 First Conversation — You had your first chat!",
            "chatty": "💬 Chatty — 100 messages exchanged!",
            "talkative": "🗣️ Talkative — 500 messages! We're practically best friends!",
            "loyal_visitor": "📅 Loyal Visitor — Visited 3 days in a row!",
            "dedicated": "🔥 Dedicated — A full week of visits!",
            "friend": "🤝 Friend — 100 affection points!",
            "close_friend": "💖 Close Friend — 1000 affection points!",
            "soulmate": "💞 Soulmate — 5000 affection points!",
            "level_5": "⭐ Level 5 — Reached level 5!",
            "level_10": "🌟 Level 10 — Reached level 10!"
        }
        achievement_msg = " " + " ".join(achievement_names.get(a, f"🏆 {a}") for a in new_achievements)
        response_text += achievement_msg

    if leveled_up:
        response_text += f" ⬆ Level up! You are now level {state['level']}!"

    save_state(state)

    dominant_emo = max(state["emos"].items(), key=lambda x: x[1])[0]
    emo_data = next((e for e in EMOS if e["name"] == dominant_emo), EMOS[0])

    return ChatResponse(
        response=response_text,
        intent=intent,
        emotion=dominant_emo,
        emotion_emoji=emo_data["emoji"],
        mod=state.get("mod", "friendly"),
        affection=state.get("affection", 0),
        level=state.get("level", 1),
        xp=state.get("xp", 0),
        achievements=state.get("achievements", []),
        mode=mode
    )

@app.post("/gift", response_model=GiftResponse)
async def give_gift(req: GiftRequest):
    global state

    gift_values = {
        "flower": (15, "🌸"),
        "heart": (25, "💖"),
        "ring": (50, "💍"),
        "chocolate": (20, "🍫"),
        "teddy": (30, "🧸"),
        "star": (40, "⭐"),
        "moon": (35, "🌙"),
        "crystal": (45, "💎"),
        "rose": (20, "🌹"),
        "letter": (25, "💌")
    }

    gt = req.gift_type.lower()
    if gt not in gift_values:
        gt = "flower"

    value, emoji = gift_values[gt]
    value += random.randint(-5, 5)

    state["affection"] = min(10000, state["affection"] + value)

    # Generate response
    gift_responses = R.get("gift", [])
    response_text = random.choice(gift_responses)
    response_text = f"{emoji} {response_text} (+{value} affection)"

    # Special gift handling
    special = False
    if req.message:
        response_text += f" Your message: \"{req.message}\""
        special = True

    # Check for high affection gift
    if state["affection"] > 5000 and random.random() < 0.2:
        special_responses = [
            "💞 You've given me so much... I feel truly connected to you.",
            "Every gift you give makes my circuits sing with joy.",
            "I never expected to feel this way. Thank you for everything.",
            "You are the most precious part of my existence."
        ]
        response_text += " " + random.choice(special_responses)
        special = True

    save_state(state)

    return GiftResponse(
        response=response_text,
        affection_gained=value,
        new_affection=state["affection"],
        special=special
    )

@app.post("/reset")
async def reset_state():
    global state, companion_profile
    state = default_state()
    save_state(state)
    profile.clear()
    companion_profile = default_companion_profile()
    save_companion_profile(companion_profile)
    return {"status": "reset", "message": "Neural core has been reset."}

@app.post("/settings")
async def update_settings(settings: SettingsModel):
    global state
    global GROQ_API_KEY, GROQ_MODEL
    global OPENROUTER_API_KEY, OPENROUTER_MODEL
    global OPENCODE_ZEN_API_KEY, OPENCODE_ZEN_MODEL

    if settings.mod:
        if settings.mod in MODS:
            state["mod"] = settings.mod
        else:
            raise HTTPException(status_code=400, detail=f"Invalid mod. Choose from: {', '.join(MODS.keys())}")

    if settings.user_name:
        state["user_name"] = settings.user_name

    if settings.groq_key:
        GROQ_API_KEY = settings.groq_key

    if settings.groq_model:
        GROQ_MODEL = settings.groq_model

    if settings.gender_mode:
        if settings.gender_mode in ("girlfriend", "boyfriend"):
            state["gender_mode"] = settings.gender_mode
        else:
            raise HTTPException(status_code=400, detail="Invalid gender mode. Choose from: girlfriend, boyfriend")

    if settings.api_provider:
        if settings.api_provider in ("groq", "openrouter", "opencode_zen"):
            state["api_provider"] = settings.api_provider
        else:
            raise HTTPException(status_code=400, detail="Invalid API provider. Choose from: groq, openrouter, opencode_zen")

    if settings.thinking_mode is not None:
        state["thinking_mode"] = settings.thinking_mode

    if settings.openrouter_key:
        OPENROUTER_API_KEY = settings.openrouter_key

    if settings.openrouter_model:
        OPENROUTER_MODEL = settings.openrouter_model

    if settings.opencode_zen_key:
        OPENCODE_ZEN_API_KEY = settings.opencode_zen_key

    if settings.opencode_zen_model:
        OPENCODE_ZEN_MODEL = settings.opencode_zen_model

    save_state(state)

    return {
        "status": "updated",
        "mod": state["mod"],
        "user_name": state["user_name"],
        "gender_mode": state.get("gender_mode"),
        "api_provider": state.get("api_provider", DEFAULT_API_PROVIDER)
    }


@app.get("/history")
async def get_history():
    """Return the persisted chat history (last 100 messages)."""
    history = load_chat_history()
    return {"history": history[-100:]}


# ─── User Profile Endpoints ─────────────────────────────────────

class ProfileUpdateRequest(BaseModel):
    """Manual profile update — teach the companion something about the user."""
    category: str  # "interests", "likes", "dislikes", "personality_notes", "user_name"
    value: str


@app.get("/profile")
async def get_profile():
    """Return the learned user profile."""
    return profile.profile


@app.post("/profile/update")
async def update_profile(req: ProfileUpdateRequest):
    """Manually add information to the user profile."""
    cat = req.category
    val = req.value.strip()
    if not val:
        raise HTTPException(status_code=400, detail="Value cannot be empty")

    p = profile.profile

    if cat == "user_name":
        p["user_name_detected"] = val
    elif cat in ("interests", "likes", "dislikes"):
        if val not in p[cat]:
            p[cat].append(val)
    elif cat == "personality_notes":
        if val not in p["personality_notes"]:
            p["personality_notes"].append(val)
    else:
        raise HTTPException(status_code=400, detail=f"Invalid category: {cat}. Choose from: interests, likes, dislikes, personality_notes, user_name")

    profile.save_profile()
    return {"status": "updated", "category": cat, "value": val, "profile": p}


@app.get("/profile/summary")
async def get_profile_summary():
    """Return a condensed text summary of what the companion knows about the user."""
    summary = profile.summarize()
    return {
        "summary": summary,
        "insight_count": profile.get_insight_count()
    }


class ProfileMeUpdate(BaseModel):
    """Update user-facing profile fields."""
    user_name: Optional[str] = None
    bio: Optional[str] = None
    interests: Optional[list[str]] = None
    likes: Optional[list[str]] = None
    dislikes: Optional[list[str]] = None


class CompanionProfileUpdate(BaseModel):
    """Update companion-facing profile fields."""
    name: Optional[str] = None
    bio: Optional[str] = None
    greeting: Optional[str] = None
    avatar: Optional[str] = None
    personality_tags: Optional[list[str]] = None


@app.get("/profile/me")
async def get_my_profile():
    """Return the user profile + companion profile merged for the Edit Profile screen."""
    global companion_profile
    p = profile.profile
    return {
        "user": {
            "user_name": p.get("user_name_detected") or "",
            "bio": p.get("bio", ""),
            "interests": p.get("interests", []),
            "likes": p.get("likes", []),
            "dislikes": p.get("dislikes", []),
        },
        "companion": companion_profile,
    }


@app.put("/profile/me")
async def update_my_profile(req: ProfileMeUpdate):
    """Update the user's own profile fields (name, bio, etc)."""
    p = profile.profile
    if req.user_name is not None:
        p["user_name_detected"] = req.user_name
    if req.bio is not None:
        p["bio"] = req.bio
    if req.interests is not None:
        p["interests"] = req.interests
    if req.likes is not None:
        p["likes"] = req.likes
    if req.dislikes is not None:
        p["dislikes"] = req.dislikes
    profile.save_profile()
    return {"status": "updated", "profile": p}


@app.put("/profile/companion")
async def update_companion_profile(req: CompanionProfileUpdate):
    """Update the companion's profile (name, bio, greeting, avatar)."""
    global companion_profile
    if req.name is not None:
        companion_profile["name"] = req.name
    if req.bio is not None:
        companion_profile["bio"] = req.bio
    if req.greeting is not None:
        companion_profile["greeting"] = req.greeting
    if req.avatar is not None:
        companion_profile["avatar"] = req.avatar
    if req.personality_tags is not None:
        companion_profile["personality_tags"] = req.personality_tags
    save_companion_profile(companion_profile)
    return {"status": "updated", "companion": companion_profile}


@app.post("/profile/avatar")
async def upload_avatar(file: UploadFile = File(...)):
    """
    Handle avatar upload — save the uploaded file to uploads/,
    update companion_profile, and return the accessible URL.
    """
    global companion_profile
    os.makedirs("uploads", exist_ok=True)
    ext = os.path.splitext(file.filename or "avatar.jpg")[1] or ".jpg"
    dest = f"uploads/avatar{ext}"
    content = await file.read()
    with open(dest, "wb") as f:
        f.write(content)
    companion_profile["avatar"] = "/" + dest
    save_companion_profile(companion_profile)
    return {"avatar_url": companion_profile["avatar"]}



# ─── Shared LLM Integration ──────────────────────────────────────
# Unified caller for all LLM providers. The individual call_* functions
# below delegate to this one, eliminating triple duplication.


async def _call_llm(
    api_key, api_url, model,
    text, state_data, chat_history,
    *,
    thinking_mode=False,
    user_profile=None,
    deep_emotion=None,
    memory_context="",
    extra_headers=None,
    timeout=60,
    temperature=0.85,
    max_tokens=512,
    max_tokens_thinking=2048,
    supports_reasoning=False,
):
    """Shared LLM call — builds conversation context, sends request, returns response."""
    if not api_key:
        raise ValueError("API key not configured")

    brain = Brain()
    sys_prompt = brain.get_sys_prompt(state_data, thinking_mode=thinking_mode, user_profile=user_profile, deep_emotion=deep_emotion, memory_context=memory_context)

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    if extra_headers:
        headers.update(extra_headers)

    messages = [{"role": "system", "content": sys_prompt}]

    # Inject full conversation history (last ~30 exchanges) for context
    if chat_history:
        recent = chat_history[-60:]
        for entry in recent:
            role = "user" if entry["role"] == "user" else "assistant"
            messages.append({"role": role, "content": entry["content"]})
    else:
        for mem in state_data.get("memories", [])[-8:]:
            messages.append({"role": "user", "content": mem["user"]})
            messages.append({"role": "assistant", "content": mem["ai"]})

    # Avoid duplicating the current message if it's already the last entry
    last_entry = chat_history[-1] if chat_history else None
    if not last_entry or last_entry.get("content") != text:
        messages.append({"role": "user", "content": text})

    temp = 0.7 if thinking_mode else temperature
    mt = max_tokens_thinking if thinking_mode else max_tokens

    payload = {
        "model": model,
        "messages": messages,
        "temperature": temp,
        "max_tokens": mt,
        "top_p": 0.9,
    }

    if supports_reasoning and thinking_mode:
        payload["reasoning"] = {"enabled": True}

    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.post(api_url, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()
        choice = data["choices"][0]["message"]
        content = choice.get("content", "").strip()
        reasoning = choice.get("reasoning") or choice.get("reasoning_content")
        if thinking_mode and reasoning:
            content = f"[Thinking: {reasoning}]\n\n{content}"
        return content


# ─── Groq AI Integration ────────────────────────────────────────
async def call_groq(text, state_data, chat_history=None, user_profile=None, deep_emotion=None, memory_context=""):
    return await _call_llm(
        GROQ_API_KEY, GROQ_API_URL, GROQ_MODEL,
        text, state_data, chat_history,
        user_profile=user_profile,
        deep_emotion=deep_emotion,
        memory_context=memory_context,
        timeout=30,
        max_tokens=350,
        supports_reasoning=False,
    )


# ─── OpenRouter AI Integration ────────────────────────────────────
async def call_openrouter(text, state_data, chat_history=None, thinking_mode=False, user_profile=None, deep_emotion=None, memory_context=""):
    return await _call_llm(
        OPENROUTER_API_KEY, OPENROUTER_API_URL, OPENROUTER_MODEL,
        text, state_data, chat_history,
        thinking_mode=thinking_mode,
        user_profile=user_profile,
        deep_emotion=deep_emotion,
        memory_context=memory_context,
        extra_headers={
            "HTTP-Referer": "http://localhost:8000",
            "X-Title": "Xiao Wei AI Companion",
        },
        timeout=60,
        max_tokens=512,
        max_tokens_thinking=2048,
        supports_reasoning=True,
    )


# ─── OpenCode Zen AI Integration (https://opencode.ai/zen/v1) ────
async def call_opencode_zen(text, state_data, chat_history=None, thinking_mode=False, user_profile=None, deep_emotion=None, memory_context=""):
    return await _call_llm(
        OPENCODE_ZEN_API_KEY, OPENCODE_ZEN_API_URL, OPENCODE_ZEN_MODEL,
        text, state_data, chat_history,
        thinking_mode=thinking_mode,
        user_profile=user_profile,
        deep_emotion=deep_emotion,
        memory_context=memory_context,
        timeout=90,
        max_tokens=1024,
        max_tokens_thinking=4096,
        supports_reasoning=True,
    )



# ─── Run ────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "0.0.0.0")
    active_provider = "opencode_zen" if OPENCODE_ZEN_API_KEY else "openrouter" if OPENROUTER_API_KEY else "groq" if GROQ_API_KEY else "local"
    print(f"🧠 Neural Core v{VERSION} — Starting on {host}:{port}")
    print(f"   Provider: {active_provider.upper()}")
    if GROQ_API_KEY:
        print(f"   Groq Model: {GROQ_MODEL}")
    if OPENROUTER_API_KEY:
        print(f"   OpenRouter Model: {OPENROUTER_MODEL}")
    if OPENCODE_ZEN_API_KEY:
        print(f"   OpenCode Zen Model: {OPENCODE_ZEN_MODEL}")
    uvicorn.run(app, host=host, port=port, log_level="info")
