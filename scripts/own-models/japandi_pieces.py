"""Design 2, Japandi: the paper screens, the slat wall, paper lamps, low tables and
cabinets, floor cushions and ceramics. The sofas are in japandi.py. Run through make.py.

As everywhere here: a model's front faces -y, and what stands against a wall has the wall at y = 0.
"""
import math
import random
from mathutils import Vector
from PIL import Image
import textures
from shapes import add, box, flat_uv, lathe, loft, material, tube, wood_uv
from cloth import box_cushion
from bathroom import smooth
from japandi import materials, post, rail

SLATS = 16  # on one piece of the slat wall, about 75 mm from one to the next: closer ones flicker from across a large room
DOOR_W, DOOR_H = .92, 2.40  # one sliding screen


def pictures(out):
    """The pictures only these pieces use."""
    slat, slat_n = textures.slat_wall(Image.open(f'{out}/oak.png'))
    slat.save(f'{out}/slats.png')
    slat_n.save(f'{out}/slats-n.png')
    paper, paper_n = textures.washi()
    paper.save(f'{out}/washi.png')
    paper_n.save(f'{out}/washi-n.png')
    textures.stoneware((226, 218, 203), (120, 92, 66)).save(f'{out}/stoneware.png')
    textures.stoneware((74, 68, 62), (134, 116, 96), seed=82, specks=500).save(f'{out}/stoneware-dark.png')


def more(k):
    materials(k)
    k.paper = material('washi_paper', '#f4eee0', .95, maps=(f'{k.tex}/washi.png', f'{k.tex}/washi-n.png', None), bump=.4)
    k.pale = material('stoneware', '#e2dacb', .62, maps=(f'{k.tex}/stoneware.png', None, None))
    k.iron = material('stoneware_dark', '#4a443e', .55, maps=(f'{k.tex}/stoneware-dark.png', None, None))
    k.felt = material('felt', '#5a4f43', .98)
    k.cord = material('cord', '#3a342d', .8)
    k.straw = material('straw', '#b99f74', .9)
    return k


def bar(k, lo, hi, along, seed, round_=.0025, segments=1, mat=None):
    """An oak bar between two corners."""
    return wood_uv(box('bar', lo, hi, mat or k.oak, round_, segments), along, seed=seed)


# ------------------------------------------------------------ on the walls

def screen(k):
    """A sliding screen (shoji), 920 × 2400 mm: an oak frame, a fine lattice, and paper behind it."""
    more(k)
    w, h, d = DOOR_W / 2, DOOR_H, .030
    side, top, foot = .034, .042, .075
    for s in (-1, 1):
        x = s * (w - side / 2)
        bar(k, (x - side / 2, -d, 0), (x + side / 2, 0, h), 'z', s, .003, 2)
    bar(k, (-w + side, -d + .001, 0), (w - side, -.001, foot), 'x', 3, .003, 2)
    bar(k, (-w + side, -d + .001, h - top), (w - side, -.001, h), 'x', 4, .003, 2)
    # The lattice: three panes across, eight high.
    x0, x1, z0, z1 = -w + side, w - side, foot, h - top
    for i in (1, 2):
        x = x0 + (x1 - x0) * i / 3
        bar(k, (x - .0045, -d + .003, z0), (x + .0045, -.012, z1), 'z', 10 + i, .0008)
    for j in range(1, 8):
        z = z0 + (z1 - z0) * j / 8
        bar(k, (x0, -d + .005, z - .0045), (x1, -.012, z + .0045), 'x', 20 + j, .0008)
    flat_uv(box('paper', (x0 - .004, -.012, z0 - .004), (x1 + .004, -.0105, z1 + .004), k.paper, 0), .5)
    # A finger pull let into the frame on both edges.
    for s in (-1, 1):
        lathe('pull', [(0, .0004), (.0095, .0004), (.0095, .0012), (.0115, .0012), (.0125, .0004), (.0125, 0)], k.cord, (s * (w - side / 2), -d, .98), 20, axis='y', scale=(1, 1))


