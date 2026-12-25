"""The kitchen's pieces, modelled for Ceramica. Run through make.py.

A run of base cabinets starts at x = 0 (its left end, seen from the front) with the
wall at y = 0. Counter top at 900 mm, as in most kitchens.
"""
import math
import random
from shapes import add, bevel, box, clean, lathe, loft, material, soft, tube, wood_uv
from bathroom import smooth

PLINTH, DOOR_TOP, TOP = .10, .852, .90   # heights
FRONT, THICK = .580, .020                # carcass depth, door thickness
GAP = .0019                              # half the gap between two doors


def paints(k):
    k.green = material('green_paint', '#2a4a3d', .42)
    k.stone = material('stone_top', '#efe8db', .22, coat=.2)
    k.black = material('soft_black', '#24221f', .46, metal=.3)
    k.glass = material('black_glass', '#0b0b0c', .05, coat=.5)
    k.steel = material('steel', '#b9b7b1', .32, metal=1)
    return k


def shaker(k, name, x0, x1, z0, z1, mat, rail=.058, sink=.011, y=FRONT):
    """A door or drawer front with a slim frame round a flat panel."""
    x0, x1, z0, z1 = x0 + GAP, x1 - GAP, z0 + GAP, z1 - GAP
    r = min(rail, (z1 - z0) * .28)
    f, b, p = -(y + THICK), -y, -(y + THICK - sink)
    o = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
    i = [(x0 + r, z0 + r), (x1 - r, z0 + r), (x1 - r, z1 - r), (x0 + r, z1 - r)]
    v = [(a, f, c) for a, c in o] + [(a, f, c) for a, c in i] + [(a, p, c) for a, c in i] + [(a, b, c) for a, c in o]
    q = lambda s, t, j: (s + j, s + (j + 1) % 4, t + (j + 1) % 4, t + j)
    faces = [q(0, 4, j) for j in range(4)] + [q(4, 8, j) for j in range(4)] + [(8, 9, 10, 11), (15, 14, 13, 12)] + [q(12, 0, j) for j in range(4)]
    return bevel(clean(add(name, v, faces, mat)), .0026, 3, 30)  # soft edges catch the light and show the frame


def bar(k, a, b, y=FRONT + THICK, out=.030, r=.0052):
    """A brass bar handle from a to b, each (x, z)."""
    (xa, za), (xb, zb) = a, b
    d = math.hypot(xb - xa, zb - za)
    ux, uz = (xb - xa) / d, (zb - za) / d
    tube('bar', [(xa, -(y + out), za), (xb, -(y + out), zb)], r, k.brass, 16)
    for t in (.025, d - .025):
        tube('post', [(xa + ux * t, -y + .001, za + uz * t), (xa + ux * t, -(y + out), za + uz * t)], r * .8, k.brass, 12)


def carcass(k, x0, x1, top=DOOR_TOP + .008):
    box('plinth', (x0, -FRONT + .045, 0), (x1, -.02, PLINTH), k.black, 0)
    box('inside', (x0, -FRONT, PLINTH), (x1, -.01, top), material('green_edge', '#1d3d30', .6), 0)


def unit(k, kind, x0, x1, z1=DOOR_TOP):
    w = x1 - x0
    if kind == 'drawers':
        hs = [.17, .275, z1 - PLINTH - .445]
        z = z1
        for j, h in enumerate(hs):
            shaker(k, f'drawer{x0:.2f}{j}', x0, x1, z - h, z, k.green, rail=.05)
            c, l = (x0 + x1) / 2, min(.32, w * .5)
            bar(k, (c - l / 2, z - (.5 if j == 0 else .28) * h), (c + l / 2, z - (.5 if j == 0 else .28) * h))
            z -= h
    elif kind == 'door':
        shaker(k, f'door{x0:.2f}', x0, x1, PLINTH, z1, k.green)
        bar(k, (x1 - .035, z1 - .06), (x1 - .035, z1 - .22))
    elif kind == 'pair':
        m = (x0 + x1) / 2
        shaker(k, f'doorl{x0:.2f}', x0, m, PLINTH, z1, k.green)
        shaker(k, f'doorr{x0:.2f}', m, x1, PLINTH, z1, k.green)
        bar(k, (m - .035, z1 - .06), (m - .035, z1 - .22))
        bar(k, (m + .035, z1 - .06), (m + .035, z1 - .22))
    elif kind == 'blank':
        box('blank', (x0 + GAP, -(FRONT + THICK - .002), PLINTH + GAP), (x1 - GAP, -FRONT, z1 - GAP), k.green, .001)


