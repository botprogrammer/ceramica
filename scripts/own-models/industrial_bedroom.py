"""Design 5, Industrial: the bedroom's pieces. Run through make.py.

A piece's back is towards +y (its wall at y = 0) and its front faces you (-y). Metres.
"""
import math
import random
import bpy
from mathutils import Vector
from shapes import add, box, flat_uv, lathe, loft, material, soft, tube
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken
from industrial import bar, boards, bolt, leather, lohi, materials, plank, wear


def bed(k, w):
    """A bed of black square tube. Two leather pads hang from the bar behind the pillows; washed linen, a wool throw."""
    materials(k)
    hide = leather(k)
    chalk = material('chalk_linen', '#e4dfd5', .93, maps=(None, f'{k.tex}/linen-n.png', None), bump=.5)
    slate = material('slate_linen', '#77787a', .93, maps=(None, f'{k.tex}/linen-n.png', None), bump=.55)
    L, y0, X = 2.0, -.145, w / 2 + .035
    foot, end = y0 - L, y0 - L - .035
    # The frame: posts, side rails with bolted corners, slats.
    for s in (-1, 1):
        x = s * (X - .018)
        box('post', *lohi((x - .018, -.054, 0), (x + .018, -.018, 1.15)), k.steel, .002, 1)
        box('post', *lohi((x - .018, end, 0), (x + .018, end + .036, .335)), k.steel, .002, 1)
        bar('rail', (x, end + .02, .285), (x, -.03, .285), .036, .070, k.steel, .002)
        for y in (end + .07, end + .10, -.09, -.12):
            bolt((x + s * .018, y, .285), '+x' if s > 0 else '-x', k.bolt, .007)
    for y, z, h in ((end + .018, .285, .070), (-.036, .285, .070), (-.036, .62, .036), (-.036, 1.132, .036)):
        bar('rail', (-X + .02, y, z), (X - .02, y, z), .036, h, k.steel, .002)
    box('slats', (-X + .03, foot, .255), (X - .03, y0, .275), k.steel, 0)
    # The leather pads, each on two straps over the bar.
    skin = []
    half = X - .045
    for s in (-1, 1):
        parts = box_cushion(f'pad{s}', half - .008, .50, .085, hide, uv=.60, fill=1.1, seed=21 + s, corner=.03, step=.0165, stiff=26, bend=.7, give=-.04, frames=26)
        for ob in parts:
            move(ob, (s * (half / 2 + .001), -.098, .835), tilt=86, spin=s * .4)
        skin += parts
        for t in (-.28, .28):
            x = s * (half / 2) + t * half
            loop = [(x, -.128, 1.02), (x, -.120, 1.09), (x, -.085, 1.150), (x, -.036, 1.1545), (x, -.012, 1.140), (x, -.010, 1.05)]
            pts = soft(loop, .02, 4)
            verts = [(p[0] + d, p[1], p[2]) for p in pts for d in (-.019, .019)]
            band = add('strap', verts, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)], hide)
            thicken(band, .0045, 0)
            flat_uv(band, .60)
            skin.append(band)
            lathe('stud', [(0, .004), (.005, .0035), (.007, .001), (.007, 0)], k.brass_old, at=(x, -.1315, 1.045), axis='y', steps=16)
    # Mattress and bedding. Each cloth falls on what is below it.
    top = .50
    mattress = box('mattress', (-w / 2, foot, .276), (w / 2, y0, top), chalk, .05, 6)
    flat_uv(mattress, .10)
    ground = box('hit_frame', (-X - .004, end - .004, .02), (X + .004, y0, .33), k.steel, .02, 3)
    floor = box('hit_floor', (-3, -4, -.1), (3, 1, .012), k.steel, 0)
    for ob in (mattress, ground, floor):
        collide(ob, .012)
    duvet = sheet('duvet', -w / 2 - .25, w / 2 + .25, foot - .20, y0 - .50, top + .05, .028, slate, wave=.017, seed=4, corner=.24)
    simulate(duvet, 60, mass=.42, stiff=40, bend=1.7, shrink=-.035, distance=.012, self_distance=.008)
    thicken(duvet, .024, 0)
    collide(duvet, .006)
    cuff = sheet('cuff', -w / 2 - .24, w / 2 + .24, y0 - .84, y0 - .47, top + .13, .026, chalk, wave=.008, seed=5)
    simulate(cuff, 55, mass=.35, stiff=35, bend=.8, shrink=-.03, distance=.006)
    thicken(cuff, .010, 0)
    throw = sheet('throw', -w / 2 - .16, w / 2 + .28, -.27, .27, 0, .022, k.cloth_dark, uv=.12, wave=.022, seed=12)
    move(throw, (0, foot + .40, top + .19), spin=5)
    simulate(throw, 60, mass=.42, stiff=16, bend=.8, shrink=-.07, distance=.006, self_distance=.008)
    thicken(throw, .008, 0)
    for ob in (ground, floor):
        bpy.data.objects.remove(ob, do_unlink=True)
    for ob in (mattress, duvet):
        ob.modifiers.clear()
    pw, ph = (.78, .50) if w > 1.6 else (.67, .46)
    back = y0 + .0
    for s in (-1, 1):
        move(pillow(f'back{s}', pw, ph, slate, fill=1.8, seed=2 + s), (s * (w / 4 + .008), back - .115, top + ph * .45), tilt=70, spin=s * -2)
        move(pillow(f'front{s}', pw * .93, ph * .93, chalk, fill=1.7, seed=6 + s), (s * (w / 4 - .01), back - .290, top + ph * .38), tilt=55, spin=s * 3, roll=s * 2)
    rust = material('rust_wool', '#7c4a35', .95, maps=(None, f'{k.tex}/chunky-n.png', None), bump=.8)
    move(pillow('cushion', .56, .32, rust, fill=2.0, seed=12, uv=.12), (-.05, back - .445, top + .155), tilt=58, spin=-3)
    wear(skin, skin, lambda p, n: .45 * max(0, min(1, (p.z - 1.0) / .08)), reach=.10)


