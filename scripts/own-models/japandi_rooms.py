"""Design 2, Japandi: the bedroom, the kitchen and the bathroom. Run through make.py.

Pale oak and stoneware, dark bronze in place of brass, no handles: fronts have a dark
gap to pull at. What the rooms share is in japandi_pieces.py.
"""
import math
import bpy
import bathroom
import kitchen
from shapes import add, box, flat_uv, lathe, loft, material, tube, wood_uv
from cloth import collide, move, pillow, sheet, simulate, thicken
from japandi import post, rail
from japandi_pieces import bar, k_objects, more, outline, thrown

BRONZE = '#433b32'
COUNTER = .90


def kit(k):
    """Our kit with oak where Warm Modern has teak, and bronze where it has brass, so its small pieces can be made in this look too."""
    more(k)
    k.teak = k.oak
    k.brass = material('dark_bronze', BRONZE, .42, metal=.85)
    k.gap = material('shadow_gap', '#2b2620', .85)
    k.top = material('pale_stone', '#ddd6c9', .5)
    k.black = material('soft_black', '#24221f', .46, metal=.3)
    k.glass = material('black_glass', '#0b0b0c', .08, coat=.4)
    return k


def moved(make, dx=0.0, dy=0.0, dz=0.0):
    """Runs `make` and moves everything it made."""
    before = set(k_objects())
    make()
    for ob in k_objects():
        if ob not in before:
            for v in ob.data.vertices:
                v.co.x, v.co.y, v.co.z = v.co.x + dx, v.co.y + dy, v.co.z + dz


# ----------------------------------------------------------------- bedroom

def bed(k, w):
    """A low platform bed: an oak deck wider than the mattress, a plain oak headboard 800 mm high, linen and a wool throw."""
    kit(k)
    linen = f'{k.tex}/linen-n.png'
    ivory = material('ivory_linen', '#f2ede3', .93, maps=(None, linen, None), bump=.45)
    oat = material('oat_linen', '#ddd3c2', .93, maps=(None, linen, None), bump=.45)
    L, y0 = 2.0, -.075
    foot = y0 - L
    side, deck, top = .13, .215, .435
    X = w / 2 + side
    # The deck: boards across, in a frame, on a foot set far back.
    rail('side', (-X + .03, foot - side + .03, deck - .0325), (-X + .03, -.04, deck - .0325), .06, .065, k.oak, 'y', 1, .008)
    rail('side', (X - .03, foot - side + .03, deck - .0325), (X - .03, -.04, deck - .0325), .06, .065, k.oak, 'y', 2, .008)
    rail('front', (-X + .03, foot - side + .03, deck - .0325), (X - .03, foot - side + .03, deck - .0325), .06, .065, k.oak, 'x', 3, .008)
    n = 14
    for i in range(n):
        a, b = foot - side + .062 + (L + side - .02) * i / n, foot - side + .062 + (L + side - .02) * (i + 1) / n
        bar(k, (-X + .06, a + .002, deck - .03), (X - .06, b - .002, deck - .006), 'x', 10 + i, .002)
    box('foot', (-X + .22, foot + .12, 0), (X - .22, -.12, deck - .05), k.gap, 0)
    # The headboard: two broad boards between posts.
    for s in (-1, 1):
        bar(k, (s * (X - .02) - .02, -.045, 0), (s * (X - .02) + .02, -.005, .80), 'z', 30 + s, .006, 3)
    for z0, z1, seed in ((.30, .535, 33), (.547, .785, 34)):
        bar(k, (-X + .04, -.036, z0), (X - .04, -.012, z1), 'x', seed, .004, 2)
    mattress = box('mattress', (-w / 2, foot, deck), (w / 2, y0, top), ivory, .05, 6)
    # What the cloth falls on (not part of the model): the deck and the floor.
    ground = box('hit_deck', (-X, foot - side, .02), (X, y0, deck + .004), k.dark, .01, 2)
    floor = box('hit_floor', (-3, -4, -.1), (3, 1, .006), k.dark, 0)
    for ob in (mattress, ground, floor):
        collide(ob, .010)
    duvet = sheet('duvet', -w / 2 - .20, w / 2 + .20, foot - .15, y0 - .55, top + .05, .028, oat, wave=.014, seed=13, corner=.22)
    simulate(duvet, 60, mass=.45, stiff=45, bend=2.2, shrink=-.02, distance=.012, self_distance=.008)
    thicken(duvet, .024, 0)
    collide(duvet, .006)
    cuff = sheet('cuff', -w / 2 - .19, w / 2 + .19, y0 - .88, y0 - .53, top + .13, .026, ivory, wave=.006, seed=15)
    simulate(cuff, 55, mass=.35, stiff=35, bend=.9, shrink=-.02, distance=.006)
    thicken(cuff, .010, 0)
    throw = sheet('throw', -w / 2 - .24, w / 2 + .14, -.27, .27, 0, .024, k.charcoal, uv=.12, wave=.022, seed=18)
    move(throw, (0, foot + .40, top + .19), spin=3)
    simulate(throw, 60, mass=.40, stiff=16, bend=.9, shrink=-.08, distance=.006, self_distance=.008)
    thicken(throw, .009, 0)
    for ob in (ground, floor):
        bpy.data.objects.remove(ob, do_unlink=True)
    for ob in (mattress, duvet):
        ob.modifiers.clear()
    big = w > 1.6
    pw, ph = (.78, .48) if big else (.68, .45)
    cx = w / 4 + .008
    for s in (-1, 1):
        move(pillow(f'back{s}', pw, ph, ivory, fill=1.8, seed=22 + s), (s * cx, y0 - .10, top + ph * .44), tilt=70, spin=s * -1.5)
        move(pillow(f'front{s}', pw * .92, ph * .92, oat, fill=1.7, seed=26 + s), (s * (cx - .012), y0 - .27, top + ph * .36), tilt=54, spin=s * 2.5, roll=s * 1.5)
    move(pillow('cushion', .56, .32, k.clay, fill=1.6, seed=32), (-.02, y0 - .43, top + .150), tilt=57, spin=-3)


