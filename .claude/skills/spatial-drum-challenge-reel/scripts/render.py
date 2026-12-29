"""Nine spatial stereo drum sources with a synchronized overhead view."""
import math
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from PIL import ImageDraw

from reelkit import RATE, dot, encode, format_cli, layout, text, write_wav

INK, ACCENT = "#f0edff","#ad9aff"
COLORS=("#f9bb88","#ef91ac","#c0a8fc","#94b5fa","#80ded9","#b3e79a",
        "#f0db85","#ed9f8a","#caaefd")
ANGLES=[math.radians(v) for v in (0,-50,50,-90,90,-137,137,-171,171)]
START, INTERVAL, DUR = .60, 1.15, 15.5


def drum_events():
    events=[]
    for i in range(9):
        start=START+i*INTERVAL
        events.append((start,i,.82))
        for beat in np.arange(start+1.7+(i%3)*.19, DUR-.72,1.68+(i%3)*.14):
            events.append((float(beat),i,.38))
    return sorted(events)


def audio_track(path, events, source):
    pcm=subprocess.check_output(["ffmpeg","-v","error","-i",str(source),"-ar",str(RATE),
                                 "-ac","1","-f","f32le","-"])
    original=np.frombuffer(pcm,dtype="<f4")[:RATE]
    if len(original)<RATE//4:
        raise ValueError("Drum sample is too short")
    above=np.flatnonzero(np.abs(original)>.018)
    if not above.size:
        raise ValueError("Drum sample is silent")
    original=original[max(0,int(above[0])-24):].copy()
    original[-RATE//10:] *= np.linspace(1,0,RATE//10)
    signals=[]
    for i,angle in enumerate(ANGLES):
        ratio=(.68+.065*i)
        positions=np.arange(0,len(original)-1,ratio)
        tone=np.interp(positions,np.arange(len(original)),original)
        pan=math.sin(angle)
        rear=max(0,-math.cos(angle))
        spectrum=np.fft.rfft(tone)
        freqs=np.fft.rfftfreq(len(tone),1/RATE)
        for channel,sign in enumerate((-1,1)):
            far=max(0,-pan*sign)
            delay=round(RATE*.00059*far)
            cutoff=9000/(1+1.8*rear+2.4*far)
            filtered=np.fft.irfft(spectrum/(1+(freqs/cutoff)**2),n=len(tone))
            gain=math.sqrt(.50+.42*pan*sign)*(1-.27*rear)
            signals.append((delay,filtered*gain))
    mix=np.zeros((round(DUR*RATE),2))
    for at,index,volume in events:
        for channel in range(2):
            delay,signal=signals[2*index+channel]
            offset=round(at*RATE)+delay
            num=min(len(signal),len(mix)-offset)
            mix[offset:offset+num,channel]+=signal[:num]*volume
    peak=max(float(np.max(abs(mix))),.01)
    write_wav(path,mix*(.86/peak))


def main():
    parser=format_cli("กลองเก้าตำแหน่งรอบศีรษะ")
    parser.add_argument("--sample", type=Path, default=Path(__file__).resolve().parents[1]/"assets"/"floor-tom.flac")
    args=parser.parse_args()
    events=drum_events()
    base=layout("#1c142f","#241b40",INK,ACCENT,"ทดลองฟังด้วยหูฟัง",
                "กลองรอบศีรษะ","เสียงเก้าตำแหน่ง ค่อย ๆ ดังเพิ่มทีละจุด",args.handle)
    d=ImageDraw.Draw(base)
    cx,cy=540,938
    for radius in [137,218,305,365]:
        dot(d,cx,cy,radius,None,"#51416d",2)
    d.line((143,cy,937,cy),fill="#3d3156",width=2)
    d.line((cx,540,cx,1340),fill="#3d3156",width=2)
    text(base,"ด้านหน้า",cx,469,38,INK,True,"center")
    text(base,"ด้านหลัง",cx,1360,38,INK,True,"center")
    text(base,"ซ้าย",105,911,31,INK,False)
    text(base,"ขวา",982,911,31,INK,False,"right")
    d.ellipse((469,859,611,1013),fill="#695283",outline="#d1bef5",width=4)
    d.polygon([(529,867),(540,840),(551,867)],fill="#d1bef5")
    d.arc((450,842,630,1022),192,348,fill="#e9dcff",width=10)
    for x in [446,608]:
        d.rounded_rectangle((x,924,x+26,987),radius=10,fill=ACCENT)
    coords=[]
    for i, angle in enumerate(ANGLES):
        radius=294 if i!=7 and i!=8 else 352
        coords.append((cx+radius*math.sin(angle),cy-radius*math.cos(angle)))

    def frame(t):
        image=base.copy()
        d=ImageDraw.Draw(image)
        entered=0
        for i,(x,y) in enumerate(coords):
            active=t>=START+i*INTERVAL
            entered+=active
            age=min((t-at for at,n,_ in events if n==i and at<=t),default=1)
            if age<.40:
                dot(d,x,y,37+age*94,None,COLORS[i], max(2,int(6-age*9)))
            dot(d,x,y,34,COLORS[i] if active else "#413556", COLORS[i] if active else "#675180",3)
            text(image,str(i+1),x,y-24,33,"#23182d" if active else INK,True,"center")
        text(image,f"ได้ยินแล้ว {entered} / 9 ตำแหน่ง",540,1515,49,ACCENT,True,"center")
        text(image,"ลองฟังว่าจุดไหนดังจากซ้ายหรือขวา",540,1581,34,INK,False,"center")
        return image

    with tempfile.TemporaryDirectory() as folder:
        wav=Path(folder)/"spatial.wav"
        audio_track(wav,events,args.sample)
        encode(args.output,frame,DUR,wav)
    print(f"9 sources; {len(events)} synchronized drum hits")


if __name__ == "__main__":
    main()
