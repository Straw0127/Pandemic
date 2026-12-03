"""Outdoor school + countryside scenes.  usage: pd_out.py court|gate|rice
court: covered court, dance practice 2018   W=1600 F=846
gate : Maligaya Senior High School gate, Aug 2022 morning   W=2600 F=836  spots guard 1300 gate 1900
rice : rice fields at dusk (ending)   W=1800 F=840"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.webp') else 'court'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.webp') else os.path.join(os.path.dirname(__file__), '../../assets/bg/%s.webp' % V)
m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5)
m_steel = mat('steel', (0.35, 0.37, 0.4), 0.4, 0.7)

if V == 'court':
    W, F = 1600, 846
    setup_persp(W, F, dist=12, eye=1.3)
    m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5); m_steel = mat('steel', (0.35, 0.37, 0.4), 0.4, 0.7)
    transparent_sky()
    box('courtFloor', (60, 30, 0.1), (P(W) / 2, 8, -0.05), mat('cf', (0.18, 0.32, 0.45), 0.55))
    for k in range(3): box('line', (60, 0.08, 0.005), (P(W) / 2, -0.5 + k * 6, 0.002), mat('ln', (0.9, 0.9, 0.85)))
    bpy.ops.mesh.primitive_torus_add(major_radius=1.8, minor_radius=0.04, location=(P(800), 6, 0.0)); bpy.context.active_object.scale = (1, 1, 0.01); bpy.context.active_object.data.materials.append(mat('ln2', (0.9, 0.9, 0.85)))
    # bleachers at the back
    for k in range(4): box('bleach', (14, 0.7, 0.45), (P(800), 12 + k * 0.7, 0.22 + k * 0.45), mat_concrete('bl', (0.55, 0.53, 0.5)))
    # steel columns + roof trusses
    for i in range(6):
        x = -2 + i * 2.8
        for y in (0.8, 16): box('col', (0.3, 0.3, 7), (x, y, 3.5), mat('colP', (0.15, 0.3, 0.55), 0.5, 0.4))
        box('truss', (0.12, 16, 0.4), (x, 8.4, 7.2), m_steel)
        for k in range(6):
            o = box('web', (0.06, 0.06, 1.0), (x, 1.5 + k * 2.6, 7.6), m_steel); o.rotation_euler = (math.radians(35 if k % 2 else -35), 0, 0)
    box('roofU', (40, 17, 0.05), (P(800), 8.4, 8.2), mat('roofIn', (0.45, 0.47, 0.5), 0.4, 0.6))
    # hoop at the back
    cyl('hpole', 0.08, 3.5, (P(800), 15, 1.75), mat('hp', (0.1, 0.3, 0.6), 0.5, 0.4))
    box('bboard', (1.8, 0.05, 1.05), (P(800), 14.6, 3.3), mat('bbd', (0.92, 0.92, 0.9), 0.4))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.23, minor_radius=0.02, location=(P(800), 14.3, 3.05)); bpy.context.active_object.data.materials.append(mat('rim', (0.85, 0.3, 0.05), 0.4, 0.6))
    # school banner + mural wall at the back
    box('backWall', (40, 0.3, 3.0), (P(800), 17.2, 1.5), paint_wall('bw', (0.85, 0.8, 0.62), grime=0.25))
    box('banner', (6, 0.03, 1.0), (P(800), 16.9, 4.5), mat('ban', (0.1, 0.35, 0.2), 0.7))
    sign_text('MALIGAYA NHS — INTRAMURALS 2018', (P(800), 16.86, 4.5), 0.32, (1, 0.9, 0.3), extrude=0.005, name='banT')
    tree(-6, 20, 6, 3, seed=5); tree(16, 21, 6, 3, seed=6)
    # bags & water bottles piled by the side (left)
    for k in range(4): box('bag', (0.4, 0.25, 0.45), (P(120) + k * 0.35, 2.4, 0.22), mat('bg%d' % k, [(0.1, 0.15, 0.3), (0.5, 0.1, 0.1), (0.15, 0.15, 0.15), (0.2, 0.45, 0.3)][k]), bevel=0.06)
    for k in range(3): cyl('bottle', 0.04, 0.25, (P(240) + k * 0.12, 2.0, 0.12), mat_basic('wb', (0.6, 0.8, 0.95), 0.05, trans=0.7))
    mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.5, 0.58, 0.72), haze=0.9)
    sky_light((0.95, 0.8, 0.6), 0.7)
    sun((70, 0, 240), 4.0, color=(1, 0.75, 0.45))
elif V == 'gate':
    W, F = 2600, 836
    setup_persp(W, F, dist=14, eye=1.2)
    m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5); m_steel = mat('steel', (0.35, 0.37, 0.4), 0.4, 0.7)
    transparent_sky()
    box('road', (80, 8, 0.1), (P(W) / 2, -4.5, -0.05), mat_asphalt())
    box('walk', (80, 4, 0.14), (P(W) / 2, 1.0, 0.07), mat_tiles('wk', (0.6, 0.57, 0.52), (0.55, 0.52, 0.48), 0.5, rough=0.8))
    box('yard', (80, 60, 0.1), (P(W) / 2, 33, 0.02), mat_concrete('yd', (0.6, 0.58, 0.54)))
    FY = 3.0
    # perimeter fence (low wall + grill), opening at the gate
    gx = P(1900)
    for x0, x1 in ((-10, gx - 2.0), (gx + 2.0, P(W) + 10)):
        box('fwall', (x1 - x0, 0.25, 0.8), ((x0 + x1) / 2, FY, 0.4), paint_wall('fw', (0.82, 0.8, 0.72), grime=0.25))
        for k in range(int((x1 - x0) / 0.15)): cyl('fbar', 0.012, 1.2, (x0 + k * 0.15, FY, 1.4), mat('fb', (0.1, 0.3, 0.2), 0.4, 0.5), verts=6)
        box('frail', (x1 - x0, 0.05, 0.05), ((x0 + x1) / 2, FY, 2.0), mat('fr', (0.1, 0.3, 0.2), 0.4, 0.5))
    # arch gate
    archm = paint_wall('arch', (0.15, 0.32, 0.6), grime=0.12)
    for s in (-1, 1): box('gpillar', (0.6, 0.6, 3.6), (gx + s * 2.2, FY, 1.8), archm)
    box('garch', (5.2, 0.6, 0.9), (gx, FY, 4.05), archm)
    sign_text('MALIGAYA SENIOR HIGH SCHOOL', (gx, FY - 0.32, 4.1), 0.26, (1, 0.85, 0.25), extrude=0.01, name='gateT')
    sign_text('Est. 2016', (gx, FY - 0.32, 3.78), 0.12, (1, 1, 1), extrude=0.005, name='gateT2')
    for s in (-1, 1):
        g = box('gateLeaf', (1.9, 0.06, 1.8), (gx + s * 2.9, FY + 0.3, 0.95), mat('gl', (0.1, 0.3, 0.2), 0.4, 0.5))
    # school building behind (two storey) + flag base
    bm = paint_wall('bld', (0.9, 0.9, 0.86), grime=0.12)
    box('bld', (24, 8, 7), (P(1300), 22, 3.5), bm)
    for f in range(2):
        for i in range(14): win_hole(P(1300) - 11 + i * 1.7, 1.0 + f * 3.3, 1.0, 1.4, 18, grill=True, frame=(0.15, 0.32, 0.6))
    box('bldBand', (24.2, 8.2, 0.3), (P(1300), 22, 3.3), mat('bb', (0.15, 0.32, 0.6), 0.6))
    box('bldRoof', (24.6, 8.6, 0.4), (P(1300), 22, 7.1), mat('br', (0.2, 0.25, 0.35), 0.5))
    cyl('flagBase', 0.6, 0.5, (P(2250), 12, 0.25), mat_concrete('fbs', (0.75, 0.73, 0.7)), verts=8)
    cyl('flagPole', 0.05, 9, (P(2250), 12, 4.5), m_steel, verts=10)
    # health screening tent at 1300
    tx = P(1300)
    tent = mat('tent', (0.95, 0.95, 0.95), 0.8)
    for s in (-1, 1):
        for d in (0.8, 2.8): cyl('tpole', 0.03, 2.5, (tx + s * 1.4, d, 1.25), m_steel, verts=8)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.3, radius2=0.05, depth=0.7, location=(tx, 1.8, 2.85), rotation=(0, 0, math.pi / 4))
    bpy.context.active_object.scale = (1.25, 0.9, 1); bpy.context.active_object.data.materials.append(tent)
    box('valance', (2.9, 0.02, 0.3), (tx, 0.55, 2.4), mat('val', (0.1, 0.45, 0.25), 0.7))
    sign_text('HEALTH SCREENING AREA', (tx, 0.53, 2.4), 0.12, (1, 1, 1), extrude=0.002, name='hsT')
    box('htable', (1.6, 0.6, 0.05), (tx, 2.1, 0.76), mat('ht', (0.9, 0.9, 0.88), 0.4))
    for s in (-1, 1): box('hleg', (0.04, 0.5, 0.74), (tx + s * 0.75, 2.1, 0.37), m_steel)
    box('hcloth', (1.62, 0.02, 0.6), (tx, 1.8, 0.48), mat('hc', (0.1, 0.45, 0.25), 0.8))
    cyl('alcohol', 0.06, 0.24, (tx - 0.5, 2.1, 0.9), mat_basic('alc', (0.7, 0.9, 1.0), 0.05, trans=0.8))
    box('logbook', (0.35, 0.25, 0.02), (tx + 0.2, 2.05, 0.79), mat('lg', (0.15, 0.25, 0.55)))
    box('qrStand', (0.25, 0.02, 0.35), (tx + 0.55, 2.0, 0.95), mat('qr', (0.95, 0.95, 0.95)))
    # foot bath mat just before the gate
    box('footbath', (1.0, 0.7, 0.04), (gx - 1.2, 1.0, 0.16), mat('fbm', (0.15, 0.35, 0.65), 0.6))
    # trees
    tree(P(300), 6, 5.5, 2.2, seed=31, kind='acacia'); tree(P(2500), 7, 5.0, 2.0, seed=32, kind='acacia')
    for i in range(10): tree(-15 + i * 6, 35, 6, 3, seed=40 + i)
    # banner on fence
    box('fbanner', (3.5, 0.02, 0.8), (P(650), FY - 0.15, 1.4), mat('fbn', (0.95, 0.95, 0.92)))
    sign_text('WELCOME BACK, STUDENTS!', (P(650), FY - 0.17, 1.55), 0.16, (0.15, 0.32, 0.6), extrude=0.003, name='wbT')
    sign_text('Limited Face-to-Face Classes • S.Y. 2022-2023', (P(650), FY - 0.17, 1.3), 0.08, (0.2, 0.2, 0.2), extrude=0.002, name='wbT2')
    mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.5, 0.58, 0.72), haze=0.9)
    sky_light((0.6, 0.72, 0.95), 0.9)
    sun((55, 0, 120), 4.5, color=(1, 0.93, 0.8))
else:  # rice
    W, F = 1800, 840
    setup_persp(W, F, dist=14, eye=1.6)
    m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5); m_steel = mat('steel', (0.35, 0.37, 0.4), 0.4, 0.7)
    transparent_sky()
    path = mat_noise('dirt', (0.25, 0.18, 0.1), (0.4, 0.3, 0.18), scale=10, bump=0.3)
    box('path', (60, 2.6, 0.2), (P(W) / 2, 0.2, 0.0), path)
    water = mat_basic('paddyW', (0.25, 0.3, 0.3), 0.05, 0.0)
    box('paddyNear', (60, 3, 0.05), (P(W) / 2, -3.0, -0.15), water)
    box('paddyFar', (200, 300, 0.05), (P(W) / 2, 150, -0.1), mat_noise('paddyFarM', (0.08, 0.22, 0.03), (0.2, 0.36, 0.06), scale=1.5, bump=0.1))
    # rice plants as many thin cones (instanced via particle-free loops)
    random.seed(3)
    rice = mat_noise('riceM', (0.08, 0.25, 0.03), (0.25, 0.45, 0.06), scale=30, rough=0.7)
    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=0.06, radius2=0.0, depth=0.55, location=(0, 0, -50)); proto = bpy.context.active_object; proto.data.materials.append(rice)
    for i in range(4200):
        y = random.uniform(1.6, 30); x = random.uniform(-6, P(W) + 6)
        o = bpy.data.objects.new('rice', proto.data); bpy.context.collection.objects.link(o)
        o.location = (x, y, 0.22); o.rotation_euler = (random.uniform(-0.2, 0.2), random.uniform(-0.2, 0.2), 0); s = random.uniform(0.8, 1.3); o.scale = (s, s, s)
    # dikes (pilapil)
    for y in (7, 14, 22):
        box('dike', (60, 0.6, 0.3), (P(W) / 2, y, 0.1), path)
    # nipa hut (bahay kubo)
    hx, hy = P(1250), 16
    for s in (-1, 1):
        for d in (-1, 1): cyl('stilt', 0.08, 1.2, (hx + s * 1.2, hy + d * 1.0, 0.6), mat('bamboo', (0.45, 0.35, 0.15)), verts=8)
    box('kuboBody', (2.6, 2.2, 1.6), (hx, hy, 2.0), mat_sawali('kubo'))
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=2.6, radius2=0.1, depth=1.9, location=(hx, hy, 3.75), rotation=(0, 0, math.pi / 4))
    bpy.context.active_object.scale = (1.15, 1, 1); bpy.context.active_object.data.materials.append(mat_noise('nipa', (0.25, 0.18, 0.08), (0.45, 0.35, 0.15), scale=40, bump=0.6))
    # poles + wires
    for x in (P(200), P(1500)): pole(x, 9, h=8)
    wires([((-12, 9, 7.5), (P(200), 9, 7.5)), ((P(200), 9, 7.5), (P(1500), 9, 7.5)), ((P(1500), 9, 7.5), (P(W) + 12, 9, 7.5))], sag=0.6)
    for i in range(10): tree(-20 + i * 7, 60 + (i % 3) * 6, 7, 3, seed=70 + i)
    palm(P(500), 30, 8, seed=4); palm(P(1500), 26, 7.5, seed=8)
    mountains(1600, seed=2, height=120, color=(0.42, 0.3, 0.4), haze=0.45)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.62, 0.42, 0.45), haze=0.8)
    mountains(3200, x0=-3000, x1=3000, seed=9, height=60, color=(0.66, 0.45, 0.48), haze=0.9, peak=(900, 300, 500))
    sky_light((0.95, 0.55, 0.4), 0.6)
    sun((86, 0, 250), 3.5, color=(1, 0.5, 0.25), angle=3)
save(OUT)
