"""Pixel-art cutaway of a stovetop moka pot."""
import math

from PIL import Image, ImageDraw

from explainer import run_explainer
from reelkit import dot, text

INK, CREAM, SKY = "#3b232e", "#ffe2ac", "#57b9bd"


def artwork(image, draw, chapter, phase):
    pixels = Image.new("RGB", (125,133), "#382b42")
    d = ImageDraw.Draw(pixels)
    for row in range(5,130,6):
        d.line((5,row,119,row), fill="#3d2e48")
    d.polygon([(24,18),(83,18),(92,31),(89,62),(80,68),(88,79),(92,109),
               (84,116),(24,116),(15,109),(21,79),(30,68),(19,59),(14,34)],
              fill="#e6b58b",outline="#241b33",width=3)
    d.polygon([(24,29),(81,29),(83,57),(74,62),(34,62),(24,54)], fill="#584157")
    d.polygon([(30,77),(80,77),(86,106),(22,106)], fill="#574d62")
    surface = 89 + int(12*phase) if chapter==2 else 89
    d.polygon([(27,surface),(83,surface),(86,106),(22,106)],fill=SKY)
    d.line((25,surface,84,surface), fill="#a4e0cf", width=2)
    d.rectangle((49,67,63,104), fill="#e8bd8e")
    d.rectangle((52,67,60,101), fill=SKY)
    d.rectangle((32,66,77,75), fill="#744a43", outline="#412d3e")
    for j in range(26):
        d.point((35+(j*7)%40,68+(j*3)%6), fill="#db9e65")
    d.rectangle((50,42,62,67), fill="#f3c99a")
    d.rectangle((53,44,59,66), fill="#7a524a")
    d.rectangle((46,39,66,43),fill="#e8bd8e")
    d.polygon([(21,23),(13,20),(7,26),(17,42),(22,39)],fill="#be967f")
    d.line((86,30,107,31,106,54,92,58), fill="#241b33", width=8)
    d.rectangle((45,12,65,18),fill="#221c31")
    if chapter==0:
        for j in range(10):
            dot(d,33+(j*11)%22, int(100-(phase*25+j*6)%18),1,"#cfedc0")
    if chapter>=1:
        for j in range(8):
            y=101-(phase*85+j*7)%56
            dot(d,55+int(2*math.sin(j)),y,1,CREAM if y<69 else "#cef2d3")
    if chapter==2:
        fill_y=59-round(13*phase)
        d.rectangle((30,fill_y,79,60),fill="#8d4a42")
        d.line((31,fill_y,78,fill_y),fill="#e9a067",width=1)
        for j in range(8):
            x=62+(phase*30+j*3)%18
            dot(d,x,44+int((x-62)*.55),1,CREAM)
    for j in range(8):
        x=29+j*8
        h=5+int(5*abs(math.sin(phase*13+j)))
        d.polygon([(x,125),(x+4,125-h),(x+8,125)],fill="#f1a06d" if j%2 else "#f2c669")
    image.paste(pixels.resize((750,798), Image.Resampling.NEAREST),(165,514))
    text(image,["ห้องล่างสะสมแรงดัน","น้ำร้อนผ่านตะกร้ากาแฟ","กาแฟไหลเข้าห้องบน"][chapter],
         540,1360,36,CREAM,True,"center")


if __name__ == "__main__":
    run_explainer("moka","กาแฟขึ้นมาได้ยังไง?","มองทะลุหม้อโมก้าในสามจังหวะ",
                  ("#fcddac","#382b42",INK,"#963c43"),
                  ["สะสมแรงดัน","ดันน้ำผ่านผงกาแฟ","ไหลออกด้านบน"],
                  [("ไอน้ำสะสมเหนือผิวน้ำ","แรงดันในห้องล่างจึงเพิ่มขึ้น"),
                   ("น้ำร้อนถูกดันขึ้นผ่านกรวย","แล้วผ่านผงกาแฟในตะกร้ากรอง"),
                   ("น้ำกาแฟขึ้นท่อตรงกลาง","ก่อนสะสมในห้องด้านบน")],artwork)
