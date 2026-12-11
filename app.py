"""
NEURAL CORE — FastAPI Backend Server
Handles chat processing, state management, FER-2013 emotion integration,
and multi-provider free LLM routing (Pollinations, Groq, OpenRouter, OpenCode Zen).

Note on concurrency:
  Designed for single-user / personal companion sessions (Termux, desktop, LAN).
"""

import asyncio
import base64
import binascii
from contextlib import asynccontextmanager
import copy
import hmac
import json
import logging
import os
import random
import re
import time
from datetime import datetime
from typing import Optional

import httpx
from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse
from pydantic import BaseModel

from brain import (
    Brain, MODS, R, EMOS, resolve_mod_key,
    default_state, update_emos, add_xp, check_streak,
    check_achievements, add_memory, VERSION,
    UserProfiler, atomic_write_json,
    default_companion_profile, load_companion_profile, save_companion_profile,
)
from brain_learner import SleepConsolidator
from emotion import EmotionEngine, FEREmotionClassifier, FER_TO_COMPANION
from memory import VectorMemory, LightweightMemory
from harness import evaluate_reply, enforce_girlfriend_reply, log_harness_event
from harness.prompts import build_girlfriend_few_shot

# ─── Data Directory (overridable via env for Docker) ──────────
DATA_DIR = os.environ.get("DATA_DIR", "")
if DATA_DIR and not DATA_DIR.endswith("/"):
    DATA_DIR += "/"
if DATA_DIR:
    os.makedirs(DATA_DIR, exist_ok=True)

CHAT_HISTORY_FILE = DATA_DIR + "chat_history.json"
STATE_FILE = DATA_DIR + "state.json"
LIGHTWEIGHT_MEM_FILE = DATA_DIR + "memories_index.json"
UPLOAD_DIR = DATA_DIR + "uploads"
LOG_FILE = DATA_DIR + "sofia.log"

# ─── Structured Logging (sofia.log) ─────────────────────────────
logger = logging.getLogger("sofia")
if not logger.handlers:
    logger.setLevel(logging.INFO)
    _fmt = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
    _fh = logging.FileHandler(LOG_FILE, encoding="utf-8")
    _fh.setFormatter(_fmt)
    logger.addHandler(_fh)


# ─── Zero-Dependency .env Loader & Updater ──────────────────────
DOTENV_PATH = os.environ.get("DOTENV_PATH", (DATA_DIR + ".env") if DATA_DIR else ".env")


def _load_dotenv(path: str = DOTENV_PATH):
    """Load key=value pairs from .env without overriding existing environment variables."""
    if not os.path.exists(path):
        return
    try:
        with open(path, "r", encoding="utf-8") as f:
            for raw_line in f:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = val
    except IOError:
        pass


def _save_dotenv(updates: dict, path: str = DOTENV_PATH):
    """Persist runtime configuration keys to .env while preserving existing entries."""
    clean_updates = {k: str(v).replace("\n", "").replace("\r", "") for k, v in updates.items() if v is not None}
    if not clean_updates:
        return
    lines = []
    seen = set()
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                for raw in f:
                    stripped = raw.strip()
                    if stripped and not stripped.startswith("#") and "=" in stripped:
                        k = stripped.split("=", 1)[0].strip()
                        if k in clean_updates:
                            lines.append(f"{k}={clean_updates[k]}\n")
                            seen.add(k)
                            continue
                    lines.append(raw if raw.endswith("\n") else raw + "\n")
        except IOError as exc:
            logger.warning("Could not read %s for update: %s", path, exc)
            return
    for k, v in clean_updates.items():
        if k not in seen:
            lines.append(f"{k}={v}\n")
    try:
        with open(path, "w", encoding="utf-8") as f:
            f.writelines(lines)
    except IOError as exc:
        logger.warning("Could not write %s: %s", path, exc)


_load_dotenv()


# ─── Provider & Free Model Catalog (Live Verified) ──────────────
PROVIDER_CATALOG = {
    "pollinations": {
        "name": "Pollinations AI",
        "free_keyless": True,
        "requires_key": False,
        "url": "https://text.pollinations.ai/openai",
        "signup_url": "https://pollinations.ai",
        "default_model": "openai-fast",
        "supports_reasoning": True,
        "models": [
            {"id": "openai-fast", "label": "GPT Fast (Free, No Key)", "free": True},
            {"id": "openai", "label": "OpenAI Balanced (Free, No Key)", "free": True},
        ],
    },
    "groq": {
        "name": "Groq",
        "free_keyless": False,
        "requires_key": True,
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "signup_url": "https://console.groq.com/keys",
        "default_model": "qwen/qwen3.8-27b",
        "supports_reasoning": True,
        "models": [
            {"id": "qwen/qwen3.8-27b", "label": "Qwen 3.8 27B (131k, Fast)", "free": True},
            {"id": "openai/gpt-oss-120b", "label": "GPT-OSS 120B (Reasoning)", "free": True},
            {"id": "openai/gpt-oss-20b", "label": "GPT-OSS 20B (Fast Reasoning)", "free": True},
            {"id": "allam-2-7b", "label": "ALLaM-2 7B (Compact)", "free": True},
        ],
    },
    "openrouter": {
        "name": "OpenRouter",
        "free_keyless": False,
        "requires_key": True,
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "signup_url": "https://openrouter.ai/keys",
        "default_model": "google/gemma-4-31b-it:free",
        "supports_reasoning": True,
        "models": [
            {"id": "google/gemma-4-31b-it:free", "label": "Gemma 4 31B (Free)", "free": True},
            {"id": "google/gemma-4-26b-a4b-it:free", "label": "Gemma 4 26B A4B (Free)", "free": True},
            {"id": "openrouter/free", "label": "OpenRouter Auto Free Router", "free": True},
            {"id": "nvidia/nemotron-3-ultra-550b-a55b:free", "label": "Nemotron 3 Ultra (Free)", "free": True},
            {"id": "nvidia/nemotron-3.5-super-vl:free", "label": "Nemotron 3.5 Super VL (Free)", "free": True},
            {"id": "nvidia/nemotron-3.5-lightning:free", "label": "Nemotron 3.5 Lightning (Free)", "free": True},
            {"id": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", "label": "Nemotron 3 Nano Reasoning (Free)", "free": True},
            {"id": "meta/muse-ember-1.1:free", "label": "Meta Muse Ember 1.1 (Free)", "free": True},
            {"id": "liquid/lfm-3-1.7b:free", "label": "Liquid LFM-3 1.7B (Free)", "free": True},
        ],
    },
    "opencode_zen": {
        "name": "OpenCode Zen",
        "free_keyless": False,
        "requires_key": True,
        "url": "https://opencode.ai/zen/v1/chat/completions",
        "signup_url": "https://opencode.ai/zen",
        "default_model": "deepseek-v4.1-flash-free",
        "supports_reasoning": True,
        "models": [
            {"id": "deepseek-v4.1-flash-free", "label": "DeepSeek V4.1 Flash (Free)", "free": True},
            {"id": "mimo-v2.6-flash-free", "label": "MiMo V2.6 Flash (Free)", "free": True},
            {"id": "nemotron-3.5-super-vl-free", "label": "Nemotron 3.5 Super VL (Free)", "free": True},
            {"id": "nemotron-3.5-lightning-free", "label": "Nemotron 3.5 Lightning (Free)", "free": True},
            {"id": "flint-40b-free", "label": "Flint 40B (Free)", "free": True},
            {"id": "iceman-free", "label": "Iceman (Free)", "free": True},
            {"id": "hy4-flash-free", "label": "Hy4 Flash (Free)", "free": True},
            {"id": "muse-ember-1.1-free", "label": "Muse Ember 1.1 (Free)", "free": True},
            {"id": "big-pickle", "label": "Big Pickle (Free Reasoning)", "free": True},
        ],
    },
}

# ─── App Setup & Idle Background Sleep Consolidation ───────────
_active_chat_requests = 0
_last_activity_mono = time.monotonic()
_sleep_task = None


async def _idle_sleep_worker():
    """Run non-blocking neural & personality consolidation only while partner is idle."""
    idle_sec = max(2.0, float(os.environ.get("SLEEP_IDLE_SECONDS", "30")))
    check_sec = max(1.0, float(os.environ.get("SLEEP_CHECK_INTERVAL", "10")))
    while True:
        try:
            await asyncio.sleep(check_sec)
            if _active_chat_requests > 0:
                continue
            if (time.monotonic() - _last_activity_mono) < idle_sec:
                continue
            if sleep_consolidator.pending_count() <= 0:
                continue
            snap_epoch = _session_epoch

            def _should_abort():
                return _active_chat_requests > 0 or snap_epoch != _session_epoch

            async with _state_lock:
                if _should_abort():
                    continue
                res = await asyncio.to_thread(
                    sleep_consolidator.consolidate,
                    user_profile=profile,
                    abort_check=_should_abort,
                )
            if res.get("status") == "consolidated":
                logger.info(
                    "Sleep consolidation completed: replayed=%s loss=%s",
                    res.get("replayed"),
                    res.get("mean_loss"),
                )
        except asyncio.CancelledError:
            break
        except Exception as exc:
            logger.warning("Idle sleep worker error: %s", exc)


@asynccontextmanager
async def _app_lifespan(_app: FastAPI):
    global _sleep_task
    _sleep_task = asyncio.create_task(_idle_sleep_worker())
    try:
        yield
    finally:
        if _sleep_task is not None:
            _sleep_task.cancel()
            try:
                await _sleep_task
            except asyncio.CancelledError:
                pass
            _sleep_task = None


app = FastAPI(title="Neural Core API", version=VERSION, lifespan=_app_lifespan)

_env_cors = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
if _env_cors:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_env_cors,
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$|^https://appassets\.androidplatform\.net$",
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )


