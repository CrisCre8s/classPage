# Snake „Fiebertraum“: Götterspeise-Schlange, verrücktes Essen, bissige Toaster und der Küchenboden.
# Aufruf: python fieber.py -- alles | boden | NAME [NAME …]   (Bilder landen in out/)
# 1 Blender-Einheit = 1 Spielfeld. Alle Sprites: gleiche schräge Ortho-Kamera, freigestellt, 240×240 px = 2,5×2,5 Felder.
import bpy, bmesh, math, json, random, sys, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

HOEHE = math.radians(52)      # Blickwinkel über dem Boden
RAHMEN, PXL = 2.5, 240
OUT = "/home/claude/snake3d/out"
SEITE = 16                    # Drehwinkel des Kopfes

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.samples = 72
S.cycles.use_denoising = True
S.cycles.max_bounces = 8
S.cycles.transmission_bounces = 6
S.cycles.caustics_refractive = S.cycles.caustics_reflective = False
S.render.use_persistent_data = True
S.view_settings.view_transform = "Standard"
S.render.image_settings.color_mode = "RGBA"

def lin(h, a=1.0):
    h = h.lstrip("#"); o = []
    for i in (0, 2, 4):
        c = int(h[i:i+2], 16) / 255
        o.append(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)
    return (*o, a)

_m = {}
def mat(farbe, rau=.35, metall=0, lack=.3, sss=0, durch=0, glanz=0):
    k = (farbe, rau, metall, lack, sss, durch, glanz)
    if k in _m: return _m[k]
    m = bpy.data.materials.new("m"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"].inputs
    b["Base Color"].default_value = lin(farbe); b["Roughness"].default_value = rau
    b["Metallic"].default_value = metall; b["Coat Weight"].default_value = lack
    b["Coat Roughness"].default_value = .06
    b["Subsurface Weight"].default_value = sss; b["Subsurface Radius"].default_value = (.3, .3, .3); b["Subsurface Scale"].default_value = .4
    b["Transmission Weight"].default_value = durch; b["IOR"].default_value = 1.33
    if glanz:
        b["Emission Color"].default_value = lin(farbe); b["Emission Strength"].default_value = glanz
    _m[k] = m; return m
def gelee(f): return mat(f, .06, 0, 1, .25, .62, .22)

# ---------- Formen ----------
TEILE = []
def fertig(o, m, glatt=True):
    if m: o.data.materials.append(m)
    if glatt: bpy.ops.object.shade_smooth()
    TEILE.append(o); return o
def kugel(p, r, m, s=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=40, ring_count=20, location=p, rotation=rot)
    o = bpy.context.object; o.scale = s; return fertig(o, m)
def zyl(p, r, h, m, rot=(0, 0, 0), r2=None, bev=.02):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot)
    o = bpy.context.object
    if bev:
        b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 3; b.angle_limit = .6
    o.data.materials.append(m); bpy.ops.object.shade_auto_smooth(angle=.6); TEILE.append(o); return o
def kiste(p, s, m, rot=(0, 0, 0), bev=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot)
    o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 5
    return fertig(o, m)
def ring(p, R, r, m, rot=(0, 0, 0), s=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=56, minor_segments=20, location=p, rotation=rot)
    o = bpy.context.object; o.scale = s; return fertig(o, m)
def profil(pkt, m, rillen=0, tiefe=0, p=(0, 0, 0), n=96):
    """Drehkörper aus (Radius, Höhe)-Punkten, wahlweise mit Rillen wie aus der Puddingform."""
    me = bpy.data.meshes.new("p"); bm = bmesh.new(); reihen = []
    for r, z in pkt:
        reihen.append([bm.verts.new((r * (1 + tiefe * math.cos(rillen * a) * min(1, r / .3)) * math.cos(a), r * (1 + tiefe * math.cos(rillen * a) * min(1, r / .3)) * math.sin(a), z))
                       for a in (2 * math.pi * i / n for i in range(n))])
    for a, b in zip(reihen, reihen[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i+1) % n], b[(i+1) % n], b[i]))
    bm.faces.new(reversed(reihen[0])); bm.faces.new(reihen[-1])
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("p", me); S.collection.objects.link(o); o.location = p
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    return fertig(o, m)

SCHWARZ, WEISS = mat("#15101c", .25), mat("#fffdf6", .12, 0, 1)
def auge(p, r, blick=(0, -.75, .65)):
    kugel(p, r, WEISS)
    b = Vector(blick).normalized()
    kugel(Vector(p) + b * r * .62, r * .5, SCHWARZ)