def track(width):
    """The rail the screens hang from and the sill they run in; `width` = the opening."""
    def make(k):
        more(k)
        w = width / 2 + .06
        bar(k, (-w, -.092, DOOR_H + .012), (w, 0, DOOR_H + .072), 'x', 1, .003, 2)
        # Three thin oak strips on the floor, with the two grooves between them.
        for i, y in enumerate((-.090, -.050, -.010)):
            bar(k, (-w, y - .006, 0), (w, y + .006, .011), 'x', 5 + i, .0015)
        bar(k, (-w, -.090, 0), (w, -.010, .004), 'x', 9, 0)
    return make


def slats(width, height):
    """A piece of the slat wall: upright oak slats on dark felt. Set side by side, the slats run on evenly."""
    def make(k):
        more(k)
        flat_uv(box('felt', (-width / 2, -.010, 0), (width / 2, 0, height), k.felt, 0), .5)
        pitch = width / SLATS
        for i in range(SLATS):
            x = -width / 2 + pitch * (i + .5)
            bar(k, (x - .022, -.036, .004), (x + .022, -.009, height - .004), 'z', 100 + i, .0025)
    return make


def slats_far(width, height, count=SLATS):
    """The same slat wall as a picture on a thin panel, for a wall that is seen from across a large room (see textures.slat_wall)."""
    def make(k):
        more(k)
        mat = material('slat_picture', '#b09a7c', .6, maps=(f'{k.tex}/slats.png', f'{k.tex}/slats-n.png', None), bump=1.0)
        ob = box('panel', (-width / 2, -.034, .004), (width / 2, 0, height - .004), mat, 0)
        ob.data.shade_flat()
        uv = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops:
            c = ob.data.vertices[l.vertex_index].co
            uv.data[l.index].uv = ((c.x / width + .5) * count / SLATS, c.z / 1.2)
    return make


# ------------------------------------------------------------------- lamps

def globe(k, r, z, seed, flat=.88, ribs=17):
    """A round lamp of paper stretched over thin hoops: between two hoops the paper bellies out a little."""
    profile = []
    a0, a1 = math.radians(-72), math.radians(76)
    for i in range(ribs):
        for t in (0, .25, .5, .75):
            a = a0 + (a1 - a0) * (i + t) / ribs
            belly = 1 + .016 * math.sin(math.pi * t)
            profile.append((r * math.cos(a) * belly, z + r * flat * math.sin(a) * belly))
    profile.append((r * math.cos(a1), z + r * flat * math.sin(a1)))
    ob = lathe('globe', profile, k.paper, steps=56)
    # Paper is never perfectly round.
    rng = random.Random(seed)
    ph = [rng.random() * 6.28 for _ in range(3)]
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        s = 1 + .006 * math.sin(3 * a + ph[0] + v.co.z * 9) + .004 * math.sin(7 * a + ph[1] - v.co.z * 14)
        v.co.x, v.co.y = v.co.x * s, v.co.y * s
    uv = ob.data.uv_layers.new(name='UVMap')
    for p in ob.data.polygons:
        around = [math.atan2(ob.data.vertices[ob.data.loops[l].vertex_index].co.y, ob.data.vertices[ob.data.loops[l].vertex_index].co.x) for l in p.loop_indices]
        far = max(around) - min(around) > math.pi
        for l, a in zip(p.loop_indices, around):
            uv.data[l].uv = ((a + (2 * math.pi if far and a < 0 else 0)) * r / .5, ob.data.vertices[ob.data.loops[l].vertex_index].co.z / .5)
    # The wire hoops at the top and the bottom.
    for a in (a0, a1):
        tube('hoop', [(r * math.cos(a) * math.cos(t), r * math.cos(a) * math.sin(t), z + r * flat * math.sin(a)) for t in [2 * math.pi * i / 28 for i in range(29)]], .0022, k.cord, 6)


def hang(k, x, y, drop, r, seed):
    """One paper globe on its cord, its middle `drop` metres below the ceiling (z = 0)."""
    before = set(k_objects())
    globe(k, r, -drop, seed)
    top = -drop + r * .88 * math.sin(math.radians(76))
    tube('cord', [(0, 0, -.02), (0, 0, top)], .0046, k.cord, 8)
    for a in (0, math.pi / 2):  # the wire cross the globe hangs by
        c = r * math.cos(math.radians(76))
        tube('cross', [(-c * math.cos(a), -c * math.sin(a), top), (c * math.cos(a), c * math.sin(a), top)], .0016, k.cord, 6)
    lathe('rose', [(0, -.026), (.030, -.026), (.034, -.022), (.034, 0)], k.oak, steps=32)
    for ob in k_objects():
        if ob not in before:
            for v in ob.data.vertices:
                v.co.x += x
                v.co.y += y


