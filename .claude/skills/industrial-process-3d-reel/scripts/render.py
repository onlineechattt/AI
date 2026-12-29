"""Render original 9:16 teaching clips from verified scene starts and a single voice take."""
import argparse
from bisect import bisect_right
from functools import lru_cache
import json
import math
import os
from pathlib import Path
import random
import subprocess
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape

import numpy as np
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parent
FONT=ROOT/"fonts"
W,H,FPS=540,960,30
WHITE="#eff6fa"
GOLD="#ffc45c"
CYAN="#59ddce"
RED="#f58375"


def ease(x):
    x=max(0,min(1,x))
    return x*x*(3-2*x)


def rect(d,coords,r,fill,outline=None,width=1):
    d.rounded_rectangle(tuple(round(x) for x in coords),r,fill=fill,outline=outline,width=width)


def dot(d,x,y,r,fill,outline=None,width=1):
    d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=width)


@lru_cache(maxsize=256)
def glyph(txt,size,color,bold):
    dest=GLYPH_DIR/"label.png"
    subprocess.run(["pango-view","--no-display","--pixels","--background=transparent","--margin=3",
                    "--font",f"Noto Sans Thai {'Bold ' if bold else ''}{size}",
                    f"--foreground={color}","--markup","--text",escape(str(txt)),"--output",str(dest)],
                   stdout=subprocess.DEVNULL,check=True)
    with Image.open(dest) as loaded:
        rgba=loaded.convert("RGBA")
        return rgba.crop(rgba.getbbox())


def text(img,txt,x,y,size,color=WHITE,align="left",bold=True,limit=462):
    while (layer:=glyph(str(txt),size,color,bold)).width>limit:
        size-=1
    x-=layer.width*(.5 if align=="center" else 1 if align=="right" else 0)
    img.paste(layer,(round(x),round(y)),layer)


def caption(img,title,sub,y=752,hue=GOLD):
    d=ImageDraw.Draw(img)
    rect(d,(32,y,508,y+100),12,"#10191f","#33424b",1)
    d.line((45,y+15,45,y+85),fill=hue,width=4)
    text(img,title,63,y+15,26,limit=425)
    text(img,sub,63,y+60,19,hue,bold=False,limit=420)


@lru_cache(maxsize=8)
def background(theme):
    themes={"heat":((9,14,21),(37,41,48)), "math":((6,17,19),(16,39,34)),
            "micro":((8,17,37),(22,45,67))}
    floor,light=(np.array(c) for c in themes[theme])
    yy,xx=np.mgrid[0:H,0:W]
    amount=np.exp(-(((xx-.50*W)/(.54*W))**2+((yy-.45*H)/(.49*H))**2)*1.9)
    pix=(floor+(light-floor)*amount[...,None]).astype(np.uint8)
    img=Image.fromarray(pix)
    d=ImageDraw.Draw(img)
    grid={"heat":"#202b34","math":"#142b28","micro":"#20334a"}[theme]
    for x in range(22,W-15,22):
        for y in range(24,H-15,22):
            if (x+y)%3:
                dot(d,x,y,.8,grid)
    if theme=="heat":
        for x,hue in ((70,"#4a3627"),(450,"#4d3824")):
            d.line((x,193,x,700),fill=hue,width=2)
            d.line((x-3,217,x-3,680),fill="#302c27",width=2)
    return img


def frame(mode,scene,age,duration):
    import scenes
    img=background(mode).copy()
    d=ImageDraw.Draw(img)
    accent={"heat":GOLD,"math":CYAN,"micro":BLUEPRINT}[mode]
    label={"heat":"เส้นทางงานผลิต","math":"คิดเปอร์เซ็นต์ในใจ","micro":"อ่านสเกลงานช่าง"}[mode]
    text(img,label,36,54,18,accent)
    d.line((36,87,504,87),fill=accent,width=1)
    getattr(scenes,mode)(img,scene,age,duration)
    text(img,"",270,897,18,"#a2b2b7","center",False)
    return img


BLUEPRINT="#7fcbf2"


