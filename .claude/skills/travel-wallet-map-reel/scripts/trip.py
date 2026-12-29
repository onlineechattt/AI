"""Render artwork on the sound clock. CLI takes preset, checked cues, WAV and output."""
from landmarks import *
from scipy.interpolate import PchipInterpolator as Curve
from PIL import ImageOps
english = os.environ.get('CLIP_LANGUAGE', 'th').lower() == 'en'

def local(th, en):
    return en if english else th

name,marks,wav,out=sys.argv[1:5];cfg=json.load(open(ROOT/'examples'/(name+'-trip.json')))
folder=assets/name
sg=cfg['flag']=='Singapore'
sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav]))
subs=cfg['subs'];times=np.array([x[0] for x in json.load(open(marks))]+[sec+1.44])
assert len(subs)+1==len(times) and np.min(np.diff(times))>.21 and times[-2]<sec
charges=cfg['charges'];budget=cfg['budget'];total=sum(a for i,b,a in charges);change=budget-total;end=cfg['sum']
assert change>=0 and all(q[2]>0 and q[0]<end for q in charges)
span=cfg['span'];s=Stage(folder,int(os.environ.get('WIDTH','1080')),1.35,span)
g=Theatre(s);landmarks(g)
gold='#ffe32e';mint='#62ff9a';red='#ff998b';ink='#111419'
def luminous(c):
 x,y=np.mgrid[-1:1:240j,-1:1:240j];m=Image.new('RGBA',(240,240),c)
 m.putalpha(Image.fromarray((np.exp(-(x*x+y*y)*4.75)*254).astype('u1')));return s.texture(m)
g.glows=list(map(luminous,['#fc52aa','#36caff','#ff9742']));glow=luminous('#ffb516')
def txt(text,x=540,y=1400,sz=72,c='#ffffff',a=1,sc=1,mw=946):
 s.text(text,x,y,sz,c,a,True,4 if sz>42 else 2,7 if sz>42 else 3,sc,maxw=mw)
def place(im,letter,x,y):
 im.alpha_composite(letter,(int(x-letter.width/2),int(y-letter.height/2)))
@lru_cache(120)
def card(title,sub,charge=False):
 a=lettering(title,48 if charge else 47,'#ffffff' if charge else gold,True,0,0,514);b=lettering(sub,49 if charge else 36,ink if charge else '#ffffff',True,0,0,465)
 w=a.width+72+b.width if charge else max(a.width,b.width)+157;h=98 if charge else 140
 im=Image.new('RGBA',(w,h));p=ImageDraw.Draw(im);p.rounded_rectangle((0,0,w-1,h-1),25,fill=(7,14,19,243))
 if charge:
    p.rounded_rectangle((w-b.width-34,0,w-1,h-1),23,fill=mint if sub!=local('จ่ายแยก', 'Extra') else red)
    place(im,a,a.width/2+18,h/2);place(im,b,w-b.width/2-17,h/2)
 else:
    p.ellipse((24,27,110,113),fill='#b97e32',outline='#ffdb92',width=4)
    p.ellipse((45,45,89,89),outline='white',width=6);p.ellipse((61,61,73,73),fill='white');p.polygon([(49,78),(67,103),(85,78)],fill='white')
    place(im,a,124+a.width/2,48);place(im,b,124+b.width/2,99)
 return s.texture(im)
@lru_cache(24)
def ring(d,col,stroke):
 m=Image.new('RGBA',(d,d));ImageDraw.Draw(m).ellipse((2,2,d-3,d-3),fill=None if stroke else col,outline=col,width=max(1,stroke))
 return s.texture(m)
@lru_cache(12)
def photo(index,circle):
 w,h=(242,242) if circle else (480,347)
 m=Image.new('RGBA',(w,h));p=ImageDraw.Draw(m);(p.ellipse if circle else p.rounded_rectangle)((0,0,w-1,h-1),fill='white')
 f=ImageOps.fit(Image.open(folder/f'p{index}.jpg'),(w-14,h-14))
 r=Image.new('L',f.size);d=ImageDraw.Draw(r)
 (d.ellipse if circle else d.rounded_rectangle)((0,0,w-15,h-15),fill=255);m.paste(f,(7,7),r)
 return s.texture(m)
