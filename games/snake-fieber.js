// Snake-Designs aus Blender (Quellen: blender/snake):
// „Fiebertraum“ – Götterspeise-Schlange auf Küchenboden, „Zombie-Apokalypse Fiebertraum“ – Zombie-Schlange jagt Menschen.
// Nur Darstellung – Regeln, Tempo und Trefferflächen bleiben die von snake.js.
import { ATLAS as FIEBER } from "./snake-fieber-daten.js";
import { ATLAS as ZOMBIE } from "./snake-zombie-daten.js";

const PFAD = "/snake/";
const THEMEN = {
  fieber: {
    ATLAS: FIEBER,
    essen: ["donut", "ei", "ente", "burger", "melone", "pilz"],
    hindernis: ["toaster", "kaktus", "kegel"],
    power: { langsam: "uhr", geist: "geist", wand: "portal" },
    glut: ["255,46,99", "255,138,31", "255,196,31", "56,214,107", "47,139,255", "176,75,255"], // Farbschein je Glied
    kopfGlut: "255,63,164",
    wand: ["#fff6ea", "#ff2e63"], // Zuckerstange
    pupille: 0.52,
  },
  zombie: {
    ATLAS: ZOMBIE,
    essen: ["koch", "bauarbeiter", "buero", "joggerin", "astronaut", "oma"],
    hindernis: ["grab", "tonne", "sperre"],
    power: { langsam: "wecker", geist: "geist", wand: "gully" },
    glut: ["150,255,60", "90,230,110", "180,255,70", "110,240,130", "80,220,120", "160,250,60"],
    kopfGlut: "170,255,60",
    wand: ["#17171d", "#ffd400"], // Absperrband
    pupille: 0.34,
    menschen: true, // laufen umher, haben Angst und hinterlassen Blut
    nebel: true,
  },
};

const lade = (datei) =>
  new Promise((ok, fehler) => {
    const b = new Image();
    b.onload = () => ok(b);
    b.onerror = () => fehler(new Error(`${datei} fehlt`));
    b.src = PFAD + datei;
  });
const bilder = {};
// je Design einmal laden, danach aus dem Speicher; bei einem Fehler darf man es erneut versuchen
export const ladeFieber = (id) => (bilder[id] ||= Promise.all([lade(`${id}.webp`), lade(`${id}-boden.webp`)]).catch((e) => (delete bilder[id], Promise.reject(e))));

