// Lernspiele auf dem Hub: immer drei Kacheln, mit ‹ › (oder Wischen) zur nächsten Seite.
// Beim Umblättern schaltet die Fläche wie ein alter Röhrenmonitor um.
import { zeichneVorschau } from "./games/vorschau.js";
import { KATALOG } from "./games/katalog.js";

const PRO_SEITE = 3;

export function initLernHub() {
  const liste = document.getElementById("lern-hub-liste");
  if (!liste) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const lernspiele = KATALOG.filter((s) => s.kat === "lernen");
  const seiten = Math.ceil(lernspiele.length / PRO_SEITE);
  const zurueck = document.getElementById("lern-hub-zurueck");
  const vor = document.getElementById("lern-hub-vor");
  const anzeige = document.getElementById("lern-hub-seite");
  const zaehler = document.getElementById("lern-hub-count");
  if (zaehler) zaehler.textContent = lernspiele.length;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  let seite = 0;
  let laeuft = false;

  function zeige() {
    const teil = lernspiele.slice(seite * PRO_SEITE, seite * PRO_SEITE + PRO_SEITE);
    liste.innerHTML = teil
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
    liste.querySelectorAll("[data-art]").forEach((c) => zeichneVorschau(c, c.dataset.art));
    anzeige.innerHTML = Array.from({ length: seiten }, (_, i) => `<i class="${i === seite ? "an" : ""}"></i>`).join("");
    anzeige.setAttribute("aria-label", `Seite ${seite + 1} von ${seiten}`);
    liste.setAttribute("aria-label", `Lernspiele ${seite * PRO_SEITE + 1} bis ${seite * PRO_SEITE + teil.length} von ${lernspiele.length}`);
  }

  // Umschalten: Bild fällt zu einer hellen Linie zusammen, neue Kacheln „booten“ wieder auf
  function blaettern(schritt) {
    if (laeuft) return;
    const neu = (seite + schritt + seiten) % seiten;
    if (ruhig.matches) {
      seite = neu;
      zeige();
      return;
    }
    laeuft = true;
    liste.classList.add("kanal-aus");
    setTimeout(() => {
      seite = neu;
      zeige();
      liste.classList.remove("kanal-aus");
      liste.classList.add("kanal-an");
      setTimeout(() => {
        liste.classList.remove("kanal-an");
        laeuft = false;
      }, 320);
    }, 170);
  }
  zurueck?.addEventListener("click", () => blaettern(-1));
  vor?.addEventListener("click", () => blaettern(1));

  // Wischen auf dem Handy
  let start = null;
  liste.addEventListener("touchstart", (e) => (start = e.touches[0]), { passive: true });
  liste.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) blaettern(dx < 0 ? 1 : -1);
  });

  zeige();
  document.fonts?.load('16px "Press Start 2P"').then(() => liste.querySelectorAll("[data-art]").forEach((c) => zeichneVorschau(c, c.dataset.art)));
}
