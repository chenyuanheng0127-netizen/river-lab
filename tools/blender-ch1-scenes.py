"""Render the chapter-one location plates with Blender 4.3 Cycles.

    blender -b -P tools/blender-ch1-scenes.py

For a macOS executable symlink outside the app, set BLENDER_SYSTEM_RESOURCES
to the bundle's Contents/Resources/4.3 directory before launching Blender.
Append -- and a plate stem (e.g. sunnyvale_porch_knock) to relight one set.
Coordinates are metres, with north along +Y and elevation along +Z.

The build-only blender-ch1-materials directory contains ImageGen textures for
the SGV day/sunset/night panorama, the Bay dusk/night panorama, the golden
basin, a four-storey glazed elevation, three botanical cutouts, two shop
windows, a stocked utility rack, overcast redwoods and Central Valley ranchland.
Chapter 1-2 also uses two Valley Boulevard streets, a plated lunch scan, the
Citadel freeway, the Commerce ballroom and the industrial basin at night.
Cameras, optics, lighting, roads, vehicles, porches, shutters, tables, chairs
and foreground props are built in this script. For the chapter 1-2 plates
pass -- 2_alhambra_fedex_strip 2_savoy_valley_noon 2_citadel_i5_drive
2_commerce_floor_panorama 2_commerce_rooftop_night 2_montage_cage_cashout
2_montage_yellow_pot 2_montage_graveyard_racks.
"""

import math
import os
import random
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector, noise

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "web/assets/backdrops"
OUT.mkdir(parents=True, exist_ok=True)
TAU = math.tau
sin, cos, pi = math.sin, math.cos, math.pi
rng = random.Random()
mats = {}
groups = {}


def rgb(hexcode):
    def linear(v):
        v = int(v, 16) / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return tuple(linear(hexcode[i : i + 2]) for i in (0, 2, 4)) + (1,)


