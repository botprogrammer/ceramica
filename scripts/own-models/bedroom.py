"""The bedroom's pieces, modelled for Ceramica. Run through make.py.

A bed's headboard stands at the wall (y = 0) and its foot points at you (-y).
"""
import math
import bpy
from bathroom import smooth
from shapes import add, box, clean, flat_uv, lathe, loft, material, tube, wood_uv
from cloth import collide, move, pillow, sheet, simulate, thicken
from kitchen import bar


def fabric(k, name, colour, rough=.92, bump=.45, weave='linen-n'):
    return material(name, colour, rough, maps=(None, f'{k.tex}/{weave}.png', None), bump=bump)


def channels(name, w, z0, z1, mat, depth=.055, bulge=.038, pitch=.135, y0=-.018):
    """Padding sewn in upright channels, soft at every edge."""
    n = round(w / pitch)
    per, nz = 12, 26
    nx = n * per
    v, f, uv = [], [], []
    H = z1 - z0
    for j in range(nz + 1):
        t = j / nz
        t = t * t * (3 - 2 * t)  # finer towards the edges
        z = z0 + H * t
        ez = min(z - z0, z1 - z) / .05
        fz = math.sqrt(max(0, 1 - max(0, 1 - ez) ** 2))
        for i in range(nx + 1):
            x = -w / 2 + w * i / nx
            u = (i % per) / per
            c = (1 - abs(2 * u - 1) ** 2.4) if i % per else 0
            ex = min(x + w / 2, w / 2 - x) / .05
            fx = math.sqrt(max(0, 1 - max(0, 1 - ex) ** 2))
            v.append((x, y0 - (depth + bulge * c) * min(fx, fz) , z))
            uv.append((x / .1, z / .1))
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i
            f.append((a, a + 1, a + nx + 2, a + nx + 1))
    ob = add(name, v, f, mat)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        lay.data[l.index].uv = uv[l.vertex_index]
    return ob


