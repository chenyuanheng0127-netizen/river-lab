"""Bake the title cover: one lit poker table in a dark room, the river card still face down.

    node tools/title-cover/make-textures.mjs          # print the card sheets (once)
    blender -b -P tools/title-cover/bake.py            # 2560x1440 -> web/assets/backdrops/title_cover_table.jpg
    blender -b -P tools/title-cover/bake.py -- --preview [--out file.jpg] [--samples N]
    blender -b -P tools/title-cover/bake.py -- --layout   # only print where things land in frame

Blender 4.3 Cycles. The overlay needs the left ~42% of the frame quiet (logo top-left, menu bottom-left),
so the lamp hangs over the fifth card, right of centre, and the far end of the table is left to the dark.
"""

import math
import random
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import geometry as G  # noqa: E402
import materials as M  # noqa: E402

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW, LAYOUT = '--preview' in ARGV, '--layout' in ARGV


def option(name, default):
    return type(default)(ARGV[ARGV.index(name) + 1]) if name in ARGV else default


OUT = Path(option('--out', str(HERE.parents[1] / 'web/assets/backdrops/title_cover_table.jpg')))
SAMPLES = option('--samples', 128 if PREVIEW else 1400)
MAX_BYTES = 700_000

RIVER = Vector((.159, -.006, 0))
CAMERA_AT = Vector((.80, -.90, .56))
LAMP_AT = Vector((.19, .05, 1.12))


def build_props():
    mats = dict(felt=M.felt(), leather=M.leather(), brass=M.brass(), lacquer=M.lacquer(), carpet=M.carpet())
    G.build_table(mats)
    edge = M.card_edge()
    sheet = {name: M.card_sheet(name, HERE / 'textures' / f'{name}.png') for name in ('face_Kh', 'face_Js', 'face_9h', 'face_4h', 'back')}
    rng = random.Random(23)
    # Flop, turn: face up, laid by a dealer who is quick but not careless.
    for i, name in enumerate(('face_Kh', 'face_Js', 'face_9h', 'face_4h')):
        G.card(name, sheet[name], edge, (-.145 + .0725 * i + rng.uniform(-.001, .001), rng.uniform(-.0015, .0015)),
               turn=rng.uniform(-1.4, 1.4), lift=.00008)
    # Fifth street: face down, a hair apart, one long edge not yet settled on the cloth.
    G.card('River', sheet['back'], edge, (RIVER.x, RIVER.y), turn=-5.5, lift=.00062, tilt=(0, -.95))

    chips = G.Chips(M.chip(), M.srgb, seed=11)
    chips.stack(.030, .220, [100] * 7)
    chips.stack(.075, .236, [50] * 9)
    chips.stack(.116, .205, [25] * 6)
    chips.stack(-.016, .190, [10] * 8)
    chips.stack(.065, .185, [50, 50, 100, 100, 25], wander=.0016)
    chips.shingle(.100, .155, math.radians(-20), [25, 25, 50, 10])
    chips.shingle(-.005, .145, math.radians(200), [10, 10, 100])
    for x, y, denom in ((.158, .190, 100), (.035, .135, 50), (-.060, .215, 25), (.196, .165, 10)):
        chips.flat(x, y, denom)
    # Somebody's stacks by the near rail, close to the lens and far out of focus.
    chips.stack(.415, -.215, [100] * 17, wander=.0005)
    chips.stack(.462, -.196, [50] * 12, wander=.0005)
    chips.stack(.447, -.248, [25] * 8, wander=.0005)


