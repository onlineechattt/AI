"""Retained 3D scene primitives. Coordinates are right/up/toward viewer."""
from engine import *
import trimesh as tri
def T(x=0,y=0,z=0):
    m=np.eye(4);m[:3,3]=(x,y,z);return m
def S(x,y=None,z=None):return np.diag([x,x if y is None else y,x if z is None else z,1])
def R(a,k=1):
    i,j=(k+1)%3,(k+2)%3;m=np.eye(4);m[i,i]=m[j,j]=cos(a);m[i,j]=-sin(a);m[j,i]=sin(a);return m
def beam(a,b):
    d=np.subtract(b,a);y=norm(d);z=norm(np.cross(y,[0,0,1] if abs(y[2])<.94 else [1,0,0]));m=T(*np.mean([a,b],axis=0));m[:3,:3]=np.stack([np.cross(y,z),d,z],1);return m
@lru_cache(None)
def primitive(kind):
    if kind=='box':o=tri.creation.box()
    if kind=='ball':o=tri.creation.icosphere(subdivisions=2)
    if kind=='bead':o=tri.creation.icosphere(subdivisions=1)
    if kind=='pipe':o=tri.creation.cylinder(1,height=1,sections=24);o.apply_transform(R(pi/2,0))
    if kind=='cyl':o=tri.creation.cylinder(1,height=1,sections=80);o.apply_transform(R(pi/2,0))
    if kind=='cone':o=tri.creation.cone(1,height=1,sections=64);o.apply_transform(R(-pi/2,0))
    if type(kind)==tuple:
        o=tri.creation.revolve(np.array(kind),sections=96);o.apply_transform(R(-pi/2,0))
    p=o.vertices[o.faces].reshape(-1,3)
    n=o.vertex_normals[o.faces].reshape(-1,3) if kind in ('bead','ball') or type(kind)==tuple else np.repeat(o.face_normals,3,axis=0)
    return np.asarray(p),np.asarray(n)
VS="""#version 330
in vec3 v,n,tint;in float mat;uniform mat4 vp,model;out vec3 N,col,P,Q;flat out float id;
void main(){vec4 p=model*vec4(v,1.);P=p.xyz;Q=v;col=tint;id=mat;N=transpose(inverse(mat3(model)))*n;gl_Position=vp*p;}"""
FS="""#version 330
in vec3 N,col,P,Q;flat in float id;uniform float t,night;uniform vec3 eye;out vec4 frag;
float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 q=floor(p),z=fract(p);z=z*z*(3.-2.*z);return mix(mix(h(q),h(q+vec2(1.,0)),z.x),mix(h(q+vec2(0.,1)),h(q+1.),z.x),z.y);}
void main(){
 vec3 normal=normalize(N);vec3 v=normalize(eye-P);if(dot(normal,v)<0.)normal=-normal;
 vec3 l=normalize(vec3(-.85,1.,.41)),halfV=normalize(l+v);float diffuse=max(0.,dot(normal,l));
 vec3 a=col;float shine=.057;float gloss=27.;float tex=noise(Q.xz*103.+Q.y*57.);
 if(id==1.){float f=Q.z+Q.y*.52+.017*sin(Q.x*6.+Q.z*4.)+.005*noise(Q.xz*19.);
 a*=.71+.25*noise(vec2(Q.x*2.,f*145.))+.09*sin(f*132.)+.11*tex;}
 if(id==2.){vec2 p=vec2(atan(Q.z,Q.x)*11.45916,Q.y*35.);
 vec2 b=fract(p);float s=mix(b.x,b.y,mod(floor(p.x)+floor(p.y),2.));
 a*=.66+.34*sin(3.14159*s)+.1*tex;a*=.64+.36*smoothstep(0.,.09,min(b.x,b.y));}
 if(id==3.){a*=.78+.16*tex+.1*noise(Q.xy*19.);shine=.63;gloss=41.;}
 if(id==4.){float q=noise(Q.xz*14.+t*.7);normal=normalize(normal+vec3(q-.5,0.,.5-noise(Q.zx*15.-t*.9))*.22);shine=.95;gloss=67.;
 a+=vec3(.27,.34,.38)*pow(1.-max(dot(normal,v),0.),2.)+q*.14;}
 if(id==5.){a*=.84+.23*tex+.12*noise(Q.xy*9.+Q.z);}
 vec3 light=vec3(.43,.46,.52)+vec3(.76,.66,.53)*diffuse+.14*normal.y;
 vec3 c=a*light+shine*pow(max(dot(halfV,normal),0.),gloss)+vec3(1.,.75,.39)*pow(1.-max(0.,dot(v,normal)),4.)*.24;
 if(id==6.)c=a*1.16;
 else c*=mix(vec3(1.),vec3(.49,.53,.69),night);
 frag=vec4(c,1.);}"""
