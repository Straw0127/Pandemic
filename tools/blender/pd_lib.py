"""PANDEMIC — shared helpers for the pre-rendered side-scrolling backgrounds.

Every background is rendered with an orthographic camera tilted a little
downwards, so that one game pixel maps to a fixed size in the world:

    world x (m)  = game x (px) / PX
    actors stand on the plane y = 0; that plane meets the floor at game row F

Run a scene with:  python3 pd_house.py <variant> [out.jpg]
Environment: PD_PCT (resolution percent, default 100), PD_SAMPLES.
"""
import bpy, math, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *          # noqa  (shared helpers from the ALAS-SAIS toolkit)
from pinoy import *        # noqa

PX = 230.0                 # game pixels per metre
TILT = math.radians(12)    # camera looks 12 degrees downwards


def P(px):
    return px / PX


def setup(W, F, samples=None, H=900):
    sc = reset()
    sc.cycles.samples = int(os.environ.get('PD_SAMPLES', samples or 48))
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.render.resolution_x = int(W)
    sc.render.resolution_y = int(H)
    sc.render.resolution_percentage = int(os.environ.get('PD_PCT', '100'))
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 86
    sc.view_settings.exposure = 0.0
    sc.render.threads_mode = 'AUTO'
    # orthographic tilted camera
    cd = bpy.data.cameras.new('Cam'); cd.type = 'ORTHO'; cd.ortho_scale = P(max(W, H * 16 / 9 if W < H * 16 / 9 else W))
    cd.ortho_scale = P(W); cd.clip_start = 0.1; cd.clip_end = 200
    cam = bpy.data.objects.new('Cam', cd); bpy.context.collection.objects.link(cam)
    cam.rotation_euler = (math.pi / 2 - TILT, 0, 0)
    u = Vector((0, math.sin(TILT), math.cos(TILT)))
    d = Vector((0, math.cos(TILT), -math.sin(TILT)))
    centre = Vector((P(W) / 2, 0, 0)) + u * P(F - H / 2)
    cam.location = centre - d * 40
    sc.camera = cam
    return sc


def world(color=(0.02, 0.025, 0.04), strength=1.0, sky=None):
    """Plain world colour, or a Nishita-free simple sky gradient."""
    w = bpy.context.scene.world; nt = w.node_tree
    bg = nt.nodes['Background']; bg.inputs[0].default_value = (*color, 1); bg.inputs[1].default_value = strength


def sun(rot, strength, color=(1, 0.93, 0.82), angle=2.0):
    ld = bpy.data.lights.new('Sun', 'SUN'); ld.energy = strength; ld.color = color; ld.angle = math.radians(angle)
    o = bpy.data.objects.new('Sun', ld); o.rotation_euler = tuple(math.radians(a) for a in rot)
    bpy.context.collection.objects.link(o); return o


def mat(name, color, rough=0.7, metal=0.0, **kw):
    return mat_basic(name, color, rough, metal, **kw)


