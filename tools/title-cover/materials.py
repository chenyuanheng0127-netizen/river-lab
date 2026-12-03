"""Materials for the title-cover table. Everything is procedural except the printed card sheets."""

import math

import bpy


def srgb(hex_colour, gain=1.0):
    """'#rrggbb' as scene-linear RGBA."""
    h = hex_colour.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) * gain)
    return (*out, 1.0)


class Graph:
    """A terse way to wire a Principled material."""

    def __init__(self, name):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.tree = self.mat.node_tree
        self.tree.nodes.clear()
        out = self.tree.nodes.new('ShaderNodeOutputMaterial')
        self.bsdf = self.tree.nodes.new('ShaderNodeBsdfPrincipled')
        self.tree.links.new(self.bsdf.outputs[0], out.inputs[0])

    def node(self, kind, **props):
        n = self.tree.nodes.new('ShaderNode' + kind)
        for key, value in props.items():
            setattr(n, key, value)
        return n

    def put(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        elif socket.type == 'RGBA' and len(value) == 3:
            socket.default_value = (*value, 1.0)
        else:
            socket.default_value = value

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self.node('Math', operation=op, use_clamp=clamp)
        for socket, value in zip(n.inputs, (a, b, c)):
            self.put(socket, value)
        return n.outputs[0]

    def mix(self, fac, a, b, blend='MIX'):
        n = self.node('Mix', data_type='RGBA', blend_type=blend, clamp_factor=True)
        self.put(n.inputs[0], fac)
        self.put(n.inputs[6], a)
        self.put(n.inputs[7], b)
        return n.outputs[2]

    def step(self, value, lo, hi):
        n = self.node('MapRange', interpolation_type='SMOOTHSTEP')
        self.put(n.inputs['Value'], value)
        n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = lo, hi
        return n.outputs['Result']

    def band(self, value, lo, hi, soft):
        """1 inside [lo, hi], falling to 0 over `soft` on both sides."""
        return self.math('MULTIPLY', self.step(value, lo - soft, lo), self.math('SUBTRACT', 1.0, self.step(value, hi, hi + soft)))

    def noise(self, vector, scale, detail=2.0, rough=.55, dims='3D'):
        n = self.node('TexNoise', noise_dimensions=dims)
        self.put(n.inputs['Vector'], vector)
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = scale, detail, rough
        return n.outputs['Fac']

    def bump(self, height, strength, distance, normal=None):
        n = self.node('Bump')
        self.put(n.inputs['Height'], height)
        n.inputs['Strength'].default_value, n.inputs['Distance'].default_value = strength, distance
        if normal is not None:
            self.put(n.inputs['Normal'], normal)
        return n.outputs['Normal']

    def set(self, **inputs):
        for name, value in inputs.items():
            self.put(self.bsdf.inputs[name.replace('_', ' ')], value)
        return self.mat


def felt():
    """Speed cloth: fibre-scale grain, a lazy brushed nap, and a sheen that only shows at grazing angles."""
    g = Graph('Felt')
    co = g.node('TexCoord').outputs['Object']
    fibre = g.noise(co, 2600, 2, .7)
    weave = g.node('TexWave', wave_type='BANDS', bands_direction='DIAGONAL')
    g.put(weave.inputs['Vector'], co)
    weave.inputs['Scale'].default_value, weave.inputs['Distortion'].default_value = 1500, 1.5
    nap = g.noise(co, 11, 3, .6)
    colour = g.mix(g.step(fibre, .3, .75), srgb('#17603f', .62), srgb('#1d6f4a', 1.12))
    colour = g.mix(g.step(nap, .32, .7), g.mix(1.0, colour, (.78, .8, .8, 1), 'MULTIPLY'), colour)
    height = g.math('ADD', g.math('MULTIPLY', fibre, .7), g.math('MULTIPLY', weave.outputs['Fac'], .3))
    return g.set(Base_Color=colour, Roughness=.94, Specular_IOR_Level=.18, Sheen_Weight=.55, Sheen_Roughness=.42,
                 Sheen_Tint=(.52, .86, .6, 1), Normal=g.bump(height, .42, .00025))


def leather():
    """Padded rail: pebbled hide, a soft broad highlight, one row of saddle stitching (UV: metres along, 0..1 around)."""
    g = Graph('Rail leather')
    tc = g.node('TexCoord')
    co, uv = tc.outputs['Object'], g.node('SeparateXYZ')
    g.put(uv.inputs[0], tc.outputs['UV'])
    along, around = uv.outputs['X'], uv.outputs['Y']
    pebble = g.node('TexVoronoi', feature='F1', distance='EUCLIDEAN')
    g.put(pebble.inputs['Vector'], co)
    pebble.inputs['Scale'].default_value = 1150
    crease = g.noise(co, 46, 4, .62)
    row = .345
    thread = g.math('MULTIPLY', g.band(around, row - .004, row + .004, .003),
                    g.math('LESS_THAN', g.math('FRACT', g.math('MULTIPLY', along, 150)), .68))
    groove = g.band(around, row - .0055, row + .0055, .006)
    hide = g.mix(g.step(crease, .3, .72), srgb('#120d0b'), srgb('#241a15'))
    colour = g.mix(thread, hide, srgb('#8a7350'))
    rough = g.math('ADD', .34, g.math('MULTIPLY', g.step(crease, .25, .8), .16))
    height = g.math('ADD', g.math('MULTIPLY', pebble.outputs['Distance'], .55), g.math('MULTIPLY', crease, .35))
    height = g.math('ADD', g.math('SUBTRACT', height, g.math('MULTIPLY', groove, 1.6)), g.math('MULTIPLY', thread, 2.4))
    return g.set(Base_Color=colour, Roughness=g.math('ADD', rough, g.math('MULTIPLY', thread, .3)), Specular_IOR_Level=.55,
                 Coat_Weight=.22, Coat_Roughness=.34, Normal=g.bump(height, .5, .0004))


def brass():
    g = Graph('Brass')
    co = g.node('TexCoord').outputs['Object']
    wear = g.noise(co, 260, 3, .6)
    colour = g.mix(g.step(wear, .35, .8), srgb('#b5975a'), srgb('#d8bd80'))
    return g.set(Base_Color=colour, Metallic=1.0, Roughness=g.math('ADD', .2, g.math('MULTIPLY', wear, .2)), Anisotropic=.55)


def lacquer():
    g = Graph('Apron lacquer')
    return g.set(Base_Color=srgb('#0d0908'), Roughness=.22, Coat_Weight=.6, Coat_Roughness=.08)


def carpet():
    """Burgundy pile with a faint lattice, the way a card room hides its wear."""
    g = Graph('Carpet')
    co = g.node('TexCoord').outputs['Object']
    pile = g.noise(co, 900, 2, .7)
    cloud = g.noise(co, 2.2, 4, .6)
    tile = g.node('TexVoronoi', feature='DISTANCE_TO_EDGE')
    g.put(tile.inputs['Vector'], co)
    tile.inputs['Scale'].default_value = 3.4
    lattice = g.math('SUBTRACT', 1.0, g.step(tile.outputs['Distance'], .012, .05))
    colour = g.mix(g.step(pile, .3, .75), srgb('#1f0c10'), srgb('#4a1b23'))
    colour = g.mix(g.math('MULTIPLY', lattice, .55), colour, srgb('#6a3a2a'))
    colour = g.mix(g.step(cloud, .3, .75), g.mix(1.0, colour, (.6, .6, .62, 1), 'MULTIPLY'), colour)
    return g.set(Base_Color=colour, Roughness=1.0, Specular_IOR_Level=.1, Sheen_Weight=.35, Sheen_Tint=(.9, .45, .42, 1),
                 Normal=g.bump(pile, .6, .002))


def chip():
    """One clay chip material for every denomination.

    Object colour is the clay; custom properties pick the rest: `n` edge inserts, each `w` of a period wide,
    and `dark` = 1 for the black chip's dark inlay with a brass ring.
    """
    g = Graph('Clay chip')
    co = g.node('TexCoord').outputs['Object']
    xyz = g.node('SeparateXYZ')
    g.put(xyz.inputs[0], co)

    def prop(name):
        return g.node('Attribute', attribute_type='OBJECT', attribute_name=name).outputs['Fac']

    clay = g.node('ObjectInfo').outputs['Color']
    radius = g.math('DIVIDE', g.math('SQRT', g.math('ADD', g.math('POWER', xyz.outputs['X'], 2), g.math('POWER', xyz.outputs['Y'], 2))), .0195)
    turn = g.math('DIVIDE', g.math('ARCTAN2', xyz.outputs['Y'], xyz.outputs['X']), math.tau)
    period = g.math('FRACT', g.math('ADD', g.math('MULTIPLY', turn, prop('n')), .5))
    spot = g.math('LESS_THAN', g.math('ABSOLUTE', g.math('SUBTRACT', period, .5)), g.math('MULTIPLY', prop('w'), .5))
    insert = g.math('MULTIPLY', spot, g.step(radius, .795, .805))
    grain = g.noise(co, 1700, 2, .7)
    body = g.mix(g.step(grain, .25, .8), g.mix(1.0, clay, (.72, .72, .72, 1), 'MULTIPLY'), clay)
    body = g.mix(insert, body, g.mix(g.step(grain, .25, .8), srgb('#cfc4a8'), srgb('#efe6cf')))
    dark = prop('dark')
    inlay = g.mix(dark, srgb('#efe5cc'), srgb('#15110e'))
    ring = g.mix(dark, g.mix(1.0, clay, (.7, .7, .7, 1), 'MULTIPLY'), srgb('#c8ab6e'))
    inlay = g.mix(g.band(radius, .5, .535, .008), inlay, ring)
    inlay = g.mix(g.band(radius, .2, .23, .008), inlay, ring)
    in_inlay = g.math('SUBTRACT', 1.0, g.step(radius, .61, .622))
    colour = g.mix(in_inlay, body, inlay)
    mold = g.math('MULTIPLY', g.band(radius, .66, .76, .015),
                  g.math('LESS_THAN', g.math('FRACT', g.math('MULTIPLY', turn, 28)), .5))
    height = g.math('ADD', g.math('MULTIPLY', grain, .25), g.math('ADD', g.math('MULTIPLY', mold, -.5), g.math('MULTIPLY', in_inlay, -.9)))
    rough = g.math('SUBTRACT', .66, g.math('MULTIPLY', in_inlay, .24))
    return g.set(Base_Color=colour, Roughness=rough, Specular_IOR_Level=.42, Normal=g.bump(height, .55, .00018))


def card_sheet(name, image_path):
    """A printed, plastic-coated card with an air-cushion finish."""
    g = Graph('Card ' + name)
    tc = g.node('TexCoord')
    tex = g.node('TexImage', extension='EXTEND')
    tex.image = bpy.data.images.load(str(image_path))
    g.put(tex.inputs['Vector'], tc.outputs['UV'])
    linen = g.node('TexChecker')
    g.put(linen.inputs['Vector'], tc.outputs['Object'])
    linen.inputs['Scale'].default_value = 5200
    paper = g.mix(1.0, tex.outputs['Color'], (.93, .91, .86, 1), 'MULTIPLY')
    return g.set(Base_Color=paper, Roughness=.36, Specular_IOR_Level=.5, Coat_Weight=.25, Coat_Roughness=.2,
                 Normal=g.bump(linen.outputs['Fac'], .12, .00003))


def card_edge():
    g = Graph('Card stock edge')
    return g.set(Base_Color=srgb('#e9e2d0'), Roughness=.7)


def glow(name, colour, strength):
    """A bare emitter for the far lamps of the room."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    out, em = tree.nodes.new('ShaderNodeOutputMaterial'), tree.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value, em.inputs['Strength'].default_value = colour, strength
    tree.links.new(em.outputs[0], out.inputs[0])
    return mat
