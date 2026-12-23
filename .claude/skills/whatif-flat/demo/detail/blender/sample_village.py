# What-If Flat · skills test (2026-11-04): a cel-shaded Thai village by Blender: a stilt house, a water buffalo, chickens, a dog,
# banana and palm trees, a rice field. Built with the installed Blender skills' rules:
#   blender-scene-setup (1 unit = 1 m, real sizes, named parts)   · environment-artist / archviz (a house in real proportions, modular parts)
#   creature-artist (silhouette first, skeleton-based blockout)   · blender-stylized-npr (cool saturated shadow tint, bands, one key light)
#   blender-time-of-day (golden hour: warm low sun, cool sky fill) · blender-asset-qa (nothing floats: every part touches the ground or its parent)
# Run in the background (never inside the open Blender window):
#   blender -b --factory-startup --python sample_village.py -- <out_prefix> [wide|close|both]
# Writes <out_prefix>_<shot>.png (transparent plate, 1080x1920) and <out_prefix>_marks.json (where each mark lands on screen, px per metre).
import bpy, bmesh, math, sys, os, json
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit
from kit import hexrgb, lin

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(HERE, 'village'); SHOTS = ['wide', 'close'] if (len(argv) < 2 or argv[1] == 'both') else [argv[1]]

sc = kit.new_scene('village'); L = 'MID'
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
# a cool, saturated shadow tint (stylized-npr: never grey), warm key
def M(h, **k): return kit.toon(h, dist=(40, 400, .5), **k)
P = dict(
    wood='#a56a3f', wood_l='#c18a55', wood_d='#6b4328', plank='#8a5632', roof='#b8553a', roof_d='#8e3d2a', roof_l='#cd6c4c', post='#7a4c2e', stone='#9a948a',
    dirt='#cfa971', dirt_d='#b48d58', grass='#7fae4c', grass_d='#5f9040', rice='#9cc257', rice_d='#7aa642', water='#86bccb', leaf='#6fa64a', leaf_d='#4f8a37',
    trunk='#7b6446', jar='#b5653b', jar_d='#8a4a2a', glass='#2a2230',
    buff='#4d5a69', buff_l='#66758a', buff_d='#38424e', horn='#e4dac2', hoof='#2c2c34', muzzle='#7c8591',
    hen='#cf9142', hen_d='#a8702c', rooster='#a8431f', comb='#d6342a', beak='#f0b43c', dog='#cfa467', dog_w='#f1e8d4', dog_d='#a47e45')
mat = {k: M(v) for k, v in P.items()}

def rbox(c, size, rot, m, name='rbox', L=L):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = c; o.scale = size; o.rotation_euler = [math.radians(a) for a in rot]; o.data.materials.append(m); kit.coll(sc, L).objects.link(o); return o
def ell(c, r, m, rot=(0, 0, 0), name='ell', sub=3, L=L):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); o.location = c; o.scale = r; o.rotation_euler = [math.radians(a) for a in rot]; o.data.materials.append(m); kit.coll(sc, L).objects.link(o); return o
def limb(a, b, r0, r1, m, n=12, name='limb', L=L):
    a, b = Vector(a), Vector(b); d = b - a
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=d.length); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); o.location = (a + b) / 2; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.materials.append(m); kit.coll(sc, L).objects.link(o); return o
def tube(pts, rad, m, bev=.05, name='tube', L=L):
    """a bevelled bezier tube through pts with per-point radius scale (tapers)"""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = bev; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, (p, r) in enumerate(zip(pts, rad)):
        bp = sp.bezier_points[i]; bp.co = p; bp.radius = r; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, cu); o.data.materials.append(m); kit.coll(sc, L).objects.link(o); return o
def to(v, o): return (v[0] + o[0], v[1] + o[1], v[2] + o[2])

