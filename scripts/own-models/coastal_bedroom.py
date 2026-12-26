"""Coastal, the bedroom's pieces. Built by coastal.py.

A bed's headboard stands at the wall (y = 0) and its foot points at you (-y).
"""
import math
import bpy
from shapes import add, apply, box, lathe, material, soft, tube, wood_uv
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken
from coastal import TAU, binding, cane_door, lattice_lamp, pole


def arch(hw, spring, top, y, n=48):
    """A pole that goes up, over in half an ellipse, and down again."""
    return [(-hw, y, 0), (-hw, y, spring * .5)] + [(-hw * math.cos(math.pi * i / n), y, spring + (top - spring) * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(hw, y, spring * .5), (hw, y, 0)]


def headboard(k, w):
    """Two bent rattan poles, one inside the other, joined by short canes, with woven cane between the inner one's feet."""
    hw, spring, top, y = w / 2 + .05, .74, 1.24, -.035
    gap = .085
    pole('outer', arch(hw, spring, top, y), .0185, k.rattan, 14, 1)
    pole('inner', arch(hw - gap, spring, top - gap, y), .0130, k.rattan, 12, 2)
    n = 26
    for i in range(1, n):  # short canes between the two, like rays
        a = math.pi * i / n
        p = lambda q: (-(hw - q) * math.cos(a), y, spring + (top - q - spring) * math.sin(a))
        pole('ray', [p(gap), p(0)], .0055, k.rattan, 8, 10 + i)
    for s in (-1, 1):
        for z in (.40, .52, .64):
            pole('ray', [(s * (hw - gap), y, z), (s * hw, y, z)], .0055, k.rattan, 8, 50)
        binding((s * hw, y, spring - .02), (0, 0, 1), .0205, k.rattan, 8)
        binding((s * (hw - gap), y, spring - .02), (0, 0, 1), .0150, k.rattan, 8)
    low = .30
    pole('low', [(-hw, y, low), (hw, y, low)], .013, k.rattan, 12, 3)
    # The woven panel, in upright strips under the inner arch.
    m = 40
    v, f = [], []
    H = hw - gap - .004
    for i in range(m + 1):
        x = -H + 2 * H * i / m
        z = spring + (top - gap - spring - .004) * math.sqrt(max(0, 1 - (x / H) ** 2))
        v += [(x, y, low), (x, y, z)]
    f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(m)]
    ob = add('weave', v, f, k.cane, smooth=False)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        c = ob.data.vertices[l.vertex_index].co
        lay.data[l.index].uv = (c.x / .10, c.z / .10)
    s = ob.modifiers.new('thick', 'SOLIDIFY')
    s.thickness = .004
    apply(ob)