def _require_local_or_token(request: Request):
    """Require configured APP_AUTH_TOKEN or restrict sensitive routes to loopback clients."""
    token = os.environ.get("APP_AUTH_TOKEN", "").strip()
    if token:
        supplied = request.headers.get("X-Auth-Token", "").strip()
        if not supplied:
            auth = request.headers.get("Authorization", "")
            if auth.lower().startswith("bearer "):
                supplied = auth[7:].strip()
        if not hmac.compare_digest(supplied, token):
            raise HTTPException(status_code=401, detail="Invalid or missing auth token")
        return
    if os.environ.get("ALLOW_UNAUTH_LAN") == "1":
        return
    client_host = request.client.host if request.client else ""
    if client_host not in ("127.0.0.1", "::1", "localhost", "testclient"):
        raise HTTPException(
            status_code=403,
            detail="Remote LAN access requires APP_AUTH_TOKEN to be configured",
        )


_state_lock = asyncio.Lock()
_session_epoch = 0

# Runtime provider configuration (overrideable via env or /settings)
POLLINATIONS_MODEL = os.environ.get("POLLINATIONS_MODEL", "openai-fast")
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL = os.environ.get("GROQ_MODEL", "qwen/qwen3.8-27b")
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.environ.get("OPENROUTER_MODEL", "google/gemma-4-31b-it:free")
OPENCODE_ZEN_API_KEY = os.environ.get("OPENCODE_ZEN_API_KEY", "")
OPENCODE_ZEN_MODEL = os.environ.get("OPENCODE_ZEN_MODEL", "deepseek-v4.1-flash-free")

DEFAULT_API_PROVIDER = os.environ.get(
    "API_PROVIDER",
    "groq" if GROQ_API_KEY else "opencode_zen" if OPENCODE_ZEN_API_KEY else "openrouter" if OPENROUTER_API_KEY else "pollinations",
)

_chat_history_cache = None


def load_state():
    """Load game state from JSON file; return default if missing or corrupt."""
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, "r", encoding="utf-8") as f:
                loaded = json.load(f)
                if isinstance(loaded, dict):
                    defaults = default_state()
                    for k, v in defaults.items():
                        loaded.setdefault(k, v)
                    return loaded
        except (json.JSONDecodeError, IOError):
            pass
    return default_state()


def save_state(st):
    """Persist game state atomically to JSON file."""
    atomic_write_json(STATE_FILE, st)


