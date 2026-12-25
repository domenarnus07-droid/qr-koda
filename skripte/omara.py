# © 2026 Domen Arnuš. Vse pravice pridržane.
# Izriše električno omaro s prazno tablico za ozadje strani QR koda.
# Zagon: python skripte/omara.py <izhod.png> <širina> <vzorci>   (potrebuje paket bpy)
import math
import random
import sys

import bpy

OUT, WIDTH, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
W, H = 24.0, 10.0          # vidno polje v enotah scene
PLATE_W, PLATE_H = 7.8, 8.8

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(4)


def material(name, color, rough=0.5, metal=0.0, bump=0.0, scale=300):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if bump:
        n = nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        k = nodes.new("ShaderNodeBump")
        k.inputs["Strength"].default_value = bump
        k.inputs["Distance"].default_value = 0.01
        c = nodes.new("ShaderNodeTexCoord")
        links.new(c.outputs["Object"], n.inputs["Vector"])
        links.new(n.outputs["Fac"], k.inputs["Height"])
        links.new(k.outputs["Normal"], b.inputs["Normal"])
    return m


STEEL = material("jeklo", (0.013, 0.010, 0.011), 0.40, 0.25, 0.35, 34)
DARK = material("notranjost", (0.006, 0.004, 0.004), 0.7)
BODY = material("ohisje", (0.050, 0.046, 0.048), 0.42)
FACE = material("celo", (0.078, 0.072, 0.075), 0.38)
LEVER = material("rocica", (0.012, 0.015, 0.022), 0.3)
RED = material("rdeca", (0.60, 0.006, 0.006), 0.32)
ZINC = material("cink", (0.55, 0.57, 0.60), 0.32, 1.0)
SLOT = material("reza", (0.01, 0.01, 0.012), 0.6)
WHITE = material("tablica", (0.94, 0.94, 0.94), 0.45)


def box(x, y, z, w, h, d, mat, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + d / 2))
    o = bpy.context.object
    o.scale = (w, h, d)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("rob", "BEVEL")
        b.width, b.segments = bevel, 4
        for p in o.data.polygons:
            p.use_smooth = True
        o.modifiers.new("normale", "WEIGHTED_NORMAL")
    return o


def cylinder(x, y, z, r, d, mat, bevel=0.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=64, location=(x, y, z + d / 2))
    o = bpy.context.object
    o.data.materials.append(mat)
    b = o.modifiers.new("rob", "BEVEL")
    b.width, b.segments, b.limit_method = bevel, 3, "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    o.modifiers.new("normale", "WEIGHTED_NORMAL")
    return o


def screw(x, y, z, r):
    cylinder(x, y, z, r, r * 0.45, ZINC, r * 0.16)
    a = random.uniform(0, math.pi)
    for turn in (0, math.pi / 2):
        s = box(x, y, z + r * 0.45 - 0.012, r * 1.15, r * 0.2, 0.016, SLOT, 0)
        s.rotation_euler[2] = a + turn


# Pokrov z izrezi, za njim temna notranjost
cover = box(0, 0, -0.35, W + 12, H + 8, 0.35, STEEL, 0)
windows = [(sx * x, y) for sx in (-1, 1) for x in (8.0,) for y in (2.45, -2.45)]
WIN_W, WIN_H = 6.6, 2.75
for x, y in windows:
    c = box(x, y, -1, WIN_W, WIN_H, 3, DARK, 0)
    e = c.modifiers.new("okrogli", "BEVEL")
    e.width, e.segments = 0.12, 6
    m = cover.modifiers.new("izrez", "BOOLEAN")
    m.object, m.operation, m.solver = c, "DIFFERENCE", "EXACT"
    c.hide_render = True
edge = cover.modifiers.new("rob", "BEVEL")
edge.width, edge.segments, edge.limit_method = 0.05, 4, "ANGLE"
box(0, 0, -2.2, W + 12, H + 8, 0.1, DARK, 0)

# Varovalke na letvi
MOD = 0.72
for x, y in windows:
    n = 9
    off = {2, 7} if (x < 0) == (y > 0) else {4}
    for i in range(n):
        bx = x + (i - (n - 1) / 2) * MOD
        box(bx, y, -1.3, MOD - 0.03, 4.0, 1.15, BODY, 0.03)
        box(bx, y, -0.2, MOD - 0.05, 1.9, 0.38, FACE, 0.05)
        box(bx, y - 0.02, 0.17, MOD * 0.56, 0.98, 0.02, SLOT, 0.01)
        down = i in off
        lv = box(bx, y + (-0.2 if down else 0.2), 0.15, MOD * 0.46, 0.34, 0.34, RED if down else LEVER, 0.05)
        lv.rotation_euler[0] = 0.35 if down else -0.35
        box(bx, y + 0.72, 0.176, MOD * 0.5, 0.05, 0.008, SLOT, 0)
        box(bx - MOD * 0.09, y - 0.72, 0.176, MOD * 0.32, 0.05, 0.008, SLOT, 0)

# Vijaki pokrova
for x in (-11.55, 11.55):
    for y in (-4.45, 0, 4.45):
        screw(x, y, 0, 0.17)
for x in (-8, 8):
    screw(x, 0, 0, 0.17)

# Tablica
box(0, 0, 0.0, PLATE_W, PLATE_H, 0.16, WHITE, 0.05).name = "tablica"
for sx in (-1, 1):
    for sy in (-1, 1):
        screw(sx * (PLATE_W / 2 - 0.34), sy * (PLATE_H / 2 - 0.34), 0.16, 0.15)


def area(loc, size, power, color, target=(0, 0, 0)):
    bpy.ops.object.light_add(type="AREA", location=loc)
    o = bpy.context.object
    o.data.size, o.data.energy, o.data.color = size, power, color
    d = [t - l for t, l in zip(target, loc)]
    from mathutils import Vector
    o.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler()


area((-7, 9, 11), 5, 2500, (1.0, 0.98, 0.96))
area((13.5, 3, 5), 5, 1500, (1.0, 0.035, 0.02), (7, 0, 0))
area((-13.5, -4, 5), 5, 1500, (1.0, 0.035, 0.02), (-7, 0, 0))
# Rdeči luči ne svetita na tablico, da ostane bela in se koda dobro skenira
brez = bpy.data.collections.new("brez_tablice")
for o in bpy.data.objects:
    if o.type == "MESH" and o.name != "tablica":
        brez.objects.link(o)
for o in bpy.data.objects:
    if o.type == "LIGHT" and o.data.color[1] < 0.5:
        o.light_linking.receiver_collection = brez

world = bpy.data.worlds.new("svet")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.08, 0.06, 0.06, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.5
scene.world = world

# Kamera naravnost: sprednja ploskev tablice je v sliki točen pravokotnik
bpy.ops.object.camera_add(location=(0, 0, 30.16))
cam = bpy.context.object
cam.data.sensor_width = 36
cam.data.lens = 36 * 30 / W
scene.camera = cam

r = scene.render
r.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
r.resolution_x, r.resolution_y = WIDTH, round(WIDTH * H / W)
r.filepath = OUT
r.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
