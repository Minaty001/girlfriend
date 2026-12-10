#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# Sofia — Termux & Linux Helper Script
# ─────────────────────────────────────────────────────────────
# Usage:
#   bash termux.sh          Interactive menu
#   bash termux.sh start    Start the server (foreground)
#   bash termux.sh bg       Start in background (nohup)
#   bash termux.sh stop     Stop background server
#   bash termux.sh logs     Tail server logs
#   bash termux.sh install  Install/update dependencies
#   bash termux.sh test     Run diagnostics & API health check
# ─────────────────────────────────────────────────────────────

set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_FILE="$APP_DIR/sofia.log"
PID_FILE="$APP_DIR/sofia.pid"
PORT="${PORT:-8000}"

# Detect best Python binary
if command -v python3 >/dev/null 2>&1; then
    PY_BIN="python3"
elif command -v python >/dev/null 2>&1; then
    PY_BIN="python"
else
    echo "❌ Python not found. Install via: pkg install python"
    exit 1
fi

is_termux_native() {
    [ -d "/data/data/com.termux/files/usr" ] && command -v pkg >/dev/null 2>&1 && [ ! -f "/etc/debian_version" ]
}

ensure_deps() {
    echo "📦 Checking Python dependencies ($PY_BIN)..."
    if is_termux_native; then
        echo "📱 Detected native Android Termux — installing compiled packages via pkg where available..."
        pkg install -y python-numpy python-pillow rust >/dev/null 2>&1 || true
    fi
    "$PY_BIN" -m pip install -r "$APP_DIR/requirements.txt" --quiet 2>/dev/null || \
        echo "⚠️  pip install skipped/partial (using system-installed Python packages)"
    if [ ! -f "$APP_DIR/.env" ] && [ -f "$APP_DIR/example.env" ]; then
        cp "$APP_DIR/example.env" "$APP_DIR/.env"
        echo "📝 Created .env from example.env (Pollinations free keyless provider enabled by default)"
    fi
    echo "✅ Dependencies ready"
}

run_diagnostics() {
    cd "$APP_DIR"
    echo "🔍 Running Sofia Termux diagnostics..."
    "$PY_BIN" -m py_compile app.py brain.py
    "$PY_BIN" -c "from brain import Brain, firewall_check, default_state, MODS, R, ACHIEVEMENTS, EMOS; from app import app; print('✅ All modules imported cleanly')"
}

start_foreground() {
    echo "🧠 Sofia AI Companion — starting on port $PORT"
    echo "   Open http://localhost:$PORT in your browser"
    echo "   Press Ctrl+C to stop"
    echo ""
    cd "$APP_DIR"
    "$PY_BIN" app.py
}

start_background() {
    cd "$APP_DIR"
    nohup "$PY_BIN" app.py > "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"
    echo "✅ Sofia started in background (PID: $!)"
    echo "   Logs: $LOG_FILE"
    echo "   Stop: bash termux.sh stop"
    HOST_VAL="${HOST:-127.0.0.1}"
    if [ "$HOST_VAL" = "0.0.0.0" ]; then
        IP=$(ifconfig wlan0 2>/dev/null | grep 'inet ' | awk '{print $2}')
        if [ -n "$IP" ]; then
            echo "   LAN: http://$IP:$PORT (set APP_AUTH_TOKEN in .env for LAN auth)"
        fi
    fi
    echo "   Local: http://localhost:$PORT"
}

stop_background() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        kill "$PID" 2>/dev/null && echo "✅ Stopped (PID: $PID)" || echo "⚠️  Process $PID not found"
        rm -f "$PID_FILE"
    else
        PID=$(pgrep -f "app.py" | head -1)
        if [ -n "$PID" ]; then
            kill "$PID" 2>/dev/null && echo "✅ Stopped (PID: $PID)" || echo "⚠️  Could not stop"
        else
            echo "ℹ️  No running server found"
        fi
    fi
}

tail_logs() {
    if [ -f "$LOG_FILE" ]; then
        tail -f "$LOG_FILE"
    else
        echo "⚠️  No log file found. Start the server first."
        exit 1
    fi
}

case "${1:-menu}" in
    start)   ensure_deps; start_foreground ;;
    bg)      ensure_deps; start_background ;;
    stop)    stop_background ;;
    logs)    tail_logs ;;
    install) ensure_deps ;;
    test)    run_diagnostics ;;
    menu|*)
        echo ""
        echo "  💖 Sofia AI Companion — Termux Helper"
        echo "  ─────────────────────────────────────"
        echo "  1) Start (foreground)"
        echo "  2) Start (background)"
        echo "  3) Stop background server"
        echo "  4) View logs"
        echo "  5) Install/update deps"
        echo "  6) Run diagnostics"
        echo "  7) Exit"
        echo ""
        read -rp "  Choose [1-7]: " choice
        case $choice in
            1) ensure_deps; start_foreground ;;
            2) ensure_deps; start_background ;;
            3) stop_background ;;
            4) tail_logs ;;
            5) ensure_deps ;;
            6) run_diagnostics ;;
            7) exit 0 ;;
            *) echo "Invalid choice"; exit 1 ;;
        esac
        ;;
esac
