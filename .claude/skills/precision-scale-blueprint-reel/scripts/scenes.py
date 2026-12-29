"""Scene painters for the three teaching templates."""
import math as m

from PIL import ImageDraw
from render import BLUEPRINT, CYAN, GOLD, RED, WHITE, caption, dot, ease, rect, text


def header(img, title, subtitle, hue):
    text(img,title,36,122,43,WHITE)
    text(img,subtitle,37,191,23,hue,bold=False)


def arrow(d,x1,y1,x2,y2,color,width=3):
    d.line((x1,y1,x2,y2),fill=color,width=width)
    a=m.atan2(y2-y1,x2-x1)
    d.line(((x2-10*m.cos(a-.5),y2-10*m.sin(a-.5)),(x2,y2),
            (x2-10*m.cos(a+.5),y2-10*m.sin(a+.5))),fill=color,width=width)


def micrometer_body(img,progress,virtual_zero=False):
    d=ImageDraw.Draw(img)
    frame=((186,409),(126,410),(108,438),(104,512),(121,560),(158,601),
           (203,618),(253,613),(300,587),(326,551),(347,490),(351,428))
    d.line(frame,fill="#111c32",width=66,joint="curve")
    d.line(frame,fill="#6784a1",width=51,joint="curve")
    d.line([(x-6,y+7) for x,y in frame],fill="#39556f",width=3,joint="curve")
    d.line([(x+8,y-9) for x,y in frame],fill="#8dacc8",width=3,joint="curve")
    rect(d,(174,389,224,430),4,"#91b2cb","#b9d7ec",2)
    x=286-41*progress
    rect(d,(x,396,333,424),4,"#b7d2e5","#f4f9fa",1)
    rect(d,(330,381,401,446),6,"#38546f","#91b8d0",2)
    rect(d,(368,368,445,459),7,"#6587a2","#a3c7df",2)
    rect(d,(434,385,472,442),5,"#425b75",BLUEPRINT,2)
    for yy in range(377,452,8):
        d.line((390,yy,442,yy),fill="#86a8c4",width=1)
    if not virtual_zero:
        rect(d,(224,393,244,427),2,"#ebb554",GOLD,2)
    d.line((178,407,404,407),fill="#d7f3ff",width=1)
    return x


def micrometer_scale(img,half,move,focus):
    d=ImageDraw.Draw(img)
    edge=354+32*half
    top=347
    rect(d,(44,top,497,648),10,"#101c33","#3f5874",2)
    rect(d,(58,396,edge+17,578),6,"#223952","#5e7791",2)
    rect(d,(edge,379,482,593),6,"#283e56","#6e8fa9",2)
    base_y=487
    d.line((69,base_y,478,base_y),fill=CYAN if focus=="thimble" else "#a9c1d1",width=2)
    for n in range(4,8):
        x=117+70*(n-4)
        ink=GOLD if n==7 and focus=="sleeve" else BLUEPRINT
        d.line((x,base_y,x,base_y-43),fill=ink,width=3 if n==7 else 2)
        text(img,n,x,414,23,ink,"center")
        if x+35<edge:
            d.line((x+35,base_y,x+35,base_y+35),fill=GOLD if n==7 and half else BLUEPRINT,width=2)
    d.line((edge,386,edge,584),fill=GOLD if focus=="sleeve" else "#b4cbd7",width=4)
    for n in range(22,35):
        offset=(n-28)*13 + move
        yy=base_y+offset
        if yy<400 or yy>569:
            continue
        ink=CYAN if n==28 and focus=="thimble" else "#b3cfdf"
        d.line((edge+5,yy,edge+(40 if n%5==0 or n==28 else 27),yy),
               fill=ink,width=4 if n==28 else 2)
        if n in (25,28,30):
            text(img,n,edge+48,yy-9,17,ink)
    if focus=="sleeve":
        arrow(d,326,601,326,530,GOLD)
        text(img,"อ่านขีดที่ยังเห็น",273,604,23,GOLD,"center")
    else:
        arrow(d,421,626,421,base_y+17,CYAN)
        text(img,"ตรงเส้นอ้างอิง",268,606,23,CYAN,"center")


