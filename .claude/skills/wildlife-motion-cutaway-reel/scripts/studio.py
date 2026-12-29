"""Procedural macro studio. Y up, vertical sensor, 2x MSAA, filtered contact shadows."""

import numpy as np, moderngl as gl, trimesh as tm
from math import pi, sin, cos, sqrt
from functools import lru_cache
from PIL import Image


def norm(p):
    return p / (np.linalg.norm(p, axis=-1, keepdims=True) + 1e-10)


def look(p, c):
    z = norm(p - c)
    x = norm(np.cross([0.0, 1, 0], z))
    y = np.cross(z, x)
    v = np.eye(4)
    v[:3, :3] = [x, y, z]
    v[:3, 3] = -v[:3, :3] @ p
    return v


def tr(p=(0, 0, 0), s=1, r=None):
    m = np.eye(4)
    m[:3, 3] = p
    m[:3, :3] = (np.eye(3) if r is None else r) * s
    return m


def rx(t):
    return np.array([[1, 0, 0], [0, cos(t), -sin(t)], [0, sin(t), cos(t)]])


def rz(t):
    return np.array([[cos(t), -sin(t), 0], [sin(t), cos(t), 0], [0, 0, 1]])


def ry(t):
    return np.array([[cos(t), 0, sin(t)], [0, 1, 0], [-sin(t), 0, cos(t)]])


def mesh(v, n, idx):
    return np.hstack((v.reshape(-1, 3), n.reshape(-1, 3))).astype("f4"), np.asarray(
        idx, "i4"
    ).flatten()


def grid(a):
    i = np.arange(a.shape[0] * a.shape[1]).reshape(a.shape[:2])[:-1, :-1].flatten()
    return np.stack(
        [i, i + 1, i + a.shape[1], i + 1, i + 1 + a.shape[1], i + a.shape[1]], 1
    )


def make(shape, *args):
    if shape == "box":
        size, r = args
        h = np.array(size) * 0.5
        r = min(r, min(h) * 0.99)
        v = []
        n = []
        idx = []
        for i in range(3):
            a, b = (i + 1) % 3, (i + 2) % 3

            def splits(t):
                return np.r_[-t + np.linspace(0, r, 4), t - np.linspace(r, 0, 6)]

            xx, yy = np.meshgrid(splits(h[a]), splits(h[b]))
            for s in (1, -1):
                p = np.zeros((*xx.shape, 3))
                p[..., i] = h[i] * s
                p[..., a] = xx
                p[..., b] = yy
                c = p.clip(-h + r, h - r)
                d = norm(p - c)
                idx.extend(grid(p) + len(v))
                v.extend((c + d * r).reshape(-1, 3))
                n.extend(d.reshape(-1, 3))
        return mesh(np.array(v), np.array(n), idx)
    if shape == "lathe":
        q = np.array(args[0])
        rho, y = q.T
        a = np.linspace(0, 2 * pi, 57)[None, :]
        dv = norm(np.diff(q, axis=0))
        dy, dr = norm(np.vstack((dv[:1], dv)) + np.vstack((dv, dv[-1:]))).T[::-1]

        def cloud(r, y):
            return np.stack(
                [r[:, None] * np.cos(a), y[:, None] + 0 * a, r[:, None] * np.sin(a)], 2
            )

        p = cloud(rho, y)
        return mesh(p, cloud(dy, -dr), grid(p))
    if shape == "spring":
        a = np.linspace(0, 2 * pi * 7, 216)[:, None]
        b = np.linspace(0, 2 * pi, 11)[None, :]
        r = 0.235 + 0.034 * np.cos(b)
        p = np.stack(
            (np.cos(a) * r, a / (pi * 14) + 0.022 * np.sin(b), np.sin(a) * r), 2
        )
        n = np.stack(
            (np.cos(a) * np.cos(b), 0 * a + np.sin(b), np.sin(a) * np.cos(b)), 2
        )
        return mesh(p, n, grid(p))
    if shape == "bend":
        a = np.linspace(pi, 2 * pi, 57)[:, None]
        b = np.linspace(0, 2 * pi, 41)[None, :]
        r = 0.92 + 0.081 * np.cos(b)
        p = np.stack(
            (np.cos(a) * r, -0.68 + np.sin(a) * r, 0 * a + 0.081 * np.sin(b)), 2
        )
        n = np.stack(
            (np.cos(a) * np.cos(b), np.sin(a) * np.cos(b), 0 * a + np.sin(b)), 2
        )
        return mesh(p, n, grid(p))
    if shape == "sphere":
        m = tm.creation.uv_sphere(count=[20, 24])
    if shape == "ring":
        m = tm.creation.torus(args[0], args[1], 64, 12)
    if shape == "rod":
        return make(
            "lathe",
            (
                (0, -0.5),
                (0.94, -0.5),
                (1, -0.49),
                (1, -0.45),
                (1, 0.45),
                (1, 0.49),
                (0.94, 0.5),
                (0, 0.5),
            ),
        )
    if shape == "cone":
        m = tm.creation.cone(radius=1, height=1, sections=48)
    return mesh(m.vertices, m.vertex_normals, m.faces)


