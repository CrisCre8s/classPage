# Klassenzimmer-Szene für den Spielwürfel. Aufruf: python szene.py [vorschau]
# Baut Raum, Tafel, Fenster, Tische, Stühle, Licht, Kamera und den Würfel; speichert klassenzimmer.blend.
import bpy, bmesh, math, sys, random
from mathutils import Vector, Euler

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.unit_settings.system = "METRIC"
S.render.fps = 30

# ---------- Hilfen ----------
def mat(name, farbe, rau=0.6, metall=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*farbe, 1)
    b.inputs["Roughness"].default_value = rau
    b.inputs["Metallic"].default_value = metall
    b.inputs["Specular IOR Level"].default_value = spec
    return m

def box(name, groesse, ort, material, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = groesse
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 3
    o.data.materials.append(material)
    return o

def emission(name, farbe, staerke):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*farbe, 1)
    e.inputs["Strength"].default_value = staerke
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], o.inputs[0])
    return m

def rauschen(m, skala=40, staerke=0.08, farbe2=None):
    """Leichte Unregelmäßigkeit in die Grundfarbe mischen (Wand, Boden)."""
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    basis = b.inputs["Base Color"].default_value[:]
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = skala
    n.inputs["Detail"].default_value = 8
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color = tuple(max(0, c - staerke) for c in basis[:3]) + (1,)
    r.color_ramp.elements[1].color = farbe2 or tuple(min(1, c + staerke * 0.5) for c in basis[:3]) + (1,)
    nt.links.new(n.outputs["Fac"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    return m

# ---------- Materialien ----------
M_WAND = rauschen(mat("Wand", (0.80, 0.78, 0.72), 0.9), 18, 0.03)
M_SOCKEL = mat("Sockel", (0.36, 0.45, 0.50), 0.7)
M_DECKE = mat("Decke", (0.88, 0.88, 0.86), 0.95)
M_BODEN = rauschen(mat("Linoleum", (0.22, 0.25, 0.28), 0.5), 90, 0.05)
M_TAFEL = rauschen(mat("Tafel", (0.10, 0.20, 0.15), 0.85), 6, 0.035)
M_ALU = mat("Alu", (0.75, 0.76, 0.78), 0.35, 1.0)
M_STAHL = mat("Stahl", (0.15, 0.16, 0.18), 0.4, 0.9)
M_KREIDE = mat("Kreide", (0.92, 0.92, 0.88), 0.95)
M_STUHL = mat("Stuhlschale", (0.12, 0.30, 0.55), 0.45)
M_RAHMEN = mat("Fensterrahmen", (0.93, 0.93, 0.92), 0.5)
M_TUER = mat("Tür", (0.55, 0.38, 0.22), 0.55)
M_KORK = rauschen(mat("Kork", (0.55, 0.40, 0.25), 0.95), 120, 0.08)
M_PLAKAT = [mat(f"Plakat{i}", c, 0.8) for i, c in enumerate([(0.85, 0.55, 0.15), (0.20, 0.45, 0.70), (0.80, 0.25, 0.25), (0.25, 0.60, 0.35)])]
M_HIMMEL = emission("Fenster-Himmel", (0.75, 0.86, 1.0), 6.0)
M_LAMPE = emission("Deckenlampe", (1.0, 0.97, 0.92), 18.0)

def holz(name, hell, dunkel, skala=6.0):
    """Buche-Laminat: Wellenbänder + Rauschen."""
    m = mat(name, hell, 0.42, 0.0, 0.45)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.2, 38.0, 1.0)  # Maserung läuft entlang x
    w = nt.nodes.new("ShaderNodeTexNoise")
    w.inputs["Scale"].default_value = skala
    w.inputs["Detail"].default_value = 7.0
    w.inputs["Distortion"].default_value = 0.6
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 300
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "FLOAT"
    mix.inputs["Factor"].default_value = 0.15
    r = nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = 0.35
    r.color_ramp.elements[1].position = 0.65
    r.color_ramp.elements[0].color = (*dunkel, 1)
    r.color_ramp.elements[1].color = (*hell, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], w.inputs["Vector"])
    nt.links.new(w.outputs["Fac"], mix.inputs["A"])
    nt.links.new(n.outputs["Fac"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], r.inputs["Fac"])
    nt.links.new(r.outputs["Color"], b.inputs["Base Color"])
    # feine Kratzer in der Rauheit
    k = nt.nodes.new("ShaderNodeTexNoise")
    k.inputs["Scale"].default_value = 60
    k.inputs["Detail"].default_value = 12
    kr = nt.nodes.new("ShaderNodeMapRange")
    kr.inputs["To Min"].default_value = 0.32
    kr.inputs["To Max"].default_value = 0.55
    nt.links.new(k.outputs["Fac"], kr.inputs["Value"])
    nt.links.new(kr.outputs["Result"], b.inputs["Roughness"])
    return m

