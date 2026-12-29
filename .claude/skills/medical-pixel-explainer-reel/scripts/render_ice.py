"""Render the original cold-injury benchmark from Gemini narration and scene marks."""
import argparse
from array import array
import io
import json
import math
from pathlib import Path
import random
import subprocess
import tempfile
import wave

from PIL import Image, ImageDraw

W, H = 216, 384
FPS = 30
INK = '#081923'
ICE = '#a6edee'
PAPER = '#fff3db'
TISSUE = ['#ab5668', '#bd6173', '#cc7181', '#d67b8b']


def render_label(text, size, color, font):
    with tempfile.TemporaryDirectory() as directory:
        output = Path(directory) / 'label.png'
        subprocess.run(['pango-view', '--no-display', '--pixels', '--margin=0',
                        '--background=transparent', '--foreground=' + color,
                        '--font=' + font + ' ' + str(size), '--text=' + text,
                        '--output=' + str(output)], check=True)
        return Image.open(io.BytesIO(output.read_bytes())).convert('RGBA')


def tissue():
    image = Image.new('RGB', (W, 145), '#6d4351')
    d = ImageDraw.Draw(image)
    rng = random.Random(815)
    d.rectangle((0, 0, 215, 15), fill='#753144')
    d.rectangle((0, 0, 215, 5), fill='#ffbf98')
    for y in range(6, 20, 4):
        for x in range(-8, W, 9):
            left = x+(y%3)*2
            d.rounded_rectangle((left, y, left+9, y+4), 2, rng.choice(['#f6a286', '#bc646a', '#d47c75']), '#703d4e')
    d.rectangle((0, 20, 215, 84), fill='#ad5c73')
    for y in range(20, 83, 7):
        for x in range(-7, W, 12):
            px = x + rng.randint(0, 6)
            py = y + rng.randint(0, 4)
            d.polygon([(px-3,py+1),(px,py-2),(px+5,py),(px+7,py+4),(px+1,py+6)],
                      rng.choice(TISSUE))
            d.point((px+2, py+1), '#984b63')
    d.rectangle((0, 85, 215, 126), fill='#86584f')
    for y in range(88, 124, 12):
        for x in range(-5, 216, 15):
            a, b = x+rng.randint(0,5), y+rng.randint(0,4)
            d.polygon([(a-4,b),(a,b-5),(a+9,b-4),(a+13,b+2),(a+6,b+9),(a,b+6)],
                      rng.choice(['#d28b58','#e5a96d','#dd9764']), '#a86752')
            d.line([(a-1,b),(a+1,b-3),(a+7,b-2)], fill='#ffc994')
    d.rectangle((0, 127, 215, 144), fill='#843e55')
    for y in range(129,145,4):
        d.line((0,y,216,y), fill='#b75d6d')
    return image


BASE = Image.new('RGB', (W, H), INK)
SKIN = tissue()


def crystal(d, x, y, r, color):
    for dx, dy in [(0, 1), (1, 0), (1, 1), (1, -1)]:
        scale = 0.7 if dx and dy else 1
        a, b = int(dx*r*scale), int(dy*r*scale)
        d.line((x-a, y-b, x+a, y+b), fill=color)
    d.point((x, y), '#ffffff')


