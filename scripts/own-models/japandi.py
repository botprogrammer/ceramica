"""Design 2, Japandi: light oak, undyed wool, everything low. Run through make.py.

A sofa's back is towards +y and its front faces you (-y); its seat's middle is the origin.
"""
import math
import random
import bpy
from shapes import box, lathe, loft, material, tube, wood_uv
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken


def materials(k):
    k.oak = material('oak', '#c49e70', .55, maps=(f'{k.tex}/oak.png', f'{k.tex}/oak-n.png', f'{k.tex}/oak-orm.png'), bump=.5)
    k.wool = material('oatmeal_wool', '#e0d4bf', .95, maps=(f'{k.tex}/chunky.png', f'{k.tex}/chunky-n.png', None), bump=.8)
    k.clay = material('clay_linen', '#6d594a', .93, maps=(None, f'{k.tex}/charcoal-n.png', None), bump=.7)
    k.charcoal = material('charcoal_wool', '#5c5751', .95, maps=(f'{k.tex}/charcoal.png', f'{k.tex}/charcoal-n.png', None), bump=.9)
    return k


def rail(name, a, b, w, h, mat, along, seed=0, round_=.010):
    """An oak bar from a to b (its middle line), w wide and h high, with softly rounded edges."""
    lo = [min(p, q) for p, q in zip(a, b)]
    hi = [max(p, q) for p, q in zip(a, b)]
    for i, s in zip(range(3), {'x': (0, w, h), 'y': (w, 0, h)}[along]):
        lo[i], hi[i] = lo[i] - s / 2, hi[i] + s / 2
    return wood_uv(box(name, lo, hi, mat, round_, 4), along, seed=seed)


def post(name, foot, top, r0, r1, mat, seed=0):
    """A round leg or spindle, thicker or thinner towards the top."""
    n = 5
    pts = [[p + (q - p) * i / n for p, q in zip(foot, top)] for i in range(n + 1)]
    return wood_uv(tube(name, pts, [r0 + (r1 - r0) * i / n for i in range(n + 1)], mat, 14), 'z', seed=seed)


def fringe(edge, mat, length=.045, seed=3):
    """Twisted ends of yarn hanging from the edge of a throw."""
    rng = random.Random(seed)
    for a, b in zip(edge, edge[1:]):
        for t in (.25, .75):
            p = a.lerp(b, t)
            dx, dy = (rng.random() - .5) * .012, (rng.random() - .5) * .012
            end = max(.004, p.z - length * (.85 + .3 * rng.random()))
            tube('fringe', [(p.x, p.y, p.z + .004), (p.x + dx * .4, p.y + dy * .4, (p.z + end) / 2), (p.x + dx, p.y + dy, end)], [.0024, .0020, .0026], mat, 5)


