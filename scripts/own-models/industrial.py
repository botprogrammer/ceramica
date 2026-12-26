"""Design 5, Industrial: concrete, black steel, worn leather. Run through make.py.

A piece's back is towards +y and its front faces you (-y). Real sizes, in metres.
"""
import math
import os
import random
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import industrial_textures as pictures
from shapes import add, bevel, box, clean, flat_uv, lathe, loft, material, soft, tube, wood_uv
from cloth import box_cushion, collide, move, pillow, sheet, simulate, thicken


# ---------------------------------------------------------------- materials

def materials(k):
    k.steel = material('black_steel', '#1b1c1e', .46, .55)
    k.iron = material('cast_iron', '#26272a', .62, .35)
    k.bolt = material('bolt_steel', '#77756f', .38, .9)
    k.brass_old = material('aged_brass', '#66553d', .50, .75)
    k.cloth_dark = material('graphite_wool', '#4b4a49', .95, maps=(f'{k.tex}/charcoal.png', f'{k.tex}/charcoal-n.png', None), bump=.9)
    k.cloth_pale = material('raw_linen', '#b9ad99', .95, maps=(None, f'{k.tex}/linen-n.png', None), bump=.8)
    return k


def leather(k):
    """Cognac leather. The mesh's own colours (`wear`) darken its folds and rub its edges pale."""
    if not hasattr(k, 'hide') or k.hide.name not in bpy.data.materials:
        k.hide = material('cognac_leather', '#8f5029', .5, maps=pictures.make('leather', k.tex), bump=.75)
        n, l = k.hide.node_tree.nodes, k.hide.node_tree.links
        b = n['Principled BSDF']
        photo = b.inputs['Base Color'].links[0].from_socket
        tint = n.new('ShaderNodeVertexColor')
        tint.layer_name = 'wear'
        mix = n.new('ShaderNodeMix')
        mix.data_type, mix.blend_type = 'RGBA', 'MULTIPLY'
        mix.inputs[0].default_value = 1
        l.new(photo, mix.inputs[6])
        l.new(tint.outputs['Color'], mix.inputs[7])
        l.new(mix.outputs[2], b.inputs['Base Color'])
    return k.hide


def boards(k):
    return material('reclaimed_wood', '#785235', .6, maps=pictures.make('reclaimed', k.tex), bump=.8)


# ------------------------------------------------------------------ helpers

def wear(obs, solid, rubbed=lambda p, n: 0.0, reach=.22, rays=22, deepest=.42):
    """Paints `obs` with how open each spot is to the room: folds and gaps go dark, as where dirt
    and polish gather, and `rubbed(place, direction)` (0..1) makes spots paler. `solid` = all that shades them."""
    rng = random.Random(7)
    verts, faces = [], []
    for ob in solid:
        base = len(verts)
        verts += [v.co.copy() for v in ob.data.vertices]
        faces += [tuple(base + i for i in p.vertices) for p in ob.data.polygons]
    tree = BVHTree.FromPolygons(verts, faces)
    ways = []
    while len(ways) < rays:
        d = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1)))
        if .05 < d.length < 1:
            ways.append(d.normalized())
    for ob in obs:
        me = ob.data
        lay = me.color_attributes.new('wear', 'FLOAT_COLOR', 'POINT')
        me.color_attributes.active_color = lay
        for v in me.vertices:
            n, open_, all_ = v.normal, 0.0, 0.0
            for d in ways:
                c = d.dot(n)
                w, d2 = (c, d) if c > 0 else (-c, -d)
                hit = tree.ray_cast(v.co + n * .004 + d2 * .002, d2, reach)
                open_ += w * (1 if hit[0] is None else min(1, hit[3] / reach) ** 1.0 * .85)
                all_ += w
            o = open_ / all_
            shade = deepest + (1 - deepest) * min(1, max(0, (o - .30) / .62))
            r = max(0.0, min(1.0, rubbed(v.co, n)))
            level = .80 * shade
            lay.data[v.index].color = (level + (1 - level) * r * .75, level + (.985 - level) * r * .72, level + (.95 - level) * r * .66, 1)


def bar(name, a, b, w, h, mat, round_=.0015):
    """A straight steel bar from a to b along one axis, w x h in section."""
    lo, hi = [min(p, q) for p, q in zip(a, b)], [max(p, q) for p, q in zip(a, b)]
    along = max(range(3), key=lambda i: hi[i] - lo[i])
    for i, s in zip([i for i in range(3) if i != along], (w, h)):
        lo[i], hi[i] = lo[i] - s / 2, hi[i] + s / 2
    return box(name, lo, hi, mat, round_, 1)


def bolt(at, facing, mat, r=.0075, depth=.005):
    """A hexagon bolt head with its washer; `facing` = which way it looks, e.g. '-y'."""
    axis = 'xyz'.index(facing[1])
    s = -1 if facing[0] == '-' else 1

    def turned(p):
        q = [0, 0, 0]
        q[axis] = p[2] * s
        others = [i for i in (0, 1, 2) if i != axis]
        q[others[0]], q[others[1]] = p[0], p[1]
        return tuple(at[i] + q[i] for i in range(3))
    for radius, z0, z1, n in ((r * 1.45, 0, .0016, 12), (r, .0016, depth, 6)):
        ring = [(radius * math.cos(2 * math.pi * i / n), radius * math.sin(2 * math.pi * i / n)) for i in range(n)]
        rows = [[turned((x * c, y * c, z)) for x, y in ring] for z, c in ((z0, 1), (z1 - .0008, 1), (z1, .86))]
        loft('bolt', rows, mat, cap_start=False, sharp=30)


def plank(name, lo, hi, mat, along, seed, round_=.003):
    """A board with slightly uneven edges."""
    rng = random.Random(seed)
    lo = [c + rng.uniform(-.0012, .0012) for c in lo]
    hi = [c + rng.uniform(-.0012, .0012) for c in hi]
    return wood_uv(box(name, lo, hi, mat, round_, 2), along, size=.62, seed=seed)


