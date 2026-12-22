# Stick-Skater: der Skater für den Startbildschirm als 3D-Figur im Comic-Look (Kickflip in der Luft),
# freigestellt (transparent). Aufruf: python titel3d.py [vorschau]
import bpy, math, sys
from mathutils import Vector
sys.path.insert(0, "/home/claude/skater3d")
import welten3d as w3

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.samples = 16
S.cycles.max_bounces = 0
S.cycles.use_denoising = False
S.render.film_transparent = True
S.view_settings.view_transform = "Standard"
S.render.resolution_x = S.render.resolution_y = 1000
S.render.use_freestyle = True
S.render.line_thickness_mode = "ABSOLUTE"
vl = S.view_layers[0]
vl.use_freestyle = True
fs = vl.freestyle_settings
fs.crease_angle = math.radians(130)
ls = fs.linesets[0] if fs.linesets else fs.linesets.new("Tusche")
if ls.linestyle is None:
    ls.linestyle = bpy.data.linestyles.new("Tusche")
ls.select_silhouette = ls.select_border = ls.select_crease = True
ls.linestyle.color = w3.lin("#0b0a10")[:3]
ls.linestyle.thickness = 5.0
try:
    m = ls.linestyle.geometry_modifiers.new("zittern", "PERLIN_NOISE_1D")
    m.frequency, m.amplitude = 10, 1.2
except Exception:
    pass

P = w3.PALETTEN[0]
HAUT = w3.toon(P["papier"], punkte=True)
HOODIE = w3.toon(P["a1"], punkte=True)
HOSE = w3.toon("#2a2440", punkte=True)
MUETZE = w3.toon(P["a2"], punkte=True)
SCHUH = w3.toon("#f2f2f2", punkte=False)
GRIP = w3.toon("#1a1820", punkte=False)
DECK_UNTEN = w3.toon(P["a3"], punkte=True)
METALL = w3.toon("#b8bcc8", punkte=False)
ROLLE = w3.toon("#ffe9b0", punkte=False)

def rohr(a, b, r, mat, kappen=True):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=20, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if kappen:
        for p in (a, b):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=8, location=p)
            k = bpy.context.object
            k.data.materials.append(mat)
            bpy.ops.object.shade_smooth()
    return o

def kugel(p, r, mat, s=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16, location=p)
    o = bpy.context.object
    o.scale = s
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o

# ---------- Skater (Hüfte bei 0,0,1.0; Blick nach +x, Kamera schaut von -y) ----------
huefte = Vector((0, 0, 1.0))
hals = Vector((0.12, 0, 1.62))
kopf = Vector((0.17, 0, 1.86))
# Oberkörper als dickes Rohr im Hoodie, Kopf, Mütze
rohr(huefte, hals, 0.13, HOODIE)
kugel(kopf, 0.17, HAUT)
kugel(kopf + Vector((0.0, 0, 0.07)), 0.175, MUETZE, s=(1, 1, 0.62))
rohr(kopf + Vector((0.08, 0, 0.05)), kopf + Vector((0.26, 0, 0.03)), 0.04, MUETZE, kappen=False)  # Schirm
# Arme weit ausgebreitet (Balance)
for s, (ell, hand) in ((1, ((0.42, -0.1, 1.68), (0.72, -0.2, 1.88))), (-1, ((-0.2, 0.15, 1.48), (-0.48, 0.25, 1.62)))):
    schulter = hals + Vector((0, -0.12 * s, -0.05))
    rohr(schulter, ell, 0.045, HOODIE)
    rohr(ell, hand, 0.04, HAUT)
    kugel(hand, 0.06, HAUT)
# Beine angezogen (Kickflip: Knie hoch)
for s, (knie, fuss) in ((1, ((0.38, -0.12, 0.92), (0.38, -0.12, 0.52))), (-1, ((-0.12, 0.12, 0.78), (-0.32, 0.12, 0.50)))):
    rohr(huefte + Vector((0, -0.08 * s, 0)), knie, 0.06, HOSE)
    rohr(knie, fuss, 0.055, HOSE)
    fuss = Vector(fuss)
    bpy.ops.mesh.primitive_cube_add(size=1, location=fuss + Vector((0.06, 0, -0.04)))
    sch = bpy.context.object
    sch.scale = (0.22, 0.1, 0.08)
    sch.data.materials.append(SCHUH)
    m = sch.modifiers.new("rund", "BEVEL")
    m.width, m.segments = 0.03, 3

# ---------- Board: dreht sich um die Längsachse (Kickflip) ----------
brett = bpy.data.objects.new("Brett", None)
S.collection.objects.link(brett)
teile = []
def deck_teil(x, laenge, neigung):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, 0))
    o = bpy.context.object
    o.scale = (laenge, 0.22, 0.025)
    o.rotation_euler = (0, -neigung, 0)
    o.data.materials.append(GRIP)
    o.data.materials.append(DECK_UNTEN)
    # Unterseite farbig: Flächen mit Normale nach unten bekommen Material 1
    for f in o.data.polygons:
        if f.normal.z < -0.5:
            f.material_index = 1
    m = o.modifiers.new("rund", "BEVEL")
    m.width, m.segments = 0.01, 2
    teile.append(o)
deck_teil(0, 0.56, 0)
deck_teil(0.36, 0.2, math.radians(20))
deck_teil(-0.36, 0.2, math.radians(-20))
for tx in (-0.2, 0.2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(tx, 0, -0.04))
    t = bpy.context.object
    t.scale = (0.05, 0.16, 0.05)
    t.data.materials.append(METALL)
    teile.append(t)
    for ty in (-0.1, 0.1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.04, vertices=20, location=(tx, ty, -0.07), rotation=(math.pi / 2, 0, 0))
        r = bpy.context.object
        r.data.materials.append(ROLLE)
        teile.append(r)
for t in teile:
    t.parent = brett
brett.location = (0.05, -0.05, 0.22)
brett.rotation_euler = (math.radians(-120), math.radians(-10), math.radians(6))  # mitten im Flip: Unterseite zeigt zu uns

# Bewegungsstriche hinter dem Board (Comic)
for i, z in enumerate((0.1, 0.3, 0.5, 1.2, 1.5)):
    rohr((-0.6 - i * 0.04, 0.3, z), (-1.3 - i * 0.15, 0.3, z), 0.018, w3.leucht(P["a2"] if i % 2 else P["papier"], 1.0), kappen=False)
# Unterseiten-Motiv: Streifen quer übers Deck
for dx in (-0.12, 0.0, 0.12):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(dx, 0, -0.014))
    o = bpy.context.object
    o.scale = (0.05, 0.2, 0.004)
    o.data.materials.append(w3.leucht(P["a1"] if dx else P["licht"], 1.0))
    o.parent = brett

# ---------- Kamera ----------
bpy.ops.object.camera_add(location=(1.2, -4.6, 1.5))
cam = bpy.context.object
cam.data.lens = 62
ziel = Vector((0.0, 0, 1.0))
cam.rotation_euler = (ziel - cam.location).to_track_quat("-Z", "Y").to_euler()
S.camera = cam

if "vorschau" in sys.argv:
    S.render.resolution_percentage = 50
    S.cycles.samples = 4
S.render.filepath = "/home/claude/skater3d/out/titel-skater.png"
bpy.ops.render.render(write_still=True)
