"""Barangay street during lockdown (2020).  W=3000 floor=772.
spots: store 700 (closed sari-sari), caloy 1110 (FOR RENT), court 1600, tanod 2690 (checkpoint)"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *

V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.webp') else 'day'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.webp') else os.path.join(os.path.dirname(__file__), '../../assets/bg/street_%s.webp' % V)
W, F = 3000, 772
setup_persp(W, F, dist=14)
transparent_sky()
FR = 4.0     # building fronts

road = mat_asphalt()
box('road', (P(W) + 10, 10, 0.1), (P(W) / 2, -3.2, -0.05), road)
side = mat_tiles('sidewalk', (0.55, 0.52, 0.48), (0.5, 0.48, 0.44), size=0.5, rough=0.8)
box('sidewalk', (P(W) + 10, 3.3, 0.14), (P(W) / 2, 2.45, 0.07), side)
box('curb', (P(W) + 10, 0.15, 0.16), (P(W) / 2, 0.78, 0.08), mat('curb', (0.7, 0.68, 0.6), 0.8))
# painted road line
box('roadline', (P(W) + 10, 0.1, 0.005), (P(W) / 2, -2.5, 0.002), mat('line', (0.8, 0.75, 0.5), 0.6))
box('lot', (P(W) + 40, 6, 0.1), (P(W) / 2, FR + 7, -0.04), mat_noise('dirt', (0.18, 0.15, 0.1), (0.28, 0.24, 0.16), scale=8))

# ---- 0-450: two-storey house with gate
facade(-0.5, P(460), FR + 1.2, 5.8, (0.82, 0.78, 0.66), name='h1')
box('h1slab', (P(460) + 0.9, 1.6, 0.18), (P(230), FR + 0.6, 3.0), mat_concrete('slab', (0.7, 0.68, 0.62)))
for i in range(3): win_hole(0.3 + i * 0.7, 3.6, 0.5, 1.1, FR + 1.2)
win_hole(1.0, 1.0, 1.0, 1.1, FR + 1.2)
gate = mat('gate', (0.1, 0.25, 0.2), 0.4, 0.6)
box('fence', (P(460), 0.15, 0.9), (P(230), FR, 0.45), paint_wall('fence', (0.75, 0.72, 0.62)))
for i in range(14): cyl('gbar', 0.015, 1.0, (0.1 + i * 0.13, FR, 1.4), gate, verts=6)
box('fenceTop', (P(460), 0.06, 0.05), (P(230), FR, 1.9), gate)
gi_sheet_roof(-0.6, P(470), FR + 0.6, FR + 5.0, 6.1, 14, (0.15, 0.25, 0.35))
picture('h1sign', (1.4, FR - 0.1, 1.2), (0.45, 0.3), ((0.8, 0.1, 0.1), (0.9, 0.85, 0.8)), seed=3)   # 'beware of dog' plate

# ---- store 700: closed sari-sari store
sx = P(700)
facade(P(480), P(930), FR + 0.3, 3.4, (0.62, 0.72, 0.6), name='store')
box('storeShutter', (1.5, 0.05, 1.2), (sx, FR + 0.25, 1.4), mat_planks('ply', (0.35, 0.26, 0.15), (0.4, 0.3, 0.17), scale=0.6))
box('storeCounter', (1.7, 0.4, 0.9), (sx, FR + 0.1, 0.45), paint_wall('sc', (0.62, 0.72, 0.6)))
g = mat('sgrill', (0.07, 0.07, 0.07), 0.4, 0.6)
for i in range(16): cyl('sgb', 0.007, 1.2, (sx - 0.75 + i * 0.1, FR + 0.12, 1.4), g, verts=6)
sign_text("MELY'S STORE", (sx, FR + 0.22, 2.55), 0.24, (0.95, 0.9, 0.2), extrude=0.005, name='mely')
box('melyBoard', (1.9, 0.04, 0.45), (sx, FR + 0.26, 2.55), mat('melyB', (0.6, 0.08, 0.06), 0.6))
sign_text('SARADO MUNA', (sx, FR + 0.19, 1.45), 0.13, (0.05, 0.05, 0.05), extrude=0.002, name='sarado')
box('saradoCard', (1.0, 0.01, 0.25), (sx, FR + 0.21, 1.45), mat('card', (0.9, 0.88, 0.8), 0.9))
gi_sheet_roof(P(470), P(940), FR - 0.6, FR + 3.0, 3.25, 10, (0.45, 0.3, 0.2))

# ---- caloy 1110: bungalow, FOR RENT
cx = P(1110)
facade(P(950), P(1300), FR + 0.8, 3.0, (0.88, 0.82, 0.7), name='caloyH')
win_hole(cx - 0.45, 1.0, 0.7, 1.0, FR + 0.8, grill=True)
box('caloyDoor', (0.8, 0.05, 2.0), (cx + 0.4, FR + 0.78, 1.0), mat_planks('cdw', (0.3, 0.16, 0.06), (0.34, 0.18, 0.07)))
gi_sheet_roof(P(940), P(1310), FR + 0.2, FR + 3.6, 3.15, 14, (0.5, 0.1, 0.08))
box('caloyFence', (P(350), 0.12, 1.1), (cx, FR, 0.55), paint_wall('cf', (0.7, 0.68, 0.6)))
box('forRent', (0.8, 0.02, 0.45), (cx - 0.3, FR - 0.08, 0.75), mat('fr', (0.95, 0.85, 0.1), 0.6))
sign_text('FOR RENT', (cx - 0.3, FR - 0.1, 0.8), 0.13, (0.8, 0.05, 0.05), extrude=0.002, name='forrent')
sign_text('0917-XXX-XXXX', (cx - 0.3, FR - 0.1, 0.63), 0.07, (0.05, 0.05, 0.05), extrude=0.001, name='fphone')
tree(cx + 0.9, FR + 0.4, 3.6, 1.2, seed=4)

# ---- court 1600 (behind chain-link fence)
ctx = P(1600)
box('courtFloor', (6.0, 7, 0.05), (ctx, FR + 3.0, 0.02), mat('courtF', (0.3, 0.38, 0.45), 0.6))
for xx in (P(1320), P(1880)): cyl('fpost', 0.03, 2.6, (xx, FR - 0.1, 1.3), g, verts=8)
fence = bpy.data.materials.new('chain'); fence.use_nodes = True; nt = fence.node_tree
b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.4, 0.4, 0.42, 1); b.inputs['Metallic'].default_value = 0.8
tc = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 12; br.inputs['Mortar Size'].default_value = 0.012
br.inputs['Brick Width'].default_value = 0.5; br.inputs['Row Height'].default_value = 0.5
mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.radians(90), math.radians(45), 0)
nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
nt.links.new(br.outputs['Fac'], b.inputs['Alpha'])
box('chainlink', (P(560), 0.01, 2.5), (ctx, FR - 0.1, 1.25), fence)
# hoop
hx = ctx + 1.8
cyl('hoopPole', 0.06, 3.3, (hx, FR + 2.5, 1.65), mat('hp', (0.15, 0.3, 0.6), 0.5, 0.4), verts=10)
box('backboard', (1.2, 0.04, 0.8), (hx - 0.4, FR + 2.5, 3.2), mat('bb', (0.85, 0.85, 0.85), 0.5))
bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.015, location=(hx - 0.4, FR + 2.25, 2.95))
bpy.context.active_object.data.materials.append(mat('rim', (0.8, 0.25, 0.05), 0.4, 0.6))
# padlocked chain on the gate + BAWAL sign (game x 1750)
box('bawal', (1.3, 0.02, 0.7), (P(1750), FR - 0.14, 1.55), mat('bawalB', (0.9, 0.9, 0.88), 0.6))
sign_text('BAWAL MAGLARO', (P(1750), FR - 0.16, 1.72), 0.15, (0.75, 0.05, 0.05), extrude=0.002, name='bawalT')
sign_text('ECQ — Brgy. Ordinance', (P(1750), FR - 0.16, 1.45), 0.08, (0.1, 0.1, 0.1), extrude=0.001, name='bawalT2')
facade(P(1300), P(1900), FR + 6.5, 4.0, (0.7, 0.65, 0.55), name='courtBack')

# ---- 1950-2500 more houses, mango tree, small parked tricycle shed
facade(P(1920), P(2280), FR + 0.6, 3.2, (0.75, 0.62, 0.5), name='h4')
win_hole(P(2000), 1.1, 0.8, 1.0, FR + 0.6); win_hole(P(2180), 1.1, 0.6, 1.0, FR + 0.6)
gi_sheet_roof(P(1910), P(2290), FR + 0.0, FR + 3.6, 3.35, 14, (0.2, 0.3, 0.2))
box('h4fence', (P(360), 0.12, 1.0), (P(2100), FR, 0.5), paint_wall('h4f', (0.85, 0.85, 0.8)))
tree(P(2380), FR + 1.0, 5.5, 2.0, seed=7)
facade(P(2300), P(2560), FR + 1.6, 3.6, (0.6, 0.6, 0.66), name='h5')
win_hole(P(2430), 1.2, 0.9, 1.0, FR + 1.6)
gi_sheet_roof(P(2290), P(2570), FR + 1.0, FR + 4.6, 3.75, 14, (0.25, 0.25, 0.3))

# ---- tanod 2690: checkpoint tent
tx = P(2700)
tent = mat('tent', (0.15, 0.32, 0.62), 0.8)
for s in (-1, 1):
    for d in (1.0, 2.8): cyl('tpole', 0.025, 2.4, (tx + s * 1.1, d, 1.2), mat('tp', (0.6, 0.6, 0.6), 0.3, 0.8), verts=8)
box('tentTop', (2.4, 2.0, 0.05), (tx, 1.9, 2.45), tent)
box('tentValance', (2.4, 0.02, 0.25), (tx, 0.9, 2.32), tent)
sign_text('CHECKPOINT', (tx, 0.88, 2.32), 0.14, (1, 1, 1), extrude=0.002, name='cp')
box('ctable', (1.3, 0.6, 0.05), (tx, 2.0, 0.75), mat('ctab', (0.7, 0.7, 0.68), 0.5))
for s in (-1, 1): box('ctleg', (0.04, 0.5, 0.72), (tx + s * 0.6, 2.0, 0.37), g)
box('logbook', (0.3, 0.22, 0.02), (tx - 0.2, 1.9, 0.79), mat('lb', (0.8, 0.75, 0.6)))
monobloc(tx + 0.4, 2.5, 0, mat_white_plastic())
# road barrier (saw-horse)
stripe = mat_tiles('stripe', (0.9, 0.85, 0.1), (0.05, 0.05, 0.05), size=0.25, rot=True)
box('barrier', (2.2, 0.06, 0.25), (tx + 2.6, -0.7, 0.85), stripe)
for s in (-1, 1): box('bleg', (0.05, 0.4, 0.8), (tx + 2.6 + s * 0.95, -0.7, 0.4), mat('bl', (0.85, 0.85, 0.8)))
facade(P(2560), P(3000) + 1, FR + 2.5, 4.2, (0.85, 0.8, 0.72), name='h6')
win_hole(P(2780), 1.3, 1.1, 1.0, FR + 2.5); win_hole(P(2950), 1.3, 0.7, 1.0, FR + 2.5)

# ---- poles + wires
poles = [P(380), P(1350), P(2300)]
for i, px in enumerate(poles): pole(px, 2.2, lamp=True, lamp_on=(V == 'night'))
pts = [(px, 2.2, 8.0) for px in poles]
wl = []
for k, dz in enumerate((0.0, -0.3, -0.6)):
    seq = [(-6, 2.2, 8.0 + dz)] + [(p[0], p[1], p[2] + dz) for p in pts] + [(P(W) + 6, 2.2, 8.0 + dz)]
    for a, b in zip(seq, seq[1:]): wl.append((a, b))
wires(wl, sag=0.5)
# potted plants along the fences
for i, px in enumerate((P(60), P(420), P(960), P(1940), P(2250))):
    cyl('pot', 0.16, 0.3, (px, FR - 0.25, 0.29), mat('potc', (0.5, 0.22, 0.12), 0.8))
    sphere('plant', 0.28, (px, FR - 0.25, 0.65), mat_noise('pl%d' % i, (0.05, 0.15, 0.04), (0.15, 0.35, 0.08), scale=15, bump=0.5), scale=(1, 1, 1.2))

if V == 'night':
    sky_light((0.03, 0.04, 0.08), 0.6)
else:
    # distant tree line and mountains (Sierra Madre haze) behind the houses
    # behind the houses: open rice fields (bukid) towards the Sierra Madre
    paddies(FR + 10, 900, seed=3)
    for i in range(7): tree(-10 + i * 6.5, FR + 40 + (i % 3) * 25, 6 + (i % 3), 2.6, seed=20 + i)
    palm(P(700), FR + 18, 7, seed=5); palm(P(2000), FR + 30, 8, seed=6)
    for x in (-5, 25): pole(x, FR + 60, h=9)
    mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.5, 0.58, 0.72), haze=0.9)
    sky_light((0.6, 0.72, 0.95), 0.9)
    sun((50, 0, 135), 4.2, color=(1, 0.92, 0.8))
save(OUT)
