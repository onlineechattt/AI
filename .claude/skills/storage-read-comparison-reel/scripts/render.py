"""Animated comparison of a hard-drive seek and a solid-state read."""
import math

from explainer import run_explainer
from reelkit import dot, text

INK, CYAN, ORANGE = "#edf8ff", "#62dfec", "#ffa66d"


def artwork(image, draw, chapter, phase):
    text(image, "ฮาร์ดดิสก์", 330, 513, 49, ORANGE, True, "center")
    text(image, "เอสเอสดี", 771, 513, 49, CYAN, True, "center")
    draw.line((540,502,540,1348), fill="#26394c", width=2)
    x,y,r = 329,810,176
    for circle in range(r, 35, -24):
        dot(draw,x,y,circle,"#1b3045" if circle%3 else "#13293a", "#34536b", 3)
    rotation = 7*phase
    for index in range(16):
        angle=rotation+math.tau*index/16
        reach=111 if chapter==0 else 79+24*(index%4)
        dot(draw,x+reach*math.cos(angle),y+reach*math.sin(angle),8,ORANGE if index<4 else "#52718a")
    dot(draw,x,y,30,"#0c1524","#6d8ca0",5)
    angle = -.50 if chapter==0 else -.50+math.sin(phase*10)*.56
    head=(x+112*math.cos(angle),y+112*math.sin(angle))
    draw.line(((482,970),head), fill="#e8aa85", width=17)
    dot(draw,482,970,23,"#334962",ORANGE,6)
    dot(draw,*head,15,ORANGE)
    draw.rounded_rectangle((614,622,927,1012), radius=32, fill="#173c43", outline="#428388", width=4)
    for k in range(8):
        row,col=divmod(k,2)
        left, top = 644+132*col,665+78*row
        lit = (k == int(phase*9)%8) or (chapter==2 and k%2==0)
        draw.rounded_rectangle((left,top,left+109,top+55), radius=9, fill=CYAN if lit else "#224d59")
    for i in range(10):
        draw.rectangle((645+i*27,985,660+i*27,1020),fill="#ceac62")
    for i,(title,sub,color) in enumerate([("หัวอ่านเคลื่อนที่","จานต้องหมุนผ่านหัวอ่าน",ORANGE),
                                          ("ตัวควบคุมอ่านชิป","ไม่มีชิ้นส่วนหมุน",CYAN)]):
        center=[330,770][i]
        text(image,title,center,1101,43,color,True,"center",380)
        text(image,sub,center,1170,33,INK,False,"center",385)
    text(image,"ภาพจำลองการอ่านข้อมูล",540,1332,31,"#8eabc1",False,"center")


if __name__ == "__main__":
    run_explainer("storage","ข้อมูลอยู่ไหน?","ฮาร์ดดิสก์กับเอสเอสดีอ่านไฟล์ต่างกันอย่างไร",
                  ("#0b1322","#101e30",INK,CYAN),
                  ["ข้อมูลอยู่ติดกัน","เมื่อข้อมูลกระจาย","ชิปหน่วยความจำ"],
                  [("หัวอ่านอ่านต่อเนื่องได้","เพราะขยับไปตำแหน่งใหม่ไม่บ่อย"),
                   ("หัวอ่านย้ายแทร็ก แล้วรอจานหมุน","จนข้อมูลมาถึงตำแหน่งที่อ่านได้"),
                   ("เอสเอสดีไม่ต้องรอชิ้นส่วนเคลื่อนที่","การอ่านแบบสุ่มจึงมักตอบสนองเร็วกว่า")],artwork)