white=s.texture(Image.new('RGBA',(4,250),'white'))
def ping(x,y,a,t,col=gold,sc=1):
 q=(t*.91)%1;s.pic(glow,x,y,a*.91,sc);s.pic(ring(280,col,4),x,y,(1-q)*a,.16+1.31*q*sc)
 s.pic(ring(42,col,0),x,y,a,sc);s.pic(ring(20,'white',0),x,y,a,sc)
def loc(x,y,a,t,title,sub,j):
 ping(x,y,a,t);fy=min(y-116,max(515 if j<0 else 780,y-(373 if j<0 else 180)))
 s.pic(white,x,(fy+y)/2,a*.9,1,(y-fy)/250)
 ca=card(title,sub);xx=np.clip(x,ca.width/2+45,1035-ca.width/2)
 s.pic(ca,xx,fy+30*(1-a),a,.86+.14*a)
 if j>=0:s.pic(photo(j,False),np.clip(x,295,785),fy-270-21*(1-a),a,.86+.14*a+.021*sin(t*1.8))
# Regional relief and overlaid flag silhouettes, from a geographic crop of Natural Earth.
def region():
 w=2300;im=Image.open(assets/'world.jpg').convert('RGBA').resize((w,w))
 for c in ['Thailand',cfg['flag']]:
    mask=Image.new('L',im.size);d=ImageDraw.Draw(mask)
    for chain in json.load(open(assets/(c+'.json'))):
        pts=[((x-83)*w/50,(29-y)*w/50) for x,y in chain];d.polygon(pts,fill=255)
    if c=='Singapore':
        x,y=geo(*cfg['flight']);x,y=x*w,y*w;d.ellipse((x-80,y-80,x+80,y+80),fill=255)
    x,y,x2,y2=mask.getbbox()
    stripes=Image.new('RGBA',im.size);p=ImageDraw.Draw(stripes)
    colors=['#d92132','white','#202772','#202772','white','#db2332'] if c=='Thailand' else ['#e62c35','white']
    for i,col in enumerate(colors):p.rectangle((x,y+i*(y2-y)/len(colors),x2,y+(i+1)*(y2-y)/len(colors)),fill=col)
    if c=='Singapore':
        p.ellipse((x+35,y+22,x+88,y+73),fill='white');p.ellipse((x+47,y+20,x+96,y+70),fill='#e62c35')
        for a in np.arange(5)*tau/5:
            cx=x+92+17*sin(a);cy=y+46-17*cos(a);p.ellipse((cx-4,cy-4,cx+4,cy+4),fill='white')
    im.paste('#3b211a',(0,9),mask.filter(ImageFilter.GaussianBlur(6)));im.paste('white',(0,0),mask.filter(ImageFilter.MaxFilter(7)))
    im.paste(Image.blend(stripes,im,.12),(0,0),mask)
 result=Image.new('RGBA',(w,w+435));result.paste(im);result.paste(im.crop((0,w-435,w,w)).transpose(Image.Transpose.FLIP_TOP_BOTTOM),(0,w));return s.texture(result)
tau=2*pi
def geo(x,y):return np.array([(x-83)/50,(29-y)/50])
world=region()
def plane():
 m=Image.new('RGBA',(180,180));p=ImageDraw.Draw(m)
 p.polygon([(90,4),(101,16),(101,65),(172,110),(172,126),(101,99),(97,147),(125,165),(125,173),(90,167),(55,173),(55,165),(83,147),(79,99),(8,126),(8,110),(79,65),(79,16)],fill='white',outline=ink,width=3)
 p.rounded_rectangle((83,24,97,57),6,fill='#23b6cc')
 return m.rotate(-154 if sg else -146,resample=Image.Resampling.BICUBIC)
