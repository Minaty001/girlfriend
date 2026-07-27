# 小薇 (Xiao Wei) — AI Neural Companion

An AI companion chat application with emotional intelligence, personality mods, and a beautiful React frontend. Runs with a FastAPI Python backend (optional) or entirely in the browser using local response pools.

## Features

- **6 Personality Mods**: Friendly, Tsundere, Senpai, Yandere, Dere Dere, Emo
- **2 Gender Modes**: Girlfriend / Boyfriend
- **Emotion System**: Dynamic emotional state with 10 emotions, decay, and triggers
- **Intimacy Progression**: Affection, XP, levels, streaks, and achievements
- **AI Integration**: Optional Groq API for LLM-powered responses
- **Call Simulation**: Voice and video call UI with ringtone, mute, and camera toggle
- **Memory Tags**: User-defined memory notes (stored locally in browser)
- **Dark/Light Theme**: Cream & pastel pink light theme, deep plum dark theme
- **Runs Entirely Client-Side**: No backend needed for basic chat (local mode)

---

## Quick Start

### Clone the repository

```bash
git clone <your-repo-url> girlfriend
cd girlfriend
```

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

# (Optional) Build the React frontend from JSX source
npm install
npm run build
```

### Run the backend server

```bash
python app.py
```

The server starts on `http://0.0.0.0:8000`. Open that URL in your browser.

To use Groq AI, set the environment variable:

```bash
export GROQ_API_KEY="gsk_your_key_here"
export GROQ_MODEL="mixtral-8x7b-32768"  # optional, defaults to mixtral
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

# (Optional) Build the React frontend
npm install
npm run build
```

### Run the backend server

```powershell
python app.py
```

The server starts on `http://0.0.0.0:8000`. Open in your browser.

To use Groq AI:

```powershell
$env:GROQ_API_KEY = "gsk_your_key_here"
$env:GROQ_MODEL = "mixtral-8x7b-32768"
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

# Run the container
docker run -d \
  --name xiaowei \
  -p 8000:8000 \
  -e GROQ_API_KEY="gsk_your_key_here" \
  -e GROQ_MODEL="mixtral-8x7b-32768" \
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
      - GROQ_API_KEY=gsk_your_key_here
      - GROQ_MODEL=mixtral-8x7b-32768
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
5. Add environment variables (optional):
   - `GROQ_API_KEY` — your Groq API key
   - `GROQ_MODEL` — model name (default: `mixtral-8x7b-32768`)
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

# Add environment variables (optional — for Groq)
az webapp config appsettings set \
  --resource-group xiaowei-rg \
  --name xiaowei-neural-core \
  --settings GROQ_API_KEY="gsk_your_key_here" GROQ_MODEL="mixtral-8x7b-32768"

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
  --environment-variables GROQ_API_KEY="gsk_your_key_here" GROQ_MODEL="mixtral-8x7b-32768"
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

## Configuration Reference

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8000` | Server port |
| `HOST` | `0.0.0.0` | Server bind address |
| `GROQ_API_KEY` | _(none)_ | Groq API key for AI responses |
| `GROQ_MODEL` | `mixtral-8x7b-32768` | Groq model to use |

### Modes of Operation

**Local Mode (default, no backend needed)**
- The React frontend uses built-in response pools
- All state is kept in the browser's `localStorage`
- Works with any static file server or even `file://` protocol
- No Python dependencies required

**Backend Mode (FastAPI + optional Groq)**
- Run `python app.py` to start the server
- The React frontend communicates with the backend API
- Supports Groq API for AI-generated responses
- Richer state management (streaks, memory recall, achievements)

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

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Serves the React frontend |
| `GET` | `/health` | Health check with status, version, mode |
| `GET` | `/state` | Current companion state (emotions, affection, xp, level) |
| `POST` | `/chat` | Send a message and get a response |
| `POST` | `/gift` | Send a gift (flower, heart, ring, etc.) |
| `POST` | `/reset` | Reset all state to defaults |
| `POST` | `/settings` | Update mod, user name, Groq key/model, gender mode |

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
├── app.py              # FastAPI backend server
├── brain.py            # AI brain module (intent detection, emotions, responses)
├── index.html          # Main HTML entry point
├── script.js           # Compiled React frontend
├── script.jsx          # React JSX source
├── style.css           # Custom stylesheet
├── xiaowei_avatar.jpg  # Companion avatar
├── requirements.txt    # Python dependencies
├── package.json        # Node.js dependencies (Babel/React build)
├── Dockerfile          # Docker build
├── docker-compose.yml  # Docker Compose config
├── AGENTS.md           # Agent/loop configuration
└── README.md           # This file
```

## License

MIT
