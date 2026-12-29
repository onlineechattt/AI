"""Scene painters for the three teaching templates."""
import math as m
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps
from render import BLUEPRINT, CYAN, GOLD, RED, WHITE, caption, dot, ease, rect, text


def header(img, title, subtitle, hue):
    text(img,title,36,122,43,WHITE)
    text(img,subtitle,37,191,23,hue,bold=False)


def arrow(d,x1,y1,x2,y2,color,width=3):
    d.line((x1,y1,x2,y2),fill=color,width=width)
    a=m.atan2(y2-y1,x2-x1)
    d.line(((x2-10*m.cos(a-.5),y2-10*m.sin(a-.5)),(x2,y2),
            (x2-10*m.cos(a+.5),y2-10*m.sin(a+.5))),fill=color,width=width)


SILVER=(145,161,181)
STEEL=(93,109,126)
WARM=(201,129,68)
TEAL=(70,157,164)


class Space:
    """Small perspective scene with depth-sorted mesh faces and directional light."""

    def __init__(self,img,yaw,pitch,zoom):
        self.d=ImageDraw.Draw(img)
        self.yaw=(m.cos(yaw),m.sin(yaw))
        self.pitch=(m.cos(pitch),m.sin(pitch))
        self.zoom=zoom
        self.faces=[]

    def project(self,point):
        x,y,z=point
        c,s=self.yaw
        x,z=c*x-s*z,s*x+c*z
        c,s=self.pitch
        y,z=c*y-s*z,s*y+c*z
        size=self.zoom/(1+z*.093)
        return 270+x*size,471+y*size,z

    def face(self,points,tint,kind=0):
        pixels=[self.project(point) for point in points]
        smoothness=(.69,1.12,.87,.97,.73,1.22)[kind%6]
        glow=(14,11,6) if kind%6 in (1,5) else (0,2,5)
        fill=tuple(min(255,round(x*smoothness+light)) for x,light in zip(tint,glow))
        self.faces.append((sum(point[2] for point in pixels)/len(pixels),[v[:2] for v in pixels],fill))

    def box(self,x,y,z,a,b,c,tint):
        v=[(x+sx*a/2,y+sy*b/2,z+sz*c/2) for sz in (-1,1) for sy in (-1,1) for sx in (-1,1)]
        for i,order in enumerate(((4,5,7,6),(0,1,3,2),(0,4,6,2),(1,3,7,5),(2,6,7,3),(0,4,5,1))):
            self.face([v[j] for j in order],tint,i)

    def cylinder(self,x,y,z,length,radius,tint,count=30):
        rings=[]
        for cap in (-.5,.5):
            rings.append([(x+cap*length,y+radius*m.cos(a*m.tau/count),
                           z+radius*m.sin(a*m.tau/count)) for a in range(count)])
        for i in range(count):
            j=(i+1)%count
            fac=.74+.27*m.cos(i*m.tau/count-.3)+.08*m.cos(i*m.tau/count*3)
            color=tuple(max(12,round(c*fac)) for c in tint)
            self.face((rings[0][i],rings[0][j],rings[1][j],rings[1][i]),color,1)
        for ring in rings:
            self.face(ring,tint,3)

    def paint(self):
        for _,poly,color in sorted(self.faces,key=lambda item:item[0],reverse=True):
            self.d.polygon(poly,fill=color)
            if len(poly)==4 and abs(sum(poly[i][0]*poly[(i+1)%4][1]-
                                      poly[(i+1)%4][0]*poly[i][1] for i in range(4)))>3900:
                a,b,c,e=poly
                for i in range(8):
                    u=i/8
                    v=(i+1)/8
                    edge=lambda x,y,f:(x[0]+(y[0]-x[0])*f,x[1]+(y[1]-x[1])*f)
                    in_light=1+.14*m.sin(u*m.pi)-.09*u
                    ink=tuple(min(255,round(k*in_light)) for k in color)
                    self.d.polygon((edge(a,e,u),edge(b,c,u),edge(b,c,v),edge(a,e,v)),fill=ink)

    def line(self,points,ink,width):
        self.d.line([self.project(point)[:2] for point in points],fill=ink,width=width)