# ---------------------------------------------------------------- ground (nothing is ever over a void: it runs far past the camera)
kit.box(sc, L, -60, -40, -.6, 60, 80, 0, mat['dirt'], 'ground')
kit.box(sc, L, -60, 9, -.55, 60, 80, .03, mat['grass'], 'meadow')                       # grass behind the yard
kit.box(sc, L, -30, -20, -.5, 30, 3.8, .04, mat['dirt_d'], 'yard')                      # the packed-earth yard in front of the house, running out past the camera
# the rice field and its water channel, far behind
kit.box(sc, L, -60, 22, -.5, 60, 60, .1, mat['rice'], 'rice')
for i in range(30): kit.box(sc, L, -58, 22.6 + i * 1.18, .1, 58, 23.0 + i * 1.18, .16, mat['rice_d'], 'row')
kit.box(sc, L, -60, 16, -.5, 60, 19, .07, mat['water'], 'channel')

# ---------------------------------------------------------------- the house (real proportions: 6 x 4.2 m, floor 2.3 m up, steep gable)
H0 = (0, 7, 0)                                                                          # house origin (centre of its footprint at ground level)
def hb(x0, y0, z0, x1, y1, z1, m, name='hbox'): return kit.box(sc, L, x0 + H0[0], y0 + H0[1], z0, x1 + H0[0], y1 + H0[1], z1, m, name)
FZ = 2.3                                                                                # floor height
for x in (-2.7, -.9, .9, 2.7):
    for y in (-1.9, 0, 1.9):
        kit.cyl(sc, L, x + H0[0], y + H0[1], 0, FZ, .13, mat['post'], 10, 'post'); kit.ball(sc, L, x + H0[0], y + H0[1], .02, .22, mat['stone'], 'footing', 1, .45)
for y in (-1.9, 0, 1.9): hb(-3.1, y - .08, FZ - .2, 3.1, y + .08, FZ, mat['wood_d'], 'beam')
hb(-3.15, -2.3, FZ, 3.15, 2.3, FZ + .14, mat['plank'], 'floor')
for i in range(9): hb(-3.15, -2.3 + i * .52, FZ + .14, 3.15, -2.3 + i * .52 + .04, FZ + .16, mat['wood_d'], 'plank_line')
WZ0, WZ1 = FZ + .14, FZ + 2.6                                                           # walls
hb(-3.0, -2.15, WZ0, 3.0, -2.05, WZ1, mat['wood'], 'wall_front')
hb(-3.0, 2.05, WZ0, 3.0, 2.15, WZ1, mat['wood'], 'wall_back')
hb(-3.0, -2.15, WZ0, -2.9, 2.15, WZ1, mat['wood'], 'wall_left'); hb(2.9, -2.15, WZ0, 3.0, 2.15, WZ1, mat['wood'], 'wall_right')
for i in range(-14, 15): hb(i * .21 - .008, -2.17, WZ0, i * .21 + .008, -2.15, WZ1, mat['wood_d'], 'board')          # vertical boards on the front
for wx in (-1.9, 1.9):                                                                  # two windows with open shutters
    hb(wx - .55, -2.2, WZ0 + .7, wx + .55, -2.04, WZ1 - .5, mat['glass'], 'window')
    hb(wx - .62, -2.22, WZ0 + .64, wx + .62, -2.19, WZ0 + .72, mat['wood_l'], 'sill'); hb(wx - .62, -2.22, WZ1 - .52, wx + .62, -2.19, WZ1 - .44, mat['wood_l'], 'lintel')
    hb(wx - 1.0, -2.28, WZ0 + .66, wx - .6, -2.2, WZ1 - .46, mat['wood_l'], 'shutter'); hb(wx + .6, -2.28, WZ0 + .66, wx + 1.0, -2.2, WZ1 - .46, mat['wood_l'], 'shutter')
