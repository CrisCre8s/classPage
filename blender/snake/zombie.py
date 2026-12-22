# Snake „Fiebertraum: Zombie-Apokalypse“: Zombie-Schlange, flüchtende Menschen, nächtliche Straße.
# Nutzt Kamera, Licht und Formen aus fieber.py. Aufruf: python zombie.py -- alles | boden | kopf | NAME …
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fieber as F
from fieber import *
F.OUT = OUT = "/home/claude/snake3d/out-zombie"
W.node_tree.nodes["Background"].inputs[1].default_value = .32      # düsterer als der Fiebertraum
F.DATEN = json.load(open(f"{OUT}/daten.json")) if os.path.exists(f"{OUT}/daten.json") else {}

FLEISCH = ["#7fb53a", "#5da052", "#9cb84a", "#6fa866", "#4f9a5c", "#8aad3a"]
_h = {}
def haut(f, fleck="#4a3a4e"):
    """Faulige Haut: Grundfarbe mit dunklen Flecken und Dellen."""
    if (f, fleck) in _h: return _h[f, fleck]
    m = bpy.data.materials.new("haut"); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links
    b = N["Principled BSDF"]; b.inputs["Roughness"].default_value = .42; b.inputs["Coat Weight"].default_value = .35; b.inputs["Coat Roughness"].default_value = .2
    k = N.new("ShaderNodeTexCoord"); n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 3.2; n.inputs["Detail"].default_value = 3
    c = N.new("ShaderNodeValToRGB"); e = c.color_ramp.elements
    e[0].position, e[0].color = .36, lin(fleck); e[1].position, e[1].color = .5, lin(f)
    bu = N.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .5; bu.inputs["Distance"].default_value = .12
    L.new(k.outputs["Object"], n.inputs["Vector"]); L.new(n.outputs["Fac"], c.inputs["Fac"]); L.new(c.outputs["Color"], b.inputs["Base Color"])
    L.new(n.outputs["Fac"], bu.inputs["Height"]); L.new(bu.outputs["Normal"], b.inputs["Normal"])
    _h[f, fleck] = m; return m
KNOCHEN, FADEN, WUND = mat("#f2e8cc", .4, 0, .3, .1), mat("#1d1526", .5), mat("#8c2f6b", .3, 0, .8, .2)
HIRN, SCHLEIM = mat("#ff86b3", .2, 0, 1, .3, 0, .08), mat("#b6ff3c", .08, 0, 1, .2, .3, .35)

def bogen(p, r, dick, m, rot, von=0, bis=math.pi):
    """Rohr entlang eines Kreisbogens (Rippen, Nähte, Hirnwindungen)."""
    k = bpy.data.curves.new("b", "CURVE"); k.dimensions = "3D"; k.bevel_depth = dick; k.bevel_resolution = 5; k.use_fill_caps = True
    s = k.splines.new("POLY"); n = 20; s.points.add(n)
    for i in range(n + 1):
        a = von + (bis - von) * i / n; s.points[i].co = (r * math.cos(a), r * math.sin(a), 0, 1)
    o = bpy.data.objects.new("b", k); S.collection.objects.link(o); o.location = p; o.rotation_euler = rot
    k.materials.append(m); TEILE.append(o); return o
def rohr(pkt, dick, m):
    k = bpy.data.curves.new("r", "CURVE"); k.dimensions = "3D"; k.bevel_depth = dick; k.bevel_resolution = 5; k.use_fill_caps = True
    s = k.splines.new("NURBS"); s.points.add(len(pkt) - 1); s.use_endpoint_u = True; s.order_u = 3
    for a, b in zip(s.points, pkt): a.co = (*b, 1)
    o = bpy.data.objects.new("r", k); S.collection.objects.link(o); k.materials.append(m); TEILE.append(o); return o
def auf(az, el, r=.5, z=.42, s=.86):
    """Punkt auf der Körperkugel, az 0 = zur Kamera."""
    return Vector((r * math.sin(az) * math.cos(el), -r * math.cos(az) * math.cos(el), z + r * s * math.sin(el)))
def naht(az1, el1, az2, el2, n=5):
    P = [auf(az1 + (az2 - az1) * i / 12, el1 + (el2 - el1) * i / 12, .505) for i in range(13)]
    rohr(P, .017, FADEN)
    q = Vector((-(el2 - el1), az2 - az1)).normalized() * .17
    for i in range(n):
        f = (i + .5) / n; a, e = az1 + (az2 - az1) * f, el1 + (el2 - el1) * f
        rohr([auf(a - q.x, e - q.y, .5), auf(a, e, .53), auf(a + q.x, e + q.y, .5)], .019, FADEN)

