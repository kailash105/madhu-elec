"""Generic, unbranded appliance models used for the sample catalogue images.

Units are metres. Every model stands on z=0 with its front facing -Y.
"""
import math
import bpy
import numpy as np
from mathutils import Vector, Matrix

TAU = math.tau
_mats = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


# ---------- materials ----------
def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]


def mat(color, rough=.35, metal=0.0, coat=0.0, trans=0.0, emit=0.0, brushed=False):
    key = (color, rough, metal, coat, trans, emit, brushed)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(str(key))
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .06
    b.inputs["Transmission Weight"].default_value = trans
    if emit:
        b.inputs["Emission Color"].default_value = srgb(color)
        b.inputs["Emission Strength"].default_value = emit
    if brushed:  # fine vertical grain, as on steel-finish doors
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (420, 420, 3)
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 1
        r = nt.nodes.new("ShaderNodeMapRange")
        r.inputs["To Min"].default_value = rough - .07
        r.inputs["To Max"].default_value = rough + .1
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        nt.links.new(mp.outputs[0], n.inputs["Vector"])
        nt.links.new(n.outputs[0], r.inputs["Value"])
        nt.links.new(r.outputs[0], b.inputs["Roughness"])
    _mats[key] = m
    return m


WHITE = lambda: mat("#eef0f2", .3, coat=.4)
BLACK = lambda: mat("#0b0c0f", .25, coat=.5)
MATTE = lambda: mat("#17191d", .55)
GREY = lambda: mat("#8d939b", .4)
STEEL = lambda: mat("#c3c7cc", .24, 1)
CHROME = lambda: mat("#e6e8ea", .08, 1)
DGLASS = lambda: mat("#06080c", .04, coat=1)
RUBBER = lambda: mat("#0c0d0f", .75)


# ---------- geometry ----------
def _obj(name, mesh, m, parent=None):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    if m:
        mesh.materials.append(m)
    return o


def box(size, loc, m, r=.01, seg=5, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new("box")
    me.from_pydata(v, [], f)
    o = _obj("box", me, m)
    o.location, o.rotation_euler = loc, rot
    if r:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = min(r, min(size) * .49), seg, "NONE"
        b.harden_normals = True
    me.shade_smooth()
    return o


def lathe(profile, loc, m, axis="z", seg=96, squash=1.0):
    """Revolve (radius, height) points. axis 'y' points the top towards the viewer."""
    n = len(profile)
    v, f = [], []
    for i in range(seg):
        a = TAU * i / seg
        for r, z in profile:
            v.append((r * math.cos(a), r * math.sin(a) * squash, z))
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            f.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me = bpy.data.meshes.new("lathe")
    me.from_pydata(v, [], f)
    o = _obj("lathe", me, m)
    o.location = loc
    if axis == "y":
        o.rotation_euler = (math.pi / 2, 0, 0)
    if axis == "x":
        o.rotation_euler = (0, math.pi / 2, 0)
    me.shade_smooth()
    w = o.modifiers.new("w", "WELD")
    w.merge_threshold = 1e-5
    e = o.modifiers.new("e", "EDGE_SPLIT")
    e.split_angle = math.radians(38)
    return o


def disc(r, h, loc, m, axis="z", bev=.004):
    b = min(bev, h * .45, r * .45)
    p = [(0, 0), (r - b, 0), (r - b * .3, b * .3), (r, b), (r, h - b), (r - b * .3, h - b * .3), (r - b, h), (0, h)]
    return lathe(p, loc, m, axis)


def ring(R, r, loc, m, axis="z", squash=1.0):
    p = [(R + r * math.cos(t), r * math.sin(t)) for t in np.linspace(0, TAU, 17)]
    return lathe(p, loc, m, axis, squash=squash)


def tube(pts, r, m, cyclic=False, smooth=True):
    cu = bpy.data.curves.new("tube", "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = "3D", r, 4, True
    if smooth:
        s = cu.splines.new("BEZIER")
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts):
            p.co = q
            p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        s = cu.splines.new("POLY")
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
    s.use_cyclic_u = cyclic
    o = _obj("tube", cu, m)
    return o


def text(s, size, loc, m, rot=(math.pi / 2, 0, 0)):
    cu = bpy.data.curves.new("t", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y, cu.extrude = s, size, "CENTER", "CENTER", .0002
    o = _obj("text", cu, m)
    o.location, o.rotation_euler = loc, rot
    return o


def knob(r, d, loc, m, accent=None):
    """Front-facing control knob with a pointer line."""
    x, y, z = loc
    disc(r * 1.18, .003, loc, CHROME(), "y", .001)
    lathe([(0, 0), (r, 0), (r * .92, d * .85), (r * .84, d), (0, d)], loc, m, "y")
    box((r * .12, .002, r * .75), (x, y - d - .0006, z + r * .42), accent or mat("#ff8a1f", .4), .0005, 2)


def group(fn, *a, loc=(0, 0, 0), rot=0, **k):
    """Build a model, then move the whole thing."""
    before = set(bpy.data.objects)
    fn(*a, **k)
    M = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, "Z")
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects) - before:
        if o.parent is None:
            o.matrix_world = M @ o.matrix_world