def mat(name, color, rough=0.55, metal=0, glow=0, texture=0):
    if name in mats:
        return mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    p = tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = rgb(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Emission Color"].default_value = rgb(color)
    p.inputs["Emission Strength"].default_value = glow
    if texture:
        tex = tree.nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = texture
        tex.inputs['Detail'].default_value = 6
        uv = tree.nodes.new('ShaderNodeTexCoord')
        stroke = tree.nodes.new('ShaderNodeVectorMath')
        stroke.operation = 'MULTIPLY'
        stroke.inputs[1].default_value = (0.65, 1.7, 2.2)
        tree.links.new(uv.outputs['Object'], stroke.inputs[0])
        tree.links.new(stroke.outputs[0], tex.inputs['Vector'])
        ramp = tree.nodes.new('ShaderNodeValToRGB')
        base = rgb(color)[:3]
        dark, highlight = ramp.color_ramp.elements
        dark.position, highlight.position = .24, .76
        dark.color = tuple(c * k for c, k in zip(base, (.32, .34, .41))) + (1,)
        highlight.color = tuple(min(1, c * k) for c, k in zip(base, (1.49, 1.46, 1.38))) + (1,)
        tree.links.new(tex.outputs['Fac'], ramp.inputs[0])
        tree.links.new(ramp.outputs[0], p.inputs['Base Color'])
        remap = tree.nodes.new('ShaderNodeMapRange')
        remap.inputs['To Min'].default_value = rough * 0.24
        remap.inputs['To Max'].default_value = min(1, rough * 1.95)
        tree.links.new(tex.outputs[0], remap.inputs['Value'])
        tree.links.new(remap.outputs[0], p.inputs['Roughness'])
        bump = tree.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value = min(0.033, 0.061 / texture)
        bump.inputs['Strength'].default_value = 0.50
        tree.links.new(tex.outputs[0], bump.inputs['Height'])
        tree.links.new(bump.outputs[0], p.inputs['Normal'])
    mats[name] = m
    return m


# Batch disjoint parts by finish. Large city and leaf arrays become a few BVHs.
def mesh(material, verts, faces, radius=0, smooth=False):
    vs, fs = groups.setdefault((material, radius, smooth), ([], []))
    offset = len(vs)
    vs.extend(verts)
    fs.extend(tuple(offset + j for j in f) for f in faces)


def flush():
    for (material, radius, smooth), (verts, faces) in groups.items():
        data = bpy.data.meshes.new(material.name)
        data.from_pydata(verts, [], faces)
        obj = bpy.data.objects.new(material.name, data)
        bpy.context.collection.objects.link(obj)
        data.materials.append(material)
        if smooth:
            data.polygons.foreach_set('use_smooth', [True] * len(faces))
        if radius:
            bevel = obj.modifiers.new('Rolled edges', 'BEVEL')
            bevel.width = radius
            bevel.segments = 3
            obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    groups.clear()


def box(x, y, z, w, d, h, m, r=0, yaw=0):
    c, s = cos(yaw), sin(yaw)
    ring = [
        (x + a * w * c / 2 - b * d * s / 2, y + a * w * s / 2 + b * d * c / 2)
        for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    mesh(
        m,
        [(a, b, z + v * h / 2) for v in [-1, 1] for a, b in ring],
        [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)],
        r,
    )


def rod(a, b, ra, rb, m, sides=10):
    a, b = Vector(a), Vector(b)
    axis = (b - a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    rim = [u * cos(TAU * i / sides) + v * sin(TAU * i / sides) for i in range(sides)]
    verts = [p + r * rad for p, rad in [(a, ra), (b, rb)] for r in rim]
    faces = [(i, (i + 1) % sides, (i + 1) % sides + sides, i + sides) for i in range(sides)]
    mesh(m, verts, faces + [tuple(reversed(range(sides))), tuple(range(sides, 2 * sides))], smooth=True)


def tube(points, radius, m):
    curve = bpy.data.curves.new(m.name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for p, xyz in zip(spline.points, points):
        p.co = (*xyz, 1)
    obj = bpy.data.objects.new(m.name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(m)


def ell(x, y, z, rx, ry, rz, m, seg=16, rings=8):
    points = [
        (
            x + rx * cos(TAU * j / seg) * sin(pi * i / rings),
            y + ry * sin(TAU * j / seg) * sin(pi * i / rings),
            z + rz * cos(pi * i / rings),
        )
        for i in range(rings + 1)
        for j in range(seg)
    ]
    mesh(
        m,
        points,
        [
            (i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg)
            for i in range(rings)
            for j in range(seg)
        ],
        smooth=True,
    )


def textsign(word, x, y, z, size, m, chinese=False):
    c = bpy.data.curves.new(word, 'FONT')
    c.body, c.size, c.align_x = word, size, 'CENTER'
    if chinese:
        path = Path('/System/Library/Fonts/Hiragino Sans GB.ttc')
        if path.exists():
            c.font = bpy.data.fonts.load(str(path), check_existing=True)
    obj = bpy.data.objects.new(word, c)
    bpy.context.collection.objects.link(obj)
    obj.location = (x, y, z)
    obj.rotation_euler.x = pi / 2
    c.materials.append(m)
    return obj


def light(pos, aim, power, color, size=1, kind='AREA'):
    l = bpy.data.lights.new(kind, kind)
    obj = bpy.data.objects.new(kind, l)
    bpy.context.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    l.energy, l.color = power, rgb(color)[:3]
    if kind == 'AREA':
        # Warm practicals get a shorter spectral tail. Saturated signal lamps keep their hue.
        r, g, b = l.color
        if r > g > b and g > 0.18:
            l.energy *= 1.32
            l.color = (r, g * .87, b * .71)
        l.shape, l.size = 'DISK', size
    elif kind == 'SUN':
        l.angle = size


def camera(pos, aim, lens=34, focus=None):
    c = bpy.data.cameras.new('Location camera')
    obj = bpy.data.objects.new('Location camera', c)
    bpy.context.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = (Vector(aim) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = obj
    c.lens, c.clip_end, c.clip_start = lens, 1400, 0.035
    c.dof.use_dof = True
    c.dof.focus_distance = focus or (Vector(aim) - Vector(pos)).length
    c.dof.aperture_fstop, c.dof.aperture_blades = 5.6, 7


# Horizon, upper sky, broken cloud, sun elevation, surface illumination.
SKIES = {
    'day': ('eac28c', '244254', '56717a', 38, 2.7, 'ffd48d'),
    'gold': ('f4a940', '244254', 'a47146', 14, 3.4, 'ffae52'),
    'rain': ('947958', '14263b', '244254', 21, 0.32, 'f4a940'),
    'dusk': ('e88b28', '14263b', '1b3a4b', 4, 0.53, 'f4a940'),
    'sunset': ('ffae52', '14263b', '664541', 3, 1.25, 'e88b28'),
    'night': ('344a55', '0d1b2a', '1b3a4b', -12, 0.20, 'f4a940'),
}


def atmosphere(mode):
    horizon, top, cloud, alt, power, suncolor = SKIES[mode]
    world = bpy.data.worlds.new('California light')
    bpy.context.scene.world = world
    world.use_nodes = True
    tree = world.node_tree

    def node(kind):
        return tree.nodes.new(kind)

    def link(out, target):
        tree.links.new(out, target)

    nish = node('ShaderNodeTexSky')
    nish.sky_type = 'NISHITA'
    nish.sun_elevation = math.radians(max(1, alt))
    nish.sun_rotation = 2.14
    nish.sun_disc = False
    physical = tree.nodes.get('Background')
    link(nish.outputs[0], physical.inputs[0])
    physical.inputs[1].default_value = {'night': 0.004, 'dusk': 0.048, 'sunset': 0.095, 'rain': 0.060}.get(
        mode, 0.105
    )
    # Project a turbulent cloud layer onto the sky dome; perspective compresses it at the horizon.
    direction = node('ShaderNodeTexCoord').outputs['Generated']
    sep = node('ShaderNodeSeparateXYZ')
    link(direction, sep.inputs[0])
    ramp = node('ShaderNodeValToRGB')
    for el, pos, col in zip(ramp.color_ramp.elements, [0.002, 0.43], [horizon, top]):
        el.position, el.color = pos, rgb(col)
    link(sep.outputs['Z'], ramp.inputs[0])
    denom = node('ShaderNodeMath')
    denom.operation = 'MAXIMUM'
    link(sep.outputs['Z'], denom.inputs[0])
    denom.inputs[1].default_value = 0.018
    inverse = node('ShaderNodeMath')
    inverse.operation = 'DIVIDE'
    inverse.inputs[0].default_value = 1
    link(denom.outputs[0], inverse.inputs[1])
    proj = node('ShaderNodeVectorMath')
    proj.operation = 'SCALE'
    link(direction, proj.inputs[0])
    link(inverse.outputs[0], proj.inputs['Scale'])
    stretch = node('ShaderNodeVectorMath')
    stretch.operation = 'MULTIPLY'
    link(proj.outputs[0], stretch.inputs[0])
    stretch.inputs[1].default_value = (0.8, 1.35, 1)
    tex = node('ShaderNodeTexNoise')
    link(stretch.outputs[0], tex.inputs['Vector'])
    tex.inputs['Scale'].default_value = 0.8
    tex.inputs['Detail'].default_value = 5
    tex.inputs['Distortion'].default_value = 0.45
    clouds = node('ShaderNodeValToRGB')
    start, end = (0.27, 0.67) if mode in ('rain', 'dusk', 'sunset') else (0.49, 0.76)
    for e, p in zip(clouds.color_ramp.elements, [start, end]):
        e.position = p
    link(tex.outputs[0], clouds.inputs[0])
    mix = node('ShaderNodeMixRGB')
    link(clouds.outputs[0], mix.inputs[0])
    link(ramp.outputs[0], mix.inputs[1])
    mix.inputs[2].default_value = rgb(cloud)
    sky = node('ShaderNodeBackground')
    link(mix.outputs[0], sky.inputs[0])
    sky.inputs[1].default_value = 1.15
    shader = node('ShaderNodeMixShader')
    lp = node('ShaderNodeLightPath')
    link(lp.outputs['Is Camera Ray'], shader.inputs[0])
    link(physical.outputs[0], shader.inputs[1])
    link(sky.outputs[0], shader.inputs[2])
    link(shader.outputs[0], tree.nodes.get('World Output').inputs[0])
    light(
        (-25, -12 if mode in ('day', 'rain', 'night') else 20, max(5, alt)),
        (0, 0, 0),
        power * 1.5,
        suncolor,
        0.12 if mode == 'rain' else 0.026,
        'SUN',
    )


def fog(y, depth, density, color):
    vol = bpy.data.materials.new('Distance mist')
    vol.use_nodes = True
    t = vol.node_tree
    t.nodes.remove(t.nodes.get('Principled BSDF'))
    v = t.nodes.new('ShaderNodeVolumeScatter')
    v.inputs['Color'].default_value = rgb(color)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = 0.38
    t.links.new(v.outputs[0], t.nodes.get('Material Output').inputs['Volume'])
    box(0, y, 35, 1100, depth, 100, vol)


def palette(mode):
    global iron, alloy, trunk, leaf, glass, road, cement, lamps, roofs, walls, lines
    iron = mat('Painted iron', '2c3a45', 0.38, 0.63, texture=13)
    alloy = mat('Brushed aluminium', 'aab0ad', 0.30, 0.77, texture=22)
    trunk = mat('Striated bark', '716149', 0.85, texture=9)
    leaf = [
        mat('Foliage ' + c, c, 0.7, texture=2.7) for c in ['293d35', '40523c', '536348', '697753', '31463f']
    ]
    glass = mat('Reflective glazing', '5e7881', 0.16, 0.72)
    road = mat(
        'Bituminous asphalt', '384650', 0.21 if mode in ('rain', 'dusk', 'night') else 0.74, 0.13, texture=2.4
    )
    cement = mat('Weathered cement', '9d917a', 0.51, 0.02, texture=6)
    lamps = [
        mat('Window ' + c, c, 0.27, 0.18, g)
        for c, g in [('f4a940', 4.6), ('ffc88b', 3.2), ('b8d7e6', 2.5), ('91a5aa', 0.44), ('53646b', 0.09)]
    ]
    roofs = [mat('Roof ' + c, c, texture=4) for c in ['805b4c', '9a6852', '68696b', '554f50', '868486']]
    walls = [mat('Stucco ' + c, c, texture=8) for c in ['cbb69a', '9c9e90', 'dfc499', 'a9a7a1', 'cdbb96']]
    lines = mat('Weathered paint', 'c3c5b9', 0.55, texture=9)


def mountain(xstart, xend, y, zbase, height, depth, material, seed):
    nx, ny = 156, 17
    verts = []
    for j in range(ny):
        u = j / (ny - 1)
        for i in range(nx):
            x = xstart + (xend - xstart) * i / (nx - 1)
            yv = y + u * depth
            n = noise.fractal(Vector((x * 0.014, yv * 0.021, seed)), 0.85, 2.1, 5)
            crest = 0.48 + 0.22 * cos(x * 0.024 + seed) + 0.12 * sin(x * 0.055 + 0.8) + n * 0.36
            z = zbase + height * (max(0, sin(pi * u)) ** 0.65) * crest
            verts.append((x, yv, z))
    mesh(
        material,
        verts,
        [
            (j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i)
            for j in range(ny - 1)
            for i in range(nx - 1)
        ],
        smooth=True,
    )


def textured(name, atlas, strength=None, alpha=False, metallic=0):
    if name in mats:
        return mats[name]
    m = mat(name, 'ffffff', 0.38, metallic)
    tree = m.node_tree
    tex = tree.nodes.new('ShaderNodeTexImage')
    tex.extension = 'EXTEND'
    tex.image = bpy.data.images.load(
        str(Path(__file__).with_name('blender-ch1-materials') / (atlas if '.' in atlas else atlas + '.webp')),
        check_existing=True,
    )
    p = tree.nodes.get('Principled BSDF')
    if strength is None:
        tree.links.new(tex.outputs[0], p.inputs['Base Color'])
    else:
        emit = tree.nodes.new('ShaderNodeEmission')
        tree.links.new(tex.outputs[0], emit.inputs[0])
        emit.inputs[1].default_value = strength
        tree.links.new(emit.outputs[0], tree.nodes.get('Material Output').inputs[0])
    if alpha:
        tree.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
        p.inputs['Roughness'].default_value = 0.86
        p.inputs['Specular IOR Level'].default_value = 0.15
    return m


def uv_mesh(name, verts, faces, uvs, material):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.materials.append(material)
    uv = data.uv_layers.new()
    uv.data.foreach_set('uv', [v for poly in faces for idx in poly for v in uvs[idx]])
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return obj


def front_photo(name, atlas, x, y, z, w, h, rect, strength=None):
    u0, v0, u1, v1 = rect
    return uv_mesh(
        name,
        [(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z + h), (x - w / 2, y, z + h)],
        [(0, 1, 2, 3)],
        [(u0, v0), (u1, v0), (u1, v1), (u0, v1)],
        textured(name, atlas, strength),
    )


def scenery(atlas, index, strength=1.0, vertical_range=None):
    # A camera-projected sweep: clouds at infinity, distant city on a receding ground plane.
    # The streets, street furniture, plants and buildings nearest the camera occlude the sweep.
    scene = bpy.context.scene
    cam = scene.camera
    bpy.context.view_layer.update()
    frame = cam.data.view_frame(scene=scene)
    xx = max(p.x / abs(p.z) for p in frame)
    yy = max(p.y / abs(p.z) for p in frame)
    verts, uvs, faces = [], [], []
    intervals = {
        'sgv': [(0.674, 0.995), (0.333, 0.662), (0.004, 0.318)],
        'bay': [(0.507, 0.996), (0.004, 0.494)],
        'basin': [(0.002, 0.998)],
    }
    v0, v1 = vertical_range or intervals.get(atlas, [(0.002, 0.998)])[index]
    u0, u1 = (0.30, 0.97) if atlas == 'sgv' else (0.03, 0.97)
    nx, ny = 64, 32
    for j in range(ny + 1):
        v = j / ny
        depth = 49 + 510 * min(1, v / 0.56) ** 2
        for i in range(nx + 1):
            u = i / nx
            verts.append(
                cam.matrix_world @ Vector(((2 * u - 1) * xx * depth, (2 * v - 1) * yy * depth, -depth))
            )
            uvs.append((u0 + (u1 - u0) * u, v0 + (v1 - v0) * v))
            k = j * (nx + 1) + i
            if i and j:
                faces.append((k - nx - 2, k - nx - 1, k, k - 1))
    material = textured('Projection ' + atlas, atlas, strength)
    # Window projection remains linear in screen space even between different depths.
    tree = material.node_tree
    fit = tree.nodes.new('ShaderNodeVectorMath')
    fit.operation = 'MULTIPLY_ADD'
    tree.links.new(tree.nodes.new('ShaderNodeTexCoord').outputs['Window'], fit.inputs[0])
    fit.inputs[1].default_value = (u1 - u0, v1 - v0, 1)
    fit.inputs[2].default_value = (u0, v0, 0)
    tree.links.new(fit.outputs[0], next(n for n in tree.nodes if n.type == 'TEX_IMAGE').inputs['Vector'])
    obj = uv_mesh(atlas + ' distant valley', verts, faces, uvs, material)
    obj.visible_shadow = obj.visible_diffuse = obj.visible_glossy = obj.visible_transmission = False


def foliage(x, y, bottom, width, height, kind, mirror=False):
    # Per-species UV outlines exclude neighboring branches in the packed alpha plate.
    outlines = {
        'palm': [
            (0.001, 0.195),
            (0.306, 0.195),
            (0.342, 0.32),
            (0.345, 0.48),
            (0.36, 0.63),
            (0.36, 0.86),
            (0.001, 0.86),
        ],
        'fir': [
            (0.34, 0.001),
            (0.634, 0.001),
            (0.634, 0.51),
            (0.62, 0.75),
            (0.60, 0.999),
            (0.435, 0.999),
            (0.366, 0.67),
            (0.358, 0.46),
            (0.34, 0.30),
        ],
        'eucalyptus': [
            (0.646, 0.001),
            (0.999, 0.001),
            (0.999, 0.999),
            (0.649, 0.999),
            (0.627, 0.70),
            (0.624, 0.48),
            (0.647, 0.29),
        ],
    }
    uv = outlines[kind]
    cam = bpy.context.scene.camera.location
    facing = Vector((cam.x - x, cam.y - y, 0)).normalized()
    right = Vector((-facing.y, facing.x, 0))
    lo, hi = min(u for u, v in uv), max(u for u, v in uv)
    low, high = min(v for u, v in uv), max(v for u, v in uv)
    verts = []
    for u, v in uv:
        across = (u - lo) / (hi - lo) - 0.5
        pos = Vector((x, y, bottom)) + right * width * across * (-1 if mirror else 1)
        pos.z += height * (v - low) / (high - low)
        verts.append(pos)
    uv_mesh(kind, verts, [tuple(range(len(verts)))], uv, textured('Botanical sprays', 'leaves', alpha=True))


def palm(x, y, h, lean=0.05):
    def stem(t):
        return (x + lean * h * t * t, y + 0.018 * h * sin(pi * t), h * t)

    for i in range(46):
        t = i / 46
        rad = h * (0.0135 - 0.0068 * t + 0.010 * math.exp(-18 * t))
        rod(stem(t), stem(t + 1 / 46), rad * 1.027, rad * 0.96, trunk, 14)
        if i % 2 == 0:
            rod(stem(t + 0.002), stem(t + 0.006), rad * 1.06, rad, roofs[1], 14)
    # Woody petioles carry bowed, split fans on the photographic crown's near side.
    crown = Vector(stem(0.985))
    for i in range(17):
        a = rng.uniform(0, TAU)
        reach = h * rng.uniform(0.042, 0.101)
        edge = crown + Vector((cos(a) * reach, sin(a) * reach, h * rng.uniform(-0.055, 0.063)))
        rod(crown, edge, h * 0.0017, h * 0.0007, leaf[i % 5], 5)
    foliage(*stem(0.84)[:2], h * 0.84, h * 0.34, h * 0.35, 'palm', mirror=x < 0)


def tree(x, y, h, kind='eucalyptus'):
    fir = kind == 'fir'
    top = h * (0.86 if fir else 0.76)
    rod((x, y, 0), (x + 0.012 * h, y, top), h * 0.020, h * 0.006, trunk, 12)
    for i in range(23):
        t = 0.32 + 0.58 * i / 23
        a = i * 2.3999
        radius = (0.21 * (1 - t) if fir else 0.14) * h
        fork = (x + radius * cos(a), y + radius * sin(a), t * h + 0.083 * h)
        rod((x, y, t * h), fork, h * 0.0052, h * 0.0014, trunk, 6)
    foliage(x, y - 0.04, 0, h * (0.49 if fir else 0.66), h, kind, mirror=x > 0)


def wires(x, y, h, span=32):
    rod((x, y, 0), (x, y, h), 0.14, 0.094, trunk)
    box(x, y, h - 0.42, 2.1, 0.13, 0.16, trunk)
    for dx in [-0.9, 0, 0.9]:
        rod((x + dx, y, h - 0.38), (x + dx, y, h), 0.062, 0.08, glass)
        tube(
            [(x + dx + span * t / 20, y + 2 * t / 20, h - 0.88 * sin(pi * t / 20)) for t in range(21)],
            0.019,
            iron,
        )


def facade(x, y, w, d, h, floors, m, bright, detailed=False):
    box(x, y, h / 2, w, d, h, m, 0.025)
    box(x, y, h + 0.075, w + 0.22, d + 0.19, 0.15, roofs[2], 0.035)
    yfront = y - d / 2
    cols = max(2, int(w / 1.84))
    for floor in range(floors):
        for col in range(cols):
            xx = x - w / 2 + (col + 0.5) * w / cols
            z = (floor + 0.53) * h / floors
            ww, hh = min(1.24, w / cols * 0.67), min(1.19, h / floors * 0.44)
            lit = rng.random() < bright
            pane = (
                mat(
                    'Room ' + str(col % 4),
                    ['a08364', 'af9475', '899a99', 'a17a54'][col % 4],
                    0.27,
                    0.22,
                    0.32,
                    texture=7,
                )
                if lit
                else glass
            )
            box(xx, yfront - 0.021, z, ww + 0.12, 0.088, hh + 0.12, iron, 0.019)
            box(xx, yfront - 0.078, z, ww, 0.04, hh, pane)
            box(xx, yfront - 0.107, z, 0.034, 0.03, hh, alloy)
            box(xx, yfront - 0.11, z + 0.12 * hh, ww, 0.026, 0.031, alloy)
            for slat in range(rng.randrange(2, 8)):
                box(xx, yfront - 0.118, z + hh * 0.45 - slat * 0.075, ww - 0.03, 0.019, 0.033, roofs[2])
            box(xx, yfront - 0.091, z - hh / 2 - 0.07, ww + 0.23, 0.19, 0.078, cement, 0.012)
    if detailed:
        for side in [-1, 1]:
            tube(
                [
                    (x + side * w * 0.47, yfront - 0.08, h - 0.07),
                    (x + side * w * 0.47, yfront - 0.15, 0.21),
                    (x + side * w * 0.47, yfront - 0.30, 0.11),
                ],
                0.033,
                alloy,
            )
        for k in range(3):
            box(x + (k - 1) * w * 0.27, y, h + 0.26, 0.62, 0.63, 0.31, alloy, 0.04)


def house(x, y, w, d, h, night):
    facade(x, y, w, d, h, 1 if h < 4 else 2, rng.choice(walls), 0.23 if night else 0.055, True)
    z = h + 0.16
    verts = [
        (x + a * (w + 0.62) / 2, y + b * (d + 0.64) / 2, z) for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ] + [(x - w * 0.25, y, z + 0.96), (x + w * 0.25, y, z + 0.96)]
    roof = rng.choice(roofs)
    mesh(roof, verts, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)])
    for a, b in [(0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (0, 4), (3, 4), (1, 5), (2, 5)]:
        rod(verts[a], verts[b], 0.039, 0.039, roof, 8)
    for i in range(1, 14):
        t = i / 14
        a = Vector(verts[0]).lerp(Vector(verts[4]), t)
        b = Vector(verts[1]).lerp(Vector(verts[5]), t)
        rod(a, b, 0.012, 0.012, roof, 6)
    box(x + w * 0.23, y + 0.62, h + 0.83, 0.41, 0.52, 1.29, roofs[0], 0.02)
    box(x + w * 0.23, y + 0.62, h + 1.49, 0.49, 0.62, 0.09, cement)
    rod((x - 0.44, y - 0.4, h + 0.56), (x - 0.44, y - 0.4, h + 1.56), 0.052, 0.053, alloy)


def railing(x1, y1, x2, y2, z):
    a, b = Vector((x1, y1, z)), Vector((x2, y2, z))
    rod(a, b, 0.048, 0.048, iron, 16)
    for i in range(18):
        p = a.lerp(b, i / 17)
        thick = 0.027 if i % 4 == 0 else 0.015
        rod(p - Vector((0, 0, 1.08)), p, thick, thick, iron, 8)
    rod(a - Vector((0, 0, 0.67)), b - Vector((0, 0, 0.67)), 0.023, 0.023, iron)


def highway(bay, height=0):
    def center(t):
        if bay:
            return Vector((-65 + t * 145, 35 + 8 * sin(t * 5) + t * 15, height))
        return Vector((-8 + 49 * t + 9 * sin(t * 7), 4 + 158 * t, height))

    points = [center(i / 100) for i in range(101)]
    half = 1.5 if bay else 2.8
    for i, (a, b) in enumerate(zip(points, points[1:])):
        delta = (b - a).normalized()
        normal = Vector((-delta.y, delta.x, 0))
        mesh(road, [a - normal * half, b - normal * half, b + normal * half, a + normal * half], [(0, 1, 2, 3)])
        for sign in [-1, 1]:
            rod(a + normal * half * sign, b + normal * half * sign, 0.049, 0.049, cement, 6)
            if i % 3:
                p = a + normal * sign * 0.72 + Vector((0, 0, 0.05))
                q = p + delta * rng.uniform(0.17, 0.64)
                rod(p, q, 0.039, 0.038, lamps[2] if sign == -1 else mat('Tail lamps', 'ee5936', glow=3), 6)


def balcony(mode, bay=False, pass_view=False):
    if pass_view:
        return tejon_pass()
    night = mode == 'night'
    camera((-5, -6, 9.1), (-1, 78, 10.7), 35, 38)
    scenery(
        'bay' if bay else 'sgv',
        ({'dusk': 0, 'night': 1} if bay else {'day': 0, 'sunset': 1, 'night': 2})[mode],
        1.28 if mode in ('day', 'sunset') else 0.93,
    )
    box(0, 29, -0.25, 80, 69, 0.48, road)
    for x, y, w, d, h in [
        (-10, 14, 6.3, 4.5, 3.3),
        (4, 21, 5.5, 5.3, 3.4),
        (-2, 27, 6.6, 4.9, 3.1),
        (13, 25, 4.6, 5.1, 3.9),
        (-17, 23, 6.2, 4.6, 4.3),
        (-11, 36, 5.8, 6.1, 4.0),
    ]:
        house(x, y - 3.8, w, d, h * 0.84, night)
    if bay:
        for x, y, h, k in [
            (-12, 18, 10.7, 'fir'),
            (10, 34, 11, 'fir'),
            (-16, 27, 13.8, 'eucalyptus'),
            (5, 24, 7.2, 'eucalyptus'),
            (-7, 29, 6.1, 'fir'),
        ]:
            tree(x, y, h, k)
        for i in range(3):
            wires(-23 + 21 * i, 29 + 2 * i, 7.8 - 0.15 * i, 21)
        highway(True, 1.32)
    else:
        for x, y, h, s in [
            (-11.7, 13, 12.6, -0.033),
            (-12.7, 17.5, 11.3, 0.018),
            (6.4, 18, 13.5, -0.06),
            (9.5, 29, 11.4, 0.023),
            (-1.5, 35, 8.2, 0.033),
            (3, 39, 10, -0.05),
        ]:
            palm(x, y, h, s)
        for x, y, h in [(-8, 23, 6.1), (3.1, 17, 6.6), (13, 19, 8), (-14, 28, 7.2)]:
            tree(x, y, h)
        for i in range(3):
            wires(-16 + 19 * i, 23 + 2 * i, 7.4 + 0.17 * i, 19)
        streetlamp(1.4, 29, 4.2)
    railing(-7.9, 0.2, -5.1, -2.38, 8.17)
    if bay and night:
        for i in range(4):
            box(-7.11, -0.96, 10.08 + i * 0.18, 0.65, 0.12, 0.035, iron, 0.008, -0.3)
    elif not bay:
        p = (-5.36, -2.14)
        box(*p, 8.14, 0.37, 0.19, 0.035, iron, 0.01, -0.72)
        can = mat('Lime soda', '739e8b', 0.32, 0.64, texture=41)
        rod((*p, 8.16), (*p, 8.29), 0.042, 0.042, can, 24)
        rod((*p, 8.29), (*p, 8.295), 0.042, 0.042, alloy, 24)
        tube([(-6.6, -2.3, 7.67), (-6.30, -1.8, 8.0), (-5.98, -1.5, 8.04)], 0.030, trunk)
    fog(25, 27, 0.0014 if night else 0.0018, 'c7c4c1')


def tejon_pass():
    camera((-12, -11, 24), (2, 86, 11), 29, 54)
    scenery('basin', 0, 1.33)
    soil = mat('Sunburnt chaparral', '8b724f', 0.84, texture=0.36)

    def center(y):
        return -4 + 6.3 * sin(y * 0.065 + 0.6) + 0.115 * y

    def elevation(y):
        return 14 * math.exp(-(y + 4) / 49) + 0.7

    verts, faces = [], []
    for j in range(102):
        y = -18 + 1.75 * j
        for i in range(73):
            lateral = (i - 36) * 1.9
            shoulder = max(0, abs(lateral) - 7.1)
            n = noise.fractal(Vector((lateral * 0.091, y * 0.061, 3.1)), 0.89, 2.1, 4)
            z = elevation(y) - 0.25 - 0.18 * shoulder + min(shoulder * 0.14, 2.7) * n
            verts.append((center(y) + lateral, y, z))
            k = j * 73 + i
            if j and i:
                faces.append((k - 74, k - 73, k, k - 1))
    mesh(soil, verts, faces, smooth=True)
    for j in range(145):
        y = -17 + j * 1.22
        for side in [-1, 1]:
            strip = [
                (center(v) + side * x, v, elevation(v) + 0.02)
                for v, x in [(y, 0.43), (y, 6.48), (y + 1.22, 6.48), (y + 1.22, 0.43)]
            ]
            if side < 0:
                strip.reverse()
            mesh(road, strip, [(0, 1, 2, 3)])
            for dx in [0.53, 3.42, 6.38]:
                if dx == 3.42 and j % 7 > 2:
                    continue
                a = (center(y) + side * dx, y, elevation(y) + 0.043)
                b = (center(y + 1.22) + side * dx, y + 1.22, elevation(y + 1.22) + 0.043)
                rod(a, b, 0.048, 0.048, lines, 6)
            for dx in [0.28, 6.75]:
                rod(
                    (center(y) + side * dx, y, elevation(y) + 0.45),
                    (center(y + 1.22) + side * dx, y + 1.22, elevation(y + 1.22) + 0.45),
                    0.081,
                    0.081,
                    alloy,
                    8,
                )
                if j % 4 == 0:
                    box(center(y) + side * dx, y, elevation(y) + 0.19, 0.10, 0.12, 0.60, iron)
    for y, lane in [(13, -2.0), (28, 1.9), (43, 4.8), (50, -5.1), (72, 1.9), (89, -1.9), (117, 5.1)]:
        yaw = -math.degrees(math.atan(0.4095 * cos(y * 0.065 + 0.6) + 0.115)) + (180 if lane < 0 else 0)
        sedan(center(y) + lane, y, yaw, rng.choice([alloy, glass, roofs[0]]), elevation(y) + 0.04)
    for i in range(650):
        y = rng.uniform(-5, 125)
        dx = rng.choice([-1, 1]) * rng.uniform(7.1, 39)
        x = center(y) + dx
        z = elevation(y) - 0.25 - 0.18 * (abs(dx) - 7.1)
        for k in range(6):
            a = rng.uniform(0, TAU)
            rod(
                (x, y, z),
                (x + 0.23 * cos(a), y + 0.23 * sin(a), z + rng.uniform(0.12, 0.63)),
                0.021,
                0.008,
                rng.choice(leaf),
                5,
            )
    fog(71, 60, 0.0026, 'f4d6a5')


def smooth_panel(name, verts, faces, materials, material_indices=None, creased=()):
    """Two Catmull-Clark passes, retaining specified stamped panel lines."""
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    for m in materials:
        data.materials.append(m)
    if material_indices:
        data.polygons.foreach_set('material_index', material_indices)
    data.polygons.foreach_set('use_smooth', [True] * len(faces))
    if creased:
        crease = data.attributes.new('crease_edge', 'FLOAT', 'EDGE')
        for edge in data.edges:
            if tuple(sorted(edge.vertices)) in creased:
                crease.data[edge.index].value = 0.46
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    modifier = obj.modifiers.new('Stamped bodywork', 'SUBSURF')
    modifier.levels = modifier.render_levels = 2
    return obj


def coated(name, color, rough=0.22, metal=0.57):
    material = mat(name, color, rough, metal)
    bsdf = material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Coat Weight'].default_value = 1
    bsdf.inputs['Coat Roughness'].default_value = 0.065
    return material


def sedan(x, y, angle, paint, ground=0):
    """A continuous pressed body with real wheel openings and a glazed passenger cell."""
    a = math.radians(angle)

    def p(dx, dy, z):
        return (x + dx * cos(a) - dy * sin(a), y + dx * sin(a) + dy * cos(a), z + ground)

    # A separate finish keeps the wet coat local to cars when the caller reuses a street material.
    coat_name = paint.name + ' automotive clearcoat'
    if coat_name not in mats:
        mats[coat_name] = paint.copy()
        mats[coat_name].name = coat_name
    paint = mats[coat_name]
    shader = paint.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Coat Weight'].default_value = 1
    shader.inputs['Coat Roughness'].default_value = 0.065
    tire = mat('Silica tread rubber', '22252a', 0.62, texture=92)
    gasket = mat('Automotive rubber seal', '1a1d22', 0.46)
    windshield = mat('Solar control laminated glass', '738b91', 0.077, 0.08)
    gl = windshield.node_tree.nodes.get('Principled BSDF')
    gl.inputs['Transmission Weight'].default_value = 0.86
    gl.inputs['IOR'].default_value = 1.47
    gl.inputs['Coat Weight'].default_value = 0.52
    wheels = [-1.39, 1.33]
    stations = [
        (-2.30, 0.64, 0.62),
        (-2.25, 0.77, 0.665),
        (-2.12, 0.86, 0.710),
        (-1.84, 0.918, 0.789),
        (-1.41, 0.94, 0.84),
        (-0.98, 0.925, 0.858),
        (-0.50, 0.90, 0.88),
        (0.36, 0.90, 0.916),
        (1.03, 0.915, 0.922),
        (1.38, 0.94, 0.914),
        (1.75, 0.916, 0.868),
        (2.07, 0.862, 0.818),
        (2.23, 0.78, 0.755),
        (2.27, 0.68, 0.701),
    ]

    def profile(d):
        for (y0, w0, h0), (y1, w1, h1) in zip(stations, stations[1:]):
            if d <= y1:
                t = (d - y0) / (y1 - y0)
                return w0 + t * (w1 - w0), h0 + t * (h1 - h0)
        return stations[-1][1:]

    samples = sorted(
        {v[0] for v in stations}
        | {round(wheel + 0.395 * cos(i * pi / 14), 5) for wheel in wheels for i in range(15)}
    )
    verts, faces, creases = [], [], set()
    for d in samples:
        w, h = profile(d)
        distance = min(abs(d - wheel) for wheel in wheels)
        arch = 0.309 + math.sqrt(max(0, 0.395**2 - distance**2)) if distance <= 0.3951 else 0.246
        # The underside retreats inside the tire. The visible rocker rises over each wheel.
        side = [
            (0.65, 0.235),
            (0.71, arch - 0.025),
            (0.97, arch),
            (1.002, arch + 0.026),
            (1.007, max(arch + 0.045, h - 0.123)),
            (0.987, h - 0.062),
            (0.949, h - 0.022),
            (0.83, h + 0.006),
            (0.47, h + 0.017),
        ]
        section = [(dx * w, z) for dx, z in side] + [(-dx * w, z) for dx, z in reversed(side)]
        verts.extend(p(dx, d, z) for dx, z in section)
    n = len(section)
    for j in range(len(samples) - 1):
        for i in range(n):
            aa, bb = j * n + i, (j + 1) * n + i
            faces.append((aa, bb, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n))
            if i in (2, 5, n - 3, n - 6):
                creases.add((aa, bb))
    faces.extend([tuple(range(n)), tuple(reversed(range(len(verts) - n, len(verts))))])
    smooth_panel('Pressed fenders and sculpted bonnet', verts, faces, [paint], creased=creases)

    # Windshield, side glass, painted roof and curved backlight share a single subdivided skin.
    cell = [
        (-1.08, 0.804, 0.851, 0.874),
        (-1.02, 0.806, 0.853, 0.892),
        (-0.80, 0.796, 0.859, 1.075),
        (-0.48, 0.741, 0.865, 1.378),
        (-0.34, 0.720, 0.871, 1.435),
        (-0.23, 0.713, 0.875, 1.459),
        (0.33, 0.713, 0.892, 1.473),
        (0.50, 0.724, 0.899, 1.451),
        (0.70, 0.764, 0.899, 1.356),
        (1.02, 0.804, 0.895, 1.087),
        (1.27, 0.811, 0.889, 0.951),
        (1.32, 0.799, 0.887, 0.918),
    ]
    verts, faces, indices = [], [], []
    for d, w, b, h in cell:
        ring = [
            (w, b),
            (0.98 * w, b + 0.043),
            (0.87 * w, h - 0.060),
            (0.80 * w, h - 0.011),
            (0.50 * w, h + 0.008),
            (0, h + 0.016),
            (-0.50 * w, h + 0.008),
            (-0.80 * w, h - 0.011),
            (-0.87 * w, h - 0.060),
            (-0.98 * w, b + 0.043),
            (-w, b),
        ]
        verts.extend(p(dx, d, z) for dx, z in ring)
    n = len(ring)
    for j in range(len(cell) - 1):
        for i in range(n - 1):
            faces.append((j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1))
            indices.append(1 if 4 <= j <= 6 and 2 <= i <= 7 else 0)
    smooth_panel('Compound curved automotive glazing', verts, faces, [windshield, paint], indices)
    upholstery = mat('Anthracite seat leather', '292c2d', 0.7, texture=70)
    box(*p(0, -0.72, 0.905), 1.37, 0.33, 0.105, gasket, 0.047, a)
    for xx in [-0.375, 0.375]:
        for yy in [-0.20, 0.68]:
            ell(*p(xx, yy + 0.14, 1.053), 0.16, 0.113, 0.18, upholstery, 18, 10)
            ell(*p(xx, yy + 0.158, 1.226), 0.113, 0.077, 0.086, upholstery, 18, 10)
    for side in [-1, 1]:
        points = [p(side * w, d, b + 0.020) for d, w, b, h in cell]
        tube(points, 0.012, alloy)
        for d0, d1, z, r in [
            (-1.04, -0.36, 1.40, 0.026),
            (0.05, 0.07, 1.436, 0.038),
            (1.28, 0.56, 1.419, 0.032),
        ]:
            rod(
                p(side * 0.805, d0, 0.897), p(side * 0.611, d1, z), r, r * 0.86, paint if d0 != 0.05 else gasket
            )
        for yy in [-0.04, 0.91]:
            rod(p(side * 0.908, yy, 0.789), p(side * 0.914, yy + 0.133, 0.789), 0.012, 0.015, alloy)
            tube(
                [
                    p(side * 0.918, yy + 0.16, 0.856),
                    p(side * 0.921, yy + 0.13, 0.66),
                    p(side * 0.916, yy + 0.10, 0.36),
                ],
                0.004,
                gasket,
            )
        ell(*p(side * 0.957, -0.76, 1.00), 0.113, 0.135, 0.065, paint, 24, 12)
        for wheel in wheels:
            rod(p(side * 0.737, wheel, 0.332), p(side * 0.926, wheel, 0.332), 0.331, 0.331, tire, 48)
            rod(p(side * 0.924, wheel, 0.332), p(side * 0.935, wheel, 0.332), 0.229, 0.23, gasket, 40)
            tube(
                [
                    p(side * 0.938, wheel + 0.232 * cos(i * TAU / 48), 0.332 + 0.232 * sin(i * TAU / 48))
                    for i in range(49)
                ],
                0.012,
                alloy,
            )
            for k in range(10):
                phi = k * TAU / 10 + 0.07
                spoke = [
                    p(side * 0.943, wheel + rr * cos(phi + off), 0.332 + rr * sin(phi + off))
                    for rr, off in [(0.058, -0.16), (0.211, -0.046), (0.219, 0.055), (0.064, 0.20)]
                ]
                mesh(alloy, spoke, [(0, 1, 2, 3)])
            rod(p(side * 0.932, wheel, 0.332), p(side * 0.95, wheel, 0.332), 0.074, 0.067, alloy, 24)
            # Body-colored rolled return follows the cut-out fender and casts a lip shadow.
            tube(
                [
                    p(
                        side * (profile(wheel + 0.389 * cos(i * pi / 24))[0] * 0.977),
                        wheel + 0.389 * cos(i * pi / 24),
                        0.312 + 0.389 * sin(i * pi / 24),
                    )
                    for i in range(25)
                ],
                0.012,
                paint,
            )
        # The headlamp cover follows the nose around the fender. Keep it outside
        # the lofted skin right through the turn, so the DRL is readable head-on.
        lamp = mat('Smoked headlamp lens', '25333d', 0.088, 0.63)
        front = [
            (0.345, -2.307, 0.603),
            (0.51, -2.320, 0.604),
            (0.689, -2.293, 0.629),
            (0.785, -2.258, 0.654),
            (0.837, -2.184, 0.679),
            (0.862, -2.12, 0.698),
        ]
        rear = [
            (0.148, 2.281, 0.634),
            (0.48, 2.290, 0.65),
            (0.675, 2.278, 0.663),
            (0.769, 2.241, 0.690),
            (0.850, 2.163, 0.722),
            (0.879, 2.075, 0.753),
        ]
        for points, depth, led in [
            (front, -1, mat('LED running strip', 'd6ebfa', 0.14, 0.12, 1.15)),
            (rear, 1, mat('Red LED diffuser', 'dd332f', 0.16, 0.15, 1.8)),
        ]:
            verts = [p(side * xx, dy, zz + dz) for xx, dy, zz in points for dz in [-0.046, 0.035]]
            mesh(lamp, verts, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(points) - 1)])
            tube([p(side * xx, dy + depth * 0.006, zz + 0.020) for xx, dy, zz in points], 0.009, led)
            for xx, dy, zz in points[1:3]:
                ell(*p(side * xx, dy + depth * 0.009, zz - 0.008), 0.026, 0.012, 0.012, led)
        tube(
            [
                p(side * u, d, z)
                for u, d, z in [
                    (0.68, -2.21, 0.675),
                    (0.65, -2.08, 0.729),
                    (0.54, -1.74, 0.816),
                    (0.56, -1.40, 0.865),
                    (0.645, -1.04, 0.874),
                ]
            ],
            0.0048,
            gasket,
        )
        tube(
            [p(side * 0.83, 2.13, 0.807), p(side * 0.73, 2.24, 0.759), p(side * 0.53, 2.28, 0.714)],
            0.005,
            gasket,
        )
    # Lower trapezoidal intake, a pair of corner scoops and a painted bumper lip.
    opening = [
        (-0.55, -2.310, 0.348),
        (-0.46, -2.321, 0.504),
        (-0.39, -2.322, 0.532),
        (0.39, -2.322, 0.532),
        (0.46, -2.321, 0.504),
        (0.55, -2.310, 0.348),
        (0.49, -2.310, 0.328),
        (-0.49, -2.310, 0.328),
    ]
    mesh(gasket, [p(*v) for v in opening], [tuple(range(len(opening)))])
    for i in range(5):
        h = 0.353 + i * 0.033
        w = 0.505 - i * 0.019
        tube([p(-w, -2.322, h), p(0, -2.331, h + 0.004), p(w, -2.322, h)], 0.005, iron)
    for side in [-1, 1]:
        mesh(
            gasket,
            [
                p(side * xx, dy, zz)
                for xx, dy, zz in [
                    (0.579, -2.311, 0.354),
                    (0.600, -2.311, 0.408),
                    (0.770, -2.262, 0.461),
                    (0.735, -2.273, 0.359),
                ]
            ],
            [(0, 1, 2, 3)],
        )
        tube(
            [p(side * 0.56, -2.302, 0.318), p(side * 0.70, -2.289, 0.319), p(side * 0.80, -2.236, 0.353)],
            0.010,
            paint,
        )
    box(*p(0, -2.339, 0.442), 0.312, 0.010, 0.126, mat('California porcelain plate', 'c2c5b5', 0.47), 0.006, a)
    box(*p(0, 2.284, 0.454), 0.318, 0.026, 0.132, mat('California porcelain plate', 'c2c5b5', 0.47), 0.008, a)


def streetlamp(x, y, h, warm=True):
    rod((x, y, 0), (x, y, h), 0.092, 0.059, iron)
    tube([(x, y, h), (x + 0.16, y, h + 0.15), (x + 0.54, y, h + 0.2), (x + 0.75, y, h + 0.16)], 0.043, iron)
    ell(x + 0.73, y, h + 0.10, 0.24, 0.16, 0.085, alloy)
    ell(x + 0.73, y, h + 0.045, 0.19, 0.12, 0.041, lamps[0 if warm else 2])
    light((x + 0.73, y, h), (x + 0.74, y, 0), 130 if warm else 240, 'ffc77b' if warm else 'd9e9ff', 0.44)


def wet_road():
    # Rain collects in aggregate depressions; the same mask drives roughness and water clearcoat.
    wet = road.copy()
    wet.name = 'Asphalt with pooled rain'
    t = wet.node_tree
    bsdf = t.nodes.get('Principled BSDF')
    bounds = t.nodes.new('ShaderNodeTexNoise')
    bounds.inputs['Scale'].default_value = 0.38
    bounds.inputs['Detail'].default_value = 4.6
    bounds.inputs['Roughness'].default_value = 0.61
    t.links.new(t.nodes.get('Texture Coordinate').outputs['Object'], bounds.inputs['Vector'])
    ramp = t.nodes.new('ShaderNodeValToRGB')
    for elem, at, rough in zip(ramp.color_ramp.elements, [0.405, 0.555], [0.035, 0.40]):
        elem.position = at
        elem.color = (rough, rough, rough, 1)
    t.links.new(bounds.outputs[0], ramp.inputs[0])
    t.links.new(ramp.outputs[0], bsdf.inputs['Roughness'])
    bsdf.inputs['Coat Weight'].default_value = 0.88
    bsdf.inputs['Coat Roughness'].default_value = 0.079
    return wet


def island(x, y, w, d):
    # Elliptical, raised precast curb with inset bark, ferns and washed leaf litter.
    curb = coated('Damp precast curb', '8b9189', 0.42, 0.04)
    mulch = mat('Wet redwood mulch', '453c30', 0.62, texture=37)
    for rad, z, material in [(1, 0.108, curb), (0.92, 0.116, mulch)]:
        rim = [(x + w * rad * cos(i * TAU / 48) / 2, y + d * rad * sin(i * TAU / 48) / 2) for i in range(48)]
        mesh(
            material,
            [(sx, sy, zz) for zz in [0.004, z] for sx, sy in rim],
            [(i, (i + 1) % 48, (i + 1) % 48 + 48, i + 48) for i in range(48)] + [tuple(range(48, 96))],
            0.012,
        )
    for i in range(84):
        ang = rng.uniform(0, TAU)
        r = rng.random() ** 0.5
        bx, by = x + 0.42 * w * r * cos(ang), y + 0.42 * d * r * sin(ang)
        for j in range(9):
            phase = ang + j * 2.39
            dx, dy = cos(phase), sin(phase)
            h, reach = rng.uniform(0.12, 0.41), rng.uniform(0.08, 0.21)
            mesh(
                leaf[(i + j) % 5],
                [
                    (bx, by, 0.115),
                    (bx + dx * reach * 0.47 - dy * 0.014, by + dy * reach * 0.47 + dx * 0.014, 0.115 + h),
                    (bx + dx * reach, by + dy * reach, 0.115 + h * 0.69),
                    (
                        bx + dx * reach * 0.47 + dy * 0.014,
                        by + dy * reach * 0.47 - dx * 0.014,
                        0.115 + h * 0.81,
                    ),
                ],
                [(0, 1, 2), (0, 2, 3)],
            )
    for i in range(45):
        a = rng.uniform(0, TAU)
        r = rng.uniform(1.01, 1.28)
        sx, sy = x + cos(a) * r * w / 2, y + sin(a) * r * d / 2
        mesh(
            roofs[i % 3],
            [
                (sx, sy, 0.003),
                (sx + 0.014, sy + 0.011, 0.009),
                (sx + 0.051, sy + 0.017, 0.003),
                (sx + 0.020, sy - 0.004, 0.004),
            ],
            [(0, 1, 2), (0, 2, 3)],
        )


def rounded_panel(center, u, v, w, h, depth, r, material):
    u, v = Vector(u).normalized(), Vector(v).normalized()
    normal = u.cross(v).normalized()
    center = Vector(center)
    rim = []
    for sx, sy, start in [(1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)]:
        for j in range(9):
            a = start + pi * j / 16
            rim.append(center + u * (sx * (w / 2 - r) + r * cos(a)) + v * (sy * (h / 2 - r) + r * sin(a)))
    n = len(rim)
    mesh(
        material,
        [pt + normal * dz for dz in [-depth, 0] for pt in rim],
        [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        + [tuple(reversed(range(n))), tuple(range(n, 2 * n))],
        min(depth * 0.19, 0.005),
    )


def panel_letters(word, pt, u, v, size, material):
    u, v = Vector(u).normalized(), Vector(v).normalized()
    obj = textsign(word, *pt, size, material)
    obj.rotation_euler = Matrix((u, v, u.cross(v))).transposed().to_euler()


def speed_gate_glass():
    m = mat('Low iron safety glass', 'c2d7d5', 0.075, 0.02)
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Transmission Weight'].default_value = 0.84
    p.inputs['IOR'].default_value = 1.48
    p.inputs['Alpha'].default_value = 0.47
    return m


def terrazzo():
    material = mat('Wet terrazzo with mineral chips', '858c8f', 0.20, 0.06, texture=11)
    t = material.node_tree
    bsdf = t.nodes.get('Principled BSDF')
    uv = t.nodes.get('Texture Coordinate')
    chips = t.nodes.new('ShaderNodeTexVoronoi')
    chips.inputs['Scale'].default_value = 180
    t.links.new(uv.outputs['Object'], chips.inputs['Vector'])
    ramp = t.nodes.new('ShaderNodeValToRGB')
    for el, pos, col in zip(ramp.color_ramp.elements, [0.15, 0.39], ['41494d', '949894']):
        el.position, el.color = pos, rgb(col)
    t.links.new(chips.outputs['Distance'], ramp.inputs[0])
    t.links.new(ramp.outputs[0], bsdf.inputs['Base Color'])
    bsdf.inputs['Coat Weight'].default_value = 0.80
    bsdf.inputs['Coat Roughness'].default_value = 0.11
    return material


def turnstile_lobby():
    camera((-0.46, -2.99, 1.50), (-0.42, 5.2, -0.11), 23.8, 2.70)
    scenery('raincampus', 0, 1.13, (-0.22, 0.94))
    # The far courtyard must also be visible to refracted rays through two glazing layers.
    garden = front_photo(
        'Rain garden opposite the lobby', 'raincampus', 0, 33, -2.8, 68, 27, (0.03, 0.04, 0.97, 0.97), 1.12
    )
    garden.visible_shadow = garden.visible_diffuse = False
    stone = terrazzo()
    stainless = mat('Satin stainless speed gates', '9ba7aa', 0.27, 0.85)
    t = stainless.node_tree
    hairline = t.nodes.new('ShaderNodeTexNoise')
    hairline.inputs['Scale'].default_value = 1.4
    grain = t.nodes.new('ShaderNodeVectorMath')
    grain.operation = 'MULTIPLY'
    grain.inputs[1].default_value = (155, 155, 1.2)
    t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'], grain.inputs[0])
    t.links.new(grain.outputs[0], hairline.inputs['Vector'])
    rough = t.nodes.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value, rough.inputs['To Max'].default_value = 0.21, 0.36
    t.links.new(hairline.outputs[0], rough.inputs[0])
    t.links.new(rough.outputs[0], t.nodes.get('Principled BSDF').inputs['Roughness'])
    stainless.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = 0.37
    black = coated('Reader smoked ceramic', '141c23', 0.24, 0.18)
    red = mat('Crimson access LED', 'ff293a', 0.18, 0.2, 3.5)
    green = mat('Pass indicator green', '62c18c', 0.22, 0.18, 1.10)
    safety = speed_gate_glass()
    edge = mat('Polished jade glass edges', '779e9b', 0.16, 0.29)
    box(0, 1, -0.061, 21, 22, 0.12, stone)
    for i in range(-7, 8):
        box(i * 1.48, 1, 0.001, 0.009, 22, 0.002, iron)
        box(0, i * 1.48, 0.001, 21, 0.009, 0.002, iron)
    box(0, 2.8, 6.05, 19, 13, 0.24, walls[1], 0.035)
    for x in [-6.8, -3.6, -0.4, 2.8, 6.0]:
        box(x, 3.0, 5.84, 0.14, 12, 0.19, alloy, 0.024)
        box(x + 0.36, 2.9, 5.89, 0.045, 10.6, 0.021, lamps[2], 0.004)
    # Structural glazing, deep transoms and recessed thresholds across the curtain wall.
    for x in [-8 + i * 1.65 for i in range(11)]:
        box(x, 6.85, 3.0, 0.071, 0.17, 6.0, iron, 0.012)
        box(x, 6.752, 3.0, 0.031, 0.021, 6.0, alloy, 0.005)
        for z in [1.95, 3.98]:
            box(x, 6.732, z, 0.13, 0.034, 0.16, alloy, 0.005)
    for z in [0.13, 2.06, 4.03, 5.86]:
        box(0, 6.84, z, 17, 0.16, 0.075, iron, 0.012)
    for x in [-3.28, -1.63, 0, 1.63, 3.28]:
        pane = mat('Neutral curtain glass', 'bcced1', 0.085, 0.10)
        p = pane.node_tree.nodes.get('Principled BSDF')
        p.inputs['Alpha'].default_value = 0.073
        box(x + 0.80, 6.89, 2.96, 1.55, 0.014, 5.8, pane)
    for x in [1.78, 2.72]:
        box(x, 6.56, 1.13, 0.92, 0.018, 2.13, safety, 0.009)
        for side in [-0.448, 0.448]:
            rod((x + side, 6.53, 0.07), (x + side, 6.53, 2.20), 0.020, 0.020, alloy)
        rod((x, 6.4, 0.91), (x, 6.4, 1.37), 0.014, 0.014, alloy)
        rod((x, 6.42, 1.02), (x, 6.53, 1.02), 0.017, 0.017, alloy)
    # Fritted manifestation dots on each eye-level glass panel.
    frit = mat('Ceramic frit', 'aec0bd', 0.27, 0.2)
    for i in range(117):
        xx = -7.9 + i * 0.136
        box(xx, 6.737, 1.34, 0.035, 0.003, 0.031, frit, 0.003)
    box(-3.60, 3.55, 2.78, 0.89, 0.82, 5.56, walls[1], 0.025)
    box(-3.60, 3.10, 1.48, 0.70, 0.055, 2.66, iron, 0.024)
    textsign('04', -3.60, 3.062, 1.74, 0.41, lamps[3])
    textsign('BUILDING', -3.60, 3.061, 1.55, 0.076, lamps[3])
    # Angled reader glass stands proud of the leading end. A real LED emitter lights the wet floor.
    for lane, xx in enumerate([-2.79, -1.40, 0.14, 1.68, 3.22]):
        primary = lane == 2
        led = red if primary else green if lane == 1 else lamps[4]
        box(xx, 0.52, 0.095, 0.32, 1.72, 0.18, iron, 0.045)
        box(xx, 0.52, 0.55, 0.35, 1.85, 0.96, stainless, 0.106)
        box(xx, 0.49, 1.01, 0.363, 1.86, 0.080, black, 0.036)
        for zz in [0.35, 0.77]:
            for side in [-1, 1]:
                for j in range(4):
                    ell(xx + side * 0.174, -0.02 + j * 0.32, zz, 0.010, 0.019, 0.013, black, 12, 6)
        for side in [-1, 1]:
            box(xx + side * 0.172, 0.72, 0.66, 0.012, 0.61, 0.063, black, 0.006)
        box(xx, -0.414, 0.76, 0.217, 0.019, 0.034, led, 0.008)
        box(xx, -0.398, 0.60, 0.234, 0.016, 0.014, iron, 0.004)
        for sx in [-0.116, 0.116]:
            ell(xx + sx, -0.406, 0.30, 0.011, 0.008, 0.011, alloy, 12, 6)
        u, v = Vector((1, 0, 0)), Vector((0, 0.488, 0.873)).normalized()
        n = u.cross(v)
        center = Vector((xx, -0.395, 1.157 if primary else 1.108))
        ww, hh = (0.424, 0.266) if primary else (0.286, 0.198)
        rounded_panel(center, u, v, ww, hh, 0.055, 0.035, black)
        rounded_panel(
            center + n * 0.002,
            u,
            v,
            ww - 0.032,
            hh - 0.034,
            0.003,
            0.02,
            mat('Scan display', '141c24', 0.20, 0.27),
        )
        if primary:
            panel_letters('ACCESS REVOKED', center + n * 0.006 - v * 0.018, u, v, 0.0415, red)
            panel_letters(
                'BUILDING 4    /    BADGE READER', center + n * 0.006 + v * 0.064, u, v, 0.0135, lamps[3]
            )
            tube([center + n * 0.007 + u * dx - v * 0.068 for dx in [-0.134, 0.134]], 0.005, red)
            light((xx, -0.442, 0.76), (xx, -0.81, 0.01), 27, 'ff2235', 0.24)
            light((xx, -0.53, 0.96), (xx, -1.31, 0.015), 16, 'f52938', 0.34)
        elif lane == 1:
            panel_letters('PASS', center + n * 0.006, u, v, 0.043, green)
        if lane < 4:
            span = [-2.79, -1.40, 0.14, 1.68, 3.22][lane + 1] - xx
            for sgn in [1, -1]:
                hinge = xx + 0.174 if sgn > 0 else xx + span - 0.174
                tip = xx + span / 2 - sgn * 0.016
                corners = [(hinge, 0.51, 0.39), (tip, 0.51, 0.45), (tip, 0.51, 1.007), (hinge, 0.51, 1.03)]
                mesh(
                    safety,
                    corners + [(x, y + 0.013, z) for x, y, z in corners],
                    [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
                    0.004,
                )
                tube([corners[1], corners[2], corners[3]], 0.007, edge)
                box(hinge, 0.516, 0.65, 0.06, 0.117, 0.35, alloy, 0.013)
    for sx in [-4.5, 4.9]:
        box(sx, 5.65, 0.32, 0.88, 0.89, 0.64, cement, 0.054)
        for k in range(74):
            a = rng.uniform(0, TAU)
            rr = rng.uniform(0.10, 0.37)
            rod(
                (sx + rr * cos(a), 5.65 + rr * sin(a), 0.59),
                (sx + (rr + 0.18) * cos(a), 5.65 + (rr + 0.18) * sin(a), rng.uniform(0.83, 1.48)),
                0.009,
                0.003,
                leaf[k % 5],
            )
    for x, y, h in [(-4, 13, 10.5), (4, 18, 12), (8, 17, 11.4), (-8, 24, 14)]:
        tree(x, y, h, 'fir')
    box(0, 13, -0.047, 27, 14, 0.079, wet_road())
    light((1.9, 4.3, 4.9), (-0.3, -0.6, 0.3), 980, 'cfdfef', 5.3)
    light((-3.1, -1.4, 3.2), (0.4, 0.5, 0.61), 380, 'e5e1d5', 3.4)
    fog(19, 19, 0.0029, 'b2c6d2')


def road_center(y, highway):
    return 0.0011 * y * y / (1 + max(y, 0) / 88) if highway else -2.95 + 3.1 * sin(y / 38) + 0.045 * y


def carriageway(highway):
    pavement = mat('Weathered I-5 aggregate', '474842', 0.84, 0.035, texture=29) if highway else wet_road()
    if highway:
        # Sealed hairline cracks in older concrete-asphalt overlay, with exposed aggregate.
        t = pavement.node_tree
        coordinates = t.nodes.get('Texture Coordinate').outputs['Object']
        tar = t.nodes.new('ShaderNodeTexVoronoi')
        tar.feature = 'DISTANCE_TO_EDGE'
        tar.inputs['Scale'].default_value = 0.28
        t.links.new(coordinates, tar.inputs['Vector'])
        crack = t.nodes.new('ShaderNodeValToRGB')
        for stop, pos, color in zip(crack.color_ramp.elements, [0.0012, 0.0034], ['2f2f2b', '71716b']):
            stop.position, stop.color = pos, rgb(color)
        t.links.new(tar.outputs['Distance'], crack.inputs[0])
        aggregate = next(n for n in t.nodes if n.type == 'VALTORGB' and n != crack)
        tint = t.nodes.new('ShaderNodeMixRGB')
        tint.blend_type = 'MULTIPLY'
        tint.inputs[0].default_value = 0.36
        t.links.new(aggregate.outputs[0], tint.inputs[1])
        t.links.new(crack.outputs[0], tint.inputs[2])
        t.links.new(tint.outputs[0], t.nodes.get('Principled BSDF').inputs['Base Color'])
    yellow = mat('Weathered yellow lane paint', 'dfad52', 0.45, texture=27)
    dxs = [-11.75, -1.05, 1.05, 11.75] if highway else [-5.25, 0, 0, 5.25]
    for j in range(149):
        y = -23 + j * 1.75
        y1 = y + 1.75
        for side in (0, 2):
            lo, hi = dxs[side : side + 2]
            mesh(
                pavement,
                [
                    (road_center(y, highway) + lo, y, 0),
                    (road_center(y, highway) + hi, y, 0),
                    (road_center(y1, highway) + hi, y1, 0),
                    (road_center(y1, highway) + lo, y1, 0),
                ],
                [(0, 1, 2, 3)],
            )
        for side in [-1, 1]:
            for lane in ([1.33, 5.30, 9.12] if highway else [0.115, 4.99]):
                if lane == 5.30 and j % 7 >= 3:
                    continue
                width = 0.105 if highway else 0.092
                mesh(
                    yellow if lane < 1.5 else lines,
                    [
                        (road_center(py, highway) + side * lane + off, py, 0.007)
                        for py, off in [(y, -width / 2), (y, width / 2), (y1, width / 2), (y1, -width / 2)]
                    ],
                    [(0, 1, 2, 3)],
                )
            if not highway:
                rod(
                    (road_center(y, False) + side * 5.38, y, 0.063),
                    (road_center(y1, False) + side * 5.38, y1, 0.063),
                    0.081,
                    0.081,
                    cement,
                    8,
                )
            if highway and j % 2 == 0:
                box(road_center(y, True) + side * 9.57, y, 0.002, 0.48, 0.089, 0.008, iron, 0.004)
        if highway and j % 12 == 0:
            for side in [-1, 1]:
                box(road_center(y, True) + side * 5.29, y, 0.016, 0.091, 0.074, 0.025, lamps[3], 0.010)
    if highway:
        for j in range(37):
            y = -14 + 6.4 * j
            for side in [-1, 1]:
                x = road_center(y, True) + side * (15.96 + 0.008 * y)
                rod((x, y, -0.13), (x + 0.01, y, 1.02), 0.068, 0.060, trunk, 8)
                u = y + 6.4
                x2 = road_center(u, True) + side * (15.96 + 0.008 * u)
                for z in [0.42, 0.77, 0.97]:
                    tube([(x, y, z), ((x + x2) / 2, y + 3.2, z - 0.039), (x2, u, z)], 0.013, iron)


def signal(x, y, z, heading=0):
    c, s = cos(heading), sin(heading)

    def at(dx, dy, zz):
        return x + dx * c - dy * s, y + dx * s + dy * c, zz

    box(x, y, z, 0.36, 0.24, 0.92, iron, 0.072, heading)
    for i in range(3):
        m = (
            mat('Signal red', 'ed3236', 0.24, 0.07, 4.5)
            if i == 0
            else mat('Unlit signal lens', '273c38', 0.21, 0.35)
        )
        a, b = at(0, -0.124, z + 0.274 - i * 0.277), at(0, -0.160, z + 0.274 - i * 0.277)
        rod(a, b, 0.103, 0.101, m, 28)
        box(*at(0, -0.17, z + 0.384 - i * 0.277), 0.23, 0.17, 0.025, iron, 0.008, heading)


def rearview_drive():
    eye = Vector((-0.38, 0, 1.40))
    camera(eye, (-0.25, 58, 1.28), 26, 12)
    cam = bpy.context.scene.camera.data
    cam.dof.aperture_fstop = 16
    scenery('raincampus', 0, 1.04, (-0.19, 0.98))
    carriageway(False)
    for side in [-1, 1]:
        for j in range(12):
            y = -13 + j * 7.03 + rng.uniform(-0.65, 0.65)
            x = road_center(y, False) + side * (6.5 + rng.uniform(0, 1.04))
            # Behind the junction the planting line opens out around Building 4.
            if y < 0:
                x += 2.95
            tree(x, y, rng.uniform(11, 17.7), 'fir')
        for j in range(4):
            y = 10 + j * 17
            streetlamp(road_center(y, False) + side * 5.85, y, 5.2, warm=side > 0)
    forest_floor = textured('Wet forest understory', 'raincampus')
    t = forest_floor.node_tree
    source = next(n for n in t.nodes if n.type == 'TEX_IMAGE')
    coords = t.nodes.new('ShaderNodeVectorMath')
    coords.operation = 'MULTIPLY_ADD'
    t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Window'], coords.inputs[0])
    coords.inputs[1].default_value = (0.94, 0.38, 1)
    coords.inputs[2].default_value = (0.03, 0.03, 0)
    t.links.new(coords.outputs[0], source.inputs['Vector'])
    t.nodes.get('Principled BSDF').inputs['Roughness'].default_value = 0.82
    for side in [-1, 1]:
        box(side * 18, 75, -0.18, 35, 204, 0.31, forest_floor)
        for j in range(1200):
            y = rng.uniform(-3, 75)
            x = road_center(y, False) + side * rng.uniform(5.54, 10.8)
            grass = leaf[j % 5]
            h = rng.uniform(0.06, 0.23)
            for k in range(3):
                phi = rng.uniform(0, TAU)
                dx, dy = cos(phi), sin(phi)
                mesh(
                    grass,
                    [
                        (x - dy * 0.012, y + dx * 0.012, -0.016),
                        (x + dy * 0.012, y - dx * 0.012, -0.016),
                        (x + 0.086 * dx, y + 0.086 * dy, h * 0.88),
                        (x + 0.14 * dx, y + 0.14 * dy, h),
                    ],
                    [(0, 1, 2), (0, 2, 3)],
                )
    for y, heading in [(32, 0), (-12, pi)]:
        cx = road_center(y, False)
        rod((cx + 5.55, y, 0), (cx + 5.55, y, 5.73), 0.109, 0.069, iron, 12)
        rod((cx + 5.55, y, 5.65), (cx - 2.3, y, 5.65), 0.069, 0.049, iron, 12)
        for x in [cx - 2.0, cx + 2.26]:
            signal(x, y, 5.14, heading)
    # Only the rear-view mirror sees this elevation. Its rays hit real geometry behind the camera.
    rear_y = -23
    building_w = 19
    box(0, rear_y - 1.7, 3.7, building_w, 3.2, 7.4, glass, 0.08)
    front_photo(
        'Laboratory rear elevation', 'office', 0, rear_y + 0.05, 0.04, building_w, 7.4, (1, 0, 0, 1), 1.38
    )
    for j in range(5):
        box(0, rear_y + 0.080, 0.07 + j * 1.83, building_w + 0.19, 0.18, 0.11, alloy)
        for k in range(9):
            if (j + k) % 3:
                box(-8.3 + k * 2.1, rear_y + 0.101, 0.95 + j * 1.45, 1.38, 0.028, 0.037, lamps[2])
    for k in range(17):
        box(-9.3 + k * 1.16, rear_y + 0.10, 3.71, 0.037, 0.15, 7.4, iron)
    box(0, rear_y + 0.17, 3.36, 5.4, 0.11, 0.78, iron, 0.04)
    # The sign faces the rear intersection. Its vertical axis stays at world +Z;
    # only the mirror reverses the lettering. Tracking keeps the U and L apart at distance.
    rear_letters = textsign('BUILDING  4', 0, rear_y + 0.233, 3.158, 0.557,
                            mat('Backlit rear lettering', 'dce9ef', 0.28, 0.09, 1.95))
    rear_letters.rotation_euler = (pi / 2, 0, pi)
    rear_letters.data.space_character = 1.16

    # A near-side signal face occupies a corner of the reflected rear intersection.
    rod((3.3, -14, 0), (3.3, -14, 3.0), 0.061, 0.044, iron, 12)
    signal(3.30, -14, 2.51, pi)
    # The mounting normal bisects the eye and the optical target - no inset picture or UV seam.
    center = Vector((-0.285, 0.91, 1.584))
    target = Vector((0.30, rear_y, 3.44))
    normal = ((eye - center).normalized() + (target - center).normalized()).normalized()
    u = (Vector((1, 0, 0)) - normal * normal.x).normalized()
    v = normal.cross(u).normalized()
    silver = mat('Rearview electrochromic silver', 'd4dfdf', 0.019, 1)
    panel = coated('Mirror rear shell', '23272c', 0.26, 0.20)
    rounded_panel(center - normal * 0.006, u, v, 0.465, 0.142, 0.036, 0.028, panel)
    rounded_panel(center, u, v, 0.459, 0.137, 0.006, 0.026, silver)
    rod(center + Vector((0.012, 0.031, 0.05)), (-0.229, 1.03, 1.819), 0.025, 0.023, panel, 16)
    ell(-0.229, 1.029, 1.819, 0.057, 0.031, 0.059, panel)
    for i in range(68):
        px = rng.uniform(-0.19, 0.19)
        py = rng.uniform(-0.059, 0.057)
        # A few dew specks near mirror edges retain a crisp image through the center.
        if abs(px) < 0.15 and abs(py) < 0.043:
            continue
        spot = center + u * px + v * py + normal * 0.0008
        ell(*spot, 0.0014, 0.0005, 0.0012, glass, 8, 4)
    leather = mat('Grained graphite fascia', '2a3034', 0.55, texture=120)
    box(-0.21, 1.04, 0.979, 1.96, 0.51, 0.165, leather, 0.074)
    for k in range(6):
        box(0.17, 0.83 + k * 0.027, 1.063, 0.28, 0.009, 0.005, iron, 0.002)
    tube(
        [
            (
                -0.558 + 0.265 * cos(i * pi / 72),
                0.56 + 0.053 * sin(i * pi / 72),
                1.025 + 0.225 * sin(i * pi / 72),
            )
            for i in range(73)
        ],
        0.024,
        leather,
    )
    # A loose, translucent badge sleeve lies just above the dashboard with a woven lanyard.
    u = Vector((0.972, -0.234, 0)).normalized()
    v = Vector((0.234, 0.972, 0.064)).normalized()
    n = u.cross(v).normalized()
    pos = Vector((0.015, 1.0, 1.076))
    rounded_panel(pos, u, v, 0.139, 0.091, 0.004, 0.006, mat('Clear badge sleeve', 'aeb4ac', 0.17, 0.28))
    rounded_panel(pos + n * 0.0008, u, v, 0.133, 0.085, 0.001, 0.004, mat('Employee PVC', 'e3e0d7', 0.22, 0.05))
    rounded_panel(
        pos + n * 0.0017 + v * 0.021,
        u,
        v,
        0.122,
        0.019,
        0.0007,
        0.002,
        mat('Employee teal band', '526f78', 0.42),
    )
    panel_letters('RESEARCH', pos + n * 0.0029 + v * 0.019, u, v, 0.0098, lamps[2])
    panel_letters('J. CHEN', pos + n * 0.0029 - v * 0.006, u, v, 0.013, iron)
    for i in range(19):
        pt = pos + n * 0.0029 + u * (-0.039 + i * 0.0039) - v * 0.025
        tube([pt, pt + v * 0.008], 0.00055, iron)
    rainwater = mat('Rainwater on badge', 'd2e2df', 0.039)
    water = rainwater.node_tree.nodes.get('Principled BSDF')
    water.inputs['Transmission Weight'].default_value = 1
    water.inputs['IOR'].default_value = 1.333
    for du, dv, radius in [(-.043,.023,.0032),(-.055,.018,.0015),(.018,-.029,.0024),(.027,-.023,.0013)]:
        bead = pos + u * du + v * dv + n * .0027
        ell(*bead, radius, radius * 1.18, radius * .48, rainwater, 16, 8)
    clip = pos + u * 0.066 + v * 0.014
    rod(clip, clip + u * 0.013, 0.005, 0.004, alloy, 10)
    tube(
        [
            clip + u * 0.012,
            (0.19, 0.963, 1.071),
            (0.232, 0.994, 1.068),
            (0.273, 1.053, 1.067),
            (0.328, 1.061, 1.067),
            (0.360, 1.024, 1.067),
            (0.329, 0.978, 1.067),
            (0.227, 0.934, 1.068),
            (0.154, 0.959, 1.070),
        ],
        0.0065,
        mat('Woven badge lanyard', '384851', 0.76, texture=180),
    )
    fog(42, 56, 0.0045, 'bbcad1')


def central_valley_road():
    camera((6.37, -3, 1.63), (7.5, 71, 1.15), 30, 40)
    scenery('ranch', 0, 1.15)
    carriageway(True)
    # Reproject the same ranch grass used by the distant sweep onto the shoulder.
    # The lit ground still receives the shadows of fences, grass and utility poles.
    soil = textured('Ranch stubble and verge', 'ranch')
    tree_nodes = soil.node_tree
    source = next(n for n in tree_nodes.nodes if n.type == 'TEX_IMAGE')
    transform = tree_nodes.nodes.new('ShaderNodeVectorMath')
    transform.operation = 'MULTIPLY_ADD'
    tree_nodes.links.new(tree_nodes.nodes.new('ShaderNodeTexCoord').outputs['Window'], transform.inputs[0])
    transform.inputs[1].default_value = (0.94, 0.996, 1)
    transform.inputs[2].default_value = (0.03, 0.002, 0)
    tree_nodes.links.new(transform.outputs[0], source.inputs['Vector'])
    soil.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = 0.86
    box(0, 84, -0.13, 90, 340, 0.21, soil)
    straw = [mat('Stubble ' + s, s, 0.80, texture=13) for s in ['a48d54', 'aa965f', '857744', 'b0a36d']]
    for i in range(4700):
        side = rng.choice([-1, 1])
        y = rng.uniform(-6, 137)
        lateral = rng.uniform(11.78, 42)
        x = road_center(y, True) + side * lateral
        size = rng.uniform(0.046, 0.15)
        for j in range(6):
            a = rng.uniform(0, TAU)
            dx, dy = cos(a), sin(a)
            reach = size * rng.uniform(0.3, 0.9)
            mesh(
                straw[(i + j) % 4],
                [
                    (x - dy * 0.004, y + dx * 0.004, -0.02),
                    (x + dy * 0.004, y - dx * 0.004, -0.02),
                    (x + dx * reach * 0.46, y + dy * reach * 0.46, size * 0.77),
                    (x + dx * reach, y + dy * reach, size),
                ],
                [(0, 1, 2), (0, 2, 3)],
            )
    for i in range(20):
        x, y = road_center(i * 11, True) - 24, i * 11 + 9
        rod((x, y, -0.05), (x, y, 6.2), 0.109, 0.08, trunk)
        box(x, y, 5.97, 1.64, 0.10, 0.13, trunk)
        if i < 19:
            for dx in [-0.67, 0.67]:
                x1 = road_center((i + 1) * 11, True) - 24
                tube(
                    [(x + dx, y, 6.05), ((x + x1) / 2 + dx, y + 5.5, 5.78), (x1 + dx, y + 11, 6.05)],
                    0.014,
                    iron,
                )
    for y, lane, heading, paint in [
        (34, 3.18, 180, '576868'),
        (59, 7.01, 180, '919790'),
        (92, 3.50, 180, '665b58'),
        (45, -3.38, 0, 'd5c9ae'),
        (78, -7.4, 0, '46565e'),
    ]:
        yaw = -math.degrees(math.atan((road_center(y + 1, True) - road_center(y, True)))) + heading
        sedan(road_center(y, True) + lane, y, yaw, coated('Highway ' + paint, paint))
    for side in [-1, 1]:
        for y in [16, 36, 58, 82, 110, 148]:
            x = road_center(y, True) + side * 12.5
            box(x, y, 0.415, 0.078, 0.044, 0.83, cement, 0.008)
            box(
                x,
                y - 0.025,
                0.74,
                0.055,
                0.008,
                0.086,
                mat('Amber reflector', 'd49248', 0.17, 0.25, 0.44),
                0.003,
            )
    for xx in [13.08, 14.30]:
        rod((xx, 24, 0), (xx, 24, 2.64), 0.046, 0.046, alloy, 10)
    sign = mat('Interstate guide green', '315c4d', 0.44, 0.22)
    box(13.69, 24, 2.28, 1.63, 0.065, 0.92, sign, 0.044)
    textsign('INTERSTATE  5', 13.69, 23.961, 2.37, 0.146, lines)
    textsign('S O U T H', 13.69, 23.960, 2.09, 0.157, lines)
    for x, y in [(-27, 48), (26, 86), (-19, 128)]:
        tree(x, y, 5.2, 'eucalyptus')
    fog(109, 90, 0.0018, 'e3dbc0')


def campus():
    camera((-6.2, -11, 1.52), (-0.45, 22, 3.3), 27, 25)
    scenery('raincampus', 0, 1.04)
    box(0, 27, -0.18, 180, 130, 0.35, wet_road())
    for ix, iy, iw, idp in [(-11.2, 9.5, 2.1, 6.6), (8.8, 17.4, 2.25, 6.0), (-1.25, 18.6, 6.2, 1.7)]:
        island(ix, iy, iw, idp)
    for i in range(-10, 14):
        for yy in [5, 14]:
            box(i * 2.9, yy, 0.007, 0.09, 4.6, 0.012, lines, 0, -0.1)
    for x, y, ang, col in [
        (-7.6, 7, 45, '4a5968'),
        (4, 10, 158, '536967'),
        (9, 11, 158, '733f37'),
        (-15, 12, -4, '3b4551'),
        (1.1, 14, 191, '7b8589'),
        (13, 10, 177, '7d7c72'),
    ]:
        sedan(x, y, ang, coated('Enamel ' + col, col))
    for x, y, w, d, floors in [(4, 29, 24, 7, 4), (-16, 34, 14, 8, 3), (20, 37, 9, 8, 4)]:
        floorh = 2.45
        box(x, y, floors * floorh / 2, w, d, floors * floorh, glass, 0.06)
        for fl in range(floors):
            z = fl * floorh
            box(x, y, z + 0.12, w + 0.55, d + 0.55, 0.25, alloy)
            cols = int(w / 1.48)
            for k in range(cols + 1):
                xx = x - w / 2 + k * w / cols
                box(xx, y - d / 2 - 0.16, z + 1.33, 0.052, 0.12, 2.20, alloy)
            box(x, y, z + 2.17, w + 0.18, d + 0.18, 0.12, iron)
        front = y - d / 2 - 0.12
        top = floors * floorh
        uv_mesh(
            'Wet curtain wall',
            [(x - w / 2, front, 0), (x + w / 2, front, 0), (x + w / 2, front, top), (x - w / 2, front, top)],
            [(0, 1, 2, 3)],
            [(0, 0), (1, 0), (1, floors / 4), (0, floors / 4)],
            textured('Reflective lab interiors', 'office', metallic=0.12),
        )
        box(x, y, floors * floorh + 0.18, w + 0.64, d + 0.64, 0.32, alloy)
        for k in range(3):
            box(x - 3 + k * 2.8, y, floors * floorh + 0.63, 1.8, 2, 0.83, cement)
    box(1, 24.08, 2.53, 7, 0.36, 1.27, iron, 0.09)
    textsign('BUILDING   4', 1, 23.88, 2.29, 0.62, lamps[2])
    for x, y, h in [(-13, 13, 8), (-11, 21, 9), (10, 20, 8), (13, 22, 10), (-19, 26, 13), (21, 31, 11)]:
        tree(x, y, h, 'fir')
    for x in [-9, 8]:
        streetlamp(x, 13, 5.1, warm=x > 0)
    fog(51, 48, 0.012, 'b8c5cc')
    # Windshield sill, A-pillar and upper arc of the steering wheel. Keep the view open.
    leather = mat('Cockpit grain', '282e33', 0.59, texture=140)
    box(-6.02, -9.94, 0.992, 2.15, 0.48, 0.21, leather, 0.065, -0.14)
    tube(
        [
            (-6.38 + 0.28 * cos(i * pi / 58), -10.42 + 0.05 * sin(i * pi / 58), 1.10 + 0.26 * sin(i * pi / 58))
            for i in range(59)
        ],
        0.025,
        leather,
    )
    rod((-7.15, -9.98, 1), (-6.85, -10.3, 1.95), 0.056, 0.08, iron)


def porch():
    camera((-0.37, -2.05, 1.58), (0.35, 5.9, 1.21), 24, 5)
    box(0, 10, -0.47, 65, 65, 0.42, road)
    for i in range(3):
        box(0, 0.12 + i * 0.27, -0.085 * i, 2.45, 1.65 + i * 0.32, 0.14, cement, 0.025)
    box(0, -0.02, 2.49, 3.4, 2.94, 0.20, walls[2])
    wood = mat('Rain-dark oak', '634332', 0.51, texture=34)
    box(-1.04, -1.22, 1.14, 0.14, 1.22, 2.35, wood, 0.025, -0.43)
    for z in [0.60, 1.60]:
        box(-0.93, -1.1, z, 0.09, 0.83, 0.66, wood, 0.027, -0.43)
    rod((-0.89, -0.96, 0.97), (-0.76, -0.97, 0.97), 0.033, 0.042, alloy)
    for x in [-1.28, 1.28]:
        railing(x, -0.68, x, 1.23, 0.93)
        box(x, 1.21, 1.22, 0.1, 0.11, 2.45, iron, 0.017)
    ell(0.62, 0.91, 2.35, 0.21, 0.21, 0.085, lamps[0])
    light((0.62, 0.90, 2.28), (0.2, 1.1, 0), 115, 'ffd19b', 0.40)
    for x in [-8, -1, 8, 16]:
        house(x, 15, 5.7, 5, rng.uniform(3, 4.5), True)
    wires(-4.7, 13, 7.2, 20)
    sedan(1.7, 7.6, 72, mat('Porch sedan', '41454b', 0.26, 0.6), ground=-0.273)
    tree(-4.2, 8, 7.8)
    tree(7, 12, 9.2)
    streetlamp(-2, 11, 4.1)
    fog(15, 14, 0.014, 'c5beb4')


def chair(x, y, yaw, red):
    a = math.radians(yaw)

    def p(dx, dy, z):
        return (x + dx * cos(a) - dy * sin(a), y + dx * sin(a) + dy * cos(a), z)

    for side in [-0.235, 0.235]:
        rod(p(side, -0.23, 0.025), p(side, 0.23, 0.89), 0.017, 0.017, alloy)
        rod(p(side, 0.27, 0.025), p(side, -0.21, 0.47), 0.017, 0.017, alloy)
        rod(p(side, -0.15, 0.49), p(side, 0.19, 0.49), 0.015, 0.015, iron)
    box(*p(0, 0, 0.459), 0.49, 0.43, 0.043, red, 0.019, a)
    box(*p(0, 0.22, 0.77), 0.48, 0.043, 0.19, red, 0.02, a)
    rod(p(-0.23, 0.245, 0.9), p(0.23, 0.245, 0.9), 0.017, 0.017, alloy)


def exterior():
    camera((2.8, -11.8, 1.68), (-0.2, 3.7, 2.27), 29, 17)
    box(0, 5, -0.25, 110, 80, 0.48, road)
    box(-0.62, 2, 0.009, 8.8, 8.2, 0.04, cement, 0.015)
    for y in [-2.1, -0.14, 1.97]:
        box(-0.62, y, 0.032, 8.79, 0.015, 0.004, iron)
    for x in [-1.47, 0.98]:
        box(x, 1.98, 0.032, 0.015, 8.15, 0.004, iron)
    for i in range(3):
        wires(-9 + i * 12, 10 + i * 0.4, 7.3, 12)
    facade_mat = mat('Sand finish stucco', 'c5beb1', 0.71, texture=22)
    for x, w in [(-4.15, 0.44), (-0.65, 0.46), (2.45, 5.8)]:
        box(x, 4.9, 1.11, w, 4.2, 2.22, facade_mat, 0.024)
    box(0.38, 4.93, 3.49, 9.75, 4.45, 2.62, facade_mat, 0.032)
    box(0.38, 4.92, 4.9, 10.32, 4.97, 0.19, iron, 0.026)
    box(0.38, 2.42, 2.29, 9.85, 1.24, 0.19, cement, 0.025)
    railing(-4.43, 1.82, 5.24, 1.82, 3.22)
    for x in [-3.2, -0.25, 2.7]:
        box(x, 2.66, 3.38, 0.88, 0.10, 2.0, roofs[0], 0.02)
        box(x + 1.06, 2.65, 3.68, 0.91, 0.12, 0.81, glass, 0.02)
        for k in range(7):
            box(x + 1.06, 2.565, 3.4 + k * 0.091, 0.85, 0.03, 0.032, alloy)
        ell(x - 0.68, 2.53, 4.11, 0.105, 0.085, 0.095, lamps[0])
        light((x - 0.65, 2.39, 4.15), (x, 2.0, 2.4), 61, 'ffc07e', 0.23)
    for i in range(15):
        x = 2.2 + i * 0.22
        box(x, 1.23, 0.09 + i * 0.151, 0.25, 0.8, 0.07, iron, 0.015)
        if i % 3 == 0:
            rod((x, 0.82, 0.12 + i * 0.15), (x, 0.82, 0.98 + i * 0.15), 0.023, 0.023, iron)
    rod((2.08, 0.82, 0.90), (5.45, 0.82, 3.23), 0.038, 0.038, iron)
    roller = mat('Galvanized sectional shutter', '8c918d', 0.35, 0.68, texture=21)
    box(-2.61, 2.94, 1.45, 2.83, 0.14, 1.62, roller, 0.027)
    for i in range(25):
        box(-2.61, 2.85, 0.66 + i * 0.066, 2.84, 0.038, 0.019, alloy, 0.006)
    for x in [-4.08, -1.15]:
        box(x, 2.83, 1.13, 0.081, 0.17, 2.23, iron)
    box(-2.61, 5.93, 0.49, 2.84, 0.11, 0.95, mat('Garage amber practical', 'ffc07a', glow=3))
    light((-2.67, 3.8, 0.48), (-2.57, -0.9, 0.02), 205, 'ffac54', 0.73)
    chair(-2.76, 3.27, 14, iron)
    for x in [-2.25, -1.94]:
        rod((x, 3.51, 0.11), (x + 0.07, 3.53, 0.69), 0.08, 0.09, iron)
        ell(x, 3.42, 0.103, 0.088, 0.18, 0.079, iron)
    # Sloped rain gutters, downspouts and sill caps catch the gallery practicals.
    for x in [-4.36, 4.95]:
        tube([(x, 2.71, 4.87), (x, 2.65, 4.66), (x, 2.65, 0.19), (x + 0.18, 2.45, 0.12)], 0.042, alloy)
    for yy in [2.78, 6.9]:
        tube([(-4.63, yy, 4.89), (5.3, yy, 4.82)], 0.049, alloy)
    for xx in [-0.22, 1.14, 3.62]:
        box(xx, 2.78, 0.64, 0.42, 0.12, 0.53, iron, 0.023)
        for k in range(5):
            box(xx, 2.708, 0.48 + k * 0.062, 0.34, 0.033, 0.018, alloy)
    for x in [-6.1, 6.5, 9.25]:
        palm(x, 3.8 + abs(x) * 0.54, 9.1 + abs(x) * 0.21)
    for x, c, s in [(-8, 'ff5c43', '烧腊'), (8.7, '71dd9c', '参茸药行')]:
        facade(x, 9, 4.6, 5.3, 3.3, 1, walls[0], 0.14)
        front_photo(
            'Deli and apothecary glazing',
            'shops',
            x,
            6.16,
            0.31,
            4.26,
            2.13,
            (0.005, 0.006, 0.995, 0.49) if x < 0 else (0.005, 0.51, 0.995, 0.99),
            0.96,
        )
        for j in range(5):
            box(x - 2.13 + j * 1.065, 6.12, 1.37, 0.040, 0.071, 2.14, alloy)
        box(x, 6.12, 0.31, 4.3, 0.1, 0.065, alloy)
        box(x, 6.25, 2.86, 4.18, 0.15, 0.80, iron, 0.02)
        textsign(s, x, 6.155, 2.63, 0.62, mat(s, c, glow=4), True)
        light((x, 5.9, 2.85), (x, 3, 0), 66, c, 1.2)
    fog(19, 20, 0.012, 'bab6bf')


def garage():
    camera((2.05, -3.06, 1.58), (-0.30, 1.52, 1.09), 24.5, 3.8)
    plaster = mat('Old garage plaster', 'b3ab94', 0.76, texture=15)
    dark = mat('Shelf powder coat', '596268', 0.38, 0.65, texture=28)
    green = mat('Stretched baize', '134d37', 0.95)
    felt = green.node_tree.nodes.get('Principled BSDF')
    felt.inputs['Sheen Weight'].default_value = 0.28
    felt.inputs['Specular IOR Level'].default_value = 0.12
    plastic = mat('Blow moulded ivory', 'daceb6', 0.41, texture=61)
    box(0, 1, -0.08, 6.5, 9, 0.16, cement)
    box(0, 3.85, 1.44, 6.5, 0.17, 2.88, plaster)
    for x in [-3.14, 3.14]:
        box(x, 0.6, 1.44, 0.17, 6.55, 2.88, plaster)
        tube(
            [
                (x * 0.98, -2.6, 0.10),
                (x * 0.98, -2.6, 2.31),
                (x * 0.98, -2.52, 2.52),
                (x * 0.98, -2.30, 2.58),
                (x * 0.98, 1.9, 2.58),
            ],
            0.043,
            alloy,
        )
    box(0, 0.6, 2.98, 6.5, 7, 0.15, plaster)
    for k in range(3):
        tube(
            [
                (-2.97, 3.70, 0.24 + k * 0.09),
                (-2.97, 3.70, 2.49 + k * 0.08),
                (-2.78, 3.70, 2.57 + k * 0.08),
                (2.55, 3.70, 2.57 + k * 0.08),
                (2.72, 3.70, 2.43 + k * 0.08),
                (2.72, 3.70, 1.13),
            ],
            0.018,
            alloy,
        )
    front_photo('Deep shelf contents', 'stock', -1.00, 3.47, 0.22, 3.82, 2.17, (0.004, 0.006, 0.996, 0.994))
    for x in [-1.92, -0.03]:
        for xx in [x - 0.88, x + 0.88]:
            for yy in [2.93, 3.63]:
                box(xx, yy, 1.19, 0.06, 0.06, 2.37, dark, 0.009)
                for k in range(13):
                    box(xx, yy - 0.031, 0.14 + k * 0.166, 0.015, 0.008, 0.042, iron)
        for level in range(4):
            z = 0.23 + level * 0.58
            box(x, 3.28, z, 1.86, 0.77, 0.068, dark, 0.012)
            for j in range(4):
                xx = x - 0.68 + j * 0.42
                h = rng.uniform(0.24, 0.43)
                if rng.random() < 0.39:
                    continue
                if (j + level) % 4 == 0:
                    jug = mat('Laundry jug', '819d96', 0.33, texture=80)
                    box(xx, 3.23, z + 0.04 + h / 2, 0.28, 0.32, h, jug, 0.054)
                    rod(
                        (xx + 0.075, 3.23, z + h + 0.04),
                        (xx + 0.075, 3.23, z + h + 0.085),
                        0.057,
                        0.054,
                        iron,
                        16,
                    )
                    box(xx, 3.05, z + h * 0.55, 0.19, 0.012, 0.12, plastic, 0.006)
                elif (j + level) % 3 == 0:
                    case = mat('Toolbox vermilion', '963d2e', 0.38, texture=42)
                    box(xx, 3.25, z + 0.14, 0.39, 0.36, 0.20, case, 0.022)
                    box(xx, 3.25, z + 0.251, 0.4, 0.37, 0.045, iron, 0.014)
                    box(xx, 3.057, z + 0.24, 0.052, 0.018, 0.051, alloy)
                else:
                    card = mat('Cardboard ' + str(j), ['a38967', '967853', 'bca57e', '977856'][j], texture=25)
                    box(xx, 3.27, z + 0.035 + h / 2, 0.37, 0.44, h, card, 0.009)
                    box(xx, 3.048, z + 0.04 + h / 2, 0.047, 0.004, h, roofs[0])
                    box(xx - 0.053, 3.044, z + 0.10, 0.078, 0.005, 0.043, plastic)
                    front_photo(
                        'Carton printing',
                        'stock',
                        xx,
                        3.043,
                        z + 0.041,
                        0.357,
                        h * 0.96,
                        (0.294, 0.791, 0.384, 0.963) if j % 2 else (0.047, 0.044, 0.137, 0.214),
                    )
    # Utility wall: water line, switch plate, hanging wrenches, cord loops and stored manuals.
    for y in [-0.25, 1.87]:
        tube(
            [(-3.045, y, 0.18), (-3.045, y, 1.40), (-3.045, y + 0.10, 1.50), (-3.045, y + 0.42, 1.50)],
            0.016,
            alloy,
        )
    box(-3.025, 1.79, 1.45, 0.072, 0.135, 0.21, dark, 0.014)
    for i in range(6):
        y = 0.20 + i * 0.145
        rod((-2.995, y, 1.66), (-2.98, y, 1.30 - i * 0.018), 0.012, 0.017, alloy)
        ell(-2.98, y, 1.30 - i * 0.018, 0.020, 0.035, 0.033, alloy)
    for i in range(4):
        tube(
            [
                (-2.96, 0.08 + 0.071 * cos(k * TAU / 32), 1.50 + 0.17 * sin(k * TAU / 32) - i * 0.012)
                for k in range(33)
            ],
            0.009,
            iron,
        )
    for i in range(5):
        box(-2.56, 1.75, 0.95 + 0.022 * i, 0.29, 0.40, 0.022, walls[i], 0.004, i * 0.067)
    for xx in [-2.1, -0.8, 0.4, 1.8]:
        box(xx, -0.08, 2.84, 0.06, 5.42, 0.077, alloy, 0.012)
    box(0.6, 0.17, 2.75, 0.34, 0.60, 0.12, iron, 0.014)
    # The refrigerator door leaves a sliver of cold light on the floor and cans.
    fridge = mat('Fridge enamel', 'c5c9b7', 0.34, 0.28, texture=36)
    box(1.58, 3.22, 0.97, 1.07, 0.90, 1.93, fridge, 0.064)
    box(1.58, 2.75, 1.60, 1.06, 0.11, 0.61, fridge, 0.039)
    for i in range(3):
        box(1.29 + i * 0.14, 2.687, 1.66 - i * 0.074, 0.105, 0.009, 0.145, walls[i], 0.004)
        ell(1.29 + i * 0.14, 2.675, 1.717 - i * 0.074, 0.015, 0.009, 0.015, roofs[0])
    box(1.87, 2.685, 1.83, 0.16, 0.009, 0.041, alloy, 0.004)
    box(1.58, 2.75, 0.64, 0.99, 0.05, 1.19, iron, 0.018)
    for k in range(3):
        box(1.58, 2.63, 0.22 + k * 0.34, 0.93, 0.35, 0.03, plastic)
        for j in range(4):
            xx = 1.25 + j * 0.21
            rod(
                (xx, 2.59, 0.24 + k * 0.34),
                (xx, 2.59, 0.45 + k * 0.34),
                0.067,
                0.067,
                mat('Herbal tea red', 'b43224', 0.33, 0.52),
                20,
            )
            rod((xx, 2.59, 0.449 + k * 0.34), (xx, 2.59, 0.456 + k * 0.34), 0.066, 0.066, alloy, 20)
            if j > 1:
                textsign('王老吉', xx, 2.518, 0.30 + k * 0.34, 0.044, lamps[1], True)
    box(1.43, 2.37, 0.67, 1.02, 0.10, 1.20, fridge, 0.041, -0.54)
    box(1.06, 2.53, 0.99, 0.035, 0.04, 0.30, alloy, 0.011)
    light((1.97, 2.65, 0.95), (2, 1.3, 0.2), 9, 'e6ecdb', 0.20)
    # Workbench with a spun-steel kettle, lid and carry handle.
    box(-2.53, 0.92, 0.88, 1.02, 2.48, 0.09, roofs[0], 0.016)
    for y in [-0.15, 2.01]:
        for x in [-2.90, -2.16]:
            box(x, y, 0.43, 0.077, 0.077, 0.86, dark)
    ell(-2.49, 1.02, 1.08, 0.16, 0.15, 0.17, alloy, 24, 12)
    rod((-2.49, 1.02, 1.20), (-2.49, 1.02, 1.25), 0.104, 0.076, alloy, 20)
    tube(
        [(-2.49 + 0.125 * cos(t * pi / 22), 1.02, 1.23 + 0.15 * sin(t * pi / 22)) for t in range(23)],
        0.017,
        iron,
    )
    rod((-2.38, 1.01, 1.08), (-2.24, 1.01, 1.20), 0.051, 0.039, alloy)
    tin = mat('Red lithographed tin', '9e2f26', 0.3, 0.62)
    box(-2.50, 0.23, 0.996, 0.48, 0.34, 0.14, tin, 0.023)
    box(-2.50, 0.23, 1.075, 0.49, 0.35, 0.02, lamps[3], 0.009)
    textsign('美心月饼', -2.50, 0.048, 0.973, 0.071, mat('Tin gilt', 'e7b464', 0.29, 0.58), True)
    # Six-foot trestle. Cross braces, binder clips and rolled tubular chair frames.
    tx, ty = 0.04, 0.12
    box(tx, ty, 0.754, 1.84, 0.79, 0.075, plastic, 0.028)
    box(tx, ty, 0.798, 1.80, 0.77, 0.025, green, 0.010)
    for side in [-1, 1]:
        for yy in [-0.29, 0.29]:
            rod((tx + side * 0.76, ty + yy, 0.025), (tx + side * 0.53, ty + yy, 0.73), 0.021, 0.021, iron)
        rod((tx + side * 0.75, ty - 0.31, 0.055), (tx + side * 0.75, ty + 0.31, 0.055), 0.022, 0.022, iron)
        rod((tx + side * 0.74, ty, 0.07), (tx + side * 0.28, ty, 0.70), 0.014, 0.014, alloy)
        for x in [-0.68, 0.58]:
            box(x, ty + side * 0.392, 0.777, 0.058, 0.026, 0.044, iron, 0.004)
            tube(
                [
                    (x - 0.015, ty + side * 0.398, 0.79),
                    (x - 0.016, ty + side * 0.411, 0.84),
                    (x + 0.016, ty + side * 0.411, 0.84),
                    (x + 0.015, ty + side * 0.398, 0.79),
                ],
                0.003,
                alloy,
            )
    for x, y, angle in [(-0.53, 0.79, 9), (0.59, 0.84, -12), (-0.48, -0.68, 185), (1.18, 0.10, -86)]:
        chair(x, y, angle, tin if x < 0 else iron)
    chipmat = [mat('Chip ' + c, c, 0.32) for c in ['aa3b31', 'e6ddca', '3e8062']]
    for i in range(40):
        x, y = rng.uniform(-0.77, 0.78), rng.uniform(-0.32, 0.36)
        count = rng.choice([1, 1, 1, 2, 3, 5, 7])
        for j in range(count):
            z = 0.811 + j * 0.0036
            m = chipmat[i % 3]
            rod((x, y, z), (x, y, z + 0.0035), 0.0196, 0.0196, m, 20)
            for k in range(4):
                ang = k * pi / 2 + i
                box(
                    x + 0.0156 * cos(ang),
                    y + 0.0156 * sin(ang),
                    z + 0.00355,
                    0.006,
                    0.003,
                    0.0003,
                    plastic,
                    0,
                    ang,
                )
    for i in range(9):
        x, y = (-0.34 if i < 5 else 0.39) + i * 0.012, 0.14 if i < 5 else -0.15
        z = 0.813 + i * 0.001
        box(x, y, z, 0.064, 0.089, 0.0017, plastic, 0.001, i * 0.095)
        box(x, y, z + 0.001, 0.054, 0.077, 0.0006, tin, 0.001, i * 0.095)
    # Clamped spun aluminium reflector, tungsten pool, blue spill from the street.
    tube(
        [
            (-0.96, 2.96, 2.10),
            (-0.96, 2.87, 2.20),
            (-0.99, 2.93, 2.26),
            (-1.08, 3.14, 2.23),
            (-1.19, 3.54, 1.97),
            (-1.43, 3.68, 1.04),
        ],
        0.012,
        iron,
    )
    box(-0.96, 2.94, 2.09, 0.115, 0.092, 0.115, dark, 0.015)
    a, b = Vector((-0.94, 2.91, 2.08)), Vector((-0.88, 2.70, 2.03))
    rod(a, b, 0.034, 0.06, iron)
    tip = Vector((-0.81, 2.48, 1.96))
    rod(b, tip, 0.058, 0.18, alloy, 36)
    rod(tip, tip + (tip - b).normalized() * 0.004, 0.172, 0.168, lamps[1], 36)
    ell(*tip, 0.056, 0.057, 0.05, lamps[0])
    light(tip, (0.1, 0.13, 0.73), 101, 'ffcb91', 0.31)
    light((-0.6, -1.80, 2.4), (-0.1, 0.7, 0.82), 33, 'ffdfbd', 1.65)
    light((2.4, -2.4, 1.5), (-1, 0.9, 1), 39, 'a9cce5', 2.2)


# Chapter 1-2. Physical foreground sets share detailed location mattes of the streets and hall beyond.
def turned(name, x, y, z, profile, material, scale_y=1.0, segments=72):
    """Revolve a radial section, preserving the profile's lip, foot and interior."""
    verts = [
        (x + r * cos(TAU * j / segments), y + r * scale_y * sin(TAU * j / segments), z + height)
        for r, height in profile
        for j in range(segments)
    ]
    faces = [
        (
            i * segments + j,
            i * segments + (j + 1) % segments,
            (i + 1) * segments + (j + 1) % segments,
            (i + 1) * segments + j,
        )
        for i in range(len(profile) - 1)
        for j in range(segments)
    ]
    mesh(material, verts, faces, smooth=True)


def grain_wood(name, tone):
    wood = mat(name, tone, 0.36, 0.04, texture=4.6)
    t = wood.node_tree
    coord = t.nodes.get('Texture Coordinate').outputs['Object']
    stretch = t.nodes.new('ShaderNodeVectorMath')
    stretch.operation = 'MULTIPLY'
    stretch.inputs[1].default_value = (0.43, 34, 8)
    t.links.new(coord, stretch.inputs[0])
    t.links.new(stretch.outputs[0], next(n for n in t.nodes if n.type == 'TEX_NOISE').inputs['Vector'])
    b = t.nodes.get('Principled BSDF')
    b.inputs['Coat Weight'].default_value = 0.35
    b.inputs['Coat Roughness'].default_value = 0.26
    return wood


def framed_shop_window(y, frames, sill, finish):
    seal = mat('EPDM shop glazing gasket', '303431', 0.64)
    # A single-sided glazing layer admits the location plate and collects interior reflections.
    clear = bpy.data.materials.new('Clean storefront glazing')
    clear.use_nodes = True
    t = clear.node_tree
    pane = t.nodes.get('Principled BSDF')
    pane.inputs['Metallic'].default_value = 0.92
    pane.inputs['Roughness'].default_value = 0.09
    pane.inputs['Base Color'].default_value = rgb('d3dcd7')
    blend = t.nodes.new('ShaderNodeMixShader')
    blend.inputs[0].default_value = 0.033
    t.links.new(t.nodes.new('ShaderNodeBsdfTransparent').outputs[0], blend.inputs[1])
    t.links.new(pane.outputs[0], blend.inputs[2])
    t.links.new(blend.outputs[0], t.nodes.get('Material Output').inputs[0])
    mesh(
        clear,
        [(-3.4, y + 0.022, sill), (3.4, y + 0.022, sill), (3.4, y + 0.022, 3.6), (-3.4, y + 0.022, 3.6)],
        [(0, 1, 2, 3)],
    )
    for x in frames:
        box(x, y, 1.81, 0.049, 0.117, 3.62, finish, 0.005)
        box(x, y - 0.066, 1.81, 0.033, 0.023, 3.62, finish, 0.003)
        for dx in [-0.029, 0.029]:
            box(x + dx, y + 0.02, 1.81, 0.007, 0.027, 3.62, seal, 0.0013)
    for z in [sill, 2.68]:
        box(0, y, z, 6.7, 0.104, 0.038, finish, 0.0035)
        box(0, y - 0.06, z + 0.014, 6.7, 0.021, 0.008, seal, 0.001)
    for x in frames[1:]:
        for z in [sill + 0.10, sill + 0.16, 2.58]:
            rod((x, y - 0.083, z), (x, y - 0.085, z), 0.004, 0.004, alloy, 12)


def fedex_strip():
    camera((0, -2.18, 1.52), (0.16, 8, 1.0), 29, 4.8)
    scenery('valley_shipping_street', 0, 1.3)
    brushed = mat('Anodised shipping shop extrusions', '909898', 0.29, 0.77, texture=90)
    framed_shop_window(1.92, [-2.68, -1.85, 1.22, 2.19], 0.45, brushed)
    # Slim aluminum pull and its mounts signal the entry without obscuring the street.
    for z in [0.98, 1.38]:
        rod((1.33, 1.884, z), (1.33, 1.758, z), 0.013, 0.013, brushed, 20)
    rod((1.33, 1.749, 0.94), (1.33, 1.749, 1.42), 0.016, 0.016, brushed, 24)
    etch = mat('Window vinyl lettering', 'e9ede6', 0.48, 0.03, 0.14)
    textsign('PACK  /  SHIP', -1.52, 1.863, 1.44, 0.067, etch)
    textsign('OPEN  MON – SAT', -1.52, 1.862, 1.36, 0.034, etch)
    top = 0.913
    laminate = mat('Speckled quartz laminate', 'aaaba3', 0.44, 0.12, texture=142)
    box(-0.85, -0.20, top - 0.034, 2.59, 1.02, 0.068, laminate, 0.018, 0.048)
    box(-0.85, -0.20, top - 0.083, 2.55, 1.0, 0.035, brushed, 0.006, 0.048)
    # A single flat laptop carton, with overlapping flaps, tape folded down the faces, and a waybill.
    cx, cy, ang = -0.51, 0.004, -0.154
    u = Vector((cos(ang), sin(ang), 0))
    v = Vector((-sin(ang), cos(ang), 0))

    def local(a, b, h):
        return Vector((cx, cy, top + h)) + a * u + b * v

    board = mat('Kraft corrugated board', 'ad855a', 0.83, texture=74)
    edge = mat('Edge of kraft fluting', '674d36', 0.86)
    tape = coated('Tan packing adhesive', 'ae8a5e', 0.29, 0.035)
    ink = mat('Return label ink', '24292a', 0.67)
    label = mat('Direct thermal stock', 'eaece3', 0.60, texture=82)
    w, d, h = 0.572, 0.403, 0.109
    box(cx, cy, top + h / 2, w, d, h, board, 0.005, ang)
    for side in [-1, 1]:
        box(*local(0, side * d / 4, h + 0.001), w - 0.005, d / 2 - 0.003, 0.002, board, 0.001, ang)
        box(*local(side * w * 0.499, 0, h * 0.50), 0.002, d * 0.24, h - 0.004, tape, 0.001, ang)
    box(*local(0, 0, h + 0.003), w, 0.049, 0.0025, tape, 0.0012, ang)
    tube([local(-w * 0.48, 0, h + 0.0045), local(w * 0.48, 0, h + 0.0045)], 0.0008, edge)
    root = local(-0.103, 0.075, h + 0.005)
    rounded_panel(root, u, v, 0.220, 0.126, 0.0012, 0.003, label)
    panel_letters('RETURN SERVICE', root + v * 0.026 + Vector((0, 0, 0.001)), u, v, 0.0152, ink)
    panel_letters(
        'MACBOOK PRO  /  IT ASSET RECOVERY', root + v * 0.008 + Vector((0, 0, 0.001)), u, v, 0.0075, ink
    )
    xx = -0.081
    for i in range(48):
        width = 0.001 + 0.0017 * rng.random()
        q = root + u * xx - v * 0.025 + Vector((0, 0, 0.0015))
        box(*q, width, 0.029, 0.001, ink, 0, ang)
        xx += width + 0.0011
    # The shipper's printed service mark sits on the near side of the kraft carton.
    face = local(-0.064, -d / 2 - 0.001, 0.045)
    panel_letters('FedEx', face, u, Vector((0, 0, 1)), 0.034, mat('FedEx violet ink', '40345b', 0.76))
    panel_letters(
        'EQUIPMENT RETURN', face + u * 0.111 + Vector((0, 0, 0.003)), u, Vector((0, 0, 1)), 0.011, ink
    )
    # A carbonless return receipt peeks out from underneath the box, flush with the counter.
    slip = Vector((cx + 0.214, cy - 0.129, top + 0.0006))
    rounded_panel(slip, u, v, 0.208, 0.115, 0.0003, 0.0008, label)
    panel_letters(
        'DROP-OFF RECEIPT', slip + u * 0.058 + v * 0.018 + Vector((0, 0, 0.0003)), u, v, 0.008, ink
    )
    # Transparent document pouch seam and small closure arrows.
    for dx in [-0.095, 0.095]:
        tube([root + dx * u - 0.052 * v, root + dx * u + 0.052 * v], 0.0013, tape)
    for x in [-0.24, -0.20]:
        txt = textsign('↑', *local(x, -d * 0.504, 0.034), 0.052, ink)
        txt.rotation_euler.z = ang
    light((-2, -1.2, 3.1), (-0.38, 0, top), 145, 'fff1d6', 2.6)


def plated_chicken():
    # Project the scanned food colour onto a subdivided raised surface with a plate rim
    # and separate rice/chicken lobes. Its depth along each viewing ray gives it contact
    # and self-shadow while preserving the texture of individual grains and the cut skin.
    finish = textured('Poached Hainan chicken, rice and porcelain', 'savoy_food', alpha=True)
    nodes = finish.node_tree
    bsdf = nodes.nodes.get('Principled BSDF')
    source = next(n for n in nodes.nodes if n.type == 'TEX_IMAGE')
    nodes.links.new(source.outputs[0], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.15
    bsdf.inputs['Roughness'].default_value = 0.36
    width, height = source.image.size
    xr = 0.316
    yr = xr * (1600 / 900) * height / width * 0.82
    left, bottom = 0.152, 0.185 - yr / 2
    scene = bpy.context.scene
    cam = scene.camera
    bpy.context.view_layer.update()
    gate = cam.data.view_frame(scene=scene)
    halfx = max(q.x / abs(q.z) for q in gate)
    halfy = max(q.y / abs(q.z) for q in gate)
    verts, uvs, faces = [], [], []
    nx, ny = 96, 56
    for j in range(ny + 1):
        for i in range(nx + 1):
            a, b = i / nx, j / ny
            r = ((a - 0.5) / 0.50) ** 2 + ((b - 0.50) / 0.51) ** 2
            rice = 0.074 * math.exp(-(((a - 0.32) / 0.24) ** 2 + ((b - 0.53) / 0.38) ** 2) * 1.65)
            meat = 0.050 * math.exp(-(((a - 0.69) / 0.29) ** 2 + ((b - 0.53) / 0.36) ** 2) * 1.5)
            relief = 0.005 + 0.009 * math.exp(-(((r - 0.87) / 0.17) ** 2)) + rice + meat
            relief += 0.0015 * sin(a * 110 + b * 85) * max(0, 1 - r)
            direction = cam.matrix_world.to_3x3() @ Vector(
                ((2 * (left + xr * a) - 1) * halfx, (2 * (bottom + yr * b) - 1) * halfy, -1)
            )
            scale = (0.771 + relief - cam.location.z) / direction.z
            verts.append(cam.location + direction * scale)
            uvs.append((a, b))
            k = j * (nx + 1) + i
            if i and j:
                faces.append((k - nx - 2, k - nx - 1, k, k - 1))
    obj = uv_mesh('Dimensional Hainan plate', verts, faces, uvs, finish)
    obj.data.polygons.foreach_set('use_smooth', [True] * len(faces))


def savoy_noon():
    camera((0, -1.45, 1.35), (0, 6, -0.54), 30, 1.7)
    bpy.context.scene.camera.data.dof.aperture_fstop = 11
    scenery('savoy_window_street', 0, 1.25)
    # The bottom edge of the window reference contains real varnished wood in dappled daylight.
    # Preserve its broad colour changes in the laminate; Cycles supplies reflections and contact.
    wood = grain_wood('Honey oak dining table', '91613e')
    t = wood.node_tree
    bsdf = t.nodes.get('Principled BSDF')
    tex = t.nodes.new('ShaderNodeTexImage')
    tex.extension = 'EXTEND'
    tex.image = bpy.data.images.load(
        str(Path(__file__).with_name('blender-ch1-materials') / 'savoy_window_street.webp'),
        check_existing=True,
    )
    coord = t.nodes.new('ShaderNodeVectorMath')
    coord.operation = 'MULTIPLY_ADD'
    t.links.new(t.nodes.get('Texture Coordinate').outputs['Window'], coord.inputs[0])
    coord.inputs[1].default_value = (0.94, 0.30, 1)
    coord.inputs[2].default_value = (0.03, 0.003, 0)
    t.links.new(coord.outputs[0], tex.inputs['Vector'])
    mix = t.nodes.new('ShaderNodeMixRGB')
    mix.inputs[0].default_value = 0.53
    t.links.new(bsdf.inputs['Base Color'].links[0].from_socket, mix.inputs[1])
    t.links.new(tex.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], bsdf.inputs['Base Color'])
    garden = front_photo(
        'Street in the drinking glass',
        'savoy_window_street',
        0,
        3.6,
        -0.25,
        6.5,
        3.55,
        (0, 0.14, 1, 1),
        1.08,
    )
    garden.visible_camera = garden.visible_shadow = garden.visible_diffuse = False
    darkwood = grain_wood('Old walnut window casement', '513a2e')
    framed_shop_window(0.70, [-1.49, 1.26], 0.735, darkwood)
    box(0, 0.69, 0.738, 3.55, 0.137, 0.043, darkwood, 0.008)
    box(0, -0.06, 0.742, 2.78, 1.12, 0.056, wood, 0.016, -0.024)
    ochre = mat('Weathered cash only paper', 'e2ba53', 0.86, texture=71)
    printed = mat('Sign lettering', '342f28', 0.72)
    yellowed = mat('Tape on diner window', 'c9b88e', 0.39, 0.02)
    pos = Vector((0.62, 0.67, 1.295))
    u = Vector((0.999, 0, -0.035)).normalized()
    v = Vector((0.035, 0, 0.999)).normalized()
    rounded_panel(pos, u, v, 0.38, 0.226, 0.0013, 0.0025, ochre)
    face = u.cross(v)
    panel_letters('CASH ONLY', pos - v * 0.018 + face * 0.002, u, v, 0.055, printed)
    panel_letters('SAVOY  KITCHEN', pos + v * 0.057 + face * 0.002, u, v, 0.016, printed)
    panel_letters('THANK YOU', pos - v * 0.077 + face * 0.002, u, v, 0.014, printed)
    for dx in [-0.143, 0.141]:
        rounded_panel(pos + u * dx + v * 0.105 + face * 0.002, u, v, 0.051, 0.036, 0.001, 0.001, yellowed)
    # Let real sun through branches outside the window. The same sun lights the meal.
    sun = next(o for o in bpy.context.scene.objects if o.type == 'LIGHT' and o.data.type == 'SUN')
    sun.rotation_euler = Vector((2.5, -2.6, -3.8)).to_track_quat('-Z', 'Y').to_euler()
    sun.data.angle = 0.052
    foliage_verts, foliage_faces = [], []
    for branch in range(22):
        bx, by = rng.uniform(-2.4, 0.83), rng.uniform(0.63, 1.23)
        for k in range(7):
            a = rng.uniform(0, TAU)
            x = bx + rng.uniform(-0.14, 0.14)
            y = by + rng.uniform(-0.16, 0.16)
            z = rng.uniform(2.12, 2.24)
            r = rng.uniform(0.024, 0.054)
            start = len(foliage_verts)
            foliage_verts.extend(
                (
                    x + r * cos(a) * cos(t) - 0.42 * r * sin(a) * sin(t),
                    y + r * sin(a) * cos(t) + 0.42 * r * cos(a) * sin(t),
                    z + 0.013 * cos(t),
                )
                for t in [0, pi / 4, pi / 2, 3 * pi / 4, pi, 5 * pi / 4, 3 * pi / 2, 7 * pi / 4]
            )
            foliage_faces.append(tuple(range(start, start + 8)))
    data = bpy.data.meshes.new('Broadleaf shadow gobo')
    data.from_pydata(foliage_verts, [], foliage_faces)
    gobo = bpy.data.objects.new('Sunlit branches outside dining window', data)
    bpy.context.collection.objects.link(gobo)
    gobo.visible_camera = gobo.visible_glossy = gobo.visible_transmission = False
    plated_chicken()
    glaze = coated('Celadon dipping porcelain', 'd3ded3', 0.22, 0.035)
    bamboo = mat('Waxed bamboo chopsticks', 'b18b5e', 0.51, texture=50)
    for dx in [0, 0.013]:
        rod((0.013 + dx, -0.36, 0.777), (0.070 + dx, -0.116, 0.775), 0.0035, 0.00165, bamboo, 12)
    for k, (x, y, col) in enumerate(
        [(0.105, -0.02, '65823b'), (0.24, -0.038, 'b74025'), (0.375, -0.047, '35231d')]
    ):
        turned(
            'Saucer',
            x,
            y,
            0.771,
            [
                (0.0001, 0),
                (0.036, 0),
                (0.043, 0.004),
                (0.055, 0.022),
                (0.054, 0.026),
                (0.051, 0.026),
                (0.045, 0.015),
                (0.035, 0.008),
                (0.0001, 0.008),
            ],
            glaze,
        )
        sauce = mat('Dipping sauce ' + col, col, 0.21, 0.014, texture=61)
        turned(
            'Pooled sauce',
            x,
            y,
            0.782,
            [(0.0001, 0), (0.041, 0.001), (0.045, 0.004), (0.0001, 0.005)],
            sauce,
        )
        if k < 2:
            herb = mat(
                'Scallion flecks' if k == 0 else 'Garlic flecks', '8ba75a' if k == 0 else 'df9d59', 0.44
            )
            for j in range(61):
                a = rng.uniform(0, TAU)
                r = 0.039 * math.sqrt(rng.random())
                ell(
                    x + r * cos(a),
                    y + r * sin(a),
                    0.788,
                    rng.uniform(0.001, 0.0028),
                    rng.uniform(0.001, 0.0022),
                    0.0007,
                    herb,
                    8,
                    4,
                )
    clear = mat('Condensed water glass', 'e0ecea', 0.052)
    bsdf = clear.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Transmission Weight'].default_value = 1
    bsdf.inputs['IOR'].default_value = 1.46
    gx, gy = 0.467, 0.23
    turned(
        'Rolled glass rim',
        gx,
        gy,
        0.771,
        [
            (0.0001, 0),
            (0.036, 0),
            (0.039, 0.009),
            (0.048, 0.154),
            (0.047, 0.161),
            (0.044, 0.161),
            (0.044, 0.151),
            (0.035, 0.014),
            (0.0001, 0.014),
        ],
        clear,
    )
    water = mat('Ice water', 'c6ddde', 0.055, 0.02)
    wb = water.node_tree.nodes.get('Principled BSDF')
    wb.inputs['Transmission Weight'].default_value = 0.74
    wb.inputs['IOR'].default_value = 1.333
    turned(
        'Water meniscus', gx, gy, 0.785, [(0.0001, 0), (0.034, 0), (0.042, 0.107), (0.0001, 0.106)], water
    )
    for k in range(4):
        ice = mat('Cloudy cracked ice', 'd9e9e9', 0.13, 0.02)
        ice.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value = 0.56
        box(
            gx + rng.uniform(-0.019, 0.019),
            gy + rng.uniform(-0.018, 0.018),
            0.896 + rng.uniform(-0.009, 0.009),
            0.033,
            0.027,
            0.030,
            ice,
            0.006,
            rng.uniform(-1, 1),
        )
    for k in range(107):
        a = rng.uniform(0, TAU)
        z = rng.uniform(0.017, 0.142)
        r = 0.038 + 0.01 * z / 0.154
        size = rng.uniform(0.0006, 0.0026)
        ell(gx + r * cos(a), gy + r * sin(a), 0.771 + z, size, size, size * 1.4, clear, 8, 5)
    ang = -0.173
    u = Vector((cos(ang), sin(ang), 0))
    v = Vector((-sin(ang), cos(ang), 0))
    root = Vector((0.300, -0.30, 0.7735))
    gold = mat('Card gilt foil', 'e8c589', 0.28, 0.46, 0.22)
    rounded_panel(
        root,
        u,
        v,
        0.150,
        0.087,
        0.0018,
        0.006,
        coated('Oxblood magnetic membership card', '962f32', 0.27, 0.14),
    )
    for off in [-0.036, 0.036]:
        tube([root + u * dx + v * off + Vector((0, 0, 0.0008)) for dx in [-0.064, 0.064]], 0.0007, gold)
    for text, off, size in [('COMMERCE', 0.009, 0.020), ("PLAYER’S CLUB", -0.019, 0.012)]:
        panel_letters(text, root + v * off + Vector((0, 0, 0.001)), u, v, size, gold)
    light((-1.5, 0.86, 2.47), (0.0, 0, 0.77), 97, 'fff0d6', 1.65)
    light((1, -1, 1.93), (-0.1, -0.1, 0.76), 24, 'c2d1dc', 1.44)


def citadel_drive():
    camera((0, 0, 1.46), (0.05, 125, 1.7), 31, 40)
    scenery('citadel_freeway', 0, 1.38)
    citadel_architecture()
    # A galvanized cantilever and a sign built from two riveted retroreflective aluminum panels.
    y = 30.6
    z = 6.8
    x = 7.55
    galvanised = mat('Traffic gantry galvanized truss', 'b6b7ae', 0.39, 0.74, texture=47)
    green = mat('Caltrans engineer grade green', '286342', 0.52, 0.12, texture=65)
    white = mat('Retroreflective sign legend', 'efefe0', 0.42, 0.09, 0.38)
    for yy in [y, y + 0.63]:
        rod((14.8, yy, -1.92), (14.8, yy, 7.39), 0.204, 0.176, galvanised, 24)
        for zz in [6.66, 7.32]:
            rod((1.57, yy, zz), (14.85, yy, zz), 0.078, 0.083, galvanised, 16)
        for j in range(15):
            a = 1.65 + j * 0.87
            rod(
                (a, yy, 6.68 if j % 2 == 0 else 7.31),
                (a + 0.87, yy, 7.31 if j % 2 == 0 else 6.68),
                0.040,
                0.041,
                galvanised,
                12,
            )
    for j in range(9):
        a = 1.65 + j * 1.62
        rod((a, y, 7.3), (a + 0.72, y + 0.63, 7.3), 0.044, 0.044, galvanised, 12)
    root = Vector((x, y - 0.13, z))
    u = Vector((1, 0, 0))
    v = Vector((0, 0, 1))
    n = u.cross(v)
    w, h = 8.15, 2.24
    rounded_panel(root, u, v, w, h, 0.13, 0.085, galvanised)
    rounded_panel(root + n * 0.018, u, v, w - 0.075, h - 0.075, 0.016, 0.065, white)
    rounded_panel(root + n * 0.037, u, v, w - 0.16, h - 0.16, 0.018, 0.049, green)
    panel_letters('TELEGRAPH RD', root + n * 0.062 + v * 0.11, u, v, 0.734, white)
    panel_letters('COMMERCE', root + n * 0.062 - v * 0.58, u, v, 0.55, white)
    for dx in [-3.79, 0, 3.79]:
        for dz in [-0.91, 0.94]:
            q = root + n * 0.063 + u * dx + v * dz
            ell(*q, 0.019, 0.009, 0.019, galvanised, 12, 6)
    tab = root + v * 1.42 + u * 2.81
    rounded_panel(tab, u, v, 2.29, 0.62, 0.065, 0.048, white)
    rounded_panel(tab + n * 0.012, u, v, 2.23, 0.56, 0.010, 0.037, green)
    shield = tab - u * 0.63 + n * 0.027
    mesh(
        mat('Interstate blue enamel', '244d83', 0.43, 0.16),
        [
            shield + u * a + v * b
            for a, b in [(-0.197, 0.137), (0.197, 0.137), (0.181, -0.087), (0, -0.213), (-0.181, -0.087)]
        ],
        [(0, 1, 2, 3, 4)],
    )
    mesh(
        mat('Interstate red crown', 'ba3d3d', 0.43, 0.13),
        [
            shield + n * 0.002 + u * a + v * b
            for a, b in [(-0.197, 0.136), (0.197, 0.136), (0.205, 0.215), (-0.205, 0.215)]
        ],
        [(0, 1, 2, 3)],
    )
    panel_letters('5', shield + n * 0.005 - v * 0.104, u, v, 0.277, white)
    panel_letters('SOUTH', tab + n * 0.030 + u * 0.28 - v * 0.102, u, v, 0.275, white)
    # Passenger-side windscreen corner: moulded rubber seal with a slender glass highlight.
    tube(
        [(1.22, 1.34, 1.09), (1.06, 1.28, 1.35), (0.89, 1.22, 1.64), (0.78, 1.16, 1.81)],
        0.026,
        mat('Windshield weatherstrip', '272d2c', 0.42, texture=83),
    )
    light((4, 16, 9), (7, y, z), 720, 'ffecd4', 8)


def location_projection(atlas, strength):
    """Reproject the distant photography onto architectural solids, including in secondary rays."""
    scene = bpy.context.scene
    cam = scene.camera
    bpy.context.view_layer.update()
    frame = cam.data.view_frame(scene=scene)
    halfx = max(p.x / abs(p.z) for p in frame)
    halfy = max(p.y / abs(p.z) for p in frame)
    material = textured('Physical location projection ' + atlas, atlas)
    tree = material.node_tree

    def vector_op(operation):
        q = tree.nodes.new('ShaderNodeVectorMath')
        q.operation = operation
        return q

    delta = vector_op('SUBTRACT')
    tree.links.new(tree.nodes.new('ShaderNodeNewGeometry').outputs['Position'], delta.inputs[0])
    delta.inputs[1].default_value = cam.location
    axes = []
    for axis in [(1, 0, 0), (0, 1, 0), (0, 0, -1)]:
        dot = vector_op('DOT_PRODUCT')
        tree.links.new(delta.outputs[0], dot.inputs[0])
        dot.inputs[1].default_value = cam.matrix_world.to_3x3() @ Vector(axis)
        axes.append(dot.outputs['Value'])
    combine = tree.nodes.new('ShaderNodeCombineXYZ')
    for axis, half, span in [(0, halfx, 0.94), (1, halfy, 0.996)]:
        divide = tree.nodes.new('ShaderNodeMath')
        divide.operation = 'DIVIDE'
        tree.links.new(axes[axis], divide.inputs[0])
        tree.links.new(axes[2], divide.inputs[1])
        offset = tree.nodes.new('ShaderNodeMath')
        offset.operation = 'MULTIPLY_ADD'
        tree.links.new(divide.outputs[0], offset.inputs[0])
        offset.inputs[1].default_value = span / (2 * half)
        offset.inputs[2].default_value = 0.5
        tree.links.new(offset.outputs[0], combine.inputs[axis])
    tex = next(q for q in tree.nodes if q.type == 'TEX_IMAGE')
    tree.links.new(combine.outputs[0], tex.inputs['Vector'])
    emit = tree.nodes.new('ShaderNodeEmission')
    tree.links.new(tex.outputs[0], emit.inputs[0])
    emit.inputs[1].default_value = strength
    mix = tree.nodes.new('ShaderNodeMixShader')
    tree.links.new(tree.nodes.new('ShaderNodeLightPath').outputs['Is Camera Ray'], mix.inputs[0])
    tree.links.new(tree.nodes.get('Principled BSDF').outputs[0], mix.inputs[1])
    tree.links.new(emit.outputs[0], mix.inputs[2])
    tree.links.new(mix.outputs[0], tree.nodes.get('Material Output').inputs[0])
    return material


def citadel_architecture():
    limestone = location_projection('citadel_freeway', 1.38)
    # Shallow cast-stone relief, engaged columns and crenellation of the old tire factory.
    box(-31, 67, 3.85, 7.6, 96, 7.7, limestone, 0.11)
    for y in [24, 48, 68]:
        box(-29.7, y, 6.65, 7.1, 6.8, 13.3, limestone, 0.16)
        box(-29.7, y, 12.9, 7.7, 7.3, 0.64, limestone, 0.08)
        for k in range(-3, 4):
            box(-26.1, y + k * 0.93, 13.36, 0.49, 0.55, 0.65, limestone, 0.08)
    for i in range(38):
        y = 20 + i * 2.5
        box(-27.09, y, 4.34, 0.6, 0.73, 6.0, limestone, 0.13)
        box(-27.1, y, 7.83, 0.69, 1.42, 0.58, limestone, 0.09)
    for z in [1.28, 6.88, 7.35]:
        box(-27.06, 67, z, 0.55, 96, 0.20, limestone, 0.04)
    # The camera-projected asphalt, divider and palace feed the sign's contact shadows and reflections.
    box(-3.6, 70, -0.091, 34.8, 180, 0.18, limestone)
    verts = [
        (x + max(y, 0) * 0.018, y, z)
        for y in [-4, 138]
        for x, z in [(-8.14, 0), (-8.02, 0.24), (-8.21, 0.78), (-8.47, 0.78)]
    ]
    mesh(limestone, verts, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6)], 0.035)


def chip_stack(x, y, z, count, large=False):
    r, h = (0.0233, 0.0035) if large else (0.0203, 0.00325)
    body = mat(
        'Ivory hundred cheque' if large else 'Commerce marigold cheque',
        'ede5d4' if large else 'ffcd32',
        0.48,
        0.035,
        texture=130,
    )
    insert = mat('Clay chip edge spots ' + str(large), '48697e' if large else 'bd5531', 0.50, 0.03)
    inlay = mat('Chip inlay cream', 'f5eac4', 0.46)
    ink = mat('Chip inlay ink', '344348', 0.56)
    for j in range(count):
        cx = x + 0.00045 * sin(j * 1.81)
        cy = y + 0.00046 * cos(j * 1.43)
        base = z + j * h
        turned(
            'Beveled clay cheque',
            cx,
            cy,
            base,
            [
                (0.0001, 0.0001),
                (r - 0.0007, 0.0001),
                (r, 0.0005),
                (r, h - 0.00055),
                (r - 0.00065, h - 0.00012),
                (0.0001, h - 0.00012),
            ],
            body,
            segments=42,
        )
        for k in range(6):
            a = k * TAU / 6 + j * 0.32
            mesh(
                insert,
                [
                    (cx + rr * cos(phi), cy + rr * sin(phi), base + zz)
                    for rr, phi, zz in [
                        (r + 0.00005, a, 0.0004),
                        (r + 0.00005, a + 0.19, 0.0004),
                        (r + 0.00005, a + 0.19, h - 0.0005),
                        (r + 0.00005, a, h - 0.0005),
                    ]
                ],
                [(0, 1, 2, 3)],
            )
    top = z + count * h
    for k in range(6):
        a = k * TAU / 6 + (count - 1) * 0.32
        mesh(
            insert,
            [
                (cx + rr * cos(phi), cy + rr * sin(phi), top)
                for rr, phi in [
                    (r - 0.004, a),
                    (r - 0.0008, a),
                    (r - 0.0008, a + 0.19),
                    (r - 0.004, a + 0.19),
                ]
            ],
            [(0, 1, 2, 3)],
        )
    turned(
        'Denomination centre inlay',
        cx,
        cy,
        top,
        [(0.0001, 0), (r * 0.68, 0), (r * 0.69, 0.00012), (0.0001, 0.00015)],
        inlay,
        segments=48,
    )
    panel_letters(
        '$100' if large else '$5',
        (cx, cy - 0.003, top + 0.0004),
        (1, 0, 0),
        (0, 1, 0),
        0.0099 if large else 0.011,
        ink,
    )


def commerce_floor():
    camera((0, -1.52, 1.40), (0, 13, -0.27), 30, 2.25)
    bpy.context.scene.camera.data.dof.aperture_fstop = 11
    scenery('commerce_room', 0, 1.22)
    shell = location_projection('commerce_room', 1.22)
    box(0, 37, -0.085, 74, 98, 0.17, shell)
    box(0, 37, 6.17, 74, 98, 0.25, shell, 0.045)
    for j in range(15):
        y = 4 + j * 5.8
        box(0, y, 5.95, 74, 0.29, 0.31, shell, 0.04)
        for x in [-29, -17, -5, 7, 19, 31]:
            box(x, y, 3.0, 0.38, 0.38, 6.0, shell, 0.035)
    # 240 physical racetrack tops and central pedestals establish the ballroom's depth.
    for row in range(20):
        for col in range(12):
            x = (col - 5.5) * 4.18 + (row % 2) * 0.7
            y = 5.4 + row * 3.35
            turned(
                'Tournament rail',
                x,
                y,
                0.72,
                [
                    (0.0001, 0),
                    (1.16, 0),
                    (1.23, 0.043),
                    (1.21, 0.105),
                    (1.14, 0.123),
                    (0.99, 0.105),
                    (0.0001, 0.105),
                ],
                shell,
                0.54,
                28,
            )
            box(x, y, 0.37, 0.52, 0.40, 0.74, shell, 0.08)
    # The nearest table is independent upholstery, wood, cloth, foil and clay.
    cx, cy = -0.61, -0.14
    rx, ry = 1.42, 0.69
    leather = mat('Padded bottle leather', '563c2e', 0.38, 0.04, texture=142)
    wood = grain_wood('Rail inlaid American walnut', '80583c')
    felt = mat('Commerce emerald speed cloth', '246650', 0.90, texture=145)
    turned(
        'Casino stitched rail',
        cx,
        cy,
        0.76,
        [
            (0.001, -0.125),
            (rx - 0.06, -0.125),
            (rx - 0.01, -0.091),
            (rx, -0.037),
            (rx - 0.015, -0.006),
            (rx - 0.052, 0.014),
            (rx - 0.102, 0.018),
            (rx - 0.135, -0.001),
            (rx - 0.150, -0.016),
        ],
        leather,
        ry / rx,
    )
    turned(
        'Walnut racetrack',
        cx,
        cy,
        0.76,
        [(rx - 0.15, -0.018), (rx - 0.15, -0.013), (rx - 0.29, -0.013), (rx - 0.30, -0.015)],
        wood,
        ry / rx,
    )
    turned(
        'Table cloth',
        cx,
        cy,
        0.76,
        [(rx - 0.30, -0.016), (rx - 0.30, -0.012), (0.001, -0.012)],
        felt,
        ry / rx,
    )
    for rad in [rx - 0.044, rx - 0.111]:
        points = [
            (cx + rad * cos(i * TAU / 130), cy + rad * (ry / rx) * sin(i * TAU / 130), 0.774)
            for i in range(131)
        ]
        tube(points, 0.0008, mat('Leather saddle stitch', 'ad957f', 0.75))
    # A brass and black cup well seats into the wooden racetrack.
    rimx, rimy = 0.55, 0.08
    turned(
        'Metal cup well',
        rimx,
        rimy,
        0.748,
        [
            (0.029, 0.001),
            (0.041, 0.001),
            (0.045, 0.003),
            (0.046, 0.006),
            (0.041, 0.007),
            (0.038, 0.005),
            (0.037, 0.003),
        ],
        alloy,
    )
    turned('Black interior of cup well', rimx, rimy, 0.748, [(0.037, 0.002), (0.0001, 0.002)], iron)
    for row in range(2):
        for col in range(7):
            chip_stack(
                -0.54 + col * 0.047, 0.068 + row * 0.046, 0.748, 8 + (col * 7 + row * 5) % 12, large=col > 4
            )
    chip_stack(-0.159, 0.067, 0.748, 3, True)
    # Two sample cheques lean on the front stacks; their lower rims touch the cloth.
    for x, denom in [(-0.34, '$5'), (-0.263, '$100')]:
        large = denom == '$100'
        radius = 0.027 if large else 0.023
        face = Vector((0, -0.946, 0.324))
        right = Vector((1, 0, 0))
        up = face.cross(right)
        cg = Vector((x, 0.039, 0.748 + radius * up.z))
        clay = mat('Display ivory' if large else 'Display yellow', 'eee7d3' if large else 'f7c735', 0.47)
        accent = mat('Display inserts ' + denom, '35536c' if large else '9c4529', 0.51)
        rod(cg - face * 0.0036, cg, radius, radius, clay, 64)
        rod(cg, cg + face * 0.0004, radius * 0.72, radius * 0.72, mat('Inlay white', 'f6efd7', 0.48), 64)
        for j in range(7):
            a = TAU * j / 7
            mesh(
                accent,
                [
                    cg + face * 0.00025 + rr * (right * cos(theta) + up * sin(theta))
                    for rr, theta in [
                        (radius * 0.79, a),
                        (radius * 0.982, a),
                        (radius * 0.982, a + 0.20),
                        (radius * 0.79, a + 0.20),
                    ]
                ],
                [(0, 1, 2, 3)],
            )
        panel_letters(denom, cg + face * 0.0007 - up * 0.0054, right, up, 0.0155, accent)
        panel_letters('COMMERCE', cg + face * 0.00075 + up * 0.008, right, up, 0.0049, accent)
    # A suspended metal housing, glass LCD pixel face, separate lines of lit tournament information.
    root = Vector((4.48, 13.4, 2.93))
    u = Vector((1, 0, 0))
    v = Vector((0, 0, 1))
    n = u.cross(v)
    case = mat('Tournament display housing', '292b2a', 0.31, 0.58, texture=65)
    board = coated('Screen charcoal glass', '172122', 0.31, 0.10)
    amber = mat('Scoreboard amber pixels', 'f4bf69', 0.36, 0.06, 1.55)
    pale = mat('Scoreboard backlight', 'dfebe2', 0.38, 0.06, 1.55)
    rounded_panel(root, u, v, 4.18, 1.55, 0.13, 0.060, case)
    rounded_panel(root + n * 0.008, u, v, 4.05, 1.43, 0.006, 0.033, board)
    for a in [-1.48, 1.48]:
        rod(
            root + u * a + Vector((0, 0.04, 0.75)),
            (root.x + a, root.y + 0.04, 5.99),
            0.017,
            0.017,
            alloy,
            12,
        )

    def line(txt, z, size, material):
        panel_letters(txt, root + n * 0.015 + v * (1.62 * z), u, v, size * 1.62, material)

    line('THE COMMERCE  /  TOURNAMENTS', 0.303, 0.074, amber)
    line('$400  DEEPSTACK', 0.065, 0.212, pale)
    line('TABLE 12   ·   ANTE', -0.127, 0.128, amber)
    panel_letters('LEVEL 04  /  WAITLIST', root + n * 0.014 - u * 0.77 - v * 0.50, u, v, 0.110, pale)
    light((-1.1, -0.5, 2.83), (-0.31, 0.1, 0.75), 115, 'ffdda9', 1.45)
    light((1.3, 1.0, 2.32), (-0.25, 0.1, 0.75), 54, 'd6e6e1', 1.30)


def commerce_rooftop():
    camera((0, 0, 17.32), (0, 96, 11.6), 30, 28)
    scenery('commerce_basin', 0, 1.19)
    concrete = mat('Parking deck weathered aggregate', '7c7771', 0.83, 0.03, texture=28)
    sill = mat('Parapet cap and drip course', '817d75', 0.63, 0.03, texture=63)
    steel = mat('Parking rail galvanized', '94928a', 0.32, 0.78, texture=60)

    # Taper the deck along the upper edge so it cannot appear beyond the parapet.
    def edge(x):
        return 2.91 - 0.94 * x

    near = -10
    mesh(
        concrete,
        [(-12, near, 15.64), (12, near, 15.64), (12, edge(12), 15.64), (-12, edge(-12), 15.64)],
        [(0, 1, 2, 3)],
    )
    for j in range(-6, 7):
        x = j * 2.10
        x1 = x + 2.093
        verts = [
            (xx, edge(xx) + off, z)
            for z in [15.54, 16.14]
            for xx, off in [(x, -0.10), (x1, -0.10), (x1, 0.13), (x, 0.13)]
        ]
        mesh(concrete, verts, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], 0.017)
        tube([(x, edge(x) - 0.11, 16.147), (x1, edge(x1) - 0.11, 16.147)], 0.027, sill)
        xx = x + 0.46
        rod((xx, edge(xx), 16.15), (xx, edge(xx), 16.56), 0.023, 0.023, steel, 16)
        box(xx, edge(xx), 16.154, 0.12, 0.095, 0.013, steel, 0.003, -0.48)
        for dx in [-0.04, 0.04]:
            ell(xx + dx, edge(xx), 16.169, 0.007, 0.007, 0.005, alloy, 12, 6)
    for z, r in [(16.37, 0.013), (16.55, 0.032)]:
        rod((-12, edge(-12), z), (12, edge(12), z), r, r, steel, 24)
    yellow = mat('Parking bay yellow paint', 'bda65a', 0.79, texture=34)
    for x in [-2.55, 0.05, 2.65]:
        end = edge(x) - 0.24
        box(x, (end + near) / 2, 15.644, 0.080, end - near, 0.007, yellow, 0.001)
    # A deck-mounted cutoff luminaire defines the foreground parking structure.
    lx, ly = -2.66, 5.00
    lamp_case = mat('Bronze floodlight housing', '55493e', 0.36, 0.52)
    lamp_face = mat('Amber parking deck luminaire', 'ffd3a3', 0.25, 0.09, 5.4)
    box(lx, ly, 15.77, 0.38, 0.36, 0.26, concrete, 0.027)
    rod((lx, ly, 15.90), (lx, ly, 18.36), 0.061, 0.047, steel, 20)
    tube([(lx, ly, 18.30), (lx + 0.11, ly, 18.39), (lx + 0.41, ly, 18.39)], 0.035, steel)
    box(lx + 0.39, ly, 18.39, 0.42, 0.22, 0.094, lamp_case, 0.025, -0.14)
    box(lx + 0.39, ly - 0.021, 18.339, 0.34, 0.152, 0.013, lamp_face, 0.008, -0.14)
    light((lx + 0.39, ly, 18.32), (-1.1, 1.42, 15.64), 280, 'ffbb77', 0.28)
    # Off-axis practical light grazes the galvanized top tube and concrete.
    light((-4.5, -1.2, 18.6), (0, 2.58, 16.03), 324, 'ffc382', 2.0)
    light((2, 3.1, 18), (-0.6, 2.2, 16.21), 46, '779cc9', 1.8)


# Close tabletop lenses see the inlays, clay mouldings and individual paper edges.
# UV rectangles here use pixel coordinates from the upper left of the shared print sheet.
# The playing-card faces are Byron Knoll's public-domain deck. The currency sample is
# the U.S. Currency Education Program's Series 2013 face (uscurrency.gov/media/65).
def montage_uv(rect, u, v):
    x, y, w, h = rect
    return ((x + u * w) / 2048, 1 - (y + (1 - v) * h) / 1536)


def print_stock():
    m=textured('Lithographic inks on stock', 'montage_print.png')
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.62
    shader.inputs['Specular IOR Level'].default_value=.18
    return m


def flat_axes(yaw):
    return Vector((cos(yaw), sin(yaw), 0)), Vector((-sin(yaw), cos(yaw), 0))


def printed_card(center, width, height, yaw, rect, radius=0.003):
    u, v = flat_axes(yaw)
    center = Vector(center)
    edge = []
    for sx, sy, start in [(1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)]:
        for j in range(8):
            a = start + j * pi / 14
            edge.append((sx * (width / 2 - radius) + radius * cos(a),
                         sy * (height / 2 - radius) + radius * sin(a)))
    uv_mesh('Printed stock', [center + u * x + v * y for x, y in edge],
            [tuple(range(len(edge)))], [montage_uv(rect, x / width + .5, y / height + .5) for x, y in edge],
            print_stock())
    rounded_panel(center - Vector((0, 0, .000035)), u, v, width, height, .00032, radius,
                  mat('Stock cut edge', 'ddd4bc', .72))


def montage_lens(eye, aim, lens, focus, fstop, room_strength, uv_top=.90, room_crop=(.06,.94,-1.43)):
    camera(eye, aim, lens, focus)
    scene = bpy.context.scene
    cam = scene.camera
    cam.data.dof.aperture_fstop = fstop
    cam.data.dof.aperture_blades = 8
    bpy.context.view_layer.update()
    frame = cam.data.view_frame(scene=scene)
    xx = max(p.x / abs(p.z) for p in frame) * 5
    yy = max(p.y / abs(p.z) for p in frame) * 5
    # Overscan the lens aperture; a film-gate-sized plane leaves a thin sky fringe in defocus.
    left,right,bottom=room_crop
    corners=[(-1.10,-1.10),(1.10,-1.10),(1.10,1.10),(-1.10,1.10)]
    background=uv_mesh('Commerce hall beyond the rail',
            [cam.matrix_world @ Vector((x * xx, y * yy, -5)) for x, y in corners],
            [(0, 1, 2, 3)], [(left+(x+1)*.5*(right-left),bottom+(y+1)*.5*(uv_top-bottom)) for x,y in corners],
            textured('Ballroom practicals in deep focus falloff', 'commerce_room', room_strength))
    # The matte describes the distant view. Only the physical practicals light the cloth.
    background.visible_diffuse = background.visible_shadow = False
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = -.42
    scene.cycles.max_bounces = 9
    scene.cycles.transmission_bounces = 7


def clear_resin(name, tint, roughness, ior):
    m = mat(name, tint, roughness)
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Transmission Weight'].default_value = 1
    shader.inputs['IOR'].default_value = ior
    return m


def montage_chip_data(value):
    name = 'Inlaid Commerce cheque ' + str(value)
    data = bpy.data.meshes.get(name)
    if data:
        return data
    index = (5, 25, 100).index(value)
    r = .0219 if value == 100 else .0196
    h = .00318
    base = ('ffd023', '713396', 'fffdf2')[index]
    edges = [('b53a30', '1c5172'), ('cca263', 'd4afc9'), ('f5f1e4', 'dedbd3')][index]
    finishes = [mat(name + ' clay', base, .51, texture=850),
                mat(name + ' insert A', edges[0], .52), mat(name + ' insert B', edges[1], .48), print_stock()]
    # Molded spots continue over the radiused lip onto both faces. Each chip
    # references this same closed mesh so a full rack costs 100 small transforms.
    n = 80
    profile = [(.668, -h/2), (.81, -h/2), (.98, -h/2), (1, -h/2+.00037),
               (1, h/2-.00037), (.98, h/2), (.81, h/2), (.668, h/2)]
    vertices = [(r * s * cos(j*TAU/n), r*s*sin(j*TAU/n), z) for s,z in profile for j in range(n)]
    faces, indices = [], []
    for ring in range(len(profile)-1):
        for j in range(n):
            a, b = ring*n+j, ring*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
            spot = j % 20
            indices.append((1 if spot < 3 else 2 if 4 <= spot < 7 else 0) if 1 <= ring <= 5 else 0)
    faces.extend([tuple(reversed(range(n))), tuple(range((len(profile)-1)*n, len(profile)*n))])
    indices.extend([3,3])
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    for m in finishes:
        data.materials.append(m)
    data.polygons.foreach_set('material_index', indices)
    uv = data.uv_layers.new()
    for p in list(data.polygons)[-2:]:
        for loop in p.loop_indices:
            j = data.loops[loop].vertex_index % n
            uv.data[loop].uv = montage_uv((index*512+2,2,508,508), .5+.5*cos(j*TAU/n), .5+.5*sin(j*TAU/n))
    return data


def cheque(value, center, heading=0, tilt=0, spin=0):
    obj = bpy.data.objects.new('Commerce $' + str(value), montage_chip_data(value))
    bpy.context.collection.objects.link(obj)
    obj.location = center
    obj.rotation_mode = 'QUATERNION'
    obj.rotation_quaternion = Euler((tilt, 0, heading)).to_quaternion() @ Quaternion((0,0,1), spin)


def cheque_stack(x, y, z, value, count, yaw=0, spread=.00042):
    for j in range(count):
        cheque(value, (x+spread*sin(j*2), y+spread*cos(j*1.78), z+.00159+j*.00318),
               spin=yaw if j == count-1 else rng.uniform(-pi,pi))


def montage_table():
    felt = mat('Woven emerald billiard baize','105238',.91,texture=680)
    t=felt.node_tree
    cloth=t.nodes.get('Principled BSDF')
    cloth.inputs['Sheen Weight'].default_value=.035
    cloth.inputs['Specular IOR Level'].default_value=.11
    t.links.remove(cloth.inputs['Roughness'].links[0])
    cloth.inputs['Roughness'].default_value=.92
    weave=t.nodes.new('ShaderNodeTexWave')
    weave.bands_direction='DIAGONAL'
    weave.inputs['Scale'].default_value=270
    weave.inputs['Distortion'].default_value=1.3
    t.links.new(t.nodes.get('Texture Coordinate').outputs['Object'],weave.inputs['Vector'])
    bump=t.nodes.get('Bump')
    t.links.new(weave.outputs['Fac'],bump.inputs['Height'])
    bump.inputs['Distance'].default_value=.00013
    leather = mat('Fine black grained leather','211e1b',.40,texture=760)
    brass = mat('Satin cupholder brass','ab8450',.27,.78,texture=230)
    cy, rx, scale_y = .16, 1.03, .470
    turned('Padded oval rail', 0,cy,0,[(rx-.11,-.018),(rx-.10,.010),(rx-.08,.031),(rx-.043,.036),
           (rx-.015,.029),(rx,.009),(rx,-.042),(rx-.04,-.061)], leather,scale_y,144)
    turned('Table cloth',0,cy,0,[(.00001,0),(rx-.073,0),(rx-.073,-.016)],felt,scale_y,144)
    thread=mat('Warm grey saddle stitching','918476',.77)
    for j in range(410):
        a, b = TAU*j/410, TAU*(j+.58)/410
        rod(((rx-.070)*cos(a),cy+(rx-.070)*scale_y*sin(a),.0354),
            ((rx-.070)*cos(b),cy+(rx-.070)*scale_y*sin(b),.0354),.00040,.00040,thread,5)
    ink = mat('Screen-printed betting oval','dbdeba',.9,texture=1350)
    for rad, weight in [(.744,.0016),(.753,.00042)]:
        tube([(rad*cos(j*TAU/180),cy+rad*.335*sin(j*TAU/180),.00002) for j in range(181)],weight,ink)
    foil = mat('Worn gold baize printing','a5a26a',.79)
    for y, txt, size in [(.335,'T H E    C O M M E R C E',.021),(.317,'C A S I N O     &     H O T E L',.008)]:
        panel_letters(txt,(0,y,.00012),(1,0,0),(0,1,0),size,foil)
    return brass


def cage_stone():
    m = mat('Polished verde alpi with calcite veins','294638',.22,.10,texture=180)
    t = m.node_tree
    p = t.nodes.get('Principled BSDF')
    veins = t.nodes.new('ShaderNodeTexNoise')
    veins.inputs['Scale'].default_value = 5.0
    veins.inputs['Distortion'].default_value = .37
    veins.inputs['Detail'].default_value = 5.0
    mapping = t.nodes.new('ShaderNodeVectorMath')
    mapping.operation = 'MULTIPLY'
    mapping.inputs[1].default_value = (1.45,5.7,1)
    t.links.new(t.nodes.get('Texture Coordinate').outputs['Object'],mapping.inputs[0])
    t.links.new(mapping.outputs[0],veins.inputs['Vector'])
    stone = t.nodes.new('ShaderNodeValToRGB')
    ramp = stone.color_ramp
    ramp.elements[0].color, ramp.elements[1].color = rgb('142b24'),rgb('29483b')
    for position, color in [(.31,'294338'),(.412,'456456'),(.468,'244134'),(.487,'71806b'),
                            (.494,'c7bc9b'),(.501,'667768'),(.514,'395948'),(.573,'22392f'),(.63,'526956')]:
        ramp.elements.new(position).color = rgb(color)
    t.links.new(veins.outputs['Fac'],stone.inputs[0])
    t.links.new(stone.outputs[0],p.inputs['Base Color'])
    p.inputs['Coat Weight'].default_value = .38
    p.inputs['Coat Roughness'].default_value = .16
    return m


def cash_note(x,y,z,yaw):
    u,v=flat_axes(yaw)
    pos=Vector((x,y,z))
    w,h=.155,.065
    # Slightly raised tips and individually offset corners catch the light at the fan.
    coords=[(i/12,j/4) for j in range(5) for i in range(13)]
    def position(a,b):
        curl=.00045*(2*a-1)**4*(.4+.6*b)
        return pos+u*((a-.5)*w)+v*((b-.5)*h)+Vector((0,0,curl))
    faces=[(j*13+i,j*13+i+1,j*13+i+14,j*13+i+13) for j in range(4) for i in range(12)]
    uv_mesh('Cotton note, printed face', [position(a,b) for a,b in coords],faces,coords,
            textured('Series 2013 engraved paper', 'montage_hundred'))
    box(x,y,z-.000085,w-.00025,h-.00015,.00016,mat('Cotton note deckle','bdbfa4',.84),yaw=yaw)


def strapped_cash(x,y,z,yaw,count):
    for j in range(count):
        cash_note(x+.00053*sin(j*2.7),y+.00065*cos(j*1.89),z+j*.00019,yaw+.004*sin(j))
    u,v=flat_axes(yaw)
    pos=Vector((x,y,z+count*.00019+.00048))+u*.034
    band=mat('Mustard bank strap','deb653',.75,texture=1000)
    ink=mat('Bank strap umber ink','49402d',.79)
    box(*pos,.026,.0663,.00036,band,yaw=yaw)
    for side in [-1,1]:
        edge=pos+v*side*.0331
        box(edge.x,edge.y,z+count*.00019/2,.026,.00031,count*.00019+.00089,band,yaw=yaw)
    for offset in [-.0107,.0107]:
        p=pos+u*offset+Vector((0,0,.00025))
        box(*p,.00055,.065,.00010,ink,yaw=yaw)
    for offset,word,size in [(-.006,'CASH SERVICES',.0026),(-.0024,f'${count*100:,}',.0084),(.005,'USD  /  VERIFIED',.0023)]:
        panel_letters(word,pos-u*offset+Vector((0,0,.00031)),v,-u,size,ink)


def montage_cage():
    montage_lens((.064,-.548,.236),(0,.015,.041),44,.578,6.3,.94,.89)
    brass=mat('Brushed teller brass','aa844d',.29,.76,texture=1300)
    dark=mat('Oxidised bronze frame','4d4031',.34,.74,texture=220)
    gold=mat('Engraved cage inlay','e3c486',.36,.57)
    lamp=mat('Teller downlight opal','ffdfab',.26,.04,4.5)
    box(0,-.15,-.031,2.6,1.05,.062,cage_stone(),.015)
    for y in [-.231,.14]:
        box(0,y,.00012,2.6,.00125,.00030,brass)
    # Teller gate with rolled brass bars, fixing collars, a pass-through and numbered wicket.
    for i in range(-11,12):
        x=i*.044-.018
        low=.065 if abs(x)<.183 else .009
        rod((x,.205,low),(x,.205,.59),.0027,.0027,brass,24)
        turned('Bar ferrule',x,.205,low,[(.005,0),(.005,.002),(.0038,.0035),(.0033,.009)],brass,segments=24)
    for z in [.067,.139,.35]:
        box(0,.205,z,1.25,.014,.010,dark,.002)
        box(0,.196,z+.001,1.24,.003,.004,brass,.001)
    for x in [-.372,.315]:
        box(x,.21,.22,.030,.044,.43,brass,.003)
        for z in [.04,.122,.295]:
            ell(x,.187,z,.0037,.0019,.0037,dark,16,8)
    box(-.014,.191,.143,.204,.009,.032,dark,.003)
    for z in [.129,.157]:
        box(-.014,.185,z,.193,.0016,.00085,gold)
    textsign('C A S H I E R    /    0 4',-.014,.184,.138,.014,gold)
    box(.177,.198,.109,.112,.009,.029,dark,.0024)
    box(.177,.192,.109,.106,.003,.024,mat('Payout display louver','171d1a',.33),.001)
    digits=mat('Amber payout display phosphor','ffc671',.39,.04,.9)
    textsign('$3,600    /    PAID',.177,.189,.105,.0105,digits)
    for x in [-.237,.255]:
        turned('Cage downlight',x,.188,.146,[(.020,0),(.020,.002),(.013,.012),(.009,.015)],brass)
        turned('Opal lens',x,.188,.145,[(.00001,0),(.018,0),(.019,.001)],lamp)
    # Frosted deal tray with a clear rolled lip and fine brass edging.
    frost=clear_resin('Acid-etched deal tray','d7e1d4',.24,1.49)
    tray=Vector((-.055,-.001,.0035))
    u,v=flat_axes(.068)
    rounded_panel(tray,u,v,.289,.178,.0035,.023,dark)
    rounded_panel(tray+Vector((0,0,.001)),u,v,.287,.176,.001,.021,brass)
    rounded_panel(tray+Vector((0,0,.0014)),u,v,.281,.170,.0004,.019,
                  mat('Sea glass tray lining','92a69e',.48,.19,texture=1750))
    rounded_panel(tray+Vector((0,0,.0040)),u,v,.281,.170,.0026,.019,frost)
    tray_z=.0081
    for j in range(6):
        cash_note(-.070+j*.003,-.011+j*.004,tray_z+j*.00023,-.52+j*.126)
    strapped_cash(-.036,.035,.0100,.205,20)
    strapped_cash(-.014,-.037,.0148,-.226,10)
    # Two yellow stacks and a smaller purple stack just outside the deal tray.
    for x,y,value,count,spin in [(-.189,.087,5,11,.10),(-.225,.051,5,8,-.11),(-.191,.019,25,6,-.18)]:
        cheque_stack(x,y,.0078 if x>-.20 and y<.05 else .0001,value,count,spin)
    printed_card((.159,-.005,.0010),.103,.165,-.085,(10,923,425,601),.00055)
    light((-.25,-.12,.48),(-.035,0,0),7.2,'ffedd3',.25)
    light((.25,.23,.31),(.015,-.06,0),6,'ffbd75',.16)
    light((.33,-.32,.28),(.07,0,0),2.3,'d6ebfc',.30)


def ice_water(x,y,z,brass):
    cup = clear_resin('Moulded clear polystyrene','f8fcfd',.057,1.49)
    water = clear_resin('Ice water','f3fdff',.026,1.333)
    ice = clear_resin('Clouded ice','eff9fa',.105,1.31)
    cup.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.77
    water.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.63
    turned('Rolled brass cupholder flange',x,y,z,[(.030,0),(.042,0),(.043,.001),(.042,.0028),
           (.034,.003),(.032,.001),(.030,.001)],brass)
    turned('Recess in the cup well',x,y,z,[(.0001,.001),(.033,.001)],iron)
    z+=.0012
    turned('Thin cup, rolled rim and hollow interior',x,y,z,[(.00001,0),(.026,0),(.027,.004),
           (.034,.083),(.035,.090),(.0362,.0908),(.0368,.092),(.0360,.093),(.0345,.0926),
           (.0337,.089),(.0262,.0047),(.0001,.0047)],cup)
    turned('Meniscus',x,y,z,[(.0001,.005),(.026,.005),(.0324,.0738),(.0321,.0741),
           (.0307,.0734),(.0001,.07335)],water)
    for j in range(7):
        a=j*2.398
        d=.016 if j else 0
        box(x+cos(a)*d,y+sin(a)*d,z+.074+.0045*sin(2*a),.019,.018,.022,ice,.004,a)
        for k in range(7):
            rr=rng.uniform(.0003,.0011)
            ell(x+cos(a)*d+rng.uniform(-.006,.006),y+sin(a)*d+rng.uniform(-.006,.006),
                z+.077+rng.uniform(-.006,.006),rr,rr,rr*.7,mat('Trapped ice bubbles','dee8e8',.29),8,4)
    for j in range(62):
        a=rng.uniform(-pi,pi)
        zz=rng.uniform(.014,.077)
        r=.0266+zz*.091
        rr=rng.uniform(.00035,.00135)
        ell(x+r*cos(a),y+r*sin(a),z+zz,rr,rr,rr*rng.uniform(1,1.8),water,10,5)
    for zz in [.009,.012,.016,.019,.081,.084]:
        r=.0267+zz*.09
        turned('Thermoformed foot bead',x,y,z,[(r,zz-.0004),(r+.00055,zz),(r,zz+.0004)],cup)


def montage_pot():
    montage_lens((.103,-.684,.277),(0,.015,.029),39,.724,6.3,1.12,.90)
    brass=montage_table()
    ice_water(-.255,-.070,.0008,brass)
    # The third board spade completes the player's ace-high flush on the river.
    for j in range(5):
        printed_card((-.198+.067*j,.155+.002*sin(j*1.8),.00068),.061,.085,
                     .023*sin(3.8*j),(2+(j+2)*274,525,268,373))
    for j,(x,y,yaw,z) in enumerate([(-.073,-.194,.20,.00064),(-.018,-.194,-.16,.00116)]):
        printed_card((x,y,z),.061,.085,yaw,(2+j*274,525,268,373))
    # Loose cheques, raked stacks and short spills. Drop onto the highest
    # underlying disk so the model retains contact shadows between layers.
    placed=[]
    for row in range(5):
        for col in range(7):
            if (row,col) in [(0,0),(0,1),(0,6),(1,0),(3,6),(4,5),(4,6)]:
                continue
            x=-.155+col*.041+(row%2)*.014+rng.uniform(-.007,.007)
            y=-.107+row*.037+rng.uniform(-.007,.007)
            placed.append((x,y,.00318))
            cheque(5,(x,y,.00159),spin=rng.uniform(-pi,pi))
    for j in range(46):
        # For each drop the centre of mass must be over a supporting coin.
        # This prevents free-floating overhangs where a tall stack barely clips a loose chip.
        for attempt in range(60):
            px,py,_=rng.choice(placed)
            x,y=px+rng.uniform(-.012,.012),py+rng.uniform(-.012,.012)
            neighbors=[((px-x)**2+(py-y)**2,top) for px,py,top in placed if (px-x)**2+(py-y)**2<.0392**2]
            support=max(top for _,top in neighbors)
            if any(d<.017**2 and top==support for d,top in neighbors):
                cheque(5,(x,y,support+.00159),spin=rng.uniform(-pi,pi))
                placed.append((x,y,support+.00318))
                break
    for x,y,count in [(.124,.034,18),(.165,.066,21)]:
        cheque_stack(x,y,0,100,count,-.10)
    for x,y,heading,angle in [(.145,-.008,-.48,.76),(.103,-.012,.53,.61)]:
        cheque(100,(x,y,.00159*cos(angle)+.0219*sin(angle)),heading,angle,-.12)
    for x,y in [(.117,-.125),(.163,-.073),(-.165,-.050)]:
        cheque(5,(x,y,.00159),spin=rng.uniform(-.6,.6))
    # A signed floor plaque and dealer well sit across the community cards.
    u=Vector((1,0,0)); v=Vector((0,.26,.966)).normalized(); n=u.cross(v)
    center=Vector((.253,.292,.044))
    rounded_panel(center,u,v,.136,.077,.006,.006,brass)
    rounded_panel(center+n*.0008,u,v,.131,.072,.001,.004,mat('Table sign enamel','27342f',.33,.13))
    foil=mat('Table sign gold leaf','ead7ae',.34,.31)
    for word,offset,size in [('HOTEL SIDE',.022,.0064),('43',-.006,.030),('$5 / $5    •    HOLD’EM',-.023,.0067)]:
        panel_letters(word,center+n*.0013+v*offset,u,v,size,foil)
    box(.253,.302,.004,.137,.048,.008,brass,.003)
    light((-.24,-.22,.57),(0,-.02,0),8,'ffeacf',.29)
    light((.19,.23,.40),(.04,-.06,0),5.5,'ffdda6',.19)
    light((.28,-.46,.24),(.04,-.04,0),2.1,'d6eaff',.34)


def loaded_chip_rack(x,y,yaw,barrels):
    u,v=flat_axes(yaw)
    def point(s,d,h):
        return Vector((x,y,h))+u*s+v*d
    resin=clear_resin('Optically clear moulded acrylic','f5fffd',.064,1.49)
    # A single solid with five scalloped troughs. The open ends expose the
    # denominations, while light is refracted by the lips and upright end ribs.
    pitch,r=.0460,.0223
    section=[(-.117,.0235),(-.115,.0255)]
    for k in range(5):
        cx=(k-2)*pitch
        for j in range(29):
            a=pi+j*pi/28
            section.append((cx+r*cos(a),.0253+r*sin(a)))
    section.extend([(.115,.0255),(.117,.0235),(.117,.0017),(.114,.0002),(-.114,.0002),(-.117,.0017)])
    n=len(section)
    verts=[point(s,d,h) for d in [-.0374,.0374] for s,h in section]
    faces=[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    faces.extend([tuple(reversed(range(n))),tuple(range(n,2*n))])
    mesh(resin,verts,faces,.0005)
    for d in [-.0377,.0377]:
        p=point(0,d,.0094)
        box(*p,.233,.0031,.0182,resin,.0015,yaw)
        tube([point(-.115,d,.0180),point(.115,d,.0180)],.00104,resin)
    for s in [-.116,.116]:
        tube([point(s,-.036,.0247),point(s,.036,.0247)],.0014,resin)
    for k,values in enumerate(barrels):
        for j,value in enumerate(values):
            z=.0032+(.0219 if value==100 else .0196)
            p=point((k-2)*pitch,-.0313+j*.00330,z)
            cheque(value,p,yaw,pi/2-.032,spin=rng.uniform(-.18,.16) if j==0 else rng.uniform(-pi,pi))


def car_keys(x,y,yaw):
    u,v=flat_axes(yaw)
    def at(a,b,z):
        return Vector((x,y,z))+u*a+v*b
    nickel=mat('Nickel plated key blade','bbc2bf',.23,.88,texture=340)
    rubber=mat('Carbon key fob rubber','1d2325',.51,texture=620)
    shell=mat('Lacquered key perimeter','303435',.25,.34)
    # A cut key blade with shoulder, alternating bitting, a longitudinal groove and a split ring.
    edge=[(-.005,.012),(.006,.012),(.006,.023),(.0034,.024),(.0034,.036),
          (.0018,.038),(.0039,.041),(.001,.045),(.003,.048),(.001,.052),(-.002,.056),(-.004,.053),
          (-.004,.026),(-.005,.024)]
    n=len(edge)
    mesh(nickel,[at(a,b,z) for z in [.0027,.0051] for a,b in edge],
         [tuple(reversed(range(n))),tuple(range(n,2*n))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],.00022)
    tube([at(-.0019,.024,.00517),at(-.0019,.050,.00517)],.0004,shell)
    for z,w,h,thick,r,m in [(.0057,.029,.052,.0056,.009,nickel),(.0081,.0276,.0513,.0026,.0084,shell),
                            (.00865,.023,.045,.0008,.006,rubber)]:
        rounded_panel(at(0,0,z),u,v,w,h,thick,r,m)
    white=mat('Remote button legend','d3d2bd',.56)
    for i in range(3):
        b=.0113-i*.011
        rounded_panel(at(0,b,.00935),u,v,.016,.0092,.0012,.0024,shell)
        if i<2:
            rounded_panel(at(0,b-.0005,.00947),u,v,.0045,.0028,.00015,.0004,white)
            tube([at(.00145*cos(a),b+.0008+.0016*sin(a),.00956) for a in [j*pi/12 for j in range(13)]],
                 .00034,white)
        else:
            panel_letters('HOLD',at(0,b-.001,.0096),u,v,.0024,white)
    tube([at(.011*cos(j*TAU/84),-.031+.011*sin(j*TAU/84),.0030+.0006*j/84)
          for j in range(91)],.0011,nickel)


def montage_graveyard():
    montage_lens((.126,-.596,.203),(-.006,.008,.032),39,.611,6.3,.88,.988,(.035,.615,-.65))
    brass=montage_table()
    # Three full 5 × 20 racks: 140 hundreds, 70 quarters, and 90 fives.
    yellow,purple,white=[5]*20,[25]*20,[100]*20
    loaded_chip_rack(-.044,-.092,-.205,[yellow,white,white,purple,yellow])
    loaded_chip_rack(-.132,.041,-.055,[yellow,purple,purple,white,white])
    loaded_chip_rack(.115,.106,.295,[white,white,white,yellow,[25]*10+[5]*10])
    printed_card((.107,-.162,.00070),.0856,.054,-.27,(492,945,686,423),.0033)
    car_keys(.145,-.086,-.72)
    for x,y,a,z in [(-.400,.256,-.42,.00070),(-.372,.268,.17,.00122)]:
        printed_card((x,y,z),.061,.085,a,(1541,11,258,363))
    # Drop box and a small dealer-facing shift clock above the muck.
    dark=mat('Dealer box enamel','212d2b',.35,.32)
    box(.015,.400,.006,.269,.062,.012,brass,.004)
    box(.015,.396,.012,.264,.057,.005,dark,.003)
    box(.015,.382,.015,.196,.004,.002,iron,.0008)
    u,v=Vector((1,0,0)),Vector((0,.35,.937)).normalized()
    center=Vector((-.096,.385,.035))
    box(center.x,center.y+.012,.010,.073,.027,.020,dark,.002)
    rounded_panel(center,u,v,.082,.041,.006,.003,dark)
    digits=mat('Shift clock amber','ffb86a',.30,glow=1.2)
    panel_letters('01:30',center+u.cross(v)*.0005-v*.005,u,v,.019,digits)
    light((-.34,-.18,.49),(-.058,-.04,.02),6.8,'ffe2b6',.23)
    light((.35,.14,.37),(.01,-.01,0),7.8,'ffc78a',.16)
    light((.28,-.32,.22),(.025,-.04,.016),2.3,'cce6fc',.20)


PLATES = [
    ('2_alhambra_fedex_strip', 'day', fedex_strip),
    ('2_savoy_valley_noon', 'day', savoy_noon),
    ('2_citadel_i5_drive', 'day', citadel_drive),
    ('2_commerce_floor_panorama', 'day', commerce_floor),
    ('2_commerce_rooftop_night', 'night', commerce_rooftop),
    ('2_montage_cage_cashout', 'night', montage_cage),
    ('2_montage_yellow_pot', 'night', montage_pot),
    ('2_montage_graveyard_racks', 'night', montage_graveyard),
    ('bay_campus_rain_windshield', 'rain', campus),
    ('turnstile_red_lobby', 'rain', turnstile_lobby),
    ('campus_rearview_rain', 'rain', rearview_drive),
    ('i5_central_valley_road', 'gold', central_valley_road),
    ('sunnyvale_balcony_dusk', 'dusk', lambda: balcony('dusk', True)),
    ('sunnyvale_balcony_night', 'night', lambda: balcony('night', True)),
    ('sunnyvale_porch_knock', 'night', porch),
    ('tejon_la_basin_skyline', 'gold', lambda: balcony('gold', pass_view=True)),
    ('alhambra_balcony_day', 'day', lambda: balcony('day')),
    ('alhambra_balcony_sunset', 'sunset', lambda: balcony('sunset')),
    ('alhambra_balcony_night_skyline', 'night', lambda: balcony('night')),
    ('valley_blvd_garage_exterior', 'night', exterior),
    ('zhou_garage_interior', 'night', garage),
]


def film_compositor(scene, seed):
    scene.use_nodes = True
    nodes = scene.node_tree.nodes
    nodes.clear()
    link = scene.node_tree.links.new

    def node(kind, label):
        n = nodes.new('CompositorNode' + kind)
        n.label = label
        return n

    def mix(label, mode, first, second, factor):
        n = node('MixRGB', label)
        n.blend_type = mode
        link(first, n.inputs[1])
        if isinstance(second, bpy.types.NodeSocket):
            link(second, n.inputs[2])
        else:
            n.inputs[2].default_value = second
        if isinstance(factor, bpy.types.NodeSocket):
            link(factor, n.inputs[0])
        else:
            n.inputs[0].default_value = factor
        return n.outputs[0]

    source = node('RLayers', 'Cycles beauty and surface detail')
    beauty = mix('Retain micro-relief', 'MIX', source.outputs['Image'], source.outputs['Noisy Image'], .18)
    glow = node('Glare', 'Practical lamp scatter')
    glow.glare_type, glow.quality, glow.size, glow.threshold, glow.mix = 'FOG_GLOW', 'HIGH', 7, .92, -.72
    link(beauty, glow.inputs['Image'])
    fringe = mix('Isolate scattered light', 'SUBTRACT', glow.outputs[0], beauty, 1)
    fringe = mix('Amber fringe', 'MULTIPLY', fringe, (1, .63, .34, 1), 1)
    halation = mix('Halation over original practicals', 'ADD', beauty, fringe, 1)

    balance = node('ColorBalance', 'Prussian shadows and tungsten highlights')
    balance.correction_method = 'LIFT_GAMMA_GAIN'
    balance.lift, balance.gamma, balance.gain = (.945, .974, 1.038), (.998, 1.0, 1.008), (1.07, 1.01, .90)
    link(halation, balance.inputs['Image'])
    curve = node('CurveRGB', 'Print contrast')
    curve.mapping.initialize()
    curve.mapping.extend = 'EXTRAPOLATED'
    for x, y in ((.22, .165), (.76, .825)):
        curve.mapping.curves[3].points.new(x, y)
    curve.mapping.update()
    link(balance.outputs['Image'], curve.inputs['Image'])
    graded = curve.outputs['Image']

    def grain(label, pixels, offset):
        t = bpy.data.textures.new(label, type='CLOUDS')
        t.noise_basis, t.noise_depth, t.noise_scale, t.contrast = 'IMPROVED_PERLIN', 0, .012, 2.4
        n = node('Texture', label)
        n.texture = t
        # Texture coordinates span [-1, 1] separately on each axis. Keep the clusters round in pixels.
        step = t.noise_scale / (2 * pixels)
        n.inputs['Scale'].default_value = (scene.render.resolution_x * step, scene.render.resolution_y * step, 1)
        n.inputs['Offset'].default_value = (0, 0, offset)
        return n.outputs['Value']

    clouds = mix('Silver-halide clusters', 'MIX', grain('Coarse grain', 2.2, seed),
                 grain('Fine grain', 1.2, seed + .37), .35)
    density = node('RGBToBW', 'Scene luminance')
    link(graded, density.inputs['Image'])
    mask = node('ValToRGB', 'Grain response by density')
    mask.color_ramp.interpolation = 'EASE'
    for el in mask.color_ramp.elements:
        el.color = (0, 0, 0, 1)
    for position, strength in ((.035, .095), (.18, .13), (.52, .105), (.85, .03)):
        mask.color_ramp.elements.new(position).color = (strength, strength, strength, 1)
    link(density.outputs[0], mask.inputs[0])
    grained = mix('Optical grain', 'OVERLAY', graded, clouds, mask.outputs[0])

    lens = node('Texture', 'Lens falloff')
    lens.texture = bpy.data.textures.new('Radial illumination', type='BLEND')
    lens.texture.progression = 'SPHERICAL'
    lens.inputs['Scale'].default_value = (.7071, .7071, 1)
    finished = mix('12% edge falloff', 'MULTIPLY', grained, lens.outputs['Value'], .12)
    link(finished, node('Composite', 'Film print').inputs['Image'])


def render(stem, mode, build):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats.clear()
    rng.seed(110126)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    cycles = bpy.context.preferences.addons['cycles'].preferences
    try:
        cycles.compute_device_type = 'METAL'
        cycles.get_devices()
        for device in cycles.devices:
            device.use = device.type == 'METAL'
        if any(device.use for device in cycles.devices):
            scene.cycles.device = 'GPU'
    except (TypeError, RuntimeError):
        pass
    scene.cycles.samples = 48 if build in (campus, turnstile_lobby, rearview_drive, central_valley_road, citadel_drive) else 36
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    scene.cycles.use_denoising = True
    scene.view_layers[0].cycles.denoising_store_passes = True
    scene.cycles.max_bounces = 5
    scene.cycles.volume_bounces = 1
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = 1600, 900, 100
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.view_settings.view_transform = 'AgX'
    atmosphere(mode)
    palette(mode)
    build()
    flush()
    film_compositor(scene, random.Random(stem).random())
    bpy.ops.render.render()
    path = OUT / ('ch1_' + stem + '.jpg')
    result = bpy.data.images['Render Result']
    min_bytes, max_bytes = 65_000, 420_000
    temporary = path.with_suffix('.tmp.jpg')
    try:
        for quality in (92, 90, 88, 86):
            scene.render.image_settings.quality = quality
            result.save_render(str(temporary), scene=scene)
            size = temporary.stat().st_size
            if size <= max_bytes:
                break
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)
    if not min_bytes <= size <= max_bytes:
        print(f'Keeping Q{quality} for {path.name} ({size} bytes)', flush=True)
    print(f'PLATE {path.name}: {size} bytes, JPEG Q{quality}', flush=True)


selected = set(sys.argv[sys.argv.index('--') + 1 :]) if '--' in sys.argv else set()
for name, mode, build in PLATES:
    if not selected or name in selected:
        render(name, mode, build)