def load_chat_history():
    """Load chat history with in-memory caching to avoid repeated disk reads."""
    global _chat_history_cache
    if _chat_history_cache is not None:
        return _chat_history_cache
    if os.path.exists(CHAT_HISTORY_FILE):
        try:
            with open(CHAT_HISTORY_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    _chat_history_cache = data
                    return _chat_history_cache
        except (json.JSONDecodeError, IOError):
            pass
    _chat_history_cache = []
    return _chat_history_cache


def save_chat_history(history):
    """Save chat history atomically to JSON file and update cache."""
    global _chat_history_cache
    _chat_history_cache = history[-200:]
    atomic_write_json(CHAT_HISTORY_FILE, _chat_history_cache)


def append_to_history(history, role, content):
    """Append a message to history and persist."""
    entry = {
        "role": role,
        "content": content,
        "timestamp": datetime.now().isoformat(),
    }
    history.append(entry)
    trimmed = history[-200:]
    save_chat_history(trimmed)
    return trimmed


# ─── Global State & Component Initialization ─────────────────────
state = load_state()
profile = UserProfiler()
companion_profile = load_companion_profile()
emotion_engine = EmotionEngine()
fer_classifier = FEREmotionClassifier()
sleep_consolidator = SleepConsolidator(path=DATA_DIR + "brain_learner.json")

_memory_instance = None


def get_vector_memory():
    """Lazy-init semantic memory. Uses ChromaDB if installed, otherwise LightweightMemory."""
    global _memory_instance
    if _memory_instance is None:
        try:
            vm = VectorMemory(persist_dir=DATA_DIR + "chroma_db")
            vm._ensure_deps()
            _memory_instance = vm
        except ImportError:
            _memory_instance = LightweightMemory(path=LIGHTWEIGHT_MEM_FILE)
    return _memory_instance


# ─── Request / Response Models ──────────────────────────────────
class ChatRequest(BaseModel):
    message: str
    mod: Optional[str] = None
    use_groq: Optional[bool] = None
    user_name: Optional[str] = None
    gender_mode: Optional[str] = None
    api_provider: Optional[str] = None
    model: Optional[str] = None
    thinking_mode: Optional[bool] = False
    face_emotion: Optional[dict] = None
    mood_state: Optional[str] = None
    response_style: Optional[str] = None
    is_voice_call: Optional[bool] = False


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
    gender_mode: str = "girlfriend"
    mood_state: str = "Cozy"
    response_style: str = "cozy"
    emotion: str
    emotion_emoji: str
    valence: float = 0.15
    arousal: float = 0.05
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
    mood_state: Optional[str] = None
    response_style: Optional[str] = None
    api_provider: Optional[str] = None
    thinking_mode: Optional[bool] = None
    openrouter_key: Optional[str] = None
    openrouter_model: Optional[str] = None
    opencode_zen_key: Optional[str] = None
    opencode_zen_model: Optional[str] = None
    pollinations_model: Optional[str] = None


class FERPixelsRequest(BaseModel):
    pixels: Optional[list[float]] = None
    image_base64: Optional[str] = None
    apply_to_state: Optional[bool] = True


# ─── Startup Time ───────────────────────────────────────────────
start_time = datetime.now()


# ─── Static Files ───────────────────────────────────────────────
@app.get("/", response_class=HTMLResponse)
async def read_root():
    with open("index.html", "r", encoding="utf-8") as f:
        return f.read()


@app.get("/style.css", response_class=FileResponse)
async def read_style():
    return FileResponse("style.css", media_type="text/css")


@app.get("/script.js", response_class=FileResponse)
async def read_script():
    return FileResponse("script.js", media_type="text/javascript")


@app.get("/fer_inference.js", response_class=FileResponse)
async def read_fer_js():
    if os.path.exists("fer_inference.js"):
        return FileResponse("fer_inference.js", media_type="text/javascript")
    raise HTTPException(status_code=404, detail="fer_inference.js not found")


@app.get("/local_ai.js", response_class=FileResponse)
async def read_local_ai_js():
    if os.path.exists("local_ai.js"):
        return FileResponse("local_ai.js", media_type="application/javascript")
    raise HTTPException(status_code=404, detail="local_ai.js not found")


@app.get("/models/fer_weights.json", response_class=FileResponse)
async def read_fer_weights():
    path = os.path.join("models", "fer_weights.json")
    if os.path.exists(path):
        return FileResponse(path, media_type="application/json")
    raise HTTPException(status_code=404, detail="FER weights not trained yet")


@app.get("/sofia_avatar.jpg", response_class=FileResponse)
async def read_avatar():
    return FileResponse("sofia_avatar.jpg", media_type="image/jpeg")


@app.get("/local_tts.js", response_class=FileResponse)
async def read_local_tts_js():
    if os.path.exists("local_tts.js"):
        return FileResponse("local_tts.js", media_type="application/javascript")
    raise HTTPException(status_code=404, detail="local_tts.js not found")


@app.get("/vendor/wllama/{filename}", response_class=FileResponse)
async def read_wllama_vendor(filename: str):
    safe_name = os.path.basename(filename)
    path = os.path.join("vendor", "wllama", safe_name)
    if os.path.exists(path):
        media = "application/wasm" if safe_name.endswith(".wasm") else "application/javascript"
        return FileResponse(path, media_type=media)
    raise HTTPException(status_code=404, detail="Wllama vendor file not found")


@app.get("/vendor/tts/{filename}", response_class=FileResponse)
async def read_tts_vendor(filename: str):
    safe_name = os.path.basename(filename)
    path = os.path.join("vendor", "tts", safe_name)
    if os.path.exists(path):
        media = "application/wasm" if safe_name.endswith(".wasm") else "application/javascript"
        return FileResponse(path, media_type=media)
    raise HTTPException(status_code=404, detail="TTS vendor file not found")


@app.get("/vendor/{filename}", response_class=FileResponse)
async def read_vendor(filename: str):
    safe_name = os.path.basename(filename)
    path = os.path.join("vendor", safe_name)
    if os.path.exists(path):
        media = "application/javascript" if safe_name.endswith((".js", ".mjs")) else "text/css"
        return FileResponse(path, media_type=media)
    raise HTTPException(status_code=404, detail="Vendor file not found")


_ALLOWED_AVATAR_TYPES = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}
_MAX_AVATAR_BYTES = 2 * 1024 * 1024


def _is_valid_image_bytes(raw: bytes, ext: str) -> bool:
    if not raw or len(raw) < 12:
        return False
    if ext in (".jpg", ".jpeg"):
        return raw.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return raw.startswith(b"\x89PNG\r\n\x1a\n")
    if ext == ".webp":
        return raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    return False


@app.get("/uploads/{filename}", response_class=FileResponse)
async def read_upload(filename: str):
    safe_name = os.path.basename(filename)
    ext = os.path.splitext(safe_name)[1].lower()
    media_type = _ALLOWED_AVATAR_TYPES.get(ext)
    if not media_type:
        raise HTTPException(status_code=404, detail="File not found")
    path = os.path.join(UPLOAD_DIR, safe_name)
    if os.path.exists(path):
        return FileResponse(path, media_type=media_type, headers={"X-Content-Type-Options": "nosniff"})
    raise HTTPException(status_code=404, detail="File not found")


@app.get("/favicon.ico", status_code=204)
async def read_favicon():
    return None


# ─── API Endpoints ──────────────────────────────────────────────
@app.get("/version")
async def get_version():
    return {"version": VERSION, "name": "Neural Core AI", "fer_ready": fer_classifier.is_ready()}


@app.get("/providers", dependencies=[Depends(_require_local_or_token)])
async def get_providers():
    """Return live free provider & model catalog + active backend key availability."""
    active_provider = state.get("api_provider", DEFAULT_API_PROVIDER)
    key_status = {
        "pollinations": True,
        "groq": bool(GROQ_API_KEY),
        "openrouter": bool(OPENROUTER_API_KEY),
        "opencode_zen": bool(OPENCODE_ZEN_API_KEY),
    }
    selected_models = {
        "pollinations": POLLINATIONS_MODEL,
        "groq": GROQ_MODEL,
        "openrouter": OPENROUTER_MODEL,
        "opencode_zen": OPENCODE_ZEN_MODEL,
    }
    return {
        "active_provider": active_provider,
        "providers": PROVIDER_CATALOG,
        "configured": key_status,
        "selected_models": selected_models,
        "fer_ready": fer_classifier.is_ready(),
    }


