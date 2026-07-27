# Xiao Wei — AI Neural Companion

An AI companion chat application with emotional intelligence, personality mods, a beautiful React frontend, and a **user learning system** that adapts to you over time. Runs with a FastAPI Python backend or entirely in the browser using local response pools.

Supports **three AI providers**: Groq, OpenRouter, and OpenCode Zen — including **free models with thinking/reasoning support**.

## Features

- **6 Personality Mods**: Friendly, Tsundere, Senpai, Yandere, Dere Dere, Emo
- **2 Gender Modes**: Girlfriend / Boyfriend
- **Emotion System**: Dynamic emotional state with 10 emotions, decay, and triggers
- **Intimacy Progression**: Affection, XP, levels, streaks, and achievements
- **AI Integration**: Three API providers — Groq, OpenRouter, OpenCode Zen
- **Free AI Models**: DeepSeek R1, Gemini 2.0 Flash, and more with thinking/reasoning
- **User Learning System**: Automatically learns your interests, name, likes/dislikes, and communication style — then tailors responses accordingly
- **Thinking/Reasoning Mode**: Step-by-step reasoning with compatible models
- **Call Simulation**: Voice and video call UI with ringtone, mute, and camera toggle
- **Memory Tags**: User-defined memory notes (stored locally in browser)
- **Chat History Persistence**: Full conversation stored on disk, used as LLM context
- **Dark/Light Theme**: Cream & pastel pink light theme, deep plum dark theme
- **Runs Entirely Client-Side**: No backend needed for basic chat (local mode)

---

## Quick Start

### Clone the repository

```bash
git clone <your-repo-url> girlfriend
cd girlfriend
```

### Set up environment (optional, for AI providers)

Copy the template and fill in your API keys:

```bash
cp example.env .env
# Edit .env with your preferred API keys
```

### Run the backend server

```bash
python app.py
```

The server starts on `http://0.0.0.0:8000`. Open that URL in your browser, open Settings, select your API provider, and enter your key.

### Run without a backend (frontend-only local mode)

Serve `index.html` with any static file server — no Python needed:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` and select **Local Engine** in the settings.

---

## 1. Linux (Native)

### Prerequisites

- Python 3.9+
- Node.js 16+ and npm (only if you need to rebuild the React JSX)

### Setup

```bash
# Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Copy and configure environment
cp example.env .env
# Edit .env with your API keys

# (Optional) Build the React frontend from JSX source
npm install
npm run build
```

### Run the backend server

```bash
python app.py
```

The server starts on `http://0.0.0.0:8000`. Open that URL in your browser.

To use an AI provider, set the environment variables before starting:

```bash
# Groq (fast inference)
export GROQ_API_KEY="gsk_your_key_here"
export GROQ_MODEL="mixtral-8x7b-32768"

# or OpenRouter
export OPENROUTER_API_KEY="sk-or-your-key-here"
export OPENROUTER_MODEL="deepseek/deepseek-r1:free"

# or OpenCode Zen
export OPENCODE_ZEN_API_KEY="oc_your_key_here"
export OPENCODE_ZEN_MODEL="deepseek-v4-flash-free"

python app.py
```

### Run without a backend (frontend-only local mode)

You can serve `index.html` with any static file server — no Python needed:

```bash
# Using Python's built-in HTTP server
python3 -m http.server 8080
```

Then open `http://localhost:8080` and select **Local Engine** in the settings.

---

## 2. Windows (Native)

### Prerequisites

