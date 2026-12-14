// Lernspiele auf dem Hub: ein Code-Cover. Beim Klick wird es Zeile für Zeile gelöscht (wie mit Backspace),
// beim Zuklappen tippen sich die Zeilen wieder ein. Dahinter eine kleine Auswahl; einzelne Lernspiele lassen
// sich hier nicht anklicken, die ganze Fläche führt zur Übersicht auf /lernen.html.
import { zeichneVorschau } from "./games/vorschau.js";
import { KATALOG } from "./games/katalog.js";

const AUF_DEM_HUB = ["mongodb", "csharp", "subnetz"];

// Jede Zeile: [Teile] mit Klasse für die Farbe (k = Kommentar, w = Schlüsselwort, s = Text, n = Zahl)
const ZEILEN = [
  [["k", "// Lernspiele · H-FI24-1B"]],
  [["w", "using "], ["", "Pruefungsstoff;"]],
  [["", "db.lernspiele."], ["w", "find"], ["", "({ klasse: "], ["s", "\"FI24\""], ["", " })"]],
  [["w", "SELECT "], ["", "* "], ["w", "FROM "], ["", "lernspiele "], ["w", "WHERE "], ["", "stufe = "], ["s", "'leicht'"], ["", ";"]],
  [["w", "for "], ["", "(int i = "], ["n", "0"], ["", "; i < "], ["n", "10"], ["", "; i++) Ueben(i);"]],
  [["", "netz = "], ["s", "\"10.4.77.9/26\""], ["", "  "], ["k", "// → 10.4.77.0"]],
  [["w", "public static "], ["", "int Doppelt(int x) => x * "], ["n", "2"], ["", ";"]],
  [["", "git commit -m "], ["s", "\"LK bestanden\""]],
  [["", "Lernen();"], ["cursor", ""]],
];

export function initLernHub() {
  const abteil = document.getElementById("lern-hub");
  const liste = document.getElementById("lern-hub-liste");
  const link = document.getElementById("lern-hub-link");
  const auf = document.getElementById("lern-hub-auf");
  const zu = document.getElementById("lern-hub-zu");
  const deckel = document.getElementById("lern-hub-code");
  if (!abteil || !liste || !link || !auf || !deckel) return;

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lernspiele = KATALOG.filter((s) => s.kat === "lernen");
  const auswahl = AUF_DEM_HUB.map((id) => lernspiele.find((s) => s.id === id)).filter(Boolean);
  for (const s of lernspiele) if (auswahl.length < 3 && !auswahl.includes(s)) auswahl.push(s);

  liste.innerHTML = auswahl
    .map(
      (s, i) => `
    <li class="lern-kachel" style="--i: ${i}">
      <canvas class="lern-art" data-art="${s.id}" aria-hidden="true"></canvas>
      <span class="lern-name">${esc(s.name)}</span>
      <span class="lern-text">${esc(s.kurz)}</span>
    </li>`,
    )
    .join("");
  const label = link.querySelector(".lern-label");
  if (label) label.innerHTML = `Alle ${lernspiele.length} Lernspiele ansehen <svg class="i"><use href="#i-out" /></svg>`;
  link.setAttribute("aria-label", `Zur Lernspiele-Übersicht: ${lernspiele.length} Lernspiele`);
  const zaehler = document.getElementById("lern-hub-count");
  if (zaehler) zaehler.textContent = lernspiele.length;
  const vorschau = () => liste.querySelectorAll("[data-art]").forEach((c) => zeichneVorschau(c, c.dataset.art));
  vorschau();
  document.fonts?.load('16px "Press Start 2P"').then(vorschau);

  // Code-Zeilen: --z = Position von oben, --r = Position von unten (fürs Zurücktippen)
  const n = ZEILEN.length;
  deckel.innerHTML = ZEILEN.map(
    (teile, i) =>
      `<div class="code-zeile" style="--z: ${i}; --r: ${n - 1 - i}"><span class="code-nr">${i + 1}</span><code>${teile
        .map(([k, t]) => (k === "cursor" ? `<i class="code-cursor"></i>` : k ? `<span class="c-${k}">${esc(t)}</span>` : esc(t)))
        .join("")}</code></div>`,
  ).join("") +
    // gut sichtbarer Knopf über dem Code, damit klar ist: das hier lässt sich öffnen
    `<span class="code-knopf"><svg class="i" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>Lernspiele öffnen</span>
    <span class="code-unter">${lernspiele.length} Lernspiele · Quiz, Rechnen, Code</span>`;
  link.inert = true; // unter dem Cover nicht per Tab erreichbar

  let timer = [];
  const spaeter = (fn, ms) => timer.push(setTimeout(fn, ms));
  const abbrechen = () => {
    timer.forEach(clearTimeout);
    timer = [];
  };

  auf.addEventListener("click", () => {
    abbrechen();
    abteil.classList.remove("zuklappen");
    abteil.classList.add("offen");
    auf.setAttribute("aria-expanded", "true");
    link.inert = false;
    if (zu) zu.hidden = false;
    spaeter(() => link.focus({ preventScroll: true }), 900);
  });

  zu?.addEventListener("click", () => {
    abbrechen();
    abteil.classList.add("zuklappen");
    link.inert = true;
    zu.hidden = true;
    spaeter(() => {
      abteil.classList.remove("offen");
      auf.setAttribute("aria-expanded", "false");
    }, 200);
    spaeter(() => {
      abteil.classList.remove("zuklappen");
      auf.focus({ preventScroll: true });
    }, 1000);
  });
}
