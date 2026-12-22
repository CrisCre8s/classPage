# Snake „Fiebertraum: Zombie-Apokalypse“: Zombie-Schlange, flüchtende Menschen, nächtliche Straße.
# Nutzt Kamera, Licht und Formen aus fieber.py. Aufruf: python zombie.py -- alles | boden | kopf | NAME …
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fieber as F
from fieber import *
F.OUT = OUT = "/home/claude/snake3d/out-zombie"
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

def hirn(p, r):
    kugel(p, r * .9, HIRN, (1, 1, .8)); rnd = random.Random(5)
    for s in (-1, 1):
        for i in range(11):
            a, e = rnd.uniform(0, 6.28), rnd.uniform(.1, 1.3)
            q = Vector(p) + Vector((math.cos(a) * math.cos(e) * .8, s * abs(math.sin(a)) * math.cos(e) * .9 + s * .08, math.sin(e) * .72)) * r
            ring(q, r * .24, r * .13, HIRN, (rnd.uniform(-.8, .8), rnd.uniform(-.8, .8), 0))

def glied(i):
    f = haut(FLEISCH[i]); kugel((0, 0, .42), .5, f, (1, 1, .86))
    if i == 0: naht(-.9, .15, .7, .75, 6); kugel(auf(.75, .2, .47), .12, haut("#4c7d2c"), (1, .5, 1))
    elif i == 1:                         # offene Flanke mit Rippen
        kugel((0, -.09, .47), .45, WUND, (.86, 1, .8))
        for z, r in ((.3, .4), (.47, .42), (.64, .36)): bogen((0, -.07, z), r + .06, .042, KNOCHEN, (.25, 0, 0), math.pi + .45, 2 * math.pi - .45)
        for k in range(3): kugel((0, -.52 + k * .045, .24 + k * .2), .06, KNOCHEN)
    elif i == 2:                         # Mullbinde
        b = mat("#e9dfc2", .85, lack=0)
        for z, r, n in ((.3, .455, .12), (.44, .47, -.1), (.6, .42, .16)): ring((0, 0, z), r, .075, b, (n, n * .6, 0), (1, 1, 1.15))
        kiste(auf(.5, .1, .56), (.1, .03, .26), b, (.2, .3, .3), .01); kugel(auf(-.4, .25, .52), .09, SCHLEIM, (1, .4, .8))
    elif i == 3:                         # Beulen
        for a, e, r in ((-.6, .5, .13), (.2, .85, .16), (.75, .25, .12), (0, .1, .09), (2.6, .6, .14), (-1.6, .4, .12)): kugel(auf(a, e, .48), r, SCHLEIM); 
        kugel(auf(-.1, .45, .47), .11, WUND, (1.3, .7, .8))
    elif i == 4:                         # Knochen schaut heraus
        ring((0, 0, .82), .15, .06, WUND); zyl((0, 0, .92), .07, .3, KNOCHEN)
        for x in (-.07, .07): kugel((x, 0, 1.09), .09, KNOCHEN)
        naht(-.5, .1, .6, .2, 5)
    else:                                # aufgenähter Flicken aus Karohemd
        for x in range(-2, 3):
            for y in range(-2, 3): kiste(auf(x * .2, .5 + y * .19, .505), (.11, .11, .03), mat(("#d23b3b", "#f0d9c0", "#7a2233")[(x % 2) + (y % 2)], .8, lack=0), (math.pi / 2 - (.5 + y * .19), 0, x * .2), .008)
        for x in (-.52, .52):
            for y in (.1, .4, .7, .95): kugel(auf(x, y, .52), .035, FADEN)
    if i in (0, 3, 5): rohr([auf(-.4, -.1, .5), auf(-.4, -.3, .53), auf(-.42, -.55, .52)], .04, SCHLEIM)