class Model:
 def __init__(self):self.items=[]
 def add(self,kind,m,color,mat=0):
    p,n=primitive(kind);c=[int(color[i:i+2],16)/255 for i in (0,2,4)];data=np.empty((len(p),10),'f4')
    data[:,:3]=p@m[:3,:3].T+m[:3,3];data[:,3:6]=n@np.linalg.inv(m[:3,:3]);data[:,6:9]=c;data[:,9]=mat;self.items.append(data)
 def shape(self,k,pos,s,c,m=0,rot=0,axis=2):self.add(k,T(*pos)@R(rot,axis)@S(*s),c,m)
 def line(self,a,b,r,c,m=0):self.add('pipe',beam(a,b)@S(r,1,r),c,m)
 def lathe(self,curve,c,m=0,offset=(0,0,0)):self.add(tuple(curve),T(*offset),c,m)
 def ring(self,r,y,s,c,m=0):self.lathe([(r+s*cos(a),y+s*sin(a)) for a in np.linspace(0,2*pi,11)],c,m)
class Theatre:
 def __init__(self,s):
    self.s=s;self.p=s.c.program(vertex_shader=VS,fragment_shader=FS);self.mesh={}
    self.f=s.c.framebuffer(color_attachments=[s.main.color_attachments[0]],depth_attachment=s.c.depth_renderbuffer((s.w,s.h)))
 def reg(self,name,o):
    self.mesh[name]=self.s.c.vertex_array(self.p,[(self.s.c.buffer(np.concatenate(o.items).tobytes()),'3f 3f 3f 1f','v','n','tint','mat')])
 def camera(self,t,az=10,tilt=23,dist=6,cy=.65,night=0):
    self.f.use();self.f.color_mask=(False,False,False,False);self.f.clear(depth=1);self.f.color_mask=(True,True,True,True);self.f.use()
    self.s.c.enable_only(gl.DEPTH_TEST)
    eye,self.m=orbit([0,cy,0],az,tilt,dist);self.p['eye']=tuple(eye);self.p['t']=t;self.p['night']=night;matrix(self.p['vp'],self.m)
 def draw(self,name,m=np.eye(4)):
    self.s.c.enable_only(gl.DEPTH_TEST);matrix(self.p['model'],m);self.mesh[name].render()
def village(g):
 o=Model();o.shape('box',(0,.34,0),(.91,.67,.68),'995436',1)
 for x in [-1,1]:
    o.shape('box',(.28*x,.86,0),(.78,.085,.92),'a53c1b',5,-x*.7)
    for z in np.arange(-.44,.48,.06):o.line((0,1.14,z),(x*.57,.66,z),.018,'b75629',5)
    o.shape('box',(.466*x,.4,0),(.015,.21,.19),'ffc453',6)
    o.shape('box',(.294*x,.4,.348),(.16,.2,.025),'ffcd69',6)
 o.shape('box',(0,.25,.349),(.21,.49,.02),'361d15',1);g.reg('home',o)
