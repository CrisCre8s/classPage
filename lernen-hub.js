// Lernspiele auf dem Hub: eigene Fläche über den Spielen. Jede Kachel startet das Lernspiel
// direkt auf der Lernseite (lernen.html#id).
import { zeichneVorschau } from "./games/vorschau.js";
import { KATALOG } from "./games/katalog.js";

export function initLernHub() {
  const liste = document.getElementById("lern-hub-liste");
  if (!liste) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lernspiele = KATALOG.filter((s) => s.kat === "lernen");
  liste.innerHTML = lernspiele
    .map(
      (s) => `
    <li>
      <a class="lern-kachel" href="/lernen.html#${s.id}">
        <canvas class="lern-art" data-art="${s.id}" aria-hidden="true"></canvas>
        <span class="lern-name">${esc(s.name)}</span>
        <span class="lern-text">${esc(s.kurz)}</span>
      </a>
    </li>`,
    )
    .join("");
  const zaehler = document.getElementById("lern-hub-count");
  if (zaehler) zaehler.textContent = lernspiele.length;
  const vorschau = () => liste.querySelectorAll("[data-art]").forEach((c) => zeichneVorschau(c, c.dataset.art));
  vorschau();
  document.fonts?.load('16px "Press Start 2P"').then(vorschau); // Texte in den Vorschauen brauchen die Pixelschrift
}
