# Rendert den Hintergrund (ohne Würfel) und die ausgewählten Würfe als Bildausschnitte.
# Aufruf: python rendern.py platte | python rendern.py wurf INDEX | python rendern.py test
import bpy, json, math, os, sys
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view

bpy.ops.wm.open_mainfile(filepath="/home/claude/blender/klassenzimmer.blend")
S = bpy.context.scene
S.render.use_persistent_data = True
S.cycles.samples = 24
S.cycles.adaptive_threshold = 0.03
S.cycles.max_bounces = 4
S.cycles.diffuse_bounces = 2
S.cycles.glossy_bounces = 2
S.cycles.transmission_bounces = 2
S.cycles.caustics_reflective = False
S.cycles.caustics_refractive = False
S.render.resolution_x, S.render.resolution_y = 960, 600  # Hochformat setzt weiter unten 640×1088
S.cycles.use_denoising = True
S.cycles.denoiser = "OPENIMAGEDENOISE"
S.render.resolution_percentage = 100
S.render.image_settings.file_format = "PNG"
S.render.image_settings.color_mode = "RGB"
S.render.use_motion_blur = True
S.render.motion_blur_shutter = 0.5
HOCH = os.environ.get("HOCH") == "1"
if HOCH:
    sys.path.insert(0, "/home/claude/blender")
    from hoch import hochformat
    hochformat(S, 1.13, -0.18, 40, 22, 0.2)
W = bpy.data.objects["Würfel"]
W.rotation_mode = "QUATERNION"
cam = S.camera
OUT = "/home/claude/blender/out_hoch" if HOCH else "/home/claude/blender/out"
os.makedirs(OUT, exist_ok=True)

modus = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else sys.argv[-1]

def setze_bahn(bahn):
    W.animation_data_clear()
    for i, b in enumerate(bahn):
        W.location = b["l"]
        W.rotation_quaternion = b["q"]
        W.keyframe_insert("location", frame=i + 1)
        W.keyframe_insert("rotation_quaternion", frame=i + 1)

def rahmen(frame, bahn):
    """Bildausschnitt in Pixeln um Würfel und Schatten (auch mit Bewegungsunschärfe)."""
    pts = []
    for f in (frame - 1, frame, frame + 1):
        b = bahn[max(0, min(len(bahn) - 1, f - 1))]
        p = Vector(b["l"])
        for dx in (-0.045, 0.045):
            for dy in (-0.045, 0.045):
                for dz in (-0.03, 0.05):
                    pts.append(p + Vector((dx, dy, dz)))
        # Schatten fällt nach rechts hinten (Fensterlicht von links) auf den Tisch
        pts.append(Vector((p.x + 0.12, p.y + 0.06, 0.76)))
        pts.append(Vector((p.x - 0.03, p.y - 0.03, 0.76)))
    xs, ys = [], []
    for q in pts:
        v = world_to_camera_view(S, cam, q)
        if v.z <= 0:
            continue
        xs.append(v.x)
        ys.append(v.y)
    if not xs:
        return None
    # Unschärfe vorne (nah an der Kamera) braucht viel Rand
    nah = (Vector(bahn[frame - 1]["l"]) - cam.location).length
    rand = 0.04 + max(0, 0.5 - nah) * 0.5
    x0, x1 = max(0, min(xs) - rand), min(1, max(xs) + rand)
    y0, y1 = max(0, min(ys) - rand * 1.6), min(1, max(ys) + rand * 1.6)
    if x1 <= 0 or y1 <= 0 or x0 >= 1 or y0 >= 1:
        return None
    return x0, x1, y0, y1

if modus == "platte":
    W.hide_render = True
    S.cycles.samples = 384
    S.cycles.adaptive_threshold = 0.006
    S.render.filepath = f"{OUT}/platte.png"
    bpy.ops.render.render(write_still=True)

elif modus in ("wurf", "test"):
    auswahl = json.load(open("/home/claude/blender/auswahl_hoch.json" if HOCH else "/home/claude/blender/auswahl.json"))
    idx = int(sys.argv[-1]) if modus == "wurf" else 0
    w = auswahl[idx]
    bahn = w["bahn"]
    setze_bahn(bahn)
    S.render.use_border = True
    S.render.use_crop_to_border = False
    S.render.film_transparent = False
    ordner = f"{OUT}/wurf{idx:02d}"
    os.makedirs(ordner, exist_ok=True)
    letzte = w["laenge"]
    bilder = range(1, min(letzte, w["ruhe"] + 2) + 1) if modus == "wurf" else [10, 11, 30]
    rahmen_log = {}
    for f in bilder:
        S.frame_set(f)
        r = rahmen(f, bahn)
        if r is None:
            rahmen_log[f] = None
            continue
        x0, x1, y0, y1 = r
        S.render.border_min_x, S.render.border_max_x = x0, x1
        S.render.border_min_y, S.render.border_max_y = y0, y1
        S.render.filepath = f"{ordner}/{f:03d}.png"
        bpy.ops.render.render(write_still=True)
        rahmen_log[f] = [x0, x1, y0, y1]
    json.dump(rahmen_log, open(f"{ordner}/rahmen.json", "w"))