def build_lights(scene):
    key = bpy.data.lights.new('Pendant', 'AREA')
    key.shape, key.size, key.spread = 'DISK', .46, math.radians(104)
    key.color, key.energy = (1.0, .64, .33), 150
    lamp = bpy.data.objects.new('Pendant', key)
    lamp.location = LAMP_AT
    scene.collection.objects.link(lamp)

    fill = bpy.data.lights.new('Room', 'AREA')
    fill.shape, fill.size, fill.size_y = 'RECTANGLE', 3.2, 1.4
    fill.color, fill.energy = (.10, .30, .50), 46
    room = bpy.data.objects.new('Room', fill)
    room.location = (-2.5, 2.7, 1.0)
    room.rotation_euler = (Vector((-.2, .1, 0)) - Vector(room.location)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(room)

    world = bpy.data.worlds.new('Dark room')
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value, bg.inputs['Strength'].default_value = (.05, .13, .2, 1), .012
    scene.world = world

    # Other tables, other lamps: far enough to melt into discs.
    rng = random.Random(4)
    for i, (x, y, z, size, power) in enumerate(((-3.6, 7.6, 1.5, .05, 26), (-1.5, 9.4, 1.25, .045, 15), (-5.4, 6.3, 1.2, .04, 9),
                                               (-.4, 11.5, 1.65, .05, 12), (-2.6, 12.5, 1.0, .04, 7))):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=size, location=(x, y, z))
        tint = (1.0, rng.uniform(.5, .68), rng.uniform(.2, .34), 1)
        bpy.context.object.data.materials.append(M.glow(f'Far lamp {i}', tint, power))
        bpy.context.object.visible_shadow = False


def build_camera(scene):
    data = bpy.data.cameras.new('Lens')
    data.sensor_width, data.lens = 36, option('--lens', 46.0)
    data.dof.use_dof, data.dof.aperture_fstop, data.dof.aperture_blades = True, option('--fstop', 2.4), 9
    cam = bpy.data.objects.new('Camera', data)
    cam.location = CAMERA_AT
    scene.collection.objects.link(cam)
    scene.camera = cam
    aim = Vector((option('--aimx', -.07), option('--aimy', .13), 0))
    cam.rotation_euler = (aim - CAMERA_AT).to_track_quat('-Z', 'Y').to_euler()
    data.dof.focus_distance = (RIVER - CAMERA_AT).length
    return cam


def report_layout(scene, cam):
    bpy.context.view_layer.update()
    marks = {'river card': RIVER, 'first flop card': Vector((-.145, 0, 0)), 'pot': Vector((.07, .19, .015)),
             'lamp pool centre': Vector((LAMP_AT.x, LAMP_AT.y, 0)), 'near stacks': Vector((.44, -.22, .03)),
             'far rail (straight)': Vector((-.3, .55, .046)), 'far end of table': Vector((-1.25, 0, .046)),
             'near rail': Vector((.5, -.55, .046)), 'far lamp 0': Vector((-3.6, 7.6, 1.5))}
    for name, point in marks.items():
        v = world_to_camera_view(scene, cam, point)
        print(f'LAYOUT {name:22s} x={v.x:.3f} y(from top)={1 - v.y:.3f} depth={v.z:.2f} m', flush=True)
    d = RIVER - CAMERA_AT
    print(f'LAYOUT camera elevation {math.degrees(math.atan2(-d.z, math.hypot(d.x, d.y))):.1f} deg, focus {d.length:.2f} m', flush=True)


