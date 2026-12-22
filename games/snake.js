// Snake: Bits fressen, länger werden, nicht in sich selbst (oder die Wand) beißen.
import { richtungsEingabe, overlayKlick, RICHTUNG } from "./eingabe.js";
import { gewaehlt } from "./preise.js";
import { ladeFieber, fieberMaler } from "./snake-fieber.js";

export const HILFE = "Pfeiltasten, WASD oder Wischen · Leertaste: Start/Pause · Power-ups: Uhr = 5 s Zeitlupe, Geist = 5 s durch dich selbst, Portal (Mittel/Schwer) = 5 s durch die Wände";

// Power-ups (erscheinen selten nach dem Fressen, verschwinden nach einer Weile wieder)
const POWER = {
  langsam: { name: "Zeitlupe", farbe: "#7fb8ff", dauer: 5 },
  geist: { name: "Geist", farbe: "#e9e3ff", dauer: 5 },
  // nur wo Wände tödlich sind (Mittel, Schwer): 5 s durch die Wand und auf der anderen Seite heraus
  wand: { name: "Portal", farbe: "#5fc39c", dauer: 5 },
};
const POWER_CHANCE = 0.2; // pro gefressenem Bit
const POWER_ABSTAND = 4; // mindestens so viele Bits zwischen zwei Power-ups
const POWER_LIEGT = 8; // Sekunden, bis ein Power-up wieder verschwindet
// Nach dem Portal bleiben die Wände noch kurz offen (Wand blinkt), damit man nicht genau
// im Moment des Ablaufens gegen die Wand fährt, ohne es noch sehen zu können
const PORTAL_NACHLAUF = 0.8;
const LAUF_TEMPO = 1.8; // Menschen: Felder pro Sekunde, deutlich langsamer als die Schlange

// Drei Designs: das klassische und zwei in Blender gerenderte. Gleiche Punkte, gleiche Bestenliste;
// in der Zombie-Apokalypse sind mehrere Menschen gleichzeitig da und laufen umher.
const DESIGN_KEY = "snake-design";
const DESIGNS = {
  klassisch: { name: "Klassisch", friss: "die gelben Bits" },
  fieber: { name: "Fiebertraum", friss: "alles, was leuchtet" },
  zombie: { name: "Zombie-Apokalypse Fiebertraum", friss: "die Menschen, bevor sie weglaufen", menschen: 3 },
};
function liesDesign() {
  try {
    const id = localStorage.getItem(DESIGN_KEY);
    return Object.hasOwn(DESIGNS, id) ? id : "klassisch";
  } catch {
    return "klassisch";
  }
}

// Felder quadratisch (T × T), die Schlange gleitet flüssig von Feld zu Feld:
// gleiche Strecke in Pixeln pro Sekunde in jede Richtung
const SP = 24;
const ZE = 16;
const START_Y = ZE / 2;
const T = 24;
const W = SP * T;
const H = ZE * T;

// Tempo (Felder pro Sekunde), ob Wände tödlich sind, Hindernisse
const STUFEN = {
  leicht: { tempo: 6.5, waende: false, hindernisse: 0, plus: 0.12 },
  mittel: { tempo: 9, waende: true, hindernisse: 0, plus: 0.18 },
  schwer: { tempo: 11.5, waende: true, hindernisse: 14, plus: 0.25 },
};

