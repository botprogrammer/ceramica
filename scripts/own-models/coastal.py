"""Design 4, Coastal: loose white linen, rattan, pale wood, soft blue.

    pip install bpy pillow numpy                         (Python 3.13)
    python scripts/own-models/coastal.py                 every model, into assets-src/ceramica/
    python scripts/own-models/coastal.py coastal-sofa    just that one
    node scripts/build-coastal.mjs                       then packs them for the web

A piece's front faces you (-y). What stands on the floor has z = 0 there; what hangs
from the ceiling has z = 0 at the ceiling; what stands in a niche has y = 0 at the
wall's face and reaches back to +y.
"""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
import textures  # noqa: E402
from shapes import add, apply, box, clean, lathe, loft, material, save, start, tube, wood_uv  # noqa: E402
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken  # noqa: E402

OUT = os.path.abspath(os.path.join(HERE, '..', '..', 'assets-src', 'ceramica'))
TAU = 2 * math.pi


# ---------------------------------------------------------------- textures

def stripes(size=512, seed=61):
    """White linen with thin woven blue stripes (0.16 m of it)."""
    colour, normal = textures.chunky(size, 60, seed, (240, 237, 229), .45)
    a = np.asarray(colour).astype(float)
    x = np.arange(size) / size * 60  # threads
    k = x % 10
    blue = ((k < 2) | ((k >= 3) & (k < 4))).astype(float)[None, :, None]
    a = a * (1 - blue) + a * blue * np.array([.58, .70, .80])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), normal


