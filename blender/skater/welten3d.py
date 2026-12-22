# Stick-Skater: Hintergrund-Ebenen (fern / mitte) der sechs Welten, in Blender gebaut und im Comic-Look gerendert:
# flache Toon-Schattierung (3 Stufen), Halbton-Punkte im Schatten, schwarze Tuschelinien (Freestyle).
# Nahtlos kachelbar: schräge Orthografie-Kamera; alles liegt dreifach (x-W, x, x+W).
# Aufruf: python welten3d.py WELT EBENE [vorschau]     WELT 0–5, EBENE fern|mitte
import bpy, math, random, sys
from mathutils import Vector

W = 12.0            # Kachelbreite in Blender-Einheiten (1200 px im Spiel)
H = 5.4             # Kachelhöhe (540 px)
GIER = math.radians(16)   # Kamera seitlich gedreht: man sieht Hausseiten
NICK = math.radians(7)    # leicht von oben: man sieht Dächer
PX = 1.5                  # Renderauflösung relativ zu 1200×540

PALETTEN = {
    0: dict(fern="#2a1650", mitte="#3d1f66", wand="#241a3a", licht="#ffe600", a1="#ff2bd6", a2="#00e5ff", a3="#9b5cff", tinte="#0b0a10", papier="#fff3e6"),
    1: dict(fern="#0a2733", mitte="#123a47", wand="#14303a", licht="#39ff88", a1="#39ff88", a2="#1de9d0", a3="#1d3f99", tinte="#03080a", papier="#e8fff4"),
    2: dict(fern="#3a1a10", mitte="#55241a", wand="#2e1a12", licht="#ffb21a", a1="#ff8a1f", a2="#c4361b", a3="#ffd31a", tinte="#0d0705", papier="#fff1dc"),
    3: dict(fern="#121a30", mitte="#e8eef7", wand="#1b2233", licht="#f2f6ff", a1="#ffd400", a2="#2f6bff", a3="#f2f6ff", tinte="#05070c", papier="#f2f6ff"),
    4: dict(fern="#5a2a78", mitte="#3a1d55", wand="#2b1a3d", licht="#ffd6a0", a1="#ff4fa0", a2="#ff8a3c", a3="#8a4fd0", tinte="#140a1c", papier="#fff0e6"),
    5: dict(fern="#1c0a33", mitte="#2a0a4a", wand="#140a24", licht="#00ffd0", a1="#ff00a8", a2="#00ffd0", a3="#ffe600", tinte="#05000a", papier="#f5f0ff"),
}

def lin(hexfarbe, faktor=1.0):
    """sRGB-Hex → lineare Farbe (Blender rechnet linear)."""
    h = hexfarbe.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        c = c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        out.append(min(1.0, c * faktor))
    return (*out, 1.0)

# ---------- Szene ----------
def neue_szene(welt):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = "CYCLES"
    S.cycles.samples = 10
    S.cycles.use_denoising = False
    S.cycles.max_bounces = 0
    S.render.film_transparent = True
    S.view_settings.view_transform = "Standard"
    S.render.resolution_x = int(1200 * PX)
    S.render.resolution_y = int(540 * PX)
    S.render.image_settings.file_format = "PNG"
    S.render.image_settings.color_mode = "RGBA"
    # Tuschelinien
    S.render.use_freestyle = True
    S.render.line_thickness_mode = "ABSOLUTE"
    vl = S.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(120)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new("Tusche")
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new("Tusche")
    ls.select_by_visibility = True
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    ls.select_external_contour = True
    ls.linestyle.color = lin(PALETTEN[welt]["tinte"])[:3]
    ls.linestyle.thickness = 2.2 * PX
    # leicht zittrige Linie wie im Spiel
    try:
        m = ls.linestyle.geometry_modifiers.new("zittern", "PERLIN_NOISE_1D")
        m.frequency, m.amplitude = 12, 0.6 * PX
    except Exception:
        pass
    # Kamera
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = W * math.cos(GIER)
    # Ausrichtung so wählen, dass die Welt-x-Achse exakt waagerecht im Bild liegt (sonst wandert
    # jede Wiederholung nach unten und die Kachel passt am Rand nicht): oben ⟂ x, Blick schräg nach vorn-unten
    from mathutils import Matrix
    oben = Vector((0, math.sin(NICK), math.cos(NICK)))
    blick = Vector((1, 0, 0)) * math.sin(GIER) + Vector((0, math.cos(NICK), -math.sin(NICK))) * math.cos(GIER)
    rechts = blick.cross(oben)
    cam.rotation_euler = Matrix((rechts, oben, -blick)).transposed().to_euler()
    bpy.context.view_layer.update()
    # Bildmitte: x mittig in der Kachel, Boden am unteren Rand
    vorwaerts = cam.matrix_world.to_3x3() @ Vector((0, 0, -1))
    hoch = cam.matrix_world.to_3x3() @ Vector((0, 1, 0))
    ziel = Vector((W / 2, 0, 0)) + hoch * (H * math.cos(GIER) / 2)  # Boden am unteren Bildrand
    cam.location = ziel - vorwaerts * 40
    cam.data.clip_end = 200
    S.camera = cam
    # Boden (z = 0) genau knapp über den unteren Bildrand legen
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    v = world_to_camera_view(S, cam, Vector((W / 2, 0, 0)))
    sicht_h = cam.data.ortho_scale * S.render.resolution_y / S.render.resolution_x
    cam.location += hoch * (v.y - 0.03) * sicht_h
    bpy.context.view_layer.update()
    return S

