#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8787}"
APP_URL="http://${HOST}:${PORT}"

DIST_DIR="$ROOT_DIR/dist"
QR_PATH="$DIST_DIR/qr.png"
URL_PATH="$DIST_DIR/cloudflare-url.txt"

LOG_DIR="${TMPDIR:-/tmp}/anima-cloudflare-tunnel"
SERVER_LOG="$LOG_DIR/server.log"
TUNNEL_LOG="$LOG_DIR/cloudflared.log"

SERVER_PID=""
TUNNEL_PID=""
STARTED_SERVER=0
CLEANED_UP=0

cleanup() {
  if [ "$CLEANED_UP" = "1" ]; then
    return
  fi

  CLEANED_UP=1
  echo
  echo "[anima] Stopping tunnel..."

  if [ -n "$TUNNEL_PID" ] && kill -0 "$TUNNEL_PID" 2>/dev/null; then
    kill "$TUNNEL_PID" 2>/dev/null || true
    wait "$TUNNEL_PID" 2>/dev/null || true
  fi

  if [ "$STARTED_SERVER" = "1" ] && [ -n "$SERVER_PID" ] && kill -0 "$SERVER_PID" 2>/dev/null; then
    echo "[anima] Stopping app server..."
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
  fi
}

fail() {
  echo "[anima] Error: $*" >&2
  exit 1
}

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    fail "Required command not found: $1"
  fi
}

wait_for_health() {
  local attempt

  for attempt in $(seq 1 30); do
    if curl -fsS "$APP_URL/health" >/dev/null 2>&1; then
      return 0
    fi

    if [ -n "$SERVER_PID" ] && ! kill -0 "$SERVER_PID" 2>/dev/null; then
      echo "[anima] Server log:"
      tail -80 "$SERVER_LOG" 2>/dev/null || true
      fail "App server stopped before becoming healthy."
    fi

    sleep 1
  done

  echo "[anima] Server log:"
  tail -80 "$SERVER_LOG" 2>/dev/null || true
  fail "App server did not become healthy at $APP_URL."
}

trap cleanup INT TERM EXIT

require_command node
require_command npm
require_command curl
require_command cloudflared
require_command qrencode

mkdir -p "$LOG_DIR"

if [ ! -d "$ROOT_DIR/node_modules" ]; then
  echo "[anima] Installing root dependencies..."
  npm install
fi

if [ ! -d "$ROOT_DIR/server/node_modules" ]; then
  echo "[anima] Installing server dependencies..."
  npm --prefix "$ROOT_DIR/server" install
fi

echo "[anima] Building frontend..."
npm run build

mkdir -p "$DIST_DIR"

if curl -fsS "$APP_URL/health" >/dev/null 2>&1; then
  echo "[anima] Reusing existing app server at $APP_URL"
else
  echo "[anima] Starting app server at $APP_URL"
  : > "$SERVER_LOG"
  env HOST="$HOST" PORT="$PORT" node "$ROOT_DIR/server/index.js" > "$SERVER_LOG" 2>&1 &
  SERVER_PID="$!"
  STARTED_SERVER=1
  wait_for_health
fi

echo "[anima] Starting Cloudflare tunnel..."
: > "$TUNNEL_LOG"
cloudflared tunnel --url "$APP_URL" --no-autoupdate > "$TUNNEL_LOG" 2>&1 &
TUNNEL_PID="$!"

TUNNEL_URL=""
for _ in $(seq 1 60); do
  if ! kill -0 "$TUNNEL_PID" 2>/dev/null; then
    echo "[anima] Cloudflare log:"
    tail -120 "$TUNNEL_LOG" 2>/dev/null || true
    fail "Cloudflare tunnel stopped before producing a URL."
  fi

  TUNNEL_URL="$(grep -Eo 'https://[-a-zA-Z0-9]+\.trycloudflare\.com' "$TUNNEL_LOG" | tail -n 1 || true)"
  if [ -n "$TUNNEL_URL" ]; then
    break
  fi

  sleep 1
done

if [ -z "$TUNNEL_URL" ]; then
  echo "[anima] Cloudflare log:"
  tail -120 "$TUNNEL_LOG" 2>/dev/null || true
  fail "Could not read Cloudflare tunnel URL."
fi

printf '%s\n' "$TUNNEL_URL" > "$URL_PATH"
qrencode -o "$QR_PATH" -s "${QR_SCALE:-10}" -m "${QR_MARGIN:-2}" "$TUNNEL_URL"

echo
echo "[anima] Cloudflare tunnel ready:"
echo "$TUNNEL_URL"
echo
echo "[anima] QR code: $QR_PATH"
echo "[anima] URL file: $URL_PATH"
echo
echo "[anima] Keep this terminal open. Press Ctrl+C to stop the tunnel."

wait "$TUNNEL_PID" || true