@app.get("/health")
async def health():
    uptime = str(datetime.now() - start_time).split('.')[0]
    active_provider = state.get("api_provider", DEFAULT_API_PROVIDER)
    provider_ready = {
        "pollinations": True,
        "groq": bool(GROQ_API_KEY),
        "openrouter": bool(OPENROUTER_API_KEY),
        "opencode_zen": bool(OPENCODE_ZEN_API_KEY),
    }
    has_key = provider_ready.get(active_provider, False)
    return {
        "status": "healthy",
        "version": VERSION,
        "uptime": uptime,
        "mod": state.get("mod", "friendly"),
        "mode": active_provider if has_key else "local",
        "provider": active_provider,
        "fer_ready": fer_classifier.is_ready(),
    }


@app.get("/state", response_model=StateResponse, dependencies=[Depends(_require_local_or_token)])
async def get_state():
    dominant_emo = max(state["emos"].items(), key=lambda x: x[1])[0]
    emo_data = next((e for e in EMOS if e["name"] == dominant_emo), EMOS[0])
    uptime = str(datetime.now() - start_time).split('.')[0]

    return StateResponse(
        mod=state.get("mod", "friendly"),
        gender_mode=state.get("gender_mode", "girlfriend"),
        mood_state=state.get("mood_state", "Cozy"),
        response_style=state.get("response_style", "cozy"),
        emotion=dominant_emo,
        emotion_emoji=emo_data["emoji"],
        valence=float(state.get("valence", 0.15)),
        arousal=float(state.get("arousal", 0.05)),
        affection=state.get("affection", 0),
        level=state.get("level", 1),
        xp=state.get("xp", 0),
        streak=state.get("streak", 0),
        messages_count=state.get("messages_count", 0),
        achievements=state.get("achievements", []),
        uptime=uptime,
    )


def _apply_fer_to_state(fer_result: dict):
    """Boost companion emotion state based on detected user facial emotion."""
    global state
    if not fer_result or not fer_result.get("emotion"):
        return
    mapped = FER_TO_COMPANION.get(fer_result["emotion"].lower(), "neutral")
    conf = float(fer_result.get("confidence", 0.5))
    state = update_emos(state, mapped)
    if mapped in state.get("emos", {}):
        state["emos"][mapped] = min(100, state["emos"][mapped] + conf * 18.0)
    save_state(state)


@app.post("/emotion/fer", dependencies=[Depends(_require_local_or_token)])
async def classify_fer_json(req: FERPixelsRequest):
    """Classify facial expression using the trained Kaggle FER-2013 model."""
    if not fer_classifier.is_ready():
        raise HTTPException(status_code=503, detail="FER-2013 model weights not loaded")

    try:
        if req.pixels is not None:
            result = fer_classifier.predict_pixels(req.pixels)
        elif req.image_base64:
            b64 = req.image_base64.split(",", 1)[-1]
            if len(b64) > 6 * 1024 * 1024:
                raise HTTPException(status_code=413, detail="Image too large (max 4 MB)")
            raw = base64.b64decode(b64, validate=True)
            result = fer_classifier.predict_image_bytes(raw)
        else:
            raise HTTPException(status_code=400, detail="Provide 'pixels' (2304 floats) or 'image_base64'")

        # Apply per-user cross-modal calibration bias learned during idle consolidation
        fer_bias = sleep_consolidator.data.get("fer_bias") or {}
        if fer_bias and isinstance(result.get("probabilities"), dict):
            adj = {lbl: max(0.0, result["probabilities"][lbl] + float(fer_bias.get(lbl, 0.0))) for lbl in result["probabilities"]}
            tot = sum(adj.values()) or 1.0
            norm = {lbl: round(v / tot, 4) for lbl, v in adj.items()}
            best_lbl = max(norm, key=norm.get)
            result["probabilities"] = norm
            result["emotion"] = best_lbl
            result["confidence"] = norm[best_lbl]
    except HTTPException:
        raise
    except (ValueError, binascii.Error) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image payload: {exc}")
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    if req.apply_to_state:
        async with _state_lock:
            _apply_fer_to_state(result)
    return result


@app.post("/emotion/fer/upload", dependencies=[Depends(_require_local_or_token)])
async def classify_fer_upload(file: UploadFile = File(...), apply_to_state: bool = True):
    """Classify facial expression from an uploaded selfie/photo using FER-2013 model."""
    if not fer_classifier.is_ready():
        raise HTTPException(status_code=503, detail="FER-2013 model weights not loaded")
    raw = await file.read(4 * 1024 * 1024 + 1)
    if len(raw) > 4 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large (max 4 MB)")
    try:
        result = fer_classifier.predict_image_bytes(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}")
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    if apply_to_state:
        async with _state_lock:
            _apply_fer_to_state(result)
    return result


def _resolve_provider_config(provider: str, model_override: Optional[str] = None):
    """Resolve URL, key, model, headers, and timeouts for a provider."""
    def _token_budget(model_id: str, default_short: int = 160) -> int:
        m = (model_id or "").lower()
        # Reasoning/Qwen models spend tokens on internal <think> blocks before visible content.
        if any(tag in m for tag in ("gpt-oss", "qwen", "reasoning", "big-pickle", "r1")):
            return 520
        return default_short

    if provider == "pollinations":
        m = model_override or POLLINATIONS_MODEL
        return {
            "api_key": None,
            "requires_key": False,
            "api_url": PROVIDER_CATALOG["pollinations"]["url"],
            "model": m,
            "extra_headers": None,
            "timeout": 45,
            "max_tokens": _token_budget(m, 150),
            "max_tokens_thinking": 1500,
            "supports_reasoning": True,
        }
    if provider == "groq":
        m = model_override or GROQ_MODEL
        return {
            "api_key": GROQ_API_KEY,
            "requires_key": True,
            "api_url": PROVIDER_CATALOG["groq"]["url"],
            "model": m,
            "extra_headers": None,
            "timeout": 35,
            "max_tokens": _token_budget(m, 150),
            "max_tokens_thinking": 2048,
            "supports_reasoning": True,
        }
    if provider == "openrouter":
        m = model_override or OPENROUTER_MODEL
        return {
            "api_key": OPENROUTER_API_KEY,
            "requires_key": True,
            "api_url": PROVIDER_CATALOG["openrouter"]["url"],
            "model": m,
            "extra_headers": {
                "HTTP-Referer": "http://localhost:8000",
                "X-Title": "Sofia",
            },
            "timeout": 60,
            "max_tokens": _token_budget(m, 160),
            "max_tokens_thinking": 2048,
            "supports_reasoning": True,
        }
    if provider == "opencode_zen":
        m = model_override or OPENCODE_ZEN_MODEL
        return {
            "api_key": OPENCODE_ZEN_API_KEY,
            "requires_key": True,
            "api_url": PROVIDER_CATALOG["opencode_zen"]["url"],
            "model": m,
            "extra_headers": None,
            "timeout": 90,
            "max_tokens": _token_budget(m, 180),
            "max_tokens_thinking": 4096,
            "supports_reasoning": True,
        }
    return None


