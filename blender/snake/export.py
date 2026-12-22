# Packt alle Sprites in einen Atlas und schreibt die Daten fürs Spiel.
import json, os
from PIL import Image
OUT, SEITE = "/home/claude/snake3d/out", "/home/claude/classpage"
Z, SP = 192, 8
namen = [f"glied{i}" for i in range(6)] + "donut ei ente burger melone pilz toaster kaktus kegel uhr geist portal".split() + [f"kopf{o}-{i}" for o in (0, 1) for i in range(16)]
atlas = Image.new("RGBA", (Z * SP, Z * -(-len(namen) // SP)))
for n, name in enumerate(namen):
    datei = f"kopf{name[4]}-{int(name[6:]):02d}" if name.startswith("kopf") else name
    atlas.paste(Image.open(f"{OUT}/{datei}.png").convert("RGBA").resize((Z, Z), Image.LANCZOS), (n % SP * Z, n // SP * Z))
os.makedirs(f"{SEITE}/public/snake", exist_ok=True)
atlas.save(f"{SEITE}/public/snake/fieber.webp", quality=88, method=6)
Image.open(f"{OUT}/boden.png").convert("RGB").save(f"{SEITE}/public/snake/fieber-boden.webp", quality=80, method=6)
d = json.load(open(f"{OUT}/daten.json"))
daten = {"zelle": Z, "spalten": SP, "felder": 2.5, "anker": d["anker"], "augeR": d["augeR"], "augen": [d["augen"][str(i)] for i in range(16)], "index": {n: i for i, n in enumerate(namen)}}
open(f"{SEITE}/games/snake-fieber-daten.js", "w").write("// Erzeugt von blender/snake/export.py: Lage der Sprites im Atlas, Bodenpunkt (anker) und Augenmitten je Blickrichtung (0–1).\nexport const ATLAS = " + json.dumps(daten) + ";\n")
print([(f, os.path.getsize(f"{SEITE}/public/snake/{f}") // 1024) for f in os.listdir(f"{SEITE}/public/snake")])