# ---------- screen picture ----------
def scene_image(seed, sky, hills, sun):
    w, h = 1280, 720
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    c = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    a, b = c(sky[0]), c(sky[1])
    img = (b + (a - b) * (np.clip((y - .3) / .7, 0, 1) ** .8)[..., None]) * np.ones((h, w, 1))
    d = np.hypot((x - sun[0]) * 16 / 9, y - sun[1])
    img += np.exp(-(d / .28) ** 2)[..., None] * c(sun[2]) * .55
    img = np.where((d < .055)[..., None], c(sun[2]) * .3 + .75, img)
    n = len(hills)
    for i, col in enumerate(hills):
        base = .5 - .42 * i / (n - 1)
        p = rng.uniform(0, 6, 5)
        ridge = base + .10 * np.sin(x * (3 + i) + p[0]) * (1 - .1 * i) + .045 * np.sin(x * 9 + p[1]) + .012 * np.sin(x * 31 + p[2])
        shade = np.clip(1.15 - (ridge - y) * 1.6, .45, 1.15)
        img = np.where((y < ridge)[..., None], c(col) * shade[..., None], img)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = np.clip(img, 0, 1)
    im = bpy.data.images.new("screen", w, h)
    im.pixels.foreach_set(px.ravel())
    im.pack()
    return im


SCENES = [
    (3, ("#123a8c", "#ffb27a"), ["#c4688a", "#7a4a93", "#3f3680", "#171c4d"], (.68, .56, "#ffd9a0")),
    (8, ("#0a5fc4", "#bfe9ff"), ["#7fb6c9", "#3f8f8a", "#1f6a52", "#0e3d33"], (.3, .7, "#fff3cf")),
    (12, ("#220f4f", "#ff7f50"), ["#d9543f", "#96305e", "#4d1f63", "#170d36"], (.52, .5, "#ffe0a3")),
]


# ---------- products ----------
def tv(inch=43, scene=0, legs="feet"):
    d = inch * .0254
    w, h = d * .8716, d * .4903
    b, lift = .008, .075
    z = lift + h / 2 + b
    box((w + 2 * b, .022, h + 2 * b + .006), (0, 0, z), BLACK(), .004)
    box((w * .62, .045, h * .55), (0, .03, z - h * .16), MATTE(), .012)
    me = bpy.data.meshes.new("screen")
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for l, c in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        l.uv = c
    m = bpy.data.materials.new("screen")
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = scene_image(*SCENES[scene])
    p.inputs["Base Color"].default_value = (0, 0, 0, 1)
    p.inputs["Roughness"].default_value = .12
    p.inputs["Specular IOR Level"].default_value = .25
    p.inputs["Emission Strength"].default_value = .95
    nt.links.new(t.outputs[0], p.inputs["Emission Color"])
    _obj("screen", me, m).location = (0, -.0116, z)
    box((.03, .004, .003), (0, -.012, lift + .003), GREY(), .001)
    if legs == "feet":
        for s in (-1, 1):
            x = s * w * .37
            tube([(x, 0, lift + .015), (x, -.035, lift * .5), (x, -.125, .007)], .007, STEEL())
            tube([(x, .01, lift + .015), (x, .045, lift * .5), (x, .115, .007)], .007, STEEL())
    else:
        box((w * .4, .24, .012), (0, 0, .006), STEEL(), .005)
        box((w * .16, .03, lift + .06), (0, .02, lift / 2 + .02), MATTE(), .006)


