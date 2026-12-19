# Wählt aus den simulierten Würfen je Zahl zwei, die im Hochformat-Ausschnitt gut liegen.
import bpy, json, sys
from collections import defaultdict
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
sys.path.insert(0, "/home/claude/blender")
from hoch import hochformat
bpy.ops.wm.open_mainfile(filepath="/home/claude/blender/klassenzimmer.blend")
S = bpy.context.scene
hochformat(S, 1.13, -0.18, 40, 22, 0.2)
cam = S.camera
d = json.load(open("/home/claude/blender/wuerfe.json"))
nach = defaultdict(list)
for a in d:
    if not (a["auf_tisch"] and a["gerade"] > 0.999):
        continue
    v = world_to_camera_view(S, cam, Vector(a["ende"]))
    a["bild"] = [round(v.x, 3), round(v.y, 3)]
    if 0.25 < v.x < 0.75 and 0.10 < v.y < 0.34:
        nach[a["oben"]].append(a)
auswahl = []
for n in range(1, 7):
    kand = sorted(nach[n], key=lambda a: -(min(a["ruhe"], 40) + 6 * len(a["stoesse"])))
    gew = []
    for a in kand:
        if gew and abs(gew[0]["bild"][0] - a["bild"][0]) < 0.12:
            continue
        gew.append(a)
        if len(gew) == 2:
            break
    for a in gew:
        a["laenge"] = min(len(a["bahn"]), a["ruhe"] + 14)
        auswahl.append(a)
        print(n, a["seed"], a["bild"], a["ruhe"], len(a["stoesse"]), len(nach[n]))
json.dump(auswahl, open("/home/claude/blender/auswahl_hoch.json", "w"))
print(len(auswahl), sum(min(a["laenge"], a["ruhe"] + 2) for a in auswahl))