# -------------------------------------------------------------- living room

def sofa(k, seats, throw=True):
    """A deep leather sofa in a cradle of black steel. `seats` = the width of each cushion."""
    materials(k)
    hide = leather(k)
    D, ARM, side = .94, .145, .012
    inner = sum(seats)
    W = inner + 2 * (ARM + side)
    front, back = -D / 2, D / 2
    solid, skin = [], []

    # The cradle: a flat steel loop round each end, joined by two rails, with a tray for the cushions.
    for s in (-1, 1):
        x = s * (W / 2 - .006)
        for y in (front + .06, back - .06):
            box('loop', (x - .006, y - .02, 0), (x + .006, y + .02, .585), k.steel, .0015, 1)
        for z in (.018, .565):
            box('loop', (x - .006, front + .0795, z - .018), (x + .006, back - .0795, z + .02), k.steel, .0015, 1)
        for y in (front + .06, back - .06):  # where the rails meet it
            bolt((x + s * .006, y, .205), ('+' if s > 0 else '-') + 'x', k.bolt)
    for y in (front + .085, back - .085):
        solid.append(bar('rail', (-W / 2 + .02, y, .205), (W / 2 - .02, y, .205), .030, .050, k.steel, .002))
    tray = box('tray', (-W / 2 + .035, front + .075, .225), (W / 2 - .035, back - .075, .245), k.steel, .002, 1)
    solid.append(tray)

    def cushion(name, w, d, h, at, tilt=0.0, spin=0.0, roll=0.0, turn_up=None, **how):
        parts = box_cushion(name, w, d, h, hide, uv=.60, **how)
        for ob in parts:
            move(ob, at, tilt=tilt, spin=spin, roll=roll)
        skin.extend(parts)
        return parts
    fine = dict(step=.0165, stiff=26, bend=.7, give=-.035, frames=26)
    # Arms: upright pads, a little lower than the back, standing on the tray.
    for s in (-1, 1):
        parts = box_cushion(f'arm{s}', D - .130, .345, ARM, hide, uv=.60, fill=.55, seed=60 + s, corner=.055, **{**fine, 'step': .019})
        for ob in parts:  # stood on its long edge, then turned to run from front to back
            move(ob, tilt=90)
            move(ob, (s * (W / 2 - side - ARM / 2 - .012), 0, .245 + .345 / 2), spin=90)
        skin.extend(parts)
    # The seat: a firm base under loose cushions with rounded fronts.
    cushion('deck', inner + .02, D - .135, .085, (0, .000, .245 + .041), fill=.10, seed=3, corner=.03, **{**fine, 'step': .030, 'give': -.01})
    x = -inner / 2
    for i, w in enumerate(seats):
        cushion(f'seat{i}', w - .006, D - .225, .165, (x + w / 2, front + .070 + (D - .225) / 2, .328 + .080), spin=(.5, -.4, .3)[i % 3], fill=.62, seed=11 + i, corner=.045, **fine)
        cushion(f'back{i}', w - .014, .440, .185, (x + w / 2 + (.004, -.005, .003)[i % 3], back - .185, .328 + .165 + .190), tilt=(76, 74, 77)[i % 3], spin=(1.6, -1.2, .9)[i % 3], roll=(-.8, 1.1, -.5)[i % 3],
                fill=.95, seed=33 + i, corner=.075, **{**fine, 'give': -.055, 'bend': .5})
        x += w

    # Where people sit, lean and rub past, the leather has gone pale and smooth.
    def rubbed(p, n):
        r = 0.0
        if n.z > .3 and p.z > .44 and p.y < back - .30:       # the seats: their middles and front edges
            u = ((p.x + inner / 2) / (inner / len(seats))) % 1
            r += .42 * math.exp(-((u - .5) / .26) ** 2) * math.exp(-((p.y - (front + .30)) / .26) ** 2)
        r += .50 * max(0, 1 - abs(p.y - (front + .075)) / .035) * (n.y < -.2) * (p.z > .43)
        if abs(p.x) > inner / 2:                               # the arms' tops
            r += .60 * max(0, n.z) * (p.z > .55)
        if p.y > back - .35 and p.z > .70:                     # the back cushions' top edges
            r += .45 * max(0, min(1, (p.z - .78) / .10))
        return r * (.75 + .25 * math.sin(p.x * 23 + p.y * 17 + p.z * 31))
    wear(skin, skin + solid, rubbed)

    # Two cushions, and a wool throw over one arm.
    top = .328 + .175
    move(pillow('linen', .50, .50, k.cloth_pale, fill=.9, seed=4), (-inner / 2 + .27, back - .40, top + .215), tilt=64, spin=-14, roll=6)
    move(pillow('wool', .54, .34, k.cloth_dark, fill=.9, seed=9, uv=.12), (-inner / 2 + .44, back - .53, top + .150), tilt=60, spin=-7, roll=-4)
    if throw:
        floor = box('hit_floor', (-3, -3, -.1), (3, 3, .004), k.steel, 0)
        # It lies over the arm and the steel loop beside it: one plain, slightly larger shape for the simulation.
        arm = box('hit_arm', (W / 2 - ARM - side - .030, front + .020, .02), (W / 2 + .016, back - .020, .616), k.steel, .045, 6)
        under = [ob for ob in skin if ob.name.startswith(('seat', 'back'))] + [floor, arm]
        for ob in under:
            collide(ob, .009)
        cloth = sheet('throw', -.62, .62, -.23, .23, 0, .0165, k.cloth_dark, uv=.12, wave=.018, seed=8)
        ends = [[v.index for v in cloth.data.vertices if abs(v.co.x - e) < 1e-4] for e in (-.62, .62)]
        move(cloth, (W / 2 - ARM / 2 - .30, front + .47, .72), spin=-4)
        simulate(cloth, 64, mass=.5, stiff=14, bend=.35, shrink=-.05, distance=.005, self_distance=.007)
        rng = random.Random(3)
        for e in ends:  # its fringe
            edge = [cloth.data.vertices[i].co.copy() for i in e]
            for a, b in zip(edge, edge[1:]):
                for t in (.25, .75):
                    p = a.lerp(b, t)
                    dx, dy, end = (rng.random() - .5) * .012, (rng.random() - .5) * .012, max(.004, p.z - .04 * (.85 + .3 * rng.random()))
                    if p.z > .44 and abs(p.x) < inner / 2:  # this end lies on the seat
                        dx, end = -.036, p.z - .004
                    tube('fringe', [(p.x, p.y, p.z + .003), (p.x + dx * .5, p.y + dy * .4, (p.z + end) / 2), (p.x + dx, p.y + dy, end)], [.0024, .0020, .0026], k.cloth_dark, 5)
        thicken(cloth, .006, 0)
        for ob in under:
            ob.modifiers.clear()
        bpy.data.objects.remove(floor, do_unlink=True)
        bpy.data.objects.remove(arm, do_unlink=True)