def _feet(w, d, h=.03):
    for x in (-1, 1):
        for y in (-1, 1):
            disc(.022, h, (x * (w / 2 - .06), y * (d / 2 - .06), 0), RUBBER())


def fridge_single(color="#1f4fa8"):
    w, d, h = .54, .58, 1.18
    door = mat(color, .16, .15, coat=1)
    _feet(w, d)
    box((w, d, .17), (0, .03, .115), mat("#24272d", .4), .012)
    box((w - .05, .012, .11), (0, -d / 2 + .028, .115), MATTE(), .008)
    for i in range(3):
        box((.12, .004, .006), (0, -d / 2 + .021, .095 + i * .02), GREY(), .001, 2)
    box((w, d - .05, h - .2), (0, .055, .2 + (h - .2) / 2), mat(color, .35), .02)
    box((w, .055, h - .205), (0, -d / 2 + .03, .205 + (h - .205) / 2), door, .024, 8)
    box((.022, .03, .34), (w / 2 - .05, -d / 2 - .018, .86), CHROME(), .01)
    for z in (.71, 1.01):
        box((.018, .03, .025), (w / 2 - .05, -d / 2, z), STEEL(), .004)
    disc(.009, .003, (w / 2 - .05, -d / 2 + .003, .62), CHROME(), "y", .001)
    # tone-on-tone floral motif, common on single-door models
    for cx, cz, s in ((-.12, .52, 1), (-.02, .36, .7), (-.17, .33, .55)):
        for k in range(6):
            a = TAU * k / 6 + cx * 9
            o = disc(.034 * s, .0012, (cx + math.cos(a) * .05 * s, -d / 2 + .0032, cz + math.sin(a) * .05 * s), mat("#8fb4ee", .3, .2, coat=1), "y", .0004)
            o.scale = (1, .45, 1)
            o.rotation_euler = (math.pi / 2, -a, 0)
        disc(.011 * s, .0014, (cx, -d / 2 + .0032, cz), mat("#dfeaff", .3), "y", .0004)


def fridge_double():
    w, d, h = .58, .62, 1.62
    s = mat("#a9afb7", .3, .9, coat=.3, brushed=True)
    _feet(w, d)
    box((w - .01, d - .06, h - .03), (0, .05, .03 + (h - .03) / 2), mat("#5d636b", .4, .4), .014)
    split = 1.13
    for z0, z1 in ((.075, split - .006), (split + .006, h)):
        box((w, .06, z1 - z0), (0, -d / 2 + .03, (z0 + z1) / 2), s, .012, 6)
    box((w - .04, .02, .05), (0, -d / 2 + .055, .048), MATTE(), .005)
    x = -w / 2 + .055
    for z0, z1 in ((.72, 1.09), (1.18, 1.45)):
        tube([(x, -d / 2 - .042, z0), (x, -d / 2 - .042, z1)], .0095, CHROME(), smooth=False)
        for z in (z0 + .03, z1 - .03):
            tube([(x, -d / 2, z), (x, -d / 2 - .042, z)], .007, STEEL(), smooth=False)
    box((.12, .003, .034), (.13, -d / 2 - .0005, 1.4), DGLASS(), .003)
    text("-18    4", .02, (.13, -d / 2 - .0028, 1.4), mat("#bfe3ff", .5, emit=2))