def k_objects():
    import bpy
    return list(bpy.context.scene.collection.objects)


def lamp_globe(k):
    """A paper lamp, 560 mm across, for a ceiling of 3 m or a little more."""
    more(k)
    hang(k, 0, 0, 1.12, .28, 1)


def lamp_cluster(k):
    """Three paper lamps of different sizes at different heights, for a high ceiling."""
    more(k)
    hang(k, -.34, .10, 1.52, .33, 1)
    hang(k, .36, .20, 1.16, .24, 2)
    hang(k, .16, -.34, 1.82, .18, 3)


def lamp_floor(k):
    """A standing lantern: a slim oak frame round a paper column, 1.25 m tall."""
    more(k)
    w, h, lo = .15, 1.25, .13
    for sx in (-1, 1):
        for sy in (-1, 1):
            bar(k, (sx * w - .010, sy * w - .010, 0), (sx * w + .010, sy * w + .010, h), 'z', sx * 2 + sy, .002, 2)
    for z in (lo, .50, .87, h - .035):
        for s in (-1, 1):
            t = .018 if z in (lo, h - .035) else .008
            bar(k, (-w + .010, s * w - .007, z), (w - .010, s * w + .007, z + t), 'x', round(z * 100) + s, .001)
            bar(k, (s * w - .007, -w + .010, z), (s * w + .007, w - .010, z + t), 'y', round(z * 100) + s + 7, .001)
    for s in (-1, 1):
        for x in (-.05, .05):
            bar(k, (x - .003, s * w - .005, lo + .018), (x + .003, s * w + .005, h - .035), 'z', 60, 0)
            bar(k, (s * w - .005, x - .003, lo + .018), (s * w + .005, x + .003, h - .035), 'z', 61, 0)
    q = w - .008
    v = [(-q, -q, lo + .004), (q, -q, lo + .004), (q, q, lo + .004), (-q, q, lo + .004), (-q, -q, h - .02), (q, -q, h - .02), (q, q, h - .02), (-q, q, h - .02)]
    flat_uv(add('paper', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], k.paper, False), .5)
    bar(k, (-w + .01, -w + .01, lo), (w - .01, w - .01, lo + .006), 'x', 70, 0)


# --------------------------------------------------------- tables, cabinets

