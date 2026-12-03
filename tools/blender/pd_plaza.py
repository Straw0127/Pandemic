"""Town plaza of the fictional town of Maligaya, after the real Talavera plaza on the Maharlika highway:
municipal hall | brick-paved plaza with slab benches, star lamps and fountain | the Octagon pavilion | red-brick parish church.
W=4000 floor=832. variants: 2018 (busy, banderitas) 2020 (closed, caution tape) 2022 (sunset)
spots (screen x): hall 520, flag 700, bench 1250, fountain 1500, octagon 2150, statues 2900, church 3150"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
from pd_town import *

V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.webp') else '2018'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.webp') else os.path.join(os.path.dirname(__file__), '../../assets/bg/plaza_%s.webp' % V)
W, F, DIST = 4000, 832, 14.0
setup_persp(W, F, dist=DIST, eye=0.9)
transparent_sky()
random.seed(3)
def at(px, y): return P(W / 2 + (px - W / 2) * (DIST + y) / DIST)
m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5)
m_white = paint_wall('whiteP', (0.85, 0.84, 0.8), grime=0.2)
sunset = V == '2022'

# ground: highway in front, sidewalk, brick-paved plaza
highway(-16.6, -0.7, median=True)
box('curb', (120, 0.2, 0.18), (P(W) / 2, -0.6, 0.09), mat('curb', (0.72, 0.7, 0.62), 0.8))
box('walk', (120, 2.2, 0.16), (P(W) / 2, 0.5, 0.08), mat_tiles('walkT', (0.62, 0.56, 0.48), (0.58, 0.52, 0.45), 0.5, rough=0.8))
box('farGround', (500, 300, 0.1), (P(W) / 2, 160, -0.02), mat_noise('farG', (0.12, 0.16, 0.06), (0.2, 0.24, 0.1), scale=2))
box('plazaPave', (120, 50, 0.1), (P(W) / 2, 26.6, 0.06), mat_pavers())

# ---------------------------------------------------------------- municipal hall (left, depth ~9m)
HY = 9.0
hx0, hx1 = at(0, 9.0) - 1.0, at(1100, 9.0)
box('hall', (hx1 - hx0, 9, 7.0), ((hx0 + hx1) / 2, HY + 4.5, 3.5), m_white)
box('hallBase', (hx1 - hx0 + 0.4, 2.0, 0.5), ((hx0 + hx1) / 2, HY - 0.6, 0.25), mat_concrete('steps', (0.7, 0.68, 0.64)))
for k in range(3): box('step', (5, 0.35, 0.17), ((hx0 + hx1) / 2 + 0.6, HY - 1.6 - k * 0.35, 0.42 - k * 0.17), mat_concrete('st', (0.72, 0.7, 0.66)))
for i in range(6):
    cyl('column', 0.28, 6.4, (hx0 + 0.8 + i * (hx1 - hx0 - 1.6) / 5, HY - 0.4, 3.4), mat('col', (0.88, 0.87, 0.82), 0.6), verts=20)
box('entab', (hx1 - hx0 + 0.6, 1.2, 1.0), ((hx0 + hx1) / 2, HY - 0.4, 7.0), m_white)
pedi = bpy.data.meshes.new('pedi')
cx = (hx0 + hx1) / 2
pedi.from_pydata([(cx - 3.5, HY - 1.0, 7.5), (cx + 3.5, HY - 1.0, 7.5), (cx, HY - 1.0, 9.0)], [], [(0, 1, 2)])
po = bpy.data.objects.new('pedi', pedi); bpy.context.collection.objects.link(po); po.modifiers.new('s', 'SOLIDIFY').thickness = 0.6; pedi.materials.append(m_white)
sign_text('BAHAY PAMAHALAANG BAYAN', (cx, HY - 1.02, 7.12), 0.42, (0.25, 0.2, 0.12), extrude=0.02, name='hallT')
sign_text('NG MALIGAYA', (cx, HY - 1.02, 6.6), 0.32, (0.25, 0.2, 0.12), extrude=0.02, name='hallT2')
for f in range(2):
    for i in range(7):
        win_hole(hx0 + 0.6 + i * (hx1 - hx0 - 1.2) / 6, 1.2 + f * 3.2, 0.9, 1.7, HY - 0.0, grill=False, frame=(0.85, 0.85, 0.8))
box('hallDoor', (2.0, 0.1, 2.8), (cx, HY - 0.02, 1.4), mat_planks('hd', (0.22, 0.12, 0.05), (0.26, 0.14, 0.06)))
# seal
cyl('seal', 0.6, 0.08, (cx, HY - 1.45, 8.15), mat('sealM', (0.75, 0.6, 0.2), 0.3, 0.8), rot=(math.radians(90), 0, 0))
box('hallRoof', (hx1 - hx0 + 1, 9.5, 0.3), ((hx0 + hx1) / 2, HY + 4.5, 7.5), mat('hr', (0.4, 0.15, 0.1), 0.5))


# flagpole base (the pole and flag are drawn by the game so the flag can wave)
cyl('flagBase', 0.7, 0.5, (at(700, 4.0), 4.0, 0.3), mat_concrete('fb', (0.75, 0.73, 0.7)), verts=8)

# ---------------------------------------------------------------- plaza: slab benches, star lamps, fountain, acacias
slab_bench(P(1250), 1.4)
for r in range(3):
    for k in range(3):
        slab_bench(at(1150 + k * 260, 4 + r * 2.2), 4 + r * 2.2, rot=(0.15 if k % 2 else -0.1))
fountain(at(1500, 9), 9, 2.0, lit=sunset)
for i, px in enumerate((1120, 1720, 2600, 3700)):
    star_lamp(at(px, 2.6), 2.6, 3.6, lit=sunset)
for i, (px, ty, h) in enumerate(((100, 4.5, 6.5), (1350, 12, 7.5), (1900, 16, 7), (3700, 6, 7.5))):
    tree(at(px, ty), ty, h, 3.2, seed=50 + i, kind='acacia')

# ---------------------------------------------------------------- the Octagon (pavilion) behind its brick fence
OX, OY = at(2150, 7.5), 7.5
octagon_pavilion(OX, OY, 0.85, V)
brick_fence(at(1820, 3.4), at(2500, 3.4), 3.4, statues=False, globes=True, gap=(at(2150, 3.4), 1.2))
for k in range(3): box('octStep', (2.2, 0.35, 0.12), (at(2150, 3.4), 3.0 - k * 0.35, 0.36 - k * 0.12), mat_concrete('ost', (0.7, 0.68, 0.64)))
cyl('blueBin', 0.25, 0.8, (at(2420, 2.6), 2.6, 0.4), mat('bin', (0.1, 0.35, 0.75), 0.5))

# ---------------------------------------------------------------- red-brick parish church + street frontage with saint statues
CX, CY = at(3150, 14), 14
brick_church(CX, CY, lit=sunset)
sign_text('PAROKYA NI SAN LUCAS', (CX, CY - 0.4, 6.3), 0.42, (0.95, 0.92, 0.85), extrude=0.02, name='parT')
brick_fence(at(2620, 3.2), at(3900, 3.2), 3.2, statues=True, gap=(at(3150, 3.2), 1.0))
for i, (px, col) in enumerate(((2700, (0.95, 0.45, 0.2)), (3000, (0.8, 0.85, 0.3)), (3500, (0.95, 0.5, 0.35)))):
    cyl('fpole', 0.03, 5.5, (at(px, 4.6), 4.6, 2.75), mat('bmb', (0.6, 0.5, 0.25)), verts=6)
    o = box('pennant', (0.35, 0.01, 1.4), (at(px, 4.6) + 0.2, 4.6, 4.6), mat('pn%d' % i, col, 0.7)); o.rotation_euler = (0, 0.12, 0)
for i, px in enumerate((2750, 3480)):
    tree(at(px, 6.0), 6.0, 7.5, 3.4, seed=120 + i, kind='acacia')
if V != '2020':
    shade_cloth(at(2620, 2), at(3900, 2), 0.6, 3.6, 4.3, sag=0.35)
for i, px in enumerate((2700, 2860, 3400, 3560)):
    tricycle3d(at(px, 1.9), 1.9, color=[(0.08, 0.08, 0.09), (0.75, 0.72, 0.62), (0.1, 0.25, 0.5), (0.5, 0.1, 0.08)][i], rot=math.radians(90 + (i % 2) * 6), seed=i)
for i in range(2): monobloc(at(3000, 2.4) + i * 0.6, 2.4, math.radians(180), mat_white_plastic())
cyl('trashBin', 0.25, 0.8, (at(3290, 2.4), 2.4, 0.4), mat('bin2', (0.1, 0.35, 0.75), 0.5))

# ---------------------------------------------------------------- Maharlika highway strip + mountains
shops(at(-600, 2.6) - 40, at(-20, 2.6), 2.6, seed=1)
shops(at(4020, 2.6), at(4020, 2.6) + 45, 2.6, seed=2)
shops(-60, 80, 45, seed=3)
for px in (150, 1700, 3300):
    pole(at(px, -0.2), -0.2, h=9, lamp=True, lamp_on=sunset)
xs = [at(px, -0.2) for px in (150, 1700, 3300)]
for dz, sag in ((8.5, 0.7), (8.1, 0.9)):
    seq = [(-40, -0.2, dz)] + [(x, -0.2, dz) for x in xs] + [(60, -0.2, dz)]
    wires([(a, b) for a, b in zip(seq, seq[1:])], sag=sag)
for i in range(8): tree(-30 + i * 12, 70 + (i % 3) * 8, 7 + (i % 3), 3.4, seed=80 + i)
if sunset:
    mountains(1600, seed=2, height=120, color=(0.42, 0.3, 0.4), haze=0.45)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.62, 0.42, 0.45), haze=0.8)
else:
    mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
    mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.5, 0.58, 0.72), haze=0.9)

# ---------------------------------------------------------------- era props
lampxs = [at(px, 2.6) for px in (1120, 1720)]
if V == '2018':
    cols = [(0.85, 0.1, 0.1), (0.95, 0.8, 0.1), (0.1, 0.35, 0.85), (0.1, 0.6, 0.2), (0.95, 0.95, 0.95)]
    a, b = lampxs
    for k in range(15):
        t = k / 14; x = a + (b - a) * t; z = 3.6 - 0.7 * math.sin(math.pi * t)
        box('bander', (0.22, 0.01, 0.28), (x, 2.6, z - 0.12), mat('bd%d' % (k % 5), cols[k % 5], 0.7))
    wires([((a, 2.6, 3.6), (b, 2.6, 3.6))], sag=0.7)
    for i, px in enumerate((1350, 1600)):
        sx = at(px, 3.2)
        box('stall', (1.6, 0.8, 0.9), (sx, 3.2, 0.45), mat('stl', (0.5, 0.3, 0.15)))
        bpy.ops.mesh.primitive_plane_add(size=1, location=(sx, 3.1, 2.1)); r = bpy.context.active_object; r.scale = (1.0, 0.6, 1); r.rotation_euler = (math.radians(-15), 0, 0)
        r.data.materials.append(mat('stR%d' % i, [(0.8, 0.15, 0.1), (0.1, 0.4, 0.7)][i], 0.7))
        for sd in (-1, 1): cyl('stP', 0.03, 2.1, (sx + sd * 0.75, 2.9, 1.05), m_dark, verts=6)
elif V == '2020':
    tape = mat_tiles('tape', (0.95, 0.8, 0.05), (0.05, 0.05, 0.05), size=0.2, rot=True)
    for x0, x1, y in ((at(1100, 1.6), at(1420, 1.6), 1.6),):
        box('tape', (x1 - x0, 0.01, 0.07), ((x0 + x1) / 2, y - 0.4, 0.7), tape)
        for xx in (x0, x1): cyl('tpost', 0.03, 0.8, (xx, y - 0.4, 0.4), mat('tp', (0.9, 0.4, 0.05)), verts=6)
    cx_ = at(1500, 3.6)
    box('closedSign', (1.4, 0.04, 0.8), (cx_, 3.6, 1.2), mat('cs', (0.9, 0.9, 0.88), 0.6))
    sign_text('PLAZA SARADO', (cx_, 3.57, 1.35), 0.16, (0.75, 0.05, 0.05), extrude=0.003, name='psT')
    sign_text('ECQ • Bawal tumambay', (cx_, 3.57, 1.1), 0.09, (0.1, 0.1, 0.1), extrude=0.002, name='psT2')
    for sd in (-1, 1): cyl('csLeg', 0.025, 0.9, (cx_ + sd * 0.6, 3.62, 0.45), m_dark, verts=6)

# ---------------------------------------------------------------- lighting
if sunset:
    sky_light((0.95, 0.55, 0.45), 0.5)
    sun((84, 0, 230), 4.0, color=(1.0, 0.55, 0.3), angle=3)
elif V == '2020':
    sky_light((0.65, 0.7, 0.78), 1.0)
    sun((48, 0, 140), 2.2, color=(1, 0.95, 0.88), angle=8)
else:
    sky_light((0.55, 0.7, 0.95), 0.9)
    sun((48, 0, 140), 4.6, color=(1, 0.93, 0.8))
if os.environ.get('PD_EST'):
    sc = bpy.context.scene; cam = sc.camera
    sc.render.resolution_x = 1600; sc.render.resolution_y = 900
    cam.data.lens = 24; cam.data.shift_y = 0.1; cam.data.shift_x = 0
    cam.location = (at(2550, 0), -9.5, 1.6); cam.rotation_euler = (math.radians(90), 0, 0)
save(OUT)
