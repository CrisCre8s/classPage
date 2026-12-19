# Setzt die gerenderten Ausschnitte weich in den Hintergrund ein und baut je Wurf ein MP4.
# Aufruf: python3 zusammen.py INDEX [INDEX …]
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

HOCH = os.environ.get("HOCH") == "1"
BASIS = "/home/claude/blender/out_hoch" if HOCH else "/home/claude/blender/out"
platte = np.asarray(Image.open(f"{BASIS}/platte.png").convert("RGB")).astype(np.float32)
H, B = platte.shape[:2]
auswahl = json.load(open("/home/claude/blender/auswahl_hoch.json" if HOCH else "/home/claude/blender/auswahl.json"))
os.makedirs(f"{BASIS}/mp4", exist_ok=True)

def maske(r):
    x0, x1, y0, y1 = r
    px0, px1 = int(x0 * B), int(round(x1 * B))
    py0, py1 = int((1 - y1) * H), int(round((1 - y0) * H))
    m = Image.new("L", (B, H), 0)
    # Rand nach innen weich ausblenden (an Bildkanten nicht nötig)
    innen = 10
    m.paste(255, (px0 + (innen if px0 > 0 else 0), py0 + (innen if py0 > 0 else 0),
                  px1 - (innen if px1 < B else 0), py1 - (innen if py1 < H else 0)))
    m = m.filter(ImageFilter.GaussianBlur(4))
    return np.asarray(m).astype(np.float32)[..., None] / 255.0

for idx in map(int, sys.argv[1:]):
    w = auswahl[idx]
    ordner = f"{BASIS}/wurf{idx:02d}"
    rahmen = json.load(open(f"{ordner}/rahmen.json"))
    tmp = f"{ordner}/jpg"
    os.makedirs(tmp, exist_ok=True)
    letztes = None
    for f in range(1, w["laenge"] + 1):
        r = rahmen.get(str(f))
        pfad = f"{ordner}/{f:03d}.png"
        if r and os.path.exists(pfad):
            bild = np.asarray(Image.open(pfad).convert("RGB")).astype(np.float32)
            m = maske(r)
            out = platte * (1 - m) + bild * m
            letztes = out
        elif letztes is not None and f > w["ruhe"]:
            out = letztes  # Würfel liegt still: letztes Bild halten
        else:
            out = platte
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(f"{tmp}/{f:03d}.jpg", quality=94)
    # Endbild extra als Standbild (für die Anzeige im Ruhezustand)
    Image.open(f"{tmp}/{w['laenge']:03d}.jpg").save(f"{BASIS}/mp4/wurf{idx:02d}-ende.jpg", quality=86)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", f"{tmp}/%03d.jpg",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                    f"{BASIS}/mp4/wurf{idx:02d}.mp4"], check=True)
    # WebM (VP9) für Browser ohne H.264
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "30", "-i", f"{tmp}/%03d.jpg",
                    "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2",
                    f"{BASIS}/mp4/wurf{idx:02d}.webm"], check=True)
    print("fertig", idx, os.path.getsize(f"{BASIS}/mp4/wurf{idx:02d}.mp4"))
