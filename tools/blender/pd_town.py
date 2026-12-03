"""Town-centre landmarks after the real Talavera plaza (names are fictional in the game):
red-brick parish church with bell tower, the Octagon pavilion, brick-pillar fences with saint statues and globe lamps,
brick-paved plaza with concrete slab benches and star lamp posts."""
import math, random
import bpy
from pd_lib import *


def mat_pavers(name='pavers'):
    return mat_tiles(name, (0.36, 0.16, 0.1), (0.42, 0.2, 0.12), size=0.22, grout=(0.25, 0.2, 0.16), rough=0.85)


def slab_bench(x, y, rot=0.0, L=1.8):
    c = bpy.data.materials.get('slabC') or mat_noise('slabC', (0.42, 0.4, 0.37), (0.58, 0.56, 0.52), scale=5, rough=0.9, bump=0.2)
    bpy.ops.object.empty_add(location=(x, y, 0)); e = bpy.context.active_object
    before = set(o.name for o in bpy.data.objects)
    box('bslab', (L, 0.42, 0.1), (x, y, 0.45), c, bevel=0.01)
    for s in (-1, 1): box('bleg', (0.18, 0.32, 0.42), (x + s * (L / 2 - 0.3), y, 0.21), c)
    for o in bpy.data.objects:
        if o.name not in before and o is not e and o.parent is None:
            mw = o.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted(); o.matrix_world = mw
    e.rotation_euler = (0, 0, rot)


def star_lamp(x, y, h=3.6, lit=False):
    pole_m = bpy.data.materials.get('lampPole') or mat('lampPole', (0.12, 0.12, 0.13), 0.4, 0.6)
    cyl('lp', 0.05, h, (x, y, h / 2), pole_m, verts=10)
    glow = emission('starGlow', (1, 0.97, 0.9), 5.0) if lit else mat('starW', (0.92, 0.92, 0.9), 0.4)
    for k in range(6):   # snowflake / star ornament
        o = box('ray', (0.05, 0.03, 0.55), (x, y, h + 0.3), glow); o.rotation_euler = (0, k * math.pi / 6, 0)
    sphere('lampGlobe', 0.12, (x, y, h + 0.3), glow)
    if lit: point('starL', (x, y - 0.2, h + 0.3), 35, color=(1, 0.95, 0.85), radius=0.2)


def fountain(x, y, r=2.0, lit=False):
    c = mat_concrete('fnt', (0.62, 0.6, 0.56))
    cyl('fBase', r, 0.45, (x, y, 0.22), c, verts=48)
    cyl('fWater', r - 0.15, 0.05, (x, y, 0.42), mat_basic('water', (0.15, 0.3, 0.32), 0.02, trans=0.3), verts=48)
    cyl('fMid', 0.35, 1.2, (x, y, 0.8), c, verts=24)
    cyl('fBowl', 0.8, 0.15, (x, y, 1.4), c, verts=32)
    for k in range(6):
        a = k * math.pi / 3; star_lamp(x + math.cos(a) * (r - 0.3), y + math.sin(a) * (r - 0.3), 2.4, lit)


def brick_fence(x0, x1, y, statues=True, globes=False, gap=None):
    brick = bpy.data.materials.get('brick') or mat_brick()
    grill = bpy.data.materials.get('grillF') or mat('grillF', (0.05, 0.05, 0.05), 0.4, 0.6)
    capm = bpy.data.materials.get('capW') or mat('capW', (0.85, 0.83, 0.78), 0.6)
    nx = max(1, int((x1 - x0) / 2.3))
    xs = [x0 + i * (x1 - x0) / nx for i in range(nx + 1)]
    for i, x in enumerate(xs):
        box('pillar', (0.55, 0.55, 1.7), (x, y, 0.85), brick)
        box('pcap', (0.68, 0.68, 0.1), (x, y, 1.75), capm)
        if statues and (i % 2 == 0 or i == nx): statue(x, y, 1.8, 1.0)
        if globes and (i in (0, nx) or (gap and abs(x - gap[0]) < gap[1] + 1.5)):
            for k in range(3):
                bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.012, location=(x, y, 2.2), rotation=(math.radians(90), 0, k * math.pi / 3))
                bpy.context.active_object.data.materials.append(capm)
            cyl('gpost', 0.03, 0.4, (x, y, 1.95), grill, verts=6)
        if i < nx:
            mid = (x + xs[i + 1]) / 2; seg = xs[i + 1] - x - 0.55
            if gap and abs(mid - gap[0]) < gap[1]: continue
            box('lowWall', (seg, 0.35, 0.55), (mid, y, 0.27), brick)
            for k in range(int(seg / 0.13)): cyl('gr', 0.01, 0.9, (mid - seg / 2 + 0.07 + k * 0.13, y, 1.0), grill, verts=6)
            box('grT', (seg, 0.03, 0.03), (mid, y, 1.45), grill)


