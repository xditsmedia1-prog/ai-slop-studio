#!/usr/bin/env bash
# Universal one-command macOS/Linux installer for Anti-Slop Studio.
# Usage:
#   ./setup.sh
#   ./setup.sh --with-tts --with-whisper-model --with-dev
#   ./setup.sh --all
set -euo pipefail

cd "$(dirname "$0")"

WITH_DEV=0
WITH_TTS=0
WITH_GPU=0
WITH_WHISPER_MODEL=0

for arg in "$@"; do
  case "$arg" in
    --with-dev) WITH_DEV=1 ;;
    --with-tts) WITH_TTS=1 ;;
    --with-gpu) WITH_GPU=1 ;;
    --with-whisper-model) WITH_WHISPER_MODEL=1 ;;
    --all) WITH_DEV=1; WITH_TTS=1; WITH_WHISPER_MODEL=1 ;;
    -h|--help)
      echo "Usage: ./setup.sh [--with-dev] [--with-tts] [--with-gpu] [--with-whisper-model] [--all]"
      exit 0
      ;;
    *) echo "Unknown flag: $arg" >&2; exit 2 ;;
  esac
done

echo "=== Anti-Slop Studio Setup (POSIX) ==="

# 1. Detect Python >= 3.10
PY_BIN=""
for cand in python3.14 python3.13 python3.12 python3.11 python3.10 python3 python; do
  if command -v "$cand" >/dev/null 2>&1; then
    if "$cand" -c "import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)" 2>/dev/null; then
      PY_BIN="$cand"
      break
    fi
  fi
done
if [ -z "$PY_BIN" ]; then
  echo "ERROR: Python 3.10+ not found. Install via Homebrew (brew install python@3.12) or apt (sudo apt install python3 python3-venv)." >&2
  exit 1
fi
echo "[OK] Found Python: $("$PY_BIN" --version)"

# 2. Create .venv if missing
if [ ! -x ".venv/bin/python" ]; then
  echo "[..] Creating Python virtual environment (.venv)..."
  "$PY_BIN" -m venv .venv
fi
VENV_PY=".venv/bin/python"

"$VENV_PY" -m pip install --upgrade pip
"$VENV_PY" -m pip install -r requirements-core.txt

[ "$WITH_DEV" -eq 1 ] && "$VENV_PY" -m pip install -r requirements-dev.txt
[ "$WITH_TTS" -eq 1 ] && "$VENV_PY" -m pip install -r requirements-tts.txt
[ "$WITH_GPU" -eq 1 ] && "$VENV_PY" -m pip install -r requirements-gpu.txt
if [ "$WITH_WHISPER_MODEL" -eq 1 ]; then
  "$VENV_PY" -c "from faster_whisper import WhisperModel; WhisperModel('base.en', device='cpu', compute_type='int8'); print('Cached base.en')"
fi

# 3. Copy .env.example -> .env once
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp ".env.example" ".env"
  echo "[OK] Created local .env from .env.example."
fi

# 4. Install Remotion deps & build offline Studio UI
if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js 20+ not found. Install via brew install node or https://nodejs.org." >&2
  exit 1
fi
(cd remotion-engine && npm ci && npm run build:ui)

# 5. Check FFmpeg / FFprobe
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  echo "WARN: FFmpeg/FFprobe missing. Install via: brew install ffmpeg (macOS) or sudo apt install ffmpeg (Linux)." >&2
fi

# 6. Run Doctor healthcheck
"$VENV_PY" -m pipeline.doctor --probe-ollama || true
echo "Setup complete! Launch workbench: .venv/bin/python studio_server.py"
