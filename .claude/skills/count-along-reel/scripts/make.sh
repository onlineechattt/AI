set -eo pipefail
node render.cjs | ffmpeg -nostdin -loglevel error -y -f rawvideo -pixel_format rgba -video_size 810x1440 -framerate 30 -i - -i track.wav -af loudnorm=I=-16:TP=-2:LRA=9 -ar 48000 -c:a aac -b:a 160k -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -movflags +faststart Count-Along.mp4