# ---------- Die Schlange: verwest, Knochen, rohes Fleisch ----------
TOT = haut("#6f7a52", "#2c2320"); TOT2 = haut("#545f42", "#231a1a"); BEIN = haut("#e0d3ad", "#8a6f4a"); ROH = haut("#8c1a16", "#3d0709")
RACHEN = mat("#1a0305", .35, 0, .8); BLUTIG = mat("#7d0710", .1, 0, 1); ROST = mat("#5a3a2a", .6, .6, .1); GLUT = mat("#ff1d08", .3, 0, 0, 0, 0, 1.6)
def dorn(pkt, dick, m, spitz=.06):
    """Gebogener, spitz zulaufender Stachel/Zahn."""
    o = rohr(pkt, dick, m); P = o.data.splines[0].points
    for i, p in enumerate(P): p.radius = 1 + (spitz - 1) * i / (len(P) - 1)
    return o
def schaedel(p, r, dreh=0, kipp=.5):
    """Menschenschädel, Gesicht nach -y, um z gedreht und nach oben gekippt."""
    M = Matrix.Translation(p) @ Matrix.Rotation(dreh, 4, "Z") @ Matrix.Rotation(-kipp, 4, "X")
    q = lambda x, y, z: M @ (Vector((x, y, z)) * r)
    kugel(q(0, .1, .15), r, BEIN, (.88, 1.02, .9), (-kipp, 0, dreh)); kugel(q(0, -.45, -.5), r * .55, BEIN, (1.05, .8, .85), (-kipp, 0, dreh))
    for x in (-.36, .36): kugel(q(x, -.72, .02), r * .27, RACHEN, (1, .8, 1.05))
    kugel(q(0, -.93, -.32), r * .12, RACHEN, (.9, .8, 1.3))
    for x in (-.3, -.1, .1, .3): kugel(q(x, -.86, -.72), r * .1, BEIN, (.9, .7, 1.5))
def wirbel(x, h=.2):
    """Wirbel auf dem Rücken mit Dornfortsatz."""
    kugel((x, 0, .84), .1, BEIN, (.9, 1.25, .8))
    dorn([(x, 0, .86), (x, 0, .86 + h * .6), (x, 0, .86 + h)], .065, BEIN, .1)
    for s in (-1, 1): dorn([(x, 0, .84), (x, s * .16, .84), (x, s * .24, .78)], .045, BEIN, .3)
def rippe(x, r=.49, dick=.042, bis=2.0):
    for s in (-1, 1): dorn([(x + .03 * math.sin(a * 2), s * r * math.sin(a), .42 + r * .88 * math.cos(a)) for a in [bis * k / 9 for k in range(10)]], dick, BEIN, .35)

GLIEDER = 5
def glied(i):
    """Körperstück entlang x. Vorn und hinten gleich, deshalb reichen acht Winkel für alle Richtungen."""
    if i == 0:                           # Haut, an der Seite aufgerissen
        kugel((0, 0, .42), .46, TOT, (1.42, 1, .92))
        for s in (-1, 1):
            kugel((s * .12, s * .27, .58), .24, ROH, (1.35, .75, .7)); 
            for k in (-.18, .02, .22): dorn([(s * .12 + k, s * .16, .8), (s * .12 + k, s * .36, .68), (s * .12 + k, s * .47, .46)], .032, BEIN, .5)
    elif i == 1:                         # blanke Rippen über rohem Fleisch
        kugel((0, 0, .4), .41, ROH, (1.6, .95, .9))
        for x in (-.5, -.3, -.1, .1, .3, .5): rippe(x)
    elif i == 2:                         # verschluckte Opfer: Schädel drücken durch die Haut
        kugel((0, 0, .4), .46, TOT2, (1.42, 1, .92))
        for x, y, d in ((.2, -.3, .3), (-.2, .3, math.pi + .4)):
            kugel((x, y, .6), .25, ROH, (1.1, .9, .6)); schaedel((x, y * 1.08, .7), .19, d, .75)
    elif i == 3:                         # Stacheldraht ins Fleisch gewickelt
        kugel((0, 0, .42), .45, TOT, (1.45, 1, .94))
        for x0, n in ((-.2, .16), (.02, -.16), (.22, .14)):
            P = [(x0 + n * math.cos(a), .465 * math.sin(a), .42 + .43 * math.cos(a)) for a in [k * 6.3 / 24 for k in range(25)]]; rohr(P, .022, ROST)
            for q in P[::2]:
                v = Vector((0, q[1], q[2] - .42)).normalized() * .1
                for t in (-.06, .06): dorn([q, tuple(Vector(q) + v + Vector((t, 0, 0)))], .018, ROST)
            kugel((x0, .33, .68), .09, BLUTIG, (1.6, .7, .5)); kugel((x0, -.33, .68), .09, BLUTIG, (1.6, .7, .5))
    else:                                # nur noch Gerippe, innen glimmt es
        kugel((0, 0, .34), .3, RACHEN, (2.0, 1, .8)); kugel((0, 0, .44), .16, GLUT, (2.2, 1, .6))
        for x in (-.52, -.31, -.1, .1, .31, .52): rippe(x, .46, .05, 2.3)
    for x in (-.45, -.15, .15, .45): wirbel(x, .2 if i != 2 else .15)
