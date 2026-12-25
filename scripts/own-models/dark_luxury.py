"""Design 3, Dark Luxury: walnut, charcoal and gold. Run through make.py.

What stands on the floor has its back towards +y and faces you (-y); what hangs on
a wall has the wall at y = 0.
"""
import math
import random
import bpy
import numpy as np
from mathutils import Vector
from PIL import Image
from shapes import add, apply, box, flat_uv, lathe, loft, material, tube, wood_uv
from bedroom import channels
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken
from textures import noise, normal_map, wood

TAU = 2 * math.pi


# ---------------------------------------------------------------- pictures

def walnut_picture():
    """Dark walnut with an oiled, half-shiny finish."""
    return wood(1024, 47, ((43, 27, 17), (89, 59, 37), (138, 99, 64)), .52, 1.15, .16, .40)


def velvet_picture(size=512, seed=8):
    """The pile of velvet (0.3 m of it): lighter and darker where it was brushed another way, and a normal map."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    nap = .55 * noise(s, (5, 4), rng) + .3 * noise(s, (11, 9), rng) + .15 * noise(s, (26, 22), rng)
    fine = .6 * noise(s, (150, 150), rng) + .4 * noise(s, (250, 250), rng)
    light = np.clip(.90 + .085 * nap + .035 * fine, 0, 1)
    return Image.fromarray((np.dstack([light] * 3) * 255).astype(np.uint8)), normal_map(.8 * nap + .20 * fine, .9)


def art_picture(w=768, h=1024, seed=5):
    """An abstract painting: dark washes of colour, with torn gold leaf across them."""
    rng = np.random.default_rng(seed)
    s = (h, w)
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    bend = .10 * noise(s, (3, 3), rng) + .035 * noise(s, (9, 8), rng) + .012 * noise(s, (40, 34), rng)
    wash = np.clip(.5 + .5 * noise(s, (3, 2), rng) + .22 * noise(s, (9, 7), rng), 0, 1)[..., None]
    rgb = np.array([26, 26, 28.]) * (1 - wash) + np.array([84, 74, 64.]) * wash
    pale = np.clip((bend + .30 - np.abs(y + .35 * x - .82) * 1.9) * 5, 0, 1)[..., None] * .8
    rgb = rgb * (1 - pale) + np.array([186, 172, 150.]) * pale
    line = y - (.30 + .34 * x) + bend * 1.3
    torn = noise(s, (60, 46), rng) * .6 + noise(s, (150, 120), rng) * .4
    gold = np.clip((.050 + .035 * noise(s, (5, 5), rng) - np.abs(line) + .016 * torn) * 90, 0, 1)
    thin = np.clip((.004 - np.abs(line - .19 - .5 * bend) + .003 * torn) * 600, 0, 1)
    gold = np.maximum(gold, thin)[..., None]
    leaf = .82 + .22 * noise(s, (26, 20), rng)[..., None] + .10 * torn[..., None]
    rgb = rgb * (1 + .05 * noise(s, (200, 6), rng)[..., None]) * (1 - gold) + np.array([205, 160, 84.]) * leaf * gold
    orm = np.dstack([np.full(s, 255.), 255 * (.78 - .46 * gold[..., 0]), 235 * gold[..., 0]])
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)), Image.fromarray(np.clip(orm, 0, 255).astype(np.uint8))


def pictures(out):
    """Draws them into the folder the models are built in."""
    for picture, file in zip((*walnut_picture(), *velvet_picture(), *art_picture()),
                             ('walnut', 'walnut-n', 'walnut-orm', 'velvet', 'velvet-n', 'dark-art', 'dark-art-orm')):
        picture.save(f'{out}/{file}.png')


# --------------------------------------------------------------- materials

def cloth(k, name, colour, sheen, rough=.85, bump=.35):
    """Velvet: a picture of its pile, tinted, and the light it catches at its edges."""
    m = material(name, colour, rough, maps=(f'{k.tex}/velvet.png', f'{k.tex}/velvet-n.png', None), bump=bump)
    tree = m.node_tree
    b = tree.nodes['Principled BSDF']
    if not b.inputs['Sheen Weight'].default_value:
        lin = lambda c: [((int(c[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
        mix = tree.nodes.new('ShaderNodeMix')
        mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
        mix.inputs[0].default_value = 1
        pile = b.inputs['Base Color'].links[0].from_socket
        tree.links.new(pile, mix.inputs[6])
        mix.inputs[7].default_value = lin(colour)
        tree.links.new(mix.outputs[2], b.inputs['Base Color'])
        b.inputs['Sheen Weight'].default_value = 1
        b.inputs['Sheen Tint'].default_value = lin(sheen)
        b.inputs['Sheen Roughness'].default_value = .42
    return m


def materials(k):
    k.walnut = material('walnut', '#6b452d', .4, maps=tuple(f'{k.tex}/walnut{s}.png' for s in ('', '-n', '-orm')), bump=.5)
    k.gold = material('gold', '#c79a52', .24, metal=1)
    k.satin_gold = material('satin_gold', '#b98d4c', .38, metal=1)
    k.bronze = material('bronze', '#3a2f27', .42, metal=1)
    k.black = material('black_lacquer', '#17161a', .28)
    k.velvet = cloth(k, 'velvet_mushroom', '#a08a72', '#c9b8a2')
    k.ochre = cloth(k, 'velvet_ochre', '#8a5c30', '#cf9f64')
    k.night = cloth(k, 'velvet_charcoal', '#403a37', '#7f7268')
    k.drape = cloth(k, 'velvet_drape', '#6f5b49', '#a8937c')
    k.opal = material('opal_glass', '#fff6e8', .35, emit='#ffe0b4', emit_strength=1.5)
    k.ivory = material('ivory_marble', '#d8cfc0', .16, maps=(f'{k.tex}/ivory-marble.jpg', None, None))
    k.nero = material('black_marble', '#1c1a18', .14, maps=(f'{k.tex}/black-marble.jpg', None, None))
    return k


# ----------------------------------------------------------------- helpers

def skin(name, rings, mat, uv=.30, closed=True, caps=True, along=None):
    """Joins outlines into one skin like loft(), but lays the cloth's picture along it at true scale."""
    n, m = len(rings[0]), len(rings)
    verts = [tuple(p) for r in rings for p in r]
    faces, uvs = [], []
    mid = max(rings, key=lambda r: sum((Vector(a) - Vector(b)).length for a, b in zip(r, r[1:])))
    around = [0.0]
    for a, b in zip(mid, [*mid[1:], mid[0]]):
        around.append(around[-1] + (Vector(a) - Vector(b)).length)
    run = [0.0]
    for a, b in zip(rings, rings[1:]):
        run.append(run[-1] + (Vector(a[n // 4]) - Vector(b[n // 4])).length)
    run = along or run
    for i in range(m - 1):
        for q in range(n if closed else n - 1):
            faces.append((i * n + q, i * n + (q + 1) % n, (i + 1) * n + (q + 1) % n, (i + 1) * n + q))
            uvs += [(run[i] / uv, around[q] / uv), (run[i] / uv, around[q + 1] / uv), (run[i + 1] / uv, around[q + 1] / uv), (run[i + 1] / uv, around[q] / uv)]
    if caps:
        for ring, start in ((range(n - 1, -1, -1), 0), (range(n), (m - 1) * n)):
            faces.append(tuple(start + q for q in ring))
            uvs += [(verts[start + q][1] / uv, verts[start + q][2] / uv) for q in ring]
    ob = add(name, verts, faces, mat)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l, at in zip(ob.data.loops, uvs):
        lay.data[l.index].uv = at
    ob.data.set_sharp_from_angle(angle=math.radians(52))
    return ob


def bend(obs, radius):
    """Bends what was built straight along x round a middle `radius` metres in front of it."""
    for ob in obs:
        for v in ob.data.vertices:
            x, y, z = v.co
            a = x / radius
            v.co = ((radius + y) * math.sin(a), (radius + y) * math.cos(a) - radius, z)
        ob.data.update()


def picture_uv(ob, size, axes=(0, 1), at=(0, 0)):
    """Lays a stone picture flat on a piece, seen along the third axis."""
    lay = ob.data.uv_layers.active or ob.data.uv_layers.new(name='UVMap')
    for p in ob.data.polygons:
        top = abs(p.normal[3 - sum(axes)]) > .5
        for li in p.loop_indices:
            c = ob.data.vertices[ob.data.loops[li].vertex_index].co
            a, b = c[axes[0]], c[axes[1]]
            lay.data[li].uv = (a / size + at[0] + (0 if top else c.z / size), b / size + at[1])
    return ob


def disc(name, r, z0, z1, mat, at=(0, 0), edge=.006, steps=72, size=None, seed=0):
    """A round slab with eased edges, with a stone picture if `size` is given."""
    ob = lathe(name, [(0, z0), (r - edge, z0), (r - edge * .3, z0 + edge * .3), (r, z0 + edge), (r, z1 - edge), (r - edge * .3, z1 - edge * .3), (r - edge, z1), (0, z1)], mat, (at[0], at[1], 0), steps)
    return picture_uv(ob, size, at=(seed * .37, seed * .61)) if size else ob


def fluted(name, r, z0, z1, mat, flutes=40, depth=.007, at=(0, 0), belly=0.0):
    """A drum with rounded ribs all round."""
    n = flutes * 6
    rings = []
    for z, inset in ((z0, .004), (z0 + .004, 0), *[(z0 + (z1 - z0) * t / 6, 0) for t in range(1, 6)], (z1 - .004, 0), (z1, .004)):
        out = belly * math.sin(math.pi * (z - z0) / (z1 - z0))
        rings.append([((r + out - inset - depth * (1 - abs(math.sin(q / 6 * math.pi)) ** .7)) * math.cos(TAU * q / n) + at[0],
                       (r + out - inset - depth * (1 - abs(math.sin(q / 6 * math.pi)) ** .7)) * math.sin(TAU * q / n) + at[1], z) for q in range(n)])
    return loft(name, rings, mat, sharp=50)


def reeds(name, x0, x1, y, z0, z1, mat, pitch=.036, depth=.016, seed=0):
    """Half-round upright slats, side by side, standing out towards -y."""
    n = max(1, round((x1 - x0) / pitch))
    w = (x1 - x0) / n
    out = []
    for i in range(n):
        x = x0 + w * (i + .5)
        arc = [(x + w * .47 * math.cos(math.pi * q / 8), y - .004 - depth * math.sin(math.pi * q / 8)) for q in range(9)]
        outline = [(x + w * .47, y), *arc, (x - w * .47, y)]
        ob = loft(f'{name}{i}', [[(px, py, z) for px, py in outline] for z in (z0, z1)], mat, sharp=50)
        out.append(wood_uv(ob, 'z', seed=seed + i // 4))  # four slats to a board
    return out


# -------------------------------------------------------------------- sofa

def back_ring(s, L, high, low, seat_y, channel):
    """The outline of the padded back, `s` metres along the sofa."""
    u = abs(s) / (L / 2)
    h = high - (high - low) * (max(0, (u - .45) / .55) ** 2 * (3 - 2 * max(0, (u - .45) / .55)))
    end = min(1, (L / 2 - abs(s)) / .13)
    shut = math.sqrt(max(0, 1 - (1 - end) ** 2))         # rounds off the two ends
    puff = .020 * abs(math.sin(math.pi * s / channel)) ** .55  # upright channels, stitched between
    foot, back = .085, .475
    pts = []
    for q in range(8):                                   # up the outside, leaning back a little
        t = q / 7
        pts.append((back + .030 * t, foot + (h - .10 - foot) * t, 0))
    for q in range(1, 12):                               # over the top
        a = math.pi * q / 12
        pts.append((back - .075 + .105 * math.cos(a) - (.0 if a < math.pi / 2 else .010 * math.sin(a)), h - .10 + .100 * math.sin(a), .5 + .5 * q / 12))
    y_top = back - .18
    for q in range(13):                                  # down the inside, swelling at the lower back
        t = q / 12
        z = h - .10 + (.22 - h + .10) * t
        pts.append((y_top + (seat_y - y_top) * t - .030 * math.sin(math.pi * t), z, 1))
    pts.append((seat_y + .02, foot, 0))
    cy, cz = (seat_y + back) / 2, foot + (h - foot) * .45
    return [(s, cy + (y - puff * p - cy) * (.25 + .75 * shut), cz + (z + puff * .35 * p * (z > h - .08) - cz) * (.55 + .45 * shut if z > cz else 1)) for y, z, p in pts]


def crescent(k, L, R, seats, cushions):
    """A deep sofa on a curve, L metres long along its middle; a channelled back, loose
    seat cushions from the cloth simulation, and a plinth of gold."""
    materials(k)
    ch = L / round(L / .118)
    parts = []
    rows = round(L / ch) * 8
    at = [-L / 2 + L * i / rows for i in range(rows + 1)]
    fine = [-L / 2 + .001, -L / 2 + .004, -L / 2 + .010, -L / 2 + .020, -L / 2 + .034]
    at = sorted({*fine, *[-a for a in fine], *[a for a in at if abs(a) < L / 2 - .04]})
    parts.append(skin('back', [back_ring(s, L, .800, .635, .245, ch) for s in at], k.velvet, along=[s for s in at]))
    # The seat's body, from the plinth to the cushions.
    body = []
    for s in at:
        end = min(1, (L / 2 - abs(s)) / .07)
        shut = math.sqrt(max(0, 1 - (1 - end) ** 2))
        y0, y1, r = -.475 + .07 * (1 - shut), .43 - .06 * (1 - shut), .030
        ring = []
        for cy, cz, a0 in ((y1 - r, .260 - r, 0), (y0 + r, .260 - r, 90), (y0 + r, .082 + r, 180), (y1 - r, .082 + r, 270)):
            ring += [(s, cy + r * math.cos(math.radians(a0 + 15 * q)), cz + r * math.sin(math.radians(a0 + 15 * q))) for q in range(7)]
        body.append(ring)
    parts.append(skin('body', body, k.velvet))
    plinth = []
    for s in [(-L / 2 + .07) + (L - .14) * i / 40 for i in range(41)]:
        plinth.append([(s, .40, 0), (s, .40, .084), (s, -.415, .084), (s, -.415, 0)])
    parts.append(loft('plinth', plinth, k.satin_gold))
    # Seat cushions, each blown up on its own.
    w = L / seats
    for i in range(seats):
        for ob in box_cushion(f'seat{i}', w - .003, .765, .175, k.velvet, fill=.55, seed=20 + i, corner=.07, uv=.30, welt=.0045, bend=5.0):
            parts.append(move(ob, (-L / 2 + w * (i + .5), -.125, .260 + .080)))
    bend(parts, R)
    # Loose cushions: (place along the sofa, size, cloth, tilt, roll).
    for i, (s, wide, high, mat, tilt, roll) in enumerate(cushions):
        a = s / R
        y = .115 - .045 * (wide != high or i % 2)
        ob = pillow(f'cushion{i}', wide, high, mat, fill=.95, seed=40 + i, uv=.30)
        move(ob, ((R + y) * math.sin(a), (R + y) * math.cos(a) - R, .425 + high * .505), tilt=tilt, spin=-math.degrees(a), roll=roll)


def sofa(k):
    """The curved sofa for the bigger rooms, about 3 m across."""
    materials(k)
    crescent(k, 2.66, 1.95, 3, [(-1.04, .50, .50, k.night, 68, 5), (-.63, .46, .46, k.ochre, 60, -4), (.98, .52, .52, k.night, 67, -5), (.52, .56, .34, k.ochre, 62, 3)])


def sofa_small(k):
    """The same sofa for two, about 2.3 m across."""
    materials(k)
    crescent(k, 2.04, 1.75, 2, [(-.74, .48, .48, k.night, 67, 5), (.74, .50, .50, k.night, 68, -5), (.28, .54, .33, k.ochre, 61, 3)])


# --------------------------------------------------------- tables and lamps

def coffee_table(k):
    """Two round tables that belong together: ivory marble on a ribbed gold drum, and a higher one in black marble."""
    materials(k)
    fluted('drum', .335, .030, .292, k.gold, 46, .008)
    disc('foot', .300, 0, .030, k.bronze)
    disc('neck', .318, .292, .300, k.bronze)
    disc('top', .480, .300, .336, k.ivory, edge=.009, size=1.1, seed=1)
    at = (.50, -.30)
    disc('foot2', .150, 0, .014, k.gold, at)
    lathe('stem2', [(.0, .014), (.030, .014), (.024, .030), (.021, .10), (.021, .36), (.026, .41), (.060, .432), (0, .432)], k.gold, (*at, 0), 40)
    disc('top2', .240, .432, .456, k.nero, at, edge=.007, size=.8, seed=2)
    lathe('rim2', [(.2405, .436), (.2435, .437), (.2435, .451), (.2405, .452)], k.gold, (*at, 0), 72)


def side_table(k):
    """A small table to put a glass on: a gold hourglass under black marble."""
    materials(k)
    lathe('stand', [(0, 0), (.150, 0), (.154, .004), (.152, .012), (.120, .040), (.070, .12), (.042, .22), (.036, .28), (.042, .34), (.066, .43), (.100, .485), (0, .488)], k.gold, steps=64)
    disc('top', .205, .488, .512, k.nero, edge=.007, size=.8, seed=3)


def globe(name, at, r, mat):
    n = 20
    return lathe(name, [(r * math.sin(math.pi * i / n), -r * math.cos(math.pi * i / n)) for i in range(n + 1)], mat, at, 40)


def floor_lamp(k):
    """A tall gold loop on a marble foot, with a stem through it that carries three globes of opal glass."""
    materials(k)
    disc('foot', .165, 0, .050, k.nero, edge=.008, size=.8, seed=4)
    disc('collar', .034, .050, .066, k.gold, edge=.004)
    pts = [(.255 * math.cos(a), .115 * math.sin(2 * a) * .5, .86 + .74 * math.sin(a)) for a in [-math.pi / 2 + TAU * i / 120 for i in range(121)]]
    tube('loop', pts, .0125, k.gold, 18)
    tube('stem', [(0, 0, .06), (0, 0, 1.60)], .008, k.gold, 16)
    for x, z, r in ((0, .96, .125), (-.115, .52, .068), (.105, 1.335, .058)):
        globe('opal', (x, 0, z), r, k.opal)
        lathe('cup', [(0, z - r - .012), (.016, z - r - .012), (r * .42, z - r * .93 - .003), (r * .50, z - r * .86), (r * .44, z - r * .90), (0, z - r * .985)], k.gold, (x, 0, 0), 32)
        if x:
            tube('arm', [(0, 0, z - r - .075), (x * .35, 0, z - r - .074), (x * .8, 0, z - r - .062), (x, 0, z - r - .036), (x, 0, z - r - .008)], .0055, k.gold, 12)
            disc('knuckle', .014, z - r - .086, z - r - .064, k.gold, edge=.003, steps=24)


def table_lamp(k):
    """A globe on a ribbed gold column."""
    materials(k)
    disc('foot', .070, 0, .020, k.nero, edge=.005, size=.6, seed=5)
    fluted('column', .028, .020, .200, k.gold, 14, .004)
    lathe('cup', [(0, .200), (.034, .200), (.052, .212), (.058, .226), (.050, .226), (0, .214)], k.gold, steps=40)
    globe('opal', (0, 0, .296), .092, k.opal)


def sconce(k):
    """A half-round of opal glass between two gold ends, on a slim bar."""
    materials(k)
    box('bar', (-.022, -.014, -.34), (.022, 0, .34), k.gold, .004)
    n = 20
    ring = lambda r, z: [(r * math.cos(math.pi * q / n), -.014 - r * 1.05 * math.sin(math.pi * q / n), z) for q in range(n + 1)]
    loft('opal', [ring(.048, z) for z in (-.215, -.10, 0, .10, .215)], k.opal)
    for z0, z1 in ((-.243, -.215), (.215, .243)):
        loft('cap', [ring(.050, z0), ring(.056, z0 + .004), ring(.056, z1 - .004), ring(.050, z1)], k.gold)


def chandelier(k):
    """Three gold rings of different sizes, each hanging a little askew, lit along the inside."""
    materials(k)
    drop = 1.05
    disc('rose', .095, -.026, 0, k.gold, edge=.006)
    for i, (r, z, tx, ty) in enumerate(((.46, -drop, 7, -4), (.33, -drop + .20, -9, 5), (.215, -drop + .37, 6, 9))):
        n = 96
        tilt = lambda x, y: z + x * math.tan(math.radians(ty)) + y * math.tan(math.radians(tx))
        # A band 34 mm high; the inside of it is a strip of opal glass.
        for name, mat, sec in (('band', k.gold, ((r, .020), (r + .010, .020), (r + .012, .017), (r + .012, -.017), (r + .010, -.020), (r, -.020), (r - .003, -.017), (r - .003, .017))),
                               ('opal', k.opal, ((r - .003, .013), (r - .003, -.013), (r - .010, -.010), (r - .010, .010)))):
            v = [(q * math.cos(TAU * i_ / n), q * math.sin(TAU * i_ / n), tilt(q * math.cos(TAU * i_ / n), q * math.sin(TAU * i_ / n)) + h) for i_ in range(n) for q, h in sec]
            m = len(sec)
            f = [(a * m + b, a * m + (b + 1) % m, ((a + 1) % n) * m + (b + 1) % m, ((a + 1) % n) * m + b) for a in range(n) for b in range(m)]
            ob = add(name, v, f, mat)
            ob.data.set_sharp_from_angle(angle=math.radians(40))
        for q in range(3):
            a = TAU * q / 3 + i
            x, y = r * math.cos(a), r * math.sin(a)
            tube('wire', [(x, y, tilt(x, y) + .02), (x * .09, y * .09, -.02)], .0014, k.gold, 5)


# ------------------------------------------------------------------- walls

def feature_wall(k, W, H, plain, seed=1):
    """A wall of walnut: smooth panels, each the mirror image of the next, between strips of gold;
    ribbed at both ends. `plain` = the width of the smooth middle, from the left: (start, end)."""
    materials(k)
    top, t = H - .062, .040
    a, b = plain
    box('plinth', (0, -t + .012, 0), (W, 0, .070), k.bronze, .002)
    box('backing', (0, -.012, .070), (W, 0, top), k.bronze, 0)
    n = max(2, round((b - a) / .78))
    w = (b - a) / n
    for i in range(n):
        x = a + w * i
        ob = box('panel', (x + .005, -t, .076), (x + w - .005, -.010, top - .004), k.walnut, .0015)
        wood_uv(ob, 'z', size=.9, seed=seed)
        lay = ob.data.uv_layers.active
        for p in ob.data.polygons:               # book-matched: every second one mirrored
            if abs(p.normal.y) > .5:
                for li in p.loop_indices:
                    c = ob.data.vertices[ob.data.loops[li].vertex_index].co
                    q = c.x - x if i % 2 == 0 else w - (c.x - x)
                    lay.data[li].uv = (q / .9 + .13 * seed, c.z / 1.3)
    for i in range(n + 1):
        x = a + w * i
        box('inlay', (x - .0035, -t - .0015, .076), (x + .0035, -.012, top - .004), k.gold, .0008)
    for x0, x1 in ((0, a - .004), (b + .004, W)):
        if x1 - x0 > .05:
            reeds('reed', x0, x1, -.016, .076, top - .004, k.walnut, seed=seed * 7)
    box('cap', (0, -t - .004, top - .004), (W, 0, top), k.gold, .001)
    for ob in list(bpy.context.scene.collection.objects):   # measured from the wall's middle
        for v in ob.data.vertices:
            v.co.x -= W / 2


def drape(k, rod, width=.56, folds=6, seed=1):
    """One heavy velvet drape, pushed open: it hangs from rings on a rod `rod` metres up and just
    breaks on the floor. The folds are laid by hand, then let fall by the cloth simulation."""
    materials(k)
    rng = random.Random(seed)
    head, foot = rod - .040, -.018
    nx, nz = folds * 16, round((head - foot) / .034)
    ph = [rng.random() * TAU for _ in range(4)]
    wide = [1 + .75 * (rng.random() - .5) for _ in range(folds)]
    edge = [0.0]
    for q in wide:
        edge.append(edge[-1] + q / sum(wide))
    verts = []
    for j in range(nz + 1):
        t = j / nz                               # 0 at the head, 1 at the floor
        z = head + (foot - head) * t
        full = .036 + .040 * min(1, t / .10) ** .7 + .006 * t
        for i in range(nx + 1):
            u = i / nx * folds
            c = min(folds - 1, int(u))
            a = TAU * (u - c)
            x = (edge[c] + (edge[c + 1] - edge[c]) * (u - c)) - .5
            drift = .020 * t * math.sin(2.1 * t * math.pi + ph[c % 4] + c)
            own = full * (1 + .30 * t * math.sin(ph[(c + 1) % 4] + c * 2.4))
            verts.append((x * width * (1 + .07 * t) + .017 * math.sin(2 * a) * min(1, t * 6) + drift, -own * math.cos(a), max(z, .004)))
    faces = [(j * (nx + 1) + i, (j + 1) * (nx + 1) + i, (j + 1) * (nx + 1) + i + 1, j * (nx + 1) + i + 1) for j in range(nz) for i in range(nx)]
    ob = add('drape', verts, faces, k.drape)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        j, i = divmod(l.vertex_index, nx + 1)
        lay.data[l.index].uv = (i / nx * folds * .36 / .30, j / nz * (head - foot) / .30)
    pin = ob.vertex_groups.new(name='pin')
    pin.add(list(range((nx + 1) * 2)), 1, 'REPLACE')
    floor = box('hit_floor', (-2, -2, -.1), (2, 2, 0), k.black, 0)
    collide(floor, .003)
    sc = bpy.context.scene
    m = ob.modifiers.new('cloth', 'CLOTH')
    c = m.settings
    c.quality, c.mass, c.air_damping = 8, .5, 3
    c.tension_stiffness = c.compression_stiffness = c.shear_stiffness = 25
    c.bending_stiffness, c.bending_damping, c.vertex_group_mass = 1.6, .6, 'pin'
    m.collision_settings.distance_min = .003
    m.point_cache.frame_start, m.point_cache.frame_end = 1, 28
    for f in range(1, 29):
        sc.frame_set(f)
    apply(ob)
    sc.frame_set(1)
    bpy.data.objects.remove(floor, do_unlink=True)
    ob.data.shade_smooth()
    thicken(ob, .006, 0)
    # A ring at the back of every fold, round the rod.
    for q in range(folds + 1):
        x = (edge[q] - .5) * width
        lathe('ring', [(.0215 + .0032 * math.cos(TAU * s / 8), .0032 * math.sin(TAU * s / 8)) for s in range(8)], k.gold, (x, 0, rod), 24, axis='x', closed=True)
        box('hook', (x - .003, -.004, rod - .046), (x + .003, .004, rod - .021), k.gold, .001)


def art(k):
    """A tall abstract painting with torn gold leaf, in a slim gold frame: 0.9 x 1.2 m."""
    materials(k)
    paint = material('dark_painting', '#4a443d', .75, maps=(f'{k.tex}/dark-art.png', None, f'{k.tex}/dark-art-orm.png'))
    w, h = .45, .60
    ob = box('canvas', (-w + .012, -.030, -h + .012), (w - .012, -.004, h - .012), paint, 0)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        c = ob.data.vertices[l.vertex_index].co
        lay.data[l.index].uv = (c.x / (2 * w) + .5, c.z / (2 * h) + .5)
    for lo, hi in (((-w, -.040, -h), (w, 0, -h + .010)), ((-w, -.040, h - .010), (w, 0, h)), ((-w, -.040, -h + .010), (-w + .010, 0, h - .010)), ((w - .010, -.040, -h + .010), (w, 0, h - .010))):
        box('frame', lo, hi, k.gold, .0015)


# --------------------------------------------------------------- cabinets

def cabinet(k, W, D, H, r=.13, foot=.085, pulls=(), pull=(.36, .53), stone=.034):
    """A walnut cabinet with ribbed fronts, rounded at both ends, under a slab of ivory marble.
    It stands on a gold foot, or hangs on the wall if `foot` is 0. `pulls`: where its doors meet."""
    materials(k)
    quarter = lambda m: [math.pi / 2 * q / m for q in range(m + 1)]
    outline = lambda grow, m=10: [(-W / 2 - grow, 0), (W / 2 + grow, 0)] + \
        [(W / 2 - r + (r + grow) * math.cos(a), -D + r - (r + grow) * math.sin(a)) for a in quarter(m)] + \
        [(-W / 2 + r - (r + grow) * math.sin(a), -D + r - (r + grow) * math.cos(a)) for a in quarter(m)]
    flat = lambda grow, z, k_=1.0, dy=0.0: [(x * k_, y * (.90 if dy else 1) - dy, z) for x, y in outline(grow)][::-1]
    if foot:
        loft('foot', [flat(0, z, .95, .012) for z in (0, foot)], k.gold)
    wood_uv(loft('body', [flat(-.016, z) for z in (foot, H - stone)], k.walnut), 'z', seed=2)
    loft('band', [flat(.004, z) for z in (foot, foot + .020)], k.gold)
    top = loft('top', [flat(g, z) for z, g in ((H - stone, .004), (H - stone + .003, .010), (H - .004, .010), (H, .005))], k.ivory, sharp=60)
    picture_uv(top, 1.1, at=(.2 + W, .3))
    # The ribs, following the front and its rounded ends.
    path = [(-W / 2, 0), (-W / 2, -D + r)] + [(-W / 2 + r - r * math.cos(a), -D + r - r * math.sin(a)) for a in quarter(12)[1:]]
    path += [(-x, y) for x, y in path[::-1]]
    run = [0.0]
    for p, q in zip(path, path[1:]):
        run.append(run[-1] + math.dist(p, q))
    n = round(run[-1] / .030)
    for i in range(n):
        d = run[-1] * (i + .5) / n
        j = max(q for q in range(len(path) - 1) if run[q] <= d)
        f = (d - run[j]) / (run[j + 1] - run[j])
        x, y = (path[j][q] + (path[j + 1][q] - path[j][q]) * f for q in (0, 1))
        dx, dy = path[j + 1][0] - path[j][0], path[j + 1][1] - path[j][1]
        ln = math.hypot(dx, dy)
        tx, ty, ox, oy = dx / ln, dy / ln, dy / ln, -dx / ln
        out = lambda q: .016 - .015 * math.sin(math.pi * q / 7)
        prof = [(x + tx * .0142 * math.cos(math.pi * q / 7) - ox * out(q), y + ty * .0142 * math.cos(math.pi * q / 7) - oy * out(q)) for q in range(8)]
        wood_uv(loft(f'rib{i}', [[(px, py, z) for px, py in prof] for z in (foot + .021, H - stone - .001)], k.walnut, sharp=50), 'z', seed=i // 5)
    lo, hi = pull
    for x in pulls:
        for s in (-1, 1):
            tube('pull', [(x + s * .022, -D - .004, lo), (x + s * .022, -D - .020, lo + .01), (x + s * .022, -D - .020, hi - .01), (x + s * .022, -D - .004, hi)], .0045, k.gold, 10)


def console(k):
    """A low walnut sideboard, 1.6 m wide."""
    cabinet(k, 1.60, .42, .74, pulls=(-.40, .40))


def nightstand(k):
    """A bedside table, 520 mm wide and high: one ribbed drum of walnut with a marble top."""
    cabinet(k, .52, .42, .52, r=.15, foot=.07, pulls=(0,), pull=(.26, .38), stone=.028)


def planter(k):
    """A round black pot with a gold foot and rim, and earth in it."""
    materials(k)
    soil = material('soil', '#2a1f17', .95)
    lathe('pot', [(0, .030), (.165, .030), (.190, .050), (.212, .20), (.218, .37), (.216, .392), (.200, .392), (.198, .34), (0, .34)], k.black, steps=72)
    lathe('foot', [(0, 0), (.150, 0), (.152, .004), (.152, .030), (0, .030)], k.gold, steps=64)
    lathe('rim', [(.199, .386), (.219, .386), (.221, .390), (.221, .402), (.218, .405), (.200, .405), (.198, .402)], k.gold, steps=72, closed=True)
    rng = random.Random(2)
    n, m = 40, 7
    v = [(0, 0, .352)] + [(.198 * j / m * math.cos(TAU * i / n), .198 * j / m * math.sin(TAU * i / n), .350 + .014 * rng.random() - .010 * (j / m) ** 4) for j in range(1, m + 1) for i in range(n)]
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n) for j in range(1, m) for i in range(n)]
    add('soil', v, f, soil)


def bar_cabinet(k):
    """A cocktail cabinet, 1.3 m wide and 2.05 m high: walnut outside, a lit niche of bronze and gold
    with two glass shelves inside, and ribbed doors below."""
    materials(k)
    glass = material('shelf_glass', '#dfe9e6', .05, alpha=.22)
    crystal = material('crystal', '#4d4b48', .03, alpha=.20)
    drink = material('whisky', '#a85a14', .08, alpha=.80)
    glow = material('bar_glow', '#ffe9c8', .5, emit='#ffcf8e', emit_strength=2.5)
    back = material('antique_bronze', '#7d6241', .30, metal=1)
    W, D, H, t = 1.30, .42, 2.05, .030
    x = W / 2
    box('foot', (-x + .03, -D + .03, 0), (x - .03, -.02, .080), k.gold, .003)
    for s in (-1, 1):
        wood_uv(box(f'side{s}', (min(s * x, s * (x - t)), -D, .080), (max(s * x, s * (x - t)), 0, H), k.walnut, .003), 'z', seed=s)
    for i, (z0, z1) in enumerate(((.080, .110), (.880, .915), (H - .035, H))):
        wood_uv(box(f'board{i}', (-x + t, -D + (.004 if i == 1 else 0), z0), (x - t, 0, z1), k.walnut, .002), 'x', seed=i)
    top = box('counter', (-x + t, -D - .006, .915), (x - t, -.02, .935), k.nero, .003)
    picture_uv(top, .8, at=(.1, .5))
    box('niche', (-x + t, -.016, .935), (x - t, -.004, H - .035), back, 0)
    for z in (1.27, 1.61):
        box('shelf', (-x + t + .002, -D + .07, z), (x - t - .002, -.018, z + .010), glass, .002)
        box('lip', (-x + t + .002, -D + .064, z - .002), (x - t - .002, -D + .070, z + .012), k.gold, .001)
    for s in (-1, 1):                            # strips of light up both sides, and one along the top
        a = s * (x - t - .001)
        box('light', (min(a, a - s * .008), -.060, .96), (max(a, a - s * .008), -.040, H - .06), glow, .002)
    box('light', (-x + .05, -D + .05, H - .042), (x - .05, -D + .07, H - .034), glow, .002)
    for lo, hi in (((-x - .002, -D - .004, .078), (-x + .006, -D + .002, H + .002)), ((x - .006, -D - .004, .078), (x + .002, -D + .002, H + .002)), ((-x - .002, -D - .004, H - .006), (x + .002, -D + .002, H + .002)), ((-x + .006, -D - .004, .078), (x - .006, -D + .002, .086))):
        box('trim', lo, hi, k.gold, .001)
    # Two pairs of ribbed doors.
    n = 2
    w = (W - 2 * t) / n
    for i in range(n):
        a = -x + t + w * i
        wood_uv(box(f'door{i}', (a + .002, -D + .008, .114), (a + w - .002, -D + .026, .876), k.walnut, .002), 'z', seed=9 + i)
        reeds(f'door_rib{i}', a + .030, a + w - .030, -D + .010, .140, .850, k.walnut, pitch=.032, depth=.012, seed=30 + i)
        px = a + w - .015 if i == 0 else a + .015
        tube('pull', [(px, -D + .008, .40), (px, -D - .016, .41), (px, -D - .016, .64), (px, -D + .008, .65)], .005, k.gold, 10)
    # Glasses along the upper shelf, tumblers and two decanters on the lower one.
    for i in range(7):
        gx, gy = -.50 + .155 * i, -.20 + (.03 if i % 2 else -.02)
        lathe('coupe', [(0, 1.620), (.032, 1.620), (.032, 1.622), (.004, 1.627), (.0035, 1.700), (.020, 1.712), (.046, 1.745), (.048, 1.752), (.0465, 1.752), (.043, 1.745), (.018, 1.716), (0, 1.712)], crystal, (gx, gy, 0), 28)
    for i, gx in enumerate((-.50, -.39, .30, .41, .52)):
        lathe('tumbler', [(0, 1.280), (.037, 1.280), (.041, 1.286), (.042, 1.368), (.0395, 1.368), (.0375, 1.300), (0, 1.297)], crystal, (gx, -.19 - .03 * (i % 2), 0), 24)
    for gx, fill, sq in ((-.16, .085, 4), (.08, .060, 24)):
        r = .058
        lathe('decanter', [(0, 1.280), (r, 1.280), (r + .004, 1.288), (r + .004, 1.40), (r - .014, 1.428), (.017, 1.448), (.015, 1.492), (.021, 1.498), (.021, 1.502), (.012, 1.502), (.012, 1.45), (0, 1.45)], crystal, (gx, -.19, 0), sq * 3 if sq > 4 else 8)
        lathe('drink', [(0, 1.288), (r - .006, 1.288), (r - .003, 1.292), (r - .003, 1.288 + fill), (0, 1.288 + fill)], drink, (gx, -.19, 0), 32 if sq > 4 else 8)
        globe('stopper', (gx, -.19, 1.520), .021, k.gold)


# ------------------------------------------------------------------ chairs

def barrel_chair(k):
    """A small round armchair on a gold swivel foot: the back wraps round a thick loose cushion."""
    materials(k)
    r_in, r_out, seat = .285, .385, .40
    reach = math.radians(118)                    # how far round the back goes, each way from the middle
    chans = 18
    rows = []
    m = chans * 8
    for i in range(m + 1):
        a = -reach + 2 * reach * i / m
        u = abs(a) / reach
        end = min(1, (1 - u) * reach * .335 / .055)
        shut = math.sqrt(max(0, 1 - (1 - end) ** 2))
        k_ = max(0, (u - .30) / .70)
        h = .735 - .125 * k_ * k_ * (3 - 2 * k_)
        puff = .013 * abs(math.sin(math.pi * i / 8)) ** .55
        foot = .150
        ring = [(r_out + .012 * t, foot + (h - .055 - foot) * t, 0) for t in [q / 6 for q in range(7)]]
        ring += [(r_out - .040 + .052 * math.cos(b), h - .055 + .055 * math.sin(b), q / 10) for q, b in [(q, math.pi * q / 10) for q in range(1, 10)]]
        ring += [(r_out - .092 - .012 * math.sin(math.pi * t), h - .055 + (seat - .10 - h + .055) * t, 1) for t in [q / 9 for q in range(10)]]
        ring += [(r_in + .01, foot, 0)]
        cr, cz = (r_in + r_out) / 2 + .01, foot + (h - foot) * .5
        rows.append([((cr + (r - puff * p - cr) * (.2 + .8 * shut)) * math.sin(a), (cr + (r - puff * p - cr) * (.2 + .8 * shut)) * math.cos(a), cz + (z - cz) * (.7 + .3 * shut if z > cz else 1)) for r, z, p in ring])
    skin('back', rows, k.night)
    lathe('body', [(0, .130), (.300, .130), (.345, .142), (.362, .165), (.362, .270), (.345, .292), (0, .295)], k.night, steps=72)
    lay = bpy.context.scene.collection.objects['body'].data
    uv = lay.uv_layers.new(name='UVMap')
    for l in lay.loops:
        c = lay.vertices[l.vertex_index].co
        uv.data[l.index].uv = (math.atan2(c.y, c.x) * .36 / .3, (c.z + math.hypot(c.x, c.y)) / .3)
    for ob in box_cushion('seat', .60, .60, .135, k.night, fill=.8, seed=61, corner=.235, uv=.30, welt=.0042, step=.020):
        move(ob, (0, -.050, .295 + .062))
    lathe('swivel', [(0, 0), (.235, 0), (.238, .004), (.236, .011), (.060, .022), (.040, .034), (.036, .06), (.036, .110), (.120, .128), (0, .132)], k.gold, steps=72)
    ob = pillow('cushion', .42, .30, k.ochre, fill=.9, seed=62, uv=.30)
    move(ob, (.02, .150, .435 + .125), tilt=66, spin=4, roll=3)


# ----------------------------------------------------------------- bedroom

def bed(k, w, width):
    """A bed in velvet with a tall channelled headboard that reaches past both sides (`width`), on a gold
    plinth. The bedding falls on it in the cloth simulation: ivory sheets, a taupe cover, a charcoal throw."""
    materials(k)
    linen = lambda name, colour: material(name, colour, .88, maps=(None, f'{k.tex}/linen-n.png', None), bump=.35)
    ivory, taupe = linen('ivory_cotton', '#efe8dc'), linen('taupe_satin', '#a3927e')
    L, y0 = 2.0, -.135
    foot = y0 - L
    X = w / 2 + .050
    uv = lambda ob: flat_uv(ob, .30)
    # Headboard: channels in three parts, the middle one higher, edged in gold.
    HT = 1.32
    channels('head', w + .10, .10, HT, k.velvet, depth=.070, bulge=.026, pitch=.118)
    side = (width - w - .10) / 2
    for s in (-1, 1):
        ob = channels(f'wing{s}', side - .004, .012, HT - .16, k.velvet, depth=.040, bulge=.020, pitch=.118)
        move(ob, (s * (w / 2 + .05 + side / 2), 0, 0))
        box('edge', (s * (width / 2) - (.008 if s > 0 else 0), -.052, .0), (s * (width / 2) + (0 if s > 0 else .008), 0, HT - .155), k.gold, .001)
        a, b = sorted((s * (w / 2 + .052), s * width / 2))
        box('edge', (a, -.052, HT - .163), (b, 0, HT - .155), k.gold, .001)
    for o in bpy.context.scene.collection.objects:   # the channels' cloth is laid at 0.1 m; the velvet's picture is 0.3 m
        if o.name.startswith(('head', 'wing')):
            for d in o.data.uv_layers.active.data:
                d.uv = (d.uv[0] / 3, d.uv[1] / 3)
    box('head_back', (-w / 2 - .05, -.022, .06), (w / 2 + .05, 0, HT - .02), k.bronze, 0)
    # The frame, upholstered, and the plinth under it.
    uv(box('rail_l', (-X, foot - .010, .085), (-X + .062, y0 + .03, .335), k.velvet, .022, 5))
    uv(box('rail_r', (X - .062, foot - .010, .085), (X, y0 + .03, .335), k.velvet, .022, 5))
    uv(box('rail_f', (-X, foot - .050, .085), (X, foot + .012, .335), k.velvet, .022, 5))
    box('plinth', (-X + .05, foot + .02, 0), (X - .05, y0 + .05, .090), k.satin_gold, .002)
    top = .545
    mattress = box('mattress', (-w / 2, foot + .012, .20), (w / 2, y0, top), ivory, .055, 6)
    ground = box('hit_frame', (-X, foot - .050, .02), (X, y0, .345), k.black, .02, 3)
    floor = box('hit_floor', (-3, -4, -.1), (3, 1, .012), k.black, 0)
    for ob in (mattress, ground, floor):
        collide(ob, .012)
    duvet = sheet('duvet', -w / 2 - .200, w / 2 + .200, foot - .165, y0 - .56, top + .05, .028, taupe, wave=.012, seed=13, corner=.23)
    simulate(duvet, 60, mass=.45, stiff=45, bend=2.2, shrink=-.02, distance=.012, self_distance=.008)
    thicken(duvet, .026, 0)
    collide(duvet, .006)
    cuff = sheet('cuff', -w / 2 - .195, w / 2 + .195, y0 - .92, y0 - .54, top + .13, .026, ivory, wave=.006, seed=15)
    simulate(cuff, 55, mass=.35, stiff=35, bend=.9, shrink=-.02, distance=.006)
    thicken(cuff, .011, 0)
    throw = sheet('throw', -w / 2 - .27, w / 2 + .27, -.34, .34, 0, .024, k.night, uv=.30, wave=.020, seed=18)
    move(throw, (0, foot + .48, top + .19), spin=2)
    simulate(throw, 60, mass=.45, stiff=18, bend=1.4, shrink=-.08, distance=.006, self_distance=.008)
    thicken(throw, .010, 0)
    for ob in (ground, floor):
        bpy.data.objects.remove(ob, do_unlink=True)
    for ob in (mattress, duvet):
        ob.modifiers.clear()
    big = w > 1.6
    pw, ph = (.82, .54) if big else (.69, .50)
    cx = w / 4 + .008
    back = y0 + .005
    for s in (-1, 1):
        move(pillow(f'back{s}', pw, ph, ivory, fill=1.8, seed=22 + s), (s * cx, back - .110, top + ph * .47), tilt=74, spin=s * -1.5)
        move(pillow(f'front{s}', pw * .90, ph * .90, taupe, fill=1.7, seed=26 + s), (s * (cx - .012), back - .275, top + ph * .40), tilt=60, spin=s * 2, roll=s * 1.2)
    for i, x in enumerate((-.27, .27) if big else (-.22, .22)):
        move(pillow(f'square{i}', .46, .46, k.night, fill=1.6, seed=31 + i, uv=.30), (x, back - .430, top + .188), tilt=58, spin=-3 + 6 * i, roll=2 - 4 * i)
    move(pillow('long', .60, .30, k.ochre, fill=1.6, seed=35, uv=.30), (.01, back - .575, top + .130), tilt=54, spin=1)


def bench(k):
    """A velvet bench for the foot of the bed, 1.35 m long, on two gold hoops."""
    materials(k)
    for ob in box_cushion('seat', 1.35, .44, .13, k.velvet, fill=.6, seed=71, corner=.10, uv=.30, welt=.0045):
        move(ob, (0, 0, .385))
    box('tray', (-.62, -.185, .300), (.62, .185, .322), k.bronze, .003)
    for x in (-.45, .45):
        hoop = [(x, .195 * math.cos(a), .150 + .150 * math.sin(a)) for a in [math.pi / 2 + TAU * i / 60 for i in range(61)]]
        tube('hoop', [(x, y, max(.011, z)) for _, y, z in hoop], .011, k.gold, 14)


def wardrobe(k):
    """Two doors of a wardrobe, 1.0 m wide and 2.4 m high: smoked bronze glass in thin gold frames, walnut sides."""
    materials(k)
    smoked = material('smoked_glass', '#2b231d', .10, metal=.55)
    w, d, h = 1.0, .60, 2.40
    box('plinth', (0, -d + .04, 0), (w, -.02, .07), k.bronze, 0)
    for x, s in ((0, 1), (w - .022, 2)):
        wood_uv(box(f'side{s}', (x, -d, 0), (x + .022, 0, h), k.walnut, .002), 'z', seed=s)
    wood_uv(box('lid', (0, -d, h - .022), (w, 0, h), k.walnut, .002), 'x', seed=3)
    box('inside', (.022, -d + .006, .07), (w - .022, -.01, h - .022), k.black, 0)
    for i in range(2):
        a, b = .002 + i * w / 2, w / 2 - .002 + i * w / 2
        lo, hi, r = .074, h - .004, .014
        for x0, x1, z0, z1 in ((a, a + r, lo, hi), (b - r, b, lo, hi), (a + r, b - r, lo, lo + r), (a + r, b - r, hi - r, hi)):
            box('frame', (x0, -d - .024, z0), (x1, -d, z1), k.gold, .0012)
        box('glass', (a + r - .001, -d - .016, lo + r - .001), (b - r + .001, -d - .004, hi - r + .001), smoked, .0008)
        x = w / 2 + (-.045 if i == 0 else .045)
        tube('pull', [(x, -d - .014, .80), (x, -d - .046, .815), (x, -d - .046, 1.485), (x, -d - .014, 1.50)], .006, k.gold, 12)


def door(k):
    """A walnut door, 900 x 2200 mm, with two gold lines, in a bronze frame. The wall is at y = 0."""
    materials(k)
    W, H = .90, 2.20
    for lo, hi in (((-W / 2 - .06, -.030, 0), (-W / 2, 0, H + .06)), ((W / 2, -.030, 0), (W / 2 + .06, 0, H + .06)), ((-W / 2, -.030, H), (W / 2, 0, H + .06))):
        box('frame', lo, hi, k.bronze, .002)
    wood_uv(box('leaf', (-W / 2 + .003, -.018, .005), (W / 2 - .003, 0, H - .003), k.walnut, .0015), 'z', size=.9, seed=4)
    for x in (-.27, .27):
        box('line', (x - .004, -.0195, .005), (x + .004, -.016, H - .003), k.gold, .0005)
    lathe('rose', [(0, .012), (.024, .012), (.026, .010), (.026, 0)], k.gold, (-W / 2 + .075, -.018, 1.03), 36, axis='y')
    tube('lever', [(-W / 2 + .075, -.020, 1.03), (-W / 2 + .075, -.062, 1.03), (-W / 2 + .083, -.070, 1.03), (-W / 2 + .205, -.070, 1.03)], .0085, k.gold, 14)


def pendant(k):
    """An opal globe in a gold ring, hanging 1.15 m from the ceiling (z = 0)."""
    materials(k)
    disc('rose', .050, -.022, 0, k.gold, edge=.004)
    tube('cord', [(0, 0, -.02), (0, 0, -.86)], .0028, k.black, 8)
    tube('stem', [(0, 0, -.86), (0, 0, -.925)], .008, k.gold, 14)
    globe('opal', (0, 0, -1.02), .100, k.opal)
    tube('ring', [(.150 * math.cos(a), 0, -1.02 + .150 * math.sin(a)) for a in [TAU * i / 72 for i in range(73)]], .006, k.gold, 12, caps=False)
    lathe('cup', [(0, -.918), (.018, -.918), (.040, -.928), (.052, -.938), (.040, -.934), (0, -.926)], k.gold, steps=36)


# ----------------------------------------------------------------- kitchen
# As in kitchen.py: a run starts at x = 0 (its left end, seen from the front), the wall is at
# y = 0 and the counter top is at 900 mm.

TOP, FACE = .900, .600


def front(k, x0, x1, z0, z1, seed, y=FACE):
    """A flat walnut front, 2 mm from the next one."""
    wood_uv(box('front', (x0 + .0015, -y, z0 + .0015), (x1 - .0015, -y + .020, z1 - .0015), k.walnut, .0014), 'z', size=.8, seed=seed)


def channel(k, x0, x1, z, y=FACE):
    """A gold finger channel instead of handles."""
    box('channel', (x0, -y + .006, z - .016), (x1, -y + .030, z + .016), k.gold, .001)


def base(k, x0, units, end=True):
    """Base cabinets: (kind, where it ends) for each. Kinds: door, drawers, sink."""
    x1 = units[-1][1]
    box('plinth', (x0, -FACE + .055, 0), (x1, -.02, .10), k.bronze, 0)
    a = x0
    for i, (kind, b) in enumerate(units):
        low = kind == 'sink'
        box('inside', (a + .001, -FACE + .022, .10), (b - .001, -.01, .60 if low else TOP - .042), k.black, 0)
        if kind == 'drawers':
            front(k, a, b, .10, .455, i)
            channel(k, a, b, .472)
            front(k, a, b, .489, .822, i)
        else:
            n = max(1, round((b - a) / .5))
            for q in range(n):
                front(k, a + (b - a) * q / n, a + (b - a) * (q + 1) / n, .10, .822, i)
        a = b
    channel(k, x0, x1, .840)
    if end:
        for x in (x0, x1):
            wood_uv(box('end', (x - .009, -FACE, 0), (x + .009, 0, TOP - .040), k.walnut, .001), 'z', seed=5)


def slab(k, x0, x1, y0, y1, hole=None, mat=None, t=.040):
    """A stone counter; `hole` = (x0, x1, y0, y1) for the sink."""
    mat = mat or k.ivory
    parts = [(x0, x1, y0, y1)] if not hole else [(x0, hole[0], y0, y1), (hole[1], x1, y0, y1), (hole[0], hole[1], y0, hole[2]), (hole[0], hole[1], hole[3], y1)]
    for a, b, c, d in parts:
        # Only the outer edges are eased, so the joints round the sink don't show.
        ob = box('counter', (a, c, TOP - t), (b, d, TOP), mat, .0012 if hole else .003)
        picture_uv(ob, 1.15, at=(.15, .4))


def sunk_sink(k, x0, x1, y0, y1):
    """An undermounted sink of brushed gold steel."""
    rect = lambda g, z, r=.03, n=6: [(cx + sx * 0 + r * math.cos(math.pi / 2 * (s + i / n)), cy + r * math.sin(math.pi / 2 * (s + i / n)), z)
                                    for s, (cx, cy, sx) in enumerate(((x1 - g - r, y1 - g - r, 1), (x0 + g + r, y1 - g - r, 1), (x0 + g + r, y0 + g + r, 1), (x1 - g - r, y0 + g + r, 1))) for i in range(n + 1)]
    rows = [rect(-.012, TOP - .040), rect(.002, TOP - .040), rect(.004, TOP - .060), rect(.008, TOP - .22), rect(.020, TOP - .236), rect(.060, TOP - .242), rect(.150, TOP - .246)]
    loft('sink', rows, k.satin_gold, cap_start=False, sharp=60)
    lathe('waste', [(0, .003), (.038, .003), (.042, 0), (.042, -.002)], k.bronze, ((x0 + x1) / 2, (y0 + y1) / 2, TOP - .2455), 40)


def kitchen_run(k, units, sink, end=True):
    """Walnut base cabinets in one line under a counter of ivory marble, with the sink let in."""
    materials(k)
    base(k, 0, units, end)
    L = units[-1][1]
    hole = (sink - .30, sink + .30, -.50, -.13)
    slab(k, -.009 if end else 0, L + (.009 if end else 0), -.625, 0, hole)
    sunk_sink(k, *hole)


def oven(k, a, b, z0, z1, clock=True):
    glass = material('black_glass', '#0b0b0c', .05, coat=.5)
    box('oven_body', (a + .002, -FACE + .004, z0 + .002), (b - .002, -FACE + .03, z1 - .002), k.bronze, .001)
    box('oven_door', (a + .006, -FACE - .006, z0 + .006), (b - .006, -FACE + .010, z1 - .112), glass, .003)
    box('oven_panel', (a + .006, -FACE - .006, z1 - .106), (b - .006, -FACE + .010, z1 - .006), glass, .003)
    tube('oven_bar', [(a + .06, -FACE - .044, z1 - .150), (b - .06, -FACE - .044, z1 - .150)], .007, k.gold, 16)
    for x in (a + .085, b - .085):
        tube('oven_post', [(x, -FACE - .004, z1 - .150), (x, -FACE - .044, z1 - .150)], .0055, k.gold, 12)
        lathe('dial', [(0, .020), (.017, .020), (.019, .018), (.019, 0)], k.gold, (x, -FACE - .006, z1 - .056), 36, axis='y')
    if clock:
        lit = material('display', '#101010', .2, emit='#ffcf8a', emit_strength=.55)
        for i, x in enumerate((-.036, -.018, .010, .028)):
            box('digit', ((a + b) / 2 + x, -FACE - .0068, z1 - .067), ((a + b) / 2 + x + .010, -FACE - .0058, z1 - .045), lit, 0)


def tall(k, kinds, H, panel=0.0):
    """A wall of tall walnut units, 600 mm each, to the ceiling: 'oven' (two ovens) or 'door'. Gold lines between
    them, and `panel` metres of ribbed walnut on the wall at the right."""
    materials(k)
    w, W = .60, .60 * len(kinds)
    box('plinth', (0, -FACE + .055, 0), (W, -.02, .10), k.bronze, 0)
    box('core', (.003, -FACE + .024, .10), (W - .003, 0, H), k.black, 0)
    for x, s in ((.009, 1), (W - .009, 2)):
        wood_uv(box('side', (x - .009, -FACE, 0), (x + .009, 0, H), k.walnut, .001), 'z', seed=s)
    for i, kind in enumerate(kinds):
        a, b = w * i + (.018 if i == 0 else .003), w * (i + 1) - (.018 if i == len(kinds) - 1 else .003)
        if kind == 'oven':
            front(k, a, b, .10, .52, i)
            channel(k, a + .002, b - .002, .537)
            oven(k, a, b, .555, 1.150)
            oven(k, a, b, 1.155, 1.610, clock=False)
            front(k, a, b, 1.612, H - .004, i)
        else:
            front(k, a, b, .10, H - .004, i)
            x = b - .040 if i % 2 == 0 else a + .040
            tube('pull', [(x, -FACE + .002, .85), (x, -FACE - .036, .865), (x, -FACE - .036, 1.735), (x, -FACE + .002, 1.75)], .0065, k.gold, 12)
        if i:
            box('line', (w * i - .003, -FACE - .001, .10), (w * i + .003, -FACE + .03, H - .004), k.gold, .0006)
    box('cap', (0, -FACE - .002, H - .004), (W, 0, H), k.gold, .0008)
    if panel:
        box('panel_plinth', (W, -.030, 0), (W + panel, 0, .070), k.bronze, .002)
        box('panel_back', (W, -.014, .070), (W + panel, 0, H), k.bronze, 0)
        reeds('panel_reed', W + .004, W + panel, -.014, .076, H - .004, k.walnut, seed=3)
        box('panel_cap', (W, -.036, H - .004), (W + panel, 0, H), k.gold, .0008)


def kitchen_hood(k):
    """A ribbed column of gold from the hob to the ceiling, 700 mm wide, on a lip of bronze."""
    materials(k)
    W, D, H = .70, .40, 1.40
    r = .10
    quarter = [math.pi / 2 * q / 10 for q in range(11)]
    outline = lambda g: ([(-W / 2 - g, 0), (W / 2 + g, 0)] + [(W / 2 - r + (r + g) * math.cos(a), -D + r - (r + g) * math.sin(a)) for a in quarter]
                         + [(-W / 2 + r - (r + g) * math.sin(a), -D + r - (r + g) * math.cos(a)) for a in quarter])[::-1]
    loft('lip', [[(x, y, z) for x, y in outline(g)] for z, g in ((0, .010), (.003, .014), (.037, .014), (.040, .010))], k.bronze)
    loft('body', [[(x, y, z) for x, y in outline(-.004)] for z in (.040, H)], k.satin_gold)
    path = [(-W / 2, 0), (-W / 2, -D + r)] + [(-W / 2 + r - r * math.cos(a), -D + r - r * math.sin(a)) for a in quarter[1:]]
    path += [(-x, y) for x, y in path[::-1]]
    run = [0.0]
    for p, q in zip(path, path[1:]):
        run.append(run[-1] + math.dist(p, q))
    n = round(run[-1] / .040)
    for i in range(n):
        d = run[-1] * (i + .5) / n
        j = max(q for q in range(len(path) - 1) if run[q] <= d)
        f = (d - run[j]) / (run[j + 1] - run[j])
        x, y = (path[j][q] + (path[j + 1][q] - path[j][q]) * f for q in (0, 1))
        tx, ty = [(path[j + 1][q] - path[j][q]) / (run[j + 1] - run[j]) for q in (0, 1)]
        prof = [(x + tx * .018 * math.cos(math.pi * q / 8) + ty * (.012 * math.sin(math.pi * q / 8) - .004), y + ty * .018 * math.cos(math.pi * q / 8) - tx * (.012 * math.sin(math.pi * q / 8) - .004)) for q in range(9)]
        loft('rib', [[(px, py, z) for px, py in prof] for z in (.041, H)], k.satin_gold, sharp=50)
    box('filter', (-.29, -.34, -.003), (.29, -.05, .004), k.black, .001)
    glow = material('bar_glow', '#ffe9c8', .5, emit='#ffcf8e', emit_strength=2.5)
    for x in (-.20, .20):
        lathe('spot', [(0, -.004), (.024, -.004), (.024, .002), (0, .002)], glow, (x, -.365, 0), 28)


def lit_shelf(k, W):
    """A walnut shelf with a gold rail and a strip of light under it."""
    materials(k)
    glow = material('bar_glow', '#ffe9c8', .5, emit='#ffcf8e', emit_strength=2.5)
    wood_uv(box('plank', (-W / 2, -.230, 0), (W / 2, 0, .034), k.walnut, .002), 'x')
    box('edge', (-W / 2 - .003, -.234, .012), (W / 2 + .003, -.229, .022), k.gold, .0008)
    box('light', (-W / 2 + .03, -.052, -.006), (W / 2 - .03, -.036, .001), glow, .001)
    for x in (-W / 2 + .02, W / 2 - .02):
        tube('post', [(x, -.215, .034), (x, -.215, .070)], .0035, k.gold, 10)
    tube('rail', [(-W / 2 + .02, -.215, .070), (W / 2 - .02, -.215, .070)], .0035, k.gold, 10)


def glassware(k):
    """Wine glasses, tumblers and a stack of black plates with a gold edge, 560 mm in a row."""
    materials(k)
    crystal = material('crystal', '#4d4b48', .03, alpha=.20)
    for i in range(3):
        x = -.23 + .085 * i
        lathe('wine', [(0, 0), (.034, 0), (.034, .002), (.004, .006), (.0035, .085), (.016, .095), (.036, .125), (.038, .150), (.032, .195), (.0305, .195), (.0355, .150), (.034, .127), (.014, .099), (0, .095)], crystal, (x, -.115 - .02 * (i % 2), 0), 28)
    for i in range(5):
        z = .0085 * i
        lathe('plate', [(0, z + .002), (.060, z + .002), (.066, z), (.098, z + .010), (.105, z + .013), (.104, z + .015), (.096, z + .013), (.064, z + .004), (0, z + .004)], k.black, (.06, -.118, 0), 56)
        lathe('gilt', [(.1035, z + .0125), (.1058, z + .013), (.1050, z + .0155), (.1030, z + .0150)], k.gold, (.06, -.118, 0), 56, closed=True)
    for i in range(2):
        lathe('tumbler', [(0, 0), (.036, 0), (.040, .005), (.041, .088), (.0385, .088), (.0365, .020), (0, .017)], crystal, (.215 + .02 * i, -.075 - .085 * i, 0), 24)


def island(k):
    """An island, 2400 x 950 mm: black marble that folds down both ends, ribbed walnut on your side with
    room for knees, drawers with gold channels on the cook's side (+y)."""
    materials(k)
    W, y0, y1, t = 2.40, -.475, .475, .040
    picture_uv(box('top', (-W / 2, y0, TOP - t), (W / 2, y1, TOP), k.nero, .003, 3), 1.6, at=(.35, .2))
    for s in (-1, 1):
        a, b = sorted((s * W / 2, s * (W / 2 - t)))
        picture_uv(box('leg', (a, y0, 0), (b, y1, TOP - t + .002), k.nero, .003, 3), 1.6, axes=(1, 2), at=(.6, .1))
    X = W / 2 - t
    box('plinth', (-X, -.10, 0), (X, y1 - .055, .10), k.bronze, 0)
    box('body', (-X, -.150, .10), (X, y1 - .022, TOP - t), k.black, 0)
    reeds('rib', -X, X, -.146, .100, TOP - t - .004, k.walnut, pitch=.034, depth=.014, seed=2)
    box('strip', (-X, -.166, TOP - t - .016), (X, -.140, TOP - t), k.gold, .001)
    box('kick', (-X, -.160, .085), (X, -.140, .100), k.gold, .001)
    before = {o.name for o in bpy.context.scene.collection.objects}
    for i in range(3):
        a, b = -X + 2 * X * i / 3, -X + 2 * X * (i + 1) / 3
        front(k, a, b, .10, .455, i)
        front(k, a, b, .489, .822, i)
    channel(k, -X, X, .472)
    channel(k, -X, X, .840)
    for o in bpy.context.scene.collection.objects:
        if o.name not in before:
            for v in o.data.vertices:
                v.co.x, v.co.y = -v.co.x, -v.co.y - FACE + y1


def counter_stool(k):
    """A counter stool, seat at 660 mm: a velvet tub with a low channelled back on a gold column."""
    materials(k)
    chans, reach = 12, math.radians(105)
    rows = []
    for i in range(chans * 8 + 1):
        a = -reach + 2 * reach * i / (chans * 8)
        u = abs(a) / reach
        end = min(1, (1 - u) * reach * .20 / .035)
        shut = math.sqrt(max(0, 1 - (1 - end) ** 2))
        q_ = max(0, (u - .25) / .75)
        h = .930 - .090 * q_ * q_ * (3 - 2 * q_)
        puff, foot, r1 = .008 * abs(math.sin(math.pi * i / 8)) ** .55, .600, .228
        ring = [(r1 + .010 * t, foot + (h - .032 - foot) * t, 0) for t in [q / 5 for q in range(6)]]
        ring += [(r1 - .020 + .030 * math.cos(b), h - .032 + .032 * math.sin(b), q / 8) for q, b in [(q, math.pi * q / 8) for q in range(1, 8)]]
        ring += [(r1 - .050 - .006 * math.sin(math.pi * t), h - .032 + (.640 - h + .032) * t, 1) for t in [q / 7 for q in range(8)]]
        ring += [(r1 - .055, foot, 0)]
        cr, cz = r1 - .02, foot + (h - foot) * .5
        rows.append([((cr + (r - puff * p - cr) * (.2 + .8 * shut)) * math.sin(a), (cr + (r - puff * p - cr) * (.2 + .8 * shut)) * math.cos(a), cz + (z - cz) * (.7 + .3 * shut if z > cz else 1)) for r, z, p in ring])
    skin('back', rows, k.night)
    lathe('shell', [(0, .560), (.170, .560), (.215, .585), (.226, .612), (.222, .632), (0, .634)], k.night, steps=64)
    for ob in box_cushion('seat', .385, .385, .075, k.night, fill=.8, seed=81, corner=.165, uv=.30, welt=.0035, step=.018):
        move(ob, (0, -.012, .634 + .030))
    lathe('column', [(0, 0), (.205, 0), (.208, .004), (.205, .011), (.050, .020), (.030, .034), (.026, .06), (.026, .54), (.060, .556), (0, .560)], k.gold, steps=64)
    tube('footrest', [(.165 * math.cos(a), .165 * math.sin(a), .235) for a in [TAU * i / 60 for i in range(61)]], .008, k.gold, 12, caps=False)
    for a in (math.pi / 2, math.pi * 7 / 6, math.pi * 11 / 6):
        tube('spoke', [(.02 * math.cos(a), .02 * math.sin(a), .235), (.165 * math.cos(a), .165 * math.sin(a), .235)], .006, k.gold, 10)


def dining_table(k):
    """A round table for two to four, 950 mm: ivory marble on a ribbed gold column."""
    materials(k)
    disc('foot', .270, 0, .018, k.gold, edge=.006)
    fluted('column', .105, .018, .690, k.gold, 22, .007)
    disc('neck', .200, .690, .706, k.bronze)
    disc('top', .475, .706, .738, k.ivory, edge=.009, size=1.1, seed=6)


# ---------------------------------------------------------------- bathroom

def basin(k):
    """A round bowl for the counter, 400 mm: gold outside, white glaze inside."""
    materials(k)
    outside = [(0, 0), (.095, 0), (.110, .004), (.150, .030), (.180, .070), (.196, .120), (.199, .135)]
    lathe('bowl', outside, k.satin_gold, steps=88)
    lathe('rim', [(.1985, .134), (.2010, .137), (.1995, .1405), (.1960, .1405), (.1940, .137)], k.gold, steps=88)
    lathe('inside', [(.1945, .1385), (.191, .118), (.174, .070), (.144, .033), (.100, .016), (.040, .012), (0, .0115)], k.ceramic, steps=88)
    lathe('waste', [(0, .018), (.022, .018), (.026, .016), (.028, .0125)], k.gold, steps=36)


def vanity(k, W, n):
    """A wall-hung walnut vanity with rounded ends under ivory marble, top at 780 mm. The floor is at z = 0."""
    cabinet(k, W, .50, .40, r=.12, foot=0, pulls=[W * ((i + .5) / n - .5) for i in range(n)], pull=(.13, .27), stone=.036)
    glow = material('bar_glow', '#ffe9c8', .5, emit='#ffcf8e', emit_strength=2.5)
    box('light', (-W / 2 + .10, -.30, -.006), (W / 2 - .10, -.28, .001), glow, .001)   # light on the floor under it
    for ob in list(bpy.context.scene.collection.objects):
        for v in ob.data.vertices:
            v.co.z += .38


def mirror_frame(k):
    """A gold ring round a mirror of 900 mm, with a halo of light behind it; the mirror itself is drawn by the app."""
    materials(k)
    r = .450
    lathe('ring', [(r - .004, .030), (r + .010, .030), (r + .013, .027), (r + .013, .010), (r - .002, .010), (r - .004, .012)], k.gold, steps=128, axis='y', closed=True)
    glow = material('halo', '#fff1dc', .5, emit='#ffd9a2', emit_strength=2.2)
    lathe('halo', [(r - .010, .008), (r + .030, .008), (r + .030, .002), (r - .010, .002)], glow, steps=96, axis='y', closed=True)


def bathtub(k):
    """A freestanding oval bath, 1700 x 800 mm, 580 mm high: white, ribbed outside, on a gold foot."""
    materials(k)
    X, Y, H, T = .85, .40, .58, .026
    ribs = 120
    def oval(rx, ry, z, rib=0.0, n=ribs * 6, p=2.3):
        out = []
        for i in range(n):
            a = TAU * i / n
            c, s = math.cos(a), math.sin(a)
            x, y = math.copysign(abs(c) ** (2 / p), c) * rx, math.copysign(abs(s) ** (2 / p), s) * ry
            d = math.hypot(x / rx ** 2, y / ry ** 2) or 1
            f = rib * (1 - abs(math.sin(i / 6 * math.pi)) ** .7)
            out.append((x - x / rx ** 2 / d * f, y - y / ry ** 2 / d * f, z))
        return out
    loft('foot', [oval(X * .80, Y * .76, z, n=160) for z in (0, .045)], k.gold)
    shape = lambda t: .82 + .18 * t ** .55                 # a gentle belly, narrower at the floor
    rows = [oval(X * shape(0) - .01, Y * shape(0) - .01, .045)]
    for i in range(13):
        t = i / 12
        rows.append(oval(X * shape(t) - .012, Y * shape(t) - .012, .050 + (H - .085) * t, .008))
    loft('ribs', rows, k.ceramic, cap_end=False, sharp=70)
    m = 160
    rim = [oval(X - .016, Y - .016, H - .040, n=m), oval(X - .002, Y - .002, H - .032, n=m), oval(X, Y, H - .022, n=m), oval(X, Y, H - .008, n=m), oval(X - .003, Y - .003, H - .002, n=m), oval(X - .009, Y - .009, H, n=m),
           oval(X - T + .007, Y - T + .007, H, n=m), oval(X - T, Y - T, H - .004, n=m)]
    for sx, sy, z in ((.985, .98, .47), (.955, .955, .37), (.905, .915, .27), (.83, .85, .19), (.72, .75, .145), (.55, .56, .128), (.30, .30, .122), (.05, .05, .120)):
        rim.append(oval((X - T) * sx, (Y - T) * sy, z, n=m))
    loft('tub', rim, k.ceramic, cap_start=False, sharp=70)
    lathe('waste', [(0, .126), (.026, .126), (.031, .124), (.033, .120)], k.gold, steps=40)
    # A walnut tray across it, with a glass, a candle and a folded towel.
    wood_uv(box('tray', (.16, -.44, H + .002), (.38, .44, H + .020), k.walnut, .004, 3), 'y')
    for y in (-.425, .425):
        box('grip', (.16, y - .004, H + .019), (.38, y + .004, H + .026), k.gold, .001)
    amber = material('amber_glass', '#7a3d12', .08, coat=.5)
    lathe('candle', [(0, 0), (.036, 0), (.039, .003), (.039, .090), (.0365, .090), (.0365, .062), (0, .062)], amber, (.27, .20, H + .020), 44)
    lathe('wax', [(0, .064), (.036, .064)], material('wax', '#f3e9d4', .6), (.27, .20, H + .020), 32)
    crystal = material('crystal', '#4d4b48', .03, alpha=.20)
    lathe('coupe', [(0, 0), (.032, 0), (.032, .002), (.004, .007), (.0035, .080), (.020, .092), (.046, .125), (.048, .132), (.0465, .132), (.043, .125), (.018, .096), (0, .092)], crystal, (.27, .02, H + .020), 28)
    towel = material('towel', '#f1ebdf', .95, maps=(None, f'{k.tex}/terry-n.png', None), bump=.8)
    for i in range(3):
        flat_uv(box('towel', (.185 + .003 * i, -.34 + .004 * i, H + .021 + .026 * i), (.355 - .003 * i, -.12 - .004 * i, H + .046 + .026 * i), towel, .011, 4), .10)


def shower_glass(k):
    """A fixed panel of smoked glass, 1100 x 2100 mm, in gold channels. The wall is at y = 0; the panel stands along -y.
    (Clear glass has a pale colour of its own, which turned milky against black tiles.)"""
    materials(k)
    glass = material('smoked_pane', '#191713', .03, alpha=.16)
    edge = material('pane_edge', '#6d5a3c', .15, alpha=.8)
    L, H, T = 1.10, 2.10, .004
    for x in (-T, T):
        v = [(x, -.012, .012), (x, -L, .012), (x, -L, H), (x, -.012, H)]
        add('pane', v, [(0, 1, 2, 3) if x < 0 else (3, 2, 1, 0)], glass, smooth=False)
    add('edge_front', [(-T, -L, .012), (T, -L, .012), (T, -L, H), (-T, -L, H)], [(0, 1, 2, 3)], edge, smooth=False)
    add('edge_top', [(-T, -L, H), (T, -L, H), (T, -.012, H), (-T, -.012, H)], [(0, 1, 2, 3)], edge, smooth=False)
    box('wall_channel', (-.009, -.022, 0), (.009, 0, H), k.gold, .0012)
    box('floor_channel', (-.009, -L, 0), (.009, -.02, .014), k.gold, .0012)


def bath_tray(k):
    """A gold tray with a black soap bottle, a candle in black glass and a small box."""
    materials(k)
    loft('tray', [[(x * s, y * s, z) for x, y in [(.150 * math.copysign(abs(math.cos(a)) ** .35, math.cos(a)), .070 * math.copysign(abs(math.sin(a)) ** .5, math.sin(a))) for a in [TAU * i / 72 for i in range(72)]]] for z, s in ((0, .97), (.002, 1), (.012, 1), (.012, .965), (.005, .955))], k.gold, sharp=50)
    lathe('bottle', [(0, .005), (.030, .005), (.032, .008), (.032, .120), (.028, .130), (.012, .136), (.012, .146), (0, .146)], k.black, (-.085, 0, 0), 48)
    lathe('collar', [(0, .144), (.014, .144), (.014, .158), (.005, .160), (.005, .182), (0, .182)], k.gold, (-.085, 0, 0), 32)
    tube('spout', [(-.085, 0, .180), (-.085, -.012, .184), (-.085, -.046, .180)], .0045, k.gold, 12)
    lathe('candle', [(0, .005), (.034, .005), (.037, .008), (.037, .080), (.034, .080), (.034, .060), (0, .060)], k.black, (.004, .004, 0), 48)
    lathe('wax', [(0, .062), (.034, .062)], material('wax', '#f3e9d4', .6), (.004, .004, 0), 32)
    lathe('pot', [(0, .005), (.028, .005), (.030, .008), (.030, .038), (0, .038)], k.ivory, (.092, 0, 0), 44)
    lathe('lid', [(0, .060), (.006, .058), (.007, .048), (.029, .046), (.031, .043), (.031, .037), (0, .037)], k.gold, (.092, 0, 0), 44)


def tub_filler(k):
    """A slim standing tap for the bath, 960 mm high, with a hand shower."""
    materials(k)
    disc('rose', .055, 0, .012, k.gold, edge=.004)
    arc = [(0, 0, .010), (0, 0, .84)] + [(0, -.085 + .085 * math.cos(math.pi * i / 20), .84 + .085 * math.sin(math.pi * i / 20)) for i in range(1, 21)] + [(0, -.170, .80)]
    tube('column', arc, .0135, k.gold, 22)
    tube('cross', [(-.085, 0, .70), (.085, 0, .70)], .0125, k.gold, 18)
    for s in (-1, 1):
        lathe('knob', [(0, .034), (.019, .034), (.021, .031), (.021, .004), (.018, 0), (0, 0)], k.gold, (s * .085 - (.034 if s < 0 else 0), 0, .70), 32, axis='x')
    tube('hand', [(.050, -.030, .56), (.050, -.034, .79)], .0105, k.gold, 16)
    tube('hold', [(.050, 0, .70), (.050, -.032, .70)], .008, k.gold, 12)
    tube('hose', [(.050 - .11 * math.sin(math.pi * i / 30) * (1 - .4 * i / 30), -.030 * (1 - i / 30) - .02 * math.sin(math.pi * i / 30), .56 - .40 * math.sin(math.pi * i / 30) + .10 * i / 30) for i in range(31)], .0058, k.gold, 10)


MODELS = {
    'dark-sofa': sofa, 'dark-sofa-small': sofa_small, 'dark-barrel-chair': barrel_chair,
    'dark-coffee-table': coffee_table, 'dark-side-table': side_table, 'dark-console': console, 'dark-bar-cabinet': bar_cabinet,
    'dark-floor-lamp': floor_lamp, 'dark-table-lamp': table_lamp, 'dark-sconce': sconce, 'dark-chandelier': chandelier,
    'dark-art': art, 'dark-planter': planter,
    'dark-bed-queen': lambda k: bed(k, 1.52, 2.60), 'dark-bed-king': lambda k: bed(k, 1.83, 3.10), 'dark-nightstand': nightstand, 'dark-bench': bench,
    'dark-wardrobe': wardrobe, 'dark-door': door, 'dark-pendant': pendant,
    'dark-run-cosy': lambda k: kitchen_run(k, [('door', .35), ('sink', 1.15), ('drawers', 2.05), ('door', 2.30)], .75),
    'dark-run-spacious': lambda k: kitchen_run(k, [('drawers', .55), ('drawers', 1.45), ('sink', 2.25), ('door', 2.80)], 1.85),
    'dark-run-grand': lambda k: kitchen_run(k, [('sink', .85), ('drawers', 1.35), ('drawers', 2.25), ('door', 2.83)], .42),
    'dark-tall-cosy': lambda k: tall(k, ['oven'], 2.70), 'dark-tall-spacious': lambda k: tall(k, ['door', 'oven'], 2.70),
    'dark-tall-grand': lambda k: tall(k, ['door', 'oven', 'door', 'door'], 2.95, 2.60),
    'dark-wall-kitchen-cosy': lambda k: feature_wall(k, 3.0, 2.76, (.45, 2.55), 7), 'dark-wall-kitchen-spacious': lambda k: feature_wall(k, 3.8, 2.76, (.70, 3.10), 8),
    'dark-hood': kitchen_hood, 'dark-shelf': lambda k: lit_shelf(k, .70), 'dark-shelf-long': lambda k: lit_shelf(k, 1.0), 'dark-glassware': glassware,
    'dark-island': island, 'dark-stool': counter_stool, 'dark-dining-table': dining_table,
    'dark-basin': basin, 'dark-vanity-small': lambda k: vanity(k, .85, 1), 'dark-vanity': lambda k: vanity(k, 1.20, 2), 'dark-vanity-double': lambda k: vanity(k, 2.0, 2),
    'dark-mirror-frame': mirror_frame, 'dark-bathtub': bathtub, 'dark-tub-filler': tub_filler, 'dark-shower-glass': shower_glass, 'dark-bath-tray': bath_tray,
    'dark-wall-bathroom-cosy': lambda k: feature_wall(k, 1.70, 2.66, (.0, 1.70), 9), 'dark-wall-bathroom-spacious': lambda k: feature_wall(k, 2.55, 2.76, (.42, 2.13), 10), 'dark-wall-bathroom-grand': lambda k: feature_wall(k, 4.4, 2.96, (.75, 3.65), 11),
    'dark-drape-280': lambda k: drape(k, 2.8, seed=10), 'dark-drape-260': lambda k: drape(k, 2.6, seed=8), 'dark-drape-285': lambda k: drape(k, 2.85, seed=9),
    'dark-drape-270': lambda k: drape(k, 2.7, seed=6), 'dark-drape-320': lambda k: drape(k, 3.2, seed=7),
    'dark-drape-290': lambda k: drape(k, 2.9, seed=3), 'dark-drape-310': lambda k: drape(k, 3.1, seed=4), 'dark-drape-350': lambda k: drape(k, 3.5, .62, 6, seed=5),
    'dark-wall-living-cosy': lambda k: feature_wall(k, 4.8, 3.0, (.75, 3.55), 1),
    'dark-wall-living-spacious': lambda k: feature_wall(k, 6.0, 3.2, (.95, 4.85), 2),
    'dark-wall-living-grand': lambda k: feature_wall(k, 10.0, 3.6, (1.80, 6.75), 3),
    'dark-wall-bedroom-cosy': lambda k: feature_wall(k, 4.2, 2.8, (.20, 2.90), 4),
    'dark-wall-bedroom-spacious': lambda k: feature_wall(k, 4.6, 3.0, (1.05, 4.25), 5),
    'dark-wall-bedroom-grand': lambda k: feature_wall(k, 5.6, 3.3, (.80, 4.00), 6),
}