M_TISCH = holz("Tischplatte", (0.72, 0.53, 0.34), (0.55, 0.37, 0.21), 2.5)
M_KANTE = mat("Tischkante", (0.18, 0.17, 0.16), 0.5)

# ---------- Raum (x: -5..5, y: -2.5..7, Höhe 3.2) ----------
B, T, H = 10.0, 9.5, 3.2
Y0 = -2.5
box("Boden", (B, T, 0.02), (0, Y0 + T / 2, -0.01), M_BODEN)
box("Decke", (B, T, 0.02), (0, Y0 + T / 2, H + 0.01), M_DECKE)
box("Wand vorn", (B, 0.1, H), (0, 7.05, H / 2), M_WAND)
box("Wand hinten", (B, 0.1, H), (0, Y0 - 0.05, H / 2), M_WAND)
box("Wand rechts", (0.1, T, H), (5.05, Y0 + T / 2, H / 2), M_WAND)
# linke Wand mit drei Fensteröffnungen: aus Stücken zusammengesetzt
fy = [0.2, 2.6, 5.0]  # Fenstermitten in y, Breite 1.8
fb, fu, fo = 1.8, 0.95, 2.75
kanten = [Y0] + sum([[y - fb / 2, y + fb / 2] for y in fy], []) + [7.0]
for i in range(0, len(kanten), 2):
    a, b2 = kanten[i], kanten[i + 1]
    box(f"Wand links {i}", (0.1, b2 - a, H), (-5.05, (a + b2) / 2, H / 2), M_WAND)
for y in fy:
    box("Brüstung", (0.1, fb, fu), (-5.05, y, fu / 2), M_WAND)
    box("Sturz", (0.1, fb, H - fo), (-5.05, y, (fo + H) / 2), M_WAND)
    box("Fensterbank", (0.3, fb + 0.1, 0.04), (-4.9, y, fu), M_RAHMEN)
    # Himmel draußen (leuchtend) und Rahmen mit Kreuz
    box("Draußen", (0.02, fb, fo - fu), (-5.6, y, (fu + fo) / 2), M_HIMMEL)
    for dy in (-fb / 2, 0, fb / 2):
        box("Rahmen", (0.08, 0.06, fo - fu), (-5.0, y + dy, (fu + fo) / 2), M_RAHMEN)
    for z in (fu, fu + (fo - fu) * 0.62, fo):
        box("Rahmen", (0.08, fb, 0.06), (-5.0, y, z), M_RAHMEN)
# Sockelstreifen unten an den Wänden
box("Sockel vorn", (B, 0.02, 0.12), (0, 6.99, 0.06), M_SOCKEL)
box("Sockel rechts", (0.02, T, 0.12), (4.99, Y0 + T / 2, 0.06), M_SOCKEL)

# ---------- Tafel vorne ----------
box("Tafel", (3.6, 0.04, 1.2), (0, 6.97, 1.55), M_TAFEL)
box("Tafelrahmen oben", (3.7, 0.06, 0.05), (0, 6.95, 2.17), M_ALU)
box("Tafelrahmen unten", (3.7, 0.06, 0.05), (0, 6.95, 0.93), M_ALU)
box("Tafelrahmen l", (0.05, 0.06, 1.3), (-1.83, 6.95, 1.55), M_ALU)
box("Tafelrahmen r", (0.05, 0.06, 1.3), (1.83, 6.95, 1.55), M_ALU)
box("Kreideablage", (3.6, 0.12, 0.03), (0, 6.88, 0.9), M_ALU)
# Seitenflügel der Klapptafel
for s in (-1, 1):
    box("Tafelflügel", (1.2, 0.04, 1.2), (s * 2.45, 6.97, 1.55), M_TAFEL)
    box("Flügelrahmen", (1.25, 0.06, 0.05), (s * 2.45, 6.95, 2.17), M_ALU)
    box("Flügelrahmen", (1.25, 0.06, 0.05), (s * 2.45, 6.95, 0.93), M_ALU)
for x in (-0.6, -0.45):
    box("Kreidestück", (0.08, 0.012, 0.012), (x, 6.86, 0.92), M_KREIDE)

def kreide_text(text, ort, groesse):
    bpy.ops.object.text_add(location=ort, rotation=(math.radians(90), 0, 0))
    t = bpy.context.object
    t.data.body = text
    t.data.size = groesse
    t.data.align_x = "LEFT"
    t.data.materials.append(M_KREIDE)
    return t