def paint_wall(name, color, grime=0.08, scale=1.2):
    """Painted concrete: gentle tonal variation, a little dirt near the floor, fine bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.92
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*[v * (1 - grime) for v in color], 1); cr.color_ramp.elements[1].color = (*color, 1)
    cr.color_ramp.elements[0].position = 0.3; cr.color_ramp.elements[1].position = 0.7
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac'])
    # darker band near the floor (scuffs)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
    tw = nt.nodes.new('ShaderNodeTexCoord')
    ws = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tw.outputs['Generated'], ws.inputs[0])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = 0.12
    mr.inputs['To Min'].default_value = 0.8; mr.inputs['To Max'].default_value = 1.0
    nt.links.new(ws.outputs['Z'], mr.inputs['Value'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1.0
    nt.links.new(cr.outputs['Color'], mx.inputs['A'])
    cm = nt.nodes.new('ShaderNodeCombineColor'); nt.links.new(mr.outputs['Result'], cm.inputs[0]); nt.links.new(mr.outputs['Result'], cm.inputs[1]); nt.links.new(mr.outputs['Result'], cm.inputs[2])
    nt.links.new(cm.outputs[0], mx.inputs['B'])
    nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    fz = nt.nodes.new('ShaderNodeTexNoise'); fz.inputs['Scale'].default_value = 90; fz.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['Object'], fz.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.06
    nt.links.new(fz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mat_tiles(name, c1, c2, size=0.3, grout=(0.5, 0.48, 0.44), rough=0.25, rot=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    if rot: mp.inputs['Rotation'].default_value = (math.radians(90), 0, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0
    br.inputs['Scale'].default_value = 1.0 / size; br.inputs['Brick Width'].default_value = 1.0; br.inputs['Row Height'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.025; br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1)
    br.inputs['Mortar'].default_value = (*grout, 1)
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.2; bp.invert = True
    nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mat_grad(name, top, bottom, strength=1.0, axis='Z'):
    """Emissive vertical gradient (sky backdrops)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*bottom, 1); cr.color_ramp.elements[1].color = (*top, 1)
    nt.links.new(sep.outputs['Y' if axis == 'Y' else 'Y'], cr.inputs['Fac'])
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength
    nt.links.new(cr.outputs['Color'], e.inputs['Color'])
    nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def backdrop(x0, x1, y, z0, z1, top, bottom, strength=1.0):
    """Vertical emissive sky card facing the camera."""
    m = mat_grad('sky%d' % int(x0 * 10), top, bottom, strength)
    w, h = x1 - x0, z1 - z0
    o = plane('skycard', (w, h), ((x0 + x1) / 2, y, (z0 + z1) / 2), (math.radians(90), 0, 0), m)
    o.visible_shadow = False
    try: o.visible_diffuse = False
    except Exception: pass
    return o


def bulb(name, loc, power=60, color=(1.0, 0.82, 0.55), on=True, size=0.05):
    glow = emission(name + 'Glass', color if on else (0.3, 0.3, 0.28), 18 if on else 0.0)
    sphere(name, size, loc, glow, scale=(1, 1, 1.3))
    if on: point(name + 'L', (loc[0], loc[1], loc[2] - 0.08), power, color=color, radius=0.06)


def tube(name, loc, length=1.2, on=True, power=90, color=(0.92, 0.97, 1.0)):
    glow = emission(name + 'Glass', color if on else (0.4, 0.4, 0.4), 12 if on else 0)
    cyl(name, 0.02, length, loc, glow, rot=(0, math.radians(90), 0), verts=12)
    box(name + 'Base', (length + 0.06, 0.06, 0.03), (loc[0], loc[1], loc[2] + 0.03), mat(name + 'B', (0.7, 0.7, 0.68)))
    if on:
        area(name + 'L', (loc[0], loc[1] - 0.05, loc[2] - 0.05), (0, 0, 0), power, size=(length, 0.08), color=color)


def books(x0, y, z, n=10, seed=1, h=0.24):
    import random as r; r.seed(seed)
    cols = [(0.5, 0.08, 0.06), (0.08, 0.22, 0.45), (0.65, 0.5, 0.1), (0.1, 0.35, 0.15), (0.35, 0.12, 0.4), (0.7, 0.35, 0.08), (0.15, 0.17, 0.2), (0.75, 0.72, 0.65)]
    x = x0
    for i in range(n):
        w = r.uniform(0.025, 0.05); hh = h * r.uniform(0.7, 1.0)
        box('book', (w, 0.17, hh), (x + w / 2, y, z + hh / 2), mat('bk%d_%d' % (seed, i), r.choice(cols), 0.6), bevel=0.003)
        x += w + 0.003
    return x


def picture(name, loc, size, colors, frame=(0.1, 0.07, 0.04), seed=0):
    """A framed photo/poster on a wall facing -y: frame box + noisy image."""
    fr = box(name + 'F', (size[0] + 0.05, 0.025, size[1] + 0.05), loc, mat(name + 'fm', frame, 0.5), bevel=0.006)
    m = mat_noise(name + 'img', colors[0], colors[1], scale=3 + seed % 5, rough=0.3, bump=0.0, detail=3)
    box(name + 'I', (size[0], 0.01, size[1]), (loc[0], loc[1] - 0.016, loc[2]), m)
    return fr


