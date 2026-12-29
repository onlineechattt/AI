from pathlib import Path
import json,math,os,sys,time,subprocess
import numpy as np,moderngl as gl,uharfbuzz as hb,freetype as ft
from PIL import Image,ImageFilter,ImageDraw,ImageChops
from functools import lru_cache
from math import sin,cos,pi
from scipy.ndimage import map_coordinates
ROOT=Path(__file__).resolve().parents[1]
assets=ROOT/'assets'
def clip(x):return max(0.,min(1.,x))
def ease(x):
    u=clip(x);return u*u*(3-2*u)
def gate(t,a,b,s=.42):return ease((t-a)/s)*ease((b-t)/s)
def anim(t,keys):
    for i in range(1,len(keys)):
        if t<=keys[i][0]:
            a,*v=keys[i-1];b,*w=keys[i]
            return np.array(v)+(np.array(w)-v)*ease((t-a)/(b-a))
    return np.array(keys[-1][1:])
def norm(v):return v/(np.linalg.norm(v)+1e-12)
def view(eye,center,angle=48,aspect=9/16,near=.08,far=110):
    back=norm(eye-center);right=norm(np.cross([0.,1,0],back));up=np.cross(back,right)
    v=np.eye(4);v[:3,:3]=np.stack([right,up,back]);v[:3,3]=-v[:3,:3]@eye
    f=1/math.tan(math.radians(angle/2))
    p=np.array([[f/aspect,0,0,0],[0,f,0,0],[0,0,(far+near)/(near-far),2*far*near/(near-far)],[0,0,-1,0]])
    return p@v
def orbit(look,az,tilt,dist):
    a,b=np.radians([az,tilt]);eye=np.array(look)+dist*np.array([sin(a)*cos(b),sin(b),cos(a)*cos(b)])
    return eye,view(eye,np.array(look))
def point(m,xyz):
    v=m@np.r_[xyz,1];return (v[:2]/v[3]*[540,-960])+[540,960]
def matrix(p,m):p.write(np.asarray(m.T,dtype='f4').tobytes())
@lru_cache(96)
def font(size,bold):
    path=assets/('Prompt-ExtraBold.ttf' if bold else 'IBMPlexSansThai-Bold.ttf')
    f=ft.Face(str(path));f.set_pixel_sizes(0,size);h=hb.Font(hb.Face(path.read_bytes()));h.scale=(size*64,size*64)
    return f,h
@lru_cache(900)
def mask(text,size,bold=False):
    f,h=font(size,bold);b=hb.Buffer();b.add_str(text);b.guess_segment_properties();hb.shape(h,b)
    w=sum(v.x_advance for v in b.glyph_positions)//64
    im=Image.new('L',(w+2*size,size*3));x=size
    for gi,gp in zip(b.glyph_infos,b.glyph_positions):
        f.load_glyph(gi.codepoint,ft.FT_LOAD_RENDER);g=f.glyph;r=g.bitmap
        if r.width:
            xy=(round(x+gp.x_offset/64)+g.bitmap_left,2*size-g.bitmap_top-round(gp.y_offset/64))
            spr=Image.frombytes('L',(r.width,r.rows),bytes(r.buffer))
            im.paste(255,xy,spr)
        x+=gp.x_advance/64
    return im.crop(im.getbbox())
@lru_cache(650)
def lettering(text,size,color='#ffffff',bold=False,stroke=1,shadow=5,maxw=960):
    m=mask(text,size,bold)
    if m.width>maxw:m=mask(text,int(size*maxw/m.width),bold)
    r=shadow*3+stroke+4;w,h=m.size
    a=Image.new('L',(w+r*2,h+r*2));a.paste(m,(r,r));base=Image.new('RGBA',a.size)
    if shadow:
        z=Image.new('L',a.size);z.paste(m,(r+2,r+shadow));base.paste((12,9,8,235),(0,0),z.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(shadow)))
    if stroke:base.paste('#110e14',(0,0),a.filter(ImageFilter.MaxFilter(2*stroke+1)))
    base.paste(color,(0,0),a);return base