def bed_queen(k):
    bed(k, 1.52)


def bed_king(k):
    bed(k, 1.83)


def nightstand(k):
    """A low bedside table, 460 × 360 × 380 mm: a drawer with a finger gap over an open shelf."""
    kit(k)
    w, d, h, t = .23, .36, .38, .022
    bar(k, (-w, -d, h - t), (w, 0, h), 'x', 1, .003, 2)
    for s in (-1, 1):
        a, b = sorted((s * w, s * (w - t)))
        bar(k, (a, -d + .001, 0), (b, 0, h - t), 'z', 2 + s, .003, 2)
    bar(k, (-w + t, -d + .02, .07), (w - t, -.004, .07 + t), 'x', 5, .002)
    bar(k, (-w + t, -d + .03, .205), (w - t, -.004, .205 + .014), 'x', 6, .001)
    bar(k, (-w + t, -.014, .07), (w - t, -.002, h - t), 'x', 7, 0)
    box('gap', (-w + t, -d + .03, .219), (w - t, -.014, h - t), k.gap, 0)
    bar(k, (-w + t + .002, -d + .004, .207), (w - t - .002, -d + .022, h - t - .022), 'x', 8, .002, 2)


def lantern_small(k):
    """A bedside lamp, 300 mm high: a paper cube in an oak frame."""
    kit(k)
    w, h = .085, .30
    for sx in (-1, 1):
        for sy in (-1, 1):
            bar(k, (sx * w - .006, sy * w - .006, 0), (sx * w + .006, sy * w + .006, h), 'z', sx * 2 + sy, .0015)
    for z, t in ((.035, .012), (.118, .005), (.200, .005), (h - .018, .012)):
        for s in (-1, 1):
            bar(k, (-w + .006, s * w - .0045, z), (w - .006, s * w + .0045, z + t), 'x', round(z * 200) + s, .0006)
            bar(k, (s * w - .0045, -w + .006, z), (s * w + .0045, w - .006, z + t), 'y', round(z * 200) + s + 9, .0006)
    q = w - .006
    v = [(x, y, z) for z in (.040, h - .012) for x, y in ((-q, -q), (q, -q), (q, q), (-q, q))]
    flat_uv(add('paper', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], k.paper, False), .5)
    bar(k, (-w, -w, .032), (w, w, .040), 'x', 70, 0)


