"""Design 5, Industrial: the kitchen, built like a restaurant's. Separate steel benches side by side. Run through make.py.

A bench stands with its back at y = 0 and its left end at x = 0, seen from the front. Its top is 900 mm high.
"""
import math
import random
from mathutils import Vector
from shapes import add, box, flat_uv, lathe, loft, material, soft, tube
from cloth import thicken
from industrial import bar, boards, bolt, ibeam, lohi, materials, plank  # noqa: F401
from industrial_bedroom import cup_handle
import industrial_textures as pictures

TOP, DEEP, SLAB = .90, .65, .040
E, A = .034, .034  # the frame's square tube


def paints(k):
    materials(k)
    k.stainless = material('stainless', '#bdb8b0', .36, .62, maps=pictures.make('brushed', k.tex), bump=.6)
    k.sheet = material('charcoal_steel', '#3b3936', .50, .15)
    k.dark = material('dark_gap', '#141414', .85)
    k.glassy = material('oven_glass', '#0b0b0c', .06, coat=.5)
    k.enamel = material('white_enamel', '#efece4', .16, coat=.4)
    return k


def steel(ob):
    return flat_uv(ob, .80)


def frame(k, w, shelf=True):
    """A bench of 34 mm black tube on screw feet, with a stainless top."""
    for x in (E / 2 + .002, w - E / 2 - .002):
        for y in (-DEEP + E / 2 + .012, -E / 2 - .012):
            box('leg', (x - E / 2, y - E / 2, .055), (x + E / 2, y + E / 2, TOP - SLAB), k.steel, .002, 1)
            lathe('foot', [(0, 0), (.022, 0), (.024, .004), (.020, .012), (.009, .016), (.009, .056), (0, .056)], k.bolt, at=(x, y, 0), steps=18)
    for z in (TOP - SLAB - E / 2, .150):
        for y in (-DEEP + E / 2 + .012, -E / 2 - .012):
            bar('rail', (E, y, z), (w - E, y, z), E, E, k.steel, .002)
        for x in (E / 2 + .002, w - E / 2 - .002):
            bar('rail', (x, -DEEP + .04, z), (x, -.04, z), E, E, k.steel, .002)
    if shelf:
        steel(box('shelf', (.004, -DEEP + .014, .166), (w - .004, -.014, .178), k.stainless, .0015, 1))


def slab(k, x0, x1, y0=-DEEP - .006, y1=0.0):
    steel(box('top', (x0, y0, TOP - SLAB), (x1, y1, TOP), k.stainless, .0035, 3))


def drawers(k, w=.60):
    """Three drawers of charcoal sheet steel with brass cup pulls."""
    paints(k)
    frame(k, w, shelf=False)
    slab(k, .0008, w - .0008)
    x0, x1, y = .040, w - .040, -DEEP + .014
    box('inside', (x0, y + .012, .168), (x1, -.03, TOP - SLAB - E), k.dark, 0)
    z = TOP - SLAB - E - .003
    for h in (.150, .230, .266):
        a, b = z - h + .003, z
        o = [(x0 + .002, a), (x1 - .002, a), (x1 - .002, b), (x0 + .002, b)]
        ring = lambda q, d: [(px + (q if px < w / 2 else -q), y + d, pz + (q if pz < (a + b) / 2 else -q)) for px, pz in o]
        loft('front', [ring(0, .012), ring(0, -.004), ring(.002, -.006), ring(.016, -.006), ring(.020, -.0025), ring(.05, -.0025)], k.sheet, cap_start=False, sharp=25)
        cup_handle(k, (w / 2, y - .0025, b - .062), w=.11)
        z -= h