def bed(k, w):
    """A teak platform bed with a channel-sewn headboard, made up with a duvet, four pillows, a cushion and a throw."""
    velvet = fabric(k, 'headboard_fabric', '#1d4535', .78, .3)
    ivory = fabric(k, 'ivory_linen', '#f3ede2')
    oat = fabric(k, 'oat_linen', '#ddcfb8')
    caramel = fabric(k, 'caramel_wool', '#a56a3a', .95, 1.0, 'terry-n')
    L, y0 = 2.0, -.115             # mattress length, and where it starts
    foot = y0 - L
    # The frame: a rounded teak tray on set-back legs.
    X = w / 2 + .045
    wood_uv(box('rail_l', (-X, foot - .045, .13), (-X + .05, y0 + .02, .30), k.teak, .012, 4), 'y')
    wood_uv(box('rail_r', (X - .05, foot - .045, .13), (X, y0 + .02, .30), k.teak, .012, 4), 'y', seed=1)
    wood_uv(box('rail_f', (-X, foot - .045, .13), (X, foot + .005, .30), k.teak, .012, 4), 'x', seed=2)
    box('slats', (-X + .04, foot, .15), (X - .04, y0, .27), k.dark, 0)
    for sx in (-1, 1):
        for y in (foot + .14, y0 - .20):
            wood_uv(loft('leg', [[(sx * (X - .15) + r * math.cos(a), y + r * math.sin(a), z) for a in [2 * math.pi * i / 24 for i in range(24)]] for z, r in ((.004, .019), (0, .016), (.002, .019), (.14, .027))][::1], k.teak, sharp=50), 'z')
    # Headboard: padding in a slim teak border.
    HW, HT = w / 2 + .10, 1.12
    wood_uv(box('border', (-HW - .022, -.020, .10), (HW + .022, 0, HT + .022), k.teak, .006, 3), 'x', seed=4)
    channels('headboard', 2 * HW, .12, HT, velvet)
    # Mattress in its fitted sheet.
    top = .53
    mattress = box('mattress', (-w / 2, foot, .27), (w / 2, y0, top), ivory, .055, 6)
    # What the cloth falls on (not part of the model): the mattress and the frame.
    ground = box('hit_frame', (-X, foot - .045, .02), (X, y0, .31), k.dark, .02, 3)
    floor = box('hit_floor', (-3, -4, -.1), (3, 1, .012), k.dark, 0)
    for ob in (mattress, ground, floor):
        collide(ob, .012)
    # Duvet, then the sheet turned down over its top edge, then the throw: each falls on the ones below.
    duvet = sheet('duvet', -w / 2 - .265, w / 2 + .265, foot - .225, y0 - .52, top + .05, .028, oat, wave=.014, seed=3, corner=.27)
    simulate(duvet, 60, mass=.45, stiff=45, bend=2.2, shrink=-.02, distance=.012, self_distance=.008)
    thicken(duvet, .024, 0)
    collide(duvet, .006)
    cuff = sheet('cuff', -w / 2 - .25, w / 2 + .25, y0 - .86, y0 - .50, top + .13, .026, ivory, wave=.006, seed=5)
    simulate(cuff, 55, mass=.35, stiff=35, bend=.9, shrink=-.02, distance=.006)
    thicken(cuff, .010, 0)
    throw = sheet('throw', -w / 2 - .30, w / 2 + .20, -.31, .31, 0, .024, caramel, uv=.085, wave=.022, seed=8)
    move(throw, (0, foot + .43, top + .19), spin=-4)  # nobody lays a throw perfectly straight
    simulate(throw, 60, mass=.40, stiff=16, bend=.9, shrink=-.08, distance=.006, self_distance=.008)
    thicken(throw, .009, 0)
    for ob in (ground, floor):
        bpy.data.objects.remove(ob, do_unlink=True)
    for ob in (mattress, duvet):
        ob.modifiers.clear()
    # Pillows: two against the headboard, two in front of them, and a long cushion.
    big = w > 1.6
    pw, ph = (.80, .52) if big else (.68, .47)
    cx = w / 4 + (.005 if big else .01)
    back = y0 + .012
    for s in (-1, 1):
        move(pillow(f'back{s}', pw, ph, ivory, fill=1.8, seed=2 + s), (s * cx, back - .115, top + ph * .455), tilt=72, spin=s * -1.5)
        move(pillow(f'front{s}', pw * .92, ph * .92, oat, fill=1.7, seed=6 + s), (s * (cx - .012), back - .285, top + ph * .385), tilt=57, spin=s * 2.5, roll=s * 1.5)
    move(pillow('cushion', .62 if big else .54, .32, velvet, fill=2.0, seed=12), (.015, back - .435, top + .160), tilt=60, spin=2)


def bed_king(k):
    bed(k, 1.83)


def bed_queen(k):
    bed(k, 1.52)


