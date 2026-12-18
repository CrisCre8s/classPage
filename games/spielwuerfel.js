// Spielwürfel: ein 3D-Würfel (CSS-3D) auf einem Schultisch vor einer Klassenzimmer-Wand.
// Klick, Leertaste oder Enter würfelt. Die Zahl kommt aus crypto.getRandomValues (gleich verteilt),
// erst danach wird der Wurf so animiert, dass genau diese Seite oben landet.
export const DOM = true;
export const HILFE = "Würfel antippen, „Würfeln“ drücken oder Leertaste/Enter · jede Zahl von 1 bis 6 ist gleich wahrscheinlich";

const ANZAHL_KEY = "spielwuerfel-anzahl";

// Augen je Seite als Positionen im 3×3-Raster (0–8)
const AUGEN = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
// Lage der Seiten am Würfel; gegenüberliegende Seiten ergeben zusammen 7
const SEITEN = { 1: "rotateY(0deg)", 6: "rotateY(180deg)", 2: "rotateY(90deg)", 5: "rotateY(-90deg)", 3: "rotateX(90deg)", 4: "rotateX(-90deg)" };
// Drehung, die Seite n nach oben (zur Tischnormalen) bringt
const NACH_OBEN = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };

function zufallsZahl() {
  const a = new Uint32Array(1);
  // Verwerfen statt Modulo-Verzerrung
  const grenze = Math.floor(2 ** 32 / 6) * 6;
  do crypto.getRandomValues(a);
  while (a[0] >= grenze);
  return (a[0] % 6) + 1;
}

