# 💖 Xiao Wei — AI Neural Companion

Xiao Wei is an AI companion chatbot with emotional intelligence, personality mods, and multi-provider LLM integration. It features a beautiful React frontend with a FastAPI Python backend, supporting Groq, OpenRouter, and OpenCode Zen API providers.

[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg)](LICENSE)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12+-purple.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-ff69b4.svg)](https://fastapi.tiangolo.com)

## ✨ Features

- **6 Personality Mods** — Friendly, Tsundere, Senpai, Yandere, Dere Dere, Emo
- **Gender Mode Toggle** — Girlfriend / Boyfriend
- **Multi-Provider LLM** — Groq, OpenRouter, OpenCode Zen (with free models)
- **Thinking/Reasoning Mode** — Step-by-step reasoning for complex conversations
- **Chat History Persistence** — Context-aware conversations across sessions
- **Edit Profile** — Instagram-style companion name, bio, greeting, avatar customization
- **Emotion System** — Dynamic moods, affection/XP levels, achievements
- **Dark / Light Theme** — Beautiful cream/pastel pink or deep plum UI
- **Mobile Responsive** — Works on Android, iOS, desktop

## 📸 Screenshots

> Web UI with sidebar dashboard, chat interface, companion avatar, affection/XP system, memories, achievements, and settings panel.

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- An API key from one of the supported providers (or use local mode)

### Setup in 2 Minutes

```bash
# 1. Clone the repository
git clone <repo-url>
cd girlfriend

# 2. Set up environment
cp example.env .env
# Edit .env with your API keys (or leave blank for local mode)

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Run the server
python app.py

# 5. Open in browser
#    → http://localhost:8000
```

## 📋 Detailed Setup Guides

### 🔹 Android (Termux)

```bash
# 1. Update packages
pkg update && pkg upgrade -y

# 2. Install Python and Git (nodejs NOT needed — frontend is pre-built)
pkg install python git -y

# 3. Clone the repository
git clone <repo-url>
cd girlfriend

# 4. Install Python dependencies
pip install -r requirements.txt

# 5. Configure environment
cp example.env .env
nano .env  # Add your API keys (or leave blank for local mode)

# 6. Run the server
python app.py
```

**Quick start with the helper script:**
```bash
bash termux.sh          # Interactive menu
bash termux.sh bg       # Start in background
bash termux.sh logs     # View logs
bash termux.sh stop     # Stop server
```

**Access from Android browser:** Open `http://localhost:8000` in Chrome.

**Access from other devices on same WiFi:**
```bash
# Find your Android device's IP:
ifconfig wlan0 | grep inet
# Or check WiFi settings → tap your network → Advanced → IP address
```
Then from any device on the same network: `http://<android-ip>:8000`

**Run in background (persist after Termux closes):**
```bash
# Option A — tmux (recommended, keeps logs visible)
pkg install tmux
tmux new -s xiaowei
python app.py
# Press Ctrl+B then D to detach
# Reattach later: tmux attach -t xiaowei

# Option B — nohup (simple, logs to file)
nohup python app.py > xiaowei.log 2>&1 &
# View logs: tail -f xiaowei.log
```

**Auto-start on boot (requires Termux:Boot add-on):**
```bash
# After installing Termux:Boot from F-Droid:
mkdir -p ~/.termux/boot/
cat > ~/.termux/boot/xiaowei.sh << 'EOF'
#!/data/data/com.termux/files/usr/bin/bash
cd ~/girlfriend
nohup python app.py > xiaowei.log 2>&1 &
EOF
chmod +x ~/.termux/boot/xiaowei.sh
```

**Storage notes:**
- `chat_history.json`, `state.json`, and profiles are stored in the project folder (Termux private storage)
- Set `DATA_DIR` env var to use an external path (e.g., `DATA_DIR=/sdcard/xiaowei`) to keep data accessible outside Termux
- The emotion engine works without ML models — surface classifier uses keyword matching (zero extra deps)
- Vector memory (`memory/` package) requires `chromadb` and `sentence-transformers` — these are **heavy** (>500MB on ARM64). Install only if you truly need semantic search:

  ```bash
  pkg install python-pytorch python-numpy
  pip install chromadb sentence-transformers
  ```

### 🔹 Linux (Ubuntu/Debian)

```bash
# Install system dependencies
sudo apt update && sudo apt install python3 python3-pip python3-venv git -y

# Clone and set up
git clone <repo-url>
cd girlfriend
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure
cp example.env .env
nano .env  # Configure API keys

# Run
python app.py
```

**Run as a background service:**
```bash
nohup python app.py > xiaowei.log 2>&1 &
```

**Using systemd (optional):**
```ini
# /etc/systemd/system/xiaowei.service
[Unit]
Description=Xiao Wei AI Companion
After=network.target

[Service]
User=youruser
WorkingDirectory=/home/youruser/girlfriend
ExecStart=/home/youruser/girlfriend/venv/bin/python app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

### 🔹 Windows (PowerShell)

```powershell
# 1. Install Python 3.9+ from https://python.org
# 2. Open PowerShell as Administrator

# Clone the repository
git clone <repo-url>
cd girlfriend

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure
copy example.env .env
notepad .env  # Configure API keys

# Run
python app.py
```

**Allow firewall access** (Windows may prompt — click "Allow access").

### 🔹 macOS

```bash
# Install Homebrew if not installed: https://brew.sh
brew install python3 git

# Clone and set up
git clone <repo-url>
cd girlfriend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp example.env .env
nano .env  # Configure API keys
python app.py
```

### 🔹 Docker

**Using Docker CLI:**
```bash
# Build the image
docker build -t xiaowei .

# Run the container
docker run -d \
  --name xiaowei \
  -p 8000:8000 \
  --env-file .env \
  --restart unless-stopped \
  xiaowei
```

**Using Docker Compose:**
```bash
docker-compose up --build -d
```

**Docker Compose content** (if you need scaling):
```yaml
version: '3.8'
services:
  xiaowei:
    build: .
    ports:
      - "8000:8000"
    env_file:
      - .env
    restart: unless-stopped
```

### 🔹 Render (Cloud)

1. Push the project to a GitHub repository
2. On [Render Dashboard](https://dashboard.render.com):
   - Click **New +** → **Web Service**
   - Connect your GitHub repo
   - **Name**: `xiaowei`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python app.py`
   - **Instance Type**: Free
3. Add environment variables (click **Advanced** → **Add Secret Files** or **Environment Variables**):
   - `HOST=0.0.0.0`
   - `PORT=10000`
   - `API_PROVIDER=opencode_zen`
   - `OPENCODE_ZEN_API_KEY=your_key_here`
   - (or `OPENROUTER_API_KEY`, `GROQ_API_KEY`)
4. Click **Deploy**

### 🔹 Microsoft Azure

**Option A: App Service (Linux)**
```bash
# 1. Create an App Service on Azure Portal
#    Runtime stack: Python 3.9+
#    SKU: Free F1 or B1 (basic)

# 2. Deploy via GitHub Actions or zip deploy

# 3. Configuration → Application Settings:
#    WEBSITES_PORT=8000
#    HOST=0.0.0.0
#    API_PROVIDER=opencode_zen
#    OPENCODE_ZEN_API_KEY=your_key
```

**Option B: Azure Container Instances**
```bash
# Build and push to Azure Container Registry
docker build -t xiaowei .
docker tag xiaowei <registry>.azurecr.io/xiaowei
docker push <registry>.azurecr.io/xiaowei

# Deploy
az container create \
  --resource-group myGroup \
  --name xiaowei \
  --image <registry>.azurecr.io/xiaowei \
  --cpu 1 --memory 1 \
  --ports 8000 \
  --environment-variables \
    HOST=0.0.0.0 \
    API_PROVIDER=opencode_zen \
    OPENCODE_ZEN_API_KEY=your_key
```

### 🔹 Railway / Fly.io / Koyeb

**Railway:**
```bash
# Connect GitHub repo → Railway
# Build command: pip install -r requirements.txt
# Start command: python app.py
# Add env vars from .env
```

**Fly.io:**
```bash
fly launch
# Edit fly.toml: internal_port = 8000
fly deploy
```

### 🔹 LAN / Local Network Access

Access Xiao Wei from any device on your home WiFi:

```bash
# 1. Find your computer's local IP
#    Linux:    ip addr show | grep "inet " | grep -v 127.0.0.1
#    macOS:    ifconfig en0 | grep inet
#    Windows:  ipconfig | findstr IPv4

# 2. Start the server (binds to 0.0.0.0 by default)
python app.py

# 3. On your Android/other device:
#    Open browser → http://YOUR_IP:8000
#    Example: http://192.168.1.42:8000
```

**Firewall note:** Ensure port 8000 is open:
```bash
# Linux (UFW):
sudo ufw allow 8000

# Windows: Allow in Windows Defender Firewall when prompted
```

## ☁️ API Providers

### OpenCode Zen (Recommended — Free)
- **Website**: https://opencode.ai/zen
- **Endpoint**: `https://opencode.ai/zen/v1`
- **Free Models**: `deepseek-v4-flash-free`, `mimo-v2.5-free`, `nemotron-3-ultra-free`, `laguna-s-2.1-free`, `ling-3.0-flash-free`, `north-mini-code-free`, `big-pickle`
- **Thinking Mode**: Supported on compatible models
- **Setup**: Get a free API key → set `OPENCODE_ZEN_API_KEY` in `.env`

### OpenRouter
- **Website**: https://openrouter.ai/keys
- **Free Models**: `deepseek/deepseek-r1:free`, `google/gemini-2.0-flash-exp:free`, `meta-llama/llama-3.2-3b-instruct:free`
- **Thinking Mode**: Supported on reasoning models

### Groq
- **Website**: https://console.groq.com/keys
- **Fast inference** on open models like `mixtral-8x7b-32768`, `llama-3.3-70b-versatile`

## 🧠 Architecture

```
girlfriend/
├── app.py            # FastAPI backend — API endpoints, LLM integration
├── brain.py          # AI brain — intent detection, responses, profiling, emotions
├── script.jsx        # React frontend source (JSX)
├── script.js         # Compiled React bundle (from script.jsx)
├── style.css         # Custom styles, animations, design tokens
├── index.html        # HTML entry point with Tailwind CSS
├── example.env       # Environment config template
├── requirements.txt  # Python dependencies
├── Dockerfile        # Docker image build (Python 3.12)
├── docker-compose.yml
└── chat_history.json # Persisted conversation history (auto-generated)
```

### How It Works

1. **Frontend** (`script.jsx`) renders a React UI with sidebar, chat area, companion avatar
2. **User sends a message** → POST `/chat` to backend
3. **Backend** (`app.py`) detects intent, analyzes sentiment, routes to LLM provider
4. **LLM Provider** (OpenCode Zen / OpenRouter / Groq) generates contextual response
5. **Backend** updates emotion system, affection/XP, achievements, user profile
6. **Response** returned to frontend with emotion, stats, and achievements
7. **Chat history** saved to `chat_history.json` for context in future conversations

### Local Mode (No API Key)

When no API key is configured, Xiao Wei uses built-in response pools with:
- Intent-aware response selection
- Context tracking to avoid repetition
- User profile personalization
- Emotion system and affection/XP

For the best experience, configure a **free API key** from OpenCode Zen.

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8000` |
| `HOST` | Server bind address | `0.0.0.0` |
| `API_PROVIDER` | Default LLM provider | `opencode_zen` |
| `GROQ_API_KEY` | Groq API key | (optional) |
| `GROQ_MODEL` | Groq model | `mixtral-8x7b-32768` |
| `OPENROUTER_API_KEY` | OpenRouter API key | (optional) |
| `OPENROUTER_MODEL` | OpenRouter model | `deepseek/deepseek-r1:free` |
| `OPENCODE_ZEN_API_KEY` | OpenCode Zen API key | (optional) |
| `OPENCODE_ZEN_MODEL` | OpenCode Zen model | `deepseek-v4-flash-free` |
| `DATA_DIR` | Data files directory (for Docker volumes) | `""` (project root) |

### UI Settings

The frontend settings panel allows configuring:
- **Backend URL** — For connecting from another device
- **API Provider** — Switch between Groq, OpenRouter, OpenCode Zen
- **API Keys & Models** — Configure directly from the UI
- **Thinking Mode** — Enable step-by-step reasoning
- **Theme** — Light/Dark mode
- **Mode** — Local or Backend-connected

## 🧩 Personality Mods

| Mod | Description | Style |
|-----|-------------|-------|
| 🧠 **Friendly** | Warm and helpful | Friendly, caring |
| 😤 **Tsundere** | Cold outside, soft inside | "Hmph. It's not like I care..." |
| 📚 **Senpai** | Wise and mentor-like | Thoughtful, guiding |
| 💜 **Yandere** | Intensely affectionate | Possessive, obsessive love |
| 💕 **Dere Dere** | Sweet and loving | Pure affection |
| 🌧️ **Emo** | Melancholic and poetic | Existential, emotional |

## 🏆 Achievements

| Achievement | Requirement |
|-------------|-------------|
| 🎯 First Chat | Send 1 message |
| 💬 Chatty | Send 100 messages |
| 🗣️ Talkative | Send 500 messages |
| 📅 Loyal Visitor | 3-day streak |
| 🔥 Dedicated | 7-day streak |
| 🤝 Friend | 100 affection |
| 💖 Close Friend | 1000 affection |
| 💞 Soulmate | 5000 affection |
| ⭐ Level 5 | Reach level 5 |
| 🌟 Level 10 | Reach level 10 |

## 🛠️ Development

### Prerequisites for UI Development

```bash
# Install Node.js dependencies (for building React from JSX)
npm install
```

### Build the Frontend

```bash
# Compile script.jsx → script.js
npm run build

# Or directly:
npx babel script.jsx --out-file script.js --presets=@babel/preset-react
```

### Verify Python Code

```bash
python3 -m py_compile brain.py app.py
```

### Project Structure Notes

- `script.jsx` is the **source** — edit this file for UI changes
- `script.js` is the **compiled output** — run `npm run build` after JSX changes
- `style.css` contains custom CSS animations and design tokens
- `chat_history.json` is auto-generated — do not edit manually
- `user_profile.json` is auto-generated by the profiling system
- `state.json` is auto-generated by the game state persistence
- `companion_profile.json` is auto-generated by the companion profile system

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgements

- [OpenCode AI](https://opencode.ai/zen) — Free LLM API provider
- [OpenRouter](https://openrouter.ai) — Multi-model gateway
- [Groq](https://console.groq.com) — Fast LLM inference
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS framework
- [React](https://reactjs.org) — UI library
- [FastAPI](https://fastapi.tiangolo.com) — Python web framework
