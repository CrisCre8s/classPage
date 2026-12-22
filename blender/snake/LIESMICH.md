# Snake: „Fiebertraum“ und „Zombie-Apokalypse“ – Blender-Quellen

Läuft mit Blender als Python-Modul (`pip install bpy`, getestet mit 5.3) und Pillow. Die Pfade in den Skripten zeigen auf `/home/claude/snake3d`, vorher anpassen und die Ordner `out/` und `out-zombie/` anlegen.

1. `python fieber.py -- alles` rendert alles nach `out/`. Einzelnes geht auch, z. B. `python fieber.py -- ente toaster` oder `-- kopf` / `-- boden`.
   Die Zombie-Apokalypse genauso mit `python zombie.py -- alles` (nach `out-zombie/`). `zombie.py` nutzt Kamera, Licht und Grundformen aus `fieber.py`.
2. `python3 export.py fieber` bzw. `python3 export.py zombie` packt die Sprites nach `public/snake/` und schreibt `games/snake-…-daten.js`.

Menschen werden je dreimal gedreht (`v` vorn, `s` Seite, `h` hinten) mit drei Laufbildern gerendert, Die Schlange besteht aus fünf Körperstücken in acht Winkeln (`koerper`), einem Schwanz und dem Kopf in je 16 Richtungen. Blutlachen heißen `blut0`–`blut5`.

Neues Essen: Funktion im Skript anlegen, in die Namensliste (`DINGE` bzw. `NAMEN`) und in `export.py` eintragen, dann in `games/snake-fieber.js` beim Design unter `essen` hinzufügen (und dort die `% 6` anpassen).

Die Pupillen sind nicht gerendert. Das Spiel malt sie live, damit die Augen dem Essen folgen.
