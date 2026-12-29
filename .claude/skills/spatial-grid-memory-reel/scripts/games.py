"""Original Thai number, memory and hand-coordination games."""
import math
from PIL import Image, ImageDraw

from core import C, H, W, TAU, box, dot, footer, heading, paste_cursor, point, text


def number_hunt(rng, handle):
    palettes = ["#007e80", "#a52254", "#44358c", "#a45113", "#174766"]
    rounds = []
    for level in range(5):
        digits = rng.sample("123456789", 3 if level == 4 else 2)
        target = "".join(digits)
        distractor = digits[0]+"".join(digits[1:][::-1]) if level == 4 else target[::-1]
        cols, rows = (7, 8) if level < 4 else (6, 9)
        rounds.append((target, distractor, cols, rows, rng.randrange(cols*rows)))
    events = [(i*12, "click", .23, 0) for i in range(5)]
    events += [(i*12+10, "chime", .28, 0) for i in range(5)]

    def frame(t):
        level = min(4, int(t/12))
        elapsed = t-level*12
        bg = palettes[level]
        im = Image.new("RGB", (W,H), bg)
        d = ImageDraw.Draw(im)
        for i in range(16):
            a = i*TAU/16
            d.polygon([(C,650),point(C,650,940,a),point(C,650,940,a+.13)],
                      fill=("#098d8e","#b13160","#534199","#b36124","#205575")[level])
        target, other, cols, rows, answer = rounds[level]
        heading(im, f"รอบ {level+1} / 5", f"หาเลข {target}", f"แอบอยู่ในกลุ่มเลข {other}", "white", "#ffdc87")
        box(d, (69,320,651,951), "#fffbeb", "#fff", 26, 5)
        for index in range(cols*rows):
            x = 106+(index%cols+.5)*508/cols
            y = 345+(index//cols)*560/rows
            reveal = elapsed >= 10 and index == answer
            if reveal:
                box(d, (x-38,y-9,x+38,y+43), "#ffd577", "#a74435", 12, 3)
                paste_cursor(im, x+31, y+25)
            text(im, target if index == answer else other, x, y, 36 if cols == 7 else 33,
                 "#301951", True, "center", 75)
        label = (f"เฉลย  แถว {answer//cols+1} ช่อง {answer%cols+1}"
                 if elapsed >= 10 else f"เหลือ {math.ceil(10-elapsed)} วินาที")
        footer(im, label, handle, "#fff8e3", "#ffdc87", 1-elapsed/10)
        return im
    return 60, frame, events, None


def spatial_memory(rng, handle):
    rounds = []
    for n in (3,3,4,4,5):
        correct = frozenset(rng.sample(range(n*n),n))
        variants = {correct}
        while len(variants)<3:
            pivot = rng.choice(sorted(correct))
            moved = rng.choice(sorted(set(range(n*n))-correct))
            variants.add(correct - {pivot} | {moved})
        choices = sorted(variants,key=lambda a:tuple(sorted(a)))
        rng.shuffle(choices)
        rounds.append((n, correct, choices))

    def grid(d, x, y, size, n, tiles, color):
        step = size/n
        for i in range(n*n):
            a,b = x+i%n*step,y+i//n*step
            box(d,(a,b,a+step-7,b+step-7),color if i in tiles else "#fffdf5",
                "#dfdace", min(16,step*.18))

    def frame(t):
        level, phase = min(4,int(t//9)),t%9
        n, correct, choices = rounds[level]
        im = Image.new("RGB",(W,H),"#eee9df")
        d = ImageDraw.Draw(im)
        prompt = "จำตำแหน่งช่องสี" if phase < 2 else "ตารางไหนตรงกัน?"
        heading(im, f"ความจำเชิงพื้นที่  •  รอบ {level+1} / 5",prompt,
                "ดูรูปแบบให้ครบ" if phase<2 else "เลือก ก  ข  หรือ ค", "#263f35","#446a58")
        if phase < 2.7:
            grid(d, 124,387,480,n,correct if phase<2 else set(),"#c97959")
        else:
            for j, (letter, cells) in enumerate(zip("กขค", choices)):
                x = 49+j*211
                if phase >= 7 and cells == correct:
                    box(d,(x-8,551,x+203,763),"#578573",radius=16)
                    paste_cursor(im,x+153,727)
                grid(d,x,563,197,n,cells,"#476750")
                text(im,letter,x+96,804,41,"#263f35",True,"center")
        answer = "กขค"[choices.index(correct)]
        label = f"คำตอบคือ {answer}" if phase>=7 else ("จำไว้" if phase<2.7 else "เลือกคำตอบในใจ")
        footer(im,label,handle,"#263f35","#b56b4e",1-phase/9)
        return im

    events = [(i*9+t,cue,.24,0) for i in range(5) for t,cue in [(0,"click"),(7,"chime")]]
    return 45,frame,events,None


def draw_hand(d, x, y, opened, color, scale=1):
    def coords(a,b,c,e):
        return x+a*scale,y+b*scale,x+c*scale,y+e*scale
    box(d,coords(-44,22,44,89),color,radius=14)
    box(d,coords(-47,-23,47,43),"#ffcc97","#b06e50",23,3)
    for i, length in enumerate((58,76,83,65)):
        left = -45+i*22
        top = -length if opened else -33-i%2*8
        box(d,coords(left,top,left+24,22),"#ffd8a9","#b06e50",11,3)
    box(d,coords(-63,-4,-34,44),"#f2b17c","#b06e50",13,3)


def hand_lanes(rng, handle):
    zones = (7, 8, 10)
    starts = (2, 10, 18)
    attacks = [(start+i*interval,[rng.choice((False,True)) if hand == 0 or level or i%2 else None
             for hand in range(2)]) for level,(start,n,interval) in
             enumerate(zip(starts,zones,(1.05,.86,.72))) for i in range(n)]
    colors = ("#ffca55","#66eee0")

    def frame(t):
        im = Image.new("RGB",(W,H),"#12192c")
        d = ImageDraw.Draw(im)
        level = sum(t>=s for s in (9.3,17.3))
        heading(im,"เกมฝึกประสานมือ","มือซ้าย • มือขวา","ถึงเส้นแล้ว ทำท่าตามสี", "#edf6ff","#ffcd6c")
        for j,color in enumerate(colors):
            x = 208+304*j
            box(d,(x-133,328,x+133,849),"#1a2a49","#293e60",23,4)
            d.line((x-101,795,x+101,795),fill=color,width=5)
            pose = False
            for when, pair in attacks:
                if pair[j] is None:
                    continue
                delta = when-t
                if -.16 <= delta <= 1.52:
                    y = 795-delta*289
                    box(d,(x-87,y-23,x+87,y+24),color,radius=20)
                    text(im,"แบมือ" if pair[j] else "กำมือ",x,y-22,29,"#12192c",True,"center")
                if -.34 <= delta <= 0:
                    pose = pair[j]
            draw_hand(d,x,907,pose,color,.7)
            text(im,"ซ้าย" if j==0 else "ขวา",x,974,24,color,True,"center")
        footer(im,f"ด่าน {level+1} / 3",handle,"#edf6ff","#6a98bd",t/26)
        return im

    events = [(when, "click", .26, (-.7,.7)[j]) for when,pair in attacks for j,p in enumerate(pair) if p is not None]
    return 26,frame,events,None