def wardrobe(k):
    """A wardrobe, 1500 × 600 × 2300 mm: two sliding doors of heavy paper in oak frames. Stand several side by side."""
    kit(k)
    w, d, h, t = 1.50, .60, 2.30, .024
    box('foot', (.02, -d + .06, 0), (w - .02, -.02, .06), k.gap, 0)
    for x, s in ((0, 1), (w - t, 2)):
        bar(k, (x, -d, .0), (x + t, 0, h), 'z', s, .002, 2)
    bar(k, (t, -d, h - t), (w - t, 0, h), 'x', 3, .002, 2)
    bar(k, (t, -d, .06), (w - t, -.01, .06 + t), 'x', 4, .002, 2)
    box('inside', (t, -d + .06, .084), (w - t, -.01, h - t), k.gap, 0)
    lo, hi, r = .086, h - t - .002, .036
    half = (w - 2 * t) / 2
    for i in range(2):
        a = t + .001 + i * (half - .018)
        b = a + half + .016
        y0 = -d + .006 + (.024 if i else 0)
        y1 = y0 + .022
        for x in (a, b - r):
            bar(k, (x, y0, lo), (x + r, y1, hi), 'z', 10 + i * 5 + round(x * 9), .0025, 2)
        for z0, z1 in ((lo, lo + .06), (hi - .04, hi), (.94, .966)):
            bar(k, (a + r, y0 + .001, z0), (b - r, y1, z1), 'x', 20 + i * 7 + round(z0 * 9), .002)
        flat_uv(box('paper', (a + r - .003, y0 + .009, lo + .05), (b - r + .003, y0 + .012, hi - .03), k.paper, 0), .5)
        px = b - r / 2 if i else a + r / 2
        lathe('pull', [(0, .0004), (.0095, .0004), (.0095, .0012), (.0115, .0012), (.0125, .0004), (.0125, 0)], k.cord, (px, y0, 1.06), 20, axis='y')


def bench(k):
    """A slatted oak bench, 1300 × 360 × 360 mm."""
    kit(k)
    w, d, h = .65, .36, .36
    n = 5
    each = d / n
    for i in range(n):
        y = -d / 2 + each * i
        bar(k, (-w, y + .005, h - .026), (w, y + each - .005, h), 'x', i, .004, 3)
    for s in (-1, 1):
        x = s * (w - .13)
        bar(k, (x - .016, -d / 2 + .012, 0), (x + .016, d / 2 - .012, h - .026), 'y', 10 + s, .004, 2)
    bar(k, (-w + .146, -.011, .12), (w - .146, .011, .165), 'x', 20, .003, 2)


def stool_low(k):
    """A low round stool, 330 mm across and 400 mm high, turned from one piece of oak."""
    kit(k)
    body = bathroom.smooth([(.120, 0), (.126, .010), (.112, .12), (.106, .22), (.122, .31), (.152, .372), (.160, .385)], 5)
    wood_uv(lathe('stool', [(0, 0)] + [tuple(q) for q in body] + [(.163, .392), (.160, .400), (.12, .397), (0, .392)], k.oak, steps=64), 'z')


# ----------------------------------------------------------------- kitchen

FRONT, FOOT, UNDER = -.590, .10, COUNTER - .030  # the fronts' face, the height of the foot, the underside of the counter


def fronts(k, x0, x1, kind, seed):
    """One cabinet's fronts of plain oak. `kind` = 'door', or how many drawers it has."""
    top = UNDER - .028  # the dark gap you pull at
    cuts = [FOOT, top] if kind == 'door' else [FOOT + (top - FOOT) * f for f in {2: (0, .5, 1), 3: (0, .4, .74, 1)}[kind]]
    for j, (a, b) in enumerate(zip(cuts, cuts[1:])):
        last = j == len(cuts) - 2
        bar(k, (x0 + .0015, FRONT, a + .0015), (x1 - .0015, FRONT + .020, b - (.0015 if last else .020)), 'x' if kind != 'door' else 'z', seed + j, .0018, 2)


