"""Render the original Light / Surface motion test against a single narrated take."""
import argparse
from bisect import bisect_right
import json
import math
import os
from functools import lru_cache
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
FONT = ROOT / 'fonts'
W, H, FPS = 540, 960, 30
INK = '#10213e'
COBALT = '#284adf'
ORANGE = '#bb4407'
PAPER = (247, 248, 242)


def clamp(value):
    return max(0, min(1, value))


def ease(value):
    x = clamp(value)
    return x*x*(3-2*x)


def settle(value):
    x = clamp(value)
    return 1-(1-x)**3*math.cos(5*x)


@lru_cache(maxsize=64)
def glyph(value, size, weight, color):
    path = SCRATCH / 'glyph.png'
    subprocess.run(['pango-view', '--no-display', '--pixels', '--background=transparent',
                    '--margin=4', '--font', f'Noto Sans Thai {weight} {size}',
                    f'--foreground={color}', '--markup', '--text', escape(value),
                    '--output', str(path)], check=True, stdout=subprocess.DEVNULL)
    with Image.open(path) as image:
        rgba = image.convert('RGBA')
        return rgba.crop(rgba.getbbox())


def type_at(img, value, x, y, size, color=INK, weight='Bold', align='left', reveal=1):
    if reveal <= 0:
        return
    layer = glyph(value, size, weight, color)
    if align == 'center':
        x -= layer.width/2
    if reveal < 1:
        y += 26*(1-reveal)
        layer = layer.copy()
        layer.putalpha(layer.getchannel('A').point(lambda a: round(a*reveal)))
    img.paste(layer, (round(x), round(y)), layer)


BLUE='#174dbc'
AMBER='#a63e0a'
MUTED='#476083'
STOPS_DEFAULT = ROOT/'timings.json'


@lru_cache(maxsize=1)
def canvas():
    yy,xx=np.mgrid[0:H,0:W]
    light=np.exp(-(((xx-257)/255)**2+((yy-430)/445)**2))[...,None]
    grain=np.random.default_rng(18).normal(0,.8,(H,W,1))
    pic=Image.fromarray(np.uint8(np.clip(np.array((243,247,252))+light*np.array((-19,-12,2))+grain,0,255)))
    d=ImageDraw.Draw(pic)
    for x in range(28,520,24):
        d.line((x,223,x,736),fill='#d0dff3')
    for y in range(223,740,24):
        d.line((28,y,509,y),fill='#d0dff3')
    return pic


def circle(d,x,y,r,fill,outline=None,width=1):
    d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=width)


def polar(x,y,r,turn):
    a=2*math.pi*turn
    return x+r*math.sin(a),y-r*math.cos(a)


def hand(d,x,y,r,turn,color,width):
    end=polar(x,y,r,turn)
    d.line((*polar(x,y,r*.19,turn+.5),*end),fill=color,width=width)
    circle(d,x,y,width+1,color)


def split_reading(hundredths):
    return divmod(hundredths,100)


@lru_cache(maxsize=16)
def face(r):
    n=2*r+14
    pic=Image.new('RGBA',(n,n))
    d=ImageDraw.Draw(pic)
    x=y=n//2
    circle(d,x,y,r+6,'#224774','#10213e',1)
    circle(d,x,y,r+2,'#92adcf')
    circle(d,x,y,r-2,'#f7fbff','#516d96',1)
    for k in range(100):
        inner=r-(18 if k%10==0 else 12 if k%5==0 else 8)*(r/138)
        d.line((*polar(x,y,inner,k/100),*polar(x,y,r-4,k/100)),fill=INK,width=2 if k%5==0 else 1)
        if k%10==0:
            a,b=polar(x,y,r*.70,k/100)
            type_at(pic,str(k),a,b-r*.066,max(9,round(r*.15)),INK,align='center')
    return pic


