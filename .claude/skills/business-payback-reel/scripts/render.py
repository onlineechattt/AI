"""Render the supplied coin-fuel case study with editable data and timed voice."""
import argparse
from bisect import bisect_right
import json
import math
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from model import calculate

W,H,FPS = 540,960,30
INK=(13,31,34); PAPER=(250,248,238); ACCENT=(253,197,87)
MUTED=(73,91,90); GREEN=(22,110,86); RED=(168,52,54)

def write_text(text, xy, size, color, image, directory, bold=False, width=445):
    path=Path(directory)/'type.png'
    subprocess.run(['pango-view','--no-display','--pixels','--margin=0',
                    '--background=transparent','--wrap=word-char','--width',str(width),
                    '--foreground','#%02x%02x%02x'%color,'--font',f"Noto Sans Thai {'Bold ' if bold else ''}{size}",
                    '--markup','--text',escape(text),'--output',str(path)],check=True)
    with Image.open(path) as file:
        layer=file.convert('RGBA')
    box=layer.getbbox()
    if box:
        image.paste(layer.crop(box),xy,layer.crop(box))

def scene_card(i, case, data, folder):
    tile=Image.new('RGB',(W,489),PAPER)
    draw=ImageDraw.Draw(tile)
    def put(text,x,y,size=23,color=INK,bold=False,width=465):
        write_text(text,(x,y),size,color,tile,folder,bold,width)
    def line(y):
        draw.line((32,y,505,y),fill=(201,211,205),width=1)
    def baht(value):
        return f'{value:,.0f} บาท'
    titles=['ลงทุนแล้วคืนทุนกี่เดือน?','เงินก้อนแรกจ่ายอะไร','ขาย 1 ลิตร เหลือเท่าไร',
            'ยอดขายกับเงินสดที่เหลือ','ขายต่างกัน คืนทุนต่างกัน','ก่อนตัดสินใจซื้อ','ต้องขายวันละกี่ลิตร?']
    put(case['title'],32,29,19,GREEN,True)
    put(titles[i],32,75,38,INK,True)
    if i==0:
        put(baht(data['capital']),32,155,71,GREEN,True)
        put('เงินเริ่มต้นรวมสต๊อกและเงินหมุน',34,258,26,INK)
        put('ตู้เดียว • มีพื้นที่อยู่แล้ว',34,323,24,MUTED)
    elif i==1:
        for index,item in enumerate(case['upfront']):
            y=150+index*62
            put(item['label'],32,y,23,INK,False,290)
            put(baht(item['baht']),354,y,20,GREEN,True,139)
            line(y+43)
        put('รวม '+baht(data['capital']),32,346,37,GREEN,True)
    elif i==2:
        pairs=[('ขาย',case['price_per_liter']),('ซื้อและขนส่ง',case['landed_cost_per_liter']),('ค่าใช้จ่ายผันแปร',case['variable_per_liter'])]
        for index,(label,value) in enumerate(pairs):
            y=148+index*51
            put(label,32,y,24)
            put(f'{value:,.2f} บาท/ลิตร',335,y,20,GREEN,True,174)
        line(305)
        put(f'เหลือ {data["margin"]:,.2f} บาท/ลิตร',32,326,30,GREEN,True)
        put('ก่อนหักค่าใช้จ่ายคงที่ '+baht(case['fixed_monthly'])+'/เดือน',34,380,20,MUTED,False,475)
    elif i==3:
        row=data['rows'][1]
        put(f'{row["liters_day"]:g} ลิตร/วัน × {case["days_per_month"]} วัน',32,143,29,GREEN,True)
        put('ยอดขาย '+baht(row['revenue'])+'/เดือน',32,203,27,INK)
        put('เงินสดเหลือ '+baht(row['cash'])+'/เดือน',32,256,27,INK)
        put(f"คืนทุนประมาณ {row['months']:,.0f} เดือน" if row['months'] is not None else 'ยังไม่คืนทุน',32,324,38,GREEN,True)
        put('ก่อนภาษีและดอกเบี้ย',34,384,20,MUTED)
    elif i==4:
        for index,row in enumerate(data['rows']):
            y=146+index*63
            cash=row['cash']
            color=RED if cash<0 else GREEN
            draw.rounded_rectangle((32,y+29,32+round(170*min(1,float(abs(cash))/max(1,max(float(abs(r['cash'])) for r in data['rows'])))),y+34),2,fill=color)
            put(f"{row['liters_day']:g} ลิตร/วัน",32,y,20,INK,True,165)
            put(f"{cash:+,.0f} บาท/เดือน",212,y,19,color,True,181)
            term='ไม่คืนทุน' if row['months'] is None else f"~{row['months']:,.0f} เดือน"
            put(term,413,y,17,color,True,96)
        rent=case['additional_rent_monthly']
        put(f'ถ้าเช่าเพิ่ม {rent:,.0f} บาท/เดือน',32,350,22,INK,True)
        put(f'กรณีกลางเหลือ {data["rows"][1]["after_rent"]:,.0f} บาท/เดือน',32,389,19,MUTED)
    elif i==5:
        for index,label in enumerate(('นับรถและสำรวจคู่แข่ง','ขอราคาน้ำมันส่งถึงจุดขาย','เช็กเทศบาล/อบต. และคำรับรองมาตรวัด')):
            y=147+index*72
            draw.ellipse((32,y+5,45,y+18),fill=GREEN)
            put(label,57,y,25,INK,False,440)
        put('ตรวจประเภทกิจการและพื้นที่ก่อนติดตั้ง',32,379,20,MUTED)
    else:
        put(f'{data["daily_cover"]} ลิตร/วัน',32,148,53,GREEN,True)
        put('เฉลี่ยเพื่อครอบคลุมค่าใช้จ่ายรายเดือน',34,221,23,INK)
        line(271)
        put(f'{data["daily_target"]} ลิตร/วัน',32,294,53,GREEN,True)
        put(f'เฉลี่ยเพื่อคืนทุนใน {case["target_months"]} เดือน',34,371,23,INK)
    put('กรณีสมมติ',32,447,17,MUTED)
    return tile