def artwork(w=900, h=1200, seed=5):
    """Our own picture for the frame: washes of blue ink on cotton paper, a quiet horizon."""
    rng = np.random.default_rng(seed)
    n = textures.noise
    s = (h, w)
    y = np.linspace(0, 1, h)[:, None] + .012 * n(s, (5, 4), rng) + .004 * n(s, (40, 30), rng)
    paper = np.array([240, 236, 227.])
    out = np.ones((h, w, 3)) * paper
    out += (4 * n(s, (260, 200), rng) + 3 * n(s, (90, 70), rng))[..., None]
    for top, foot, ink, much in ((.50, .60, (92, 126, 152), .85), (.575, .72, (132, 163, 183), .70), (.69, .80, (176, 196, 206), .60), (.30, .40, (196, 209, 214), .35)):
        bleed = .010 + .02 * (n(s, (3, 7), rng) + 1)
        body = np.clip((y - top) / .004, 0, 1) * np.clip((foot + .03 * n(s, (2, 5), rng) - y) / bleed, 0, 1)
        wash = much * (.72 + .22 * n(s, (6, 9), rng) + .10 * n(s, (50, 60), rng))
        edge = .16 * np.exp(-((y - top) / .006) ** 2)  # ink gathers at the edge of a wash
        a = np.clip(body * (wash + edge), 0, 1)[..., None]
        out = out * (1 - a) + np.array(ink, float) * a
    margin = 60
    m = np.zeros(s)
    m[margin:-margin, margin:-margin] = 1
    out = out * m[..., None] + (paper + 5) * (1 - m[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def pictures():
    os.makedirs(OUT, exist_ok=True)

    def put(names, images):
        for name, image in zip(names, images):
            image.save(f'{OUT}/c-{name}.png')
    put(('pale', 'pale-n', 'pale-orm'), textures.wood(1024, 47, ((158, 130, 98), (208, 184, 150), (232, 214, 186)), .60, .62, .16, .62))
    put(('rattan', 'rattan-n', 'rattan-orm'), textures.wood(512, 53, ((146, 108, 70), (197, 163, 117), (223, 195, 152)), .56, .80, .10, .48))
    put(('linen', 'linen-n'), textures.chunky(768, 46, 71, (246, 243, 236), .6))
    put(('blue', 'blue-n'), textures.chunky(512, 48, 72, (160, 179, 192), .9))
    put(('deep', 'deep-n'), textures.chunky(512, 48, 73, (112, 138, 157), .9))
    put(('stripe', 'stripe-n'), stripes())
    cane, cane_n = textures.cane()
    a = np.asarray(cane).astype(float)
    hole = a[..., 0] == 74  # what shows through the weave: soft shade, not black
    a = a * 1.06 + 8
    a[hole] = (98, 74, 52)
    put(('cane', 'cane-n'), (Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), cane_n))
    artwork().save(f'{OUT}/c-art.png')
    textures.terry().save(f'{OUT}/terry-n.png')


class Kit:
    """The shared materials, made afresh for each file (only the ones used are saved)."""
    def __init__(self):
        def maps(name, orm=False):
            return f'{OUT}/c-{name}.png', f'{OUT}/c-{name}-n.png', f'{OUT}/c-{name}-orm.png' if orm else None
        self.pale = material('pale_wood', '#d0b896', .62, maps=maps('pale', True), bump=.5)
        self.rattan = material('rattan', '#c9a06b', .48, maps=maps('rattan', True), bump=.5)
        self.linen = material('white_linen', '#f3f0e9', .95, maps=maps('linen'), bump=1.0)
        self.blue = material('blue_linen', '#96afc2', .95, maps=maps('blue'), bump=.8)
        self.deep = material('deep_linen', '#68869e', .95, maps=maps('deep'), bump=.8)
        self.stripe = material('striped_linen', '#f0ede5', .95, maps=maps('stripe'), bump=.7)
        self.cane = material('cane', '#d6b07a', .6, maps=maps('cane'), bump=.7)
        self.clay = material('white_clay', '#efeae0', .82)
        self.glaze = material('blue_glaze', '#93a9b4', .22, coat=.4)
        self.dark = material('dark_gap', '#3a3027', .9)
        self.cord = material('cord', '#e4dccd', .9)
        self.white = material('white_paint', '#f1eee7', .45)
        self.sea = material('sea_paint', '#93a9b5', .45)
        self.stone = material('white_stone', '#f0ece4', .24, coat=.2)
        self.ceramic = material('ceramic', '#f4f2ec', .07, coat=.3)
        # The fittings share their shapes with Warm Modern (bathroom.py, kitchen.py), which ask for
        # these by name: here wood is pale oak and metal is brushed nickel.
        self.tex = OUT
        self.teak = self.pale
        self.brass = self.nickel = material('brushed_nickel', '#cbc6bc', .30, metal=1)
        self.opal = material('opal_glass', '#fff6e8', .25, emit='#ffdfb0', emit_strength=1.0)


# ------------------------------------------------------------------ pieces

def pole(name, pts, r, mat, sides=8, seed=0):
    return wood_uv(tube(name, pts, r, mat, sides), 'z', size=.35, seed=seed)


def ring_pts(rx, ry, z, n=64, a0=0.0, a1=TAU):
    return [(rx * math.cos(a0 + (a1 - a0) * i / n), ry * math.sin(a0 + (a1 - a0) * i / n), z) for i in range(n + 1)]


def binding(at, along, r, mat, turns=5, wire=.0024):
    """Split cane wound round a joint: a short coil about the direction `along`."""
    from mathutils import Vector
    t = Vector(along).normalized()
    u = t.orthogonal().normalized()
    v = t.cross(u)
    c = Vector(at)
    n = turns * 10
    pts = [c + t * ((i / n - .5) * turns * wire * 1.9) + (u * math.cos(TAU * turns * i / n) + v * math.sin(TAU * turns * i / n)) * (r + wire * .4) for i in range(n + 1)]
    return pole('binding', pts, wire, mat, 5)


def skirt(name, hx0, hx1, hy0, hy1, top, mat, step=.022, seed=3, corner=.03):
    """The hem of a loose cover: a band of cloth sewn on at `top`, hanging in soft folds to just above the floor."""
    rng = random.Random(seed)
    # Round the piece once, with rounded corners.
    path = []
    for cx, cy, a in ((hx1 - corner, hy0 + corner, -90), (hx1 - corner, hy1 - corner, 0), (hx0 + corner, hy1 - corner, 90), (hx0 + corner, hy0 + corner, 180)):
        path += [(cx + corner * math.cos(math.radians(a + q * 22.5)), cy + corner * math.sin(math.radians(a + q * 22.5)), math.radians(a + q * 22.5)) for q in range(5)]
    dense = []
    for (xa, ya, aa), (xb, yb, ab) in zip(path, path[1:] + path[:1]):
        d = math.hypot(xb - xa, yb - ya)
        n = max(1, round(d / step))
        for i in range(n):
            t = i / n
            dense.append((xa + (xb - xa) * t, ya + (yb - ya) * t, aa + ((ab - aa + math.pi) % TAU - math.pi) * t, d / n))
    n, h = len(dense), top - .012
    rows = round(h / step)
    verts, uvs, run = [], [], 0.0
    ph = [rng.random() * TAU for _ in range(4)]
    for x, y, a, d in dense:
        w = .5 * math.sin(run * 13 + ph[0]) + .3 * math.sin(run * 29 + ph[1]) + .5 * math.sin(run * 5 + ph[2])
        for j in range(rows + 1):
            t = j / rows
            out = .003 + .008 * t * (1 + w)
            verts.append((x + math.cos(a) * out, y + math.sin(a) * out, top - h * t))
            uvs.append((run / .16, t * h / .16))
        run += d
    faces = [(i * (rows + 1) + j, i * (rows + 1) + j + 1, ((i + 1) % n) * (rows + 1) + j + 1, ((i + 1) % n) * (rows + 1) + j) for i in range(n) for j in range(rows)]
    ob = add(name, verts, faces, mat)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        lay.data[l.index].uv = uvs[l.vertex_index]
    # Sewn on along its top row; the rest is left to fall.
    g = ob.vertex_groups.new(name='pin')
    g.add([i * (rows + 1) for i in range(n)] + [i * (rows + 1) + 1 for i in range(n)], 1, 'REPLACE')
    m = ob.modifiers.new('cloth', 'CLOTH')
    m.settings.vertex_group_mass = 'pin'
    m.settings.quality, m.settings.mass, m.settings.air_damping = 6, .3, 4
    m.settings.tension_stiffness = m.settings.compression_stiffness = m.settings.shear_stiffness = 14
    m.settings.bending_stiffness = .15
    m.settings.shrink_min = -.012
    m.collision_settings.distance_min = .004
    m.point_cache.frame_end = 45
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, 45
    for f in range(1, 46):
        sc.frame_set(f)
    apply(ob)
    sc.frame_set(1)
    return thicken(ob, .0035, 0)


def sofa(k, width, seats, seed=0, throw=True):
    """A deep, low sofa in a loose cover of white linen that hangs to the floor.

    Everything soft is blown up or let fall by the cloth simulation. The cushions are filled
    full, so they are round and smooth; the cover under them is a little looser.
    """
    D, ARM, BACK, SEAM = 1.00, .22, .22, .285   # depth, thickness of arms and back, height of the skirt's seam
    front, back = -D / 2, D / 2
    W = width / 2
    # What the cover hangs from, and a hint of feet in its shadow.
    core = box('core', (-W + .03, front + .03, .03), (W - .03, back - .03, SEAM + .02), k.linen, .03, 4)
    collide(core, .004)
    skirt('skirt', -W + .008, W - .008, front + .012, back - .008, SEAM + .004, k.linen, seed=seed + 3)
    core.modifiers.clear()
    bpy.data.objects.remove(core, do_unlink=True)

    def soft(name, w, d, h, at, fill, give, n, mat=k.linen, tilt=0, spin=0, roll=0, corner=.05, bend=.9, stiff=26, step=.022, welt=.0038, smooth=0):
        for ob in box_cushion(name, w, d, h, mat, fill=fill, seed=seed + n, corner=corner, give=give, bend=bend, stiff=stiff, step=step, frames=34, welt=welt, smooth=smooth):
            move(ob, at, tilt=tilt, spin=spin, roll=roll)

    # The deck, the back and the arms, each in its own part of the cover.
    soft('deck', 2 * W - .03, D - .03, .10, (0, 0, SEAM + .045), .3, 0, 1, bend=3, stiff=60, step=.04, welt=.0042)
    soft('back', 2 * W - .02, BACK, .50, (0, back - BACK / 2 - .005, SEAM + .245), .9, 0, 2, corner=.07, bend=3, stiff=50, step=.026)
    for s in (-1, 1):
        soft(f'arm{s}', ARM, D - .02, .33, (s * (W - ARM / 2 - .004), 0, SEAM + .165), 1.0, 0, 5 + s, corner=.07, bend=3, stiff=50, step=.024)
    # Loose cushions.
    inner = 2 * W - 2 * ARM - .03
    w = inner / seats
    for i in range(seats):
        x = -inner / 2 + w * (i + .5)
        lean = (-1, .6, -.4)[i % 3]
        soft(f'seat{i}', w - .002, D - BACK - .035, .165, (x, front + (D - BACK) / 2 + .002, SEAM + .155), 1.7, .004, 10 + i, corner=.06, bend=5, stiff=60, step=.02, smooth=14)
        soft(f'cushion{i}', w - .012, .50, .16, (x + .004 * lean, back - BACK - .115, SEAM + .455), 2.6, .004, 20 + i, tilt=76, spin=lean * .8, roll=lean * .5, corner=.08, bend=5, stiff=55, step=.02, smooth=14)
    # Cushions somebody left there.
    top = SEAM + .25
    x0 = -inner / 2
    move(pillow('blue', .52, .52, k.blue, fill=.95, seed=seed + 4, uv=.16), (x0 + .23, back - BACK - .365, top + .213), tilt=64, spin=-14, roll=6)
    move(pillow('stripe', .46, .46, k.stripe, fill=.95, seed=seed + 6, uv=.16), (x0 + .50, back - BACK - .500, top + .180), tilt=58, spin=-4, roll=-5)
    move(pillow('deep', .58, .36, k.deep, fill=.9, seed=seed + 9, uv=.16), (-x0 - .36, back - BACK - .385, top + .150), tilt=60, spin=9, roll=3)
    if throw:
        # A light blue throw, let fall over the right arm. The hidden shapes are only there to fall on.
        sc = [o for o in bpy.context.scene.collection.objects if o.type == 'MESH' and o.name.split('.')[0] in ('arm1', f'seat{seats - 1}', 'deck', 'skirt')]
        for ob in sc:
            collide(ob, .005, 70)
        floor = box('hit_floor', (-3, -3, -.1), (3, 3, .004), k.dark, 0)
        collide(floor, .004)
        cloth = sheet('throw', -.62, .62, -.24, .24, 0, .020, k.blue, uv=.16, wave=.016, seed=seed + 5)
        ends = [[v.index for v in cloth.data.vertices if abs(v.co.x - x) < 1e-4] for x in (-.62, .62)]
        move(cloth, (W - ARM / 2 - .14, front + .34, SEAM + .44), spin=3)
        simulate(cloth, 70, mass=.4, stiff=14, bend=.25, shrink=-.05, distance=.005, self_distance=.006)
        rng = random.Random(seed)
        for e in ends:
            edge = [cloth.data.vertices[i].co.copy() for i in e]
            for a, b in zip(edge, edge[1:]):
                p = a.lerp(b, .5)
                q = (p.x + (rng.random() - .5) * .012, p.y + (rng.random() - .5) * .012, max(.004, p.z - .05 * (.85 + .3 * rng.random())))
                tube('fringe', [p, p.lerp(type(p)(q), .5), q], [.0026, .0022, .0028], k.blue, 5)
        thicken(cloth, .006, 0)
        for ob in sc:
            ob.modifiers.clear()
        bpy.data.objects.remove(floor, do_unlink=True)


def sofa_large(k):
    """Three seats, 2.44 m."""
    sofa(k, 2.44, 3)


def sofa_small(k):
    """Two seats, 1.86 m, for the cosy room."""
    sofa(k, 1.86, 2, seed=40)


def lounge_chair(k):
    """A round rattan chair: one long pole bends round as arms and back, on a fan of thin canes."""
    n = 72
    # The rail, seen from above, is open at the front; it rises from the arms to the back.
    a0, a1 = math.radians(-62), math.radians(242)

    def rail(t, grow=0.0):
        a = a0 + (a1 - a0) * t
        up = .5 - .5 * math.cos(TAU * t)            # 0 at the front ends, 1 in the middle of the back
        rx, ry = .375 + .015 * up + grow, .365 + .065 * up + grow
        return rx * math.cos(a), ry * math.sin(a), .565 + .235 * up ** 1.5

    def seat(t, r=1.0, z=.335):
        a = a0 + (a1 - a0) * t
        return .315 * r * math.cos(a), .310 * r * math.sin(a), z
    top = [rail(i / n) for i in range(n + 1)]
    # The front ends roll over and run down to the floor as the front legs.
    (xl, yl, zl), (xr, yr, zr) = top[0], top[-1]
    leg = lambda x, y, z: [(x * .97, y - .035, z - .012), (x * .93, y - .050, z - .055), (x * .90, y - .045, .34), (x * .93, y - .060, 0)]
    whole = [tuple(p) for p in leg(xl, yl, zl)[::-1]] + top + leg(xr, yr, zr)
    # Smooth the joins a little.
    for _ in range(2):
        whole = [whole[0]] + [tuple((a + 2 * b + c) / 4 for a, b, c in zip(p, q, r)) for p, q, r in zip(whole, whole[1:], whole[2:])] + [whole[-1]]
    pole('rail', whole, .0155, k.rattan, 14, 1)
    second = [(xl * .925, yl - .046, zl - .060)] + [tuple(c - (0, 0, .031)[i] for i, c in enumerate(rail(i2 / n, -.002))) for i2 in range(3, n - 2)] + [(xr * .925, yr - .046, zr - .060)]
    pole('rail2', second, .0105, k.rattan, 10, 2)
    # The seat's ring, all the way round, and a second one lower down.
    for z, r, thick in ((.335, 1.0, .015), (.300, .985, .010)):
        pole('hoop', [(p[0], p[1], z) for p in ring_pts(.315 * r, .310 * r, z)], thick, k.rattan, 12, 3)
    # Thin canes fan out from the seat to the rail, bulging a little.
    canes = 34
    for i in range(canes + 1):
        t = .035 + .93 * i / canes
        x0, y0, z0 = seat(t)
        x1, y1, z1 = rail(t)
        pts = []
        for j in range(9):
            u = j / 8
            bulge = .030 * math.sin(math.pi * u)
            x, y, z = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - .02 - z0) * u
            m = math.hypot(x, y) or 1
            pts.append((x + x / m * bulge, y + y / m * bulge, z))
        pole('cane', pts, .0052, k.rattan, 7, 10 + i)
    # A band of split cane wound half way up ties them together.
    for lift in (.47, .485):
        band = []
        for i in range(n + 1):
            t = .035 + .93 * i / n
            (x0, y0, z0), (x1, y1, z1) = seat(t), rail(t)
            u = (lift + .05 * math.sin(math.pi * t) - z0) / (z1 - .02 - z0)
            x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
            m = math.hypot(x, y)
            b = .030 * math.sin(math.pi * u) + (.006 if lift < .48 else -.006)
            band.append((x + x / m * b, y + y / m * b, z0 + (z1 - .02 - z0) * u))
        band = [(xl * .905, yl - .046, band[0][2])] + band + [(xr * .905, yr - .046, band[-1][2])]
        pole('band', band, .0042, k.rattan, 6, 5)
    # Back legs, stretchers and their bindings.
    for s in (-1, 1):
        x, y, _ = seat(.5 + s * .17)
        pole('leg', [(x * .97, y * .97, .345), (x * 1.02, y * 1.04, .18), (x * 1.12, y * 1.16, 0)], .0145, k.rattan, 12, 6 + s)
        binding((x * .98, y * .98, .325), (0, 0, 1), .020, k.rattan, 6)
        fx, fy = s * abs(xr) * .905, yr - .048
        binding((fx, fy, .335), (0, 0, 1), .019, k.rattan, 7)
        pole('stretch', [(fx, fy, .335), (s * .27, -.17, .322)], .010, k.rattan, 8, 8)
        pole('side', [(fx * 1.01, fy, .15), (x * 1.04, y * 1.07, .15)], .0095, k.rattan, 8, 9)
    pole('front', [(-abs(xr) * .90, yr - .045, .322), (abs(xr) * .90, yr - .045, .322)], .012, k.rattan, 10, 4)
    # The seat itself: canes side by side, under the cushion.
    for i in range(13):
        x = -.27 + .045 * i
        y = .30 * math.sqrt(max(0, 1 - (x / .315) ** 2))
        pole('slat', [(x, -y, .333), (x, y, .333)], .0065, k.rattan, 6, 40 + i)
    # A round, loose cushion and a small one for the back.
    for ob in box_cushion('pad', .60, .60, .105, k.linen, fill=1.0, seed=3, corner=.292, give=0, bend=2.2, stiff=45, welt=.0036):
        move(ob, (0, -.012, .402))
    move(pillow('blue', .44, .40, k.blue, fill=1.0, seed=8, uv=.16), (.01, .185, .600), tilt=68, spin=4, roll=-3)


