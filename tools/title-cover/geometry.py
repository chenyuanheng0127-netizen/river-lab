"""Geometry for the title-cover table, in metres. The felt is z = 0; +Z is up; the table's long axis is X.

Real proportions: a 2.5 m x 1.2 m ten-seat oval, a padded rail about 11 cm wide standing 4.6 cm proud,
39 mm x 3.3 mm clay chips, 63.5 mm x 88.9 mm poker-size cards.
"""

import math
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

HALF_STRAIGHT = .65       # half the straight run of the oval
RAIL_OUTER = .605
FELT_EDGE = .495
CHIP_R, CHIP_H = .0195, .0033
CARD_W, CARD_H, CARD_T = .0635, .0889, .00032


def finish(name, verts, faces, materials=(), smooth=True, uvs=None, face_materials=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    if uvs:
        layer = mesh.uv_layers.new(name='UVMap')
        for poly in mesh.polygons:
            for k, loop in enumerate(poly.loop_indices):
                layer.data[loop].uv = uvs[poly.index][k]
    if face_materials:
        for poly in mesh.polygons:
            poly.material_index = face_materials[poly.index]
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    for mat in materials:
        mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def oval(radius, arc=96, straight=28):
    """Points of the stadium at `radius` from its spine, counter-clockwise, with running length."""
    a, pts = HALF_STRAIGHT, []
    for i in range(arc):
        t = -math.pi / 2 + math.pi * i / arc
        pts.append((a + radius * math.cos(t), radius * math.sin(t)))
    for i in range(straight):
        pts.append((a - 2 * a * i / straight, radius))
    for i in range(arc):
        t = math.pi / 2 + math.pi * i / arc
        pts.append((-a + radius * math.cos(t), radius * math.sin(t)))
    for i in range(straight):
        pts.append((-a + 2 * a * i / straight, -radius))
    return pts


def sweep(name, profile, material, uv_radius=.55):
    """Carry a closed (radius, z) profile around the oval. UV = (metres along, 0..1 around the profile)."""
    rings = [oval(r) for r, _ in profile]
    spine = oval(uv_radius)
    n, m = len(spine), len(profile)
    run = [0.0]
    for i in range(n):
        run.append(run[-1] + math.dist(spine[i], spine[(i + 1) % n]))
    verts = [(rings[j][i][0], rings[j][i][1], profile[j][1]) for i in range(n) for j in range(m)]
    faces, uvs = [], []
    for i in range(n):
        for j in range(m):
            i2, j2 = (i + 1) % n, (j + 1) % m
            faces.append((i * m + j, i2 * m + j, i2 * m + j2, i * m + j2))
            uvs.append(((run[i], j / m), (run[i + 1], j / m), (run[i + 1], (j + 1) / m), (run[i], (j + 1) / m)))
    return finish(name, verts, faces, [material], uvs=uvs)


def pad_profile(centre, half_width, half_height, power=2.5, steps=56):
    """A superellipse: the cross-section of upholstery pulled tight over foam."""
    out = []
    for k in range(steps):
        t = math.tau * k / steps
        c, s = math.cos(t), math.sin(t)
        out.append((centre[0] + half_width * math.copysign(abs(c) ** (2 / power), c),
                    centre[1] + half_height * math.copysign(abs(s) ** (2 / power), s)))
    return out


def ring_profile(centre, radius, steps=14):
    return [(centre[0] + radius * math.cos(math.tau * k / steps), centre[1] + radius * math.sin(math.tau * k / steps)) for k in range(steps)]


def build_table(mats):
    felt_outline = oval(FELT_EDGE)
    finish('Felt', [(x, y, 0.0) for x, y in felt_outline], [tuple(range(len(felt_outline)))], [mats['felt']], smooth=False)
    sweep('Rail', pad_profile((.549, .006), .056, .040), mats['leather'])
    sweep('Rail bead', ring_profile((.4925, .0022), .0042), mats['brass'])
    sweep('Betting line', [(.3975, -.001), (.4025, -.001), (.4025, .00055), (.3975, .00055)], mats['brass'])
    sweep('Apron', [(.5, -.03), (.59, -.03), (.59, -.15), (.5, -.15)], mats['lacquer'])
    for x in (-.62, .62):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.16, depth=.61, location=(x, 0, -.455))
        bpy.context.object.data.materials.append(mats['lacquer'])
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.76))
    bpy.context.object.name = 'Carpet'
    bpy.context.object.data.materials.append(mats['carpet'])