def sign_text(text, loc, size=0.3, color=(1, 1, 1), emit=0.0, rot=(math.radians(90), 0, 0), extrude=0.01, align='CENTER', name='txt', font_bold=True):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = text; cu.size = size; cu.extrude = extrude
    cu.align_x = align; cu.align_y = 'CENTER'
    try:
        if font_bold and os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
            cu.font = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    except Exception: pass
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    m = mat_basic(name + 'm', color, 0.4, emit=color if emit else None, emit_str=emit)
    cu.materials.append(m)
    return o


def save(path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    sc = bpy.context.scene
    if path.endswith('.webp'):
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
        tmp = path[:-5] + '.tmp.png'; sc.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        from PIL import Image
        Image.open(tmp).save(path, 'WEBP', quality=84, method=5); os.remove(tmp)
    else:
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
    print('RENDERED', path)


def setup_persp(W, F, dist=14.0, eye=1.5, samples=None, H=900):
    """Perspective camera for exteriors: the actor plane y=0 keeps PX px/m and meets the ground at row F;
    things further back shrink naturally."""
    sc = setup(W, F, samples, H)
    cam = sc.camera; cd = cam.data
    cd.type = 'PERSP'; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36
    cd.lens = 36.0 * dist * PX / W
    cam.rotation_euler = (math.pi / 2, 0, 0)
    cam.location = (P(W) / 2, -dist, eye)
    cd.shift_y = (F - H / 2 - eye * PX) / W
    cd.clip_end = 400
    return sc


# ====================================================================== exteriors
def transparent_sky(on=True):
    sc = bpy.context.scene; sc.render.film_transparent = on


def sky_light(color=(0.55, 0.7, 1.0), strength=0.8):
    world(color, strength)


def mat_asphalt(name='asphalt'):
    return mat_noise(name, (0.06, 0.06, 0.065), (0.13, 0.13, 0.13), scale=40, rough=0.85, bump=0.2, detail=10)


def mat_concrete(name='concrete', c=(0.5, 0.48, 0.45)):
    return mat_noise(name, tuple(v * 0.8 for v in c), c, scale=6, rough=0.9, bump=0.1)


_LEAF = {}


def _leaf_mat(seed, base, night=False):
    key = (seed % 6, base)
    if key in _LEAF: return _LEAF[key]
    import random as r_; r_.seed(seed)
    m = bpy.data.materials.new('leaf%d' % seed); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.75
    try: b.inputs['Subsurface Weight'].default_value = 0.15
    except Exception: pass
    tc = nt.nodes.new('ShaderNodeTexCoord')
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 28
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3; nz.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    k = r_.uniform(0.8, 1.15)
    e[0].color = (base[0] * 0.35 * k, base[1] * 0.4 * k, base[2] * 0.3 * k, 1); e[1].color = (base[0] * 1.5 * k, base[1] * 1.35 * k, base[2] * 1.1 * k, 1)
    e.new(0.5).color = (base[0] * k, base[1] * k, base[2] * k, 1)
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'
    nt.links.new(vo.outputs['Distance'], mx.inputs[0]); nt.links.new(nz.outputs['Fac'], mx.inputs[1])
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'; ad.inputs[1].default_value = 0.25
    nt.links.new(mx.outputs[0], ad.inputs[0]); nt.links.new(ad.outputs[0], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.8
    nt.links.new(vo.outputs['Distance'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _LEAF[key] = m
    return m


def _clump(loc, r, m, seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=loc)
    o = bpy.context.active_object
    t = bpy.data.textures.get('leafNoise%d' % (seed % 4)) or bpy.data.textures.new('leafNoise%d' % (seed % 4), 'CLOUDS')
    t.noise_scale = 0.35; t.noise_depth = 2
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = r * 0.45; d.texture_coords = 'GLOBAL'
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    return o


def tree(x, y, h=4.0, r=1.6, seed=1, night=False, kind='mango'):
    """Broad-leaf tree: trunk with branches and lumpy, noisy leaf clumps."""
    import random as r_; r_.seed(seed)
    bark = bpy.data.materials.get('barkM') or mat_noise('barkM', (0.06, 0.045, 0.03), (0.2, 0.15, 0.1), scale=20, rough=0.95, bump=0.6)
    base = {'mango': (0.07, 0.2, 0.05), 'acacia': (0.1, 0.24, 0.06), 'narra': (0.12, 0.27, 0.07)}.get(kind, (0.08, 0.22, 0.05))
    th = h * 0.55
    cyl('trunk', 0.09 + 0.03 * h, th, (x, y, th / 2), bark, verts=10)
    crown = []
    for i in range(3):
        a = r_.uniform(0, 6.28); L = r * r_.uniform(0.5, 0.8)
        bx, bz = x + math.cos(a) * L * 0.8, th + r_.uniform(0.3, 0.9)
        # short limbs rising out of the trunk top, mostly hidden inside the crown
        ln = L * 0.75; tilt = math.radians(r_.uniform(18, 30)) * (1 if math.cos(a) > 0 else -1)
        o = cyl('branch', 0.05 + 0.008 * h, ln, (x + math.sin(tilt) * ln / 2, y + math.sin(a) * 0.15, th * 0.92 + math.cos(tilt) * ln / 2), bark, verts=8)
        o.rotation_euler = (0, tilt, 0)
        crown.append((bx, bz))
    m = _leaf_mat(seed, base, night)
    n = 7 + int(r * 3)
    wide = kind == 'acacia'
    for i in range(n):
        ang = r_.uniform(0, 6.28); rr = r * r_.uniform(0.15, 0.85)
        sx = 1.6 if wide else 1.0; sz = 0.35 if wide else 0.55
        cx = x + math.cos(ang) * rr * sx; cz = th + r * (0.45 if wide else 0.55) + math.sin(ang) * rr * sz + r_.uniform(-0.1, 0.4)
        o = _clump((cx, y + r_.uniform(-0.6, 0.8), cz), r * r_.uniform(0.38, 0.6), m, seed + i)
        if wide: o.scale = (1.3, 1.0, 0.75)


def mountains(y=1500, x0=-1400, x1=1400, height=110, seed=1, color=(0.33, 0.42, 0.55), haze=0.6, peak=None):
    """Far mountain range as a heightfield strip, tinted towards the sky colour (aerial haze)."""
    from mathutils import noise
    nx, ny = 220, 8
    verts, faces = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u = i / nx; X = x0 + (x1 - x0) * u; Y = y + j * 40
            p = Vector((X * 0.004 + seed * 7.1, seed * 3.3, 0))
            hgt = 0.55 + 0.45 * noise.fractal(p, 0.6, 2.1, 5)
            ridge = 1 - abs(noise.noise(Vector((X * 0.0012 + seed, 1.7, 0))))
            hh = height * max(0.05, hgt * 0.6 + ridge * 0.5) * (1 - j / ny * 0.3)
            if peak: hh = max(hh, peak[1] * max(0, 1 - abs(X - peak[0]) / peak[2]) ** 1.3)
            verts.append((X, Y, hh if j < ny else -5))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i; faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('mtn'); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new('mountains%d' % seed, me); bpy.context.collection.objects.link(o)
    m = bpy.data.materials.new('mtnM%d' % seed); m.use_nodes = True; nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.95
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.02; nz.inputs['Detail'].default_value = 10
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (*[c * 0.7 for c in color], 1); cr.color_ramp.elements[1].color = (*color, 1)
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Emission Color'].default_value = (*color, 1); bsdf.inputs['Emission Strength'].default_value = haze
    me.materials.append(m)
    for ob in bpy.data.objects:
        if ob.type == 'CAMERA': ob.data.clip_end = 6000
    return o


def palm(x, y, h=6, seed=2):
    import random as r_; r_.seed(seed)
    bark = mat('pbark', (0.3, 0.25, 0.18), 0.9)
    seg = 8
    for i in range(seg):
        cyl('ptrunk', 0.13 - i * 0.008, h / seg, (x + math.sin(i * 0.2) * 0.15, y, h / seg * (i + 0.5)), bark, verts=8)
    lm = mat('frond', (0.12, 0.26, 0.06), 0.7)
    for k in range(9):
        a = k * 2 * math.pi / 9
        o = box('frond', (2.0, 0.35, 0.02), (x + math.cos(a) * 0.9, y + math.sin(a) * 0.5, h - 0.25), lm)
        o.rotation_euler = (0, math.radians(25), a)


def pole(x, y, h=8.5, lamp=False, lamp_on=False):
    m = mat_concrete('pole', (0.45, 0.44, 0.42))
    cyl('pole', 0.11, h, (x, y, h / 2), m, verts=12)
    box('crossarm', (1.4, 0.1, 0.1), (x, y, h - 0.5), mat('arm', (0.25, 0.2, 0.15)))
    for s in (-0.5, 0, 0.5): cyl('insul', 0.04, 0.12, (x + s, y, h - 0.38), mat('ins', (0.75, 0.75, 0.7), 0.2), verts=8)
    cyl('transformer', 0.25, 0.7, (x + 0.3, y + 0.2, h - 1.6), mat('trf', (0.4, 0.42, 0.42), 0.4, 0.5))
    if lamp:
        cyl('larm', 0.03, 1.4, (x - 0.6, y, h - 1.2), mat('larmM', (0.3, 0.3, 0.3)), rot=(0, math.radians(80), 0), verts=6)
        box('lhead', (0.45, 0.2, 0.08), (x - 1.3, y, h - 1.12), mat('lheadM', (0.3, 0.3, 0.3)))
        if lamp_on:
            box('lglass', (0.4, 0.16, 0.01), (x - 1.3, y, h - 1.165), emission('lglow', (1, 0.7, 0.35), 20))
            spot('streetL', (x - 1.3, y, h - 1.2), (0, 0, 0), 900, angle=math.radians(120), color=(1, 0.65, 0.3), blend=0.8)


def wires(points_list, sag=0.5, color=(0.02, 0.02, 0.02)):
    m = mat('wire', color, 0.6)
    for (a, b) in points_list:
        cu = bpy.data.curves.new('wire', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.012
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - sag)
        for p, co in zip(sp.bezier_points, (a, mid, b)):
            p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
        o = bpy.data.objects.new('wire', cu); bpy.context.collection.objects.link(o); cu.materials.append(m)


def gi_sheet_roof(x0, x1, y0, y1, z, pitch=12, color=(0.35, 0.12, 0.08)):
    m = mat_noise('roof%d' % int(x0 * 10), tuple(v * 0.7 for v in color), color, scale=4, rough=0.4, bump=0.3)
    m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.5
    o = box('roof', (x1 - x0, y1 - y0, 0.04), ((x0 + x1) / 2, (y0 + y1) / 2, z), m)
    o.rotation_euler = (math.radians(-pitch), 0, 0)
    d = o.modifiers.new('corr', 'DISPLACE'); t = bpy.data.textures.new('corr', 'WOOD'); t.wood_type = 'BANDS'; t.noise_basis_2 = 'SIN'; t.noise_scale = 0.025
    d.texture = t; d.strength = 0.02; d.direction = 'Z'
    sb = o.modifiers.new('sub', 'SUBSURF'); sb.levels = 3; sb.subdivision_type = 'SIMPLE'; o.modifiers.move(1, 0)
    return o


def facade(x0, x1, y, h, color, depth=4.0, name='bld'):
    """Simple concrete building block whose front face sits on plane y."""
    m = paint_wall(name + 'W%d' % int(x0 * 10), color, grime=0.2)
    return box(name, (x1 - x0, depth, h), ((x0 + x1) / 2, y + depth / 2, h / 2), m)


def win_hole(x, z, w, h, y, depth=0.15, glass=True, grill=True, lit=False, frame=(0.8, 0.8, 0.78)):
    fm = mat('wf%d' % int(x * 100), frame, 0.4)
    box('wfr', (w + 0.1, 0.06, h + 0.1), (x, y - 0.02, z + h / 2), fm)
    inner = emission('wl%d' % int(x * 100), (1, 0.75, 0.45), 2.0) if lit else mat('win%d' % int(x * 100), (0.05, 0.07, 0.08), 0.05, 0.3)
    box('wgl', (w, 0.07, h), (x, y - 0.025, z + h / 2), inner)
    if grill:
        g = mat('grl', (0.06, 0.06, 0.06), 0.4, 0.6)
        for i in range(1, int(w / 0.14) + 1):
            cyl('gb', 0.007, h, (x - w / 2 + i * w / (int(w / 0.14) + 1), y - 0.08, z + h / 2), g, verts=6)


def highway(y_near, y_far, x0=-80, x1=120, median=True):
    """Maharlika-style concrete (PCCP) highway between y_near and y_far: slab joints, lane lines, median island."""
    w = y_far - y_near; cy = (y_near + y_far) / 2
    slab = mat_tiles('pccp', (0.52, 0.5, 0.47), (0.49, 0.47, 0.44), size=4.0, grout=(0.2, 0.2, 0.2), rough=0.85)
    box('highway', (x1 - x0, w, 0.1), ((x0 + x1) / 2, cy, -0.05), slab)
    white = mat('laneW', (0.85, 0.85, 0.82), 0.6); yel = mat('laneY', (0.9, 0.72, 0.1), 0.6)
    half = w / 2
    for side in (-1, 1):
        lane = cy + side * half / 2 + (side * 0.6 if median else 0)
        for i in range(int((x1 - x0) / 6)):
            box('dash', (3.0, 0.12, 0.01), (x0 + i * 6, lane, 0.003), white)
        box('edge', (x1 - x0, 0.12, 0.01), ((x0 + x1) / 2, cy + side * (half - 0.3), 0.003), white)
    if median:
        box('median', (x1 - x0, 1.0, 0.22), ((x0 + x1) / 2, cy, 0.11), mat('medC', (0.85, 0.8, 0.2), 0.7))
        box('medGrass', (x1 - x0, 0.8, 0.06), ((x0 + x1) / 2, cy, 0.24), mat_noise('mg', (0.06, 0.15, 0.03), (0.15, 0.3, 0.06), scale=20, bump=0.4))
        for i in range(int((x1 - x0) / 9)):
            sphere('shrub', 0.35, (x0 + 4 + i * 9, cy, 0.5), _leaf_mat(90 + i % 4, (0.1, 0.25, 0.06)), scale=(1.2, 0.8, 0.9))
    else:
        box('center', (x1 - x0, 0.12, 0.01), ((x0 + x1) / 2, cy, 0.003), yel)


SHOP_NAMES = ['BIGASAN NI MANG ESTO', 'LUCKY MOTOR PARTS', 'PANADERIA DE MALIGAYA', 'BOTIKA SAN ROQUE', 'J&R HARDWARE', 'KARINDERYA NI ALING NENA',
              'AGRI-VET SUPPLY', 'MALIGAYA FARM INPUTS', 'TRICYCLE TERMINAL', 'CELLPHONE REPAIR & LOAD', 'VULCANIZING', 'BAKERY & SNACKS', 'RTW & UKAY', 'RICE MILL OFFICE']


def shops(x0, x1, y, seed=1, max_h=2):
    """A row of roadside storefronts (highway strip): mixed 1-2 storey, signboards, shutters, awnings."""
    import random as r_; r_.seed(seed)
    x = x0
    cols = [(0.86, 0.8, 0.66), (0.75, 0.82, 0.86), (0.88, 0.86, 0.8), (0.82, 0.7, 0.6), (0.7, 0.78, 0.68), (0.9, 0.78, 0.5)]
    scols = [(0.75, 0.1, 0.08), (0.1, 0.25, 0.55), (0.05, 0.4, 0.2), (0.9, 0.55, 0.05), (0.2, 0.2, 0.2), (0.55, 0.1, 0.45)]
    i = 0
    while x < x1:
        w = min(r_.uniform(4.5, 7.5), x1 - x)
        if w < 2.5: break
        fl = r_.randint(1, max_h); h = 3.4 * fl + r_.uniform(0, 0.6)
        facade(x, x + w - 0.1, y, h, r_.choice(cols), depth=6, name='shop%d_%d' % (seed, i))
        sc = r_.choice(scols)
        box('sb', (w - 0.4, 0.25, 0.9), (x + w / 2, y - 0.15, 3.0), mat('sb%d_%d' % (seed, i), sc, 0.6))
        sign_text(r_.choice(SHOP_NAMES), (x + w / 2, y - 0.29, 3.0), min(0.36, (w - 0.8) / 11), (1, 1, 1), extrude=0.01, name='st%d_%d' % (seed, i))
        if r_.random() < 0.5:
            box('shutter', (w - 1.0, 0.05, 2.3), (x + w / 2, y - 0.02, 1.15), mat_tiles('sh%d' % (i % 3), (0.55, 0.56, 0.58), (0.5, 0.51, 0.53), size=0.08, rot=True))
        else:
            box('openFront', (w - 1.0, 0.05, 2.3), (x + w / 2, y - 0.02, 1.15), mat('of%d' % (i % 3), (0.12, 0.1, 0.08), 0.8))
            o = box('awning', (w - 0.4, 1.4, 0.04), (x + w / 2, y - 0.75, 2.55), mat('aw%d_%d' % (seed, i), r_.choice(scols), 0.6))
            o.rotation_euler = (math.radians(-12), 0, 0)
        if fl == 2:
            for k in range(int(w / 1.8)): win_hole(x + 1.0 + k * 1.8, 4.4, 1.0, 1.3, y, grill=True)
        x += w; i += 1


def paddies(y0, y1, x0=-200, x1=250, seed=1):
    """Flat Nueva Ecija rice fields: green paddies with dikes towards the horizon."""
    import random as r_; r_.seed(seed)
    box('fields', (x1 - x0, y1 - y0, 0.05), ((x0 + x1) / 2, (y0 + y1) / 2, -0.03), mat_noise('paddyM%d' % seed, (0.1, 0.26, 0.04), (0.24, 0.42, 0.08), scale=0.8, rough=0.8, bump=0.3, detail=12))
    dike = mat_noise('dikeM', (0.25, 0.2, 0.12), (0.35, 0.3, 0.18), scale=5)
    y = y0 + 5
    while y < y1:
        box('dike', (x1 - x0, 0.5, 0.25), ((x0 + x1) / 2, y, 0.05), dike); y += r_.uniform(10, 25)


def mat_brick(name='brick', c1=(0.42, 0.12, 0.07), c2=(0.5, 0.17, 0.1), mortar=(0.6, 0.57, 0.5)):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 0.9
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(90), 0, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0
    br.inputs['Brick Width'].default_value = 0.22; br.inputs['Row Height'].default_value = 0.075; br.inputs['Mortar Size'].default_value = 0.01
    br.inputs['Color1'].default_value = (*c1, 1); br.inputs['Color2'].default_value = (*c2, 1); br.inputs['Mortar'].default_value = (*mortar, 1)
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 0.35
    nt.links.new(br.outputs['Color'], mx.inputs['A']); nt.links.new(nz.outputs['Color'], mx.inputs['B'])
    nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.4; bp.invert = True
    nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def statue(x, y, z, s=1.0):
    """Simple white saint statue (robe, arms, head, halo-less) on a pillar."""
    w = bpy.data.materials.get('marble') or mat_noise('marble', (0.78, 0.77, 0.74), (0.92, 0.91, 0.88), scale=6, rough=0.5, bump=0.05)
    box('plinth', (0.42 * s, 0.42 * s, 0.18 * s), (x, y, z + 0.09 * s), w)
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.24 * s, radius2=0.12 * s, depth=0.95 * s, location=(x, y, z + 0.18 * s + 0.47 * s))
    bpy.context.active_object.data.materials.append(w); bpy.ops.object.shade_smooth()
    sphere('shoulders', 0.15 * s, (x, y, z + 1.08 * s), w, scale=(1.2, 0.8, 0.7))
    sphere('head', 0.1 * s, (x, y - 0.02 * s, z + 1.25 * s), w)
    for sd in (-1, 1):
        o = cyl('arm', 0.04 * s, 0.4 * s, (x + sd * 0.12 * s, y - 0.1 * s, z + 0.92 * s), w, verts=8); o.rotation_euler = (math.radians(50), 0, sd * 0.3)


def tricycle3d(x, y, color=(0.08, 0.08, 0.09), rot=0.0, seed=0):
    """Parked Filipino tricycle: motorcycle + covered sidecar."""
    import random as r_; r_.seed(seed)
    body = mat('tri%d' % seed, color, 0.35, 0.3); dark = mat('triD', (0.02, 0.02, 0.02), 0.5); chrome = mat('chr', (0.7, 0.7, 0.72), 0.2, 1.0)
    bpy.ops.object.empty_add(location=(x, y, 0)); e = bpy.context.active_object
    before = set(o.name for o in bpy.data.objects)
    # sidecar box and roof
    box('scBody', (1.5, 1.0, 0.75), (x, y, 0.65), body, bevel=0.06)
    box('scRoof', (1.65, 1.15, 0.06), (x, y, 1.65), body, bevel=0.02)
    for sx in (-0.72, 0.72): box('scPost', (0.05, 0.05, 0.95), (x + sx, y - 0.5, 1.15), chrome)
    box('scSeat', (0.9, 0.6, 0.1), (x - 0.1, y + 0.05, 1.0), mat('seat', (0.5, 0.1, 0.08), 0.6))
    box('scGlass', (0.04, 0.9, 0.5), (x + 0.75, y, 1.3), mat_basic('scG', (0.8, 0.85, 0.9), 0.05, trans=0.8))
    # motorcycle on the far side
    box('mcBody', (1.4, 0.3, 0.35), (x, y + 0.8, 0.6), body, bevel=0.05)
    box('mcSeat', (0.6, 0.28, 0.1), (x - 0.2, y + 0.8, 0.85), dark)
    for wx in (-0.55, 0.6):
        cyl('wheel', 0.27, 0.12, (x + wx, y + 0.8, 0.27), dark, rot=(math.radians(90), 0, 0))
    cyl('scWheel', 0.25, 0.12, (x, y - 0.55, 0.25), dark, rot=(math.radians(90), 0, 0))
    cyl('handle', 0.02, 0.6, (x + 0.6, y + 0.8, 1.05), chrome, rot=(math.radians(90), 0, 0), verts=8)
    for o in bpy.data.objects:
        if o.name not in before and o is not e and o.parent is None:
            mw = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = mw
    e.rotation_euler = (0, 0, rot)


def shade_cloth(x0, x1, y0, y1, z, color=(0.12, 0.45, 0.25), sag=0.4):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=8, size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, z))
    o = bpy.context.active_object; o.scale = (x1 - x0, y1 - y0, 1); bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        u = (v.co.x + (x1 - x0) / 2) / (x1 - x0)
        v.co.z -= sag * math.sin(math.pi * u) + 0.08 * math.sin(u * 40)
    m = mat(('cloth%d' % int(x0)), color, 0.8); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.92
    try: m.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 0.3
    except Exception: pass
    o.data.materials.append(m); o.modifiers.new('s', 'SOLIDIFY').thickness = 0.01
    return o