def dining_chair(k):
    """A rattan dining chair, 0.82 m high: bent poles, a woven cane seat and back."""
    w, d, sh = .225, .215, .452
    for s in (-1, 1):
        pole('back_leg', [(s * .205, .265, 0), (s * .212, .222, .24), (s * .215, .205, sh), (s * .213, .222, .62), (s * .196, .262, .790)], .0145, k.rattan, 12, 1 + s)
        pole('front_leg', [(s * .222, -.214, 0), (s * .186, -.170, sh - .004)], .0145, k.rattan, 12, 4 + s)
        pole('side_low', [(s * .213, -.203, .19), (s * .211, .228, .19)], .009, k.rattan, 8, 7)
        # A curved brace under the seat, bound at both ends.
        pole('brace', [(s * .200, -.186, .29), (s * .206, -.135, .395), (s * .214, -.050, sh - .024)], .0075, k.rattan, 8, 8)
        pole('brace', [(s * .2125, .214, .29), (s * .215, .150, .395), (s * .218, .070, sh - .024)], .0075, k.rattan, 8, 9)
        binding((s * .1885, -.173, sh - .036), (0, 0, 1), .0165, k.rattan, 6)
        binding((s * .215, .205, sh - .030), (0, 0, 1), .0165, k.rattan, 6)
    pole('low_f', [(-.210, -.199, .245), (.210, -.199, .245)], .009, k.rattan, 8, 10)
    pole('low_b', [(-.212, .222, .245), (.212, .222, .245)], .009, k.rattan, 8, 11)

    def squarish(rx, ry, z, m=64, p=3.4, cy=0.0):
        out = []
        for i in range(m + 1):
            a = TAU * i / m
            c, q = math.cos(a), math.sin(a)
            out.append((rx * math.copysign(abs(c) ** (2 / p), c), cy + ry * math.copysign(abs(q) ** (2 / p), q), z))
        return out
    pole('seat_rim', squarish(w, d, sh), .0135, k.rattan, 12, 12)
    pole('seat_rim2', squarish(w - .010, d - .010, sh - .022), .008, k.rattan, 8, 13)

    def woven(outline, centre):
        ob = add('weave', [centre] + outline[:-1], [(0, i + 1, (i + 1) % (len(outline) - 1) + 1) for i in range(len(outline) - 1)], k.cane, smooth=False)
        lay = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops:
            c = ob.data.vertices[l.vertex_index].co
            lay.data[l.index].uv = (c.x / .10, (c.y if abs(outline[0][2] - outline[20][2]) < 1e-6 else c.z) / .10)
        m = ob.modifiers.new('thick', 'SOLIDIFY')
        m.thickness = .004
        apply(ob)
    woven(squarish(w - .008, d - .008, sh + .003), (0, 0, sh + .001))
    # The back: a bowed frame with cane in it.
    lean = lambda z: .206 + (z - .52) * .20 + (z - .52) ** 2 * .28
    top_, low_ = .800, .530
    frame = []
    for i in range(65):
        a = TAU * i / 64
        c, q = math.cos(a), math.sin(a)
        x = .200 * math.copysign(abs(c) ** (2 / 4.2), c)
        z = (top_ + low_) / 2 + (top_ - low_) / 2 * math.copysign(abs(q) ** (2 / 3.6), q)
        frame.append((x, lean(z) + .030 * (1 - (x / .2) ** 2), z))
    pole('back_rim', frame, .0125, k.rattan, 12, 14)
    cols, rows = 16, 10
    v, uv, f = [], [], []
    for j in range(rows + 1):
        z = low_ + .004 + (top_ - low_ - .008) * j / rows
        q = abs((z - (top_ + low_) / 2) / ((top_ - low_) / 2))
        half = .197 * max(0, 1 - q ** 3.6) ** (1 / 4.2) if q < 1 else 0
        half = max(half, .06)
        for i in range(cols + 1):
            x = -half + 2 * half * i / cols
            v.append((x, lean(z) + .030 * (1 - (x / .2) ** 2), z))
            uv.append((x / .10, z / .10))
    for j in range(rows):
        for i in range(cols):
            a = j * (cols + 1) + i
            f.append((a, a + 1, a + cols + 2, a + cols + 1))
    ob = add('back_weave', v, f, k.cane)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        lay.data[l.index].uv = uv[l.vertex_index]
    m = ob.modifiers.new('thick', 'SOLIDIFY')
    m.thickness = .004
    apply(ob)
    # A thin linen pad on the seat.
    for ob in box_cushion('pad', .41, .39, .034, k.linen, fill=.5, seed=6, corner=.07, give=-.01, bend=1.2, welt=.003):
        move(ob, (0, -.004, sh + .022))


