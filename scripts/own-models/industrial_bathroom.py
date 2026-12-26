"""Design 5, Industrial: the bathroom's pieces, with their pipes in the open. Run through make.py.

A piece's back is towards +y (its wall at y = 0) and its front faces you (-y). Metres.
"""
import math
from mathutils import Vector
import bathroom
from shapes import box, lathe, loft, material, soft, tube
from industrial import bar, boards, bolt, lohi, materials, plank


def kit(k):
    """The shared materials; what other designs make of brass is black steel here, and teak is reclaimed wood."""
    materials(k)
    k.brass, k.teak = k.steel, boards(k)
    k.enamel = material('white_enamel', '#f1eee7', .10, coat=.5)
    k.shell = material('black_enamel', '#1d1e20', .30, .1, coat=.3)
    return k


def wheel(k, at, axis, r=.030):
    """A cross handle of aged brass on its spindle, as on an old boiler; `axis` = the way it points, e.g. '-y'."""
    c = Vector(at)
    n = Vector([(1 if a == axis[1] else 0) * (-1 if axis[0] == '-' else 1) for a in 'xyz'])
    u = n.orthogonal().normalized()
    v = n.cross(u)
    tube('spindle', [c, c + n * .040], .0055, k.brass_old, 12)
    tube('bonnet', [c, c + n * .014, c + n * .018], [.0145, .0145, .009], k.brass_old, 6)
    m = c + n * .038
    ring = [m + (u * math.cos(a) + v * math.sin(a)) * r for a in [2 * math.pi * i / 32 for i in range(33)]]
    tube('wheel', ring, .0045, k.brass_old, 8, caps=False)
    for i in range(4):
        a = math.pi / 2 * i + .4
        tube('spoke', [m, m + (u * math.cos(a) + v * math.sin(a)) * r], .0034, k.brass_old, 7)
    tube('hub', [m - n * .006, m + n * .007], .0095, k.brass_old, 14)


def tee(k, p, d, r=.0135, half=.024):
    """A screwed fitting on a pipe at p, along direction d."""
    p, d = Vector(p), Vector(d)
    tube('fitting', [p - d * half, p - d * (half - .004), p + d * (half - .004), p + d * half], [r + .001, r + .0055, r + .0055, r + .001], k.steel, 20)


def flange(k, x, z, r=.0135):
    lathe('flange', [(r, .026), (r + .006, .024), (r + .006, .008), (.034, .007), (.036, .005), (.036, 0)], k.steel, at=(x, 0, z), axis='y', steps=28)


def washstand(k, w):
    """A washstand on a black steel frame: a thick wooden top at 780 mm, a slatted shelf for towels."""
    kit(k)
    wood = k.teak
    D, H, t, e = .50, .78, .050, .030
    for i in range(3):
        y = -D + i * D / 3
        plank('top', (-w / 2, y + .0006, H - t), (w / 2, y + D / 3 - .0006, H), wood, 'x', 110 + i, .003)
    X = w / 2 - .035
    for sx in (-1, 1):
        for y in (-D + .035, -.030):
            box('leg', (sx * X - e / 2, y - e / 2, 0), (sx * X + e / 2, y + e / 2, H - t), k.steel, .002, 1)
        for z in (H - t - e / 2, .200):
            bar('rail', (sx * X, -D + .035, z), (sx * X, -.030, z), e, e, k.steel, .002)
    for y in (-D + .035, -.030):
        for z in (H - t - e / 2, .200):
            bar('rail', (-X, y, z), (X, y, z), e, e, k.steel, .002)
    for i in range(5):
        y = -D + .068 + i * (D - .133) / 4
        plank('slat', (-X + .010, y - .037, .215), (X - .010, y + .037, .233), wood, 'x', 120 + i, .002)
    tube('towelbar', soft([(-X + .06, -D + .022, H - .125), (-X + .06, -D - .030, H - .125), (X - .06, -D - .030, H - .125), (X - .06, -D + .022, H - .125)], .015, 4), .0065, k.steel, 12)