F.AUGE_R = AUGE_R = .215
F.AUGEN = AUGEN = [Vector((.3, -.3, .93)), Vector((.26, .31, 1.06))]
def zahn(p, h, runter): zyl(p, .075, h, KNOCHEN, (math.pi if runter else 0, .12, 0), .016, .008)
def kopf(offen):
    f, dunkel = haut("#93bd45"), haut("#64883a"); zunge = mat("#c04be0", .15, 0, 1, .2)
    kugel((-.06, 0, .5), .6, f, (1, 1.02, .8))
    rachen = mat("#3a0a2c", .5, lack=.3)
    if offen:                            # Maul weit auf, Kiefer hängt schief
        kugel((.4, 0, .6), .46, f, (1.1, 1.12, .5), (0, -.35, 0))
        kugel((.42, 0, .38), .45, rachen, (1.05, 1.02, .75))
        kugel((.46, .05, .1), .44, dunkel, (1.25, 1.08, .32), (.1, .18, 0))
        rohr([(.5, 0, .28), (.9, .05, .34), (1.05, .12, .18), (1.1, .18, .12)], .1, zunge)
        for y, h in ((-.4, .24), (-.21, .3), (0, .2), (.2, .32), (.39, .22)): zahn((.86 - y * y * 1.7, y, .55), h, True)
        for y, h in ((-.36, .2), (-.14, .26), (.3, .24)): zahn((.92 - y * y * 1.7, y + .04, .24), h, False)
        rohr([(.72, -.38, .3), (.75, -.42, .12), (.75, -.42, 0)], .045, SCHLEIM); rohr([(.8, .34, .5), (.84, .36, .3), (.84, .36, .12)], .035, SCHLEIM)
    else:
        kugel((.38, 0, .46), .46, f, (1.15, 1.12, .58)); kugel((.4, .03, .24), .43, dunkel, (1.18, 1.06, .42), (.08, 0, 0))
        for y, h, u in ((-.4, .2, 0), (-.23, .24, 1), (-.05, .17, 1), (.13, .25, 0), (.3, .22, 1)): zahn((.9 - y * y * 1.7, y, .35 if u else .37), h, u)
        rohr([(.75, .02, .32), (.98, .0, .26), (1.06, -.03, .1)], .075, zunge)
    for y in (-.1, .1): kugel((.86 if not offen else .84, y, .58 if not offen else .77), .045, FADEN)
    ring((-.2, 0, .86), .29, .05, WUND, s=(1, 1.1, .8)); hirn((-.2, 0, .88), .3)      # Schädel offen
    for p in AUGEN:                      # eingesunkene Höhlen, ein Auge quillt heraus
        kugel(p - Vector((.08, 0, .1)), AUGE_R * 1.22, mat("#4a2748", .5, 0, .3), (1, 1, .9)); kugel(p, AUGE_R, mat("#fff3a0", .12, 0, 1, 0, 0, .3))
    az = [(-.42, -.46), (-.2, -.56), (.02, -.55)]
    rohr([(-.45, -.45, .62), (-.2, -.575, .6), (.06, -.565, .62)], .02, FADEN)
    for x, y in ((-.36, -.515), (-.2, -.575), (-.04, -.58)): rohr([(x, y + .02, .69), (x, y - .02, .6), (x, y + .0, .51)], .022, FADEN)
F.kopf = kopf

# ---------- Menschen (Comic, Arme hoch, Mund auf) ----------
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
        kugel((x, -.225, 1.15), .095, WEISS, (1, .55, 1.15)); kugel((x, -.275, 1.16), .04, SCHWARZ)
    kugel((0, -.262, .96), .09, mat("#5a0f1f", .5), (1, .45, 1.3))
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
        leeren(); globals()[name]()
        leer = bpy.data.objects.new("dreh", None); S.collection.objects.link(leer)
        for o in TEILE: o.parent = leer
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
    h = haut("#7fbf3f"); rohr([(.34, -.3, .05), (.35, -.32, .3), (.33, -.33, .42)], .065, h); kugel((.33, -.34, .47), .09, h)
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
    a = [mat(f, .85, 0, 0) for f in ("#3f4656", "#3b4251", "#434a5a")]; b = [mat(f, .85, 0, 0) for f in ("#505868", "#4c5463", "#545c6d")]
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
    S.render.film_transparent = False; S.render.resolution_x, S.render.resolution_y = 1728, 1152
    kamera(24, (12, 8 * T, 0)); S.cycles.samples = 40
    licht((3, 16 * T, 13), 12, 1500, (.62, .74, 1), (12, 8 * T, 0)); licht((22, 3, 8), 6, 420, (1, .72, .4), (18, 6 * T, 0)); licht((3, 2, 7), 5, 180, (.5, 1, .55), (6, 6 * T, 0))
    S.render.filepath = f"{OUT}/boden.png"; bpy.ops.render.render(write_still=True)
F.boden = strasse
NAMEN = "grab tonne sperre wecker geist gully".split()
F.DINGE = {f"glied{i}": (lambda i=i: glied(i)) for i in range(6)} | {n: globals()[n] for n in NAMEN} | {f"blut{i}": (lambda i=i: blut(i)) for i in range(6)}
if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    for n in MENSCHEN:
        if n in args or "alles" in args: menschen(n)
    F.los([a for a in args if a not in MENSCHEN])
