"""Real cloth, let fall by Blender's own simulation: bedding, throws and pillows."""
import math
import random
import bpy
from shapes import add, apply


def collide(ob, thickness=.004, friction=12):
    m = ob.modifiers.new('hit', 'COLLISION')
    ob.collision.thickness_outer = thickness
    ob.collision.cloth_friction = friction
    return m


def simulate(ob, frames, mass=.35, stiff=12, bend=.6, air=2, pressure=None, gravity=1.0, shrink=0.0, self_distance=None, quality=8, distance=.006):
    """Runs the cloth for some frames and keeps the last one."""
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    m = ob.modifiers.new('cloth', 'CLOTH')
    c, h = m.settings, m.collision_settings
    c.quality, c.mass, c.air_damping = quality, mass, air
    c.tension_stiffness = c.compression_stiffness = c.shear_stiffness = stiff
    c.bending_stiffness, c.bending_damping = bend, .5
    c.effector_weights.gravity = gravity
    c.shrink_min = shrink
    if pressure is not None:
        c.use_pressure, c.uniform_pressure_force = True, pressure
    h.collision_quality, h.distance_min = 4, distance
    if self_distance:
        h.use_self_collision, h.self_distance_min = True, self_distance
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    apply(ob)
    sc.frame_set(1)
    ob.data.shade_smooth()
    return ob


def sheet(name, x0, x1, y0, y1, z, step, mat, uv=.10, wave=0.0, seed=1, corner=0.0):
    """A flat cloth, its weave repeating every `uv` metres; `wave` ruffles it a little so it doesn't fall like a board.
    `corner` rounds off the two front corners, so they don't hang lower than the rest."""
    rng = random.Random(seed)
    ph = [rng.random() * 6.28 for _ in range(6)]
    nx, ny = max(2, round((x1 - x0) / step)), max(2, round((y1 - y0) / step))
    v, cut = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny
            side = 1 if x > (x0 + x1) / 2 else -1
            cx, cy = (x1 if side > 0 else x0) - side * corner, y0 + corner  # the middle of the corner's arc
            far = math.hypot(x - cx, y - cy)
            out = corner > 0 and (x - cx) * side > 0 and y < cy and far > corner
            if out:  # onto the arc
                x, y = cx + (x - cx) * corner / far, cy + (y - cy) * corner / far
            cut.append(out)
            v.append((x, y, z + wave * (math.sin(x * 9 + ph[0] + y * 3) + math.sin(y * 8 + ph[1] - x * 4) + .6 * math.sin(x * 19 + ph[2]) * math.sin(y * 17 + ph[3]))))
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    f = [q for q in f if sum(cut[k] for k in q) < 3]
    used = sorted({k for q in f for k in q})
    new = {k: n for n, k in enumerate(used)}
    v, f = [v[k] for k in used], [tuple(new[k] for k in q) for q in f]
    ob = add(name, v, f, mat)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        x, y, _ = v[l.vertex_index]
        lay.data[l.index].uv = (x / uv, y / uv)
    return ob


def thicken(ob, thickness, smooth=1):
    m = ob.modifiers.new('thick', 'SOLIDIFY')
    m.thickness, m.offset = thickness, 1
    if smooth:
        s = ob.modifiers.new('sub', 'SUBSURF')
        s.levels = smooth
    apply(ob)
    ob.data.shade_smooth()
    return ob


def pillow(name, w, h, mat, fill=5.0, seed=1, uv=.10, frames=34):
    """Two pieces of cloth sewn together at the edge and blown up; lies flat, its middle at the origin."""
    rng = random.Random(seed)
    step = .0165
    nx, ny = round(w / step), round(h / step)

    def at(i, j):
        u, t = i / nx * 2 - 1, j / ny * 2 - 1
        # Corners a little pulled in, as on a sewn case.
        x = u * w / 2 * (1 - .035 * (1 - t * t))
        y = t * h / 2 * (1 - .045 * (1 - u * u))
        return x, y
    v, f, uvs = [], [], []
    top = {}
    for side in (1, -1):
        idx = {}
        for j in range(ny + 1):
            for i in range(nx + 1):
                edge = i in (0, nx) or j in (0, ny)
                if side < 0 and edge:
                    idx[i, j] = top[i, j]
                    continue
                x, y = at(i, j)
                idx[i, j] = len(v)
                v.append((x, y, 0 if edge else side * (.006 + .004 * rng.random())))
                uvs.append((x / uv, y / uv))
        if side > 0:
            top = idx
        for j in range(ny):
            for i in range(nx):
                q = (idx[i, j], idx[i + 1, j], idx[i + 1, j + 1], idx[i, j + 1])
                f.append(q if side > 0 else q[::-1])
    ob = add(name, v, f, mat)
    lay = ob.data.uv_layers.new(name='UVMap')
    for l in ob.data.loops:
        lay.data[l.index].uv = uvs[l.vertex_index]
    return simulate(ob, frames, mass=.18, stiff=9, bend=.12, air=3, pressure=fill, gravity=0, shrink=-.02)


def move(ob, at=(0, 0, 0), tilt=0.0, spin=0.0, roll=0.0):
    """Tilts it back about x (degrees; 90 = upright, facing -y), leans it sideways, spins it about z, then moves it."""
    a, b, c = math.radians(tilt), math.radians(spin), math.radians(roll)
    for p in ob.data.vertices:
        x, y, z = p.co
        x, y = x * math.cos(c) - y * math.sin(c), x * math.sin(c) + y * math.cos(c)
        y, z = y * math.cos(a) - z * math.sin(a), y * math.sin(a) + z * math.cos(a)
        x, y = x * math.cos(b) - y * math.sin(b), x * math.sin(b) + y * math.cos(b)
        p.co = (x + at[0], y + at[1], z + at[2])
    ob.data.update()
    return ob
