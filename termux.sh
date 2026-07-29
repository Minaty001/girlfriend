#!/data/data/com.termux/files/usr/bin/bash
# ─────────────────────────────────────────────────────────────
# Xiao Wei — Termux Helper Script
# ─────────────────────────────────────────────────────────────
# Usage:
#   bash termux.sh          Interactive menu
#   bash termux.sh start    Start the server (foreground)
#   bash termux.sh bg       Start in background (nohup)
#   bash termux.sh stop     Stop background server
#   bash termux.sh logs     Tail server logs
#   bash termux.sh install  Install/update dependencies
# ─────────────────────────────────────────────────────────────

set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
LOG_FILE="$APP_DIR/xiaowei.log"
PID_FILE="$APP_DIR/xiaowei.pid"
PORT="${PORT:-8000}"

ensure_deps() {
    echo "📦 Installing/updating Python dependencies..."
    pip install -r "$APP_DIR/requirements.txt" --quiet
    echo "✅ Dependencies ready"
}

start_foreground() {
    echo "🧠 Xiao Wei AI Companion — starting on port $PORT"
    echo "   Open http://localhost:$PORT in your browser"
    echo "   Press Ctrl+C to stop"
    echo ""
    cd "$APP_DIR"
    python app.py
}

start_background() {
    cd "$APP_DIR"
    nohup python app.py > "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"
    echo "✅ Xiao Wei started in background (PID: $!)"
    echo "   Logs: $LOG_FILE"
    echo "   Stop: bash termux.sh stop"
    IP=$(ifconfig wlan0 2>/dev/null | grep 'inet ' | awk '{print $2}')
    if [ -n "$IP" ]; then
        echo "   LAN: http://$IP:$PORT"
    fi
    echo "   Local: http://localhost:$PORT"
}

stop_background() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        kill "$PID" 2>/dev/null && echo "✅ Stopped (PID: $PID)" || echo "⚠️  Process $PID not found"
        rm -f "$PID_FILE"
    else
        # Try pkill as fallback
        PID=$(pgrep -f "python app.py" | head -1)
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

# ─── CLI Dispatch ─────────────────────────────────────────
case "${1:-menu}" in
    start)  ensure_deps; start_foreground ;;
    bg)     ensure_deps; start_background ;;
    stop)   stop_background ;;
    logs)   tail_logs ;;
    install) ensure_deps ;;
    menu|*)
        echo ""
        echo "  💖 Xiao Wei AI Companion — Termux Helper"
        echo "  ─────────────────────────────────────"
        echo "  1) Start (foreground)"
        echo "  2) Start (background)"
        echo "  3) Stop background server"
        echo "  4) View logs"
        echo "  5) Install/update deps"
        echo "  6) Exit"
        echo ""
        read -rp "  Choose [1-6]: " choice
        case $choice in
            1) ensure_deps; start_foreground ;;
            2) ensure_deps; start_background ;;
            3) stop_background ;;
            4) tail_logs ;;
            5) ensure_deps ;;
            6) exit 0 ;;
            *) echo "Invalid choice"; exit 1 ;;
        esac
        ;;
esac