def fridge_side():
    w, d, h = .91, .68, 1.78
    s = mat("#23262b", .22, .55, coat=.7)
    _feet(w, d)
    box((w - .01, d - .07, h - .03), (0, .05, .03 + (h - .03) / 2), mat("#1b1d21", .45, .3), .012)
    m = -.07
    for x0, x1 in ((-w / 2, m - .004), (m + .004, w / 2)):
        box((x1 - x0, .07, h - .08), ((x0 + x1) / 2, -d / 2 + .035, .08 + (h - .08) / 2), s, .01, 6)
    box((w - .04, .02, .05), (0, -d / 2 + .06, .05), MATTE(), .005)
    for x in (m - .04, m + .04):
        tube([(x, -d / 2 - .045, .6), (x, -d / 2 - .045, 1.42)], .011, STEEL(), smooth=False)
        for z in (.65, 1.37):
            tube([(x, -d / 2, z), (x, -d / 2 - .045, z)], .008, STEEL(), smooth=False)
    cx = (-w / 2 + m) / 2 - .02
    box((.2, .006, .37), (cx, -d / 2 - .001, 1.19), DGLASS(), .01)
    box((.15, .004, .19), (cx, -d / 2 - .0035, 1.13), mat("#4b515a", .4, .3), .012)
    box((.13, .004, .17), (cx, -d / 2 - .0050, 1.13), MATTE(), .01)
    box((.05, .02, .02), (cx, -d / 2 - .012, 1.195), STEEL(), .004)
    box((.13, .018, .008), (cx, -d / 2 - .012, 1.045), STEEL(), .003)
    text("-18   3", .024, (cx, -d / 2 - .0045, 1.32), mat("#bfe3ff", .5, emit=2))


def washer_front(color="#eef0f2"):
    w, d, h = .6, .55, .85
    body, F = mat(color, .3, coat=.4), -d / 2
    _feet(w, d, .02)
    box((w, d, h - .02), (0, 0, .02 + (h - .02) / 2), body, .014, 6)
    box((w - .004, .012, .125), (0, F - .003, h - .078), mat("#dfe3e8", .28, coat=.4), .005)
    box((.16, .012, .095), (-w / 2 + .1, F - .0075, h - .078), body, .006)
    box((.09, .006, .02), (-w / 2 + .1, F - .014, h - .105), GREY(), .003)
    knob(.031, .024, (.0, F - .009, h - .078), STEEL())
    for k in range(12):
        a = TAU * k / 12
        disc(.0022, .001, (math.sin(a) * .048, F - .0088, h - .078 + math.cos(a) * .048), MATTE(), "y", .0003)
    box((.17, .004, .062), (w / 2 - .115, F - .0095, h - .078), DGLASS(), .006)
    text("0:48", .032, (w / 2 - .135, F - .0121, h - .078), mat("#bfe3ff", .5, emit=2.2))
    disc(.009, .003, (w / 2 - .055, F - .0095, h - .078), mat("#2f7bff", .4, emit=1.2), "y", .001)
    c = (0, F, .405)
    lathe([(.215, 0), (.215, .012), (.205, .026), (.178, .034), (.158, .03), (.15, .012), (.15, 0)], c, CHROME(), "y")
    lathe([(.206, .0265), (.2, .0315), (.18, .0375), (.176, .036)], c, mat("#3a3f47", .25, .6), "y")
    lathe([(.158, .02), (.14, .034), (.1, .046), (.05, .052), (0, .054)], c, mat("#1a2028", .03, coat=1), "y")
    ring(.105, .0022, (0, F - .0448, .405), mat("#566070", .2, .8), "y")
    box((.03, .02, .09), (.187, F - .036, .405), STEEL(), .008)
    box((.12, .004, .07), (w / 2 - .095, F - .001, .085), mat("#dfe3e8", .4), .005)


def washer_top(color="#878e98"):
    w, d, h = .55, .56, .9
    body, F = mat(color, .32, .45, coat=.4), -d / 2
    _feet(w, d, .03)
    box((w, d, h - .1), (0, 0, .03 + (h - .1) / 2), body, .03, 8)
    box((w + .006, d + .006, .1), (0, 0, h - .03), mat("#2b2f36", .3, coat=.6), .03, 8)
    box((w - .07, d - .19, .012), (0, -.045, h + .022), mat("#0f141b", .05, coat=1), .025, 6)
    box((w - .1, .02, .012), (0, -d / 2 + .055, h + .028), CHROME(), .005)
    box((w - .03, .12, .035), (0, d / 2 - .075, h + .03), mat("#1c1f24", .25, coat=.8), .012)
    r = (0, 0, 0)
    box((.14, .06, .002), (0, d / 2 - .085, h + .0485), DGLASS(), .003)
    text("0:35", .036, (0, d / 2 - .085, h + .0502), mat("#bfe3ff", .5, emit=2.4), r)
    for k in range(3):
        for s in (-1, 1):
            disc(.011, .003, (s * (.105 + k * .043), d / 2 - .085, h + .047), STEEL() if k else mat("#2f7bff", .4, emit=.8), bev=.001)
    for i in range(3):
        box((w * .62, .004, .005), (0, F - .0005, .15 + i * .025), mat("#5f656e", .4, .4), .002, 2)