@app.post("/chat", response_model=ChatResponse, dependencies=[Depends(_require_local_or_token)])
async def process_chat(req: ChatRequest):
    global _active_chat_requests, _last_activity_mono

    text = Brain.optimize(req.message)
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    _active_chat_requests += 1
    _last_activity_mono = time.monotonic()
    try:
        return await _process_chat_inner(req, text)
    finally:
        _active_chat_requests = max(0, _active_chat_requests - 1)
        _last_activity_mono = time.monotonic()


async def _process_chat_inner(req: ChatRequest, text: str):
    global state

    # Stage 1: Acquire lock only to prepare context and snapshot immutable inputs for LLM I/O
    async with _state_lock:
        chat_history = load_chat_history()

        if req.user_name and req.user_name.strip():
            clean_name = req.user_name.strip()
            is_placeholder = clean_name.lower() in ("user", "none", "null", "unknown")
            if not is_placeholder or not state.get("user_name"):
                state["user_name"] = "User" if is_placeholder else clean_name
                if not is_placeholder:
                    profile.profile["user_name_detected"] = clean_name
        if req.mod:
            state["mod"] = resolve_mod_key(req.mod)
        if req.gender_mode in ("girlfriend", "boyfriend"):
            state["gender_mode"] = req.gender_mode
        if req.mood_state:
            state["mood_state"] = req.mood_state
        if req.response_style:
            state["response_style"] = req.response_style

        violations = Brain.firewall_check(text)
        if violations:
            raw_fw = Brain.handle_firewall_violation(
                violations,
                gender=state.get("gender_mode", "girlfriend"),
                prefer_hinglish=Brain.is_hinglish(text),
            )
            response_text, _, _ = enforce_girlfriend_reply(raw_fw, text, state)
            if not req.is_voice_call:
                chat_history = append_to_history(chat_history, "user", text)
                append_to_history(chat_history, "assistant", response_text)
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
                mode="local",
            )

        state["messages_count"] += 1

        intent = Brain.detect_intent(text)
        analysis = Brain.analyze(text, intent)

        face_emo_clean = None
        if isinstance(req.face_emotion, dict) and isinstance(req.face_emotion.get("emotion"), str):
            try:
                fconf = float(req.face_emotion.get("confidence", 0.5))
            except (TypeError, ValueError):
                fconf = 0.5
            face_emo_clean = {"emotion": req.face_emotion["emotion"].strip(), "confidence": max(0.0, min(1.0, fconf))}

        emotion_context = {
            "user_id": "default",
            "state": state,
            "intent": intent,
            "face_emotion": face_emo_clean,
        }
        deep_emotion = await emotion_engine.analyze(text, emotion_context)
        state["valence"] = deep_emotion.get("valence", state.get("valence", 0.15))
        state["arousal"] = deep_emotion.get("arousal", state.get("arousal", 0.05))

        memory_context = ""
        vm = get_vector_memory()
        if vm is not None:
            try:
                relevant = vm.retrieve_context(text, n_results=5)
                if relevant:
                    memory_context = "\n".join(f"- {m[:150]}" for m in relevant)
            except Exception:
                pass

        prompt_history = list(chat_history) + [{
            "role": "user",
            "content": text,
            "timestamp": datetime.now().isoformat(),
        }]
        turn_epoch = _session_epoch
        state_snapshot = copy.deepcopy(state)
        companion_snapshot = copy.deepcopy(companion_profile)
        provider = req.api_provider or state.get("api_provider", DEFAULT_API_PROVIDER)
        cfg = _resolve_provider_config(provider, model_override=req.model)
        is_voice_call = bool(req.is_voice_call)
        call_text = (
            f"[Phone call: reply in 1 super short natural spoken sentence, under 15 words, zero emojis] {text}"
            if is_voice_call
            else text
        )

    # Stage 2: Execute slow remote LLM network I/O outside _state_lock
    response_text = None
    mode = "local"
    llm_ok = False
    if cfg and (not cfg["requires_key"] or bool(cfg["api_key"])):
        try:
            response_text = await _call_llm(
                cfg["api_key"],
                cfg["api_url"],
                cfg["model"],
                call_text,
                state_snapshot,
                prompt_history,
                thinking_mode=bool(req.thinking_mode) and not is_voice_call,
                user_profile=profile,
                deep_emotion=deep_emotion,
                memory_context=memory_context,
                extra_headers=cfg["extra_headers"],
                timeout=cfg["timeout"],
                max_tokens=cfg["max_tokens"],
                max_tokens_thinking=cfg["max_tokens_thinking"],
                supports_reasoning=cfg["supports_reasoning"],
                companion_prof=companion_snapshot,
            )
            mode = provider
            llm_ok = bool(response_text)
        except Exception as e:
            logger.warning("Provider %s error: %s", provider, e)
            mode = f"local ({provider} error: {str(e)})"
            fallback_candidates = []
            if provider == "groq" and cfg.get("api_key"):
                for alt_m in ("openai/gpt-oss-20b", "allam-2-7b"):
                    if alt_m != cfg["model"]:
                        fallback_candidates.append(("groq", _resolve_provider_config("groq", model_override=alt_m)))
            if provider != "pollinations":
                fallback_candidates.append(("pollinations", _resolve_provider_config("pollinations", model_override="openai-fast")))
            for fb_name, fb_cfg in fallback_candidates:
                try:
                    response_text = await _call_llm(
                        fb_cfg["api_key"],
                        fb_cfg["api_url"],
                        fb_cfg["model"],
                        call_text,
                        state_snapshot,
                        prompt_history,
                        thinking_mode=False,
                        user_profile=profile,
                        deep_emotion=deep_emotion,
                        memory_context=memory_context,
                        timeout=fb_cfg["timeout"],
                        max_tokens=fb_cfg["max_tokens"],
                        supports_reasoning=fb_cfg["supports_reasoning"],
                        companion_prof=companion_snapshot,
                    )
                    if response_text:
                        mode = f"{fb_name} (failover)"
                        cfg = fb_cfg
                        llm_ok = True
                        break
                except Exception as fb_err:
                    logger.warning("Failover %s (%s) error: %s", fb_name, fb_cfg["model"], fb_err)

    if not response_text:
        response_text = Brain.build_contextual_response(
            text, analysis, intent, state_snapshot, prompt_history,
            user_profile=profile, deep_emotion=deep_emotion, memory_context=memory_context,
            learner=sleep_consolidator,
        )

    enforced_reply, harness_report, needs_rewrite = enforce_girlfriend_reply(response_text, text, state_snapshot)
    if needs_rewrite and llm_ok and cfg:
        logger.info("Harness flagged draft (%s); running 1-shot Indian partner rewrite.", harness_report.get("reason"))
        try:
            gender_hint = (
                "Use strictly FEMININE Hindi/Hinglish self-verbs (karti/rehti/uthti/rahi)."
                if state_snapshot.get("gender_mode", "girlfriend") == "girlfriend"
                else "Use strictly MASCULINE Hindi/Hinglish self-verbs (karta/rehta/raha)."
            )
            rewritten = await _call_llm(
                cfg["api_key"],
                cfg["api_url"],
                cfg["model"],
                call_text,
                state_snapshot,
                prompt_history,
                thinking_mode=False,
                user_profile=profile,
                deep_emotion=deep_emotion,
                memory_context=memory_context,
                extra_headers=cfg["extra_headers"],
                timeout=cfg["timeout"],
                max_tokens=min(cfg["max_tokens"], 220) if cfg["max_tokens"] <= 240 else cfg["max_tokens"],
                max_tokens_thinking=360,
                supports_reasoning=cfg["supports_reasoning"],
                companion_prof=companion_snapshot,
                rewrite_feedback=(
                    f"Draft failed check ({harness_report.get('reason')}). Rewrite naturally in MAX 1-2 short WhatsApp sentences "
                    f"matching partner's language (English or Roman Hinglish), {gender_hint} Zero AI/anime tropes."
                ),
            )
            if rewritten:
                enforced_reply, _, _ = enforce_girlfriend_reply(rewritten, text, state_snapshot)
        except Exception as e:
            logger.warning("Harness rewrite failed: %s", e)

    response_text = enforced_reply

    # Stage 3: Re-acquire lock briefly to commit history, profile, emotion state, and telemetry
    async with _state_lock:
        if turn_epoch != _session_epoch:
            # Session was reset while LLM network I/O was in flight; return clean reply without mutating freshly reset state.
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
                mode=mode,
            )

        final_report = evaluate_reply(response_text, text, state.get("mod", "friendly"), state.get("gender_mode", "girlfriend"))
        log_harness_event({
            "suite": "runtime",
            "mode": mode,
            "mod": state.get("mod", "friendly"),
            "gender_mode": state.get("gender_mode", "girlfriend"),
            "strategy": (deep_emotion or {}).get("strategy"),
            "input": text[:160],
            "reply": response_text[:200],
            **final_report,
        })
        logger.info("Chat [%s/%s] score=%.2f passed=%s", mode, state.get("mod"), final_report.get("score", 0.0), final_report.get("passed"))

        if not is_voice_call:
            latest_history = load_chat_history()
            latest_history = append_to_history(latest_history, "user", text)
            append_to_history(latest_history, "assistant", response_text)
        profile.update_from_message(text, intent, state)

        if intent in ("love", "affection", "compliment", "praise", "gift", "flirty"):
            state["affection"] = min(10000, state["affection"] + random.randint(3, 8))
        elif intent in ("angry", "insult"):
            state["affection"] = max(0, state["affection"] - random.randint(2, 5))
        else:
            state["affection"] = min(10000, state["affection"] + random.randint(1, 3))

        state = update_emos(state, intent)
        if isinstance(req.face_emotion, dict) and isinstance(req.face_emotion.get("emotion"), str):
            mapped_face = FER_TO_COMPANION.get(req.face_emotion["emotion"].strip().lower(), "neutral")
            if mapped_face in state.get("emos", {}):
                state["emos"][mapped_face] = min(100, state["emos"][mapped_face] + 10)

        state, leveled_up = add_xp(state)
        state, _ = check_streak(state)
        state, new_achievements = check_achievements(state)
        state = add_memory(state, text, response_text)
        sleep_consolidator.record_episode(
            user_text=text,
            ai_reply=response_text,
            intent=intent,
            valence=state.get("valence", 0.15),
            arousal=state.get("arousal", 0.05),
            is_hinglish=bool(analysis.get("is_hinglish")),
            mod=state.get("mod", "friendly"),
            gender=state.get("gender_mode", "girlfriend"),
            rewrote=bool(needs_rewrite),
            face_emotion=face_emo_clean,
        )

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
                pass

        if new_achievements:
            logger.info("Unlocked achievements: %s", new_achievements)
        if leveled_up:
            logger.info("Leveled up to level %s", state.get("level", 1))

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
            mode=mode,
        )


