// Gemeinsamer Rahmen für alle Seiten: Sternenfeld, POWER-Schalter und Void-Funktion.
import { initCanvas, startCanvas } from "./canvas.js";
import { initVoid } from "./void.js";

const listeners = [];

// Andere Module können reagieren, wenn die Seite aus- oder eingeschaltet wird
export function onPower(fn) {
  listeners.push(fn);
}

function initPower() {
  const btn = document.getElementById("power-btn");
  if (!btn) return;
  let an = true;
  let ende;
  // dünne Lichtlinie für den Röhren-Effekt (ersetzt den teuren Helligkeitsfilter auf der ganzen Seite)
  const blitz = document.createElement("div");
  blitz.className = "crt-blitz";
  blitz.setAttribute("aria-hidden", "true");
  document.body.append(blitz);

  btn.addEventListener("click", () => {
    an = !an;
    // Erst sofort nach oben (Schalter bleibt erreichbar, Handy), dann nur den sichtbaren Teil animieren
    if (!an) window.scrollTo({ top: 0, behavior: "instant" });
    const body = document.body;
    body.classList.add("crt-laeuft");
    clearTimeout(ende);
    ende = setTimeout(() => body.classList.remove("crt-laeuft"), 650);
    btn.setAttribute("aria-pressed", String(an));
    btn.classList.toggle("is-on", an);
    body.classList.toggle("power-off", !an);
    body.classList.toggle("power-on", an);
    listeners.forEach((fn) => fn(an));
  });
}

export function initShell() {
  initPower();
  if (initCanvas()) {
    startCanvas();
    initVoid();
  }
}
