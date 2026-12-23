"""Render the sample catalogue images.

    python render.py OUT_DIR [--only slug,slug] [--views 0,1,2] [--size 1200] [--samples 80]
    python render.py OUT_DIR --hero wide|tall
"""
import argparse, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
import appliances as A

p = argparse.ArgumentParser()
p.add_argument("out")
p.add_argument("--only", default="")
p.add_argument("--views", default="0,1,2")
p.add_argument("--size", type=int, default=1200)
p.add_argument("--samples", type=int, default=80)
p.add_argument("--threads", type=int, default=0)
p.add_argument("--hero", default="")
a = p.parse_args()
os.makedirs(a.out, exist_ok=True)


def area(loc, target, size, power, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new("a", "AREA")
    l.energy, l.size, l.color = power, size, color
    if size_y:
        l.shape, l.size_y = "RECTANGLE", size_y
    o = bpy.data.objects.new("a", l)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def setup(w, h, world, transparent):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising = a.samples, True
    s.cycles.max_bounces, s.cycles.glossy_bounces = 6, 4
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.film_transparent = transparent
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    s.view_settings.view_transform = "Standard"
    s.render.use_persistent_data = True
    if a.threads:
        s.render.threads_mode, s.render.threads = "FIXED", a.threads
    wd = bpy.data.worlds.new("w")
    s.world = wd
    wd.use_nodes = True
    bg = wd.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*world[:3], 1), world[3]
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    bpy.context.collection.objects.link(cam)
    s.camera = cam
    return s, cam


def bbox():
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in bpy.context.scene.objects:
        if o.type in {"MESH", "CURVE", "FONT"}:
            e = o.evaluated_get(dg)
            # curves report a dummy bounding box, so read the evaluated mesh
            pts += [o.matrix_world @ v.co for v in e.to_mesh().vertices]
            e.to_mesh_clear()
    return pts


def aim(cam, az, el, dist, target):
    az, el = math.radians(az), math.radians(el)
    d = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    cam.location = Vector(target) + d * dist
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()


def fit(cam, pts, c, margin=1.1):
    """Slide the camera so every point is in frame, centred, with a small margin."""
    q = cam.matrix_world.to_quaternion()
    right, up, back = (q @ Vector(v) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1)))
    t = cam.data.sensor_width / 2 / cam.data.lens / margin
    P = [((p - c).dot(right), (p - c).dot(up), (p - c).dot(back)) for p in pts]
    ox = oy = 0
    for _ in range(12):
        d = max(max(abs(x - ox), abs(y - oy)) / t + z for x, y, z in P)
        X = [(x - ox) / (d - z) for x, _, z in P]
        Y = [(y - oy) / (d - z) for _, y, z in P]
        ox += (max(X) + min(X)) / 2 * d
        oy += (max(Y) + min(Y)) / 2 * d
    cam.location = c + right * ox + up * oy + back * d


def product(slug):
    fn, kw, views = A.CATALOGUE[slug]
    A.reset()
    fn(**kw)
    bpy.context.view_layer.update()
    pts = bbox()
    lo = Vector([min(q[i] for q in pts) for i in range(3)])
    hi = Vector([max(q[i] for q in pts) for i in range(3)])
    c, R = (lo + hi) / 2, (hi - lo).length / 2
    s, cam = setup(a.size, a.size, (.86, .9, 1, .55), True)
    if slug != "fan-ceiling":
        bpy.ops.mesh.primitive_plane_add(size=R * 30)
        bpy.context.object.is_shadow_catcher = True
    k = R * R
    area(c + Vector((-2.6, -2.0, 2.4)) * R, c, 2.2 * R, 78 * k)
    area(c + Vector((2.9, -1.2, .9)) * R, c, 1.0 * R, 34 * k, (.9, .95, 1), 3.2 * R)
    area(c + Vector((0, 1.4, 3.0)) * R, c, 2.6 * R, 46 * k)
    if slug == "fan-ceiling":
        area(c + Vector((-.6, -1.6, -2.4)) * R, c, 2 * R, 40 * k)
    cam.data.lens = 70
    for i in map(int, a.views.split(",")):
        v = views[i]
        if len(v) == 2:
            aim(cam, *v, 10 * R, c)
            bpy.context.view_layer.update()
            fit(cam, pts, c)
        else:
            aim(cam, v[0], v[1], v[3] * cam.data.lens / cam.data.sensor_width, v[2])
        s.render.filepath = os.path.join(a.out, f"{slug}-{i + 1}.png")
        bpy.ops.render.render(write_still=True)


def hero(kind):
    A.reset()
    wide = kind == "wide"
    s, cam = setup(*((2560, 1240) if wide else (1200, 780)), (.12, .2, .5, .55), False)
    wall, floor = A.mat("#12275c", .75), A.mat("#0f2150", .32, coat=.25)
    A.box((16, .1, 7), (0, .75, 3.5), wall, 0)
    A.box((16, 8, .1), (0, -3.2, -.05), floor, 0)
    A.box((16, .02, .1), (0, .69, .05), A.mat("#1b3576", .5), .004)
    A.group(A.fridge_double, loc=(-.95, .3, 0), rot=.10)
    A.group(A.washer_front, loc=(-.18, .22, 0), rot=.05)
    # console with television
    plinth = A.mat("#2257e6", .35, coat=.3)
    oak = A.mat("#b98552", .5)
    A.box((1.5, .42, .36), (1.12, .3, .28), A.mat("#f1f3f6", .35, coat=.3), .012)
    A.box((1.54, .45, .028), (1.12, .3, .474), oak, .006)
    for x in (.46, 1.78):
        for y in (.14, .46):
            A.tube([(x, y, .1), (x, y, 0)], .016, oak, smooth=False)
    for x in (.62, 1.12, 1.62):
        A.box((.47, .012, .3), (x, .086, .28), A.mat("#ffffff", .3, coat=.4), .006)
    A.group(A.tv, inch=50, scene=0, loc=(1.12, .3, .488), rot=-.03)
    # small appliances on a plinth, and a pedestal fan at the end
    A.box((.86, .42, .3), (.52, -.55, .15), plinth, .01)
    A.group(A.mixer, jars=False, loc=(.33, -.55, .3), rot=.1)
    A.group(A.kettle, loc=(.7, -.6, .3), rot=.2)
    A.group(A.fan_pedestal, blade="#ff8a1f", loc=(2.14, .15, 0), rot=-.3)
    area((-2.6, -3.2, 3.4), (0, 0, .8), 1.8, 230, (1, .97, .92))
    area((3.4, -2.4, 2.2), (.8, .2, .7), 1.0, 85, (.82, .9, 1), 2.4)
    area((.5, -.5, 3.6), (.4, .75, 1.2), 2.4, 170, (.85, .92, 1))
    cam.data.lens = 36 if wide else 64
    if wide:
        cam.location = (-.875, -6.6, 1.2)
        cam.data.shift_x = 0
        cam.rotation_euler = (math.radians(89), 0, 0)
    else:
        cam.location = (.58, -6.6, 1.02)
        cam.rotation_euler = (math.radians(88), 0, 0)
    s.render.filepath = os.path.join(a.out, f"hero-{kind}.png")
    if a.size < 1200:
        s.render.resolution_percentage = 40
    bpy.ops.render.render(write_still=True)


if a.hero:
    hero(a.hero)
else:
    for slug in (a.only.split(",") if a.only else A.CATALOGUE):
        product(slug)