def nightstand(k):
    """A teak bedside table, 500 × 400 × 520 mm: a reeded drawer over an open shelf, on brass feet."""
    w, d, z0, z1 = .50, .40, .10, .52
    t = .022
    wood_uv(box('top', (-w / 2, -d, z1 - t), (w / 2, 0, z1), k.teak, .004, 3), 'x')
    wood_uv(box('bottom', (-w / 2, -d, z0), (w / 2, 0, z0 + t), k.teak, .004, 3), 'x', seed=1)
    for s in (-1, 1):
        a, b = sorted((s * w / 2, s * (w / 2 - t)))
        wood_uv(box(f'side{s}', (a, -d, z0 + t - .002), (b, 0, z1 - t + .002), k.teak, .003), 'z', seed=2 + s)
    wood_uv(box('back', (-w / 2 + t, -.014, z0 + t), (w / 2 - t, -.004, z1 - t), k.teak, 0), 'x', seed=5)
    zm = z0 + .215
    wood_uv(box('shelf', (-w / 2 + t, -d + .008, zm - t), (w / 2 - t, -.01, zm), k.teak, .002), 'x', seed=6)
    # The drawer front, of half-round reeds.
    a, b, lo, hi = -w / 2 + t + .003, w / 2 - t - .003, zm + .003, z1 - t - .003
    box('drawer', (a, -d + .014, lo), (b, -d + .06, hi), k.dark, 0)
    n = round((b - a) / .0215)
    p = (b - a) / n
    for i in range(n):
        x, r = a + p * (i + .5), p / 2 - .0006
        prof = [(x + r * math.cos(math.pi * q / 8), -d + .016 - r * .95 * math.sin(math.pi * q / 8)) for q in range(9)]
        v = [(px, py, z) for z in (lo, hi) for px, py in prof]
        f = [(j, j + 1, j + 10, j + 9) for j in range(8)] + [tuple(range(8, -1, -1)), tuple(range(9, 18))]
        ob = clean(add(f'reed{i}', v, f, k.teak))
        ob.data.set_sharp_from_angle(angle=math.radians(50))
        wood_uv(ob, 'z', seed=7)
    lathe('knob', [(0, .026), (.011, .026), (.013, .024), (.013, .018), (.006, .014), (.006, 0)], k.brass, at=(0, -d + .006, (lo + hi) / 2), steps=32, axis='y')
    for sx in (-1, 1):
        for y in (-d + .045, -.045):
            lathe('foot', [(0, 0), (.009, 0), (.010, .001), (.0125, z0), (0, z0)], k.brass, at=(sx * (w / 2 - .045), y, 0), steps=24)


def table_lamp(k):
    """A bedside lamp, 480 mm high: a sage glazed foot, a brass neck and a linen shade."""
    glaze = material('sage_glaze', '#5d7a69', .18, coat=.4)
    shade = material('lamp_shade', '#efe3cc', .9, maps=(None, f'{k.tex}/linen-n.png', None), bump=.5, emit='#ffd9a6', emit_strength=.10)
    lathe('plate', [(0, 0), (.058, 0), (.060, .002), (.060, .010), (.057, .012), (0, .012)], k.brass, steps=56)
    body = smooth([(.030, .012), (.050, .030), (.076, .070), (.084, .112), (.074, .156), (.048, .190), (.026, .210), (.021, .222)], 4)
    lathe('body', [(0, .012)] + [tuple(q) for q in body] + [(0, .222)], glaze, steps=64)
    lathe('neck', [(.0, .222), (.022, .222), (.022, .228), (.008, .232), (.008, .300), (0, .300)], k.brass, steps=32)
    z0, z1, r0, r1 = .255, .480, .150, .118
    lathe('shade', [(r0, z0), (r1, z1), (r1 - .003, z1), (r0 - .003, z0)], shade, steps=72, closed=True)
    for z, r in ((z0, r0), (z1, r1)):
        lathe('hem', [(r + .0012, z - .001), (r + .0012, z + .006), (r - .0042, z + .006), (r - .0042, z - .001)], material('hem', '#d9c7a6', .9), steps=72, closed=True)
    for ob in [o for o in bpy.data.objects if o.name.startswith('shade')]:
        lay = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops:
            c = ob.data.vertices[l.vertex_index].co
            lay.data[l.index].uv = (math.atan2(c.y, c.x) / (2 * math.pi) * 8, c.z / .10)
    for a in range(3):
        an = 2 * math.pi * a / 3
        tube('spoke', [(0, 0, .285), (.148 * math.cos(an), .148 * math.sin(an), .262)], .0022, k.brass, 8)
    bulb = material('bulb', '#fff6e8', .3, emit='#ffdfb0', emit_strength=.4)
    lathe('bulb', [(0, .300), (.013, .302), (.018, .318), (.029, .345), (.030, .360), (.022, .378), (0, .386)], bulb, steps=28)