jet=s.texture(plane())
def flight(t,i,a):
 u=ease((i-4.15)/(2.85 if sg else 4.7));origin=geo(100.75,13.69);dest=geo(*cfg['flight'])
 scale=(1.33 if sg else .874)+.03*cos(u*pi*2);mid=.5*(origin+dest);pos=np.array([540,819])+(.5-mid)*world.width*scale
 s.pic(world,pos[0],pos[1]+217.5*scale,a,scale)
 def xy(v):return pos+((1-v)*origin+v*dest-.5)*world.width*scale+np.array([115,-26])*sin(pi*v)
 x,y=xy(0);ping(x,y,a,t);txt(local('กรุงเทพฯ', 'Bangkok'),x+102,y-67,57,'#ffffff',a)
 x,y=xy(1);ping(x,y,a,t+.5);txt(cfg['label'],x-145,y+44,62,gold,a)
 for f in np.arange(0,u,.029):s.pic(ring(19,'#ffdf30',0),*xy(f),a)
 s.pic(jet,*xy(u),a,1-.7*ease((u-.9)/.1))
# Floating mint route drawn in screen coordinates. One smooth geographic curve drives icon and path.
road=s.road;route=Curve(np.arange(len(road)),road);rr=np.linspace(0,len(road)-1,512);path=route(rr)
xyz=np.array([[x,s.height(x,z)+.035,z,1] for x,z in path]);move=Curve(*np.array(cfg['route']).T)
camdata=np.array([[k,*road[p],*rest] for k,p,*rest in cfg['camera']]);camera=Curve(times[camdata[:,0].astype(int)] if sg else camdata[:,0],camdata[:,1:])
V2="""#version 330
in vec2 v;in float side;out float h;void main(){h=side;gl_Position=vec4(v*vec2(2./1080.,-2./1920.)+vec2(-1,1),0.,1.);}"""
F2="""#version 330
in float h;out vec4 frag;uniform float alpha;void main(){float z=abs(h);frag=vec4(mix(vec3(.83,1.,.74),vec3(.02,1.,.54),smoothstep(.02,.32,z)),alpha*(1.-smoothstep(.23,1.,z))*(1.-.69*smoothstep(.28,.43,z)));}"""
p=s.c.program(vertex_shader=V2,fragment_shader=F2);buf=s.c.buffer(reserve=512*2*12);strip=s.c.vertex_array(p,[(buf,'2f 1f','v','side')])
def trail(t,i):
 v=move(min(cfg['route'][-1][0],max(i,cfg['route'][0][0])))
 h=gate(i,cfg['route'][0][0]-.2,cfg['route'][-1][0]+.22,.46)
 if h<.002:return
 count=int(np.searchsorted(rr,v));n=max(2,count+1);pts=xyz[:n].copy();x,z=route(v);pts[-1]=[x,s.height(x,z)+.035,z,1]
 clip=pts@s.vp.T;q=clip[:,:2]/np.maximum(.08,clip[:,3:])*[540,-960]+[540,960]
 d=np.gradient(q,axis=0);perp=d[:,::-1]*[1,-1]/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),.01)
 b=np.empty((n,2,3),'f4');b[:,:,2]=[-1,1];b[:,0,:2]=q-19*perp;b[:,1,:2]=q+19*perp
 buf.write(b.tobytes());s.c.enable_only(gl.BLEND);p['alpha']=h;strip.render(gl.TRIANGLE_STRIP,vertices=n*2)
 if abs(move.derivative()(i))>.09:
    x,y=q[-1];s.pic(ring(68,mint,0),x,y,h);s.pic(ring(40,ink,6),x,y,h)
