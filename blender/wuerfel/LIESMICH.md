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