def run(k, units):
    """A run of cabinets that starts in a corner, under one counter: (kind, where it ends) for each, from 0.56 m."""
    paints(k)
    L = units[-1][1]
    carcass(k, 0, L)
    x = .56
    for kind, end in units:
        unit(k, kind, x, end)
        x = end
    box('counter', (0, -.630, TOP - .036), (L, 0, TOP), k.stone, .003, 3)


def run_back(k):
    """Back wall, 2800 mm: a corner, a door, three drawers under the hob, two doors."""
    run(k, [('blank', .66), ('door', 1.07), ('drawers', 1.97), ('pair', 2.80)])


def run_back_cosy(k):
    """2300 mm: a corner, drawers under the hob, two doors."""
    run(k, [('blank', .66), ('drawers', 1.46), ('pair', 2.30)])


def run_back_grand(k):
    """4400 mm: a corner, a door, two doors, drawers under the hob, two doors, drawers."""
    run(k, [('blank', .66), ('door', 1.10), ('pair', 1.95), ('drawers', 2.85), ('pair', 3.62), ('drawers', 4.40)])


SINK = (.60, 1.40)


def run_sink(k):
    """Under the window, 2200 mm: drawers, a Belfast sink over two doors, a door, and the corner."""
    paints(k)
    L = 2.20
    a, b = SINK
    carcass(k, 0, a - .02)
    carcass(k, a - .02, b + .02, .63)
    carcass(k, b + .02, L)
    box('end', (-.019, -(FRONT + THICK), 0), (0, 0, DOOR_TOP + .008), k.green, .0015)
    unit(k, 'drawers', 0, a - .01)
    unit(k, 'pair', a - .01, b + .01, z1=.640)
    unit(k, 'door', b + .01, 1.90)
    unit(k, 'blank', 1.90, L - .02)
    # The counter, with the sink let into its front.
    C = L - .03
    box('counter_l', (-.024, -.630, TOP - .036), (a - .002, 0, TOP), k.stone, .003, 3)
    box('counter_r', (b + .002, -.630, TOP - .036), (C, 0, TOP), k.stone, .003, 3)
    box('counter_b', (a - .004, -.160, TOP - .036), (b + .004, 0, TOP), k.stone, .003, 3)
    # The sink: a thick white ceramic box, open at the top, a little proud of the doors.
    x0, x1, y0, y1, z0, z1, t = a, b, -.645, -.158, .648, .893, .024

    def rect(x0, x1, y0, y1, z, r, n=7):
        pts = []
        for cx, cy, s in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 1), (x0 + r, y0 + r, 2), (x1 - r, y0 + r, 3)):
            for i in range(n):
                an = math.pi / 2 * (s + i / (n - 1))
                pts.append((cx + r * math.cos(an), cy + r * math.sin(an), z))
        return pts
    f = .007
    rows = [rect(x0 + .03, x1 - .03, y0 + .03, y1 - .03, z0, .01), rect(x0 + f, x1 - f, y0 + f, y1 - f, z0, .014), rect(x0 + f * .3, x1 - f * .3, y0 + f * .3, y1 - f * .3, z0 + f * .3, .014),
            rect(x0, x1, y0, y1, z0 + f, .014), rect(x0, x1, y0, y1, z1 - f, .014), rect(x0 + f * .3, x1 - f * .3, y0 + f * .3, y1 - f * .3, z1 - f * .3, .014), rect(x0 + f, x1 - f, y0 + f, y1 - f, z1, .014),
            rect(x0 + t - f, x1 - t + f, y0 + t - f, y1 - t + f, z1, .03), rect(x0 + t - f * .3, x1 - t + f * .3, y0 + t - f * .3, y1 - t + f * .3, z1 - f * .3, .034),
            rect(x0 + t, x1 - t, y0 + t, y1 - t, z1 - f, .036)]
    for d, s in ((.05, .001), (.12, .003), (.175, .007), (.200, .016), (.212, .032), (.216, .06), (.2175, .11), (.219, .17)):
        rows.append(rect(x0 + t + s, x1 - t - s, y0 + t + s, y1 - t - s, z1 - d, .036 + s * .4))
    loft('sink', rows, k.ceramic, sharp=60)
    lathe('waste', [(0, .003), (.040, .003), (.044, .001), (.044, -.002)], k.brass, at=((x0 + x1) / 2, (y0 + y1) / 2, z1 - .219), steps=48)