def run(k, units, sink=None):
    """A run of cabinets under one counter, from x = 0: (kind, where it ends). `sink` = the middle of the sink."""
    kit(k)
    L = units[-1][1]
    box('foot', (.0, FRONT + .06, 0), (L, -.02, FOOT), k.gap, 0)
    parts = [(.012, L - .012)] if sink is None else [(.012, sink - .30), (sink + .30, L - .012)]
    for a, b in parts:
        box('inside', (a, FRONT + .021, FOOT), (b, -.01, UNDER), k.gap, 0)
    if sink is not None:
        box('inside', (sink - .30, FRONT + .021, FOOT), (sink + .30, -.01, .64), k.gap, 0)
        box('inside', (sink - .30, FRONT + .021, .64), (sink + .30, FRONT + .030, UNDER), k.gap, 0)
    x = 0
    for i, (kind, end) in enumerate(units):
        fronts(k, x, end, kind, 10 * i + round(L * 3))
        x = end
    for x in (0, L):  # the ends
        bar(k, (x - (.0 if x == 0 else .018), FRONT + .0205, FOOT), (x + (.018 if x == 0 else 0), 0, UNDER), 'z', 90 + round(x), .001)
    D = -.615
    if sink is None:
        box('counter', (0, D, UNDER), (L, 0, COUNTER), k.top, .003, 3)
        return
    # The counter is cut out round the sink, which hangs under it.
    a, b, c, d = sink - .27, sink + .27, -.51, -.13
    box('counter', (0, D, UNDER), (a, 0, COUNTER), k.top, .002, 2)
    box('counter', (b, D, UNDER), (L, 0, COUNTER), k.top, .002, 2)
    box('counter', (a - .003, D, UNDER), (b + .003, c, COUNTER), k.top, .002, 2)
    box('counter', (a - .003, d, UNDER), (b + .003, 0, COUNTER), k.top, .002, 2)

    def ring(grow, z, r):
        return [(sink + x, (c + d) / 2 + y, z) for x, y in outline(b - a + 2 * grow, d - c + 2 * grow, r)]
    ware = material('sink_ware', '#e9e4da', .3, coat=.15)
    loft('sink', [ring(.006, UNDER, .03), ring(.006, UNDER - .03, .04), ring(0, UNDER - .15, .045), ring(-.012, UNDER - .185, .05), ring(-.045, UNDER - .198, .06), ring(-.13, UNDER - .203, .05)], ware, cap_start=False, sharp=70)
    for ob in k_objects():
        if ob.name.startswith('sink'):
            ob.data.flip_normals()
    lathe('waste', [(0, .003), (.040, .003), (.044, .001), (.044, -.002)], k.brass, at=(sink, (c + d) / 2, UNDER - .202), steps=40)


def run_cosy(k):
    """2300 mm: drawers under the hob, a door, two doors under the sink."""
    run(k, [(3, .80), ('door', 1.10), ('door', 1.55), ('door', 2.0), (3, 2.30)], sink=1.55)


def run_spacious(k):
    """2800 mm: a door, two doors under the sink, drawers, drawers under the hob."""
    run(k, [('door', .35), ('door', .80), ('door', 1.25), (3, 1.80), (3, 2.60), ('door', 2.80)], sink=.80)


def run_grand(k):
    """3750 mm: drawers, drawers under the hob, a door, two doors under the sink, drawers."""
    run(k, [(3, .60), (3, 1.50), ('door', 1.95), ('door', 2.40), ('door', 2.85), (3, 3.75)], sink=2.40)


def tall(k, H, fridge):
    """Tall oak units to the ceiling, each 600 mm wide: the oven, and a fridge behind plain doors."""
    kit(k)
    W = 1.20 if fridge else .60
    f = FRONT - .010
    box('foot', (0, f + .07, 0), (W, -.02, FOOT), k.gap, 0)
    box('core', (.003, f + .021, FOOT), (W - .003, 0, H - .004), k.gap, 0)
    for x, s in ((0, 1), (W - .018, 2)):
        bar(k, (x, f + .002, 0), (x + .018, 0, H - .003), 'z', s, .0015)

    def panel(x0, x1, z0, z1, seed):
        bar(k, (x0 + .0015, f, z0 + .0015), (x1 - .0015, f + .020, z1 - .0015), 'z', seed, .0018, 2)
    a, b = .018, .60 - (.012 if fridge else .018)
    panel(a, b, FOOT, .66, 5)
    panel(a, b, 1.285, H - .004, 6)
    box('oven', (a + .002, f - .001, .682), (b - .002, f + .02, 1.264), k.black, .002)
    box('oven_glass', (a + .010, f - .009, .690), (b - .010, f, 1.150), k.glass, .003, 2)
    box('oven_top', (a + .010, f - .009, 1.158), (b - .010, f, 1.256), k.glass, .003, 2)
    kitchen.bar(k, (a + .05, 1.118), (b - .05, 1.118), y=-f + .009, out=.034, r=.0065)
    if fridge:  # the dark gap between the two is what you pull at
        panel(.612, W - .018, FOOT, .80, 7)
        panel(.612, W - .018, .80, H - .004, 8)


