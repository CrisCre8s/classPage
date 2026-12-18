// Gemeinsame Helfer für Spiele-Seite und Hub: scharfes Canvas und Vorschaubilder

// ---------- Canvas-Helfer für die Spiele ----------
// Setzt eine feste logische Größe und skaliert scharf auf das Display
export function passeCanvas(canvas, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.aspectRatio = `${w} / ${h}`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

// ---------- Vorschaubilder auf den Karten ----------
export function zeichneVorschau(canvas, spiel) {
  const ctx = passeCanvas(canvas, 240, 120);
  ctx.fillStyle = "#0f0e13";
  ctx.fillRect(0, 0, 240, 120);
  const weiss = "#f2f2f3";
  const gelb = "#f5d97a";
  const lila = "#c8a2ff";

  if (spiel === "pong") {
    ctx.fillStyle = "#2a292f";
    for (let y = 6; y < 120; y += 14) ctx.fillRect(118, y, 4, 8);
    ctx.fillStyle = weiss;
    ctx.fillRect(16, 34, 6, 40);
    ctx.fillRect(218, 52, 6, 40);
    ctx.fillStyle = gelb;
    ctx.fillRect(150, 44, 7, 7);
    ctx.fillStyle = "rgba(245,217,122,0.25)";
    ctx.fillRect(138, 48, 7, 5);
    ctx.fillRect(127, 52, 7, 4);
  }
  if (spiel === "schach") {
    const z = 15;
    const ox = 60;
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 ? "#1c1b20" : "#34323b";
        ctx.fillRect(ox + c * z, r * z, z, z);
      }
    ctx.fillStyle = weiss;
    [[4, 6], [3, 6], [6, 7], [4, 4]].forEach(([c, r]) => ctx.fillRect(ox + c * z + 4, r * z + 4, 7, 7));
    ctx.fillStyle = lila;
    [[4, 1], [2, 2], [5, 3], [1, 0]].forEach(([c, r]) => ctx.fillRect(ox + c * z + 4, r * z + 4, 7, 7));
  }
  if (spiel === "bits") {
    ctx.fillStyle = "#3a3550";
    const wand = [
      [10, 10, 220, 4], [10, 106, 220, 4], [10, 10, 4, 100], [226, 10, 4, 100],
      [40, 34, 60, 4], [140, 34, 60, 4], [40, 80, 60, 4], [140, 80, 60, 4], [118, 34, 4, 50],
    ];
    wand.forEach((w) => ctx.fillRect(...w));
    ctx.fillStyle = "#8a8c92";
    for (let x = 26; x < 220; x += 14) ctx.fillRect(x, 57, 3, 3);
    ctx.fillStyle = gelb;
    ctx.fillRect(56, 52, 12, 10);
    ctx.fillStyle = "#e5566f";
    ctx.fillRect(170, 52, 10, 10);
    ctx.fillStyle = "#5fc39c";
    ctx.fillRect(190, 20, 10, 10);
  }
  if (spiel === "snake") {
    const teile = [[60, 60], [72, 60], [84, 60], [96, 60], [96, 48], [96, 36], [108, 36], [120, 36], [132, 36]];
    teile.forEach(([x, y], i) => {
      ctx.fillStyle = i === teile.length - 1 ? weiss : i % 2 ? lila : "#b48ef0";
      ctx.fillRect(x, y, 10, 10);
    });
    ctx.fillStyle = gelb;
    ctx.fillRect(170, 76, 10, 10);
  }
  if (spiel === "minen") {
    const z = 18;
    const ox = 48;
    const oy = 15;
    const offen = new Set(["0,0", "1,0", "2,0", "0,1", "1,1", "2,1", "3,1", "0,2", "1,2", "0,3", "1,3", "2,3"]);
    const zahlen = { "2,0": "1", "3,1": "2", "1,2": "1", "2,3": "1" };
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 8; x++) {
        const k = `${x},${y}`;
        ctx.fillStyle = offen.has(k) ? "#16141c" : "#353140";
        ctx.fillRect(ox + x * z + 1, oy + y * z + 1, z - 2, z - 2);
        if (zahlen[k]) {
          ctx.fillStyle = zahlen[k] === "1" ? "#7fb8ff" : "#5fc39c";
          ctx.fillText(zahlen[k], ox + x * z + z / 2, oy + y * z + z / 2 + 1);
        }
      }
    ctx.fillStyle = gelb;
    ctx.fillRect(ox + 4 * z + 7, oy + 2 * z + 4, 3, 10);
    ctx.fillRect(ox + 4 * z + 10, oy + 2 * z + 4, 5, 4);
  }
  if (spiel === "z2048") {
    const werte = [[2, 4, 8, 0], [0, 16, 32, 2], [0, 0, 64, 128], [0, 2, 0, 2048]];
    const farbe = { 2: "#2a2733", 4: "#353046", 8: "#4a3c6e", 16: "#5b4590", 32: "#6e4fb4", 64: "#8a63d2", 128: "#a37fe6", 2048: gelb };
    const z = 26;
    const ox = 66;
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const v = werte[y][x];
        ctx.fillStyle = v ? farbe[v] : "#1c1a23";
        ctx.fillRect(ox + x * (z + 3), 4 + y * (z + 3), z, z);
      }
  }
  if (spiel === "vier") {
    ctx.fillStyle = "#2b2640";
    ctx.fillRect(50, 8, 140, 104);
    const steine = { "2,5": gelb, "3,5": lila, "3,4": gelb, "4,5": gelb, "4,4": lila, "4,3": gelb, "5,5": lila, "5,4": lila, "5,3": lila, "5,2": gelb, "1,5": lila };
    for (let c = 0; c < 7; c++)
      for (let r = 0; r < 6; r++) {
        ctx.fillStyle = steine[`${c},${r}`] || "#0f0e13";
        ctx.beginPath();
        ctx.arc(60 + c * 20, 18 + r * 17, 7, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  if (spiel === "mauer") {
    const farben = ["#e5566f", "#f0a35e", "#f5d97a", "#5fc39c", "#7fb8ff"];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 9; c++) {
        if ((r === 4 && c > 2 && c < 6) || (r === 3 && c === 4)) continue;
        ctx.fillStyle = farben[r];
        ctx.fillRect(14 + c * 24, 10 + r * 11, 22, 9);
      }
    ctx.fillStyle = weiss;
    ctx.fillRect(96, 104, 48, 6);
    ctx.fillStyle = gelb;
    ctx.fillRect(128, 80, 7, 7);
  }
  if (spiel === "skate") {
    // Pop-Art-Comic: Neon-Stadt, Halftone, leuchtender Riss, Strichmännchen im Kickflip mit „FLIP!“
    const himmel = ctx.createLinearGradient(0, 0, 0, 100);
    himmel.addColorStop(0, "#12072b");
    himmel.addColorStop(0.6, "#3a1162");
    himmel.addColorStop(1, "#a3236f");
    ctx.fillStyle = himmel;
    ctx.fillRect(0, 0, 240, 120);
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    for (let y = 0; y < 100; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 240; x += 6) ctx.fillRect(x, y, 1.3, 1.3);
    ctx.fillStyle = "#2a1650";
    ctx.strokeStyle = "#0b0a10";
    ctx.lineWidth = 1.5;
    for (const [x, w, h] of [[0, 30, 50], [28, 22, 66], [52, 34, 40], [150, 26, 58], [178, 30, 44], [210, 30, 62]]) {
      ctx.fillRect(x, 96 - h, w, h);
      ctx.strokeRect(x, 96 - h, w, h);
    }
    ctx.fillStyle = "#ffe600";
    for (const [x, y] of [[6, 56], [14, 66], [34, 40], [40, 52], [160, 46], [186, 60], [216, 42], [222, 54]]) ctx.fillRect(x, y, 3, 4);
    // Riss
    ctx.fillStyle = "rgba(255,43,214,0.35)";
    ctx.beginPath();
    ctx.ellipse(196, 56, 18, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    for (const [x, y] of [[196, 24], [203, 36], [199, 46], [206, 58], [200, 72], [196, 88], [190, 72], [194, 60], [188, 46], [193, 36]]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0a0014";
    ctx.beginPath();
    for (const [x, y] of [[196, 32], [199, 42], [197, 52], [200, 60], [197, 72], [196, 80], [194, 70], [196, 60], [193, 50], [195, 40]]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    // Boden mit Kante
    ctx.fillStyle = "#241a3a";
    ctx.fillRect(0, 96, 240, 24);
    ctx.fillStyle = "#ff2bd6";
    ctx.fillRect(0, 96, 240, 3);
    ctx.strokeStyle = "#0b0a10";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 96);
    ctx.lineTo(240, 96);
    ctx.stroke();
    // Geländer
    ctx.strokeStyle = "#c8d0da";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 80);
    ctx.lineTo(80, 80);
    ctx.stroke();
    // Strichmännchen mit Papierrand und Farbversatz
    const fig = (farbe, breite, dx, dy) => {
      ctx.strokeStyle = farbe;
      ctx.lineWidth = breite;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(112 + dx, 70 + dy); ctx.lineTo(118 + dx, 60 + dy); ctx.lineTo(124 + dx, 56 + dy); ctx.lineTo(130 + dx, 64 + dy); ctx.lineTo(136 + dx, 70 + dy);
      ctx.moveTo(124 + dx, 56 + dy); ctx.lineTo(127 + dx, 38 + dy);
      ctx.moveTo(126 + dx, 42 + dy); ctx.lineTo(114 + dx, 36 + dy); ctx.lineTo(106 + dx, 30 + dy);
      ctx.moveTo(127 + dx, 42 + dy); ctx.lineTo(138 + dx, 36 + dy); ctx.lineTo(146 + dx, 38 + dy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(129 + dx, 29 + dy, 7, 0, Math.PI * 2);
      ctx.stroke();
    };
    fig("#fff8e7", 6, 0, 0);
    fig("rgba(0,229,255,0.8)", 2.8, -1.5, 0);
    fig("rgba(255,43,214,0.8)", 2.8, 1.5, 1);
    fig("#0b0a10", 2.8, 0, 0);
    ctx.fillStyle = "#fff8e7";
    ctx.beginPath();
    ctx.arc(129, 29, 5.6, 0, Math.PI * 2);
    ctx.fill();
    // Brett im Flip (Unterseite sichtbar)
    ctx.save();
    ctx.translate(124, 78);
    ctx.rotate(-0.2);
    ctx.fillStyle = "#e94b3c";
    ctx.strokeStyle = "#0b0a10";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-17, -2.5, 34, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Speedlines
    ctx.strokeStyle = "#fff8e7";
    ctx.lineWidth = 1.5;
    for (const [x, y, l] of [[76, 40, 22], [82, 50, 16], [74, 60, 24]]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + l, y);
      ctx.stroke();
    }
    // FLIP!
    ctx.save();
    ctx.translate(58, 22);
    ctx.rotate(-0.15);
    ctx.font = "22px Bangers, Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#0b0a10";
    ctx.strokeText("FLIP!", 2, 2);
    ctx.fillStyle = "#ff2bd6";
    ctx.fillText("FLIP!", 2, 2);
    ctx.strokeText("FLIP!", 0, 0);
    ctx.fillStyle = "#ffe600";
    ctx.fillText("FLIP!", 0, 0);
    ctx.restore();
  }
  if (spiel === "schlagzeug") {
    // kleines Schlagzeug: Bass, zwei Toms, Snare, Becken
    ctx.fillStyle = "#8a1f45";
    ctx.beginPath();
    ctx.arc(120, 82, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#efe9dc";
    ctx.beginPath();
    ctx.arc(120, 82, 22, 0, Math.PI * 2);
    ctx.fill();
    for (const [x, y, w] of [[98, 46, 16], [142, 46, 16], [68, 74, 18], [176, 70, 20]]) {
      ctx.fillStyle = x === 68 ? "#c9cbd4" : "#8a1f45";
      ctx.fillRect(x - w, y, w * 2, x === 176 ? 30 : 14);
      ctx.fillStyle = "#efe9dc";
      ctx.beginPath();
      ctx.ellipse(x, y, w, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = gelb;
    for (const [x, y, r] of [[52, 34, 22], [192, 38, 24], [36, 62, 15]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, 4, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(0, 110, 240, 3);
  }
  const textBild = (oben, gross, unten) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#8a8c92";
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillText(oben, 120, 26);
    ctx.fillStyle = weiss;
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.fillText(gross, 120, 62);
    ctx.fillStyle = gelb;
    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillText(unten, 120, 96);
  };
  if (spiel === "binaer") textBild("DEZ → BIN", "1011 0110", "= 182");
  if (spiel === "subnetz") textBild("NETZADRESSE?", "10.4.77.9/26", "10.4.77.0");
  if (spiel === "befehle") textBild("WELCHER BEFEHL?", "Pfad ausgeben", "pwd");
  if (spiel === "ports") textBild("WELCHER DIENST?", "PORT 22", "SSH");
  if (spiel === "csharp") textBild("C# · PROPERTY", "{ get; set; }", "static int n;");
  if (spiel === "mongodb") textBild("MONGODB · FIND", "{ alter: { $gt: 18 } }", "$set · $inc");
  if (spiel === "sql") textBild("SQL-SPRINT", "SELECT name", "FROM kunden");
  if (spiel === "osi") {
    // sieben Schichten, eine Karte schwebt auf Schicht 3
    const namen = ["ANWENDUNG", "DARSTELLUNG", "SITZUNG", "TRANSPORT", "VERMITTLUNG", "SICHERUNG", "BIT"];
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    namen.forEach((n, i) => {
      const y = 8 + i * 15;
      ctx.fillStyle = i === 4 ? "#2a2438" : "#1c1a23";
      ctx.fillRect(110, y, 120, 13);
      ctx.fillStyle = i === 4 ? lila : "#8a8c92";
      ctx.fillText(`${7 - i} ${n}`, 115, y + 7);
    });
    ctx.fillStyle = "#1c1a23";
    ctx.fillRect(14, 42, 76, 34);
    ctx.strokeStyle = gelb;
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 42, 76, 34);
    ctx.fillStyle = weiss;
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.fillText("ROUTER", 52, 60);
    ctx.strokeStyle = lila;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(92, 66);
    ctx.lineTo(108, 73);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (spiel === "gatter") {
    ctx.strokeStyle = "#6a6578";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 40); ctx.lineTo(90, 40);
    ctx.moveTo(30, 80); ctx.lineTo(90, 80);
    ctx.moveTo(140, 60); ctx.lineTo(200, 60);
    ctx.stroke();
    ctx.fillStyle = "#1c1a23";
    ctx.fillRect(90, 28, 50, 64);
    ctx.strokeStyle = lila;
    ctx.strokeRect(90, 28, 50, 64);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.fillStyle = weiss;
    ctx.fillText("=1", 115, 61);
    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillStyle = gelb;
    ctx.fillText("A", 20, 41);
    ctx.fillText("B", 20, 81);
    ctx.fillText("Y", 212, 61);
    ctx.fillStyle = "#8a8c92";
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillText("XOR", 115, 104);
  }
  if (spiel === "memory") {
    const offen = { 1: ["RAID 1", gelb], 6: ["Spiegelung", weiss] };
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const x = 14 + (i % 4) * 54;
      const y = 14 + Math.floor(i / 4) * 50;
      const o = offen[i];
      ctx.fillStyle = o ? "#1b2828" : "#1c1a23";
      ctx.fillRect(x, y, 50, 42);
      ctx.strokeStyle = o ? "#5fc39c" : "#2a292f";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, 50, 42);
      ctx.fillStyle = o ? o[1] : "#4a4458";
      ctx.font = o ? '5px "Press Start 2P", monospace' : '12px "Press Start 2P", monospace';
      ctx.fillText(o ? o[0] : "?", x + 25, y + 22);
    }
  }
  if (spiel === "bloecke") {
    // Brett mit Stapel, fallender T-Stein
    const z = 11;
    const ox = 65;
    ctx.fillStyle = "#16141c";
    ctx.fillRect(ox, 4, z * 10, z * 10);
    const farben = { I: "#7fb8ff", O: gelb, T: "#b48ef0", S: "#5fc39c", Z: "#e5566f", L: "#f0a35e" };
    const stapel = ["..........", "..........", "..........", "..........", "....T.....", "...TTT....", "..........", "Z.....OO.I", "ZZ.LL.OOSI", "SZLLLSSSSI"];
    stapel.forEach((zeile, y) => [...zeile].forEach((c, x) => {
      if (c === ".") return;
      ctx.fillStyle = farben[c];
      ctx.fillRect(ox + x * z + 1, 4 + y * z + 1, z - 2, z - 2);
    }));
    ctx.strokeStyle = "rgba(180,142,240,0.5)";
    ctx.strokeRect(ox + 3 * z + 1.5, 4 + 8 * z + 1.5, z - 3, z - 3);
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(ox - 2, 4, 2, z * 10);
    ctx.fillRect(ox + z * 10, 4, 2, z * 10);
  }
  if (spiel === "billard") {
    const kreis = (x, y, r, f) => {
      ctx.fillStyle = f;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.fillStyle = "#5a3220";
    ctx.fillRect(14, 10, 212, 100);
    ctx.fillStyle = "#145a49";
    ctx.fillRect(22, 18, 196, 84);
    ctx.fillStyle = "#1f8a6e";
    ctx.fillRect(25, 21, 190, 78);
    for (const [x, y] of [[23, 19], [120, 17], [217, 19], [23, 101], [120, 103], [217, 101]]) kreis(x, y, 6, "#07070a");
    // Dreieck aus Kugeln
    const farben = ["#f2c230", "#2f6fe0", "#e0393c", "#7a4bc0", "#17161c", "#f07f1d", "#1f9a57", "#9a2a3a", "#f2c230", "#2f6fe0"];
    let i = 0;
    for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) kreis(150 + r * 8.5, 60 + (k - r / 2) * 9.4, 4.4, farben[i++]);
    kreis(70, 60, 4.4, "#f4f1e8");
    // Ziellinie und Queue
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let x = 78; x < 142; x += 6) ctx.fillRect(x, 59.5, 3, 1);
    ctx.fillStyle = "#d9b77e";
    ctx.fillRect(12, 59, 50, 2);
    ctx.fillStyle = "#f3ead6";
    ctx.fillRect(58, 59, 4, 2);
  }
  if (spiel === "bubble") {
    const farben = ["#e5566f", "#f5d97a", "#5fc39c", "#7fb8ff", "#c8a2ff"];
    const kreis = (x, y, f) => {
      ctx.fillStyle = f;
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillRect(x - 3, y - 3.5, 2.5, 2);
    };
    ctx.fillStyle = "#2a2638";
    ctx.fillRect(40, 0, 160, 6);
    const muster = [[0, 0, 1, 1, 2, 3, 3, 4, 4, 0, 1], [3, 0, 2, 2, 4, 3, 1, 4, 0, 1], [3, 3, 2, 4, 4, 1, 1, 0, 0, 2], [1, 3, 4, 0, 1, 2], [1, 0, -1, -1, -1, 2, 2]];
    muster.forEach((zeile, r) => zeile.forEach((f, c) => f >= 0 && kreis(48 + c * 14 + (r % 2 ? 7 : 0), 13 + r * 12, farben[f])));
    // Ziellinie, Kanone, Linie unten
    ctx.fillStyle = "rgba(127,184,255,0.6)";
    for (let k = 0; k < 6; k++) ctx.fillRect(120 - k * 4.5, 100 - k * 8, 2, 2);
    ctx.fillStyle = "rgba(229,86,111,0.5)";
    for (let x = 40; x < 200; x += 8) ctx.fillRect(x, 94, 5, 1);
    ctx.fillStyle = "#a39cc0";
    ctx.fillRect(116, 100, 8, 10);
    kreis(120, 110, farben[3]);
  }
  if (spiel === "flatter") {
    ctx.fillStyle = "#2f2c3a";
    for (const [x, oben, unten] of [[40, 38, 78], [150, 22, 64]]) {
      ctx.fillRect(x, 0, 36, oben);
      ctx.fillRect(x, unten, 36, 108 - unten);
      ctx.fillStyle = "#3d3949";
      ctx.fillRect(x - 3, oben - 7, 42, 7);
      ctx.fillRect(x - 3, unten, 42, 7);
      ctx.fillStyle = "#5fc39c";
      for (let y = unten + 12; y < 104; y += 10) ctx.fillRect(x + 6, y, 3, 3);
      for (let y = oben - 14; y > 0; y -= 10) ctx.fillRect(x + 6, y, 3, 3);
      ctx.fillStyle = "#2f2c3a";
    }
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(0, 108, 240, 3);
    // Bildschirm ohne Fuß, nach rechts gedreht (Gehäuseseite links sichtbar)
    ctx.fillStyle = "#a49fb3";
    ctx.fillRect(104, 50, 4, 14);
    ctx.fillStyle = "#e9e6ef";
    ctx.fillRect(108, 48, 24, 18);
    ctx.fillStyle = "#1a2a3a";
    ctx.fillRect(110, 50, 20, 13);
    ctx.fillStyle = "#7fe0b0";
    ctx.fillRect(118, 53, 2, 3);
    ctx.fillRect(125, 53, 2, 3);
    ctx.fillRect(119, 58, 7, 1);
    ctx.fillStyle = lila;
    ctx.fillRect(96, 52, 10, 2);
    ctx.fillRect(98, 55, 8, 2);
  }
  if (spiel === "invasion") {
    const kaefer = ["...XXXXX...", "X.XXXXXXX.X", ".XXXX.XXXX.", "XXXXX.XXXXX", ".XXXX.XXXX.", "X.XXX.XXX.X", "...XXXXX...", "....XXX....", "...X...X..."];
    const reihen = [["#e5566f", 4], ["#f0a35e", 26], ["#5fc39c", 48]];
    for (const [farbe, y] of reihen)
      for (let c = 0; c < 6; c++) {
        ctx.fillStyle = farbe;
        kaefer.forEach((z, yy) => [...z].forEach((ch, xx) => ch === "X" && ctx.fillRect(40 + c * 28 + xx * 2, y + yy * 2, 2, 2)));
      }
    ctx.fillStyle = "#44a282";
    ctx.fillRect(36, 84, 30, 8);
    ctx.fillRect(174, 84, 30, 8);
    ctx.fillStyle = lila;
    ctx.fillRect(108, 104, 24, 7);
    ctx.strokeStyle = gelb;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(120, 97, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e5566f";
    ctx.beginPath();
    ctx.arc(120, 72, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (spiel === "wuerfel") {
    // Zauberwürfel isometrisch, Pop-Art-Farben mit Ben-Day-Punkten im Schatten
    const farben = { oben: ["#fdfbf2", "#ffe600", "#fdfbf2"], links: ["#ff8a00", "#ff2a3d", "#ff8a00"], rechts: ["#ff2bd6", "#00e5ff", "#ff2bd6"] };
    const cx = 120;
    const cy = 60;
    const k = 15; // Kantenlänge eines Feldes
    const ix = (u, v) => [cx + (u - v) * k * 0.87, cy - 42 + (u + v) * k * 0.5];
    const vier = (pts, farbe, punkte) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = farbe;
      ctx.fill();
      if (punkte) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "rgba(10, 8, 20, 0.35)";
        for (let y = 0; y < 120; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 240; x += 4) ctx.fillRect(x, y, 1.5, 1.5);
        ctx.restore();
      }
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#07060a";
      ctx.stroke();
    };
    for (let u = 0; u < 3; u++)
      for (let v = 0; v < 3; v++) vier([ix(u, v), ix(u + 1, v), ix(u + 1, v + 1), ix(u, v + 1)], farben.oben[(u + v) % 3]);
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const [x0, y0] = ix(c, 3);
        const [x1, y1] = ix(c + 1, 3);
        vier([[x0, y0 + r * k], [x1, y1 + r * k], [x1, y1 + (r + 1) * k], [x0, y0 + (r + 1) * k]], farben.links[(r + c) % 3]);
        const [a0, b0] = ix(3, c);
        const [a1, b1] = ix(3, c + 1);
        vier([[a0, b0 + r * k], [a1, b1 + r * k], [a1, b1 + (r + 1) * k], [a0, b0 + (r + 1) * k]], farben.rechts[(r * 2 + c) % 3], true);
      }
    ctx.font = '13px "Press Start 2P", monospace';
    ctx.fillStyle = "#ffe600";
    ctx.strokeStyle = "#07060a";
    ctx.lineWidth = 4;
    ctx.save();
    ctx.translate(188, 26);
    ctx.rotate(-0.2);
    ctx.strokeText("ZAP!", 0, 0);
    ctx.fillText("ZAP!", 0, 0);
    ctx.restore();
  }
  if (spiel === "sudoku") {
    const z = 12;
    const ox = 66;
    const oy = 6;
    const zahlen = "5 3 . . 7 . . . . 6 . . 1 9 5 . . . . 9 8 . . . . 6 . 8 . . . 6 . . . 3 4 . . 8 . 3 . . 1 7 . . . 2 . . . 6 . 6 . . . . 2 8 . . . . 4 1 9 . . 5 . . . . 8 . . 7 9".split(" ");
    ctx.fillStyle = "#16141c";
    ctx.fillRect(ox, oy, z * 9, z * 9);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '7px "Press Start 2P", monospace';
    zahlen.forEach((v, i) => {
      if (v === ".") return;
      ctx.fillStyle = i % 7 === 3 ? lila : weiss;
      ctx.fillText(v, ox + (i % 9) * z + z / 2 + 0.5, oy + Math.floor(i / 9) * z + z / 2 + 1);
    });
    for (let i = 0; i <= 9; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#8a8698" : "#2a292f";
      ctx.fillRect(ox + i * z - (i % 3 === 0 ? 1 : 0), oy, i % 3 === 0 ? 2 : 1, z * 9);
      ctx.fillRect(ox, oy + i * z - (i % 3 === 0 ? 1 : 0), z * 9, i % 3 === 0 ? 2 : 1);
    }
  }
  if (spiel === "ttt") {
    const z = 34;
    const ox = 69;
    const oy = 8;
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(ox + z - 1, oy, 3, z * 3);
    ctx.fillRect(ox + 2 * z - 1, oy, 3, z * 3);
    ctx.fillRect(ox, oy + z - 1, z * 3, 3);
    ctx.fillRect(ox, oy + 2 * z - 1, z * 3, 3);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    const x = (c, r) => {
      ctx.strokeStyle = gelb;
      ctx.beginPath();
      ctx.moveTo(ox + c * z + 9, oy + r * z + 9);
      ctx.lineTo(ox + c * z + z - 9, oy + r * z + z - 9);
      ctx.moveTo(ox + c * z + z - 9, oy + r * z + 9);
      ctx.lineTo(ox + c * z + 9, oy + r * z + z - 9);
      ctx.stroke();
    };
    const o = (c, r) => {
      ctx.strokeStyle = lila;
      ctx.beginPath();
      ctx.arc(ox + c * z + z / 2, oy + r * z + z / 2, 10, 0, Math.PI * 2);
      ctx.stroke();
    };
    x(0, 0);
    x(1, 1);
    o(2, 0);
    o(0, 2);
    x(2, 2);
    ctx.strokeStyle = weiss;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox + 6, oy + 6);
    ctx.lineTo(ox + 3 * z - 6, oy + 3 * z - 6);
    ctx.stroke();
  }
  if (spiel === "automat") {
    // Spielautomat mit drei Walzen, Hebel und Münzen
    const g = ctx.createLinearGradient(0, 0, 0, 120);
    g.addColorStop(0, "#2a1f4a");
    g.addColorStop(1, "#14111f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 120);
    ctx.fillStyle = "#8a1f45";
    ctx.beginPath();
    ctx.roundRect(58, 10, 118, 100, 10);
    ctx.fill();
    ctx.fillStyle = gelb;
    ctx.beginPath();
    ctx.roundRect(66, 16, 102, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#3a0f22";
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("HOTTE-O-MAT", 117, 25);
    ctx.fillStyle = "#f2f2f3";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.roundRect(68 + i * 33, 40, 29, 40, 4);
      ctx.fill();
    }
    ctx.font = "20px sans-serif";
    ["🔥", "🔥", "🔥"].forEach((z, i) => ctx.fillText(z, 82.5 + i * 33, 61));
    ctx.fillStyle = "#e5566f";
    ctx.fillRect(66, 59, 102, 2);
    ctx.fillStyle = "#3a0f22";
    ctx.beginPath();
    ctx.roundRect(80, 88, 74, 14, 4);
    ctx.fill();
    // Hebel
    ctx.strokeStyle = "#c9cbd4";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(176, 64);
    ctx.lineTo(192, 64);
    ctx.lineTo(192, 30);
    ctx.stroke();
    ctx.fillStyle = "#e5566f";
    ctx.beginPath();
    ctx.arc(192, 26, 7, 0, Math.PI * 2);
    ctx.fill();
    // Münzen
    for (const [x, y] of [[30, 92], [40, 100], [22, 104], [210, 98], [200, 106]]) {
      ctx.fillStyle = gelb;
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c99a2e";
      ctx.fillRect(x - 4, y - 0.75, 8, 1.5);
    }
  }
  if (spiel === "gluecksrad") {
    const farben = ["#2a2733", "#5fc39c", "#4a3c6e", "#6a8cff", "#2a2733", "#f0a35e", "#2a2733", "#4a3c6e", "#f5d97a", "#2a2733", "#5fc39c", "#4a3c6e"];
    const cx = 120;
    const cy = 64;
    const r = 52;
    farben.forEach((f, i) => {
      const a = (i / farben.length) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a, a + (Math.PI * 2) / farben.length);
      ctx.closePath();
      ctx.fillStyle = f;
      ctx.fill();
      ctx.strokeStyle = "#0f0e13";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.strokeStyle = "#3a3550";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#16141c";
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = gelb;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e5566f";
    ctx.beginPath();
    ctx.moveTo(cx - 7, 4);
    ctx.lineTo(cx + 7, 4);
    ctx.lineTo(cx, 18);
    ctx.fill();
    ctx.fillStyle = gelb;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("10×", 196, 64);
    ctx.fillText("2×", 40, 40);
  }
  if (spiel === "blackjack") {
    ctx.fillStyle = "#1f6b4a";
    ctx.beginPath();
    ctx.roundRect(10, 6, 220, 108, 14);
    ctx.fill();
    const karte = (x, y, w, f, rot, dreh) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dreh);
      ctx.fillStyle = "#fbfaf7";
      ctx.beginPath();
      ctx.roundRect(-18, -26, 36, 52, 4);
      ctx.fill();
      ctx.fillStyle = rot ? "#c6354e" : "#18161e";
      ctx.font = "600 11px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(w, -14, -22);
      ctx.font = "18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(f, 0, 3);
      ctx.restore();
    };
    karte(96, 64, "A", "♠", false, -0.15);
    karte(130, 62, "K", "♥", true, 0.12);
    ctx.fillStyle = gelb;
    ctx.font = '12px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.fillText("21", 190, 62);
    for (const [x, y] of [[40, 90], [48, 84], [36, 80]]) {
      ctx.fillStyle = "#e5566f";
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (spiel === "roulette") {
    const reihe = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    const rotSet = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
    const cx = 120;
    const cy = 60;
    const r = 52;
    ctx.fillStyle = "#3a2a1a";
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
    reihe.forEach((n, i) => {
      const a = (i / reihe.length) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a, a + (Math.PI * 2) / reihe.length);
      ctx.closePath();
      ctx.fillStyle = n === 0 ? "#1f9c63" : rotSet.has(n) ? "#c6354e" : "#18161e";
      ctx.fill();
    });
    ctx.fillStyle = "#6a4a2a";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 34, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (spiel === "spielwuerfel") {
    // Tafel, Holztisch, darauf ein Würfel mit fünf Augen
    ctx.fillStyle = "#cfc7b2";
    ctx.fillRect(0, 0, 240, 70);
    ctx.fillStyle = "#7a5634";
    ctx.fillRect(56, 8, 128, 52);
    ctx.fillStyle = "#2e4a3b";
    ctx.fillRect(60, 12, 120, 44);
    ctx.fillStyle = "#f5f5eb";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P(6) = 1/6", 120, 38);
    ctx.fillStyle = "#b9824c";
    ctx.fillRect(0, 70, 240, 50);
    ctx.fillStyle = "rgba(40,20,5,.35)";
    ctx.beginPath();
    ctx.ellipse(122, 108, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ddd5c4";
    ctx.fillRect(100, 64, 44, 10);
    ctx.fillStyle = "#f1ece1";
    ctx.fillRect(100, 74, 44, 32);
    ctx.fillStyle = "#111";
    for (const [x, y] of [[109, 81], [135, 81], [122, 90], [109, 99], [135, 99]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (spiel === "casino-shop") {
    // Regal mit Preisen: Snake-Skin, Block-Farben, Leuchtball, Krone
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(14, 58, 212, 4);
    ctx.fillRect(14, 104, 212, 4);
    ["#f5d97a", "#e0b84a", "#f5d97a", "#e0b84a"].forEach((f, i) => {
      ctx.fillStyle = f;
      ctx.fillRect(24 + i * 11, 40, 10, 10);
    });
    ["#00e5ff", "#ffee00", "#d600ff", "#00ff88"].forEach((f, i) => {
      ctx.fillStyle = f;
      ctx.fillRect(84 + (i % 2) * 11, 30 + Math.floor(i / 2) * 11, 10, 10);
    });
    const g = ctx.createLinearGradient(130, 0, 180, 0);
    g.addColorStop(0, "rgba(255,61,0,0)");
    g.addColorStop(1, "#ff9100");
    ctx.fillStyle = g;
    ctx.fillRect(130, 42, 44, 6);
    ctx.fillStyle = "#ffb347";
    ctx.fillRect(174, 39, 12, 12);
    ctx.font = "22px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👑", 60, 86);
    ctx.fillText("💎", 120, 86);
    ctx.fillText("🎰", 180, 86);
    ctx.fillStyle = gelb;
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillText("H$", 210, 20);
  }
  if (spiel === "pfand") {
    // Wand, Boden, rote Pfandkiste, Flasche im Flug mit Bogen
    ctx.fillStyle = "#2a2438";
    ctx.fillRect(0, 0, 240, 62);
    ctx.fillStyle = "#3a3646";
    ctx.fillRect(0, 62, 240, 58);
    const k = { x: 150, y: 70 };
    ctx.fillStyle = "#1a0d08";
    ctx.beginPath();
    ctx.moveTo(k.x - 24, k.y);
    ctx.lineTo(k.x + 24, k.y);
    ctx.lineTo(k.x + 30, k.y + 8);
    ctx.lineTo(k.x - 30, k.y + 8);
    ctx.fill();
    ctx.fillStyle = "#c6354e";
    ctx.fillRect(k.x - 30, k.y + 8, 60, 26);
    ctx.fillStyle = "#ffd5dc";
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PFAND", k.x, k.y + 24);
    ctx.strokeStyle = "rgba(245,217,122,0.6)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 108);
    ctx.quadraticCurveTo(95, 0, 145, 66);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(118, 30);
    ctx.rotate(0.7);
    ctx.fillStyle = "rgba(120, 200, 255, 0.85)";
    ctx.fillRect(-5, -8, 10, 18);
    ctx.fillRect(-2.5, -14, 5, 7);
    ctx.fillStyle = "#2f7de1";
    ctx.fillRect(-3, -16, 6, 3);
    ctx.fillStyle = gelb;
    ctx.fillRect(-5, 0, 10, 4);
    ctx.restore();
    ctx.fillStyle = "#7fe0b0";
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText("+25 CT", 196, 52);
    ctx.fillStyle = weiss;
    ctx.fillText("WIND →", 46, 14);
  }
  if (spiel === "ente") {
    // Himmel, Wiese, Quietscheente im Flug mit Spur, Weitenmarke
    const g = ctx.createLinearGradient(0, 0, 0, 96);
    g.addColorStop(0, "#2a3a7a");
    g.addColorStop(1, "#8fb8e8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 96);
    ctx.fillStyle = "#4f9a4a";
    ctx.fillRect(0, 96, 240, 24);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 9; i++) ctx.fillRect(30 + i * 14, 84 - Math.sin(i / 2.6) * 46, 3, 3);
    ctx.save();
    ctx.translate(166, 30);
    ctx.rotate(-0.4);
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff8c1a";
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(21, -6);
    ctx.lineTo(14, -3);
    ctx.fill();
    ctx.fillStyle = "#1c1a23";
    ctx.beginPath();
    ctx.arc(9.5, -9.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#1c1a23";
    ctx.fillRect(196, 80, 30, 13);
    ctx.fillStyle = weiss;
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("80", 211, 87);
    ctx.fillStyle = "#b48ef0";
    ctx.fillRect(100, 88, 22, 5);
    ctx.fillRect(117, 72, 5, 18);
    // Strichmännchen mit Tastatur links
    ctx.strokeStyle = weiss;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(18, 96);
    ctx.lineTo(24, 80);
    ctx.lineTo(30, 96);
    ctx.moveTo(24, 80);
    ctx.lineTo(24, 64);
    ctx.lineTo(38, 58);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(24, 58, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#3a3550";
    ctx.fillRect(37, 46, 5, 18);
  }
}