def render(case_file, atlas_file, photo_file, voice, out, folder):
    case=json.loads(case_file.read_text())
    data=calculate(case)
    cards=[scene_card(i,case,data,folder) for i in range(7)]
    starts=json.loads(voice.with_suffix('.marks.json').read_text())
    assert len(starts)==len(cards) and starts[0]==0 and starts==sorted(set(starts))
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(voice)],text=True))+1.3
    atlas=Image.open(atlas_file).convert('RGB')
    w,h=atlas.width//3,atlas.height//2
    panels=[atlas.crop((x*w+2,y*h+2,(x+1)*w-2,(y+1)*h-2)) for y in range(2) for x in range(3)]
    panels.insert(1,Image.open(photo_file).convert('RGB'))
    chart_indices={1}
    badges=[]
    for i in range(7):
        badge=Image.new('RGB',(W,42),INK)
        label='ภาพถ่ายจริง • DSwarthout / CC BY-SA 4.0 • ย่อภาพ' if i in chart_indices else 'ภาพสร้างประกอบ • ไม่ใช่แบบติดตั้ง'
        write_text(label,(25,13),17,PAPER,badge,folder,width=505)
        badges.append(badge)
    ends=[*starts[1:],duration]
    t=np.arange(round(duration*48000))/48000
    bed=.017*np.sin(2*np.pi*110*t)*(.6+.4*np.sin(t*.9)**2)+.008*np.sin(2*np.pi*164.81*t)
    for time in starts[1:]:
        m=(t>=time)&(t<time+.26)
        offset=t[m]-time
        bed[m]+=.017*np.sin(2*np.pi*302*offset)*np.exp(-18*offset)
    bed*=np.minimum(1,t/.7)*np.minimum(1,(duration-t)/1.0)
    audio=Path(folder)/'bed.pcm'
    audio.write_bytes((bed*32767).astype('<i2').tobytes())
    command=['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}',
        '-framerate',str(FPS),'-i','pipe:0','-i',str(voice),'-f','s16le','-ar','48000','-ac','1','-i',str(audio),
        '-filter_complex','[1:a][2:a]amix=duration=longest:normalize=0,alimiter=limit=.94[a]',
        '-map','0:v','-map','[a]','-vf','scale=1080:1920','-c:v','libx264','-threads','4','-preset','veryfast',
        '-crf','19','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(out)]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
        for index in range(math.ceil(duration*FPS)):
            time=index/FPS
            i=bisect_right(starts,time)-1
            progress=(time-starts[i])/(ends[i]-starts[i])
            image=Image.new('RGB',(W,H),INK)
            if i==1:
                original=panels[i]
                zoom=round(378+29*progress)
                pic=ImageOps.contain(original,(zoom,435),Image.Resampling.LANCZOS)
                image.paste(pic,((W-pic.width)//2,(426-pic.height)//2))
            else:
                zoom=1+.09*progress
                original=panels[i]
                cropped=ImageOps.fit(original,(round(W*zoom),round(430*zoom)),
                                     centering=((.35 if i in (0,6) else .5),.51))
                x=(cropped.width-W)//2
                y=(cropped.height-430)//2
                image.paste(cropped.crop((x,y,x+W,y+430)),(0,0))
            image.paste(badges[i],(0,430))
            rise=round(20*max(0,1-(time-starts[i])/.30)**2)
            image.paste(cards[i],(0,471+rise))
            encoder.stdin.write(image.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('FFmpeg render failed')

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('case', 'atlas', 'photo', 'voice', 'output'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    with TemporaryDirectory() as folder:
        fontdir=Path(__file__).resolve().parents[1]/'fonts'
        config=Path(folder)/'fontconfig.xml'
        config.write_text(f'<fontconfig><dir>{escape(str(fontdir))}</dir><cachedir>{escape(folder)}</cachedir></fontconfig>')
        os.environ['FONTCONFIG_FILE']=str(config)
        render(args.case, args.atlas, args.photo, args.voice, args.output, folder)
