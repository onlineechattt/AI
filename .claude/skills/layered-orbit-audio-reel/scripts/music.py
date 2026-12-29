"""Clocked musical visualizers, practice patterns and a simulated CRT audio graph."""
import math

import numpy as np
from PIL import Image, ImageDraw

from core import C,H,W,TAU,RATE,add,box,dot,footer,heading,point,text,tone


def reactor(rng,handle):
    labels=("ปฏิกิริยาถูกหยุด","ความร้อนค่อย ๆ ลด","ระบบหล่อเย็นพาความร้อนออก","เสียงเตือนจำลอง")
    kinds=("จังหวะเสียงลดลง","เสียงต่ำลงตามเส้นโค้ง","คลื่นแทนการไหล","เสียงจากคลื่นสี่เหลี่ยม")
    duration=24
    sample_clock=np.linspace(0,1,260)
    curves=(np.where(sample_clock<.35,.79,.18),.9*np.exp(-2.8*sample_clock),
            .55+.15*np.sin(TAU*5*sample_clock),.52+.24*np.sign(np.sin(TAU*8*sample_clock)))

    def frame(t):
        act=min(3,int(t//6))
        phase=t%6/6
        im=Image.new("RGB",(W,H),"#171c18")
        d=ImageDraw.Draw(im)
        accent=("#9ee39b" if act<3 else "#ffb077")
        heading(im,"เสียงจากกราฟจำลอง","ความร้อนหลังดับเตา",labels[act],"#f5eed4",accent)
        box(d,(45,325,675,943),"#2d3127","#706c54",35,5)
        box(d,(70,348,650,760),"#101b18","#657259",30,5)
        for i in range(11):
            d.line((96+i*52,372,96+i*52,734),fill="#284238",width=1)
        for i in range(11):
            d.line((94,373+i*36,625,373+i*36),fill="#284238",width=1)
        end=max(2,int(phase*260))
        coords=[(97+522*x,715-326*y) for x,y in zip(sample_clock[:end],curves[act][:end])]
        d.line(coords,fill="#345349",width=15)
        d.line(coords,fill=accent,width=4)
        dot(d,*coords[-1],7,accent)
        for i in range(6):
            x=106+i*100
            dot(d,x,837,20,"#202c28","#8a9472",2)
            dot(d,x,837,8,accent if i%4==act else "#42574c")
        text(im,kinds[act],C,875,25,"#f5eed4",True,"center")
        footer(im,"เสียงสังเคราะห์จากสมการ",handle,"#f5eed4",accent,phase)
        return im

    def fill(track):
        for i in range(48):
            a=i*.5
            add(track,a,tone(47.5,.28,18,.32),.34)
            if i%4 in (1,3):
                add(track,a+.25,tone(131,.08,22,.65),.11,(-1)**i*.6)
        for act in range(4):
            for j in range(12):
                pitch=(208 if j<5 else 104, 110+330*math.exp(-j/5), 247+64*math.sin(j*.8), 220)[act]
                if act==3:
                    s=np.arange(round(.18*RATE))/RATE
                    wave=sum(np.sin(TAU*pitch*k*s)/k for k in (1,3,5))
                    wave*=np.minimum(1,s/.01)*np.minimum(1,(.18-s)/.042)
                    add(track,act*6+j*.5,wave,.12)
                else:
                    add(track,act*6+j*.5+.12,tone(pitch,.34,5,.28),.16,math.sin(j)*.48)
    return duration,frame,[],fill


def rhythms(rng,handle):
    bpm=96
    beat=60/bpm
    intro=4*beat
    patterns=((0,.5),(0,1/3,2/3),(0,.25,.5,.75),(0,.75),(0,.25,.5),(0,.5,.75),(0,.25,.75),(0,))
    names=("สองส่วน","สามพยางค์","สี่ส่วน","ต้นกับท้าย","ต้นติดกันสามที","ตรงกลางกับท้าย","เว้นจังหวะกลาง","จังหวะหลัก")
    colors=("#f3ca69","#8bd9cd","#f992a7","#c5a8f2","#80b9f2","#f3a170","#a8e395","#fa99d6")
    duration=intro+32*beat
    events=[(i*beat,"click",.24,0) for i in range(36)]
    events += [(intro+(j*4+i+p)*beat,"hat",.27,-.22) for j,pat in enumerate(patterns)
               for i in range(4) for p in pat]

    def frame(t):
        im=Image.new("RGB",(W,H),"#15141e")
        d=ImageDraw.Draw(im)
        idx=max(0,int((t-intro)//(4*beat)))
        phase=(t-intro)/beat%1 if t>=intro else t/beat%1
        heading(im,"ตบมือหรือเคาะตาม","จับจังหวะให้ทัน","แปดรูปแบบบนจังหวะหลักเดียว", "#faf5ec", "#f4cb75")
        for i,pat in enumerate(patterns):
            x,y=point(C,645,244,(-.25+i/8)*TAU)
            color=colors[i] if i==idx and t>=intro else "#586072"
            dot(d,x,y,38,"#222b3b",color,3)
            for p in pat:
                px,py=point(x,y,25,(-.25+p)*TAU)
                dot(d,px,py,4.6,color)
        if t<intro:
            dot(d,C,645,106,"#201f2b","#eee4c6",4)
            text(im,str(4-int(t/beat)),C,581,88,"#f6efd9",True,"center")
        else:
            pat,color=patterns[idx],colors[idx]
            dot(d,C,645,129,"#252536",color,4)
            d.pieslice((237,522,483,768),-90,phase*360-90,fill=color)
            dot(d,C,645,91,"#161622")
            for p in pat:
                x,y=point(C,645,110,(-.25+p)*TAU)
                hit=0<=phase-p<.12
                dot(d,x,y,10 if hit else 5,"white" if hit else color)
            text(im,str(int((t-intro)/beat)%4+1),C,588,78,"white",True,"center")
        footer(im,("เตรียมพร้อม" if t<intro else names[idx]),handle,"#faf5ec",colors[idx],t/duration)
        return im
    return duration,frame,events,None


def orbits(rng,handle):
    beat=.5
    layer_time=6
    duration=42
    notes=(261.63,329.63,392.00,523.25,440.00,349.23,293.66,392.00)
    voices=("กระดิ่ง","เครื่องเคาะ","กลอง","เบส","กลองทุ้ม","เสียงประสาน","เสียงประกาย")
    colors=("#9ce9fb","#a4cdff","#b5b2ff","#69b7f3","#70dfcf","#b5eacb","#f1dc9a")
    rhythm=((0,2,4,6),(1,3,5,7),(0,4),(0,3,6),(4,),(0,),(1,5,7))
    stars=[(rng.randint(0,W),rng.randint(280,989)) for _ in range(160)]

    def position(layer,t):
        return TAU*(t/4-.25)+layer*.18

    def frame(t):
        n=min(7,int(t//layer_time)+1)
        im=Image.new("RGB",(W,H),"#0c172b")
        d=ImageDraw.Draw(im)
        heading(im,"เพลงต้นฉบับ • สเตอริโอ","วงโคจรของเสียง","ทุกวงคือเครื่องดนตรีหนึ่งชั้น","#eaf5ff","#8dd9ff")
        for x,y in stars:
            dot(d,x,y,1.2,"#293b50")
        for i in range(n):
            r=55+i*34
            color=colors[i]
            dot(d,C,643,r,None,"#3e6080",2)
            a=position(i,t)
            for b in rhythm[i]:
                x,y=point(C,643,r,b*TAU/8-math.pi/2+i*.18)
                dot(d,x,y,4,color)
            for trail in range(5,0,-1):
                x,y=point(C,643,r,a-trail*.064)
                dot(d,x,y,5-trail*.6,"#507da7")
            x,y=point(C,643,r,a)
            dot(d,x,y,13,None,color,2)
            dot(d,x,y,7,color)
        dot(d,C,643,25,"#101928","#87c4e9",4)
        footer(im,f"ชั้น {n} / 7  •  {voices[n-1]}",handle,"#eaf5ff",colors[n-1],t/duration)
        text(im,"ฟังตำแหน่งซ้าย–ขวาด้วยหูฟัง",C,1184,20,"#a0c2de",False,"center")
        return im

    def fill(track):
        for step in range(round(duration/beat)):
            w=step*beat
            for j,bins in enumerate(rhythm):
                if w<j*layer_time or step%8 not in bins:
                    continue
                pan=.82*math.cos(position(j,w))
                hz=notes[(step+j)%len(notes)]
                if j in (1,2,4):
                    from core import sound
                    clip=sound({1:"hat",2:"snare",4:"kick"}[j])
                else:
                    clip=tone(hz/4 if j==3 else hz, .92 if j in (3,5) else .42, 3 if j in (3,5) else 7)
                add(track,w,clip,(.21,.26,.31,.24,.37,.17,.16)[j],pan)
    return duration,frame,[],fill


def drum_lesson(rng,handle):
    beat=60/90
    phase_beats=8
    duration=phase_beats*4*beat
    lanes=[
        ("hat","ไฮแฮต","#71bcfa",(0,.5,1,1.5,2,2.5,3,3.5),(274,465)),
        ("snare","สแนร์","#f083a6",(1,3),(230,550)),
        ("kick","กระเดื่อง","#f5c86c",(0,2.5),(404,599)),
    ]
    steps=("กระเดื่อง","เพิ่มสแนร์","เพิ่มไฮแฮต","เล่นพร้อมกัน")
    active_levels={"kick":0,"snare":1,"hat":2}
    events=[]
    for i in range(8):
        for cue,_,_,beats,_ in lanes:
            if i//2>=active_levels[cue]:
                events.extend(((i*4+offset)*beat,cue,{"kick":.60,"snare":.43,"hat":.33}[cue],
                               {"kick":0,"snare":-.32,"hat":.38}[cue]) for offset in beats)

    def frame(t):
        im=Image.new("RGB",(W,H),"#171923")
        d=ImageDraw.Draw(im)
        level=min(3,int((t/beat)//phase_beats))
        u=t/beat%4
        heading(im,"กลองชุด • 90 จังหวะต่อนาที","ฝึกตีทีละชั้น","ฟังตัวอย่างและเล่นตามจุดที่วิ่ง", "#f8f3ef","#ef93ac")
        for cue,label,color,ticks,(x,y) in lanes:
            r={"hat":62,"snare":64,"kick":91}[cue]
            hit=level>=active_levels[cue] and any(0<=u-offset<.18 for offset in ticks)
            d.line((x,y,x,y+112),fill="#747b8a",width=8)
            d.ellipse((x-r,y-35,x+r,y+39),fill=color if hit else "#374657",
                      outline=color,width=5)
            if hit:
                dot(d,x,y,16,"#fff3c4")
        box(d,(65,746,655,947),"#252b38","#50596d",20,3)
        for i,(cue,label,color,ticks,_) in enumerate(lanes):
            y=776+i*56
            text(im,label,82,y-14,24,color,True)
            d.line((203,y+7,620,y+7),fill="#3e4658",width=2)
            if level>=active_levels[cue]:
                for p in ticks:
                    dot(d,211+p*100,y+7,10,color)
        x=211+u*100
        d.line((x,764,x,929),fill="#ffefd3",width=4)
        footer(im,steps[level],handle,"#f8f3ef",lanes[(2-level)%3][2],t/duration)
        return im
    return duration,frame,events,None