def nightstand(k):
    """A bedside table, 460 x 400 x 520 mm: black angle, a thick wooden top, a wooden drawer over an open steel shelf."""
    materials(k)
    wood = boards(k)
    w, d, H = .46, .40, .52
    plank('top', (-w / 2 - .008, -d - .008, H - .036), (w / 2 + .008, 0, H), wood, 'x', 61, .003)
    e, a = .026, .004
    for sx in (-1, 1):
        for y, sy in ((-d + .006, 1), (-.006, -1)):
            x = sx * (w / 2 - .004)
            box('leg', *lohi((x, y, 0), (x - sx * e, y + sy * a, H - .036)), k.steel, .001, 1)
            box('leg', *lohi((x, y, 0), (x - sx * a, y + sy * e, H - .036)), k.steel, .001, 1)
    x0, x1 = -w / 2 + .010, w / 2 - .010
    box('shell', (x0, -d + .020, .318), (x1, -.012, H - .037), k.steel, .001, 1)
    plank('drawer', (x0 + .020, -d + .002, .325), (x1 - .020, -d + .022, H - .044), wood, 'x', 64, .002)
    cup_handle(k, (0, -d + .002, .412))
    box('shelf', (x0, -d + .008, .120), (x1, -.010, .124), k.steel, .001, 1)
    for y in (-d + .010, -.012):
        bar('lip', (x0, y, .131), (x1, y, .131), .004, .024, k.steel, .0008)


def cup_handle(k, at, w=.090):
    """A half-round cup pull of aged brass, screwed on; its back plate is at `at`, facing -y."""
    x, y, z = at
    n, m = 14, 6
    rows = []
    for j in range(m + 1):  # from the plate at the top, forward and down
        a = math.pi / 2 * j / m
        rows.append([(x + (w / 2 - .006 * (1 - math.sin(a))) * math.cos(math.pi * i / n) * (1 - .10 * math.sin(a)), y - .026 * math.sin(a) * math.sin(math.pi * i / n) ** .55 - .001, z + .018 - .034 * (1 - math.cos(a)) - .0) for i in range(n + 1)])
    verts = [p for r in rows for p in r]
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]
    thicken(add('cup', verts, faces, k.brass_old), .0022, 0)
    box('plate', (x - w / 2 - .008, y - .002, z + .010), (x + w / 2 + .008, y, z + .026), k.brass_old, .0008, 1)
    for s in (-1, 1):
        lathe('screw', [(0, .0032), (.003, .003), (.004, .002), (.004, 0)], k.bolt, at=(x + s * (w / 2 + .002), y - .001, z + .018), axis='y', steps=10)


