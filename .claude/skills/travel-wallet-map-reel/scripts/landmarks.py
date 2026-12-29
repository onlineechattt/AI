from objects import *
def landmarks(g):
 o=Model()
 for x in [-.72,0,.72]:
    for k in [-1,1]:
        m=T(x,.61,.15*k)@R(.098*k,0)
        o.add('box',m@S(.44,1.22,.22),'36668c',3)
        for a in [-1,1]:o.add('box',m@T(.224*a)@S(.066,1.23,.235),'f7e9d5')
        for i in range(20):
            o.add('box',m@T(0,(i-9.5)*.06,.119*k)@S(.46,.012,.02),'d3d5c4')
 o.shape('ball',(0,1.285,0),(1.28,.124,.337),'ffecd2',3)
 o.shape('ball',(0,1.35,0),(1.255,.075,.319),'568453')
 o.shape('box',(.09,1.413,.076),(1.6,.012,.106),'66e6ef',6)
 for x in np.linspace(-.91,.95,18):o.shape('bead',(x,1.429,-.13),(.048,.095,.042),'7cb25a')
 g.reg('hotel',o)
 o=Model()
 o.shape('box',(0,.26,0),(.57,.49,.55),'af633f',1)
 o.shape('box',(0,.19,.275),(.25,.39,.036),'fcc327',1)
 for r in range(3):o.shape('box',(0,.05*r,0),(.88-r*.11,.079,.88-r*.11),'716051',5)
 for i in range(5):
    y=.5+i*.22;d=.85-.117*i
    o.shape('box',(0,y,0),(d,.056,d),'362d2f',5)
    for j in range(6):o.shape('box',(0,y+j*.028+.023,0),(d*(1-j*.118),.033,d*(1-j*.118)),'4c4241',5)
    o.shape('box',(0,y+.158,0),(d*.32,.13,d*.32),'ae4a29',1)
 o.shape('cone',(0,1.52,0),(.12,.274,.12),'ebbb56',3)
 g.reg('temple',o)
 for i,palette in enumerate([['ee4489','fd9cd5','d867fd'],['8f83ff','4cdffd','fb59fa'],['fd8762','ffed92','fb5e93']]):
    o=Model();o.lathe([(.17,0),(.08,.55),(.095,.86),(.21,1.1),(.37,1.23)],'434a45')
    for j in range(22):
        a=j*.2856
        def node(r,y,b):return r*cos(a+b),y,r*sin(a+b)
        for k in [-1,1]:
            points=[node(.18,0,0),node(.098,.66,.25*k),node(.137,.97,.15*k),node(.282,1.17,.24*k),node(.493,1.29,.27*k)]
            for b,(u,v) in enumerate(zip(points,points[1:])):o.line(u,v,.007,palette[(b+j)%3],6)
    for y,r in [(1.29,.49),(1.19,.312),(.95,.13)]:o.ring(r,y,.011,palette[1],6)
    g.reg('tree'+str(i),o)
def landmark(s,g,t,i,scene):
    sg=scene=='sg'
    a=gate(i,19.96,26,.94) if sg else gate(i,34,37,.46)
    if i<4:a=1-ease((i-2.25)/1.49)
    if a>.004:
        g.camera(t,(-14+9*sin(t*.47)) if sg else 28+7*cos(t*.7),16+4*cos(t),5.99 if sg else 4.9,.65)
        g.draw('hotel' if sg else 'temple',T(0,.016 if i<4 else .09)@S(a))
    if sg and 26<=i<=34:
        a=gate(i,26,34,.74);g.camera(t,-11+14*sin(.43*t),13+3*sin(1.2*t),5.5,.57,.73)
        for k in range(5):
            z=[0,-.5,-1.1,-.9,.33][k];x=[-.77,.83,-1.25,.254,-.13][k];sc=[.73,.81,.67,.96,1.26][k]
            g.draw('tree'+str((k+int(t*1.84))%3),T(x,0,z)@S(sc*a))
        for k in range(5):
            z=[0,-.5,-1.1,-.9,.33][k];x=[-.77,.83,-1.25,.254,-.13][k];sc=[.73,.81,.67,.96,1.26][k]
            xy=point(g.m,[x,1.22*sc*a,z]);s.pic(g.glows[(k+int(t*1.84))%3],*xy,.57*a,sc*(2+.3*sin(t*8)))
