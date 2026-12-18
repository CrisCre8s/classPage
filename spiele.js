import "./style.css";
import { initShell, onPower } from "./shell.js";
import { passeCanvas, zeichneVorschau } from "./games/vorschau.js";
import { laderHtml } from "./lader.js";
import { KATALOG, KATEGORIEN, NACH_ID } from "./games/katalog.js";
import { belohne, limitErreicht as hdLimit, MUENZE as HD_MUENZE, HIGHSCORE as HD_HIGHSCORE, stand as hdStand, fmt as hdFmt, beiAenderung as hdAenderung } from "./games/casino-konto.js";
import { ABZEICHEN, stil as preisStil } from "./games/preise.js";

// Spiele werden erst geladen, wenn man sie startet (der Hub bleibt schnell)
const LADER = {
  pong: () => import("./games/pong.js"),
  schach: () => import("./games/schach.js"),
  bits: () => import("./games/bits.js"),
  snake: () => import("./games/snake.js"),
  minen: () => import("./games/minen.js"),
  z2048: () => import("./games/z2048.js"),
  vier: () => import("./games/vier.js"),
  mauer: () => import("./games/mauer.js"),
  skate: () => import("./games/skater/index.js"),
  schlagzeug: () => import("./games/schlagzeug.js"),
  spielwuerfel: () => import("./games/spielwuerfel.js"),
  binaer: () => import("./games/binaer.js"),
  subnetz: () => import("./games/subnetz.js"),
  befehle: () => import("./games/befehle.js"),
  ports: () => import("./games/ports.js"),
  bloecke: () => import("./games/bloecke.js"),
  flatter: () => import("./games/flatter.js"),
  invasion: () => import("./games/invasion.js"),
  billard: () => import("./games/billard.js"),
  bubble: () => import("./games/bubble.js"),
  sudoku: () => import("./games/sudoku.js"),
  wuerfel: () => import("./games/wuerfel.js"),
  ttt: () => import("./games/ttt.js"),
  pfand: () => import("./games/pfand.js"),
  ente: () => import("./games/ente.js"),
  automat: () => import("./games/casino.js").then((m) => m.fuer("automat")),
  gluecksrad: () => import("./games/casino.js").then((m) => m.fuer("gluecksrad")),
  blackjack: () => import("./games/casino.js").then((m) => m.fuer("blackjack")),
  roulette: () => import("./games/casino.js").then((m) => m.fuer("roulette")),
  "casino-shop": () => import("./games/casino.js").then((m) => m.fuer("casino-shop")),
  csharp: () => import("./games/csharp.js"),
  mongodb: () => import("./games/mongodb.js"),
  osi: () => import("./games/osi.js"),
  sql: () => import("./games/sql.js"),
  gatter: () => import("./games/gatter.js"),
  memory: () => import("./games/memory.js"),
};
const STUFEN = { lernen: "Lernen", leicht: "Leicht", mittel: "Mittel", schwer: "Schwer" };
// „Lernen“ gibt es nur bei Spielen, die einen Lernmodus haben (lernStufe im Katalog)
const stufenFuer = (info) => Object.entries(STUFEN).filter(([id]) => id !== "lernen" || info.lernStufe);