def basin(k):
    """An enamelled steel trough, 560 x 370 x 150 mm: white inside, black outside, with a rolled rim."""
    kit(k)

    def rect(w, d, z, r, n=8):
        pts = []
        for cx, cy, s in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 1), (-w / 2 + r, -d / 2 + r, 2), (w / 2 - r, -d / 2 + r, 3)):
            pts += [(cx + r * math.cos(math.pi / 2 * (s + i / (n - 1))), cy + r * math.sin(math.pi / 2 * (s + i / (n - 1))), z) for i in range(n)]
        return pts
    W, D, H = .56, .37, .15
    loft('outside', [rect(W - .13, D - .13, 0, .05), rect(W - .10, D - .10, .003, .05), rect(W - .070, D - .070, .030, .055), rect(W - .034, D - .034, H - .020, .06), rect(W - .030, D - .030, H - .010, .06)], k.shell, cap_end=False, sharp=60)
    loft('inside', [rect(W - .030, D - .030, H - .011, .06), rect(W - .004, D - .004, H - .008, .066), rect(W, D, H - .004, .068), rect(W - .004, D - .004, H, .066), rect(W - .022, D - .022, H, .060), rect(W - .032, D - .032, H - .004, .058),
                    rect(W - .064, D - .064, H * .55, .056), rect(W - .092, D - .092, .040, .055), rect(W - .125, D - .125, .021, .05), rect(W - .20, D - .20, .014, .04), rect(.12, .07, .0115, .02)], k.enamel, cap_start=False, sharp=70)
    lathe('waste', [(0, .0145), (.024, .0145), (.028, .0135), (.030, .010)], k.brass_old, steps=36)


def basin_tap(k):
    """A wall tap of black pipe: hot and cold come down the wall, each with its wheel, and meet in one spout. Its spout is at z = 0."""
    kit(k)
    r, y, L = .0135, -.055, .115
    for s in (-1, 1):
        x = s * L
        tube('pipe', soft([(x, 0, .115), (x, y, .115), (x, y, .030), (x * .0 + s * .02, y, .030)], .012, 5), r, k.steel, 18)
        flange(k, x, .115)
        tee(k, (x, y, .085), (0, 0, 1))
        tee(k, (x - s * .040, y, .030), (1, 0, 0))
        wheel(k, (x, y - .010, .085), '-y')
    tee(k, (0, y, .030), (1, 0, 0), half=.032)
    tube('spout', soft([(0, y, .030), (0, y - .150, .030), (0, y - .150, -.030)], .034, 7), .0125, k.steel, 20)
    tee(k, (0, y - .030, .030), (0, 1, 0))
    lathe('mouth', [(.0125, -.004), (.0150, -.002), (.0150, .012), (.0125, .014)], k.brass_old, at=(0, y - .150, -.032), steps=24)


