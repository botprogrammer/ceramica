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
from shapes import add, apply, box, lathe, loft, material, tube, wood_uv
from cloth import box_cushion, collide, move, pillow, simulate, thicken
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

def console(k):
    """A low walnut sideboard, 1.6 m wide: ribbed doors with rounded ends, an ivory marble top, a gold foot."""
    materials(k)
    W, D, H = 1.60, .42, .74
    r = .13
    outline = lambda grow, m=10: [(-W / 2 - grow, 0), (W / 2 + grow, 0)] + \
        [(W / 2 - r + (r + grow) * math.cos(a), -D + r - (r + grow) * math.sin(a)) for a in [math.pi / 2 * q / m for q in range(m + 1)]] + \
        [(-W / 2 + r - (r + grow) * math.sin(a), -D + r - (r + grow) * math.cos(a)) for a in [math.pi / 2 * q / m for q in range(m + 1)]]
    loft('foot', [[(x * .95, y * .90 - .012, z) for x, y in outline(0)][::-1] for z in (0, .085)], k.gold)
    wood_uv(loft('body', [[(x, y, z) for x, y in outline(-.016)][::-1] for z in (.085, H - .034)], k.walnut), 'z', seed=2)
    loft('band', [[(x, y, z) for x, y in outline(.004)][::-1] for z in (.085, .105)], k.gold)
    top = loft('top', [[(x, y, z) for x, y in outline(g)][::-1] for z, g in ((H - .034, .004), (H - .031, .010), (H - .004, .010), (H, .005))], k.ivory, sharp=60)
    picture_uv(top, 1.1, at=(.2, .3))
    # The ribs, following the front and its rounded ends.
    path = [(-W / 2, 0), (-W / 2, -D + r)] + [(-W / 2 + r - r * math.cos(a), -D + r - r * math.sin(a)) for a in [math.pi / 2 * q / 12 for q in range(1, 13)]]
    path += [(-x, y) for x, y in path[::-1]]
    run = [0.0]
    for a, b in zip(path, path[1:]):
        run.append(run[-1] + math.dist(a, b))
    n = round(run[-1] / .030)
    for i in range(n):
        d = run[-1] * (i + .5) / n
        j = max(q for q in range(len(path) - 1) if run[q] <= d)
        f = (d - run[j]) / (run[j + 1] - run[j])
        x, y = (path[j][q] + (path[j + 1][q] - path[j][q]) * f for q in (0, 1))
        dx, dy = path[j + 1][0] - path[j][0], path[j + 1][1] - path[j][1]
        ln = math.hypot(dx, dy)
        tx, ty, ox, oy = dx / ln, dy / ln, dy / ln, -dx / ln
        if abs(x) < .003 or any(abs(abs(x) - q) < .002 and y < -D + .01 for q in ()):
            continue
        prof = [(x + tx * .0142 * math.cos(math.pi * q / 7) + -ox * (.016 - .015 * math.sin(math.pi * q / 7)), y + ty * .0142 * math.cos(math.pi * q / 7) - oy * (.016 - .015 * math.sin(math.pi * q / 7))) for q in range(8)]
        wood_uv(loft(f'rib{i}', [[(px, py, z) for px, py in prof] for z in (.106, H - .035)], k.walnut, sharp=50), 'z', seed=i // 5)
    for x in (-.40, .40):
        for s in (-1, 1):
            tube('pull', [(x + s * .022, -D - .004, .36), (x + s * .022, -D - .020, .37), (x + s * .022, -D - .020, .52), (x + s * .022, -D - .004, .53)], .0045, k.gold, 10)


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
    crystal = material('crystal', '#ffffff', .03, alpha=.26)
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


MODELS = {
    'dark-sofa': sofa, 'dark-sofa-small': sofa_small, 'dark-barrel-chair': barrel_chair,
    'dark-coffee-table': coffee_table, 'dark-side-table': side_table, 'dark-console': console, 'dark-bar-cabinet': bar_cabinet,
    'dark-floor-lamp': floor_lamp, 'dark-table-lamp': table_lamp, 'dark-sconce': sconce, 'dark-chandelier': chandelier,
    'dark-art': art, 'dark-planter': planter,
    'dark-drape-290': lambda k: drape(k, 2.9, seed=3), 'dark-drape-310': lambda k: drape(k, 3.1, seed=4), 'dark-drape-350': lambda k: drape(k, 3.5, .62, 6, seed=5),
    'dark-wall-living-cosy': lambda k: feature_wall(k, 4.8, 3.0, (.75, 3.55), 1),
    'dark-wall-living-spacious': lambda k: feature_wall(k, 6.0, 3.2, (.95, 4.85), 2),
    'dark-wall-living-grand': lambda k: feature_wall(k, 10.0, 3.6, (1.80, 6.75), 3),
}