def micro(img,s,age,duration):
    p=age/duration
    d=ImageDraw.Draw(img)
    titles=[
        ("อ่าน 7.28 มม. จากตรงไหน?","ไมโครมิเตอร์วัดนอก · แบบเมตริก"),
        ("ก่อนอ่าน ต้องจับชิ้นงาน","ทั่ง · แกนวัด · ตัวหมุน · แรตเช็ต"),
        ("อ่านปลอกคงที่ก่อน","เห็นขีด 7 แต่ขีด 7.5 ยังไม่โผล่"),
        ("มองขีดที่ตรงเส้นอ้างอิง","ขีดที่ 28 × 0.01 มม."),
        ("อ่านสองส่วน แล้วบวก","ค่าจากปลอก + ค่าจากตัวหมุน"),
        ("ก่อนวัดจริง ตรวจจุดศูนย์","อ่านตรงแนวระดับสายตา"),
    ]
    header(img,*titles[s],BLUEPRINT)
    if s==5 and .14<p<.49:
        zero_check(img,p)
        return
    if s in (0,1,5):
        x=micrometer_body(img,ease(p*2),s==5)
        if s==0:
            text(img,"7.28 มม.",270,664,49,GOLD,"center")
            caption(img,"อ่านจาก 2 สเกล","ปลอกคงที่ + ตัวหมุน",hue=BLUEPRINT)
        elif s==1:
            for i,(label,x1,y1,x2,y2) in enumerate((
                ("ทั่ง",123,345,195,389),("แกนวัด",272,305,x+12,396),
                ("ตัวหมุน",386,531,400,448),("แรตเช็ต",420,313,457,386))):
                if p>i*.08:
                    text(img,label,x1,y1-24,19,GOLD,"center")
                    arrow(d,x1,y1,x2,y2,BLUEPRINT)
            caption(img,"ให้แกนแตะชิ้นงาน","ใช้แรตเช็ตเพื่อคุมแรงสัมผัส",hue=BLUEPRINT)
        else:
            rect(d,(91,665,449,720),9,"#13313e",CYAN,1)
            text(img,"เช็ดผิว · ตรวจศูนย์ · มองตรง",270,679,24,CYAN,"center")
            caption(img,"อ่านปลอก แล้วบวกค่าตัวหมุน","ตรวจคู่มือรุ่นที่ใช้งานจริง",hue=BLUEPRINT)
    elif s==2:
        micrometer_scale(img,0,0,"sleeve")
        text(img,"ปลอก 7.00 มม.",270,679,34,GOLD,"center")
        caption(img,"ขีดครึ่งมิลลิเมตรยังถูกบัง","จึงเริ่มด้วย 7.00 มม.",hue=BLUEPRINT)
    elif s==3:
        alignment=ease((age-2.8)/3.0)
        micrometer_scale(img,0,21*(1-alignment),"thimble")
        if alignment>=1:
            text(img,"28 × 0.01 = 0.28",270,674,34,CYAN,"center")
        caption(img,"ตัวหมุนเพิ่ม 0.28 มม.","อ่านที่เส้นร่วมของขีดทั้งสอง",hue=BLUEPRINT)
    else:
        if p<.50:
            rect(d,(48,331,492,668),14,"#162840","#415d7b",2)
            for i,(word,value,ink) in enumerate((("ปลอกคงที่","7.00",GOLD),("ตัวหมุน","+0.28",CYAN),("ผลรวม","7.28 มม.",WHITE))):
                if p>i*.11:
                    yy=363+i*95
                    text(img,word,77,yy+11,25,ink)
                    text(img,value,466,yy,38,ink,"right")
            caption(img,"7.00 + 0.28 = 7.28 มม.","อ่านตัวเลขถึงหลักร้อยส่วนของมิลลิเมตร",hue=BLUEPRINT)
        else:
            micrometer_scale(img,1,0,"sleeve")
            caption(img,"ถ้าเห็นขีดครึ่ง ให้นับด้วย","ตัวอย่างปลอกนี้อ่านได้ 7.50 มม.",hue=BLUEPRINT)


def zero_check(img,p):
    d=ImageDraw.Draw(img)
    for i,(label,hue,offset) in enumerate((("ศูนย์ตรง",CYAN,0),("ศูนย์คลาด",RED,23))):
        x=35+i*241
        rect(d,(x,330,x+229,660),13,"#172b41","#45617e",2)
        text(img,label,x+114,351,26,hue,"center")
        d.line((x+15,493,x+115,493),fill=hue,width=4)
        rect(d,(x+110,426,x+211,573),6,"#314c68","#8ba8c1",2)
        for j in range(7):
            y=493+(j-3)*13+offset
            d.line((x+113,y,x+143,y),fill=hue if j==3 else "#93aebd",width=3)
        text(img,"0",x+168,482+offset,26,hue,"center")
        arrow(d,x+99,606,x+109,507,hue)
    caption(img,"ตรวจศูนย์เมื่อหน้าสัมผัสปิด","จุดอ้างอิงควรตรงกันก่อนอ่านค่า",hue=BLUEPRINT)