def heatsink(space,x=0,y=0,z=0,length=3.2,hot=False):
    space.box(x,y+.80,z,length,.29,2.20,SILVER)
    for j in range(8):
        fin_z=z+(j-3.5)*.279
        alloy=(218-9*j,141+5*j,70+8*j) if hot else SILVER
        space.box(x,y-.03,fin_z,length,1.35,.095,alloy)
        for i in range(3):
            space.box(x,y-.55+i*.38,fin_z-.048,length,.014,.016,STEEL)


def heat(img,s,age,duration):
    p=age/duration
    d=ImageDraw.Draw(img)
    names=(
        ("จากแท่งโลหะถึงฮีตซิงก์","ครีบเกิดขึ้นได้อย่างไร?","ครีบช่วยพาความร้อนออกจากชิป","ย้อนดูตั้งแต่โลหะยังเป็นแท่ง"),
        ("อุ่นแท่งอะลูมิเนียม","แท่งอ่อนตัวและคงสถานะของแข็ง","โลหะยังเป็นของแข็งตอนขึ้นรูป","แรงดันผลักแท่งเข้าหาแม่พิมพ์"),
        ("แม่พิมพ์สร้างครีบ","ดันผ่านช่องหน้าตัด","ฐานและครีบออกมาเป็นชิ้นเดียว","หน้าตัดของแม่พิมพ์กำหนดรูปครีบ"),
        ("ทำให้เย็น แล้วตัดตามขนาด","จากรางยาวเป็นชิ้นพร้อมใช้งาน","หน้าตัดซ้ำตลอดแนว","จากนั้นจึงเตรียมผิวฐานหรือจุดยึดตามงาน"),
        ("ความร้อนเคลื่อนขึ้นครีบ","ชิป → ผิวสัมผัส → ฐาน → ครีบ","ครีบเพิ่มพื้นที่สัมผัสอากาศ","เส้นและสีแสดงทิศทางความร้อนแบบจำลอง"),
        ("ช่องว่างคือทางของลม","ลมเข้าช่องระหว่างครีบ","เลือกระยะครีบให้เข้ากับทางลม","พัดลมพาอากาศอุ่นออกจากช่องครีบ"),
        ("สามส่วนที่ทำงานร่วมกัน","แม่พิมพ์ · ฐาน · ครีบและทางลม","รูปครีบกำหนดทั้งพื้นที่และทางลม","ครั้งหน้าลองมองทั้งครีบและช่องว่าง"),
    )
    title,sub,big,small=names[s]
    header(img,title,sub,GOLD)
    if s==4 and .45<=p<.69:
        thermal_section(img,p,big,small)
        return
    if s==6 and p>.38:
        process_trace(img,p,big,small)
        return
    if s==3 and p<.29:
        factory_insert(img,p,big,small)
        return
    if s==2 and .15<=p<.31:
        die_close(img,p,big,small)
        return
    floor=[(30,623),(121,563),(433,563),(510,623),(461,711),(76,711)]
    d.polygon(floor,fill="#171f28",outline="#39434a",width=2)
    for i in range(6):
        y=627+i*13
        d.line((51+i*4,y,491-i*4,y),fill="#252f35",width=1)
    yaw=(-.63,-.78,-.55,-.64,-.55,-.91,-.53)[s]+.27*ease(p)
    zoom=(91,74,72,68,85,83,86)[s]
    space=Space(img,yaw,.45,zoom)
    if s==0:
        heatsink(space,y=.05,z=.06)
        space.box(0,1.09,.06,3.55,.15,2.4,STEEL)
    elif s==1:
        advance=1.45*ease((p-.21)/.57)
        space.cylinder(-1.24+advance,.20,0,2.32,.69,WARM if p>.34 else SILVER)
        space.cylinder(-2.35+advance,.20,0,1.4,.28,STEEL)
        space.box(1.52,.16,0,1.88,1.64,1.64,STEEL)
        space.box(1.52,-.75,0,1.2,.15,1.5,WARM)
        for x in (-1.7,-.6,1.0,2.0):
            space.box(x,1.24,0,.33,.32,2.25,STEEL)
    elif s==2:
        emerge=ease((p-.13)/.64)
        space.cylinder(-2.01,.27,0,1.37,.75,WARM)
        space.box(-.83,.25,0,.46,1.96,2.45,STEEL)
        space.box(-.65,1.42,0,.77,.31,2.51,STEEL)
        if emerge>0:
            heatsink(space,x=-.52+emerge*1.67,y=.00,length=.18+3.14*emerge)
    elif s==3:
        gap=.63*ease((p-.62)/.21)
        heatsink(space,x=-1.15,y=.10,length=2.22)
        heatsink(space,x=1.08+gap,y=.10,length=2.22)
    else:
        heatsink(space,y=-.13,z=.03,hot=s==4 and p>.24)
        gap=.50*(1-ease((p-.05)/.34)) if s==4 else 0
        space.box(0,1.15+gap,0,1.71,.19,1.36,(47,167,155))
        space.box(0,1.43+gap,0,3.92,.12,2.57,(38,87,78))
        if s==5:
            for j in range(4):
                t=(p*3+j*.24)%1
                for offset in (-.82,-.28,.29,.83):
                    x=-2.50+5*t
                    space.line(((x,.44,offset),(x+.4,.44,offset)),CYAN,2)
    space.paint()
    if s==3 and .30<=p<.68:
        travel=ease((p-.31)/.29)
        saw=space.project((-.04,-1.16+1.79*travel,-1.02))
        sx,sy=saw[:2]
        dot(d,sx,sy,28,"#bfc8cc","#6b7276",2)
        for i in range(11):
            a=age*8+i*m.tau/11
            d.line((sx+27*m.cos(a),sy+27*m.sin(a),sx+32*m.cos(a+.08),sy+32*m.sin(a+.08)),fill="#edf1f2",width=3)
        dot(d,sx,sy,6,"#4f5a63")
        if .39<p<.62:
            for i in range(11):
                f=(age*3+i*.17)%1
                spread=m.sin(i*2.399)*38
                dot(d,sx+spread*f,sy+31+53*f,1.4*(1-f)+.4,"#d8c6aa")
    if s in (0,2,4,5,6):
        tags=("ครีบอะลูมิเนียม","","ช่องแม่พิมพ์","","ทิศทางความร้อน","อากาศไหลผ่าน","ครีบและช่องลม")
        rect(d,(281,269,502,314),7,"#19242b",GOLD if s!=5 else CYAN)
        text(img,tags[s],392,279,21,GOLD if s!=5 else CYAN,"center")
        arrow(d,388,318,343,369,GOLD if s!=5 else CYAN)
    if s==4:
        for x in (-.7,0,.7):
            pt_a=space.project((x,1.38,-.35))
            pt_b=space.project((x,1.38-2.01*ease(p/.72),-.35))
            if p>.18:
                arrow(d,*pt_a[:2],*pt_b[:2],GOLD,4)
    if s==5:
        fan_x,fan_y=130,507
        dot(d,fan_x,fan_y,45,"#252c33","#738996",3)
        for i in range(5):
            a=age*12+i*m.tau/5
            root=(fan_x+8*m.cos(a),fan_y+8*m.sin(a))
            lead=(fan_x+34*m.cos(a+.35),fan_y+34*m.sin(a+.35))
            tail=(fan_x+27*m.cos(a+.90),fan_y+27*m.sin(a+.90))
            d.polygon((root,lead,tail),fill="#4e6c79")
        dot(d,fan_x,fan_y,8,"#a8b9bf")
        for i in range(5):
            phase=(age*.86+i*.195)%1
            x=168+237*phase
            y=562-i*31
            arrow(d,x,y,x+44,y,CYAN,2)
    caption(img,big,small,hue=CYAN if s==5 else GOLD)