V='''#version 330
in vec3 pos;uniform mat4 vp;out vec3 world;
void main(){world=pos;gl_Position=vp*vec4(pos,1.0);}'''
F='''#version 330
uniform float motion;uniform mat4 prev; uniform sampler2D land;uniform sampler2D path;
uniform float progress,opacity,warm,night,haze,shade,tim,span,urban;
uniform vec3 eye;uniform vec3 pathColor;
uniform vec2 size;in vec3 world;out vec4 frag;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
void main(){
 vec2 uv=world.xz/span+.5;vec4 q0=prev*vec4(world,1.);
 vec2 delta=clamp((q0.xy/q0.w*.5+.5-gl_FragCoord.xy/size)*vec2(1080.,1920.),vec2(-160.),vec2(160.));
 float speed=length(delta);float fast=smoothstep(.45,6.5,speed);
 vec2 slip=(delta.x*dFdx(uv)*size.x/1080.+delta.y*dFdy(uv)*size.y/1920.)*.74;
 float bias=mix(.24,1.88,fast)+motion;
 vec3 col=texture(land,uv,bias).rgb*.22;
 for(int j=1;j<=3;j++)col+=.13*(texture(land,uv+slip*(float(j)/6.),bias).rgb+texture(land,uv-slip*(float(j)/6.),bias).rgb);
 float humid=span>28.? .57:.426;
 float exposure=humid*(.095+fast*.905);
 vec3 csea=vec3(.055,.361,.435);
 vec3 canopy=mix(vec3(.32,.423,.262),csea,smoothstep(.015,.255,col.b-col.r));
 col=mix(col,canopy,exposure);col=mix(col,vec3(.26,.365,.306),.38*motion);

 float z=length(world-eye);vec2 screen=gl_FragCoord.xy/size;
 float f=smoothstep(0.,1.,clamp((z-2.)/66.,0.,1.));
 float mist=exp(-.67*max(world.y-.8,0.))*haze*smoothstep(1.,14.,z);
 float fog=clamp(f*.82+mist,0.,1.);
 fog=max(fog,smoothstep(.42,.498,max(abs(uv.x-.5),abs(uv.y-.5))));
 col*=.99+.026*hash(floor(world.xz*200.));col*=vec3(1.01,1.08,.97);vec3 c=mix(col*vec3(1.07,1.,.98),col*vec3(1.25,1.,.78)+vec3(.075,.032,.003),warm);
 c=mix(c,c*vec3(.16,.19,.30)+vec3(.008,.014,.055),night*.98);
 float city=smoothstep(.23,.48,col.r)*smoothstep(.85,.98,hash(floor(world.xz*51.)))*(1.-.78*fast);
 c+=vec3(1.,.64,.25)*city*night*.91;
 vec3 air=mix(vec3(.73,.797,.80),vec3(1.,.842,.64),warm);air=mix(air,vec3(.06,.10,.191),night);
 c=mix(c,air,fog);c*=1.-.18*smoothstep(.63,.99,screen.y);
 vec3 r=texture(path,uv).rgb;
 float show=opacity*(1.-smoothstep(progress-.006,progress+.002,r.g/max(.001,r.r)));
 c+=pathColor*show*(r.r*1.32+r.b*.46*(r.r>.001?1.:smoothstep(.86,1.,progress)));
 vec2 q=(screen-vec2(.55,.365))*vec2(2.6,10.);
 c*=1.-shade*.48*(1.-smoothstep(.32,1.,length(q)));
 c*=1.-.7*dot(screen-.5,screen-.5);
 frag=vec4(c,1.);
}'''
QUAD='''#version 330
uniform vec4 rect;out vec2 uv;
void main(){vec2 xy=vec2(gl_VertexID%2,gl_VertexID/2);uv=xy;
 gl_Position=vec4((rect.xy+xy*rect.zw)*vec2(2./1080.,-2./1920.)+vec2(-1.,1.),0.,1.);}'''
SPR='''#version 330
in vec2 uv;out vec4 frag;uniform sampler2D tex;uniform float a;uniform float slant;
void main(){vec2 p=uv;p.x=(p.x-.5)/(1.+(p.y-.5)*slant)+.5;if(p.x<0.||p.x>1.)discard;
 frag=texture(tex,p);frag.a*=a;}'''
SKY='''#version 330
in vec2 uv;out vec4 frag;uniform float night,warm;
void main(){vec3 c=mix(vec3(.73,.797,.80),vec3(1.,.842,.64),warm);
 c=mix(c,vec3(.06,.10,.191),night);
 frag=vec4(c*(1.-.25*smoothstep(.76,1.,1.-uv.y)),1.);}'''
