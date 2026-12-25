"""Coastal, the bathroom's pieces. Built by coastal.py.

The toilet, taps and shower share their shapes with Warm Modern (bathroom.py), in nickel.
What hangs on a wall has the wall at y = 0.
"""
import math
import bathroom
from bathroom import oval, smooth
from shapes import box, lathe, loft, material, soft, tube, wood_uv
from coastal import OUT, TAU, cane_door
from coastal_kitchen import repaint, small


def vanity(k, w, doors):
    """A washstand of pale wood that hangs on the wall, 480 mm deep: cane doors under a white stone top at 760 mm."""
    d, z0, z1, t = .47, .34, .725, .024
    wood_uv(box('bottom', (-w / 2, -d, z0), (w / 2, 0, z0 + t), k.pale, .004, 3), 'x')
    for s in (-1, 1):
        a, b = sorted((s * w / 2, s * (w / 2 - t)))
        wood_uv(box('side', (a, -d, z0 + t - .001), (b, 0, z1), k.pale, .004, 2), 'z', seed=2 + s)
    box('inside', (-w / 2 + t, -d + .030, z0 + t), (w / 2 - t, -.006, z1), k.dark, 0)
    x0, p = -w / 2 + t + .003, (w - 2 * t - .006) / doors
    for i in range(doors):
        cane_door(k, x0 + i * p + .0015, x0 + (i + 1) * p - .0015, z0 + t + .003, z1 - .006, -d, i % 2 == 0, seed=i)
    box('top', (-w / 2 - .010, -d - .014, z1), (w / 2 + .010, 0, .760), k.stone, .008, 4)


def basin(k):
    """A round basin of white clay, 420 mm across and 125 mm high, turned by hand."""
    out = smooth([(.080, .000), (.110, .008), (.158, .040), (.192, .085), (.205, .122)], 5)
    inn = smooth([(.197, .121), (.184, .088), (.150, .048), (.100, .024), (.045, .017)], 5)
    ob = lathe('basin', [(0, 0)] + [tuple(q) for q in out] + [(.203, .126), (.200, .126)] + [tuple(q) for q in inn] + [(0, .016)], k.ceramic, steps=88)
    for v in ob.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        q = 1 + .004 * math.sin(3 * a + v.co.z * 14)
        v.co.x *= q
        v.co.y *= q
    lathe('waste', [(0, .0225), (.022, .0225), (.026, .021), (.0275, .017)], k.nickel, steps=40)


def bath(k):
    """A freestanding bath like a pebble, 1650 × 780 mm and 580 mm high, round and low with a thick soft rim."""
    X, Y, H, T = .825, .39, .58, .034
    rows = []
    outer = [(.700, .640, 0), (.735, .690, .004), (.775, .745, .022), (.845, .830, .080), (.925, .925, .190), (.978, .980, .320), (.998, .998, .430), (.996, .996, .520), (.988, .985, .562)]
    for sx, sy, z in smooth([list(q) for q in outer], 3):
        rows.append(oval(X * sx, Y * sy, z, 2.15))
    for i in range(1, 8):  # the rim: half a circle
        a = math.pi * i / 8
        rows.append(oval(X * .988 - T / 2 + T / 2 * math.cos(a), Y * .985 - T / 2 + T / 2 * math.cos(a), .562 + T / 2 * math.sin(a), 2.15))
    inner = [(1.0, 1.0, .550), (.990, .985, .440), (.955, .950, .320), (.880, .880, .220), (.760, .760, .160), (.58, .58, .137), (.35, .35, .131), (.12, .12, .129), (.04, .04, .1285)]
    for sx, sy, z in smooth([list(q) for q in inner], 3):
        rows.append(oval((X * .988 - T) * sx, (Y * .985 - T) * sy, z, 2.15))
    loft('bath', rows, material('stone_white', '#f3f0e9', .22, coat=.25), sharp=70)
    lathe('waste', [(0, .1335), (.026, .1335), (.031, .132), (.033, .1285)], k.nickel, steps=44)