_GIFT_EMOJI_MAP = {
    "🌸": "flower",
    "💖": "heart",
    "💍": "ring",
    "🍫": "chocolate",
    "🧸": "teddy",
    "⭐": "star",
    "🌙": "moon",
    "💎": "crystal",
    "🌹": "rose",
    "💌": "letter",
}


@app.post("/gift", response_model=GiftResponse, dependencies=[Depends(_require_local_or_token)])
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
        "letter": (25, "💌"),
    }

    raw_gt = (req.gift_type or "").strip()
    gt = _GIFT_EMOJI_MAP.get(raw_gt, raw_gt.lower())
    if gt not in gift_values:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid gift_type '{req.gift_type}'. Choose from: {', '.join(gift_values.keys())}",
        )

    value, emoji = gift_values[gt]
    value += random.randint(-5, 5)

    async with _state_lock:
        state["affection"] = min(10000, state["affection"] + value)

        gift_entry = R.get(state.get("gender_mode", "girlfriend"), R["girlfriend"]).get("gift", {})
        gift_responses = gift_entry.get("hi", []) + gift_entry.get("en", []) if isinstance(gift_entry, dict) else (gift_entry or [])
        if not gift_responses:
            gift_responses = ["Arre ye mere liye?! 🥺❤️"]
        response_text = f"{emoji} {random.choice(gift_responses).replace('{name}', Brain._resolve_pet_name(state, profile))}"

        special = False
        if req.message:
            special = True

        if state["affection"] > 5000 and random.random() < 0.2:
            if state.get("gender_mode") == "boyfriend":
                special_responses = [
                    "💞 Tum itna pyaar karti ho na, sach me dil bhar aata hai.",
                    "Har chhoti cheez jo tum mere liye karti ho bohot special lagti hai ❤️",
                ]
            else:
                special_responses = [
                    "💞 Tum itna pyaar karte ho na, sach me dil bhar aata hai.",
                    "Har chhoti cheez jo tum mere liye karte ho bohot special lagti hai ❤️",
                ]
            response_text += " " + random.choice(special_responses)
            special = True

        state, _ = check_achievements(state)
        save_state(state)
        new_affection = state["affection"]

    return GiftResponse(
        response=response_text,
        affection_gained=value,
        new_affection=new_affection,
        special=special,
    )


@app.post("/reset", dependencies=[Depends(_require_local_or_token)])
async def reset_state():
    global state, companion_profile, _session_epoch
    async with _state_lock:
        _session_epoch += 1
        state = default_state()
        state["api_provider"] = DEFAULT_API_PROVIDER
        save_state(state)
        save_chat_history([])
        profile.clear()
        emotion_engine.clear()
        sleep_consolidator.forget_all()
        companion_profile = default_companion_profile()
        save_companion_profile(companion_profile)
        vm = get_vector_memory()
        if hasattr(vm, "clear"):
            try:
                vm.clear()
            except Exception:
                pass
    return {"status": "reset", "message": "Neural core has been reset."}


@app.get("/brain/status", dependencies=[Depends(_require_local_or_token)])
async def get_brain_status():
    """Return NeuralTraitMLP parameters, learned traits, belief revisions, and episode buffer stats."""
    async with _state_lock:
        data = sleep_consolidator.status()
        data["active_requests"] = _active_chat_requests
        data["idle_seconds"] = round(max(0.0, time.monotonic() - _last_activity_mono), 1)
    return data