hb(-.45, -2.2, WZ0, .45, -2.04, WZ0 + 1.9, mat['glass'], 'door'); hb(-.55, -2.24, WZ0, -.45, -2.18, WZ0 + 2.0, mat['wood_l'], 'door_post'); hb(.45, -2.24, WZ0, .55, -2.18, WZ0 + 2.0, mat['wood_l'], 'door_post'); hb(-.55, -2.24, WZ0 + 1.9, .55, -2.18, WZ0 + 2.0, mat['wood_l'], 'door_head')
RZ, RW, RH = WZ1 - .05, 3.05, 2.8                                                       # roof: eave height, half-width incl. overhang, rise
al = math.degrees(math.atan2(RH, RW)); SL = math.hypot(RW, RH)
for sgn in (-1, 1):                                                                     # sgn -1 front slope, +1 back slope
    ang = al if sgn < 0 else -al; cy = sgn * RW / 2; cz = RZ + RH / 2
    rbox(to((0, cy, cz), H0), (7.6, SL, .12), (ang, 0, 0), mat['roof'], 'roof')
    nz = (0, -math.sin(math.radians(ang)) * .05 * 0 + 0, 0)
    n = Vector((0, -math.sin(math.radians(ang)), math.cos(math.radians(ang)))) * .075
    for i in range(1, 14):                                                              # tile rows
        s = i * SL / 14 - SL / 2; p = Vector((0, cy + s * math.cos(math.radians(ang)), cz + s * math.sin(math.radians(ang)))) + n
        rbox(to(p, H0), (7.6, .045, .05), (ang, 0, 0), mat['roof_d'], 'tile_row')
    for i in range(-18, 19):                                                            # tile columns
        rbox(to(Vector((i * .2, cy, cz)) + n, H0), (.035, SL, .045), (ang, 0, 0), mat['roof_l'], 'tile_col')
rbox(to((0, 0, RZ + RH + .02), H0), (7.9, .22, .22), (0, 0, 0), mat['roof_d'], 'ridge')
for sx in (-1, 1):                                                                      # gable ends: a wood triangle and the barge boards
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in ((0, -RW + .55, RZ), (0, RW - .55, RZ), (0, 0, RZ + RH - .1))]; bm.faces.new(vs)
    me = bpy.data.meshes.new('gable'); bm.to_mesh(me); bm.free(); me.materials.append(mat['wood']); o = bpy.data.objects.new('gable', me); o.location = (sx * 3.0 + H0[0], H0[1], H0[2]); kit.coll(sc, L).objects.link(o)
    sol = o.modifiers.new('s', 'SOLIDIFY'); sol.thickness = .1; sol.offset = 0
    for sgn in (-1, 1):
        ang = al if sgn < 0 else -al; rbox((sx * 3.62 + H0[0], H0[1] + sgn * RW / 2, RZ + RH / 2), (.1, SL, .24), (ang, 0, 0), mat['wood_d'], 'barge')
    tube([(sx * 3.7 + H0[0], H0[1], RZ + RH), (sx * 4.0 + H0[0], H0[1], RZ + RH + .55), (sx * 3.85 + H0[0], H0[1], RZ + RH + 1.25), (sx * 3.55 + H0[0], H0[1], RZ + RH + 1.45)], (1, .8, .55, .25), mat['wood_d'], .1, 'finial')
# the front porch (ชาน), railing and stairs
hb(-1.9, -4.45, FZ - .02, 2.3, -2.3, FZ + .14, mat['plank'], 'porch')
for x in (-1.8, 2.2):
    for y in (-4.35,): kit.cyl(sc, L, x + H0[0], y + H0[1], 0, FZ, .1, mat['post'], 8, 'porch_post'); kit.ball(sc, L, x + H0[0], y + H0[1], .02, .18, mat['stone'], 'footing', 1, .45)
for z in (FZ + .95,): hb(-1.9, -4.5, z, 2.3, -4.4, z + .08, mat['wood_d'], 'rail')
for i in range(9): hb(-1.85 + i * .5, -4.48, FZ + .14, -1.8 + i * .5, -4.42, FZ + .95, mat['wood_d'], 'baluster')
for i in range(8):                                                                      # stairs run down to the right: tread i is 0.29 m lower than the one before
    t = i + 1; hb(2.3 + t * .3 - .26, -4.2, FZ + .14 - t * .29, 2.3 + t * .3, -3.2, FZ + .14 - t * .29 + .06, mat['wood_l'], 'tread')
