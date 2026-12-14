// MongoDB: Fragen zur LK „MongoDB-Abfragen · Updates · Datenbanken · Inhalt der Folien“.
// Die Folien-Fragen folgen den Unterrichtsfolien (Datenbanksysteme, Key-Value, Column, dokumentorientiert,
// Graph, relational, Gegenüberstellung, Beschränkungen von MongoDB). Befehle in mongosh-Schreibweise.
import { quizSpiel, esc } from "./quiz-ui.js";

export const DOM = true;
export const HILFE = "Antwort antippen oder Taste 1–4 · Leicht: ohne Zeit, Erklärung nach jeder Frage, am Ende Fehler wiederholen, Thema wählbar · Mittel/Schwer: 120 Sekunden, bei Fehlern hält die Zeit an, mit „Weiter“ oder Enter geht's weiter";

const code = (zeilen) => `<pre class="quiz-code">${esc(zeilen.join("\n"))}</pre>`;
// { s: Stufe 1–3, t: Thema, f: Frage, c: Code (Zeilen), o: Optionen (erste = richtig), e: Erklärung }
// Richtig/Falsch-Aussage statt Optionen: { a: Aussage, rf: true|false }
export const FRAGEN = [
  // ---------- LK-Übung: Teil 1 find() (Collection books) ----------
  { s: 1, t: "LK", f: "Ermitteln Sie alle Documents, die im Attribut 'genres' den Wert 'fantasy' enthalten.", o: ["db.books.find({ genres: \"fantasy\" })", "db.books.find({ genres: [\"fantasy\"] })", "db.books.find({ \"fantasy\": genres })", "db.books.find({ genres: { $ne: \"fantasy\" } })"], e: "genres ist ein Array. Ein einfacher Vergleich { genres: \"fantasy\" } findet alle Documents, deren Array den Wert enthält. Mit [\"fantasy\"] würde nur ein Array gefunden, das genau aus diesem einen Wert besteht." },
  { s: 1, t: "LK", f: "Ermitteln Sie alle Documents, die im Attribut 'author' den Wert 'mg' oder 'MG' enthalten.", o: ["db.books.find({ author: { $regex: \"mg\", $options: \"i\" } })", "db.books.find({ author: \"mg\" })", "db.books.find({ author: { $in: [\"mg\"] } })", "db.books.find({ author: /mg/ })"], e: "„Enthalten“ heißt: irgendwo im Text, also ein regulärer Ausdruck. Die Option \"i\" ignoriert Groß- und Kleinschreibung, damit werden mg und MG gefunden. Kurz geht auch { author: /mg/i }. Ohne i (nur /mg/) fehlt MG." },
  { s: 1, t: "LK", f: "Ermitteln Sie alle Documents, die im Attribut 'genres' sowohl 'fantasy' als auch 'dystopian' enthalten, absteigend sortiert nach 'title'.", o: ["db.books.find({ genres: { $all: [\"fantasy\", \"dystopian\"] } }).sort({ title: -1 })", "db.books.find({ genres: { $in: [\"fantasy\", \"dystopian\"] } }).sort({ title: -1 })", "db.books.find({ genres: { $all: [\"fantasy\", \"dystopian\"] } }).sort({ title: 1 })", "db.books.find({ genres: \"fantasy\", genres: \"dystopian\" }).sort({ title: -1 })"], e: "$all verlangt, dass alle Werte im Array vorkommen (sowohl … als auch). $in würde schon einen der beiden reichen lassen. Absteigend = -1." },
  { s: 1, t: "LK", f: "Ermitteln Sie alle Documents, die im Attribut 'count' des Attributs 'stock' einen Wert ≤ 8 enthalten, absteigend nach 'count'. Nur 'title', 'author' und 'stock' anzeigen.", o: ["db.books.find({ \"stock.count\": { $lte: 8 } }, { title: 1, author: 1, stock: 1 }).sort({ \"stock.count\": -1 })", "db.books.find({ \"stock.count\": { $lt: 8 } }, { title: 1, author: 1, stock: 1 }).sort({ \"stock.count\": -1 })", "db.books.find({ stock: { count: { $lte: 8 } } }, { title: 1, author: 1, stock: 1 }).sort({ count: -1 })", "db.books.find({ \"stock.count\": { $lte: 8 } }).sort({ \"stock.count\": -1 }).limit(3)"], e: "count liegt im eingebetteten Dokument stock, also Punkt-Schreibweise \"stock.count\" in Anführungszeichen, auch beim Sortieren. Kleiner gleich = $lte. Das zweite Argument von find ist die Projektion. _id wird dabei zusätzlich angezeigt, außer man schreibt _id: 0." },

  // ---------- LK-Übung: Teil 2 (Aufgaben aus dem Test) ----------
  { s: 1, t: "LK", f: "Aufgabe 1 – Einschränkungen von MongoDB. Richtig oder falsch?", a: "Die Tabellen dürfen beliebig viele Datensätze enthalten", rf: false, e: "MongoDB kennt keine Tabellen und Datensätze, sondern Collections und Documents. Unbegrenzt ist die Anzahl der Documents je Collection. Die Aussage benutzt die Begriffe der relationalen DB, deshalb falsch." },
  { s: 1, t: "LK", f: "Aufgabe 1 – Einschränkungen von MongoDB. Richtig oder falsch?", a: "Die Anzahl der Collections ist auf 32 beschränkt", rf: false, e: "Die Anzahl der Collections je Datenbank ist nicht begrenzt. 32 ist die maximale Anzahl Keys beim Sortieren." },
  { s: 1, t: "LK", f: "Aufgabe 1 – Einschränkungen von MongoDB. Richtig oder falsch?", a: "Die Dokumentgröße ist auf 16 MiB beschränkt", rf: true, e: "Richtig: Ein Document darf höchstens 16 MiB groß sein." },
  { s: 1, t: "LK", f: "Aufgabe 1 – Einschränkungen von MongoDB. Richtig oder falsch?", a: "Dokumenten ist standardmäßig kein festgelegtes Schema zugeordnet", rf: true, e: "Richtig: MongoDB ist schemafrei, jedes Document kann einen anderen Aufbau haben." },
  { s: 1, t: "LK", f: "Aufgabe 2 – Was entspricht in einer dokumentorientierten Datenbank der relationalen Datenbank?", o: ["Datenbank", "Collection", "Document", "Tabelle"], e: "Gegenüberstellung: Datenbank ↔ Datenbank, Tabelle ↔ Collection, Datensatz ↔ Document." },
  { s: 1, t: "LK", f: "Aufgabe 2 – Was entspricht in einer dokumentorientierten Datenbank der Tabelle?", o: ["Collection", "Document", "Datenbank", "Datensatz"], e: "Eine Tabelle der relationalen DB entspricht einer Collection. Gegenüberstellung: Datenbank ↔ Datenbank, Tabelle ↔ Collection, Datensatz ↔ Document." },
  { s: 1, t: "LK", f: "Aufgabe 2 – Was entspricht in einer dokumentorientierten Datenbank dem Datensatz?", o: ["Document", "Collection", "Datenbank", "Tabelle"], e: "Ein Datensatz (eine Zeile) der relationalen DB entspricht einem Document. Gegenüberstellung: Datenbank ↔ Datenbank, Tabelle ↔ Collection, Datensatz ↔ Document." },
  { s: 1, t: "LK", f: "Aufgabe 3 – Welcher dieser Datenbanktypen wurde im Unterricht besprochen?", o: ["Dokumentorientierte Datenbanken", "Serielle Datenbanken", "Sandbanken", "Tabellenkalkulationen"], e: "Besprochen wurden Key-Value-, Column-, dokumentorientierte, Graph- und relationale Datenbanken. Serielle Datenbanken und Sandbanken sind falsch." },
  { s: 1, t: "LK", f: "Aufgabe 3 – Welcher dieser Datenbanktypen wurde im Unterricht besprochen?", o: ["Relationale Datenbanken", "Serielle Datenbanken", "Sandbanken", "Lineare Datenbanken"], e: "Richtig sind in der Aufgabe dokumentorientierte und relationale Datenbanken. Serielle Datenbanken und Sandbanken sind Fallen." },
  { s: 1, t: "LK", f: "Aufgabe 4 – Relationale Datenbanken. Richtig oder falsch?", a: "Dokumente haben keinen festen Aufbau", rf: false, e: "Das gilt für dokumentorientierte Datenbanken. Relationale haben ein festes Schema und keine Dokumente." },
  { s: 1, t: "LK", f: "Aufgabe 4 – Relationale Datenbanken. Richtig oder falsch?", a: "Collections können beliebig viele Documents enthalten", rf: false, e: "Collections und Documents gibt es in dokumentorientierten Datenbanken. Relationale haben Tabellen und Datensätze." },
  { s: 1, t: "LK", f: "Aufgabe 4 – Relationale Datenbanken. Richtig oder falsch?", a: "Spalten wird ein Datentyp zugeordnet", rf: true, e: "Richtig: Beim festen Schema hat jede Spalte einen festen Datentyp." },
  { s: 1, t: "LK", f: "Aufgabe 4 – Relationale Datenbanken. Richtig oder falsch?", a: "Tabellen haben eine feste Anzahl Spalten", rf: true, e: "Richtig: feste Anzahl Spalten, dynamische Anzahl Zeilen (festes Schema)." },
  { s: 1, t: "LK", f: "Aufgabe 4 – Relationale Datenbanken. Richtig oder falsch?", a: "Tabellen werden mittels Fremd- und Primärschlüssel verknüpft", rf: true, e: "Richtig: Die Tabellen sind logisch über Fremd- und Primärschlüssel verbunden." },
  // ---------- Inhalt der Folien ----------
  { s: 1, t: "Folien", f: "Welche fünf Arten von Datenbanksystemen stehen auf den Folien?", o: ["Key-Value, Column, dokumentorientiert, Graph, relational", "SQL, NoSQL, Excel, CSV, JSON", "MySQL, MongoDB, Oracle, Access, SQLite", "Tabelle, Spalte, Zeile, Schlüssel, Index"], e: "Die Folie „Datenbanksysteme“ nennt Key-Value-, Column-, dokumentorientierte, Graph- und relationale Datenbanken." },
  { s: 1, t: "Folien", f: "Wie speichert eine Key-Value-Datenbank ihre Daten?", o: ["Als „key“ : „value“-Paare", "In Tabellen mit festen Spalten", "Als Knoten und Kanten", "Spaltenweise hintereinander im Speicher"], e: "Key-Value-Datenbanken speichern Daten in einer „key“ : „value“-Struktur." },
  { s: 1, t: "Folien", f: "Welchem Datentyp in Python entspricht eine Key-Value-Datenbank weitgehend?", o: ["Dictionary", "Liste", "Tupel", "String"], e: "Laut Folie entsprechen Key-Value-Datenbanken weitgehend einem Dictionary in Python." },
  { s: 2, t: "Folien", f: "Worüber erfolgt bei einer Key-Value-Datenbank die Indexierung?", o: ["Ausschließlich über den Key", "Über jeden Wert", "Über Fremdschlüssel", "Über die Spaltennummer"], e: "Die Indexierung erfolgt ausschließlich über den Key." },
  { s: 2, t: "Folien", f: "Welche Aussage über die Werte in einer Key-Value-Datenbank stimmt?", o: ["Sie können unterschiedliche Datentypen haben", "Sie müssen alle Zahlen sein", "Sie müssen alle denselben Datentyp haben", "Sie dürfen nur Text sein"], e: "Laut Folie können die Werte unterschiedliche (Daten-)Typen haben." },
  { s: 1, t: "Folien", f: "Wie speichert eine Column-Datenbank ihre Daten?", o: ["Spaltenorientiert", "Zeilenorientiert", "Als Dokumente", "Als Netzwerk"], e: "Bei Column-Datenbanken werden die Daten spaltenorientiert gespeichert." },
  { s: 2, t: "Folien", f: "In welcher Reihenfolge legt eine Column-Datenbank diese Tabelle im Speicher ab?", c: ["         1        2        3", "Nachname Jansen   Olafson  Karlson", "Vorname  Otto     Jan      Klaus", "Alter    24       45       34"], o: ["1, 2, 3; Jansen, Olafson, Karlson; Otto, Jan, Klaus; 24, 45, 34", "Jansen, Otto, 24; Olafson, Jan, 45; Karlson, Klaus, 34", "Jansen, Olafson, Karlson, Otto, Jan, Klaus", "24, 45, 34; Otto, Jan, Klaus; Jansen, Olafson, Karlson"], e: "Spaltenorientiert heißt: erst alle Werte einer Spalte, dann die nächste Spalte." },
  { s: 2, t: "Folien", f: "Wofür ist eine Column-Datenbank besonders gut geeignet?", o: ["Für schnelle statistische Auswertungen", "Für Beziehungen zwischen Personen", "Für schemafreie Dokumente", "Für Daten ohne Spalten"], e: "Auf die Daten einer Spalte kann mit einem Lesevorgang zugegriffen werden. Das bedeutet schnellen Zugriff für statistische Auswertungen." },
  { s: 1, t: "Folien", f: "Worauf basiert der Aufbau einer dokumentorientierten Datenbank?", o: ["Auf Key-Value-Paaren, die in Dokumenten organisiert sind", "Auf Tabellen mit Fremdschlüsseln", "Auf Knoten und Kanten", "Auf Spalten im Speicher"], e: "Dokumentorientierte Datenbanken bestehen aus Key-Value-Paaren, die in Dokumenten organisiert sind." },
  { s: 1, t: "Folien", f: "Wie werden Dokumente in einer dokumentorientierten Datenbank logisch organisiert?", o: ["In Collections", "In Tabellen", "In Knoten", "In Spalten"], e: "Die Dokumente werden logisch in Collections organisiert." },
  { s: 1, t: "Folien", f: "Welchem Dateiformat ähnelt der Aufbau der Dokumente stark?", o: ["JSON", "CSV", "XML", "PDF"], e: "Laut Folie ähnelt der Aufbau der Dokumente stark JSON-Dateien." },
  { s: 1, t: "Folien", f: "Was bedeutet „schemafrei“ bei dokumentorientierten Datenbanken?", o: ["Jedes Dokument kann einen anderen Aufbau haben", "Es gibt keine Collections", "Dokumente haben keinen Schlüssel", "Man kann keine Daten ändern"], e: "Schemafrei heißt: Jedes Dokument kann einen anderen Aufbau haben." },
  { s: 2, t: "Folien", f: "Was besitzt jedes Dokument in einer dokumentorientierten Datenbank?", o: ["Einen eindeutigen Schlüssel", "Einen Fremdschlüssel", "Eine feste Spaltenzahl", "Eine Kante"], e: "Jedes Dokument besitzt einen eindeutigen Schlüssel. In MongoDB ist das das Feld _id." },
  { s: 1, t: "Folien", f: "Woraus besteht eine Graph-Datenbank?", o: ["Aus Knoten, Kanten und Eigenschaften", "Aus Tabellen und Zeilen", "Aus Collections und Dokumenten", "Aus Keys und Values"], e: "Graph-Datenbanken speichern Daten als Netzwerk aus Knoten (Entitäten), Kanten (Beziehungen) und Eigenschaften an Knoten oder Kanten." },
  { s: 2, t: "Folien", f: "Was stellen die Kanten in einer Graph-Datenbank dar?", o: ["Die direkten Beziehungen zwischen Knoten", "Die Entitäten", "Die Spalten einer Tabelle", "Die Datentypen"], e: "Kanten stellen die direkten Beziehungen zwischen Knoten dar. Knoten sind die Entitäten." },
  { s: 2, t: "Folien", f: "Welche Aussage über Kanten in Graph-Datenbanken stimmt?", o: ["Sie können gerichtet oder ungerichtet sein", "Sie sind immer gerichtet", "Sie haben nie Eigenschaften", "Sie sind immer ungerichtet"], e: "Laut Folie können Kanten gerichtet und ungerichtet sein. Eigenschaften können an Kanten oder Knoten hängen." },
  { s: 1, t: "Folien", f: "Wie speichert eine relationale Datenbank ihre Daten?", o: ["In Tabellen mit fester Spaltenzahl und beliebig vielen Zeilen", "In schemafreien Dokumenten", "Als Knoten und Kanten", "Als Key-Value-Paare ohne Struktur"], e: "Relationale Datenbanken speichern Daten in Tabellen aus einer festen Anzahl Spalten und einer dynamischen Anzahl Zeilen (festes Schema)." },
  { s: 2, t: "Folien", f: "Wodurch sind Tabellen in einer relationalen Datenbank miteinander verbunden?", o: ["Durch Beziehungen über Fremd- und Primärschlüssel", "Durch Collections", "Durch Kanten", "Gar nicht"], e: "Die Tabellen sind logisch durch Beziehungen (Fremd- und Primärschlüssel) verbunden. Jede Tabelle repräsentiert eine Entität." },
  { s: 2, t: "Folien", f: "Was macht der Primärschlüssel einer Tabelle?", o: ["Er identifiziert einen Datensatz der Tabelle eindeutig", "Er verbindet zwei Collections", "Er legt die Sortierung fest", "Er zählt die Zeilen"], e: "Der Primärschlüssel identifiziert einen Datensatz der Tabelle eindeutig." },
  { s: 1, t: "Folien", f: "Was entspricht in einer dokumentorientierten DB einer Tabelle der relationalen DB?", o: ["Collection", "Document", "Datenbank", "Feld"], e: "Gegenüberstellung: Datenbank ↔ Datenbank, Tabellen ↔ Collections, Datensätze ↔ Documents." },
  { s: 1, t: "Folien", f: "Was entspricht in einer dokumentorientierten DB einem Datensatz der relationalen DB?", o: ["Document", "Collection", "Datenbank", "Index"], e: "Ein Datensatz (eine Zeile) entspricht einem Document." },
  { s: 1, t: "Folien", f: "Wie unterscheiden sich relationale und dokumentorientierte DB beim Schema?", o: ["Relational: festes Schema · dokumentorientiert: schemalos", "Beide haben ein festes Schema", "Beide sind schemalos", "Relational: schemalos · dokumentorientiert: festes Schema"], e: "Laut Gegenüberstellung hat die relationale DB ein festes Schema, die dokumentorientierte ist schemalos." },
  { s: 2, t: "Folien", f: "Wie groß darf ein einzelnes Dokument in MongoDB höchstens sein?", o: ["16 MiB", "16 KiB", "100 MiB", "Unbegrenzt"], e: "Beschränkung von MongoDB: Dokumentgröße höchstens 16 MiB." },
  { s: 2, t: "Folien", f: "Wie tief dürfen Dokumente in MongoDB höchstens verschachtelt sein?", o: ["100 Ebenen", "16 Ebenen", "32 Ebenen", "Unbegrenzt"], e: "Die maximale Verschachtelungstiefe beträgt 100." },
  { s: 3, t: "Folien", f: "Nach wie vielen Keys kann MongoDB höchstens gleichzeitig sortieren?", o: ["32", "16", "100", "Unbegrenzt"], e: "Die maximale Sortieranzahl für Keys ist 32." },
  { s: 2, t: "Folien", f: "Welche Aussage zu den Grenzen von MongoDB stimmt?", o: ["Dokumente je Collection und Collections je Datenbank sind nicht begrenzt", "Eine Collection darf höchstens 100 Dokumente haben", "Eine Datenbank darf höchstens 32 Collections haben", "Ein Dokument darf höchstens 16 Felder haben"], e: "Laut Folie ist die Anzahl der Dokumente je Kollektion und die Anzahl der Kollektionen je Datenbank nicht begrenzt." },

  // ---------- Datenbanken und Collections ----------
  { s: 1, t: "Datenbanken", f: "Mit welchem Befehl wechselst du in mongosh zur Datenbank schule?", o: ["use schule", "db.schule()", "open schule", "select schule"], e: "use schule wechselt zur Datenbank. Gibt es sie noch nicht, wird sie beim ersten Speichern angelegt." },
  { s: 1, t: "Datenbanken", f: "Welcher Befehl zeigt alle Datenbanken an?", o: ["show dbs", "show tables", "db.find()", "list databases()"], e: "show dbs listet alle Datenbanken. Leere Datenbanken erscheinen erst, wenn sie Daten enthalten." },
  { s: 1, t: "Datenbanken", f: "Welcher Befehl zeigt alle Collections der aktuellen Datenbank?", o: ["show collections", "show dbs", "db.collections.find()", "use collections"], e: "show collections listet die Collections der Datenbank, in der du gerade bist." },
  { s: 2, t: "Datenbanken", f: "Wann wird eine neue Datenbank nach use shop tatsächlich angelegt?", o: ["Sobald das erste Dokument gespeichert wird", "Sofort beim use-Befehl", "Erst nach einem Neustart", "Nur mit db.create()"], e: "use wechselt nur. Angelegt wird die Datenbank, wenn zum ersten Mal Daten hineingeschrieben werden." },
  { s: 2, t: "Datenbanken", f: "Wie legst du ausdrücklich eine leere Collection kunden an?", o: ["db.createCollection(\"kunden\")", "use kunden", "db.kunden.create()", "show kunden"], e: "db.createCollection(\"kunden\") legt die Collection an. Meist reicht aber schon ein insertOne, das legt sie automatisch an." },
  { s: 2, t: "Datenbanken", f: "Was macht db.kunden.drop()?", o: ["Löscht die ganze Collection kunden", "Löscht ein Dokument", "Leert nur das erste Feld", "Löscht die Datenbank"], e: "drop() entfernt die Collection mit allen Dokumenten. Die ganze Datenbank löscht db.dropDatabase()." },
  { s: 1, t: "Datenbanken", f: "Welcher Befehl fügt genau ein Dokument ein?", o: ["db.schueler.insertOne({ name: \"Ali\", alter: 19 })", "db.schueler.add({ name: \"Ali\" })", "INSERT INTO schueler VALUES (\"Ali\")", "db.schueler.updateOne({ name: \"Ali\" })"], e: "insertOne fügt ein Dokument ein, insertMany mehrere auf einmal (als Array)." },
  { s: 2, t: "Datenbanken", f: "Wie fügst du mehrere Dokumente auf einmal ein?", o: ["db.schueler.insertMany([{ name: \"Ali\" }, { name: \"Mia\" }])", "db.schueler.insertOne({ name: \"Ali\" }, { name: \"Mia\" })", "db.schueler.insertMany({ name: \"Ali\" }, { name: \"Mia\" })", "db.schueler.insert(\"Ali\", \"Mia\")"], e: "insertMany erwartet ein Array von Dokumenten, also eckige Klammern." },
  { s: 1, t: "Datenbanken", f: "Was passiert, wenn du beim Einfügen kein _id angibst?", o: ["MongoDB erzeugt automatisch eine eindeutige ObjectId", "Das Einfügen schlägt fehl", "_id wird auf 0 gesetzt", "Das Dokument bekommt keinen Schlüssel"], e: "Fehlt _id, erzeugt MongoDB automatisch eine ObjectId. So hat jedes Dokument einen eindeutigen Schlüssel." },
  { s: 2, t: "Datenbanken", f: "Die anderen Dokumente haben nur name und alter. Klappt dieser Befehl trotzdem?", c: ["db.schueler.insertOne({ name: \"Tom\", hobby: \"Fußball\" })"], o: ["Ja, MongoDB ist schemafrei", "Nein, das Feld alter fehlt", "Nein, hobby ist kein erlaubtes Feld", "Nur mit createCollection"], e: "Jedes Dokument darf einen anderen Aufbau haben. Ohne eigene Validierung prüft MongoDB das nicht." },
  { s: 1, t: "Datenbanken", f: "Was macht deleteOne({ name: \"Ali\" })?", o: ["Löscht das erste Dokument mit name Ali", "Löscht alle Dokumente mit name Ali", "Löscht das Feld name", "Löscht die Collection"], e: "deleteOne löscht höchstens ein passendes Dokument, deleteMany alle passenden." },
  { s: 2, t: "Datenbanken", f: "Was bewirkt db.schueler.deleteMany({})?", o: ["Löscht alle Dokumente, die Collection bleibt bestehen", "Löscht nichts, weil der Filter leer ist", "Löscht die Collection samt Indizes", "Löscht die Datenbank"], e: "Ein leerer Filter {} passt auf alle Dokumente. Die Collection selbst bleibt, anders als bei drop()." },

  // ---------- Abfragen ----------
  { s: 1, t: "Abfragen", f: "Wie liest du alle Dokumente der Collection schueler?", o: ["db.schueler.find()", "db.schueler.select()", "SELECT * FROM schueler", "db.find(schueler)"], e: "find() ohne Filter gibt alle Dokumente zurück." },
  { s: 1, t: "Abfragen", f: "Welche Abfrage findet alle Schüler mit klasse \"FI24\"?", o: ["db.schueler.find({ klasse: \"FI24\" })", "db.schueler.find(klasse = \"FI24\")", "db.schueler.find({ klasse == \"FI24\" })", "db.schueler.where(\"klasse\", \"FI24\")"], e: "Der Filter ist ein Dokument: { feld: wert } prüft auf Gleichheit." },
  { s: 1, t: "Abfragen", f: "Was gibt findOne() zurück?", o: ["Das erste passende Dokument", "Alle passenden Dokumente", "Die Anzahl der Treffer", "Immer das letzte Dokument"], e: "findOne liefert ein einzelnes Dokument (oder null), find alle Treffer." },
  { s: 1, t: "Abfragen", f: "Welche Abfrage findet alle, die älter als 18 sind?", o: ["db.schueler.find({ alter: { $gt: 18 } })", "db.schueler.find({ alter > 18 })", "db.schueler.find({ alter: { $lt: 18 } })", "db.schueler.find({ $gt: { alter: 18 } })"], e: "$gt heißt greater than (größer als). Der Operator steht im Feld: { alter: { $gt: 18 } }." },
  { s: 2, t: "Abfragen", f: "Was bedeutet $gte?", o: ["Größer oder gleich", "Größer als", "Kleiner oder gleich", "Ungleich"], e: "$gt >, $gte ≥, $lt <, $lte ≤, $ne ≠, $eq =." },
  { s: 2, t: "Abfragen", f: "Welche Abfrage findet alle mit alter von 18 bis 25 (beide eingeschlossen)?", o: ["db.schueler.find({ alter: { $gte: 18, $lte: 25 } })", "db.schueler.find({ alter: { $gt: 18, $lt: 25 } })", "db.schueler.find({ alter: 18 - 25 })", "db.schueler.find({ alter: { $in: [18, 25] } })"], e: "Mehrere Operatoren im selben Feld sind UND-verknüpft. $gte/$lte schließen die Grenzen ein. $in [18, 25] träfe nur genau 18 oder 25." },
  { s: 2, t: "Abfragen", f: "Welche Abfrage findet alle aus Gera ODER Jena?", o: ["db.kunden.find({ $or: [{ ort: \"Gera\" }, { ort: \"Jena\" }] })", "db.kunden.find({ ort: \"Gera\", ort: \"Jena\" })", "db.kunden.find({ ort: \"Gera\" or \"Jena\" })", "db.kunden.find({ $and: [{ ort: \"Gera\" }, { ort: \"Jena\" }] })"], e: "$or erwartet ein Array von Bedingungen. Kürzer geht es mit { ort: { $in: [\"Gera\", \"Jena\"] } }." },
  { s: 2, t: "Abfragen", f: "Was findet diese Abfrage?", c: ["db.kunden.find({ ort: \"Gera\", alter: { $lt: 30 } })"], o: ["Kunden aus Gera, die jünger als 30 sind", "Kunden aus Gera oder jünger als 30", "Kunden, die nicht aus Gera sind", "Nur den ersten Kunden aus Gera"], e: "Mehrere Felder im Filter sind automatisch UND-verknüpft." },
  { s: 2, t: "Abfragen", f: "Welcher Operator prüft, ob ein Wert in einer Liste vorkommt?", o: ["$in", "$or", "$exists", "$all"], e: "{ ort: { $in: [\"Gera\", \"Jena\"] } } trifft alle Dokumente, deren ort einer der Werte ist. $nin ist das Gegenteil." },
  { s: 2, t: "Abfragen", f: "Wie findest du alle Dokumente, die das Feld email überhaupt haben?", o: ["db.kunden.find({ email: { $exists: true } })", "db.kunden.find({ email: true })", "db.kunden.find({ email: { $ne: true } })", "db.kunden.find({ $has: \"email\" })"], e: "Weil MongoDB schemafrei ist, fehlen Felder manchmal. $exists prüft, ob ein Feld vorhanden ist." },
  { s: 1, t: "Abfragen", f: "Was bewirkt die Projektion { name: 1, _id: 0 }?", c: ["db.schueler.find({}, { name: 1, _id: 0 })"], o: ["Nur das Feld name wird angezeigt, ohne _id", "Nur Dokumente mit name 1 werden gefunden", "name wird gelöscht", "Es wird nach name sortiert"], e: "Das zweite Argument von find ist die Projektion: 1 zeigt ein Feld, 0 blendet es aus. _id wird sonst immer mit angezeigt." },
  { s: 1, t: "Abfragen", f: "Wie sortierst du nach alter absteigend?", o: ["db.schueler.find().sort({ alter: -1 })", "db.schueler.find().sort({ alter: 1 })", "db.schueler.find().order(\"alter DESC\")", "db.schueler.sort(alter, desc)"], e: "sort({ feld: 1 }) sortiert aufsteigend, -1 absteigend." },
  { s: 2, t: "Abfragen", f: "Was gibt dieser Befehl zurück?", c: ["db.schueler.find().sort({ punkte: -1 }).limit(3)"], o: ["Die drei Schüler mit den meisten Punkten", "Die drei Schüler mit den wenigsten Punkten", "Die ersten drei Schüler ohne Sortierung", "Alle Schüler außer den ersten drei"], e: "Erst absteigend sortieren, dann mit limit(3) die ersten drei nehmen: die Top 3." },
  { s: 2, t: "Abfragen", f: "Was macht skip(10) bei einer Abfrage?", o: ["Überspringt die ersten 10 Treffer", "Gibt nur 10 Treffer zurück", "Sortiert nach dem 10. Feld", "Löscht 10 Dokumente"], e: "skip überspringt Treffer, limit begrenzt die Anzahl. Zusammen nutzt man das zum Blättern." },
  { s: 1, t: "Abfragen", f: "Wie zählst du alle Schüler der Klasse FI24?", o: ["db.schueler.countDocuments({ klasse: \"FI24\" })", "db.schueler.find({ klasse: \"FI24\" }).sum()", "db.schueler.length(\"FI24\")", "COUNT(klasse = \"FI24\")"], e: "countDocuments(filter) gibt die Anzahl der passenden Dokumente zurück." },
  { s: 3, t: "Abfragen", f: "Wie fragst du ein Feld in einem eingebetteten Dokument ab, z. B. adresse.ort?", c: ["{ name: \"Mia\", adresse: { ort: \"Gera\", plz: \"07545\" } }"], o: ["db.kunden.find({ \"adresse.ort\": \"Gera\" })", "db.kunden.find({ adresse.ort: \"Gera\" })", "db.kunden.find({ adresse: \"Gera\" })", "db.kunden.find({ ort: \"Gera\" })"], e: "Felder in eingebetteten Dokumenten erreicht man mit der Punkt-Schreibweise. Der Feldname muss dann in Anführungszeichen stehen." },
  { s: 3, t: "Abfragen", f: "Welche Dokumente findet diese Abfrage?", c: ["db.schueler.find({ faecher: \"Mathe\" })", "", "// Beispiel-Dokument:", "{ name: \"Ali\", faecher: [\"Deutsch\", \"Mathe\"] }"], o: ["Alle, deren Array faecher den Wert \"Mathe\" enthält", "Nur Dokumente, bei denen faecher genau \"Mathe\" ist", "Keine, weil faecher ein Array ist", "Alle, die nicht Mathe haben"], e: "Bei Arrays prüft ein einfacher Vergleich, ob der Wert im Array vorkommt." },
  { s: 3, t: "Abfragen", f: "Welche Abfrage findet Namen, die mit „M“ beginnen?", o: ["db.schueler.find({ name: /^M/ })", "db.schueler.find({ name: \"M*\" })", "db.schueler.find({ name: { $like: \"M%\" } })", "db.schueler.find({ name: { $gt: \"M\" } })"], e: "MongoDB nutzt reguläre Ausdrücke: /^M/ heißt „beginnt mit M“. Ein LIKE wie in SQL gibt es nicht." },
  { s: 3, t: "Abfragen", f: "Was entspricht SELECT name FROM kunden WHERE ort = 'Gera' in MongoDB?", o: ["db.kunden.find({ ort: \"Gera\" }, { name: 1 })", "db.kunden.find({ name: 1 }, { ort: \"Gera\" })", "db.kunden.find({ name: \"Gera\" })", "db.kunden.select(\"name\").where(\"ort\", \"Gera\")"], e: "Erstes Argument = Filter (WHERE), zweites = Projektion (die Spalten aus SELECT)." },

  // ---------- Updates ----------
  { s: 1, t: "Updates", f: "Welcher Befehl ändert bei Ali das alter auf 20?", o: ["db.schueler.updateOne({ name: \"Ali\" }, { $set: { alter: 20 } })", "db.schueler.updateOne({ name: \"Ali\", alter: 20 })", "db.schueler.update({ alter: 20 })", "UPDATE schueler SET alter = 20"], e: "updateOne(filter, änderung): erst welches Dokument, dann mit $set, welche Felder neu gesetzt werden." },
  { s: 1, t: "Updates", f: "Was macht der Operator $set?", o: ["Setzt ein Feld auf einen Wert und legt es an, falls es fehlt", "Löscht ein Feld", "Erhöht eine Zahl", "Fügt ein Dokument ein"], e: "$set setzt Feldwerte. Gibt es das Feld noch nicht, wird es angelegt." },
  { s: 1, t: "Updates", f: "Was ist der Unterschied zwischen updateOne und updateMany?", o: ["updateOne ändert das erste passende Dokument, updateMany alle passenden", "updateOne ist schneller, sonst gleich", "updateMany ändert immer die ganze Collection", "Es gibt keinen Unterschied"], e: "updateOne ändert höchstens ein Dokument, updateMany alle, auf die der Filter passt." },
  { s: 2, t: "Updates", f: "Wie erhöhst du bei allen Schülern der FI24 die punkte um 5?", o: ["db.schueler.updateMany({ klasse: \"FI24\" }, { $inc: { punkte: 5 } })", "db.schueler.updateMany({ klasse: \"FI24\" }, { $set: { punkte: +5 } })", "db.schueler.updateOne({ klasse: \"FI24\" }, { $inc: { punkte: 5 } })", "db.schueler.updateMany({ klasse: \"FI24\" }, { punkte: punkte + 5 })"], e: "$inc erhöht (oder mit negativer Zahl verringert) einen Zahlenwert. updateMany, weil alle der Klasse gemeint sind." },
  { s: 2, t: "Updates", f: "Wie entfernst du das Feld telefon aus einem Dokument?", o: ["db.kunden.updateOne({ name: \"Mia\" }, { $unset: { telefon: \"\" } })", "db.kunden.deleteOne({ telefon: 1 })", "db.kunden.updateOne({ name: \"Mia\" }, { $set: { telefon: null } })", "db.kunden.drop(\"telefon\")"], e: "$unset entfernt das Feld ganz. $set mit null lässt das Feld bestehen, nur mit dem Wert null." },
  { s: 2, t: "Updates", f: "Was steht danach im Dokument?", c: ["// vorher: { name: \"Ali\", punkte: 10 }", "db.schueler.updateOne({ name: \"Ali\" }, { $inc: { punkte: -3 } })"], o: ["{ name: \"Ali\", punkte: 7 }", "{ name: \"Ali\", punkte: -3 }", "{ name: \"Ali\", punkte: 13 }", "{ name: \"Ali\" }"], e: "$inc mit einer negativen Zahl verringert den Wert: 10 − 3 = 7." },
  { s: 2, t: "Updates", f: "Wie hängst du „Sport“ an das Array faecher an?", o: ["db.schueler.updateOne({ name: \"Ali\" }, { $push: { faecher: \"Sport\" } })", "db.schueler.updateOne({ name: \"Ali\" }, { $set: { faecher: \"Sport\" } })", "db.schueler.updateOne({ name: \"Ali\" }, { $inc: { faecher: \"Sport\" } })", "db.schueler.insertOne({ faecher: \"Sport\" })"], e: "$push hängt einen Wert an ein Array an. $set würde das ganze Array durch den Text ersetzen." },
  { s: 3, t: "Updates", f: "Was macht $pull?", o: ["Entfernt passende Werte aus einem Array", "Hängt einen Wert an ein Array an", "Löscht das ganze Dokument", "Liest ein Feld aus"], e: "$pull: { faecher: \"Sport\" } nimmt „Sport“ aus dem Array. $addToSet hängt nur an, wenn der Wert noch fehlt." },
  { s: 3, t: "Updates", f: "Was bewirkt die Option upsert: true?", c: ["db.kunden.updateOne(", "  { name: \"Ben\" },", "  { $set: { ort: \"Jena\" } },", "  { upsert: true }", ")"], o: ["Gibt es Ben nicht, wird ein neues Dokument angelegt", "Es werden alle Kunden geändert", "Das Update wird rückgängig gemacht", "Das Feld ort wird gelöscht"], e: "upsert = update + insert: Trifft der Filter nichts, legt MongoDB ein neues Dokument aus Filter und Änderung an." },
  { s: 3, t: "Updates", f: "Was ist der Unterschied zwischen replaceOne und updateOne mit $set?", o: ["replaceOne ersetzt das ganze Dokument, $set ändert nur einzelne Felder", "Es gibt keinen Unterschied", "replaceOne ändert mehrere Dokumente", "$set ersetzt das ganze Dokument"], e: "replaceOne tauscht den Inhalt komplett aus (bis auf _id). Felder, die nicht im neuen Dokument stehen, sind danach weg." },
  { s: 2, t: "Updates", f: "Was ändert dieser Befehl?", c: ["db.schueler.updateMany({}, { $set: { schuljahr: 3 } })"], o: ["Er setzt bei allen Dokumenten schuljahr auf 3", "Er ändert nichts, weil der Filter leer ist", "Er ändert nur das erste Dokument", "Er legt ein neues Dokument an"], e: "Ein leerer Filter {} passt auf alle Dokumente, updateMany ändert also alle." },
  { s: 3, t: "Updates", f: "Wie änderst du den Ort im eingebetteten Dokument adresse?", o: ["db.kunden.updateOne({ name: \"Mia\" }, { $set: { \"adresse.ort\": \"Jena\" } })", "db.kunden.updateOne({ name: \"Mia\" }, { $set: { adresse: \"Jena\" } })", "db.kunden.updateOne({ name: \"Mia\" }, { $set: { ort: \"Jena\" } })", "db.kunden.updateOne({ name: \"Mia\" }, { adresse.ort: \"Jena\" })"], e: "Mit der Punkt-Schreibweise in Anführungszeichen änderst du nur das eine Feld. $set: { adresse: \"Jena\" } würde das ganze Unterdokument überschreiben." },
  { s: 3, t: "Updates", f: "Was steht nach diesem Befehl im Dokument?", c: ["// vorher: { name: \"Ali\", alter: 19, klasse: \"FI24\" }", "db.schueler.replaceOne({ name: \"Ali\" }, { name: \"Ali\", alter: 20 })"], o: ["{ _id: …, name: \"Ali\", alter: 20 }", "{ _id: …, name: \"Ali\", alter: 20, klasse: \"FI24\" }", "{ _id: …, alter: 20 }", "Zwei Dokumente namens Ali"], e: "replaceOne ersetzt alles außer _id. Das Feld klasse ist danach weg." },
];