def die_close(img,p,big,small):
    d=ImageDraw.Draw(img)
    rect(d,(80,298,466,659),18,"#1f2d3a","#b3c0c8",2)
    rect(d,(64,280,450,640),18,"#72879b","#b6c8d6",3)
    for x,y in ((98,312),(416,312),(98,608),(416,608)):
        dot(d,x,y,12,"#263443","#a7b9c6",2)
    d.rectangle((113,522,400,549),fill="#171e26",outline=GOLD,width=2)
    for i in range(8):
        x=121+i*37
        d.rectangle((x,402,x+11,528),fill="#171e26",outline=GOLD,width=2)
    arrow(d,466,403,402,413,CYAN)
    text(img,"ช่องครีบ",398,363,23,WHITE,"center")
    text(img,"ช่องฐาน",406,566,23,WHITE,"center")
    caption(img,big,small)


def thermal_section(img,p,big,small):
    d=ImageDraw.Draw(img)
    rect(d,(42,284,499,693),13,"#121d29","#47606b",2)
    layers=((116,600,426,642,"#1e776b","แผงวงจร"),
            (198,552,337,599,"#ba5639","ชิป"),
            (142,510,386,551,"#cc9957","ฐานโลหะ"))
    for x,y,x1,y1,hue,label in layers:
        rect(d,(x,y,x1,y1),4,hue,"#aeb9bd",1)
        text(img,label,(x+x1)/2,y+10,19,WHITE,"center")
    for i in range(8):
        x=151+i*30
        rect(d,(x,346,x+13,512),2,"#b98951" if i in (3,4) else "#748da1","#aebec9")
    strength=ease((p-.45)/.12)
    for i,x in enumerate((181,242,302,365)):
        arrow(d,x,500,x,500-125*strength,GOLD,3)
    caption(img,big,small)