def lattice_lamp(k, r, h, drop, strips=30):
    """A woven hanging lamp: thin rattan crossing both ways over a dome, bound at both rims. z = 0 is the ceiling."""
    z1, z0 = -drop + h, -drop                     # the top and the bottom of the shade
    lathe('rose', [(0, -.022), (.048, -.022), (.055, -.016), (.056, 0), (0, 0)], k.clay, steps=40)
    tube('cord', [(0, 0, -.018), (0, 0, z1 + .02)], .0032, k.cord, 8)

    def shape(u):
        """The dome's radius, from its top (u = 0) to its bottom (u = 1)."""
        return r * (.17 + .83 * math.sin(min(1, u * 1.08) * math.pi / 2) ** .82) * (1 - .06 * max(0, u - .8) / .2)
    n = 16
    for way in (-1, 1):
        for i in range(strips):
            pts = []
            for j in range(n + 1):
                u = j / n
                a = TAU * i / strips + way * u * TAU * .27
                over = .0024 * way * math.cos(math.pi * strips * .54 * u)  # over one, under the next
                q = shape(u) + over
                pts.append((q * math.cos(a), q * math.sin(a), z1 + (z0 - z1) * u))
            pole('strip', pts, .0027 if r < .35 else .0032, k.rattan, 4, i)
    for i in range(3):  # hoops inside hold the shape
        u = (.30, .58, .82)[i]
        pole('hoop', ring_pts(shape(u) - .005, shape(u) - .005, z1 + (z0 - z1) * u, 56), .0032, k.rattan, 6, 50 + i)
    for u, thick in ((0, .0065), (1, .0085)):
        q = shape(u)
        pole('rim', ring_pts(q, q, z1 + (z0 - z1) * u, 72), thick, k.rattan, 10, 60)
        # Cane wound round and round the rim.
        turns = 64 if u else 18
        pts = []
        for j in range(turns * 6 + 1):
            t = j / (turns * 6)
            a, b = TAU * t, TAU * turns * t
            m = q + (thick + .0012) * math.cos(b)
            pts.append((m * math.cos(a), m * math.sin(a), z1 + (z0 - z1) * u + (thick + .0012) * math.sin(b)))
        pole('wound', pts, .0021, k.rattan, 4, 61)
    lathe('holder', [(0, z1 + .030), (.012, z1 + .030), (.020, z1 + .018), (.022, z1 - .050), (0, z1 - .050)], k.clay, steps=28)
    for i in range(3):
        a = TAU * i / 3
        tube('spoke', [(0, 0, z1 + .006), (shape(0) * math.cos(a), shape(0) * math.sin(a), z1)], .0024, k.clay, 6)
    b = .048
    lathe('bulb', [(0, z1 - .050), (.018, z1 - .052)] + [(b * math.sin(a), z1 - .105 + b * math.cos(a)) for a in [.42 + (math.pi - .42) * i / 20 for i in range(20)]] + [(0, z1 - .105 - b)], k.opal, steps=32)


