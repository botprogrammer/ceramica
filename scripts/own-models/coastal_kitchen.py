"""Coastal, the kitchen's pieces. Built by coastal.py.

A run of cabinets starts at x = 0 (its left end, seen from the front) with the wall
at y = 0. Counter top at 900 mm. The hob, taps, ovens and small things share their
shapes with Warm Modern (kitchen.py), in pale wood, nickel, white and soft blue.
"""
import math
import kitchen
from shapes import add, apply, box, lathe, loft, material, wood_uv
from kitchen import DOOR_TOP, FRONT, PLINTH, THICK, TOP, _objects, unit
from coastal import TAU, binding, pole, ring_pts, round_top


def paints(k):
    """The names kitchen.py uses for its colours, in this design's own colours."""
    k.green, k.stone_top = k.sea, k.stone
    k.edge = material('sea_edge', '#6f8794', .6)
    k.foot = material('plinth', '#8b9aa3', .7)
    return k


def repaint(old, new, colour):
    """Gives a colour borrowed from another design this design's own name and colour."""
    import bpy
    m = bpy.data.materials.get(old)
    if m:
        m.name = new
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = [(int(colour[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [1]


def rounded(x0, x1, y0, y1, z, r, n=7):
    pts = []
    for cx, cy, s in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 1), (x0 + r, y0 + r, 2), (x1 - r, y0 + r, 3)):
        for i in range(n):
            a = math.pi / 2 * (s + i / (n - 1))
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    return pts


def run(k, L, units, sink=None, ends=(False, False)):
    """Cabinets under one white counter, L long. `units`: (kind, from, to). `sink`: from and to of a
    white sink set under the counter. `ends`: does the left, the right end show?"""
    paints(k)
    box('plinth', (0, -FRONT + .045, 0), (L, -.02, PLINTH), k.foot, 0)
    spans = [(0, L, DOOR_TOP + .008)] if not sink else [(0, sink[0] - .03, DOOR_TOP + .008), (sink[0] - .03, sink[1] + .03, .63), (sink[1] + .03, L, DOOR_TOP + .008)]
    for a, b, top in spans:
        box('inside', (a, -FRONT, PLINTH), (b, -.01, top), k.edge, 0)
    if sink:  # behind the doors, in front of the sink
        box('inside', (sink[0] - .03, -FRONT, .62), (sink[1] + .03, -FRONT + .012, DOOR_TOP + .008), k.edge, 0)
    for kind, a, b in units:
        unit(k, kind, a, b)
    for show, x0, x1 in ((ends[0], -.019, 0), (ends[1], L, L + .019)):
        if show:
            box('end', (x0, -(FRONT + THICK), 0), (x1, 0, DOOR_TOP + .008), k.sea, .0015)
    c0, c1 = (-.026 if ends[0] else 0), (L + .026 if ends[1] else L)
    Z0, F = TOP - .040, -.635
    if not sink:
        box('counter', (c0, F, Z0), (c1, 0, TOP), k.stone, .005, 4)
        return
    a, b, y0, y1 = sink[0], sink[1], -.535, -.135
    # One slab with a hole: outside edge, hole's edge, both softly rounded.
    out = [rounded(c0, c1, F, 0, z, .003) for z in (Z0, TOP)]
    n = len(out[0])
    hole = [rounded(a, b, y0, y1, z, .05) for z in (Z0, TOP)]
    v = out[0] + out[1] + hole[0] + hole[1]
    f = []
    for i in range(n):
        j = (i + 1) % n
        f += [(i, j, n + j, n + i), (n + i, n + j, 3 * n + j, 3 * n + i), (3 * n + i, 3 * n + j, 2 * n + j, 2 * n + i), (j, i, 2 * n + i, 2 * n + j)]
    ob = add('counter', v, f, k.stone)
    m = ob.modifiers.new('soft', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit, m.harden_normals = .004, 3, 'ANGLE', math.radians(50), True
    apply(ob)
    # The sink itself, seen from above.
    e = .006
    rows = [rounded(a - e, b + e, y0 - e, y1 + e, Z0 - .001, .055)]
    for d, s in ((.02, -.004), (.10, .002), (.150, .008), (.168, .020), (.176, .038), (.178, .08)):
        rows.append(rounded(a + s, b - s, y0 + s, y1 - s, Z0 - d, .05))
    ob = loft('sink', rows, k.ceramic, cap_start=False, sharp=60)
    for p in ob.data.polygons:
        p.flip()
    lathe('waste', [(0, .003), (.040, .003), (.044, .001), (.044, -.002)], k.nickel, at=((a + b) / 2, (y0 + y1) / 2, Z0 - .177), steps=48)


def run_straight(k):
    """3340 mm on one wall: drawers, the sink, a door, drawers under the hob, two doors."""
    run(k, 3.34, [('drawers', 0, .55), ('pair', .55, 1.40), ('door', 1.40, 1.85), ('drawers', 1.85, 2.70), ('pair', 2.70, 3.34)], sink=(.64, 1.31), ends=(False, True))


def run_window(k):
    """2900 mm under a window, wall to wall, with its corner on the right: drawers, the sink, a door."""
    run(k, 2.90, [('drawers', 0, .62), ('pair', .62, 1.47), ('door', 1.47, 2.24), ('blank', 2.24, 2.34)], sink=(.71, 1.38))


def run_hob(k):
    """1900 mm, from a corner on its left: drawers under the hob, a door."""
    run(k, 1.90, [('blank', .56, .66), ('drawers', .66, 1.50), ('door', 1.50, 1.90)])


def hood(k, H):
    """A chimney hood of white plaster, 1000 mm wide, on a lintel of pale wood. H is up to the ceiling."""
    plaster = material('plaster', '#f4f3f0', .93)
    wood_uv(box('lintel', (-.52, -.50, 0), (.52, 0, .085), k.pale, .016, 4), 'x')
    rows = [rounded(-.50, .50, -.475, 0, .080, .05)]
    for i in range(1, 19):
        t = i / 18
        e = 1 - (1 - t) ** 2.4
        w, d = .50 + (.31 - .50) * e, .475 + (.34 - .475) * e
        rows.append(rounded(-w, w, -d, 0, .080 + (H - .080) * t ** 1.25, .05 + .02 * e))
    loft('plaster', rows, plaster, cap_start=False, cap_end=False, sharp=60)
    box('filter', (-.40, -.44, -.003), (.40, -.05, .004), material('steel', '#b9b7b1', .32, metal=1), .001)


def tall(k, fridge):
    """Tall units of pale wood, 2400 mm high: an oven, and beside it a fridge behind doors."""
    kitchen.tall_units(k, fridge=fridge, H=2.40)
    W = 1.2 if fridge else .6
    wood_uv(box('side_r', (W, -.618, 0), (W + .018, 0, 2.40), k.pale, .0015), 'z', seed=9)


def shelf(k):
    """A thick floating shelf of pale wood, 750 × 230 × 42 mm."""
    wood_uv(box('plank', (-.375, -.230, 0), (.375, 0, .042), k.pale, .010, 4), 'x')


def island(k):
    """An island, 2200 × 950 mm, for three stools: a white top, soft blue boards on your side, drawers on the cook's (+y)."""
    paints(k)
    W, y0, y1 = 2.20, -.475, .475
    box('top', (-W / 2, y0, TOP - .050), (W / 2, y1, TOP), k.stone, .010, 4)
    X, F = W / 2 - .06, -.190
    box('plinth', (-X + .02, F + .04, 0), (X - .02, y1 - .07, PLINTH), k.foot, 0)
    box('body', (-X, F + .010, PLINTH), (X, y1 - .045, TOP - .050), k.edge, 0)
    n = 22  # upright boards
    for i in range(n):
        a = -X + 2 * X * i / n
        box('board', (a + .0012, F, PLINTH), (a + 2 * X / n - .0012, F + .016, TOP - .050), k.sea, .003, 2)
    for s in (-1, 1):
        a, b = sorted((s * X, s * (X + .018)))
        box('end', (a, F, 0 + PLINTH), (b, y1 - .025, TOP - .050), k.sea, .003, 2)
        for y in (y0 + .055,):  # two turned legs carry the top where the knees go
            wood_uv(lathe('leg', [(0, 0), (.028, 0), (.032, .005), (.042, .30), (.042, TOP - .050), (0, TOP - .050)], k.pale, at=(s * (W / 2 - .075), y, 0), steps=32), 'z', seed=s)
    before = {o.name for o in _objects()}
    for i in range(3):
        unit(k, 'drawers', -X + 2 * X * i / 3, -X + 2 * X * (i + 1) / 3)
    for o in _objects():  # turned round to face the hob
        if o.name not in before:
            for v in o.data.vertices:
                v.co.x, v.co.y = -v.co.x, -v.co.y - (FRONT + THICK) + y1 - .022


def bar_stool(k):
    """A rattan counter stool: a round woven seat at 660 mm and a low bent back."""
    r, h = .195, .650
    for i in range(4):
        a = math.pi / 4 + math.pi / 2 * i
        c, s = math.cos(a), math.sin(a)
        pole('leg', [(c * .245, s * .245, 0), (c * .205, s * .205, .34), (c * .178, s * .178, h - .006)], .0145, k.rattan, 12, i)
        binding((c * .180, s * .180, h - .030), (0, 0, 1), .0165, k.rattan, 6)
    for z, q in ((.215, .222), (.44, .200)):
        pole('hoop', ring_pts(q, q, z, 48), .0095, k.rattan, 10, 5)
    pole('rim', ring_pts(r, r, h, 56), .0145, k.rattan, 12, 6)
    pole('rim', ring_pts(r - .004, r - .004, h - .024, 56), .008, k.rattan, 8, 7)
    n = 48
    ob = add('weave', [(0, 0, h + .004)] + [((r - .006) * math.cos(TAU * i / n), (r - .006) * math.sin(TAU * i / n), h + .004) for i in range(n)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], k.cane, smooth=False)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        c = ob.data.vertices[l.vertex_index].co
        lay.data[l.index].uv = (c.x / .10, c.y / .10)
    m = ob.modifiers.new('thick', 'SOLIDIFY')
    m.thickness = .004
    apply(ob)
    # The back: a bent pole on five thin canes.
    a0, a1 = math.radians(18), math.radians(162)
    top = lambda t: ((r + .030) * math.cos(a0 + (a1 - a0) * t), (r + .040) * math.sin(a0 + (a1 - a0) * t), h + .10 + .13 * math.sin(math.pi * t) ** .6)
    pole('back', [(r * math.cos(a0 - .12), r * math.sin(a0 - .12), h)] + [top(i / 30) for i in range(31)] + [(r * math.cos(a1 + .12), r * math.sin(a1 + .12), h)], .0125, k.rattan, 12, 8)
    for i in range(1, 8):
        t = i / 8
        a = a0 + (a1 - a0) * t
        pole('cane', [(r * math.cos(a), r * math.sin(a), h), top(t)], .0055, k.rattan, 8, 10 + i)


def breakfast_table(k):
    """A small round table for two, 0.80 m across and 0.75 m high, on one turned foot."""
    round_top('top', .40, .712, .750, k.pale, .015, 4)
    prof = [(0, 0), (.205, 0), (.218, .006), (.220, .018), (.214, .030), (.150, .052), (.082, .096), (.056, .180), (.054, .400), (.064, .560), (.105, .660), (.170, .712), (0, .712)]
    wood_uv(lathe('foot', prof, k.pale, steps=56), 'z', seed=5)


def small(make, *paint):
    """One of Warm Modern's small things, in this design's colours: (its colour's name, our name, our colour)."""
    def build(k):
        make(k)
        for p in paint:
            repaint(*p)
    return build


BLUE, WHITE = ('sage_glaze', 'blue_glaze_2', '#9db0ba'), ('stoneware', 'white_stoneware', '#f1ede4')
MODELS = {
    'coastal-run-straight': run_straight, 'coastal-run-window': run_window, 'coastal-run-hob': run_hob,
    'coastal-hood': lambda k: hood(k, 1.13), 'coastal-hood-high': lambda k: hood(k, 1.36),
    'coastal-shelf': shelf, 'coastal-island': island, 'coastal-bar-stool': bar_stool, 'coastal-breakfast-table': breakfast_table,
    'coastal-tall-oven': lambda k: tall(k, False), 'coastal-tall-units': lambda k: tall(k, True),
    'coastal-hob': small(kitchen.hob), 'coastal-kitchen-tap': small(kitchen.kitchen_tap),
    'coastal-crockery': small(kitchen.crockery, BLUE, WHITE), 'coastal-utensils': small(kitchen.utensils, WHITE),
    'coastal-chopping-boards': small(kitchen.boards), 'coastal-lemons': small(kitchen.fruit_bowl, ('stoneware', 'blue_stoneware', '#9db0ba'), ('orange', 'lemon_2', '#e6bd35')),
    'coastal-kettle': small(kitchen.kettle, ('sage_enamel', 'white_enamel', '#f1eee6')),
}