@app.post("/brain/consolidate", dependencies=[Depends(_require_local_or_token)])
async def trigger_brain_consolidation():
    """Run an immediate background-style consolidation pass safely outside active chat turns."""
    if _active_chat_requests > 0:
        return {"status": "deferred", "reason": "active chat turn in progress"}
    snap_epoch = _session_epoch
    async with _state_lock:
        result = await asyncio.to_thread(
            sleep_consolidator.consolidate,
            user_profile=profile,
            abort_check=lambda: _active_chat_requests > 0 or snap_epoch != _session_epoch,
        )
    return result


@app.post("/brain/forget", dependencies=[Depends(_require_local_or_token)])
async def forget_brain_memory():
    """Right-to-Forget wipe of episodic replay buffer, neural weights, and consolidated traits."""
    async with _state_lock:
        sleep_consolidator.forget_all()
    return {"status": "forgotten", "brain": sleep_consolidator.status()}


@app.post("/settings", dependencies=[Depends(_require_local_or_token)])
async def update_settings(settings: SettingsModel):
    global GROQ_API_KEY, GROQ_MODEL
    global OPENROUTER_API_KEY, OPENROUTER_MODEL
    global OPENCODE_ZEN_API_KEY, OPENCODE_ZEN_MODEL
    global POLLINATIONS_MODEL

    env_updates = {}
    async with _state_lock:
        if settings.mod:
            resolved_mod = resolve_mod_key(settings.mod)
            if settings.mod in MODS or resolved_mod != "friendly" or settings.mod.lower() in ("pyaari", "warm", "friendly"):
                state["mod"] = resolved_mod
            else:
                raise HTTPException(status_code=400, detail=f"Invalid mod. Choose from: {', '.join(MODS.keys())}")

        if settings.user_name:
            state["user_name"] = settings.user_name
            if settings.user_name.strip().lower() not in ("user", ""):
                profile.profile["user_name_detected"] = settings.user_name.strip()
                profile.save_profile()

        if settings.groq_key is not None:
            GROQ_API_KEY = settings.groq_key.strip()
            if GROQ_API_KEY:
                os.environ["GROQ_API_KEY"] = GROQ_API_KEY
            else:
                os.environ.pop("GROQ_API_KEY", None)
            env_updates["GROQ_API_KEY"] = GROQ_API_KEY

        if settings.groq_model and settings.groq_model.strip():
            GROQ_MODEL = settings.groq_model.strip()
            os.environ["GROQ_MODEL"] = GROQ_MODEL
            env_updates["GROQ_MODEL"] = GROQ_MODEL

        if settings.gender_mode:
            if settings.gender_mode in ("girlfriend", "boyfriend"):
                state["gender_mode"] = settings.gender_mode
            else:
                raise HTTPException(status_code=400, detail="Invalid gender mode. Choose from: girlfriend, boyfriend")

        if settings.mood_state and settings.mood_state.strip():
            state["mood_state"] = settings.mood_state.strip()

        if settings.response_style and settings.response_style.strip():
            state["response_style"] = settings.response_style.strip()

        if settings.api_provider:
            if settings.api_provider in PROVIDER_CATALOG:
                state["api_provider"] = settings.api_provider
                os.environ["API_PROVIDER"] = settings.api_provider
                env_updates["API_PROVIDER"] = settings.api_provider
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid API provider. Choose from: {', '.join(PROVIDER_CATALOG.keys())}",
                )

        if settings.thinking_mode is not None:
            state["thinking_mode"] = settings.thinking_mode

        if settings.openrouter_key is not None:
            OPENROUTER_API_KEY = settings.openrouter_key.strip()
            if OPENROUTER_API_KEY:
                os.environ["OPENROUTER_API_KEY"] = OPENROUTER_API_KEY
            else:
                os.environ.pop("OPENROUTER_API_KEY", None)
            env_updates["OPENROUTER_API_KEY"] = OPENROUTER_API_KEY

        if settings.openrouter_model and settings.openrouter_model.strip():
            OPENROUTER_MODEL = settings.openrouter_model.strip()
            os.environ["OPENROUTER_MODEL"] = OPENROUTER_MODEL
            env_updates["OPENROUTER_MODEL"] = OPENROUTER_MODEL

        if settings.opencode_zen_key is not None:
            OPENCODE_ZEN_API_KEY = settings.opencode_zen_key.strip()
            if OPENCODE_ZEN_API_KEY:
                os.environ["OPENCODE_ZEN_API_KEY"] = OPENCODE_ZEN_API_KEY
            else:
                os.environ.pop("OPENCODE_ZEN_API_KEY", None)
            env_updates["OPENCODE_ZEN_API_KEY"] = OPENCODE_ZEN_API_KEY

        if settings.opencode_zen_model and settings.opencode_zen_model.strip():
            OPENCODE_ZEN_MODEL = settings.opencode_zen_model.strip()
            os.environ["OPENCODE_ZEN_MODEL"] = OPENCODE_ZEN_MODEL
            env_updates["OPENCODE_ZEN_MODEL"] = OPENCODE_ZEN_MODEL

        if settings.pollinations_model and settings.pollinations_model.strip():
            POLLINATIONS_MODEL = settings.pollinations_model.strip()
            os.environ["POLLINATIONS_MODEL"] = POLLINATIONS_MODEL
            env_updates["POLLINATIONS_MODEL"] = POLLINATIONS_MODEL

        save_state(state)
        _save_dotenv(env_updates)

    return {
        "status": "updated",
        "mod": state["mod"],
        "user_name": state["user_name"],
        "gender_mode": state.get("gender_mode"),
        "api_provider": state.get("api_provider", DEFAULT_API_PROVIDER),
    }


@app.get("/history", dependencies=[Depends(_require_local_or_token)])
async def get_history():
    """Return the persisted chat history (last 100 messages)."""
    history = load_chat_history()
    return {"history": history[-100:]}


# ─── User & Companion Profile Endpoints ─────────────────────────
class ProfileUpdateRequest(BaseModel):
    category: str
    value: str


@app.get("/profile", dependencies=[Depends(_require_local_or_token)])
async def get_profile():
    return profile.profile


@app.post("/profile/update", dependencies=[Depends(_require_local_or_token)])
async def update_profile(req: ProfileUpdateRequest):
    cat = req.category
    val = req.value.strip()
    if not val:
        raise HTTPException(status_code=400, detail="Value cannot be empty")

    async with _state_lock:
        p = profile.profile
        if cat == "user_name":
            p["user_name_detected"] = val
        elif cat in ("interests", "likes", "dislikes", "personality_notes"):
            if val not in p[cat]:
                p[cat].append(val)
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid category: {cat}. Choose from: interests, likes, dislikes, personality_notes, user_name",
            )

        profile.save_profile()
    return {"status": "updated", "category": cat, "value": val, "profile": p}