def kitchen_tap(k):
    """A tall swan-neck mixer in brushed brass, 390 mm high."""
    lathe('base', [(0, 0), (.028, 0), (.028, .005), (.0265, .0065), (.0190, .007), (.0190, .095), (.0165, .099), (.0130, .101), (0, .101)], k.brass, steps=48)
    n = 22
    pts = [(0, 0, .09), (0, 0, .20)] + [(0, -.105 + .105 * math.cos(math.pi * i / n), .28 + .105 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(0, -.210, .225)]
    tube('neck', pts, .0118, k.brass, 26)
    lathe('head', [(0, 0), (.0150, 0), (.0160, .002), (.0160, .050), (.0135, .056), (0, .056)], k.brass, at=(0, -.210, .178), steps=40)
    lathe('hub', [(0, 0), (.0135, 0), (.0135, .030), (.0125, .0312), (0, .0312)], k.brass, at=(.0165, 0, .060), steps=36, axis='x')
    tube('lever', [(.0385, 0, .060), (.0440, -.018, .135)], [.0050, .0042], k.brass, 16)


def hob(k):
    """A gas hob on black glass, 750 × 510 mm, four burners with cast supports."""
    paints(k)
    iron = material('cast_iron', '#1a1917', .62)
    box('glass', (-.375, -.255, 0), (.375, .255, .008), k.glass, .0025, 3)
    box('trim', (-.377, -.257, 0), (.377, .257, .0045), k.brass, .001)
    z = .008
    for cx, cy, r in ((-.215, .115, .038), (.215, .115, .046), (-.215, -.085, .046), (.215, -.085, .034)):
        lathe('ring', [(r + .020, 0), (r + .020, .004), (r + .014, .006), (r + .004, .007), (r + .002, .014), (r - .003, .016), (0, .016)], k.brass, at=(cx, cy, z), steps=56)
        lathe('cap', [(r - .004, .016), (r - .002, .018), (r - .002, .024), (r - .006, .0265), (0, .0270)], iron, at=(cx, cy, z), steps=56)
        for a in range(4):  # supports: a frame with four fingers
            an = math.pi / 2 * a + math.pi / 4
            c, s = math.cos(an), math.sin(an)
            tube('finger', soft([(cx + c * .118, cy + s * .118, z), (cx + c * .118, cy + s * .118, z + .040), (cx + c * .026, cy + s * .026, z + .040)], .012, 4), .0048, iron, 10)
        tube('frame', [(cx + .118 * math.cos(2 * math.pi * i / 40 + .0), cy + .118 * math.sin(2 * math.pi * i / 40), z + .0045) for i in range(41)], .0042, iron, 10, caps=False)
    for i in range(4):
        x = -.135 + i * .09
        lathe('knob', [(0, .022), (.0140, .022), (.0160, .0205), (.0170, .004), (.0195, .003), (.0195, 0)], k.brass, at=(x, -.215, z), steps=40)
        box('pointer', (x - .0011, -.215 + .003, z + .0218), (x + .0011, -.215 + .013, z + .0225), iron, 0)


def hood(k):
    """A chimney hood, 900 mm wide: a brass-edged canopy under a sloping cover, then the duct to 1.15 m above."""
    paints(k)
    z1 = 1.18
    box('edge', (-.45, -.50, 0), (.45, 0, .045), k.brass, .003, 3)

    def rect(w, d, z, r=.012, n=5):
        x0, x1, y0, y1 = -w / 2, w / 2, -d, 0
        pts = []
        for cx, cy, s, rr in ((x1, y1, 0, .001), (x0, y1, 1, .001), (x0, y0, 2, r), (x1, y0, 3, r)):
            sx, sy = (1 if s in (0, 3) else -1), (1 if s in (0, 1) else -1)
            for i in range(n):
                an = math.pi / 2 * (s + i / (n - 1))
                pts.append((cx - sx * rr + rr * math.cos(an), cy - sy * rr + rr * math.sin(an), z))
        return pts
    rows = [rect(.885, .492, .045), rect(.885, .492, .062)]
    for i in range(1, 15):  # a gentle curve from the canopy into the duct
        t = i / 14
        e = 1 - (1 - t) ** 2.1
        rows.append(rect(.885 + (.30 - .885) * e, .492 + (.29 - .492) * e, .062 + .30 * t))
    rows.append(rect(.30, .29, z1))
    loft('cover', rows, k.black, sharp=35)
    lathe('knob', [(0, .016), (.011, .016), (.012, .015), (.012, 0)], k.dark, at=(.36, -.50, .0225), steps=24, axis='y')
    # Filters underneath.
    box('filter', (-.40, -.46, -.002), (.40, -.04, .004), k.steel, .001)


def shelf(k):
    """A teak shelf, 750 × 240 × 32 mm, on two brass brackets."""
    wood_uv(box('plank', (-.375, -.240, 0), (.375, -.002, .032), k.teak, .0025, 3), 'x')
    for x in (-.27, .27):
        box('up', (x - .010, -.006, -.125), (x + .010, 0, .000), k.brass, .001)
        box('under', (x - .010, -.215, -.006), (x + .010, 0, 0), k.brass, .001)
        tube('brace', [(x, -.004, -.112), (x, -.185, -.006)], .0045, k.brass, 12)


def tall_units(k, fridge=True, H=2.695):
    """Two teak tall units to the ceiling, 1200 mm together: a built-in oven, and a fridge behind doors."""
    paints(k)
    D, w = .600, .60
    W = 2 * w if fridge else w
    box('plinth', (0, -D + .06, 0), (W, -.02, PLINTH), k.black, 0)
    box('core', (.004, -D + .004, PLINTH), (W - .004, 0, H), k.dark, 0)
    wood_uv(box('side', (-.0, -D - .018, 0), (.018, 0, H), k.teak, .0015), 'z', seed=4)

    def panel(name, x0, x1, z0, z1, seed):
        wood_uv(box(name, (x0 + GAP, -D - .020, z0 + GAP), (x1 - GAP, -D, z1 - GAP), k.teak, .0018, 2), 'z', seed=seed)
    # Left: a drawer, the oven, a door, a top door.
    a, b = .018, w
    panel('low', a, b, PLINTH, .62, 1)
    panel('up', a, b, 1.24, 2.20, 1)
    panel('top', a, b, 2.20, H, 1)
    oz0, oz1 = .622, 1.238
    box('oven_frame', (a + .003, -D - .016, oz0), (b - .003, -D + .01, oz1), k.black, .002)
    box('oven_glass', (a + .014, -D - .024, oz0 + .012), (b - .014, -D - .014, oz1 - .118), k.glass, .004, 3)
    box('oven_panel', (a + .014, -D - .024, oz1 - .108), (b - .014, -D - .014, oz1 - .012), k.glass, .004, 3)
    bar(k, (a + .05, oz1 - .150), (b - .05, oz1 - .150), y=D + .024, out=.038, r=.0075)
    for x in (a + .09, b - .09):
        lathe('dial', [(0, .020), (.018, .020), (.020, .018), (.020, 0)], k.brass, at=(x, -D - .024, oz1 - .060), steps=40, axis='y')
    display = material('display', '#101010', .2, emit='#ffcf8a', emit_strength=.55)
    for i, x in enumerate((-.036, -.018, .010, .028)):  # the clock
        box(f'digit{i}', ((a + b) / 2 + x, -D - .0246, oz1 - .072), ((a + b) / 2 + x + .010, -D - .0238, oz1 - .050), display, 0)
    bar(k, (w - .045, 1.30), (w - .045, 1.62), y=D + .020, out=.038, r=.0075)
    bar(k, (.018 + .17, .555), (w - .17, .555), y=D + .020, out=.038, r=.0065)
    if not fridge:
        return
    # Right: the fridge and freezer behind two doors, and a top door.
    a, b = w, 2 * w
    panel('freezer', a, b, PLINTH, .86, 2)
    panel('fridge', a, b, .86, 2.20, 2)
    panel('top2', a, b, 2.20, H, 2)
    bar(k, (a + .045, .92), (a + .045, 1.52), y=D + .020, out=.038, r=.0075)
    bar(k, (a + .045, .80), (a + .045, .42), y=D + .020, out=.038, r=.0075)


def tall_oven(k):
    """Just the oven's tall unit, 600 mm wide, for a small kitchen."""
    tall_units(k, fridge=False)


def tall_units_high(k):
    """The two tall units for a 2.95 m ceiling."""
    tall_units(k, H=2.945)


def island(k):
    """An island, 2300 × 950 mm: a stone top that folds down both ends, drawers on the cook's side (+y), room for knees on yours."""
    paints(k)
    W, T = 2.30, .040
    y0, y1 = -.475, .475
    box('top', (-W / 2, y0, TOP - T), (W / 2, y1, TOP), k.stone, .003, 3)
    for s in (-1, 1):
        a, b = sorted((s * W / 2, s * (W / 2 - T)))
        box('leg', (a, y0, 0), (b, y1, TOP - T + .002), k.stone, .003, 3)
    X = W / 2 - T
    box('plinth', (-X, -.10, 0), (X, y1 - .05, PLINTH), k.black, 0)
    box('body', (-X, -.150, PLINTH), (X, y1 - .025, TOP - T), k.green, .0015)
    # Panels on your side, drawers on the other.
    n = 4
    for i in range(n):
        shaker(k, f'panel{i}', -X + 2 * X * i / n, -X + 2 * X * (i + 1) / n, PLINTH, TOP - T - .004, k.green, y=.150)
    before = set(o.name for o in _objects())
    m = 3
    for i in range(m):
        unit(k, 'drawers', -X + 2 * X * i / m, -X + 2 * X * (i + 1) / m)
    for o in _objects():  # turned round to face the hob
        if o.name not in before:
            for v in o.data.vertices:
                v.co.x, v.co.y = -v.co.x, -v.co.y - (FRONT + THICK) + y1 - .004


def _objects():
    import bpy
    return list(bpy.context.scene.collection.objects)


def bar_stool(k):
    """A counter stool, 660 mm high: a round wool seat on teak legs, with a brass ring for the feet."""
    wool = material('caramel_wool', '#a56a3a', .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=1.0)
    seat = lathe('seat', [(0, .660)] + [(.175 * math.sin(a) ** .55 if a < 1.57 else .150 + .025 * math.sin(a) ** .55, .622 + .038 * math.cos(a)) for a in [.12 + (math.pi - .30) * i / 20 for i in range(21)]] + [(0, .586)], wool, steps=72)
    from shapes import flat_uv
    flat_uv(seat, .085)
    wood_uv(lathe('under', [(0, .588), (.140, .588), (.143, .584), (.143, .566), (.140, .562), (0, .562)], k.teak, steps=56), 'x')
    for i in range(4):
        a = math.pi / 4 + math.pi / 2 * i
        c, s = math.cos(a), math.sin(a)
        wood_uv(tube('leg', [(c * .205, s * .205, 0), (c * .110, s * .110, .570)], [.0125, .0165], k.teak, 20), 'z', seed=i)
    r = .205 - .095 * .215 / .57 + .012
    tube('ring', [(r * math.cos(2 * math.pi * i / 64), r * math.sin(2 * math.pi * i / 64), .215) for i in range(65)], .0068, k.brass, 14, caps=False)


def pendant(k):
    """A lamp that hangs 1050 mm from the ceiling (z = 0): a sage enamel dome, brass inside, round an opal bulb."""
    enamel = material('sage_enamel', '#4d6a59', .16, coat=.6)
    opal = material('opal_glass', '#fff6e8', .25, emit='#ffdfb0', emit_strength=1.0)
    lathe('rose', [(0, -.026), (.050, -.026), (.056, -.022), (.058, 0), (0, 0)], k.brass, steps=48)
    tube('cord', [(0, 0, -.020), (0, 0, -.80)], .0035, k.black if hasattr(k, 'black') else k.dark, 10)
    lathe('cap', [(0, -.795), (.012, -.795), (.016, -.800), (.022, -.835), (.030, -.862), (.030, -.872), (0, -.872)], k.brass, steps=40)
    dome = smooth([(.028, -.868), (.066, -.876), (.108, -.900), (.144, -.942), (.164, -.992), (.172, -1.045)], 5)
    lathe('dome', [tuple(q) for q in dome] + [(.174, -1.050), (.1722, -1.0515)], enamel, steps=88)
    lathe('inside', [(.1722, -1.0515), (.1700, -1.050)] + [(q[0] - .0022, q[1] - .0022) for q in dome[::-1]], k.brass, steps=88)
    r = .046
    lathe('bulb', [(0, -.900)] + [(max(.018, r * math.sin(a)), -.985 + r * math.cos(a)) for a in [.40 + (math.pi - .40) * i / 24 for i in range(24)]] + [(0, -.985 - r)], opal, steps=48)


def spice_jars(k):
    """Five glass jars of spices with brass lids, 480 mm in a row."""
    glass = material('jar_glass', '#f4fbf8', .03, alpha=.10)
    spices = [('turmeric', '#d8981d'), ('chilli', '#a92a12'), ('cumin', '#7d5a33'), ('coriander', '#a98f57'), ('mustard', '#2f2118')]
    for i, (name, colour) in enumerate(spices):
        x, r, h = -.2 + i * .1, .036, .104 + (.018 if i % 2 else 0)
        fill = material(name, colour, .95)
        level = h * (.80 - .09 * ((i * 7) % 4) / 3)
        lathe(f'fill_{name}', [(0, .004), (r - .004, .004), (r - .0032, .007), (r - .0032, level), (r * .5, level + .004), (0, level + .005)], fill, at=(x, -.12, 0), steps=36)
        lathe('jar', [(0, .0005), (r - .003, .0005), (r, .0035), (r, h - .012), (r - .006, h - .002), (r - .006, h + .004)], glass, at=(x, -.12, 0), steps=44)
        lathe('lid', [(0, h + .018), (r - .004, h + .018), (r - .002, h + .016), (r - .002, h), (r - .004, h - .001), (0, h - .001)], k.brass, at=(x, -.12, 0), steps=44)


def crockery(k):
    """A pile of plates and three nested bowls."""
    cream = material('stoneware', '#ece4d3', .28, coat=.25)
    sage = material('sage_glaze', '#5d7a69', .18, coat=.4)
    for i in range(6):
        z = i * .0105
        lathe('plate', [(0, z + .003), (.070, z + .003), (.078, z), (.084, z), (.112, z + .013), (.1185, z + .0165), (.1195, z + .0185), (.1175, z + .0190), (.110, z + .0165), (.080, z + .0065), (0, z + .0060)], cream if i % 3 else sage, at=(-.14, -.125, 0), steps=72)
    for i in range(3):
        z = i * .021
        lathe('bowl', [(0, z + .004), (.032, z + .004), (.034, z), (.040, z), (.041, z + .005), (.062, z + .024), (.074, z + .050), (.0775, z + .066), (.0765, z + .0675), (.0745, z + .066), (.071, z + .051), (.059, z + .027), (.036, z + .010), (0, z + .008)], sage if i % 2 else cream, at=(.10, -.125, 0), steps=72)


def boards(k):
    """Two teak chopping boards leaning on the wall."""
    for w, h, t, x, lean, seed in ((.26, .40, .020, -.05, .070, 1), (.20, .30, .018, .06, .105, 2)):
        n = 10
        r = .045
        pts = []
        for cx, cz, s in ((w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 1), (-w / 2 + r, r, 2), (w / 2 - r, r, 3)):
            pts += [(cx + r * math.cos(math.pi / 2 * (s + i / n)), cz + r * math.sin(math.pi / 2 * (s + i / n))) for i in range(n + 1)]
        ring = lambda y, sh: [(px * (1 - sh / (w / 2)), y, h / 2 + (pz - h / 2) * (1 - sh / (h / 2))) for px, pz in pts]
        ob = loft(f'board{seed}', [ring(0, .003), ring(-.003, 0), ring(-t + .003, 0), ring(-t, .003)], k.teak, sharp=40)
        wood_uv(ob, 'z', seed=seed)
        # Lean it back: the top touches the wall (or the board behind).
        a = math.atan2(lean, h)
        for v in ob.data.vertices:
            y, z = v.co.y, v.co.z
            v.co.y = y * math.cos(a) + z * math.sin(a) - lean - .004 * seed
            v.co.z = z * math.cos(a) - y * math.sin(a) - 0
            v.co.x += x


def utensils(k):
    """A stoneware crock with wooden spoons and a brass ladle."""
    cream = material('stoneware', '#ece4d3', .28, coat=.25)
    lathe('crock', [(0, 0), (.050, 0), (.055, .004), (.0575, .06), (.0565, .140), (.0580, .150), (.0565, .153), (.0535, .150), (.0525, .06), (.0500, .012), (0, .010)], cream, steps=64)
    rng = random.Random(4)
    for i in range(5):
        an = i * 1.256 + .4
        fx, fy = .022 * math.cos(an), .022 * math.sin(an)
        tx, ty = .062 * math.cos(an) + rng.uniform(-.01, .01), .055 * math.sin(an)
        h = .27 + rng.uniform(-.02, .035)
        p = lambda t: (fx + (tx - fx) * t, fy + (ty - fy) * t, .015 + (h - .015) * t)
        if i == 3:
            tube('ladle', [p(0), p(.5), p(1)], .0036, k.brass, 12)
            x, y, z = p(1)
            lathe('cup', [(0, -.026), (.018, -.022), (.029, -.010), (.032, .004), (.0305, .004), (.0275, -.009), (.017, -.020), (0, -.024)], k.brass, at=(x, y, z + .02), steps=36)
        else:
            ob = tube(f'handle{i}', [p(0), p(.4), p(.82)], [.0052, .0045, .0055], k.teak, 14)
            wood_uv(ob, 'z', .3, seed=i)
            x, y, z = p(.93)
            rows = []
            for j in range(13):
                t = j / 12
                w = .024 * math.sin(math.pi * min(1, .08 + t * .92)) ** .6 * (1 if i % 2 else 1.15) + .0012
                zz = z - .034 + .080 * t
                rows.append([(x + w * math.cos(2 * math.pi * q / 20) * math.cos(an + 1.57) + .0042 * math.sin(2 * math.pi * q / 20) * math.cos(an),
                              y + w * math.cos(2 * math.pi * q / 20) * math.sin(an + 1.57) + .0042 * math.sin(2 * math.pi * q / 20) * math.sin(an), zz) for q in range(20)])
            wood_uv(loft(f'spoon{i}', rows, k.teak, sharp=70), 'z', .3, seed=i)


def fruit_bowl(k):
    """A wide stoneware bowl of lemons and oranges."""
    cream = material('stoneware', '#ece4d3', .28, coat=.25)
    lathe('bowl', [(0, .006), (.050, .006), (.053, 0), (.060, 0), (.062, .008), (.105, .030), (.138, .062), (.146, .078), (.1445, .0800), (.1415, .078), (.133, .064), (.102, .035), (.055, .014), (0, .012)], cream, steps=80)
    lemon, orange, stalk = material('lemon', '#e3b51f', .42), material('orange', '#d9731a', .48), material('stalk', '#4d5a2c', .8)
    rng = random.Random(8)
    spots = [(.055, 0, .054, 'o'), (-.045, .050, .050, 'l'), (-.045, -.055, .056, 'o'), (.030, -.078, .062, 'l'), (.030, .078, .066, 'o'), (-.092, 0, .068, 'l'), (-.005, 0, .102, 'o'), (.052, .035, .110, 'l'), (-.045, .010, .114, 'l')]
    for i, (x, y, z, kind) in enumerate(spots):
        r = .037 if kind == 'o' else .029
        prof = []
        for j in range(19):
            a = math.pi * j / 18
            rr = r * math.sin(a)
            h = -r * math.cos(a) * (1 if kind == 'o' else 1.18)
            if kind == 'l' and j > 15:
                h += (j - 15) * .0018  # the lemon's nose
            prof.append((max(rr, 0), h))
        ob = lathe(f'fruit{i}', prof, lemon if kind == 'l' else orange, steps=36)
        a, b = rng.uniform(-1.2, 1.2), rng.uniform(0, 6.28)
        if kind == 'o':
            st = lathe(f'stalk{i}', [(0, r + .001), (.0030, r + .001), (.0036, r - .0015), (0, r - .003)], stalk, steps=10)
        for obj in [ob] + ([st] if kind == 'o' else []):
            for v in obj.data.vertices:
                X, Y, Z = v.co
                if kind == 'l':  # lemons lie on their side
                    Y, Z = Y * math.cos(1.45) - Z * math.sin(1.45), Y * math.sin(1.45) + Z * math.cos(1.45)
                Y, Z = Y * math.cos(a * .5) - Z * math.sin(a * .5), Y * math.sin(a * .5) + Z * math.cos(a * .5)
                X, Y = X * math.cos(b) - Y * math.sin(b), X * math.sin(b) + Y * math.cos(b)
                v.co = (X + x, Y + y, Z + z)


def kettle(k):
    """A sage enamel kettle with a teak grip."""
    enamel = material('sage_enamel', '#6d8a78', .14, coat=.6)
    curve = smooth([(.094, .003), (.0995, .016), (.1012, .034), (.0985, .056), (.0905, .080), (.077, .101), (.060, .1155), (.046, .122)], 4)
    lathe('body', [(0, 0), (.088, 0)] + [tuple(p) for p in curve] + [(0, .122)], enamel, steps=80)
    lathe('lid', [(0, .1215), (.0445, .1215), (.0455, .124), (.040, .131), (.022, .137), (.009, .139), (.0075, .146), (.0125, .152), (.0125, .158), (.009, .162), (0, .163)], enamel, steps=64)
    lathe('band', [(.0995, .006), (.0965, .001), (.0995, .012)], k.brass, steps=64)
    path = smooth([(.078, 0, .050, .027), (.105, 0, .064, .0190), (.126, 0, .086, .0145), (.141, 0, .112, .0120), (.153, 0, .134, .0112)], 5)
    tube('spout', [p[:3] for p in path], [p[3] for p in path], enamel, 28)
    arc = [(-.074 + .148 * i / 24, 0, .112 + .108 * math.sin(math.pi * i / 24) ** .75) for i in range(25)]
    tube('handle', arc, .0040, k.brass, 14)
    wood_uv(tube('grip', arc[8:17], [.0085, .0098, .0104, .0106, .0106, .0106, .0104, .0098, .0085], k.teak, 20), 'x', .3)


MODELS = {
    'run-back': run_back, 'run-sink': run_sink, 'kitchen-tap': kitchen_tap, 'hob': hob, 'hood': hood, 'kitchen-shelf': shelf,
    'tall-units': tall_units, 'spice-jars': spice_jars, 'crockery': crockery, 'chopping-boards': boards, 'utensils': utensils,
    'fruit-bowl': fruit_bowl, 'kettle': kettle,
    'run-back-cosy': run_back_cosy, 'run-back-grand': run_back_grand, 'tall-oven': tall_oven, 'tall-units-high': tall_units_high,
    'island': island, 'bar-stool': bar_stool, 'pendant': pendant,
}