def sound(mode,stops):
    """Original musical bed with event cues generated in time with each visual beat."""
    sample_rate=48000
    total=stops[-1]
    bed=np.zeros((round(total*sample_rate),2),dtype=np.float32)
    rng=np.random.default_rng(31)

    def event(start,span,hz,level,noise=0,pan=.5):
        first=round(start*sample_rate)
        count=min(round(span*sample_rate),len(bed)-first)
        if count<=0:
            return
        t=np.arange(count)/sample_rate
        tone=np.sin(2*np.pi*(hz*t-(noise*.3*hz/span)*t*t))
        env=np.minimum(1,t/(.035 if noise<.3 else .009))*np.exp(-t/(span*.29))
        wave=env*level*(tone*(1-noise)+rng.normal(0,.6,count)*noise)
        bed[first:first+count,0]+=wave*math.sqrt(1-pan)
        bed[first:first+count,1]+=wave*math.sqrt(pan)

    pattern,beat={"heat":([82.41,123.47,110,164.81],.55),
                  "math":([261.63,329.63,392,440,392,329.63],.35),
                  "micro":([146.83,220,293.66,246.94,220],.44)}[mode]
    for i,when in enumerate(np.arange(.12,total,beat)):
        event(when,.51,pattern[i%len(pattern)],.035 if i%4==0 else .019)
        if i%2==0:
            event(when,.18,55,.025,.25)
    for scene,(a,b) in enumerate(zip(stops,stops[1:])):
        if mode=="heat":
            for step,hz in ((.08,98),(.36,215),(.68,345)):
                event(a+step*(b-a),.42,hz,.079,.45)
            if scene in (2,4):
                event(a+(.15 if scene==2 else .45)*(b-a),.31,162,.09,.81)
            if scene==3:
                for step,hz in ((.05,74),(.17,99),(.29,139),(.41,226)):
                    event(a+step*(b-a),.52,hz,.09,.65)
            if scene==6:
                for i in range(3):
                    event(a+(.39+i*.095)*(b-a),.24,465+i*130,.074,.19)
        elif mode=="math":
            for step,hz in ((.10,600),(.38,830),(.68,1150)):
                event(a+step*(b-a),.16,hz,.056,.30,.4+step*.25)
            if scene in (1,3):
                event(a+.20*(b-a),.17,465,.073,.46)
                event(a+.56*(b-a),.20,860,.070,.36)
        else:
            for step,hz in ((.11,440),(.41,675),(.73,1005)):
                event(a+step*(b-a),.19,hz,.071,.37)
            if scene==5:
                event(a+.14*(b-a),.20,750,.064,.37)
    fade=min(sample_rate, len(bed))
    bed[-fade:]*=np.linspace(1,0,fade)[:,None]
    return bed


def run(mode, voice, starts, output, preview):
    global GLYPH_DIR
    duration=float(subprocess.check_output([
        "ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(voice)
    ],text=True)) if not preview else 90
    if starts[0]!=0 or starts!=sorted(set(starts)) or duration<=starts[-1]:
        raise ValueError("Scene starts must be increasing, begin at zero, and precede the end of the voice take")
    end=math.ceil((duration+.68)*FPS)/FPS
    stops=[*starts,end]
    with TemporaryDirectory() as scratch:
        GLYPH_DIR=Path(scratch)
        config=GLYPH_DIR/"fonts.conf"
        config.write_text(f"<fontconfig><dir>{escape(str(FONT))}</dir><cachedir>{escape(scratch)}</cachedir></fontconfig>")
        os.environ["FONTCONFIG_FILE"]=str(config)
        if preview:
            strip=Image.new("RGB",(W//2*len(starts),H//2))
            for i in range(len(starts)):
                picture=frame(mode,i,5.4,10).resize((W//2,H//2),Image.Resampling.LANCZOS)
                strip.paste(picture,(i*W//2,0))
            strip.save(output)
            return
        bed=GLYPH_DIR/"mix.f32"
        sound(mode,stops).tofile(bed)
        cmd=["ffmpeg","-v","error","-y","-f","rawvideo","-pixel_format","rgb24","-video_size",f"{W}x{H}",
             "-framerate",str(FPS),"-i","pipe:0","-i",str(voice),"-f","f32le","-ar","48000","-ac","2","-i",str(bed),
             "-filter_complex","[1:a]apad[v];[v][2:a]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.86:level=0[a]",
             "-map","0:v","-map","[a]","-vf","scale=1080:1920:flags=lanczos,format=yuv420p","-c:v","libx264",
             "-preset","fast","-crf","20","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(end),str(output)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            for index in range(round(end*FPS)):
                t=index/FPS
                scene=bisect_right(starts,t)-1
                proc.stdin.write(frame(mode,scene,t-stops[scene],stops[scene+1]-stops[scene]).tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError("FFmpeg encode failed")


if __name__=="__main__":
    import sys
    sys.modules["render"]=sys.modules[__name__]
    parser=argparse.ArgumentParser()
    parser.add_argument("mode",choices=("heat",))
    parser.add_argument("--voice",type=Path)
    parser.add_argument("--timings",type=Path,default=ROOT/"timings.json")
    parser.add_argument("--output",type=Path,required=True)
    parser.add_argument("--preview",action="store_true")
    args=parser.parse_args()
    timings=json.loads(args.timings.read_text())[args.mode]
    run(args.mode,args.voice or ROOT/f"{args.mode}-voice.mp3",timings,args.output,args.preview)