def bed(k, w):
    """A low bed of pale wood with a round rattan headboard, made up in white linen with a soft blue throw."""
    L, y0 = 2.0, -.085
    foot = y0 - L
    X = w / 2 + .035
    headboard(k, w)
    wood_uv(box('rail_l', (-X, foot - .035, .15), (-X + .04, y0 + .02, .31), k.pale, .014, 4), 'y')
    wood_uv(box('rail_r', (X - .04, foot - .035, .15), (X, y0 + .02, .31), k.pale, .014, 4), 'y', seed=1)
    wood_uv(box('rail_f', (-X, foot - .035, .15), (X, foot + .005, .31), k.pale, .014, 4), 'x', seed=2)
    box('slats', (-X + .03, foot, .17), (X - .03, y0, .28), k.dark, 0)
    for sx in (-1, 1):
        for y in (foot + .02, y0 - .12):
            wood_uv(lathe('leg', [(0, 0), (.024, 0), (.028, .005), (.036, .155), (0, .155)], k.pale, at=(sx * (X - .06), y, 0), steps=28), 'z', seed=3)
    top = .55
    mattress = box('mattress', (-w / 2, foot, .28), (w / 2, y0, top), k.linen, .055, 6)
    flat = mattress.data.uv_layers.new(name='UVMap')
    for l in mattress.data.loops:
        c = mattress.data.vertices[l.vertex_index].co
        flat.data[l.index].uv = ((c.x + c.z) / .16, (c.y + c.z) / .16)
    ground = box('hit_frame', (-X, foot - .035, .02), (X, y0, .32), k.dark, .02, 3)
    floor = box('hit_floor', (-3, -4, -.1), (3, 1, .012), k.dark, 0)
    for ob in (mattress, ground, floor):
        collide(ob, .012)
    # The duvet, the striped sheet turned down over it, and the throw: each falls on the ones below.
    duvet = sheet('duvet', -w / 2 - .26, w / 2 + .26, foot - .21, y0 - .50, top + .05, .028, k.linen, uv=.16, wave=.006, seed=13, corner=.40)
    simulate(duvet, 60, mass=.45, stiff=55, bend=5.0, shrink=-.006, distance=.012, self_distance=.008)
    thicken(duvet, .026, 0)
    collide(duvet, .006)
    cuff = sheet('cuff', -w / 2 - .28, w / 2 + .28, y0 - .84, y0 - .48, top + .13, .026, k.stripe, uv=.16, wave=.004, seed=15)
    simulate(cuff, 55, mass=.35, stiff=35, bend=.9, shrink=-.015, distance=.006)
    thicken(cuff, .010, 0)
    throw = sheet('throw', -w / 2 - .32, w / 2 + .24, -.34, .34, 0, .024, k.blue, uv=.16, wave=.018, seed=18)
    move(throw, (0, foot + .44, top + .19), spin=3)
    simulate(throw, 60, mass=.40, stiff=16, bend=.9, shrink=-.06, distance=.006, self_distance=.008)
    thicken(throw, .008, 0)
    for ob in (ground, floor):
        bpy.data.objects.remove(ob, do_unlink=True)
    for ob in (mattress, duvet):
        ob.modifiers.clear()
    big = w > 1.6
    pw, ph = (.80, .52) if big else (.68, .47)
    cx = w / 4 + .006
    back = y0 + .005
    for s in (-1, 1):
        move(pillow(f'back{s}', pw, ph, k.linen, fill=2.0, seed=22 + s, uv=.16), (s * cx, back - .115, top + ph * .455), tilt=72, spin=s * -1.5)
        move(pillow(f'front{s}', pw * .92, ph * .92, k.blue if s < 0 else k.stripe, fill=1.8, seed=26 + s, uv=.16), (s * (cx - .012), back - .285, top + ph * .385), tilt=57, spin=s * 2.5, roll=s * 1.5)
    move(pillow('cushion', .60 if big else .52, .32, k.deep, fill=2.0, seed=32, uv=.16), (.02, back - .440, top + .160), tilt=60, spin=-3)


def nightstand(k):
    """A bedside table, 480 × 380 × 520 mm: a cane-fronted drawer over an open shelf, on turned legs."""
    w, d, h = .48, .38, .52
    wood_uv(box('top', (-w / 2, -d, h - .026), (w / 2, 0, h), k.pale, .009, 4), 'x')
    a, b, lo, hi = -w / 2 + .030, w / 2 - .030, .325, h - .026
    for s in (-1, 1):
        p, q = sorted((s * (w / 2 - .012), s * (w / 2 - .030)))
        wood_uv(box('side', (p, -d + .016, lo - .012), (q, -.006, hi + .002), k.pale, .003), 'y', seed=2 + s)
        for y in (-d + .030, -.030):
            wood_uv(lathe('leg', [(0, 0), (.011, 0), (.013, .004), (.019, .30), (.019, hi), (0, hi)], k.pale, at=(s * (w / 2 - .030), y, 0), steps=24), 'z', seed=5)
    box('inside', (a, -d + .045, lo), (b, -.012, hi), k.dark, 0)
    wood_uv(box('under', (a - .004, -d + .018, lo - .014), (b + .004, -.008, lo), k.pale, .002), 'x', seed=6)
    cane_door(k, a + .016, b - .016, lo + .003, hi - .003, -d + .018, r=.030, knob=False)
    lathe('knob', [(0, .024), (.009, .024), (.012, .020), (.012, .015), (.006, .008), (.006, 0)], k.pale, at=(0, -d + .021, hi - .018), steps=24, axis='y')
    wood_uv(box('shelf', (a - .008, -d + .030, .135), (b + .008, -.020, .155), k.pale, .005, 3), 'x', seed=7)