def schwanz():
    """Blick nach +x (zum Körper), läuft nach hinten in Knochen aus."""
    dorn([(.62, 0, .42), (.2, 0, .4), (-.3, .05, .3), (-.75, -.03, .2)], .44, TOT, .12)
    for k in range(7):
        x = .5 - k * .2; z = .82 - k * .1; g = 1 - k * .09
        kugel((x, .02, z), .09 * g, BEIN, (.9, 1.2, .8)); dorn([(x, .02, z), (x - .05, .02, z + .2 * g)], .055 * g, BEIN, .1)
    for s in (-1, 1): dorn([(-.7, 0, .22), (-.86, s * .1, .3), (-1.02, s * .2, .24)], .05, BEIN, .05)

F.AUGE_R = AUGE_R = .1
F.AUGEN = AUGEN = [Vector((.33, -.3, .82)), Vector((.33, .3, .82))]
def kopf(offen):
    """Halb Schädel, halb faulendes Fleisch. Blick nach +x."""
    kugel((-.12, 0, .5), .5, TOT, (1.15, 1, .78)); kugel((.32, 0, .58), .36, TOT, (1.35, .92, .62), (0, .12 if not offen else -.22, 0))   # Schädel, Schnauze
    kugel((-.02, .16, .56), .45, BEIN, (1.1, .84, .8)); kugel((.42, .13, .62), .27, BEIN, (1.35, .82, .66), (0, .12 if not offen else -.22, 0))  # freigelegte Seite
    for a in range(7): kugel((-.42 + a * .16, -.03 - .04 * (a % 2), .93 - abs(a - 2) * .035), .06, ROH, (1.5, .9, .5))   # Rissrand
    rohr([(-.25, .3, .87), (-.12, .22, .93), (-.08, .3, .9), (.05, .24, .91)], .012, RACHEN); rohr([(-.12, .22, .93), (-.2, .14, .95)], .01, RACHEN)
    for s, p in zip((-1, 1), AUGEN):     # tiefe Höhlen, darin glühende Augen, darüber kantige Brauen
        kugel(p - Vector((.02, 0, .05)), .165, RACHEN, (1.2, 1, .8)); kugel(p + Vector((.01, 0, .03)), AUGE_R * .88, GLUT, (1.1, .9, .7)); kugel(p + Vector((.02, 0, .085)), .04, RACHEN, (1.9, .45, .6))
        dorn([(p.x + .24, s * .12, .86), (p.x + .02, s * .15, .98), (p.x - .2, s * .32, .99), (p.x - .36, s * .5, .96)], .075, BEIN if s > 0 else TOT2, .3)
    for s in (-1, 1): kugel((.76, s * .07, .66 if not offen else .8), .04, RACHEN, (1.5, .8, 1))
    for y, l in ((-.36, .34), (-.18, .46), (0, .52), (.18, .46), (.36, .34)):     # Knochenkranz im Nacken
        dorn([(-.42, y, .72), (-.6, y * 1.35, .92), (-.5 - l, y * 1.7, 1.0)], .085, BEIN, .04)
    if offen:
        kugel((.36, 0, .4), .38, RACHEN, (1.3, .95, .75))
        for s in (-1, 1):                # gespaltener Unterkiefer
            dorn([(-.02, s * .4, .34), (.4, s * .5, .16), (.8, s * .42, .1), (1.04, s * .26, .14)], .14, ROH if s < 0 else BEIN, .45)
            for k in range(5): x = .3 + k * .17; y = s * (.47 - max(0, k - 2) * .07); dorn([(x, y, .2), (x + .03, y * .92, .34), (x + .0, y * .8, .44)], .045, BEIN, .05)
        for y, l in ((-.27, .46), (.27, .5)): dorn([(.68, y, .66), (.82, y * 1.05, .48), (.8, y, .64 - l)], .075, BEIN, .03)
        for y in (-.15, -.05, .05, .15): dorn([(.8, y, .7), (.86, y, .55), (.84, y, .46)], .045, BEIN, .05)
        for s in (-1, 1):
            for k in range(3): dorn([(.52 - k * .15, s * (.32 + k * .03), .56), (.54 - k * .15, s * (.36 + k * .03), .4)], .045, BEIN, .05)
        dorn([(.4, 0, .3), (.85, .04, .34), (1.05, .02, .24)], .07, ROH, .6)
        for s in (-1, 1): dorn([(1.02, .02, .25), (1.13, s * .09, .26), (1.2, s * .17, .18)], .035, ROH, .1)
        for x, y in ((.8, -.27), (.8, .27), (.86, .05)): dorn([(x, y, .3), (x, y, .08)], .03, BLUTIG, 1)
        kugel((.72, -.2, .68), .1, BLUTIG, (1.6, .8, .5)); kugel((.66, .22, .7), .09, BLUTIG, (1.8, .7, .5))
    else:
        for s in (-1, 1):
            dorn([(-.02, s * .38, .3), (.4, s * .36, .22), (.76, s * .2, .22), (.86, 0, .24)], .13, ROH if s < 0 else BEIN, .6)
            for k in range(6): dorn([(.3 + k * .1, s * (.36 - k * .035), .42), (.32 + k * .1, s * (.4 - k * .035), .3), (.31 + k * .1, s * (.39 - k * .035), .2)], .04, BEIN, .05)
        for y in (-.17, .17): dorn([(.74, y, .56), (.86, y * 1.1, .4), (.85, y, .14)], .07, BEIN, .03)
        kugel((.74, -.1, .58), .08, BLUTIG, (1.6, 1, .5))