V = """#version 330
uniform mat4 m,vp,light;
in vec3 pos,nor;out vec3 n,w,st,l;
void main(){
 vec4 p=m*vec4(pos,1.);w=p.xyz;st=pos;n=transpose(inverse(mat3(m)))*nor;l=(light*p).xyz*.5+.5; gl_Position=vp*p;
}"""
F = """#version 330
uniform vec3 eye,rgb; uniform float metal,rough,alpha;uniform sampler2DShadow smap;
in vec3 n,w,st,l;out vec4 result;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float box(vec3 r,vec3 d,vec2 b,float a){
 vec3 t=normalize(cross(vec3(0.,1.,0.),d)),u=normalize(cross(d,t));
 vec2 k=abs(vec2(dot(t,r),dot(u,r)))-b;
 return step(0.,dot(r,d))*(1.-smoothstep(-a,a,max(k.x,k.y)));
}
void main(){
 vec3 N=normalize(n),V=normalize(eye-w);if(dot(V,N)<0.)N=-N;
 vec3 R=reflect(-V,N),L=normalize(vec3(-4.,7.,5.));
 float f=pow(1.-max(dot(N,V),0.),4.),nl=clamp(dot(N,L),0.,1.);
 float sh=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 sh+=texture(smap,vec3(l.xy+vec2(i,j)*.00078,l.z-.00042-.0011*(1.-nl)))/9.;
 }
 sh=.28+.72*sh;
 float a=.014+rough*.46;
 float grain=hash(floor(gl_FragCoord.xy))-.5;
 vec3 env=mix(vec3(.14,.24,.23),vec3(.91,.91,.83),smoothstep(-.55,-.02,R.y))*(1.-.85*smoothstep(.025,.11,R.y));
 env+=vec3(.27,.43,.52)*smoothstep(.55,1.,R.y);
 env+=box(R,normalize(vec3(-.85,.43,.39)),vec2(.23,.59),a)*2.1*vec3(1.,.97,.87);
 env+=box(R,normalize(vec3(.93,.32,-.64)),vec2(.125,.96),a)*2.2*vec3(.85,.94,1.);
 env+=box(R,normalize(vec3(.35,.92,.25)),vec2(.42,.24),a)*1.8;
 env+=box(R,normalize(vec3(-.2,.27,-1.)),vec2(.75,.085),a)*1.7;
 vec3 base=rgb;
 if(rough>1.1){
   if(rough>1.9)base*=.74+.15*sin(87.*atan(st.z,st.x)+6.*sin(w.y*2.+st.x*3.))+ .10*sin(st.x*236.+w.y*5.)+.08*sin(73.*st.z+2.*w.y);
   else base*=.81+.09*sin(st.y*75.+5.*st.x)+.09*sin(st.y*138.+4.*st.z);
 }
 if(rough>.49) base*=1.+(.07+.035*sin(st.y*175.))*(hash(floor((st.xy+st.yz*.7)*340.))-.5);
 vec3 diff=(vec3(.14,.19,.23)+.18*N.y+.73*nl*sh*vec3(1.,.96,.88)+.32*max(0.,dot(N,normalize(vec3(1.,.5,-.4))))*vec3(.74,.9,1.))*base;
 vec3 spec=env*mix(vec3(.045+.5*f),base,metal)*(.56+.44*sh)*(1.-rough*.62);
 vec3 c=diff*(1.-metal*.72)+spec;
 c+=vec3(1.,.88,.7)*pow(max(dot(R,L),0.),68.)*.68*sh;
 c+=.16*f*vec3(.75,.94,1.);
 if(metal<0.)c=base;
 c=pow(max(c,vec3(0.)),vec3(.55));c=c/(1.+max(0.,max(c.x,max(c.y,c.z))-.88)*.64);
 result=vec4(c+grain*.012,alpha);
}"""


