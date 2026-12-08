// C#-Code: kleine Code-Stücke lesen und verstehen. Was gibt der Code aus, welche Zeile ist richtig,
// was bedeutet static, wie schreibt man eine Property? Passend zur LK (Konstruktor, static, get; set;,
// Unterprogramme, Überladung, Standardparameter; Merksätze: Rückgabewert gehört nicht zur Signatur,
// return gibt einen Wert zurück und beendet die Methode).
import { quizSpiel, esc } from "./quiz-ui.js";

export const DOM = true;
export const HILFE = "Antwort antippen oder Taste 1–4 · Leicht: ohne Zeit, Erklärung nach jeder Frage, am Ende Fehler wiederholen, Thema wählbar · Mittel/Schwer: 120 Sekunden, bei Fehlern hält die Zeit an, mit „Weiter“ oder Enter geht's weiter";

const code = (zeilen) => `<pre class="quiz-code">${esc(zeilen.join("\n"))}</pre>`;
// { s: Stufe 1–3, t: Thema, f: Frage, c: Code (Zeilen), o: Optionen (erste = richtig), e: Erklärung }
export const FRAGEN = [
  // ---------- Klassen und Konstruktor ----------
  { s: 1, t: "Konstruktor", f: "Wie ruft man den Konstruktor dieser Klasse richtig auf?", c: ["class Auto", "{", "    public Auto(string marke) { }", "}"], o: ["Auto a = new Auto(\"VW\");", "Auto a = Auto(\"VW\");", "Auto a = new Auto;", "Auto a = Auto.new(\"VW\");"], e: "Objekte entstehen mit new, danach Klassenname und die Parameter des Konstruktors." },
  { s: 2, t: "Konstruktor", f: "Was gibt der Code aus?", c: ["class Hund", "{", "    public string Name;", "    public Hund(string name) { Name = name; }", "}", "", "Hund h = new Hund(\"Bello\");", "Console.WriteLine(h.Name);"], o: ["Bello", "Name", "null", "Fehler"], e: "Der Konstruktor speichert den Parameter im Feld Name." },
  { s: 2, t: "Konstruktor", f: "Was passiert hier?", c: ["class Punkt", "{", "    public Punkt(int x, int y) { }", "}", "", "Punkt p = new Punkt();"], o: ["Kompilierfehler: Es gibt keinen Konstruktor ohne Parameter", "p ist (0, 0)", "p ist null", "Laufzeitfehler"], e: "Sobald man einen eigenen Konstruktor schreibt, gibt es keinen automatischen leeren Konstruktor mehr." },
  { s: 2, t: "Konstruktor", f: "Wozu dient this in diesem Konstruktor?", c: ["public Person(string name)", "{", "    this.name = name;", "}"], o: ["Es meint das Feld des Objekts, nicht den Parameter", "Es ruft einen anderen Konstruktor auf", "Es macht das Feld statisch", "Es ist hier ein Fehler"], e: "this.name ist das Feld, name allein ist der gleichnamige Parameter." },
  { s: 3, t: "Konstruktor", f: "Welche Aussage zur Konstruktorverkettung mit base(…) stimmt?", c: ["class Tier { public Tier(string n) { } }", "class Katze : Tier", "{", "    public Katze() : base(\"Mimi\") { }", "}"], o: ["base(\"Mimi\") ruft den Konstruktor der Basisklasse Tier auf", "base erzeugt ein zweites Objekt", "base ist nur bei static erlaubt", "Ohne base läuft kein Konstruktor"], e: "Mit : base(…) gibt die abgeleitete Klasse Werte an den Konstruktor der Basisklasse weiter." },

  // ---------- static und Klassenvariablen ----------
  { s: 1, t: "static", f: "Was ist eine Klassenvariable (static-Feld)?", o: ["Eine Variable, die sich alle Objekte der Klasse teilen", "Eine Variable, die jedes Objekt einzeln hat", "Eine Variable, die man nicht ändern kann", "Eine lokale Variable in einer Methode"], e: "static-Felder gehören zur Klasse, nicht zu einem einzelnen Objekt." },
  { s: 2, t: "static", f: "Was gibt der Code aus?", c: ["class Zaehler", "{", "    public static int Anzahl = 0;", "    public Zaehler() { Anzahl++; }", "}", "", "new Zaehler(); new Zaehler(); new Zaehler();", "Console.WriteLine(Zaehler.Anzahl);"], o: ["3", "1", "0", "Fehler"], e: "Alle drei Objekte erhöhen dieselbe Klassenvariable." },
  { s: 2, t: "static", f: "Wie ruft man eine statische Methode richtig auf?", c: ["class Rechner", "{", "    public static int Doppelt(int x) => x * 2;", "}"], o: ["Rechner.Doppelt(4);", "new Rechner().Doppelt(4);", "Doppelt.Rechner(4);", "Rechner->Doppelt(4);"], e: "Statische Methoden ruft man über den Klassennamen auf, ohne Objekt." },
  { s: 2, t: "static", f: "Warum kompiliert dieser Code nicht?", c: ["class Konto", "{", "    public int Stand;", "    public static void Zeige() { Console.WriteLine(Stand); }", "}"], o: ["Eine statische Methode kann nicht direkt auf ein Objekt-Feld zugreifen", "Console.WriteLine ist in static verboten", "int darf nicht public sein", "Zeige braucht einen Rückgabewert"], e: "static-Methoden gehören zur Klasse und kennen kein bestimmtes Objekt, also auch kein Stand." },
  { s: 1, t: "static", f: "Warum ist Main normalerweise static?", o: ["Damit das Programm starten kann, ohne vorher ein Objekt zu erzeugen", "Weil Main nichts zurückgibt", "Damit Main schneller läuft", "Weil Main privat ist"], e: "Beim Start gibt es noch kein Objekt, also muss Main zur Klasse selbst gehören." },

  // ---------- Properties (get; set;) ----------
  { s: 1, t: "Property", f: "Welche Zeile ist eine automatische Property?", o: ["public string Name { get; set; }", "public string Name();", "public string Name = get set;", "public get set Name;"], e: "Auto-Properties schreibt man mit { get; set; } hinter Typ und Namen." },
  { s: 2, t: "Property", f: "Was gibt der Code aus?", c: ["class Person", "{", "    public string Name { get; set; } = \"Max\";", "}", "", "Person p = new Person();", "p.Name = \"Mia\";", "Console.WriteLine(p.Name);"], o: ["Mia", "Max", "Name", "null"], e: "Der Startwert ist Max, danach wird Mia zugewiesen." },
  { s: 2, t: "Property", f: "Was passiert bei p.Alter = 20;?", c: ["class Person", "{", "    public int Alter { get; private set; }", "}"], o: ["Kompilierfehler außerhalb der Klasse, weil set privat ist", "Alter wird 20", "Alter bleibt 0, ohne Fehler", "Laufzeitfehler"], e: "Mit private set kann nur die Klasse selbst den Wert ändern." },
  { s: 2, t: "Property", f: "Wofür steht value im set-Teil?", c: ["private int _alter;", "public int Alter", "{", "    get { return _alter; }", "    set { _alter = value; }", "}"], o: ["Für den Wert, der gerade zugewiesen wird", "Für den alten Wert", "Für den Standardwert 0", "Für den Namen der Property"], e: "value ist der Wert rechts vom = bei der Zuweisung." },
  { s: 3, t: "Property", f: "Was gibt der Code aus?", c: ["class Konto", "{", "    private int _stand;", "    public int Stand", "    {", "        get => _stand;", "        set { if (value >= 0) _stand = value; }", "    }", "}", "", "var k = new Konto();", "k.Stand = 50; k.Stand = -10;", "Console.WriteLine(k.Stand);"], o: ["50", "-10", "0", "40"], e: "Der set-Teil ignoriert negative Werte, der Stand bleibt 50." },

  // ---------- Unterprogramme (Methoden) und return ----------
  { s: 1, t: "Unterprogramme", f: "Was gibt der Code aus?", c: ["static int Quadrat(int x)", "{", "    return x * x;", "}", "", "Console.WriteLine(Quadrat(4));"], o: ["16", "8", "4", "Fehler"], e: "Quadrat(4) rechnet 4 · 4 und gibt 16 mit return zurück." },
  { s: 1, t: "return", f: "Was macht return in einer Methode?", o: ["Es gibt einen Wert zurück und beendet die Methode", "Es gibt einen Wert auf der Konsole aus, die Methode läuft weiter", "Es startet die Methode von vorn", "Es beendet das ganze Programm"], e: "Merksatz: return gibt einen Wert zurück und beendet die Funktion sofort." },
  { s: 2, t: "return", f: "Was gibt der Code aus?", c: ["static string Test()", "{", "    return \"A\";", "    Console.WriteLine(\"B\");", "}", "", "Console.WriteLine(Test());"], o: ["A", "AB", "BA", "B"], e: "Nach return ist die Methode zu Ende. Die Zeile mit B wird nie erreicht (der Compiler warnt: unerreichbarer Code)." },
  { s: 2, t: "return", f: "Welche Methode kompiliert NICHT?", o: ["static int Zahl() { }", "static void Hallo() { }", "static int Eins() { return 1; }", "static void Nix() { return; }"], e: "Wer int als Rückgabetyp angibt, muss auf jedem Weg einen int mit return liefern. Bei void darf return ohne Wert stehen und beendet nur die Methode." },

  // ---------- Signatur und Überladung ----------
  { s: 2, t: "Signatur", f: "Kompiliert diese Klasse?", c: ["class Mathe", "{", "    static int Teile(int a, int b) => a / b;", "    static double Teile(int a, int b) => (double)a / b;", "}"], o: ["Nein: gleiche Signatur, nur der Rückgabetyp ist anders", "Ja, wegen der verschiedenen Rückgabetypen", "Ja, aber nur die zweite Methode wird benutzt", "Nein, weil => hier nicht erlaubt ist"], e: "Der Rückgabetyp gehört nicht zur Signatur. Beide Methoden heißen Teile(int, int), das ist doppelt." },
  { s: 2, t: "Überladung", f: "Was gibt der Code aus?", c: ["static void Zeige(int x) => Console.Write(\"int \");", "static void Zeige(double x) => Console.Write(\"double \");", "static void Zeige(string x) => Console.Write(\"string \");", "", "Zeige(5); Zeige(5.0); Zeige(\"5\");"], o: ["int double string", "int int int", "double double string", "Fehler"], e: "C# wählt die Überladung, deren Parametertyp zum Argument passt: 5 ist int, 5.0 ist double, \"5\" ist string." },
  { s: 2, t: "Überladung", f: "Es gibt schon static int Summe(int a, int b). Welche weitere Methode ist NICHT erlaubt?", o: ["static long Summe(int x, int y)", "static int Summe(int a, int b, int c)", "static double Summe(double a, double b)", "static int Summe(int[] zahlen)"], e: "Andere Parameternamen oder ein anderer Rückgabetyp reichen nicht. Es bleibt Summe(int, int)." },
  { s: 3, t: "Überladung", f: "Was gibt der Code aus?", c: ["static int Mal(int a, int b) => a * b;", "static int Mal(int a, int b, int c) => a * b * c;", "", "Console.WriteLine(Mal(2, 3) + Mal(1, 2, 3));"], o: ["12", "6", "11", "Fehler"], e: "Mal(2, 3) nimmt die Version mit 2 Parametern (6), Mal(1, 2, 3) die mit 3 (6). Zusammen 12." },

  // ---------- Standardparameter ----------
  { s: 1, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static void Gruss(string name = \"Gast\")", "{", "    Console.WriteLine($\"Hallo {name}\");", "}", "", "Gruss();"], o: ["Hallo Gast", "Hallo ", "Fehler: Parameter fehlt", "Hallo name"], e: "Lässt man das Argument weg, wird der Standardwert \"Gast\" eingesetzt." },
  { s: 2, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static int Plus(int a, int b = 10) => a + b;", "", "Console.WriteLine(Plus(5) + Plus(5, 1));"], o: ["21", "16", "30", "Fehler"], e: "Plus(5) nimmt b = 10 (15), Plus(5, 1) überschreibt den Standardwert (6). 15 + 6 = 21." },
  { s: 2, t: "Standardparameter", f: "Welche Methode kompiliert NICHT?", o: ["static void F(int a = 1, int b)", "static void F(int a, int b = 2)", "static void F(int a = 1, int b = 2)", "static void F(int a)"], e: "Parameter mit Standardwert müssen hinter allen Pflichtparametern stehen." },

  // ---------- Objekte und Referenzen ----------
  { s: 2, t: "Objekte", f: "Was gibt der Code aus?", c: ["class P { public int X; }", "", "P a = new P();", "P b = a;", "b.X = 9;", "Console.WriteLine(a.X);"], o: ["9", "0", "Fehler", "null"], e: "a und b zeigen auf dasselbe Objekt (Referenztyp)." },
  { s: 3, t: "Objekte", f: "Was gibt der Code aus?", c: ["static void Erhoehe(int x) { x++; }", "", "int z = 1;", "Erhoehe(z);", "Console.WriteLine(z);"], o: ["1", "2", "0", "Fehler"], e: "int ist ein Werttyp: Die Methode bekommt eine Kopie, z bleibt 1." },
  { s: 3, t: "Vererbung", f: "Was gibt der Code aus?", c: ["class Tier { public virtual string Laut() => \"...\"; }", "class Hund : Tier { public override string Laut() => \"Wuff\"; }", "", "Tier t = new Hund();", "Console.WriteLine(t.Laut());"], o: ["Wuff", "...", "Fehler", "Tier"], e: "override ersetzt die virtuelle Methode, es zählt der echte Typ des Objekts (Polymorphie)." },

  // ---------- Fragenkatalog zur LK „Methoden und OOP in C#“ ----------
  { s: 1, t: "LK", f: "Wie hängen die Begriffe Unterprogramm und Methode in C# zusammen?", o: ["Es ist dasselbe: Unterprogramme heißen in C# Methoden und stehen immer in einer Klasse", "Methoden haben immer einen Rückgabewert, Unterprogramme nie", "Unterprogramme gibt es nur in Main, Methoden nur in anderen Klassen", "Ein Unterprogramm ist eine Klasse mit mehreren Methoden"], e: "Unterprogramm ist der allgemeine Begriff. In C# (objektorientiert) heißen Unterprogramme Methoden, weil sie immer zu einer Klasse gehören." },
  { s: 1, t: "LK", f: "Was haben überladene Methoden in C# gemeinsam?", o: ["Den gleichen Namen (in derselben Klasse)", "Die gleiche Parameterliste", "Den gleichen Rückgabetyp", "Den gleichen Code im Methodenrumpf"], e: "Überladene Methoden heißen gleich. Der Compiler wählt anhand der Argumente aus, welche Version aufgerufen wird." },
  { s: 1, t: "LK", f: "Worin müssen sich überladene Methoden unterscheiden?", o: ["In der Parameterliste: Anzahl, Datentypen oder Reihenfolge der Parameter", "Nur im Rückgabetyp", "Nur in den Namen der Parameter", "Im Zugriffsmodifizierer (public/private)"], e: "Entscheidend ist die Signatur. Der Rückgabetyp und die Parameternamen gehören nicht dazu, sie reichen zum Unterscheiden nicht." },
  { s: 1, t: "LK", f: "Was sind Standardparameter (optionale Parameter)?", o: ["Parameter mit einem vorgegebenen Wert, die man beim Aufruf weglassen kann", "Parameter, die man immer angeben muss", "Parameter, die automatisch static sind", "Parameter, die nur in Konstruktoren erlaubt sind"], e: "Beispiel: void Gruss(string name = \"Gast\"). Ruft man Gruss() ohne Argument auf, wird \"Gast\" eingesetzt." },
  { s: 1, t: "LK", f: "Was muss bei der Verwendung von Standardparametern beachtet werden?", o: ["Sie müssen hinter allen Pflichtparametern stehen, und der Standardwert muss eine Konstante sein", "Sie müssen immer ganz vorne in der Parameterliste stehen", "Eine Methode darf nur einen Standardparameter haben", "Standardparameter dürfen nur vom Typ int sein"], e: "void F(int a, int b = 2) ist erlaubt, void F(int a = 1, int b) nicht. Der Wert muss beim Kompilieren feststehen, z. B. 5, \"Text\" oder null." },
  { s: 1, t: "LK", f: "Was bedeutet „call by Value“?", o: ["Die Methode bekommt eine Kopie des Werts – Änderungen in der Methode wirken nicht auf die Originalvariable", "Die Methode arbeitet direkt mit der Originalvariable", "Der Wert wird über das Internet übertragen", "Die Methode darf keinen Rückgabewert haben"], e: "Das ist in C# der Normalfall: static void Erhoehe(int x) { x++; } verändert die Variable des Aufrufers nicht." },
  { s: 1, t: "LK", f: "Was bedeutet „call by Reference“ und wie macht man es in C#?", o: ["Die Methode arbeitet mit der Originalvariable – dafür schreibt man ref (oder out) bei der Definition und beim Aufruf", "Die Methode bekommt eine Kopie – dafür schreibt man static", "Die Methode gibt mehrere Werte mit return zurück", "Man übergibt den Variablennamen als string"], e: "Beispiel: static void Verdopple(ref int x) { x *= 2; } und Aufruf Verdopple(ref z); – danach ist z wirklich verdoppelt. out ist ähnlich, dort muss die Methode den Wert setzen." },
  { s: 1, t: "LK", f: "Welchen Datentyp muss der aktuelle Parameter (das Argument) zu einem formalen Parameter haben?", o: ["Denselben Datentyp – oder einen, der sich automatisch darin umwandeln lässt (z. B. int → double)", "Immer string", "Einen beliebigen, C# wandelt alles um", "Immer den Rückgabetyp der Methode"], e: "Formale Parameter stehen in der Methodendefinition, aktuelle Parameter beim Aufruf. Bei double Wurzel(double x) geht Wurzel(9), weil int automatisch zu double wird, aber nicht Wurzel(\"9\")." },
  { s: 1, t: "LK", f: "Welche Aufgabe hat der Konstruktor?", o: ["Er initialisiert ein neues Objekt (setzt Anfangswerte) und wird bei new automatisch aufgerufen", "Er löscht ein Objekt aus dem Speicher", "Er gibt das Objekt als Text aus", "Er erzeugt eine neue Klasse"], e: "new Auto(\"VW\") reserviert Speicher und ruft den Konstruktor auf, der z. B. die Marke setzt. Das Gegenstück zum Aufräumen ist der Destruktor ~Auto()." },
  { s: 1, t: "LK", f: "Welchen Namen hat ein Konstruktor?", o: ["Genau den Namen der Klasse", "Immer Main", "Immer init", "Einen beliebigen Namen mit dem Wort new davor"], e: "class Auto { public Auto() { … } } – der Konstruktor heißt wie die Klasse." },
  { s: 1, t: "LK", f: "Welchen Rückgabetyp hat ein Konstruktor?", o: ["Keinen – nicht einmal void", "void", "Den Typ object", "int (0 für Erfolg)"], e: "Ein Konstruktor hat überhaupt keinen Rückgabetyp. Schreibt man void davor, ist es eine normale Methode und kein Konstruktor mehr." },
  { s: 1, t: "LK", f: "Was ist eine Property?", o: ["Ein Zugriff auf ein (meist privates) Feld über get und set, der von außen wie ein Attribut benutzt wird", "Eine Methode ohne Parameter, die man mit () aufruft", "Ein öffentliches Feld ohne get und set", "Eine statische Klasse"], e: "Beispiel: public int Alter { get; set; } oder mit eigenem Code im get/set. Man schreibt p.Alter = 20, dahinter läuft aber der set-Teil." },
  { s: 1, t: "LK", f: "Warum ist eine Property oft besser als ein einfaches öffentliches Attribut?", o: ["Man kann den Zugriff steuern: Werte im set prüfen, nur Lesen erlauben – das ist Kapselung", "Properties sind immer schneller", "Properties brauchen keinen Speicher", "Bei Properties braucht man keinen Konstruktor"], e: "Ein public-Feld nimmt jeden Wert an. Im set kann man z. B. ein negatives Alter abweisen, mit nur get ist der Wert von außen schreibgeschützt." },
  { s: 1, t: "LK", f: "Es gibt die Klasse abc. Die Klasse xyz soll von ihr erben. Wie lautet die Syntax?", o: ["class xyz : abc { }", "class abc : xyz { }", "class xyz extends abc { }", "class xyz inherits abc { }"], e: "In C# steht die Basisklasse hinter einem Doppelpunkt. extends gibt es in Java, inherits in VB.NET." },
  { s: 1, t: "LK", f: "Was ist eine abstrakte Klasse?", o: ["Eine Basisklasse, von der man keine Objekte erzeugen kann; sie kann abstrakte Methoden ohne Rumpf enthalten, die abgeleitete Klassen umsetzen müssen", "Eine Klasse, die nur statische Methoden hat", "Eine Klasse, von der man nicht erben darf", "Eine Klasse ohne Konstruktor"], e: "abstract class Tier { public abstract string Laut(); } – new Tier() geht nicht, eine abgeleitete Klasse Hund muss Laut() mit override umsetzen." },
  { s: 1, t: "LK", f: "Was ist ein Interface und wozu verwendet man es?", o: ["Ein Vertrag: Es legt fest, welche Methoden und Properties eine Klasse anbieten muss – so lassen sich verschiedene Klassen gleich benutzen", "Die grafische Oberfläche eines Programms", "Eine Klasse mit fertigem Code, von der man Objekte erzeugt", "Ein anderes Wort für Konstruktor"], e: "interface IFahrbar { void Fahren(); } – jede Klasse, die IFahrbar implementiert, muss Fahren() anbieten. Interface-Namen beginnen meist mit I." },
  { s: 1, t: "LK", f: "Es gibt das Interface abc. Die Klasse xyz soll es implementieren. Wie lautet die Syntax?", o: ["class xyz : abc { }", "class xyz implements abc { }", "class xyz extends abc { }", "interface xyz : abc { }"], e: "In C# steht auch ein Interface hinter dem Doppelpunkt, genau wie eine Basisklasse. implements ist Java." },
  { s: 1, t: "LK", f: "Kann man Polymorphie auch mit einem Interface anwenden?", o: ["Ja – eine Variable vom Interface-Typ kann auf Objekte jeder Klasse zeigen, die das Interface implementiert", "Nein, Polymorphie geht nur mit abstrakten Klassen", "Nein, Interfaces kann man gar nicht als Typ verwenden", "Nur, wenn alle Methoden static sind"], e: "IFahrbar f = new Auto(); f.Fahren(); und danach f = new Fahrrad(); f.Fahren(); – derselbe Aufruf, verschiedenes Verhalten." },
  { s: 1, t: "LK", f: "Was ist bei einem Interface oft besser als bei einer abstrakten Klasse?", o: ["Eine Klasse kann mehrere Interfaces implementieren, aber nur von einer Klasse erben", "Interfaces sind schneller", "In einem Interface kann man Felder (Attribute) speichern", "Von einem Interface kann man direkt Objekte mit new erzeugen"], e: "class Ente : Tier, IFliegen, ISchwimmen geht: eine Basisklasse, aber beliebig viele Interfaces. Mehrfachvererbung von Klassen gibt es in C# nicht." },

  // ---------- Neu: Methoden und Parameter ----------
  { s: 2, t: "Parameter", f: "Was gibt der Code aus?", c: ["static void Verdopple(ref int x) { x *= 2; }", "", "int z = 4;", "Verdopple(ref z);", "Console.WriteLine(z);"], o: ["8", "4", "16", "Fehler"], e: "Mit ref arbeitet die Methode mit der Originalvariable statt mit einer Kopie. z wird also wirklich verdoppelt." },

  // ---------- Neu: Klassen, Konstruktor, static, Properties ----------
  { s: 2, t: "Konstruktor", f: "Was gibt der Code aus?", c: ["class Kreis", "{", "    public double R;", "    public Kreis() { R = 1; }", "    public Kreis(double r) { R = r; }", "}", "", "var k = new Kreis();", "Console.WriteLine(k.R);"], o: ["1", "0", "Fehler", "null"], e: "Konstruktoren kann man überladen. new Kreis() ohne Argument nimmt den parameterlosen, der R auf 1 setzt." },

  // ---------- Neu: Vererbung und mehr ----------
  { s: 2, t: "Vererbung", f: "Was gibt der Code aus?", c: ["class A { public A() { Console.Write(\"A\"); } }", "class B : A { public B() { Console.Write(\"B\"); } }", "", "new B();"], o: ["AB", "B", "BA", "A"], e: "Beim Erzeugen läuft zuerst der Konstruktor der Basisklasse, dann der eigene." },
];

const STUFEN = { leicht: { bis: 1, punkte: 10 }, mittel: { bis: 2, punkte: 15 }, schwer: { bis: 3, punkte: 20 } };

const mische = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Themen zum gezielten Üben (fasst die Stichworte der Fragen zusammen)
export const THEMEN = [
  { id: "lk", name: "LK-Fragenkatalog", t: ["LK"] },
  { id: "klassen", name: "Konstruktor und Objekte", t: ["Konstruktor", "Objekte"] },
  { id: "static", name: "static", t: ["static"] },
  { id: "property", name: "Properties", t: ["Property"] },
  { id: "methoden", name: "Methoden, return, Parameter", t: ["Unterprogramme", "return", "Parameter"] },
  { id: "ueberladung", name: "Signatur, Überladung, Standardparameter", t: ["Signatur", "Überladung", "Standardparameter"] },
  { id: "vererbung", name: "Vererbung", t: ["Vererbung"] },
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
    titel: "C#-Code",
    intro: `${alle.length} Fragen zur LK „Methoden und OOP“: der Fragenkatalog plus Code-Beispiele zu Konstruktor, static, Properties, Methoden, Überladung, Standardparametern und Vererbung. Lies den Code genau. ${stufe === "leicht" ? "Nach jeder Antwort gibt es eine Erklärung, und am Ende kannst du deine Fehler wiederholen." : "Bei einem Fehler hält die Zeit an, bis du auf „Weiter“ tippst."}`,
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
      const reihenfolge = mische([0, 1, 2, 3]);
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
