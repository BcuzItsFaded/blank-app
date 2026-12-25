"""Procedural materials: carved timber with worn hand paint, metals, glows."""
import bpy

class NT:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name)
        s.m.use_nodes = True
        s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.t.nodes.new("ShaderNodeOutputMaterial")
    def n(s, ty, inp=None, **props):
        x = s.t.nodes.new(ty)
        for k, v in props.items(): setattr(x, k, v)
        for k, v in (inp or {}).items():
            if hasattr(v, "is_output"): s.t.links.new(v, x.inputs[k])
            else: x.inputs[k].default_value = v
        return x
    def math(s, op, a, b=0.0, c=0.0, clamp=False):
        return s.n("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp).outputs[0]
    def mix(s, f, a, b):
        x = s.t.nodes.new("ShaderNodeMix"); x.data_type = 'RGBA'
        for i, v in ((0, f), (6, a), (7, b)):
            if hasattr(v, "is_output"): s.t.links.new(v, x.inputs[i])
            else: x.inputs[i].default_value = v if i == 0 else (*v[:3], 1)
        return x.outputs[2]
    def attr(s, nm): return s.n("ShaderNodeAttribute", attribute_name=nm)
    def step(s, x, lo, hi): return s.n("ShaderNodeMapRange", {0: x, 1: lo, 2: hi, 3: 0.0, 4: 1.0}, interpolation_type='SMOOTHSTEP').outputs[0]
    def surf(s, sh): s.t.links.new(sh, s.out.inputs[0]); return s.m

def wood(name, light, dark, scale=1.0, rough=.52, bump=.5, grime=.75, wet=0.0, ring=1.0):
    """scale = grain density multiplier (bigger = finer)."""
    g = NT(name)
    loc = g.attr("loc").outputs["Vector"]
    slow = g.n("ShaderNodeVectorMath", {0: loc, 1: (scale, scale, scale * .16)}, operation='MULTIPLY').outputs[0]
    warp = g.n("ShaderNodeTexNoise", {"Vector": slow, "Scale": 7.0, "Detail": 2.0, "Roughness": .5})
    w = g.n("ShaderNodeVectorMath", {0: warp.outputs[1], 1: (.055, .055, 0)}, operation='MULTIPLY').outputs[0]
    p = g.n("ShaderNodeVectorMath", {0: slow, 1: w}, operation='ADD').outputs[0]
    p2 = g.n("ShaderNodeVectorMath", {0: p, 1: (1, 1, 0)}, operation='MULTIPLY').outputs[0]
    rad = g.n("ShaderNodeVectorMath", {0: p2}, operation='LENGTH').outputs["Value"]
    rings = g.math('PINGPONG', g.math('MULTIPLY', rad, 75.0 * ring), 1.0)
    rings = g.math('POWER', rings, 1.8)
    fv = g.n("ShaderNodeVectorMath", {0: loc, 1: (150 * scale, 150 * scale, 6 * scale)}, operation='MULTIPLY').outputs[0]
    fib = g.n("ShaderNodeTexNoise", {"Vector": fv, "Scale": 1.0, "Detail": 2.0, "Roughness": .65}).outputs[0]
    pores = g.step(fib, .44, .30)
    tone = g.math('ADD', g.math('MULTIPLY', rings, .62), g.math('MULTIPLY', g.step(fib, .3, .7), .38))
    wc = g.mix(tone, light, dark)
    wc = g.mix(g.math('MULTIPLY', pores, .55), wc, tuple(x * .35 for x in dark))
    # paint + wear ------------------------------------------------------------
    cv = g.attr("curv").outputs["Fac"]
    blot = g.n("ShaderNodeTexNoise", {"Vector": loc, "Scale": 26.0 * scale, "Detail": 3.0, "Roughness": .7}).outputs[0]
    wear = g.math('ADD', g.math('MULTIPLY', cv, .20), g.math('ADD', blot, g.math('MULTIPLY', pores, .10)))
    keep = g.step(wear, .74, .66)
    pf = g.math('MULTIPLY', g.attr("paint").outputs["Fac"], keep, clamp=True)
    pc = g.attr("Col").outputs["Color"]
    pc = g.mix(g.math('MULTIPLY', tone, .30), pc, g.n("ShaderNodeVectorMath", {0: pc, 1: (.45, .42, .40)}, operation='MULTIPLY').outputs[0])
    tinted = g.n("ShaderNodeVectorMath", {0: wc, 1: pc}, operation='MULTIPLY').outputs[0]
    col = g.mix(pf, g.mix(1.0, wc, tinted) if False else wc, pc)
    cav = g.math('MULTIPLY', g.step(cv, -.05, -1.0), grime, clamp=True)
    col = g.mix(cav, col, g.n("ShaderNodeVectorMath", {0: col, 1: (.20, .15, .11)}, operation='MULTIPLY').outputs[0])
    h = g.math('ADD', g.math('MULTIPLY', fib, .7), g.math('MULTIPLY', tone, -.3))
    h = g.math('ADD', h, g.math('MULTIPLY', keep, .35))
    bp = g.n("ShaderNodeBump", {"Strength": bump, "Distance": .0022 / scale, "Height": h}).outputs[0]
    r = g.math('ADD', g.math('MULTIPLY', fib, .28), rough - .14 - wet)
    r = g.math('SUBTRACT', r, g.math('MULTIPLY', pf, .06), clamp=True)
    b = g.n("ShaderNodeBsdfPrincipled", {"Base Color": col, "Roughness": r, "Normal": bp})
    return g.surf(b.outputs[0])

def simple(name, col, rough=.4, metal=0.0, noise=.0):
    g = NT(name); c = (*col, 1)
    if noise:
        o = g.n("ShaderNodeTexCoord").outputs["Object"]
        k = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 40.0, "Detail": 3.0}).outputs[0]
        c = g.mix(g.step(k, .4, .7), col, tuple(x * (1 - noise) for x in col))
        rough = g.math('ADD', g.math('MULTIPLY', k, .4), rough - .2)
    return g.surf(g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": rough, "Metallic": metal}).outputs[0])

def glow(name, col, strength):
    g = NT(name)
    e = g.n("ShaderNodeEmission", {"Color": (*col, 1), "Strength": strength}); g.m["_e"] = e.name
    return g.surf(e.outputs[0])

def set_glow(mat, s): mat.node_tree.nodes[mat["_e"]].inputs["Strength"].default_value = s

def eye(name, iris, r):
    """hand-painted eyeball; pupil faces local -Y"""
    g = NT(name)
    o = g.n("ShaderNodeTexCoord").outputs["Object"]
    s = g.n("ShaderNodeSeparateXYZ", {0: o})
    nz = g.n("ShaderNodeTexNoise", {"Vector": o, "Scale": 5.0 / r * .4, "Detail": 2.0}).outputs[0]
    a = g.math('DIVIDE', g.math('SQRT', g.math('ADD', g.math('MULTIPLY', s.outputs[0], s.outputs[0]), g.math('MULTIPLY', s.outputs[2], s.outputs[2]))), r)
    a = g.math('ADD', a, g.math('MULTIPLY', g.math('SUBTRACT', nz, .5), .05))
    a = g.math('ADD', a, g.math('MULTIPLY', g.math('GREATER_THAN', s.outputs[1], 0.0), 5.0))
    c = g.mix(g.step(nz, .3, .8), (.80, .72, .56), (.60, .49, .33))
    c = g.mix(g.step(a, .60, .56), c, (.03, .02, .015))
    c = g.mix(g.step(a, .53, .49), c, g.mix(g.step(a, .2, .5), iris, tuple(x * .35 for x in iris)))
    c = g.mix(g.step(a, .29, .26), c, (.006, .005, .005))
    hx = g.math('ADD', g.math('DIVIDE', s.outputs[0], r), .17); hz = g.math('SUBTRACT', g.math('DIVIDE', s.outputs[2], r), .20)
    hl = g.math('SQRT', g.math('ADD', g.math('MULTIPLY', hx, hx), g.math('MULTIPLY', hz, hz)))
    front = g.math('LESS_THAN', s.outputs[1], 0.0)
    c = g.mix(g.math('MULTIPLY', g.step(hl, .115, .085), front), c, (.95, .9, .8))
    b = g.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .22, "Coat Weight": .6, "Coat Roughness": .08})
    return g.surf(b.outputs[0])