def cutaway(frame, chapter, p):
    image = BASE.copy()
    d = ImageDraw.Draw(image)
    origin = [151, 130, 143, 158][chapter]
    image.paste(SKIN, (0, origin))
    d.line((0,origin-1,W,origin-1), fill='#ffd0a3')
    d.line((0,origin+145,W,origin+145), fill='#532f44')
    cx = 108
    for offset in [-43, 43]:
        bx = cx + offset
        path = [(0, origin+73), (33, origin+75), (61, origin+68),
                (105, origin+73), (146, origin+66), (180, origin+73), (216, origin+69)]
        d.line([(bx,origin+73),(bx+7,origin+54),(bx+1,origin+44),(bx+4,origin+27)],
               fill='#702843', width=5)
        d.line([(bx,origin+73),(bx+7,origin+54),(bx+1,origin+44),(bx+4,origin+27)],
               fill='#f58886', width=2)
    for x in [36, 175]:
        follicle = [(x-6,origin-14),(x,origin+10),(x+6,origin+30),(x+3,origin+44)]
        d.line(follicle, fill='#74384b', width=5)
        d.line(follicle, fill='#461f30', width=2)
        d.ellipse((x,origin+40,x+6,origin+47), fill='#783d56', outline='#5f3447')
        for j in range(1,4):
            d.ellipse((x+3+j*3,origin+19+j,x+10+j*3,origin+25+j), fill='#dfa083', outline='#914e5d')
    d.line(path, fill='#712943', width=10)
    d.line(path, fill='#b7475a', width=5 if chapter == 1 else 7)
    for i in range(15):
        x = (i*16 + frame*(.42 if chapter == 1 else 1.35))%216
        left, right = next((a,b) for a,b in zip(path,path[1:]) if a[0]<=x<=b[0])
        y = left[1]+(right[1]-left[1])*(x-left[0])/(right[0]-left[0])
        d.rectangle((x-1, y-1, x+1, y), fill='#ffc595')
    if chapter < 2:
        y = origin-(16+round(43*(1-p)**2) if chapter == 0 else 15)
        d.polygon([(68,y), (85,y-10), (146,y-10), (157,y), (145,y+18), (73,y+18)],
                  '#354c64', '#abd8df')
        d.polygon([(68,y), (85,y-10), (146,y-10), (157,y), (139,y+4), (81,y+4)],
                  '#c7f4ef', ICE)
        d.polygon([(81,y+4),(139,y+4),(145,y+18),(73,y+18)],
                  '#7cbac6')
        fog = random.Random(21)
        for i in range(47):
            f = (frame/30*fog.uniform(.18,.5)+fog.random())%1
            x = cx + int((fog.random()-.5)*(65+f*37))
            yy = y + int((1-f)*15)-round(f*25)
            d.rectangle((x, yy, x+1+(i%5==0), yy+1), fill=['#39647a','#729baf','#b2dfe0'][i%3])
    if chapter == 1:
        d.line((82,origin+18,132,origin+18), fill=ICE)
        for i in range(3):
            z = (p*3+i/3)%1
            yy = origin+53-int(z*37)
            d.line((107, yy-3, 107, yy+3), fill=ICE)
            d.line((104, yy, 107, yy-3, 110, yy), fill=ICE)
    if chapter == 2:
        for i in range(36):
            rng = random.Random(i+107)
            x, y = rng.gauss(cx,23), origin+8+38*rng.random()
            if i/45 < p:
                r = min(7, max(2, int((p-i/45)*13)))
                crystal(d, round(x), round(y), r, ['#84d1d7', '#ccf9e9', '#ecffff'][i%3])
    if chapter == 3:
        height = 6+round(21*(1-(1-p)**3))
        d.polygon([(62,origin+3),(70,origin-height//2),(84,origin-height+5),(98,origin-height),
                   (119,origin-height),(133,origin-height+6),(147,origin-height//2),(154,origin+3)],
                  '#ffd7a3', '#f57379')
        d.line([(66,origin+3),(84,origin-height+8),(100,origin-height+4),(120,origin-height+4),
                (140,origin-height+11),(151,origin+3)], fill='#f6ac85', width=3)
        d.line((96,origin-height+7,115,origin-height+7), fill='#fff9d9', width=2)
        for x, dy in [(85,5),(101,8),(122,10),(136,5)]:
            yy = origin+dy+round(2*math.sin(frame*.13+x))
            d.rectangle((x,yy,x+2,yy+1), fill='#f4ad8f')
    target = [(117,origin-28),(151,origin+68),(114,origin+26),(119,origin-height+3 if chapter==3 else origin)][chapter]
    x, y = target
    d.line([(25,91),(47,91),(x,y)], fill='#153142', width=3)
    d.line([(25,91),(47,91),(x,y)], fill=ICE)
    d.rectangle((x-2,y-2,x+2,y+2), outline=PAPER, fill=INK)
    return image


def sound_bed(path, duration, starts):
    rate = 24000
    samples = array('h')
    for i in range(round(duration * rate)):
        t = i / rate
        fade = max(0, min(1, t/.55, (duration-t)/1.3))
        chord = sum(math.sin(math.tau*f*t) for f in (73.42, 110, 164.81))
        drift = .74 + .26*math.sin(t*1.4)
        ping = 0
        for index, start in enumerate(starts[1:]):
            elapsed = t-start
            if 0 <= elapsed < .8:
                ping += math.sin(math.tau * (293.66+65*index) * elapsed) * (elapsed/.06 if elapsed<.06 else math.exp(-(elapsed-.06)*6))
        samples.append(round(fade * (85*chord*drift + 200*ping)))
    with wave.open(str(path), 'wb') as output:
        output.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
        output.writeframes(samples.tobytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('voice', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--watermark', default='')
    parser.add_argument('--font', default='Thonburi')
    args = parser.parse_args()
    starts = json.loads(args.voice.with_suffix('.marks.json').read_text())
    duration = float(subprocess.check_output(['ffprobe','-v','error','-show_entries',
                                              'format=duration','-of','csv=p=0',str(args.voice)]))
    if len(starts) != 4 or starts[0] != 0 or any(a >= b for a,b in zip(starts, starts[1:])) or starts[-1] >= duration:
        parser.error('Need four verified shot starts and a complete voice track')
    ends = [*starts[1:], duration+.65]
    font = args.font
    title = render_label('แผลไหม้จากความเย็น', 39, PAPER, font + ' Bold')
    bar = render_label('ผิวหนัง  /  ภาพจำลองตัดขวาง', 22, ICE, font)
    watermark = render_label(args.watermark, 19, '#95b5c0', font) if args.watermark else None
    labels = [
        ('น้ำแข็งแห้ง', 'ความเย็นดึงความร้อนออกจากผิว'),
        ('หลอดเลือดหดตัว', 'เลือดไหลผ่านเนื้อเยื่อน้อยลง'),
        ('ผลึกน้ำแข็ง', 'เนื้อเยื่อเย็นจัดจนเกิดผลึก'),
        ('ตุ่มพอง', 'บริเวณที่บาดเจ็บอาจเกิดตุ่มพอง'),
    ]
    overlays = []
    for callout, caption in labels:
        overlays.append((render_label(callout, 25, PAPER, font),
                         render_label(caption, 29, PAPER, font)))
    frames = round(ends[-1]*FPS)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    bed = args.output.with_suffix('.bed.wav')
    sound_bed(bed, ends[-1], starts)
    cmd = ['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
           '-s','648x1152','-r',str(FPS),'-i','pipe:0','-i',str(args.voice),'-i',str(bed),
           '-filter_complex','[1:a]apad=pad_dur=0.65[vo];[vo][2:a]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-3:LRA=8,aresample=48000,alimiter=limit=0.68:level=0:latency=1,volume=-3dB[a]',
           '-map','0:v','-map','[a]',
           '-vf','scale=1080:1920:flags=neighbor','-c:v','libx264','-preset','fast','-crf','17',
           '-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-movflags','+faststart','-shortest',str(args.output)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ffmpeg:
        for frame in range(frames):
            time = frame/FPS
            chapter = max(i for i, start in enumerate(starts) if start <= time)
            p = (time-starts[chapter])/(ends[chapter]-starts[chapter])
            card = cutaway(frame, chapter, p).resize((648,1152), Image.Resampling.NEAREST)
            card.paste(bar, (41,83), bar)
            card.paste(title, (41,117), title)
            callout, caption = overlays[chapter]
            card.paste(callout, (74,238), callout)
            card.paste(caption, (42,940), caption)
            if watermark:
                card.paste(watermark, (42,1020), watermark)
            ffmpeg.stdin.write(card.tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise SystemExit('ffmpeg could not encode the video')


if __name__ == '__main__':
    main()