def deer(g):
 o=Model();brown='b86c34';cream='ffda99';dark='44281a'
 o.shape('ball',(0,.65,0),(.47,.238,.19),brown)
 o.shape('ball',(0,.56,0),(.38,.16,.176),cream)
 o.shape('ball',(-.33,.67,0),(.177,.212,.172),brown)
 o.shape('ball',(-.48,.741,0),(.125,.052,.062),cream,0,-.55)
 for i in range(11):
    x=i*.058-.31;o.shape('bead',(x,.73+.035*sin(i*9),.18*math.sqrt(1-(x/.48)**2)),(.015,.013,.018),cream)
 g.reg('deer',o);o=Model()
 o.shape('ball',(.105,.19,0),(.123,.32,.126),brown,0,-.48)
 o.shape('ball',(.25,.445,0),(.186,.133,.121),brown)
 o.shape('ball',(.4,.4,0),(.135,.084,.088),brown,0,-.36)
 o.shape('ball',(.506,.371,0),(.049,.041,.072),'2e1e16')
 for j in [-1,1]:
    o.shape('ball',(.304,.465,.11*j),(.026,.029,.015),'1e120e')
    o.shape('ball',(.115,.553,.099*j),(.06,.134,.036),brown,0,.93)
    o.line((.225,.506,.068*j),(.13,.75,.09*j),.018,dark);o.line((.13,.75,.09*j),(-.061,.89,.09*j),.014,dark)
    o.line((.14,.72,.09*j),(.19,.87,.09*j),.013,dark);o.line((.04,.808,.09*j),(.044,.936,.09*j),.009,dark)
 g.reg('head',o)
 for j in [-1,1]:
    o=Model();o.shape('ball',(.028*j,-.117,0),(.092,.19,.081),brown,0,.23*j);o.line((.055*j,-.2,0),(-.018*j,-.36,0),.037,brown)
    o.line((-.018*j,-.36,0),(.012,-.58,0),.026,'c68d5b');o.shape('ball',(.034,-.589,0),(.061,.047,.042),dark);g.reg('leg'+str(j),o)
 o=Model();o.shape('cyl',(0,0,0),(1.08,.04,.81),'418897',4);o.ring(1.06,.005,.039,'7c812f');g.reg('pool',o)