- Python 3.9+ (download from [python.org](https://python.org))
- Node.js 16+ (optional, for JSX rebuild)

### Setup (PowerShell)

```powershell
# Create a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Copy and configure environment
copy example.env .env
# Edit .env with your API keys

# (Optional) Build the React frontend
npm install
npm run build
```

### Run the backend server

```powershell
python app.py
```

The server starts on `http://0.0.0.0:8000`. Open in your browser.

To use an AI provider:

```powershell
# Groq
$env:GROQ_API_KEY = "gsk_your_key_here"
$env:GROQ_MODEL = "mixtral-8x7b-32768"

# or OpenRouter
$env:OPENROUTER_API_KEY = "sk-or-your-key-here"
$env:OPENROUTER_MODEL = "deepseek/deepseek-r1:free"

# or OpenCode Zen
$env:OPENCODE_ZEN_API_KEY = "oc_your_key_here"
$env:OPENCODE_ZEN_MODEL = "deepseek-v4-flash-free"

python app.py
```

### Run without a backend

```powershell
python -m http.server 8080
```

Open `http://localhost:8080` and select **Local Engine**.

---

## 3. Android (Termux)

### Prerequisites

Install Termux from [F-Droid](https://f-droid.org/packages/com.termux/) (recommended) or the Play Store.

### Setup

```bash
# Update packages
pkg update && pkg upgrade -y

# Install Python and Node.js
pkg install python nodejs-lts -y

# Install pip
pkg install python-pip -y

# Clone the project
git clone <your-repo-url> girlfriend
cd girlfriend

# Install Python dependencies
pip install -r requirements.txt

# Copy and configure environment
cp example.env .env
# Edit .env with your API keys

# (Optional) Build the frontend
npm install
npm run build
```

### Run

```bash
python app.py
```

The server will be available at `http://127.0.0.1:8000`.

**To access from another device on the same network**, note your Termux device's local IP:

```bash
ifconfig
# or
ip addr show
```

Then set the host:

```bash
export HOST="0.0.0.0"
python app.py
```

Access via `http://<termux-ip>:8000` from any device on the same Wi-Fi.

> **Tip**: Keep the app running in the background by using `tmux`:
> ```bash
> pkg install tmux
> tmux
> python app.py
> # Ctrl+B then D to detach; tmux attach to reattach
> ```

---

## 4. Docker

### Using the Dockerfile

```bash
# Build the image
docker build -t xiaowei-neural-core .

# Run the container with Groq
docker run -d \
  --name xiaowei \
  -p 8000:8000 \
  -e GROQ_API_KEY="gsk_your_key_here" \
  -e GROQ_MODEL="mixtral-8x7b-32768" \
  xiaowei-neural-core

# Or with OpenRouter
docker run -d \
  --name xiaowei \
  -p 8000:8000 \
  -e OPENROUTER_API_KEY="sk-or-your-key-here" \
  -e OPENROUTER_MODEL="deepseek/deepseek-r1:free" \
  xiaowei-neural-core

# Or with OpenCode Zen
docker run -d \
  --name xiaowei \
  -p 8000:8000 \
  -e OPENCODE_ZEN_API_KEY="oc_your_key_here" \
  -e OPENCODE_ZEN_MODEL="deepseek-v4-flash-free" \
  xiaowei-neural-core
```

### Using Docker Compose

```bash
# Start the service (port 8000)
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

### Custom Docker Compose with environment variables

Create a `docker-compose.override.yml`:

```yaml
version: '3.8'
services:
  neural-core:
    environment:
      # Choose one provider:
      - GROQ_API_KEY=gsk_your_key_here
      - GROQ_MODEL=mixtral-8x7b-32768
      # - OPENROUTER_API_KEY=sk-or-your-key-here
      # - OPENROUTER_MODEL=deepseek/deepseek-r1:free
      # - OPENCODE_ZEN_API_KEY=oc_your_key_here
      # - OPENCODE_ZEN_MODEL=deepseek-v4-flash-free
      - PORT=8000
```

---

## 5. Render (Cloud Deployment)

### Option A: Web Service (Docker)

1. Push your repository to GitHub/GitLab.
2. In the [Render Dashboard](https://dashboard.render.com), click **New + → Web Service**.
3. Connect your repository.
4. Set the following:
   - **Name**: `xiaowei-neural-core`
   - **Environment**: `Docker`
   - **Region**: Choose the closest to you
   - **Branch**: `main`
   - **Health Check Path**: `/health`
5. Add environment variables (optional — choose one provider):
   - `GROQ_API_KEY` + `GROQ_MODEL` — Groq
   - `OPENROUTER_API_KEY` + `OPENROUTER_MODEL` — OpenRouter
   - `OPENCODE_ZEN_API_KEY` + `OPENCODE_ZEN_MODEL` — OpenCode Zen
6. Click **Create Web Service**.

Render will build from the `Dockerfile` and deploy. Your app will be available at `https://xiaowei-neural-core.onrender.com`.

### Option B: Web Service (Python — no Docker)

Instead of Docker, set:
- **Environment**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `python app.py`

Render auto-detects the `requirements.txt`.

---

## 6. Microsoft Azure

### Option A: Azure App Service (Python)

#### Using the Azure CLI

```bash
# Login
az login

# Create a resource group
az group create --name xiaowei-rg --location eastus

# Create an App Service plan (Linux, Free tier for testing)
az appservice plan create \
  --name xiaowei-plan \
  --resource-group xiaowei-rg \
  --sku F1 \
  --is-linux

# Create a web app with Python 3.9 runtime
az webapp create \
  --name xiaowei-neural-core \
  --resource-group xiaowei-rg \
  --plan xiaowei-plan \
  --runtime "PYTHON|3.9"

# Configure startup command
az webapp config set \
  --resource-group xiaowei-rg \
  --name xiaowei-neural-core \
  --startup-file "python app.py"

# Deploy from local git
az webapp deployment source config-local-git \
  --name xiaowei-neural-core \
  --resource-group xiaowei-rg

# Add environment variables (optional — choose one provider)
az webapp config appsettings set \
  --resource-group xiaowei-rg \
  --name xiaowei-neural-core \
  --settings \
    GROQ_API_KEY="gsk_your_key_here" \
    GROQ_MODEL="mixtral-8x7b-32768"
# Or use:
#   OPENROUTER_API_KEY="sk-or-your-key-here"
#   OPENROUTER_MODEL="deepseek/deepseek-r1:free"
# Or:
#   OPENCODE_ZEN_API_KEY="oc_your_key_here"
#   OPENCODE_ZEN_MODEL="deepseek-v4-flash-free"

# Deploy your code
git remote add azure <git-url-from-above>
git push azure main
```

Your app will be available at `https://xiaowei-neural-core.azurewebsites.net`.

#### Configuring the health check

In the Azure Portal, navigate to **App Service → Monitoring → Health check** and set the path to `/health`.

### Option B: Azure Container Instances (Docker)

```bash
# Deploy from Docker Hub or Azure Container Registry
az container create \
  --resource-group xiaowei-rg \
  --name xiaowei-neural-core \
  --image your-dockerhub-user/xiaowei-neural-core:latest \
  --dns-name-label xiaowei-neural-core \
  --ports 8000 \
  --environment-variables \
    GROQ_API_KEY="gsk_your_key_here" \
    GROQ_MODEL="mixtral-8x7b-32768"
# Or replace with OpenRouter / OpenCode Zen vars
```

Available at `http://xiaowei-neural-core.<region>.azurecontainer.io:8000`.

### Option C: Azure Container Apps

```bash
az containerapp create \
  --name xiaowei-neural-core \
  --resource-group xiaowei-rg \
  --environment xiaowei-env \
  --image your-dockerhub-user/xiaowei-neural-core:latest \
  --target-port 8000 \
  --ingress external \
  --env-vars GROQ_API_KEY="gsk_your_key_here" GROQ_MODEL="mixtral-8x7b-32768"
```

---

## 7. Microsoft (Other Deployments)

### App Service via Web GUI

1. Create a **Web App** in the Azure Portal.
2. Choose **Python 3.9+** as the runtime stack.
3. In **Deployment Center**, connect your GitHub repo.
4. Add application settings (environment variables) for your chosen provider.
5. Set the startup command to `python app.py`.

### Deploy via GitHub Actions

You can use the [Azure Web Apps Deploy](https://github.com/Azure/webapps-deploy) action to deploy on every push. Example workflow:

```yaml
name: Deploy to Azure App Service
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Deploy to Azure
        uses: azure/webapps-deploy@v2
        with:
          app-name: xiaowei-neural-core
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: .
```

---

## Configuration Reference

### Environment Variables

Copy `example.env` to `.env` and fill in your values, or set them directly in your shell/deployment environment.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8000` | Server port |
| `HOST` | `0.0.0.0` | Server bind address |
| `API_PROVIDER` | `groq` | Default provider (`groq`, `openrouter`, or `opencode_zen`) |
| `GROQ_API_KEY` | _(none)_ | Groq API key for fast LLM inference |
| `GROQ_MODEL` | `mixtral-8x7b-32768` | Groq model to use |
| `OPENROUTER_API_KEY` | _(none)_ | OpenRouter API key |
| `OPENROUTER_MODEL` | `deepseek/deepseek-r1:free` | OpenRouter model ID |
| `OPENCODE_ZEN_API_KEY` | _(none)_ | OpenCode Zen API key |
| `OPENCODE_ZEN_MODEL` | `deepseek-v4-flash-free` | OpenCode Zen model ID |

### API Providers

You can choose between three AI providers in the app Settings panel (or via the `API_PROVIDER` env var):

#### Groq (Fast Inference)
- **Endpoint**: `https://api.groq.com/openai/v1/chat/completions`
- **Key**: Get one at [console.groq.com/keys](https://console.groq.com/keys)
- **Models**: Llama 3.3 70B, Llama 3 70B, Mixtral 8x7B, Gemma 2 9B
- **Best for**: Fast, low-latency responses

#### OpenRouter (Multi-Model Gateway)
- **Endpoint**: `https://openrouter.ai/api/v1/chat/completions`
- **Key**: Get one at [openrouter.ai/keys](https://openrouter.ai/keys)
- **Free models**: DeepSeek R1, Gemini 2.0 Flash, Llama 3.2 3B, Mistral 7B
- **Thinking mode**: Supported — enables step-by-step reasoning
- **Best for**: Access to many models, free tiers, reasoning support

#### OpenCode Zen (Curated Model API)
- **Endpoint**: `https://opencode.ai/zen/v1/chat/completions`
- **Key**: Get one at [opencode.ai/zen](https://opencode.ai/zen)
- **Free models**: DeepSeek V4 Flash, MiMo V2.5, Nemotron 3 Ultra, Laguna S 2.1, Ling 3.0 Flash, North Mini Code, Big Pickle
- **Thinking mode**: Supported — enables step-by-step reasoning
- **Best for**: Curated, tested models optimized for agentic workflows

### Free Models Summary

| Provider | Free Model ID | Thinking Support |
|---|---|---|
| OpenRouter | `deepseek/deepseek-r1:free` | Yes |
| OpenRouter | `google/gemini-2.0-flash-exp:free` | No |
| OpenRouter | `meta-llama/llama-3.2-3b-instruct:free` | No |
| OpenRouter | `mistralai/mistral-7b-instruct:free` | No |
| OpenCode Zen | `deepseek-v4-flash-free` | Yes |
| OpenCode Zen | `mimo-v2.5-free` | No |
| OpenCode Zen | `nemotron-3-ultra-free` | Yes |
| OpenCode Zen | `laguna-s-2.1-free` | No |
| OpenCode Zen | `ling-3.0-flash-free` | No |
| OpenCode Zen | `north-mini-code-free` | No |
| OpenCode Zen | `big-pickle` | No |

### Modes of Operation

**Local Mode (default, no backend needed)**
- The React frontend uses built-in response pools
- All state is kept in the browser's `localStorage`
- Works with any static file server or even `file://` protocol
- No Python dependencies required

**Backend Mode (FastAPI + optional AI provider)**
- Run `python app.py` to start the server
- The React frontend communicates with the backend API
- Supports Groq, OpenRouter, or OpenCode Zen for AI-generated responses
- Full chat history persistence on disk for LLM context
- User learning system creates a personalized experience over time
- Richer state management (streaks, memory recall, achievements)
- Real thinking/reasoning support via OpenRouter or OpenCode Zen free models

### Personality Mods

| Mod | Description |
|---|---|
| `friendly` | Warm and helpful assistant |
| `tsundere` | Cold exterior, soft inside |
| `senpai` | Wise mentor-like guide |
| `yandere` | Intensely obsessive and possessive |
| `dere` | Sweet and deeply affectionate |
| `emo` | Melancholic and poetic |

---

## User Learning & Personalization

The app includes a **built-in user profiling system** that learns from your conversations and adapts the AI's behavior accordingly. This replaces the old "random reply" problem with a personalized, context-aware experience.

### How It Works

1. **Automatic Learning**: Every message you send is analyzed for interests, likes/dislikes, and communication style.
2. **Profile Persistence**: Your profile is saved to `user_profile.json` and loaded on every restart, so the AI remembers you across sessions.
3. **Prompt Injection**: When you use an AI provider (Groq, OpenRouter, OpenCode Zen), your profile summary is injected into the system prompt — the AI knows your name, interests, and how you like to talk.
4. **Local Mode Improvements**: Even without an AI provider, the local response pools check your profile and avoid repeating recently used responses, making conversations feel more natural.

### What Gets Learned

- **Your Name**: Detected from self-introductions like "I'm Alex" or "Call me Sam"
- **Interests**: Topics like music, gaming, coding, movies, books, sports, food, travel, art, science, fashion, health, and more
- **Likes & Dislikes**: Extracted from patterns like "I love...", "I hate...", "I enjoy..."
- **Communication Style**: Average message length, emoji usage, common intents (affectionate, curious, playful, etc.)
- **Personality Notes**: Observations about your conversational habits (curious, affectionate, playful, philosophical, etc.)

### API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/profile` | Returns the full learned user profile as JSON |
| `POST` | `/profile/update` | Manually teach the AI something (interests, likes, dislikes, etc.) |
| `GET` | `/profile/summary` | Returns a condensed text summary of what the AI knows about you |

### Manually Teaching the AI

You can also manually update the profile via the API:

```bash
# Tell the AI about your interests
curl -X POST http://localhost:8000/profile/update \
  -H "Content-Type: application/json" \
  -d '{"category": "interests", "value": "photography"}'

# Add a personality note
curl -X POST http://localhost:8000/profile/update \
  -H "Content-Type: application/json" \
  -d '{"category": "personality_notes", "value": "Enjoys deep conversations about technology"}'

# Set your name
curl -X POST http://localhost:8000/profile/update \
  -H "Content-Type: application/json" \
  -d '{"category": "user_name", "value": "Alex"}'
```

### Resetting the Profile

Calling `POST /reset` will clear both the AI's state and the learned user profile.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Serves the React frontend |
| `GET` | `/health` | Health check with status, version, mode |
| `GET` | `/state` | Current companion state (emotions, affection, xp, level) |
| `POST` | `/chat` | Send a message and get a response |
| `POST` | `/gift` | Send a gift (flower, heart, ring, etc.) |
| `POST` | `/reset` | Reset all state and user profile to defaults |
| `POST` | `/settings` | Update mod, user name, API provider, keys, thinking mode, gender mode |
| `GET` | `/history` | Get persisted chat history (last 100 messages) |
| `GET` | `/profile` | Get the learned user profile (interests, style, likes/dislikes) |
| `POST` | `/profile/update` | Manually add information to the user profile |
| `GET` | `/profile/summary` | Get a condensed text summary of learned user data |
| `GET` | `/version` | Get version info |

---

## Building the Frontend from Source

The production `script.js` is compiled from `script.jsx` using Babel with the React preset:

```bash
npm install
npm run build
```

This is only needed if you modify the JSX source. The pre-compiled `script.js` is ready to use as-is.

---

## Project Structure

```
├── app.py                 # FastAPI backend server (chat, profile, settings)
├── brain.py               # AI brain module (intents, emotions, responses, profiler)
├── example.env            # Environment variable template (copy to .env)
├── index.html             # Main HTML entry point
├── script.js              # Compiled React frontend
├── script.jsx             # React JSX source
├── style.css              # Custom stylesheet
├── xiaowei_avatar.jpg     # Companion avatar
├── requirements.txt       # Python dependencies
├── package.json           # Node.js dependencies (Babel/React build)
├── Dockerfile             # Docker build
├── docker-compose.yml     # Docker Compose config
├── .gitignore             # Git ignore rules
├── AGENTS.md              # Agent/loop configuration
├── LOOP.md                # Loop engineering configuration
├── LICENSE                # MIT license
├── README.md              # This file
├── user_profile.json      # (auto-generated) Learned user profile data
└── chat_history.json      # (auto-generated) Persisted conversation history
```

## License

MIT
