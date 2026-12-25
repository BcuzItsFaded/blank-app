"""Blender side of the studio: clay materials, meshes, lights, camera, render."""
import math

import addon_utils
import bpy
import numpy as np
from mathutils import Matrix, Vector

from . import sculpt as S

MATS = {}
OBJS = {}
MESH_CACHE = {}
FOG = None  # (rgb, start, end, max) for exterior sets


def reset(threads=4):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("cycles")
    MATS.clear()
    OBJS.clear()
    MESH_CACHE.clear()
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.render.threads_mode = "FIXED"
    s.render.threads = threads
    s.render.use_persistent_data = True
    c = s.cycles
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 2, 1, 1, 1
    # Approximated bounce light: half the render time indoors.
    c.use_fast_gi, c.fast_gi_method, c.ao_bounces_render, c.use_light_tree = True, "REPLACE", 1, False
    c.sample_clamp_indirect = 4
    c.caustics_reflective = c.caustics_refractive = False
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.03
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.world = bpy.data.worlds.new("w")
    s.world.use_nodes = True
    s.world.light_settings.distance = 1.6
    s.world.light_settings.ao_factor = 0.55
    return s


def world(color, strength):
    bg = bpy.context.scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength


def hexcol(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


# ---------------------------------------------------------------- materials
class _N:
    """Tiny helper that makes node wiring readable."""

    def __init__(self, nt):
        self.nt = nt

    def new(self, kind, **props):
        n = self.nt.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def put(self, sock, val):
        if hasattr(val, "is_output"):
            self.nt.links.new(val, sock)
        else:
            sock.default_value = val

    def math(self, op, a, b=0.0, c=None, clamp=False):
        n = self.new("ShaderNodeMath", operation=op, use_clamp=clamp)
        self.put(n.inputs[0], a)
        self.put(n.inputs[1], b)
        if c is not None:
            self.put(n.inputs[2], c)
        return n.outputs[0]

    def vmath(self, op, a, b):
        n = self.new("ShaderNodeVectorMath", operation=op)
        self.put(n.inputs[0], a)
        self.put(n.inputs[1], b)
        return n.outputs[0]

    def noise(self, vec, scale, detail=2.0, rough=0.5):
        n = self.new("ShaderNodeTexNoise")
        self.put(n.inputs["Vector"], vec)
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = rough
        return n.outputs[0]

    def ramp(self, val, lo, hi):
        n = self.new("ShaderNodeMapRange", clamp=True)
        self.put(n.inputs["Value"], val)
        n.inputs["From Min"].default_value = lo
        n.inputs["From Max"].default_value = hi
        return n.outputs[0]


def clay(name, color, rough=0.62, prints=1.0, dents=1.0, vary=0.10, grain=0.0, grain_axis="x",
         scale=1.0, emit=0.0, spec=0.35):
    """Matte plasticine: thumb dents, whorled fingerprints, tool scratches."""
    if name in MATS:
        return MATS[name]
    col = hexcol(color) if isinstance(color, str) else color
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N = _N(nt)
    bsdf = nt.nodes["Principled BSDF"]
    out = nt.nodes["Material Output"]
    rest = N.new("ShaderNodeAttribute", attribute_name="rest").outputs["Vector"]
    info = N.new("ShaderNodeObjectInfo")
    # Object colour carries a tiny per-pose offset: the animator's hands
    # re-touch the clay between exposures, so the marks "boil" slightly.
    pos = N.vmath("ADD", rest, info.outputs["Color"])
    if scale != 1.0:
        pos = N.vmath("MULTIPLY", pos, (scale,) * 3)

    dent = N.noise(pos, 7.0, 1.0)
    fine = N.noise(pos, 70.0, 1.0, 0.6)
    height = N.math("MULTIPLY", dent, 0.030 * dents)
    height = N.math("ADD", height, N.math("MULTIPLY", fine, 0.0022))

    if prints:
        # Rings around scattered cell centres, warped into whorls, only in patches.
        warp = N.new("ShaderNodeTexNoise")
        N.put(warp.inputs["Vector"], pos)
        warp.inputs["Scale"].default_value = 9.0
        warp.inputs["Detail"].default_value = 1.0
        off = N.vmath("MULTIPLY", warp.outputs[1], (0.07,) * 3)
        vor = N.new("ShaderNodeTexVoronoi")
        N.put(vor.inputs["Vector"], N.vmath("ADD", pos, off))
        vor.inputs["Scale"].default_value = 6.0
        dist = vor.outputs["Distance"]
        rings = N.math("SINE", N.math("MULTIPLY", dist, 85.0))
        inside = N.math("SUBTRACT", 1.0, N.ramp(dist, 0.26, 0.42))
        sep = N.new("ShaderNodeSeparateColor")
        N.put(sep.inputs[0], vor.outputs["Color"])
        chosen = N.math("GREATER_THAN", sep.outputs[0], 0.42)
        mask = N.math("MULTIPLY", inside, chosen)
        height = N.math("ADD", height, N.math("MULTIPLY", N.math("MULTIPLY", rings, mask), 0.0016 * prints))
        # The pad of the finger also leaves a shallow press.
        height = N.math("SUBTRACT", height, N.math("MULTIPLY", mask, 0.006 * prints))

    if grain:
        st = {"x": (1.2, 16, 16), "y": (16, 1.2, 16), "z": (16, 16, 1.2)}[grain_axis]
        g = N.noise(N.vmath("MULTIPLY", N.vmath("ADD", rest, info.outputs["Location"]), st), 1.0, 3.0, 0.6)
        groove = N.math("ABSOLUTE", N.math("SINE", N.math("MULTIPLY", g, 26.0)))
        height = N.math("ADD", height, N.math("MULTIPLY", groove, 0.010 * grain))

    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.85
    bump.inputs["Distance"].default_value = 1.0 / scale
    N.put(bump.inputs["Height"], height)
    nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])

    # Unevenly kneaded colour, and a slight shift from piece to piece.
    mott = N.noise(pos, 3.1, 1.0, 0.6)
    v = N.math("ADD", N.math("MULTIPLY", N.math("SUBTRACT", mott, 0.5), 3.2 * vary), 1.0)
    v = N.math("ADD", v, N.math("MULTIPLY", N.math("SUBTRACT", info.outputs["Random"], 0.5), 1.1 * vary))
    if grain:
        v = N.math("SUBTRACT", v, N.math("MULTIPLY", N.math("SUBTRACT", 1.0, groove), 0.22 * grain))
    hsv = N.new("ShaderNodeHueSaturation")
    hsv.inputs["Color"].default_value = (*col, 1)
    N.put(hsv.inputs["Value"], v)
    N.put(hsv.inputs["Hue"], N.math("ADD", 0.5, N.math("MULTIPLY", N.math("SUBTRACT", dent, 0.5), 0.05)))
    nt.links.new(hsv.outputs[0], bsdf.inputs["Base Color"])
    N.put(bsdf.inputs["Roughness"], N.math("ADD", rough - 0.09, N.math("MULTIPLY", fine, 0.2)))
    bsdf.inputs["Specular IOR Level"].default_value = spec
    if emit:
        nt.links.new(hsv.outputs[0], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emit
    if FOG:
        _fog(N, bsdf, out)
    MATS[name] = m
    return m


def _fog(N, bsdf, out):
    rgb, a, b, mx = FOG
    cam = N.new("ShaderNodeCameraData")
    f = N.math("MULTIPLY", N.ramp(cam.outputs["View Distance"], a, b), mx)
    em = N.new("ShaderNodeEmission")
    em.inputs[0].default_value = (*rgb, 1)
    mix = N.new("ShaderNodeMixShader")
    N.put(mix.inputs[0], f)
    N.nt.links.new(bsdf.outputs[0], mix.inputs[1])
    N.nt.links.new(em.outputs[0], mix.inputs[2])
    N.nt.links.new(mix.outputs[0], out.inputs[0])


def glow(name, color, strength):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    c = (*hexcol(color), 1)
    b.inputs["Base Color"].default_value = c
    b.inputs["Emission Color"].default_value = c
    b.inputs["Emission Strength"].default_value = strength
    MATS[name] = m
    return m


# ------------------------------------------------------------------- meshes
def to_mesh(name, v, f, rest):
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.ravel().astype(np.int32))
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, 3, dtype=np.int32))
    me.update(calc_edges=True)
    me.shade_smooth()
    at = me.attributes.new("rest", "FLOAT_VECTOR", "POINT")
    at.data.foreach_set("vector", rest.astype(np.float32).ravel())
    return me