def kitchen(g):
 o=Model();o.lathe([(.01,.02),(.63,.02),(.81,.09),(.83,.2),(.75,.62),(.73,.69),(.59,.69),(.53,.4),(.01,.4)],'af5332',5)
 o.ring(.793,.25,.03,'873820',5);o.ring(.719,.69,.036,'793521')
 o.shape('ball',(0,.264,.76),(.339,.244,.106),'22130e')
 for i in [-1,0,1]:o.line((i*.15,.164,.79),(i*.19,.103,1.08),.072,'522712',1)
 o.lathe([(.0,.505),(.42,.532),(.67,.65),(.94,.91),(.952,.955),(.909,.954),(.65,.716),(.38,.597),(.0,.581)],'6e757b',3)
 o.ring(.94,.95,.024,'bcc2c8',3)
 for i in [-1,1]:
    o.line((i*.89,.93,-.135),(i*1.065,1.02,-.123),.028,'424347',3);o.line((i*.89,.93,.135),(i*1.065,1.02,.123),.028,'424347',3)
    o.line((i*1.065,1.02,.123),(i*1.065,1.02,-.123),.028,'673615',1)
 g.reg('stove',o)
 o=Model();o.shape('cyl',(0,0,0),(1,.021,1),'5b9fa9',4);g.reg('water',o)
 o=Model();o.shape('cone',(0,0,0),(1,1,1),'ff9425',6);o.shape('cone',(0,0,.35),(.7,.72,.7),'ffdb66',6);g.reg('flame',o)
 o=Model();o.lathe([(0,.02),(.29,.02),(.366,.084),(.481,.58),(.495,.646),(.467,.65),(.439,.585),(.31,.12),(0,.1)],'e5a448',2)
 for y,r in [(.07,.36),(.12,.375),(.58,.481),(.64,.493)]:o.ring(r,y,.022,'915026',1)
 for i in [-1,1]:
    o.line((i*.47,.59,0),(i*.32,1.19,0),.014,'e8bc75');o.line((i*.32,1.19,0),(.0,1.28,0),.014,'dfb578')
 g.reg('basket',o)
 o=Model();o.line((-1.35,1.29,0),(1.35,1.29,0),.038,'a47238',1);g.reg('pole',o)
 o=Model();o.lathe([(0,0),(.466,0),(.421,.06),(.28,.124),(.13,.186),(0,.195)],'fff4de',5)
 rng=np.random.default_rng(8)
 for i in range(540):
    a=rng.uniform(0,6.283);r=.45*rng.random()**.5;l=rng.uniform(.012,.042)
    o.add('box',T(r*cos(a),.205-.396*r,r*sin(a))@R(a)@R(rng.uniform(-1,1),0)@S(l),rng.choice(['fcfbfa','fff9e7','e0ebef']),5)
 g.reg('salt',o)
 o=Model();o.shape('ball',(0,0,0),(1,1,1),'a1ecff',4);g.reg('drop',o)
 o=Model();o.shape('box',(0,0,0),(1,1,1),'f7ffff',5);g.reg('cube',o)
 o=Model();o.lathe([(0,0),(.66,0),(.69,.18),(.68,.21),(.92,.22),(.95,.27),(.95,.31),(.9,.34),(.89,.31),(0,.31)],'ac4527',1)
 o.ring(.92,.31,.018,'ebb668');o.shape('cyl',(0,.335,0),(.64,.023,.64),'59822e',5);g.reg('tray',o)
 o=Model();o.lathe([(.935,.0),(.927,.13),(.832,.269),(.61,.431),(.29,.525),(.0,.55)],'df9f44',2)
 o.ring(.937,.0,.026,'882c14');o.shape('ball',(0,.58,0),(.098,.08,.098),'c53615');g.reg('lid',o)
 o=Model();o.lathe([(0,0),(.59,0),(.59,.601),(.48,.62),(.476,.11),(0,.11)],'603520',1)
 for i in range(27):
    a=i*2*pi/27;o.add('box',R(a)@T(0,.33,.582)@S(.127,.645+.034*sin(i*21),.069),'9f673a' if i%2 else 'bc8046',1)
 for y in [.128,.56]:o.ring(.624,y,.022,'47281b')
 o.shape('cyl',(0,.449,0),(.49,.025,.49),'3c8290',4);g.reg('well',o)
 o=Model()
 for i,c in enumerate(['5e3825','923f24','b96836','e3d6bd','a43b24','784124','668234']):
    o.shape('box',(0,.09+i*.168,0),(1.77,.169,1.11),c,5)
 g.reg('strata',o)
 o=Model();o.shape('ball',(0,0,0),(1,1,1),'68dfff',6);g.reg('flow',o)
 o=Model();o.shape('box',(0,0,0),(.56,.77,.25),'f7f0df',5);o.shape('box',(0,0,.13),(.56,.284,.012),'803624');o.shape('box',(0,.343,0),(.59,.077,.273),'dcb583',2);g.reg('pack',o)
 o=Model();o.shape('ball',(0,0,0),(.27,.07,.24),'c78539',1);o.line((0,0,0),(.042,.54,-.6),.026,'c48137',1);g.reg('scoop',o)
 o=Model();o.line((-1.91,2.51,0),(-.65,1.92,0),.165,'986528',1);o.line((-.67,1.93,0),(-.63,1.914,0),.137,'341c0d')
 for i in range(3):o.line((-.79-i*.42,1.986+i*.197,0),(-.82-i*.42,2+i*.197,0),.172,'c6a459',1)
 g.reg('bamboo',o)