def pendant(k):
    """0.60 m across, hanging 1.08 m from the ceiling."""
    lattice_lamp(k, .30, .34, 1.08)


def pendant_large(k):
    """0.90 m across, hanging 1.42 m, for a room 3.6 m high."""
    lattice_lamp(k, .45, .46, 1.42, 40)


def round_top(name, r, z0, z1, mat, soft=.012, seed=0):
    t = z1 - z0
    s = min(soft, t * .48)
    edge = [(r - s + s * math.sin(a), z1 - s + s * math.cos(a)) for a in [math.pi / 2 * i / 6 for i in range(7)]]
    under = [(r - s + s * math.cos(a), z0 + s - s * math.sin(a)) for a in [math.pi / 2 * i / 6 for i in range(7)]]
    ob = lathe(name, [(0, z1), (r * .5, z1)] + edge + under + [(0, z0)], mat, steps=80)
    return wood_uv(ob, 'x', seed=seed)


def coffee_table(k):
    """A round table of pale wood, 0.92 m across and 0.36 m high, on four stout round legs."""
    round_top('top', .46, .310, .360, k.pale, .018)
    ob = lathe('apron', [(0, .311), (.36, .311), (.36, .262), (.352, .256), (.335, .256), (.335, .300), (0, .300)], k.pale, steps=72)
    wood_uv(ob, 'z', seed=3)
    for i in range(4):
        a = TAU * (i + .5) / 4
        x, y = .285 * math.cos(a), .285 * math.sin(a)
        ob = lathe('leg', [(0, 0), (.046, 0), (.052, .005), (.0555, .020), (.060, .300), (0, .300)], k.pale, at=(x, y, 0), steps=32)
        wood_uv(ob, 'z', seed=10 + i)