def pans(k, x0, x1, z, seed):
    """Pots, a pile of plates and a crate-like basket on an open shelf."""
    rng = random.Random(seed)
    x = x0
    kinds = ['pot', 'plates', 'pan', 'bowls', 'pot']
    for kind in kinds:
        r = {'pot': .115, 'plates': .13, 'pan': .14, 'bowls': .09}[kind] * rng.uniform(.92, 1.05)
        if x + 2 * r > x1:
            continue
        c = (x + r, -.33 + rng.uniform(-.04, .04), z)
        if kind == 'pot':
            h = r * 1.25
            lathe('pot', [(0, 0), (r - .012, 0), (r, .010), (r, h), (r + .006, h + .003), (r + .004, h + .006), (r - .004, h + .004)], k.pot, at=c, steps=44)
            lathe('lid', [(r + .003, h + .005), (r * .92, h + .016), (r * .45, h + .030), (.012, h + .034), (.010, h + .046), (.019, h + .052), (.017, h + .062), (0, h + .064)], k.pot, at=c, steps=44)
            for s in (-1, 1):
                tube('ear', soft([(c[0] + s * (r - .002), c[1] - .035, z + h * .74), (c[0] + s * (r + .030), c[1] - .032, z + h * .76), (c[0] + s * (r + .030), c[1] + .032, z + h * .76), (c[0] + s * (r - .002), c[1] + .035, z + h * .74)], .014, 4), .006, k.pot, 8)
        elif kind == 'plates':
            for i in range(9):
                lathe('plate', [(0, .004), (r * .60, .004), (r * .72, .006), (r, .018), (r, .021), (r * .70, .0095), (0, .008)], k.enamel, at=(c[0] + rng.uniform(-.002, .002), c[1], z + i * .0095), steps=40)
        elif kind == 'bowls':
            for i in range(4):
                lathe('bowl', [(0, 0), (r * .42, 0), (r * .50, .010), (r * .85, .045), (r, .075), (r - .004, .076), (r * .80, .046), (r * .40, .012), (0, .010)], k.enamel, at=(c[0], c[1], z + i * .020), steps=40)
        else:
            lathe('pan', [(0, 0), (r * .80, 0), (r * .86, .004), (r, .050), (r + .003, .052), (r - .003, .052), (r * .82, .008), (0, .006)], k.iron, at=c, steps=44)
            tube('grip', [(c[0], c[1] - r + .004, z + .044), (c[0] + .01, c[1] - r - .16, z + .062)], [.009, .011], k.iron, 10)
        x += 2 * r + rng.uniform(.03, .05)


def open_bench(k, w=.90):
    """An open bench with pots and plates on its shelf."""
    paints(k)
    k.pot = material('grey_enamel', '#3a3f40', .28, coat=.3)
    frame(k, w)
    slab(k, .0008, w - .0008)
    bar('mid', (E, -DEEP / 2 - .02, .150), (w - E, -DEEP / 2 - .02, .150), E, .02, k.steel, .001)
    pans(k, .05, w - .04, .178, 5)
    steel(box('shelf2', (.036, -DEEP + .20, .515), (w - .036, -.014, .523), k.stainless, .001, 1))
    for x in (E / 2 + .002, w - E / 2 - .002):  # it rests on two arms
        bar('arm', (x, -DEEP + .20, .505), (x, -.05, .505), .022, .022, k.steel, .001)
    rng = random.Random(3)
    for i in range(5):  # jars
        x = .13 + i * (w - .26) / 4
        r, h = .043 + .010 * rng.random(), .12 + .06 * rng.random()
        jar = material('jar_glass', '#c9d2cc', .06, coat=.4)
        lathe('jar', [(0, 0), (r - .004, 0), (r, .005), (r, h), (r - .008, h + .008), (r - .010, h + .014), (0, h + .014)], jar, at=(x, -.20, .523), steps=28)
        lathe('fill', [(r + .0004, .004), (r + .0004, h * rng.uniform(.5, .85))], material(f'grain{i % 3}', ('#8c6a3e', '#d5c39b', '#4a3222')[i % 3], .9), at=(x, -.20, .523), steps=28)
        lathe('jar_lid', [(r - .006, h + .012), (r - .004, h + .013), (r - .004, h + .028), (r - .007, h + .030), (0, h + .030)], k.steel, at=(x, -.20, .523), steps=28)


def corner(k):
    """A square bench for the corner, 650 x 650 mm, with a crate of bottles underneath."""
    paints(k)
    frame(k, DEEP)
    slab(k, .0008, DEEP)
    wood = boards(k)
    x0, x1, y0, y1, z0, h = .12, .54, -.50, -.18, .178, .23
    for i in range(3):
        for y in (y0, y1):
            plank('slat', (x0, y - .006, z0 + .008 + i * .075), (x1, y + .006, z0 + .008 + i * .075 + .064), wood, 'x', 90 + i, .0015)
        for x in (x0, x1):
            plank('slat', (x - .006, y0, z0 + .008 + i * .075), (x + .006, y1, z0 + .008 + i * .075 + .064), wood, 'y', 94 + i, .0015)
    green = material('bottle_green', '#1f2c1c', .10, coat=.5)
    for i in range(3):
        for j in range(2):
            x, y = x0 + .085 + i * .125, y0 + .085 + j * .15
            lathe('bottle', [(0, 0), (.034, 0), (.037, .004), (.037, .18), (.030, .215), (.015, .245), (.0135, .300), (.016, .302), (.016, .312), (0, .312)], green, at=(x, y, z0 + .01), steps=24)
            lathe('label', [(.0374, .060), (.0374, .135)], material('label', '#d8ccb0', .8), at=(x, y, z0 + .01), steps=24)


