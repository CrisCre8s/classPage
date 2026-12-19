// Erzeugt aus der Blender-Simulation: je Wurf die Zahl oben, Video, Endbild, x = wo der Würfel liegen bleibt (0–1)
// und Aufprall-Bilder (Bild-Nr., Stärke). WUERFE = Querformat 960×600, WUERFE_HOCH = Hochformat 640×1088 fürs Handy.
export const WUERFE = [
  {"zahl": 1, "datei": "wurf00", "ende": "wurf00-ende.jpg", "x": 0.566, "stoesse": [[11, 1.0], [12, 0.18], [14, 0.19], [17, 0.09]]},
  {"zahl": 1, "datei": "wurf01", "ende": "wurf01-ende.jpg", "x": 0.647, "stoesse": [[11, 0.59], [15, 0.09]]},
  {"zahl": 2, "datei": "wurf02", "ende": "wurf02-ende.jpg", "x": 0.449, "stoesse": [[12, 0.91], [15, 0.2], [19, 0.08]]},
  {"zahl": 2, "datei": "wurf03", "ende": "wurf03-ende.jpg", "x": 0.748, "stoesse": [[13, 0.87], [18, 0.13]]},
  {"zahl": 3, "datei": "wurf04", "ende": "wurf04-ende.jpg", "x": 0.644, "stoesse": [[12, 1.0], [14, 0.1], [16, 0.11]]},
  {"zahl": 3, "datei": "wurf05", "ende": "wurf05-ende.jpg", "x": 0.499, "stoesse": [[11, 1.0], [17, 0.09]]},
  {"zahl": 4, "datei": "wurf06", "ende": "wurf06-ende.jpg", "x": 0.584, "stoesse": [[10, 0.86], [13, 0.1]]},
  {"zahl": 4, "datei": "wurf07", "ende": "wurf07-ende.jpg", "x": 0.482, "stoesse": [[12, 0.98], [19, 0.11]]},
  {"zahl": 5, "datei": "wurf08", "ende": "wurf08-ende.jpg", "x": 0.51, "stoesse": [[12, 0.91], [16, 0.13]]},
  {"zahl": 5, "datei": "wurf09", "ende": "wurf09-ende.jpg", "x": 0.742, "stoesse": [[13, 0.5], [16, 0.2]]},
  {"zahl": 6, "datei": "wurf10", "ende": "wurf10-ende.jpg", "x": 0.46, "stoesse": [[12, 1.0], [16, 0.15]]},
  {"zahl": 6, "datei": "wurf11", "ende": "wurf11-ende.jpg", "x": 0.742, "stoesse": [[11, 0.3], [14, 0.08]]},
];

export const WUERFE_HOCH = [
  {"zahl": 1, "datei": "hoch00", "ende": "hoch00-ende.jpg", "x": 0.612, "stoesse": [[11, 1.0], [12, 0.18], [14, 0.19], [17, 0.09]]},
  {"zahl": 1, "datei": "hoch01", "ende": "hoch01-ende.jpg", "x": 0.482, "stoesse": [[13, 0.51], [20, 0.11]]},
  {"zahl": 2, "datei": "hoch02", "ende": "hoch02-ende.jpg", "x": 0.576, "stoesse": [[12, 1.0], [13, 0.17], [18, 0.1]]},
  {"zahl": 2, "datei": "hoch03", "ende": "hoch03-ende.jpg", "x": 0.413, "stoesse": [[12, 0.91], [15, 0.2], [19, 0.08]]},
  {"zahl": 3, "datei": "hoch04", "ende": "hoch04-ende.jpg", "x": 0.745, "stoesse": [[12, 1.0], [14, 0.1], [16, 0.11]]},
  {"zahl": 3, "datei": "hoch05", "ende": "hoch05-ende.jpg", "x": 0.577, "stoesse": [[12, 1.0], [13, 0.1]]},
  {"zahl": 4, "datei": "hoch06", "ende": "hoch06-ende.jpg", "x": 0.511, "stoesse": [[12, 1.0], [16, 0.16], [18, 0.13]]},
  {"zahl": 4, "datei": "hoch07", "ende": "hoch07-ende.jpg", "x": 0.643, "stoesse": [[10, 0.86], [13, 0.1]]},
  {"zahl": 5, "datei": "hoch08", "ende": "hoch08-ende.jpg", "x": 0.366, "stoesse": [[12, 1.0], [13, 0.12], [16, 0.17]]},
  {"zahl": 5, "datei": "hoch09", "ende": "hoch09-ende.jpg", "x": 0.517, "stoesse": [[12, 0.91], [16, 0.13]]},
  {"zahl": 6, "datei": "hoch10", "ende": "hoch10-ende.jpg", "x": 0.534, "stoesse": [[12, 1.0], [13, 0.18]]},
  {"zahl": 6, "datei": "hoch11", "ende": "hoch11-ende.jpg", "x": 0.697, "stoesse": [[12, 0.62], [15, 0.09]]},
];
