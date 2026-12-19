# Kopiert Videos und Bilder (Quer- und Hochformat) in die Webseite und schreibt games/spielwuerfel-daten.js.
import json, os, shutil
from PIL import Image

ZIEL = "/home/claude/classpage/public/wuerfel"
os.makedirs(ZIEL, exist_ok=True)

def variante(basis, auswahl_datei, praefix, platte_name):
    auswahl = json.load(open(auswahl_datei))
    Image.open(f"{basis}/platte.png").convert("RGB").save(f"{ZIEL}/{platte_name}", quality=86)
    daten = []
    for i, w in enumerate(auswahl):
        for endung in (".mp4", ".webm", "-ende.jpg"):
            shutil.copy(f"{basis}/mp4/wurf{i:02d}{endung}", f"{ZIEL}/{praefix}{i:02d}{endung}")
        daten.append({"zahl": w["oben"], "datei": f"{praefix}{i:02d}", "ende": f"{praefix}{i:02d}-ende.jpg",
                      "x": round(w["bild"][0], 3), "stoesse": [[s["bild"], s["staerke"]] for s in w["stoesse"]]})
    return daten, auswahl

quer, auswahl_quer = variante("/home/claude/blender/out", "/home/claude/blender/auswahl.json", "wurf", "klassenzimmer.jpg")
hoch = []
if os.path.exists("/home/claude/blender/out_hoch/mp4/wurf11.mp4"):
    hoch, _ = variante("/home/claude/blender/out_hoch", "/home/claude/blender/auswahl_hoch.json", "hoch", "klassenzimmer-hoch.jpg")

# Vorschau für die Spielkarte: Ausschnitt um den liegenden Würfel aus einem Endbild (2:1)
ende = Image.open("/home/claude/blender/out/mp4/wurf00-ende.jpg")
bx, by = auswahl_quer[0]["bild"]
cx, cy = bx * ende.width, (1 - by) * ende.height
bw, bh = 640, 320
x0 = int(min(max(cx - bw / 2, 0), ende.width - bw))
y0 = int(min(max(cy - bh * 0.62, 0), ende.height - bh))
ende.crop((x0, y0, x0 + bw, y0 + bh)).resize((480, 240), Image.LANCZOS).save(f"{ZIEL}/vorschau.jpg", quality=84)

zeile = lambda d: "  " + json.dumps(d, ensure_ascii=False)
open("/home/claude/classpage/games/spielwuerfel-daten.js", "w").write(
    "// Erzeugt aus der Blender-Simulation: je Wurf die Zahl oben, Video, Endbild, x = wo der Würfel liegen bleibt (0–1)\n"
    "// und Aufprall-Bilder (Bild-Nr., Stärke). WUERFE = Querformat 960×600, WUERFE_HOCH = Hochformat 640×1088 fürs Handy.\n"
    f"export const WUERFE = [\n{','.join(chr(10) + zeile(d) for d in quer).lstrip(chr(10))},\n];\n\n"
    f"export const WUERFE_HOCH = [\n{','.join(chr(10) + zeile(d) for d in hoch).lstrip(chr(10))}{',' if hoch else ''}\n];\n")
print(sum(os.path.getsize(f"{ZIEL}/{f}") for f in os.listdir(ZIEL)) // 1024, "KB")