def streusel(z, r, n, seed, farben=("#ff4f9a", "#35d0ff", "#ffe14a", "#ffffff", "#7dff8a"), kreis=0):
    rnd = random.Random(seed)
    for i in range(n):
        a = rnd.uniform(0, 6.28); q = (kreis + rnd.uniform(-r, r)) if kreis else r * math.sqrt(rnd.random())
        zz = z(q) if callable(z) else z
        zyl((q * math.cos(a), q * math.sin(a), zz), .022, .11, mat(rnd.choice(farben), .3), (math.pi / 2, 0, rnd.uniform(0, 3.1)), bev=.01)

PUDDING = [(.02, 0), (.44, 0), (.53, .03), (.56, .1), (.52, .28), (.46, .44), (.42, .5), (.42, .54), (.39, .62), (.3, .69), (.15, .72), (.02, .73)]
GESCHMACK = ["#ff2e63", "#ff8a1f", "#ffd21f", "#38d66b", "#2f8bff", "#b04bff"]
def pudding(i):
    profil(PUDDING, gelee(GESCHMACK[i]), 9, .075)
    if i % 3 == 1:                       # Sahnehaube
        for k, (r, z) in enumerate([(.2, .75), (.15, .85), (.085, .94)]): ring((0, 0, z), r * .55, r * .62, mat("#fff8ec", .5, sss=.3))
        kugel((0, 0, 1.0), .06, mat("#fff8ec", .5, sss=.3), (1, 1, 1.5))
    elif i % 3 == 2: streusel(lambda q: .735 - q * q * .5, .26, 13, i)
    else: kugel((0, 0, .8), .12, mat("#d4002a", .1, 0, 1, .2)); 

def kopf(offen):
    """Blick nach +x. Pupillen fehlen absichtlich, die malt das Spiel live."""
    g = gelee("#ff3fa4")
    profil([(r * 1.2, z * 1.12) for r, z in PUDDING], g, 11, .06)
    lippe = mat("#d3127c", .15, 0, 1, .2)
    if offen:
        kugel((.42, 0, .42), .36, mat("#4a0626", .5, lack=0), (.75, 1, .82))
        ring((.55, 0, .43), .34, .075, lippe, (0, math.radians(68), 0), (.85, 1.05, 1))
        kugel((.72, 0, .22), .17, mat("#ff6f7d", .25, 0, 1, .3), (1.7, 1, .4), (0, .3, 0))
        for k in range(-2, 3): kiste((.66, k * .115, .68 - abs(k) * .035), (.07, .095, .15), WEISS, bev=.02)
    else:
        ring((.6, 0, .32), .2, .06, lippe, (0, math.radians(75), 0), (.45, 1.25, 1))
        for y in (-.12, .12): kiste((.68, y, .28), (.05, .09, .13), WEISS, bev=.02)
        kugel((.8, .0, .2), .09, mat("#ff6f7d", .25, 0, 1, .3), (1.9, .9, .35), (0, .25, 0))
    for y in (-.3, .3):
        a, b = Vector((.08, y * .7, .68)), Vector((.2, y * 1.05, 1.12))
        d = b - a
        o = zyl((a + b) / 2, .075, d.length, g); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y")
        kugel(b + Vector((0, 0, .1)), AUGE_R, WEISS)
AUGE_R = .235
AUGEN = [Vector((.2, y, 1.22)) for y in (-.315, .315)]

# ---------- Essen ----------
def donut():
    ring((0, 0, .24), .36, .22, mat("#d98b3f", .6, sss=.2), s=(1, 1, .95))
    ring((0, 0, .3), .36, .205, mat("#ff5fb0", .15, 0, 1), s=(1, 1, .95))
    streusel(lambda q: .3 + .2 * math.sqrt(max(0, 1 - ((q - .36) / .2) ** 2)), .13, 26, 3, ("#ffffff", "#35d0ff", "#ffe14a", "#7dff8a", "#7a3cff"), .36)
def ei():
    for x, y, r in ((0, 0, .5), (.3, .18, .32), (-.32, .12, .3), (.05, -.3, .34), (-.2, -.2, .32)): kugel((x, y, .06), r, mat("#fffaf0", .25, 0, .8, .2), (1, 1, .2))
    kugel((.02, 0, .16), .25, mat("#ffa800", .08, 0, 1, .3), (1, 1, .85))
    for y in (-.1, .1): kugel((y + .02, -.2, .27), .035, SCHWARZ)          # das Ei guckt auch
    ring((.02, -.235, .19), .06, .013, SCHWARZ, (1.0, 0, 0))
