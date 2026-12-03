"""Migs's house: bedroom | living room | kitchen.   variants: night day rain xmas
Game layout (px): bedroom 0-1500, living 1540-2800, kitchen 2840-3700, floor row 800.
"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *

V = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else 'night')
OUT = sys.argv[-1] if sys.argv[-1].endswith('.jpg') else os.path.join(os.path.dirname(__file__), '../../assets/bg/house_%s.jpg' % V)
W, F = 3700, 800
setup(W, F)
night = V in ('night', 'xmas')
BACK = 2.4           # back wall plane (m from the actor plane)
H = 3.7              # wall height (beyond frame top)

# ------------------------------------------------------------------ shell
m_bed = paint_wall('wBed', (0.42, 0.56, 0.53))
m_liv = paint_wall('wLiv', (0.72, 0.62, 0.45))
m_kit = paint_wall('wKit', (0.62, 0.66, 0.52))
m_floor_wood = mat_planks('fWood', (0.26, 0.14, 0.07), (0.3, 0.17, 0.08), scale=1.6, rough=0.45)
m_tile = mat_tiles('fTile', (0.62, 0.58, 0.5), (0.58, 0.54, 0.47), size=0.4, rough=0.2)
m_ktile = mat_tiles('kTile', (0.75, 0.78, 0.74), (0.7, 0.74, 0.7), size=0.15, rough=0.15, rot=True)
m_trim = mat('trim', (0.18, 0.11, 0.06), 0.5)
m_wood = mat_planks('wood', (0.2, 0.11, 0.05), (0.24, 0.13, 0.06), scale=2.5, rough=0.45)
m_dark = mat('dark', (0.03, 0.03, 0.03), 0.5)
m_white = mat('white', (0.75, 0.74, 0.7), 0.4)
m_steel = mat('steel', (0.5, 0.5, 0.52), 0.3, 0.8)

xb0, xb1 = 0, P(1500); xl0, xl1 = P(1540), P(2800); xk0, xk1 = P(2840), P(3700)
box('floorBed', (xb1 + 0.1, 8, 0.1), (xb1 / 2, BACK - 4, -0.05), m_floor_wood)
box('floorRest', (xk1 - xb1, 8, 0.1), ((xb1 + xk1) / 2 + 0.05, BACK - 4, -0.05), m_tile)
box('wallBed', (xb1, 0.12, H), (xb1 / 2, BACK + 0.06, H / 2), m_bed)
box('wallLiv', (xl1 - xb1, 0.12, H), ((xb1 + xl1) / 2, BACK + 0.06, H / 2), m_liv)
box('wallKit', (xk1 - xl1 + 0.4, 0.12, H), ((xl1 + xk1) / 2 + 0.2, BACK + 0.06, H / 2), m_kit)
box('kitTiles', (xk1 - xk0, 0.02, 1.3), ((xk0 + xk1) / 2, BACK - 0.005, 0.65), m_ktile)
# skirting
box('skirt', (xk1, 0.03, 0.1), (xk1 / 2, BACK - 0.015, 0.05), m_trim)
# partitions with door openings (only the part behind the actor plane)
for x0, x1, wm in ((xb1, xl0, m_bed), (xl1, xk0, m_liv)):
    cx = (x0 + x1) / 2
    box('part', (x1 - x0, 0.6, H), (cx, BACK - 0.3, H / 2), wm)
    box('partHead', (x1 - x0 + 0.02, BACK - 0.6, H - 2.15), (cx, (BACK - 0.6) / 2 + 0.6 - 0.6, 2.15 + (H - 2.15) / 2), wm)
    box('jamb', (x1 - x0 + 0.04, 0.06, 2.15), (cx, 0.0 + BACK - 0.62, 1.075), m_trim)
# ceiling line / cornice beam at the top of frame
box('beam', (xk1 + 1, 0.3, 0.18), (xk1 / 2, BACK - 0.15, 3.15), m_trim)

# ------------------------------------------------------------------ outside cards (seen through windows)
if night:
    backdrop(-1, xk1 + 1, BACK + 3, 0, 6, (0.01, 0.015, 0.04), (0.04, 0.05, 0.09), 1.0)
elif V == 'rain':
    backdrop(-1, xk1 + 1, BACK + 3, 0, 6, (0.45, 0.5, 0.55), (0.6, 0.62, 0.62), 1.2)
else:
    backdrop(-1, xk1 + 1, BACK + 3, 0, 6, (0.35, 0.6, 0.95), (0.85, 0.9, 0.95), 2.0)
# neighbour silhouettes behind the windows
nb = mat('neigh', (0.05, 0.05, 0.06) if night else (0.55, 0.5, 0.42), 0.8)
box('neighbour1', (2.4, 0.3, 2.6), (P(450) + 0.6, BACK + 2.2, 1.3), nb)
box('neighbourRoof', (2.8, 0.4, 0.15), (P(450) + 0.6, BACK + 2.2, 2.65), mat('nroof', (0.2, 0.08, 0.05) if not night else (0.03, 0.02, 0.02)))
for i in range(5):
    tree = mat('tree%d' % i, (0.02, 0.04, 0.02) if night else (0.15, 0.3, 0.1), 0.9)
    sphere('tree', 0.8, (P(300) + i * 2.6, BACK + 2.6, 2.8 + (i % 2) * 0.3), tree, scale=(1.2, 0.4, 0.9))


def window(cx, z0, w, h, grill=True):
    """Hole in the back wall with jalousie slats and a steel grill."""
    cutter = box('cut', (w, 1.0, h), (cx, BACK + 0.06, z0 + h / 2))
    for o in list(bpy.data.objects):
        if o.name.startswith('wall') and abs(o.location.y - (BACK + 0.06)) < 0.01:
            lo, hi = o.location.x - o.dimensions.x / 2, o.location.x + o.dimensions.x / 2
            if lo < cx < hi:
                c2 = box('cut2', (w, 1.0, h), (cx, BACK + 0.06, z0 + h / 2)); cut(o, c2)
    bpy.data.objects.remove(cutter, do_unlink=True)
    fr = m_white
    box('winFrameT', (w + 0.12, 0.16, 0.06), (cx, BACK, z0 + h + 0.03), fr)
    box('winFrameB', (w + 0.16, 0.22, 0.05), (cx, BACK - 0.03, z0 - 0.025), fr)
    for s in (-1, 1): box('winFrameS', (0.06, 0.16, h), (cx + s * (w / 2 + 0.03), BACK, z0 + h / 2), fr)
    glass = mat_basic('jal', (0.8, 0.85, 0.85), 0.08, trans=0.9)
    n = int(h / 0.11)
    for i in range(n):
        for half in (-1, 1):
            o = box('slat', (w / 2 - 0.04, 0.1, 0.006), (cx + half * w / 4, BACK + 0.04, z0 + 0.06 + i * 0.11), glass)
            o.rotation_euler = (math.radians(-35), 0, 0)
    box('mullion', (0.04, 0.08, h), (cx, BACK + 0.04, z0 + h / 2), fr)
    if grill:
        g = mat('grill', (0.08, 0.08, 0.08), 0.4, 0.6)
        for i in range(1, int(w / 0.12)):
            cyl('gbar', 0.008, h, (cx - w / 2 + i * 0.12, BACK - 0.06, z0 + h / 2), g, verts=6)
        for k in range(3):
            cyl('gbarH', 0.008, w, (cx, BACK - 0.06, z0 + 0.1 + k * (h - 0.2) / 2), g, rot=(0, math.radians(90), 0), verts=6)


def curtain(cx, z_top, w, h, color):
    m = mat_floral('cur%d' % int(cx * 10), color, tuple(min(1, c * 1.6) for c in color), tuple(c * 0.5 for c in color), scale=9)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=6, size=1)
        c = bpy.context.active_object; c.scale = (w * 0.32, h, 1); bpy.ops.object.transform_apply(scale=True)
        tx = bpy.data.textures.new('ct', 'WOOD'); tx.wood_type = 'BANDS'; tx.noise_basis_2 = 'SIN'; tx.noise_scale = 0.035
        dm = c.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = 0.07; dm.direction = 'Z'; dm.texture_coords = 'OBJECT'
        c.modifiers.new('s', 'SOLIDIFY').thickness = 0.006
        c.data.materials.append(m)
        c.rotation_euler = (math.radians(90), 0, 0); c.location = (cx + s * (w / 2 - w * 0.12), BACK - 0.16, z_top - h / 2)
    cyl('rod', 0.012, w + 0.3, (cx, BACK - 0.15, z_top + 0.03), m_steel, rot=(0, math.radians(90), 0), verts=8)


# ------------------------------------------------------------------ BEDROOM
window(P(450), 1.0, 1.45, 1.25)
curtain(P(450), 2.4, 1.9, 1.5, (0.12, 0.25, 0.42))
# aparador (cabinet) at x 30-240px
ax = P(135)
box('apa', (0.92, 0.55, 2.2), (ax, BACK - 0.3, 1.1), m_wood, bevel=0.01)
for s in (-1, 1):
    box('apaDoor', (0.42, 0.02, 0.95), (ax + s * 0.22, BACK - 0.58, 1.6), m_wood, bevel=0.01)
    box('apaDrawer', (0.42, 0.02, 0.85), (ax + s * 0.22, BACK - 0.58, 0.55), m_wood, bevel=0.01)
    sphere('knob', 0.018, (ax + s * 0.03, BACK - 0.6, 1.25), mat('brass', (0.6, 0.45, 0.15), 0.3, 1.0))
mirror = mat_basic('mirror', (0.9, 0.92, 0.95), 0.02, 1.0)
box('apaMirror', (0.3, 0.01, 0.7), (ax + 0.22, BACK - 0.6, 1.62), mirror)
box('apaTop', (1.0, 0.6, 0.06), (ax, BACK - 0.3, 2.23), m_trim)
box('bagOnTop', (0.4, 0.35, 0.22), (ax - 0.15, BACK - 0.3, 2.37), mat('bag', (0.5, 0.35, 0.18)), bevel=0.04)
box('boxOnTop', (0.35, 0.3, 0.15), (ax + 0.25, BACK - 0.3, 2.34), mat('cbox', (0.42, 0.3, 0.18)), bevel=0.01)
# study table at 790px
tx = P(790)
box('deskTop', (1.25, 0.6, 0.04), (tx, BACK - 0.32, 0.76), m_wood, bevel=0.005)
for s in (-1, 1):
    for d in (0.05, 0.55): box('deskLeg', (0.04, 0.04, 0.74), (tx + s * 0.58, BACK - 0.02 - d, 0.37), m_trim)
box('shelf', (1.2, 0.22, 0.03), (tx, BACK - 0.12, 1.55), m_wood)
books(tx - 0.55, BACK - 0.14, 1.565, n=14, seed=3)
box('trophy', (0.06, 0.06, 0.18), (tx + 0.42, BACK - 0.12, 1.66), mat('gold', (0.75, 0.55, 0.15), 0.25, 1.0))
box('laptop', (0.34, 0.24, 0.015), (tx - 0.15, BACK - 0.38, 0.785), m_dark, bevel=0.004)
lid = box('laptopLid', (0.34, 0.01, 0.23), (tx - 0.15, BACK - 0.26, 0.9), m_dark, bevel=0.004)
lid.rotation_euler = (math.radians(-12), 0, 0)
# desk lamp
cyl('lampBase', 0.07, 0.02, (tx + 0.42, BACK - 0.35, 0.79), m_dark)
cyl('lampArm', 0.008, 0.4, (tx + 0.42, BACK - 0.35, 0.99), m_dark, verts=8)
sphere('lampHead', 0.07, (tx + 0.35, BACK - 0.38, 1.18), mat('lampShade', (0.1, 0.35, 0.5), 0.4), scale=(1, 1, 0.6))
for i in range(4): box('paper', (0.21, 0.29, 0.002), (tx + 0.1 + i * 0.01, BACK - 0.36, 0.782 + i * 0.002), m_white, rot=(0, 0, 0.1 * i))
cyl('mug', 0.04, 0.1, (tx + 0.25, BACK - 0.45, 0.83), mat('mug', (0.7, 0.15, 0.12), 0.3))
monobloc(tx, BACK - 0.85, math.radians(180), mat_white_plastic())
# posters, calendar, clock
picture('poster1', (P(640), BACK - 0.02, 2.2), (0.5, 0.7), ((0.05, 0.08, 0.2), (0.8, 0.3, 0.1)), seed=1)
picture('poster2', (P(1180), BACK - 0.02, 2.1), (0.6, 0.45), ((0.15, 0.3, 0.12), (0.9, 0.8, 0.4)), seed=2)
picture('cal', (P(1225), BACK - 0.02, 1.55), (0.45, 0.6), ((0.8, 0.8, 0.78), (0.95, 0.95, 0.92)), frame=(0.7, 0.7, 0.7), seed=4)
cyl('clock', 0.16, 0.04, (P(860), BACK - 0.03, 2.62), m_white, rot=(math.radians(90), 0, 0))
cyl('clockRim', 0.17, 0.03, (P(860), BACK - 0.015, 2.62), m_dark, rot=(math.radians(90), 0, 0))
# wall fan at 1010px
fx = P(1010)
box('fanMount', (0.12, 0.1, 0.12), (fx, BACK - 0.05, 2.2), m_white)
sphere('fanMotor', 0.1, (fx, BACK - 0.2, 2.2), m_white, scale=(1, 1.3, 1))
cage = mat('cage', (0.8, 0.8, 0.8), 0.3, 0.5)
bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.008, location=(fx, BACK - 0.35, 2.2), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(cage)
for i in range(3):
    bl = box('blade', (0.08, 0.01, 0.2), (fx, BACK - 0.34, 2.2), mat('blade', (0.25, 0.55, 0.75), 0.3))
    bl.rotation_euler = (math.radians(90), 0, 0); bl.rotation_euler.y = i * 2.094
    bl.location = (fx + 0.11 * math.sin(i * 2.094), BACK - 0.34, 2.2 + 0.11 * math.cos(i * 2.094))
# bed at 1280px (x 4.62 - 6.5m)
bx = P(1290)
box('bedFrame', (1.95, 1.0, 0.32), (bx, BACK - 0.55, 0.2), m_wood, bevel=0.01)
box('headboard', (0.06, 1.0, 0.9), (bx + 0.98, BACK - 0.55, 0.5), m_wood, bevel=0.01)
foam = mat('foam', (0.82, 0.8, 0.72), 0.9)
box('mattress', (1.88, 0.95, 0.16), (bx, BACK - 0.55, 0.44), foam, bevel=0.04)
sheet = mat_floral('sheet', (0.28, 0.42, 0.62), (0.85, 0.85, 0.8), (0.15, 0.2, 0.35), scale=12)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=30, y_subdivisions=16, size=1, location=(bx - 0.25, BACK - 0.55, 0.54))
bl = bpy.context.active_object; bl.scale = (1.4, 1.1, 1); bpy.ops.object.transform_apply(scale=True)
t = bpy.data.textures.new('blk', 'CLOUDS'); t.noise_scale = 0.3
d = bl.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = 0.08
bl.modifiers.new('s', 'SOLIDIFY').thickness = 0.02; bl.modifiers.new('sub', 'SUBSURF').levels = 1
bl.data.materials.append(sheet)
for k in range(2):
    sphere('pillow', 0.3, (bx + 0.7, BACK - 0.35 - k * 0.45, 0.6), mat('pil%d' % k, (0.85, 0.82, 0.75), 0.9), scale=(0.75, 0.68, 0.22))
sphere('stuffed', 0.12, (bx + 0.6, BACK - 0.2, 0.72), mat('plush', (0.55, 0.35, 0.2), 0.95))
# electric fan (stand) near bed? -> box clutter
box('bag', (0.35, 0.18, 0.4), (P(560), BACK - 0.4, 0.2), mat('schoolbag', (0.12, 0.15, 0.25), 0.7), bevel=0.05)
box('slippers', (0.25, 0.1, 0.02), (P(1080), BACK - 1.3, 0.01), mat('slip', (0.1, 0.3, 0.6)))
# ceiling bulb bedroom
cyl('cord1', 0.004, 0.5, (P(760), BACK - 1.0, 3.05), m_dark, verts=6)
bulb('bulbBed', (P(760), BACK - 1.0, 2.75), 70, on=(V == 'xmas'))

# ------------------------------------------------------------------ LIVING ROOM
# framed photos cluster at 1900px
px0 = P(1900)
random.seed(7)
for i, (dx, dz, w, h) in enumerate([(-0.55, 2.2, 0.35, 0.45), (-0.1, 2.3, 0.4, 0.3), (0.35, 2.2, 0.3, 0.4), (-0.35, 1.7, 0.3, 0.25), (0.1, 1.72, 0.42, 0.32), (0.55, 1.75, 0.25, 0.3)]):
    picture('photo%d' % i, (px0 + dx, BACK - 0.02, dz), (w, h), ((random.random() * .4, .3, .3), (.8, .7, .55)), frame=(0.6, 0.45, 0.15) if i % 2 else (0.1, 0.07, 0.04), seed=i)
# graduation photo big
picture('gradPhoto', (px0 + 0.9, BACK - 0.02, 2.05), (0.4, 0.55), ((0.1, 0.1, 0.25), (0.75, 0.6, 0.5)), frame=(0.55, 0.4, 0.12), seed=9)
# wooden sala set (bench + chairs) at 1700-2050
sx = P(1830)
box('salaSeat', (1.5, 0.6, 0.08), (sx, BACK - 0.6, 0.45), m_wood, bevel=0.01)
box('salaCush', (1.4, 0.55, 0.08), (sx, BACK - 0.6, 0.53), mat('cush', (0.45, 0.12, 0.1), 0.9), bevel=0.03)
box('salaBack', (1.5, 0.06, 0.5), (sx, BACK - 0.3, 0.8), m_wood, bevel=0.01)
for s in (-1, 1):
    box('salaArm', (0.06, 0.6, 0.25), (sx + s * 0.75, BACK - 0.6, 0.65), m_wood)
    for d in (0.35, 0.85): box('salaLeg', (0.05, 0.05, 0.45), (sx + s * 0.7, BACK - d, 0.22), m_trim)
box('centerTable', (0.9, 0.5, 0.05), (sx, BACK - 1.35, 0.42), m_wood, bevel=0.01)
box('centerTableGlass', (0.85, 0.45, 0.01), (sx, BACK - 1.35, 0.455), mat_basic('glass', (0.7, 0.8, 0.8), 0.05, trans=0.9))
for s in (-1, 1):
    for d in (-0.2, 0.2): box('ctLeg', (0.04, 0.04, 0.4), (sx + s * 0.4, BACK - 1.35 + d, 0.2), m_trim)
doily(sx, BACK - 1.35, 0.465, 0.18)
cyl('vase', 0.05, 0.2, (sx, BACK - 1.35, 0.56), mat('vase', (0.7, 0.68, 0.6), 0.2))
# TV cabinet + TV at 2310px, altar shelf above
tvx = P(2310)
box('tvCab', (1.4, 0.5, 0.6), (tvx, BACK - 0.27, 0.3), m_wood, bevel=0.01)
for s in (-1, 1): box('tvCabDoor', (0.6, 0.02, 0.45), (tvx + s * 0.33, BACK - 0.53, 0.3), m_wood, bevel=0.005)
box('tv', (1.05, 0.07, 0.62), (tvx, BACK - 0.25, 0.97), m_dark, bevel=0.01)
box('tvScreen', (0.98, 0.01, 0.56), (tvx, BACK - 0.29, 0.97), mat('screen', (0.01, 0.01, 0.012), 0.08))
box('tvStand', (0.3, 0.2, 0.05), (tvx, BACK - 0.25, 0.63), m_dark)
box('altarShelf', (0.8, 0.3, 0.04), (tvx + 0.05, BACK - 0.15, 1.75), m_wood)
santo_nino(tvx - 0.2, BACK - 0.15, 1.77)
for s in (-1, 1):
    cyl('candle', 0.025, 0.12, (tvx + 0.05 + s * 0.05 + 0.15, BACK - 0.15, 1.83), mat('candleR', (0.6, 0.05, 0.03), 0.3, emit=(1, 0.2, 0.1), emit_str=3 if night else 0.5))
ls = framed('lastSupper', (tvx + 0.05, BACK - 0.005, 2.35), (0.9, 0.4), '-y', mat_last_supper())
# rosary
bpy.ops.mesh.primitive_torus_add(major_radius=0.1, minor_radius=0.004, location=(tvx + 0.45, BACK - 0.03, 2.0), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.data.materials.append(mat('rosary', (0.6, 0.5, 0.3), 0.4))
# small table near the door at 2525px
dtx = P(2525)
box('doorTable', (0.5, 0.4, 0.04), (dtx, BACK - 0.25, 0.8), m_wood)
for s in (-1, 1): box('dtLeg', (0.03, 0.3, 0.78), (dtx + s * 0.22, BACK - 0.25, 0.39), m_trim)
box('keyBowl', (0.12, 0.12, 0.04), (dtx - 0.1, BACK - 0.25, 0.84), mat('bowl', (0.6, 0.5, 0.35), 0.4))
# front door at 2690px
dx = P(2690)
c2 = box('cutDoor', (0.95, 1.0, 2.1), (dx, BACK + 0.06, 1.05))
cut(bpy.data.objects['wallLiv'], c2)
box('door', (0.9, 0.05, 2.05), (dx, BACK + 0.03, 1.03), mat_planks('doorWood', (0.25, 0.13, 0.06), (0.3, 0.16, 0.07), scale=1.2, rough=0.4), bevel=0.01)
box('doorPanel1', (0.6, 0.02, 0.7), (dx, BACK, 1.5), m_trim, bevel=0.01)
box('doorPanel2', (0.6, 0.02, 0.6), (dx, BACK, 0.55), m_trim, bevel=0.01)
sphere('doorKnob', 0.03, (dx + 0.35, BACK - 0.03, 1.0), mat('knob2', (0.7, 0.6, 0.3), 0.2, 1.0))
for s in (-1, 1): box('doorFrame', (0.06, 0.16, 2.12), (dx + s * 0.48, BACK, 1.06), m_trim)
box('doorFrameT', (1.02, 0.16, 0.06), (dx, BACK, 2.13), m_trim)
box('doormat', (0.7, 0.45, 0.01), (dx, BACK - 0.35, 0.005), mat('dmat', (0.35, 0.2, 0.1), 0.95))
# shoe rack
box('shoeRack', (0.6, 0.3, 0.35), (dx - 0.85, BACK - 0.2, 0.18), m_wood)
# living ceiling tube
tube('tubeLiv', (P(2150), BACK - 1.0, 3.0), 1.2, on=(V == 'xmas'))

# ------------------------------------------------------------------ KITCHEN
kx = P(2840)
window(P(3060), 1.25, 0.9, 0.85, grill=True)
box('counter', (1.6, 0.6, 0.85), (P(3150), BACK - 0.3, 0.425), mat_tiles('ctrTile', (0.6, 0.45, 0.35), (0.55, 0.4, 0.3), 0.15, rot=True))
box('counterTop', (1.65, 0.62, 0.04), (P(3150), BACK - 0.3, 0.87), mat('granite', (0.15, 0.15, 0.15), 0.25))
box('sink', (0.5, 0.4, 0.02), (P(3050), BACK - 0.3, 0.885), m_steel)
cyl('faucet', 0.012, 0.25, (P(3050), BACK - 0.1, 1.0), m_steel, verts=8)
# gas stove at 3220px
stx = P(3220)
box('stove', (0.65, 0.4, 0.1), (stx, BACK - 0.3, 0.94), m_steel, bevel=0.01)
for s in (-1, 1):
    cyl('burner', 0.08, 0.02, (stx + s * 0.16, BACK - 0.3, 1.0), m_dark)
cyl('pot', 0.13, 0.15, (stx - 0.16, BACK - 0.3, 1.08), mat('pot', (0.55, 0.55, 0.56), 0.25, 1.0))
cyl('kaldero', 0.14, 0.12, (stx + 0.16, BACK - 0.3, 1.07), mat('kald', (0.12, 0.12, 0.13), 0.35, 0.6))
cyl('lpg', 0.15, 0.55, (stx + 0.4, BACK - 0.6, 0.28), mat('lpg', (0.6, 0.1, 0.08), 0.35, 0.3))
# hanging utensils
box('rail', (1.0, 0.02, 0.02), (P(3130), BACK - 0.03, 1.75), m_steel)
for i in range(6):
    box('utensil', (0.04, 0.01, 0.28), (P(3130) - 0.4 + i * 0.16, BACK - 0.05, 1.6), m_steel if i % 2 else m_wood)
# condiment shelf
box('kshelf', (0.9, 0.2, 0.03), (P(3250), BACK - 0.1, 1.95), m_wood)
for i in range(6):
    cyl('jar', 0.04, 0.14 + (i % 3) * 0.04, (P(3250) - 0.35 + i * 0.14, BACK - 0.1, 2.03), mat('cond%d' % i, [(0.6, 0.3, 0.1), (0.1, 0.06, 0.03), (0.75, 0.7, 0.5), (0.5, 0.1, 0.05)][i % 4], 0.2))
# fridge at 3415px
frx = P(3415)
box('fridge', (0.68, 0.65, 1.65), (frx, BACK - 0.36, 0.83), mat('fridgeW', (0.72, 0.73, 0.72), 0.25), bevel=0.03)
box('fridgeSplit', (0.69, 0.66, 0.01), (frx, BACK - 0.36, 1.25), m_dark)
box('fridgeHandle', (0.03, 0.04, 0.3), (frx + 0.28, BACK - 0.7, 1.4), m_steel)
for i in range(5):
    box('magnet', (0.06, 0.01, 0.05), (frx - 0.2 + (i * 0.11), BACK - 0.69, 1.45 + (i % 2) * 0.1), mat('mag%d' % i, [(0.8, 0.2, 0.2), (0.2, 0.6, 0.2), (0.9, 0.8, 0.2), (0.2, 0.4, 0.8), (0.9, 0.5, 0.1)][i]))
box('fridgeTop', (0.4, 0.3, 0.25), (frx, BACK - 0.36, 1.78), mat('tupperware', (0.6, 0.15, 0.15), 0.3), bevel=0.02)
# dining at 3600px
dnx = P(3590)
box('dTable', (0.9, 0.75, 0.04), (dnx, BACK - 0.8, 0.76), mat_floral('tcover', (0.85, 0.82, 0.75), (0.8, 0.3, 0.25), (0.3, 0.5, 0.25), scale=6))
for s in (-1, 1):
    for d in (-0.3, 0.3): box('dLeg', (0.04, 0.04, 0.74), (dnx + s * 0.4, BACK - 0.8 + d, 0.37), m_trim)
sphere('takip', 0.22, (dnx, BACK - 0.8, 0.78), mat('takipM', (0.15, 0.45, 0.25), 0.5), scale=(1, 1, 0.55))
monobloc(dnx - 0.6, BACK - 0.6, math.radians(-90), mat_white_plastic())
picture('kitCal', (P(3560), BACK - 0.02, 1.9), (0.4, 0.55), ((0.8, 0.8, 0.75), (0.95, 0.93, 0.9)), frame=(0.75, 0.75, 0.75), seed=5)
bulb('bulbKit', (P(3300), BACK - 1.0, 2.8), 60, on=(V == 'xmas'))

# ------------------------------------------------------------------ variant lighting
if V == 'day':
    world((0.75, 0.72, 0.65), 0.25)
    sun((58, 0, 165), 6.0)
    area('fillFront', (P(1850), -6, 3.2), (math.radians(80), 0, 0), 900, size=(18, 2), color=(1, 0.93, 0.85))
    for wx, z in ((P(450), 1.6), (P(3060), 1.7)):
        area('winL', (wx, BACK - 0.3, z), (math.radians(-90), 0, 0), 60, size=(1.4, 1.2), color=(0.85, 0.92, 1.0))
elif V == 'rain':
    world((0.5, 0.55, 0.6), 0.28)
    area('fillFront', (P(1850), -6, 2.2), (math.radians(90), 0, 0), 1500, size=(18, 3), color=(0.85, 0.9, 1.0))
    for wx in (P(450), P(3060)):
        area('winL', (wx, BACK + 0.5, 1.6), (math.radians(-90), 0, 0), 120, size=(1.4, 1.2), color=(0.8, 0.88, 1.0))
elif V == 'night':
    world((0.015, 0.02, 0.04), 0.4)
    area('moon', (P(450), BACK + 1.0, 2.4), (math.radians(-110), 0, 0), 90, size=(1.4, 1.2), color=(0.55, 0.68, 1.0))
    point('streetlamp', (P(3060) + 0.5, BACK + 1.5, 2.6), 120, color=(1.0, 0.6, 0.25), radius=0.1)
    area('ambient', (P(1850), -6, 2.2), (math.radians(90), 0, 0), 120, size=(18, 3), color=(0.4, 0.5, 0.9))
    sc = bpy.context.scene; sc.view_settings.exposure = 0.7
else:  # xmas — bulbs on, parol and christmas lights
    world((0.02, 0.02, 0.04), 0.3)
    area('ambient', (P(1850), -6, 2.2), (math.radians(90), 0, 0), 200, size=(18, 3), color=(1.0, 0.85, 0.7))
    # parol in the bedroom window and in the living room
    for (px_, z_) in ((P(450), 2.0), (P(2150), 2.55)):
        star = emission('parol%d' % int(px_), (1.0, 0.42, 0.08), 2.2)
        bpy.ops.mesh.primitive_circle_add(vertices=10, radius=0.3, fill_type='TRIFAN', location=(px_, BACK - 0.25, z_), rotation=(math.radians(90), 0, 0))
        o = bpy.context.active_object
        for i, v in enumerate(o.data.vertices):
            if i < 10 and i % 2: v.co *= 0.45
        o.data.materials.append(star)
        point('parolL%d' % int(px_), (px_, BACK - 0.45, z_), 25, color=(1.0, 0.6, 0.25))
        cyl('tail', 0.01, 0.7, (px_, BACK - 0.25, z_ - 0.55), emission('tailm', (1, 0.8, 0.3), 3), verts=6)
    cols = [(1, 0.15, 0.1), (0.1, 1, 0.2), (0.2, 0.4, 1), (1, 0.85, 0.1)]
    for i in range(60):
        x = P(1560) + i * 0.09
        z = 2.9 - 0.12 * abs(math.sin(i * 0.35))
        sphere('xl', 0.018, (x, BACK - 0.05, z), emission('xl%d' % (i % 4), cols[i % 4], 25))
render_out = OUT
save(render_out)