kreide_text("Wahrscheinlichkeit", (-1.45, 6.94, 1.88), 0.17)
kreide_text("P(6) = 1/6", (-1.3, 6.94, 1.5), 0.22)
kreide_text("1  2  3  4  5  6", (0.2, 6.94, 1.18), 0.15)

# Uhr rechts neben der Tafel
bpy.ops.mesh.primitive_cylinder_add(radius=0.17, depth=0.04, location=(3.6, 6.98, 2.5), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(mat("Uhr", (0.95, 0.95, 0.93), 0.5))
bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.015, location=(3.6, 6.955, 2.5), rotation=(math.radians(90), 0, 0))
bpy.context.object.data.materials.append(M_STAHL)
box("Zeiger", (0.012, 0.01, 0.11), (3.62, 6.95, 2.53), M_STAHL, rot=(0, math.radians(-30), 0))

# Vorderwand links: Plakate und Schrank, rechts ein Papierkorb
for (x, z, w, h, m) in [(-4.2, 1.85, 0.6, 0.85, M_PLAKAT[1]), (-3.45, 1.7, 0.5, 0.7, M_PLAKAT[0]), (-4.0, 1.05, 0.42, 0.3, M_PLAKAT[3])]:
    box("Plakat vorn", (w, 0.01, h), (x, 6.99, z), mat("Plakatpapier", (0.95, 0.94, 0.9), 0.8))
    box("Plakatbild", (w * 0.86, 0.012, h * 0.55), (x, 6.985, z + h * 0.12), m)
box("Schrank", (1.2, 0.45, 1.0), (-4.2, 6.75, 0.5), mat("Schrank", (0.82, 0.80, 0.76), 0.5), bevel=0.01)
box("Schranktür-Fuge", (0.005, 0.46, 0.96), (-4.2, 6.75, 0.5), M_STAHL)
bpy.ops.mesh.primitive_cylinder_add(radius=0.16, depth=0.38, location=(4.4, 6.7, 0.19))
bpy.context.object.data.materials.append(mat("Papierkorb", (0.2, 0.45, 0.3), 0.5))
# Rechte Wand: Pinnwand mit Plakaten und Tür
box("Pinnwand", (0.03, 2.2, 1.1), (4.98, 3.6, 1.55), M_KORK)
for i, (y, z, w, h) in enumerate([(2.9, 1.7, 0.42, 0.59), (3.5, 1.45, 0.3, 0.42), (4.1, 1.7, 0.5, 0.36), (4.4, 1.3, 0.3, 0.3)]):
    box("Plakat", (0.01, w, h), (4.96, y, z), M_PLAKAT[i % 4])
box("Tür", (0.05, 1.0, 2.1), (4.97, 6.0, 1.05), M_TUER)
box("Türklinke", (0.08, 0.14, 0.02), (4.92, 5.6, 1.05), M_ALU)

# ---------- Deckenlampen ----------
for x in (-2.5, 0, 2.5):
    for y in (0.5, 3.5):
        box("Lampe", (1.2, 0.3, 0.04), (x, y, H - 0.03), M_LAMPE)

# ---------- Tische und Stühle ----------
def tisch(x, y, breite=1.3, tiefe=0.65, hoehe=0.76, material=M_TISCH, name="Tisch"):
    platte = box(name, (breite, tiefe, 0.03), (x, y, hoehe - 0.015), material, bevel=0.004)
    box(name + " Kante", (breite + 0.004, tiefe + 0.004, 0.012), (x, y, hoehe - 0.024), M_KANTE)
    for sx in (-1, 1):
        box("Bein", (0.04, 0.04, hoehe - 0.03), (x + sx * (breite / 2 - 0.06), y, (hoehe - 0.03) / 2), M_STAHL)
        box("Fuß", (0.05, tiefe - 0.05, 0.03), (x + sx * (breite / 2 - 0.06), y, 0.015), M_STAHL)
    box("Ablage", (breite - 0.2, tiefe - 0.15, 0.01), (x, y + 0.03, hoehe - 0.18), M_STAHL)
    return platte

