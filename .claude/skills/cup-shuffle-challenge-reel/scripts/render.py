"""Track a ball through deterministic cup swaps."""
import math
from pathlib import Path
import random
import secrets
import tempfile

from PIL import ImageDraw

from reelkit import cue_track, dot, encode, format_cli, layout, text

INK, AQUA, BALL = "#eafff8","#70f1cd","#e9fa73"
POSITIONS=[(245,778),(540,778),(835,778),(245,1127),(540,1127),(835,1127)]
START, SWAP, TOTAL_SWAPS, GUESS = 2.1, .73, 12, 2.0
REVEAL=START+SWAP*TOTAL_SWAPS+GUESS
DUR=REVEAL+2.6


def cup(d,x,y):
    d.ellipse((x-104,y+11,x+106,y+51),fill="#0e2f33")
    d.polygon([(x-55,y-139),(x+55,y-139),(x+91,y+17),(x-91,y+17)],
              fill="#24776e", outline="#092c35",width=6)
    d.polygon([(x-51,y-133),(x-15,y-134),(x-29,y+9),(x-75,y+9)],fill="#3d9b88")
    d.ellipse((x-55,y-152,x+55,y-120),fill="#46a794",outline="#07393b",width=5)
    d.ellipse((x-91,y+2,x+91,y+24),outline=AQUA,width=4)


def main():
    args=format_cli("สลับแก้วตามลูกบอล",seed=True).parse_args()
    seed=args.seed if args.seed is not None else secrets.randbits(64)
    rng=random.Random(seed)
    hidden=rng.randrange(6)
    order=list(range(6))
    steps=[]
    for k in range(TOTAL_SWAPS):
        if k%3==0:
            i=order.index(hidden)
            j=rng.choice([slot for slot in range(6) if slot!=i])
        else:
            i,j=rng.sample(range(6),2)
        steps.append((tuple(order),i,j))
        order[i],order[j]=order[j],order[i]
    answer=order.index(hidden)
    base=layout("#0c2628","#143b3f",INK,AQUA,"เกมติดตามสายตา",
                "ลูกบอลอยู่ใต้แก้วไหน?","จำแก้วที่ปิดลูกบอล แล้วตามให้ทัน",args.handle)
    d=ImageDraw.Draw(base)
    for x,y in POSITIONS:
        d.ellipse((x-111,y+6,x+111,y+63),outline="#26565a",width=3)
    for x,y in [(186,540),(896,540),(186,1328),(896,1328)]:
        dot(d,x,y,7,"#3b7574")

    def frame(t):
        image=base.copy()
        d=ImageDraw.Draw(image)
        motion_end=START+SWAP*TOTAL_SWAPS
        reveal=t>=REVEAL
        if t<START:
            positions=[(x,y) for x,y in POSITIONS]
            x,y=POSITIONS[hidden]
            dot(d,x,y+3,31,BALL,"#364638",4)
            positions[hidden]=(x,y-145*min(1,max(0,(START-t)/.65)))
        elif t<motion_end:
            progress=(t-START)/SWAP
            k=int(progress)
            fraction=progress-k
            fraction=fraction*fraction*(3-2*fraction)
            ids,i,j=steps[k]
            positions=list(POSITIONS)
            for src,dst,sign in [(i,j,1),(j,i,-1)]:
                x,y=POSITIONS[src]
                tx,ty=POSITIONS[dst]
                vx,vy=tx-x,ty-y
                mag=math.hypot(vx,vy)
                bend=sign*110*math.sin(math.pi*fraction)
                positions[src]=(x+vx*fraction-vy/mag*bend,y+vy*fraction+vx/mag*bend)
        else:
            positions=list(POSITIONS)
            if reveal:
                x,y=POSITIONS[answer]
                dot(d,x,y+3,31,BALL,"#293931",5)
                lift=min(1,(t-REVEAL)*5)
                sideways=95 if answer%3<2 else -95
                positions[answer]=(x+sideways*lift,y-145*lift)
        for x,y in sorted(positions,key=lambda pair:pair[1]):
            cup(d,x,y)
        if t<START or t>=motion_end:
            for i,(x,y) in enumerate(POSITIONS):
                text(image,str(i+1),x,y+72,43,BALL if reveal and i==answer else INK,True,"center")
        message=(f"เฉลย  แก้วหมายเลข {answer+1}" if reveal else
                 "เลือกหมายเลขที่คิดว่าถูก" if t>=motion_end else
                 "จับตาแก้วที่มีลูกบอล")
        text(image,message,540,1513,50,AQUA,True,"center")
        if motion_end<=t<REVEAL:
            d.rounded_rectangle((160,1611,160+760*(REVEAL-t)/GUESS,1625),radius=7,fill=BALL)
        return image

    with tempfile.TemporaryDirectory() as folder:
        wav=Path(folder)/"cues.wav"
        events=[(START+k*SWAP,320+(k%4)*46,.045) for k in range(TOTAL_SWAPS)]
        events += [(REVEAL,820,.20),(REVEAL+.12,1060,.16)]
        cue_track(wav,DUR,events)
        encode(args.output,frame,DUR,wav)
    print(f"seed={seed}; answer={answer+1}; reveal={REVEAL:.2f}s")


if __name__ == "__main__":
    main()
