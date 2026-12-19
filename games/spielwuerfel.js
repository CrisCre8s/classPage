// Spielwürfel: Würfe in einem Klassenzimmer, gerendert mit Blender (Cycles) und Rigid-Body-Physik.
// Die Zahl kommt aus crypto.getRandomValues (gleich verteilt). Danach spielt ein Video ab, in dem der
// Würfel genau mit dieser Zahl oben liegen bleibt; je Zahl gibt es zwei verschiedene Würfe,
// als Querformat (Desktop) und als eigene Hochformat-Fassung mit anderem Kamerawinkel (Handy).
import { WUERFE, WUERFE_HOCH } from "./spielwuerfel-daten.js";

export const DOM = true;
export const HILFE = "Bild antippen, „Würfeln“ drücken oder Leertaste/Enter · jede Zahl von 1 bis 6 ist gleich wahrscheinlich";

const ANZAHL_KEY = "spielwuerfel-anzahl";
const PFAD = "/wuerfel/";
const FPS = 30;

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
  dom.innerHTML = `
    <div class="sw-raum">
      <img class="sw-bild" alt="" />
      <video class="sw-video" muted playsinline preload="auto" aria-hidden="true"></video>
      <div class="sw-ergebnis" aria-hidden="true"></div>
      <div class="sw-leiste">
        <button type="button" class="sw-knopf">Würfeln</button>
        <p class="sw-anzeige" aria-live="polite">Bereit</p>
        <ol class="sw-verlauf" aria-label="Letzte Würfe"></ol>
      </div>
    </div>`;

  const el = (s) => dom.querySelector(s);
  const raum = el(".sw-raum");
  const video = el(".sw-video");
  const bild = el(".sw-bild");
  const knopf = el(".sw-knopf");
  const anzeige = el(".sw-anzeige");
  const ergebnisEl = el(".sw-ergebnis");
  const verlaufEl = el(".sw-verlauf");
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  status?.("Bereit zum Würfeln");

  let rollt = false;
  // Hochkant (Handy) bekommt die Hochformat-Fassung, sonst das Querformat
  const istHoch = () => WUERFE_HOCH.length > 0 && raum.clientHeight > raum.clientWidth * 1.05;
  let hoch = istHoch();
  const liste = () => (hoch ? WUERFE_HOCH : WUERFE);
  const startbild = () => {
    bild.src = PFAD + (hoch ? "klassenzimmer-hoch.jpg" : "klassenzimmer.jpg");
    bild.style.objectPosition = video.style.objectPosition = "";
    raum.classList.toggle("hoch", hoch);
    raum.classList.remove("video-an");
  };
  startbild();
  // Drehen des Handys: auf die andere Fassung wechseln (zurück zum leeren Tisch)
  const beobachter = new ResizeObserver(() => {
    const neu = istHoch();
    if (neu !== hoch && !rollt) {
      hoch = neu;
      startbild();
    }
  });
  beobachter.observe(raum);

  // MP4 (H.264) wo möglich, sonst WebM (VP9)
  const endung = video.canPlayType("video/mp4; codecs=avc1.42E01E") ? ".mp4" : ".webm";
  // Videos im Hintergrund vorladen, damit der Wurf sofort startet
  const quellen = new Map();
  let aus = false;
  (async () => {
    // zuerst die Fassung, die gerade gebraucht wird
    for (const w of [...liste(), ...(hoch ? WUERFE : WUERFE_HOCH)]) {
      if (aus) return;
      try {
        const r = await fetch(PFAD + w.datei + endung);
        if (r.ok && !aus) quellen.set(w.datei, URL.createObjectURL(await r.blob()));
      } catch {}
    }
  })();

  // Klack beim Aufprall (kurzes, gefiltertes Rauschen)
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
      f.frequency.value = 2200;
      g.gain.value = 0.15 + 0.4 * staerke;
      q.buffer = n;
      q.connect(f).connect(g).connect(audio.destination);
      q.start();
    } catch {}
  }

  let timer = [];
  let verlauf = [];

  async function wuerfeln() {
    if (rollt) return;
    rollt = true;
    knopf.disabled = true;
    ergebnisEl.classList.remove("an");
    anzeige.textContent = "Rollt …";
    status?.("Rollt …");

    const zahl = zufallsZahl();
    const passend = liste().filter((w) => w.zahl === zahl);
    const wurf = passend[Math.floor(Math.random() * passend.length)];
    const ende = () => {
      bild.src = PFAD + wurf.ende;
      fertig(zahl);
    };

    // Auf schmalen Bildschirmen wird seitlich beschnitten: Ausschnitt so legen, dass der Würfel im Bild bleibt
    const pos = `${Math.round(wurf.x * 100)}% 75%`;
    video.style.objectPosition = pos;
    bild.style.objectPosition = pos;

    if (ruhig) return ende();
    video.src = quellen.get(wurf.datei) || PFAD + wurf.datei + endung;
    video.onended = ende;
    try {
      await video.play();
    } catch {
      // Abspielen blockiert (z. B. Energiesparmodus): direkt das Endbild zeigen
      return ende();
    }
    raum.classList.add("video-an");
    timer.forEach(clearTimeout);
    timer = wurf.stoesse.map(([bildNr, staerke]) => setTimeout(() => klack(staerke), (bildNr / FPS) * 1000));
  }

  function fertig(zahl) {
    rollt = false;
    knopf.disabled = false;
    anzeige.textContent = `Gewürfelt: ${zahl}`;
    ergebnisEl.textContent = String(zahl);
    ergebnisEl.classList.add("an");
    verlauf = [zahl, ...verlauf].slice(0, 10);
    verlaufEl.innerHTML = verlauf.map((z) => `<li>${z}</li>`).join("");
    schreibe(ANZAHL_KEY, lese(ANZAHL_KEY, 0) + 1);
    status?.(`Gewürfelt: ${zahl}`);
  }

  knopf.addEventListener("click", wuerfeln);
  video.addEventListener("click", wuerfeln);
  bild.addEventListener("click", wuerfeln);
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
    pause() {
      video.pause();
    },
    stop() {
      aus = true;
      beobachter.disconnect();
      timer.forEach(clearTimeout);
      video.pause();
      removeEventListener("keydown", taste);
      quellen.forEach((u) => URL.revokeObjectURL(u));
      audio?.close?.();
      dom.innerHTML = "";
    },
  };
}