def tall_oven(k):
    tall(k, 2.70, False)


def tall_units(k):
    tall(k, 2.70, True)


def tall_units_high(k):
    tall(k, 2.95, True)


def hob(k):
    """A flat induction hob, 760 × 500 mm."""
    kit(k)
    box('glass', (-.38, -.25, 0), (.38, .25, .006), k.glass, .002, 2)
    line = material('hob_line', '#5b5752', .4)
    for x, y, r in ((-.20, .10, .085), (.20, .10, .105), (-.20, -.12, .105), (.20, -.12, .075)):
        lathe('ring', [(r, .0062), (r + .0022, .0062)], line, at=(x, y, 0), steps=56)
    for i in range(5):
        lathe('key', [(0, .0062), (.0042, .0062)], line, at=(-.05 + i * .025, -.222, 0), steps=16)


def hood(k):
    """A cooker hood dressed in oak, 900 mm wide: a flat box, and upright slats round its duct to 1.18 m."""
    kit(k)
    H, w, d = 1.18, .45, .48
    bar(k, (-w, -d, 0), (w, 0, .12), 'x', 1, .003, 2)
    box('under', (-w + .03, -d + .03, -.003), (w - .03, -.03, .004), k.black, .001)
    box('duct', (-.158, -.268, .12), (.158, 0, H), k.gap, 0)
    for i in range(6):
        x = -.15 + .30 * i / 5
        bar(k, (x - .021, -.292, .12), (x + .021, -.268, H), 'z', 10 + i, .002)
    for s in (-1, 1):
        for i in range(4):
            y = -.245 + .065 * i
            a, b = sorted((s * .158, s * .182))
            bar(k, (a, y - .021, .12), (b, y + .021, H), 'z', 20 + i + s, .002)


def shelf(k):
    """A long oak shelf, 1200 × 220 × 36 mm, with no brackets to see."""
    kit(k)
    bar(k, (-.60, -.220, 0), (.60, 0, .036), 'x', 1, .0025, 2)


def island(k, w=1.10, d=.42):
    """An island with a stone top: oak drawers on the cook's side (+y), upright oak slats and room for knees on yours."""
    kit(k)
    T = .030
    box('top', (-w, -d, COUNTER - T), (w, d, COUNTER), k.top, .003, 3)
    for s in (-1, 1):
        a, b = sorted((s * (w - .004), s * (w - .044)))
        bar(k, (a, -d + .004, 0), (b, d - .004, COUNTER - T), 'z', s, .003, 2)
    X, back = w - .044, -d + .26
    box('foot', (-X, back + .05, 0), (X, d - .07, FOOT), k.gap, 0)
    box('body', (-X, back + .02, FOOT), (X, d - .026, COUNTER - T), k.gap, 0)
    n = round(2 * X / .055)
    for i in range(n):
        x = -X + 2 * X * (i + .5) / n
        bar(k, (x - .018, back, FOOT), (x + .018, back + .022, COUNTER - T), 'z', 10 + i, .002)
    m = round(2 * X / .7)
    for i in range(m):
        a, b = -X + 2 * X * i / m, -X + 2 * X * (i + 1) / m
        for j, (z0, z1) in enumerate(((FOOT, .39), (.41, .65), (.67, COUNTER - T - .028))):
            bar(k, (a + .0015, d - .026, z0), (b - .0015, d - .006, z1), 'x', 60 + i * 5 + j, .0018, 2)


def island_small(k):
    """The same island, 1500 × 760 mm."""
    island(k, .75, .38)


def stool(k):
    """A counter stool, 650 mm high: a dished oak seat on four splayed legs."""
    kit(k)
    h, r = .65, .17
    rows = [[(q * math.cos(a) * 1.06, q * math.sin(a) * .94, z) for a in [2 * math.pi * i / 56 for i in range(56)]]
            for q, z in ((r - .028, h - .040), (r - .006, h - .024), (r, h - .012), (r - .001, h - .004), (r - .008, h), (r - .035, h - .004), (r * .5, h - .011), (.01, h - .013))]
    wood_uv(loft('seat', rows, k.oak, sharp=45), 'x', seed=1)
    feet = []
    for i in range(4):
        a = math.pi / 4 + math.pi / 2 * i
        foot, up = (.205 * math.cos(a), .195 * math.sin(a), 0), (.105 * math.cos(a), .095 * math.sin(a), h - .032)
        post('leg', foot, up, .0115, .0165, k.oak, i)
        feet.append((foot, up))
    for i, z in zip(range(4), (.22, .30, .22, .30)):
        p, q = [[a + (b - a) * z / (h - .032) for a, b in zip(*feet[j])] for j in (i, (i + 1) % 4)]
        wood_uv(tube('rung', [p, q], .0095, k.oak, 12), 'x' if i % 2 == 0 else 'y', seed=20 + i)