def dining_table(k):
    """A round dining table for four, 1.25 m across and 0.75 m high, on a turned foot."""
    round_top('top', .625, .708, .750, k.pale, .016, 2)
    wood_uv(lathe('ring', [(0, .709), (.33, .709), (.33, .676), (.318, .666), (0, .666)], k.pale, steps=64), 'x', seed=4)
    prof = [(0, 0), (.285, 0), (.300, .006), (.305, .020), (.298, .036), (.250, .052), (.170, .084), (.118, .150), (.096, .250), (.098, .370), (.120, .500), (.165, .600), (.225, .667), (0, .667)]
    ob = lathe('foot', prof, k.pale, steps=64)
    for p in ob.data.polygons:
        p.use_smooth = True
    wood_uv(ob, 'z', seed=5)


def side_table(k):
    """A small round table, 0.42 m across and 0.50 m high: a pale top on a drum of rattan canes."""
    round_top('top', .210, .474, .500, k.pale, .011, 6)
    for z, r, t in ((.462, .188, .011), (.012, .188, .012), (.250, .146, .007)):
        pole('hoop', ring_pts(r, r, z, 56), t, k.rattan, 10, 1)
    n = 26
    for i in range(n):
        for way in (-1, 1):
            pts = []
            for j in range(11):
                u = j / 10
                a = TAU * i / n + way * (u - .5) * .62
                r = .186 - .046 * math.sin(math.pi * u) + way * .0035
                pts.append((r * math.cos(a), r * math.sin(a), .014 + .446 * u))
            pole('cane', pts, .0044, k.rattan, 6, i)


def table_lamp(k):
    """A lamp of rough white clay with a wide linen shade, 0.56 m high."""
    from bathroom import smooth
    body = smooth([(.060, .004), (.092, .040), (.112, .100), (.108, .160), (.078, .212), (.040, .244), (.026, .268), (.028, .282)], 4)
    ob = lathe('body', [(0, 0), (.054, 0)] + [tuple(q) for q in body] + [(0, .284)], k.clay, steps=64)
    rng = random.Random(4)
    for v in ob.data.vertices:  # turned by hand: soft ridges
        r = math.hypot(v.co.x, v.co.y)
        if r > .03 and v.co.z > .01:
            q = 1 + .006 * math.sin(v.co.z * 260) + .003 * math.sin(3 * math.atan2(v.co.y, v.co.x) + v.co.z * 30)
            v.co.x *= q
            v.co.y *= q
    tube('stem', [(0, 0, .280), (0, 0, .390)], .006, k.pale, 10)
    shade = material('lamp_shade', '#efe8da', .92, maps=(None, f'{OUT}/c-linen-n.png', None), bump=.6, emit='#ffd9a6', emit_strength=.10)
    z0, z1, r0, r1 = .325, .560, .195, .150
    lathe('shade', [(r0, z0), (r1, z1), (r1 - .003, z1), (r0 - .003, z0)], shade, steps=72, closed=True)
    for z, r in ((z0, r0), (z1, r1)):
        lathe('hem', [(r + .0012, z - .001), (r + .0012, z + .006), (r - .0042, z + .006), (r - .0042, z - .001)], k.cord, steps=72, closed=True)
    for ob in [o for o in bpy.data.objects if o.name.startswith('shade')]:
        lay = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops:
            c = ob.data.vertices[l.vertex_index].co
            lay.data[l.index].uv = (math.atan2(c.y, c.x) / TAU * 7, c.z / .16)
    for a in range(3):
        an = TAU * a / 3
        tube('spoke', [(0, 0, .385), (.192 * math.cos(an), .192 * math.sin(an), .335)], .0022, k.cord, 6)
    lathe('bulb', [(0, .385), (.013, .387), (.018, .400), (.029, .424), (.030, .440), (.022, .458), (0, .466)], material('bulb', '#fff6e8', .3, emit='#ffdfb0', emit_strength=.4), steps=28)