def brick_church(cx, cy, lit=False):
    """Red-brick church: wide nave front with a white-trimmed parapet, arched windows, and a tall brick bell tower."""
    brick = bpy.data.materials.get('brick') or mat_brick()
    white = mat('trimWhite', (0.88, 0.87, 0.83), 0.6)
    W, H = 14.0, 7.5
    box('nave', (W, 22, H), (cx, cy + 11, H / 2), brick)
    box('parapet', (W + 0.3, 0.5, 0.9), (cx, cy - 0.05, H + 0.45), brick)
    box('band1', (W + 0.35, 0.55, 0.18), (cx, cy - 0.06, H), white)
    box('band2', (W + 0.35, 0.55, 0.12), (cx, cy - 0.06, H * 0.42), white)
    # white diamond/zigzag pattern on the parapet
    for k in range(int(W / 0.9)):
        o = box('zig', (0.32, 0.04, 0.32), (cx - W / 2 + 0.45 + k * 0.9, cy - 0.32, H + 0.45), white); o.rotation_euler = (0, math.radians(45), 0)
    win_glow = emission('stain', (1.0, 0.75, 0.4), 1.6 if lit else 0.15)
    for k in range(6):
        x = cx - W / 2 + 1.4 + k * (W - 2.8) / 5
        box('awin', (0.8, 0.12, 1.5), (x, cy - 0.02, 4.6), win_glow)
        cyl('awinA', 0.4, 0.12, (x, cy - 0.02, 5.35), win_glow, rot=(math.radians(90), 0, 0), verts=20)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.46, minor_radius=0.05, location=(x, cy - 0.1, 5.35), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(white)
        box('awinL', (1.0, 0.15, 0.08), (x, cy - 0.08, 3.82), white)
        if k in (1, 2, 3, 4): box('lowWin', (0.9, 0.12, 1.2), (x, cy - 0.02, 1.4), mat('ldark', (0.06, 0.05, 0.05), 0.5) if not lit else emission('lglow', (1, 0.8, 0.5), 0.9))
    box('cdoor', (2.0, 0.2, 3.0), (cx + W / 2 - 2.0, cy - 0.02, 1.5), mat_planks('cdw', (0.2, 0.1, 0.04), (0.25, 0.13, 0.05)))
    # bell tower at the right corner
    tx = cx + W / 2 + 1.2
    box('tower', (3.0, 3.0, 13.5), (tx, cy + 0.8, 6.75), brick)
    for z in (4.2, 8.8, 13.5): box('tband', (3.2, 3.2, 0.22), (tx, cy + 0.8, z), white)
    sg = emission('stainTower', (0.9, 0.7, 0.3), 2.2 if lit else 0.6)
    box('slit', (0.7, 0.12, 3.2), (tx, cy - 0.72, 6.8), sg)
    cyl('slitA', 0.35, 0.12, (tx, cy - 0.72, 8.4), sg, rot=(math.radians(90), 0, 0), verts=20)
    for s in (-1, 1): box('slitColor', (0.18, 0.13, 3.0), (tx + s * 0.18, cy - 0.73, 6.7), emission('sc%d' % s, (0.3, 0.8, 0.3) if s < 0 else (0.85, 0.2, 0.2), 1.0 if lit else 0.35))
    box('belfryW', (1.0, 0.12, 1.6), (tx, cy - 0.72, 11.1), emission('belfryGlow', (1, 0.85, 0.5), 1.2 if lit else 0.1))
    cyl('belfryA', 0.5, 0.12, (tx, cy - 0.72, 11.9), emission('belfryGlow2', (1, 0.85, 0.5), 1.2 if lit else 0.1), rot=(math.radians(90), 0, 0), verts=20)
    box('tcap', (2.4, 2.4, 0.9), (tx, cy + 0.8, 14.0), brick)
    box('crossV', (0.12, 0.12, 1.3), (tx, cy + 0.8, 15.1), white); box('crossH', (0.7, 0.12, 0.12), (tx, cy + 0.8, 15.3), white)
    if lit:
        for k in range(5): point('chL%d' % k, (cx - W / 2 + 2 + k * 2.6, cy - 1.0, 3.2), 25, color=(1, 0.8, 0.5))