const lese = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v == null ? d : JSON.parse(v);
  } catch {
    return d;
  }
};
const schreibe = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export function start({ dom, status }) {
  const seite = (n) =>
    `<div class="sw-seite" style="transform: ${SEITEN[n]} translateZ(var(--halb))">${Array.from({ length: 9 }, (_, i) => `<i${AUGEN[n].includes(i) ? ' class="an"' : ""}></i>`).join("")}</div>`;

  dom.innerHTML = `
    <div class="sw-raum">
      <div class="sw-wand" aria-hidden="true">
        <div class="sw-uhr"><i class="h"></i><i class="m"></i></div>
        <div class="sw-tafel">
          <span class="sw-kreide sw-titel">Würfeln</span>
          <span class="sw-kreide sw-formel">P(6) = 1/6</span>
          <span class="sw-kreide sw-ergebnis" aria-hidden="true">?</span>
          <div class="sw-ablage"><i></i><i></i></div>
        </div>
        <div class="sw-fenster"><i></i><i></i></div>
      </div>
      <div class="sw-tisch" aria-hidden="true">
        <div class="sw-schatten"></div>
        <div class="sw-wuerfel">${[1, 2, 3, 4, 5, 6].map(seite).join("")}</div>
      </div>
      <div class="sw-leiste">
        <button type="button" class="sw-knopf">Würfeln</button>
        <p class="sw-anzeige" aria-live="polite">Bereit</p>
        <ol class="sw-verlauf" aria-label="Letzte Würfe"></ol>
      </div>
    </div>`;

  const el = (s) => dom.querySelector(s);
  const raum = el(".sw-raum");
  const wuerfel = el(".sw-wuerfel");
  const schatten = el(".sw-schatten");
  const knopf = el(".sw-knopf");
  const anzeige = el(".sw-anzeige");
  const tafel = el(".sw-ergebnis");
  const verlaufEl = el(".sw-verlauf");
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // aktuelle Lage: Position auf dem Tisch (in % der Tischgröße), Drehwinkel, Höhe
  let lage = { x: 0, y: 0, gier: 20, rx: -18, ry: 24, h: 0 };
  let raf = 0;
  let rollt = false;
  let verlauf = [];

  function setze(l) {
    wuerfel.style.transform = `translate3d(calc(${l.x} * 1cqw), calc(${l.y} * 1cqh), calc(var(--halb) + ${l.h}px)) rotateZ(${l.gier}deg) rotateX(${l.rx}deg) rotateY(${l.ry}deg)`;
    const s = Math.max(0.45, 1 - l.h / 260);
    schatten.style.transform = `translate3d(calc(${l.x} * 1cqw), calc(${l.y} * 1cqh), 1px) scale(${s})`;
    schatten.style.opacity = String(0.55 * s);
  }
  setze(lage);
  status?.("Bereit zum Würfeln");

  // Klack-Geräusch beim Aufprall (kurzes Rauschen), nur nach einem Klick erlaubt
  let audio;
  function klack(staerke) {
    try {
      audio ||= new AudioContext();
      const n = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate);
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      const q = audio.createBufferSource();
      const f = audio.createBiquadFilter();
      const g = audio.createGain();
      f.type = "bandpass";
      f.frequency.value = 1800;
      g.gain.value = 0.35 * staerke;
      q.buffer = n;
      q.connect(f).connect(g).connect(audio.destination);
      q.start();
    } catch {}
  }

  const ease = (t) => 1 - (1 - t) ** 3;
  const zufall = (a, b) => a + Math.random() * (b - a);

  function wuerfeln() {
    if (rollt) return;
    rollt = true;
    knopf.disabled = true;
    raum.classList.add("rollt");
    anzeige.textContent = "Rollt …";
    tafel.textContent = "…";

    const zahl = zufallsZahl();
    const [zx, zy] = NACH_OBEN[zahl];
    // Ziel: nächste passende Lage ein paar volle Umdrehungen weiter
    const runde = (von, ziel, extra) => {
      const basis = Math.ceil((von - ziel) / 360) * 360 + ziel;
      return basis + 360 * extra;
    };
    const von = { ...lage };
    const ziel = {
      x: zufall(-14, 14),
      y: zufall(-8, 8),
      gier: von.gier + zufall(-120, 120),
      rx: runde(von.rx, zx, 2 + Math.floor(Math.random() * 2)),
      ry: runde(von.ry, zy, 1 + Math.floor(Math.random() * 2)),
    };
    // Wurf kommt von vorne (vom Spieler) auf den Tisch
    const start = { x: von.x + zufall(-6, 6), y: 26 };
    const dauer = ruhig ? 1 : 1500;
    const t0 = performance.now();
    const aufprall = [1 / 6, 1 / 2, 5 / 6];
    let naechsterAufprall = 0;

    function bild(jetzt) {
      const t = Math.min(1, (jetzt - t0) / dauer);
      const e = ease(t);
      // Höhe: fällt und springt zweimal kleiner nach
      const h = ruhig ? 0 : 150 * (1 - t) ** 2 * Math.abs(Math.cos(3 * Math.PI * t));
      while (naechsterAufprall < aufprall.length && t >= aufprall[naechsterAufprall]) {
        klack(1 - naechsterAufprall * 0.35);
        naechsterAufprall++;
      }
      lage = {
        x: start.x + (ziel.x - start.x) * e,
        y: start.y + (ziel.y - start.y) * e,
        gier: von.gier + (ziel.gier - von.gier) * e,
        rx: von.rx + (ziel.rx - von.rx) * e,
        ry: von.ry + (ziel.ry - von.ry) * e,
        h,
      };
      setze(lage);
      if (t < 1) raf = requestAnimationFrame(bild);
      else fertig(zahl);
    }
    raf = requestAnimationFrame(bild);
  }

  function fertig(zahl) {
    // Winkel klein halten, damit sie nicht endlos wachsen
    lage.rx %= 360;
    lage.ry %= 360;
    lage.h = 0;
    setze(lage);
    rollt = false;
    knopf.disabled = false;
    raum.classList.remove("rollt");
    anzeige.textContent = `Gewürfelt: ${zahl}`;
    tafel.textContent = String(zahl);
    tafel.classList.remove("neu");
    void tafel.offsetWidth;
    tafel.classList.add("neu");
    verlauf = [zahl, ...verlauf].slice(0, 10);
    verlaufEl.innerHTML = verlauf.map((z) => `<li>${z}</li>`).join("");
    schreibe(ANZAHL_KEY, lese(ANZAHL_KEY, 0) + 1);
    status?.(`Gewürfelt: ${zahl}`);
  }

  knopf.addEventListener("click", wuerfeln);
  el(".sw-tisch").addEventListener("click", wuerfeln);
  const taste = (e) => {
    if (e.target.closest?.("input, textarea")) return;
    if (e.code === "Space" || e.key === "Enter") {
      if (e.target === knopf && e.key === "Enter") return; // Button löst selbst aus
      e.preventDefault();
      wuerfeln();
    }
  };
  addEventListener("keydown", taste);

  return {
    pause() {},
    stop() {
      cancelAnimationFrame(raf);
      removeEventListener("keydown", taste);
      audio?.close?.();
      dom.innerHTML = "";
    },
  };
}