def slats(k, a, b, lo, hi, y, mat, pitch=.034, depth=.020):
    """Louvres: thin slats across a door frame, each tilted so you can't see through."""
    n = round((hi - lo) / pitch)
    p = (hi - lo) / n
    v, f = [], []
    for i in range(n):
        z = lo + p * i
        q = len(v)
        for x in (a, b):
            v += [(x, y, z + .002), (x, y + .004, z), (x, y + depth, z + p * 1.05), (x, y + depth - .004, z + p * 1.05 + .003)]
        f += [(q, q + 4, q + 5, q + 1), (q + 1, q + 5, q + 6, q + 2), (q + 2, q + 6, q + 7, q + 3), (q + 3, q + 7, q + 4, q)]
    add('slats', v, f, mat, smooth=False)


def wardrobe(k):
    """Two louvred doors of a white wardrobe, 1000 × 580 × 2200 mm. Stand several side by side."""
    w, d, h = 1.0, .58, 2.20
    box('plinth', (.024, -d + .05, 0), (w - .024, -.02, .08), k.white, .002)
    for x in (0, w - .022):
        box('side', (x, -d, 0), (x + .022, 0, h - .020), k.white, .002)
    box('lid', (-.004, -d - .030, h - .030), (w + .004, 0, h), k.white, .008, 3)
    box('inside', (.022, -d + .004, .08), (w - .022, -.01, h - .03), material('shade', '#b9b4a9', .9), 0)
    T, r = .024, .070
    for i in range(2):
        a, b = .002 + i * w / 2, w / 2 - .002 + i * w / 2
        lo, hi = .084, h - .034
        y0, y1 = -d - T, -d
        for x0, x1 in ((a, a + r), (b - r, b)):
            box('stile', (x0, y0, lo), (x1, y1, hi), k.white, .0025, 3)
        mid = .98
        for za, zb in ((lo, lo + .09), (mid - .04, mid + .04), (hi - r, hi)):
            box('rail', (a + r - .001, y0 + .001, za), (b - r + .001, y1, zb), k.white, .002, 2)
        slats(k, a + r - .002, b - r + .002, lo + .09, mid - .04, y0 + .003, k.white)
        slats(k, a + r - .002, b - r + .002, mid + .04, hi - r, y0 + .003, k.white)
        x = b - r / 2 if i == 0 else a + r / 2
        ob = lathe('knob', [(0, .030), (.012, .030), (.017, .024), (.017, .018), (.008, .009), (.008, 0)], k.pale, at=(x, y0 + .001, 1.08), steps=28, axis='y')
        wood_uv(ob, 'x', seed=i)