def garment(k, x, length, half, colour, seed, thick=.030):
    """A shirt or jacket on a wooden hanger, seen edge on: hanging cloth with folds that grow towards its hem."""
    rng = random.Random(seed)
    ph = [rng.random() * 6.28 for _ in range(8)]
    mat = material(f'cotton{colour[1:]}', colour, .94, maps=(None, f'{k.tex}/linen-n.png', None), bump=.6)
    n, m = 40, 22
    z0 = 1.560
    rows = []
    for j in range(m + 1):
        t = j / m
        drop = length * t
        # Its outline seen from the front: neck, sloping shoulders, then straight down to the hem.
        wide = half * min(1, .16 + 2.6 * t ** .8) * (1 + .05 * t)
        z = z0 - drop if t > .001 else z0 + .004
        row = []
        for i in range(n):
            a = 2 * math.pi * i / n
            c, s = math.cos(a), math.sin(a)
            v = math.copysign(abs(c) ** .75, c)  # across the hanger: +-1
            shoulder = .11 * abs(v) ** 1.5 * max(0, 1 - 3.2 * t)
            fold = (.3 + .7 * t) * (.010 * math.sin(v * 8 + ph[0] + t * 2) + .007 * math.sin(v * 17 + ph[1] - t * 3) + .004 * math.sin(v * 31 + ph[2]))
            body = thick * (.55 + .45 * min(1, t * 4)) * abs(s) ** .6 * math.copysign(1, s) * (1 - .35 * abs(v) ** 3)
            row.append((x + body + fold + .012 * t * math.sin(ph[3]), -.24 + v * wide, z - shoulder - .010 * math.sin(v * 6 + ph[4]) * t))
        rows.append(row)
    ob = loft('garment', rows, mat, cap_start=True, cap_end=False, sharp=80)
    flat_uv(ob, .10)
    # Sleeves, hanging at both sides.
    if length < .95:
        for s in (-1, 1):
            tube('sleeve', soft([(x, -.24 + s * half * .90, z0 - .10), (x + .010 * s, -.24 + s * (half + .035), z0 - .30), (x - .008, -.24 + s * (half + .030), z0 - .62 * min(1, length / .75))], .10, 6), .024, mat, 10)
    wood = k.hanger
    tube('hanger', soft([(x, -.24 - half * .86, z0 - .080), (x, -.24, z0 + .018), (x, -.24 + half * .86, z0 - .080)], .06, 6), .008, wood, 10)
    hook = [(x, -.24, z0 + .012), (x, -.24, z0 + .050)] + [(x, -.24 - .019 + .019 * math.cos(q), z0 + .070 + .019 * math.sin(q) + .008) for q in [math.pi * (-.25 + 1.2 * i / 10) for i in range(11)]]
    tube('hook', hook, .0018, k.bolt, 6)


