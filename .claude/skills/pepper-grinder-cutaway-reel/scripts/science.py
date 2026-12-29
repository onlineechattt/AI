"""Educational diagrams, original particle animation and synthesized tones."""
import math
from PIL import Image, ImageDraw
import numpy as np

from photo_card import reference_card
from core import C,H,W,TAU,RATE,box,dot,footer,heading,point,text,tone,add


def machine(rng, handle, drill=False):
    if drill:
        titles = ("มอเตอร์เริ่มหมุน","ชุดเฟืองเพิ่มแรงบิด","คลัตช์จำกัดแรงบิด","หัวจับหนีบดอกสว่าน")
        detail = ("ขดลวดสร้างสนามแม่เหล็ก","ลดรอบเพื่อแลกกับแรงบิด","แหวนปรับระดับบีบสปริง","ปากจับสามตัวเลื่อนเข้าหากัน")
        main = "ข้างในสว่านไร้สาย"
        bg, ink, accent = "#11223c","#edf5ff","#68e3e1"
    else:
        titles = ("เม็ดพริกไทยไหลลง","ฟันบดด้านในหมุน","ร่องบดบีบให้แตก","เกล็ดพริกไทยตกลงมา")
        detail = ("เม็ดเต็มรออยู่ในช่องเก็บ","แกนกลางพาฟันบดด้านในหมุน","ผงละเอียดลอดช่องแคบ","พร้อมโรยบนอาหาร")
        main = "เครื่องบดพริกไทย"
        bg, ink, accent = "#101f1c","#f6f0cd","#7be1be"
    photo = reference_card(588, 613, ink, bg, accent) if drill is False else None
    dust = [(rng.random(),rng.random(),rng.random()) for _ in range(85)]

    def frame(t):
        act = min(3,int(t//4))
        phase = t%4
        im = Image.new("RGB",(W,H),bg)
        d = ImageDraw.Draw(im)
        for u,v,_ in dust:
            dot(d,40+640*u,340+610*v,1.2,"#374e50")
        heading(im,"ภาพตัดข้าง",main,titles[act],ink,accent)
        if drill:
            # The drill shows an axial view of motor, reducer and chuck.
            box(d,(81,474,544,707),"#385673","#80adbd",65,4)
            d.polygon([(205,681),(329,681),(316,834),(273,899),(183,899)],"#a9434b")
            box(d,(151,860,354,927),"#223b52","#66869c",16,4)
            for i in range(5):
                box(d,(164+i*34,876,189+i*34,913),"#35686d",radius=7)
            box(d,(98,525,499,648),"#182d44","#86afb6",20,3)
            d.line((111,585,677,585),fill="#a8c5d8",width=13)
            for x in (135,157,179,201,223):
                d.arc((x,545,x+49,625),40,310,fill="#ec9c58",width=10)
            for i,(x,y,r) in enumerate(((281,585,39),(347,585,49),(405,585,32))):
                for j in range(12):
                    px,py=point(x,y,r,t*TAU*(1 if i%2==0 else -.67)+j*TAU/12)
                    box(d,(px-8,py-8,px+8,py+8),"#89a5be",radius=2)
                dot(d,x,y,r-11,"#56778c","#a9dce2",4)
            d.polygon([(461,539),(523,539),(554,554),(553,616),(520,630),(461,630)],"#8993aa")
            for i in range(6):
                x=474+i*10
                d.line((x,553,x,616),fill="#3e5872",width=4)
            for j in range(3):
                x = 557+j*8
                step = min(15,phase*6) if act==3 else 2
                d.line((x,559+step,x+27,581),fill="#dee5e4",width=4)
                d.line((x,610-step,x+27,588),fill="#dee5e4",width=4)
            regions = [(172,522,80),(344,514,65),(474,525,52),(555,520,52)]
            x,y,r = regions[act]
            d.arc((x-r,y-27,x+r,y+151),14,344,fill=accent,width=5)
            for j in range(7):
                x = 591+j*10
                d.line((x,573,x+10,594),fill="#1f405b",width=3)
        else:
            d.ellipse((110,874,610,971),fill="#465d70",outline="#8db6bf",width=5)
            d.ellipse((139,888,581,956),fill="#89a0a4",outline="#bbd9d5",width=5)
            d.ellipse((198,896,522,941),fill="#efeac6")
            dot(d,362,914,22,"#eca946","#ffc95e",4)
            x1,x2 = 228,492
            box(d,(x1,367,x2,820),"#6c422d","#ad754b",40,6)
            d.rectangle((258,418,468,756),fill="#342922",outline="#b4794f",width=5)
            box(d,(305,333,416,390),"#384748","#7c9681",22,5)
            d.line((359,388,359,778),fill="#9d9f93",width=15)
            for i in range(32):
                cx=274+(i*53)%157
                cy=465+(i*37)%207+5*math.sin(t*3+i)
                r=10+i%5
                dot(d,cx,cy,r,"#352820","#b78a5c",2)
                dot(d,cx-3,cy-4,2,"#d5a36f")
            d.polygon([(268,678),(312,689),(328,785),(280,789)],"#65777c")
            d.polygon([(451,678),(408,689),(391,785),(438,789)],"#65777c")
            d.polygon([(346,680),(378,680),(401,769),(316,769)],"#9aab9d")
            for i in range(6):
                x=320+math.sin(t*4+i)*17
                y=701+i*13
                d.line((x,y,x+66,y-8), fill="#ccc691",width=6)
            if act>=2:
                for u,v,s in dust:
                    y=786+((v*130+t*142)%125)
                    x=360+(u-.5)*(22+y-777)
                    dot(d,x,y,1+s*1.9,("#eac87e" if s>.4 else "#a8784b"))
            if act in (1,2):
                d.ellipse((270,662,447,797),outline=accent,width=4)
        if photo is not None and t < 2.6:
            im.paste(photo, (66, 322))
        for i in range(4):
            box(d,(210+i*78,300,265+i*78,309),accent if i<=act else "#536662",radius=4)
        footer(im,detail[act],handle,ink,accent,phase/4)
        return im

    events = [(i*4, "chime" if drill else 523.25, .13 if drill else .085, 0) for i in range(4)]
    events += [(4+i*(.40 if drill else .55), "click", .09 if drill else .065, (-1)**i*.24)
               for i in range(20)]

    def atmosphere(track):
        # Cool pulses for the motor and softer, woody harmonics for the hand grinder.
        base = (82.41, 110, 123.47) if drill else (130.81, 164.81, 196)
        for beat in range(12):
            note = tone(base[beat % len(base)], .91, decay=3.2 if drill else 4.5, color=.12)
            add(track, beat * 1.39, note, .045 if drill else .038, (-1)**beat*.16)

    return 16,frame,events,atmosphere


def cochlea(rng, handle):
    frequencies = (8000,10000,12000,14000,16000)
    points = [point(C,639,25+i*1.48,i*.085+1.5) for i in range(164)]

    def frame(t):
        stage = min(4,int(t//5))
        phase = t%5
        im = Image.new("RGB",(W,H),"#191d51")
        d=ImageDraw.Draw(im)
        heading(im,"เสียงแหลมจาก 8 ถึง 16 กิโลเฮิรตซ์",f"{frequencies[stage]:,} เฮิรตซ์",
                "เริ่มที่เสียงเบาและใช้ระดับที่สบาย", "#f5eed7","#ffe27d")
        box(d,(52,324,668,964),"#232e57","#525785",35,3)
        d.line(points,fill="#16162b",width=35,joint="curve")
        d.line(points,fill="#8b6260",width=27,joint="curve")
        d.line(points,fill="#e2a773",width=11,joint="curve")
        for j in range(35,164,5):
            x,y=points[j]
            dot(d,x,y,4,"#edd4ad")
        x,y=points[99+stage*15]
        for radius in (31,22,12):
            dot(d,x,y,radius,"#eed889" if radius==12 else None,"#fff1aa",3)
        footer(im,"ได้ยินหรือเปล่า?" if phase<4 else "ลำโพงอาจตัดเสียงสูง",handle,
               "#fff0ce","#ffe27d",1-phase/5)
        text(im,"สาธิตเสียง • ใช้เพื่อความบันเทิง",C,1184,20,"#c4c4ed",False,"center")
        return im

    def fill(track):
        for i,hz in enumerate(frequencies):
            t=np.arange(round(2.1*RATE))/RATE
            ramp=np.clip(np.minimum(t,2.1-t)/.08,0,1)
            add(track,i*5+1.35,ramp*np.sin(TAU*hz*t),.052)
    return 25,frame,[],fill


def breathing(rng, handle):
    names = ("หายใจเข้า","พักเบา ๆ","หายใจออก","พักเบา ๆ")
    colors = ("#cb6e84","#8a78b2","#5187a2","#659982")

    def frame(t):
        stage=int(t//3)%4
        u=t%3/3
        scale=(.80+.26*u,1.06,1.06-.26*u,.80)[stage]
        im=Image.new("RGB",(W,H),"#dfedf1")
        d=ImageDraw.Draw(im)
        heading(im,"พักสักครู่","หายใจไปด้วยกัน","ทำเบา ๆ ตามจังหวะที่สบาย","#244851","#507a92")
        dot(d,573,420,57,"#f5df9f")
        for j in range(3):
            d.polygon([(0,855+j*38), (190,670+j*46),(356,821+j*30),
                       (514,715+j*32),(720,828+j*38),(720,991),(0,991)],
                      ("#b0cadc","#a2bdcd","#90b1c3")[j])
        for j in range(4):
            box(d,(106+j*128,425,209+j*128,438),colors[j] if j==stage else "#c1cbd6",radius=5)
        for side in (-1,1):
            x=C+side*84*scale
            box(d,(x-73*scale,577-75*scale,x+73*scale,577+129*scale),
                "#eea1b2","#9c5272",round(60*scale),5)
            d.line((C,477,C,569),fill="#9c5272",width=9)
            d.line((C,558,x,610),fill="#9c5272",width=6)
            d.arc((x-23,615,x+23,651),10,167,fill="#7d4868",width=4)
        box(d,(121,817,600,936),"#fffaf3",colors[stage],25,5)
        text(im,names[stage],326,839,45,"#293c50",True,"center")
        dot(d,550,877,32,colors[stage])
        text(im,str(3-int(t%3)),550,853,34,"white",True,"center")
        footer(im,"ข้ามช่วงพักได้เสมอ",handle,"#244851",colors[stage],1-u)
        return im

    return 24,frame,[(i*3,(523,587,440,392)[i%4],.13,0) for i in range(8)],None


def fission(rng, handle):
    stars=[(rng.random(),rng.random()) for _ in range(90)]
    duration=24
    chapters=("นิวตรอนชนแกนอะตอม","นิวเคลียสแตกตัว","มีนิวตรอนหลุดออกมา","ความร้อนถ่ายเทออกไป")
    captions=("แกนอะตอมรับพลังงาน","เกิดนิวเคลียสขนาดเล็กลง","ภาพจำลองระดับอะตอม","โรงไฟฟ้าใช้ความร้อนผลิตไอน้ำ")
    seeds=[(rng.random(),rng.random(),rng.random()) for _ in range(32)]

    def frame(t):
        act=min(3,int(t//6))
        u=t%6/6
        im=Image.new("RGB",(W,H),"#101724")
        d=ImageDraw.Draw(im)
        heading(im,"ฟิสิกส์ในโรงไฟฟ้า","นิวเคลียร์ฟิชชัน",chapters[act],"#f0f7ec","#97e98e")
        box(d,(56,333,664,965),"#152234","#4e7359",24,3)
        for x,y in stars:
            dot(d,71+574*x,349+595*y,2,"#39543f")
        if act<3:
            if act==0:
                dot(d,110+228*u,645,11,"#9ae7fd")
            gap=0 if act==0 else 105*(u if act==1 else 1)
            for j,(a,r,y) in enumerate(seeds):
                cx=C+(-1 if j%2 else 1)*gap
                x,py=point(cx,648,20+math.sqrt(r)*94,a*TAU)
                dot(d,x,py,13+y*8,("#9be26f" if j%3 else "#77adba"),"#37625f",2)
            if act==2:
                for j in range(3):
                    a=.5+j*TAU/3
                    x,y=point(C,650,30+230*u,a)
                    d.line((C,650,x,y),fill="#6d9ca0",width=2)
                    dot(d,x,y,10,"#a8eef3")
        else:
            box(d,(174,479,547,855),"#314e61","#6ba2a3",41,6)
            box(d,(207,520,511,825),"#1c3548","#6ba2a3",20,4)
            for j in range(4):
                x=259+j*65
                box(d,(x,649,x+25,796),("#e89d64" if j%2 else "#d17160"),radius=9)
            for j,(x,y,_) in enumerate(seeds[:19]):
                dot(d,230+245*x,605-((j*17+t*51)%94),4+5*y,"#bde3ea")
            d.line((545,627,600,627,600,796,549,796),fill="#8fc6d8",width=12)
        footer(im,captions[act],handle,"#f0f7ec","#84d194",u)
        return im

    events=[(0,220,.25,0),(6,"chime",.27,0),(12,463,.2,0),(18,349,.17,0)]
    return duration,frame,events,None
