from objects import *
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
english = os.environ.get('CLIP_LANGUAGE', 'th').lower() == 'en'

def local(th, en):
    return en if english else th

lines=json.load(open(sys.argv[1]));starts=np.array([a for a,b in lines])
# Time warp the shot list only. The single continuous track is never retimed.
base=np.array([0,5,11,15.4,18,20,25.2,27.1,33.4,36,40,43.8,46.5,48.3,51.4,54.8,59.2,63.6,65,69.3,72.5,74,78,80.65,83.7,86.6,88.8,94.5,98.46,100.92,104.28,108.74,112.34])
actual=starts[[0,4,8,11,13,14,18,19,24,26,29,32,34,35,37,40,43,46,47,50,52,53,56,58,60,62,64,68,70,71,73,77,80]]
secs=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',sys.argv[2]]))
assert 0<secs-starts[-1]<4 and min(np.diff(starts))>.27
s=Stage(assets,int(os.environ.get('WIDTH','1080')),2.1);g=Theatre(s);village(g);deer(g);kitchen(g)
u,v=np.mgrid[-1:1:192j,-1:1:192j];sm=np.exp(-(u*u+v*v)*5)*(1+np.sin(14*u+np.sin(v*6))*.23)
smoke=Image.new('RGBA',sm.shape,(245,249,255));smoke.putalpha(Image.fromarray((sm*188).clip(0,255).astype('u1')));steam=s.texture(smoke)
# Keep the camera centered on the new road segment rather than the full province.
a=gaussian_filter1d(s.road,48,axis=0,mode="nearest");route=PchipInterpolator(np.linspace(0,1,len(a[::70])+1),np.vstack((a[::70],a[-1])))
keys=np.array([[0,10,4,40,39,12,.22,0],[4,11.9,2,12,48,15,.12,0],[5,-13,-.7,-55,52,18,.04,0],[11,-6,-2,-64,43,15,.06,0],[14,5,-3,-26,42,14,.08,0],[18,12,2,-16,57,12,.07,0],[25,12,2,16,43,11,.14,0],[32,10,2,42,28,12,.48,0],[34,6,4,43,12,9,.81,0],[39,7,4,49,12,9,.92,0],[44,8,4,56,16,9,1,.43],[48,12,2,21,39,12,.3,0],[56,12,2,-18,45,10,.1,0],[64,10,2,-44,49,13,.08,0],[72,11,2,-13,31,12,.14,0],[83,12,2,19,50,11,.15,0],[93,11,2,52,31,12,.38,0],[97,10,2,64,29,11,.81,.55],[101,11,2,76,40,13,.26,.84],[104,12,2,31,51,13,.5,.5],[109,12,2,13,45,11,.7,0],[115,11,3,-7,34,12,.51,0]])
cam=PchipInterpolator(keys[:,0],keys[:,1:])
def draw(time):
 t=np.interp(time,np.r_[actual,secs+1.45],np.r_[base,115]);j=max(0,np.searchsorted(starts,time,side='right')-1)
 x,z,az,tilt,d,w,n=cam(t)
 prog=ease((t-5.4)/12.6);alpha=gate(t,5.05,20.16,.64)+gate(t,100.9,105,1.3)
 if 4<=t<=18.1:
    x,z=route(prog);az=-55+38*ease((t-8)/10);tilt=52-9*ease((t-5)/6)+14*ease((t-14)/4);d=17-5*ease((t-10)/8)
 elif t<4.0:x,z,az,tilt,d,w,n=cam(t*.75)
 if 4<=t<5:w=.1
 s.terrain(t,x,z,az,tilt,d,w,n,.09+.92*gate(t,31,48,3),prog,alpha,.81*(1-gate(t,3.7,19.9))*(1-gate(t,32,44)),lift=.36)
 def label(txt,y=718,x=540,size=94,a=1.,gold=False):
    s.text(txt,x,y,size,'#ffcd29' if gold else '#ffffff',a,True,1,7,.91+.09*a)
 def show(obj,m,a=1):
    if a>.002:g.draw(obj,m@S(a))
 if t<4 or t>=104:
    a=(1-ease((t-3.25)/.75)) if t<4 else ease((t-104)/1.05)
    g.camera(t,18*sin(.56*t),29+8*cos(t*.52),6.45-.6*a,.35,n*.52)
    m=R(t*.27);show('tray',m,a);show('salt',m@T(0,.355)@S(1.16),a)
    b=ease((t-.65)/1.6) if t<4 else 1-ease((t-109)/1.8)
    show('lid',T(-.468*b,.349+.65*b,0)@R(.53*b,2)@m,a)
    if t>104:
        for k in [-1,1]:show('home',T(k*1.08,.06,-.81)@R(-k*.49)@S(.48),gate(t,104.5,109,1))
 elif t<20:
    for start,end,name,y,sz in [(4.27,7.38,local('ปัว', 'Pua'),947,213),(8.1,11.12,local('ทางหลวง 1256', 'Highway 1256'),761,101),(12.38,15.82,local('ดอยภูคา', 'Doi Phu Kha'),670,113),(17,20,local('บ่อเกลือ', 'Bo Kluea'),932,192)]:
        a=gate(t,start,end,.46);s.text(name,540,y+31*(1-a),sz,'#fffdf2',a,True,0,10,.91+.09*a,.84,.085)
 elif t<33.4:
    a=gate(t,20,33.35,.73);b=gate(t,23.9,28,1)
    g.camera(t,-12+2.5*(t-20),34+5*sin(t*.63),5.3+1.8*b,.38)
    for k in range(6):
        ang=k*.84+.95;show('home',T(1.43*cos(ang),0,-1.22*sin(ang))@R(ang+.5)@S(.46),a*(1-ease((t-26)/3)))
    show('well',T(.77*b,0,0),a*(1-.12*b));show('well',T(-.77,0,0),.88*b)
    label(local('บ้านบ่อหลวง', 'Ban Bo Luang'),570,a=gate(t,20.14,23.46))
    label(local('บ่อเหนือ', 'North'),700,300,78,gate(t,25,27.4));label(local('บ่อใต้', 'South'),700,780,78,gate(t,25.5,27.4))
 elif t<46.5:
    a=gate(t,33.4,46.5,.68);g.camera(t,6*sin(t*.27),11,5.8+.6*sin(.42*t),.55,n*.56)
    show('pool',T(.74,.012,0)@S(.7,.7,.51),a)
    for k in [1,0]:
        u=t-33.6-k*1.17;walk=ease(u/4.7);nod=ease((u-4.26)/1.4)
        m=T(-1.92+1.64*walk-.75*k,.038*abs(sin(u*6))*(1-nod),-.28*k)@R(-.22+.38*nod)@S(a*(1-.23*k))
        if a<.01:continue
        show('deer',m);show('head',m@T(.292,.71,0)@R(-1.74*nod+.084*sin(u*3),2))
        for side in [-1,1]:
            for pair in [-1,1]:show('leg'+str(pair),m@T(pair*.295,.615,side*.094)@R(pair*side*.42*sin(u*6)*(1-nod),2))
    label(local('เรื่องเล่าท้องถิ่น', 'Local legend'),461,size=82,a=gate(t,33.4,44.8))
 elif t<59.2:
    a=gate(t,46.5,59.2,.69);g.camera(t,23-3*(t-46.5),18,5.62,.73)
    show('strata',np.eye(4),a);show('well',T(0,1.179)@S(.59),a)
    for i in range(63):
        m=(i/63);y=.15+m*1.02;xx=.068*sin(m*9)+.109*math.cos(m*16)
        show('flow',T(xx,y,.559)@S(.042,.041,.021),gate(t-i*.057,51,60,.4)*a)
    for i in range(18):
        y=((t*.53+i*.217)%1)
        show('drop',T(.08*sin(y*9)+.109*cos(y*16),.15+y*1.15,.592)@S(.025,.036,.03),gate(t,53,59)*a)
    for i in range(39):show('cube',T(-.85+i*.043,.58+.044*sin(i*3),.56)@R(i,2)@S(.043),a*gate(t,49,58.9))
    label(local('แร่เกลือในชั้นหิน', 'Rock salt'),473,size=94,a=gate(t,48.1,53.54),gold=True)
    label(local('น้ำเกลือผุดขึ้นมา', 'Brine rises'),473,size=96,a=gate(t,54.3,59.2),gold=True)
    s.text(local('ภาพจำลอง', 'Illustration'),540,1216,45,a=a)
 elif t<63.6:
    a=gate(t,59.2,63.6,.56);g.camera(t,t*23,27,4,.4)
    show('salt',T(0,.3),a)
    for i in range(18):
        q=i*2.39;show('cube',T(.56*cos(q),.49+.18*sin(q*3+t),.56*sin(q))@R(t+i)@R(i,2)@S(.047),a)
    label(local('แยกน้ำออกยังไง?', 'How is water removed?'),554,size=96,a=gate(t,61,63.6),gold=True)
 elif t<101:
    a=gate(t,63.6,101,.67);b=ease((t-83.5)/.88);w= ease((t-65.72)/2.31);fire=ease((t-72)/1.25);boil=ease((t-74)/2)
    q=ease((t-77.1)/4.1);g.camera(t,14*sin(.38*t),23+q*15-22*b,6.01-.84*q+2.05*b,.65+.39*b,n*.25)
    show('stove',np.eye(4),a)
    h=.617+w*.267-q*.12;show('water',T(0,h,0)@S(.42+.42*w-.137*q,1,.42+.42*w-.137*q),a*w)
    for i in range(7):show('flame',T((i-3)*.067,.23,.872)@S(.06,.14+.095*sin(t*7+i*9)**2,.046),fire*a)
    show('bamboo',T(-1.65*(1-gate(t,64.64,69,.82)),0,0),gate(t,64.6,69,.45))
    if 65.7<t<68.3:
        for i in range(29):show('drop',T(-.32-.32*(i/28)**.63,h+(i/28)*(1.92-h),0)@S(.051,.091,.053),gate(t,65.7,68.3))
    for i in range(56):
        r=.61*((i*.61803)%1)**.5;phase=(t*1.24+i*.373)%1.;x=r*cos(i*2.4);z=r*sin(i*2.4)
        show('drop',T(x,h+.023+.03*phase,z)@S(.029),a*boil*sin(pi*phase))
        show('cube',T(x,h+.033+.005*sin(3*t+i),z)@R(i)@R(i+.25*sin(t),2)@S(.056),a*ease((t-80-i*.036)/1.2))
    if b:
        m=T(.21,1.226+1.3*(1-b),0)@R(.03*sin(t*3),2);show('basket',m,b*a);show('pole',m,b*a)
        show('salt',m@T(0,.593),ease((t-87.2)/1.46)*a)
        f=ease((t-86.7)/1.7);scoop=T(-.42+.62*f,.84+1.28*sin(f*1.96),.32)@R(-1.03*f,2)
        show('scoop',scoop,gate(t,86.4,89.3));show('salt',scoop@T(0,.06)@S(.51),gate(t,86.55,88.81))
        for i in range(3):
            p=(t*1.41+i*.34)%1
            show('drop',T(.15+i*.064,1.257-p*p*.484,.26)@S(.028,.053,.028),a*gate(t,88.3,100.6))
    for i in range(19):
        p=(t*.37+i*.127)%1;v=point(g.m,[.49*sin(i*12.2)+.14*sin(4*p+t),h+p*1.63,.3*cos(i)])
        s.pic(steam,*v,a*boil*sin(p*pi)*.192,.56+p*1.96,1.67)
    for l,r,st in [(69,72.5,local('ประมาณ 80 ลิตร', 'About 80 litres')),(80.1,83.5,local('ผลึกเกลือ', 'Salt crystals')),(83.85,86.6,local('ตะกร้าสาน', 'Woven basket')),(95.9,98.4,local('6 ถึง 7 ชั่วโมง', '6 to 7 hours')),(98.4,101,local('ประมาณ 15 กิโลกรัม', 'About 15 kg'))]:
        label(st,393,size=99,a=gate(t,l,r),gold=l>=95)
 else:
    a=gate(t,101,104,.5);g.camera(t,18*sin(t),24,5,.42)
    show('tray',np.eye(4),a);show('salt',T(-.24,.36,.15)@S(.73),a);show('pack',T(.37,.727,-.1),a*ease((t-101.82)/.79))
 if time<secs+.33:s.text(lines[j][1],540,1420,68,a=1-ease((time-secs)/.33),stroke=1,shadow=6,maxw=946)
 if os.environ.get('WATERMARK'):
    s.text(os.environ['WATERMARK'],540,1748,45,a=.83,stroke=0,shadow=3)
 s.text('Modified Copernicus Sentinel data 2026  ·  COP-DEM',540,1811,27,a=.72,stroke=0,shadow=2)
 s.text('© OpenStreetMap contributors   ·   openstreetmap.org/copyright',540,1847,24,a=.72,stroke=0,shadow=2)
output(s,draw,secs+1.45,sys.argv[3],list(map(float,sys.argv[4:])))