const STUFEN = { leicht: { bis: 1, punkte: 10 }, mittel: { bis: 2, punkte: 15 }, schwer: { bis: 3, punkte: 20 } };

const mische = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Themen zum gezielten Üben
export const THEMEN = [
  { id: "lk", name: "LK-Übung", t: ["LK"] },
  { id: "folien", name: "Inhalt der Folien", t: ["Folien"] },
  { id: "datenbanken", name: "Datenbanken und Collections", t: ["Datenbanken"] },
  { id: "abfragen", name: "Abfragen", t: ["Abfragen"] },
  { id: "updates", name: "Updates", t: ["Updates"] },
];


export function start({ dom, stufe, status, nachricht, ergebnis }) {
  const S = STUFEN[stufe] || STUFEN.mittel;
  const alle = FRAGEN.filter((f) => f.s <= S.bis);
  let pool = alle;
  let stapel = [];
  const themen = THEMEN.map((t) => ({ id: t.id, name: t.name, anzahl: alle.filter((f) => t.t.includes(f.t)).length })).filter((t) => t.anzahl > 0);
  return quizSpiel({
    ohneZeit: stufe === "leicht",
    dom,
    status,
    nachricht,
    ergebnis,
    titel: "MongoDB",
    intro: `${alle.length} Fragen zur LK MongoDB: Inhalt der Folien (Datenbanksysteme, Dokumente und Collections, Grenzen von MongoDB), Abfragen mit find, Updates und Befehle für Datenbanken und Collections. ${stufe === "leicht" ? "Nach jeder Antwort gibt es eine Erklärung, und am Ende kannst du deine Fehler wiederholen." : "Bei einem Fehler hält die Zeit an, bis du auf „Weiter“ tippst."}`,
    sekunden: 120,
    weiterKnopf: true,
    punkteJe: S.punkte,
    // jede Frage einmal pro Runde; sind alle durch, endet die Runde
    anzahl: () => pool.length,
    themen,
    thema(id) {
      const t = THEMEN.find((x) => x.id === id);
      pool = t ? alle.filter((f) => t.t.includes(f.t)) : alle;
    },
    neueRunde() {
      stapel = mische([...pool]);
    },
    naechste() {
      if (!stapel.length) return null;
      const f = stapel.pop();
      // Richtig/Falsch-Aussagen (wie in der LK): feste Reihenfolge, zwei Knöpfe
      if (f.rf !== undefined) {
        return {
          frage: `<span class="quiz-label">${esc(f.t)}</span><span class="quiz-text">${esc(f.f)}</span><span class="quiz-text"><b>„${esc(f.a)}“</b></span>`,
          optionen: ["Richtig", "Falsch"],
          richtigIndex: f.rf ? 0 : 1,
          loesung: f.rf ? "Richtig" : "Falsch",
          erklaerung: esc(f.e),
        };
      }
      const reihenfolge = mische(f.o.map((_, i) => i));
      return {
        frage: `<span class="quiz-label">${esc(f.t)}</span><span class="quiz-text">${esc(f.f)}</span>${f.c ? code(f.c) : ""}`,
        optionen: reihenfolge.map((i) => f.o[i]),
        richtigIndex: reihenfolge.indexOf(0),
        loesung: f.o[0],
        erklaerung: esc(f.e),
      };
    },
  });
}