def ente():
    g = mat("#ffd60a", .18, 0, 1, .2)
    kugel((0, 0, .3), .42, g, (1.15, .92, .75)); kugel((-.42, 0, .44), .16, g, (1.2, .8, .9), (0, .7, 0))
    kugel((.2, 0, .78), .29, g)
    for y in (-.36, .36): kugel((-.04, y, .36), .22, g, (1.2, .4, .7))
    kugel((.47, -.02, .72), .13, mat("#ff6a00", .2, 0, 1), (1.3, 1.15, .45))
    auge((.34, -.17, .9), .095, (.5, -.6, .6)); auge((.36, .13, .9), .095, (.7, -.3, .6))
    zyl((.12, 0, 1.1), .17, .2, mat("#2a2140", .4)); zyl((.12, 0, 1.01), .27, .035, mat("#2a2140", .4)); zyl((.12, 0, 1.04), .178, .06, mat("#ff2e63", .4))
def burger():
    b = mat("#e09a48", .35, 0, .5, .2)
    zyl((0, 0, .1), .46, .16, b, bev=.06); zyl((0, 0, .24), .49, .13, mat("#6b3317", .7), bev=.05)
    kiste((0, 0, .32), (.86, .86, .03), mat("#ffc81f", .25), (0, 0, .5), .01)
    profil([(.02, .33), (.52, .33), (.55, .36), (.5, .38), (.02, .39)], mat("#4fd13b", .4), 13, .07)
    zyl((0, 0, .41), .46, .06, mat("#ff3b30", .2)); kugel((0, 0, .44), .48, b, (1, 1, .72))
    rnd = random.Random(4)
    for _ in range(20):
        a, q = rnd.uniform(0, 6.28), .4 * math.sqrt(rnd.random()); kugel((q * math.cos(a), q * math.sin(a), .44 + .345 * math.sqrt(1 - (q / .48) ** 2)), .026, mat("#fff1cf", .4), (1.5, 1, .7), (0, 0, a))
def melone():
    for r, h, f in ((.62, .24, "#1f9c4a"), (.56, .25, "#e9ffd9"), (.51, .262, "#ff3355")):
        o = zyl((0, .3, .42), r, h, mat(f, .25, 0, .7, .15), (math.radians(62), 0, 0), bev=.015)
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_outer=True)
        bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free()
    M = Matrix.Translation((0, .3, .42)) @ Matrix.Rotation(math.radians(62), 4, "X")
    for x, y in ((-.28, -.1), (0, -.12), (.28, -.1), (-.15, -.27), (.15, -.27), (0, -.4)):
        kugel(M @ Vector((x, y, .135)), .036, SCHWARZ, (.7, .7, 1.2))
def pilz():
    st = mat("#fff3dc", .5, sss=.3)
    zyl((0, 0, .25), .2, .5, st, r2=.15, bev=.05); kugel((0, 0, .46), .52, mat("#ff1f3d", .12, 0, 1, .15), (1, 1, .72))
    for a, q in ((0, 0), (.3, .3), (1.5, .33), (2.7, .3), (3.9, .34), (5.1, .3), (.9, .45), (4.5, .46)):
        kugel((q * math.cos(a), q * math.sin(a), .46 + .365 * math.sqrt(max(0, 1 - (q / .52) ** 2))), .07 if q else .1, WEISS, (1, 1, .5))

# ---------- Hindernisse ----------
def toaster():
    c = mat("#ff5a4d", .12, .1, 1); chrom = mat("#e8edf5", .12, 1, 0)
    kiste((0, .02, .44), (.98, .72, .76), c, bev=.17); kiste((0, .02, .1), (1.02, .76, .13), chrom, bev=.05)
    for y in (-.1, .18):
        kiste((0, y, .81), (.72, .13, .05), SCHWARZ, bev=.02)
        kiste((0, y, .93), (.56, .08, .36), mat("#d9964a", .8, lack=0), bev=.035)
    for x in (-.22, .22): auge((x, -.36, .62), .14, (0 if x < 0 else -.3, -.8, .3))
    kiste((0, -.35, .28), (.66, .06, .22), mat("#38060f", .6), bev=.03)
    for i in range(6):
        zyl((-.26 + i * .104, -.39, .335), .05, .12, WEISS, (math.pi, 0, 0), .004, 0); zyl((-.26 + i * .104, -.39, .225), .05, .1, WEISS, (0, 0, 0), .004, 0)
