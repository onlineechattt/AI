set -eo pipefail
for i in "$@";do
d=0$i
python3 audio.py "$i"
node main.cjs "$i" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgba -s 720x1280 -r 24 -i - -i "$d/voice.wav" -i "$d/bg.wav" -filter_complex '[1:a]loudnorm=I=-15:TP=-2:LRA=10,aresample=48000[v];[2:a]volume=-16dB[m];[v][m]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.94:level=false[a]' -map 0:v -map '[a]' -c:v libx264 -threads 4 -pix_fmt yuv420p -preset veryfast -crf 17 -c:a aac -b:a 144k -movflags +faststart "$d.mp4"
done