def shower(k):
    """A shower of black pipe on the wall: two wheels, a riser, a wide round head at 2.05 m. A hand shower on a hose. Floor at z = 0."""
    kit(k)
    r, y, L = .0135, -.060, .125
    zm = 1.08
    for s in (-1, 1):
        x = s * L
        flange(k, x, zm - .12)
        tube('feed', soft([(x, 0, zm - .12), (x, y, zm - .12), (x, y, zm), (0, y, zm)], .012, 5), r, k.steel, 18)
        tee(k, (x, y, zm - .055), (0, 0, 1))
        tee(k, (x - s * .045, y, zm), (1, 0, 0))
        wheel(k, (x, y - .012, zm), '-y', .036)
    top = 2.17
    tube('riser', soft([(0, y, zm), (0, y, top), (0, y - .33, top), (0, y - .33, top - .075)], .055, 8), r, k.steel, 20)
    for z in (zm, 1.42, top - .10):
        tee(k, (0, y, z), (0, 0, 1))
    for z in (1.62, 1.98):  # clips to the wall
        tube('clip', [(0, y, z - .009), (0, y, z + .009)], r + .004, k.bolt, 18)
        tube('stay', [(0, y, z), (0, 0, z)], .005, k.bolt, 8)
        lathe('rose', [(0, .005), (.015, .005), (.017, .003), (.017, 0)], k.bolt, at=(0, 0, z), axis='y', steps=20)
    c = (0, y - .33, top - .135)
    lathe('head', [(0, .062), (.017, .062), (.019, .058), (.019, .040), (.030, .030), (.075, .020), (.122, .012), (.128, .008), (.128, 0), (.124, -.002), (.118, .002), (0, .002)], k.steel, at=c, steps=64)
    for q in range(1, 7):
        for i in range(q * 6):
            a = 2 * math.pi * i / (q * 6) + q * .5
            lathe('hole', [(0, .0012), (.0026, .0012), (.0030, .002)], k.bolt, at=(c[0] + q * .0178 * math.cos(a), c[1] + q * .0178 * math.sin(a), c[2]), steps=6)
    # The hand shower, on a hook beside the riser.
    hx = .235
    tube('hook', soft([(hx, 0, 1.50), (hx, -.050, 1.50), (hx, -.058, 1.522)], .008, 4), .006, k.steel, 12)
    lathe('rose', [(0, .006), (.018, .006), (.020, .004), (.020, 0)], k.steel, at=(hx, 0, 1.50), axis='y', steps=22)
    tube('handle', [(hx, -.056, 1.36), (hx, -.060, 1.46), (hx, -.070, 1.555)], [.0095, .0115, .010], k.steel, 18)
    lathe('hand', [(0, .030), (.036, .028), (.042, .022), (.042, .012), (.020, -.008), (0, -.010)], k.steel, at=(hx, -.068, 1.585), axis='y', steps=36)
    hose = []
    for i in range(41):
        t = i / 40
        hose.append((L + .010 + (hx - L - .010) * t + .050 * math.sin(math.pi * t), y + .006 * math.sin(math.pi * t) + .004 * t, (zm - .16) * (1 - t) + 1.36 * t - .42 * math.sin(math.pi * t) ** .85))
    tube('hose', hose, .0065, k.bolt, 10)
    tube('outlet', [(L, y, zm - .115), (L + .010, y, zm - .165)], .010, k.steel, 14)
    # A steel soap shelf on the riser.
    z = 1.30
    for i in range(5):
        bar('grid', (-.115, y - .030 - i * .022, z), (.115, y - .030 - i * .022, z), .006, .004, k.steel, .0008)
    tube('edge', soft([(0, y - .020, z), (.120, y - .020, z), (.120, y - .130, z), (-.120, y - .130, z), (-.120, y - .020, z), (0, y - .020, z)], .012, 4), .0045, k.steel, 8, caps=False)
    amber = material('amber_glass', '#6b3511', .08, coat=.5)
    label = material('label', '#e4dac4', .7)
    for x, rr, h in ((-.062, .030, .130), (.012, .030, .130)):
        lathe('bottle', [(0, 0), (rr - .002, 0), (rr, .002), (rr, h), (rr - .004, h + .010), (.012, h + .016), (.012, h + .022), (0, h + .022)], amber, at=(x, y - .075, z + .003), steps=30)
        lathe('cap', [(0, h + .022), (.0135, h + .022), (.0145, h + .023), (.0145, h + .043), (.0135, h + .044), (0, h + .044)], k.dark, at=(x, y - .075, z + .003), steps=20)
        lathe('label', [(rr + .0004, .032), (rr + .0004, .092)], label, at=(x, y - .075, z + .003), steps=30)
    cake = box('soap', (.055, y - .100, z + .003), (.105, y - .052, z + .030), k.enamel, .011, 4)
    return cake


def shower_screen(k, L=1.10, n=2, m=4):
    """A glazed screen of black steel bars, 2150 mm high and L long, n panes wide and m high. The wall is at y = 0; it stands along -y."""
    kit(k)
    glass = material('clear_glass', '#f3f8f6', .02, alpha=.09)
    H, f = 2.15, .036
    for y in (-f / 2, -L + f / 2):
        box('post', (-.016, y - f / 2, 0), (.016, y + f / 2, H), k.steel, .0018, 1)
    for z in (f / 2, H - f / 2):
        bar('rail', (0, -L + f, z), (0, -f, z), .032, f, k.steel, .0018)
    for i in range(1, n):
        y = -L * i / n
        box('bar', (-.011, y - .010, f), (.011, y + .010, H - f), k.steel, .0012, 1)
    for j in range(1, m):
        z = H * j / m
        bar('bar', (0, -L + f, z), (0, -f, z), .022, .020, k.steel, .0012)
    from shapes import add
    add('pane', [(0, -f, f), (0, -L + f, f), (0, -L + f, H - f), (0, -f, H - f)], [(0, 1, 2, 3)], glass, smooth=False)