def process_trace(img,p,big,small):
    d=ImageDraw.Draw(img)
    rect(d,(52,297,488,700),14,"#142330","#4a5b67",2)
    rows=(("01","แม่พิมพ์","กำหนดรูปครีบ"),("02","ฐานโลหะ","รับความร้อนจากชิป"),("03","ครีบและช่องลม","ส่งต่อความร้อนสู่อากาศ"))
    for i,(index,title,detail) in enumerate(rows):
        appear=ease((p-.39-i*.095)/.075)
        if appear<=0:
            continue
        y=324+i*120
        x=68+21*(1-appear)
        if i:
            d.line((110,y-31,110,y+16),fill=GOLD,width=2)
        rect(d,(x,y,470,y+91),9,"#233546",GOLD if i<2 else CYAN,1)
        dot(d,x+40,y+43,24,"#16242f",GOLD if i<2 else CYAN,2)
        text(img,index,x+40,y+33,20,GOLD if i<2 else CYAN,"center")
        text(img,title,x+84,y+13,26,WHITE)
        text(img,detail,x+84,y+56,19,"#b4cad2",bold=False)
    caption(img,big,small)


@lru_cache(maxsize=1)
def factory_plate():
    path=Path(__file__).resolve().parent/"assets/factory-extrusion.png"
    with Image.open(path) as asset:
        return ImageOps.fit(asset.convert("RGB"),(560,570),centering=(.55,.67))


def factory_insert(img,p,big,small):
    d=ImageDraw.Draw(img)
    phase=ease(p/.29)
    width=540-round(40*phase)
    height=540-round(36*phase)
    x=round(20+30*phase)
    y=round(15+23*phase)
    shot=factory_plate().crop((min(x,560-width),min(y,570-height),
                              min(x,560-width)+width,min(y,570-height)+height))
    shot=shot.resize((468,456),Image.Resampling.LANCZOS)
    mask=Image.new("L",shot.size)
    ImageDraw.Draw(mask).rounded_rectangle((0,0,467,455),13,fill=255)
    img.paste(shot,(36,267),mask)
    d.rounded_rectangle((36,267,504,723),13,outline="#b3956f",width=2)
    rect(d,(49,282,201,315),7,"#14212d","#b3956f")
    text(img,"ภาพจำลองโรงงาน",125,288,17,WHITE,"center")
    caption(img,big,small)
