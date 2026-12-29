"""One still bird among animated pencil sketches."""
import math
from pathlib import Path
import random
import secrets
import tempfile

from PIL import ImageDraw

from reelkit import cue_track, dot, encode, format_cli, layout, text

PAPER, INK, ACCENT, PANEL = "#e6dec9", "#2f3940", "#11695e", "#f4ebd5"
COLUMNS, ROWS = 5, 7
REVEAL, END = 8.4, 11.6


def bird(d,x,y,flap):
    c, shadow = "#39434a","#85877a"
    d.polygon([(x-38,y+5),(x-6,y-21),(x+19,y-14),(x+33,y-22),
               (x+38,y-10),(x+24,y+14),(x-13,y+15),(x-30,y+21)],
              fill="#b8b4a5",outline=c,width=2)
    d.polygon([(x-30,y+8),(x-51,y+12),(x-42,y+1)],fill=c)
    d.polygon([(x+36,y-18),(x+50,y-15),(x+37,y-11)],fill=c)
    dot(d,x+31,y-17,2.8,c)
    tips = [(x-36,y-flap),(x-13,y-flap*.82),(x+7,y-7)]
    wing=[(x+5,y-9),*tips,(x-18,y+8)]
    d.polygon(wing,fill="#c5bcaa",outline=c,width=2)
    for i in range(5):
        d.line((x-24+i*5,y-flap*.80+i*.8,x-16+i*5,y+3-i*.9),fill=shadow,width=1)
    d.line((x-4,y+13,x-8,y+23,x-1,y+24),fill=c,width=2)


def main():
    args=format_cli("หานกที่อยู่นิ่ง",seed=True).parse_args()
    seed = args.seed if args.seed is not None else secrets.randbits(64)
    rng=random.Random(seed)
    answer=rng.randrange(COLUMNS*ROWS)
    phases=[rng.uniform(0,math.tau) for _ in range(COLUMNS*ROWS)]
    name=f"{chr(65+answer//COLUMNS)}{answer%COLUMNS+1}"
    base=layout(PAPER,PANEL,INK,ACCENT,"เกมสายตา","นกตัวไหนไม่ขยับ?",
                "มองทั้งตาราง แล้วจำพิกัดของตัวที่อยู่นิ่ง",args.handle)
    d=ImageDraw.Draw(base)
    for i in range(COLUMNS+1):
        x=157+i*154
        d.line((x,518,x,1414),fill="#d1c8b5",width=2)
        if i<COLUMNS:
            text(base,str(i+1),x+77,461,34,ACCENT,True,"center")
    for i in range(ROWS+1):
        y=518+i*128
        d.line((157,y,927,y),fill="#d1c8b5",width=2)
        if i<ROWS:
            text(base,chr(65+i),121,y+42,34,ACCENT,True,"center")

    def frame(t):
        img=base.copy()
        draw=ImageDraw.Draw(img)
        for i,ph in enumerate(phases):
            row, col=divmod(i,COLUMNS)
            x,y=234+col*154,582+row*128
            if t>=REVEAL and i==answer:
                draw.rounded_rectangle((x-67,y-55,x+67,y+55),radius=15,fill="#cdf0d2",outline=ACCENT,width=4)
            moving=i!=answer
            y += 6*math.sin(t*4.6+ph) if moving else 0
            flap=27+18*math.sin(t*8.4+ph) if moving else 27
            bird(draw,x,y,flap)
        reveal=t>=REVEAL
        message=f"เฉลย  {name} อยู่นิ่งตลอด" if reveal else "ตอบเป็นพิกัด เช่น A3"
        text(img,message,540,1501,47,ACCENT,True,"center")
        draw.rounded_rectangle((145,1602,935,1616),radius=7,fill="#c1c8b3")
        if not reveal:
            draw.rounded_rectangle((145,1602,145+round(790*(1-t/REVEAL)),1616),radius=7,fill=ACCENT)
        return img

    with tempfile.TemporaryDirectory() as folder:
        wav=Path(folder)/"cues.wav"
        cue_track(wav,END,[(.05,490,.10),(REVEAL,780,.2),(REVEAL+.10,1040,.17)])
        encode(args.output,frame,END,wav)
    print(f"seed={seed}; answer={name}; reveal={REVEAL}s")


if __name__ == "__main__":
    main()