export function start({ canvas, stufe, passeCanvas, status, nachricht, ergebnis }) {
  const S = STUFEN[stufe] || STUFEN.mittel;
  const ctx = passeCanvas(canvas, W, H);

  let schlange, dir, warteschlange, steine, punkte, tempo, zustand, raf, zuletzt, akku;
  // Futter: { x, y, art }. Menschen laufen zusätzlich: vx/vy = Feld, von dem sie kommen, p = Fortschritt (0 … 1), rast = Pause
  let happen = [];
  let item, effekt, seitPower; // liegendes Power-up, aktive Wirkung { art, rest }, Bits seit dem letzten
  let nachlauf = 0; // Sekunden, die die Wände nach dem Portal noch offen bleiben
  const waendeOffen = () => !S.waende || effekt?.art === "wand" || nachlauf > 0;
  // dir = Richtung des Schritts, der gerade läuft (der Kopf gleitet schon dorthin);
  // bewegt = Richtung des letzten ausgeführten Schritts (zum Prüfen auf Umdrehen)
  let bewegt;
  let design = liesDesign();
  const maler = {}; // je Blender-Design ein Zeichner, sobald seine Bilder da sind
  let beulen = []; // verschluckte Bissen wandern als Beule durch die Schlange (Position in Gliedern)
  let gestoppt = false;
  const DIREKT_BIS = 0.4; // so weit darf ein Schritt laufen, damit eine Eingabe noch sofort zählt

  const frei = (x, y) =>
    !schlange.some((t) => t.x === x && t.y === y) && !steine.some((s) => s.x === x && s.y === y) && !(item && item.x === x && item.y === y) && !happen.some((h) => (h.x === x && h.y === y) || (h.vx === x && h.vy === y));
  const gleich = (a, b) => a.x === b.x && a.y === b.y;

  function neuesFutter() {
    const oben = DESIGNS[design].menschen ? 1 : 0; // Menschen wären in der obersten Reihe abgeschnitten
    let x, y, n = 0;
    do {
      x = Math.floor(Math.random() * SP);
      y = oben + Math.floor(Math.random() * (ZE - oben));
    } while (!frei(x, y) && n++ < 500);
    happen.push({ x, y, vx: x, vy: y, p: 1, rast: Math.random(), r: null, art: Math.floor(Math.random() * 6) });
  }
  // so viele Happen, wie das Design vorsieht (auch nach einem Wechsel mitten im Spiel)
  function fuelleFutter() {
    const n = DESIGNS[design].menschen || 1;
    happen.length = Math.min(happen.length, n);
    if (!DESIGNS[design].menschen) for (const h of happen) Object.assign(h, { vx: h.x, vy: h.y, p: 1 });
    while (happen.length < n) neuesFutter();
  }
  // Menschen laufen hin und her: meist geradeaus, an Hindernissen und ab und zu einfach so drehen sie um oder biegen ab
  function laufeMenschen(dt) {
    for (const h of happen) {
      if (h.p < 1) {
        h.p = Math.min(1, h.p + dt * LAUF_TEMPO);
        if (h.p < 1) continue;
        h.vx = h.x;
        h.vy = h.y;
      }
      if ((h.rast -= dt) > 0) continue;
      const geht = (r) => {
        const x = h.x + r.x;
        const y = h.y + r.y;
        return x >= 0 && y >= 1 && x < SP && y < ZE && frei(x, y);
      };
      const wege = Object.values(RICHTUNG).filter(geht);
      if (!wege.length) continue;
      if (!h.r || !geht(h.r) || Math.random() < 0.18) {
        h.r = wege[Math.floor(Math.random() * wege.length)];
        if (Math.random() < 0.25) {
          h.rast = 0.3 + Math.random() * 0.7;
          continue;
        }
      }
      h.x += h.r.x;
      h.y += h.r.y;
      h.p = 0;
    }
  }

  function vielleichtPowerUp() {
    seitPower++;
    if (item || effekt || seitPower < POWER_ABSTAND || Math.random() > POWER_CHANCE) return;
    let x, y, n = 0;
    do {
      x = Math.floor(Math.random() * SP);
      y = Math.floor(Math.random() * ZE);
    } while (!frei(x, y) && n++ < 500);
    if (n >= 500) return;
    const arten = S.waende ? ["langsam", "geist", "wand"] : ["langsam", "geist"];
    item = { x, y, art: arten[Math.floor(Math.random() * arten.length)], rest: POWER_LIEGT };
    seitPower = 0;
  }

  function neu() {
    schlange = [{ x: 6, y: START_Y }, { x: 5, y: START_Y }, { x: 4, y: START_Y }];
    dir = { ...RICHTUNG.rechts };
    bewegt = { ...dir };
    warteschlange = [];
    steine = [];
    happen = [];
    // Hindernisse nicht in der Startreihe
    while (steine.length < S.hindernisse) {
      const s = { x: 2 + Math.floor(Math.random() * (SP - 4)), y: 1 + Math.floor(Math.random() * (ZE - 2)) };
      if (s.y !== START_Y && frei(s.x, s.y)) steine.push(s);
    }
    punkte = 0;
    tempo = S.tempo;
    akku = 0;
    item = null;
    effekt = null;
    nachlauf = 0;
    seitPower = 0;
    beulen = [];
    for (const m of Object.values(maler)) m.leeren();
    fuelleFutter();
    zeigeStatus();
  }

  // Design-Auswahl in Start-, Pause- und Ende-Meldung
  let ladeFehler = ""; // Name des Designs, das nicht geladen werden konnte
  const wahl = () =>
    `<div class="snake-design" role="group" aria-label="Design">${Object.entries(DESIGNS).map(([id, { name }]) => `<button type="button" data-design="${id}" aria-pressed="${design === id}">${name}</button>`).join("")}</div>${ladeFehler ? `<p class="small">„${ladeFehler}“ konnte nicht geladen werden. Tippe zum erneuten Versuch noch mal darauf.</p>` : ""}`;
  let meldung = null; // baut die aktuelle Meldung neu, wenn sich das Design ändert
  const melde = (fn) => {
    meldung = fn;
    nachricht(fn());
  };
  function setzeDesign(id) {
    design = id;
    fuelleFutter();
    ladeFehler = "";
    try {
      localStorage.setItem(DESIGN_KEY, id);
    } catch {}
    if (id !== "klassisch" && !maler[id])
      ladeFieber(id)
        .then((b) => (maler[id] = fieberMaler(ctx, { T, W, H, SP, ZE }, b, id)))
        .catch(() => {
          if (gestoppt || design !== id) return;
          design = "klassisch";
          fuelleFutter();
          ladeFehler = DESIGNS[id].name;
          if (zustand !== "laeuft") melde(meldung);
        });
  }
  const msg = document.getElementById("stage-msg");
  const designKlick = (e) => {
    const b = e.target.closest("[data-design]");
    if (!b) return;
    setzeDesign(b.dataset.design);
    melde(meldung);
  };
  msg.addEventListener("click", designKlick);

  function zeigeStatus() {
    status(`${punkte} Pkt · Länge ${schlange.length}${effekt ? ` · ${POWER[effekt.art].name} ${Math.ceil(effekt.rest)} s` : nachlauf > 0 ? " · Portal schließt!" : ""}`);
  }

  function schritt() {
    gehe();
    bewegt = { ...dir };
    // nächster Schritt: vorgemerkte Eingabe, sonst geradeaus
    if (warteschlange.length) dir = warteschlange.shift();
  }
  function gehe() {
    let x = schlange[0].x + dir.x;
    let y = schlange[0].y + dir.y;
    if (waendeOffen()) {
      x = (x + SP) % SP;
      y = (y + ZE) % ZE;
    }
    const wand = x < 0 || y < 0 || x >= SP || y >= ZE;
    // ein Mensch gilt auch auf dem Feld, das er gerade erst verlässt
    const frisst = happen.find((h) => (h.x === x && h.y === y) || (h.p < 0.6 && h.vx === x && h.vy === y));
    // in den eigenen Schwanz laufen ist erlaubt, wenn er sich im selben Schritt wegbewegt
    const koerper = frisst ? schlange : schlange.slice(0, -1);
    // Als Geist darf der Kopf durch den Körper. Ist der Geist vorbei, der Kopf aber noch
    // im eigenen Körper, darf er sich noch herausarbeiten; sobald er frei ist, gilt wieder alles.
    const kopfImKoerper = schlange.slice(1).some((t) => gleich(t, schlange[0]));
    const durchKoerper = effekt?.art === "geist" || kopfImKoerper;
    const beisst = !durchKoerper && koerper.some((t) => t.x === x && t.y === y);
    if (wand || beisst || steine.some((s) => s.x === x && s.y === y)) {
      ende();
      return;
    }
    schlange.unshift({ x, y });
    if (item && gleich(item, { x, y })) {
      effekt = { art: item.art, rest: POWER[item.art].dauer };
      punkte += 5;
      item = null;
      zeigeStatus();
    }
    beulen = beulen.map((b) => b + 1).filter((b) => b < schlange.length);
    if (frisst) {
      beulen.push(0);
      happen.splice(happen.indexOf(frisst), 1);
      maler[design]?.gefressen(frisst, dir);
      punkte += 10;
      tempo += S.plus;
      fuelleFutter();
      vielleichtPowerUp();
      zeigeStatus();
    } else schlange.pop();
  }

  // Power-up-Symbole: Uhr (Zeitlupe) und Geist
  function symbol(art, cx, cy, r, t) {
    if (art === "langsam") {
      ctx.fillStyle = POWER.langsam.farbe;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f0e13";
      ctx.beginPath();
      ctx.arc(cx, cy, r - 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = POWER.langsam.farbe;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      const a = t / 900;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - r + 6);
      ctx.stroke();
    } else if (art === "wand") {
      // Portal: zwei Ringe mit Pfeil hindurch
      ctx.strokeStyle = POWER.wand.farbe;
      ctx.lineWidth = 2.5;
      const d = Math.sin(t / 300) * 1;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * (r * 0.55 + d), cy, r * 0.28, r * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = POWER.wand.farbe;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, cy - 2);
      ctx.lineTo(cx + r * 0.15, cy - 2);
      ctx.lineTo(cx + r * 0.15, cy - 5);
      ctx.lineTo(cx + r * 0.6, cy);
      ctx.lineTo(cx + r * 0.15, cy + 5);
      ctx.lineTo(cx + r * 0.15, cy + 2);
      ctx.lineTo(cx - r * 0.45, cy + 2);
      ctx.fill();
    } else {
      const sw = Math.sin(t / 250) * 1.5;
      ctx.fillStyle = POWER.geist.farbe;
      ctx.beginPath();
      ctx.arc(cx, cy - 2 + sw, r - 1, Math.PI, 0);
      ctx.lineTo(cx + r - 1, cy + r - 2 + sw);
      for (let i = 0; i < 3; i++) {
        const x0 = cx + r - 1 - ((i + 0.5) * (2 * r - 2)) / 3;
        ctx.lineTo(x0, cy + r - 6 + sw);
        ctx.lineTo(x0 - (2 * r - 2) / 6, cy + r - 2 + sw);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0f0e13";
      ctx.fillRect(cx - 4, cy - 4 + sw, 3, 4);
      ctx.fillRect(cx + 1.5, cy - 4 + sw, 3, 4);
    }
  }

  function ende() {
    zustand = "ende";
    const neuer = ergebnis({ punkte });
    melde(() => `<p class="big">Game Over</p><p>${punkte} Punkte · Länge ${schlange.length}${neuer ? " · neuer Highscore!" : ""}</p><p class="small">Leertaste oder Klick für ein neues Spiel</p>${wahl()}`);
  }

  // Restzeit der Wirkung als Leiste oben
  function effektLeiste(t) {
    if (!effekt) return;
    const k = effekt.rest / POWER[effekt.art].dauer;
    ctx.fillStyle = "rgba(15, 14, 19, 0.7)";
    ctx.fillRect(W / 2 - 62, 6, 124, 14);
    ctx.fillStyle = POWER[effekt.art].farbe;
    ctx.fillRect(W / 2 - 40, 10, 98 * k, 6);
    symbol(effekt.art, W / 2 - 51, 13, 6, t);
  }

  // Fortschritt des laufenden Schritts (0 … 1). Gezeichnet wird nach vorn: der Kopf gleitet
  // von seinem Feld in Richtung des nächsten, jedes Glied zum Feld seines Vordermanns.
  // So sieht man eine Eingabe sofort, und das Tempo ist in jede Richtung gleich.
  // umRand: auch beim Durchgang durch die Wand weitergleiten statt stehen zu bleiben
  function gliederLage(umRand) {
    const k = zustand === "laeuft" || zustand === "pause" ? Math.min(1, akku) : 0;
    return schlange.map((teil, i) => {
      if (i === 0) return { x: teil.x + dir.x * k, y: teil.y + dir.y * k };
      let dx = schlange[i - 1].x - teil.x;
      let dy = schlange[i - 1].y - teil.y;
      if (umRand) {
        if (Math.abs(dx) === SP - 1) dx = -Math.sign(dx);
        if (Math.abs(dy) === ZE - 1) dy = -Math.sign(dy);
      }
      if (Math.abs(dx) + Math.abs(dy) !== 1) return { x: teil.x, y: teil.y };
      return { x: teil.x + dx * k, y: teil.y + dy * k };
    });
  }

  function zeichneFieber(t) {
    const k = zustand === "laeuft" || zustand === "pause" ? Math.min(1, akku) : 0;
    const bald = effekt && effekt.rest < 1.2 && Math.floor(t / 110) % 2;
    maler[design].zeichne(t, {
      lage: gliederLage(true),
      dir, steine,
      happen: happen.map((h) => ({ ...h, x: h.vx + (h.x - h.vx) * h.p, y: h.vy + (h.y - h.vy) * h.p, laeuft: h.p < 1 })),
      item: item && !(item.rest < 2 && Math.floor(t / 120) % 2) ? item : null,
      beulen: beulen.map((b) => b + k),
      waende: S.waende,
      portal: effekt?.art === "wand" || nachlauf > 0,
      portalWarnt: (effekt?.art === "wand" && effekt.rest < 1.5 && Math.floor(t / 110) % 2) || (nachlauf > 0 && Math.floor(t / 60) % 2),
      geist: effekt?.art === "geist" && !bald,
      zeitlupe: effekt?.art === "langsam" && !bald,
      ende: zustand === "ende",
      bereit: zustand === "bereit",
    });
    effektLeiste(t);
  }

  function zeichne(t) {
    if (maler[design]) return zeichneFieber(t);
    ctx.fillStyle = "#0f0e13";
    ctx.fillRect(0, 0, W, H);
    // feines Raster
    ctx.fillStyle = "#16141c";
    for (let x = 0; x < SP; x++) for (let y = 0; y < ZE; y++) if ((x + y) % 2) ctx.fillRect(x * T, y * T, T, T);
    if (S.waende) {
      const portal = effekt?.art === "wand" || nachlauf > 0;
      // letzte 1,5 s blinkt die Wand, im Nachlauf schnell
      const endet = (effekt?.art === "wand" && effekt.rest < 1.5 && Math.floor(t / 110) % 2) || (nachlauf > 0 && Math.floor(t / 60) % 2);
      if (portal && !endet) {
        // Wand ist offen: grün gestrichelt und laufend
        ctx.strokeStyle = POWER.wand.farbe;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t / 30;
        ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "#4a4166";
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, W - 2, H - 2);
      }
    }
    ctx.fillStyle = "#3a3550";
    for (const s of steine) ctx.fillRect(s.x * T + 2, s.y * T + 2, T - 4, T - 4);

    // Futter: blinkendes Bit
    const puls = 2 + Math.round(Math.sin(t / 160) * 1.5);
    ctx.fillStyle = "#f5d97a";
    for (const h of happen) ctx.fillRect(h.x * T + 6 - puls / 2, h.y * T + 6 - puls / 2, T - 12 + puls, T - 12 + puls);

    // liegendes Power-up: leuchtet, blinkt kurz bevor es verschwindet
    if (item && !(item.rest < 2 && Math.floor(t / 120) % 2)) {
      const cx = item.x * T + T / 2;
      const cy = item.y * T + T / 2;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, T);
      g.addColorStop(0, POWER[item.art].farbe + "66");
      g.addColorStop(1, POWER[item.art].farbe + "00");
      ctx.fillStyle = g;
      ctx.fillRect(cx - T, cy - T, T * 2, T * 2);
      symbol(item.art, cx, cy, 9, t);
    }

    const geist = effekt?.art === "geist";
    const zeitlupe = effekt?.art === "langsam";
    const endetBald = effekt && effekt.rest < 1.2 && Math.floor(t / 110) % 2;
    // als Geist halb durchsichtig (Überlappungen sieht man dann)
    ctx.globalAlpha = geist && !endetBald ? 0.55 : 1;
    const lage = gliederLage(false);
    // Körper als durchgehendes Band: Kopf → Mitten der Felder → Schwanz
    const pfad = [lage[0], ...schlange.slice(0, -1), lage[lage.length - 1]];
    const skin = gewaehlt("snake");
    const skinZeit = performance.now() / 1000;
    ctx.strokeStyle = zeitlupe && !endetBald ? "#7fb8ff" : skin.strich(skinZeit);
    ctx.lineWidth = T - 6;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    pfad.forEach((p, i) => {
      const x = p.x * T + T / 2;
      const y = p.y * T + T / 2;
      const davor = pfad[i - 1];
      // über den Rand (ohne Wände) nicht quer über das Feld verbinden
      if (!i || Math.abs(p.x - davor.x) > 1.01 || Math.abs(p.y - davor.y) > 1.01) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    for (let i = lage.length - 1; i >= 0; i--) {
      const teil = lage[i];
      if (zeitlupe && !endetBald) ctx.fillStyle = i === 0 ? "#ffffff" : i % 2 ? "#a8d4ff" : "#7fb8ff";
      else ctx.fillStyle = skin.glied(i, skinZeit);
      ctx.fillRect(teil.x * T + 2, teil.y * T + 2, T - 4, T - 4);
    }
    ctx.globalAlpha = 1;
    effektLeiste(t);
    // Augen am Kopf, quer zur Laufrichtung
    const kopf = lage[0];
    const mx = kopf.x * T + T / 2 + dir.x * 4;
    const my = kopf.y * T + T / 2 + dir.y * 4;
    ctx.fillStyle = "#0f0e13";
    for (const s of [-1, 1]) ctx.fillRect(mx - dir.y * 4 * s - 1.5, my + dir.x * 4 * s - 1.5, 3, 3);
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - (zuletzt || t)) / 1000);
    zuletzt = t;
    if (zustand === "laeuft") {
      if (item && (item.rest -= dt) <= 0) item = null;
      if (nachlauf > 0 && (nachlauf -= dt) <= 0) {
        nachlauf = 0;
        zeigeStatus();
      }
      if (effekt) {
        const vorher = Math.ceil(effekt.rest);
        effekt.rest -= dt;
        if (effekt.rest <= 0) {
          if (effekt.art === "wand") nachlauf = PORTAL_NACHLAUF;
          effekt = null;
        }
        if (!effekt || Math.ceil(effekt.rest) !== vorher) zeigeStatus();
      }
      const zeit = dt * (effekt?.art === "langsam" ? 0.55 : 1);
      if (DESIGNS[design].menschen) laufeMenschen(zeit);
      akku += zeit * tempo;
      while (akku >= 1 && zustand === "laeuft") {
        akku -= 1;
        schritt();
      }
    }
    zeichne(t);
  }

  function los() {
    if (zustand === "ende") neu();
    if (zustand !== "laeuft") {
      zustand = "laeuft";
      nachricht(null);
    }
  }
  function pause() {
    if (zustand !== "laeuft") return;
    zustand = "pause";
    melde(() => `<p class="big">Pause</p><p class="small">Leertaste oder Klick zum Weiterspielen</p>${wahl()}`);
  }

  const aus1 = richtungsEingabe(canvas, {
    richtung(r) {
      // In der Pause (und nach dem Ende) zählen Richtungstasten nicht
      if (zustand === "pause" || zustand === "ende") return;
      const n = RICHTUNG[r];
      const gleich = (a, b) => a.x === b.x && a.y === b.y;
      const gegen = (a, b) => a.x === -b.x && a.y === -b.y;
      // Direkte Steuerung: Ist der laufende Schritt erst am Anfang (oder steht das Spiel),
      // wird er sofort in die neue Richtung gelenkt statt erst beim nächsten Feld
      if (!warteschlange.length && (zustand !== "laeuft" || akku < DIREKT_BIS) && !gegen(n, bewegt)) {
        if (!gleich(n, dir)) dir = { ...n };
      } else {
        const letzte = warteschlange.at(-1) || dir;
        // nicht direkt umdrehen; max. 2 Eingaben vormerken
        if (gegen(n, letzte) || gleich(n, letzte)) return;
        if (warteschlange.length < 2) warteschlange.push({ ...n });
      }
      if (zustand === "bereit") los();
    },
    leertaste: () => (zustand === "laeuft" ? pause() : los()),
    tippen: () => zustand !== "laeuft" && los(),
  });
  const aus2 = overlayKlick(() => zustand !== "laeuft" && los());

  zustand = "bereit";
  neu();
  if (design !== "klassisch") setzeDesign(design);
  melde(() => `<p class="big">Snake</p><p>Friss ${DESIGNS[design].friss}${S.waende ? ", die Wand ist tabu" : ", du kannst durch die Wände"}. Manchmal taucht ein Power-up auf: Uhr = 5 s Zeitlupe, Geist = 5 s durch dich selbst${S.waende ? ", Portal = 5 s durch die Wände" : ""}.</p><p class="small">Pfeiltaste, Wischen oder Klick zum Start</p>${wahl()}`);
  raf = requestAnimationFrame(loop);

  return {
    pause,
    stop() {
      gestoppt = true;
      msg.removeEventListener("click", designKlick);
      cancelAnimationFrame(raf);
      aus1();
      aus2();
    },
  };
}
