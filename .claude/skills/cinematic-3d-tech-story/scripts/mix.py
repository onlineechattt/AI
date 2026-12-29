"""Mix natural-speed voice with an original stereo score keyed to scene starts."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE=48000


def sound_bed(file,duration,marks):
    count=math.ceil(duration*RATE)
    master=np.zeros((count,2),dtype=np.float32)

    def note(at,length,pitch,level,pan,attack=.16,decay=1.15,partials=0):
        start=round(at*RATE)
        n=min(count-start,round(length*RATE))
        if n<=0:
            return
        t=np.arange(n)/RATE
        wavelet=np.sin(t*pitch*2*np.pi)+partials*np.sin(t*pitch*4*np.pi)
        env=np.minimum(t/attack,1)*np.exp(-decay*t)*np.minimum(np.maximum(length-t,0)*8,1)
        signal=level*wavelet*env
        master[start:start+n,0]+=signal*np.sqrt(1-pan)
        master[start:start+n,1]+=signal*np.sqrt(pan)

    chord_bank=((55,82.41,130.81,164.81),(49,73.42,123.47,146.83),
                (46.25,69.30,110.0,138.59),(51.91,77.78,123.47,155.56),
                (55,82.41,138.59,164.81))
    for beat in range(math.ceil(duration/1.42)):
        at=beat*1.42
        chapter=sum(c<=at for c in marks)-1
        chord=chord_bank[chapter%len(chord_bank)]
        note(at,3.3,chord[0],.096,.5,.28,.66,.17)
        for i in range(1,4):
            note(at+.14*i,2.9,chord[i],.024,.22+.18*i,.42,.67,.08)
        if chapter>=2 and beat%2==0:
            note(at+.35,.8,chord[3]*4,.027,.75,.022,5,.22)
    for index,cue in enumerate(marks[1:]):
        note(cue,.62,196+index*31,.063,.70,.016,6,.18)
        note(cue+.135,.58,393+index*48,.043,.28,.018,6,.19)
    if marks:
        for i,hz in enumerate((587.33,739.99,880.0)):
            note(duration-1.55+.22*i,.67,hz,.044,.54,.04,4,.12)
    fade=min(1*RATE,count)
    master[-fade:]*=np.linspace(1,0,fade)[:,None]
    pcm=(np.clip(master,-.995,.995)*32767).astype("<i2")
    with wave.open(str(file),"wb") as wav:
        wav.setparams((2,2,RATE,0,"NONE","not compressed"))
        wav.writeframes(pcm.tobytes())


def run():
    parser=argparse.ArgumentParser()
    for arg in ("picture","voice","marks","output"):
        parser.add_argument(arg,type=Path)
    args=parser.parse_args()
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
                                           "-of","csv=p=0",str(args.picture)],text=True))
    marks=json.loads(args.marks.read_text())
    args.output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="scene-mix-",dir=args.output.parent) as temp:
        music=Path(temp)/"score.wav"
        video=Path(temp)/"mix.mp4"
        sound_bed(music,duration,marks)
        subprocess.run(["ffmpeg","-v","error","-i",str(args.picture),"-i",str(args.voice),"-i",str(music),
                        "-filter_complex","[1:a]aformat=channel_layouts=stereo,volume=1.08[voice];"
                        "[2:a]volume=0.62[bed];[bed][voice]amix=inputs=2:normalize=0:duration=first,"
                        "alimiter=limit=0.92:latency=1[a]",
                        "-map","0:v:0","-map","[a]","-c:v","copy","-c:a","aac","-b:a","224k",
                        "-t",str(duration),"-movflags","+faststart",str(video)],check=True)
        video.replace(args.output)


if __name__=="__main__":
    run()