def kaktus():
    t = mat("#5bc8ff", .1, 0, 1); g = mat("#1fae5a", .45, 0, .2, .1)
    profil([(.02, 0), (.3, 0), (.32, .05), (.46, .3), (.5, .42), (.44, .42), (.4, .36), (.02, .36)], t)
    ring((.55, 0, .24), .13, .04, t, (math.pi / 2, 0, 0)); zyl((0, 0, .37), .41, .04, mat("#6d3b1f", .9, lack=0))
    profil([(.02, .36), (.22, .37), (.26, .55), (.27, .85), (.22, 1.05), (.1, 1.14), (.02, 1.15)], g, 9, .1)
    for s in (-1, 1): kugel((s * .33, 0, .72 + s * .08), .1, g, (1.3, 1, 1)); kugel((s * .41, 0, .86 + s * .08), .1, g, (1, 1, 1.6))
    auge((-.11, -.24, .92), .1, (.2, -.8, .4)); auge((.12, -.24, .9), .12, (-.3, -.8, .1))
    kugel((0, -.24, .68), .08, mat("#38060f", .5), (1.2, .6, 1)); kugel((.1, 0, 1.2), .1, mat("#ff4fc3", .3), (1.2, 1.2, .8))
def kegel():
    o = mat("#ff6a00", .3, 0, .6)
    kiste((0, 0, .05), (.94, .94, .1), o, bev=.04); zyl((0, 0, .58), .38, 1.0, o, r2=.07)
    zyl((0, 0, .36), .325, .2, WEISS, r2=.262, bev=0); zyl((0, 0, .82), .172, .15, WEISS, r2=.125, bev=0)
    for x in (-.14, .14): auge((x, -.23, .62), .125, (-x * 2, -.8, .5))
    ring((0, -.34, .37), .1, .028, SCHWARZ, (math.radians(75), 0, 0), (1, .8, 1))

# ---------- Power-ups ----------
def uhr():
    kiste((0, .1, .2), (.8, .6, .4), mat("#7a4bd8", .2, 0, 1), bev=.05)
    for r, z, f, ro in ((.46, .0, "#f5c542", .15), (.4, .03, "#e9f7ff", .1)):
        zyl((0, 0, .47 + z), r, .07, mat(f, ro, .9 if f == "#f5c542" else 0, 1)); o = TEILE[-1]
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.convert(target="MESH")
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True); bm.to_mesh(o.data); bm.free()
        for v in o.data.vertices:            # hängt schlapp über die Kante
            d = max(0, -v.co.y - .16); v.co.z -= d * d * 3.6; v.co.y += d * .35
    kiste((.05, .08, .56), (.05, .3, .03), SCHWARZ, bev=.01); kiste((.1, -.04, .56), (.24, .05, .03), SCHWARZ, bev=.01); kugel((0, -.04, .57), .045, mat("#ff2e63"))
def geist():
    w = mat("#f4efff", .35, 0, .5, .4, .0, .12)
    profil([(.02, .06), (.4, 0), (.45, .06), (.4, .3), (.37, .6), (.33, .82), (.2, .98), (.02, 1.03)], w, 7, .06)
    for x in (-.13, .13): kugel((x, -.31, .74), .075, SCHWARZ, (.85, .6, 1.3))
    kugel((0, -.34, .54), .07, SCHWARZ, (1, .5, 1.4))
    for x in (-.4, .4): kugel((x, -.08, .5), .11, w, (1.4, 1, .8), (0, x, 0))
def portal():
    for i in range(5): ring((0, 0, .1 + i * .035), .52 - i * .105, .068, mat(("#19e08a", "#b9ffd9")[i % 2], .15, 0, 1, 0, 0, .55))
    for i in range(7): kugel((.6 * math.cos(i * .9), .6 * math.sin(i * .9), .3 + (i % 3) * .14), .055, mat("#19e08a", .1, 0, 1, 0, 0, .8))

