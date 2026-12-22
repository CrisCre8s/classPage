# Stick-Skater – Blender-Quellen

Aus diesen Skripten entstehen die Bilder in `public/skater/`. Sie laufen mit Blender als Python-Modul (`pip install bpy`, getestet mit 5.3).

- **Look:** Comic. Die Farben sind flach mit drei Licht-Stufen (Emission, keine Lampen), im Schatten liegen Halbton-Punkte, die schwarzen Tuschelinien kommen von Freestyle.
- **Kacheln:**
  - Die Ortho-Kamera ist leicht gedreht und geneigt und so ausgerichtet, dass die Welt-x-Achse exakt waagerecht im Bild liegt.
  - Jedes Objekt existiert dreifach (x − 12, x, x + 12). Durchgehende Wände (`band`) sind stattdessen einmal dreifach breit.
  - Das Halbton-Raster hat eine ganze Zahl von Punkten pro Kachel. So passt jede Kachel nahtlos an die nächste.

```
python welten3d.py -- WELT EBENE     # WELT 0–5, EBENE fern|mitte → out/weltW-EBENE.png (1800×810)
python titel3d.py                    # Skater im Kickflip für den Startbildschirm → out/titel-skater.png
```

Danach werden die PNGs als WebP nach `public/skater/` gespeichert (`weltW-EBENE.webp`, `titel-skater.webp`, freigestellt).