def coffee_table(k):
    """Three thick boards on a frame of steel angle, with a slatted steel shelf underneath."""
    materials(k)
    wood = boards(k)
    W, D, H, t = 1.24, .66, .40, .045
    w = (D - .008) / 3
    for i in range(3):
        y = -D / 2 + i * (w + .004)
        plank('top', (-W / 2 + (.004, 0, .003)[i], y, H - t), (W / 2 - (0, .005, .002)[i], y + w, H - (0, .0015, .0005)[i]), wood, 'x', 20 + i, .004)
    e, a = .034, .005  # the angle's legs and its thickness
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (W / 2 - .05), sy * (D / 2 - .03)
            box('leg', *lohi((x, y, 0), (x - sx * e, y - sy * a, H - t)), k.steel, .001, 1)
            box('leg', *lohi((x, y - sy * a, 0), (x - sx * a, y - sy * e, H - t)), k.steel, .001, 1)
            box('foot', *lohi((x + sx * .004, y + sy * .004, 0), (x - sx * (e + .008), y - sy * (e + .008), .006)), k.steel, .001, 1)
            for z in (H - t - .017, .125):
                bolt((x - sx * e * .55, y, z), '+y' if sy > 0 else '-y', k.bolt, .006, .0045)
                bolt((x, y - sy * e * .55, z), '+x' if sx > 0 else '-x', k.bolt, .006, .0045)
    for z in (H - t - .017, .125):
        for sy in (-1, 1):
            y = sy * (D / 2 - .03 - a - .0025)
            bar('rail', (-W / 2 + .055, y, z), (W / 2 - .055, y, z), .005, .034, k.steel, .001)
            bar('rail', (-W / 2 + .055, y - sy * .017, z + .015), (W / 2 - .055, y - sy * .017, z + .015), .034, .004, k.steel, 0)
        for sx in (-1, 1):
            x = sx * (W / 2 - .05 - a - .0025)
            bar('rail', (x, -D / 2 + .035, z), (x, D / 2 - .035, z), .005, .034, k.steel, .001)
    n = 13
    for i in range(n):
        y = -D / 2 + .066 + (D - .132) * i / (n - 1)
        bar('slat', (-W / 2 + .058, y, .1455), (W / 2 - .058, y, .1455), .022, .004, k.steel, .0008)


def lohi(a, b):
    return tuple(min(p, q) for p, q in zip(a, b)), tuple(max(p, q) for p, q in zip(a, b))


def floor_lamp(k):
    """A black workshop lamp on a heavy foot: a long arm through a joint, with a weight at its end."""
    materials(k)
    white = material('shade_inside', '#efe6d4', .55)
    bulb = material('bulb_glass', '#fff1d6', .25, emit='#ffd9a0', emit_strength=.25)
    lathe('foot', [(0, 0), (.150, 0), (.153, .004), (.153, .020), (.149, .026), (.060, .031), (.024, .038), (.018, .060), (0, .060)], k.iron, steps=56)
    tube('pole', [(0, 0, .05), (0, 0, 1.46)], .0115, k.steel, 20)
    lathe('collar', [(.0115, 0), (.018, .002), (.018, .040), (.0115, .043)], k.steel, at=(0, 0, .92), steps=28)
    tube('knob', [(.016, 0, .94), (.046, 0, .94)], [.0045, .0045], k.steel, 10)
    lathe('grip', [(0, 0), (.012, 0), (.013, .004), (.013, .014), (.010, .018), (0, .018)], k.brass_old, at=(.040, 0, .94), axis='x', steps=20)
    # The joint and the arm: up and forward to the left, a counterweight behind.
    j = Vector((0, 0, 1.48))
    lathe('joint', [(0, -.021), (.022, -.021), (.0235, -.018), (.0235, .018), (.022, .021), (0, .021)], k.steel, at=tuple(j), axis='y', steps=32)
    lathe('joint_cap', [(0, 0), (.011, 0), (.012, .003), (.009, .009), (0, .010)], k.brass_old, at=(j.x, j.y - .021, j.z), axis='y', steps=20)
    d = Vector((-.93, 0, .37)).normalized()
    head, tail = j + d * .62, j - d * .36
    tube('arm', [tail, head], .0075, k.steel, 16)
    along = [tail + d * t for t in (-.012, -.008, .0, .085, .093, .097)]
    tube('weight', along, [.006, .021, .025, .025, .021, .008], k.iron, 28)
    # The shade hangs from the arm's end on a fork, tilted a little to the room.
    tilt = math.radians(14)
    c, s = math.cos(tilt), math.sin(tilt)

    def hang(ob):
        for v in ob.data.vertices:
            x, z = v.co.x, v.co.z
            v.co.x, v.co.z = head.x + x * c + z * s, head.z - x * s + z * c
        ob.data.update()
        return ob
    lathe('swivel', [(0, -.013), (.014, -.013), (.0155, -.010), (.0155, .010), (.014, .013), (0, .013)], k.steel, at=tuple(head), axis='y', steps=24)
    out = [(.019, -.045), (.027, -.047), (.030, -.056), (.030, -.108), (.034, -.116), (.066, -.128), (.110, -.158), (.143, -.200), (.158, -.246), (.1625, -.252), (.1625, -.257)]
    hang(lathe('neck', [(0, -.012), (.010, -.012), (.010, -.040), (.019, -.045)], k.steel, steps=24))
    hang(lathe('shade', out, k.steel, steps=64))
    hang(lathe('shade_in', [(.1625, -.257), (.1595, -.255), (.1555, -.246), (.140, -.2015), (.108, -.161), (.065, -.131), (.028, -.121), (0, -.120)], white, steps=64))
    hang(lathe('socket', [(0, -.120), (.019, -.120), (.019, -.150), (.015, -.154), (0, -.154)], k.brass_old, steps=24))
    hang(lathe('bulb', [(.012, -.153), (.015, -.163), (.027, -.185), (.031, -.203), (.028, -.220), (.017, -.232), (0, -.236)], bulb, steps=28))
    # The cord: along the arm, looped at the joint, down to the floor.
    tube('cord', soft([head + Vector((.03, .012, -.02)), head - d * .05 + Vector((0, .013, 0)), j + d * .06 + Vector((0, .016, 0)), j + Vector((.05, .026, -.10)), j + Vector((.012, .016, -.22)), (.012, .012, 1.05), (.012, .014, .30), (.02, .05, .05), (.05, .15, .006), (.22, .26, .005)], .06, 8), .0034, k.cord if hasattr(k, 'cord') else k.steel, 8)