def pot(k):
    """A big pot of whitewashed clay, 0.46 m across and 0.42 m high, filled with soil."""
    rng = random.Random(2)
    prof = [(0, 0), (.140, 0), (.150, .006), (.185, .090), (.214, .200), (.228, .300), (.228, .372), (.236, .384), (.236, .412), (.228, .420), (.212, .420), (.206, .410), (.204, .360)]
    ob = lathe('pot', prof, k.clay, steps=72)
    for v in ob.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if r > .1:
            a = math.atan2(v.co.y, v.co.x)
            q = 1 + .006 * math.sin(2 * a + 1) + .004 * math.sin(5 * a + v.co.z * 20)
            v.co.x *= q
            v.co.y *= q
    soil = material('soil', '#4a3a2c', 1.0)
    v, f = [(0, 0, .372)], []
    for j in range(1, 7):
        for i in range(36):
            a, r = TAU * i / 36, .206 * j / 6
            v.append((r * math.cos(a), r * math.sin(a), .366 + (rng.random() - .5) * .014))
    f += [(0, i + 1, (i + 1) % 36 + 1) for i in range(36)]
    for j in range(5):
        for i in range(36):
            a, b = 1 + j * 36, 1 + (j + 1) * 36
            f.append((a + i, b + i, b + (i + 1) % 36, a + (i + 1) % 36))
    add('soil', v, f, soil)


def niche_shelves(k, w, heights, depth=.24):
    """Two or three boards of pale wood for a niche `w` wide: they fit it exactly."""
    for i, z in enumerate(heights):
        wood_uv(box(f'shelf{i}', (-w / 2 - .004, .018, z - .036), (w / 2 + .004, depth + .004, z), k.pale, .007, 3), 'x', seed=i)


def books(k):
    """A lying stack of five linen-bound books, 0.24 m wide, one of them blue."""
    rng = random.Random(9)
    page = material('pages', '#ece3d0', .95)
    z = 0
    for i, (w, d, h, mat) in enumerate(((.240, .180, .030, k.linen), (.228, .172, .022, k.deep), (.215, .165, .026, k.linen), (.205, .150, .018, k.blue), (.180, .135, .022, k.linen))):
        spin = math.radians((rng.random() - .5) * 14)
        c, s = math.cos(spin), math.sin(spin)
        parts = [box('page', (-w / 2 + .003, -d / 2 + .004, z + .0024), (w / 2 - .004, d / 2 - .004, z + h - .0024), page, 0),
                 box('cover', (-w / 2, -d / 2, z), (w / 2, d / 2, z + .0025), mat, .0008, 1),
                 box('cover', (-w / 2, -d / 2, z + h - .0025), (w / 2, d / 2, z + h), mat, .0008, 1),
                 box('spine', (-w / 2 - .0005, -d / 2, z), (-w / 2 + .0028, d / 2, z + h), mat, .001, 2)]
        for ob in parts:
            uv = ob.data.uv_layers.new(name='UVMap') if not ob.data.uv_layers else ob.data.uv_layers.active
            for l in ob.data.loops:
                p = ob.data.vertices[l.vertex_index].co
                uv.data[l.index].uv = ((p.x + p.z) / .16, (p.y + p.z) / .16)
            for v in ob.data.vertices:
                x, y = v.co.x, v.co.y
                v.co.x, v.co.y = x * c - y * s, x * s + y * c
        z += h


def bowl(k):
    """A shallow bowl in a soft blue glaze, 0.30 m across."""
    from bathroom import smooth
    out = smooth([(.058, .004), (.100, .022), (.138, .052), (.150, .078)], 5)
    lathe('bowl', [(0, .003), (.050, .003), (.050, 0), (.056, 0)] + [tuple(q) for q in out] + [(.148, .081), (.145, .079)] + [(max(0, q[0] - .006), q[1] + .005) for q in out[::-1]] + [(0, .010)], k.glaze, steps=72)