def sink_bench(k, w=1.20):
    """A bench with a deep stainless sink pressed into its top, and a bucket and baskets below."""
    paints(k)
    frame(k, w)
    a, b, y0, y1, r = .34, 1.02, -.545, -.145, .05
    # The top is four pieces round the bowl; the bowl rolls over into them.
    slab(k, .0008, a - r * .2, )
    slab(k, b + r * .2, w - .0008)
    slab(k, a - r * .2, b + r * .2, y1=y0 - r * .2)
    slab(k, a - r * .2, b + r * .2, y0=y1 + r * .2)

    def rect(q, z, rr, n=7):
        x0, x1, yy0, yy1 = a + q, b - q, y0 + q, y1 - q
        pts = []
        for cx, cy, s in ((x1 - rr, yy1 - rr, 0), (x0 + rr, yy1 - rr, 1), (x0 + rr, yy0 + rr, 2), (x1 - rr, yy0 + rr, 3)):
            pts += [(cx + rr * math.cos(math.pi / 2 * (s + i / (n - 1))), cy + rr * math.sin(math.pi / 2 * (s + i / (n - 1))), z) for i in range(n)]
        return pts
    rows = [rect(-.022, TOP + .0012, .012), rect(-.004, TOP + .0012, .045), rect(0, TOP - .001, .05), rect(.004, TOP - .008, .05), rect(.006, TOP - .190, .05), rect(.012, TOP - .214, .05), rect(.030, TOP - .224, .045), rect(.10, TOP - .228, .03)]
    steel(loft('bowl', rows, k.stainless, cap_start=False, sharp=70))
    lathe('waste', [(0, .002), (.036, .002), (.042, .0035), (.045, .001)], k.bolt, at=((a + b) / 2, (y0 + y1) / 2, TOP - .2285), steps=36)
    under = [rect(-.004, TOP - SLAB, .05), rect(-.002, TOP - .222, .05), rect(.03, TOP - .238, .04)]
    loft('under', under, k.stainless, cap_start=False, sharp=70)
    tube('trap', soft([((a + b) / 2, (y0 + y1) / 2, TOP - .23), ((a + b) / 2, (y0 + y1) / 2, .50), ((a + b) / 2 + .10, (y0 + y1) / 2, .47), ((a + b) / 2 + .10, (y0 + y1) / 2, .56), ((a + b) / 2 + .10, -.02, .56)], .03, 5), .019, k.bolt, 14)
    # A zinc bucket and a wire basket with cloths.
    zinc = material('zinc', '#96948f', .50, .55)
    c = (.24, -.34, .178)
    lathe('bucket', [(0, .006), (.098, .006), (.100, 0), (.104, .004), (.142, .250), (.147, .253), (.145, .259), (.139, .256), (.101, .012), (0, .010)], zinc, at=c, steps=48)
    for z, rr in ((.07, .1155), (.17, .1305)):
        lathe('rib', [(rr, z - .004), (rr + .003, z), (rr, z + .004)], zinc, at=c, steps=48)
    tube('bail', [(c[0] + .143 * math.cos(q), c[1] - .143 * math.sin(q) * .75, c[2] + .245 - .10 * math.sin(q)) for q in [math.pi * i / 20 for i in range(21)]], .0035, k.bolt, 8)
    x0, x1, y0, y1, z = .62, 1.06, -.49, -.20, .180
    for i in range(9):
        xx = x0 + (x1 - x0) * i / 8
        tube('wire', [(xx, y0, z + .19), (xx, y0, z + .004), (xx, y1, z + .004), (xx, y1, z + .19)], .0020, k.steel, 5)
    for i in range(7):
        yy = y0 + (y1 - y0) * i / 6
        tube('wire', [(x0, yy, z + .19), (x0, yy, z + .004), (x1, yy, z + .004), (x1, yy, z + .19)], .0020, k.steel, 5)
    for h, rr in ((.19, .0042), (.095, .0024)):
        tube('hoop', soft([(x0 + .1, y0, z + h), (x1, y0, z + h), (x1, y1, z + h), (x0, y1, z + h), (x0, y0, z + h), (x0 + .1, y0, z + h)], .004, 2), rr, k.steel, 6, caps=False)
    cloths = [('#d9d0bd', .030), ('#8d8778', .028), ('#d9d0bd', .030), ('#5b5751', .026)]
    zz = z + .008
    for i, (colour, h) in enumerate(cloths):
        m = material(f'cloth_{colour[1:]}', colour, .95, maps=(None, f'{k.tex}/linen-n.png', None), bump=1.0)
        flat_uv(box('cloth', (x0 + .03 + .004 * i, y0 + .02, zz), (x1 - .03 - .003 * i, y1 - .02, zz + h), m, h * .45, 4), .06)
        zz += h