def sling_chair(k):
    """A low chair: one hide of saddle leather slung in a frame of black steel tube."""
    materials(k)
    hide = leather(k)
    r, half = .0125, .315
    # The hide's line, from the front bar down through the seat and up to the top bar: (y, z).
    line = [(-.350, .400), (-.300, .388), (-.200, .345), (-.080, .305), (.030, .285), (.110, .300), (.165, .350), (.205, .430), (.250, .560), (.295, .690), (.335, .800), (.345, .828)]
    pts = soft([(0, y, z) for y, z in line], .05, 5)
    run = [0.0]
    for a, b in zip(pts, pts[1:]):
        run.append(run[-1] + (Vector(b) - Vector(a)).length)
    n, m = 64, 30
    rng = random.Random(5)
    ph = [rng.random() * 6.28 for _ in range(8)]
    verts, uvs = [], []

    def spot(t):
        want = t * run[-1]
        i = max(1, next(q for q, l in enumerate(run) if l >= want - 1e-9))
        f = (want - run[i - 1]) / max(1e-9, run[i] - run[i - 1])
        return Vector(pts[i - 1]).lerp(Vector(pts[i]), f)
    for i in range(n + 1):
        t = i / n
        p = spot(t)
        q = (spot(min(1, t + .01)) - spot(max(0, t - .01))).normalized()
        out = Vector((0, q.z, -q.y))  # away from whoever sits in it
        if out.z > 0 and out.y < 0:
            out = -out
        for j in range(m + 1):
            u = j / m * 2 - 1
            sag = .034 * (1 - u * u) * math.sin(math.pi * t) ** .8                       # it hangs deepest in the middle
            fold = .0035 * math.sin(math.pi * t) * math.sin(u * 7 + ph[0] + t * 5) + .0030 * math.exp(-((t - .52) / .10) ** 2) * math.sin(t * 95 + ph[1] + u * 2)
            curl = -.010 * max(0, abs(u) - .86) / .14 * math.sin(math.pi * t)              # the free edges turn up
            pull = 1 - .030 * math.sin(math.pi * t)                                       # and are drawn in
            verts.append(tuple(p + out * (sag + fold + curl) + Vector((u * (half - .028) * pull, 0, 0))))
            uvs.append((u * half / .60 + .5, t * run[-1] / .60))
    faces = [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(n) for j in range(m)]
    seat = add('hide', verts, faces, hide)
    lay = seat.data.uv_layers.new(name='UVMap')
    for l in seat.data.loops:
        lay.data[l.index].uv = uvs[l.vertex_index]
    thicken(seat, .0055, 0)
    skin = [seat]
    # It is folded round both bars and stitched, and a roll for the neck is strapped to the top.
    for y, z in (line[0], line[-1]):
        ob = tube('sleeve', [(-half + .030, y, z), (half - .030, y, z)], r + .0062, hide, 20)
        flat_uv(ob, .60)
        skin.append(ob)
    for w in box_cushion('neck', .50, .20, .085, hide, uv=.60, fill=1.2, seed=5, corner=.035, step=.015, stiff=26, bend=.6, give=-.04):
        move(w, (0, line[-1][0] - .070, line[-1][1] - .110), tilt=68)
        skin.append(w)
    # The frame: a closed loop of tube each side, joined by the two bars and two stretchers.
    solid = []
    for s in (-1, 1):
        x = s * (half + .004)
        loop = [(x, .02, r), (x, .40, r), (x, .345, .828), (x, .3445, .836)]
        solid.append(tube('frame', soft([(x, -.32, r), (x, .36, r), (x, .375, .10), (x, .350, .60), (x, .345, .850)], .05, 7), r, k.steel, 16))
        solid.append(tube('frame', soft([(x, -.20, r), (x, -.355, r), (x, -.365, .10), (x, -.350, .420), (x, -.340, .545), (x, .10, .560), (x, .3515, .545)], .055, 7), r, k.steel, 16))
        # A leather strap to rest the arm on.
        arm = add('armrest', *strap(x, -.300, .270, .5585 + r, .026), hide)
        flat_uv(arm, .60)
        thicken(arm, .005, 0)
        skin.append(arm)
    for y, z in ((-.350, .400), (.345, .828), (.365, .14), (-.363, .14)):
        solid.append(tube('bar', [(-half - .004, y, z), (half + .004, y, z)], r * .92, k.steel, 14))
    wear(skin, skin + solid, lambda p, nrm: .55 * math.exp(-((p.z - .30) / .05) ** 2) * math.exp(-(p.x / .16) ** 2) + (.5 if p.z > .56 and abs(p.x) > .28 else 0) + .3 * max(0, (p.z - .79) / .05) * (abs(p.x) < .27))