@app.get("/profile/summary", dependencies=[Depends(_require_local_or_token)])
async def get_profile_summary():
    return {
        "summary": profile.summarize(),
        "insight_count": profile.get_insight_count(),
    }


class ProfileMeUpdate(BaseModel):
    user_name: Optional[str] = None
    bio: Optional[str] = None
    interests: Optional[list[str]] = None
    likes: Optional[list[str]] = None
    dislikes: Optional[list[str]] = None


class CompanionProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    greeting: Optional[str] = None
    avatar: Optional[str] = None
    personality_tags: Optional[list[str]] = None


@app.get("/profile/me", dependencies=[Depends(_require_local_or_token)])
async def get_my_profile():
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


@app.put("/profile/me", dependencies=[Depends(_require_local_or_token)])
async def update_my_profile(req: ProfileMeUpdate):
    async with _state_lock:
        p = profile.profile
        if req.user_name is not None:
            clean_u = req.user_name.strip()
            p["user_name_detected"] = clean_u or None
            state["user_name"] = clean_u if clean_u else "User"
            save_state(state)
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


@app.put("/profile/companion", dependencies=[Depends(_require_local_or_token)])
async def update_companion_profile(req: CompanionProfileUpdate):
    if req.avatar is not None:
        av = req.avatar.strip()
        valid_avatar = (
            av in ("", "sofia_avatar.jpg", "/sofia_avatar.jpg")
            or av.startswith("/uploads/")
            or bool(re.match(r"^data:image/(?:jpeg|jpg|png|webp|gif);base64,", av, re.I))
        )
        if not valid_avatar:
            raise HTTPException(status_code=400, detail="Invalid avatar URL format")

    async with _state_lock:
        if req.name is not None:
            companion_profile["name"] = req.name.strip() or companion_profile.get("name", "Sofia")
        if req.bio is not None:
            companion_profile["bio"] = req.bio.strip()
        if req.greeting is not None:
            companion_profile["greeting"] = req.greeting.strip()
        if req.avatar is not None:
            companion_profile["avatar"] = req.avatar.strip() or "sofia_avatar.jpg"
        if req.personality_tags is not None:
            companion_profile["personality_tags"] = req.personality_tags
        save_companion_profile(companion_profile)
    return {"status": "updated", "companion": companion_profile}


@app.post("/profile/avatar", dependencies=[Depends(_require_local_or_token)])
async def upload_avatar(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename or "avatar.jpg")[1].lower() or ".jpg"
    if ext not in _ALLOWED_AVATAR_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, or WebP images are allowed")
    content = await file.read(_MAX_AVATAR_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="Empty upload")
    if len(content) > _MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Avatar must be 2 MB or smaller")
    if not _is_valid_image_bytes(content, ext):
        raise HTTPException(status_code=400, detail="File contents do not match a valid image")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    dest = os.path.join(UPLOAD_DIR, f"avatar{ext}")
    with open(dest, "wb") as f:
        f.write(content)
    async with _state_lock:
        companion_profile["avatar"] = f"/uploads/avatar{ext}"
        save_companion_profile(companion_profile)
    return {"avatar_url": companion_profile["avatar"]}


# ─── Shared LLM Integration ─────────────────────────────────────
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
    max_tokens=768,
    max_tokens_thinking=2048,
    supports_reasoning=True,
    companion_prof=None,
    rewrite_feedback="",
):
    """Shared LLM call — builds conversation context, sends request, returns response."""
    brain = Brain()
    sys_prompt = brain.get_sys_prompt(
        state_data,
        thinking_mode=thinking_mode,
        user_profile=user_profile,
        deep_emotion=deep_emotion,
        memory_context=memory_context,
        companion_profile=companion_prof,
        rewrite_feedback=rewrite_feedback,
        learned_hint=sleep_consolidator.summarize_for_prompt(),
    )

    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    if extra_headers:
        headers.update(extra_headers)

    messages = [{"role": "system", "content": sys_prompt}]

    # Anchor tone with few-shot girlfriend texting turns when conversation is early
    if not chat_history or len(chat_history) < 8:
        messages.extend(
            build_girlfriend_few_shot(
                gender=state_data.get("gender_mode", "girlfriend"),
                mod=state_data.get("mod", "friendly"),
            )
        )

    if chat_history:
        recent = chat_history[-40:]
        for entry in recent:
            role = "user" if entry["role"] == "user" else "assistant"
            messages.append({"role": role, "content": entry["content"]})
    else:
        for mem in state_data.get("memories", [])[-8:]:
            messages.append({"role": "user", "content": mem["user"]})
            messages.append({"role": "assistant", "content": mem["ai"]})

    last_entry = chat_history[-1] if chat_history else None
    if not last_entry or last_entry.get("content") != text:
        messages.append({"role": "user", "content": text})

    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.7 if thinking_mode else temperature,
        "max_tokens": max_tokens_thinking if thinking_mode else max_tokens,
        "top_p": 0.9,
    }

    if supports_reasoning and thinking_mode and ("openrouter" in api_url or "opencode" in api_url):
        payload["reasoning"] = {"enabled": True}

    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.post(api_url, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()
        choice = data["choices"][0]["message"]
        content = (choice.get("content") or "").strip()
        reasoning = (choice.get("reasoning") or choice.get("reasoning_content") or "").strip()

        # Extract embedded <think> blocks cleanly if model emitted them inline inside content
        think_match = re.search(r"<think>([\s\S]*?)</think>", content, flags=re.I)
        if think_match:
            if not reasoning:
                reasoning = think_match.group(1).strip()
            content = re.sub(r"<think>[\s\S]*?</think>", "", content, flags=re.I).strip()
        content = re.sub(r"<think>[\s\S]*$", "", content, flags=re.I).strip()

        if thinking_mode and reasoning and content:
            content = f"[Thinking: {reasoning}]\n\n{content}"
        return content


# ─── Backwards-compatible URL constants ─────────────────────────
GROQ_API_URL = PROVIDER_CATALOG["groq"]["url"]
OPENROUTER_API_URL = PROVIDER_CATALOG["openrouter"]["url"]
OPENCODE_ZEN_API_URL = PROVIDER_CATALOG["opencode_zen"]["url"]


# ─── Run ────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    host = os.environ.get("HOST", "127.0.0.1")
    active_provider = state.get("api_provider", DEFAULT_API_PROVIDER)
    print(f"🧠 Neural Core v{VERSION} — Starting on {host}:{port}")
    print(f"   Default Provider: {active_provider.upper()}")
    print(f"   FER-2013 Model Ready: {fer_classifier.is_ready()}")
    if GROQ_API_KEY:
        print(f"   Groq Model: {GROQ_MODEL}")
    if OPENROUTER_API_KEY:
        print(f"   OpenRouter Model: {OPENROUTER_MODEL}")
    if OPENCODE_ZEN_API_KEY:
        print(f"   OpenCode Zen Model: {OPENCODE_ZEN_MODEL}")
    uvicorn.run(app, host=host, port=port, log_level="info")