class Studio:
    def __init__(self, w=1080):
        c = self.c = gl.create_standalone_context()
        self.size = w, round(w * 16 / 9)
        self.main = c.simple_framebuffer(self.size, components=4, samples=2)
        self.out = c.simple_framebuffer(self.size, components=4)
        depth = c.depth_texture((2048, 2048))
        depth.repeat_x = depth.repeat_y = False
        depth.compare_func = "<="
        self.shadow = c.framebuffer(depth_attachment=depth)
        self.prog = c.program(vertex_shader=V, fragment_shader=F)
        self.dep = c.program(
            vertex_shader="#version 330\nin vec3 pos;uniform mat4 m,light;void main(){gl_Position=light*m*vec4(pos,1.);}",
            fragment_shader="#version 330\nvoid main(){}",
        )
        self.bg = c.program(
            vertex_shader="#version 330\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,.999,1.);}",
            fragment_shader="""#version 330
out vec4 col;uniform vec2 sz;uniform vec3 bot,top;
void main(){vec2 u=gl_FragCoord.xy/sz; vec2 p=(u-vec2(.44,.54))*vec2(1.,1.58);
 float v=exp(-dot(p,p)*3.95);vec3 a=mix(bot,top,smoothstep(0.,1.,u.y))*(.84+.25*v);
 a+=.009*(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);col=vec4(a,1.);
}""",
        )
        self.bg["sz"].value = self.size
        self.bgvao = c.vertex_array(self.bg, [])
        self.light = np.diag([0.215, 0.215, -0.07, 1]) @ look(
            np.array([-4.0, 7.0, 5.0]), np.zeros(3)
        )
        for p in [self.dep, self.prog]:
            self.uniform(p, "light", self.light)
        self.objects = []
        self.root = np.eye(4)
        c.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA

    @staticmethod
    def uniform(pr, k, v):
        pr[k].write(v.T.astype("f4").tobytes())

    @lru_cache(None)
    def get(self, k):
        v, i = make(*k)
        c = self.c
        b = c.buffer(v.tobytes())
        ix = c.buffer(i.tobytes())
        return c.vertex_array(self.dep, [(b, "3f 12x", "pos")], ix), c.vertex_array(
            self.prog, [(b, "3f 3f", "pos", "nor")], ix
        )

    def obj(self, k, m, col, metal=0.04, rough=0.3, alpha=1):
        rgb = tuple((int(col[i : i + 2], 16) / 255.0) ** 2 for i in (0, 2, 4))
        self.objects.append((self.get(k), self.root @ m, rgb, metal, rough, alpha))

    def ball(self, p, r, *mat, R=None):
        self.obj(("sphere",), tr(p, r, R), *mat)

    def box(self, p, s, r, *mat, R=None):
        self.obj(("box", tuple(s), r), tr(p, 1, R), *mat)

    def tor(self, p, a, b, *mat, R=None):
        self.obj(("ring", a, b), tr(p, 1, R), *mat)

    def lathe(self, p, profile, *mat, R=None):
        self.obj(("lathe", tuple(map(tuple, profile))), tr(p, 1, R), *mat)

    def line(self, a, b, r, *mat, cone=False):
        a, b = np.array(a), np.array(b)
        d = b - a
        v = norm(d)
        x = norm(np.cross([0, 0, 1] if abs(v[2]) < 0.9 else [0, 1, 0], v))
        if cone:
            self.obj(
                ("cone",),
                tr(a, [r, r, np.linalg.norm(d)], np.stack((x, np.cross(v, x), v), 1)),
                *mat,
            )
        else:
            self.obj(
                ("rod",),
                tr(
                    (a + b) * 0.5,
                    [r, np.linalg.norm(d), r],
                    np.stack((x, v, np.cross(x, v)), 1),
                ),
                *mat,
            )

    def camera(self, p, span, yaw=0, tilt=0):
        target = np.array(p)
        eye = target + ry(yaw) @ rx(-tilt) @ np.array([0, 0, span * 2.65])
        self.eye = eye
        self.vp = np.array(
            [
                [5.3, 0, 0, 0],
                [0, 5.3 * 9 / 16, 0, 0],
                [0, 0, -1.002, -0.1001],
                [0, 0, -1, 0],
            ]
        ) @ look(eye, target)

    def project(self, p):
        u = self.vp @ np.r_[p, 1]
        return tuple(u[:2] / u[3] * [540, -960] + [540, 960])

    def sky(self, lo, hi):
        for k, c in zip(("bot", "top"), (lo, hi)):
            self.bg[k].value = tuple(int(c[i : i + 2], 16) / 255 for i in (0, 2, 4))

    def render(self):
        c = self.c
        c.enable_only(gl.DEPTH_TEST)
        self.shadow.use()
        self.shadow.clear(depth=1)
        for (v, _), m, rgb, metal, rough, alpha in self.objects:
            if alpha < 0.92 or metal < 0:
                continue
            self.uniform(self.dep, "m", m)
            v.render()
        self.main.use()
        self.main.clear(depth=1)
        self.bgvao.render(vertices=3)
        self.shadow.depth_attachment.use(0)
        p = self.prog
        self.uniform(p, "vp", self.vp)
        p["eye"].value = tuple(self.eye)
        for (_, v), m, rgb, metal, rough, alpha in sorted(
            self.objects, key=lambda a: -a[-1]
        ):
            if alpha < 1:
                c.enable(gl.BLEND)
            self.uniform(p, "m", m)
            p["rgb"].value = rgb
            p["metal"].value = metal
            p["rough"].value = rough
            p["alpha"].value = alpha
            v.render()
        c.copy_framebuffer(self.out, self.main)
        self.objects.clear()
        self.root = np.eye(4)
        return Image.frombytes(
            "RGB", self.size, self.out.read(components=3), "raw", "RGB", 0, -1
        )