def kitchen_tap(k):
    """A cook's tap, 520 mm high: a black riser with a spring round its hose, a hand spray on an arm."""
    materials(k)
    m = k.steel
    lathe('base', [(0, 0), (.030, 0), (.030, .005), (.028, .007), (.0215, .008), (.0215, .085), (.019, .090), (0, .090)], m, steps=40)
    tube('riser', [(0, 0, .08), (0, 0, .30)], .0115, m, 20)
    R = .095
    arc = [Vector((0, 0, .29 + .10 * t)) for t in (0, .5, 1)] + [Vector((0, -R + R * math.cos(math.pi * i / 24), .40 + R * math.sin(math.pi * i / 24))) for i in range(1, 25)] + [Vector((0, -2 * R, .40 - .10 * t)) for t in (.5, 1, 1.4)]
    tube('hose', arc, .0065, k.iron, 12)
    # The spring: a wire wound round the hose.
    run = [0.0]
    for a, b in zip(arc, arc[1:]):
        run.append(run[-1] + (b - a).length)
    turns, per = 46, 9
    wire = []
    for i in range(turns * per + 1):
        want = run[-1] * i / (turns * per)
        j = max(1, next(q for q, l in enumerate(run) if l >= want - 1e-9))
        f = (want - run[j - 1]) / max(1e-9, run[j] - run[j - 1])
        p = arc[j - 1].lerp(arc[j], f)
        t = (arc[j] - arc[j - 1]).normalized()
        n = Vector((1, 0, 0))
        o = t.cross(n)
        a = 2 * math.pi * i / per
        wire.append(p + (n * math.cos(a) + o * math.sin(a)) * .0125)
    tube('spring', wire, .0021, k.bolt, 5)
    top = arc[-1]
    lathe('spray', [(0, 0), (.013, 0), (.017, .004), (.0175, .030), (.0135, .050), (.0125, .110), (.0155, .114), (.0155, .124), (0, .124)], m, at=(top.x, top.y, top.z - .118), steps=28)
    tube('arm', soft([(0, 0, .255), (0, -2 * R + .02, .255)], .01, 3), .006, m, 12)
    lathe('ring', [(.0190, -.007), (.0225, -.007), (.0225, .007), (.0190, .007)], m, at=(0, -2 * R, .255), steps=28, closed=True)
    lathe('hub', [(0, 0), (.0145, 0), (.0145, .034), (.013, .036), (0, .036)], m, at=(.018, 0, .052), axis='x', steps=28)
    tube('lever', [(.044, 0, .054), (.052, -.012, .130)], [.0050, .0042], k.brass_old, 12)


