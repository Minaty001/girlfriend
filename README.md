# Xiao Wei — AI Neural Companion

Xiao Wei is an AI companion chatbot with emotional intelligence, personality mods, and LLM integration. It features a React frontend with a FastAPI Python backend, supporting multiple API providers.

## Features

- AI companion with 6 personality mods (Friendly, Tsundere, Senpai, Yandere, Dere Dere, Emo)
- Gender mode toggle (Girlfriend / Boyfriend)
- Multiple LLM providers: Groq, OpenRouter, OpenCode Zen
- Thinking/reasoning mode for complex conversations
- Chat history persistence and context-aware responses
- User profiling system that learns from conversations
- Emotion system, affection/XP levels, achievements
- Dark/Light theme
- Voice and video call simulation
- Image sharing and voice message support

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js (for UI development)
- An API key from one of the supported providers

### Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd girlfriend
   ```

2. **Set up environment**
   ```bash
   cp example.env .env
   # Edit .env with your API keys
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**
   ```bash
   python app.py
   ```

5. **Open in browser** at http://localhost:8000

## Detailed Setup Guides

### Android (Termux)

```bash
pkg update && pkg upgrade -y
pkg install python git -y
git clone <repo-url>
cd girlfriend
pip install -r requirements.txt
cp example.env .env
nano .env  # Add your API keys
python app.py
```

### Linux (Ubuntu/Debian)

```bash
sudo apt update && sudo apt install python3 python3-pip git -y
git clone <repo-url>
cd girlfriend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp example.env .env
nano .env  # Configure API keys
python app.py
```

### Windows

1. Install Python 3.9+ from python.org
2. Open PowerShell or CMD:
```powershell
git clone <repo-url>
cd girlfriend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy example.env .env
notepad .env  # Configure API keys
python app.py
```

### Docker

```bash
docker build -t xiaowei .
docker run -p 8000:8000 --env-file .env xiaowei
```

Or using docker-compose:
```bash
docker-compose up --build
```

### Render (Cloud Deployment)

1. Push the project to a GitHub repository
2. On Render dashboard:
   - Create a new **Web Service**
   - Connect your GitHub repo
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python app.py`
   - Add environment variables from `.env`
   - Set `HOST=0.0.0.0` and `PORT=10000`

### Microsoft Azure

1. Create a Web App for Containers or App Service
2. Configure:
   - **Runtime Stack**: Python 3.9+
   - **Startup Command**: `python app.py`
   - Add Application Settings matching `.env` variables

### LAN Access (Android / Same Network)

Access Xiao Wei from any device on your local WiFi network:

1. **Find your host IP**
   ```bash
   # Linux / macOS
   ip addr show | grep inet
   # or
   hostname -I

   # Windows (PowerShell)
   ipconfig | findstr IPv4
   ```

2. **Start the server** (already binds to `0.0.0.0`)
   ```bash
   python app.py
   ```

3. **Connect from Android / other device**
   Open a browser on your Android device (connected to the same WiFi) and go to:
   ```
   http://<host-ip>:8000
   ```
   Example: `http://192.168.1.42:8000`

4. **Set Backend URL** (optional)
   If the frontend doesn't auto-detect, open Settings → Backend and set:
   ```
   http://<host-ip>:8000
   ```

**Note:** If running locally on Android via Termux, the server already listens on `0.0.0.0`, so any device on the same network can connect using the Android device's IP address.

**Firewall:** Ensure port 8000 is open on the host machine. On Linux:
```bash
sudo ufw allow 8000
```
On Windows, allow the port in Windows Defender Firewall when prompted.

## API Providers

### Groq (Fast Inference)
Get a free API key at https://console.groq.com/keys
Set `GROQ_API_KEY` in `.env`

### OpenRouter (Multi-Model Gateway)
Get an API key at https://openrouter.ai/keys
Set `OPENROUTER_API_KEY` in `.env`
Free models available including DeepSeek R1

### OpenCode Zen (Free Models with Thinking)
Get an API key at https://opencode.ai/zen
Set `OPENCODE_ZEN_API_KEY` in `.env`
Free models: deepseek-v4-flash-free, mimo-v2.5-free, nemotron-3-ultra-free
Supports thinking/reasoning mode for complex conversations

## Architecture

```
├── app.py          # FastAPI backend server
├── brain.py        # AI brain: intent detection, responses, profiling
├── script.jsx      # React frontend source
├── script.js       # Compiled React bundle
├── style.css       # Custom styles and design tokens
├── index.html      # Entry point
├── example.env     # Environment configuration template
├── Dockerfile      # Docker deployment
└── docker-compose.yml  # Docker orchestration
```

## Configuration

Configure via the UI settings panel or directly in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 8000 |
| HOST | Server host | 0.0.0.0 |
| API_PROVIDER | Default LLM provider | opencode_zen |
| GROQ_API_KEY | Groq API key | - |
| GROQ_MODEL | Groq model | mixtral-8x7b-32768 |
| OPENROUTER_API_KEY | OpenRouter API key | - |
| OPENROUTER_MODEL | OpenRouter model | deepseek/deepseek-r1:free |
| OPENCODE_ZEN_API_KEY | OpenCode Zen API key | - |
| OPENCODE_ZEN_MODEL | Zen model | deepseek-v4-flash-free |

## License

MIT License — see [LICENSE](LICENSE)