class Stage:
 def __init__(self,folder,w=1080,amp=2.25,span=58):
    self.span=span;self.c=c=gl.create_standalone_context(require=330);self.w=w;self.h=w*16//9
    self.main=c.simple_framebuffer((w,self.h),components=4);self.main.use()
    self.sky=c.program(vertex_shader=QUAD,fragment_shader=SKY)
    self.skyV=c.vertex_array(self.sky,[]);self.sky['rect']=(0,0,1080,1920)
    self.sp=c.program(vertex_shader=QUAD,fragment_shader=SPR);self.sv=c.vertex_array(self.sp,[]);self.sp['tex']=3
    self.terr=p=c.program(vertex_shader=V,fragment_shader=F)
    self.el=el=np.asarray(Image.open(folder/'height.png')).astype('f4')*(amp/1000)
    n=len(el);self.n=n
    z,x=np.mgrid[0:n,0:n]/(n-1)*span-span/2
    strip=np.arange(n*n,dtype='i4').reshape(n,n)[:-1,:-1].reshape(-1,1)
    inds=strip+np.array([0,n,1,1,n,n+1],dtype='i4')
    self.landmesh=c.vertex_array(p,[(c.buffer(np.stack((x,el,z),2).astype('f4').tobytes()),'3f','pos')],c.buffer(inds.tobytes()))
    self.tex=self.texture(Image.open(folder/'land.jpg'));self.tex.build_mipmaps();self.tex.anisotropy=4
    self.line=self.texture(Image.new('RGB',(2,2)));p['path']=1;p['land']=0;p['size']=(w,self.h);p['span']=span
    self.road=np.load(folder/'road.npy',allow_pickle=False)
    self.route(self.road)
    c.blend_func=(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 def height(self,x,z):
    return float(map_coordinates(self.el,[[(z/self.span+.5)*(self.n-1)],[(x/self.span+.5)*(self.n-1)]],order=1)[0])
 def route(self,coords,width=2,sz=4096):
    self.line.release()
    l=Image.new('RGB',(sz,sz));pen=ImageDraw.Draw(l)
    pts=((np.array(coords)/self.span+.5)*sz).tolist()
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        pen.line([tuple(a),tuple(b)],(255,int(254*i/(len(pts)-1)),0),width)
        r=width/2;pen.ellipse([a[0]-r,a[1]-r,a[0]+r,a[1]+r],(255,int(254*i/(len(pts)-1)),0))
    l=Image.merge("RGB",(*l.split()[:2],l.getchannel(0).filter(ImageFilter.GaussianBlur(width*1.42)).point(lambda i:min(255,i*3))))
    self.line=self.texture(l);self.line.build_mipmaps()
 def texture(self,im):
    t=self.c.texture(im.size,len(im.getbands()),im.tobytes());t.repeat_x=t.repeat_y=False;return t
 @lru_cache(200)
 def cached(self,k):return self.texture(lettering(*k))
 def pic(self,tex,x,y,a=1.,sc=1.,tilt=1.,slant=0.):
    if a<.002 or sc<.005:return
    w=tex.width*sc;h=tex.height*sc*tilt;self.c.enable_only(gl.BLEND)
    self.sp['rect']=(x-w/2,y-h/2,w,h);self.sp['a']=a;self.sp['slant']=slant;tex.use(3)
    self.sv.render(gl.TRIANGLE_STRIP,vertices=4)
 def text(self,s,x=540,y=1400,size=68,color='#ffffff',a=1.,bold=False,stroke=1,shadow=5,sc=1.,tilt=1.,slant=0,maxw=960):
    if a>.003:self.pic(self.cached((s,size,color,bold,stroke,shadow,maxw)),x,y,a,sc,tilt,slant)
 def terrain(self,t,x,z,az,tilt,dist,warm=0,night=0,haze=.12,prog=1,road=0,shade=0,color=(1.,.65,.21),lift=0):
    eye,m=orbit([x,self.height(x,z)+lift,z],az,tilt,dist)
    self.main.use();self.main.clear();self.c.enable_only(0);self.sky['warm']=warm;self.sky['night']=night;self.skyV.render(gl.TRIANGLE_STRIP,vertices=4)
    self.tex.use(0);self.line.use(1);self.c.enable_only(gl.DEPTH_TEST);p=self.terr;matrix(p['vp'],m);prev=getattr(self,'past',m)
    self.past=prev*.82+m*.18
    matrix(p['prev'],.81*m+.19*prev if self.span>28 else getattr(self,'vp',m))
    for k,v in dict(eye=tuple(eye),pathColor=color,night=night,warm=warm,haze=haze,progress=prog,opacity=road,shade=shade).items():p[k]=v
    p['motion']=getattr(self,"motion",0.)
    self.vp=m;self.landmesh.render()
 def frame(self):return self.main.read(components=4,alignment=1)
def output(stage,draw,dur,target,at=None):
 if at:
    for t in at:
        draw(t);im=Image.frombytes('RGBA',(stage.w,stage.h),stage.frame()).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        im.convert('RGB').save(f'{target}-{t:05.1f}.jpg',quality=94)
    return
 n=math.ceil(dur*30);start=time.time()
 proc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',f'{stage.w}x{stage.h}','-r','30','-i','-','-vf','vflip,format=yuv420p','-c:v','libx264','-threads','5','-preset','veryfast','-crf','17','-movflags','+faststart',target],stdin=subprocess.PIPE)
 for i in range(n):
    draw(i/30);proc.stdin.write(stage.frame())
    if i%180==0:print(i,n,round(time.time()-start,1),flush=True)
 proc.stdin.close();assert proc.wait()==0