def bowls(k):
    """Everyday stoneware, 600 mm in a row: a pile of plates, three bowls in each other, two cups and a lidded jar."""
    kit(k)
    y = -.11
    for i in range(5):
        z = i * .012
        lathe('plate', [(0, z + .003), (.050, z + .003), (.054, z), (.062, z), (.095, z + .011), (.100, z + .016), (.098, z + .018), (.060, z + .008), (0, z + .007)], k.iron if i in (1, 4) else k.pale, at=(-.21, y, 0), steps=48)
    for i in range(3):
        thrown(k, f'bowl{i}', [(.030, i * .020), (.032, i * .020 + .006), (.060, i * .020 + .030), (.074, i * .020 + .064)], k.pale if i % 2 == 0 else k.iron, (.0, y, 0), .008, 40 + i, 40, .004)
    for i, x in enumerate((.115, .190)):
        thrown(k, f'cup{i}', [(.024, 0), (.032, .008), (.036, .040), (.035, .075)], k.iron if i else k.pale, (x, y - .01 + .03 * i, 0), .010, 50 + i, 36, .0035)
    thrown(k, 'jar', [(.036, 0), (.045, .010), (.050, .060), (.046, .105), (.040, .112)], k.pale, (.275, y, 0), .006, 55, 44)
    lathe('lid', [(.043, .112), (.043, .117), (.020, .122), (.010, .124), (.012, .134), (.008, .140), (0, .141)], k.oak, (.275, y, 0), 36)


def boards(k):
    """Two oak chopping boards leaning on the wall."""
    kitchen.boards(kit(k))


def utensils(k):
    """A stoneware crock with oak spoons and a bronze ladle."""
    kitchen.utensils(kit(k))


# ---------------------------------------------------------------- bathroom

def vanity(k, w):
    """An oak washstand that hangs on the wall: a thick top at 760 mm over drawers, and an open slatted shelf below."""
    kit(k)
    d, top = .48, .76
    bar(k, (-w / 2, -d, top - .042), (w / 2, 0, top), 'x', 1, .004, 3)
    z0, z1 = .50, top - .042
    x = w / 2 - .03
    box('inside', (-x, -d + .045, z0), (x, 0, z1), k.gap, 0)
    n = 1 if w < 1 else 2 if w < 1.6 else 3
    for i in range(n):
        a, b = -x + 2 * x * i / n, -x + 2 * x * (i + 1) / n
        bar(k, (a + .0015, -d + .024, z0), (b - .0015, -d + .044, z1 - .022), 'x', 5 + i, .002, 2)
    for s in (-1, 1):
        a, b = sorted((s * x, s * (x + .018)))
        bar(k, (a, -d + .024, .30), (b, 0, z1), 'z', 10 + s, .002, 2)
    m = 7
    for i in range(m):
        y = -d + .035 + (d - .05) * i / m
        bar(k, (-x, y, .305), (x, y + .044, .325), 'x', 20 + i, .002)


def basin(k):
    """A round stoneware basin, 420 mm across, that stands on the counter."""
    kit(k)
    thrown(k, 'basin', [(.105, 0), (.120, .006), (.170, .045), (.200, .095), (.208, .130)], k.pale, wobble=.003, seed=61, steps=88, wall=.011)
    lathe('waste', [(0, .0165), (.024, .0165), (.028, .0150), (.029, .0120)], k.brass, steps=36)


def mirror(k):
    """The oak ring round a mirror of 840 mm; the mirror itself is drawn by the app."""
    kit(k)
    R = .42
    wood_uv(lathe('frame', [(R - .001, .004), (R - .001, .024), (R + .002, .027), (R + .016, .027), (R + .019, .024), (R + .019, 0), (R - .001, 0)], k.oak, steps=112, axis='y'), 'x')
    lathe('backing', [(0, .0035), (R, .0035)], k.dark, steps=64, axis='y')