F.kopf = kopf

# ---------- Menschen (Todesangst, blutverschmiert) ----------
SCHRITT = 0
def mensch(haut_f, hemd, hose, haare=None, schuh="#2a2438", lange=False):
    h, o, u = mat(haut_f, .45, 0, .2, .25), mat(hemd, .55, 0, .15), mat(hose, .6, 0, .1)
    for s in (-1, 1):                    # SCHRITT -1/0/1: Beine und Arme schwingen gegengleich
        vor = -s * SCHRITT * .2; hoch = .13 if SCHRITT == s else 0
        rohr([(s * .1, 0, .42), (s * .13, vor * .5 - hoch * .5, .24 + hoch * .5), (s * .13, vor, .08 + hoch)], .085, u if not lange else h)
        kugel((s * .14, vor - .05, .06 + hoch), .09, mat(schuh, .3), (.9, 1.4, .65))
        a = s * SCHRITT * .07
        rohr([(s * .16, 0, .68), (s * .36, -.03, .72), (s * .42, -.05, .92 + a)], .07, o); kugel((s * .43, -.06, 1.0 + a), .085, h)
    profil([(.02, .3), (.2, .3), (.23, .36), (.23, .55), (.19, .72), (.1, .78), (.02, .79)], o)
    if lange: profil([(.02, .2), (.32, .2), (.28, .3), (.21, .48), (.02, .5)], u)
    kugel((0, 0, 1.04), .29, h, (1, .95, 1))
    for x in (-.11, .11):
        kugel((x, -.225, 1.15), .075, WEISS, (1, .6, 1.1)); kugel((x, -.268, 1.155), .024, SCHWARZ); dorn([(x * .5, -.265, 1.27), (x * 1.6, -.24, 1.22)], .018, SCHWARZ, .5)
    kugel((0, -.25, .95), .095, RACHEN, (.85, .5, 1.5))
    kugel((.08, -.2, .6), .07, BLUTIG, (1, .5, 1.5)); kugel((-.1, -.2, .46), .05, BLUTIG, (1, .5, 1.2))
    if haare:
        kugel((0, .1, 1.13), .3, mat(haare, .6, 0, .3), (1.03, .97, .95))