# ---------- Materialien ----------
_mat_cache = {}
def toon(farbe, name=None, punkte=True, hell=1.0):
    """Drei Stufen Licht von oben-links, Halbton-Punkte in der dunkelsten Stufe, alles als Emission (keine Lichter nötig)."""
    key = (farbe, punkte, hell)
    if key in _mat_cache:
        return _mat_cache[key]
    m = bpy.data.materials.new(name or f"toon{len(_mat_cache)}")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    geo = N("ShaderNodeNewGeometry")
    dot = N("ShaderNodeVectorMath"); dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = Vector((-0.45, -0.55, 0.7)).normalized()
    ramp = N("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = "CONSTANT"
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.0, lin(farbe, 0.42 * hell)
    el[1].position, el[1].color = 0.25, lin(farbe, 0.68 * hell)
    e3 = el.new(0.62); e3.color = lin(farbe, 1.0 * hell)
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    nt.links.new(dot.outputs["Value"], ramp.inputs[0])
    farbe_out = ramp.outputs[0]
    if punkte:
        # Halbton: Punkte im Bildraster, nur im Schatten
        tc = N("ShaderNodeTexCoord")
        sk = N("ShaderNodeVectorMath"); sk.operation = "MULTIPLY"; sk.inputs[1].default_value = (172, 540 * 172 / 1200, 1)  # ganze Zahl an Punkten pro Kachel: nahtlos
        fr = N("ShaderNodeVectorMath"); fr.operation = "FRACTION"
        ab = N("ShaderNodeVectorMath"); ab.operation = "SUBTRACT"; ab.inputs[1].default_value = (0.5, 0.5, 0)
        la = N("ShaderNodeVectorMath"); la.operation = "LENGTH"
        kl = N("ShaderNodeMath"); kl.operation = "LESS_THAN"; kl.inputs[1].default_value = 0.24
        sch = N("ShaderNodeMath"); sch.operation = "LESS_THAN"; sch.inputs[1].default_value = 0.25
        und = N("ShaderNodeMath"); und.operation = "MULTIPLY"
        mix = N("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs["B"].default_value = lin(farbe, 0.22 * hell)
        nt.links.new(tc.outputs["Window"], sk.inputs[0])
        nt.links.new(sk.outputs[0], fr.inputs[0])
        nt.links.new(fr.outputs[0], ab.inputs[0])
        nt.links.new(ab.outputs[0], la.inputs[0])
        nt.links.new(la.outputs["Value"], kl.inputs[0])
        nt.links.new(dot.outputs["Value"], sch.inputs[0])
        nt.links.new(kl.outputs[0], und.inputs[0])
        nt.links.new(sch.outputs[0], und.inputs[1])
        nt.links.new(und.outputs[0], mix.inputs["Factor"])
        nt.links.new(ramp.outputs[0], mix.inputs["A"])
        farbe_out = mix.outputs["Result"]
    em = N("ShaderNodeEmission")
    out = N("ShaderNodeOutputMaterial")
    nt.links.new(farbe_out, em.inputs["Color"])
    nt.links.new(em.outputs[0], out.inputs[0])
    _mat_cache[key] = m
    return m

def leucht(farbe, staerke=1.0):
    key = ("leucht", farbe, staerke)
    if key in _mat_cache:
        return _mat_cache[key]
    m = bpy.data.materials.new("leucht")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = lin(farbe)
    em.inputs["Strength"].default_value = staerke
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs[0], out.inputs[0])
    _mat_cache[key] = m
    return m

def schein(farbe, deckung=0.25):
    key = ("schein", farbe, deckung)
    if key in _mat_cache:
        return _mat_cache[key]
    m = bpy.data.materials.new("schein")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = lin(farbe)
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = deckung
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    _mat_cache[key] = m
    return m

def kein_strich(o):
    """Objekt ohne Tuschelinie (z. B. Fenster, Rauch)."""
    o["ohne_linie"] = True

# ---------- Grundformen (immer dreifach für die Kachelung) ----------
ALLE = []
def kiste(x, y, z, sx, sy, sz, mat, rot=0.0, linie=True):
    """Quader mit Mittelpunkt unten (z = Unterkante)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2), rotation=(0, 0, rot))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    o.data.materials.append(mat)
    if not linie:
        kein_strich(o)
    ALLE.append(o)
    return o

def zylinder(x, y, z, r, h, mat, achse="z", n=24, linie=True):
    rot = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0)}[achse]
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n, location=(x, y, z), rotation=rot)
    o = bpy.context.object
    o.data.materials.append(mat)
    if not linie:
        kein_strich(o)
    ALLE.append(o)
    return o

def kugel(x, y, z, r, mat, sx=1, sy=1, sz=1, linie=True):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=2, location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    o.data.materials.append(mat)
    bpy.ops.object.shade_flat()
    if not linie:
        kein_strich(o)
    ALLE.append(o)
    return o

def bogen(x, y, z, r, dicke, tiefe, mat):
    """Halbrunder Torbogen aus Ziegeln (Torus-Hälfte) in der x-z-Ebene."""
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=dicke, major_segments=32, minor_segments=8,
                                     location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.scale = (1, 1, tiefe / dicke)
    o.data.materials.append(mat)
    bpy.ops.object.shade_flat()
    ALLE.append(o)
    # untere Hälfte wegschneiden
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in o.data.vertices:
        v.select = v.co.y < -0.001  # lokal: nach Drehung zeigt y nach unten
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="VERT")
    bpy.ops.object.mode_set(mode="OBJECT")
    return o

def text(x, y, z, inhalt, groesse, mat, linie=False):
    bpy.ops.object.text_add(location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.object
    t.data.body = inhalt
    t.data.size = groesse
    t.data.align_x = "CENTER"
    t.data.extrude = 0.01
    t.data.materials.append(mat)
    if not linie:
        kein_strich(t)
    ALLE.append(t)
    return t

def band(y, z, sy, sz, mat, linie=True):
    """Durchgehende Wand/Leiste über die ganze Breite (wird nicht kopiert, ist schon dreimal so breit)."""
    o = kiste(W / 2, y, z, W * 3, sy, sz, mat, linie=linie)
    o["einmal"] = True
    return o

def kachelbar_machen():
    """Jedes Objekt links und rechts um eine Kachelbreite kopieren."""
    for o in list(ALLE):
        if o.get("einmal"):
            continue
        for dx in (-W, W):
            k = o.copy()
            k.data = o.data
            k.location.x += dx
            bpy.context.collection.objects.link(k)
    # Freestyle: Objekte ohne Linie in eigene Sammlung, die vom Linienset ausgeschlossen wird
    ohne = bpy.data.collections.new("ohne Linie")
    bpy.context.scene.collection.children.link(ohne)
    for o in bpy.context.scene.objects:
        if o.get("ohne_linie"):
            for c in o.users_collection:
                c.objects.unlink(o)
            ohne.objects.link(o)
    ls = bpy.context.scene.view_layers[0].freestyle_settings.linesets[0]
    ls.select_by_collection = True
    ls.collection = ohne
    ls.collection_negation = "EXCLUSIVE"

def fenster_raster(x0, y, z0, breite, hoehe, mat_an, mat_aus, rnd, dichte=0.45, fw=0.13, fh=0.16, abstand=(0.28, 0.32)):
    """Fensterraster auf einer Fassade (y = Vorderseite)."""
    nx = max(1, int((breite - 0.2) / abstand[0]))
    nz = max(1, int((hoehe - 0.3) / abstand[1]))
    ox = x0 - (nx - 1) * abstand[0] / 2
    for i in range(nx):
        for j in range(nz):
            an = rnd.random() < dichte
            kiste(ox + i * abstand[0], y - 0.005, z0 + 0.2 + j * abstand[1], fw, 0.02, fh, mat_an if an else mat_aus, linie=False)

# ---------- Welten ----------
def downtown(e, P, rnd):
    if e == "fern":
        x = 0.0
        while x < W:
            b = rnd.uniform(0.7, 1.4)
            h = rnd.uniform(1.6, 4.4)
            y = rnd.uniform(0.0, 1.2)
            farbe = P["fern"]
            kiste(x + b / 2, y, 0, b, 0.9, h, toon(farbe, hell=1.3))
            # Rücksprung oben und Antenne
            if rnd.random() < 0.5:
                kiste(x + b / 2, y, h, b * 0.6, 0.6, rnd.uniform(0.3, 0.7), toon(farbe, hell=1.3))
            if rnd.random() < 0.4:
                zylinder(x + b / 2, y, h + 0.6, 0.015, 1.0, toon(P["tinte"], punkte=False))
            fenster_raster(x + b / 2, y - 0.45, 0, b, h, leucht(rnd.choice([P["licht"], P["licht"], P["a2"], P["a1"]]), 1.0),
                           toon(farbe, punkte=False, hell=0.7), rnd, dichte=0.35, fw=0.08, fh=0.1, abstand=(0.18, 0.22))
            if rnd.random() < 0.3:
                kiste(x + b / 2, y - 0.47, h * rnd.uniform(0.5, 0.8), b * 0.55, 0.03, 0.14, leucht(P["a2"], 1.2))
            x += b + rnd.uniform(0.02, 0.25)
        kugel(10.9, 3, 4.45, 0.3, leucht(P["papier"], 1.0), sy=0.05)  # Mond
    else:
        x = 0.0
        while x < W:
            b = rnd.uniform(2.0, 2.8)
            h = rnd.uniform(2.2, 3.4)
            kiste(x + b / 2, 0, 0, b, 1.2, h, toon(P["mitte"], hell=1.25))
            # Ziegelband, Feuerleiter, Graffiti
            kiste(x + b / 2, -0.61, h - 0.12, b + 0.05, 0.05, 0.12, toon(P["wand"], hell=1.6))
            for j in range(3):
                kiste(x + b * 0.25, -0.7, 0.7 + j * 0.7, b * 0.3, 0.18, 0.03, toon(P["tinte"], punkte=False, hell=2.5))
            gx = x + b * 0.62
            punkte = [(gx - 0.7 + i * 0.16, 0.55 + (0.34 if i % 2 else 0) + rnd.uniform(-0.06, 0.06)) for i in range(10)]
            for (ax, az), (bx, bz) in zip(punkte, punkte[1:]):
                l = math.hypot(bx - ax, bz - az)
                o = kiste((ax + bx) / 2, -0.62, (az + bz) / 2 - 0.02, l + 0.05, 0.02, 0.09, leucht(rnd.choice([P["a1"], P["a2"], P["a3"]]), 1.3), linie=False)
                o.rotation_euler = (0, -math.atan2(bz - az, bx - ax), 0)
            x += b + 0.5
            # Laterne
            zylinder(x - 0.25, -0.9, 1.1, 0.03, 2.2, toon(P["tinte"], punkte=False, hell=2))
            kiste(x - 0.12, -0.9, 2.18, 0.28, 0.08, 0.06, toon(P["tinte"], punkte=False, hell=2))
            kiste(x - 0.02, -0.9, 2.1, 0.1, 0.08, 0.08, leucht(P["licht"], 1.5), linie=False)

def kanal(e, P, rnd):
    if e == "fern":
        # Tunnel mit Ziegelbögen, hinten grün leuchtendes Wasser
        band(1.6, 0, 0.2, 4.0, toon(P["fern"], hell=1.4))
        for i in range(4):
            cx = 1.5 + i * 3.0
            bogen(cx, 0.6, 1.0, 1.3, 0.12, 0.5, toon(P["mitte"], hell=1.5))
            for s in (-1, 1):
                kiste(cx + s * 1.3, 0.6, 0, 0.26, 0.5, 1.0, toon(P["mitte"], hell=1.5))
            kiste(cx, 1.45, 0, 2.3, 0.05, 2.2, schein(P["a1"], 0.16), linie=False)
        band(0.3, 0, 1.2, 0.14, schein(P["a2"], 0.3), linie=False)  # Wasser
    else:
        x = 0.0
        while x < W:
            b = rnd.uniform(2.4, 3.0)
            kiste(x + b / 2, 0, 0, b, 1.0, 3.0, toon(P["mitte"], hell=1.3))
            for z, f in ((1.9, P["wand"]), (1.5, P["a3"])):
                zylinder(x + b / 2, -0.58, z, 0.07, b, toon(f, punkte=False, hell=1.8), achse="x", n=12)
                for k in range(4):
                    kiste(x + 0.3 + k * (b - 0.6) / 3, -0.6, z - 0.1, 0.05, 0.18, 0.2, toon(P["tinte"], punkte=False, hell=2.5))
            kiste(x + b * 0.4, -0.52, 0.5, 0.5, 0.05, 0.4, toon(P["a1"], punkte=False, hell=0.6))  # Gitter
            for k in range(5):
                kiste(x + b * 0.4 - 0.2 + k * 0.1, -0.56, 0.52, 0.03, 0.03, 0.36, toon(P["tinte"], punkte=False))
            for k in range(4):  # Schleim läuft von der Oberkante herunter
                tx, lang = x + rnd.uniform(0.3, b - 0.3), rnd.uniform(0.15, 0.45)
                kiste(tx, -0.51, 3.0 - lang, 0.05, 0.02, lang, leucht(P["a1"], 0.9), linie=False)
                kugel(tx, -0.51, 3.0 - lang, 0.04, leucht(P["a1"], 0.9), linie=False)
            x += b + rnd.uniform(0.3, 0.6)

def fabrik(e, P, rnd):
    if e == "fern":
        x = 0.0
        while x < W:
            b = rnd.uniform(1.8, 2.6)
            h = rnd.uniform(1.6, 2.4)
            y = rnd.uniform(0, 0.8)
            kiste(x + b / 2, y, 0, b, 1.2, h, toon(P["fern"], hell=1.4))
            # Sägezahndach
            n = int(b / 0.5)
            for k in range(n):
                o = kiste(x + 0.25 + k * 0.5, y, h, 0.36, 1.2, 0.36, toon(P["fern"], hell=1.4))
                o.rotation_euler = (0, math.radians(45), 0)
                o.location.z = h - 0.02
            fenster_raster(x + b / 2, y - 0.61, 0.6, b * 0.85, 0.7, leucht(P["licht"], 0.9), leucht(P["licht"], 0.9), rnd, dichte=1, fw=0.22, fh=0.32, abstand=(0.27, 0.4))
            if rnd.random() < 0.6:
                sx = x + rnd.uniform(0.3, b - 0.3)
                zylinder(sx, y + 0.3, h + 0.8, 0.13, 1.6, toon(P["a2"], hell=0.8))
                for k in range(4):  # Rauch
                    kugel(sx + k * 0.25, y + 0.3, h + 1.8 + k * 0.35, 0.22 + k * 0.08, toon("#7a6a66", hell=0.9 - k * 0.1), linie=k == 0)
            x += b + rnd.uniform(0.1, 0.4)
    else:
        for i in range(3):
            cx = 2.0 + i * 4.0
            mat = toon(P["a2"], hell=0.7)
            for s in (-1, 1):
                kiste(cx + s * 1.6, 0, 0, 0.14, 0.14, 3.2, mat)
            kiste(cx, 0, 3.0, 3.4, 0.16, 0.2, mat)
            kiste(cx, 0, 2.6, 3.4, 0.16, 0.08, mat)
            for k in range(6):  # Fachwerk
                o = kiste(cx - 1.4 + k * 0.56, 0, 2.66, 0.04, 0.1, 0.48, mat)
                o.rotation_euler = (0, math.radians(40 if k % 2 else -40), 0)
            for k in range(14):  # Kette
                zylinder(cx + 0.3, 0, 2.55 - k * 0.1, 0.03, 0.08, toon(P["tinte"], punkte=False, hell=2), achse="z", n=6)
            kiste(cx + 0.3, 0, 1.0, 0.3, 0.3, 0.3, toon(P["a1"], hell=0.9))
            for k in range(9):  # Gefahrenstreifen
                o = kiste(cx - 1.4 + k * 0.35, -0.2, 0.0, 0.18, 0.05, 0.16, leucht(P["a3"] if k % 2 else P["tinte"], 1.0), linie=False)
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.28, depth=0.08, location=(1.3, -0.3, 1.2), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.object
        o.data.materials.append(toon(P["a2"], hell=1.1))
        ALLE.append(o)

def ubahn(e, P, rnd):
    if e == "fern":
        band(1.5, 0, 0.2, 5.0, toon(P["fern"], hell=1.5))
        band(1.0, 3.2, 0.08, 0.06, leucht(P["a2"], 1.2), linie=False)
        for i in range(8):
            cx = 0.75 + i * 1.5
            zylinder(cx, 0.9, 1.2, 0.6, 0.2, toon(P["wand"], hell=1.5), achse="y", n=32)
            kiste(cx, 0.3, 4.2, 0.5, 0.2, 0.06, leucht(P["licht"], 1.5), linie=False)
            # Lichtkegel
            bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.6, radius2=0.12, depth=1.6, location=(cx, 0.2, 3.4))
            k = bpy.context.object
            k.data.materials.append(schein("#fff4d0", 0.13))
            kein_strich(k)
            ALLE.append(k)
    else:
        for i in range(3):
            cx = 2.0 + i * 4.0
            kiste(cx, 0, 0, 3.6, 0.6, 3.2, toon(P["mitte"], hell=1.0, punkte=False))
            # Fliesenfugen
            for k in range(1, 12):
                kiste(cx - 1.8 + k * 0.3, -0.31, 0, 0.012, 0.01, 3.2, toon("#b8c4d6", punkte=False), linie=False)
            for k in range(1, 11):
                kiste(cx, -0.31, k * 0.3, 3.6, 0.01, 0.012, toon("#b8c4d6", punkte=False), linie=False)
            kiste(cx, -0.32, 2.75, 3.6, 0.02, 0.07, leucht(P["a2"], 1.0), linie=False)
            kiste(cx, -0.32, 2.66, 3.6, 0.02, 0.04, leucht(P["a1"], 1.0), linie=False)
            for s in (-1, 1):  # Plakate
                kiste(cx + s * 0.9, -0.34, 0.9, 0.7, 0.03, 1.0, toon(P["papier"], punkte=False))
                if (i + s) % 2:
                    zylinder(cx + s * 0.9, -0.37, 1.55, 0.22, 0.02, leucht(P["a1"], 1.0), achse="y", linie=False)
                for z in (1.08, 1.0):
                    kiste(cx + s * 0.9, -0.37, z, 0.45, 0.01, 0.04, toon(P["tinte"], punkte=False), linie=False)
            kiste(cx + 2.0, 0.1, 0, 0.4, 0.4, 3.6, toon(P["wand"], hell=1.3))  # Pfeiler
        kiste(6.0, -0.35, 3.05, 1.4, 0.05, 0.22, leucht(P["a2"], 1.0))
        text(6.0, -0.4, 3.1, "TINTENPLATZ", 0.14, leucht("#ffffff", 1.0))

def daecher(e, P, rnd):
    if e == "fern":
        x = 0.0
        while x < W:
            b = rnd.uniform(0.6, 1.3)
            h = rnd.uniform(1.0, 2.6)
            kiste(x + b / 2, rnd.uniform(0, 1), 0, b, 0.8, h, toon(P["fern"], hell=1.2))
            if rnd.random() < 0.3:
                zylinder(x + b / 2, 0.4, h + 0.35, 0.012, 0.7, toon(P["tinte"], punkte=False, hell=2))
            x += b + rnd.uniform(-0.1, 0.15)
        kugel(5.4, 2.5, 1.2, 0.75, leucht("#ffd08a", 1.0), sy=0.05, linie=False)  # Sonne
        for k in range(6):  # Wolken
            cx, cz = rnd.uniform(0.5, 11.5), rnd.uniform(3.4, 4.6)
            for j in range(4):
                kugel(cx + j * 0.35 - 0.5, 1.5, cz + rnd.uniform(-0.1, 0.12), rnd.uniform(0.25, 0.4), toon(rnd.choice([P["a1"], P["a2"], "#ffb0c8"]), hell=1.0), sz=0.55)
    else:
        x = 0.0
        while x < W:
            b = rnd.uniform(1.0, 1.8)
            h = rnd.uniform(1.4, 2.6)
            kiste(x + b / 2, 0, 0, b, 1.0, h, toon(P["mitte"], hell=1.3))
            fenster_raster(x + b / 2, -0.51, 0, b, h, leucht(rnd.choice([P["licht"], P["a1"], "#ffc87a"]), 1.0), toon(P["mitte"], punkte=False, hell=0.8), rnd, dichte=0.3, fw=0.09, fh=0.1, abstand=(0.2, 0.24))
            if rnd.random() < 0.45:  # Werbetafel
                kiste(x + b / 2, 0, h + 0.35, 0.8, 0.06, 0.4, toon(P["papier"], punkte=False))
                kiste(x + b / 2 - 0.15, -0.04, h + 0.42, 0.25, 0.02, 0.24, leucht(P["a1"], 1.0), linie=False)
                zylinder(x + b / 2 + 0.2, -0.04, h + 0.55, 0.1, 0.02, leucht(P["a3"], 1.0), achse="y", linie=False)
                for s in (-1, 1):
                    kiste(x + b / 2 + s * 0.3, 0, h, 0.03, 0.03, 0.35, toon(P["tinte"], punkte=False, hell=2))
            elif rnd.random() < 0.5:  # Wassertank
                zylinder(x + b / 2, 0.1, h + 0.4, 0.25, 0.5, toon(P["a2"], hell=0.7))
                for s in (-1, 1):
                    kiste(x + b / 2 + s * 0.18, 0.1, h, 0.03, 0.03, 0.2, toon(P["tinte"], punkte=False))
            x += b + rnd.uniform(0.05, 0.3)
        # Kran
        mat = toon(P["tinte"], punkte=False, hell=2.2)
        kiste(4.4, 0.6, 0, 0.12, 0.12, 4.3, mat)
        kiste(4.8, 0.6, 4.2, 3.2, 0.08, 0.08, mat)
        zylinder(5.8, 0.6, 3.75, 0.01, 0.9, mat)

def glitch(e, P, rnd):
    # Bruchstücke aus allen Welten, verschoben und gekippt, in Glitch-Farben
    farben = [P["fern"], P["mitte"], P["a1"], P["a2"]]
    x = 0.0
    while x < W:
        b = rnd.uniform(0.6, 1.4)
        h = rnd.uniform(1.0, 3.6 if e == "fern" else 2.8)
        y = rnd.uniform(0, 1.0) if e == "fern" else 0
        o = kiste(x + b / 2, y, rnd.uniform(-0.2, 0.3), b, 0.8, h, toon(rnd.choice(farben[:2]), hell=1.5))
        o.rotation_euler = (0, rnd.uniform(-0.06, 0.06), 0)
        if rnd.random() < 0.5:  # versetzter Streifen
            kiste(x + b / 2 + rnd.uniform(-0.2, 0.2), y - 0.42, h * rnd.uniform(0.3, 0.8), b * 1.1, 0.02, 0.08, leucht(rnd.choice([P["a1"], P["a2"]]), 1.2), linie=False)
        fenster_raster(x + b / 2, y - 0.41, 0, b, h * 0.9, leucht(rnd.choice([P["a2"], P["a3"], P["a1"]]), 1.0), toon(P["fern"], punkte=False), rnd, dichte=0.3, fw=0.08, fh=0.08, abstand=(0.2, 0.2))
        x += b + rnd.uniform(0.05, 0.35)
    for k in range(18):  # schwebende Pixelwürfel
        s = rnd.uniform(0.06, 0.18)
        kiste(rnd.uniform(0, W), rnd.uniform(-0.6, 0.6), rnd.uniform(1.5, 4.8), s, s, s, leucht(rnd.choice([P["a1"], P["a2"], P["a3"]]), 1.0))

BAUER = [downtown, kanal, fabrik, ubahn, daecher, glitch]

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    welt, ebene = int(args[0]), args[1]
    vorschau = "vorschau" in args
    S = neue_szene(welt)
    BAUER[welt](ebene, PALETTEN[welt], random.Random(welt * 10 + (ebene == "mitte")))
    kachelbar_machen()
    if vorschau:
        S.render.resolution_percentage = 50
        S.cycles.samples = 4
    S.render.filepath = f"/home/claude/skater3d/out/welt{welt}-{ebene}.png"
    bpy.ops.render.render(write_still=True)