def towel(k):
    """A white bath towel with a blue hem over a pale wooden rail of 620 mm; the rail is at z = 0."""
    for x in (-.29, .29):
        wood_uv(lathe('foot', [(0, .090), (.010, .090), (.012, .087), (.012, .012), (.024, .010), (.026, .007), (.026, 0)], k.pale, at=(x, 0, 0), steps=32, axis='y'), 'y')
    wood_uv(tube('rail', [(-.325, -.075, 0), (.325, -.075, 0)], .0105, k.pale, 24), 'x')
    bathroom.cloth(k, 'white_towel', '#f3f0e8', .46, .60, .50)
    bathroom.cloth(k, 'blue_towel', '#a5b9c6', .24, .40, .34, seed=5)
    import bpy
    small_one = bpy.data.objects['blue_towel']  # a hand towel over the big one
    for v in small_one.data.vertices:
        if v.co.z < -.004:
            v.co.y += -.034 if v.co.y < -.075 else .012
        else:
            v.co.z += .010
        v.co.x += .06


def wall_lamp(k):
    """A small linen shade on a nickel arm."""
    shade = material('lamp_shade', '#efe8da', .92, maps=(None, f'{OUT}/c-linen-n.png', None), bump=.6, emit='#ffd9a6', emit_strength=.10)
    lathe('plate', [(0, .012), (.040, .012), (.044, .009), (.044, 0)], k.nickel, steps=48, axis='y')
    tube('arm', soft([(0, -.010, 0), (0, -.105, 0), (0, -.105, .030)], .028), .0060, k.nickel, 18)
    lathe('cup', [(0, .026), (.016, .026), (.018, .030), (.018, .052), (0, .052)], k.nickel, at=(0, -.105, 0), steps=36)
    z0, z1, r0, r1 = .040, .190, .088, .062
    ob = lathe('shade', [(r0, z0), (r1, z1), (r1 - .002, z1), (r0 - .002, z0)], shade, at=(0, -.105, 0), steps=64, closed=True)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        c = ob.data.vertices[l.vertex_index].co
        lay.data[l.index].uv = (math.atan2(c.y + .105, c.x) / TAU * 3, c.z / .16)
    for z, r in ((z0, r0), (z1, r1)):
        lathe('hem', [(r + .001, z - .001), (r + .001, z + .004), (r - .003, z + .004), (r - .003, z - .001)], k.cord, at=(0, -.105, 0), steps=64, closed=True)
    lathe('bulb', [(0, .052), (.012, .053), (.020, .075), (.022, .092), (.014, .108), (0, .113)], material('bulb', '#fff6e8', .3, emit='#ffdfb0', emit_strength=.4), at=(0, -.105, 0), steps=24)


MODELS = {
    'coastal-vanity': lambda k: vanity(k, 1.10, 2), 'coastal-vanity-small': lambda k: vanity(k, .85, 2), 'coastal-vanity-double': lambda k: vanity(k, 1.90, 4),
    'coastal-basin': basin, 'coastal-bath': bath, 'coastal-towel': towel, 'coastal-wall-lamp': wall_lamp,
    'coastal-basin-tap': small(bathroom.tap), 'coastal-tub-tap': small(bathroom.tub_tap), 'coastal-toilet': small(bathroom.toilet),
    'coastal-shower': small(bathroom.shower), 'coastal-shower-glass': small(bathroom.shower_glass), 'coastal-drain': small(bathroom.drain),
    'coastal-shower-shelf': small(bathroom.shower_shelf, ('sage_glaze', 'blue_glaze_2', '#9db0ba'), ('amber_glass', 'sea_glass', '#7d98a6')),
    'coastal-folded-towels': small(bathroom.folded_towels, ('towel_0', 'towel_white', '#f3f0e8'), ('towel_1', 'towel_blue', '#b4c5cf'), ('towel_2', 'towel_deep', '#7d98a9')),
    'coastal-soap-set': small(bathroom.soap_set, ('sage_glaze', 'blue_glaze_2', '#9db0ba')),
}