def stuhl(x, y, dreh=0.0):
    r = math.radians(dreh)
    def p(dx, dy, z):
        return (x + dx * math.cos(r) - dy * math.sin(r), y + dx * math.sin(r) + dy * math.cos(r), z)
    box("Sitz", (0.42, 0.40, 0.03), p(0, 0, 0.45), M_STUHL, rot=(0, 0, r), bevel=0.01)
    box("Lehne", (0.42, 0.03, 0.30), p(0, -0.22, 0.70), M_STUHL, rot=(math.radians(-8), 0, r), bevel=0.01)
    for dx in (-0.18, 0.18):
        for dy in (-0.17, 0.17):
            box("Stuhlbein", (0.02, 0.02, 0.45), p(dx, dy, 0.225), M_STAHL, rot=(0, 0, r))

# eigener Tisch vorne (Kamera sitzt dahinter)
EIGEN = tisch(0, 0.0, breite=1.3, tiefe=0.65, name="Eigener Tisch")
for reihe, y in enumerate([1.5, 3.0, 4.5]):
    for x in (-3.1, -1.4, 1.4, 3.1):
        if reihe == 0 and abs(x) < 1.5:
            continue  # direkt vor uns frei lassen, damit die Tafel sichtbar ist
        tisch(x, y)
        stuhl(x + random.uniform(-0.12, 0.12), y - 0.55, random.uniform(-10, 10))
for x in (-0.55, 0.55):
    stuhl(x, 1.5 - 0.55 + 0.0, random.uniform(-8, 8)) if False else None
# Schulranzen im Gang und eine Jacke über einer Stuhllehne
box("Ranzen", (0.32, 0.2, 0.4), (-0.55, 1.05, 0.2), mat("Ranzen", (0.75, 0.22, 0.18), 0.6), rot=(0, 0, 0.3), bevel=0.04)
box("Ranzenklappe", (0.33, 0.05, 0.22), (-0.6, 0.95, 0.28), mat("Ranzenklappe", (0.12, 0.12, 0.14), 0.6), rot=(0.15, 0, 0.3), bevel=0.02)
box("Trinkflasche", (0.07, 0.07, 0.24), (1.5, 1.6, 0.88), mat("Flasche", (0.2, 0.6, 0.8), 0.25), bevel=0.03)
# Lehrertisch vorne rechts
tisch(2.6, 5.9, breite=1.6, tiefe=0.8, material=holz("Lehrertisch", (0.55, 0.38, 0.24), (0.42, 0.28, 0.17), 2.5), name="Lehrertisch")
stuhl(2.6, 6.45, 180)
# ein paar Dinge auf den Tischen
M_HEFT = [mat(f"Heft{i}", c, 0.7) for i, c in enumerate([(0.15, 0.35, 0.65), (0.75, 0.2, 0.2), (0.2, 0.55, 0.3)])]
box("Heft", (0.21, 0.29, 0.006), (-1.5, 1.45, 0.763), M_HEFT[0], rot=(0, 0, 0.2))
box("Heft", (0.21, 0.29, 0.006), (3.0, 3.0, 0.763), M_HEFT[1], rot=(0, 0, -0.3))
box("Heft", (0.21, 0.29, 0.006), (2.3, 5.8, 0.763), M_HEFT[2], rot=(0, 0, 0.1))
# auf dem eigenen Tisch: Heft und Stift (seitlich, nicht im Wurfbereich)
box("Eigenes Heft", (0.21, 0.297, 0.005), (-0.47, -0.05, 0.7625), M_HEFT[0], rot=(0, 0, 0.12))
bpy.ops.mesh.primitive_cylinder_add(radius=0.0045, depth=0.15, location=(-0.30, 0.10, 0.765), rotation=(0, math.radians(90), 0.6))
bpy.context.object.data.materials.append(mat("Stift", (0.95, 0.75, 0.1), 0.4))
bpy.context.object.name = "Stift"

# ---------- Welt und Licht ----------
W = bpy.data.worlds.new("Welt")
S.world = W
W.use_nodes = True
W.node_tree.nodes["Background"].inputs["Color"].default_value = (0.6, 0.7, 0.85, 1)
W.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.3
# Tageslicht durch die Fenster (Flächenlichter in den Öffnungen)
for y in fy:
    bpy.ops.object.light_add(type="AREA", location=(-5.3, y, (fu + fo) / 2), rotation=(0, math.radians(-90), 0))
    l = bpy.context.object.data
    l.shape = "RECTANGLE"
    l.size, l.size_y = fo - fu, fb
    l.energy = 650
    l.color = (0.92, 0.96, 1.0)
# weiches Raumlicht von den Deckenlampen
for x in (-2.5, 0, 2.5):
    for y in (0.5, 3.5):
        bpy.ops.object.light_add(type="AREA", location=(x, y, H - 0.08))
        l = bpy.context.object.data
        l.shape = "RECTANGLE"
        l.size, l.size_y = 1.2, 0.3
        l.energy = 140
        l.color = (1.0, 0.95, 0.88)