def octagon_pavilion(x, y, s=1.0, era='2018'):
    """The Octagon: white arched octagonal pavilion, blue pillars, green pyramid roof with a small lantern;
    pink-roofed open sheds on blue posts around it."""
    white = bpy.data.materials.get('octWhite') or paint_wall('octWhite', (0.9, 0.9, 0.87), grime=0.12)
    blue = mat('octBlue', (0.08, 0.28, 0.62), 0.45)
    green = mat('octGreen', (0.1, 0.38, 0.3), 0.5)
    pink = mat('octPink', (0.75, 0.32, 0.38), 0.6)
    R = 2.6 * s
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=R + 0.3, depth=0.4, location=(x, y, 0.2), rotation=(0, 0, math.pi / 8))
    bpy.context.active_object.data.materials.append(mat_tiles('octFloor', (0.75, 0.72, 0.68), (0.7, 0.68, 0.64), 0.4))
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        cyl('opil', 0.16 * s, 2.0 * s, (x + math.cos(a) * R, y + math.sin(a) * R, 0.4 + 1.0 * s), blue, verts=12)
    # white drum with eight arches
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=R + 0.15, depth=1.6 * s, location=(x, y, 0.4 + 2.0 * s + 0.8 * s), rotation=(0, 0, math.pi / 8))
    drum = bpy.context.active_object; drum.data.materials.append(white)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=R - 0.15, depth=2.0 * s, location=(x, y, 0.4 + 2.8 * s), rotation=(0, 0, math.pi / 8))
    cut(drum, bpy.context.active_object)
    for k in range(4):
        a = k * math.pi / 4
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.95 * s, depth=2 * R + 1, location=(x, y, 0.4 + 2.0 * s), rotation=(math.radians(90), 0, a + math.pi / 2))
        cut(drum, bpy.context.active_object)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=R + 0.35, depth=0.18, location=(x, y, 0.4 + 3.65 * s), rotation=(0, 0, math.pi / 8))
    bpy.context.active_object.data.materials.append(white)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=R + 0.4, radius2=0.5 * s, depth=1.6 * s, location=(x, y, 0.4 + 4.55 * s), rotation=(0, 0, math.pi / 8))
    bpy.context.active_object.data.materials.append(green)
    cyl('lantern', 0.5 * s, 0.6 * s, (x, y, 0.4 + 5.6 * s), white, verts=8)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.7 * s, radius2=0.02, depth=0.6 * s, location=(x, y, 0.4 + 6.2 * s))
    bpy.context.active_object.data.materials.append(green)
    # inner monument/pole and benches inside
    cyl('octCenter', 0.25, 1.8, (x, y, 1.3), white, verts=16)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        slab_bench(x + math.cos(a) * 1.5, y + math.sin(a) * 1.5, a + math.pi / 2, L=1.3)
    # pink-roofed sheds on both sides
    for sd in (-1, 1):
        sx = x + sd * (R + 3.2)
        for dx in (-1.6, 1.6):
            for dy in (-1.4, 1.4): cyl('shedPost', 0.08, 2.4, (sx + dx, y + dy, 1.2), blue, verts=8)
        o = box('shedRoof', (3.8, 3.4, 0.12), (sx, y, 2.5), pink); o.rotation_euler = (math.radians(-6), 0, 0)
        box('shedFascia', (3.9, 0.06, 0.3), (sx, y - 1.75, 2.38), mat('fascia', (0.85, 0.3, 0.3), 0.5))
        box('shedTable', (2.2, 0.8, 0.06), (sx, y, 0.75), mat_concrete('stab', (0.6, 0.58, 0.55)))
        box('shedTableLeg', (0.3, 0.3, 0.72), (sx, y, 0.37), mat_concrete('stab', (0.6, 0.58, 0.55)))
        for dd in (-0.75, 0.75): slab_bench(sx, y + dd, 0, L=2.0)
    if era == '2020':
        tape = mat_tiles('tape', (0.95, 0.8, 0.05), (0.05, 0.05, 0.05), size=0.2, rot=True)
        box('octTape', (2 * R + 1.5, 0.01, 0.07), (x, y - R - 0.6, 0.9), tape)
        for xx in (x - R - 0.75, x + R + 0.75): cyl('tp', 0.03, 0.9, (xx, y - R - 0.6, 0.45), mat('tpo', (0.9, 0.4, 0.05)), verts=6)