def range_cooker(k):
    """A range, 900 x 650 mm: five gas burners under cast grids, a wide oven with a window, a row of knobs, a rail for towels."""
    paints(k)
    W = .90
    w = W / 2
    front = -DEEP - .004
    box('body', (.004, front + .03, .110), (W - .004, -.004, TOP - .052), k.sheet, .002, 1)
    box('plinth', (.03, front + .09, .012), (W - .03, -.02, .112), k.dark, 0)
    for x in (.05, W - .05):
        for y in (front + .06, -.05):
            lathe('foot', [(0, 0), (.020, 0), (.022, .004), (.022, .10), (0, .10)], k.bolt, at=(x, y, 0), steps=18)
    steel(box('hobtop', (.0008, front - .012, TOP - .052), (W - .0008, 0, TOP - .010), k.stainless, .006, 3))
    box('well', (.030, front + .055, TOP - .011), (W - .030, -.050, TOP - .0085), k.iron, .001, 1)
    steel(box('back', (.0008, -.030, TOP - .012), (W - .0008, 0, TOP + .055), k.stainless, .003, 2))
    # The control panel, with six knobs; below it the oven door, and a drawer.
    steel(box('panel', (.004, front, TOP - .165), (W - .004, front + .034, TOP - .053), k.stainless, .004, 2))
    for i in range(6):
        x = .105 + i * (W - .21) / 5
        lathe('ring', [(.0290, 0), (.0290, .004), (.0270, .006)], k.brass_old, at=(x, front, TOP - .108), axis='y', steps=36)
        lathe('knob', [(0, .036), (.0195, .036), (.0215, .034), (.0230, .010), (.0245, .008), (.0245, 0)], k.iron, at=(x, front - .001, TOP - .108), axis='y', steps=36)
        box('mark', (x - .0014, front - .0378, TOP - .108 + .004), (x + .0014, front - .0364, TOP - .108 + .020), k.enamel, 0)
    z0, z1 = .275, TOP - .172
    box('door', (.006, front - .004, z0), (W - .006, front + .034, z1), k.sheet, .005, 3)
    box('window', (.15, front - .0065, z0 + .085), (W - .15, front - .002, z1 - .125), k.glassy, .004, 3)
    for x0, x1, a, b in ((.138, W - .138, z0 + .073, z0 + .085), (.138, W - .138, z1 - .125, z1 - .113), (.138, .150, z0 + .085, z1 - .125), (W - .150, W - .138, z0 + .085, z1 - .125)):
        steel(box('trim', (x0, front - .0085, a), (x1, front - .002, b), k.stainless, .0012, 1))
    box('drawer', (.006, front - .004, .118), (W - .006, front + .034, z0 - .005), k.sheet, .005, 3)
    for z, r in ((z1 - .055, .0125), (z0 - .050, .0105)):
        tube('handle', [(.075, front - .052, z), (W - .075, front - .052, z)], r, k.bolt, 22)
        for x in (.115, W - .115):
            tube('post', [(x, front - .002, z), (x, front - .052, z)], r * .72, k.bolt, 14)
            lathe('rose', [(0, .006), (.018, .006), (.020, .004), (.020, 0)], k.bolt, at=(x, front - .003, z), axis='y', steps=24)
    # Burners and grids.
    z = TOP - .0085
    spots = [(.175, -.190, .036), (.175, -.455, .046), (w, -.325, .060), (W - .175, -.190, .046), (W - .175, -.455, .036)]
    for x, y, r in spots:
        lathe('burner', [(r + .018, 0), (r + .016, .006), (r + .004, .008), (r + .002, .015), (r - .003, .017), (0, .017)], k.brass_old, at=(x, y, z), steps=40)
        lathe('cap', [(r - .004, .017), (r - .001, .019), (r - .001, .026), (r - .006, .029), (0, .030)], k.iron, at=(x, y, z), steps=40)
    zg = TOP + .034
    for i in range(3):
        a, b = .036 + i * (W - .072) / 3 + .003, .036 + (i + 1) * (W - .072) / 3 - .003
        y0, y1 = front + .062, -.056
        tube('grid', soft([(a + .08, y0, zg), (b, y0, zg), (b, y1, zg), (a, y1, zg), (a, y0, zg), (a + .081, y0, zg)], .016, 4), .0062, k.iron, 8, caps=False)
        for x in (a, b):
            for y in (y0 + .02, y1 - .02):
                tube('leg', [(x, y, zg), (x, y, z)], .0060, k.iron, 8)
        c = (a + b) / 2
        bar('cross', (a, (y0 + y1) / 2, zg), (b, (y0 + y1) / 2, zg), .009, .012, k.iron, .002)
        for x, y, r in spots:
            if a < x < b:
                for q in range(4):
                    ang = math.pi / 2 * q + (0 if i != 1 else math.pi / 4)
                    d = Vector((math.cos(ang), math.sin(ang), 0))
                    far = min(abs((b - x) / d.x) if d.x > .1 else 9, abs((a - x) / d.x) if d.x < -.1 else 9, .125)
                    p, q2 = Vector((x, y, zg)) + d * .026, Vector((x, y, zg)) + d * far
                    tube('finger', [p, q2], .0058, k.iron, 8)