def washer_semi():
    w, d, h = .78, .44, .86
    F = -d / 2
    W, C = WHITE(), mat("#7c1f38", .25, coat=.8)
    _feet(w, d, .04)
    box((w - .02, d - .02, .09), (0, 0, .085), C, .02)
    box((w, d, h - .22), (0, 0, .12 + (h - .22) / 2), W, .025, 6)
    for i in range(2):
        box((w * [.52, .32][i], .006, .4), ([-.15, .225][i], F - .001, .4), mat("#e2e5e9", .3, coat=.4), .02)
    box((w + .006, d + .006, .05), (0, 0, h - .1), C, .02)
    box((w - .01, .135, .13), (0, d / 2 - .07, h - .03), W, .025, 6)
    lid = mat("#a8455f", .06, coat=1)
    box((w * .53, d - .175, .022), (-w * .215, -.07, h - .066), lid, .01)
    box((w * .37, d - .175, .022), (w * .275, -.07, h - .066), lid, .01)
    for x in (-w * .215, w * .275):
        box((.13, .02, .012), (x, F + .035, h - .052), CHROME(), .004)
    f = d / 2 - .1385
    for x in (-.26, -.09, .08, .26):
        knob(.026, .024, (x, f, h - .018), C, WHITE())


def _blade(R0, R1, w0, w1, pitch, m, thick=.0025, sweep=.0, camber=.012, n=24):
    """One fan blade along +X in the XY plane, pitched about its length."""
    v, f, k = [], [], 9
    for i in range(n + 1):
        t = i / n
        r = R0 + (R1 - R0) * t
        w = w0 + (w1 - w0) * math.sin(min(1, t * 1.25) * math.pi / 2)
        if t > .86:
            w *= math.sqrt(max(.03, 1 - ((t - .86) / .14) ** 2 * .75))
        for j in range(k):
            s = j / (k - 1) - .5
            y, z = s * w, camber * (1 - 4 * s * s)
            a = pitch * (1 - .35 * t)
            v.append((r, y * math.cos(a) - z * math.sin(a) + sweep * t * t, y * math.sin(a) + z * math.cos(a)))
    for i in range(n):
        for j in range(k - 1):
            p = i * k + j
            f.append((p, p + k, p + k + 1, p + 1))
    me = bpy.data.meshes.new("blade")
    me.from_pydata(v, [], f)
    o = _obj("blade", me, m)
    me.shade_smooth()
    s = o.modifiers.new("s", "SOLIDIFY")
    s.thickness = thick
    return o