def show(name, blobs, mat, m=None, key=None, boil=None, **kw):
    """Create or update a clay object. `blobs` may be a function (lazy)."""
    ob = OBJS.get(name)
    me = MESH_CACHE.get(key) if key else None
    old = None
    if me is None:
        me = to_mesh(name, *S.sculpt(blobs() if callable(blobs) else blobs, **kw))
        me.materials.append(mat)
        if key:
            MESH_CACHE[key] = me
    if ob is None:
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        OBJS[name] = ob
    elif ob.data is not me:
        old = ob.data
        ob.data = me
    if old is not None and old.users == 0 and old.name not in {x.name for x in MESH_CACHE.values()}:
        bpy.data.meshes.remove(old)
    if m is not None:
        ob.matrix_world = Matrix(m.tolist())
    if boil is not None:
        ob.color = (*boil, 1)
    ob.hide_render = False
    return ob


def hide(prefix):
    for n, o in OBJS.items():
        if n.startswith(prefix):
            o.hide_render = True


# ------------------------------------------------------------ light, camera
def light(name, kind, loc, power, color=(1, 1, 1), size=1.0, target=None, spot=60, size_y=None):
    ob = OBJS.get(name)
    if ob is None:
        d = bpy.data.lights.new(name, kind)
        ob = bpy.data.objects.new(name, d)
        bpy.context.scene.collection.objects.link(ob)
        OBJS[name] = ob
    d = ob.data
    d.energy = power
    d.color = color
    if kind == "AREA":
        d.size = size
        if size_y:
            d.shape = "RECTANGLE"
            d.size_y = size_y
    elif kind == "SUN":
        d.angle = size
    else:
        d.shadow_soft_size = size
    if kind == "SPOT":
        d.spot_size = math.radians(spot)
        d.spot_blend = 0.6
    ob.location = loc
    if target is not None:
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return ob


def camera(loc, target, fov=35.0, roll=0.0, focus=None, fstop=2.8):
    """fov is the vertical field of view in degrees for a vertical frame."""
    s = bpy.context.scene
    ob = OBJS.get("cam")
    if ob is None:
        ob = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
        s.collection.objects.link(ob)
        OBJS["cam"] = ob
        s.camera = ob
    d = ob.data
    d.sensor_fit = "VERTICAL"
    d.sensor_height = 24
    horiz = s.render.resolution_x > s.render.resolution_y
    f = math.radians(fov * (0.74 if horiz else 1.0))
    d.lens = 12 / math.tan(f / 2)
    q = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y")
    ob.matrix_world = Matrix.Translation(loc) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.radians(roll), 4, "Z")
    d.clip_start = 0.02
    d.dof.use_dof = focus is not None
    if focus is not None:
        fwd = (Vector(target) - Vector(loc)).normalized()
        d.dof.focus_distance = max(0.05, (Vector(focus) - Vector(loc)).dot(fwd))
        # Miniature photography: the f-stop is scaled so blur reads as a tabletop set.
        d.dof.aperture_fstop = fstop / 10.0
    return ob