def draw(t):
 i=np.interp(t,times,np.arange(len(times)));j=int(i);x,z,az,tilt,d,w,m=camera(max(times[0],t) if sg else i)
 s.motion=gate(i,10.54,12.62,.43)+gate(i,19.6,21.24,.43)*.78 if sg else 0.
 s.terrain(t,x,z,az,tilt,d,w,m,.011,0,0,.18)
 trail(t,i)
 a=gate(i,3.65,(8.2 if sg else 10.18),.54)
 if a>.002:flight(t,i,a)
 if i<4 or i>17:landmark(s,g,t,i,name)
 for l,r,k,title,sub,idx in cfg['pins']:
    a=gate(i,l,r,.24)
    if a:
        X,Z=road[k];xx,yy=point(s.vp,[X,s.height(X,Z),Z])
        loc(xx,yy,a*gate(xx,18,1062,105)*gate(yy,360,1285,100),t,title,sub,idx)
 if i<4:
    a=1-ease((i-3.24)/.53);txt(cfg['country'],540,393,164,gold,a,1+.025*sin(t*2.4))
    txt((local('บาหลี  •  ', 'Bali  •  ') if not sg else '')+local('3 วัน 2 คืน', '3 days, 2 nights'),540,535,86,'#ffffff',a)
 elif sg:
    for l,r,v,y,c in [(19,20,local('เข้าฟรี', 'Free entry'),446,mint),(23,26,local('มารีนา เบย์ แซนด์ส', 'Marina Bay Sands'),473,gold),(30,34,'฿0',432,mint),(30,34,local('ชมจากลานด้านล่าง', 'View from the plaza'),577,'#ffffff')]:
        txt(v,540,y,172 if v=='฿0' else 79,c,gate(i,l,r,.2))
 else:
    txt(local('150,000 รูเปียห์', 'IDR 150,000'),540,663,108,gold,gate(i,13,17,.3));txt(local('ค่าธรรมเนียมนักท่องเที่ยว', 'Tourist levy'),540,795,55,'#ffffff',gate(i,13,17,.3))
    s.pic(card(local('ระบำไฟ', 'Fire dance'),local('จ่ายแยก', 'Extra'),True),540,399,gate(i,34,37,.25))
    txt(local('2 คนหารกัน', 'Split two ways'),540,625,101,gold,gate(i,38,41,.36))
    txt(local('รถเที่ยวใต้และรับส่งสนามบิน', 'South Bali and airport rides'),540,753,58,'#ffffff',gate(i,38,41,.36))
 # Expense amounts and balance share a single source of truth.
 r=budget;fade=1-ease((i-end)/.53)
 for k,label,amount in charges:
    start=times[k];h=ease((t-start)/.56);r-=h*amount
    a=gate(t,start-.07,min(times[end],start+2.36),.22)
    if a:
        txt('−฿'+format(amount,','),458,191+18*(1-a),59,red,a,mw=257)
        top=1235 if (not sg and k==33) else 990
        s.pic(card(label,'฿'+format(amount,','),True),540,top+26*(1-a),a,.85+.15*a)
 txt(local('งบตัวอย่างต่อคน', 'Sample budget each') if i<7 else local('เหลือ', 'Balance'),818,121,39,'#ffffff',fade)
 txt('฿'+format(round(r),','),818,204,83,gold,fade,mw=399)
 if os.environ.get('WATERMARK'):
    txt(os.environ['WATERMARK'],190,146,46,'#ffffff',.89)
 if i>=end:
    a=ease((i-end)*2);q=ease((i-end-1.65)*2.6)
    txt(local('ใช้ไป ฿', 'Spent ฿')+format(total,','),540,448,110,red,a)
    txt(local('เหลือ ฿', 'Left ฿')+format(change,','),540,603,119,mint,q,.9+.1*q)
    for k,title in enumerate(cfg['pics']):
        h=ease((i-end-1.88-k*.18)*2);x=226+k*313
        s.pic(photo(k,True),x,940,h,.82+.18*h)
        txt(title,x,1125,47,gold,h,mw=295)
    if i>end+3.7:
        case=cfg['stress'];msg=f"{case['label']} {case.get('full',case['extra']):,}  เหลือ {change-case['extra']:,} บาท"
        if english:
            msg = f"{case['label']} ฿{case.get('full',case['extra']):,}  •  ฿{change-case['extra']:,} left"
        txt(msg,540,1270,55,red,ease((i-end-3.7)*1.4))
 if t<sec+.46:
    lines=subs[j].split('|')
    for k,line in enumerate(lines):
        accent=(k==len(lines)-1 and (len(lines)>1 or any(ch.isdigit() for ch in line) or j%3==1))
        txt(line,540,1497-94*(len(lines)-1-k),79,gold if accent else '#ffffff',1-ease((t-sec)/.46),.974+.026*ease((t-times[j])/.116),900)
 s.text(local('งบสมมติต่อคน  •  แนวเส้นทางจำลอง', 'Per-person estimate  •  Illustrative route'),540,1737,36,a=.96,shadow=4)
 s.text('Modified Copernicus Sentinel data '+('2025–2026' if sg else '2026')+'   ·   COP-DEM   ·   Natural Earth',540,1800,24,a=.79,shadow=2)
output(s,draw,sec+1.44,out,list(map(float,sys.argv[5:])))