def film(scene, seed=.37):
    """Halation round the practicals, a print curve, silver grain weighted to the mid-tones, lens falloff."""
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    link = tree.links.new

    def node(kind, **props):
        n = tree.nodes.new('CompositorNode' + kind)
        for key, value in props.items():
            setattr(n, key, value)
        return n

    def mix(mode, first, second, factor):
        n = node('MixRGB', blend_type=mode)
        link(first, n.inputs[1])
        for socket, value in ((n.inputs[2], second), (n.inputs[0], factor)):
            link(value, socket) if isinstance(value, bpy.types.NodeSocket) else setattr(socket, 'default_value', value)
        return n.outputs[0]

    beauty = node('RLayers').outputs['Image']
    glare = node('Glare', glare_type='FOG_GLOW', quality='HIGH', size=8, threshold=1.6, mix=-.78)
    link(beauty, glare.inputs['Image'])
    scatter = mix('MULTIPLY', mix('SUBTRACT', glare.outputs[0], beauty, 1), (1, .6, .32, 1), 1)
    image = mix('ADD', beauty, scatter, 1)
    balance = node('ColorBalance', correction_method='LIFT_GAMMA_GAIN')
    balance.lift, balance.gamma, balance.gain = (.955, .985, 1.04), (1.0, 1.0, 1.0), (1.05, 1.0, .93)
    link(image, balance.inputs['Image'])
    image = balance.outputs['Image']

    def clouds(label, pixels, offset):
        t = bpy.data.textures.new(label, type='CLOUDS')
        t.noise_basis, t.noise_depth, t.noise_scale, t.contrast = 'IMPROVED_PERLIN', 0, .012, 2.4
        n = node('Texture')
        n.texture = t
        step = t.noise_scale / (2 * pixels)
        n.inputs['Scale'].default_value = (scene.render.resolution_x * step, scene.render.resolution_y * step, 1)
        n.inputs['Offset'].default_value = (0, 0, offset)
        return n.outputs['Value']

    scale = scene.render.resolution_x / 1600
    grain = mix('MIX', clouds('Coarse grain', 2.3 * scale, seed), clouds('Fine grain', 1.25 * scale, seed + .37), .4)
    density = node('RGBToBW')
    link(image, density.inputs['Image'])
    response = node('ValToRGB')
    response.color_ramp.interpolation = 'EASE'
    for el in response.color_ramp.elements:
        el.color = (0, 0, 0, 1)
    for position, strength in ((.03, .07), (.16, .115), (.5, .095), (.85, .03)):
        response.color_ramp.elements.new(position).color = (strength, strength, strength, 1)
    link(density.outputs[0], response.inputs[0])
    image = mix('OVERLAY', image, grain, response.outputs[0])

    falloff = node('Texture')
    falloff.texture = bpy.data.textures.new('Lens falloff', type='BLEND')
    falloff.texture.progression = 'SPHERICAL'
    falloff.inputs['Scale'].default_value = (.7071, .7071, 1)
    image = mix('MULTIPLY', image, falloff.outputs['Value'], .2)
    link(image, node('Composite').inputs['Image'])


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.render.resolution_x, scene.render.resolution_y = (1280, 720) if PREVIEW else (2560, 1440)
    scene.render.resolution_percentage = 100
    build_props()
    build_lights(scene)
    cam = build_camera(scene)
    report_layout(scene, cam)
    if LAYOUT:
        return

    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for device in prefs.devices:
            device.use = device.type == 'METAL'
        if any(device.use for device in prefs.devices):
            scene.cycles.device = 'GPU'
    except (TypeError, RuntimeError):
        pass
    print('DEVICE', scene.cycles.device, [d.name for d in prefs.devices if d.use], flush=True)
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling, scene.cycles.adaptive_threshold = True, .004
    scene.cycles.use_denoising, scene.cycles.denoiser = True, 'OPENIMAGEDENOISE'
    scene.cycles.max_bounces, scene.cycles.diffuse_bounces, scene.cycles.glossy_bounces = 6, 4, 4
    scene.cycles.sample_clamp_indirect = 6
    scene.cycles.seed = 9
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.view_settings.exposure = option('--exposure', 0.0)
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'JPEG', 'RGB'
    film(scene)
    bpy.ops.render.render()

    result = bpy.data.images['Render Result']
    OUT.parent.mkdir(parents=True, exist_ok=True)
    for quality in (93, 91, 89, 87, 85, 82, 78):
        scene.render.image_settings.quality = quality
        result.save_render(str(OUT), scene=scene)
        if OUT.stat().st_size <= MAX_BYTES:
            break
    print(f'COVER {OUT} {scene.render.resolution_x}x{scene.render.resolution_y} {OUT.stat().st_size} bytes, JPEG Q{quality}, {SAMPLES} spp', flush=True)


main()