# Sonne schräg durchs Fenster für Kontrast auf dem eigenen Tisch
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(55), math.radians(-35), math.radians(-70)))
bpy.context.object.data.energy = 4.5
bpy.context.object.data.angle = math.radians(3)
bpy.context.object.name = "Sonne"

# ---------- Würfel ----------
KANTE = 0.05
def wuerfel():
    bpy.ops.mesh.primitive_cube_add(size=KANTE, location=(0, 0, 0.765 + KANTE / 2))
    w = bpy.context.object
    w.name = "Würfel"
    m = w.modifiers.new("rund", "BEVEL")
    m.width = KANTE * 0.16
    m.segments = 8
    m.limit_method = "NONE"
    bpy.ops.object.modifier_apply(modifier="rund")
    m_weiss = mat("Würfel weiß", (0.92, 0.90, 0.86), 0.28, 0.0, 0.5)
    b = m_weiss.node_tree.nodes["Principled BSDF"]
    b.inputs["Subsurface Weight"].default_value = 0.15
    b.inputs["Subsurface Radius"].default_value = (0.004, 0.004, 0.004)
    b.inputs["Coat Weight"].default_value = 0.3
    m_auge = mat("Würfelauge", (0.02, 0.02, 0.025), 0.35)
    w.data.materials.append(m_weiss)
    w.data.materials.append(m_auge)
    # Augen: Kugeln abziehen. Seiten: +Z=1, -Z=6, +X=2, -X=5, +Y=3, -Y=4
    a = KANTE * 0.25
    muster = {1: [(0, 0)], 2: [(-a, -a), (a, a)], 3: [(-a, -a), (0, 0), (a, a)], 4: [(-a, -a), (a, -a), (-a, a), (a, a)],
              5: [(-a, -a), (a, -a), (0, 0), (-a, a), (a, a)], 6: [(-a, -a), (a, -a), (-a, 0), (a, 0), (-a, a), (a, a)]}
    achsen = {1: ((1, 0, 0), (0, 1, 0), (0, 0, 1)), 6: ((1, 0, 0), (0, -1, 0), (0, 0, -1)),
              2: ((0, 1, 0), (0, 0, 1), (1, 0, 0)), 5: ((0, -1, 0), (0, 0, 1), (-1, 0, 0)),
              3: ((0, 0, 1), (1, 0, 0), (0, 1, 0)), 4: ((0, 0, 1), (-1, 0, 0), (0, -1, 0))}
    r = KANTE * 0.085
    teile = []
    for n, pkt in muster.items():
        u, v, nrm = (Vector(x) for x in achsen[n])
        for (pu, pv) in pkt:
            ort = w.location + u * pu + v * pv + nrm * (KANTE / 2 + r * 0.45)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12, location=ort)
            teile.append(bpy.context.object)
    bpy.ops.object.select_all(action="DESELECT")
    for t in teile:
        t.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    augen = bpy.context.object
    augen.data.materials.append(m_auge)
    bo = w.modifiers.new("augen", "BOOLEAN")
    bo.operation = "DIFFERENCE"
    bo.object = augen
    bo.solver = "EXACT"
    bo.material_mode = "TRANSFER"
    bpy.context.view_layer.objects.active = w
    bpy.ops.object.modifier_apply(modifier="augen")
    bpy.data.objects.remove(augen)
    bpy.ops.object.shade_smooth()
    return w

WUERFEL = wuerfel()

# ---------- Kamera ----------
bpy.ops.object.camera_add(location=(0.0, -0.24, 1.10))
cam = bpy.context.object
cam.name = "Kamera"
cam.rotation_euler = Euler((math.radians(90 - 28), 0, 0))  # 28° nach unten
cam.data.lens = 22
cam.data.shift_y = 0.08  # Objektiv-Shift: Tafel noch im Bild, Senkrechte bleiben gerade
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = (Vector((0, 0.12, 0.785)) - cam.location).length
cam.data.dof.aperture_fstop = 2.8
S.camera = cam

# ---------- Render ----------
S.render.resolution_x = 1152
S.render.resolution_y = 720
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.view_settings.exposure = -2.6
S.cycles.use_denoising = True
S.cycles.samples = 64
S.cycles.max_bounces = 6

bpy.ops.wm.save_as_mainfile(filepath="/home/claude/blender/klassenzimmer.blend")

if "vorschau" in sys.argv:
    S.render.resolution_percentage = 50
    S.cycles.samples = 24
    S.render.filepath = "/home/claude/blender/vorschau.png"
    bpy.ops.render.render(write_still=True)
