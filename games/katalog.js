// Alle Spiele an einer Stelle. Spieleseite und Hub bauen ihre Karten daraus.
// wertung: "siege" (zählt Siege), "punkte" (Highscore), "zeit" (schnellste Zeit, weniger ist besser)
// stufen: false → keine Schwierigkeitsgrade (Highscore ohne Stufe)

export const KATEGORIEN = [
  { id: "lernen", name: "Lernen", text: "Prüfungsstoff für Fachinformatiker. Unter „So geht's“ steht erst alles zum Nachlesen, dann wird gespielt." },
  { id: "klassiker", name: "Klassiker", text: "Gegen den Computer oder auf Highscore" },
  { id: "casino", name: "Casino", text: "Mit Hotte-Dollar zocken und im Preis-Shop eintauschen. Reines Spielgeld: nicht kaufbar und nicht in echtes Geld tauschbar. Dein Guthaben und deine Preise bleiben in diesem Browser gespeichert." },
];

export const KATALOG = [
  { id: "pong", kat: "klassiker", name: "Ping-Pong", kurz: "Schläger gegen Schläger, bis 7", text: "Der Klassiker: Schläger gegen Schläger. Wer zuerst 7 Punkte hat, gewinnt. Gegen den Computer oder zu zweit an einem Gerät.", tasten: "Maus, Finger, W/S oder ↑/↓ · zu zweit: W/S gegen ↑/↓", wertung: "siege" },
  { id: "schach", kat: "klassiker", name: "Schach", kurz: "Du spielst Weiß gegen den Computer", text: "Du spielst Weiß gegen den Computer. Rochade, en passant und Umwandlung inklusive. Neu: Stufe „Lernen“ mit 10 Eröffnungen, Erklärungen und Tipps.", tasten: "Figur ziehen oder antippen · Premove · ← → nachspielen", wertung: "siege",
    // grobe Schätzung der Spielstärke je Stufe (nicht gegen gewertete Spieler gemessen)
    lernStufe: true,
    stufenInfo: { lernen: "Eröffnungen", leicht: "ca. 400 Elo", mittel: "ca. 900 Elo", schwer: "ca. 1400 Elo" } },
  { id: "bits", kat: "klassiker", name: "Bits & Bugs", kurz: "Bits sammeln, Bugs ausweichen", text: "Sammle als Pixel-Computer alle Bits ein. Mit dem Debugger jagst du die Bugs.", tasten: "Pfeiltasten, WASD oder Wischen", wertung: "punkte" },
  { id: "snake", kat: "klassiker", name: "Snake", kurz: "Bits fressen, länger werden", text: "Friss Bits und werde länger. Nicht in dich selbst beißen. Drei Designs: klassisch, Fiebertraum mit Pudding-Schlange oder Zombie-Apokalypse, in der die Schlange Menschen jagt. Seltene Power-ups: Zeitlupe, Geist (kurz durch dich selbst) und auf Mittel/Schwer das Portal (kurz durch die Wände).", tasten: "Pfeiltasten, WASD oder Wischen", wertung: "punkte" },
  { id: "minen", kat: "klassiker", name: "Bug-Sucher", kurz: "Alle Felder ohne Bug aufdecken", text: "Decke alle Felder auf, unter denen kein Bug steckt. Die Zahlen verraten, wie viele Bugs angrenzen.", tasten: "Tippen: aufdecken · Rechtsklick/lange drücken: Flagge", wertung: "zeit" },
  { id: "z2048", kat: "klassiker", name: "2048", kurz: "Zweierpotenzen zusammenschieben", text: "Schiebe gleiche Zahlen zusammen, bis du 2048 erreichst. Zweierpotenzen, wie im Speicher.", tasten: "Pfeiltasten, WASD oder Wischen", wertung: "punkte" },
  { id: "vier", kat: "klassiker", name: "Vier in einer Reihe", kurz: "Vier Steine in eine Reihe bringen", text: "Lass deine Steine fallen und bring vier in eine Reihe, waagerecht, senkrecht oder diagonal. Gegen den Computer oder zu zweit an einem Gerät.", tasten: "Spalte antippen · Tastatur: ← → und Enter", wertung: "siege" },
  { id: "skate", kat: "klassiker", name: "Stick-Skater", kurz: "6 Welten, 30 Level, Tricks und Grinds", text: "Ein Strichmännchen im Pop-Art-Comic skatet durch sechs Welten: Tricks in der Luft, Grinds mit Balance, Combos, die sich multiplizieren. Sterne-Aufgaben, Endlos-Modus, Kostüme, Boards und Erfolge.", tasten: "Leertaste / Tippen: Ollie (kurz = klein, halten = hoch) · in der Luft ↑ ↓ ← → oder wischen: Tricks, zwei Pfeile = Kombi-Trick (12 Tricks) · Grind: ← → Balance · → anschieben, ← bremsen · Esc: Pause", wertung: "punkte",
    // Fortschritt über Level und Sterne statt Schwierigkeitsgrade
    stufen: false },
  { id: "schlagzeug", kat: "klassiker", name: "Schlagzeug", kurz: "Trommeln mit der Tastatur spielen", text: "Ein ganzes Schlagzeug mit vier Kits: zwei echte Akustik-Aufnahmen, Elektro und 8-Bit. Tasten frei belegbar. Frei spielen mit Metronom oder in der Rhythmus-Challenge die Noten im Takt treffen.", tasten: "Q Crash · A/W Hi-Hat · S Snare · D F G Toms · R Ride · Leertaste Bass (änderbar) · antippen geht auch", wertung: "punkte",
    // nur spielen: keine Schwierigkeitsgrade; der Highscore gilt für die Rhythmus-Challenge
    stufen: false },
  { id: "mauer", kat: "klassiker", name: "Mauerbrecher", kurz: "Mit dem Ball die Mauer abräumen", text: "Halte den Ball im Spiel und räume mit ihm die Mauer ab. Jede Mauer wird schneller.", tasten: "Maus, Finger oder ←/→ · Leertaste: Start", wertung: "punkte" },
  { id: "bloecke", kat: "klassiker", name: "Block-Stapler", kurz: "Fallende Steine zu vollen Reihen", text: "Fallende Steine drehen und so stapeln, dass volle Reihen entstehen. Vier Reihen auf einmal geben die meisten Punkte. Mit Vorschau, Halten und Geisterstein.", tasten: "← → schieben · ↑ drehen · Leertaste fallen lassen · C halten · Handy: tippen, wischen", wertung: "punkte",
    stufenInfo: { leicht: "Start Level 1", mittel: "Start Level 4", schwer: "Start Level 8" } },
  { id: "flatter", kat: "klassiker", name: "Flatter-PC", kurz: "Durch die Serverschränke fliegen", text: "Ein kleiner Pixel-Computer flattert durch die Lücken zwischen Serverschränken. Alle 10 Schränke beginnt ein neuer Abschnitt, schneller und enger. Ein Knopf, gut fürs Handy.", tasten: "Leertaste, Klick oder Tippen", wertung: "punkte",
    // ein Modus, wird von Abschnitt zu Abschnitt schwerer
    stufen: false },
  { id: "billard", kat: "klassiker", name: "Billard", kurz: "8-Ball gegen den Computer", text: "8-Ball am Pooltisch: Erst eine Gruppe versenken, Volle oder Halbe, dann die 8. Mit Ziellinie, Ball in der Hand nach Fouls und einem Computer, der vorausrechnet. Gegen den Computer oder zu zweit an einem Gerät.", tasten: "Zeigen oder antippen zum Zielen · gedrückt halten, zurückziehen, loslassen · ← → ↑ ↓ und Leertaste", wertung: "siege",
    stufenInfo: { leicht: "zielt oft daneben", mittel: "trifft meistens", schwer: "trifft fast alles" } },
  { id: "bubble", kat: "klassiker", name: "Bubble Shooter", kurz: "Drei gleiche Farben bringen sie zum Platzen", text: "Schieß Blasen ins Feld: Ab drei gleichen Farben platzen sie, und was dann nicht mehr oben hängt, fällt herunter und bringt Extrapunkte. Nach ein paar Fehlschüssen rückt eine neue Reihe nach. Ein geräumtes Feld gibt Bonus und das nächste Feld.", tasten: "Zielen mit Maus oder Finger · Klick oder loslassen: schießen · X: tauschen", wertung: "punkte",
    stufenInfo: { leicht: "4 Farben · lange Ziellinie", mittel: "5 Farben", schwer: "6 Farben · kurze Ziellinie" } },
  { id: "invasion", kat: "klassiker", name: "Bug-Invasion", kurz: "Bugs mit dem Debugger abschießen", text: "Bugs rücken in Reihen an und werden schneller, je weniger übrig sind. Schieß sie mit dem Debugger ab, die Firewalls schützen dich eine Weile.", tasten: "← → bewegen · Leertaste schießen · Handy: Finger aufs Feld", wertung: "punkte" },
  { id: "sudoku", kat: "klassiker", name: "Sudoku", kurz: "Jede Zahl einmal pro Zeile, Spalte, Block", text: "Immer ein neues Sudoku mit genau einer Lösung. Leicht mit 40, Mittel mit 32, Schwer mit 26 vorgegebenen Zahlen. Jede falsche Zahl kostet ein Leben: Leicht 5, Mittel 4, Schwer 3. Notizen helfen beim Knobeln.", tasten: "Feld antippen, Zahl wählen · Pfeile, 1–9, N für Notizen", wertung: "zeit",
    stufenInfo: { leicht: "40 Vorgaben · 5 Leben", mittel: "32 Vorgaben · 4 Leben", schwer: "26 Vorgaben · 3 Leben" } },
  { id: "wuerfel", kat: "klassiker", name: "Pop-Würfel", kurz: "3D-Zauberwürfel 3×3 bis 5×5", text: "Ein Zauberwürfel in 3D: Leicht ist der klassische 3×3, Mittel der 4×4, Schwer der 5×5. Wähle den Skin: Klassisch wie ein echter Würfel oder Sketch im Pop-Art-Comic-Look mit Tuschekonturen, TWIST! und BOOM!. Mischen, dann auf Zeit lösen.", tasten: "Ziehen: Würfel frei drehen oder Ebene drehen · R L U D F B (Shift = gegenläufig) · X Y Z: Würfel kippen", wertung: "zeit",
    stufenInfo: { leicht: "3×3", mittel: "4×4", schwer: "5×5" } },
  { id: "spielwuerfel", kat: "klassiker", name: "Spielwürfel", kurz: "Würfeln im Klassenzimmer", text: "Ein echter Würfel rollt über deinen Schultisch, hinten Tafel und Klassenzimmer. Gerendert in Blender mit echter Physik. Jede Zahl ist gleich wahrscheinlich, die letzten zehn Würfe stehen unten.", tasten: "Antippen, Leertaste oder Enter", wertung: "punkte",
    // nur würfeln: keine Stufen, keine Ergebnisse
    stufen: false, ohneWertung: true, knopf: "Würfeln" },
  { id: "ttt", kat: "klassiker", name: "Tic-Tac-Toe", kurz: "Drei in einer Reihe gegen den Computer", text: "Drei Zeichen in eine Reihe. Wer anfängt, wechselt jede Runde. Auf Schwer rechnet der Computer jeden Zug durch und ist nicht zu schlagen. Oder zu zweit an einem Gerät.", tasten: "Feld antippen oder Ziffern 1–9", wertung: "siege",
    stufenInfo: { leicht: "macht Fehler", mittel: "blockt immer", schwer: "unschlagbar" } },
  { id: "pfand", kat: "klassiker", name: "Pfand-Wurf", kurz: "Flaschen in die Pfandkiste werfen", text: "Wirf PET-Flaschen, Glasflaschen und Dosen mit einem Wisch in die Pfandkiste. Der Ventilator macht Wind: leichte Flaschen treibt er weit ab, schweres Glas kaum. Alle 3 Treffer rückt die Kiste weiter weg. Gezählt wird das gesammelte Pfand.", tasten: "Nach oben wischen · ← → zielen, Leertaste halten", wertung: "punkte", einheit: "cent",
    stufenInfo: { leicht: "wenig Wind", mittel: "mehr Wind", schwer: "Sturm, Kiste wandert" } },
  { id: "ente", kat: "klassiker", name: "Enten-Weitschlag", kurz: "Die Debug-Ente so weit wie möglich schlagen", text: "Die Quietscheente fällt vom Regal, du haust sie im richtigen Moment mit der Tastatur weg. Je besser das Timing, desto weiter fliegt sie. Unterwegs warten Bürostühle zum Abprallen und Kaffeepfützen zum Abbremsen. 5 Versuche, der weiteste zählt.", tasten: "Klick, Tippen oder Leertaste im richtigen Moment", wertung: "punkte", einheit: "dm",
    stufen: false, bestText: "weitester Schlag" },
  { id: "binaer", kat: "lernen", name: "Binär-Blitz", kurz: "Binär, Dezimal und Hex umrechnen", text: "Rechne Zahlen zwischen Binär, Dezimal und Hexadezimal um, so viele wie möglich in 60 Sekunden.", tasten: "Tastatur oder Ziffernfeld · Enter: prüfen", wertung: "punkte" },
  { id: "subnetz", kat: "lernen", name: "Subnetz-Sprint", kurz: "Netz, Broadcast, Hosts berechnen", text: "IP-Adresse mit CIDR: Netzadresse, Broadcast, Maske oder Hostanzahl berechnen. 90 Sekunden.", tasten: "Tastatur oder Ziffernfeld · Enter: prüfen", wertung: "punkte" },
  { id: "befehle", kat: "lernen", name: "Befehl gesucht", kurz: "Welcher Befehl, unter welchem System?", text: "Aufgabe und System stehen da, den Befehl tippst du selbst: Linux, Windows, Git oder Docker. Ein Hinweis hilft, kostet aber Punkte. 90 Sekunden.", tasten: "Tastatur · Enter: prüfen", wertung: "punkte" },
  { id: "ports", kat: "lernen", name: "Port-Quiz", kurz: "Welcher Dienst, welcher Port?", text: "Welcher Dienst läuft auf welchem Port? Wähle die richtige Antwort, bevor die Zeit abläuft.", tasten: "Antippen oder Tasten 1–4", wertung: "punkte" },
  { id: "csharp", kat: "lernen", name: "C#-Code", kurz: "Was gibt der Code aus? Was fehlt?", text: "C#-Grundlagen als Quiz: Datentypen, Variablen, Konstruktoren, static, Properties mit get; set; und mehr. Oft steht ein Stück Code dabei. 120 Sekunden.", tasten: "Antippen oder Tasten 1–4", wertung: "punkte" },
  { id: "mongodb", kat: "lernen", name: "MongoDB", kurz: "Folien, Abfragen, Updates", text: "Quiz zur LK MongoDB: Datenbanksysteme aus den Folien, Collections und Dokumente, Abfragen mit find und Operatoren wie $gt, Updates mit $set, $inc und $push. Oft steht ein Befehl dabei. 120 Sekunden.", tasten: "Antippen oder Tasten 1–4", wertung: "punkte" },
  { id: "osi", kat: "lernen", name: "OSI-Sortierer", kurz: "Protokolle und Geräte einsortieren", text: "HTTP, TCP, Switch, Router und viele mehr: Zieh jeden Begriff auf die richtige Schicht des OSI-Modells. 90 Sekunden.", tasten: "Karte ziehen, Schicht antippen oder Tasten 1–7", wertung: "punkte" },
  { id: "sql", kat: "lernen", name: "SQL-Sprint", kurz: "Abfrage schreiben, Seite prüft", text: "Eine kleine Datenbank mit Kunden, Bestellungen und Mitarbeitern. Du schreibst die SELECT-Abfrage, die Seite führt sie aus und vergleicht das Ergebnis. 6 Aufgaben pro Runde.", tasten: "Tastatur · Strg+Enter: ausführen", wertung: "punkte" },
  { id: "gatter", kat: "lernen", name: "Logikgatter-Puzzle", kurz: "AND, OR, XOR, NOT richtig setzen", text: "Setz die passenden Gatter in die Schaltung, bis am Ausgang für jede Eingabe das Richtige herauskommt. Die Wahrheitstabelle zeigt live, was noch fehlt. 120 Sekunden.", tasten: "Gatter antippen zum Wechseln", wertung: "punkte" },
  { id: "memory", kat: "lernen", name: "Fachbegriff-Memory", kurz: "Begriff und Erklärung finden", text: "Deck Begriffspaare auf: „RAID 1“ gehört zu „Spiegelung“, „DHCP“ zu „IP automatisch vergeben“. Je schneller, desto besser.", tasten: "Karten antippen", wertung: "zeit" },
  { id: "automat", kat: "casino", name: "Spielautomat", kurz: "3 Walzen, eine Gewinnlinie", text: "Der Hotte-O-Mat: drei Walzen mit Bugs, Kaffee, Disketten, Servern, Hotte-Flammen und der Sieben. Drei Siebenen zahlen das 250-Fache.", tasten: "Drehen antippen oder Leertaste", wertung: "punkte",
    stufen: false, bestText: "größter Gewinn" },
  { id: "gluecksrad", kat: "casino", name: "Glücksrad", kurz: "Drehen bis zu 10×", text: "Einmal drehen: 20 Felder von der Niete bis zum 10-fachen Einsatz. Wo der Zeiger stehen bleibt, wird ausgezahlt.", tasten: "Drehen antippen oder Leertaste", wertung: "punkte",
    stufen: false, bestText: "größter Gewinn" },
  { id: "blackjack", kat: "casino", name: "Blackjack", kurz: "Gegen die Bank auf 21", text: "Näher an 21 als die Bank, ohne drüber zu kommen. Blackjack zahlt 3:2, Verdoppeln auf die ersten zwei Karten.", tasten: "Antippen · H Karte · S Halten · D Verdoppeln", wertung: "punkte",
    stufen: false, bestText: "größter Gewinn" },
  { id: "roulette", kat: "casino", name: "Roulette", kurz: "Rot, Schwarz oder volle Zahl", text: "Europäisches Roulette mit einer Null. Chips auf Zahlen, Farben, Gerade/Ungerade, Hälften oder Dutzende setzen, dann rollt die Kugel.", tasten: "Felder antippen · Drehen", wertung: "punkte",
    stufen: false, bestText: "größter Gewinn" },
  { id: "casino-shop", kat: "casino", name: "Preis-Shop", kurz: "Hotte-Dollar eintauschen", text: "Tausch deine Hotte-Dollar gegen Snake-Skins, Block-Stapler-Farben, Ping-Pong-Bälle mit Leuchtspur und Abzeichen für die Klassen-Bestenliste.", tasten: "Antippen", wertung: "punkte",
    // kein Spiel: keine Stufen, keine Ergebnisse
    stufen: false, ohneWertung: true, knopf: "Öffnen" },
];

export const NACH_ID = Object.fromEntries(KATALOG.map((s) => [s.id, s]));