def koch():
    mensch("#ffd0a8", "#ffffff", "#5a6172", "#6b3a1c"); w = mat("#ffffff", .7, sss=.2)
    zyl((0, .1, 1.38), .22, .2, w); [kugel((.17 * math.cos(a), .12 + .17 * math.sin(a), 1.52), .15, w) for a in (0, 1.26, 2.5, 3.8, 5.0)]
    kugel((0, 0, .77), .13, mat("#ff2e3f", .5), (1.3, 1.2, .5)); zyl((.5, -.08, 1.12), .035, .3, mat("#c98a4a", .5), (0, .3, 0)); kugel((.56, -.08, 1.3), .09, mat("#c98a4a", .5), (1, .5, 1.3))
def bauarbeiter():
    mensch("#d99a66", "#ff7a00", "#2f5fb8", "#2a1a12", "#8a5a2a"); g = mat("#ffd400", .15, 0, 1)
    kugel((0, .12, 1.22), .32, g, (1, 1, .8)); zyl((0, .08, 1.23), .38, .04, g, (-.3, 0, 0)); kiste((0, .13, 1.46), (.09, .5, .07), g, bev=.03)
    for z in (.45, .6): zyl((0, 0, z), .238, .05, mat("#f4ffb0", .2, 0, .5, 0, 0, .3), bev=0)
def buero():
    mensch("#f3bd92", "#f4f6ff", "#232a4d", "#1c1a22"); r = mat("#ff2e63", .4)
    rohr([(0, -.2, .76), (.02, -.27, .6), (.12, -.36, .5)], .045, r); kiste((-.5, -.08, .92), (.09, .28, .24), mat("#7a4a22", .35, 0, .6), (0, .2, .2), .03)
    for x in (-.11, .11): ring((x, -.285, 1.15), .11, .016, SCHWARZ, (math.pi / 2, 0, 0))
def joggerin():
    mensch("#8a5636", "#ff3fa4", "#38d6ff", "#1a1016", "#ffffff"); ha = mat("#1a1016", .6, 0, .3)
    ring((0, .05, 1.24), .275, .04, mat("#ffe14a", .5), (-.25, 0, 0)); kugel((0, .34, 1.28), .1, ha); rohr([(0, .34, 1.28), (.2, .5, 1.3), (.36, .45, 1.12)], .09, ha)
def astronaut():
    w = "#eef2f8"; mensch("#ffd0a8", w, w, None, "#ff8a1f"); m = mat(w, .3, 0, .6)
    ring((0, 0, .8), .24, .06, mat("#ff8a1f", .3)); kiste((0, .27, .6), (.42, .22, .5), m, bev=.07); kiste((0, -.235, .56), (.2, .05, .13), mat("#3b66ff", .3, 0, 1), bev=.02)
    kugel((0, .13, 1.1), .37, m, (1, .85, 1)); ring((0, -.1, 1.08), .31, .045, mat("#ff8a1f", .3), (math.pi / 2, 0, 0)); rohr([(.3, .1, 1.3), (.34, .1, 1.5)], .02, m); kugel((.34, .1, 1.53), .05, mat("#ff2e3f", .2, 0, 1, 0, 0, .8))
def oma():
    mensch("#ffd9bd", "#b04bff", "#7a2fd0", "#e8e6f0", "#5a2a2a", True); g = mat("#e8e6f0", .6, 0, .3)
    kugel((0, .12, 1.4), .15, g); [kugel((.27 * math.cos(a), .03, 1.1 + .24 * math.sin(a)), .1, g) for a in (.3, 1.0, 2.1, 2.85)]
    for x in (-.11, .11): ring((x, -.285, 1.15), .11, .018, mat("#ffcf3a", .2, .8), (math.pi / 2, 0, 0))
    rohr([(.44, -.08, .85), (.48, -.1, 1.25), (.55, -.1, 1.42), (.66, -.1, 1.36)], .032, mat("#8a4b22", .3, 0, .8))

