"""Original cartoon diagrams and a single-transition afterimage demonstration."""
import math
from PIL import Image, ImageDraw

from core import C,H,W,TAU,box,dot,footer,heading,point,text


def coordination(rng,handle):
    duration=28
    numbers = [(463,514),(423,524),(393,556),(376,601),(371,649),(394,685),
               (436,694),(474,679),(493,645),(479,614),(442,598),(407,609)]
    labels=("เริ่มจากเท้าขวา","ใช้มือขวาวาดเลข 6","สังเกตทิศที่เท้าหมุน","ลองอีกครั้งช้าลง")
    details=("นั่งแล้วหมุนเท้าตามเข็ม","วาดเลขกลางอากาศพร้อมหมุนเท้า",
             "ทิศอาจเปลี่ยนหรือจังหวะอาจสะดุด","แต่ละคนอาจได้ผลต่างกัน")

    def frame(t):
        phase=min(3,int(t//7))
        im=Image.new("RGB",(W,H),"#273b50")
        d=ImageDraw.Draw(im)
        for x in range(4,720,56):
            d.rectangle((x,0,x+26,1004),fill="#2d4357")
        heading(im,"เกมประสานมือกับเท้า","หนึ่งมือ หนึ่งเท้า",labels[phase],"#fff0d8","#ffd07a")
        d.rectangle((0,866,720,994),fill="#514039")
        for yy in (891,914,957,981):
            d.line((0,yy,W,yy),fill="#665149",width=4)
        pivot=(264,719)
        angle=t*TAU/2.2
        d.arc((156,612,372,829),-63,262,fill="#b9db8e",width=6)
        end=point(*pivot,106,3.8)
        d.polygon([end,(end[0]+19,end[1]-16),(end[0]+18,end[1]+12)],fill="#b9db8e")
        x,y=point(*pivot,70,angle)
        d.line((235,881,251,796,x,y+51),fill="#151e2f",width=66)
        d.line((235,881,251,796,x,y+51),fill="#3d6892",width=56)
        box(d,(x-32,y-29,x+37,y+54),"#65afd5","#182a4a",23,5)
        for i in range(3):
            d.line((x-14,y-8+i*11,x+20,y-8+i*11),fill="#dbe8db",width=4)
        if phase in (1,2,3):
            progress=min(1,((t-7)%3)/2)
            p=min(len(numbers)-1,int(progress*len(numbers)))
            d.line(numbers,fill="#765d54",width=13,joint="curve")
            if p:
                d.line(numbers[:p+1],fill="#ffd074",width=7,joint="curve")
            a,b=numbers[p]
            d.line((631,875,548,745,a+13,b+19),fill="#683d3b",width=38)
            d.line((631,875,548,745,a+13,b+19),fill="#e8aa81",width=27)
            dot(d,a+9,b+10,15,"#efb78b","#683d3b",4)
            d.line((a+13,b+13,a,b),fill="#ffe3a6",width=8)
            d.line((620,866,654,902),fill="#ba684d",width=69)
        footer(im,details[phase],handle,"#fff0d8","#ffc674",t/duration)
        return im
    return duration,frame,[(i*7,"click",.2,0) for i in range(4)],None


def afterimage(rng,handle):
    duration=31
    paired=(("#e3935a","#73528a","#cb4e7e","#884775","#61bfc0"),
            ("#a9a9a9","#e3e3e3","#888888","#9a9a9a","#7a7a7a"),
            ("#91cce0","#fae59d","#72a883","#53906e","#91735c"))

    def landscape(d,mode,bounds):
        x0,y0,x1,y1=bounds
        def pt(x,y):
            return x0+x*(x1-x0),y0+y*(y1-y0)
        sky,sun,near,far,trunk=paired[mode]
        d.rectangle(bounds,fill=sky)
        x,y=pt(.79,.19)
        r=(x1-x0)*.093
        dot(d,x,y,r,sun)
        d.polygon([pt(0,.68),pt(.19,.56),pt(.41,.64),pt(.64,.51),
                   pt(.80,.63),pt(1,.52),pt(1,1),pt(0,1)],fill=far)
        d.polygon([pt(0,.85),pt(.37,.67),pt(.67,.84),pt(1,.69),pt(1,1),pt(0,1)],fill=near)
        for a,b in ((.15,.62),(.33,.76),(.68,.78),(.82,.65)):
            x,y=pt(a,b)
            r=(x1-x0)*.056
            d.rectangle((x-r*.26,y,x+r*.26,y+r*1.7),fill=trunk)
            for j,k in ((-.5,.13),(.6,.04),(0,-.42)):
                dot(d,x+j*r,y+k*r,r*.70,far)

    def frame(t):
        im=Image.new("RGB",(W,H),"#ece9db")
        d=ImageDraw.Draw(im)
        stage=0 if t<4 else 1 if t<18 else 2 if t<25 else 3
        title=("ภาพติดตาทำงานยังไง?","มองที่จุดตรงกลาง","ยังเห็นสีแวบหนึ่งไหม?","ภาพติดตา")[stage]
        sub=("ลองสังเกตสีเมื่อภาพเปลี่ยน","มองสบาย ๆ กะพริบตาได้",
             "มองที่จุดเดิม","การตอบสนองต่อสีเปลี่ยนชั่วคราว")[stage]
        heading(im,"ภาพลวงตา",title,sub,"#233c48","#8f5a58")
        box(d,(65,350,655,919),"#253746",radius=24)
        if stage==0:
            landscape(d,0,(81,514,360,790))
            landscape(d,1,(360,514,639,790))
        elif stage in (1,2):
            landscape(d,0 if stage==1 else 1,(81,366,639,901))
            dot(d,C,633,10,"#fffdf1","#263947",4)
        else:
            landscape(d,2,(81,366,639,901))
            dot(d,C,633,10,"#fffdf1","#263947",4)
        label=("เดี๋ยวภาพจะสลับจากสีเป็นเทา","มองจุดต่ออีกนิด",
               "สีที่เห็นอาจต่างกันในแต่ละคน","ลองพักสายตาก่อนเล่นซ้ำ")[stage]
        footer(im,label,handle,"#233c48","#8f5a58",(18-t)/14 if stage==1 else t/duration)
        return im

    return duration,frame,[(4,"click",.19,0),(18,"chime",.23,0),(25,523,.16,0)],None
