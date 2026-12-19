# Spielwürfel – Blender-Quellen

Mit diesen Skripten entstehen die Videos in `public/wuerfel/`. Sie laufen mit Blender als Python-Modul
(`pip install bpy`, getestet mit Blender 5.3) und ffmpeg. Die Pfade in den Skripten zeigen auf
`/home/claude/blender`, vor dem Ausführen anpassen.

1. `python szene.py`: baut das Klassenzimmer, den Würfel (abgerundet, eingelassene Augen) und die Kamera und speichert `klassenzimmer.blend`.
2. `python wuerfe.py 300`: simuliert 300 Würfe mit Rigid-Body-Physik und speichert die Bahnen samt oben liegender Zahl.
3. Je Zahl zwei Würfe auswählen (`auswahl.json`). Sie müssen auf dem Tisch liegen bleiben und gut im Bild sein.
4. `python rendern.py -- platte` rendert den Hintergrund einmal (Cycles). `python rendern.py -- wurf N` rendert je Bild nur den Ausschnitt um Würfel und Schatten.
5. `python3 zusammen.py 0 1 … 11`: setzt die Ausschnitte weich in den Hintergrund ein und baut MP4 (H.264) und WebM (VP9).
6. `python3 export.py`: kopiert die Dateien nach `public/wuerfel/` und schreibt `games/spielwuerfel-daten.js`.

## Hochformat fürs Handy

Fürs Handy gibt es eine eigene Fassung mit anderem Kamerawinkel (`hoch.py`, 640×1088). Sie zeigt die Tafel oben, darunter Raum und Tisch, und der Würfel wirkt größer.

1. `python auswahl_hoch.py`: wählt aus denselben simulierten Würfen je Zahl zwei, die im Hochformat gut im Bild liegen (`auswahl_hoch.json`).
2. `HOCH=1 python rendern.py -- platte` und `HOCH=1 python rendern.py -- wurf N` rendern nach `out_hoch/`.
3. `HOCH=1 python3 zusammen.py 0 … 11` und danach `python3 export.py` erzeugen die `hoch*`-Dateien und `WUERFE_HOCH`.
