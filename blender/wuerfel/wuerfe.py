# Simuliert viele Würfe mit Blenders Rigid-Body-Physik und speichert die Bahnen (wuerfe.json).
# Aufruf: python wuerfe.py ANZAHL
import bpy, json, math, random, sys
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view

bpy.ops.wm.open_mainfile(filepath="/home/claude/blender/klassenzimmer.blend")
S = bpy.context.scene
FPS = 30
ENDE = 84
S.frame_start, S.frame_end = 1, ENDE

bpy.ops.rigidbody.world_add()
rbw = S.rigidbody_world
rbw.substeps_per_frame = 40
rbw.solver_iterations = 40
rbw.point_cache.frame_start, rbw.point_cache.frame_end = 1, ENDE

def passiv(name, form="BOX", reibung=0.6, sprung=0.5):
    o = bpy.data.objects[name]
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.rigidbody.object_add(type="PASSIVE")
    o.rigid_body.collision_shape = form
    o.rigid_body.friction = reibung
    o.rigid_body.restitution = sprung
    o.select_set(False)

passiv("Eigener Tisch")
passiv("Eigenes Heft", reibung=0.7, sprung=0.2)
passiv("Stift", form="CONVEX_HULL", reibung=0.5, sprung=0.2)
passiv("Boden")

W = bpy.data.objects["Würfel"]
bpy.context.view_layer.objects.active = W
W.select_set(True)
bpy.ops.rigidbody.object_add(type="ACTIVE")
rb = W.rigid_body
rb.collision_shape = "CONVEX_HULL"
rb.collision_margin = 0.0004
rb.mass = 0.02
rb.friction = 0.38
rb.restitution = 0.5
rb.linear_damping = 0.08
rb.angular_damping = 0.12
W.rotation_mode = "QUATERNION"

SEITEN = {1: Vector((0, 0, 1)), 6: Vector((0, 0, -1)), 2: Vector((1, 0, 0)), 5: Vector((-1, 0, 0)), 3: Vector((0, 1, 0)), 4: Vector((0, -1, 0))}
cam = S.camera
TISCH_Z = 0.76

def wurf(seed):
    r = random.Random(seed)
    W.animation_data_clear()
    # Start unterhalb des Bildes (Hand des Spielers), Flug nach vorne-oben auf den Tisch
    p0 = Vector((r.uniform(-0.05, 0.25), -0.34, r.uniform(0.80, 0.86)))
    v = Vector((r.uniform(-0.4, 0.15), r.uniform(0.95, 1.35), r.uniform(1.3, 1.75)))
    q0 = Quaternion(Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(), r.uniform(0, math.pi * 2))
    achse = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized()
    w = r.uniform(18, 32)  # rad/s
    for f in (1, 2, 3):
        dt = (f - 1) / FPS
        W.location = p0 + v * dt + Vector((0, 0, -0.5 * 9.81 * dt * dt))
        W.rotation_quaternion = Quaternion(achse, w * dt) @ q0
        W.keyframe_insert("location", frame=f)
        W.keyframe_insert("rotation_quaternion", frame=f)
        rb.kinematic = True
        rb.keyframe_insert("kinematic", frame=f)
    rb.kinematic = False
    rb.keyframe_insert("kinematic", frame=4)
    rbw.point_cache.frame_end = ENDE
    bpy.ops.ptcache.free_bake_all()
    S.frame_set(1)
    bahn = []
    for f in range(1, ENDE + 1):
        S.frame_set(f)
        m = W.matrix_world
        loc, rot, _ = m.decompose()
        bahn.append({"l": list(loc), "q": list(rot)})
    return bahn

def auswerten(bahn):
    loc = Vector(bahn[-1]["l"])
    q = Quaternion(bahn[-1]["q"])
    oben = max(SEITEN, key=lambda n: (q @ SEITEN[n]).z)
    gerade = (q @ SEITEN[oben]).z
    # Ruhe: ab welchem Bild bewegt er sich kaum noch
    ruhe = len(bahn)
    for i in range(len(bahn) - 1, 0, -1):
        d = (Vector(bahn[i]["l"]) - Vector(bahn[i - 1]["l"])).length
        dq = Quaternion(bahn[i]["q"]).rotation_difference(Quaternion(bahn[i - 1]["q"])).angle
        if d > 0.0004 or dq > 0.004:
            ruhe = i + 1
            break
    bild = world_to_camera_view(S, cam, loc)
    # Aufpralle: Wechsel der Fallrichtung nahe der Tischhöhe
    stoesse = []
    for i in range(2, len(bahn)):
        vz0 = bahn[i - 1]["l"][2] - bahn[i - 2]["l"][2]
        vz1 = bahn[i]["l"][2] - bahn[i - 1]["l"][2]
        if vz0 < -0.004 and vz1 > vz0 * 0.3 and bahn[i]["l"][2] < TISCH_Z + 0.05:
            stoesse.append({"bild": i, "staerke": round(min(1.0, -vz0 / 0.05), 2)})
    return {
        "oben": oben, "gerade": round(gerade, 4), "ruhe": ruhe, "ende": list(loc),
        "bild": [round(bild.x, 3), round(bild.y, 3)], "auf_tisch": abs(loc.z - (TISCH_Z + 0.025)) < 0.004,
        "stoesse": stoesse,
    }

anzahl = int(sys.argv[-1])
ergebnisse = []
for seed in range(anzahl):
    bahn = wurf(seed)
    a = auswerten(bahn)
    a["seed"] = seed
    a["bahn"] = bahn
    ergebnisse.append(a)
    print(seed, a["oben"], a["gerade"], a["ruhe"], a["bild"], a["auf_tisch"], len(a["stoesse"]), flush=True)

json.dump(ergebnisse, open("/home/claude/blender/wuerfe.json", "w"))