def fridge(k):
    """A steel-clad fridge, 750 x 700 x 1900 mm: one tall door over a freezer drawer, long bar handles."""
    paints(k)
    W, D, H = .75, .66, 1.90
    front = -D
    box('body', (.002, front + .012, .055), (W - .002, 0, H), k.sheet, .004, 2)
    box('plinth', (.02, front + .05, 0), (W - .02, -.03, .056), k.dark, 0)
    for z0, z1 in ((.062, .668), (.674, H - .012)):
        ob = box('door', (.003, front - .052, z0), (W - .003, front + .006, z1), k.stainless, .009, 4)
        steel(ob)
    bar('seal', (.01, front + .004, .671), (W - .01, front + .004, .671), .02, .005, k.dark, 0)
    y = front - .052
    tube('handle', [(.075, y - .048, .86), (.075, y - .048, 1.58)], .0125, k.steel, 22)
    tube('handle', [(.13, y - .048, .600), (W - .13, y - .048, .600)], .0125, k.steel, 22)
    for p in ((.075, .92), (.075, 1.52), (.19, .600), (W - .19, .600)):
        tube('post', [(p[0], y + .002, p[1]), (p[0], y - .048, p[1])], .008, k.steel, 14)
        lathe('rose', [(0, .005), (.016, .005), (.018, .003), (.018, 0)], k.steel, at=(p[0], y, p[1]), axis='y', steps=24)
    # Notes under two magnets.
    paper = material('paper', '#e6dcc4', .9)
    for x, z, w, h, a in ((.44, 1.36, .105, .148, 3), (.56, 1.42, .09, .09, -5)):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        pts = [(x + dx * c - dz * s, y - .0012 - (.004 if dz < 0 else 0), z + dx * s + dz * c) for dx, dz in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
        thicken(add('note', pts, [(0, 1, 2, 3)], paper, smooth=False), .0006, 0)
        lathe('magnet', [(0, .007), (.010, .007), (.011, .006), (.011, 0)], k.iron, at=(x, y - .001, z + h / 2 - .014), axis='y', steps=20)
    # What stands on top is out of the way: two baskets would hide the pipes, so nothing.


def hood(k):
    """A steel canopy over the range, 950 mm wide, bolted along its seams, and its round duct (1.9 m: a lower ceiling hides the rest)."""
    paints(k)
    rect = lambda w, y0, y1, z: [(-w / 2, y0, z), (w / 2, y0, z), (w / 2, y1, z), (-w / 2, y1, z)]
    W, D = .95, .56
    loft('canopy', [rect(W - .02, -D + .01, -.004, 0), rect(W, -D, 0, .001), rect(W, -D, 0, .075), rect(W - .002, -D + .001, 0, .078), rect(.34, -.40, -.06, .36), rect(.34, -.40, -.06, .375)], k.sheet, cap_start=False, sharp=20)
    loft('inner', [rect(W - .02, -D + .01, -.010, .0), rect(W - .10, -D + .06, -.05, .05)], k.dark, sharp=20)
    for i in range(3):  # filters
        x = -.40 + i * .27
        steel(box('filter', (x, -D + .08, .040), (x + .255, -.07, .050), k.stainless, .001, 1))
        for j in range(8):
            bar('slot', (x + .02 + j * .030, -D + .10, .0385), (x + .02 + j * .030, -.09, .0385), .010, .003, k.dark, 0)
    tube('rail', [(-W / 2 + .03, -D - .026, .038), (W / 2 - .03, -D - .026, .038)], .007, k.bolt, 14)
    for x in (-W / 2 + .06, W / 2 - .06):
        tube('post', [(x, -D + .002, .038), (x, -D - .026, .038)], .0055, k.bolt, 10)
    for i in range(12):  # bolts along the skirt
        x = -W / 2 + .025 + i * (W - .05) / 11
        lathe('rivet', [(0, .0035), (.004, .003), (.0055, .0012), (.0055, 0)], k.bolt, at=(x, -D, .066), axis='y', steps=10)
    c, r = (0, -.23), .125
    lathe('collar', [(r + .035, .372), (r + .035, .384), (r + .004, .388), (r + .004, .42)], k.steel, at=(c[0], c[1], 0), steps=44)
    prof, z = [], .40
    while z < 1.9:
        prof += [(r, z), (r, z + .13), (r + .005, z + .142), (r + .005, z + .150)]
        z += .16
    lathe('duct', prof + [(0, z)], k.steel, at=(c[0], c[1], 0), steps=44)
    for z in (1.0,):
        lathe('strap', [(r + .006, z), (r + .009, z + .002), (r + .009, z + .028), (r + .006, z + .030)], k.bolt, at=(c[0], c[1], 0), steps=44)


def pipe_shelf(k, w=.80):
    """A thick board on two brackets of black pipe, screwed to the wall through their flanges. The board's top is at z = 0."""
    materials(k)
    wood = boards(k)
    plank('board', (-w / 2, -.245, -.036), (w / 2, -.004, 0), wood, 'x', 77, .003)
    for s in (-1, 1):
        x = s * (w / 2 - .13)
        r = .0135
        tube('arm', soft([(x, 0, -.053), (x, -.225, -.053), (x, -.225, -.020)], .001, 2), r, k.steel, 16)
        tube('elbow', soft([(x, -.185, -.053), (x, -.226, -.053), (x, -.226, -.022)], .020, 5), r + .005, k.steel, 16)
        lathe('flange', [(r, .024), (r + .007, .022), (r + .007, .008), (.040, .007), (.042, .005), (.042, 0)], k.steel, at=(x, 0, -.053), axis='y', steps=28)
        for q in range(4):
            a = math.pi / 4 + math.pi / 2 * q
            bolt((x + .030 * math.cos(a), -.007, -.053 + .030 * math.sin(a)), '-y', k.bolt, .0045, .004)


def pan_rail(k):
    """A rail with two iron pans, a copper one, a ladle, a slice and a strainer on hooks, 900 mm. The rail is at z = 0."""
    materials(k)
    copper = material('copper', '#a8633f', .30, 1)
    tube('rail', [(-.45, -.055, 0), (.45, -.055, 0)], .009, k.steel, 16)
    for x in (-.40, .40):
        tube('post', [(x, 0, 0), (x, -.055, 0)], .008, k.steel, 12)
        lathe('rose', [(0, .008), (.026, .008), (.028, .005), (.028, 0)], k.steel, at=(x, 0, 0), axis='y', steps=24)

    def hook(x):
        tube('hook', [(x, -.055 + .013 * math.cos(q), .013 * math.sin(q)) for q in [math.radians(-40 + 220 * i / 10) for i in range(11)]] + [(x, -.068, -.028)] + [(x, -.055 + .013 * math.cos(q) + .0, -.030 + .013 * math.sin(q)) for q in [math.radians(180 + 170 * i / 8) for i in range(9)]], .0028, k.bolt, 7)
    for x, r, mat, L in ((-.30, .130, k.iron, .17), (-.03, .105, k.iron, .15), (.205, .085, copper, .15)):
        hook(x)
        z = -.040 - L - r
        # The pan hangs flat against the wall, its inside to the wall.
        lathe('pan', [(0, .046), (r * .80, .046), (r * .87, .042), (r, .004), (r + .002, .001), (r - .004, .002), (r * .84, .038), (0, .041)], mat, at=(x, -.012, z), axis='y', steps=44)
        tube('handle', [(x, -.026, z + r - .006), (x, -.036, z + r + L * .5), (x, -.044, z + r + L - .016)], [.010, .0085, .011], mat, 10)
        lathe('eye', [(.0065, -.003), (.0115, -.003), (.0115, .003), (.0065, .003)], mat, at=(x, -.045, z + r + L), axis='y', steps=18, closed=True)
    for x, kind in ((.325, 'ladle'), (.390, 'slice')):
        hook(x)
        tube('stem', [(x, -.045, -.046), (x, -.040, -.30)], .0040, k.bolt, 8)
        lathe('eye', [(.006, -.002), (.010, -.002), (.010, .002), (.006, .002)], k.bolt, at=(x, -.045, -.038), axis='y', steps=14, closed=True)
        if kind == 'ladle':
            lathe('cup', [(.038 * math.cos(q), .038 * math.sin(q)) for q in [math.pi / 2 * i / 8 for i in range(9)]][::-1] + [(.036, .0)], k.bolt, at=(x, -.022, -.332), axis='y', steps=26)
        else:
            box('blade', (x - .036, -.041, -.395), (x + .036, -.0385, -.295), k.bolt, .001, 1)


def island(k):
    """A work table, 2000 x 900 mm: a thick wooden top on black steel, two drawers, a slatted shelf with crates and pots, wheels with brakes."""
    paints(k)
    wood = boards(k)
    k.pot = material('grey_enamel', '#3a3f40', .28, coat=.3)
    W, D, t = 2.00, .90, .060
    n = 7
    for i in range(n):
        y = -D / 2 + i * D / n
        plank('top', (-W / 2 + (.0, .003, .001)[i % 3], y + .0006, TOP - t), (W / 2 - (.002, 0, .003)[i % 3], y + D / n - .0006, TOP), wood, 'x', 40 + i, .0025)
    s = .045
    X, Y = W / 2 - .06, D / 2 - .06
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * X, sy * Y
            box('leg', (x - s / 2, y - s / 2, .11), (x + s / 2, y + s / 2, TOP - t), k.steel, .002, 1)
            # A caster.
            box('fork', (x - .021, y - .030, .058), (x - .017, y + .030, .112), k.bolt, .001, 1)
            box('fork', (x + .017, y - .030, .058), (x + .021, y + .030, .112), k.bolt, .001, 1)
            box('plate', (x - .030, y - .034, .108), (x + .030, y + .034, .113), k.bolt, .001, 1)
            lathe('wheel', [(0, -.014), (.030, -.014), (.044, -.013), (.0475, -.009), (.0475, .009), (.044, .013), (.030, .014), (0, .014)], k.iron, at=(x, y, .0475), axis='x', steps=32)
            lathe('axle', [(0, -.024), (.008, -.024), (.008, .024), (0, .024)], k.bolt, at=(x, y, .0475), axis='x', steps=14)
    for z in (TOP - t - .035, .245):
        for sy in (-1, 1):
            bar('rail', (-X, sy * Y, z), (X, sy * Y, z), .030, .070 if z > .5 else .036, k.steel, .002)
        for sx in (-1, 1):
            bar('rail', (sx * X, -Y, z), (sx * X, Y, z), .030, .070 if z > .5 else .036, k.steel, .002)
    for i in range(6):
        y = -Y + .035 + i * (2 * Y - .07) / 5
        plank('slat', (-X, y - .050, .264), (X, y + .050, .284), wood, 'x', 50 + i, .002)
    for x0, x1 in ((-.62, -.05), (.05, .62)):  # drawers, on the cook's side (+y)
        box('drawer', (x0, -.05, TOP - t - .150), (x1, Y + .012, TOP - t - .004), k.sheet, .003, 2)
        tube('pull', soft([((x0 + x1) / 2 - .09, Y + .010, TOP - t - .075), ((x0 + x1) / 2 - .09, Y + .040, TOP - t - .075), ((x0 + x1) / 2 + .09, Y + .040, TOP - t - .075), ((x0 + x1) / 2 + .09, Y + .010, TOP - t - .075)], .012, 4), .0055, k.brass_old, 10)
    # On the shelf: a crate and enamel.
    z = .284
    x0, x1, y0, y1 = -.80, -.32, -.20, .16
    for i in range(3):
        for y in (y0, y1):
            plank('slatc', (x0, y - .006, z + .004 + i * .078), (x1, y + .006, z + .004 + i * .078 + .066), wood, 'x', 100 + i, .0015)
        for x in (x0, x1):
            plank('slatc', (x - .006, y0, z + .004 + i * .078), (x + .006, y1, z + .004 + i * .078 + .066), wood, 'y', 104 + i, .0015)
    before = len(_objects())
    pans(k, -.18, .84, z, 9)
    for ob in _objects()[before:]:
        for v in ob.data.vertices:
            v.co.y += .33


def _objects():
    import bpy
    return list(bpy.context.scene.collection.objects)


MODELS = {
    'industrial-bench-drawers': drawers,
    'industrial-bench-open': open_bench,
    'industrial-bench-open-short': lambda k: open_bench(k, .75),
    'industrial-bench-corner': corner,
    'industrial-bench-sink': sink_bench,
    'industrial-kitchen-tap': kitchen_tap,
    'industrial-range': range_cooker,
    'industrial-fridge': fridge,
    'industrial-hood': hood,
    'industrial-pipe-shelf': pipe_shelf,
    'industrial-pan-rail': pan_rail,
    'industrial-island': island,
}
