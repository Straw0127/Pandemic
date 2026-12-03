"""School interiors.  usage: pd_school.py <corridor|classroom>_<2018|2022>
2018 = Maligaya National High School (old building)   2022 = Maligaya Senior High School (newer building)
corridor W=2600 F=828 spots door1 300 door2 1300 door3 2300 board1 1000 board2 1980 wash 2485
classroom W=1600 F=846 (chairs are drawn by the game)"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pd_lib import *
V = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].endswith('.jpg') else 'corridor_2018'
OUT = sys.argv[-1] if sys.argv[-1].endswith('.jpg') else os.path.join(os.path.dirname(__file__), '../../assets/bg/%s.jpg' % V)
kind, era = V.split('_')
old = era == '2018'
m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5)
wallc = (0.86, 0.82, 0.62) if old else (0.88, 0.88, 0.86)
lowc = (0.25, 0.45, 0.3) if old else (0.15, 0.3, 0.55)
if kind == 'corridor':
    W, F = 2600, 828
    setup_persp(W, F, dist=12, eye=1.4)
    m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5)
    BK = 2.6
    box('floor', (40, 16, 0.1), (P(W) / 2, BK - 8, -0.05), mat_tiles('ft', (0.62, 0.6, 0.55) if old else (0.78, 0.78, 0.76), (0.55, 0.53, 0.5) if old else (0.72, 0.72, 0.7), 0.4, rough=0.3))
    box('wall', (40, 0.2, 3.4), (P(W) / 2, BK + 0.1, 1.7), paint_wall('wall', wallc, grime=0.22 if old else 0.08))
    box('lower', (40, 0.03, 1.0), (P(W) / 2, BK - 0.01, 0.5), paint_wall('low', lowc, grime=0.2))
    box('ceil', (40, 16, 0.12), (P(W) / 2, BK - 8, 3.2), mat('ceil', (0.85, 0.85, 0.82), 0.9))
    for i in range(8): box('beamC', (0.3, 16, 0.3), (-2 + i * 2.2, BK - 8, 3.05), paint_wall('bc', wallc))
    # doors + windows of classrooms
    for d in (300, 1300, 2300):
        x = P(d)
        c2 = box('cut', (1.0, 1, 2.2), (x, BK + 0.1, 1.1)); cut(bpy.data.objects['wall'], c2)
        box('doorLeaf', (0.95, 0.05, 2.15), (x + 1.05, BK - 0.04, 1.07), mat_planks('door', (0.25, 0.12, 0.05), (0.3, 0.15, 0.06)) if old else mat('doorB', (0.2, 0.35, 0.6), 0.4))
        box('dark_in', (1.0, 0.05, 2.2), (x, BK + 0.6, 1.1), mat('inside', (0.25, 0.22, 0.18) if old else (0.3, 0.3, 0.32), 0.9))
        for s in (-1, 1): box('frame', (0.07, 0.25, 2.25), (x + s * 0.53, BK, 1.12), m_dark)
        box('frameT', (1.13, 0.25, 0.07), (x, BK, 2.25), m_dark)
        box('secSign', (0.9, 0.04, 0.25), (x, BK - 0.05, 2.6), mat('secB', (0.1, 0.3, 0.15) if old else (0.1, 0.2, 0.45), 0.6))
    for wxp in (650, 830, 1650, 1830, 2650):
        win_hole(P(wxp), 1.3, 0.75, 1.1, BK + 0.1, grill=True, frame=(0.2, 0.3, 0.25) if old else (0.85, 0.85, 0.85))
    # bulletin boards
    for bx in (1000, 1980):
        box('board', (1.7, 0.04, 1.1), (P(bx), BK - 0.03, 1.75), mat_noise('cork', (0.45, 0.3, 0.15), (0.6, 0.42, 0.22), scale=60, bump=0.3))
        box('boardF', (1.8, 0.03, 1.2), (P(bx), BK - 0.01, 1.75), m_dark)
        random.seed(bx)
        for k in range(7): box('paper', (random.uniform(0.2, 0.35), 0.005, random.uniform(0.25, 0.35)), (P(bx) - 0.65 + k * 0.22, BK - 0.06, 1.75 + random.uniform(-0.3, 0.3)), mat('pp%d' % k, random.choice([(0.95, 0.95, 0.9), (0.95, 0.85, 0.4), (0.6, 0.85, 0.95), (0.95, 0.6, 0.65)])))
    # wash area
    box('sink', (1.4, 0.5, 0.8), (P(2485), BK - 0.3, 0.4), mat_tiles('wt', (0.4, 0.55, 0.6), (0.35, 0.5, 0.55), 0.12, rot=True))
    for k in range(3): cyl('faucet', 0.015, 0.2, (P(2485) - 0.4 + k * 0.4, BK - 0.1, 0.95), mat('fc', (0.6, 0.6, 0.6), 0.3, 0.9), verts=8)
    # plants and corridor railing (front side) as low foreground parapet is drawn by the game
    for px in (120, 1150, 2100):
        cyl('pot', 0.18, 0.35, (P(px), BK - 0.3, 0.17), mat('pot', (0.5, 0.22, 0.12)))
        sphere('plant', 0.35, (P(px), BK - 0.3, 0.6), mat_noise('pl', (0.05, 0.18, 0.05), (0.15, 0.35, 0.08), scale=14, bump=0.5), scale=(1, 1, 1.4))
    if not old:
        for x in (P(560), P(1560)):
            box('ppe', (0.5, 0.02, 0.7), (x, BK - 0.04, 1.75), mat('ppeB', (0.95, 0.95, 0.92)))
            sign_text('WEAR MASK', (x, BK - 0.06, 1.9), 0.06, (0.1, 0.3, 0.6), extrude=0.0005, name='wm')
            sign_text('1m', (x, BK - 0.06, 1.65), 0.12, (0.8, 0.1, 0.1), extrude=0.0005, name='1m')
        for i in range(10): box('dot', (0.3, 0.3, 0.003), (0.8 + i * 1.2, 0.6, 0.002), mat('dotY', (0.95, 0.8, 0.1)))
    for i in range(6): tube('tube%d' % i, (0.6 + i * 2.2, 0.8, 3.12), 1.2, on=True, power=50)
    world((0.85, 0.85, 0.8), 0.45)
    area('front', (P(W) / 2, -6, 2.0), (math.radians(90), 0, 0), 450, size=(14, 3), color=(1, 0.95, 0.88))
    sun((55, 0, 200), 3.0)
else:
    W, F = 1600, 846
    setup_persp(W, F, dist=10, eye=1.4)
    m_dark = mat('dark', (0.04, 0.04, 0.04), 0.5)
    BK = 3.6
    box('floor', (30, 16, 0.1), (P(W) / 2, BK - 8, -0.05), mat_tiles('ft', (0.62, 0.6, 0.55) if old else (0.8, 0.8, 0.78), (0.55, 0.53, 0.5) if old else (0.74, 0.74, 0.72), 0.4, rough=0.3))
    box('wall', (30, 0.2, 3.6), (P(W) / 2, BK + 0.1, 1.8), paint_wall('wall', wallc, grime=0.2 if old else 0.06))
    box('lower', (30, 0.03, 1.0), (P(W) / 2, BK - 0.01, 0.5), paint_wall('low', lowc, grime=0.2))
    box('ceil', (30, 16, 0.12), (P(W) / 2, BK - 8, 3.4), mat('ceil', (0.85, 0.85, 0.82), 0.9))
    # blackboard / whiteboard
    bx = P(800)
    if old:
        box('board', (3.6, 0.04, 1.25), (bx, BK - 0.03, 1.75), mat_noise('chalk', (0.08, 0.17, 0.12), (0.12, 0.22, 0.16), scale=4, rough=0.95, bump=0.02))
        box('boardF', (3.75, 0.05, 1.4), (bx, BK - 0.01, 1.75), mat('bf', (0.35, 0.2, 0.1)))
        box('ledge', (3.7, 0.12, 0.04), (bx, BK - 0.08, 1.1), mat('bf2', (0.35, 0.2, 0.1)))
    else:
        box('board', (3.6, 0.04, 1.25), (bx, BK - 0.03, 1.75), mat('wb', (0.95, 0.96, 0.96), 0.15))
        box('boardF', (3.75, 0.05, 1.4), (bx, BK - 0.01, 1.75), mat('wbf', (0.7, 0.72, 0.74), 0.3, 0.8))
        box('tv', (1.2, 0.08, 0.7), (P(1450), BK - 0.05, 2.1), m_dark)
    # flag, portraits, wall decor above the board
    box('phFlag', (0.6, 0.01, 0.3), (bx - 1.2, BK - 0.03, 2.75), mat('flagB', (0.05, 0.2, 0.6)))
    box('phFlagR', (0.6, 0.01, 0.15), (bx - 1.2, BK - 0.035, 2.67), mat('flagR', (0.8, 0.1, 0.1)))
    picture('rizal', (bx, BK - 0.02, 2.75), (0.3, 0.4), ((0.2, 0.18, 0.15), (0.6, 0.55, 0.45)), seed=2)
    for i, w in enumerate(('MAKA-DIYOS', 'MAKA-TAO', 'MAKAKALIKASAN', 'MAKABANSA')):
        box('vb', (0.7, 0.01, 0.16), (bx + 0.6 + i * 0.75 - 0.9 + (0.9 if i > 1 else 0), BK - 0.03, 3.1), mat('vbm%d' % i, [(0.85, 0.2, 0.2), (0.2, 0.45, 0.8), (0.2, 0.6, 0.3), (0.95, 0.75, 0.1)][i]))
    # windows on the right wall area + left door
    for wxp in (150, 1320):
        win_hole(P(wxp), 1.2, 1.0, 1.3, BK + 0.1, grill=True, frame=(0.2, 0.3, 0.25) if old else (0.85, 0.85, 0.85))
    # teacher table
    box('ttable', (1.3, 0.65, 0.05), (P(330), 2.4, 0.76), mat_planks('tt', (0.3, 0.17, 0.08), (0.34, 0.2, 0.1)))
    box('ttableBody', (1.25, 0.6, 0.7), (P(330), 2.42, 0.38), mat_planks('tt2', (0.28, 0.16, 0.07), (0.32, 0.18, 0.09)))
    box('books', (0.3, 0.22, 0.12), (P(330) + 0.3, 2.4, 0.85), mat('tbk', (0.6, 0.2, 0.15)))
    if not old:
        cyl('alcohol', 0.05, 0.2, (P(330) - 0.35, 2.4, 0.88), mat_basic('alcG', (0.7, 0.9, 1.0), 0.05, trans=0.8))
        box('faceshields', (0.25, 0.2, 0.05), (P(330) - 0.1, 2.4, 0.81), mat_basic('fs', (0.9, 0.95, 1.0), 0.05, trans=0.6))
    # cabinet + electric fans on the wall
    box('cabinet', (1.2, 0.45, 1.8), (P(1500), BK - 0.25, 0.9), mat_planks('cab', (0.3, 0.18, 0.08), (0.34, 0.2, 0.1)) if old else mat('cabS', (0.6, 0.62, 0.64), 0.4, 0.6))
    for fx in (P(180), P(1420)):
        sphere('fanM', 0.1, (fx, BK - 0.2, 2.85), mat('fm', (0.85, 0.85, 0.82)), scale=(1, 1.3, 1))
    for i in range(3): tube('tube%d' % i, (P(300) + i * 2.2, 1.5, 3.3), 1.2, on=True, power=60)
    world((0.85, 0.85, 0.8), 0.5)
    area('front', (P(W) / 2, -6, 2.0), (math.radians(90), 0, 0), 250, size=(10, 3), color=(1, 0.95, 0.88))
    sun((55, 0, 160), 3.0)
    bpy.context.scene.view_settings.exposure = -0.4
save(OUT)
