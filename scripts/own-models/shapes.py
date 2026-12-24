"""Small helpers to build models with Blender's Python module (pip install bpy).

Blender's axes: x right, y away from you, z up. A model's front faces -y, and what
hangs on a wall has the wall at y = 0. Sizes are metres, as in real life.
"""
import math
import random
import bpy
import bmesh
from mathutils import Vector

MATERIALS = {}


def start():
    """An empty scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATERIALS.clear()


def material(name, colour, rough, metal=0.0, coat=0.0, alpha=1.0, emit=None, emit_strength=0.0, maps=None, bump=1.0):
    """A material by name. `colour` is sRGB hex; `maps` = (colour, normal, roughness) pictures or None for each."""
    if name in MATERIALS:
        return MATERIALS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    lin = [((int(colour[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
    b.inputs['Base Color'].default_value = lin
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Alpha'].default_value = alpha
    if alpha < 1:
        m.surface_render_method = 'BLENDED'
    if emit:
        b.inputs['Emission Color'].default_value = [((int(emit[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)] + [1]
        b.inputs['Emission Strength'].default_value = emit_strength
    col, nor, orm = maps or (None, None, None)

    def picture(path, data):
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(path, check_existing=True)
        if data:
            t.image.colorspace_settings.name = 'Non-Color'
        return t
    if col:
        l.new(picture(col, False).outputs['Color'], b.inputs['Base Color'])
    if nor:
        nm = n.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = bump
        l.new(picture(nor, True).outputs['Color'], nm.inputs['Color'])
        l.new(nm.outputs['Normal'], b.inputs['Normal'])
    if orm:
        sep = n.new('ShaderNodeSeparateColor')
        l.new(picture(orm, True).outputs['Color'], sep.inputs['Color'])
        l.new(sep.outputs['Green'], b.inputs['Roughness'])
        l.new(sep.outputs['Blue'], b.inputs['Metallic'])
    MATERIALS[name] = m
    return m


def add(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat)
    if smooth:
        me.shade_smooth()
    return ob


def apply(ob):
    """Bakes an object's modifiers and position into its mesh."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), depsgraph=dg)
    me.transform(ob.matrix_world)
    ob.modifiers.clear()
    ob.data = me
    ob.matrix_world.identity()
    return ob


def bevel(ob, width, segments=3, angle=40):
    m = ob.modifiers.new('bevel', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit, m.harden_normals = width, segments, 'ANGLE', math.radians(angle), True
    return apply(ob)


def box(name, lo, hi, mat, round_=0.002, segments=2):
    """A box with softly rounded edges: no real edge is perfectly sharp."""
    (x0, y0, z0), (x1, y1, z1) = lo, hi
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = add(name, v, f, mat)
    return bevel(ob, round_, segments) if round_ else ob


def lathe(name, profile, mat, at=(0, 0, 0), steps=64, scale=(1, 1), axis='z', closed=False):
    """Turns a profile of (radius, height) points about an axis."""
    verts, faces = [], []
    n = len(profile)
    for i in range(steps):
        a = 2 * math.pi * i / steps
        for r, h in profile:
            p = (r * math.cos(a) * scale[0], r * math.sin(a) * scale[1], h)
            if axis == 'y':
                p = (p[0], -p[2], p[1])  # h runs out of the wall, towards -y
            elif axis == 'x':
                p = (p[2], p[0], p[1])
            verts.append((p[0] + at[0], p[1] + at[1], p[2] + at[2]))
    last = n if closed else n - 1
    for i in range(steps):
        for j in range(last):
            a, b = i * n + j, ((i + 1) % steps) * n + j
            c, d = ((i + 1) % steps) * n + (j + 1) % n, i * n + (j + 1) % n
            faces.append((a, b, c, d))
    ob = add(name, verts, faces, mat)
    clean(ob)
    ob.data.set_sharp_from_angle(angle=math.radians(38))
    return ob


def clean(ob, dist=1e-6):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=dist)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def soft(points, radius, steps=6):
    """Rounds the corners of a path of points."""
    pts = [Vector(p) for p in points]
    out = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        r = min(radius, (a - b).length * 0.49, (c - b).length * 0.49)
        p, q = b + (a - b).normalized() * r, b + (c - b).normalized() * r
        out += [p.lerp(b, t / steps).lerp(b.lerp(q, t / steps), t / steps) for t in range(steps + 1)]
    return out + [pts[-1]]


