# Snake „Fiebertraum“ – Blender-Quellen

Läuft mit Blender als Python-Modul (`pip install bpy`, getestet mit 5.3) und Pillow. Die Pfade in den Skripten zeigen auf `/home/claude/snake3d`, vorher anpassen und den Ordner `out/` anlegen.

1. `python fieber.py -- alles` rendert alles nach `out/`. Einzelnes geht auch, z. B. `python fieber.py -- ente toaster` oder `-- kopf` / `-- boden`.
2. `python3 export.py` packt die Sprites in `public/snake/fieber.webp`, speichert den Boden und schreibt `games/snake-fieber-daten.js`.

Neues Essen: Funktion in `fieber.py` anlegen, in `DINGE` und in `export.py` eintragen, dann in `games/snake-fieber.js` zur Liste `ESSEN` hinzufügen (und dort die `% 6` anpassen).

Die Pupillen sind nicht gerendert. Das Spiel malt sie live, damit die Augen dem Essen folgen.
