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