def mist(name, col, strength, scale=1.2, soft=.32):
    """gauze fog card: emission through noise alpha that fades to its edges"""
    g = NT(name)
    uv = g.n("ShaderNodeTexCoord").outputs["Generated"]
    ob = g.n("ShaderNodeTexCoord").outputs["Object"]
    mp = g.n("ShaderNodeMapping", {"Vector": ob}); g.m["_map"] = mp.name
    k = g.n("ShaderNodeTexNoise", {"Vector": mp.outputs[0], "Scale": scale, "Detail": 3.0}).outputs[0]
    s = g.n("ShaderNodeSeparateXYZ", {0: uv})
    def fade(x): return g.math('MULTIPLY', g.step(x, 0, soft), g.step(x, 1.0, 1 - soft))
    a = g.math('MULTIPLY', g.math('MULTIPLY', fade(s.outputs[0]), fade(s.outputs[1])), g.step(k, .32, .75))
    a = g.math('MULTIPLY', a, strength)
    mixs = g.n("ShaderNodeMixShader", {0: a})
    g.t.links.new(g.n("ShaderNodeBsdfTransparent").outputs[0], mixs.inputs[1])
    g.t.links.new(g.n("ShaderNodeEmission", {"Color": (*col, 1), "Strength": 1.0}).outputs[0], mixs.inputs[2])
    g.m.surface_render_method = 'BLENDED'
    return g.surf(mixs.outputs[0])

