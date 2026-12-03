"""Inside OTSO (fictional merienda place at the plaza).  W=1600 floor=840.  variants 2018 2020 2022
The long table, food and chairs are drawn by the game in front of the actors."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.jpg') else '2018'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.jpg') else os.path.join(os.path.dirname(__file__), '../../assets/bg/otso_%s.jpg' % V)
W, F = 1600, 840
setup_persp(W, F, dist=9, eye=1.25)
BK = 3.0
m_wood = mat_planks('wood', (0.22, 0.12, 0.05), (0.26, 0.14, 0.06), scale=2, rough=0.5)
m_dark = mat('dark', (0.04, 0.03, 0.02), 0.5)
box('floor', (20, 14, 0.1), (P(W) / 2, BK - 7, -0.05), mat_planks('fl', (0.3, 0.17, 0.08), (0.34, 0.2, 0.1), scale=1.2, rough=0.4))
wallc = (0.85, 0.7, 0.48) if V == '2022' else (0.86, 0.76, 0.56)
box('wall', (20, 0.15, 4), (P(W) / 2, BK + 0.07, 2), paint_wall('wall', wallc, grime=0.15))
box('wainscot', (20, 0.05, 1.0), (P(W) / 2, BK - 0.01, 0.5), m_wood)
box('rail', (20, 0.08, 0.06), (P(W) / 2, BK - 0.03, 1.02), m_dark)
box('ceil', (20, 14, 0.1), (P(W) / 2, BK - 7, 3.3), mat_planks('ceilW', (0.28, 0.17, 0.09), (0.3, 0.19, 0.1), scale=1.5))
for i in range(5): box('joist', (0.15, 14, 0.18), (0.3 + i * 1.7, BK - 7, 3.2), m_dark)
for s in (-1, 1): box('sideWall', (0.15, 10, 4), (P(W) / 2 + s * 4.2, BK - 5, 2), paint_wall('sw', wallc))
# window to the plaza (right)
wx, wz, ww, wh = P(1170), 1.15, 2.7, 1.45
c2 = box('cut', (ww, 1, wh), (wx, BK + 0.07, wz + wh / 2)); cut(bpy.data.objects['wall'], c2)
for s in (-1, 0, 1): box('wmull', (0.08, 0.12, wh), (wx + s * ww / 2, BK, wz + wh / 2), m_dark)
for z in (wz, wz + wh / 2, wz + wh): box('wtran', (ww + 0.08, 0.12, 0.07), (wx, BK, z), m_dark)
sky = {'2022': ((0.95, 0.5, 0.3), (1.0, 0.82, 0.5)), '2020': ((0.62, 0.68, 0.74), (0.85, 0.84, 0.8))}.get(V, ((0.35, 0.62, 0.95), (0.85, 0.92, 0.95)))
backdrop(-5, 15, BK + 12, -1, 10, sky[0], sky[1], 1.5)
# plaza beyond: church facade & trees
box('ch', (3, 0.5, 5), (wx + 0.4, BK + 9, 2.5), paint_wall('chw', (0.75, 0.65, 0.5)))
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.2, depth=1.2, location=(wx + 0.4, BK + 9, 5.6), rotation=(0, 0, math.pi / 4)); bpy.context.active_object.data.materials.append(mat('chr', (0.55, 0.2, 0.12)))
for i in range(3): tree(wx - 1.5 + i * 1.6, BK + 6, 3.5, 1.3, seed=60 + i, kind='acacia')
box('plazaG', (20, 10, 0.1), (wx, BK + 6, -0.02), mat('pg', (0.55, 0.53, 0.5)))
# menu board (left)
mx = P(260)
box('menuFrame', (1.75, 0.06, 1.35), (mx, BK - 0.03, 1.9), m_wood, bevel=0.01)
box('menuBoard', (1.6, 0.02, 1.2), (mx, BK - 0.07, 1.9), mat('chalk', (0.1, 0.18, 0.14), 0.9))
sign_text('MENU', (mx, BK - 0.09, 2.35), 0.16, (0.95, 0.93, 0.85), extrude=0.001, name='menuT')
items = ['Pancit Canton ....... 45', 'Lomi ..................... 60', 'Siopao Asado ........ 30', 'Siomai (4) ............ 35', 'Turon ................... 15', 'Halo-Halo ............. 55', 'Palamig ................ 15']
for i, it in enumerate(items): sign_text(it, (mx - 0.68, BK - 0.09, 2.12 - i * 0.12), 0.075, (0.93, 0.9, 0.8), extrude=0.0005, align='LEFT', name='mi%d' % i)
# posters, clock, framed photo
picture('poster', (P(580), BK - 0.02, 2.0), (0.6, 0.8), ((0.6, 0.4, 0.75), (0.95, 0.85, 0.6)), seed=3)
cyl('clock', 0.18, 0.04, (P(780), BK - 0.03, 2.4), mat('clk', (0.92, 0.9, 0.85)), rot=(math.radians(90), 0, 0))
picture('photo1998', (P(760), BK - 0.02, 1.7), (0.45, 0.32), ((0.5, 0.35, 0.2), (0.85, 0.75, 0.55)), seed=5)
# counter with display case (left, in front of the menu)
box('counter', (1.6, 0.6, 0.95), (P(210), 1.4, 0.47), m_wood, bevel=0.01)
box('counterTop', (1.7, 0.66, 0.05), (P(210), 1.4, 0.97), mat('ctop', (0.55, 0.35, 0.18), 0.3))
box('display', (0.6, 0.4, 0.35), (P(120), 1.4, 1.17), mat_basic('dg', (0.9, 0.95, 0.95), 0.05, trans=0.8))
for k in range(5): box('kakanin', (0.08, 0.08, 0.04), (P(120) - 0.2 + k * 0.1, 1.4, 1.03), mat('kk%d' % k, [(0.9, 0.75, 0.35), (0.45, 0.2, 0.1), (0.95, 0.9, 0.8), (0.6, 0.3, 0.6), (0.8, 0.5, 0.2)][k]))
cyl('thermos', 0.12, 0.35, (P(300), 1.4, 1.17), mat('therm', (0.7, 0.1, 0.08), 0.3))
cyl('jarC', 0.1, 0.25, (P(360), 1.4, 1.12), mat_basic('jarG', (0.9, 0.95, 0.95), 0.05, trans=0.8))
# ceiling fans (blades drawn by the game)
for fx in (P(640), P(1250)):
    cyl('fanRod', 0.015, 0.35, (fx, 1.0, 3.1), m_dark, verts=6)
    cyl('fanHub', 0.09, 0.08, (fx, 1.0, 2.9), m_dark)
# hanging bulbs
for bx in (P(420), P(1000)):
    cyl('cord', 0.004, 0.6, (bx, 1.6, 2.95), m_dark, verts=5)
    bulb('bulb%d' % int(bx * 10), (bx, 1.6, 2.6), 40, on=(V == '2022'))
if V == '2020':
    box('sign1', (0.8, 0.02, 0.45), (P(580), BK - 0.05, 1.2), mat('s1', (0.95, 0.95, 0.92)))
    sign_text('1 TAO BAWAT MESA', (P(580), BK - 0.07, 1.25), 0.07, (0.75, 0.05, 0.05), extrude=0.0005, name='s1t')
    sign_text('Social distancing po', (P(580), BK - 0.07, 1.12), 0.05, (0.1, 0.1, 0.1), extrude=0.0005, name='s1t2')
    for i in range(3): monobloc(P(1530) + 0.0, 2.2 - i * 0.05, math.radians(10 * i), mat_white_plastic())
if V == '2022':
    sun((83, 0, 215), 5.0, color=(1.0, 0.55, 0.25), angle=2)
    world((0.9, 0.6, 0.4), 0.4)
    area('front', (P(W) / 2, -5, 2.5), (math.radians(90), 0, 0), 150, size=(8, 3), color=(1, 0.8, 0.6))
elif V == '2020':
    world((0.7, 0.75, 0.8), 0.5); sun((50, 0, 200), 1.5, angle=10)
    area('front', (P(W) / 2, -5, 2.5), (math.radians(90), 0, 0), 250, size=(8, 3), color=(0.9, 0.95, 1.0))
else:
    world((0.75, 0.8, 0.9), 0.5); sun((50, 0, 200), 4.0)
    area('front', (P(W) / 2, -5, 2.5), (math.radians(90), 0, 0), 250, size=(8, 3), color=(1, 0.95, 0.88))
save(OUT)
