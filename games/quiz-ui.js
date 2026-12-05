// Gemeinsame Oberfläche für die Lernspiele: Zeitbalken, Punkte, Serie, Eingabe oder Auswahl,
// Bildschirm-Ziffernfeld und eine Auswertung mit den Fehlern am Ende.

const TASTEN = {
  bin: ["0", "1"],
  dez: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  hex: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F"],
  ip: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "."],
};

// Leichter Modus = Übungsmodus: keine ablaufende Zeit. Statt des Zeitbalkens steht dort
// „Übungsmodus · ohne Zeit“ und ein Knopf „Beenden“. Übungsrunden zählen nicht für die Bestenliste.
export function uebungsLeiste(oben, beenden) {
  const zeit = oben.querySelector(".quiz-zeit");
  if (zeit) zeit.hidden = true;
  const leiste = document.createElement("div");
  leiste.className = "quiz-uebung";
  leiste.innerHTML = `<span>Übungsmodus · ohne Zeit</span><button type="button" class="more quiz-beenden">Beenden</button>`;
  oben.prepend(leiste);
  leiste.querySelector("button").addEventListener("click", beenden);
  return leiste;
}

export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/**
 * naechste() liefert die nächste Frage:
 *  { frage: html, loesung: text, pruefe(eingabe) → bool, tastatur?: "bin"|"dez"|"hex"|"ip",
 *    optionen?: [text], richtigIndex?: number, erklaerung?: html, platzhalter?: text,
 *    freitext?: bool (normale Tastatur, keine Großbuchstaben), hinweis?: text (aufdeckbar, halbe Punkte) }
 * weiterKnopf: bei falscher Antwort hält die Zeit an, die Lösung bleibt stehen, weiter geht es erst mit „Weiter“
 * ohneZeit: Übungsmodus (leicht) – keine Uhr, beenden per Knopf, kein Eintrag in die Bestenliste
 * neueRunde: wird bei jedem Start aufgerufen (z. B. Fragenstapel neu mischen)
 * anzahl: feste Zahl an Fragen pro Runde (Zahl oder Funktion). Liefert naechste() null, endet die Runde.
 * themen: [{ id, name, anzahl }] – Themen zum gezielten Üben auf dem Startbildschirm; thema(id) wird vor dem Start gerufen
 *
 * Übungsmodus (leicht): Erklärung auch nach richtigen Antworten, und vor dem Ende kann man
 * die falsch beantworteten Fragen so lange wiederholen, bis alle sitzen.
 */