export function fieberMaler(ctx, { T, W, H, SP, ZE }, [atlas, boden], id) {
  const { ATLAS, essen, hindernis, power, glut, kopfGlut, wand, pupille, menschen, nebel } = THEMEN[id];
  const Z = ATLAS.zelle;
  const GR = ATLAS.felder * T; // Kantenlänge eines Sprites auf dem Spielfeld
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let winkel = null; // sichtbarer Blickwinkel des Kopfes, dreht sich weich zur Laufrichtung
  let zuletzt = 0;
  let endeSeit = null;
  let kruemel = [];

  // Sprite mit dem Bodenpunkt auf (x, y); sx/sy stauchen es vom Boden aus (Wackeln)
  function sprite(name, x, y, sx = 1, sy = 1, hub = 0) {
    const n = ATLAS.index[name];
    const [ax, ay] = ATLAS.anker;
    ctx.drawImage(atlas, (n % ATLAS.spalten) * Z, Math.floor(n / ATLAS.spalten) * Z, Z, Z, x - ax * GR * sx, y - hub - ay * GR * sy, GR * sx, GR * sy);
  }
  function schatten(x, y, r, farbe = "20,40,50", a = 0.42) {
    ctx.save();
    ctx.translate(x + 2, y + 1);
    ctx.scale(1, 0.72);
    const g = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r);
    g.addColorStop(0, `rgba(${farbe},${a})`);
    g.addColorStop(1, `rgba(${farbe},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  const mitte = (p) => [p.x * T + T / 2, p.y * T + T * 0.72];

  function rand(t, offen, warnt) {
    const portal = offen && !warnt;
    ctx.lineWidth = 5;
    ctx.strokeStyle = portal ? "#0c5b3d" : wand[0];
    ctx.strokeRect(2.5, 2.5, W - 5, H - 5);
    ctx.strokeStyle = portal ? "#3dffa8" : wand[1]; // als Portal grün und laufend
    ctx.setLineDash([9, 9]);
    ctx.lineDashOffset = portal && !ruhig ? -t / 22 : 0;
    ctx.strokeRect(2.5, 2.5, W - 5, H - 5);
    ctx.setLineDash([]);
  }

  // Blut bleibt bis zum nächsten Spiel liegen: es wird einmal auf diese Ebene gemalt, danach kostet es nur noch ein Bild
  let blut = null;
  let spur = null; // die Schlange zieht nach dem Biss noch ein paar Felder Blut hinter sich her
  function aufBoden(malen) {
    if (!blut) {
      blut = document.createElement("canvas");
      blut.width = W * 2;
      blut.height = H * 2;
      blut.getContext("2d").scale(2, 2);
    }
    malen(blut.getContext("2d"));
  }
  function fleck(x, y, gr, klein, a = 0.92) {
    const n = ATLAS.index[`blut${klein ? 4 + Math.floor(Math.random() * 2) : Math.floor(Math.random() * 4)}`];
    const [ax, ay] = ATLAS.anker;
    aufBoden((c) => {
      c.save();
      c.translate(x, y);
      if (Math.random() < 0.5) c.scale(-1, 1);
      c.globalAlpha = a;
      c.drawImage(atlas, (n % ATLAS.spalten) * Z, Math.floor(n / ATLAS.spalten) * Z, Z, Z, -ax * GR * gr, -ay * GR * gr, GR * gr, GR * gr);
      c.restore();
    });
  }
  function leeren() {
    blut?.getContext("2d").clearRect(0, 0, W, H);
    spur = null;
    kruemel = [];
  }

  function gefressen(h, dir) {
    const [x, y] = mitte({ x: h.vx + (h.x - h.vx) * h.p, y: h.vy + (h.y - h.vy) * h.p });
    if (menschen) {
      fleck(x, y, 1 + Math.random() * 0.35);
      spur = { rest: 6, feld: "" };
    }
    if (ruhig) return;
    for (let i = 0; i < (menschen ? 34 : 14); i++) {
      const a = Math.random() * 6.28;
      // Blut spritzt vor allem in Laufrichtung und bleibt liegen, wo es landet
      if (menschen) kruemel.push({ x, y, z: 10, vx: Math.cos(a) * (20 + Math.random() * 75) + dir.x * 45, vy: Math.sin(a) * (15 + Math.random() * 55) + dir.y * 35, vz: 70 + Math.random() * 110, r: 1 + Math.random() * 2.1, blut: true, t: 0 });
      else kruemel.push({ x, y: y - 8, vx: Math.cos(a) * (30 + Math.random() * 70), vy: Math.sin(a) * 40 - 70, t: 0, f: `rgb(${glut[i % 6]})` });
    }
  }

  function zeichne(t, z) {
    const dt = Math.min(0.1, (t - (zuletzt || t)) / 1000);
    zuletzt = t;
    const s = ruhig ? 0 : t / 1000;
    ctx.drawImage(boden, 0, 0, W, H);
    if (blut) ctx.drawImage(blut, 0, 0, W, H);
    if (z.zeitlupe) {
      ctx.fillStyle = "rgba(40, 90, 220, 0.28)";
      ctx.fillRect(0, 0, W, H);
    }
    if (z.waende) rand(t, z.portal, z.portalWarnt);

    if (z.ende) endeSeit ??= t;
    else endeSeit = null;
    const platt = endeSeit == null ? 0 : (t - endeSeit) / 1000;

    // Kopf weich drehen (kürzester Weg)
    const soll = Math.atan2(-z.dir.y, z.dir.x);
    if (winkel == null || z.bereit || ruhig) winkel = soll;
    const diff = Math.atan2(Math.sin(soll - winkel), Math.cos(soll - winkel));
    winkel += diff * Math.min(1, dt * 22);

    // nächster Happen: dorthin schauen die Augen, davor geht das Maul auf
    const abstand = (h) => Math.hypot(h.x - z.lage[0].x, h.y - z.lage[0].y);
    const ziel = z.happen.reduce((a, b) => (a && abstand(a) <= abstand(b) ? a : b), null);

    if (spur && !z.ende) {
      const feld = `${Math.round(z.lage[0].x)},${Math.round(z.lage[0].y)}`;
      if (feld !== spur.feld) {
        spur.feld = feld;
        const [x, y] = mitte(z.lage[0]);
        fleck(x + Math.random() * 6 - 3, y + Math.random() * 4 - 2, 0.55 + spur.rest * 0.06, true, 0.3 + spur.rest * 0.09);
        if (!--spur.rest) spur = null;
      }
    }

    // alles nach Tiefe (y) sortiert zeichnen, damit Vorderes das Hintere verdeckt
    const dinge = [];
    for (const h of z.steine) {
      const [x, y] = mitte(h);
      dinge.push({ y, schatten: () => schatten(x, y, 17), mal: () => {
        const w = Math.sin(s * 5 + h.x * 2.3) * 0.025;
        sprite(hindernis[(h.x * 7 + h.y * 3) % 3], x, y, 1.14 + w, 1.14 - w);
      } });
    }
    for (const h of z.happen) {
      const [x, y] = mitte(h);
      const p = 0.5 + 0.5 * Math.sin(s * 5);
      dinge.push({ y, schatten: () => {
        schatten(x, y, 24 + p * 5, "255,255,210", 0.95);
        schatten(x, y, 14);
      }, mal: () => {
        const name = essen[h.art];
        if (menschen) mensch(name, h, x, y, s, z, abstand(h), h === ziel);
        else sprite(name, x, y, 1.08 - p * 0.05, 1.03 + p * 0.07, p * 4);
      } });
    }
    if (z.item) {
      const [x, y] = mitte(z.item);
      dinge.push({ y, schatten: () => schatten(x, y, 30, z.item.art === "langsam" ? "120,70,255" : z.item.art === "geist" ? "255,255,255" : "0,255,140", 0.9), mal: () => sprite(power[z.item.art], x, y, 1.1, 1.1, 4 + Math.sin(s * 3) * 3) });
    }
    const letztes = z.lage.length - 1;
    z.lage.forEach((g, i) => {
      // Randdurchgang: angeschnittene Glieder auf beiden Seiten zeigen
      for (const ox of g.x < 0 ? [0, SP] : g.x > SP - 1 ? [0, -SP] : [0]) for (const oy of g.y < 0 ? [0, ZE] : g.y > ZE - 1 ? [0, -ZE] : [0]) {
        const [x, y] = mitte({ x: g.x + ox, y: g.y + oy });
        // Wackeln läuft als Welle durch die Schlange, Verschlucktes als Beule
        const w = Math.sin(s * 9 - i * 0.9) * 0.055;
        const beule = z.beulen.reduce((m, b) => Math.max(m, 1 - Math.abs(b - i) / 1.3), 0) * 0.32;
        const duenn = i ? Math.min(1, 0.8 + (letztes - i) * 0.07) : 1; // Schwanz läuft dünner aus
        const k = Math.max(0, Math.min(1, (platt - i * 0.04) * 6)); // beim Ende klatscht einer nach dem anderen platt
        const gr = 1.12 * duenn * (1 + beule);
        const sx = gr * (1 + w) * (1 + k * 0.45);
        const sy = gr * (1 - w) * (1 - k * 0.62);
        const farbe = i ? glut[(i - 1) % 6] : kopfGlut;
        dinge.push({ y: y + (i ? 0 : 0.5), schatten: () => {
          schatten(x, y, 19 * gr * (1 + k * 0.6), farbe, 0.55);
          schatten(x, y, 15 * gr);
        }, mal: () => {
          ctx.globalAlpha = z.geist ? 0.5 : 1;
          if (i) sprite(`glied${(i - 1) % 6}`, x, y, sx, sy);
          else kopf(x, y, sx, sy, z, k, ziel);
          ctx.globalAlpha = 1;
        } });
      }
    });
    dinge.sort((a, b) => a.y - b.y);
    for (const d of dinge) d.schatten();
    for (const d of dinge) d.mal();

    kruemel = kruemel.filter((k) => (k.t += dt) < (k.blut ? 3 : 0.6));
    for (const k of kruemel) {
      k.x += k.vx * dt;
      if (k.blut) {
        k.y += k.vy * dt;
        k.vz -= 420 * dt;
        k.z += k.vz * dt;
        if (k.z <= 0) {
          k.t = 9; // gelandet
          aufBoden((c) => {
            c.fillStyle = "rgba(122, 6, 16, 0.9)";
            c.beginPath();
            c.ellipse(k.x, k.y, k.r * 1.5, k.r, 0, 0, 7);
            c.fill();
          });
          continue;
        }
        ctx.fillStyle = "#c01020";
        ctx.beginPath();
        ctx.arc(k.x, k.y - k.z, k.r, 0, 7);
        ctx.fill();
        continue;
      }
      k.vy += 260 * dt;
      k.y += k.vy * dt;
      ctx.globalAlpha = 1 - k.t / 0.6;
      ctx.fillStyle = k.f;
      ctx.fillRect(k.x - 1.5, k.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
    if (nebel) ziehNebel(s);
  }

  // Mensch: läuft mit drei Ansichten und drei Laufbildern; kommt die Schlange näher, zittert er, der nächste ruft um Hilfe
  const LAUFBILD = [0, 1, 2, 1];
  function mensch(name, h, x, y, s, z, weit, ruft) {
    const angst = z.ende ? 0 : Math.max(0, Math.min(1, (6 - weit) / 5));
    const r = h.r;
    const ansicht = !r || !h.laeuft ? "v" : r.y < 0 ? "h" : r.y > 0 ? "v" : "s";
    const bild = h.laeuft ? LAUFBILD[Math.floor(s * 11 + h.art) % 4] : angst > 0.3 ? LAUFBILD[Math.floor(s * 14) % 4] : 1;
    ctx.save();
    ctx.translate(x + Math.sin(s * 47) * angst * 0.9, y);
    if (ansicht === "s" && r.x < 0) ctx.scale(-1, 1);
    sprite(`${name}-${ansicht}${bild}`, 0, 0, 1.2, 1.2, h.laeuft ? Math.abs(Math.sin(s * 17)) * 2 : 0);
    ctx.restore();
    if (ruft && weit < 5 && !z.ende && !z.bereit) {
      const ruf = ["HILFE!", "AAAH!", "NEIN!"][h.art % 3];
      ctx.font = "bold 10px system-ui, sans-serif";
      const b = ctx.measureText(ruf).width + 10;
      const oben = y < 62; // am oberen Rand steht der Ruf unter der Figur
      const bx = Math.max(6, Math.min(W - b - 6, x - b / 2));
      const by = oben ? y + 12 : y - 56;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.roundRect(bx, by, b, 15, 6);
      ctx.moveTo(x - 4, by + (oben ? 1 : 14));
      ctx.lineTo(x, by + (oben ? -5 : 20));
      ctx.lineTo(x + 4, by + (oben ? 1 : 14));
      ctx.fill();
      ctx.fillStyle = "#b3122e";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ruf, bx + b / 2, by + 8);
      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";
    }
  }

  // Nebelschwaden: einmal vorgemalt, ziehen nur noch als Bild durch
  let schwade = null;
  function ziehNebel(s) {
    if (!schwade) {
      schwade = document.createElement("canvas");
      schwade.width = W / 2;
      schwade.height = H / 2;
      const c = schwade.getContext("2d");
      for (let i = 0; i < 9; i++) {
        const r = 34 + ((i * 17) % 30);
        const x = r + ((i * 97) % (W / 2 - 2 * r)); // bleibt innerhalb, damit die Kachel nahtlos läuft
        const y = (i * 61) % (H / 2);
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(190,215,205,0.17)");
        g.addColorStop(1, "rgba(190,215,205,0)");
        c.fillStyle = g;
        c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
    const v = (s * 9) % W;
    ctx.drawImage(schwade, v, 0, W, H);
    ctx.drawImage(schwade, v - W, 0, W, H);
  }

  function kopf(x, y, sx, sy, z, k, ziel) {
    const n = ((Math.round((winkel / (2 * Math.PI)) * 16) % 16) + 16) % 16;
    const nah = ziel && Math.hypot(ziel.x - z.lage[0].x, ziel.y - z.lage[0].y) < 3.2;
    sprite(`kopf${nah || z.ende ? 1 : 0}-${n}`, x, y, sx, sy);
    // Pupillen: schauen dem Essen hinterher, beim Ende werden sie zu Kreuzen
    const [ax, ay] = ATLAS.anker;
    const r = ATLAS.augeR * GR;
    for (const [px, py] of ATLAS.augen[n]) {
      const ex = x + (px - ax) * GR * sx;
      const ey = y + (py - ay) * GR * sy;
      if (k > 0) {
        ctx.strokeStyle = "#15101c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const q of [-1, 1]) {
          ctx.moveTo(ex - r * 0.5, ey - r * 0.4 * q);
          ctx.lineTo(ex + r * 0.5, ey + r * 0.4 * q);
        }
        ctx.stroke();
        continue;
      }
      const [fx, fy] = ziel ? mitte(ziel) : [x + z.dir.x, y + z.dir.y];
      const a = Math.atan2(fy - 6 - ey, fx - ex);
      const qx = ex + Math.cos(a) * r * 0.42;
      const qy = ey + Math.sin(a) * r * 0.42;
      ctx.fillStyle = "#15101c";
      ctx.beginPath();
      ctx.arc(qx, qy, r * pupille, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(qx - r * 0.16, qy - r * 0.18, r * 0.16, 0, 7);
      ctx.fill();
    }
  }
  return { zeichne, gefressen, leeren };
}
