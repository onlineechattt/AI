#!/bin/bash
# build mp4: ./make_video.sh youtube|tiktok
set -e
cd "$(dirname "$0")"
F=$1; if [ "$F" = youtube ]; then S=1920x1080; UP=3840:2160; else S=1080x1920; UP=2160:3840; fi
T=/tmp/claude-0/s/653399381486/scratchpad/vid_$F; rm -rf $T; mkdir -p $T
D=(5 5 6 7 7 8 8 8 8 8 10 8 8 8 8 8 8 8 8 10 10 8)
: > $T/list.txt
for i in $(seq 1 22); do n=$(printf %02d $i); d=${D[$((i-1))]}; fr=$((d*30))
  z="1+0.06*on/$fr"; [ $((i%2)) -eq 0 ] && z="1.06-0.06*on/$fr"
  extra=""; [ $i -eq 7 ] && extra=",fade=in:st=0:d=0.6:color=white,fade=out:st=$((d-1)).4:d=0.6:color=white"
  ffmpeg -loglevel error -y -i frames/$F/sub/sc$n.png -vf "scale=$UP,zoompan=z='$z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$fr:s=$S:fps=30$extra,format=yuv420p" -frames:v $fr -c:v libx264 -preset veryfast -crf 18 $T/c$n.mp4
  echo "file '$T/c$n.mp4'" >> $T/list.txt
done
ffmpeg -loglevel error -y -f concat -safe 0 -i $T/list.txt -i audio/final_172s.wav -vf "fade=in:st=0:d=0.8,fade=out:st=170.5:d=1.5" -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -t 172 -movflags +faststart video/pha-hom_${F}.mp4
echo built video/pha-hom_${F}.mp4