def clothes_rail(k):
    """An open wardrobe, 1500 x 480 x 1900 mm: black pipe with its fittings, clothes on hangers, a wooden shelf with boxes and boots' room below."""
    materials(k)
    wood = boards(k)
    k.hanger = material('hanger_wood', '#a67c4f', .5)
    W, r = 1.50, .0165
    for s in (-1, 1):
        x = s * (W / 2 - .04)
        tube('post', [(x, -.24, .045), (x, -.24, 1.86)], r, k.steel, 18)
        tube('foot', [(x, -.47, .045), (x, -.01, .045)], r, k.steel, 18)
        for y in (-.47, -.01):
            lathe('cap', [(0, -.012), (r + .006, -.012), (r + .007, -.009), (r + .007, .012), (r, .014)], k.steel, at=(x, y, .045), axis='y', steps=20)
            lathe('pad', [(0, 0), (.020, 0), (.020, .006), (.012, .030), (0, .030)], k.iron, at=(x, y + (.03 if y < -.2 else -.03), 0), steps=18)
        for z in (.045, .200, 1.655):  # tees and crosses
            tube('tee', [(x, -.24, z - .032), (x, -.24, z - .027), (x, -.24, z + .027), (x, -.24, z + .032)], [r + .001, r + .007, r + .007, r + .001], k.steel, 20)
        tube('tee', [(x - s * .012, -.24, 1.655), (x - s * .045, -.24, 1.655)], r + .006, k.steel, 20)
        tube('tee', [(x - s * .012, -.24, .200), (x - s * .045, -.24, .200)], r + .006, k.steel, 20)
        tube('elbow', soft([(x, -.24, 1.82), (x, -.24, 1.86), (x - s * .04, -.24, 1.86)], .016, 5), r + .005, k.steel, 20)
    for z in (1.655, 1.860, .200):
        tube('rail', [(-W / 2 + .05, -.24, z), (W / 2 - .05, -.24, z)], r if z > .3 else r * .8, k.steel, 18)
    for i in range(3):
        plank('shelf', (-W / 2 + .065, -.43 + i * .128, .216), (W / 2 - .065, -.43 + i * .128 + .124, .238), wood, 'x', 70 + i, .002)
    looks = [('#3b3d40', .78, .215), ('#c9c0b0', .74, .205), ('#4d5a63', .76, .210), ('#8a5a3c', .72, .22), ('#e2dcd0', .76, .205), ('#2c2d2f', 1.02, .225), ('#6d6a5c', .76, .21), ('#a5a29a', .73, .205), ('#46433f', .98, .225), ('#d3c7b2', .75, .205)]
    x = -.52
    rng = random.Random(4)
    for i, (c, l, h) in enumerate(looks):
        garment(k, x, l, h, c, 30 + i, thick=.034 if l > .9 else .024)
        x += rng.uniform(.070, .100) + (.02 if l > .9 else 0)
    # Two canvas boxes with leather tabs.
    canvas = material('canvas', '#9a917f', .95, maps=(None, f'{k.tex}/linen-n.png', None), bump=1.0)
    tab = material('tab_leather', '#7a4a2b', .55)
    for x0, w, h in ((-.60, .40, .24), (-.16, .36, .19)):
        ob = box('box', (x0, -.41, .239), (x0 + w, -.075, .239 + h), canvas, .012, 3)
        flat_uv(ob, .08)
        ob = box('lid', (x0 - .006, -.416, .239 + h - .055), (x0 + w + .006, -.069, .239 + h + .010), canvas, .010, 3)
        flat_uv(ob, .08)
        box('tab', (x0 + w / 2 - .035, -.421, .239 + h - .045), (x0 + w / 2 + .035, -.415, .239 + h - .020), tab, .002, 2)


def lockers(k):
    """Three old steel lockers side by side, 1140 x 500 x 1850 mm: pressed doors with vents, number plates, handles."""
    materials(k)
    paint = material('locker_paint', '#4c5557', .50, .30)
    w, D, H, z0 = .38, .50, 1.85, .12
    n = 3
    W = n * w
    box('body', (-W / 2, -D, z0), (W / 2, 0, H), paint, .003, 2)
    for sx in (-1, 1):
        for y in (-D + .03, -.03):
            box('leg', *lohi((sx * (W / 2 - .004), y - .018, 0), (sx * (W / 2 - .040), y + .018, z0 + .002)), k.steel, .001, 1)
    for i in range(n):
        a, b = -W / 2 + i * w + .012, -W / 2 + (i + 1) * w - .012
        # The door: a sheet whose middle is pressed forward.
        o, p = .010, .038
        y1, y2 = -D - .012, -D - .019
        ring = lambda q, y: [(a + q, y, z0 + .015 + q), (b - q, y, z0 + .015 + q), (b - q, y, H - .015 - q), (a + q, y, H - .015 - q)]
        loft('door', [ring(0, -D + .001), ring(0, y1 + .002), ring(.002, y1), ring(p, y1), ring(p + o, y2), ring(p + o + .05, y2)], paint, cap_start=False, cap_end=True, sharp=25)
        for z in [H - .20 - j * .026 for j in range(6)] + [z0 + .20 + j * .026 for j in range(6)]:  # vents: slits under little hoods
            c, l = (a + b) / 2, .075
            box('slit', (c - l, y2 - .0006, z - .004), (c + l, y2 + .001, z + .003), k.iron, 0)
            verts = [(c - l, y2, z + .009), (c + l, y2, z + .009), (c + l - .002, y2 - .009, z), (c - l + .002, y2 - .009, z)]
            thicken(add('hood', verts, [(0, 1, 2, 3)], paint, smooth=False), .0012, 0)
        box('plate', ((a + b) / 2 - .028, y2 - .0025, 1.42), ((a + b) / 2 + .028, y2, 1.455), k.brass_old, .001, 1)
        x = b - .062
        box('escutcheon', (x - .016, y2 - .004, .96), (x + .016, y2, 1.12), k.bolt, .002, 2)
        tube('handle', soft([(x, y2 - .002, 1.095), (x, y2 - .030, 1.085), (x, y2 - .030, 1.005), (x, y2 - .002, .995)], .010, 4), .0055, k.bolt, 10)
        for z in (.35, 1.0, 1.65):
            tube('hinge', [(a - .004, y1 - .001, z - .035), (a - .004, y1 - .001, z + .035)], .005, k.steel, 10)


