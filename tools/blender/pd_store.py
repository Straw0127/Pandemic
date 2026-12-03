"""PALAGI MART (fictional convenience store) in the town centre, 2020.
The storefront glass looks across the national road at MASAYA (fictional fast-food).
W=2300 floor=812. spots: guard 360, alcohol 445, shelfA 750, shelfB 1200, fridge 1630, steamer 1950, counter 2000"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *

V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.jpg') else 'day'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.jpg') else os.path.join(os.path.dirname(__file__), '../../assets/bg/store_%s.jpg' % V)
W, F = 2300, 812
setup_persp(W, F, dist=12, eye=1.55)
GL = 3.2           # storefront glass plane
BW = P(1460)       # glass ends, solid wall begins
random.seed(11)

m_white = mat('white', (0.8, 0.8, 0.78), 0.4)
m_alu = mat('alu', (0.6, 0.62, 0.64), 0.3, 0.9)
m_dark = mat('dark', (0.03, 0.03, 0.03), 0.5)
m_red = mat('brandRed', (0.65, 0.05, 0.05), 0.4)
m_grn = mat('brandGreen', (0.02, 0.35, 0.18), 0.4)
m_org = mat('brandOrange', (0.9, 0.38, 0.03), 0.4)

# ---------------------------------------------------------------- shell
box('floor', (P(W) + 6, GL + 8, 0.1), (P(W) / 2, GL / 2 - 3, -0.05), mat_tiles('floorT', (0.82, 0.82, 0.8), (0.78, 0.78, 0.76), size=0.6, rough=0.15))
box('ceiling', (P(W) + 6, GL + 8, 0.1), (P(W) / 2, GL / 2 - 3, 3.25), mat('ceil', (0.85, 0.85, 0.83), 0.8))
for i in range(5):
    x = 1.0 + i * 2.2
    box('panel', (1.2, 0.6, 0.02), (x, 1.2, 3.19), emission('panel%d' % i, (1, 0.98, 0.95), 3))
    box('panel', (1.2, 0.6, 0.02), (x, -1.5, 3.19), emission('panelb%d' % i, (1, 0.98, 0.95), 3))
    area('panelL%d' % i, (x, 0, 3.1), (0, 0, 0), 70, size=(1.2, 3), color=(1, 0.98, 0.94))
box('backWall', (P(W) - BW + 4, 0.15, 3.4), ((BW + P(W) + 4) / 2, GL + 0.07, 1.7), paint_wall('bw', (0.88, 0.87, 0.84)))
box('stripe', (P(W) - BW + 4, 0.02, 0.18), ((BW + P(W) + 4) / 2, GL - 0.01, 2.7), m_grn)
box('stripe2', (P(W) - BW + 4, 0.02, 0.08), ((BW + P(W) + 4) / 2, GL - 0.01, 2.56), m_org)
box('leftWall', (0.15, 8, 3.4), (-1.5, GL - 4, 1.7), paint_wall('lw', (0.88, 0.87, 0.84)))

# ---------------------------------------------------------------- storefront glass
glass = mat_basic('glass', (0.9, 0.95, 0.95), 0.02, trans=1.0)
box('glassPane', (BW + 1.5, 0.02, 2.6), ((BW - 1.5) / 2, GL, 1.35), glass)
box('kick', (BW + 1.5, 0.08, 0.15), ((BW - 1.5) / 2, GL, 0.075), m_alu)
box('transom', (BW + 1.5, 0.1, 0.12), ((BW - 1.5) / 2, GL, 2.7), m_alu)
box('header', (BW + 1.5, 0.15, 0.55), ((BW - 1.5) / 2, GL, 3.0), paint_wall('hdr', (0.88, 0.87, 0.84)))
for x in [-1.5 + i * 1.3 for i in range(int((BW + 1.5) / 1.3) + 2)]:
    if x <= BW: box('mullion', (0.06, 0.1, 2.75), (x, GL, 1.37), m_alu)
# entrance door (glass) around game x 240
dx = P(240)
box('doorPushBar', (0.6, 0.04, 0.04), (dx, GL - 0.05, 1.05), m_alu)
sign_text('PUSH', (dx, GL - 0.02, 1.2), 0.07, (0.1, 0.1, 0.1), extrude=0.001, name='push')
# window decals (seen from inside: mirrored text is avoided by writing simple shapes)
for i, x in enumerate((P(520), P(980))):
    box('decalStripe', (1.2, 0.005, 0.1), (x, GL - 0.012, 0.55), m_grn)
    box('decalStripe2', (1.2, 0.005, 0.05), (x, GL - 0.012, 0.66), m_org)
box('posterMask', (0.45, 0.005, 0.6), (P(380), GL - 0.012, 1.6), mat('posterM', (0.95, 0.95, 0.92), 0.7))
sign_text('NO MASK', (P(380), GL - 0.02, 1.75), 0.07, (0.7, 0.05, 0.05), extrude=0.001, name='nm1')
sign_text('NO ENTRY', (P(380), GL - 0.02, 1.65), 0.07, (0.7, 0.05, 0.05), extrude=0.001, name='nm2')
cyl('maskIcon', 0.1, 0.01, (P(380), GL - 0.02, 1.45), mat('mi', (0.3, 0.6, 0.85)), rot=(math.radians(90), 0, 0))

# ---------------------------------------------------------------- outside: national road + MASAYA across
out_y = GL + 0.2
box('apron', (40, 3, 0.1), (P(W) / 2, out_y + 1.5, -0.04), mat_concrete('apron', (0.55, 0.53, 0.5)))
highway(out_y + 3, out_y + 13, x0=-60, x1=80, median=True)
box('farWalk', (60, 3, 0.18), (P(W) / 2, out_y + 14.5, 0.09), mat_concrete('fw', (0.6, 0.58, 0.54)))
FY = out_y + 16.0
# MASAYA (fictional fast-food) two-storey with glass ground floor
mx0, mx1 = 0.5, 9.5
facade(mx0, mx1, FY, 7.2, (0.95, 0.92, 0.86), depth=8, name='masaya')
box('mGlass', (mx1 - mx0 - 0.6, 0.05, 2.4), ((mx0 + mx1) / 2, FY - 0.03, 1.4), emission('mInside', (1.0, 0.86, 0.62), 1.6))
for i in range(8): box('mMull', (0.08, 0.1, 2.5), (mx0 + 0.3 + i * (mx1 - mx0 - 0.6) / 7, FY - 0.06, 1.4), m_dark)
box('mBand', (mx1 - mx0 + 0.4, 0.4, 1.0), ((mx0 + mx1) / 2, FY - 0.25, 3.2), m_org)
box('mBand2', (mx1 - mx0 + 0.4, 0.42, 0.12), ((mx0 + mx1) / 2, FY - 0.26, 2.66), mat('mY', (0.98, 0.78, 0.1), 0.4))
sign_text('MASAYA', ((mx0 + mx1) / 2 + 0.8, FY - 0.47, 3.22), 0.7, (1, 1, 1), emit=1.5, extrude=0.03, name='masayaT')
sign_text('CHICKEN • BURGER • SPAGHETTI', ((mx0 + mx1) / 2 + 0.8, FY - 0.47, 2.86), 0.2, (1, 0.95, 0.7), emit=1.0, extrude=0.01, name='masayaT2')
# smiling-sun mascot logo (original)
cyl('sun', 0.5, 0.06, ((mx0 + mx1) / 2 - 2.7, FY - 0.5, 3.2), mat('sunY', (1, 0.78, 0.05), 0.4, emit=(1, 0.7, 0.1), emit_str=0.6), rot=(math.radians(90), 0, 0))
for k in range(10):
    a = k * math.pi / 5
    o = box('ray', (0.12, 0.04, 0.28), ((mx0 + mx1) / 2 - 2.7 + math.sin(a) * 0.68, FY - 0.5, 3.2 + math.cos(a) * 0.68), mat('rayM', (1, 0.6, 0.05)))
    o.rotation_euler = (0, a, 0)
for s in (-1, 1): sphere('eye', 0.06, ((mx0 + mx1) / 2 - 2.7 + s * 0.17, FY - 0.55, 3.32), m_dark)
bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.03, location=((mx0 + mx1) / 2 - 2.7, FY - 0.55, 3.13), rotation=(math.radians(90), 0, 0))
bpy.context.active_object.scale = (1, 1, 0.5); bpy.context.active_object.data.materials.append(m_dark)
for i in range(6): win_hole(mx0 + 1.0 + i * 1.5, 4.6, 0.9, 1.4, FY, grill=False)
box('takeout', (1.4, 0.03, 0.5), (mx1 - 1.6, FY - 0.06, 2.0), mat('toSign', (1, 1, 1), 0.6))
sign_text('TAKE-OUT & DELIVERY ONLY', (mx1 - 1.6, FY - 0.09, 2.0), 0.08, (0.8, 0.1, 0.05), extrude=0.002, name='to')
# neighbours across the road
facade(mx1 + 0.3, mx1 + 6.5, FY + 0.5, 5.5, (0.75, 0.82, 0.86), depth=6, name='bank')
box('bankSign', (5.6, 0.2, 0.8), (mx1 + 3.4, FY + 0.35, 3.8), mat('bankB', (0.08, 0.2, 0.45), 0.4))
sign_text('RURAL BANK NG BAYAN', (mx1 + 3.4, FY + 0.22, 3.8), 0.32, (1, 1, 1), emit=0.4, extrude=0.01, name='bankT')
for i in range(3): win_hole(mx1 + 1.2 + i * 1.8, 1.0, 1.2, 1.8, FY + 0.5, grill=True)
facade(mx0 - 6.5, mx0 - 0.3, FY + 0.8, 4.5, (0.9, 0.85, 0.7), depth=6, name='botika')
box('botikaSign', (5.8, 0.2, 0.7), (mx0 - 3.4, FY + 0.65, 3.4), m_grn)
sign_text('BOTIKA SAN ROQUE', (mx0 - 3.4, FY + 0.53, 3.4), 0.3, (1, 1, 1), emit=0.4, extrude=0.01, name='botT')
box('botShutter', (3.5, 0.05, 2.4), (mx0 - 3.4, FY + 0.75, 1.2), mat_tiles('shut', (0.55, 0.56, 0.58), (0.5, 0.51, 0.53), size=0.08, rot=True))
for x in (mx0 - 0.1, mx1 + 0.1): pole(x, out_y + 13.5, lamp=True)
wires([((mx0 - 0.1, out_y + 13.5, 8), (mx1 + 0.1, out_y + 13.5, 8)), ((-20, out_y + 13.5, 8), (mx0 - 0.1, out_y + 13.5, 8)), ((mx1 + 0.1, out_y + 13.5, 8), (30, out_y + 13.5, 8))], sag=0.6)
for i in range(3): tree(-14 + i * 30, FY + 6, 6, 2.5, seed=40 + i)
palm(mx1 + 7.5, FY - 1, 7, seed=3)
shops(mx1 + 13.5, mx1 + 45, FY + 0.6, seed=4)
shops(mx0 - 40, mx0 - 7, FY + 0.6, seed=5)
mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
backdrop(-300, 400, 3000, -2, 900, (0.38, 0.6, 0.92), (0.82, 0.88, 0.92), 1.6)

# ---------------------------------------------------------------- guard post (360) + alcohol table (445)
gx = P(445)
box('gTable', (0.6, 0.4, 0.04), (gx, 1.9, 0.85), m_white)
for s in (-1, 1): box('gtLeg', (0.03, 0.03, 0.84), (gx + s * 0.27, 1.9, 0.42), m_alu)
cyl('alcohol', 0.06, 0.24, (gx - 0.12, 1.9, 0.99), mat_basic('alc', (0.7, 0.85, 0.95), 0.05, trans=0.8))
cyl('alcPump', 0.015, 0.08, (gx - 0.12, 1.9, 1.15), m_white, verts=8)
box('logbook', (0.3, 0.22, 0.02), (gx + 0.12, 1.88, 0.88), mat('lbk', (0.15, 0.25, 0.55)))
box('scannerStand', (0.2, 0.2, 1.2), (P(300), 2.4, 0.6), m_white)

# ---------------------------------------------------------------- gondola shelves (750, 1200)
def product_rows(cx, y, w, levels, seed):
    random.seed(seed)
    palette = [(0.8, 0.1, 0.1), (0.95, 0.75, 0.1), (0.1, 0.4, 0.8), (0.1, 0.55, 0.25), (0.95, 0.45, 0.05), (0.9, 0.9, 0.88), (0.5, 0.1, 0.5), (0.3, 0.2, 0.1)]
    mats = [mat('prod%d_%d' % (seed, i), c, 0.35) for i, c in enumerate(palette)]
    for z in levels:
        x = cx - w / 2 + 0.03
        while x < cx + w / 2 - 0.08:
            pw = random.uniform(0.06, 0.14); ph = random.uniform(0.12, 0.28)
            kind = random.random()
            if kind < 0.3: cyl('can', pw / 2, ph, (x + pw / 2, y, z + ph / 2), random.choice(mats), verts=12)
            else: box('pk', (pw, 0.2, ph), (x + pw / 2, y, z + ph / 2), random.choice(mats), bevel=0.004)
            x += pw + 0.01


for cx, seed in ((P(750), 1), (P(1200), 2)):
    box('gondola', (1.6, 0.6, 0.08), (cx, 1.3, 0.06), m_white)
    box('gondBack', (1.6, 0.05, 1.45), (cx, 1.3, 0.78), m_white)
    for z in (0.12, 0.5, 0.88, 1.25):
        box('gShelf', (1.6, 0.55, 0.02), (cx, 1.3, z), m_white)
        box('gLip', (1.6, 0.02, 0.05), (cx, 1.02, z + 0.02), m_org)
    product_rows(cx, 1.15, 1.6, (0.13, 0.51, 0.89, 1.26), seed)
    box('gEnd', (0.04, 0.6, 1.5), (cx - 0.8, 1.3, 0.75), m_grn); box('gEnd2', (0.04, 0.6, 1.5), (cx + 0.8, 1.3, 0.75), m_grn)
    # hanging aisle sign
    box('aisle', (0.9, 0.02, 0.28), (cx, 1.3, 2.75), m_grn)
    sign_text(['SNACKS • INSTANT', 'PERSONAL CARE'][seed - 1], (cx, 1.28, 2.75), 0.08, (1, 1, 1), extrude=0.001, name='aisleT%d' % seed)
    cyl('aisleWire', 0.003, 0.4, (cx, 1.3, 3.05), m_dark, verts=4)

# ---------------------------------------------------------------- chillers (1630)
fx = P(1630)
for i in range(3):
    x = fx - 0.75 + i * 0.75
    box('chiller', (0.72, 0.7, 2.1), (x, GL - 0.4, 1.05), m_dark)
    box('chillIn', (0.62, 0.02, 1.85), (x, GL - 0.76, 1.05), emission('chIn%d' % i, (0.85, 0.95, 1.0), 1.5))
    box('chGlass', (0.66, 0.02, 1.9), (x, GL - 0.78, 1.05), mat_basic('chG', (0.9, 0.95, 1.0), 0.05, trans=0.9))
    random.seed(i + 5)
    for z in (0.35, 0.75, 1.15, 1.55):
        for k in range(6):
            cyl('bottle', 0.035, 0.22, (x - 0.25 + k * 0.1, GL - 0.6, z + 0.11), mat('bt%d%d' % (i, k), random.choice([(0.7, 0.05, 0.05), (0.1, 0.5, 0.15), (0.9, 0.6, 0.05), (0.1, 0.2, 0.6), (0.4, 0.15, 0.05)]), 0.2), verts=10)
    box('chHandle', (0.02, 0.04, 0.6), (x + 0.3, GL - 0.81, 1.1), m_alu)
box('chillTop', (2.3, 0.72, 0.35), (fx, GL - 0.4, 2.28), m_grn)
sign_text('COLD DRINKS', (fx, GL - 0.77, 2.28), 0.13, (1, 1, 1), emit=0.5, extrude=0.002, name='cold')
point('chillGlow', (fx, GL - 1.2, 1.2), 40, color=(0.8, 0.9, 1.0), radius=0.5)

# ---------------------------------------------------------------- counter (2000) + steamer (1950)
cx = P(2010)
box('counter', (2.2, 0.7, 1.0), (cx + 0.2, 2.0, 0.5), paint_wall('ctr', (0.92, 0.92, 0.9)))
box('counterTop', (2.25, 0.75, 0.04), (cx + 0.2, 2.0, 1.02), mat('ctrTop', (0.2, 0.2, 0.22), 0.2))
box('counterFront', (2.2, 0.02, 0.3), (cx + 0.2, 1.64, 0.75), m_grn)
box('register', (0.38, 0.35, 0.22), (cx + 0.6, 2.05, 1.15), m_dark, bevel=0.02)
box('regScreen', (0.25, 0.02, 0.15), (cx + 0.6, 1.87, 1.32), emission('regS', (0.2, 0.9, 0.5), 2))
# plastic barrier on counter
box('barrierPlastic', (1.4, 0.01, 0.75), (cx + 0.35, 1.72, 1.42), mat_basic('acryl', (0.95, 0.97, 1.0), 0.02, trans=1.0))
box('barrierFrame', (1.4, 0.03, 0.03), (cx + 0.35, 1.72, 1.8), m_alu)
# siopao steamer
stx = P(1950)
box('steamer', (0.45, 0.4, 0.35), (stx - 0.3, 2.05, 1.22), mat_basic('steamG', (0.9, 0.95, 0.95), 0.05, trans=0.7))
for k in range(3): sphere('siopao', 0.07, (stx - 0.42 + k * 0.12, 2.0, 1.12), mat('sio', (0.95, 0.92, 0.85), 0.8), scale=(1, 1, 0.7))
point('steamGlow', (stx - 0.3, 2.05, 1.3), 6, color=(1, 0.8, 0.5))
# wall rack behind counter
for z in (1.4, 1.75, 2.1):
    box('rack', (1.8, 0.25, 0.02), (cx + 0.3, GL - 0.13, z), m_white)
    product_rows(cx + 0.3, GL - 0.13, 1.8, (z + 0.01,), int(z * 10))
box('menuBoard', (1.6, 0.03, 0.5), (cx + 0.3, GL - 0.03, 2.55), emission('menuB', (0.95, 0.9, 0.75), 1.0))
sign_text('PALAGI MART', (cx + 0.3, GL - 0.06, 2.55), 0.2, m_red.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3], extrude=0.003, name='pmT')
# floor distance markers (2020)
for i in range(4):
    box('mark', (0.4, 0.4, 0.003), (cx - 1.2 - i * 1.0, 0.4, 0.002), mat('markY', (0.95, 0.8, 0.1), 0.6))
    for s in (-1, 1): box('foot', (0.08, 0.18, 0.004), (cx - 1.2 - i * 1.0 + s * 0.07, 0.4, 0.004), m_dark)
# brand header outside above glass (seen from inside as a backlit edge)
world((0.8, 0.85, 0.9), 0.5)
sun((52, 0, 150), 4.5, color=(1, 0.93, 0.82))
area('front', (P(W) / 2, -6, 2.5), (math.radians(90), 0, 0), 200, size=(14, 3), color=(1, 0.98, 0.95))
bpy.context.scene.view_settings.exposure = -0.5
save(OUT)