def wall_lamp(k):
    """A paper lamp on an oak board, 330 mm high."""
    kit(k)
    bar(k, (-.045, -.016, -.165), (.045, 0, .165), 'z', 1, .003, 2)
    for z in (-.125, .115):
        bar(k, (-.050, -.108, z), (.050, -.014, z + .010), 'x', round(z * 90), .002)
    r = .044
    prof = []
    for i in range(9):
        for t in (0, .5):
            prof.append((r * (1 + (.03 if t else 0)), -.115 + .23 * (i + t) / 9))
    prof.append((r, .115))
    ob = lathe('paper', prof, k.paper, at=(0, -.061, 0), steps=40)
    flat_uv(ob, .5)


def tub(k, w, d):
    """A deep soaking tub of oak staves with a broad flat rim, 600 mm high, filled with water."""
    kit(k)
    h, t = .60, .038
    X, Y = w / 2, d / 2
    # Staves all round, each a little proud of the joint beside it.
    for s in (-1, 1):
        n = round(w / .115)
        for i in range(n):
            a, b = -X + w * i / n, -X + w * (i + 1) / n
            y0, y1 = sorted((s * Y, s * (Y - t)))
            bar(k, (a + .0008, y0, .025), (b - .0008, y1, h - .02), 'z', 100 + i + 40 * s, .0028, 2)
        n = round((d - 2 * t) / .115)
        for i in range(n):
            a, b = -Y + t + (d - 2 * t) * i / n, -Y + t + (d - 2 * t) * (i + 1) / n
            x0, x1 = sorted((s * X, s * (X - t)))
            bar(k, (x0, a + .0008, .025), (x1, b - .0008, h - .02), 'z', 200 + i + 40 * s, .0028, 2)
    # Rim, floor and the two bearers under it.
    e, r = .014, .072
    for s in (-1, 1):
        y0, y1 = sorted((s * (Y + e), s * (Y + e - r)))
        bar(k, (-X - e, y0, h - .024), (X + e, y1, h), 'x', 300 + s, .004, 3)
        x0, x1 = sorted((s * (X + e), s * (X + e - r)))
        bar(k, (x0, -Y - e + r, h - .024), (x1, Y + e - r, h), 'y', 310 + s, .004, 3)
        bar(k, (s * (X - .22) - .03, -Y + .03, 0), (s * (X - .22) + .03, Y - .03, .03), 'y', 320 + s, .003)
    bar(k, (-X + t, -Y + t, .04), (X - t, Y - t, .07), 'x', 330, 0)
    water = material('water', '#a9bdb6', .03, alpha=.55)
    q, z = .001, h - .115
    add('water', [(-X + t + q, -Y + t + q, z), (X - t - q, -Y + t + q, z), (X - t - q, Y - t - q, z), (-X + t + q, Y - t - q, z)], [(0, 1, 2, 3)], water, smooth=False)


def tub_grand(k):
    tub(k, 1.65, .90)


def tub_spacious(k):
    tub(k, 1.40, .80)


def duckboard(k):
    """An oak duckboard to stand on, 850 × 500 × 40 mm."""
    kit(k)
    w, d = .425, .25
    n = 7
    for i in range(n):
        y = -d + 2 * d * i / n
        bar(k, (-w, y + .006, .020), (w, y + 2 * d / n - .006, .040), 'x', i, .003, 2)
    for x in (-w + .10, 0, w - .10):
        bar(k, (x - .02, -d + .01, 0), (x + .02, d - .01, .020), 'y', 20 + round(x * 9), .002)


def ladder(k):
    """An oak ladder for towels, 480 × 1750 mm, leaning on the wall, with a bath towel over a rung."""
    kit(k)
    w, h, lean = .24, 1.75, .30
    at = lambda z: -.022 - lean * (1 - z / h)
    for s in (-1, 1):
        post('side', (s * w, at(0), 0), (s * w, at(h), h), .0165, .0150, k.oak, s)
    for i in range(5):
        z = .28 + i * .33
        wood_uv(tube('rung', [(-w, at(z), z), (w, at(z), z)], .0115, k.oak, 14), 'x', seed=10 + i)
    z = .28 + 3 * .33
    moved(lambda: bathroom.cloth(k, 'towel', '#e9e2d5', .38, .56, .40, seed=6), dy=at(z) + .075, dz=z - .004)