def bench(k):
    """A rattan bench for the foot of the bed, 1300 × 420 × 460 mm, with a white linen seat."""
    w, d, h = 1.30, .42, .395
    for sx in (-1, 1):
        for sy in (-1, 1):
            pole('leg', [(sx * (w / 2 - .02), sy * (d / 2 - .02), 0), (sx * (w / 2 - .05), sy * (d / 2 - .035), h)], .0155, k.rattan, 12, 1)
            binding((sx * (w / 2 - .048), sy * (d / 2 - .034), h - .035), (0, 0, 1), .0175, k.rattan, 7)
            pole('brace', [(sx * (w / 2 - .038), sy * (d / 2 - .029), .20), (sx * (w / 2 - .10), sy * (d / 2 - .034), .31), (sx * (w / 2 - .21), sy * (d / 2 - .035), h - .010)], .0085, k.rattan, 8, 2)
        pole('end', [(sx * (w / 2 - .028), -d / 2 + .024, .13), (sx * (w / 2 - .028), d / 2 - .024, .13)], .010, k.rattan, 10, 3)
    for r, z in ((.016, h), (.010, h - .027)):
        pole('rim', soft([(0, -d / 2 + .02, z), (w / 2 - .02, -d / 2 + .02, z), (w / 2 - .02, d / 2 - .02, z), (-w / 2 + .02, d / 2 - .02, z), (-w / 2 + .02, -d / 2 + .02, z), (0, -d / 2 + .02, z)], .06), r, k.rattan, 12, 4)
    pole('long', [(-w / 2 + .028, 0, .13), (w / 2 - .028, 0, .13)], .010, k.rattan, 10, 5)
    for i in range(27):
        x = -w / 2 + .05 + (w - .10) * i / 26
        pole('slat', [(x, -d / 2 + .02, h), (x, d / 2 - .02, h)], .0065, k.rattan, 6, 20 + i)
    for ob in box_cushion('pad', w - .05, d - .03, .064, k.linen, fill=.7, seed=9, corner=.05, bend=14, stiff=90, step=.026, welt=.0036, smooth=24):
        move(ob, (0, 0, h + .045))


def door(k):
    """A white door of four boards, 850 × 2100 mm, in its frame, with a nickel lever. The wall is at y = 0."""
    w, h, f = .85, 2.10, .075
    for a, b, lo, hi in ((-w / 2 - f, -w / 2 - .003, 0, h + .003), (w / 2 + .003, w / 2 + f, 0, h + .003), (-w / 2 - f, w / 2 + f, h + .003, h + f)):
        box('frame', (a, -.030, lo), (b, 0, hi), k.white, .006, 3)
    n = 4
    for i in range(n):
        a = -w / 2 + w * i / n
        box('board', (a + .0015, -.018, .008), (a + w / n - .0015, -.002, h), k.white, .003, 2)
    box('behind', (-w / 2 - .003, -.0125, .006), (w / 2 + .003, -.001, h + .003), material('groove', '#c9c4b8', .8), 0)
    x = w / 2 - .065
    lathe('rose', [(0, .008), (.024, .008), (.026, .006), (.026, 0)], k.nickel, at=(x, -.018, 1.0), steps=40, axis='y')
    tube('lever', soft([(x, -.024, 1.0), (x, -.066, 1.0), (x - .125, -.066, 1.0)], .016), .0085, k.nickel, 20)
    lathe('lock', [(0, .006), (.020, .006), (.022, .004), (.022, 0)], k.nickel, at=(x, -.018, .90), steps=40, axis='y')


def round_mirror(k):
    """A ring of rattan, wound with split cane, round a mirror of 840 mm; the mirror itself is drawn by the app."""
    R, r = .438, .019
    ring = lambda q, y, n: [(q * math.cos(TAU * i / n), y, q * math.sin(TAU * i / n)) for i in range(n + 1)]
    pole('ring', ring(R, -.021, 96), r, k.rattan, 12, 1)
    turns = 150
    pts = []
    for j in range(turns * 7 + 1):
        t = j / (turns * 7)
        a, b = TAU * t, TAU * turns * t
        q = R + (r + .001) * math.cos(b)
        pts.append((q * math.cos(a), -.021 + (r + .001) * math.sin(b), q * math.sin(a)))
    pole('wound', pts, .0030, k.rattan, 4, 2)
    lathe('backing', [(0, .0035), (R, .0035)], k.dark, steps=64, axis='y')


def bedside_pendant(k):
    """A small woven lamp, 0.34 m across, that hangs 2.0 m down beside a bed (for a ceiling of 3.3 m)."""
    lattice_lamp(k, .17, .21, 2.0, 22)


MODELS = {
    'coastal-bed-queen': lambda k: bed(k, 1.52), 'coastal-bed-king': lambda k: bed(k, 1.83),
    'coastal-nightstand': nightstand, 'coastal-wardrobe': wardrobe, 'coastal-bench': bench, 'coastal-door': door,
    'coastal-mirror': round_mirror, 'coastal-pendant-bedside': bedside_pendant,
}