MENSCHEN = "koch bauarbeiter buero joggerin astronaut oma".split()
def menschen(name):
    """Je Mensch drei Ansichten (v vorn, h hinten, s nach rechts) mit je drei Laufbildern."""
    global SCHRITT
    for k, SCHRITT in enumerate((-1, 0, 1)):
        leeren(); globals()[name](); bpy.context.view_layer.update()
        hals = Vector((0, 0, .76))
        for o in TEILE:                  # Kopf samt Hut verkleinern: weniger niedlich, eher Mensch
            m = sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8
            if m.z > .86: o.matrix_world = Matrix.Translation(hals) @ Matrix.Scale(.78, 4) @ Matrix.Translation(-hals) @ o.matrix_world
        bpy.context.view_layer.update()
        leer = bpy.data.objects.new("dreh", None); S.collection.objects.link(leer)
        for o in TEILE: o.parent = leer
        leer.scale = (1, 1, 1.14)
        for ansicht, w in (("v", 0), ("s", math.radians(68)), ("h", math.pi)):
            leer.rotation_euler = (0, 0, w); bpy.context.view_layer.update(); rendere(f"{name}-{ansicht}{k}")
    SCHRITT = 0

# ---------- Blut (Comic, flach auf der Straße) ----------
def blut(i):
    rnd = random.Random(40 + i); b = bpy.data.metaballs.new("blut"); b.resolution = b.render_resolution = .035; b.threshold = .5
    def tropfen(x, y, r): e = b.elements.new(); e.co = (x, y, 0); e.radius = r
    gross = i < 4
    for _ in range(9 if gross else 3): tropfen(rnd.gauss(0, .2 if gross else .1), rnd.gauss(0, .17 if gross else .08), rnd.uniform(.25, .42) if gross else rnd.uniform(.14, .24))
    for k in range(11 if gross else 5):          # Spritzer nach außen, jeder mit Schweif
        a = k * 6.28 / (11 if gross else 5) + rnd.uniform(-.25, .25); weit = rnd.uniform(.5, .92) if gross else rnd.uniform(.25, .5)
        for q in range(4): tropfen(math.cos(a) * weit * (.45 + q * .18), math.sin(a) * weit * (.45 + q * .18), .09 + .03 * abs(q - 1.5))
        tropfen(math.cos(a) * weit * 1.08, math.sin(a) * weit * 1.08, rnd.uniform(.1, .17) if gross else .09)
    o = bpy.data.objects.new("blut", b); S.collection.objects.link(o); o.scale = (1, 1, .28); b.materials.append(mat("#7d0710", .12, 0, 1)); TEILE.append(o)

# ---------- Hindernisse ----------
def flammen(z, n, seed, r):
    rnd = random.Random(seed)
    for i in range(n):
        a = i * 2.4; q = r * math.sqrt(i / n); h = rnd.uniform(.35, .6) * (1.25 - q / r * .6)
        for sk, f, g in ((1, "#ff5a00", 1.0), (.62, "#ffc400", 1.3)): profil([(.02, 0), (.13 * sk, .06), (.15 * sk, .14), (.09 * sk, h * .55 * sk), (.01, h * (.55 + sk * .45))], mat(f, .6, lack=0, glanz=g), p=(q * math.cos(a), q * math.sin(a) - (1 - sk) * .16, z), n=24)
def grab():
    s = mat("#9a9fb3", .8, lack=.05); d = mat("#3e4256", .9, lack=0)
    kugel((0, 0, .03), .55, mat("#5b3f2c", .95, lack=0), (1, .8, .28)); kiste((0, .05, .42), (.66, .2, .7), s, (0, -.06, 0), .04); zyl((.045, .05, .77), .33, .2, s, (math.pi / 2, 0, 0), bev=.04)
    B = lambda x, z: (x, -.075, z)
    for P in ([(-.2, .62), (-.2, .84)], [(-.2, .84), (-.07, .85), (-.07, .73), (-.2, .73)], [(-.15, .73), (-.07, .62)], [(.03, .62), (.03, .84)], [(.13, .62), (.13, .84)], [(.13, .84), (.27, .85), (.27, .72), (.13, .73)]): rohr([B(*p) for p in P], .024, d)
    rohr([(-.2, -.065, .52), (-.1, -.065, .4), (-.14, -.065, .3), (-.04, -.065, .18)], .012, d)
    schaedel((-.32, -.3, .2), .17, -.3, .3)
    h = TOT; rohr([(.34, -.3, .05), (.35, -.32, .3), (.33, -.33, .42)], .065, h); kugel((.33, -.34, .47), .09, h)
    for a in (-.6, -.2, .2, .6): rohr([(.33, -.36, .5), (.33 + a * .18, -.38, .62), (.33 + a * .24, -.45, .66)], .026, h)
def tonne():
    c = mat("#c23a22", .5, .4, .2); k = mat("#7d2415", .5, .4, .2)
    zyl((0, 0, .38), .37, .76, c)
    for z in (.04, .27, .5, .74): ring((0, 0, z), .37, .03, k)
    zyl((0, 0, .74), .33, .06, mat("#1a0d0a", .9, lack=0)); flammen(.72, 8, 3, .26)