def sofa(k, seats, chaise=0.0, arms=(True, True)):
    """A low oak frame with a spindle back, and loose cushions of undyed wool.

    `seats` = the width of each cushion, left to right; the last one reaches `chaise`
    metres further forward. `arms` = whether there is an arm at the left and right end.
    """
    materials(k)
    D, SEAT, BACK, ARM = .93, .205, .640, .540  # depth, top of the platform, top of the back and of the arms
    side = .085                                 # room an arm takes
    W = sum(seats) + side * sum(arms) + .03 * (2 - sum(arms))
    x0 = -W / 2 + (side if arms[0] else .03)    # where the cushions start
    back, front = D / 2, -D / 2

    # The platform: a frame of oak bars, with oak boards under the cushions.
    zf, h = SEAT - .042, .084
    rail('front', (-W / 2, front + .02, zf), (W / 2 - (seats[-1] + .031 if chaise else 0), front + .02, zf), .04, h, k.oak, 'x', 1)
    rail('rear', (-W / 2, back - .06, zf), (W / 2, back - .06, zf), .04, h, k.oak, 'x', 2)
    rail('left', (-W / 2 + .0205, front + .041, zf), (-W / 2 + .0205, back - .081, zf), .04, h, k.oak, 'y', 3)
    right = rail('right', (W / 2 - .0205, front - chaise + .041, zf), (W / 2 - .0205, back - .081, zf), .04, h, k.oak, 'y', 4)
    boards = [wood_uv(box('boards', (-W / 2 + .03, front + .03, SEAT - .05), (W / 2 - .03, back - .07, SEAT - .008), k.oak, 0), 'x', seed=7)]
    legs = [(-W / 2 + .055, front + .06), (-W / 2 + .055, back - .10), (W / 2 - .055, back - .10)]
    if chaise:
        xc = W / 2 - .03 - seats[-1]            # the chaise's inner edge
        inner = rail('chaise_in', (xc + .0205, front - chaise + .041, zf), (xc + .0205, front + .04, zf), .04, h, k.oak, 'y', 5)
        rail('chaise_f', (xc, front - chaise + .02, zf), (W / 2, front - chaise + .02, zf), .04, h, k.oak, 'x', 6)
        boards.append(wood_uv(box('boards', (xc + .03, front - chaise + .03, SEAT - .05), (W / 2 - .03, front + .029, SEAT - .008), k.oak, 0), 'x', seed=8))
        legs += [(xc + .06, front - chaise + .07), (W / 2 - .06, front - chaise + .07)]
    else:
        legs.append((W / 2 - .055, front + .06))
    for i, (x, y) in enumerate(legs):
        post('leg', (x, y, 0), (x, y, SEAT - .06), .015, .022, k.oak, i)

    # The back: spindles leaning a little, under a rounded rail.
    lean = .055
    yb, yt = back - .075, back - .075 + lean
    n = round((W - .10) / .098)
    for i in range(n + 1):
        x = -W / 2 + .05 + (W - .10) * i / n
        end = i in (0, n)
        post('spindle', (x, yb, SEAT - .05), (x, yt, BACK - .012), .015 if end else .0085, .013 if end else .0075, k.oak, 20 + i)
    wood_uv(loft('top_rail', [[(x, yt + .019 * s * math.cos(a), BACK + .026 * s * math.sin(a)) for a in [2 * math.pi * q / 24 for q in range(24)]]
                              for x, s in ((-W / 2, .55), (-W / 2 + .004, .85), (-W / 2 + .014, 1), (W / 2 - .014, 1), (W / 2 - .004, .85), (W / 2, .55))], k.oak, sharp=60), 'x', seed=60)
    # The arms: a flat, soft paddle on spindles.
    for s, has in zip((-1, 1), arms):
        if not has:
            continue
        x = s * (W / 2 - .034)
        ya, ye = front - .012, back - .055
        rows = []
        for t in range(25):
            u = t / 24
            y = ya + (ye - ya) * u
            tip = math.sqrt(max(0, 1 - max(0, 1 - (y - ya) / .034) ** 2))
            half = max(.002, (.036 - .010 * u) * tip)
            rows.append([(x + half * math.copysign(abs(math.cos(a)) ** .5, math.cos(a)), y, ARM + .012 * max(.3, tip) * math.copysign(abs(math.sin(a)) ** .75, math.sin(a))) for a in [2 * math.pi * q / 28 for q in range(28)]])
        wood_uv(loft('arm', rows[::-1], k.oak, sharp=60), 'y', seed=70 + s)
        for j in range(8):
            y = front + .05 + (ye - front - .11) * j / 7
            post('arm_spindle', (x, y, SEAT - .05), (x, y, ARM - .006), .013 if j == 0 else .0085, .012 if j == 0 else .0075, k.oak, 80 + j)

    # Cushions: every one is blown up on its own, so no two are alike.
    x = x0
    for i, w in enumerate(seats):
        long = chaise if chaise and i == len(seats) - 1 else 0
        depth = D - .095 + long
        seat = box_cushion(f'seat{i}', w - .004, depth, .165, k.wool, fill=.45 if long else .7, seed=10 + i)
        for ob in seat:
            move(ob, (x + w / 2, back - .087 - depth / 2, SEAT + .084))
        for ob in box_cushion(f'back{i}', w - .02, .46, .15, k.wool, fill=1.3, seed=30 + i, corner=.06):
            move(ob, (x + w / 2 + (.004 if i % 2 else -.004), back - .200, SEAT + .18 + .225), tilt=79, spin=(1.2, -1.0, .8)[i % 3], roll=(-.6, .9, -.4)[i % 3])
        x += w
    if chaise:
        # A wool throw, let fall across the chaise. The floor and what it falls on are only there for the simulation.
        floor = box('hit_floor', (-3, -3, -.1), (3, 3, .004), k.dark, 0)
        under = [seat[0], inner, right, *boards, floor]
        for ob in under:
            collide(ob, .006)
        cloth = sheet('throw', -.74, .74, -.25, .25, 0, .020, k.charcoal, uv=.12, wave=.022, seed=5)
        ends = [[v.index for v in cloth.data.vertices if abs(v.co.x - x) < 1e-4] for x in (-.74, .74)]
        move(cloth, (W / 2 - seats[-1] / 2 - .05, front - chaise + .32, SEAT + .27), spin=4)
        simulate(cloth, 70, mass=.5, stiff=14, bend=.35, shrink=-.05, distance=.005, self_distance=.007)
        for e in ends:
            fringe([cloth.data.vertices[i].co.copy() for i in e], k.charcoal)
        thicken(cloth, .007, 0)
        for ob in under:
            ob.modifiers.clear()
        bpy.data.objects.remove(floor, do_unlink=True)
    # Two cushions somebody left there.
    top = SEAT + .185
    move(pillow('clay', .50, .50, k.clay, fill=.9, seed=4), (x0 + .27, back - .375, top + .215), tilt=66, spin=-9, roll=5)
    move(pillow('moss', .56, .34, k.charcoal, fill=.9, seed=9, uv=.12), (x0 + seats[0] + seats[-1] * .55, back - .40, top + .150), tilt=62, spin=6, roll=-3)


def sofa_corner(k):
    """An L-shaped sofa, 2.71 m wide, its chaise 1.58 m deep."""
    sofa(k, (.86, .86, .88), chaise=.65, arms=(True, False))


def sofa_small(k):
    """The same sofa for two, 1.79 m wide."""
    sofa(k, (.81, .81))


MODELS = {'oak-sofa-corner': sofa_corner, 'oak-sofa': sofa_small}