# ---------- Kamera und Licht ----------
W = bpy.data.worlds.new("W"); S.world = W; W.use_nodes = True
W.node_tree.nodes["Background"].inputs[0].default_value = (.85, .88, 1, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .55
def licht(p, groesse, watt, farbe, ziel=(0, 0, .3)):
    bpy.ops.object.light_add(type="AREA", location=p); l = bpy.context.object
    l.data.size, l.data.energy, l.data.color = groesse, watt, farbe
    l.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
licht((-3, 2.2, 5), 1.8, 260, (1, .96, .9)); licht((3.5, 1.5, 2), 1.5, 90, (1, .35, .8)); licht((-2.5, -3.5, 1.8), 1.5, 60, (.3, .8, 1))
bpy.ops.object.camera_add(); CAM = bpy.context.object; S.camera = CAM; CAM.data.type = "ORTHO"
CAM.rotation_euler = (math.pi / 2 - HOEHE, 0, 0); CAM.data.clip_end = 200
def kamera(breite, ziel):
    CAM.data.ortho_scale = breite
    CAM.location = Vector(ziel) + Vector((0, -math.cos(HOEHE), math.sin(HOEHE))) * 60; bpy.context.view_layer.update()

ORT = (0, 0, .42)     # Bildmitte; der Bodenpunkt (0,0,0) liegt etwas darunter
DATEN = json.load(open(f"{OUT}/daten.json")) if os.path.exists(f"{OUT}/daten.json") else {}
def leeren():
    for o in TEILE: bpy.data.objects.remove(o)
    TEILE.clear()
def rendere(name):
    S.render.film_transparent = True
    S.render.resolution_x = S.render.resolution_y = PXL
    kamera(RAHMEN, ORT)
    v = world_to_camera_view(S, CAM, Vector((0, 0, 0))); DATEN["anker"] = [round(v.x, 4), round(1 - v.y, 4)]
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True)

def boden():
    leeren()
    for o in [o for o in S.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)   # Sprite-Lichter gäben einen Fleck
    rnd = random.Random(11); F = 1 / math.sin(HOEHE)      # Tiefe strecken: Kacheln sind im Bild quadratisch
    a = [mat(f, .5, 0, .35) for f in ("#4fa79f", "#4aa098", "#57b0a7")]; b = [mat(f, .5, 0, .35) for f in ("#d8c9ae", "#d1c1a4", "#ddd0b8")]
    for x in range(-1, 25):
        for y in range(-1, 17):
            kiste((x + .5, (y + .5) * F, -.06 + rnd.uniform(-.006, .006)), (.965, .965 * F, .12), rnd.choice(a if (x + y) % 2 else b), (rnd.uniform(-.006, .006), rnd.uniform(-.006, .006), 0), .035)
    kiste((12, 8 * F, -.1), (30, 24 * F, .1), mat("#3a5560", .9, lack=0), bev=0)
    S.render.film_transparent = False; S.render.resolution_x, S.render.resolution_y = 1728, 1152
    kamera(24, (12, 8 * F, 0)); S.cycles.samples = 40
    # großes weiches Fensterlicht über der Fläche
    licht((2, 16 * F, 14), 14, 1900, (1, .95, .88), (12, 8 * F, 0)); licht((25, 2, 9), 9, 420, (1, .5, .85), (14, 8 * F, 0))
    S.render.filepath = f"{OUT}/boden.png"; bpy.ops.render.render(write_still=True)

DINGE = {f"glied{i}": (lambda i=i: pudding(i)) for i in range(6)}
DINGE |= {n: globals()[n] for n in ("donut", "ei", "ente", "burger", "melone", "pilz", "toaster", "kaktus", "kegel", "uhr", "geist", "portal")}
def koepfe():
    for offen in (0, 1):
        leeren(); kopf(offen)
        leer = bpy.data.objects.new("dreh", None); S.collection.objects.link(leer)
        for o in TEILE: o.parent = leer
        for i in range(SEITE):
            w = 2 * math.pi * i / SEITE                 # i = 0 nach rechts, gegen den Uhrzeigersinn
            leer.rotation_euler = (0, 0, w); bpy.context.view_layer.update()
            rendere(f"kopf{offen}-{i:02d}")
            pos = [world_to_camera_view(S, CAM, Matrix.Rotation(w, 3, "Z") @ p) for p in AUGEN]
            DATEN.setdefault("augen", {})[str(i)] = [[round(v.x, 4), round(1 - v.y, 4)] for v in pos]
    DATEN["augeR"] = round(AUGE_R / RAHMEN, 4)

def los(ordner_args):
    args = ordner_args
    if "alles" in args: args = [*DINGE, "kopf", "boden"]
    for n in args:
        if n == "boden": boden()
        elif n == "kopf": koepfe()
        else: leeren(); DINGE[n](); rendere(n)
        json.dump(DATEN, open(f"{OUT}/daten.json", "w"))
if __name__ == "__main__": los(sys.argv[sys.argv.index("--") + 1:])
