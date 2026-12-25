"""Render setup, lights and camera helpers."""
import bpy, math
from mathutils import Vector
def reset(w=1080, h=1920, samples=24, pct=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable("cycles")
    sc = bpy.context.scene; r = sc.render
    r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 12
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
    r.use_persistent_data = True; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = pct; r.fps = 15
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.world = bpy.data.worlds.new("W"); sc.world.use_nodes = True
    return sc
def world(col, s):
    n = bpy.context.scene.world.node_tree.nodes.get("Background"); n.inputs[0].default_value = (*col, 1); n.inputs[1].default_value = s
def aim(o, t):
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(t) - Vector(o.location)).to_track_quat('-Z', 'Y')
def light(kind, loc, target, energy, col, size=.3, size_y=None, spot=60, blend=.6):
    d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = col
    if kind == 'AREA':
        d.size = size
        if size_y: d.shape = 'RECTANGLE'; d.size_y = size_y
    else: d.shadow_soft_size = size
    if kind == 'SPOT': d.spot_size = math.radians(spot); d.spot_blend = blend
    o = bpy.data.objects.new(kind, d); bpy.context.scene.collection.objects.link(o); o.location = loc
    if target is not None: aim(o, target)
    return o
class Cam:
    def __init__(s, lens=50, fstop=1.4):
        d = bpy.data.cameras.new("Cam"); s.o = bpy.data.objects.new("Cam", d); bpy.context.scene.collection.objects.link(s.o); bpy.context.scene.camera = s.o
        d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.lens = lens; d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.aperture_blades = 7; d.clip_start = .02
    def shoot(s, loc, target, focus=None, lens=None, fstop=None, roll=0):
        s.o.location = loc; aim(s.o, target)
        if roll:
            from mathutils import Quaternion
            s.o.rotation_quaternion = s.o.rotation_quaternion @ Quaternion((0, 0, 1), math.radians(roll))
        fd = (Vector(focus if focus is not None else target) - Vector(loc)).length
        s.o.data.dof.focus_distance = fd
        if lens: s.o.data.lens = lens
        if fstop: s.o.data.dof.aperture_fstop = fstop