def shift_mist(mat, x, y=0): mat.node_tree.nodes[mat["_map"]].inputs["Location"].default_value = (x, y, x * .3)

def ghost(name, col, alpha, strength=1.0):
    g = NT(name); m = g.n("ShaderNodeMixShader", {0: alpha})
    g.t.links.new(g.n("ShaderNodeBsdfTransparent").outputs[0], m.inputs[1])
    g.t.links.new(g.n("ShaderNodeEmission", {"Color": (*col, 1), "Strength": strength}).outputs[0], m.inputs[2])
    return g.surf(m.outputs[0])

class Lib: pass
def library():
    L = Lib()
    L.skin = wood("CarvedSkin", (.50, .29, .15), (.27, .125, .052), 1.0, bump=.55)
    L.birch = wood("FreshBirch", (.70, .49, .285), (.46, .275, .13), 1.0, bump=.5, grime=.7)
    L.oak = wood("OldOak", (.21, .115, .058), (.075, .036, .017), .55, .55, bump=.8)
    L.floor = wood("FloorBoards", (.17, .10, .055), (.065, .034, .018), .5, .48, bump=.9)
    L.pine = wood("BenchPine", (.36, .21, .105), (.16, .078, .034), .6, .55, bump=.8)
    L.giant = wood("GiantWood", (.34, .185, .095), (.13, .058, .026), .13, .5, bump=.9)
    L.street = wood("StreetTimber", (.16, .10, .062), (.055, .033, .021), .42, .5, bump=.9, wet=.08)
    L.stone = wood("Cobble", (.115, .11, .115), (.055, .054, .06), .4, .42, bump=.6, wet=.16, ring=.3)
    L.brass = simple("Brass", (.72, .46, .16), .34, 1.0, .5)
    L.iron = simple("Iron", (.11, .105, .10), .48, .9, .5)
    L.steel = simple("Steel", (.50, .49, .47), .32, 1.0, .5)
    L.string = simple("Twine", (.62, .52, .38), .8)
    L.black = simple("Black", (.012, .008, .006), .9)
    L.eye_a = eye("EyeAlder", (.09, .19, .23), .033)
    L.eye_p = eye("EyePip", (.30, .13, .035), .043)
    L.flame = glow("Flame", (1, .50, .14), 45)
    return L