// ---------- Bestwerte (pro Gerät) ----------
function lese(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
function schreibe(key, wert) {
  try {
    localStorage.setItem(key, JSON.stringify(wert));
  } catch {}
}
const bestKey = (spiel, stufe) => `spiele:${spiel}:${stufe}`;
// die letzten 5 Ergebnisse je Spiel (alle Stufen zusammen, neuestes zuerst)
const letzteKey = (spiel) => `spiele:${spiel}:letzte`;
const LETZTE_ANZAHL = 5;
const mitStufen = (spiel) => NACH_ID[spiel].stufen !== false;

export function formatZeit(sek) {
  const m = Math.floor(sek / 60);
  const s = Math.floor(sek % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ---------- Karten erzeugen ----------
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function karteHtml(s) {
  return `
    <section class="panel game-card" data-game="${s.id}" aria-labelledby="g-${s.id}">
      <canvas class="game-art" data-art="${s.id}" aria-hidden="true"></canvas>
      <h3 id="g-${s.id}">${esc(s.name)}</h3>
      <p class="game-desc">${esc(s.text)}</p>
      <p class="game-keys">${esc(s.tasten)}</p>
      <!-- Bedienelemente immer unten, damit sie in jeder Reihe auf gleicher Höhe stehen -->
      <div class="game-ctrl">
        ${s.stufenInfo ? `<p class="game-stufe-info num" aria-live="polite"></p>` : ""}
        ${s.kat === "lernen" ? `<button class="lern-toggle" type="button" aria-expanded="false" aria-controls="lern-${s.id}"><span>So geht's</span><svg class="i" aria-hidden="true"><use href="#i-chev" /></svg></button>` : ""}
        ${s.stufen === false ? "" : `<div class="seg" role="radiogroup" aria-label="Schwierigkeit für ${esc(s.name)}">
          <span class="seg-pill" aria-hidden="true"></span>
          ${stufenFuer(s).map(([id, l]) => `<button type="button" role="radio" aria-checked="${id === "mittel"}" data-level="${id}">${l}</button>`).join("")}
        </div>`}
        ${s.ohneWertung ? "" : `<div class="letzte" aria-label="Letzte ${LETZTE_ANZAHL} Ergebnisse"></div>`}
        <div class="game-foot">
          <p class="best"></p>
          <button class="btn play" type="button">${s.knopf || "Spielen"}</button>
        </div>
      </div>
    </section>`;
}

// Lernspiele haben eine eigene Seite (lernen.html), auf spiele.html stehen Klassiker und Casino
const SEITE = document.body.dataset.seite === "lernen" ? "lernen" : "spiele";
const aufDieserSeite = (spiel) => (NACH_ID[spiel]?.kat === "lernen") === (SEITE === "lernen");

function baueKarten() {
  const ziel = document.getElementById("games");
  ziel.innerHTML = KATEGORIEN.filter((k) => (k.id === "lernen") === (SEITE === "lernen")).map((k) => {
    const spiele = KATALOG.filter((s) => s.kat === k.id);
    return `
      <section class="kat" aria-labelledby="kat-${k.id}">
        <div class="kat-head">
          <h2 id="kat-${k.id}">${k.name}</h2>
          <span class="chip">${spiele.length}</span>
          <p class="kat-text">${k.text}</p>
        </div>
        ${k.id === "casino" ? `<p class="hd-kopf">Dein Konto: <b class="num" id="hd-stand"></b></p>` : ""}
        <div class="games-grid">${spiele.map(karteHtml).join("")}</div>
      </section>`;
  }).join("");
}

// ---------- Seite ----------
let laufendes = null; // { spiel, stufe, inst }

function karte(spiel) {
  return document.querySelector(`.game-card[data-game="${spiel}"]`);
}

function stufeVon(spiel) {
  return karte(spiel)?.querySelector('[aria-checked="true"]')?.dataset.level || "mittel";
}

// Punkte in der Einheit des Spiels anzeigen (Pfand in Cent → Euro, Weite in Dezimetern → Meter)
function punkteText(spiel, p) {
  const e = NACH_ID[spiel].einheit;
  if (e === "cent") return `${(p / 100).toFixed(2).replace(".", ",")} €`;
  if (e === "dm") return `${(p / 10).toFixed(1).replace(".", ",")} m`;
  return String(p);
}

function zeigeBest(spiel) {
  const k = karte(spiel);
  if (spiel === "spielwuerfel") {
    let n = 0;
    try {
      n = Number(localStorage.getItem("spielwuerfel-anzahl")) || 0;
    } catch {}
    k.querySelector(".best").innerHTML = `<span>Würfe bisher</span><span class="num">${n.toLocaleString("de-DE")}</span>`;
    return;
  }
  if (NACH_ID[spiel].ohneWertung) {
    // Preis-Shop: statt Highscore den Kontostand zeigen
    k.querySelector(".best").innerHTML = `<span>Dein Konto</span><span class="num">${hdFmt(hdStand())}</span>`;
    return;
  }
  const stufe = stufeVon(spiel);
  const w = NACH_ID[spiel].wertung;
  const best = lese(bestKey(spiel, stufe), w === "zeit" ? null : 0);
  const label = w === "siege" ? "Siege" : w === "zeit" ? "Bestzeit" : "Highscore";
  const wert = w === "zeit" ? (best == null ? "–" : formatZeit(best)) : w === "punkte" ? punkteText(spiel, best) : best;
  const wo = mitStufen(spiel) ? STUFEN[stufe] : NACH_ID[spiel].bestText || "";
  k.querySelector(".best").innerHTML = `<span>${label}${wo ? ` (${wo})` : ""}</span><span class="num">${wert}</span>`;
  zeigeLetzte(spiel);
}

// ---------- Letzte 5 Ergebnisse ----------
function merkeErgebnis(spiel, stufe, { gewonnen, punkte, zeit }) {
  const w = NACH_ID[spiel].wertung;
  const eintrag = { s: stufe, t: Date.now() };
  if (w === "punkte") eintrag.p = punkte ?? 0;
  else {
    eintrag.g = Boolean(gewonnen);
    if (w === "zeit" && gewonnen) eintrag.z = Math.round(zeit);
  }
  const liste = [eintrag, ...lese(letzteKey(spiel), [])].slice(0, LETZTE_ANZAHL);
  schreibe(letzteKey(spiel), liste);
}
function wann(t) {
  const d = new Date(t);
  const heute = new Date();
  const gestern = new Date(Date.now() - 864e5);
  const uhr = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (d.toDateString() === heute.toDateString()) return `heute ${uhr}`;
  if (d.toDateString() === gestern.toDateString()) return `gestern ${uhr}`;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}. ${uhr}`;
}
function zeigeLetzte(spiel) {
  const el = karte(spiel)?.querySelector(".letzte");
  if (!el) return;
  const w = NACH_ID[spiel].wertung;
  const liste = lese(letzteKey(spiel), []);
  if (!liste.length) {
    el.innerHTML = `<span class="letzte-label">Letzte ${LETZTE_ANZAHL}</span><span class="letzte-leer">noch nichts gespielt</span>`;
    return;
  }
  // bestes der letzten Ergebnisse hervorheben
  const wert = (e) => (w === "punkte" ? e.p : w === "zeit" ? (e.g ? -e.z : -Infinity) : e.g ? 1 : 0);
  const bester = liste.reduce((a, e) => (wert(e) > wert(a) ? e : a), liste[0]);
  el.innerHTML =
    `<span class="letzte-label">Letzte ${LETZTE_ANZAHL}</span><ol class="letzte-liste">` +
    liste
      .map((e) => {
        const text = w === "punkte" ? punkteText(spiel, e.p) : w === "zeit" ? (e.g ? formatZeit(e.z) : "✗") : e.g ? "✓" : "✗";
        const art = w === "punkte" ? "" : e.g ? " sieg" : " niederlage";
        const top = e === bester && liste.length > 1 && (w === "punkte" ? e.p > 0 : e.g) ? " top" : "";
        const stufe = mitStufen(spiel) && STUFEN[e.s] ? `${STUFEN[e.s]}, ` : "";
        const was = w === "punkte" ? (NACH_ID[spiel].einheit ? punkteText(spiel, e.p) : `${e.p} Punkte`) : w === "zeit" ? (e.g ? `geschafft in ${formatZeit(e.z)}` : "verloren") : e.g ? "gewonnen" : "verloren";
        return `<li class="num${art}${top}" title="${was} · ${stufe}${wann(e.t)}">${text}</li>`;
      })
      .join("") +
    `</ol>`;
}

function nachricht(html) {
  const el = document.getElementById("stage-msg");
  if (!html) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  el.innerHTML = html;
}

function status(text) {
  const el = document.getElementById("stage-status");
  el.textContent = text || "";
  // „… lädt …“: kleine Ladeleiste vor dem Text
  el.classList.toggle("laedt", /(lädt|geladen)\s*…\s*$/.test(text || ""));
}

// Spielfeld so groß wie möglich, aber ganz sichtbar (ohne Scrollen)
function einpassen() {
  const canvas = document.getElementById("game-canvas");
  if (canvas.hidden) return;
  const box = document.getElementById("stage-body").getBoundingClientRect();
  if (!canvas.width || !box.width || !box.height) return;
  const verhaeltnis = canvas.width / canvas.height;
  let w = box.width;
  let h = w / verhaeltnis;
  if (h > box.height) {
    h = box.height;
    w = h * verhaeltnis;
  }
  canvas.style.width = `${Math.floor(w)}px`;
  canvas.style.height = `${Math.floor(h)}px`;
}

function beenden() {
  laufendes?.inst?.stop();
  laufendes = null;
  muenzenAus();
  document.getElementById("stage").hidden = true;
  document.getElementById("games").hidden = false;
  document.body.classList.remove("game-on");
  const dom = document.getElementById("game-dom");
  dom.innerHTML = "";
  dom.hidden = true;
  const tools = document.getElementById("stage-tools");
  tools.innerHTML = "";
  tools.hidden = true;
  document.getElementById("game-canvas").hidden = false;
  nachricht(null);
  rangAus();
}

// ---------- Handy: Spiele im Vollbild ----------
// Auf dem Handy füllt das laufende Spiel den ganzen Bildschirm. Wo der Browser es erlaubt (Android, iPad),
// geht die Seite in echtes Vollbild und breite Spiele drehen sich quer. Das iPhone erlaubt Webseiten kein
// Vollbild – dort hilft nur „Zum Home-Bildschirm“ (manifest.webmanifest), dann fehlt die Browserleiste.
// „Schließen“ oder die Zurück-Taste führen wieder zur Spieleauswahl.
const handy = () => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 820;
const alsApp = () => matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
const iPhone = () => /iPhone|iPod/.test(navigator.userAgent);
let vollbildVerlauf = false; // Eintrag im Browserverlauf, damit „Zurück“ das Spiel schließt
const viewportMeta = document.querySelector('meta[name="viewport"]');
const viewportNormal = viewportMeta?.content || "";

const imVollbild = () => document.fullscreenElement || document.webkitFullscreenElement;
function echtesVollbild() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || imVollbild()) return;
  try {
    const r = req.call(el, { navigationUI: "hide" });
    r?.then?.(querDrehen).catch(() => {});
  } catch {
    /* nicht erlaubt */
  }
}

function vollbildAn() {
  if (!handy()) return;
  const stage = document.getElementById("stage");
  stage.classList.add("vollbild");
  stage.dataset.hinweis = iPhone() && !alsApp() ? "iphone" : "";
  document.body.classList.add("spiel-vollbild");
  document.getElementById("stage-close").textContent = "✕ Schließen";
  // bis in die Ecken (Notch/abgerundete Ränder), Abstände regelt das CSS mit safe-area
  if (viewportMeta) viewportMeta.content = `${viewportNormal}, viewport-fit=cover`;
  echtesVollbild();
  if (!vollbildVerlauf) {
    history.pushState({ spielVollbild: true }, "");
    vollbildVerlauf = true;
  }
}

// Ohne Antippen (z. B. Start über einen Link vom Hub) oder nachdem man das Vollbild verlassen hat,
// lehnt der Browser das Vollbild ab – darum beim nächsten Antippen im Spiel noch einmal versuchen
function nochmalVollbild(e) {
  if (e.target.closest?.("#stage-close")) return;
  if (document.getElementById("stage").classList.contains("vollbild")) echtesVollbild();
}

// breite Canvas-Spiele (z. B. Stick-Skater) quer stellen; im Hochformat Hinweis zum Drehen
function querDrehen() {
  const canvas = document.getElementById("game-canvas");
  const breit = !canvas.hidden && canvas.width && canvas.width / canvas.height >= 1.4;
  document.getElementById("stage").classList.toggle("breit", !!breit);
  if (breit && imVollbild()) screen.orientation?.lock?.("landscape").catch(() => {});
}

function vollbildAus() {
  const stage = document.getElementById("stage");
  stage.classList.remove("vollbild", "breit");
  document.body.classList.remove("spiel-vollbild");
  document.getElementById("stage-close").textContent = "Beenden";
  if (viewportMeta) viewportMeta.content = viewportNormal;
  try {
    screen.orientation?.unlock?.();
  } catch {
    /* nicht unterstützt */
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else if (document.webkitFullscreenElement) document.webkitExitFullscreen?.();
}

// Spiel schließen und zurück zur Auswahl
function schliessen() {
  beenden();
  vollbildAus();
  if (location.hash || location.search) history.replaceState(null, "", location.pathname);
}

async function starten(spiel) {
  beenden();
  vollbildAn(); // noch während des Antippens, sonst erlaubt der Browser kein Vollbild
  const info = NACH_ID[spiel];
  const stufe = stufeVon(spiel);

  const stage = document.getElementById("stage");
  document.getElementById("stage-title").textContent = info.name;
  document.getElementById("stage-level").textContent = info.stufen === false ? info.stufeText || "" : STUFEN[stufe] + (info.stufenInfo ? ` · ${info.stufenInfo[stufe]}` : "");
  document.getElementById("stage-level").hidden = info.stufen === false && !info.stufeText;
  document.getElementById("games").hidden = true;
  stage.hidden = false;
  stage.dataset.game = spiel;
  document.body.classList.add("game-on");
  status("lädt …");
  // Ladeanzeige, solange das Spiel-Modul (bei manchen Spielen mit 3D-Bibliothek) nachgeladen wird
  nachricht(`<div class="stage-lader">${laderHtml(`${esc(info.name)} wird geladen`)}</div>`);

  const modul = await LADER[spiel]();
  const canvas = document.getElementById("game-canvas");
  const dom = document.getElementById("game-dom");
  // Lernspiele arbeiten mit normalem HTML statt mit dem Canvas
  canvas.hidden = !!modul.DOM;
  dom.hidden = !modul.DOM;
  canvas.setAttribute("aria-label", `${info.name} – Spielfeld`);
  canvas.style.touchAction = "none";
  document.getElementById("stage-help").textContent = modul.HILFE || "";
  window.scrollTo({ top: 0 });

  const msg = document.getElementById("stage-msg");
  const inst = modul.start({
    canvas,
    dom,
    tools: document.getElementById("stage-tools"),
    stufe,
    passeCanvas,
    status,
    nachricht,
    einpassen,
    // Ergebnis melden. Rückgabe: true, wenn es ein neuer Bestwert ist
    ergebnis({ gewonnen, punkte, zeit }) {
      merkeErgebnis(spiel, stufe, { gewonnen, punkte, zeit });
      const key = bestKey(spiel, stufe);
      let neu = false;
      if (info.wertung === "siege" && gewonnen) schreibe(key, lese(key, 0) + 1);
      if (info.wertung === "punkte") {
        neu = punkte > lese(key, 0);
        if (neu) schreibe(key, punkte);
      }
      if (info.wertung === "zeit" && gewonnen) {
        const alt = lese(key, null);
        neu = alt == null || zeit < alt;
        if (neu) schreibe(key, Math.round(zeit));
      }
      if (info.wertung === "punkte") rangErgebnis(punkte);
      if (info.wertung === "zeit" && gewonnen) rangErgebnis(zeit);
      zeigeBest(spiel);
      // Hotte-Dollar für Runden in den anderen Spielen (nicht im Casino selbst)
      unterstuetzenHinweis();
      // neuer Highscore: +50 H$ (nicht im Casino; zählt nur mit echtem Ergebnis)
      if (info.kat !== "casino" && neu && (punkte > 0 || zeit > 0)) {
        const plus = belohne(HD_HIGHSCORE);
        if (plus) dollarToast(plus, "neuer Highscore");
      }
      return neu;
    },
  });
  // Spiele ohne Startbildschirm: Ladeanzeige wieder wegnehmen
  if (msg.querySelector(".stage-lader")) nachricht(null);
  laufendes = { spiel, stufe, inst };
  if (info.kat === "klassiker") muenzenAn();
  rangStart(spiel, stufe);
  einpassen();
  querDrehen();
  if (!modul.DOM) canvas.focus({ preventScroll: true });
}

// ---------- Hotte-Dollar: Einblendung und Kontostand ----------
// Seltene Münze im Spiel: taucht nur auf, während wirklich gespielt wird (Spiel offen, Tab sichtbar,
// kein Start-/Pause-/Ende-Fenster), alle 45 bis 120 Sekunden Spielzeit, und bleibt 7 Sekunden.
// Antippen oder anklicken = +10 H$. Gilt für alle Spiele außer Lernspielen und Casino.
let muenzUhr = 0;
let muenzSek = 0;
let muenzNaechste = 0;
let muenzEl = null;
const naechsteMuenze = () => 45 + Math.random() * 75;
function muenzenAn() {
  muenzenAus();
  muenzSek = 0;
  muenzNaechste = naechsteMuenze();
  muenzUhr = setInterval(() => {
    const spielt = document.visibilityState === "visible" && !document.getElementById("stage").hidden && document.getElementById("stage-msg").hidden;
    if (!spielt || muenzEl || hdLimit()) return;
    if (++muenzSek >= muenzNaechste) {
      muenzSek = 0;
      muenzNaechste = naechsteMuenze();
      zeigeMuenze();
    }
  }, 1000);
}
function muenzenAus() {
  clearInterval(muenzUhr);
  muenzUhr = 0;
  muenzEl?.remove();
  muenzEl = null;
}
function zeigeMuenze() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "hd-muenze";
  b.setAttribute("aria-label", `Münze einsammeln: ${HD_MUENZE} Hotte-Dollar`);
  b.innerHTML = `<span>H$</span>`;
  b.style.left = `${8 + Math.random() * 78}%`;
  b.style.top = `${12 + Math.random() * 62}%`;
  const weg = setTimeout(() => {
    b.classList.add("verschwindet");
    setTimeout(() => b.remove(), 400);
    if (muenzEl === b) muenzEl = null;
  }, 7000);
  const sammeln = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (b.dataset.weg) return;
    b.dataset.weg = "1";
    clearTimeout(weg);
    const plus = belohne(HD_MUENZE);
    b.classList.add("gesammelt");
    setTimeout(() => b.remove(), 500);
    muenzEl = null;
    if (plus) dollarToast(plus, "Münze");
  };
  // pointerdown statt click: reagiert sofort und erreicht das Spiel darunter nicht
  b.addEventListener("pointerdown", sammeln);
  b.addEventListener("click", (e) => e.stopPropagation());
  document.getElementById("stage-body").appendChild(b);
  muenzEl = b;
}

