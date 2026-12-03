"""At the Octagon: the barkada's table under the pink-roofed shed beside the white octagonal pavilion.
W=1600 floor=840. variants 2018 (day) 2020 (closed, tape) 2022 (sunset). The long table and food are drawn by the game."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
from pd_town import *
V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.webp') else '2018'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.webp') else os.path.join(os.path.dirname(__file__), '../../assets/bg/octagon_%s.webp' % V)
W, F, DIST = 1600, 840, 10.0
setup_persp(W, F, dist=DIST, eye=1.2)
transparent_sky()
sunset = V == '2022'
def at(px, y): return P(W / 2 + (px - W / 2) * (DIST + y) / DIST)
box('floor', (60, 8, 0.12), (P(W) / 2, 1.0, 0.0), mat_tiles('shedFloor', (0.62, 0.6, 0.56), (0.58, 0.56, 0.52), 0.4))
box('pave', (120, 120, 0.1), (P(W) / 2, 64, -0.02), mat_pavers())
blue = mat('octBlue', (0.08, 0.28, 0.62), 0.45); pink = mat('octPink', (0.75, 0.32, 0.38), 0.6)
# the shed we sit under: posts at the back corners and its roof edge across the top of the frame
for px in (60, 1540): cyl('post', 0.09, 3.5, (at(px, 2.2), 2.2, 1.75), blue, verts=10)
o = box('shedRoof', (16, 5, 0.12), (P(W) / 2, 0.3, 3.55), pink); o.rotation_euler = (math.radians(-5), 0, 0)
box('fascia', (16, 0.06, 0.3), (P(W) / 2, 2.8, 3.38), mat('fascia', (0.85, 0.3, 0.3), 0.5))
box('ledge', (14, 0.3, 0.5), (P(W) / 2, 2.6, 0.25), paint_wall('ledgeW', (0.86, 0.85, 0.8), grime=0.2))
# the pavilion itself, a little behind on the right
octagon_pavilion(at(1150, 7.5), 7.5, 0.9, V)
# plaza beyond: fence, church corner, trees, star lamps
brick_fence(at(-200, 15), at(1800, 15), 15, statues=False, globes=True)
for i, px in enumerate((150, 700, 1500)): tree(at(px, 13 + i), 13 + i, 7, 3.2, seed=200 + i, kind='acacia')
for px in (380, 900): star_lamp(at(px, 6), 6, 3.6, lit=sunset)
brick_church(at(-200, 26), 26, lit=sunset)
if sunset:
    mountains(1600, seed=2, height=120, color=(0.42, 0.3, 0.4), haze=0.45)
    sky_light((0.95, 0.55, 0.45), 0.5); sun((84, 0, 230), 4.0, color=(1.0, 0.55, 0.3), angle=3)
    for k in range(3): point('shedBulb%d' % k, (at(300 + k * 500, 1.5), 1.5, 3.3), 30, color=(1, 0.8, 0.5))
elif V == '2020':
    mountains(1600, seed=2, height=120, color=(0.4, 0.46, 0.55), haze=0.6)
    sky_light((0.65, 0.7, 0.78), 1.0); sun((48, 0, 140), 2.0, angle=8)
    tape = mat_tiles('tape2', (0.95, 0.8, 0.05), (0.05, 0.05, 0.05), size=0.2, rot=True)
    box('tapeShed', (14, 0.01, 0.07), (P(W) / 2, 2.4, 0.95), tape)
else:
    mountains(1600, seed=2, height=120, color=(0.36, 0.45, 0.6), haze=0.5)
    sky_light((0.55, 0.7, 0.95), 0.9); sun((50, 0, 150), 4.2)
area('fill', (P(W) / 2, -6, 2.2), (math.radians(90), 0, 0), 200, size=(10, 3), color=(1, 0.9, 0.8) if sunset else (1, 1, 1))
save(OUT)
