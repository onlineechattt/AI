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


def tiles(img,value,x,y,hue=WHITE,size=48):
    d=ImageDraw.Draw(img)
    width=size*1.10
    for i,ch in enumerate(str(value)):
        left=x+i*(width+6)
        rect(d,(left,y,left+width,y+size*1.27),8,"#142a29",
             "#4e7067" if hue==WHITE else hue,1)
        text(img,ch,left+width/2,y+8,round(size*.86),hue,"center")


def fractions(img,n,k,y,p,show_labels=True):
    d=ImageDraw.Draw(img)
    for i in range(n):
        x=45+i*451/n
        w=451/n-7
        lit=i<k and p>i*.06
        rect(d,(x,y,x+w,y+55),7,"#153c37" if lit else "#152624",CYAN if lit else "#34524c",2)
        if show_labels:
            text(img,f"1/{n}",x+w/2,y+14,20,CYAN if lit else "#9fb4ae","center")


def percent_cut(img,s,p):
    d=ImageDraw.Draw(img)
    whole,selected=(4,1) if s==1 else (4,3)
    n=60 if s==1 else 40
    dot(d,269,302,42,"#203d32",CYAN,2)
    text(img,n,270,278,41,WHITE,"center")
    order=ease((p-.20)/.26)
    for i in range(whole):
        x=270+(-165+i*110)*order
        y=333+154*order
        arrow(d,270,345,x,y,GOLD if i<selected else "#4c7769")
        if order>.13:
            rect(d,(x-42,y,x+42,y+68),9,"#1b3731",CYAN if i<selected else "#45665d",2)
            text(img,n//whole,x,y+12,32,CYAN if i<selected else WHITE,"center")
    label="เลือก 1 ช่องจาก 4" if s==1 else "เลือก 3 ช่องจาก 4"
    text(img,label,270,611,36,CYAN,"center")


def math(img,s,age,duration):
    p=age/duration
    d=ImageDraw.Draw(img)
    data=[
        ("25% ของ 80 ได้เท่าไร?","เห็นคำตอบก่อน แล้วดูวิธีคิด","25","80","20","25% = 1/4","จึงคิดได้ด้วยการหาร 4"),
        ("25% ของ 60","แยกเป็น 4 ส่วนเท่า ๆ กัน","25","60","15","60 ÷ 4 = 15","เอาเพียงหนึ่งส่วนจากทั้งหมดสี่ส่วน"),
        ("12.5% คิดยังไง?","ครึ่งหนึ่งของ 25%","12.5",None,None,"1/4 ÷ 2 = 1/8","จึงหาร 8 ได้เลย"),
        ("75% ของ 40","เอาหนึ่งในสี่มา 3 ส่วน","75","40","30","40 ÷ 4 × 3 = 30","หนึ่งส่วนคือ 10 · สามส่วนคือ 30"),
        ("ลองคิดด้วยตัวเอง","25% ของ 72","25","72","?","หยุดคิดก่อนเฉลย","ใช้วิธีเดียวกับโจทย์เปิด"),
        ("เฉลย 18","25% ของ 72","25","72","18","72 ÷ 4 = 18","25% → ÷4   ·   12.5% → ÷8   ·   75% → ÷4 ×3"),
    ]
    title,sub,percent,base,answer,summary,small=data[s]
    header(img,title,sub,CYAN)
    if s in (1,3) and .20<=p<.56:
        percent_cut(img,s,p)
        caption(img,"แบ่งเท่า ๆ กัน 4 ส่วน","แต่ละช่องแทนหนึ่งในสี่ของจำนวนเดิม",hue=CYAN)
        return
    if s==2:
        tiles(img,"12.5",130,306,GOLD)
        text(img,"%",380,315,34,GOLD)
        fractions(img,4,1,458,p)
        arrow(d,270,528,270,566,CYAN)
        fractions(img,8,1,588,p)
        if p>.46:
            text(img,"÷ 8",270,673,44,CYAN,"center")
    else:
        tiles(img,percent,65,307,GOLD,49)
        text(img,"%  ของ",217,327,26)
        tiles(img,base,331,307,WHITE,49)
        n=4
        if s==3 and p>.48:
            fractions(img,n,3,452,p)
        else:
            fractions(img,n,0 if s==4 else 1,452,p)
        reveal=(.13,.51,.48,.83,0,.12)[s]
        if p>=reveal:
            rise=1-ease((p-reveal)/.11)
            yy=574+rise*15
            rect(d,(152,yy,389,yy+87),13,"#102f2b",CYAN if s!=4 else GOLD,2)
            text(img,"=  "+answer,270,yy+15,51,CYAN if s!=4 else GOLD,"center")
        elif s in (1,3):
            text(img,"÷ 4" if s==1 else "10 ต่อส่วน",270,592,42,CYAN,"center")
    caption(img,summary,small,hue=CYAN)