function dollarToast(plus, grund = "") {
  const t = document.createElement("div");
  t.className = "hd-toast";
  t.setAttribute("role", "status");
  t.textContent = `+${plus} H$${grund ? ` · ${grund}` : ""}`;
  document.getElementById("stage-body").appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function zeigeKontostand() {
  const el = document.getElementById("hd-stand");
  if (el) el.textContent = hdFmt(hdStand());
  if (karte("casino-shop")) zeigeBest("casino-shop");
}

// Nach jeder Runde: kleiner Unterstützen-Hinweis im Ergebnis-Fenster (nur wenn ein PayPal-Link eingetragen ist)
function unterstuetzenHinweis() {
  const link = document.querySelector(".fuss-spenden")?.href;
  if (!link) return;
  const msg = document.getElementById("stage-msg");
  // manche Spiele zeigen ihr Ergebnis-Fenster erst etwas später: warten, bis es da ist (höchstens 3 s)
  const einfuegen = () => {
    if (msg.hidden || msg.querySelector(".msg-spenden")) return false;
    msg.insertAdjacentHTML("beforeend", `<p class="msg-spenden"><a href="${link}" target="_blank" rel="noopener">♥ Spaß gehabt? Unterstütz das Projekt</a></p>`);
    msg.querySelector(".msg-spenden a").addEventListener("click", (e) => e.stopPropagation());
    return true;
  };
  const beobachter = new MutationObserver(() => {
    if (einfuegen()) beobachter.disconnect();
  });
  beobachter.observe(msg, { attributes: true, attributeFilter: ["hidden"], childList: true });
  setTimeout(() => {
    if (einfuegen()) beobachter.disconnect();
  }, 0);
  setTimeout(() => beobachter.disconnect(), 3000);
}

// ---------- Klassen-Bestenliste ----------
// Ablauf: beim Spielstart gibt es vom Server eine Spielmarke. Nach jeder Runde mit Ergebnis kann man es
// freiwillig mit Namen eintragen; dafür wird die Marke verbraucht und gleich eine neue für die nächste Runde geholt.
// Der Server prüft, ob Ergebnis und Spieldauer zusammenpassen (siehe api/bestenliste.js).
const RANG_NAME = "spiele:rang:name";
let rang = null;
const rangEl = () => document.getElementById("stage-rang");
const rangStufe = (spiel, stufe) => (NACH_ID[spiel].stufen === false ? "alle" : stufe);
const rangWert = (spiel, wert) => (NACH_ID[spiel].wertung === "zeit" ? `${formatZeit(wert)} min` : NACH_ID[spiel].einheit ? punkteText(spiel, wert) : `${Number(wert).toLocaleString("de-DE")} Pkt`);

async function holeMarke(spiel, stufe) {
  try {
    const r = await fetch("/api/bestenliste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ aktion: "start", spiel, stufe }) });
    const d = await r.json();
    return d.ok ? d.marke : null;
  } catch {
    return null;
  }
}
function rangAus() {
  rang = null;
  const el = rangEl();
  el.hidden = true;
  el.innerHTML = "";
}
function rangStart(spiel, stufe) {
  rangAus();
  if (NACH_ID[spiel].wertung === "siege" || NACH_ID[spiel].kat === "casino") return;
  const s = rangStufe(spiel, stufe);
  rang = { spiel, stufe: s, marke: holeMarke(spiel, s), offen: null, liste: [], meldung: "" };
  ladeRangliste(rang);
}
async function ladeRangliste(r) {
  // erst nach kurzer Zeit zeigen: ohne Speicher (z. B. lokal) soll nichts aufblitzen
  const el = rangEl();
  const uhr = setTimeout(() => {
    if (rang !== r || r.aktiv) return;
    el.hidden = false;
    el.innerHTML = `<div class="rang-lader">${laderHtml("Bestenliste wird geladen", { klein: true })}</div>`;
  }, 250);
  const weg = () => {
    clearTimeout(uhr);
    if (rang === r && !r.aktiv) {
      el.hidden = true;
      el.innerHTML = "";
    }
  };
  try {
    const res = await fetch(`/api/bestenliste?spiel=${encodeURIComponent(r.spiel)}&stufe=${encodeURIComponent(r.stufe)}`);
    const d = await res.json();
    clearTimeout(uhr);
    if (rang !== r) return;
    if (!d.ok) return weg();
    r.liste = d.liste;
    r.aktiv = true;
    zeichneRang();
  } catch {
    weg();
    // ohne Speicher (z. B. lokal) bleibt der Bereich einfach unsichtbar
  }
}
function zeichneRang() {
  const r = rang;
  const el = rangEl();
  if (!r?.aktiv) return;
  el.hidden = false;
  const stufeName = r.stufe === "alle" ? "" : STUFEN[r.stufe];
  const name = lese(RANG_NAME, "");
  const liste = r.liste.length
    ? `<ol class="rang-liste">${r.liste.map((e) => `<li${r.meinPlatz === e.platz ? ' class="mein"' : ""}><span class="rang-platz num">${e.platz}.</span><span class="rang-name">${e.abzeichen && ABZEICHEN[e.abzeichen] ? `<span class="rang-abzeichen" title="${esc(ABZEICHEN[e.abzeichen].name)}">${ABZEICHEN[e.abzeichen].zeichen}</span> ` : ""}${esc(e.name)}</span><span class="rang-wert num">${rangWert(r.spiel, e.wert)}</span></li>`).join("")}</ol>`
    : `<p class="rang-leer">Noch keine Einträge. Der erste Platz ist frei!</p>`;
  const form = r.offen
    ? `<form class="rang-form" novalidate>
        <p>Dein Ergebnis: <b class="num">${rangWert(r.spiel, r.offen.wert)}</b>. In die Klassen-Bestenliste eintragen?</p>
        <div class="rang-eingabe">
          <label class="sr-only" for="rang-name">Name</label>
          <input id="rang-name" class="rang-input" name="name" maxlength="16" autocomplete="nickname" placeholder="Name oder Spitzname" value="${esc(name)}" />
          <button class="btn" type="submit">Eintragen</button>
          <button class="more" type="button" data-rang="nein">Nein danke</button>
        </div>
      </form>`
    : "";
  el.innerHTML = `
    <div class="rang-kopf"><h2 id="rang-titel">Klassen-Bestenliste</h2>${stufeName ? `<span class="chip">${stufeName}</span>` : ""}</div>
    ${form}
    ${r.meldung ? `<p class="rang-meldung${r.fehler ? " fehler" : ""}" role="status">${esc(r.meldung)}</p>` : ""}
    ${liste}
    <p class="rang-regel">Eintragen ist freiwillig. Es zählen nur echte Runden: Der Server prüft, ob Ergebnis und Spieldauer zusammenpassen. Pro Name zählt der beste Wert, unpassende Namen werden gelöscht.</p>`;
  el.querySelector(".rang-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    rangEintragen(el.querySelector(".rang-input").value);
  });
  el.querySelector('[data-rang="nein"]')?.addEventListener("click", () => {
    r.offen = null;
    r.meldung = "";
    zeichneRang();
  });
}
function rangErgebnis(wert) {
  const r = rang;
  if (!r || !(wert > 0)) return;
  // diese Runde behält ihre Marke, für die nächste Runde gibt es gleich eine neue
  r.offen = { wert, marke: r.marke };
  r.marke = holeMarke(r.spiel, r.stufe);
  r.meldung = "";
  r.fehler = false;
  if (!r.aktiv) return;
  zeichneRang();
  // Hinweis im Ergebnis-Fenster (nachdem das Spiel seine Meldung gesetzt hat)
  setTimeout(() => {
    const msg = document.getElementById("stage-msg");
    if (rang !== r || !r.offen || msg.hidden || msg.querySelector("[data-rang-hin]")) return;
    msg.insertAdjacentHTML("beforeend", `<p><button class="btn btn-ghost" type="button" data-rang-hin>In die Klassen-Bestenliste</button></p>`);
    msg.querySelector("[data-rang-hin]").addEventListener("click", (e) => {
      e.stopPropagation();
      rangEl().scrollIntoView({ behavior: "smooth", block: "center" });
      rangEl().querySelector(".rang-input")?.focus({ preventScroll: true });
    });
  }, 0);
}
async function rangEintragen(name) {
  const r = rang;
  if (!r?.offen || r.sendet) return;
  const sauber = name.replace(/\s+/g, " ").trim();
  if (sauber.length < 2) {
    r.meldung = "Der Name braucht mindestens 2 Zeichen.";
    r.fehler = true;
    return zeichneRang();
  }
  schreibe(RANG_NAME, sauber);
  r.sendet = true;
  try {
    const marke = await r.offen.marke;
    if (!marke) throw new Error("Keine Spielmarke vom Server bekommen.");
    const res = await fetch("/api/bestenliste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ aktion: "eintragen", marke, name: sauber, wert: r.offen.wert, abzeichen: preisStil("abzeichen") }) });
    const d = await res.json();
    if (rang !== r) return;
    if (!d.ok) throw new Error(d.fehler || "Eintragen hat nicht geklappt.");
    r.liste = d.liste;
    r.meinPlatz = d.platz;
    r.offen = null;
    r.fehler = false;
    r.meldung = d.verbessert ? (d.platz ? `Eingetragen! Platz ${d.platz}.` : "Eingetragen!") : "Eingetragen, dein bisheriger Bestwert unter diesem Namen bleibt stehen.";
  } catch (err) {
    if (rang !== r) return;
    r.fehler = true;
    r.meldung = err.message;
    // die Marke ist auf dem Server evtl. schon verbraucht: dann ist diese Runde nicht mehr eintragbar
    if (/Spielmarke/.test(err.message)) r.offen = null;
  } finally {
    r.sendet = false;
  }
  zeichneRang();
}

// ---------- Lernhilfe: aufklappbare Erklärung unter einer Lernspiel-Karte ----------
let lernhilfe = null;
async function lernhilfeUmschalten(spiel, knopf) {
  const offen = document.querySelector(".lern-panel");
  const warOffen = offen?.dataset.game === spiel;
  if (offen) {
    offen.remove();
    document.querySelectorAll(".lern-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
  }
  if (warOffen) return;
  lernhilfe ||= (await import("./games/lernhilfe.js")).LERNHILFE;
  const hilfe = lernhilfe[spiel];
  const info = NACH_ID[spiel];
  const panel = document.createElement("section");
  panel.className = "lern-panel";
  panel.id = `lern-${spiel}`;
  panel.dataset.game = spiel;
  panel.setAttribute("aria-label", `${info.name}: ${hilfe.titel}`);
  panel.innerHTML = `
    <div class="lern-head">
      <div>
        <p class="lern-kicker">${esc(info.name)}</p>
        <h3>${esc(hilfe.titel)}</h3>
      </div>
      <button class="more lern-zu" type="button">Zuklappen</button>
    </div>
    <div class="lh">${hilfe.inhalt()}</div>
    <div class="lern-foot">
      <p>Verstanden? Dann los:</p>
      <div class="lern-start">
        ${stufenFuer(info).map(([id, l]) => `<button class="btn${id === stufeVon(spiel) ? "" : " btn-ghost"}" type="button" data-level="${id}">${l}</button>`).join("")}
      </div>
    </div>`;
  karte(spiel).after(panel);
  knopf.setAttribute("aria-expanded", "true");
  panel.querySelector(".lern-zu").addEventListener("click", () => {
    lernhilfeUmschalten(spiel, knopf);
    knopf.focus({ preventScroll: true });
  });
  panel.querySelectorAll("[data-level]").forEach((b) =>
    b.addEventListener("click", () => {
      karte(spiel).querySelector(`.seg [data-level="${b.dataset.level}"]`).click();
      starten(spiel);
    }),
  );
  panel.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
}

function initKarten() {
  baueKarten();
  zeigeKontostand();
  hdAenderung(zeigeKontostand);
  document.querySelectorAll(".game-card").forEach((k) => {
    const spiel = k.dataset.game;
    const art = k.querySelector(".game-art");
    zeichneVorschau(art, spiel);
    if (document.fonts) Promise.all([document.fonts.load('16px "Press Start 2P"'), document.fonts.load("16px Bangers")]).then(() => zeichneVorschau(art, spiel)).catch(() => {});

    k.querySelector(".play").addEventListener("click", () => starten(spiel));
    const radios = [...k.querySelectorAll('[role="radio"]')];
    const seg = k.querySelector(".seg");
    if (!seg) {
      // Spiel ohne Schwierigkeitsgrade (z. B. Schlagzeug)
      zeigeBest(spiel);
      return;
    }
    const pill = seg.querySelector(".seg-pill");
    // Die Markierung gleitet unter den Knopf, auf dem die Maus ist,
    // und kehrt beim Verlassen zur gewählten Stufe zurück
    const pillZu = (btn) => {
      if (!btn.offsetWidth) return;
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translateX(${btn.offsetLeft}px)`;
      radios.forEach((r) => r.classList.toggle("unter-pill", r === btn));
    };
    const gewaehlt = () => radios.find((r) => r.getAttribute("aria-checked") === "true");
    radios.forEach((r) => {
      r.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pillZu(r));
      r.addEventListener("focus", () => pillZu(r));
      r.addEventListener("blur", () => pillZu(gewaehlt()));
    });
    seg.addEventListener("pointerleave", () => pillZu(gewaehlt()));
    new ResizeObserver(() => pillZu(gewaehlt())).observe(seg);
    const waehle = (btn) => {
      radios.forEach((r) => r.setAttribute("aria-checked", String(r === btn)));
      pillZu(btn);
      zeigeBest(spiel);
      const info = k.querySelector(".game-stufe-info");
      if (info) info.textContent = btn.dataset.level === "lernen" ? "Lernen: Eröffnungen Zug für Zug am Brett üben" : `${spiel === "schach" ? "Stärke " : ""}${STUFEN[btn.dataset.level]}: ${NACH_ID[spiel].stufenInfo[btn.dataset.level]}`;
    };
    radios.forEach((r) => {
      r.addEventListener("click", () => waehle(r));
      r.addEventListener("keydown", (e) => {
        const i = radios.indexOf(r);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const n = radios[(i + (e.key === "ArrowRight" ? 1 : radios.length - 1)) % radios.length];
          waehle(n);
          n.focus();
        }
      });
    });
    waehle(radios.find((r) => r.dataset.level === "mittel") || radios[0]); // startet immer auf Mittel

    const lern = k.querySelector(".lern-toggle");
    lern?.addEventListener("click", () => lernhilfeUmschalten(spiel, lern));
  });

  document.getElementById("stage-close").addEventListener("click", () => {
    // im Handy-Vollbild über den Verlauf schließen, damit kein toter „Zurück“-Eintrag bleibt
    if (vollbildVerlauf) history.back();
    else schliessen();
  });
  const stageEl = document.getElementById("stage");
  stageEl.addEventListener("touchend", nochmalVollbild);
  stageEl.addEventListener("click", nochmalVollbild);
  window.addEventListener("popstate", () => {
    if (!vollbildVerlauf) return;
    vollbildVerlauf = false;
    schliessen();
  });
  new ResizeObserver(einpassen).observe(document.getElementById("stage-body"));

  // Link vom Hub (z. B. spiele.html?stufe=schwer#schach) startet das Spiel direkt,
  // mit der dort gewählten Schwierigkeit
  const vomHub = () => {
    const spiel = location.hash.slice(1);
    if (!LADER[spiel]) return;
    // alte Links (z. B. spiele.html#binaer) auf die richtige Seite umleiten
    if (!aufDieserSeite(spiel)) {
      location.replace(`${SEITE === "lernen" ? "/spiele.html" : "/lernen.html"}${location.search}${location.hash}`);
      return;
    }
    const stufe = new URLSearchParams(location.search).get("stufe");
    if (STUFEN[stufe]) karte(spiel)?.querySelector(`[data-level="${stufe}"]`)?.click();
    starten(spiel);
  };
  vomHub();
  window.addEventListener("hashchange", vomHub);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) laufendes?.inst?.pause?.();
  });
  onPower((an) => {
    if (!an) laufendes?.inst?.pause?.();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initShell();
  initKarten();
});