def sliding_door(k):
    """A sliding door, 1100 x 2250 mm: old boards in a steel frame, hung on two wheels from a rail. The wall is at y = 0."""
    materials(k)
    wood = boards(k)
    w, h, y = 1.10, 2.25, -.055
    z0 = .012
    n = 7
    for i in range(n):
        a = -w / 2 + .03 + (w - .06) * i / n
        plank('board', (a + .0015, y - .016, z0 + .03), (a + (w - .06) / n - .0015, y + .014, z0 + h - .03), wood, 'z', 80 + i, .003)
    for s in (-1, 1):
        box('stile', *lohi((s * w / 2, y - .022, z0), (s * (w / 2 - .055), y + .018, z0 + h)), k.steel, .0015, 1)
    for z in (z0 + .035, z0 + h * .47, z0 + h - .035):
        bar('rail', (-w / 2 + .05, y - .002, z), (w / 2 - .05, y - .002, z), .042, .070, k.steel, .0015)
        for x in (-w / 2 + .028, w / 2 - .028):
            for dx in (-.012, .012):
                bolt((x + dx, y - .022, z), '-y', k.bolt, .0055, .004)
    # The rail on the wall, the hangers and their wheels.
    zr = z0 + h + .115
    bar('track', (-w / 2 - .12, y - .002, zr), (w / 2 + .90, y - .002, zr), .008, .045, k.steel, .001)
    for x in (-w / 2 - .05, 0, w / 2 + .35, w / 2 + .80):
        tube('stand', [(x, 0, zr), (x, y, zr)], .010, k.steel, 12)
        bolt((x, y - .006, zr), '-y', k.bolt, .009, .008)
    for x in (-w / 2 + .17, w / 2 - .17):
        bar('hanger', (x, y - .026, z0 + h - .24), (x, y - .026, zr + .075), .044, .006, k.steel, .001)
        lathe('wheel', [(0, -.012), (.038, -.012), (.042, -.010), (.042, -.006), (.034, -.003), (.034, .003), (.042, .006), (.042, .010), (.038, .012), (0, .012)], k.iron, at=(x, y - .002, zr + .058), axis='y', steps=36)
        for z in (z0 + h - .21, z0 + h - .13, zr + .058):
            bolt((x, y - .029, z), '-y', k.bolt, .008, .006)
    hx = -w / 2 + .115
    tube('pull', soft([(hx, y - .016, 1.24), (hx, y - .066, 1.24), (hx, y - .066, .92), (hx, y - .016, .92)], .02, 5), .010, k.steel, 14)
    for z in (1.24, .92):
        lathe('rose', [(0, .007), (.020, .007), (.022, .005), (.022, 0)], k.steel, at=(hx, y - .016, z), axis='y', steps=24)


MODELS = {
    'industrial-bed-queen': lambda k: bed(k, 1.52),
    'industrial-bed-king': lambda k: bed(k, 1.83),
    'industrial-nightstand': nightstand,
    'industrial-clothes-rail': clothes_rail,
    'industrial-lockers': lockers,
    'industrial-door': sliding_door,
}