def outline(w, d, r, n=10):
    """A rectangle with round corners, anticlockwise from above."""
    pts = []
    for cx, cy, a in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180), (w / 2 - r, -d / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return pts


def top_board(k, w, d, r, z, t, along='x', seed=0):
    """A table top with a rounded upper edge and a deep bevel below, so it looks thin."""
    rows = []
    for inset, dz in ((.030, -t), (.004, -t * .42), (.0, -t * .30), (.0, -.005), (.0015, -.0015), (.005, 0)):
        rows.append([(x, y, z + dz) for x, y in outline(w - 2 * inset, d - 2 * inset, max(.004, r - inset))])
    return wood_uv(loft('top', rows, k.oak, sharp=32), along, seed=seed)


def tea_table(k):
    """A low tea table, 1150 × 620 mm and 300 mm high, on four turned legs."""
    more(k)
    w, d, h = 1.15, .62, .30
    top_board(k, w, d, .055, h, .034, seed=2)
    x, y = w / 2 - .115, d / 2 - .090
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        post('leg', (sx * (x + .035), sy * (y + .025), 0), (sx * x, sy * y, h - .030), .0135, .021, k.oak, i)
    for s in (-1, 1):
        rail('apron', (-x + .01, s * y, h - .060), (x - .01, s * y, h - .060), .018, .042, k.oak, 'x', 10 + s, .004)
        rail('apron', (s * x, -y + .01, h - .060), (s * x, y - .01, h - .060), .018, .042, k.oak, 'y', 20 + s, .004)


def round_table(k):
    """A round tea table, 800 mm across and 300 mm high, on two crossed boards."""
    more(k)
    r, h = .40, .30
    rows = [[((r - inset) * math.cos(a), (r - inset) * math.sin(a), h + dz) for a in [2 * math.pi * i / 72 for i in range(72)]]
            for inset, dz in ((.034, -.034), (.004, -.014), (0, -.010), (0, -.005), (.0015, -.0015), (.005, 0))]
    wood_uv(loft('top', rows, k.oak, sharp=32), 'x', seed=4)
    for turn, along in ((0, 'x'), (1, 'y')):
        t = .014
        # A board with a low arch cut out of its foot.
        prof = [(-.27, 0), (-.20, 0)] + [(-.20 + .40 * i / 16, .055 * math.sin(math.pi * i / 16)) for i in range(1, 16)] + [(.20, 0), (.27, 0), (.285, h - .033), (-.285, h - .033)]
        rings = [[(p, s, z) if not turn else (s, p, z) for p, z in prof] for s in ((-t, t) if not turn else (t, -t))]
        wood_uv(loft('board', rings, k.oak, sharp=30), along, seed=30 + turn)


def cabinet(k):
    """A long low cabinet, 2.80 m × 400 × 420 mm: reeded sliding doors between two plain ones, on a set-back foot."""
    more(k)
    w, d, h, t, foot = 1.40, .40, .42, .024, .07
    y0, y1 = -d, 0
    bar(k, (-w, y0, h - t), (w, y1, h), 'x', 1, .003, 2)
    bar(k, (-w + t, y0 + .002, foot), (w - t, y1, foot + t), 'x', 2, .002)
    for s in (-1, 1):
        bar(k, (s * w - (t if s > 0 else 0), y0 + .001, foot), (s * w + (0 if s > 0 else t), y1, h - t), 'z', 3 + s, .002)
        bar(k, (s * (w - .30) - .02, y0 + .05, 0), (s * (w - .30) + .02, y1 - .04, foot), 'y', 8 + s, .003)
    bar(k, (-w + .30, y0 + .20, .02), (w - .30, y0 + .23, foot), 'x', 11, .003)
    box('inside', (-w + t, y0 + .06, foot + t), (w - t, y1 - .01, h - t), k.dark, 0)
    x0, x1, z0, z1 = -w + t, w - t, foot + t + .002, h - t - .002
    span = (x1 - x0) / 4
    for i in range(4):
        a, b = x0 + span * i, x0 + span * (i + 1)
        if i in (0, 3):  # plain, running in the front groove
            bar(k, (a + .001, y0 + .012, z0), (b - .001, y0 + .030, z1), 'x', 20 + i, .002)
            px = b - .055 if i == 0 else a + .055
            lathe('pull', [(0, .0006), (.013, .0006), (.013, .0016), (.0155, .0016), (.017, .0004), (.017, 0)], k.cord, (px, y0 + .012, (z0 + z1) / 2), 28, axis='y')
        else:  # reeded: half-round strips side by side
            n = round((b - a) / .030)
            step = (b - a) / n
            box('back', (a, y0 + .040, z0), (b, y0 + .044, z1), k.oak, 0)
            for j in range(n):
                x = a + step * (j + .5)
                ring = lambda z: [(x + step * .47 * math.cos(q), y0 + .040 - .011 * math.sin(q), z) for q in [math.pi * m / 6 for m in range(7)]]
                wood_uv(loft('reed', [ring(z0), ring(z1)], k.oak, sharp=50), 'z', seed=40 + i * 100 + j)


# ---------------------------------------------------------------- cushions

def floor_cushion(k, mat, seed):
    """A floor cushion (zabuton), 580 mm square with piped edges, flattened by use, with a stitch in its middle."""
    parts = box_cushion('zabuton', .58, .58, .062, mat, fill=.62, seed=seed, corner=.075, welt=.0036)
    for ob in parts:
        for v in ob.data.vertices:
            r = math.hypot(v.co.x, v.co.y)
            if v.co.z > 0:
                v.co.z *= .92 - .50 * math.exp(-(r / .032) ** 2) - .18 * math.exp(-(r / .11) ** 2)
            v.co.z = max(v.co.z, -.030) + .030  # it lies flat on the floor
    parts[0].data.set_sharp_from_angle(angle=math.radians(35))  # the light must not smear round the piped edge
    top = max(v.co.z for v in parts[0].data.vertices if math.hypot(v.co.x, v.co.y) < .022) + .001
    for s in (-1, 1):
        tube('stitch', [(-.013, .013 * s, top), (0, 0, top + .002), (.013, -.013 * s, top)], .0014, k.cord, 5)


def cushion_oat(k):
    more(k)
    floor_cushion(k, k.wool, 21)


def cushion_clay(k):
    more(k)
    floor_cushion(k, k.clay, 27)


# ---------------------------------------------------------------- ceramics

def thrown(k, name, profile, mat, at=(0, 0, 0), wobble=.006, seed=1, steps=56, wall=.005):
    """A pot from the wheel: its profile smoothed, a real lip and an inside, and a slightly uneven turn."""
    rows = smooth(profile, 5)
    top = rows[-1]
    inside = [(max(.001, r - wall), h) for r, h in rows if h > rows[0][1] + wall * 2][::-1]
    prof = [(0, rows[0][1])] + rows + [(top[0] - wall * .5, top[1] + wall * .35)] + inside + [(0, inside[-1][1])]
    ob = lathe(name, prof, mat, steps=steps)
    rng = random.Random(seed)
    ph = [rng.random() * 6.28 for _ in range(4)]
    uv = ob.data.uv_layers.new(name='UVMap')
    for p in ob.data.polygons:
        around = [math.atan2(ob.data.vertices[ob.data.loops[l].vertex_index].co.y, ob.data.vertices[ob.data.loops[l].vertex_index].co.x) for l in p.loop_indices]
        far = max(around) - min(around) > math.pi
        for l, a in zip(p.loop_indices, around):
            uv.data[l].uv = ((a + (2 * math.pi if far and a < 0 else 0)) / math.pi, ob.data.vertices[ob.data.loops[l].vertex_index].co.z / .3)
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        s = 1 + wobble * math.sin(2 * a + ph[0] + v.co.z * 5) + wobble * .5 * math.sin(3 * a + ph[1]) + wobble * .35 * math.sin(v.co.z * 210 + a)
        v.co.x, v.co.y = v.co.x * s + at[0], v.co.y * s + at[1]
        v.co.z += at[2]
    return ob


def moon_jar(k):
    """A round, pale jar, 300 mm across."""
    more(k)
    thrown(k, 'jar', [(.060, 0), (.066, .012), (.118, .055), (.150, .140), (.140, .220), (.100, .268), (.072, .284), (.072, .300)], k.pale, wobble=.010, seed=3)


def ceramics(k):
    """Three pots side by side: a dark bottle, a wide pale bowl and a small cup."""
    more(k)
    thrown(k, 'bottle', [(.044, 0), (.056, .012), (.070, .080), (.064, .160), (.034, .225), (.019, .270), (.018, .320), (.026, .338)], k.iron, (-.20, .02, 0), .008, 5)
    thrown(k, 'bowl', [(.048, 0), (.046, .014), (.090, .034), (.132, .066), (.146, .094)], k.pale, (.06, -.02, 0), .010, 6)
    thrown(k, 'cup', [(.030, 0), (.040, .010), (.046, .050), (.042, .092)], k.iron, (.275, .03, 0), .010, 7)


def tea_things(k):
    """A round oak tray with a dark teapot and two cups."""
    more(k)
    rows = [[(r * math.cos(a), r * math.sin(a), z) for a in [2 * math.pi * i / 56 for i in range(56)]]
            for r, z in ((.150, 0), (.168, .003), (.172, .018), (.169, .020), (.165, .018), (.162, .007))]
    wood_uv(loft('tray', rows, k.oak, sharp=35), 'x', seed=3)
    pot = thrown(k, 'pot', [(.040, .007), (.050, .010), (.070, .040), (.066, .072), (.044, .090), (.034, .094)], k.iron, (-.045, .025, 0), .006, 11, 48, .004)
    lathe('lid', [(.037, .094), (.036, .099), (.020, .106), (.008, .108), (.007, .113), (.011, .119), (.006, .124), (0, .124)], k.iron, (-.045, .025, 0), 36)
    tube('spout', [(-.045 + .058, .025, .052), (-.045 + .082, .025, .066), (-.045 + .100, .025, .090)], [.014, .010, .0065], k.iron, 14)
    tube('handle', [(-.045, .025 + .050 * math.cos(a), .088 + .068 * math.sin(a)) for a in [math.pi * i / 14 for i in range(15)]], .0042, k.straw, 10)
    for i, (x, y) in enumerate(((.075, -.070), (-.035, -.095))):
        thrown(k, f'cup{i}', [(.017, .007), (.022, .012), (.031, .036), (.033, .060)], k.pale, (x, y, 0), .010, 14 + i, 32, .003)


def branch(k):
    """A bare branch with young leaves in a dark stoneware vase, about 1.2 m tall."""
    more(k)
    bark = material('bark', '#5b4a3c', .9)
    leaf = material('leaf', '#6f7f4c', .7)
    thrown(k, 'vase', [(.060, 0), (.072, .012), (.098, .090), (.092, .170), (.056, .232), (.036, .262), (.040, .282)], k.iron, wobble=.008, seed=9)
    rng = random.Random(12)
    verts, faces = [], []

    def leaves(p, way, size):
        """One leaf: a pointed oval, folded a little along its middle."""
        up = Vector((rng.random() - .5, rng.random() - .5, .9)).normalized()
        way = (way + Vector((rng.random() - .5, rng.random() - .5, rng.random() * .5)) * 1.1).normalized()
        across = way.cross(up).normalized()
        up = across.cross(way)
        n = len(verts)
        for t, w, dz in ((0, .02, 0), (.3, .24, .03), (.62, .22, .02), (1, .0, -.10)):
            mid = p + way * size * t + up * size * dz
            verts.extend([mid - across * size * w + up * size * w * .35, mid, mid + across * size * w + up * size * w * .35])
        for i in range(3):
            for j in range(2):
                a = n + i * 3 + j
                faces.append((a, a + 1, a + 4, a + 3))

    def grow(p, way, length, r, depth):
        """A twig that bends and rises, with smaller ones on it."""
        n = max(4, int(length / .055))
        pts, rs = [p], [r]
        for i in range(n):
            way = (way + Vector((rng.random() - .5, rng.random() - .5, (rng.random() - .35) * .8)) * .34).normalized()
            p = p + way * length / n
            pts.append(p)
            rs.append(r * (1 - .72 * (i + 1) / n))
            if depth < 2 and i > n * .25 and rng.random() < (.62 if depth == 0 else .5):
                side = way.cross(Vector((rng.random() - .5, rng.random() - .5, rng.random() - .5))).normalized()
                grow(p, (way * .8 + side * .75).normalized(), length * (.52 - .22 * i / n), rs[-1] * .72, depth + 1)
            if depth and i > 1 and rng.random() < .75:
                leaves(p, way, .040 + .024 * rng.random())
        leaves(p, way, .048 + .02 * rng.random())
        tube('twig', pts, rs, bark, 7 if depth else 9)
    grow(Vector((.004, 0, .03)), Vector((.16, -.05, 1)), 1.08, .0085, 0)
    grow(Vector((-.006, .004, .03)), Vector((-.24, .10, 1)), .82, .0066, 0)
    add('leaves', verts, faces, leaf)


MODELS = {
    'japandi-screen': screen, 'japandi-track-28': track(2.76), 'japandi-track-37': track(3.68), 'japandi-track-46': track(4.60),
    'japandi-track-18': track(1.84), 'japandi-slats-26': slats(1.35, 2.6), 'japandi-slats-27': slats_far(.60, 2.7, 8), 'japandi-slats-28': slats_far(1.40, 2.8), 'japandi-slats-29': slats_far(1.20, 2.9),
    'japandi-slats-27-wide': slats_far(.95, 2.7, 12), 'japandi-slats-295': slats_far(1.40, 2.95), 'japandi-slats-30-far': slats_far(1.20, 3.0), 'japandi-slats-33': slats_far(1.40, 3.3),
    'japandi-slats-30': slats(1.20, 3.0), 'japandi-slats-32': slats_far(1.20, 3.2), 'japandi-slats-36': slats_far(1.25, 3.6),
    'japandi-globe': lamp_globe, 'japandi-globes': lamp_cluster, 'japandi-lantern': lamp_floor,
    'japandi-tea-table': tea_table, 'japandi-round-table': round_table, 'japandi-cabinet': cabinet,
    'japandi-cushion': cushion_oat, 'japandi-cushion-clay': cushion_clay,
    'japandi-moon-jar': moon_jar, 'japandi-ceramics': ceramics, 'japandi-tea-set': tea_things, 'japandi-branch': branch,
}
