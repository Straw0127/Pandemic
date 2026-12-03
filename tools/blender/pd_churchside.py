"""Beside the church: the brick-paved plaza with concrete slab benches and star lamps — where they practised the dance (2018 dusk).
W=1600 floor=846."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
from pd_town import *
OUT = sys.argv[-1] if sys.argv[-1].endswith('.webp') else os.path.join(os.path.dirname(__file__), '../../assets/bg/churchside.webp')
W, F, DIST = 1600, 846, 12.0
setup_persp(W, F, dist=DIST, eye=1.3)
transparent_sky()
def at(px, y): return P(W / 2 + (px - W / 2) * (DIST + y) / DIST)
box('pave', (200, 200, 0.1), (P(W) / 2, 90, -0.04), mat_pavers())
box('curbLine', (60, 0.35, 0.06), (P(W) / 2, 4.0, 0.0), mat_concrete('cl', (0.6, 0.58, 0.55)))
# church on the right with its tower
brick_church(at(1900, 13), 13, lit=True)
# benches in loose rows, star lamps, round planter with lamps
random.seed(4)
for r in range(3):
    for k in range(4):
        x = 80 + k * 330 + r * 90
        if r == 0 and 450 < x < 1150: continue   # keep the dance floor clear
        slab_bench(at(x, 2.2 + r * 2.6), 2.2 + r * 2.6, rot=random.uniform(-0.25, 0.25))
fountain(at(500, 14), 14, 2.0, lit=True)
for px, y in ((150, 3.5), (1150, 5), (700, 9)): star_lamp(at(px, y), y, 3.6, lit=True)
tree(at(-120, 4), 4, 7.5, 3.6, seed=300, kind='acacia'); tree(at(300, 9), 9, 7, 3.2, seed=301, kind='acacia')
shops(-60, at(900, 30), 30, seed=7)
mountains(1600, seed=2, height=120, color=(0.35, 0.25, 0.42), haze=0.45)
mountains(2400, x0=-2600, x1=2600, seed=5, height=170, color=(0.5, 0.35, 0.5), haze=0.7)
sky_light((0.6, 0.45, 0.7), 0.55)
sun((88, 0, 250), 1.5, color=(1.0, 0.5, 0.45), angle=6)
area('fill', (P(W) / 2, -6, 2.2), (math.radians(90), 0, 0), 120, size=(10, 3), color=(0.9, 0.8, 1.0))
save(OUT)