def sperre():
    g, s = mat("#ffd400", .3, 0, .6), mat("#1b1b22", .4)
    for x in (-.36, .36): kiste((x, 0, .4), (.08, .1, .8), mat("#8b8f9c", .4, .6), bev=.02); kiste((x, 0, .04), (.13, .55, .08), mat("#8b8f9c", .4, .6), bev=.02)
    for z, n in ((.68, .03), (.36, -.05)):
        for i in range(7): kiste((-.45 + i * .15, -.08, z + (i - 3) * n * .15), (.152, .07, .24), g if i % 2 else s, (0, -n, 0), .008)
    for x in (-.36, .36): kugel((x, 0, .88), .095, mat("#ff9a00", .1, 0, 1, 0, 0, .9))

# ---------- Power-ups ----------
def geist():
    w = mat("#cfd6e6", .6, 0, .1, .2, 0, .25)
    profil([(.02, .1), (.36, 0), (.42, .08), (.36, .3), (.3, .6), (.26, .78), (.02, .84)], w, 9, .16)
    kugel((0, .07, .98), .3, w, (1, 1, 1.1)); schaedel((0, -.08, 1.0), .24, 0, .35)
    for s in (-1, 1):
        kugel((s * .087, -.27, 1.07), .035, mat("#58e8ff", .3, 0, 0, 0, 0, 4)); dorn([(s * .22, 0, .72), (s * .45, -.2, .74), (s * .5, -.34, .62)], .1, w, .5)
        for a in (-.05, .03, .1): dorn([(s * .5, -.34, .62), (s * .5 + a, -.44, .56), (s * .5 + a, -.46, .44)], .025, BEIN, .2)
def wecker():
    r = mat("#ff3b55", .15, 0, 1); m = mat("#e8edf5", .15, 1, 0)
    zyl((0, 0, .5), .42, .26, r, (math.pi / 2 - .35, 0, 0), bev=.06); zyl((0, -.13, .545), .35, .04, mat("#f4fbff", .2), (math.pi / 2 - .35, 0, 0))
    M = Matrix.Translation((0, -.155, .555)) @ Matrix.Rotation(math.pi / 2 - .35, 4, "X")
    rohr([M @ Vector(v) for v in ((0, .25, 0), (0, 0, 0))], .024, SCHWARZ); rohr([M @ Vector(v) for v in ((0, 0, 0), (.17, -.07, 0))], .03, SCHWARZ); kugel(M @ Vector((0, 0, 0)), .045, SCHWARZ)
    for i in range(12): kugel(M @ Vector((.29 * math.cos(i * math.pi / 6), .29 * math.sin(i * math.pi / 6), 0)), .022, SCHWARZ)
    for s in (-1, 1): kugel((s * .25, .1, .97), .16, m, (1, 1, .75), (0, s * .5, 0)); rohr([(s * .22, 0, .2), (s * .3, 0, .03)], .045, m)
    zyl((0, .1, 1.03), .035, .17, m)
def gully():
    a, k = mat("#4b5064", .45, .7, .2), mat("#2ee88a", .3, 0, 1, 0, 0, .8)
    ring((0, 0, .06), .52, .085, a); zyl((0, 0, .04), .47, .05, k, bev=0)
    for i in range(4): ring((0, 0, .07 + i * .02), .42 - i * .1, .025, mat("#c8ffdf", .2, 0, 1, 0, 0, .9))
    zyl((.42, .32, .36), .44, .07, a, (.25, 1.1, .3)); 
    for i, (x, y, z) in enumerate(((-.2, -.1, .4), (.05, .1, .62), (-.12, .15, .85), (-.35, .1, .65), (.12, -.15, .3))): kugel((x, y, z), .075 - i * .006, k)