def tube(name, points, radius, mat, sides=20, caps=True):
    """A pipe along a path. `radius` may be a list, one per point."""
    pts = [Vector(p) for p in points]
    rs = radius if isinstance(radius, (list, tuple)) else [radius] * len(pts)
    verts, faces = [], []
    up = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if up is None:
            up = t.orthogonal().normalized()
        up = (up - t * up.dot(t)).normalized()  # carried along, so the pipe never twists
        side = t.cross(up)
        verts += [p + (up * math.cos(2 * math.pi * k / sides) + side * math.sin(2 * math.pi * k / sides)) * rs[i] for k in range(sides)]
    for i in range(len(pts) - 1):
        for k in range(sides):
            faces.append((i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k))
    if caps:
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple(range((len(pts) - 1) * sides, len(pts) * sides)))
    ob = clean(add(name, verts, faces, mat))
    ob.data.set_sharp_from_angle(angle=math.radians(50))
    return ob


def loft(name, rings, mat, cap_start=True, cap_end=True, sharp=40):
    """Joins closed outlines (all with the same number of points) into one skin."""
    n = len(rings[0])
    verts = [p for r in rings for p in r]
    faces = []
    for i in range(len(rings) - 1):
        for k in range(n):
            faces.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    if cap_start:
        faces.append(tuple(reversed(range(n))))
    if cap_end:
        faces.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    ob = clean(add(name, verts, faces, mat))
    ob.data.set_sharp_from_angle(angle=math.radians(sharp))
    return ob


def wood_uv(ob, along='z', size=0.6, seed=0):
    """Lays the wood picture on every face at true scale, its grain running `along` an axis."""
    rng = random.Random(f'{ob.name}{seed}')
    du, dv = rng.random(), rng.random()
    me = ob.data
    uv = me.uv_layers.active or me.uv_layers.new(name='UVMap')
    g = 'xyz'.index(along)
    for poly in me.polygons:
        n = [abs(c) for c in poly.normal]
        face = n.index(max(n))
        across = next((i for i in (0, 1, 2) if i not in (g, face)), (g + 1) % 3)
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            v = co[g] if face != g else co[(g + 2) % 3]
            uv.data[li].uv = (co[across] / size + du + face * 0.37, v / size + dv)
    return ob


def flat_uv(ob, size):
    """A plain picture on every face, repeating every `size` metres."""
    me = ob.data
    uv = me.uv_layers.active or me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        n = [abs(c) for c in poly.normal]
        f = n.index(max(n))
        a, b = [i for i in (0, 1, 2) if i != f]
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co[a] / size, co[b] / size)
    return ob


def save(path):
    """Joins everything with the same material and writes one .glb file."""
    groups = {}
    for ob in list(bpy.context.scene.collection.objects):
        if ob.type == 'MESH':
            groups.setdefault(ob.data.materials[0].name, []).append(ob)
    for name, obs in groups.items():
        for ob in obs:
            if not ob.data.uv_layers:
                ob.data.uv_layers.new(name='UVMap')
        bpy.ops.object.select_all(action='DESELECT')
        for ob in obs:
            ob.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        if len(obs) > 1:
            bpy.ops.object.join()
        obs[0].name = name
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=True, export_tangents=False,
                              export_animations=False, export_cameras=False, export_lights=False)
    tris = sum(len(p.vertices) - 2 for ob in bpy.context.scene.collection.objects if ob.type == 'MESH' for p in ob.data.polygons)
    print(f'{path.split("/")[-1]:24} {tris:7} triangles')
