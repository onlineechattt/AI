#!/bin/sh
# Rebuild ลิฟต์ชั้น 13 EP.1 ชั้นที่ไม่มีอยู่จริง from source: sh build.sh
# Needs the Lemo-Opuscar library (MIT tools) at $LIB, Node 20+, ffmpeg 7+. On a machine without a GPU: LEMO_ANGLE=swiftshader
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
SIZE=1080x1920; FPS=30
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/events.mjs "$HERE" --size $SIZE                                   # 1. page timeline → events.json
"$LIB/.venv/bin/python" "$HERE/mix.py"                                              # 2. all sound → out/mix.wav
node core/render/video.mjs "$HERE" --size $SIZE --fps $FPS --workers ${WORKERS:-3} --out "$HERE/out/video.mp4"   # 3. picture
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" $FPS 0   # 4. mux, −14 LUFS, no extra grain (the CCTV noise is in the picture)
ffmpeg -y -loglevel error -i "$HERE/out/master.mp4" -c:v libx264 -preset slow -crf 28 -tune grain -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/lift-ep01.mp4"   # 5. smaller delivery file
"$LIB/.venv/bin/python" -c "import json;E=json.load(open('$HERE/events.json'));json.dump([{'t0':e['t'],'t1':e['t1'],'text':e['text']} for e in E['ev'] if e['type']=='cap'],open('$HERE/out/cues.json','w'),ensure_ascii=False)"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_th.srt"   # captions are burned in; this .srt is for upload
ffmpeg -loglevel error -y -ss 31.5 -i "$HERE/out/master.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