rbox((2.3 + 1.3 + H0[0], -4.15 + H0[1], (FZ + .14) / 2 - .02), (2.9 * 1.01, .1, .1), (0, -math.degrees(math.atan2(FZ + .14, 2.4)), 0), mat['wood_d'], 'stringer')
rbox((2.3 + 1.3 + H0[0], -3.25 + H0[1], (FZ + .14) / 2 - .02), (2.9 * 1.01, .1, .1), (0, -math.degrees(math.atan2(FZ + .14, 2.4)), 0), mat['wood_d'], 'stringer')
# under the house: a water jar with its lid, a hammock, a firewood pile
ell((-1.3 + H0[0], -.8 + H0[1], .62), (.42, .42, .6), mat['jar'], name='jar'); kit.cyl(sc, L, -1.3 + H0[0], -.8 + H0[1], .98, 1.08, .3, mat['jar_d'], 12, 'jar_lid'); kit.ball(sc, L, -1.3 + H0[0], -.8 + H0[1], 1.1, .1, mat['jar_d'], 'jar_knob', 1)
tube([(.9 + H0[0], 1.0 + H0[1], 1.5), (1.8 + H0[0], 1.0 + H0[1], 1.0), (2.7 + H0[0], 1.0 + H0[1], 1.5)], (1, 1, 1), mat['wood_l'], .07, 'hammock')
for i in range(6): limb((-2.8 + H0[0] + i * .02, 1.2 + H0[1] + (i % 3) * .1, .12 + (i // 3) * .17), (-2.0 + H0[0], 1.3 + H0[1] + (i % 3) * .1, .12 + (i // 3) * .17), .075, .075, mat['wood_d'], 8, 'log')

# ---------------------------------------------------------------- plants
def banana(x, y, s=1.0):
    kit.cyl(sc, L, x, y, 0, 2.2 * s, .13 * s, mat['trunk'], 10, 'banana_trunk')
    import random; r = random.Random(int(x * 7 + y * 13))
    for i in range(7):
        a = i / 7 * math.tau + r.random() * .3; dx, dy = math.cos(a), math.sin(a)
        tube([(x, y, 2.15 * s), (x + dx * 1.0 * s, y + dy * 1.0 * s, 2.7 * s), (x + dx * 2.0 * s, y + dy * 2.0 * s, 2.15 * s), (x + dx * 2.5 * s, y + dy * 2.5 * s, 1.5 * s)], (1.3, 3.2, 2.6, 1.0), mat['leaf'] if i % 2 else mat['leaf_d'], .18 * s, 'banana_leaf')
def palm(x, y, h=7.0, lean=.5):
    pts = [(x, y, 0), (x + lean * .4, y, h * .5), (x + lean, y, h)]
    tube(pts, (1.3, 1, .7), mat['trunk'], .26, 'palm_trunk')
    import random; r = random.Random(int(x * 11))
    for i in range(9):
        a = i / 9 * math.tau; dx, dy = math.cos(a), math.sin(a)
        tube([(x + lean, y, h), (x + lean + dx * 1.4, y + dy * 1.4, h + .9), (x + lean + dx * 2.8, y + dy * 2.8, h + .1), (x + lean + dx * 3.4, y + dy * 3.4, h - 1.0)], (1.4, 2.4, 2.0, .3), mat['leaf'] if i % 2 else mat['leaf_d'], .1, 'palm_frond')
for x, y, s in ((-4.6, 5.0, 1.0), (4.9, 4.2, 1.1), (-5.6, 8.5, 1.2), (5.9, 9.0, 1.0)): banana(x, y, s)
palm(-8.0, 12.0, 8.0, .8); palm(8.6, 13.0, 7.0, -.7); palm(-3.0, 16.0, 7.5, .4)
for i in range(7):                                                                      # a far tree line
    ell((-26 + i * 9, 36 + (i % 2) * 3, 4.5), (4.5, 4.0, 4.0 + (i % 3)), mat['leaf_d'], name='tree')

# ---------------------------------------------------------------- the water buffalo (creature-artist: silhouette first, skeleton: spine, four two-bone legs)
def buffalo(o, flip=1, head_down=.0):
    X = lambda x: o[0] + flip * x
    def B(p): return (X(p[0]), o[1] + p[1], o[2] + p[2])
    ell(B((0, 0, 1.12)), (1.05, .52, .5), mat['buff'], name='buf_body')
    ell(B((.62, 0, 1.28)), (.6, .5, .5), mat['buff'], name='buf_shoulder'); ell(B((-.62, 0, 1.18)), (.58, .5, .5), mat['buff'], name='buf_haunch')
    ell(B((0, 0, .86)), (.95, .5, .36), mat['buff_l'], name='buf_belly')
    limb(B((.85, 0, 1.2)), B((1.45, 0, .84 - head_down)), .34, .26, mat['buff'], 14, 'buf_neck')
    ell(B((1.7, 0, .72 - head_down)), (.46, .22, .26), mat['buff_l'], rot=(0, flip * 22, 0), name='buf_head')
    ell(B((2.07, 0, .58 - head_down)), (.22, .17, .17), mat['muzzle'], rot=(0, flip * 22, 0), name='buf_muzzle')
    for sy in (-1, 1):
        ell(B((1.5, sy * .27, .94 - head_down)), (.22, .06, .1), mat['buff_d'], rot=(sy * 20, 0, 0), name='buf_ear')
        tube([B((1.52, sy * .17, .93 - head_down)), B((1.45, sy * .62, .98 - head_down)), B((1.08, sy * .96, 1.2 - head_down)), B((.9, sy * 1.0, 1.55 - head_down))], (1.3, 1, .7, .2), mat['horn'], .06, 'buf_horn')
        ell(B((2.0, sy * .09, .66 - head_down)), (.03, .03, .03), mat['hoof'], name='buf_nostril')
        for fx in (.78, -.82):                                                          # upper leg, lower leg, hoof: they meet at the knee and touch the ground
            limb(B((fx, sy * .3, 1.0)), B((fx + .02, sy * .3, .5)), .15, .1, mat['buff'], 12, 'buf_leg'); limb(B((fx + .02, sy * .3, .5)), B((fx, sy * .3, .1)), .095, .075, mat['buff_d'], 10, 'buf_shin')
            kit.box(sc, L, X(fx) - .1, o[1] + sy * .3 - .1, o[2], X(fx) + .1, o[1] + sy * .3 + .1, o[2] + .13, mat['hoof'], 'buf_hoof')
    tube([B((-1.1, 0, 1.2)), B((-1.3, 0, .9)), B((-1.28, 0, .45))], (1.2, 1, .8), mat['buff_d'], .05, 'buf_tail'); ell(B((-1.28, 0, .36)), (.08, .08, .16), mat['buff_d'], name='buf_tuft')
buffalo((-1.9, -1.1, 0), 1, .04)

# ---------------------------------------------------------------- chickens and a dog
def chicken(x, y, face=1, rooster=False, s=1.0):
    c = mat['rooster'] if rooster else mat['hen']; z0 = .2 * s
    def Q(dx, dz): return (x + face * dx * s, y, dz * s)
    ell(Q(0, .3), (.2 * s, .12 * s, .14 * s), c, name='hen_body'); ell(Q(.17, .5), (.07 * s, .06 * s, .13 * s), c, rot=(0, -face * 15, 0), name='hen_neck'); ell(Q(.2, .64), (.06 * s, .05 * s, .06 * s), c, name='hen_head')
    ell(Q(.26, .62), (.04 * s, .02 * s, .02 * s), mat['beak'], name='beak'); ell(Q(.19, .72), (.04 * s, .02 * s, .04 * s), mat['comb'], name='comb')
    tube([Q(-.18, .35), Q(-.32, .5 + (.15 if rooster else 0)), Q(-.4, .38)], (1, .8, .3), mat['hen_d'] if not rooster else mat['wood_d'], .05 * s, 'tail')
    for sy in (-1, 1): kit.cyl(sc, L, x + face * .02 * s, y + sy * .05 * s, 0, .22 * s, .014 * s, mat['beak'], 6, 'leg')
chicken(.9, -1.9, 1, False); chicken(1.5, -1.5, -1, False, .9); chicken(2.0, -2.3, 1, True, 1.15)
def dog(x, y, face=1):
    def Q(dx, dy, dz): return (x + face * dx, y + dy, dz)
    ell(Q(0, 0, .42), (.38, .13, .15), mat['dog'], name='dog_body'); ell(Q(0, 0, .38), (.25, .12, .09), mat['dog_w'], name='dog_chest'); ell(Q(.42, 0, .55), (.15, .11, .13), mat['dog'], name='dog_head')
    ell(Q(.56, 0, .5), (.1, .06, .06), mat['dog_w'], name='dog_snout'); ell(Q(.62, 0, .53), (.02, .03, .02), mat['glass'], name='dog_nose')
    for sy in (-1, 1):
        ell(Q(.38, sy * .1, .58), (.05, .03, .11), mat['dog_d'], rot=(sy * 25, 0, 0), name='dog_ear')
        for fx in (.28, -.26): limb(Q(fx, sy * .08, .36), Q(fx, sy * .08, .02), .045, .03, mat['dog'], 8, 'dog_leg')
    tube([Q(-.36, 0, .46), Q(-.5, 0, .62), Q(-.42, 0, .74), Q(-.34, 0, .7)], (1, .8, .6, .4), mat['dog'], .035, 'dog_tail')
dog(-.3, -2.5, 1)

# ---------------------------------------------------------------- light (blender-time-of-day: golden hour = a low warm sun from the front left, a cool sky fill)
sun = kit.sun(sc, (68, 0, -38), '#ffd9a2', 3.4, 3)
w = sc.world; bg = w.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (*lin(hexrgb('#9fb6dc')), 1); bg.inputs[1].default_value = .55
sc.eevee.use_shadows = True if hasattr(sc.eevee, 'use_shadows') else None

# ---------------------------------------------------------------- cameras and marks
def look(cam, tgt):
    d = Vector(tgt) - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
MARKS = {'A': (.5, -5.0, 0), 'door': (0, 4.8, FZ + .14)}
def project(cam, p):
    from bpy_extras.object_utils import world_to_camera_view
    v = world_to_camera_view(sc, cam, Vector(p)); return v.x * 1080, (1 - v.y) * 1920
SHOT = {'wide': ((-.6, -9.5, 1.9), (.5, 7.0, 3.2), 50), 'close': ((3.4, -5.2, 1.2), (-1.1, -1.1, 1.3), 42)}
info = {}
for tag in SHOTS:
    loc, tgt, lens = SHOT[tag]; cam = kit.camera(sc, loc, (90, 0, 0), lens); look(cam, tgt); sc.camera = cam
    sc.render.filepath = f'{OUT}_{tag}.png'; bpy.ops.render.render(write_still=True, scene=sc.name)
    marks = {}
    for k, p in MARKS.items():
        x, y = project(cam, p); x2, y2 = project(cam, (p[0], p[1], p[2] + 1.75)); marks[k] = {'x': round(x, 1), 'y': round(y, 1), 'h': round(y - y2, 1)}
    info[tag] = marks; bpy.data.objects.remove(cam, do_unlink=True)
json.dump(info, open(f'{OUT}_marks.json', 'w'), indent=1); print('done', info)