def dial(img,x,y,r,hundredths,highlight=False):
    layer=face(r)
    img.paste(layer,(round(x-layer.width/2),round(y-layer.height/2)),layer)
    d=ImageDraw.Draw(img)
    sub_y=y+r*.35
    sub_r=r*.20
    circle(d,x,sub_y,sub_r,'#e5eefc','#7294c3',1)
    for k in range(10):
        p=(.75+k/10)%1
        d.line((*polar(x,sub_y,sub_r-6,p),*polar(x,sub_y,sub_r-2,p)),fill=BLUE)
        if k in (0,1,2):
            a,b=polar(x,sub_y,sub_r*.69,p)
            type_at(img,str(k),a,b-4,max(7,round(r*.071)),INK,align='center')
    # A full revolution of the large hand advances the small hand by one tenth turn.
    hand(d,x,sub_y,sub_r*.66,.75+hundredths/1000,BLUE,max(2,r//60))
    hand(d,x,y,r*.89,hundredths/100,AMBER if highlight else '#183352',max(3,r//34))
    if highlight:
        a,b=polar(x,y,r-5,hundredths/100)
        circle(d,a,b,max(2,r//36),AMBER)


def gear(d,x,y,r,turn,tooth,color):
    points=[polar(x,y,r*(1 if j%4 in (1,2) else .86),turn+j/(4*tooth)) for j in range(4*tooth)]
    d.polygon(points,fill=color)
    circle(d,x,y,r*.68,'#d2e2fa','#f4f8ff',2)
    circle(d,x,y,r*.20,'#315f99')


def legend(img,title,detail):
    d=ImageDraw.Draw(img)
    d.rounded_rectangle((36,749,504,846),13,fill='#ffffff',outline='#afc5e1')
    d.line((53,769,53,825),fill=BLUE,width=4)
    type_at(img,title,67,766,26,INK,'Extra-Bold')
    type_at(img,detail,67,807,20,MUTED,'Medium')


def frame(scene, age, duration):
    img=canvas().copy()
    d=ImageDraw.Draw(img)
    label='นาฬิกาวัดแบบก้าน'
    heading=[
        ('เข็มใหญ่ชี้เท่ากัน','ค่าต่างกันได้ยังไง?'),
        ('เริ่มที่จุดอ้างอิง','ตั้งศูนย์ก่อนเปรียบเทียบ'),
        ('เปิดดูข้างใน','การเลื่อนตรงทำให้เข็มหมุน'),
        ('อ่านขีดบนเข็มใหญ่','หนึ่งขีดเท่ากับ 0.01 มม.'),
        ('เข็มกลับที่เดิม','แต่เพิ่มไปหนึ่งรอบเต็ม'),
        ('ดูสองเข็มแล้วบวก','รอบเต็ม + เศษรอบ'),
    ][scene]
    type_at(img,label,36,57,20,BLUE,'Semi-Bold')
    d.line((36,91,504,91),fill='#a4bddd')
    type_at(img,heading[0],36,111,44,INK,'Extra-Bold')
    type_at(img,heading[1],36,179,24,BLUE,'Medium')
    if scene in (0,5):
        shift=16*(1-settle(age/.72))
        for x,value,name in ((145,35,'ชุดแรก'),(395,135,'ชุดที่สอง')):
            dial(img,x,464+shift,104,value,True)
            type_at(img,name,x,602,23,BLUE,align='center')
            if scene==5:
                type_at(img,f'{value/100:.2f} มม.',x,648,32,AMBER,align='center')
        d.line((270,337,270,683),fill='#94b1d8',width=1)
        if scene==0:
            legend(img,'ตำแหน่งเดียวกันที่ขีด 35','คำตอบอยู่ที่เข็มย่อยทั้งสองชุด')
        else:
            legend(img,'รอบเต็ม × 1 มม. แล้วบวกขีด','ตัวอย่างนี้ขีดละ 0.01 มม. ตรวจสเปกรุ่นก่อนใช้')
    elif scene==1:
        travel=ease((age-7)/2.5)
        y=676-28*travel
        d.rounded_rectangle((119,710,421,731),8,fill='#366592')
        d.rounded_rectangle((166,y,375,710),7,fill='#bacfeb',outline='#668bb8',width=2)
        d.rounded_rectangle((242,498,298,588),10,fill='#82a6ce',outline='#426a9a',width=2)
        d.rounded_rectangle((258,556-28*travel,282,y),7,fill='#254c78')
        circle(d,270,y-8,8,'#d97438')
        dial(img,270,405,116,35*travel,True)
        d.line((280,y-8,383,y-35),fill=AMBER,width=2)
        type_at(img,'หัวสัมผัส',349,y-61,19,AMBER)
        legend(img,'ผิวชิ้นงานขยับ หัวสัมผัสขยับตาม','ค่าที่อ่านคือระยะต่างจากผิวอ้างอิง')
    elif scene==2:
        travel=ease((age-1.4)/5.2)
        y=346-92*travel
        d.rounded_rectangle((72,283,468,686),24,fill='#113162',outline='#345b93',width=2)
        d.line((105,526,434,526),fill='#3a5f99')
        d.rounded_rectangle((113,y,141,y+267),8,fill='#628abb',outline='#abc3df')
        for k in range(14):
            yy=y+25+k*13
            d.rectangle((141,yy,158,yy+7),fill='#a3c5eb')
        phase=92*travel/(math.tau*69)
        gear(d,218,453,68,phase,33,'#739ac8')
        gear(d,338,453,62,-phase*68/62,30,'#e9a66b')
        hand(d,338,453,50,-phase*68/62,'#76401d',4)
        type_at(img,'เฟืองสะพาน',113,571,21,'#f1f7ff')
        type_at(img,'เฟืองส่งไปแกนเข็ม',235,571,21,'#f1f7ff')
        type_at(img,'ภาพตัดจำลอง',270,648,18,'#b6ceed',align='center')
        legend(img,'แกนเลื่อน → เฟืองหมุน → เข็มขยับ','ตำแหน่งภายในแสดงเป็นภาพจำลอง')
    else:
        turning=scene==4
        progress=ease((age-(2.1 if turning else 4.6))/(4.1 if turning else 3.0))
        value=35+100*progress if turning else 35*progress
        dial(img,270,459,180,value,progress>.985)
        if age>=(10.8 if turning else 9.12):
            full, marks=split_reading(round(value))
            label=f'{value/100:.2f} มม.'
            type_at(img,label,270,680,53,AMBER,'Extra-Bold','center')
            detail=f'{full} รอบเต็ม + {marks} ขีด'
        else:
            detail='ดูการเคลื่อนของเข็มทั้งสอง'
        legend(img,'เข็มย่อยบอกจำนวนรอบเต็ม' if turning else 'อ่านจำนวนขีดจากเข็มใหญ่',detail)
    type_at(img,'',270,892,18,MUTED,'Medium','center')
    return img


def make_audio(total, starts):
    hz=48000
    bed=np.zeros(round(total*hz),dtype=np.float32)
    rng=np.random.default_rng(313)
    def pulse(t,f,gain,span=.22,noise=.0):
        a=round(t*hz)
        x=np.arange(min(round(span*hz),len(bed)-a))/hz
        env=np.minimum(x/.014,1)*np.exp(-x*18)
        bed[a:a+len(x)]+=gain*env*((1-noise)*np.sin(2*np.pi*f*x)+noise*rng.normal(0,.4,len(x)))
    notes=(110.0,164.81,146.83,220.0,130.81,196.0)
    for i,t in enumerate(np.arange(.21,total,.57)):
        pulse(t,notes[i%len(notes)],.019,.42)
    for i,t in enumerate(starts):
        pulse(t+.24,460+i*48,.055,noise=.38)
    for start,offset in ((starts[1],7),(starts[2],1.4),(starts[3],4.6),(starts[4],2.1)):
        for n in range(5):
            pulse(start+offset+n*.42,620+n*20,.037,noise=.65)
    bed[-hz//2:]*=np.linspace(1,0,hz//2)
    return bed


def main():
    global SCRATCH
    parser=argparse.ArgumentParser()
    parser.add_argument('--voice',type=Path)
    parser.add_argument('--timings',type=Path,default=STOPS_DEFAULT)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--still',type=float)
    args=parser.parse_args()
    starts=json.loads(args.timings.read_text())
    if len(starts)!=6 or starts[0]!=0 or sorted(set(starts))!=starts:
        parser.error('Six strictly increasing scene starts beginning at zero are required')
    with TemporaryDirectory() as tmp:
        SCRATCH=Path(tmp)
        fc=SCRATCH/'fonts.conf'
        fc.write_text(f'<fontconfig><dir>{escape(str(FONT))}</dir><cachedir>{escape(tmp)}</cachedir></fontconfig>')
        os.environ['FONTCONFIG_FILE']=str(fc)
        if args.still is not None:
            scene=bisect_right(starts,args.still)-1
            frame(scene,args.still-starts[scene],14).save(args.output)
            return
        if args.voice is None:
            parser.error('--voice is required for video')
        audio=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(args.voice)]))
        if audio<=starts[-1]:
            parser.error('Voice must extend past the last scene start')
        total=math.ceil((audio+.58)*FPS)/FPS
        sound=SCRATCH/'bed.f32'
        make_audio(total,starts).tofile(sound)
        args_ff=['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}',
                 '-framerate',str(FPS),'-i','pipe:0','-i',str(args.voice),'-f','f32le','-ar','48000','-ac','1','-i',str(sound),
                 '-filter_complex','[1:a]apad[v];[v][2:a]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.89:level=0[a]',
                 '-map','0:v','-map','[a]','-vf','scale=1080:1920:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','fast',
                 '-crf','19','-c:a','aac','-b:a','160k','-movflags','+faststart','-t',str(total),str(args.output)]
        stops=[*starts,total]
        with subprocess.Popen(args_ff,stdin=subprocess.PIPE) as proc:
            for i in range(round(total*FPS)):
                t=i/FPS
                scene=bisect_right(starts,t)-1
                proc.stdin.write(frame(scene,t-stops[scene],stops[scene+1]-stops[scene]).tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError('FFmpeg failed')


if __name__=='__main__':
    main()