def card(name, top, edge, location, turn=0.0, lift=0.0, tilt=(0.0, 0.0)):
    """A rounded card of real thickness; `top` is the printed sheet that faces up."""
    w, h, r, seg = CARD_W / 2, CARD_H / 2, .0032, 7
    outline = []
    for cx, cy, start in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)):
        for k in range(seg + 1):
            t = math.radians(start + 90 * k / seg)
            outline.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    n = len(outline)
    verts = [(x, y, CARD_T) for x, y in outline] + [(x, y, 0.0) for x, y in outline]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    flat = [(x / CARD_W + .5, y / CARD_H + .5) for x, y in outline]
    uvs = [flat, list(reversed(flat))] + [((.5, .5),) * 4] * n
    obj = finish(name, verts, faces, [top, edge], smooth=False, uvs=uvs, face_materials=[0, 1] + [1] * n)
    obj.location = (location[0], location[1], lift)
    obj.rotation_euler = Euler((math.radians(tilt[0]), math.radians(tilt[1]), math.radians(turn)))
    return obj


def chip_mesh():
    """One 39 mm clay chip, revolved from a profile with a soft rolled edge."""
    r, h, b = CHIP_R, CHIP_H / 2, .00042
    top = [(r * .6, h), (r - b - .0004, h), (r - b, h)]
    for k in range(1, 5):
        t = math.pi / 2 * k / 5
        top.append((r - b + b * math.sin(t), h - b + b * math.cos(t)))
    top.append((r, h - b))
    profile = top + [(pr, -pz) for pr, pz in reversed(top)]
    seg, m = 72, len(profile)
    verts = [(pr * math.cos(math.tau * i / seg), pr * math.sin(math.tau * i / seg), pz) for i in range(seg) for pr, pz in profile]
    faces = [(i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + j + 1, i * m + j + 1) for i in range(seg) for j in range(m - 1)]
    faces += [tuple(i * m for i in range(seg)), tuple(i * m + m - 1 for i in reversed(range(seg)))]
    obj = finish('Chip master', verts, faces)
    mesh = obj.data
    bpy.data.objects.remove(obj)
    return mesh


DENOMS = {
    10: dict(colour='#24506b', n=6, w=.37, dark=0),
    25: dict(colour='#1f5a3d', n=4, w=.38, dark=0),
    50: dict(colour='#7a242d', n=8, w=.36, dark=0),
    100: dict(colour='#181412', n=6, w=.44, dark=1),
}


class Chips:
    def __init__(self, material, colour_of, seed=5):
        self.mesh = chip_mesh()
        self.mesh.materials.append(material)
        self.colour_of = colour_of
        self.rng = random.Random(seed)
        self.count = 0

    def place(self, denom, matrix):
        spec = DENOMS[denom]
        obj = bpy.data.objects.new(f'Chip {denom}.{self.count:03d}', self.mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.color = self.colour_of(spec['colour'])
        obj['n'], obj['w'], obj['dark'] = float(spec['n']), float(spec['w']), float(spec['dark'])
        obj.matrix_world = matrix
        self.count += 1
        return obj

    def spin(self):
        return Matrix.Rotation(self.rng.uniform(0, math.tau), 4, 'Z')

    def stack(self, x, y, denoms, wander=.0007, lean=(0.0, 0.0)):
        """A stack the way hands leave it: never quite square, each chip turned at random."""
        for k, denom in enumerate(denoms):
            dx, dy = (self.rng.gauss(0, wander) for _ in range(2))
            z = CHIP_H * (k + .5)
            self.place(denom, Matrix.Translation((x + dx + lean[0] * k, y + dy + lean[1] * k, z)) @ self.spin())

    def flat(self, x, y, denom):
        self.place(denom, Matrix.Translation((x, y, CHIP_H / 2)) @ self.spin())

    def shingle(self, x, y, heading, denoms, overlap=.016):
        """Chips splashed in a line: the first lies flat, each next one rests on the one before."""
        step = 2 * CHIP_R - overlap
        angle = math.asin(CHIP_H / step)
        d = Vector((math.cos(heading), math.sin(heading), 0))
        self.flat(x, y, denoms[0])
        for k, denom in enumerate(denoms[1:], 1):
            centre = Vector((x, y, 0)) + d * step * k + Vector((0, 0, CHIP_R * math.sin(angle) + CHIP_H / 2 * math.cos(angle)))
            tilt = Matrix.Rotation(angle, 4, Vector((-d.y, d.x, 0)))
            self.place(denom, Matrix.Translation(centre) @ tilt @ self.spin())