def fan_ceiling(color="#5a3a26", trim="#c79a5b"):
    m, g = mat(color, .28, .2, coat=.7), mat(trim, .22, .9)
    z = .5
    lathe([(0, .055), (.05, .055), (.085, .045), (.115, .02), (.118, 0), (.112, -.018), (.08, -.04), (.045, -.05), (0, -.052)], (0, 0, z), m)
    ring(.1175, .004, (0, 0, z + .004), g)
    lathe([(.052, -.0485), (.05, -.053), (.03, -.0585), (0, -.06)], (0, 0, z), g)
    tube([(0, 0, z + .05), (0, 0, z + .32)], .0105, m, smooth=False)
    lathe([(.012, .11), (.03, .1), (.058, .055), (.06, .05), (0, .05)], (0, 0, z), m)
    lathe([(.012, 0), (.03, .008), (.06, .06), (.06, .068), (0, .068)], (0, 0, z + .28), m)
    for k in range(3):
        a = TAU * k / 3 + .5
        b = _blade(.17, .6, .115, .15, -.2, m, camber=.01)
        b.matrix_world = Matrix.Translation((0, 0, z - .005)) @ Matrix.Rotation(a, 4, "Z")
        arm = box((.13, .05, .005), (0, 0, 0), g, .002)
        arm.matrix_world = Matrix.Translation((0, 0, z - .004)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((.155, 0, .002)) @ Matrix.Rotation(-.16, 4, "X")
        strip = box((.004, .135, .004), (0, 0, 0), g, .001)
        strip.matrix_world = Matrix.Translation((0, 0, z - .005)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((.5, 0, .009)) @ Matrix.Rotation(-.14, 4, "X")


def _fan_head(z, R=.215, blade="#2f6fe0", body="#eef0f2", tilt=.0):
    """Caged fan head facing -Y, centred at height z."""
    before = set(bpy.data.objects)
    wire = mat("#d5d9de", .18, .9)
    b = mat(body, .3, coat=.4)
    f = lambda r, front: (-.06 - .045 * (1 - (r / R) ** 2)) if front else (.012 + .05 * (1 - (r / R) ** 2))
    for front in (True, False):
        for k in range(64):
            a = TAU * k / 64
            pts = []
            for r in np.linspace(.05, R, 7):
                aa = a + (.35 * (1 - r / R) if front else 0)
                pts.append((r * math.cos(aa), f(r, front), r * math.sin(aa)))
            tube(pts, .00115, wire)
        for r in (R * .5, R * .78):
            ring(r, .0016, (0, f(r, front), 0), wire, "y")
    ring(R, .0045, (0, -.06, 0), wire, "y")
    ring(R, .0045, (0, .012, 0), wire, "y")
    ring(R + .002, .006, (0, -.024, 0), b, "y").scale = (1, 1, 5)
    disc(.056, .016, (0, -.099, 0), b, "y", .006)
    disc(.03, .003, (0, -.1145, 0), mat(blade, .3, coat=.6), "y", .001)
    lathe([(0, .0), (.03, 0), (.038, -.02), (.038, -.04), (0, -.04)], (0, -.045, 0), mat(blade, .25, coat=.6), "y")
    for k in range(5):
        o = _blade(.03, R - .025, .07, .15, -.5, mat(blade, .2, coat=.7), camber=.012)
        o.matrix_world = Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Translation((0, 0, .025)) @ Matrix.Rotation(TAU * k / 5, 4, "Z")
    lathe([(0, -.2), (.03, -.195), (.055, -.175), (.066, -.13), (.068, -.07), (.06, -.055), (0, -.055)], (0, 0, 0), b, "y")
    disc(.008, .03, (0, .13, .062), b)
    bpy.context.view_layer.update()
    M = Matrix.Translation((0, 0, z)) @ Matrix.Rotation(tilt, 4, "X")
    for o in set(bpy.data.objects) - before:
        o.matrix_world = M @ o.matrix_world


def fan_pedestal(blade="#2f6fe0", body="#eef0f2"):
    b = mat(body, .3, coat=.4)
    lathe([(0, .0), (.2, 0), (.205, .006), (.2, .016), (.12, .03), (.05, .042), (.035, .07), (.026, .1), (0, .1)], (0, .1, 0), b)
    tube([(0, .1, .08), (0, .1, .66)], .017, b, smooth=False)
    tube([(0, .1, .6), (0, .1, 1.0)], .0115, CHROME(), smooth=False)
    disc(.024, .05, (0, .1, .64), MATTE())
    box((.075, .06, .13), (0, .1, .96), b, .015)
    for i in range(4):
        box((.012, .006, .016), (-.024 + i * .016, .068, .955), mat(blade, .3) if i == 0 else GREY(), .002, 2)
    _fan_head(1.18, blade=blade, body=body, tilt=-.06)


def fan_table(blade="#ff8a1f", body="#20242b"):
    b = mat(body, .3, coat=.5)
    lathe([(0, .0), (.125, 0), (.13, .006), (.128, .02), (.09, .036), (.045, .05), (.03, .08), (0, .08)], (0, .06, 0), b, squash=.85)
    tube([(0, .075, .05), (0, .1, .13), (0, .1, .25)], .02, b)
    for i in range(4):
        box((.018, .012, .005), (-.036 + i * .024, -.022, .034), mat(blade, .3) if i == 0 else GREY(), .002, 2, rot=(.35, 0, 0))
    _fan_head(.27, blade=blade, body=body, tilt=-.1)


def _jar(r0, r1, h, loc, handle=1, lid=True):
    x, y, z = loc
    S, K = mat("#cfd3d8", .16, 1), MATTE()
    lathe([(0, 0), (r0 * .98, 0), (r0 * 1.04, .012), (r0 * 1.04, .03), (r0 * .9, .036)], loc, K)
    lathe([(r0 * .9, .034), (r0, .044), (r1, h - .01), (r1 + .003, h), (r1 - .002, h + .001)], loc, S)
    ring(r1 + .001, .0028, (x, y, z + h), S)
    if lid:
        lathe([(r1 - .003, h), (r1 + .002, h + .006), (r1 - .004, h + .018), (r1 * .6, h + .024), (r1 * .33, h + .026), (r1 * .3, h + .042), (0, h + .044)], loc, mat("#3a4048", .12, coat=1))
    if handle:
        s = handle
        tube([(x + s * r1 * .98, y, z + h * .88), (x + s * (r1 + .045), y, z + h * .84), (x + s * (r1 + .05), y, z + h * .5), (x + s * (r0 + .012), y, z + h * .3)], .011, K)


def mixer(color="#c8252f", jars=True):
    b = mat(color, .16, coat=1)
    box((.23, .24, .03), (0, 0, .02), MATTE(), .014)
    o = box((.215, .225, .15), (0, 0, .105), b, .045, 10)
    lathe([(.092, 0), (.09, .016), (.075, .03), (0, .03)], (0, 0, .175), WHITE())
    disc(.056, .012, (0, 0, .2), MATTE())
    box((.15, .006, .075), (0, -.1115, .1), mat("#f2f3f5", .25, coat=.6), .018)
    knob(.027, .022, (0, -.1145, .1), STEEL())
    for k, t in enumerate("P0123"):
        a = math.radians(-70 + 35 * k)
        text(t, .012, (math.sin(a) * .043, -.1147, .098 + math.cos(a) * .036), MATTE())
    _jar(.052, .07, .19, (0, 0, .205), 1)
    if jars:
        _jar(.045, .058, .14, (.235, -.03, 0), 1)
        _jar(.036, .046, .095, (-.2, -.05, 0), -1)


def induction():
    w, d = .29, .37
    for x in (-1, 1):
        for y in (-1, 1):
            disc(.016, .012, (x * .11, y * .14, 0), RUBBER())
    box((w, d, .04), (0, 0, .03), mat("#24282e", .35, coat=.3), .016)
    box((w - .004, d - .004, .006), (0, 0, .052), mat("#07090d", .06, coat=1), .012, 4)
    W, B = mat("#aeb6c2", .5), mat("#5b9dff", .5, emit=1.4)
    for r in (.105, .1, .055):
        ring(r, .0007, (0, .05, .0552), W)
    for a in range(4):
        t = TAU * a / 4 + math.pi / 4
        box((.022, .0012, .0006), (math.cos(t) * .125, .05 + math.sin(t) * .125, .0554), W, 0, rot=(0, 0, t))
    ring(.0165, .0008, (0, -.132, .0553), B)
    box((.0016, .013, .0006), (0, -.124, .0556), B, 0)
    text("1800", .024, (0, -.092, .0555), mat("#ff6a4a", .5, emit=2.2), (0, 0, 0))
    for i, x in enumerate((-.11, -.075, -.04, .04, .075, .11)):
        ring(.0115, .0005, (x, -.132, .0553), W)
        box((.009, .001, .0006), (x, -.132, .0554), W, 0)
        if i > 2:
            box((.001, .009, .0006), (x, -.132, .0554), W, 0)


def kettle():
    S, K = mat("#cdd1d6", .17, 1), MATTE()
    lathe([(0, 0), (.083, 0), (.086, .006), (.084, .02), (.074, .026), (0, .026)], (0, 0, 0), K)
    lathe([(0, .03), (.078, .03), (.081, .036), (.0815, .05), (.08, .1), (.074, .16), (.066, .2), (.063, .208)], (0, 0, 0), S)
    ring(.0812, .0018, (0, 0, .052), K)
    lathe([(.0635, .206), (.062, .216), (.05, .226), (.02, .23), (.018, .245), (0, .247)], (0, 0, 0), K)
    tube([(-.05, 0, .165), (-.077, 0, .186), (-.092, 0, .207)], .015, S)
    tube([(.05, 0, .213), (.095, 0, .222), (.128, 0, .19), (.127, 0, .11), (.112, 0, .06), (.078, 0, .052)], .0125, K)
    box((.03, .022, .012), (.112, 0, .046), mat("#2f7bff", .3, emit=.8), .004)


def stove():
    w, d = .7, .38
    for x in (-1, 1):
        for y in (-1, 1):
            disc(.018, .035, (x * .3, y * .14, 0), RUBBER())
    box((w - .03, d - .03, .045), (0, 0, .055), STEEL(), .01)
    box((w, d, .008), (0, 0, .082), mat("#0a0c10", .05, coat=1), .012, 4)
    brass = mat("#b98a3c", .3, 1)
    for x, y, r in ((-.225, .03, .05), (0, .07, .036), (.225, .03, .05)):
        lathe([(r * 1.9, 0), (r * 1.9, .004), (r * 1.7, .006), (r * 1.2, .002), (0, .002)], (x, y, .086), STEEL())
        lathe([(0, 0), (r * .85, 0), (r * .8, .014), (r, .016), (r, .024), (r * .75, .03), (r * .3, .03), (r * .28, .022), (0, .022)], (x, y, .088), brass)
        R = r * 2.0
        for k in range(4):
            a = TAU * k / 4 + math.pi / 4
            c, s = math.cos(a), math.sin(a)
            tube([(x + c * R, y + s * R, .088), (x + c * R, y + s * R, .127), (x + c * r * .75, y + s * r * .75, .127)], .0036, MATTE(), smooth=False)
        ring(R, .0034, (x, y, .092), MATTE())
    for x in (-.225, 0, .225):
        knob(.02, .024, (x, -d / 2 + .013, .054), MATTE(), WHITE())


CATALOGUE = {
    # slug: (builder, kwargs, views). A view is (azimuth, elevation) or a close-up
    # (azimuth, elevation, focus point, framing width).
    "tv-32": (tv, dict(inch=32, scene=1), [(-24, 7), (0, 3), (38, 10, (-.2, 0, .12), .42)]),
    "tv-43": (tv, dict(inch=43, scene=0), [(-24, 6), (0, 3), (38, 10, (-.28, 0, .14), .5)]),
    "tv-55": (tv, dict(inch=55, scene=2, legs="stand"), [(24, 6), (0, 3), (-36, 12, (0, 0, .14), .75)]),
    "fridge-single": (fridge_single, {}, [(-30, 9), (0, 5), (-34, 8, (0, -.28, .62), .82)]),
    "fridge-double": (fridge_double, {}, [(-30, 7), (0, 4), (34, 6, (-.05, -.3, 1.25), .6)]),
    "fridge-side": (fridge_side, {}, [(-30, 6), (0, 4), (-30, 5, (-.2, -.34, 1.15), .7)]),
    "washer-front": (washer_front, {}, [(-30, 12), (0, 5), (-28, 14, (.03, -.27, .62), .55)]),
    "washer-top": (washer_top, {}, [(-30, 22), (0, 12), (-24, 42, (0, 0, .9), .6)]),
    "washer-semi": (washer_semi, {}, [(-28, 22), (0, 12), (-24, 34, (.05, 0, .82), .65)]),
    "fan-ceiling": (fan_ceiling, {}, [(-16, -24), (0, -4), (-20, -26, (0, 0, .5), .62)]),
    "fan-pedestal": (fan_pedestal, {}, [(-28, 5), (0, 2), (-32, 4, (0, 0, 1.17), .66)]),
    "fan-table": (fan_table, {}, [(-28, 7), (0, 3), (-40, 8, (0, 0, .28), .56)]),
    "mixer": (mixer, {}, [(-14, 11), (0, 5), (-24, 12, (0, -.05, .14), .3)]),
    "induction": (induction, {}, [(-26, 34), (0, 40), (-22, 38, (0, -.11, .05), .26)]),
    "kettle": (kettle, {}, [(-20, 9), (0, 4), (-30, 22, (.03, 0, .18), .2)]),
    "stove": (stove, {}, [(-24, 24), (0, 20), (-32, 20, (.2, -.02, .1), .32)]),
}