# ---------- Straße bei Nacht ----------
def strasse():
    leeren()
    for o in [o for o in S.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)
    rnd = random.Random(7); T = 1 / math.sin(HOEHE)
    a = [mat(f, .85, 0, 0) for f in ("#383c42", "#34383e", "#3c4046")]; b = [mat(f, .85, 0, 0) for f in ("#484c50", "#44484c", "#4c5054")]
    fuge = mat("#262a3c", .95, lack=0); moos = mat("#4c7a3a", .95, lack=0); gelb = mat("#a08436", .8, lack=0); weiss = mat("#7d8294", .85, lack=0)
    pfuetze = mat("#35593f", .3, 0, .3)
    for x in range(-1, 25):
        for y in range(-1, 17):
            kiste((x + .5, (y + .5) * T, -.06 + rnd.uniform(-.008, .008)), (.97, .97 * T, .12), rnd.choice(a if (x + y) % 2 else b), (rnd.uniform(-.01, .01), rnd.uniform(-.01, .01), 0), .03)
    kiste((12, 8 * T, -.11), (30, 24 * T, .1), fuge, bev=0)
    for x in range(1, 24, 4): kiste((x + 1, 8 * T, .03), (1.9, .16, .012), gelb, (0, 0, rnd.uniform(-.02, .02)), .004)     # Mittellinie
    for i in range(5): kiste((19.5, (2 + i * 1.05) * T, .03), (2.6, .5 * T, .012), weiss, bev=.004)                  # Zebrastreifen
    for _ in range(9):                                                                                             # Risse
        x, y, w = rnd.uniform(1, 23), rnd.uniform(1, 15), rnd.uniform(0, 6.28); P = []
        for _ in range(9): P.append((x, y * T, .02)); w += rnd.uniform(-.8, .8); x += .42 * math.cos(w); y += .42 * math.sin(w)
        rohr(P, .028, fuge)
    for _ in range(150): kugel((rnd.randint(0, 24) + rnd.uniform(-.06, .06), rnd.uniform(0, 16) * T, 0), rnd.uniform(.02, .07), moos, (rnd.uniform(.8, 1.8), 1.3, .4))
    for x, y, r in ((4.6, 12.4, .85), (15.2, 4.6, .7), (9.3, 2.6, .55), (21, 12.8, .75)):                             # giftige Pfützen
        for i in range(9): kugel((x + rnd.uniform(-.6, .6) * r, (y + rnd.uniform(-.35, .35) * r) * T, .022), r * rnd.uniform(.4, .75), pfuetze, (1, 1, .012))
    alt = mat("#2a0808", .7, lack=.1)
    for x, y, w, l in ((6.2, 5.2, .3, 3.4), (16.5, 11.5, -.5, 2.8), (11.5, 13.6, .1, 2.2), (21.4, 6.5, 1.3, 2.4)):      # getrocknete Schleifspuren
        for sp in range(5):
            o = (sp - 2) * .11; P = [(x + q * l / 6 * math.cos(w) - o * math.sin(w), (y + q * l / 6 * math.sin(w) + o * math.cos(w)) * T + .05 * math.sin(q + sp), .012) for q in range(rnd.randint(4, 7))]
            dorn(P, rnd.uniform(.03, .06), alt, .3)
        for _ in range(7): kugel((x + rnd.gauss(0, .25), (y + rnd.gauss(0, .2)) * T, .0), rnd.uniform(.12, .3), alt, (1, 1, .05))
    S.render.film_transparent = False; S.render.resolution_x, S.render.resolution_y = 1728, 1152
    kamera(24, (12, 8 * T, 0)); S.cycles.samples = 40
    licht((3, 16 * T, 13), 12, 1350, (.7, .8, .95), (12, 8 * T, 0)); licht((22, 3, 8), 6, 420, (1, .35, .25), (18, 6 * T, 0)); licht((3, 2, 7), 5, 180, (.5, 1, .55), (6, 6 * T, 0))
    S.render.filepath = f"{OUT}/boden.png"; bpy.ops.render.render(write_still=True)
F.boden = strasse
NAMEN = "grab tonne sperre wecker geist gully".split()
F.DINGE = {n: globals()[n] for n in NAMEN} | {f"blut{i}": (lambda i=i: blut(i)) for i in range(6)}
if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    for n in MENSCHEN:
        if n in args or "alles" in args: menschen(n)
    def drehen(bau, name, n, voll):
        leeren(); bau(); leer = bpy.data.objects.new("dreh", None); S.collection.objects.link(leer)
        for o in TEILE: o.parent = leer
        for k in range(n): leer.rotation_euler = (0, 0, voll * k / n); bpy.context.view_layer.update(); rendere(f"{name}-{k}")
    if "koerper" in args or "alles" in args:
        for i in range(GLIEDER): drehen(lambda: glied(i), f"glied{i}", 8, math.pi)
        drehen(schwanz, "schwanz", 16, 2 * math.pi)
    F.los([a for a in args if a not in MENSCHEN and a != "koerper"])