def art(k):
    """Washes of blue ink on paper in a slim frame of pale wood, 0.80 × 1.05 m. y = 0 is the wall; z = 0 its middle."""
    w, h, t = .80, 1.05, .022
    for s in (-1, 1):
        a, b = sorted((s * w / 2, s * (w / 2 - t)))
        wood_uv(box('side', (a, -.032, -h / 2), (b, 0, h / 2), k.pale, .003, 2), 'z', seed=s)
        a, b = sorted((s * h / 2, s * (h / 2 - t)))
        wood_uv(box('end', (-w / 2 + t - .001, -.0315, a), (w / 2 - t + .001, 0, b), k.pale, .003, 2), 'x', seed=5 + s)
    x, z = w / 2 - t, h / 2 - t
    ob = add('art', [(-x, -.014, -z), (x, -.014, -z), (x, -.014, z), (-x, -.014, z)], [(0, 1, 2, 3)], material('art', '#efeadf', .95, maps=(f'{OUT}/c-art.png', None, None)), smooth=False)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l, uv in zip(ob.data.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        lay.data[l.index].uv = uv


def cane_door(k, a, b, lo, hi, y, knob_right=True, r=.044, seed=0, knob=True):
    """A door from a to b and lo to hi, its face at `y`: a frame of pale wood round woven cane, with a wooden knob."""
    y0, y1 = y + .002, y + .024
    wood_uv(box('stile', (a, y0, lo), (a + r, y1, hi), k.pale, .003, 3), 'z', seed=10 + seed)
    wood_uv(box('stile', (b - r, y0, lo), (b, y1, hi), k.pale, .003, 3), 'z', seed=20 + seed)
    for q, (za, zb) in enumerate(((lo, lo + r), (hi - r, hi))):
        wood_uv(box('rail', (a + r - .001, y0 + .001, za), (b - r + .001, y1, zb), k.pale, .002, 2), 'x', seed=30 + seed * 2 + q)
    ob = add('panel', [(a + r - .003, y0 + .010, lo + r - .003), (b - r + .003, y0 + .010, lo + r - .003), (b - r + .003, y0 + .010, hi - r + .003), (a + r - .003, y0 + .010, hi - r + .003)], [(0, 1, 2, 3)], k.cane, smooth=False)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        c = ob.data.vertices[l.vertex_index].co
        lay.data[l.index].uv = (c.x / .10, c.z / .10)
    if knob:
        x = b - r / 2 if knob_right else a + r / 2
        ob = lathe('knob', [(0, .026), (.010, .026), (.014, .021), (.014, .016), (.007, .008), (.007, 0)], k.pale, at=(x, y0 + .001, (lo + hi) / 2 + min(.06, (hi - lo) * .2)), steps=24, axis='y')
        wood_uv(ob, 'x', seed=40)


def sideboard(k):
    """A low cupboard, 1.60 × 0.42 × 0.72 m: pale wood round four doors of woven cane."""
    w, d, z0, z1, t = 1.60, .42, .14, .72, .026
    wood_uv(box('top', (-w / 2 - .012, -d - .012, z1 - .030), (w / 2 + .012, 0, z1), k.pale, .009, 4), 'x')
    wood_uv(box('base', (-w / 2, -d, z0), (w / 2, -.004, z0 + t), k.pale, .004, 2), 'x', seed=1)
    for s in (-1, 1):
        a, b = sorted((s * w / 2, s * (w / 2 - t)))
        wood_uv(box('side', (a, -d, z0 + t - .001), (b, -.004, z1 - .029), k.pale, .004, 2), 'z', seed=2 + s)
        for y in (-d + .06, -.06):
            ob = lathe('leg', [(0, 0), (.015, 0), (.018, .004), (.026, z0 + .004), (0, z0 + .004)], k.pale, at=(s * (w / 2 - .08), y, 0), steps=24)
            wood_uv(ob, 'z', seed=6)
    box('inside', (-w / 2 + t, -d + .030, z0 + t), (w / 2 - t, -.006, z1 - .030), k.dark, 0)
    n = 4
    x0, p = -w / 2 + t + .003, (w - 2 * t - .006) / n
    for i in range(n):
        cane_door(k, x0 + i * p + .0015, x0 + (i + 1) * p - .0015, z0 + t + .003, z1 - .033, -d, i % 2 == 0, seed=i)


def beams(k, span, places, w=.13, h=.15):
    """Ceiling beams of pale wood, softly worn along their edges. They run front to back (`span`), one at each x in `places`; z = 0 is the ceiling."""
    rng = random.Random(len(places) * 7 + round(span * 10))
    for i, x in enumerate(places):
        n = round(span / .22)
        rings = []
        ph = [rng.random() * TAU for _ in range(4)]
        for j in range(n + 1):
            y = -span / 2 + span * j / n
            dw, dh = .004 * math.sin(y * 1.7 + ph[0]) + .002 * math.sin(y * 5 + ph[1]), .004 * math.sin(y * 1.3 + ph[2]) + .002 * math.sin(y * 4.3 + ph[3])
            hw, r = w / 2 + dw, .022
            pts = [(-hw, .02)]
            pts += [(-hw + r - r * math.cos(a), -h - dh + r - r * math.sin(a)) for a in [math.pi / 2 * q / 5 for q in range(6)]]
            pts += [(hw - r + r * math.sin(a), -h - dh + r - r * math.cos(a)) for a in [math.pi / 2 * q / 5 for q in range(6)]]
            pts += [(hw, .02)]
            rings.append([(x + px + .003 * math.sin(y * 1.1 + ph[1]), y, pz) for px, pz in pts])
        wood_uv(loft(f'beam{i}', rings, k.pale, sharp=50), 'y', size=.75, seed=i)


def evenly(width, n):
    """Middles of n beams with the same space between them and at both walls."""
    return [-width / 2 + width * (i + 1) / (n + 1) for i in range(n)]


MODELS = {
    'coastal-sofa': sofa_large, 'coastal-sofa-small': sofa_small,
    'coastal-lounge-chair': lounge_chair, 'coastal-dining-chair': dining_chair,
    'coastal-pendant': pendant, 'coastal-pendant-large': pendant_large, 'coastal-table-lamp': table_lamp,
    'coastal-coffee-table': coffee_table, 'coastal-dining-table': dining_table, 'coastal-side-table': side_table,
    'coastal-sideboard': sideboard, 'coastal-pot': pot, 'coastal-books': books, 'coastal-bowl': bowl, 'coastal-art': art,
    'coastal-niche-shelves': lambda k: niche_shelves(k, 1.0, (.95, 1.38, 1.76)),
    'coastal-beams-living-cosy': lambda k: beams(k, 4.8, evenly(5.4, 4)),
    'coastal-beams-living-spacious': lambda k: beams(k, 6.0, evenly(7.5, 6), .14, .16),
    'coastal-beams-living-grand': lambda k: beams(k, 7.5, evenly(10, 7), .16, .19),
    # The other rooms: length of the beams, width of the room, how many.
    **{f'coastal-beams-{name}': (lambda k, a=a: beams(k, a[0], evenly(a[1], a[2]), a[3], a[4])) for name, a in {
        'bedroom-cosy': (4.2, 3.6, 3, .11, .13), 'bedroom-spacious': (4.6, 4.8, 4, .12, .14), 'bedroom-grand': (5.6, 6.6, 5, .14, .16),
        'kitchen-cosy': (3.0, 2.9, 2, .11, .13), 'kitchen-spacious': (3.8, 4.0, 3, .12, .14), 'kitchen-grand': (5.0, 5.6, 4, .13, .15),
        'bathroom-cosy': (2.7, 2.2, 2, .10, .12), 'bathroom-spacious': (3.6, 3.2, 3, .11, .13), 'bathroom-grand': (4.4, 4.8, 4, .12, .14),
    }.items()},
}

if __name__ == '__main__':
    import coastal_bathroom
    import coastal_bedroom
    import coastal_kitchen
    MODELS |= {**coastal_bedroom.MODELS, **coastal_kitchen.MODELS, **coastal_bathroom.MODELS}
    pictures()
    for name in sys.argv[1:] or list(MODELS):
        start()
        MODELS[name](Kit())
        save(f'{OUT}/{name}.glb')