def strap(x, y0, y1, z, half, n=18, m=8):
    """A band of leather bent over a tube that runs from front to back: its corners and faces."""
    v = []
    for i in range(n + 1):
        for j in range(m + 1):
            a = (j / m - .5) * 2.6
            v.append((x + math.sin(a) * half * .72, y0 + (y1 - y0) * i / n, z + (math.cos(a) - 1) * half * .62 + .002))
    return v, [(i * (m + 1) + j, (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(n) for j in range(m)]


def radiator(k, sections):
    """An old cast-iron radiator, three columns deep, standing on its own feet. Its back is 4 cm from the wall."""
    materials(k)
    H, pitch, depth = .56, .060, .056
    y0 = -.04 - .017 - 2 * depth
    for i in range(sections):
        x = (i - (sections - 1) / 2) * pitch
        end = i in (0, sections - 1)
        foot = 0.0 if end else .085
        for j in range(3):
            y = y0 + j * depth
            ring = lambda z, a, b, up=0: [(x + a * math.cos(q), y + b * math.sin(q), z) for q in [2 * math.pi * t / 12 for t in range(12)]]
            shape = [(H - .004, .010, .012), (H - .014, .019, .021), (H - .045, .024, .025), (H - .085, .019, .020), (H - .12, .0165, .0175),
                     (.20, .0165, .0175), (.165, .019, .020), (.125, .024, .025), (.096, .019, .022), (.085, .010, .014)]
            if end and j != 1:
                shape = shape[:-2] + [(.080, .016, .018), (.018, .013, .015), (.004, .018, .022), (0, .018, .022)]
            loft('column', [ring(*p) for p in shape[::-1]], k.iron, sharp=70)
        for z in (H - .045, .125):  # the waist that joins the columns
            loft('web', [[(x + .017 * math.cos(q), y, z + .021 * math.sin(q)) for q in [2 * math.pi * t / 12 for t in range(12)]] for y in (y0, y0 + depth, y0 + 2 * depth)], k.iron, sharp=70)
    W = (sections - 1) * pitch / 2
    ym = y0 + depth
    for z in (H - .045, .125):
        tube('nipple', [(-W, ym, z), (W, ym, z)], .021, k.iron, 14)
    for s in (-1, 1):
        lathe('plug', [(0, 0), (.013, 0), (.013, .008), (.020, .010), (.020, .018)], k.iron, at=(s * (W + .036) - (.018 if s < 0 else -.0) * 0, ym, H - .045), axis='x', steps=18)
    # The valve and its pipe, down to the floor.
    v = -W - .075
    tube('pipe', soft([(-W - .02, ym, .125), (v, ym, .125), (v, ym, 0)], .012, 5), .011, k.iron, 14)
    lathe('valve', [(.012, 0), (.020, .003), (.020, .022), (.013, .026), (.013, .044), (0, .044)], k.brass_old, at=(v, ym, .115), steps=20)
    lathe('wheel', [(0, 0), (.021, 0), (.025, .004), (.025, .014), (.021, .018), (0, .019)], k.iron, at=(v, ym, .160), steps=16)
    lathe('rose', [(.012, 0), (.030, 0), (.031, .003), (.026, .008), (.012, .009)], k.brass_old, at=(v, ym, 0), steps=24)


def ibeam(a, b, h, w, mat, z):
    """A rolled steel joist under the ceiling, from a to b (x, y); its top at height z."""
    along_x = abs(a[0] - b[0]) > abs(a[1] - b[1])
    tf, tw = .013, .009
    prof = [(-w / 2, z), (w / 2, z), (w / 2, z - tf), (tw / 2 + .008, z - tf), (tw / 2, z - tf - .008), (tw / 2, z - h + tf + .008), (tw / 2 + .008, z - h + tf), (w / 2, z - h + tf), (w / 2, z - h),
            (-w / 2, z - h), (-w / 2, z - h + tf), (-tw / 2 - .008, z - h + tf), (-tw / 2, z - h + tf + .008), (-tw / 2, z - tf - .008), (-tw / 2 - .008, z - tf), (-w / 2, z - tf)]
    rings = [[(p[0], p[1] + q, zz) if along_x else (p[0] + q, p[1], zz) for q, zz in prof] for p in (a, b)]
    return loft('joist', rings, mat, sharp=30)


def pipe(k, points, r, bend=.09, every=1.5, z_top=0.0, couplings=()):
    """A pipe under the ceiling: bent, with couplings, and a hanger every so often on its level runs."""
    path = soft(points, bend, 7) if len(points) > 2 else [Vector(p) for p in points]
    tube('pipe', path, r, k.steel, 18, caps=True)
    pts = [Vector(p) for p in points]
    for a, b in zip(pts, pts[1:]):
        d = b - a
        L = d.length
        if L < .3:
            continue
        u = d / L
        ends = [t for t in (bend + .015, L - bend - .015)] if len(points) > 2 else []
        for t in ends + [c * L for c in couplings]:  # a thicker sleeve where two lengths meet
            p = a + u * t
            tube('sleeve', [p - u * .024, p - u * .020, p + u * .020, p + u * .024], [r + .001, r + .006, r + .006, r + .001], k.steel, 18)
        if abs(u.z) < .1 and z_top - a.z > r + .02:
            n = max(1, round(L / every))
            for i in range(n):
                p = a + u * (L * (i + .5) / n)
                side = Vector((-u.y, u.x, 0))
                ring = [p + side * math.cos(q) * (r + .003) + Vector((0, 0, math.sin(q) * (r + .003))) for q in [2 * math.pi * t / 18 for t in range(18)]]
                loft('clip', [[c - u * .012 for c in ring], [c + u * .012 for c in ring]], k.bolt, cap_start=False, cap_end=False)
                tube('rod', [(p.x, p.y, p.z + r), (p.x, p.y, z_top)], .0045, k.bolt, 8)
                bolt((p.x, p.y, z_top - .001), '-z', k.bolt, .010, .008)


def duct(k, a, b, r, z_top=0.0):
    """A round air duct with its spiral seam, on straps."""
    a, b = Vector(a), Vector(b)
    u, L = (b - a).normalized(), (b - a).length
    side = Vector((-u.y, u.x, 0))
    n, sides = round(L / .16), 28
    rows = []
    for i in range(n):
        for t, bump in ((0, 0), (.86, 0), (.93, .006)):
            q = a + u * ((i + t) * L / n)
            rows.append([q + (side * math.cos(w) + Vector((0, 0, math.sin(w)))) * (r + bump) for w in [2 * math.pi * s / sides for s in range(sides)]])
    loft('duct', rows, k.steel, sharp=60)
    for i in range(max(2, round(L / 2.2))):
        p = a + u * L * (i + .5) / max(2, round(L / 2.2))
        ring = [p + (side * math.cos(w) + Vector((0, 0, math.sin(w)))) * (r + .007) for w in [2 * math.pi * s / sides for s in range(sides)]]
        loft('strap', [[c - u * .015 for c in ring], [c + u * .015 for c in ring]], k.bolt, cap_start=False, cap_end=False)
        for s in (-1, 1):
            q = p + side * s * (r + .007)
            tube('rod', [q, (q.x, q.y, z_top)], .004, k.bolt, 8)


def column(k, x, y, h, w=.16):
    """A rolled steel column (an H seen from above) on a bolted plate, from floor to joist. z = 0 is the ceiling."""
    t, tw = .012, .009
    prof = [(-w / 2, -w / 2), (w / 2, -w / 2), (w / 2, -w / 2 + t), (tw / 2, -w / 2 + t), (tw / 2, w / 2 - t), (w / 2, w / 2 - t), (w / 2, w / 2), (-w / 2, w / 2), (-w / 2, w / 2 - t), (-tw / 2, w / 2 - t), (-tw / 2, -w / 2 + t), (-w / 2, -w / 2 + t)]
    loft('column', [[(x + a, y + b, z) for a, b in prof] for z in (.014, h - .22 - .012)], k.steel, sharp=30)
    p = w / 2 + .045
    box('plate', (x - p, y - p, 0), (x + p, y + p, .014), k.steel, .002, 1)
    box('cap', (x - w / 2 - .02, y - w / 2 - .02, h - .22 - .012), (x + w / 2 + .02, y + w / 2 + .02, h - .22), k.steel, .002, 1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bolt((x + sx * (p - .022), y + sy * (p - .022), .014), '+z', k.bolt, .012, .016)


def overhead(joists, pipes, ducts=()):
    """What runs under a room's ceiling; hung with its origin on the ceiling. Numbers are the room's own x and z."""
    def build(k):
        materials(k)
        for (x0, z0), (x1, z1) in joists:
            ibeam((x0, -z0), (x1, -z1), .20, .10, k.steel, 0)
        for p in pipes:
            pts, r = p[0], p[1]
            pipe(k, [(x, -z, y) for x, y, z in pts], r, bend=max(.05, r * 2.4), couplings=p[2] if len(p) > 2 else ())
        for a, b, r in ducts:
            duct(k, (a[0], -a[2], a[1]), (b[0], -b[2], b[1]), r)
    return build


def steel_column(h):
    def build(k):
        materials(k)
        column(k, 0, 0, h)
    return build


def art(k):
    """A print in a thin steel frame, 0.9 x 1.2 m. The wall is at y = 0, the picture's middle at the origin."""
    materials(k)
    w, h = .45, .60
    sheet_ = add('print', [(-w, -.012, -h), (w, -.012, -h), (w, -.012, h), (-w, -.012, h)], [(0, 1, 2, 3)], material('artwork', '#ffffff', .85, maps=pictures.make('artwork', k.tex)), smooth=False)
    lay = sheet_.data.uv_layers.new(name='UVMap')
    for l, uv in zip(sheet_.data.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        lay.data[l.index].uv = uv
    for s in (-1, 1):
        box('frame', (s * w - .009, -.030, -h - .009), (s * w + .009, 0, h + .009), k.steel, .0012, 1)
        box('frame', (-w + .009, -.030, s * h - .009), (w - .009, 0, s * h + .009), k.steel, .0012, 1)


def riser(k):
    """Two pipes in a corner, from the floor through the ceiling (3.7 m: a lower room hides the rest). Their wall is at y = 0."""
    materials(k)
    for x, y, r in ((0, -.085, .040), (.115, -.062, .017)):
        tube('pipe', [(x, y, 0), (x, y, 3.7)], r, k.steel, 20)
        lathe('rose', [(r, 0), (r + .026, 0), (r + .027, .003), (r + .021, .010), (r, .012)], k.steel, at=(x, y, 0), steps=28)
        for z in (1.02, 2.28):
            tube('sleeve', [(x, y, z - .032), (x, y, z - .027), (x, y, z + .027), (x, y, z + .032)], [r + .001, r + .007, r + .007, r + .001], k.steel, 20)
        for z in (.55, 1.65, 2.75):
            tube('clip', [(x, y, z - .010), (x, y, z + .010)], r + .003, k.bolt, 20)
            tube('stay', [(x, y, z), (x, 0, z)], .005, k.bolt, 8)
    # A stop valve on the thin one.
    lathe('valve', [(.018, -.034), (.026, -.030), (.026, .030), (.018, .034)], k.brass_old, at=(.115, -.062, 1.24), steps=20)
    tube('spindle', [(.115, -.062, 1.24), (.115, -.125, 1.24)], .006, k.brass_old, 10)
    wheel = [(.115 + .034 * math.cos(a), -.125, 1.24 + .034 * math.sin(a)) for a in [2 * math.pi * t / 28 for t in range(29)]]
    tube('wheel', wheel, .0045, k.iron, 8, caps=False)
    for a in (0, math.pi / 3, 2 * math.pi / 3):
        tube('spoke', [(.115 - .034 * math.cos(a), -.125, 1.24 - .034 * math.sin(a)), (.115 + .034 * math.cos(a), -.125, 1.24 + .034 * math.sin(a))], .003, k.iron, 6)


def books(seed, width, lying=False):
    """A row of books (or a pile), in quiet cloth colours."""
    COVERS = ['#6d3b2a', '#2f3b3f', '#8a7a5c', '#3a3a38', '#a65f35', '#5a6152', '#c7b897', '#40312a', '#7d2f27', '#262a33', '#b08d57', '#d8cfbd']

    def build(k):
        rng = random.Random(seed)
        paper = material('paper', '#ddd2ba', .9)
        at, i, last = 0.0, 0, None
        while at < width - .02:
            t = rng.uniform(.016, .046)
            if at + t > width:
                break
            h, d = (rng.uniform(.19, .29), rng.uniform(.14, .205))
            if lying:
                h, d = rng.uniform(.23, .32) - at * .3, rng.uniform(.17, .23) - at * .2
            c = rng.choice([c for c in COVERS if c != last])
            last = c
            mat = material(f'cloth{COVERS.index(c)}', c, .82)
            # Standing: x across the shelf, spines towards you. The back of each book is slightly round.
            lean = 0 if lying or rng.random() < .8 else rng.uniform(-.5, .5)
            y = rng.uniform(0, .012)
            parts = [box('leaves', (.0028, y + .008, .004), (t - .0028, y + d - .004, h - .004), paper, 0),
                     box('cover', (0, y + .006, 0), (.0026, y + d, h), mat, .0008, 1), box('cover', (t - .0026, y + .006, 0), (t, y + d, h), mat, .0008, 1)]
            spine = [(x0, y + .009 - .007 * math.sin(math.pi * x0 / t)) for x0 in [t * q / 8 for q in range(9)]]
            ring = spine + [(px, py + .0022) for px, py in spine[::-1]]
            parts.append(loft('spine', [[(px, py, z) for px, py in ring] for z in (0, h)], mat, sharp=50))
            if rng.random() < .7:  # a pale label or two bands
                band = material('label', '#cbb98f', .6)
                for z0, z1 in ([(h * .70, h * .82)] if rng.random() < .5 else [(h * .12, h * .13), (h * .84, h * .85)]):
                    lab = [(px, py - .0004) for px, py in spine[1:-1]]
                    parts.append(loft('label', [[(px, py, z) for px, py in lab + [(qx, qy + .001) for qx, qy in lab[::-1]]] for z in (z0, z1)], band, sharp=50))
            turn = rng.uniform(-7, 7) if lying else 0
            for ob in parts:
                for v in ob.data.vertices:
                    x, yy, z = v.co
                    if lying:  # laid flat, spine still towards you
                        x, z = z - h / 2, x
                        a = math.radians(turn)
                        x, yy = x * math.cos(a) - (yy - d / 2) * math.sin(a), x * math.sin(a) + (yy - d / 2) * math.cos(a)
                        v.co = (x, yy, at + z)
                    else:
                        v.co = (at + x - width / 2, yy - .10, z)
            at += t + (.0 if lying else rng.uniform(.0003, .0012))
            i += 1
    return build


def big_plant(k):
    """A money tree (Poly Haven's "Pachira aquatica", CC0) in a pot of our own, spun from black steel."""
    materials(k)
    src = os.path.join(k.tex, '..', 'polyhaven', 'pachira_aquatica_01')
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, next(f for f in os.listdir(src) if f.endswith('.gltf'))))
    trees = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    for o in trees:
        o.data.transform(o.matrix_world)
        o.parent = None
        o.matrix_world.identity()
    tall = max(trees, key=lambda o: max(v.co.z for v in o.data.vertices))
    for o in [o for o in bpy.data.objects if o not in before and o is not tall]:
        bpy.data.objects.remove(o, do_unlink=True)
    foot = [v.co for v in tall.data.vertices if v.co.z < min(w.co.z for w in tall.data.vertices) + .08]
    c = sum(foot, Vector()) / len(foot)
    for col in list(tall.users_collection):
        col.objects.unlink(tall)
    bpy.context.scene.collection.objects.link(tall)
    P = .36  # the pot's height
    for v in tall.data.vertices:
        v.co = (v.co.x - c.x, v.co.y - c.y, v.co.z - c.z + P - .05)
    lathe('pot', [(0, .012), (.150, .012), (.158, .016), (.172, .10), (.186, P - .012), (.190, P - .004), (.189, P), (.183, P), (.180, P - .006), (.176, P - .05)], k.steel, steps=56)
    soil = material('soil', '#2c2119', .98)
    rng = random.Random(2)
    n, rings = 40, 7
    v = [(0, 0, P - .035)]
    for j in range(1, rings + 1):
        for i in range(n):
            a = 2 * math.pi * i / n
            r = .1775 * j / rings
            v.append((r * math.cos(a), r * math.sin(a), P - .040 + rng.uniform(-.006, .006) + .010 * (1 - j / rings)))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    f += [(1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n) for j in range(1, rings) for i in range(n)]
    add('soil', v, f, soil)


def shell(k):
    """Not a piece of furniture: two chips, 1 cm wide, that carry the pictures of the walls (`skins` in a room's data)."""
    for i, name in enumerate(('concrete', 'brick')):
        ob = add(name, [(i * .01, 0, 0), (i * .01 + .01, 0, 0), (i * .01 + .01, 0, .01), (i * .01, 0, .01)], [(0, 1, 2, 3)],
                 material(name, '#ffffff', .90, maps=pictures.make(name, k.tex)), smooth=False)
        flat_uv(ob, .01)


MODELS = {
    'industrial-shell': shell,
    'industrial-sofa': lambda k: sofa(k, (.66, .66, .66)),
    'industrial-sofa-small': lambda k: sofa(k, (.72, .72)),
    'industrial-coffee-table': coffee_table,
    'industrial-floor-lamp': floor_lamp,
    'industrial-sling-chair': sling_chair,
    'industrial-radiator': lambda k: radiator(k, 22),
    'industrial-radiator-short': lambda k: radiator(k, 13),
    'industrial-books': books(4, .46),
    'industrial-books-long': books(23, .78),
    'industrial-books-pile': books(11, .13, lying=True),
    'industrial-big-plant': big_plant,
    'industrial-riser': riser,
    'industrial-art': art,
    'industrial-column': steel_column(3.6),
    # Under each ceiling: joists from wall to wall ((x, z) to (x, z)), pipes ([(x, below the ceiling, z), ...], radius), ducts.
    'industrial-overhead-living-cosy': overhead(
        [((-2.7, -.75), (2.7, -.75)), ((-2.7, 1.15), (2.7, 1.15))],
        [([(-2.7, -.30, -1.95), (2.30, -.30, -1.95), (2.30, -.30, 2.4)], .042, (.5,)), ([(-2.7, -.275, -1.80), (2.7, -.275, -1.80)], .017, (.35, .72))]),
    'industrial-overhead-living-spacious': overhead(
        [((-3.75, -1.3), (3.75, -1.3)), ((-3.75, .9), (3.75, .9))],
        [([(3.05, -.31, -3.0), (3.05, -.31, 3.0)], .048, (.33, .7)), ([(2.86, -.285, -3.0), (2.86, -.285, -.2), (-3.75, -.285, -.2)], .019, (.5,)), ([(2.75, -.275, -3.0), (2.75, -.275, 3.0)], .012, (.5,))]),
    'industrial-overhead-living-grand': overhead(
        [((-5, -1.55), (5, -1.55)), ((-5, 1.15), (5, 1.15))],
        [([(-5, -.32, -3.28), (4.45, -.32, -3.28), (4.45, -.32, 3.75)], .050, (.3, .66)), ([(-5, -.29, -3.10), (5, -.29, -3.10)], .020, (.2, .55, .8))],
        [((-5, -.42, .15), (5, -.42, .15), .17)]),
    'industrial-overhead-bedroom-cosy': overhead(
        [((-1.8, .15), (1.8, .15))],
        [([(-1.8, -.28, -1.86), (1.52, -.28, -1.86), (1.52, -.28, 2.1)], .036, (.55,)), ([(-1.8, -.26, -1.74), (1.8, -.26, -1.74)], .015, (.3, .7))]),
    'industrial-overhead-bedroom-spacious': overhead(
        [((-2.4, -1.0), (2.4, -1.0)), ((-2.4, .95), (2.4, .95))],
        [([(-2.12, -.29, -2.3), (-2.12, -.29, 2.3)], .042, (.4,)), ([(-1.95, -.27, -2.3), (-1.95, -.27, .1), (2.4, -.27, .1)], .017, (.6,))]),
    'industrial-overhead-bedroom-grand': overhead(
        [((-3.3, -1.25), (3.3, -1.25)), ((-3.3, 1.2), (3.3, 1.2))],
        [([(2.95, -.30, -2.8), (2.95, -.30, 2.8)], .045, (.3, .7)), ([(2.78, -.28, -2.8), (2.78, -.28, -.5), (-3.3, -.28, -.5)], .018, (.5,))],
        [((-3.3, -.38, .35), (3.3, -.38, .35), .15)]),
    'industrial-overhead-kitchen-cosy': overhead(
        [((-1.45, .05), (1.45, .05))],
        [([(-1.2, -.27, -1.5), (-1.2, -.27, 1.5)], .034, (.6,)), ([(-1.07, -.255, -1.5), (-1.07, -.255, 1.5)], .014, (.4,))]),
    'industrial-overhead-kitchen-spacious': overhead(
        [((-2, -.35), (2, -.35)), ((-2, 1.1), (2, 1.1))],
        [([(-2, -.28, -1.62), (1.45, -.28, -1.62), (1.45, -.28, 1.9)], .038, (.4,)), ([(-2, -.26, -1.48), (2, -.26, -1.48)], .015, (.3, .7))]),
    'industrial-overhead-kitchen-grand': overhead(
        [((-2.8, -.95), (2.8, -.95)), ((-2.8, .95), (2.8, .95))],
        [([(2.5, -.29, -2.5), (2.5, -.29, 2.5)], .044, (.4,)), ([(2.34, -.27, -2.5), (2.34, -.27, 2.5)], .017, (.3, .75)), ([(2.23, -.265, -2.5), (2.23, -.265, 2.5)], .012, (.5,))]),
    'industrial-overhead-bathroom-cosy': overhead(
        [((-1.1, -.05), (1.1, -.05))],
        [([(-1.1, -.27, -1.12), (.86, -.27, -1.12), (.86, -.27, 1.35)], .034, (.4,)), ([(-1.1, -.255, -1.0), (1.1, -.255, -1.0)], .014, (.5,))]),
    'industrial-overhead-bathroom-spacious': overhead(
        [((-1.6, -.2), (1.6, -.2))],
        [([(1.32, -.28, -1.8), (1.32, -.28, 1.8)], .038, (.4,)), ([(1.17, -.26, -1.8), (1.17, -.26, .5), (-1.6, -.26, .5)], .015, (.5,))]),
    'industrial-overhead-bathroom-grand': overhead(
        [((-2.4, -.75), (2.4, -.75)), ((-2.4, .9), (2.4, .9))],
        [([(-2.4, -.29, -1.92), (2.1, -.29, -1.92), (2.1, -.29, 2.2)], .042, (.35, .75)), ([(-2.4, -.27, -1.77), (2.4, -.27, -1.77)], .016, (.3, .7))]),
}
