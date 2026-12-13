// Aufklappbare Erklärungen zu den Lernspielen: erst lernen, dann spielen.
// Wird erst geladen, wenn jemand „So geht's“ öffnet.
import { BEFEHLE, SYSTEME } from "./befehle.js";
import { PORTS } from "./ports.js";
import { SCHICHTEN, KARTEN } from "./osi.js";
import { PAARE } from "./memory.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const block = (titel, html) => `<section class="lh-block"><h4>${titel}</h4>${html}</section>`;
const bsp = (zeilen) => `<pre class="lh-bsp num">${zeilen.map(esc).join("\n")}</pre>`;
// Klasse „lh-stapel“: am Handy wird jede Zeile zu einer kleinen Karte (statt enger Spalten)
const tabelle = (kopf, zeilen, klasse = "") =>
  `<div class="lh-scroll"><table class="lh-tab ${klasse}"><thead><tr>${kopf.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>${zeilen
    .map((z) => `<tr>${z.map((w, i) => `<td${i === 0 ? ' class="num"' : ""} data-label="${esc(String(kopf[i]).replace(/<[^>]+>/g, ""))}">${w}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`;

const STUFE_NAME = { 1: "Leicht", 2: "Mittel", 3: "Schwer" };

// ---------- Binär-Blitz ----------
function binaer() {
  const stellen = [128, 64, 32, 16, 8, 4, 2, 1];
  const nibbles = Array.from({ length: 16 }, (_, i) => `<li><b class="num">${i.toString(16).toUpperCase()}</b><span class="num">${i.toString(2).padStart(4, "0")}</span><small>${i}</small></li>`).join("");
  return [
    block(
      "Stellenwerte",
      `<p>Jede Stelle einer Binärzahl ist doppelt so viel wert wie die rechts daneben. Eine 1 heißt „zählt mit“, eine 0 „zählt nicht“.</p>
       <div class="lh-stellen num">${stellen.map((s) => `<span>${s}</span>`).join("")}</div>`,
    ),
    block(
      "Binär → Dezimal",
      `<p>Die Stellenwerte aller Einsen zusammenzählen.</p>${bsp(["1011 0110", "= 128 + 32 + 16 + 4 + 2", "= 182"])}`,
    ),
    block(
      "Dezimal → Binär",
      `<p>Von links den größten Stellenwert abziehen, der noch passt, dort eine 1 setzen. Was nicht passt, bekommt eine 0.</p>${bsp(["182 ≥ 128 → 1   Rest 54", " 54 <  64 → 0", " 54 ≥  32 → 1   Rest 22", " 22 ≥  16 → 1   Rest 6", "  6 <   8 → 0", "  6 ≥   4 → 1   Rest 2", "  2 ≥   2 → 1   Rest 0", "  0 <   1 → 0", "= 1011 0110"])}
       <p class="lh-klein">Alternative: immer durch 2 teilen und die Reste von unten nach oben lesen.</p>`,
    ),
    block(
      "Hexadezimal",
      `<p>Basis 16: nach 9 kommen A=10, B=11, C=12, D=13, E=14, F=15. Ein Hex-Zeichen steht für genau 4 Bit (ein Nibble).</p>
       <p><b>Binär ↔ Hex:</b> von rechts in 4er-Gruppen teilen und jede Gruppe einzeln umwandeln.</p>${bsp(["1011 0110", "   B    6  → B6"])}
       <p><b>Hex → Dezimal:</b> linke Stelle × 16 plus rechte Stelle.</p>${bsp(["B6 = 11 × 16 + 6 = 182"])}`,
    ),
    block("Spickzettel 0–F", `<ul class="lh-nibbles">${nibbles}</ul>`),
    block(
      "Das kommt dran",
      `<ul class="lh-liste">
        <li><b>Leicht:</b> 0–15 (4 Bit), Dezimal ↔ Binär</li>
        <li><b>Mittel:</b> 0–255 (8 Bit, ein Oktett), dazu Dezimal ↔ Hex</li>
        <li><b>Schwer:</b> 0–65535 (16 Bit), auch Hex ↔ Binär</li>
      </ul>
      <p class="lh-klein">Führende Nullen, Leerzeichen und die Präfixe 0b/0x sind bei der Eingabe egal.</p>`,
    ),
  ].join("");
}

// ---------- Subnetz-Sprint ----------
function subnetz() {
  const masken = [1, 2, 3, 4, 5, 6, 7, 8].map((b) => [`${b}`, `${256 - 2 ** (8 - b)}`, `${2 ** (8 - b)}`]);
  const kurz = [24, 25, 26, 27, 28, 29, 30].map((p) => [`/${p}`, `255.255.255.${256 - 2 ** (32 - p)}`, `${2 ** (32 - p)}`, `${2 ** (32 - p) - 2}`]);
  return [
    block(
      "1 · Präfix verstehen",
      `<p><span class="num">/26</span> heißt: die ersten 26 Bit sind der Netzanteil, die restlichen 6 Bit sind für Hosts. Pro volle 8 Bit steht in der Maske eine 255.</p>
       <p>Das <b>interessante Oktett</b> ist das, in dem die Maske „aufhört“: bis /8 das 1., bis /16 das 2., bis /24 das 3., sonst das 4.</p>`,
    ),
    block(
      "2 · Maske und Blockgröße",
      `<p>Übrige Netzbits im interessanten Oktett → Maskenwert. Die <b>Blockgröße</b> (Abstand der Netze) ist 256 − Maskenwert.</p>
       ${tabelle(["Netzbits", "Maskenwert", "Blockgröße"], masken, "lh-tab-mini")}`,
    ),
    block(
      "3 · Netz, Broadcast, Hosts",
      `<ul class="lh-liste">
        <li><b>Netzadresse:</b> im interessanten Oktett auf ein Vielfaches der Blockgröße abrunden, alles rechts davon 0.</li>
        <li><b>Broadcast:</b> nächste Netzadresse minus 1, alles rechts davon 255.</li>
        <li><b>Nutzbare Hosts:</b> 2<sup>Hostbits</sup> − 2 (Netz und Broadcast fallen weg).</li>
        <li><b>Erster/letzter Host:</b> Netzadresse + 1 bzw. Broadcast − 1.</li>
      </ul>`,
    ),
    block(
      "Beispiel /26",
      bsp([
        "192.168.4.77/26",
        "26 = 24 + 2", "→ 4. Oktett, 2 Netzbits",
        "Maske       255.255.255.192",
        "Blockgröße  256 − 192 = 64",
        "Netze       .0  .64  .128  .192",
        "77 liegt im Block ab 64",
        "Netz        192.168.4.64",
        "Broadcast   192.168.4.127",
        "Hosts       2^6 − 2 = 62",
        "Erster/Letzter  .65 / .126",
      ]),
    ),
    block(
      "Beispiel /12 (anderes Oktett)",
      bsp([
        "10.200.13.5/12",
        "12 = 8 + 4", "→ 2. Oktett, 4 Netzbits",
        "Maske       255.240.0.0",
        "Blockgröße  256 − 240 = 16",
        "200 → abrunden auf 192",
        "Netz        10.192.0.0",
        "Broadcast   10.207.255.255",
        "Hosts       2^20 − 2 = 1.048.574",
      ]),
    ),
    block(
      "Häufige Präfixe",
      `${tabelle(["Präfix", "Maske", "Adressen", "Hosts"], kurz, "lh-tab-mini")}
       <p class="lh-klein"><b>Aufteilen (Schwer):</b> Ein /x-Netz enthält 2<sup>y − x</sup> Netze der Größe /y. Beispiel: /24 → /27 = 2³ = 8 Netze.</p>
       <p class="lh-klein"><b>Leicht:</b> nur /8, /16, /24 · <b>Mittel:</b> /17–/30 · <b>Schwer:</b> /9–/30 plus erster/letzter Host und Aufteilen</p>`,
    ),
  ].join("");
}

// ---------- Befehl gesucht ----------
function befehle() {
  const stufen = { leicht: "Leicht", mittel: "Mittel", schwer: "Schwer" };
  return (
    `<p class="lh-intro">Alle Aufgaben aus dem Spiel mit Lösung. Bei der Eingabe ist egal: mehrere Leerzeichen, Anführungszeichen und unter Linux ein vorangestelltes <code class="num">sudo</code>. Windows (CMD und PowerShell) achtet nicht auf Groß-/Kleinschreibung, Linux, Git und Docker schon. Wo mehrere Schreibweisen gehen, zählen sie alle.</p>` +
    Object.entries(stufen)
      .map(([id, name]) =>
        block(
          `${name} <span class="chip">${BEFEHLE[id].length}</span>`,
          `<ul class="lh-befehle">${BEFEHLE[id]
            .map((b) => `<li><span class="quiz-os lh-os" data-sys="${b.sys}">${SYSTEME[b.sys]}</span><span>${esc(b.aufgabe)}</span><code class="num">${esc(b.loesungen[0])}</code></li>`)
            .join("")}</ul>`,
        ),
      )
      .join("")
  );
}

// ---------- Port-Quiz ----------
function ports() {
  const nachStufe = [1, 2, 3].map((s) =>
    block(
      `${STUFE_NAME[s]} <span class="chip">${PORTS.filter((p) => p[3] === s).length}</span>`,
      tabelle(
        ["Port", "Dienst", "Protokoll"],
        PORTS.filter((p) => p[3] === s)
          .sort((a, b) => a[0] - b[0])
          .map(([port, dienst, proto]) => [port, esc(dienst), proto]),
      ),
    ),
  );
  return [
    block(
      "Merkhilfen",
      `<ul class="lh-liste">
        <li><b>Well-known Ports</b> sind 0–1023, darüber liegen registrierte Ports (z. B. 3306 MySQL, 3389 RDP).</li>
        <li><b>Mit Verschlüsselung</b> gibt es meist einen eigenen Port: HTTP 80 → HTTPS 443, IMAP 143 → IMAPS 993, POP3 110 → POP3S 995, LDAP 389 → LDAPS 636.</li>
        <li><b>Paare:</b> FTP 20 (Daten) + 21 (Steuerung), DHCP 67 (Server) + 68 (Client), SNMP 161 + Trap 162.</li>
        <li><b>UDP</b> nutzen Dienste, bei denen Tempo wichtiger ist als Bestätigung: DNS-Anfragen, DHCP, NTP, TFTP, Syslog, VPN.</li>
      </ul>
      <p class="lh-klein">Leicht fragt die erste Tabelle ab, Mittel die ersten beiden, Schwer alle drei.</p>`,
    ),
    ...nachStufe,
  ].join("");
}


// ---------- C#-Code ----------
function csharp() {
  return [
    block(
      "Klasse, Objekt, Konstruktor",
      `<p>Eine <b>Klasse</b> ist der Bauplan, ein <b>Objekt</b> ist ein Exemplar davon. Der <b>Konstruktor</b> heißt wie die Klasse, hat keinen Rückgabetyp und läuft beim Erzeugen mit <code>new</code>.</p>${bsp([
        "class Auto",
        "{",
        "    public string Marke;",
        "    // Konstruktor",
        "    public Auto(string marke)",
        "    {",
        "        // this = dieses Objekt",
        "        this.Marke = marke;",
        "    }",
        "}",
        "",
        "// Konstruktor aufrufen",
        "Auto a = new Auto(\"VW\");",
      ])}
       <p class="lh-klein">Sobald man einen eigenen Konstruktor schreibt, gibt es den leeren <code>new Auto()</code> nicht mehr automatisch. Mit <code>: this(…)</code> ruft ein Konstruktor einen anderen auf, mit <code>: base(…)</code> den der Basisklasse.</p>`,
    ),
    block(
      "static und Klassenvariablen",
      `<p>Was <code>static</code> ist, gehört zur <b>Klasse</b>, nicht zu einem einzelnen Objekt. Eine statische Variable (Klassenvariable) teilen sich alle Objekte.</p>${bsp([
        "class Zaehler",
        "{",
        "    // gibt es nur einmal",
        "    public static int Anzahl = 0;",
        "    public Zaehler() { Anzahl++; }",
        "}",
        "",
        "new Zaehler();",
        "new Zaehler();",
        "// Ausgabe: 2",
        "Console.WriteLine(Zaehler.Anzahl);",
      ])}
       <ul class="lh-liste"><li>Aufruf über den Klassennamen: <code>Math.Max(1, 2)</code>, <code>Zaehler.Anzahl</code></li><li>Eine statische Methode kennt kein Objekt, also auch kein <code>this</code> und keine normalen Felder.</li><li><code>Main</code> ist static, weil beim Start noch kein Objekt existiert.</li></ul>`,
    ),
    block(
      "Properties: get; set;",
      `<p>Eine Property sieht von außen aus wie ein Feld, hat innen aber Methoden zum Lesen (<code>get</code>) und Schreiben (<code>set</code>).</p>${bsp([
        "// automatische Property",
        "public string Name { get; set; }",
        "// nur die Klasse darf schreiben",
        "public int Alter",
        "    { get; private set; }",
        "// nur beim Erzeugen setzbar",
        "public string Id { get; init; }",
        "",
        "private int _stand;",
        "public int Stand",
        "{",
        "    get { return _stand; }",
        "    // value = der neue Wert",
        "    set",
        "    {",
        "        if (value >= 0)",
        "            _stand = value;",
        "    }",
        "}",
        "",
        "// nur lesen, jedes Mal berechnet",
        "public int Flaeche",
        "    => Breite * Hoehe;",
      ])}`,
    ),
    block(
      "Unterprogramme (Methoden) und return",
      `<p>Ein <b>Unterprogramm</b> (in C# eine <b>Methode</b>) fasst Code unter einem Namen zusammen. Man schreibt es einmal und ruft es beliebig oft auf.</p>${bsp([
        "// Rückgabetyp, Name, Parameter",
        "static int Quadrat(int x)",
        "{",
        "    // zurückgeben + beenden",
        "    return x * x;",
        "}",
        "",
        "int q = Quadrat(4);  // q = 16",
      ])}
       <ul class="lh-liste"><li><b>return</b> gibt einen Wert zurück und <b>beendet die Methode</b> sofort. Code danach läuft nicht mehr.</li><li>Bei <code>void</code> gibt es keinen Rückgabewert, <code>return;</code> ohne Wert beendet nur die Methode.</li><li>Hat die Methode einen Rückgabetyp (z. B. <code>int</code>), muss jeder Weg mit <code>return</code> einen passenden Wert liefern.</li></ul>`,
    ),
    block(
      "Signatur und Überladung",
      `<p>Die <b>Signatur</b> einer Methode ist ihr <b>Name</b> plus die <b>Parameterliste</b> (Anzahl, Typen, Reihenfolge). <b>Der Rückgabewert gehört nicht zur Signatur.</b></p>
       <p><b>Überladung</b>: mehrere Methoden mit gleichem Namen, aber unterschiedlicher Signatur. C# wählt beim Aufruf die passende aus.</p>${bsp([
        "static int Summe(int a, int b)",
        "    => a + b;",
        "// ✓ andere Anzahl",
        "static int Summe(",
        "    int a, int b, int c)",
        "    => a + b + c;",
        "// ✓ andere Typen",
        "static double Summe(",
        "    double a, double b)",
        "    => a + b;",
        "",
        "// ✗ wieder Summe(int, int):",
        "// anderer Rückgabetyp oder",
        "// andere Namen reichen nicht",
        "static long Summe(int x, int y)",
        "    => x + y;",
      ])}`,
    ),
    block(
      "Standardparameter (optionale Parameter)",
      `<p>Ein Parameter kann einen <b>Standardwert</b> bekommen. Lässt man das Argument beim Aufruf weg, wird dieser Wert benutzt.</p>${bsp([
        "static void Gruss(",
        "    string name = \"Gast\",",
        "    int mal = 1) { … }",
        "",
        "Gruss();           // Gast, 1",
        "Gruss(\"Lea\");      // Lea, 1",
        "Gruss(\"Lea\", 3);   // Lea, 3",
        "// benanntes Argument:",
        "Gruss(mal: 2);     // Gast, 2",
      ])}
       <ul class="lh-liste"><li>Parameter mit Standardwert stehen <b>hinter</b> allen Pflichtparametern: <code>F(int a, int b = 2)</code> ✓, <code>F(int a = 1, int b)</code> ✗</li><li>Der Standardwert muss beim Kompilieren feststehen (Konstante), z. B. <code>5</code>, <code>"Gast"</code>, <code>null</code>, aber nicht <code>DateTime.Now</code>.</li></ul>`,
    ),
    block(
      "Typische Fallen",
      `<ul class="lh-liste"><li><code>7 / 2</code> ist bei int <b>3</b>, der Rest fällt weg. <code>7 % 2</code> ist der Rest: 1.</li><li><code>"5" + "3"</code> ergibt <b>"53"</b>, Strings werden verkettet.</li><li>Arrays beginnen bei Index <b>0</b>.</li><li>Klassen sind Referenztypen: <code>b = a</code> kopiert nur den Verweis, beide zeigen auf dasselbe Objekt. <code>int</code> ist ein Werttyp und wird kopiert.</li></ul>`,
    ),
  ].join("");
}

// ---------- OSI-Sortierer ----------
function osi() {
  const beispiele = (nr) => KARTEN.filter((k) => k[1] === nr).map((k) => esc(k[0])).join(", ");
  return [
    block(
      "Die 7 Schichten",
      `<p class="lh-klein">Merksatz von oben (7) nach unten (1): <b>A</b>lle <b>D</b>eutschen <b>S</b>tudenten <b>T</b>rinken <b>V</b>erschiedene <b>S</b>orten <b>B</b>ier.</p>${tabelle(
        ["Nr.", "Schicht", "Einheit", "Beispiele im Spiel"],
        SCHICHTEN.map((s) => [s.nr, `${s.name}<br><small>${s.en}</small>`, s.pdu, beispiele(s.nr)]),
        "lh-stapel lh-osi",
      )}`,
    ),
    block(
      "Faustregeln",
      `<ul class="lh-liste"><li><b>Hub, Repeater, Kabel</b> → 1 (nur Signale)</li><li><b>Switch, Bridge, MAC</b> → 2 (Frames)</li><li><b>Router, IP</b> → 3 (Pakete)</li><li><b>TCP, UDP, Ports</b> → 4 (Segmente)</li><li>Fast alle Protokolle, die ein Programm direkt nutzt (HTTP, DNS, SMTP …) → 7</li></ul>`,
    ),
  ].join("");
}

// ---------- SQL-Sprint ----------
function sql() {
  return [
    block(
      "Aufbau einer Abfrage",
      `<p>Die Reihenfolge der Teile ist fest:</p>${bsp([
        "SELECT spalten   -- anzeigen",
        "FROM tabelle     -- woher",
        "WHERE bedingung  -- filtern",
        "GROUP BY spalte  -- gruppieren",
        "HAVING bedingung -- für Gruppen",
        "ORDER BY spalte  -- sortieren",
        "LIMIT 3          -- nur 3 Zeilen",
      ])}<p class="lh-klein">ORDER BY sortiert mit ASC aufsteigend (Standard), mit DESC absteigend.</p>`,
    ),
    block(
      "Bedingungen",
      `${bsp([
        "-- Text in einfachen Hochkommas",
        "WHERE stadt = 'Berlin'",
        "WHERE alter > 30",
        "  AND stadt <> 'Jena'",
        "WHERE stadt IN ('Hamburg', 'Jena')",
        "-- % = beliebig viele Zeichen",
        "-- _ = genau ein Zeichen",
        "WHERE name LIKE 'M%'",
        "WHERE eintritt",
        "  BETWEEN 2017 AND 2020",
        "WHERE b.id IS NULL",
      ])}`,
    ),
    block(
      "Zählen, Summen, Gruppen",
      `${bsp(["SELECT COUNT(*) FROM kunden", "", "SELECT AVG(gehalt), MAX(gehalt)", "FROM mitarbeiter", "", "SELECT stadt, COUNT(*)", "FROM kunden", "GROUP BY stadt", "", "SELECT abteilung", "FROM mitarbeiter", "GROUP BY abteilung", "HAVING COUNT(*) > 2"])}<p class="lh-klein">COUNT, SUM, AVG usw. gehören nie in WHERE, sondern in SELECT oder HAVING.</p>`,
    ),
    block(
      "Tabellen verbinden (JOIN)",
      `${bsp(["SELECT k.name, b.produkt", "FROM bestellungen b", "JOIN kunden k", "  ON b.kunde_id = k.id", "", "-- ohne Partner auch: LEFT JOIN"])}<p class="lh-klein">k und b sind Kurznamen (Aliase) für die Tabellen.</p>`,
    ),
  ].join("");
}

// ---------- Logikgatter ----------
function gatter() {
  const tab = (name, sym, f) =>
    `<div class="lh-gatter"><p><b>${name}</b> <span class="lh-symbol">${sym}</span></p>${tabelle(
      ["A", "B", "Y"],
      [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [a, b, f(a, b)]),
    )}</div>`;
  return [
    block(
      "Die Grundgatter",
      `<div class="lh-gatter-reihe">${tab("AND", "&", (a, b) => a & b)}${tab("OR", "≥1", (a, b) => a | b)}${tab("XOR", "=1", (a, b) => a ^ b)}</div>
       <p><b>NOT</b> (Schaltzeichen „1“ mit Kreis am Ausgang) dreht den Wert um: 0 → 1, 1 → 0. Ein Gatter mit NOT dahinter heißt NAND, NOR oder XNOR.</p>`,
    ),
    block(
      "So gehst du vor",
      `<ul class="lh-liste"><li>Schau, in welchen Zeilen Y = 1 ist.</li><li>Nur in der letzten Zeile (alles 1)? → AND. In allen außer der ersten? → OR. Nur wenn A und B verschieden sind? → XOR.</li><li>Bei zwei Gattern hintereinander: erst das letzte Gatter überlegen, dann rückwärts.</li></ul>`,
    ),
  ].join("");
}

// ---------- Fachbegriff-Memory ----------
function memory() {
  return [1, 2, 3]
    .map((s) => block(`${STUFE_NAME[s]} <span class="chip">${PAARE.filter((p) => p[2] === s).length}</span>`, tabelle(["Begriff", "Bedeutung"], PAARE.filter((p) => p[2] === s).map((p) => [esc(p[0]), esc(p[1])]), "lh-text lh-stapel")))
    .join("");
}

// ---------- MongoDB ----------
function mongodb() {
  return [
    block(
      "Datenbanksysteme (Folien)",
      `<p><b>Key-Value:</b> „key“ : „value“-Paare wie ein Python-Dictionary, Werte mit unterschiedlichen Datentypen, Index nur über den Key.<br><b>Column:</b> spaltenorientiert gespeichert, eine Spalte mit einem Lesevorgang → schnell für Statistiken.<br><b>Dokumentorientiert:</b> Key-Value-Paare in Dokumenten, jedes mit eindeutigem Schlüssel, in Collections organisiert, ähnlich JSON, schemafrei.<br><b>Graph:</b> Knoten (Entitäten), Kanten (Beziehungen, gerichtet oder ungerichtet), Eigenschaften.<br><b>Relational:</b> Tabellen mit fester Spaltenzahl (festes Schema), verbunden über Primär- und Fremdschlüssel.</p>`,
    ),
    block(
      "Relational ↔ dokumentorientiert",
      `<p>Datenbank ↔ Datenbank · Tabellen ↔ Collections · Datensätze ↔ Documents · festes Schema ↔ schemalos.</p><p class="lh-klein">Grenzen von MongoDB: Dokument höchstens 16 MiB, Verschachtelung höchstens 100, Sortierung nach höchstens 32 Keys. Dokumente je Collection und Collections je Datenbank sind unbegrenzt.</p>`,
    ),
    block(
      "Datenbanken und Collections",
      bsp([
        "show dbs                      // alle Datenbanken",
        "use schule                    // wechseln (legt beim ersten Speichern an)",
        "show collections",
        "db.createCollection(\"kunden\")",
        "db.schueler.insertOne({ name: \"Ali\", alter: 19 })",
        "db.schueler.insertMany([{ name: \"Mia\" }, { name: \"Tom\" }])",
        "db.schueler.deleteOne({ name: \"Ali\" })",
        "db.schueler.deleteMany({})    // alle Dokumente löschen",
        "db.kunden.drop()              // ganze Collection löschen",
      ]),
    ),
    block(
      "Abfragen",
      `${bsp([
        "db.schueler.find()                           // alle",
        "db.schueler.findOne({ name: \"Mia\" })",
        "db.schueler.find({ alter: { $gt: 18 } })     // $gt $gte $lt $lte $ne",
        "db.kunden.find({ ort: { $in: [\"Gera\", \"Jena\"] } })",
        "db.kunden.find({ $or: [{ ort: \"Gera\" }, { alter: { $lt: 30 } }] })",
        "db.kunden.find({ \"adresse.ort\": \"Gera\" })  // eingebettet",
        "db.schueler.find({}, { name: 1, _id: 0 })    // Projektion",
        "db.schueler.find().sort({ punkte: -1 }).skip(10).limit(3)",
        "db.schueler.countDocuments({ klasse: \"FI24\" })",
      ])}<p class="lh-klein">Mehrere Felder im Filter sind UND-verknüpft. sort: 1 = aufsteigend, -1 = absteigend.</p>`,
    ),
    block(
      "Updates",
      bsp([
        "db.schueler.updateOne({ name: \"Ali\" }, { $set: { alter: 20 } })",
        "db.schueler.updateMany({ klasse: \"FI24\" }, { $inc: { punkte: 5 } })",
        "db.kunden.updateOne({ name: \"Mia\" }, { $unset: { telefon: \"\" } })",
        "db.schueler.updateOne({ name: \"Ali\" }, { $push: { faecher: \"Sport\" } })",
        "db.schueler.updateOne({ name: \"Ali\" }, { $pull: { faecher: \"Sport\" } })",
        "db.kunden.updateOne({ name: \"Ben\" }, { $set: { ort: \"Jena\" } }, { upsert: true })",
        "db.schueler.replaceOne({ name: \"Ali\" }, { name: \"Ali\", alter: 20 })  // ersetzt alles außer _id",
      ]),
    ),
  ].join("");
}

export const LERNHILFE = {
  binaer: { titel: "So rechnest du um", inhalt: binaer },
  subnetz: { titel: "So berechnest du Subnetze", inhalt: subnetz },
  befehle: { titel: "Alle Befehle im Überblick", inhalt: befehle },
  ports: { titel: "Alle Ports im Überblick", inhalt: ports },
  csharp: { titel: "C#-Grundlagen zum Nachlesen", inhalt: csharp },
  mongodb: { titel: "MongoDB zum Nachlesen", inhalt: mongodb },
  osi: { titel: "Das OSI-Modell", inhalt: osi },
  sql: { titel: "SQL-Abfragen im Überblick", inhalt: sql },
  gatter: { titel: "Logikgatter und Wahrheitstabellen", inhalt: gatter },
  memory: { titel: "Alle Begriffe im Überblick", inhalt: memory },
};