def folded_towels(k):
    """Three folded towels in a pile, 330 × 230 mm, undyed and brown."""
    kit(k)
    material('towel_2', '#6d594a', .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=.8)
    bathroom.folded_towels(k)


def soap_set(k):
    """A bronze tray with a stoneware soap bottle and a small lidded jar."""
    kit(k)
    material('sage_glaze', '#4a443e', .55)
    bathroom.soap_set(k)


def shower_shelf(k):
    """A bronze shelf with three stoneware bottles."""
    kit(k)
    material('sage_glaze', '#d9d0c0', .6)
    material('amber_glass', '#4a443e', .55)
    bathroom.shower_shelf(k)


def door(k):
    """A sliding oak door, 900 × 2100 mm, hanging from a rail in front of the wall."""
    kit(k)
    w, h = .45, 2.10
    bar(k, (-w - .10, -.070, h + .012), (w + .10, 0, h + .075), 'x', 1, .003, 2)
    n = 7
    for i in range(n):
        a, b = -w + 2 * w * i / n, -w + 2 * w * (i + 1) / n
        bar(k, (a + .001, -.050, .008), (b - .001, -.020, h), 'z', 10 + i, .0028, 2)
    x = w - 2 * w / n / 2
    box('pull', (x - .014, -.0508, .92), (x + .014, -.049, 1.10), k.cord, .0004, 1)


# ------------------------------------------------------- windows, both rooms

def window_screen(k):
    """For a window 1400 × 1120 mm: a rail over it, and one paper screen pushed to the right half."""
    kit(k)
    w, h, d = .70, 1.085, .026
    bar(k, (-.75, -.044, h + .012), (.75, 0, h + .052), 'x', 1, .003, 2)
    x0, x1, side = 0, w, .028
    for x in (x0, x1 - side):
        bar(k, (x, -.010 - d, 0), (x + side, -.010, h), 'z', 5 + round(x * 5), .0025, 2)
    for z0, z1 in ((0, .034), (h - .030, h)):
        bar(k, (x0 + side, -.009 - d, z0), (x1 - side, -.011, z1), 'x', 8 + round(z0 * 5), .0025, 2)
    for i in (1, 2):
        x = x0 + side + (w - 2 * side) * i / 3
        bar(k, (x - .004, -.007 - d, .034), (x + .004, -.020, h - .03), 'z', 10 + i, .0007)
    for j in range(1, 5):
        z = .034 + (h - .064) * j / 5
        bar(k, (x0 + side, -.005 - d, z - .004), (x1 - side, -.020, z + .004), 'x', 20 + j, .0007)
    flat_uv(box('paper', (x0 + side - .003, -.020, .030), (x1 - side + .003, -.0185, h - .026), k.paper, 0), .5)


MODELS = {
    'japandi-bed-queen': bed_queen, 'japandi-bed-king': bed_king, 'japandi-nightstand': nightstand, 'japandi-lantern-small': lantern_small,
    'japandi-wardrobe': wardrobe, 'japandi-bench': bench, 'japandi-stool-low': stool_low,
    'japandi-run-cosy': run_cosy, 'japandi-run-spacious': run_spacious, 'japandi-run-grand': run_grand,
    'japandi-tall-oven': tall_oven, 'japandi-tall-units': tall_units, 'japandi-tall-units-high': tall_units_high,
    'japandi-hob': hob, 'japandi-hood': hood, 'japandi-shelf': shelf, 'japandi-island': island, 'japandi-island-small': island_small, 'japandi-stool': stool,
    'japandi-bowls': bowls, 'japandi-boards': boards, 'japandi-utensils': utensils,
    'japandi-vanity-small': lambda k: vanity(k, .85), 'japandi-vanity': lambda k: vanity(k, 1.30), 'japandi-vanity-double': lambda k: vanity(k, 2.00),
    'japandi-basin': basin, 'japandi-mirror': mirror, 'japandi-wall-lamp': wall_lamp, 'japandi-tub': tub_spacious, 'japandi-tub-grand': tub_grand,
    'japandi-duckboard': duckboard, 'japandi-ladder': ladder, 'japandi-towels': folded_towels, 'japandi-soap': soap_set, 'japandi-shower-shelf': shower_shelf,
    'japandi-door': door, 'japandi-window-screen': window_screen,
}
