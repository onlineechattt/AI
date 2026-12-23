# What-If Flat · 2.5D set kit for Blender 5.x (Eevee): cartoon cel-shaded materials with aerial haze,
# box/prop helpers, layered plate renders (FAR / MID / NEAR as transparent PNGs for the canvas multiplane).
# Every set builds into its own scene, so the user's open scene is never touched.
import bpy, bmesh, math, random
from mathutils import Vector

PLATE_W, PLATE_H = 1350, 2400          # 1.25 × the 1080×1920 frame: headroom for the canvas camera
HAZE = (0.86, 0.88, 0.93)

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def lin(c):   # sRGB → linear, so the ramp colours land on screen as written
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)

def new_scene(name):
    if name in bpy.data.scenes:
        old = bpy.data.scenes[name]
        for o in list(old.objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.scenes.remove(old)
    sc = bpy.data.scenes.new(name)
    if bpy.context.window: bpy.context.window.scene = sc   # no window in background (-b) renders
    sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x, sc.render.resolution_y = PLATE_W, PLATE_H
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    try: sc.eevee.taa_render_samples = 16
    except Exception: pass
    w = bpy.data.worlds.new(name + '_world'); w.use_nodes = True; sc.world = w
    bg = w.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (*lin(hexrgb('#c9d6e6')), 1); bg.inputs[1].default_value = .35
    for L in ('FAR', 'MID', 'NEAR'):
        old = bpy.data.collections.get(f'{name}_{L}')
        if old:
            for o in list(old.objects): bpy.data.objects.remove(o, do_unlink=True)
            bpy.data.collections.remove(old)
        c = bpy.data.collections.new(f'{name}_{L}'); sc.collection.children.link(c)
    return sc

MATS = {}
def toon(hexcol, emit=0.0, haze=HAZE, dist=(18, 260, .62), name=None):
    """cel shading: diffuse → shader-to-RGB → a 3-step constant ramp (shadow / mid / lit), then aerial haze by view distance"""
    key = (hexcol, emit, haze, dist)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(name or f'toon_{hexcol}_{emit}'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; Lk = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial'); c = lin(hexrgb(hexcol))
    if emit:
        e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = emit; top = e
    else:
        dif = N.new('ShaderNodeBsdfDiffuse'); dif.inputs[0].default_value = (1, 1, 1, 1)
        s2r = N.new('ShaderNodeShaderToRGB'); Lk.new(dif.outputs[0], s2r.inputs[0])
        ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'; el = ramp.color_ramp.elements
        el[0].position = 0.0; el[0].color = (*[x * .55 for x in c[:2]], c[2] * .7, 1)      # shadow: darker and a little cooler
        el[1].position = .3; el[1].color = (*[x * .8 for x in c], 1)
        e3 = el.new(.68); e3.color = (*c, 1)
        Lk.new(s2r.outputs[0], ramp.inputs[0])
        e = N.new('ShaderNodeEmission'); Lk.new(ramp.outputs[0], e.inputs[0]); top = e
    hz = N.new('ShaderNodeEmission'); hz.inputs[0].default_value = (*lin(haze), 1)
    cam = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = dist[0], dist[1]; mr.inputs[3].default_value, mr.inputs[4].default_value = 0, dist[2]; mr.clamp = True
    Lk.new(cam.outputs['View Distance'], mr.inputs[0])
    mix = N.new('ShaderNodeMixShader'); Lk.new(mr.outputs[0], mix.inputs[0]); Lk.new(top.outputs[0], mix.inputs[1]); Lk.new(hz.outputs[0], mix.inputs[2])
    Lk.new(mix.outputs[0], out.inputs[0])
    MATS[key] = m; return m

def coll(sc, L): return bpy.data.collections[f'{sc.name}_{L}']
def box(sc, L, x0, y0, z0, x1, y1, z1, mat, name='box'):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.scale = (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    o.data.materials.append(mat); coll(sc, L).objects.link(o); return o
def cyl(sc, L, x, y, z0, z1, r, mat, n=12, name='cyl'):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=z1 - z0); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = (x, y, (z0 + z1) / 2); o.data.materials.append(mat); coll(sc, L).objects.link(o); return o
def ball(sc, L, x, y, z, r, mat, name='ball', sub=2, sz=1.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = (x, y, z); o.scale = (1, 1, sz); o.data.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    coll(sc, L).objects.link(o); return o
def wire(sc, L, a, b, sag, mat, r=.018, name='wire'):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 1
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
    for i, p in enumerate((a, b)):
        bp = sp.bezier_points[i]; bp.co = Vector(p); bp.handle_left_type = bp.handle_right_type = 'FREE'
    mid = (Vector(a) + Vector(b)) / 2 - Vector((0, 0, sag))
    sp.bezier_points[0].handle_right = (Vector(a) * .4 + mid * .6); sp.bezier_points[0].handle_left = Vector(a)
    sp.bezier_points[1].handle_left = (Vector(b) * .4 + mid * .6); sp.bezier_points[1].handle_right = Vector(b)
    o = bpy.data.objects.new(name, cu); o.data.materials.append(mat); coll(sc, L).objects.link(o); return o

def camera(sc, loc, rot_deg, lens=24):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_height = 64; cd.sensor_fit = 'VERTICAL'; cd.clip_end = 2000   # 64 mm tall = 36 mm wide at 1350×2400; wider plates just see more
    o = bpy.data.objects.new('cam', cd); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot_deg]; sc.collection.objects.link(o); sc.camera = o; return o
def sun(sc, rot_deg, color='#fff1d6', strength=4.0, angle=2.0):
    ld = bpy.data.lights.new('sun', 'SUN'); ld.energy = strength; ld.color = lin(hexrgb(color)); ld.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', ld); o.rotation_euler = [math.radians(a) for a in rot_deg]; sc.collection.objects.link(o); return o
def point(sc, loc, color, power, radius=.2):
    ld = bpy.data.lights.new('pt', 'POINT'); ld.energy = power; ld.color = lin(hexrgb(color)); ld.shadow_soft_size = radius
    o = bpy.data.objects.new('pt', ld); o.location = loc; sc.collection.objects.link(o); return o

def render_layers(sc, out_prefix, layers=('FAR', 'MID', 'NEAR')):
    """one transparent PNG per layer: only that collection renders (the others are hidden, so they neither show nor cast shadows)"""
    names = ('FAR', 'MID', 'NEAR'); written = []
    for L in layers:
        for M in names: coll(sc, M).hide_render = (M != L)
        sc.render.filepath = f'{out_prefix}_{L.lower()}.png'; bpy.ops.render.render(write_still=True, scene=sc.name); written.append(sc.render.filepath)
    for M in names: coll(sc, M).hide_render = False
    return written
def render_full(sc, path):
    for M in ('FAR', 'MID', 'NEAR'): coll(sc, M).hide_render = False
    sc.render.filepath = path; bpy.ops.render.render(write_still=True, scene=sc.name); return path