export function quizSpiel({ dom, status, nachricht, ergebnis, titel, intro, sekunden, punkteJe, naechste, weiterKnopf = false, ohneZeit = false, neueRunde = null, anzahl = 0, themen = null, thema = null }) {
  // im Übungsmodus bleibt die Lösung nach einem Fehler stehen, bis man „Weiter“ drückt
  if (ohneZeit) weiterKnopf = true;
  const grob = window.matchMedia("(pointer: coarse)").matches; // Touch: eigenes Ziffernfeld statt Handytastatur
  dom.innerHTML = `
    <div class="quiz">
      <div class="quiz-top">
        <div class="quiz-zeit" aria-hidden="true"><span></span></div>
        <span class="quiz-fortschritt num" hidden></span>
        <span class="quiz-serie num"></span>
      </div>
      <div class="quiz-frage" aria-live="polite" tabindex="-1"></div>
      <form class="quiz-form" autocomplete="off">
        <input class="quiz-input num" type="text" spellcheck="false" autocapitalize="characters" autocorrect="off" aria-label="Antwort" ${grob ? "readonly" : ""} />
        <button class="btn quiz-pruefen" type="submit">Prüfen</button>
      </form>
      <div class="quiz-hilfe" hidden>
        <button class="quiz-hinweis-btn" type="button">Hinweis aufdecken <span>halbe Punkte</span></button>
        <p class="quiz-hinweis" hidden></p>
      </div>
      <div class="quiz-optionen" hidden></div>
      <p class="quiz-feedback" aria-live="assertive"></p>
      <div class="quiz-pad" hidden></div>
      <button class="more quiz-skip" type="button">Überspringen</button>
    </div>`;
  const el = (s) => dom.querySelector(s);
  const frageEl = el(".quiz-frage");
  const form = el(".quiz-form");
  const input = el(".quiz-input");
  const optionen = el(".quiz-optionen");
  const feedback = el(".quiz-feedback");
  const pad = el(".quiz-pad");
  const balken = el(".quiz-zeit span");
  const serieEl = el(".quiz-serie");
  const fortschrittEl = el(".quiz-fortschritt");
  const gesamtZahl = () => (typeof anzahl === "function" ? anzahl() : anzahl);
  const hilfe = el(".quiz-hilfe");
  const hinweisBtn = el(".quiz-hinweis-btn");
  const hinweisEl = el(".quiz-hinweis");
  if (ohneZeit) uebungsLeiste(el(".quiz-top"), () => laeuft && fertig());

  let frage, punkte, serie, richtig, gesamt, fehler, ende, timer, sperre, laeuft, raf, hinweise, mitHinweis;
  let angehalten = 0; // Zeitpunkt, seit dem die Uhr steht (0 = läuft)
  const jetzt = () => (angehalten || performance.now());
  function weiter() {
    if (!laeuft || !angehalten) return;
    ende += performance.now() - angehalten;
    angehalten = 0;
    sperre = false;
    zeigeFrage();
    dom.scrollTo?.({ top: 0 });
  }

  function zeigeStatus() {
    status(`${punkte} Pkt · ${richtig}/${gesamt} richtig`);
    serieEl.textContent = serie >= 3 ? `Serie ${serie} · +${bonus()}` : "";
  }
  const bonus = () => (serie >= 3 ? Math.min(serie - 2, 5) * Math.round(punkteJe / 5) : 0);

  function baueTastatur(art) {
    if (!art) {
      pad.hidden = true;
      return;
    }
    pad.hidden = false;
    pad.dataset.art = art;
    pad.innerHTML =
      TASTEN[art].map((t) => `<button type="button" class="quiz-taste num" data-t="${t}">${t}</button>`).join("") +
      `<button type="button" class="quiz-taste quiz-loeschen" data-t="⌫" aria-label="Löschen">⌫</button>` +
      `<button type="button" class="quiz-taste quiz-ok" data-t="ok">OK</button>`;
  }

  let nummer = 0;
  // Wiederholung der Fehler (nur Übungsmodus)
  let offen = []; // falsch beantwortete Fragen, die noch nicht wiederholt wurden
  let wiederholung = null; // { schlange, start, richtig }
  // Antworten neu mischen, damit man sich nicht die Position merkt
  function neuGemischt(f) {
    if (!f.optionen) return f;
    const idx = f.optionen.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return { ...f, optionen: idx.map((i) => f.optionen[i]), richtigIndex: idx.indexOf(f.richtigIndex) };
  }
  function zeigeFrage() {
    if (wiederholung) {
      frage = wiederholung.schlange.shift();
      if (!frage) return fertig(true);
      frage = neuGemischt(frage);
      fortschrittEl.hidden = false;
      fortschrittEl.textContent = `Wiederholung · noch ${wiederholung.schlange.length + 1}`;
    } else {
      frage = naechste();
      // alle Fragen der Runde beantwortet: Ende statt von vorn
      if (!frage) return fertig(true);
      nummer++;
      const n = gesamtZahl();
      fortschrittEl.hidden = !n;
      if (n) fortschrittEl.textContent = `Frage ${nummer} von ${n}`;
    }
    frageEl.innerHTML = frage.frage;
    feedback.textContent = "";
    feedback.className = "quiz-feedback";
    mitHinweis = false;
    hilfe.hidden = !frage.hinweis;
    hinweisBtn.hidden = false;
    hinweisEl.hidden = true;
    hinweisEl.textContent = frage.hinweis || "";
    if (frage.optionen) {
      form.hidden = true;
      pad.hidden = true;
      optionen.hidden = false;
      optionen.innerHTML = frage.optionen.map((o, i) => `<button type="button" class="quiz-option" data-i="${i}"><span class="num">${i + 1}</span>${esc(o)}</button>`).join("");
      // Fokus auf die Frage statt auf die erste Antwort: sonst trägt die erste Antwort
      // der neuen Frage einen Rahmen, als wäre sie schon ausgewählt (Tasten 1–4 gehen trotzdem)
      if (document.activeElement && dom.contains(document.activeElement)) frageEl.focus({ preventScroll: true });
    } else {
      form.hidden = false;
      optionen.hidden = true;
      input.value = "";
      input.placeholder = frage.platzhalter || "";
      // Freitext (z. B. Befehle): echte Handytastatur, nichts automatisch groß schreiben
      input.readOnly = grob && !frage.freitext;
      input.setAttribute("autocapitalize", frage.freitext ? "off" : "characters");
      input.setAttribute("aria-label", frage.freitext ? "Befehl eingeben" : "Antwort");
      baueTastatur(frage.tastatur);
      if (!grob) input.focus({ preventScroll: true });
    }
  }

  function antworte(eingabe, optionIndex) {
    if (!laeuft || sperre) return;
    const ok = frage.optionen ? optionIndex === frage.richtigIndex : frage.pruefe(eingabe);
    sperre = true;
    if (wiederholung) return antworteWiederholung(ok, optionIndex);
    gesamt++;
    if (ok) {
      richtig++;
      serie++;
      const wert = punkteJe + bonus();
      punkte += mitHinweis ? Math.round(wert / 2) : wert;
      feedback.textContent = mitHinweis ? `Richtig! Mit Hinweis: +${Math.round(wert / 2)}` : "Richtig!";
      feedback.className = "quiz-feedback ok";
    } else {
      serie = 0;
      if (ohneZeit) offen.push(frage);
      fehler.push({ frage: frage.frage, loesung: frage.loesung, eingabe: frage.optionen ? frage.optionen[optionIndex] ?? "–" : eingabe || "–" });
      feedback.innerHTML = `Richtig wäre: <strong class="num">${esc(frage.loesung)}</strong>${frage.erklaerung ? `<span class="quiz-erkl">${frage.erklaerung}</span>` : ""}`;
      feedback.className = "quiz-feedback falsch";
    }
    if (frage.optionen) {
      optionen.querySelectorAll(".quiz-option").forEach((b, i) => {
        if (i === frage.richtigIndex) b.classList.add("ok");
        else if (i === optionIndex) b.classList.add("falsch");
      });
    }
    hinweisBtn.hidden = true;
    zeigeStatus();
    // Übungsmodus: auch nach richtigen Antworten die Erklärung zeigen, damit man das Warum mitnimmt
    if (ok && ohneZeit && frage.erklaerung) {
      feedback.insertAdjacentHTML("beforeend", `<span class="quiz-erkl">${frage.erklaerung}</span>`);
      return warteAufWeiter(false);
    }
    if (!ok && weiterKnopf) return warteAufWeiter(!ohneZeit);
    setTimeout(() => {
      sperre = false;
      if (laeuft) zeigeFrage();
    }, ok ? 450 : frage.erklaerung ? 2600 : 1600);
  }

  function warteAufWeiter(zeitHinweis) {
    angehalten = performance.now();
    feedback.insertAdjacentHTML("beforeend", `<span class="quiz-weiter-zeile">${zeitHinweis ? `<span class="quiz-pause">Zeit angehalten</span>` : ""}<button class="btn quiz-weiter" type="button">Weiter <span class="quiz-taste-hinweis">Enter</span></button></span>`);
    const knopf = feedback.querySelector(".quiz-weiter");
    knopf.addEventListener("click", weiter);
    knopf.focus({ preventScroll: true });
    // am Handy liegen Erklärung und Knopf oft unter dem sichtbaren Bereich
    feedback.scrollIntoView({ block: "end", behavior: "smooth" });
  }

  function antworteWiederholung(ok, optionIndex) {
    if (ok) {
      wiederholung.richtig++;
      feedback.textContent = "Richtig – sitzt jetzt!";
      feedback.className = "quiz-feedback ok";
    } else {
      // kommt später noch einmal
      wiederholung.schlange.push(frage);
      feedback.innerHTML = `Noch nicht. Richtig wäre: <strong class="num">${esc(frage.loesung)}</strong> – die Frage kommt gleich noch einmal.`;
      feedback.className = "quiz-feedback falsch";
    }
    if (frage.erklaerung) feedback.insertAdjacentHTML("beforeend", `<span class="quiz-erkl">${frage.erklaerung}</span>`);
    if (frage.optionen) {
      optionen.querySelectorAll(".quiz-option").forEach((b, i) => {
        if (i === frage.richtigIndex) b.classList.add("ok");
        else if (i === optionIndex) b.classList.add("falsch");
      });
    }
    hinweisBtn.hidden = true;
    warteAufWeiter(false);
  }

  function tick() {
    if (ohneZeit) return;
    const rest = Math.max(0, ende - jetzt());
    balken.style.transform = `scaleX(${rest / (sekunden * 1000)})`;
    balken.classList.toggle("knapp", rest < 10000);
    if (rest <= 0) return fertig();
    raf = requestAnimationFrame(tick);
  }

  // Übungsmodus: vor dem Ende anbieten, die Fehler noch einmal richtig zu beantworten
  function angebotWiederholen() {
    laeuft = false;
    const n = offen.length;
    nachricht(`
      <p class="big">Fast geschafft!</p>
      <p>${richtig} von ${gesamt} richtig. ${n === 1 ? "Eine Frage war" : `${n} Fragen waren`} noch falsch.</p>
      <p>Beantworte ${n === 1 ? "sie" : "sie"} jetzt noch einmal richtig, bevor du aufhörst. Was du wieder falsch hast, kommt so lange zurück, bis es sitzt.</p>
      <p><button class="btn" type="button" data-wdh>Fehler wiederholen</button> <button class="more" type="button" data-auswertung>Lieber jetzt beenden</button></p>`);
    const m = document.getElementById("stage-msg");
    m.querySelector("[data-wdh]").addEventListener("click", (e) => {
      e.stopPropagation();
      wiederholung = { schlange: offen.slice(), start: offen.length, richtig: 0 };
      offen = [];
      laeuft = true;
      sperre = false;
      angehalten = 0;
      nachricht(null);
      zeigeFrage();
    });
    m.querySelector("[data-auswertung]").addEventListener("click", (e) => {
      e.stopPropagation();
      laeuft = true;
      offen = [];
      fertig(false, true);
    });
  }

  function fertig(alleGeschafft = false, ohneAngebot = false) {
    if (!laeuft) return;
    if (ohneZeit && !wiederholung && offen.length && !ohneAngebot) return angebotWiederholen();
    const wdh = wiederholung;
    wiederholung = null;
    offen = [];
    laeuft = false;
    cancelAnimationFrame(raf);
    const quote = gesamt ? Math.round((richtig / gesamt) * 100) : 0;
    const neu = ohneZeit ? false : ergebnis({ punkte });
    const liste = fehler
      .slice(-5)
      .map((f) => `<li><span class="quiz-auswertung-frage">${f.frage}</span><span>deine Antwort <span class="num">${esc(f.eingabe)}</span> · richtig <strong class="num">${esc(f.loesung)}</strong></span></li>`)
      .join("");
    nachricht(`
      <p class="big">${wdh && !wdh.schlange.length ? "Alle Fehler ausgebessert!" : alleGeschafft ? "Alle Fragen geschafft!" : ohneZeit ? "Übung beendet" : "Zeit um!"}</p>
      <p>${punkte} Punkte · ${richtig} von ${gesamt} richtig (${quote} %)${hinweise ? ` · ${hinweise} ${hinweise === 1 ? "Hinweis" : "Hinweise"} genutzt` : ""}${neu ? " · neuer Highscore!" : ""}</p>
      ${wdh ? `<p>Wiederholung: ${wdh.start} ${wdh.start === 1 ? "Fehler" : "Fehler"} ${wdh.schlange.length ? `– ${wdh.schlange.length} ${wdh.schlange.length === 1 ? "sitzt" : "sitzen"} noch nicht` : "– jetzt alle richtig beantwortet ✓"}</p>` : ""}
      ${ohneZeit ? `<p class="small">Übungsrunde ohne Zeit – zählt nicht für die Bestenliste.</p>` : ""}
      ${liste ? `<div class="quiz-auswertung"><p class="small">Zum Nachlernen:</p><ul>${liste}</ul></div>` : ""}
      <p><button class="btn" type="button" data-neu>Nochmal</button></p>`);
    document.querySelector("#stage-msg [data-neu]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      los();
    });
  }

  function los() {
    punkte = 0;
    serie = 0;
    richtig = 0;
    gesamt = 0;
    fehler = [];
    hinweise = 0;
    sperre = false;
    angehalten = 0;
    laeuft = true;
    nummer = 0;
    offen = [];
    wiederholung = null;
    neueRunde?.();
    nachricht(null);
    zeigeStatus();
    zeigeFrage();
    ende = performance.now() + sekunden * 1000;
    cancelAnimationFrame(raf);
    if (!ohneZeit) raf = requestAnimationFrame(tick);
  }

  // ---------- Eingabe ----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.trim()) antworte(input.value.trim());
  });
  optionen.addEventListener("click", (e) => {
    const b = e.target.closest(".quiz-option");
    if (b) antworte(null, Number(b.dataset.i));
  });
  pad.addEventListener("click", (e) => {
    const b = e.target.closest(".quiz-taste");
    if (!b) return;
    const t = b.dataset.t;
    if (t === "⌫") input.value = input.value.slice(0, -1);
    else if (t === "ok") input.value.trim() && antworte(input.value.trim());
    else input.value += t;
  });
  el(".quiz-skip").addEventListener("click", () => antworte("", -1));
  hinweisBtn.addEventListener("click", () => {
    if (!laeuft || sperre || mitHinweis) return;
    mitHinweis = true;
    hinweise++;
    hinweisBtn.hidden = true;
    hinweisEl.hidden = false;
    input.focus({ preventScroll: true });
  });
  const onKey = (e) => {
    if (!laeuft) {
      if (e.key === "Enter" && !document.getElementById("stage-msg").hidden && gesamt === undefined) los();
      return;
    }
    if (angehalten) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        weiter();
      }
      return;
    }
    if (frage?.optionen && /^[1-9]$/.test(e.key) && Number(e.key) <= frage.optionen.length) {
      e.preventDefault();
      antworte(null, Number(e.key) - 1);
    }
  };
  window.addEventListener("keydown", onKey);
  const msg = document.getElementById("stage-msg");
  const onMsg = (e) => {
    if (e.target.closest("button")) return;
    if (gesamt === undefined) los(); // nur der Startbildschirm startet per Klick
  };
  msg.addEventListener("click", onMsg);

  status(titel);
  const themenHtml = themen?.length
    ? `<div class="quiz-themen"><p class="small">Oder gezielt ein Thema üben:</p><div class="quiz-themen-liste">${themen.map((t) => `<button type="button" class="quiz-thema" data-thema="${esc(t.id)}">${esc(t.name)} <span class="num">${t.anzahl}</span></button>`).join("")}</div></div>`
    : "";
  nachricht(`<p class="big">${esc(titel)}</p><p>${intro}</p><p class="small">${ohneZeit ? "Übungsmodus ohne Zeit – in Ruhe üben, beenden, wann du willst" : `${sekunden} Sekunden`} · Klick zum Start</p><p><button class="btn" type="button" data-start>${themen?.length ? "Alle Themen" : "Los geht's"}</button></p>${themenHtml}`);
  document.querySelector("#stage-msg [data-start]")?.addEventListener("click", (e) => {
    e.stopPropagation();
    thema?.(null);
    los();
  });
  document.querySelectorAll("#stage-msg [data-thema]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      thema?.(b.dataset.thema);
      los();
    }),
  );

  return {
    pause() {},
    stop() {
      laeuft = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      msg.removeEventListener("click", onMsg);
      dom.innerHTML = "";
    },
  };
}
