// Lernspiele auf dem Hub: ein Schulheft, dessen Deckel beim Klick aufklappt (die Spiele darunter haben
// Schiebetüren). Dahinter eine kleine Auswahl; einzelne Lernspiele lassen sich hier nicht anklicken,
// die ganze Fläche führt zur Übersicht auf /lernen.html.
import { zeichneVorschau } from "./games/vorschau.js";
import { KATALOG } from "./games/katalog.js";

const AUF_DEM_HUB = ["mongodb", "csharp", "subnetz"];

export function initLernHub() {
  const abteil = document.getElementById("lern-hub");
  const liste = document.getElementById("lern-hub-liste");
  const link = document.getElementById("lern-hub-link");
  const auf = document.getElementById("lern-hub-auf");
  const zu = document.getElementById("lern-hub-zu");
  if (!abteil || !liste || !link || !auf) return;

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lernspiele = KATALOG.filter((s) => s.kat === "lernen");
  const auswahl = AUF_DEM_HUB.map((id) => lernspiele.find((s) => s.id === id)).filter(Boolean);
  // falls eins fehlt: mit den nächsten Lernspielen auffüllen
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
  const label = link.querySelector(".heft-label");
  if (label) label.innerHTML = `Alle ${lernspiele.length} Lernspiele ansehen <svg class="i"><use href="#i-out" /></svg>`;
  link.setAttribute("aria-label", `Zur Lernspiele-Übersicht: ${lernspiele.length} Lernspiele`);
  const zaehler = document.getElementById("lern-hub-count");
  if (zaehler) zaehler.textContent = lernspiele.length;
  const vorschau = () => liste.querySelectorAll("[data-art]").forEach((c) => zeichneVorschau(c, c.dataset.art));
  vorschau();
  document.fonts?.load('16px "Press Start 2P"').then(vorschau);
  link.inert = true; // unter dem geschlossenen Deckel nicht per Tab erreichbar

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
    spaeter(() => link.focus({ preventScroll: true }), 950);
  });

  zu?.addEventListener("click", () => {
    abbrechen();
    // erst gehen die Kacheln weg, dann klappt der Deckel zurück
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
    }, 1100);
  });
}