def wardrobe(k):
    """Two doors of a wardrobe, 1000 × 600 × 2350 mm: teak frames round woven cane. Stand several side by side."""
    w, d, h = 1.0, .60, 2.35
    cane = material('cane', '#c9a06c', .62, maps=(f'{k.tex}/cane.png', f'{k.tex}/cane-n.png', None), bump=.7)
    box('plinth', (.0, -d + .05, 0), (w, -.02, .08), k.dark, 0)
    for x, s in ((0, 1), (w - .022, 2)):
        wood_uv(box(f'side{s}', (x, -d, 0), (x + .022, 0, h), k.teak, .002), 'z', seed=s)
    wood_uv(box('lid', (0, -d, h - .022), (w, 0, h), k.teak, .002), 'x', seed=3)
    box('inside', (.022, -d + .004, .08), (w - .022, -.01, h - .022), k.dark, 0)
    T = .022
    for i in range(2):
        a, b = .002 + i * w / 2, w / 2 - .002 + i * w / 2
        lo, hi, r = .082, h - .004, .062
        y0, y1 = -d - T, -d
        wood_uv(box('stile1', (a, y0, lo), (a + r, y1, hi), k.teak, .0022, 3), 'z', seed=10 + i)
        wood_uv(box('stile2', (b - r, y0, lo), (b, y1, hi), k.teak, .0022, 3), 'z', seed=20 + i)
        mid = 1.02
        for j, (za, zb) in enumerate(((lo, lo + .085), (mid - r / 2, mid + r / 2), (hi - r, hi))):
            wood_uv(box(f'rail{j}', (a + r - .001, y0 + .0012, za), (b - r + .001, y1, zb), k.teak, .0016, 2), 'x', seed=30 + i * 3 + j)
        # Teak below, cane above.
        px0, px1, pz0, pz1 = a + r - .004, b - r + .004, lo + .08, mid - r / 2 + .004
        wood_uv(add('panel', [(px0, y0 + .010, pz0), (px1, y0 + .010, pz0), (px1, y0 + .010, pz1), (px0, y0 + .010, pz1)], [(0, 1, 2, 3)], k.teak, smooth=False), 'z', seed=40 + i)
        ob = add('cane', [(a + r - .004, y0 + .010, mid), (b - r + .004, y0 + .010, mid), (b - r + .004, y0 + .010, hi - r + .004), (a + r - .004, y0 + .010, hi - r + .004)], [(0, 1, 2, 3)], cane, smooth=False)
        lay = ob.data.uv_layers.new(name='UVMap')
        for l in ob.data.loops:
            c = ob.data.vertices[l.vertex_index].co
            lay.data[l.index].uv = (c.x / .10, c.z / .10)
        x = w / 2 + (-.034 if i == 0 else .034)
        bar(k, (x, .94), (x, 1.24), y=d + T, out=.034, r=.0065)


def bench(k):
    """A bench for the foot of the bed, 1250 × 400 × 450 mm: a wool seat on a teak frame."""
    wool = fabric(k, 'caramel_wool', '#a56a3a', .95, 1.0, 'terry-n')
    w, d = 1.25, .40
    ob = box('seat', (-w / 2, -d / 2, .340), (w / 2, d / 2, .455), wool, .034, 6)
    flat_uv(ob, .085)
    for x in (-w / 2 + .07, w / 2 - .07):
        for y in (-d / 2 + .05, d / 2 - .05):
            sx, sy = (1 if x > 0 else -1), (1 if y > 0 else -1)
            wood_uv(tube('leg', [(x + sx * .022, y + sy * .012, 0), (x, y, .32)], [.013, .020], k.teak, 20), 'z')
        wood_uv(tube('cross', [(x, -d / 2 + .05, .300), (x, d / 2 - .05, .300)], .013, k.teak, 16), 'y')
    for y in (-d / 2 + .05, d / 2 - .05):
        wood_uv(box('rail', (-w / 2 + .05, y - .011, .295), (w / 2 - .05, y + .011, .342), k.teak, .003), 'x')


MODELS = {
    'bed-king': bed_king, 'bed-queen': bed_queen, 'nightstand': nightstand, 'table-lamp': table_lamp, 'wardrobe': wardrobe, 'bench': bench,
}
