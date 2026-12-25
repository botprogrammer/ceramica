"""The bathroom's pieces, modelled for Ceramica. Run through make.py."""
import math
import random
from shapes import add, apply, bevel, box, clean, flat_uv, lathe, loft, material, save, soft, start, tube, wood_uv

BRASS, WHITE = '#c9a35e', '#f4f2ec'


class Kit:
    """The shared materials, made afresh for each file."""
    def __init__(self, tex):
        self.teak = material('teak', '#7a4c2a', 0.45, maps=(f'{tex}/teak.png', f'{tex}/teak-n.png', f'{tex}/teak-orm.png'), bump=0.5)
        self.brass = material('brushed_brass', BRASS, 0.3, metal=1)
        self.ceramic = material('ceramic', WHITE, 0.07, coat=0.3)
        self.dark = material('dark_gap', '#17120d', 0.8)
        self.tex = tex


def d_outline(width, length, square=0.10, n=72, back=0.0, power=2.35):
    """The plan of a toilet, seen from above: a straight back at the wall, a round front."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        c, s = math.cos(a), math.sin(a)
        x = math.copysign(abs(c) ** (2 / power), c) * width / 2
        if s >= 0:  # towards the wall: nearly square
            y = -back - square + math.copysign(abs(s) ** (2 / 7), s) * square
            x = math.copysign(abs(c) ** (2 / 7), c) * width / 2
        else:
            y = -back - square - abs(s) ** (2 / power) * (length - square)
        pts.append((x, y))
    return pts


def ring_at(outline, z, shrink=0.0, centre=None):
    """An outline at a height, pulled inwards by `shrink` metres."""
    cx = 0
    cy = sum(p[1] for p in outline) / len(outline) if centre is None else centre
    out = []
    n = len(outline)
    for i, (x, y) in enumerate(outline):
        (xa, ya), (xb, yb) = outline[i - 1], outline[(i + 1) % n]
        tx, ty = xb - xa, yb - ya
        d = math.hypot(tx, ty) or 1
        nx, ny = ty / d, -tx / d
        if nx * (x - cx) + ny * (y - cy) < 0:
            nx, ny = -nx, -ny
        out.append((x - nx * shrink, y - ny * shrink, z))
    return out


def smooth(rows, steps=3):
    """More rows between the given ones, along a smooth curve through them."""
    out = []
    for i in range(len(rows) - 1):
        a, b, c, d = rows[max(i - 1, 0)], rows[i], rows[i + 1], rows[min(i + 2, len(rows) - 1)]
        for s in range(steps):
            t = s / steps
            out.append([.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - v) * t * t + (3 * q - p - 3 * r + v) * t ** 3) for p, q, r, v in zip(a, b, c, d)])
    return out + [list(rows[-1])]


def drawn_in(outline, z, part):
    """The outline drawn towards its middle: for flat tops, where moving the edge inwards would tangle."""
    cy = sum(p[1] for p in outline) / len(outline)
    return [(x * part, cy + (y - cy) * part, z) for x, y in outline]


def toilet(k):
    """Wall-hung toilet, 360 × 530 mm, seat at 420 mm, with a soft-close lid and a brass flush plate."""
    rim = 0.385
    rows = []
    # From the foot of the bowl, tucked under at the wall, up to the rim.
    for t, w, l, sq in smooth([(0.0, .20, .24, .06), (.03, .235, .285, .07), (.10, .268, .345, .08), (.22, .298, .41, .09), (.38, .322, .462, .095), (.56, .340, .498, .10), (.75, .352, .518, .10), (.90, .358, .527, .10), (1.0, .360, .530, .10)]):
        z = 0.085 + (rim - 0.085) * t
        rows.append([(x, y, z) for x, y in d_outline(w, l, sq)])
    top = d_outline(.36, .53)
    rows += [ring_at(top, rim + 0.006, 0.0015), ring_at(top, rim + 0.009, 0.006), drawn_in(top, rim + 0.009, .8)]
    first = rows[0]
    rows.insert(0, ring_at([(p[0], p[1]) for p in first], 0.080, 0.02))
    loft('bowl', rows, k.ceramic, sharp=60)
    seat = material('seat', WHITE, 0.16)

    def slab(name, z0, z1, w, l, r, back):
        o = d_outline(w, l - back, 0.06, back=back)
        rings = [drawn_in(o, z0, .5), ring_at(o, z0, r), ring_at(o, z0 + r * .3, r * .3), ring_at(o, z0 + r, 0), ring_at(o, z1 - r, 0), ring_at(o, z1 - r * .3, r * .3), ring_at(o, z1, r), drawn_in(o, z1 + 0.0014, .7), drawn_in(o, z1 + 0.002, .3)]
        loft(name, rings, seat, sharp=60)
    slab('seat', rim + 0.012, rim + 0.028, .362, .530, .005, .055)
    slab('lid', rim + 0.031, rim + 0.047, .364, .532, .006, .055)
    for x in (-0.075, 0.075):  # hinges
        lathe('hinge', [(0, -.02), (.010, -.02), (.012, -.018), (.012, .018), (.010, .02), (0, .02)], k.brass, at=(x, -0.035, rim + 0.026), steps=24, axis='x')
    # Flush plate on the wall above.
    box('plate', (-.123, -.010, .925), (.123, 0, 1.090), k.brass, .004, 3)
    for x0, x1 in ((-.108, .022), (.030, .108)):
        box('button', (x0, -.0135, .940), (x1, -.009, 1.075), k.brass, .0025, 3)


def vanity(k, w=1.30, drawers=2):
    """Wall-hung teak vanity, 1300 × 500 mm, two reeded drawers, stone top at 760 mm."""
    d, z0, z1 = 0.485, 0.36, 0.735
    stone = material('stone_top', '#efe8db', 0.22, coat=0.2)
    wood_uv(box('side_l', (-w / 2, -d, z0), (-w / 2 + .02, 0, z1), k.teak, .0015), 'z')
    wood_uv(box('side_r', (w / 2 - .02, -d, z0), (w / 2, 0, z1), k.teak, .0015), 'z', seed=1)
    wood_uv(box('bottom', (-w / 2 + .02, -d, z0), (w / 2 - .02, 0, z0 + .02), k.teak, .0015), 'x')
    box('gap', (-w / 2 + .02, -d + .03, z0 + .02), (w / 2 - .02, -.01, z1), k.dark, 0)
    box('strip', (-w / 2 + .02, -d + .012, z1 - .024), (w / 2 - .02, -d + .03, z1 - .002), k.brass, .001)
    # Drawer fronts of half-round teak reeds.
    pitch = 0.0215
    inside = w - .046
    for side in range(drawers):
        a = -inside / 2 + inside * side / drawers + (.0015 if side else 0)
        b = -inside / 2 + inside * (side + 1) / drawers - (.0015 if side < drawers - 1 else 0)
        n = round((b - a) / pitch)
        p = (b - a) / n
        for i in range(n):
            x = a + p * (i + .5)
            r = p / 2 - .0006
            prof = [(x + r * math.cos(math.pi * t / 8), -d + .012 - r * .95 * math.sin(math.pi * t / 8)) for t in range(9)]
            lo, hi = z0 + .023, z1 - .028
            v = [(px, py, z) for z in (lo, hi) for px, py in prof]
            f = [(j, j + 1, j + 10, j + 9) for j in range(8)] + [tuple(range(8, -1, -1)), tuple(range(9, 18))]
            ob = clean(add(f'reed{side}_{i}', v, f, k.teak))
            ob.data.set_sharp_from_angle(angle=math.radians(50))
            wood_uv(ob, 'z', seed=side)
        box('back', (a, -d + .010, z0 + .023), (b, -d + .022, z1 - .028), k.dark, 0)
    box('top', (-w / 2 - .006, -d - .012, z1), (w / 2 + .006, 0, z1 + .025), stone, .003, 3)


def basin(k):
    """A soft oval basin, 520 × 380 mm, 125 mm high, that stands on the counter."""
    def ring(rx, ry, z, power=2.7, n=80):
        return [(math.copysign(abs(math.cos(2 * math.pi * i / n)) ** (2 / power), math.cos(2 * math.pi * i / n)) * rx,
                 math.copysign(abs(math.sin(2 * math.pi * i / n)) ** (2 / power), math.sin(2 * math.pi * i / n)) * ry, z) for i in range(n)]
    X, Y, H, T = .26, .19, .125, .009
    out = [(.62, 0), (.70, .001), (.755, .006), (.80, .018), (.86, .042), (.92, .072), (.97, .102), (.992, .117)]
    rows = [ring(X * s, Y * s, z) for s, z in out]
    rows += [ring(X - T * .15, Y - T * .15, H - .002), ring(X - T * .5, Y - T * .5, H), ring(X - T * .9, Y - T * .9, H - .002)]
    inside = [(.965, .110), (.94, .092), (.90, .068), (.84, .046), (.74, .030), (.58, .021), (.38, .017), (.2, .0150), (.10, .0145)]
    rows += [ring(X * s - T * .5, Y * s - T * .5, z, 2.7 - .6 * (1 - s)) for s, z in inside]
    loft('basin', rows, k.ceramic, sharp=60)
    lathe('waste', [(0, .021), (.024, .021), (.0275, .0195), (.029, .0165), (.029, .012)], k.brass, steps=40)


def tap(k):
    """Tall basin mixer in brushed brass, spout at 215 mm above the counter."""
    lathe('base', [(0, 0), (.027, 0), (.027, .004), (.0255, .0055), (.0185, .006), (.0185, .232), (.0175, .2335), (0, .2335)], k.brass, steps=48)
    tube('spout', soft([(0, -.010, .205), (0, -.165, .205), (0, -.165, .172)], .020, 9), .0115, k.brass, 28)
    lathe('mouth', [(.0094, 0), (0, 0)], k.dark, at=(0, -.165, .1718), steps=24)
    lathe('lever_hub', [(0, 0), (.0130, 0), (.0130, .026), (.0120, .0272), (0, .0272)], k.brass, at=(.0170, 0, .150), steps=36, axis='x')
    tube('lever', [(.0365, -.002, .150), (.0365, -.062, .156)], [.0048, .0040], k.brass, 16)


def mirror_frame(k):
    """The brass ring round a mirror of 840 mm; the mirror itself is drawn by the app."""
    R = .42
    lathe('frame', [(R - .001, .004), (R - .001, .0225), (R + .001, .0245), (R + .009, .0245), (R + .011, .0225), (R + .011, 0), (R - .001, 0)], k.brass, steps=128, axis='y')
    lathe('backing', [(0, .0035), (R, .0035)], k.dark, steps=64, axis='y')


def wall_lamp(k):
    """An opal glass globe of 130 mm on a brass arm."""
    opal = material('opal_glass', '#fff6e8', 0.25, emit='#ffdfb0', emit_strength=1.0)
    lathe('plate', [(0, .012), (.044, .012), (.047, .010), (.047, 0)], k.brass, steps=48, axis='y')
    tube('arm', soft([(0, -.010, 0), (0, -.085, 0), (0, -.085, .045)], .028), .0065, k.brass, 20)
    lathe('cup', [(0, .040), (.024, .040), (.030, .046), (.0315, .060), (.0290, .060), (0, .056)], k.brass, at=(0, -.085, 0), steps=48)
    r = .065
    lathe('globe', [(r * math.sin(a), .112 - r * math.cos(a)) for a in [.42 + (math.pi - .42) * i / 28 for i in range(29)]], opal, at=(0, -.085, 0), steps=56)


def shower(k):
    """Rain shower: 280 mm head at 2.15 m on a wall arm, mixer plate, hand shower on a hose. Floor at z = 0."""
    nozzle = material('nozzles', '#4c4030', 0.6)
    z = 2.15
    lathe('rose', [(0, .010), (.030, .010), (.032, .008), (.032, 0)], k.brass, at=(0, 0, z), steps=40, axis='y')
    tube('arm', soft([(0, -.008, z), (0, -.385, z), (0, -.385, z - .055)], .05), .0125, k.brass, 24)
    lathe('head', [(0, .034), (.020, .034), (.022, .012), (.135, .0095), (.140, .007), (.140, .002), (.138, 0), (0, 0)], k.brass, at=(0, -.385, z - .090), steps=96)
    for ring in range(1, 9):  # rubber nozzles underneath
        n = ring * 6
        for i in range(n):
            a = 2 * math.pi * i / n + ring
            r = ring * .0155
            lathe('noz', [(.0028, 0), (.0022, -.0022), (0, -.0022)], nozzle, at=(r * math.cos(a), -.385 + r * math.sin(a), z - .090), steps=6)
    # Mixer: a tall plate with two round handles.
    zm = 1.12
    box('mixer', (-.055, -.011, zm - .14), (.055, 0, zm + .14), k.brass, .006, 4)
    for dz, r in ((-.065, .024), (.065, .028)):
        lathe('knob', [(0, .052), (r - .003, .052), (r, .049), (r, .012), (r + .004, .010)], k.brass, at=(0, 0, zm + dz), steps=48, axis='y')
        box('mark', (-.0018, -.0525, zm + dz + r * .25), (.0018, -.0515, zm + dz + r * .8), k.dark, 0)
    # Hand shower in its holder, with the hose hanging in a loop.
    hx = .20
    lathe('outlet', [(0, .020), (.020, .020), (.022, .018), (.022, 0)], k.brass, at=(hx, 0, 1.02), steps=36, axis='y')
    lathe('holder', [(0, .050), (.014, .050), (.016, .048), (.016, .010), (.022, .008), (.022, 0)], k.brass, at=(hx, 0, 1.36), steps=36, axis='y')
    tube('handle', [(hx, -.046, 1.26), (hx, -.050, 1.33), (hx, -.058, 1.43), (hx, -.070, 1.50)], [.0095, .0105, .0105, .0095], k.brass, 20)
    lathe('hand_head', [(0, .012), (.040, .010), (.048, .004), (.048, -.006), (.045, -.010), (0, -.010)], k.brass, at=(hx, -.086, 1.525), steps=48, axis='y')
    lathe('hand_face', [(.040, .0125), (0, .0125)], nozzle, at=(hx, -.086, 1.525), steps=36, axis='y')
    hose = []
    for i in range(41):
        t = i / 40
        # From the outlet down, round, and up to the handle.
        x = hx + .055 * math.sin(math.pi * t) * (1 if t < .5 else 1)
        y = -.020 - .030 * math.sin(math.pi * t) - .026 * t
        zz = (1 - t) * 1.02 + t * 1.26 - math.sin(math.pi * t) ** .8 * .52
        hose.append((x, y, zz))
    tube('hose', hose, .0065, k.brass, 12)


def shower_glass(k):
    """A fixed glass panel, 1100 × 2100 × 8 mm, in brass channels. The wall is at y = 0; the panel stands along -y."""
    glass = material('clear_glass', '#f2fbf7', 0.02, alpha=.10)
    edge = material('glass_edge', '#9cc7b4', 0.1, alpha=.75)
    L, H, T = 1.10, 2.10, .004
    for x in (-T, T):
        s = 1 if x > 0 else -1
        v = [(x, -.012, .012), (x, -L, .012), (x, -L, H), (x, -.012, H)]
        add('pane', v, [(0, 1, 2, 3) if s < 0 else (3, 2, 1, 0)], glass, smooth=False)
    add('edge_front', [(-T, -L, .012), (T, -L, .012), (T, -L, H), (-T, -L, H)], [(0, 1, 2, 3)], edge, smooth=False)
    add('edge_top', [(-T, -L, H), (T, -L, H), (T, -.012, H), (-T, -.012, H)], [(0, 1, 2, 3)], edge, smooth=False)
    box('wall_channel', (-.009, -.022, 0), (.009, 0, H), k.brass, .0012)
    box('floor_channel', (-.009, -L, 0), (.009, -.02, .014), k.brass, .0012)


def towel_rail(k):
    """A bath towel folded over a brass rail of 620 mm; the rail is at z = 0."""
    for x in (-.29, .29):
        lathe('foot', [(0, .009), (.021, .009), (.023, .007), (.023, 0)], k.brass, at=(x, 0, 0), steps=36, axis='y')
        tube('post', [(x, -.006, 0), (x, -.075, 0)], .007, k.brass, 16)
    tube('rail', [(-.31, -.075, 0), (.31, -.075, 0)], .0085, k.brass, 24)
    cloth(k, 'towel', '#f1ebdf', .46, .60, .50)


def cloth(k, name, colour, width, front, back, seed=2):
    """A towel hanging over a rail at y = -0.075: soft folds that grow towards the hem."""
    pile = material(name, colour, .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=.8)
    rng = random.Random(seed)
    ph = [rng.random() * 6.28 for _ in range(6)]
    nx, ny = 56, 84
    total = front + back + .045
    r = .0165
    verts, uvs = [], []
    for j in range(ny + 1):
        s = total * j / ny  # along the cloth, from the front hem, up, over the rail, down the back
        for i in range(nx + 1):
            u = i / nx - .5
            hang = max(0, front - s) / front if s < front else max(0, s - front - .045) / back
            fold = (.15 + .85 * hang ** .7) * (.015 * math.sin(u * 15 + ph[0] + .5 * hang) + .009 * math.sin(u * 31 + ph[1] + hang) + .003 * math.sin(u * 62 + ph[2]))
            sag = .004 * math.cos(u * 6.28) * hang
            x = u * width * (1 - .035 * hang + .01 * math.sin(hang * 4 + ph[3]) * hang)
            if s < front:
                y, z = -.075 - r - .002 - abs(fold) * .4 - fold, -(front - s) - sag
            elif s > front + .045:
                y, z = -.075 + r + min(0.02, abs(fold)), -(s - front - .045) - sag
            else:
                a = math.pi * (s - front) / .045
                y, z = -.075 - r * math.cos(a), r * math.sin(a)
            verts.append((x, y, z))
            uvs.append((u * width / .10, s / .10))
    faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    ob = add(name, verts, faces, pile)
    uv = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        uv.data[l.index].uv = uvs[l.vertex_index]
    m = ob.modifiers.new('thick', 'SOLIDIFY')
    m.thickness, m.offset = .008, 0
    b = ob.modifiers.new('round', 'BEVEL')
    b.width, b.segments, b.limit_method, b.angle_limit = .003, 2, 'ANGLE', math.radians(60)
    return apply(ob)


def folded_towels(k):
    """Three folded towels in a pile, 330 × 230 mm."""
    z = 0
    for i, (colour, h, w, d) in enumerate((('#f1ebdf', .058, .335, .235), ('#e6dcc9', .054, .328, .230), ('#49685a', .042, .30, .215))):
        pile = material(f'towel_{i}', colour, .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=.8)
        layers = 3
        t = h / layers
        rng = random.Random(i)
        for l in range(layers):
            # Each layer is a flat loop: round at the fold (front), a little uneven.
            y0, y1 = -d / 2 + rng.random() * .004, d / 2 - rng.random() * .006
            ob = box(f'fold{i}_{l}', (-w / 2 + rng.random() * .003, y0, z + t * l + .0004), (w / 2 - rng.random() * .003, y1, z + t * (l + 1) - .0004), pile, t * .46, 5)
            m = ob.modifiers.new('sub', 'SUBSURF')
            m.subdivision_type, m.levels = 'SIMPLE', 1
            apply(ob)
            for v in ob.data.vertices:
                v.co.z += .0016 * math.sin(v.co.x * 23 + i + l) * math.cos(v.co.y * 17 + l) * (1 if z + t * l > 0 else .3)
            flat_uv(ob, .10)
        z += h


def soap_set(k):
    """A brass tray with a ceramic soap bottle and a small lidded jar."""
    glaze = material('sage_glaze', '#5d7a69', .18, coat=.4)
    lathe('tray', [(0, .003), (.094, .003), (.0965, .0105), (.0985, .0105), (.0985, .001), (.097, 0), (0, 0)], k.brass, steps=72, scale=(1.35, .72))
    z = .003
    lathe('bottle', [(0, 0), (.029, 0), (.032, .003), (.032, .112), (.030, .120), (.022, .127), (.0135, .130), (.0135, .138), (0, .138)], glaze, at=(-.055, 0, z), steps=48)
    lathe('collar', [(0, .138), (.0155, .138), (.0155, .152), (.0145, .153), (.0050, .153), (.0050, .180), (0, .180)], k.brass, at=(-.055, 0, z), steps=32)
    tube('pump', soft([(-.055, .012, z + .184), (-.055, -.036, z + .184), (-.055, -.043, z + .176)], .008), .0052, k.brass, 14)
    lathe('jar', [(0, 0), (.032, 0), (.035, .003), (.035, .052), (.033, .054), (0, .054)], k.ceramic, at=(.055, 0, z), steps=48)
    lathe('lid', [(0, .0555), (.0355, .0555), (.0365, .057), (.0365, .063), (.0350, .0645), (.008, .066), (.006, .074), (.0095, .079), (.0070, .084), (0, .085)], k.brass, at=(.055, 0, z), steps=48)


def shower_shelf(k):
    """A brass shelf with three bottles, for the shower corner."""
    box('shelf', (-.17, -.115, 0), (.17, 0, .007), k.brass, .0015)
    box('lip', (-.17, -.117, 0), (.17, -.113, .026), k.brass, .001)
    glaze = material('sage_glaze', '#5d7a69', .18, coat=.4)
    amber = material('amber_glass', '#7a3d12', .08, coat=.5)
    label = material('label', '#efe6d4', .7)
    for x, mat, r, h in ((-.105, amber, .031, .150), (-.015, amber, .031, .150), (.085, glaze, .036, .105)):
        lathe('bottle', [(0, 0), (r - .002, 0), (r, .002), (r, h), (r - .004, h + .010), (.012, h + .016), (.012, h + .022), (0, h + .022)], mat, at=(x, -.058, .007), steps=44)
        lathe('cap', [(0, h + .022), (.0135, h + .022), (.0145, h + .023), (.0145, h + .043), (.0135, h + .044), (0, h + .044)], k.brass if mat is glaze else k.dark, at=(x, -.058, .007), steps=28)
        if mat is amber:
            lathe('label', [(r + .0004, .035), (r + .0004, .105)], label, at=(x, -.058, .007), steps=44)


def door(k):
    """A flush teak door, 850 × 2100 mm, in a frame, with a brass lever. The wall is at y = 0."""
    w, h, f = .85, 2.10, .07
    wood_uv(box('jamb_l', (-w / 2 - f, -.028, 0), (-w / 2 - .003, 0, h + .003), k.teak, .002), 'z')
    wood_uv(box('jamb_r', (w / 2 + .003, -.028, 0), (w / 2 + f, 0, h + .003), k.teak, .002), 'z', seed=2)
    wood_uv(box('head', (-w / 2 - f, -.028, h + .003), (w / 2 + f, 0, h + f), k.teak, .002), 'x')
    # The leaf: four boards with fine grooves between them.
    n = 4
    for i in range(n):
        a = -w / 2 + w * i / n
        wood_uv(box(f'board{i}', (a + .001, -.018, .008), (a + w / n - .001, -.002, h), k.teak, .0015), 'z', seed=i)
    # Seen only through the fine grooves and beside the frame. Not black: from a distance, or in the mirror, thin black lines break into dots.
    box('behind', (-w / 2 - .003, -.0145, .006), (w / 2 + .003, -.001, h + .003), material('groove', '#4a2d19', .7), 0)
    x = w / 2 - .065
    lathe('rose', [(0, .008), (.024, .008), (.026, .006), (.026, 0)], k.brass, at=(x, -.018, 1.0), steps=40, axis='y')
    tube('lever', soft([(x, -.024, 1.0), (x, -.066, 1.0), (x - .125, -.066, 1.0)], .016), .0085, k.brass, 20)
    lathe('lock', [(0, .006), (.020, .006), (.022, .004), (.022, 0)], k.brass, at=(x, -.018, .90), steps=40, axis='y')


def bath_mat(k):
    """A thick cotton mat, 800 × 500 mm."""
    pile = material('mat', '#e9e0cf', .97, maps=(None, f'{k.tex}/terry-n.png', None), bump=1.0)
    ob = box('mat', (-.40, -.25, 0), (.40, .25, .017), pile, .0078, 4)
    m = ob.modifiers.new('sub', 'SUBSURF')
    m.subdivision_type, m.levels = 'SIMPLE', 3
    apply(ob)
    for v in ob.data.vertices:
        if v.co.z > .008:
            x, y = v.co.x, v.co.y
            inner = max(abs(x) / .40, abs(y) / .25)
            v.co.z += .0011 * math.sin(x * 61) * math.sin(y * 57 + x * 9) - (.004 if .80 < inner < .86 else 0)
    flat_uv(ob, .07)


def drain(k):
    """A long shower drain, 700 × 70 mm, level with the floor."""
    box('plate', (-.35, -.035, 0), (.35, .035, .0025), k.brass, .001)
    box('slot_a', (-.342, -.0305, .0024), (.342, -.0265, .0028), k.dark, 0)
    box('slot_b', (-.342, .0265, .0024), (.342, .0305, .0028), k.dark, 0)


def vanity_small(k):
    """The same vanity, 850 mm wide."""
    vanity(k, .85, 1)


def vanity_double(k):
    """The same vanity for two basins, 2000 mm wide."""
    vanity(k, 2.00, 4)


def oval(rx, ry, z, power=2.35, n=112):
    out = []
    for i in range(n):
        c, s = math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)
        out.append((math.copysign(abs(c) ** (2 / power), c) * rx, math.copysign(abs(s) ** (2 / power), s) * ry, z))
    return out


def bathtub(k):
    """A freestanding stone bath, 1700 × 780 mm: the rim dips in the middle and rises to 640 mm at both ends."""
    X, Y, H, T = .85, .39, .575, .022
    rim = lambda x: .065 * abs(x / X) ** 2.2  # how much higher the rim is at this end
    rows = []
    outer = [(.800, .765, 0), (.812, .780, .004), (.822, .795, .016), (.850, .838, .10), (.888, .890, .24), (.930, .940, .38), (.970, .980, .49), (.994, .997, .55), (1.0, 1.0, .566)]
    for sx, sy, z in smooth([list(q) for q in outer], 3):
        lift = max(0, (z - .05) / (H - .05))
        rows.append([(x, y, zz + rim(x) * lift) for x, y, zz in oval(X * sx, Y * sy, z)])
    for t, z in ((.0025, .5725), (.008, .5755), (.014, .5755), (.0195, .5725), (T, .566)):
        rows.append([(x, y, zz + rim(x)) for x, y, zz in oval(X - t, Y - t, z)])
    inner = [(1.0, 1.0, .555), (.985, .985, .48), (.955, .965, .38), (.910, .930, .28), (.845, .880, .20), (.755, .800, .155), (.62, .66, .137), (.42, .44, .131), (.2, .2, .129), (.06, .06, .1285)]
    for sx, sy, z in smooth([list(q) for q in inner], 3):
        lift = max(0, (z - .15) / (H - .15))
        rows.append([(x, y, zz + rim(x) * lift) for x, y, zz in oval((X - T) * sx, (Y - T) * sy, z)])
    loft('tub', rows, k.ceramic, sharp=70)
    lathe('waste', [(0, .1335), (.026, .1335), (.031, .132), (.033, .1285)], k.brass, steps=44)
    # A teak board across it, with a candle and a rolled towel.
    wood_uv(box('board', (.18, -.44, .600), (.40, .44, .620), k.teak, .004, 3), 'y')
    for s in (-1, 1):
        wood_uv(box('grip', (.18, s * .372 - .009, .584), (.40, s * .372 + .009, .601), k.teak, .002), 'x')
    amber = material('amber_glass', '#7a3d12', .08, coat=.5)
    lathe('candle', [(0, 0), (.034, 0), (.037, .003), (.037, .085), (.0345, .085), (.0345, .058), (0, .058)], amber, at=(.29, .20, .620), steps=48)
    lathe('wax', [(0, .060), (.034, .060)], material('wax', '#f3e9d4', .6), at=(.29, .20, .620), steps=36)
    tube('wick', [(.29, .20, .679), (.2905, .20, .689)], .0012, k.dark, 8)
    pile = material('towel_roll', '#f1ebdf', .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=.8)
    spiral = []  # a towel rolled up: seen from its end, a spiral
    for i in range(121):
        a = i / 120 * 2 * math.pi * 3.2
        spiral.append((a, .010 + .0135 * a / (2 * math.pi)))
    v, f = [], []
    n = len(spiral)
    for x in (.195, .385):
        for a, r in spiral:
            v.append((x, -.16 + r * math.cos(a), .620 + .0545 + r * math.sin(a)))
    f = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    ob = add('roll', v, f, pile)
    m = ob.modifiers.new('thick', 'SOLIDIFY')
    m.thickness, m.offset = .0115, 0
    m = ob.modifiers.new('round', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = .0045, 3, 'ANGLE', math.radians(60)
    apply(ob)
    ob.data.shade_smooth()
    flat_uv(ob, .10)


def tub_tap(k):
    """A bath filler that stands on the floor, 1000 mm high, with a hand shower. Its spout points at you (-y)."""
    lathe('foot', [(0, .010), (.055, .010), (.058, .008), (.058, 0)], k.brass, steps=56)
    for x in (-.045, .045):
        tube('pipe', [(x * .55, 0, .004), (x * .55, 0, .80)], .0125, k.brass, 24)
    tube('body', [(-.085, 0, .82), (.085, 0, .82)], .024, k.brass, 32)
    n = 20
    tube('spout', [(0, 0, .83), (0, 0, .92)] + [(0, -.095 + .095 * math.cos(math.pi * i / n), .92 + .095 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(0, -.190, .885)], .0135, k.brass, 28)
    lathe('mouth', [(.0112, 0), (0, 0)], k.dark, at=(0, -.190, .8848), steps=24)
    for s in (-1, 1):
        lathe('hub', [(0, 0), (.017, 0), (.017, .030), (.015, .032), (0, .032)] if s > 0 else [(0, 0), (.017, 0), (.017, -.030), (.015, -.032), (0, -.032)], k.brass, at=(s * .085, 0, .82), steps=36, axis='x')
        tube('lever', [(s * .104, 0, .82), (s * .110, -.006, .885)], [.0055, .0045], k.brass, 16)
    # The hand shower, lying in its cradle beside the spout.
    tube('cradle', soft([(.050, 0, .84), (.050, 0, .900), (.050, -.030, .905)], .012), .0060, k.brass, 14)
    tube('handle', [(.050, .070, .900), (.050, .010, .913), (.050, -.060, .926), (.050, -.115, .930)], [.0095, .0115, .0115, .0100], k.brass, 22)
    lathe('head', [(0, .014), (.024, .012), (.030, .004), (.030, -.006), (.027, -.010), (0, -.010)], k.brass, at=(.050, -.140, .930), steps=44)
    hose = [(.050 + .10 * math.sin(math.pi * t), .072 + .02 * math.sin(math.pi * t) - .06 * t, .898 - .50 * math.sin(math.pi * t) ** .8 - .085 * t) for t in [i / 40 for i in range(41)]]
    tube('hose', hose, .0060, k.brass, 12)


def stool(k):
    """A solid teak stool, 340 mm across and 440 mm high."""
    body = smooth([(.115, 0), (.128, .02), (.118, .10), (.104, .21), (.112, .32), (.150, .405), (.166, .428)], 5)
    ob = lathe('stool', [(0, 0)] + [tuple(q) for q in body] + [(.168, .434), (.165, .440), (.12, .437), (0, .432)], k.teak, steps=72)
    wood_uv(ob, 'z')


MODELS = {
    'toilet': toilet, 'vanity': vanity, 'basin': basin, 'basin-tap': tap, 'mirror-frame': mirror_frame, 'wall-lamp': wall_lamp,
    'shower': shower, 'shower-glass': shower_glass, 'shower-shelf': shower_shelf, 'drain': drain, 'towel-rail': towel_rail,
    'folded-towels': folded_towels, 'soap-set': soap_set, 'teak-door': door, 'bath-mat': bath_mat,
    'vanity-small': vanity_small, 'vanity-double': vanity_double, 'bathtub': bathtub, 'tub-tap': tub_tap, 'teak-stool': stool,
}
