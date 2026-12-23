#!/bin/sh
# Run with sh in Git Bash, Linux or macOS, from any working directory.
set -eu
HERE=$(CDPATH='' cd "$(dirname "$0")" && pwd)
LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
OUT=${OUT:-$HERE/../build}
if [ ! -f "$LIB/core/render/video.mjs" ]; then
  echo "Lemo-Opuscar was not found. See README.md, or set LEMO_OPUSCAR_HOME." >&2
  exit 1
fi
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
cd "$LIB"
LIB=$(pwd)
PY=.venv/bin/python
if [ -f .venv/Scripts/python.exe ]; then PY=.venv/Scripts/python.exe; fi
if [ ! -x "$PY" ]; then
  echo "Run sh plugin/skills/lemo-opuscar/scripts/setup.sh deps from the Lemo-Opuscar root first." >&2
  exit 1
fi
export PYTHONUTF8=1
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$OUT/events.json"
node core/render/video.mjs "$HERE" --fps 30 --workers "${WORKERS:-3}" --size 1080x1920 --out "$OUT/video.mp4"
"$PY" "$HERE/mix.py" "$LIB" "$OUT/events.json" "$OUT/mix.wav"
sh core/render/mux.sh "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/whatif-zombie.mp4" 30 0
echo "Film saved to $OUT/whatif-zombie.mp4"