def bathtub(k):
    """A cast-iron bath on four feet, 1700 x 760 mm: black outside, white enamel inside, a thick rolled rim that rises at one end."""
    kit(k)
    X, Y, Z0, H = .85, .38, .115, .600
    rim = lambda x: .075 * max(0, x / X) ** 2.2  # one end is higher, to lean against
    def oval(sx, sy, z, lift=1.0, power=2.7, n=96):
        return [(x, y, zz + rim(x) * lift) for x, y, zz in bathroom.oval(X * sx, Y * sy, z, power, n)]
    out = [(.60, .52, Z0), (.68, .62, Z0 + .006), (.755, .725, Z0 + .035), (.82, .80, Z0 + .10), (.875, .865, Z0 + .20), (.915, .91, Z0 + .31), (.945, .94, H - .055), (.952, .948, H - .030)]
    rows = [oval(a, b, z, max(0, (z - Z0) / (H - Z0))) for a, b, z in bathroom.smooth([list(q) for q in out], 3)]
    loft('shell', rows, k.shell, cap_end=False, sharp=70)
    roll = []
    for i in range(13):  # the rim: a thick bead
        a = math.radians(250 - 310 * i / 12)
        roll.append(oval(.965 + .035 * -math.cos(a) * -1 * .9, .958 + .072 * .5 * math.cos(a) * .95, H - .018 + .022 * math.sin(a)))
    inner = [(.915, .885, H - .055), (.895, .868, H - .14), (.86, .835, H - .25), (.79, .765, Z0 + .145), (.68, .655, Z0 + .075), (.52, .49, Z0 + .045), (.32, .30, Z0 + .036), (.10, .10, Z0 + .034)]
    rows = roll + [oval(a, b, z, max(0, (z - Z0) / (H - Z0))) for a, b, z in bathroom.smooth([[.922, .893, H - .034]] + [list(q) for q in inner], 3)]
    loft('enamel', rows, k.enamel, cap_start=False, sharp=75)
    lathe('waste', [(0, .006), (.026, .006), (.031, .0045), (.033, .001)], k.brass_old, at=(-.42, 0, Z0 + .037), steps=36)
    # Feet: a ball under a bracket with a scroll.
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = Vector((sx * .51, sy * .21, 0))
            d = Vector((sx * .35, sy * .94, 0)).normalized()
            path = [c + d * .055 + Vector((0, 0, .018)), c + d * .058 + Vector((0, 0, .055)), c + d * .030 + Vector((0, 0, .100)), c + d * .026 + Vector((0, 0, .150)), c + d * .034 + Vector((0, 0, .205))]
            tube('leg', soft(path, .03, 5), [.021 - .0004 * i for i in range(len(soft(path, .03, 5)))], k.iron, 14)
            p = c + d * .055
            lathe('ball', [(0, 0)] + [(.027 * math.sin(a), .027 - .027 * math.cos(a)) for a in [math.pi * i / 12 for i in range(1, 12)]] + [(0, .054)], k.iron, at=(p.x, p.y, 0), steps=22)
    # The waste pipe, down to the floor.
    tube('drain', soft([(-.42, 0, Z0 + .02), (-.42, 0, .055), (-.60, 0, .055), (-.60, 0, 0)], .025, 5), .021, k.bolt, 14)
    # A board across it with a candle and a sponge.
    plank('board', (-.06, -.43, H + .012), (.15, .43, H + .036), k.teak, 'y', 130, .004)
    for s in (-1, 1):
        plank('grip', (-.06, s * .325 - .010, H - .014), (.15, s * .325 + .010, H + .013), k.teak, 'x', 131, .002)
    amber = material('amber_glass', '#6b3511', .08, coat=.5)
    lathe('candle', [(0, 0), (.034, 0), (.037, .003), (.037, .085), (.0345, .085), (.0345, .058), (0, .058)], amber, at=(.045, .19, H + .036), steps=36)
    lathe('wax', [(0, .060), (.034, .060)], material('wax', '#f3e9d4', .6), at=(.045, .19, H + .036), steps=28)
    sponge = material('sponge', '#b08a55', .98, maps=(None, f'{k.tex}/terry-n.png', None), bump=1.4)
    lathe('sponge', [(0, 0), (.046, .004), (.062, .024), (.058, .048), (.036, .064), (0, .068)], sponge, at=(.045, -.16, H + .036), steps=24, scale=(1, 1.25))


