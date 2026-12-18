# Kopiert Videos und Bilder in die Webseite und schreibt games/spielwuerfel-daten.js.
import json, os, shutil
from PIL import Image

B = "/home/claude/blender/out"
ZIEL = "/home/claude/classpage/public/wuerfel"
os.makedirs(ZIEL, exist_ok=True)
auswahl = json.load(open("/home/claude/blender/auswahl.json"))
Image.open(f"{B}/platte.png").convert("RGB").save(f"{ZIEL}/klassenzimmer.jpg", quality=86)
daten = []
for i, w in enumerate(auswahl):
    shutil.copy(f"{B}/mp4/wurf{i:02d}.mp4", f"{ZIEL}/wurf{i:02d}.mp4")
    shutil.copy(f"{B}/mp4/wurf{i:02d}.webm", f"{ZIEL}/wurf{i:02d}.webm")
    shutil.copy(f"{B}/mp4/wurf{i:02d}-ende.jpg", f"{ZIEL}/wurf{i:02d}-ende.jpg")
    daten.append({"zahl": w["oben"], "datei": f"wurf{i:02d}", "ende": f"wurf{i:02d}-ende.jpg",
                  "x": round(w["bild"][0], 3), "stoesse": [[s["bild"], s["staerke"]] for s in w["stoesse"]]})
# Vorschau für die Spielkarte: Ausschnitt um den liegenden Würfel aus einem Endbild (2:1)
ende = Image.open(f"{B}/mp4/wurf00-ende.jpg")
bx, by = auswahl[0]["bild"]
cx, cy = bx * ende.width, (1 - by) * ende.height
bw, bh = 640, 320
x0 = int(min(max(cx - bw / 2, 0), ende.width - bw))
y0 = int(min(max(cy - bh * 0.62, 0), ende.height - bh))
ende.crop((x0, y0, x0 + bw, y0 + bh)).resize((480, 240), Image.LANCZOS).save(f"{ZIEL}/vorschau.jpg", quality=84)

zeilen = ",\n".join("  " + json.dumps(d, ensure_ascii=False) for d in daten)
open("/home/claude/classpage/games/spielwuerfel-daten.js", "w").write(
    "// Erzeugt aus der Blender-Simulation: je Wurf die Zahl oben, Video, Endbild, x = wo der Würfel liegen bleibt (0–1) und Aufprall-Bilder (Bild-Nr., Stärke).\n"
    f"export const WUERFE = [\n{zeilen},\n];\n")
print(sum(os.path.getsize(f"{ZIEL}/{f}") for f in os.listdir(ZIEL)) // 1024, "KB")
