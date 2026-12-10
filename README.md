# 💖 Sofia — AI Girlfriend & Offline Companion

**Sofia** is an AI companion app featuring a FastAPI Python backend, a responsive React web UI, a girlfriend persona guardrail harness, Kaggle FER-2013 facial emotion recognition, voice/video calling, on-device Tiny GGUF inference (`wllama`), and a backend-less Android 7.0+ APK.

> Originally built from **[Minaty001/girlfriend](https://github.com/Minaty001/girlfriend)** — full credits to **[@Minaty001](https://github.com/Minaty001)** for the original neural core, architecture, and companion foundation.

[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg)](LICENSE)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12+-purple.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-ff69b4.svg)](https://fastapi.tiangolo.com)

---

## 📲 Download APK

Grab the signed, backend-less APK from the latest release — no build tools needed:

| | |
|---|---|
| **Latest published release** | [v2.2.0](https://github.com/Minaty001/girlfriend/releases/latest) |
| **Direct download (v2.2.0)** | [Sofia-AI-Android12plus.apk](https://github.com/Minaty001/girlfriend/releases/download/v2.2.0/Sofia-AI-Android12plus.apk) (~2.6 MB, Android 12+) |
| **Latest source (`main`)** | Builds `dist/Sofia-AI-Android7plus.apk` (`com.sofia.companion`, `v3.1.0`, Android 7.0+ / minSdk 24, v2+v3 signed) — see [Build APK](#3-build-backend-less-android-70-apk) |

Install by opening the downloaded `.apk` and allowing installs from your browser/file manager when prompted.

---

## 📸 Screenshots

| Chat & Hinglish Persona | Custom Identity, Mood & Bond Level | FER-2013 On-Device Mood Scan |
|:---:|:---:|:---:|
| <img src="screenshots/img2.jpg" alt="Sofia chat screen with Hinglish girlfriend replies" width="260" /> | <img src="screenshots/img1.jpg" alt="Sidebar with custom name, avatar, mood selector and bond level" width="260" /> | <img src="screenshots/img3.jpg" alt="On-device FER-2013 facial emotion scan modal" width="260" /> |

---

## ✨ Features

- **6 Personality Modes** — Pyaari (`friendly`), Nakhrewali (`tsundere`), Sorted (`senpai`), Dil-Wali (`yandere`), Softie (`dere`), Raat-Wali (`emo`) — automatically adapted for Girlfriend & Boyfriend modes
- **Offline Tiny Neural Voice (TTS)** — 6 quantized Piper ONNX voices supporting Hindi, Hinglish & English with hardware-aware device recommender ([local_tts.js](local_tts.js), `vendor/tts/`)
- **Girlfriend / Boyfriend Toggle** — Adapts persona details, few-shot anchors, and Hindi/Hinglish grammar rules (`harness/`)
- **Multi-Provider Free LLMs** — **Pollinations AI** (free, no API key needed), **Groq**, **OpenRouter**, and **OpenCode Zen** with automatic failover
- **On-Device Tiny Local AI (10M–500M GGUF)** — Download and run tiny quantized models directly inside the browser or APK using WebAssembly ([local_ai.js](local_ai.js) + `vendor/wllama/`)
- **Kaggle FER-2013 Facial Emotion Recognition** — On-device webcam/selfie emotion classification (`models/fer_weights.json`, `fer_inference.js`, `emotion/fer_model.py`)
- **Voice & Video Call Mode** — Turn-based voice & camera calls with native Android `TextToSpeech`/`SpeechRecognizer` bridge ([MainActivity.java](android/src/com/sofia/companion/MainActivity.java)) and Web Speech fallback ([ui/callManager.jsx](ui/callManager.jsx))
- **Dynamic Identity & Profiles** — Edit companion name, bio, and avatar (`.jpg`/`.png`/`.webp` up to 2 MB) with live web favicon and Android Recents task updates
- **Android 7.0+ Backend-less APK** — Compiles into a signed standalone APK (`dist/Sofia-AI-Android7plus.apk`) with offline fallback, Tiny Local AI, and direct provider calls
- **Dark / Light Themes** — Responsive pastel/plum UI with accessible dialogs

---

## 🚀 Quick Start

### 1. Local Server (Linux / macOS / Windows)

```bash
git clone https://github.com/Minaty001/girlfriend.git
cd girlfriend

python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp example.env .env        # Add your own API keys if desired (Pollinations works with no key)
python3 app.py
```

Open `http://127.0.0.1:8000` in your browser.

### 2. Android (Termux)

```bash
pkg update && pkg upgrade -y
pkg install python git -y
git clone https://github.com/Minaty001/girlfriend.git
cd girlfriend
pip install -r requirements.txt
cp example.env .env

# Run using the helper script
bash termux.sh          # Interactive menu
bash termux.sh bg       # Start in background
bash termux.sh logs     # View logs
bash termux.sh stop     # Stop server
```

### 3. Build Backend-less Android 7.0+ APK

Requires Android SDK build tools (`aapt`, `dx`, `zipalign`, `apksigner`) and Java 8+.

**Dev / test build — no secrets needed.** Uses a throwaway keystore with the public password `sofia-dev-password`:

```bash
npm run build
bash android/build_apk.sh --dev
```

The first run generates `android/sofia-dev.jks` (gitignored, alias `sofia-dev`). APKs signed this way are **for local testing only** — do not distribute them.

**Release build.** Signing credentials are read from environment variables and are **never** stored in the repo:

```bash
export SOFIA_KEYSTORE_PASS='your-keystore-password'
export SOFIA_KEY_PASS='your-key-password'   # optional, defaults to SOFIA_KEYSTORE_PASS

npm run build
bash android/build_apk.sh
```

Output signed APK: `dist/Sofia-AI-Android7plus.apk`. Official builds are published under [Releases](https://github.com/Minaty001/girlfriend/releases).

### 4. Docker

```bash
docker compose up --build -d
```

---

## 🔒 Security & Configuration

By default, `app.py` binds to `127.0.0.1:8000` (`HOST=127.0.0.1`) so sensitive endpoints (`/settings`, `/reset`, `/history`, `/profile*`) are only reachable locally.

If you explicitly expose the server over Wi-Fi/LAN (`HOST=0.0.0.0`), set `APP_AUTH_TOKEN` in `.env` and pass it via `X-Auth-Token` or `Authorization: Bearer <token>`.

### Environment Variables (`example.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8000` |
| `HOST` | Bind address (`127.0.0.1` local, `0.0.0.0` LAN) | `127.0.0.1` |
| `APP_AUTH_TOKEN` | Required token for sensitive endpoints from LAN clients | `""` |
| `API_PROVIDER` | Default provider (`pollinations`, `groq`, `openrouter`, `opencode_zen`) | `pollinations` |
| `POLLINATIONS_MODEL` | Pollinations model | `openai-fast` |
| `GROQ_API_KEY` | Groq API key (optional) | `""` |
| `GROQ_MODEL` | Groq model | `qwen/qwen3.8-27b` |
| `OPENROUTER_API_KEY` | OpenRouter API key (optional) | `""` |
| `OPENROUTER_MODEL` | OpenRouter model | `google/gemma-4-31b-it:free` |
| `OPENCODE_ZEN_API_KEY` | OpenCode Zen API key (optional) | `""` |
| `OPENCODE_ZEN_MODEL` | OpenCode Zen model | `deepseek-v4.1-flash-free` |
| `DATA_DIR` | Data directory path (useful for Docker volumes) | `""` |

---

## 🧠 Project Structure

```text
girlfriend/
├── app.py                   # FastAPI server, LLM routing, auth guards, FER & profile APIs
├── brain.py                 # Intent analysis, response pools, user profiler, atomic JSON writes
├── emotion/                 # 4-layer emotion engine + FER-2013 Python classifier
├── memory/                  # ChromaDB VectorMemory (optional) + LightweightMemory TF-IDF store
├── harness/                 # Girlfriend persona prompts, evaluator & rewrite guardrails
├── ui/                      # Modular React JSX (constants, client, callManager, components, modals)
├── script.jsx               # Main React UI source
├── script.js                # Built UI bundle (generated via npm run build)
├── local_ai.js              # On-device Tiny GGUF downloader & WebAssembly runner
├── fer_inference.js         # Client-side FER-2013 neural inference
├── scripts/build_ui.js      # Babel JSX bundle builder
├── android/                 # Android 7.0+ WebView wrapper + APK build script
├── screenshots/             # App screenshots used in README
├── tests/                   # Unit & API tests (unittest + TestClient)
└── example.env              # Environment variable template (no hardcoded secrets)
```

---

## 🛠️ Development & Testing

```bash
npm install     # Install UI build dependencies (@babel/core)
npm run build   # Compile ui/*.jsx + script.jsx -> script.js
npm test        # Python syntax compile + unittest suite + Node JS syntax check
npm run lint    # Pyflakes static check across Python modules
```

---

## 🔐 Security Note

This repository is **public**. Do not commit secrets, keystores, or signing passwords.

- **Release** signing credentials are supplied at build time via `SOFIA_KEYSTORE_PASS` / `SOFIA_KEY_PASS` (see [build section](#3-build-backend-less-android-70-apk)).
- `bash android/build_apk.sh --dev` uses a **public test key** (`android/sofia-dev.jks`, alias `sofia-dev`, password `sofia-dev-password`). It is intentionally public and only for local test builds — never for store or public releases.
- Keep `*.jks`, `.env`, and API keys out of version control (already covered by `.gitignore`).
- If a keystore password was ever exposed, generate a **new keystore** (`keytool -genkeypair`) and rotate the credentials before publishing future builds.
- Only install APKs from the official [Releases](https://github.com/Minaty001/girlfriend/releases) page.

---

## 🙏 Credits & Acknowledgements

- **[@Minaty001](https://github.com/Minaty001)** — Original creator of [`Minaty001/girlfriend`](https://github.com/Minaty001/girlfriend)
- [Pollinations AI](https://pollinations.ai), [Groq](https://console.groq.com), [OpenRouter](https://openrouter.ai), [OpenCode Zen](https://opencode.ai/zen) — Free LLM endpoints
- [wllama](https://github.com/ngxson/wllama) & `llama.cpp` — WebAssembly local GGUF inference
- [FastAPI](https://fastapi.tiangolo.com), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com)

## 📄 License

Licensed under the MIT License — see [LICENSE](LICENSE).