def tub_filler(k):
    """A bath filler of black pipe standing on the floor, 1050 mm: two wheels, a bent spout towards you (-y), a hand shower on a hook."""
    kit(k)
    r = .0150
    for s in (-1, 1):
        x = s * .085
        lathe('rose', [(r, .012), (.034, .010), (.037, .007), (.037, 0)], k.steel, at=(x, 0, 0), steps=28)
        tube('riser', soft([(x, 0, 0), (x, 0, .80), (0, 0, .80)], .014, 5), r, k.steel, 20)
        tee(k, (x, 0, .30), (0, 0, 1), r)
        tee(k, (x, 0, .72), (0, 0, 1), r)
        wheel(k, (x, -.012, .72), '-y', .036)
    tee(k, (0, 0, .80), (1, 0, 0), r, .032)
    tube('spout', soft([(0, 0, .80), (0, 0, 1.00), (0, -.235, 1.00), (0, -.235, .915)], .075, 9), r, k.steel, 22)
    tee(k, (0, 0, .87), (0, 0, 1), r)
    lathe('mouth', [(r, -.004), (r + .003, -.002), (r + .003, .014), (r, .016)], k.brass_old, at=(0, -.235, .915), steps=24)
    tube('hook', soft([(.02, 0, .93), (.075, 0, .93), (.075, -.022, .955)], .008, 4), .006, k.steel, 10)
    tube('handle', [(.075, .060, .925), (.075, -.010, .955), (.075, -.090, .975)], [.010, .012, .0105], k.steel, 16)
    lathe('hand', [(0, .016), (.020, .014), (.038, .002), (.038, -.008), (.034, -.012), (0, -.012)], k.steel, at=(.075, -.118, .975), steps=32)
    hose = [(.075 + .045 * math.sin(math.pi * t) + .010 * t, .062 - .040 * t + .03 * math.sin(math.pi * t), .925 - .165 * t - .42 * math.sin(math.pi * t) ** .85) for t in [i / 36 for i in range(37)]]
    tube('hose', hose, .0062, k.bolt, 10)


def towel_ladder(k):
    """A towel warmer of black pipe, 550 x 1150 mm, fed from the floor by its own pipes, with a bath towel over it. Its bottom is 0.55 m up."""
    kit(k)
    W, y, z0, z1, r = .50, -.075, .55, 1.70, .0165
    for s in (-1, 1):
        x = s * W / 2
        tube('post', soft([(x, y, 0), (x, y, z1)], .01), r, k.steel, 18)
        lathe('rose', [(r, .012), (.036, .010), (.039, .007), (.039, 0)], k.steel, at=(x, y, 0), steps=26)
        lathe('cap', [(r + .005, 0), (r + .006, .003), (r + .006, .018), (r, .026), (0, .028)], k.steel, at=(x, y, z1 - .010), steps=20)
        for z in (z0 + .05, z1 - .10):
            tube('stay', [(x, y, z), (x, 0, z)], .008, k.steel, 12)
            lathe('rose2', [(0, .007), (.022, .007), (.024, .005), (.024, 0)], k.steel, at=(x, 0, z), axis='y', steps=22)
        tee(k, (x, y, .30), (0, 0, 1), r)
    wheel(k, (-W / 2, y - .014, .30), '-y', .030)
    for z in (z0, z0 + .155, z0 + .31, z0 + .465, z0 + 1.07):
        tube('rung', [(-W / 2, y, z), (W / 2, y, z)], .0115, k.steel, 16)
        for s in (-1, 1):
            tee(k, (s * W / 2, y, z), (0, 0, 1), r, .022)
    # The towel hangs over the rung at 1.62 m, drawn by the same function as the other designs' towels.
    import bpy
    before = set(bpy.data.objects)
    bathroom.cloth(k, 'towel_charcoal', '#5b5853', .40, .56, .44, seed=6)
    for ob in [o for o in bpy.data.objects if o not in before]:
        for v in ob.data.vertices:
            v.co.z += z0 + 1.07
            v.co.x += .01


def shelf_rail(k):
    """A small steel wall shelf with a rail under it, 600 mm: folded face cloths, a jar. The shelf's top is at z = 0."""
    kit(k)
    plank('board', (-.30, -.170, -.022), (.30, -.004, 0), k.teak, 'x', 140, .002)
    for s in (-1, 1):
        x = s * .24
        bar('up', (x, -.003, -.105), (x, -.003, -.004), .026, .005, k.steel, .001)
        bar('arm', (x, -.168, -.0255), (x, -.002, -.0255), .026, .006, k.steel, .001)
        tube('brace', [(x, -.004, -.098), (x, -.150, -.030)], .005, k.steel, 10)
    tube('rail', [(-.24, -.140, -.052), (.24, -.140, -.052)], .006, k.steel, 12)


MODELS = {
    'industrial-washstand-small': lambda k: washstand(k, .85),
    'industrial-washstand': lambda k: washstand(k, 1.25),
    'industrial-washstand-double': lambda k: washstand(k, 1.90),
    'industrial-basin': basin,
    'industrial-basin-tap': basin_tap,
    'industrial-shower': shower,
    'industrial-shower-screen': shower_screen,
    'industrial-shower-screen-short': lambda k: shower_screen(k, .74, 1, 3),
    'industrial-bathtub': bathtub,
    'industrial-tub-filler': tub_filler,
    'industrial-towel-ladder': towel_ladder,
}
