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
  // ---------- Basics und Variablen ----------
  { s: 1, t: "Variablen", f: "Was gibt der Code aus?", c: ["int a = 7;", "int b = 2;", "Console.WriteLine(a / b);"], o: ["3", "3.5", "4", "Fehler"], e: "int / int ist eine Ganzzahl-Division, der Rest fällt weg." },
  { s: 1, t: "Variablen", f: "Was gibt der Code aus?", c: ["int a = 7;", "int b = 2;", "Console.WriteLine(a % b);"], o: ["1", "3", "3.5", "0"], e: "% ist der Rest der Division: 7 = 3 · 2 + 1." },
  { s: 1, t: "Datentypen", f: "Welcher Datentyp passt für „true“ oder „false“?", o: ["bool", "int", "string", "char"], e: "bool kennt nur true und false." },
  { s: 1, t: "Datentypen", f: "Welche Zeile kompiliert NICHT?", o: ["int zahl = \"5\";", "string text = \"5\";", "double d = 5;", "char c = '5';"], e: "Ein string lässt sich nicht einfach einem int zuweisen. Man bräuchte int.Parse(\"5\")." },
  { s: 1, t: "Strings", f: "Was gibt der Code aus?", c: ["string name = \"Lea\";", "Console.WriteLine($\"Hallo {name}!\");"], o: ["Hallo Lea!", "Hallo {name}!", "Hallo name!", "$Hallo Lea!"], e: "Mit $ vor dem String werden Ausdrücke in {} eingesetzt (String-Interpolation)." },
  { s: 1, t: "Strings", f: "Was gibt der Code aus?", c: ["string a = \"5\";", "string b = \"3\";", "Console.WriteLine(a + b);"], o: ["53", "8", "5 3", "Fehler"], e: "+ hängt Strings aneinander, gerechnet wird nicht." },
  { s: 1, t: "Bedingungen", f: "Was gibt der Code aus?", c: ["int x = 10;", "if (x > 5 && x < 10)", "    Console.WriteLine(\"A\");", "else", "    Console.WriteLine(\"B\");"], o: ["B", "A", "AB", "nichts"], e: "x < 10 ist bei x = 10 falsch, also greift else." },
  { s: 1, t: "Schleifen", f: "Wie oft wird „Hi“ ausgegeben?", c: ["for (int i = 0; i < 3; i++)", "    Console.WriteLine(\"Hi\");"], o: ["3", "2", "4", "unendlich"], e: "i nimmt die Werte 0, 1 und 2 an." },
  { s: 1, t: "Variablen", f: "Was gibt der Code aus?", c: ["int x = 5;", "x += 3;", "x++;", "Console.WriteLine(x);"], o: ["9", "8", "6", "53"], e: "5 + 3 = 8, dann um 1 erhöht: 9." },
  { s: 1, t: "Arrays", f: "Was gibt der Code aus?", c: ["int[] z = { 4, 8, 15 };", "Console.WriteLine(z[1]);"], o: ["8", "4", "15", "Fehler"], e: "Arrays beginnen bei Index 0, z[1] ist das zweite Element." },
  { s: 1, t: "Methoden", f: "Was bedeutet void bei einer Methode?", o: ["Sie gibt keinen Wert zurück", "Sie ist privat", "Sie ist statisch", "Sie hat keine Parameter"], e: "void heißt „leer“: Die Methode liefert nichts zurück." },

  // ---------- Klassen und Konstruktor ----------
  { s: 1, t: "Konstruktor", f: "Wie ruft man den Konstruktor dieser Klasse richtig auf?", c: ["class Auto", "{", "    public Auto(string marke) { }", "}"], o: ["Auto a = new Auto(\"VW\");", "Auto a = Auto(\"VW\");", "Auto a = new Auto;", "Auto a = Auto.new(\"VW\");"], e: "Objekte entstehen mit new, danach Klassenname und die Parameter des Konstruktors." },
  { s: 1, t: "Konstruktor", f: "Woran erkennt man einen Konstruktor?", o: ["Er heißt wie die Klasse und hat keinen Rückgabetyp", "Er heißt immer Main", "Er gibt immer void zurück", "Er beginnt mit static"], e: "Ein Konstruktor hat den Namen der Klasse und keinen Rückgabetyp, auch kein void." },
  { s: 2, t: "Konstruktor", f: "Was gibt der Code aus?", c: ["class Hund", "{", "    public string Name;", "    public Hund(string name) { Name = name; }", "}", "", "Hund h = new Hund(\"Bello\");", "Console.WriteLine(h.Name);"], o: ["Bello", "Name", "null", "Fehler"], e: "Der Konstruktor speichert den Parameter im Feld Name." },
  { s: 2, t: "Konstruktor", f: "Was passiert hier?", c: ["class Punkt", "{", "    public Punkt(int x, int y) { }", "}", "", "Punkt p = new Punkt();"], o: ["Kompilierfehler: Es gibt keinen Konstruktor ohne Parameter", "p ist (0, 0)", "p ist null", "Laufzeitfehler"], e: "Sobald man einen eigenen Konstruktor schreibt, gibt es keinen automatischen leeren Konstruktor mehr." },
  { s: 2, t: "Konstruktor", f: "Wozu dient this in diesem Konstruktor?", c: ["public Person(string name)", "{", "    this.name = name;", "}"], o: ["Es meint das Feld des Objekts, nicht den Parameter", "Es ruft einen anderen Konstruktor auf", "Es macht das Feld statisch", "Es ist hier ein Fehler"], e: "this.name ist das Feld, name allein ist der gleichnamige Parameter." },
  { s: 3, t: "Konstruktor", f: "Was gibt der Code aus?", c: ["class A", "{", "    public A() : this(5) { Console.Write(\"B\"); }", "    public A(int x) { Console.Write(\"A\" + x); }", "}", "", "new A();"], o: ["A5B", "BA5", "B", "A5"], e: ": this(5) ruft zuerst den anderen Konstruktor auf, danach läuft der eigene Rumpf." },
  { s: 3, t: "Konstruktor", f: "Welche Aussage zur Konstruktorverkettung mit base(…) stimmt?", c: ["class Tier { public Tier(string n) { } }", "class Katze : Tier", "{", "    public Katze() : base(\"Mimi\") { }", "}"], o: ["base(\"Mimi\") ruft den Konstruktor der Basisklasse Tier auf", "base erzeugt ein zweites Objekt", "base ist nur bei static erlaubt", "Ohne base läuft kein Konstruktor"], e: "Mit : base(…) gibt die abgeleitete Klasse Werte an den Konstruktor der Basisklasse weiter." },

  // ---------- static und Klassenvariablen ----------
  { s: 1, t: "static", f: "Was ist eine Klassenvariable (static-Feld)?", o: ["Eine Variable, die sich alle Objekte der Klasse teilen", "Eine Variable, die jedes Objekt einzeln hat", "Eine Variable, die man nicht ändern kann", "Eine lokale Variable in einer Methode"], e: "static-Felder gehören zur Klasse, nicht zu einem einzelnen Objekt." },
  { s: 2, t: "static", f: "Was gibt der Code aus?", c: ["class Zaehler", "{", "    public static int Anzahl = 0;", "    public Zaehler() { Anzahl++; }", "}", "", "new Zaehler(); new Zaehler(); new Zaehler();", "Console.WriteLine(Zaehler.Anzahl);"], o: ["3", "1", "0", "Fehler"], e: "Alle drei Objekte erhöhen dieselbe Klassenvariable." },
  { s: 2, t: "static", f: "Wie ruft man eine statische Methode richtig auf?", c: ["class Rechner", "{", "    public static int Doppelt(int x) => x * 2;", "}"], o: ["Rechner.Doppelt(4);", "new Rechner().Doppelt(4);", "Doppelt.Rechner(4);", "Rechner->Doppelt(4);"], e: "Statische Methoden ruft man über den Klassennamen auf, ohne Objekt." },
  { s: 2, t: "static", f: "Warum kompiliert dieser Code nicht?", c: ["class Konto", "{", "    public int Stand;", "    public static void Zeige() { Console.WriteLine(Stand); }", "}"], o: ["Eine statische Methode kann nicht direkt auf ein Objekt-Feld zugreifen", "Console.WriteLine ist in static verboten", "int darf nicht public sein", "Zeige braucht einen Rückgabewert"], e: "static-Methoden gehören zur Klasse und kennen kein bestimmtes Objekt, also auch kein Stand." },
  { s: 3, t: "static", f: "Was gibt der Code aus?", c: ["class Box", "{", "    public static int S = 1;", "    public int I = 1;", "}", "", "Box a = new Box(); Box b = new Box();", "Box.S = 5; a.I = 5;", "Console.WriteLine(Box.S + b.I);"], o: ["6", "10", "2", "Fehler"], e: "S teilen sich alle (5), I hat jedes Objekt selbst: b.I ist noch 1." },
  { s: 1, t: "static", f: "Warum ist Main normalerweise static?", o: ["Damit das Programm starten kann, ohne vorher ein Objekt zu erzeugen", "Weil Main nichts zurückgibt", "Damit Main schneller läuft", "Weil Main privat ist"], e: "Beim Start gibt es noch kein Objekt, also muss Main zur Klasse selbst gehören." },
  { s: 3, t: "static", f: "Welche Aussage über eine static class stimmt?", o: ["Von ihr kann man kein Objekt mit new erzeugen", "Sie darf nur ein Feld haben", "Sie muss von einer anderen Klasse erben", "Ihre Methoden dürfen nicht static sein"], e: "Eine statische Klasse (z. B. Math) enthält nur statische Mitglieder und wird nie instanziiert." },

  // ---------- Properties (get; set;) ----------
  { s: 1, t: "Property", f: "Welche Zeile ist eine automatische Property?", o: ["public string Name { get; set; }", "public string Name();", "public string Name = get set;", "public get set Name;"], e: "Auto-Properties schreibt man mit { get; set; } hinter Typ und Namen." },
  { s: 1, t: "Property", f: "Was macht der get-Teil einer Property?", o: ["Er liefert den Wert beim Lesen", "Er speichert einen neuen Wert", "Er löscht den Wert", "Er macht die Property statisch"], e: "get wird beim Lesen ausgeführt, set beim Schreiben." },
  { s: 2, t: "Property", f: "Was gibt der Code aus?", c: ["class Person", "{", "    public string Name { get; set; } = \"Max\";", "}", "", "Person p = new Person();", "p.Name = \"Mia\";", "Console.WriteLine(p.Name);"], o: ["Mia", "Max", "Name", "null"], e: "Der Startwert ist Max, danach wird Mia zugewiesen." },
  { s: 2, t: "Property", f: "Was passiert bei p.Alter = 20;?", c: ["class Person", "{", "    public int Alter { get; private set; }", "}"], o: ["Kompilierfehler außerhalb der Klasse, weil set privat ist", "Alter wird 20", "Alter bleibt 0, ohne Fehler", "Laufzeitfehler"], e: "Mit private set kann nur die Klasse selbst den Wert ändern." },
  { s: 2, t: "Property", f: "Wofür steht value im set-Teil?", c: ["private int _alter;", "public int Alter", "{", "    get { return _alter; }", "    set { _alter = value; }", "}"], o: ["Für den Wert, der gerade zugewiesen wird", "Für den alten Wert", "Für den Standardwert 0", "Für den Namen der Property"], e: "value ist der Wert rechts vom = bei der Zuweisung." },
  { s: 3, t: "Property", f: "Was gibt der Code aus?", c: ["class Konto", "{", "    private int _stand;", "    public int Stand", "    {", "        get => _stand;", "        set { if (value >= 0) _stand = value; }", "    }", "}", "", "var k = new Konto();", "k.Stand = 50; k.Stand = -10;", "Console.WriteLine(k.Stand);"], o: ["50", "-10", "0", "40"], e: "Der set-Teil ignoriert negative Werte, der Stand bleibt 50." },
  { s: 3, t: "Property", f: "Welche Property kann man nach dem Erzeugen des Objekts nicht mehr ändern?", o: ["public string Id { get; init; }", "public string Id { get; set; }", "public static string Id { get; set; }", "public string Id;"], e: "init erlaubt das Setzen nur beim Erzeugen (z. B. new X { Id = \"1\" })." },
  { s: 3, t: "Property", f: "Was gibt der Code aus?", c: ["class Rechteck", "{", "    public int B { get; set; }", "    public int H { get; set; }", "    public int Flaeche => B * H;", "}", "", "var r = new Rechteck { B = 3, H = 4 };", "r.B = 5;", "Console.WriteLine(r.Flaeche);"], o: ["20", "12", "0", "Fehler"], e: "Flaeche wird bei jedem Lesen neu berechnet: 5 · 4 = 20." },

  // ---------- Unterprogramme (Methoden) und return ----------
  { s: 1, t: "Unterprogramme", f: "Warum schreibt man Unterprogramme (Methoden)?", o: ["Damit Code wiederverwendbar und übersichtlich wird", "Damit das Programm schneller kompiliert", "Weil C# sonst nicht startet", "Damit alle Variablen global werden"], e: "Ein Unterprogramm fasst Code unter einem Namen zusammen. Man schreibt ihn einmal und ruft ihn beliebig oft auf." },
  { s: 1, t: "Unterprogramme", f: "Was gibt der Code aus?", c: ["static int Quadrat(int x)", "{", "    return x * x;", "}", "", "Console.WriteLine(Quadrat(4));"], o: ["16", "8", "4", "Fehler"], e: "Quadrat(4) rechnet 4 · 4 und gibt 16 mit return zurück." },
  { s: 1, t: "Unterprogramme", f: "Welcher Teil ist hier der Rückgabetyp?", c: ["static double Mittelwert(int a, int b)"], o: ["double", "static", "Mittelwert", "int a, int b"], e: "Der Rückgabetyp steht direkt vor dem Methodennamen. In den Klammern stehen die Parameter." },
  { s: 1, t: "return", f: "Was macht return in einer Methode?", o: ["Es gibt einen Wert zurück und beendet die Methode", "Es gibt einen Wert auf der Konsole aus, die Methode läuft weiter", "Es startet die Methode von vorn", "Es beendet das ganze Programm"], e: "Merksatz: return gibt einen Wert zurück und beendet die Funktion sofort." },
  { s: 2, t: "return", f: "Was gibt der Code aus?", c: ["static string Test()", "{", "    return \"A\";", "    Console.WriteLine(\"B\");", "}", "", "Console.WriteLine(Test());"], o: ["A", "AB", "BA", "B"], e: "Nach return ist die Methode zu Ende. Die Zeile mit B wird nie erreicht (der Compiler warnt: unerreichbarer Code)." },
  { s: 2, t: "return", f: "Was gibt der Code aus?", c: ["static int Pruefe(int x)", "{", "    if (x < 0) return -1;", "    return 1;", "}", "", "Console.WriteLine(Pruefe(-5));"], o: ["-1", "1", "-11", "Fehler"], e: "Bei x = -5 greift das erste return. Die Methode endet sofort, das zweite return wird nicht mehr erreicht." },
  { s: 2, t: "return", f: "Welche Methode kompiliert NICHT?", o: ["static int Zahl() { }", "static void Hallo() { }", "static int Eins() { return 1; }", "static void Nix() { return; }"], e: "Wer int als Rückgabetyp angibt, muss auf jedem Weg einen int mit return liefern. Bei void darf return ohne Wert stehen und beendet nur die Methode." },

  // ---------- Signatur und Überladung ----------
  { s: 2, t: "Signatur", f: "Was gehört zur Signatur einer Methode?", o: ["Der Name und die Parameterliste (Anzahl, Typen, Reihenfolge)", "Der Name und der Rückgabetyp", "Nur der Rückgabetyp", "Der Code im Methodenrumpf"], e: "Merksatz: Der Rückgabewert gehört nicht zur Signatur. Sie besteht aus dem Namen und den Parametertypen." },
  { s: 2, t: "Signatur", f: "Kompiliert diese Klasse?", c: ["class Mathe", "{", "    static int Teile(int a, int b) => a / b;", "    static double Teile(int a, int b) => (double)a / b;", "}"], o: ["Nein: gleiche Signatur, nur der Rückgabetyp ist anders", "Ja, wegen der verschiedenen Rückgabetypen", "Ja, aber nur die zweite Methode wird benutzt", "Nein, weil => hier nicht erlaubt ist"], e: "Der Rückgabetyp gehört nicht zur Signatur. Beide Methoden heißen Teile(int, int), das ist doppelt." },
  { s: 1, t: "Überladung", f: "Was bedeutet Überladung (Overloading)?", o: ["Mehrere Methoden mit gleichem Namen, aber unterschiedlichen Parametern", "Eine Methode ruft sich selbst auf", "Eine Methode der Basisklasse wird mit override ersetzt", "Eine Methode hat zu viele Zeilen"], e: "Überladene Methoden teilen den Namen und unterscheiden sich in Anzahl, Typ oder Reihenfolge der Parameter." },
  { s: 2, t: "Überladung", f: "Was gibt der Code aus?", c: ["static void Zeige(int x) => Console.Write(\"int \");", "static void Zeige(double x) => Console.Write(\"double \");", "static void Zeige(string x) => Console.Write(\"string \");", "", "Zeige(5); Zeige(5.0); Zeige(\"5\");"], o: ["int double string", "int int int", "double double string", "Fehler"], e: "C# wählt die Überladung, deren Parametertyp zum Argument passt: 5 ist int, 5.0 ist double, \"5\" ist string." },
  { s: 2, t: "Überladung", f: "Es gibt schon static int Summe(int a, int b). Welche weitere Methode ist NICHT erlaubt?", o: ["static long Summe(int x, int y)", "static int Summe(int a, int b, int c)", "static double Summe(double a, double b)", "static int Summe(int[] zahlen)"], e: "Andere Parameternamen oder ein anderer Rückgabetyp reichen nicht. Es bleibt Summe(int, int)." },
  { s: 3, t: "Überladung", f: "Was gibt der Code aus?", c: ["static int Mal(int a, int b) => a * b;", "static int Mal(int a, int b, int c) => a * b * c;", "", "Console.WriteLine(Mal(2, 3) + Mal(1, 2, 3));"], o: ["12", "6", "11", "Fehler"], e: "Mal(2, 3) nimmt die Version mit 2 Parametern (6), Mal(1, 2, 3) die mit 3 (6). Zusammen 12." },
  { s: 3, t: "Überladung", f: "Was gibt der Code aus?", c: ["static void F(long x) => Console.Write(\"long\");", "static void F(double x) => Console.Write(\"double\");", "", "F(3);"], o: ["long", "double", "Fehler: mehrdeutig", "nichts"], e: "3 ist ein int. Eine F(int) gibt es nicht, also nimmt C# die bessere Umwandlung: int → long passt genauer als int → double." },

  // ---------- Standardparameter ----------
  { s: 1, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static void Gruss(string name = \"Gast\")", "{", "    Console.WriteLine($\"Hallo {name}\");", "}", "", "Gruss();"], o: ["Hallo Gast", "Hallo ", "Fehler: Parameter fehlt", "Hallo name"], e: "Lässt man das Argument weg, wird der Standardwert \"Gast\" eingesetzt." },
  { s: 2, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static int Plus(int a, int b = 10) => a + b;", "", "Console.WriteLine(Plus(5) + Plus(5, 1));"], o: ["21", "16", "30", "Fehler"], e: "Plus(5) nimmt b = 10 (15), Plus(5, 1) überschreibt den Standardwert (6). 15 + 6 = 21." },
  { s: 2, t: "Standardparameter", f: "Welche Methode kompiliert NICHT?", o: ["static void F(int a = 1, int b)", "static void F(int a, int b = 2)", "static void F(int a = 1, int b = 2)", "static void F(int a)"], e: "Parameter mit Standardwert müssen hinter allen Pflichtparametern stehen." },
  { s: 3, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static string Box(string t, int breite = 5, char z = '*')", "    => t.PadLeft(breite, z);", "", "Console.WriteLine(Box(\"ab\", z: '-'));"], o: ["---ab", "***ab", "ab---", "Fehler"], e: "Mit dem benannten Argument z: überspringt man breite (bleibt 5). \"ab\" wird links mit - auf 5 Zeichen aufgefüllt." },
  { s: 3, t: "Standardparameter", f: "Welcher Standardwert ist erlaubt?", o: ["int x = 3 * 4", "DateTime d = DateTime.Now", "int[] a = new int[3]", "string s = Console.ReadLine()"], e: "Standardwerte müssen schon beim Kompilieren feststehen (Konstanten). 3 * 4 ist ein konstanter Ausdruck." },

  // ---------- Objekte und Referenzen ----------
  { s: 2, t: "Objekte", f: "Was gibt der Code aus?", c: ["class P { public int X; }", "", "P a = new P();", "P b = a;", "b.X = 9;", "Console.WriteLine(a.X);"], o: ["9", "0", "Fehler", "null"], e: "a und b zeigen auf dasselbe Objekt (Referenztyp)." },
  { s: 2, t: "Zugriff", f: "Was bedeutet private bei einem Feld?", o: ["Nur Code in derselben Klasse darf darauf zugreifen", "Jeder darf darauf zugreifen", "Nur abgeleitete Klassen dürfen zugreifen", "Das Feld ist statisch"], e: "private schützt das Feld vor Zugriffen von außen (Kapselung)." },
  { s: 3, t: "Objekte", f: "Was gibt der Code aus?", c: ["static void Erhoehe(int x) { x++; }", "", "int z = 1;", "Erhoehe(z);", "Console.WriteLine(z);"], o: ["1", "2", "0", "Fehler"], e: "int ist ein Werttyp: Die Methode bekommt eine Kopie, z bleibt 1." },
  { s: 3, t: "Vererbung", f: "Was gibt der Code aus?", c: ["class Tier { public virtual string Laut() => \"...\"; }", "class Hund : Tier { public override string Laut() => \"Wuff\"; }", "", "Tier t = new Hund();", "Console.WriteLine(t.Laut());"], o: ["Wuff", "...", "Fehler", "Tier"], e: "override ersetzt die virtuelle Methode, es zählt der echte Typ des Objekts (Polymorphie)." },
  { s: 2, t: "Listen", f: "Was gibt der Code aus?", c: ["var liste = new List<string>();", "liste.Add(\"a\");", "liste.Add(\"b\");", "Console.WriteLine(liste.Count);"], o: ["2", "1", "0", "Fehler"], e: "Count ist die Anzahl der Elemente in der Liste." },
  { s: 3, t: "Null", f: "Was gibt der Code aus?", c: ["string? s = null;", "Console.WriteLine(s ?? \"leer\");"], o: ["leer", "null", "Fehler", "nichts"], e: "?? liefert den rechten Wert, wenn links null steht." },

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

  // ---------- Neu: Grundlagen ----------
  { s: 1, t: "Variablen", f: "Was ist der Unterschied zwischen = und ==?", o: ["= weist einen Wert zu, == vergleicht zwei Werte", "= vergleicht, == weist einen Wert zu", "Es gibt keinen Unterschied", "== gibt es in C# nicht"], e: "x = 5 speichert 5 in x. x == 5 fragt, ob x gleich 5 ist, und liefert true oder false." },
  { s: 1, t: "Datentypen", f: "Welcher Datentyp passt für eine Kommazahl wie 1,75?", o: ["double", "int", "bool", "char"], e: "int kann nur ganze Zahlen speichern. double speichert Kommazahlen (im Code mit Punkt: 1.75)." },
  { s: 1, t: "Datentypen", f: "Welche Zeile speichert ein einzelnes Zeichen richtig?", o: ["char c = 'A';", "char c = \"A\";", "char c = A;", "string c = 'A';"], e: "Ein char steht in einfachen Anführungszeichen 'A', ein string in doppelten \"A\"." },
  { s: 2, t: "Datentypen", f: "Welcher Typ eignet sich am besten für Geldbeträge?", o: ["decimal", "float", "int", "char"], e: "decimal rechnet im Zehnersystem genau. float und double haben kleine Rundungsfehler (0.1 + 0.2 ist nicht genau 0.3)." },
  { s: 2, t: "Variablen", f: "Was passiert hier?", c: ["var x = 5;", "x = \"fünf\";"], o: ["Kompilierfehler: x ist ein int", "x enthält danach \"fünf\"", "x enthält danach 5", "Laufzeitfehler"], e: "var legt den Typ beim ersten Zuweisen fest (hier int). Danach passt kein string mehr hinein." },
  { s: 2, t: "Konstanten", f: "Was passiert hier?", c: ["const int MAX = 10;", "MAX = 20;"], o: ["Kompilierfehler: eine Konstante kann man nicht ändern", "MAX ist danach 20", "MAX bleibt still 10", "Laufzeitfehler"], e: "const-Werte stehen beim Kompilieren fest und können nie mehr geändert werden." },
  { s: 1, t: "Operatoren", f: "Was gibt der Code aus?", c: ["Console.WriteLine(10 / 4);"], o: ["2", "2.5", "3", "2,5"], e: "10 und 4 sind beides int. Die Ganzzahldivision schneidet den Rest ab: 2." },
  { s: 2, t: "Operatoren", f: "Was gibt der Code aus?", c: ["int a = 5;", "int b = a++;", "Console.WriteLine($\"{a} {b}\");"], o: ["6 5", "6 6", "5 5", "5 6"], e: "a++ (nachgestellt) liefert erst den alten Wert 5 an b und erhöht danach a auf 6." },
  { s: 2, t: "Operatoren", f: "Was gibt der Code aus?", c: ["int a = 5;", "int b = ++a;", "Console.WriteLine($\"{a} {b}\");"], o: ["6 6", "6 5", "5 6", "5 5"], e: "++a (vorangestellt) erhöht zuerst auf 6 und liefert dann den neuen Wert an b." },
  { s: 1, t: "Logik", f: "Was gibt der Code aus?", c: ["bool a = true;", "bool b = false;", "Console.WriteLine(a && b);"], o: ["False", "True", "0", "Fehler"], e: "&& (UND) ist nur true, wenn beide Seiten true sind." },
  { s: 1, t: "Logik", f: "Was gibt der Code aus?", c: ["Console.WriteLine(!(5 > 3));"], o: ["False", "True", "5", "Fehler"], e: "5 > 3 ist true, das ! (NICHT) dreht es um zu false." },
  { s: 2, t: "Logik", f: "Was gibt der Code aus?", c: ["int x = 4;", "Console.WriteLine(x < 3 || x % 2 == 0);"], o: ["True", "False", "4", "Fehler"], e: "|| (ODER) reicht eine wahre Seite: x < 3 ist false, aber 4 % 2 == 0 ist true." },
  { s: 1, t: "Bedingungen", f: "Was gibt der Code aus?", c: ["int alter = 17;", "string s = alter >= 18 ? \"volljährig\" : \"minderjährig\";", "Console.WriteLine(s);"], o: ["minderjährig", "volljährig", "17", "Fehler"], e: "Der Bedingungsoperator ? : nimmt den ersten Wert, wenn die Bedingung stimmt, sonst den zweiten. 17 >= 18 ist false." },
  { s: 1, t: "switch", f: "Was gibt der Code aus?", c: ["int tag = 3;", "switch (tag)", "{", "    case 1: Console.Write(\"Mo\"); break;", "    case 3: Console.Write(\"Mi\"); break;", "    default: Console.Write(\"?\"); break;", "}"], o: ["Mi", "Mo", "?", "MoMi"], e: "switch springt direkt zum passenden case (3). break beendet den switch." },
  { s: 2, t: "switch", f: "Was passiert hier?", c: ["switch (x)", "{", "    case 1: Console.Write(\"A\");", "    case 2: Console.Write(\"B\"); break;", "}"], o: ["Kompilierfehler: bei case 1 fehlt break", "Bei x = 1 wird AB ausgegeben", "Bei x = 1 wird nur A ausgegeben", "Laufzeitfehler"], e: "In C# darf ein case mit Code nicht in den nächsten „durchfallen“. Jeder case braucht break (oder return)." },

  // ---------- Neu: Umwandlung ----------
  { s: 1, t: "Umwandlung", f: "Was gibt der Code aus?", c: ["string eingabe = \"42\";", "int zahl = int.Parse(eingabe);", "Console.WriteLine(zahl + 1);"], o: ["43", "421", "42", "Fehler"], e: "int.Parse macht aus dem Text \"42\" die Zahl 42. Plus 1 ergibt 43. Ohne Parse gäbe \"42\" + 1 den Text \"421\"." },
  { s: 2, t: "Umwandlung", f: "Was gibt der Code aus?", c: ["double d = 9.99;", "int i = (int)d;", "Console.WriteLine(i);"], o: ["9", "10", "9.99", "Fehler"], e: "Der Cast (int) schneidet die Nachkommastellen ab, er rundet nicht." },
  { s: 3, t: "Umwandlung", f: "Was gibt der Code aus?", c: ["bool ok = int.TryParse(\"abc\", out int z);", "Console.WriteLine($\"{ok} {z}\");"], o: ["False 0", "True 0", "False abc", "Laufzeitfehler (FormatException)"], e: "TryParse wirft keinen Fehler. Klappt die Umwandlung nicht, liefert es false und setzt z auf 0." },

  // ---------- Neu: Schleifen ----------
  { s: 1, t: "Schleifen", f: "Was gibt der Code aus?", c: ["int i = 0;", "while (i < 3)", "{", "    Console.Write(i);", "    i++;", "}"], o: ["012", "123", "0123", "01"], e: "while prüft vor jedem Durchlauf. Bei i = 3 ist i < 3 false, die Schleife endet." },
  { s: 1, t: "Schleifen", f: "Was gibt der Code aus?", c: ["int x = 10;", "do", "{", "    Console.Write(\"A\");", "} while (x < 5);"], o: ["A", "nichts", "AAAA … (endlos)", "Fehler"], e: "do-while prüft erst am Ende. Der Rumpf läuft deshalb mindestens einmal, auch wenn die Bedingung nie stimmt." },
  { s: 1, t: "Schleifen", f: "Was gibt der Code aus?", c: ["int[] z = { 1, 2, 3 };", "int s = 0;", "foreach (int n in z)", "    s += n;", "Console.WriteLine(s);"], o: ["6", "3", "123", "0"], e: "foreach geht jedes Element einmal durch: 0 + 1 + 2 + 3 = 6." },
  { s: 1, t: "Schleifen", f: "Was gibt der Code aus?", c: ["for (int i = 0; i < 5; i++)", "{", "    if (i == 3) break;", "    Console.Write(i);", "}"], o: ["012", "0124", "01234", "0123"], e: "break beendet die ganze Schleife sofort, sobald i 3 ist." },
  { s: 2, t: "Schleifen", f: "Was gibt der Code aus?", c: ["for (int i = 0; i < 5; i++)", "{", "    if (i == 2) continue;", "    Console.Write(i);", "}"], o: ["0134", "01", "01234", "234"], e: "continue überspringt nur den Rest dieses Durchlaufs, dann geht es mit i = 3 weiter." },
  { s: 2, t: "Schleifen", f: "Was gibt der Code aus?", c: ["int s = 0;", "for (int i = 1; i <= 4; i++)", "    s += i;", "Console.WriteLine(s);"], o: ["10", "6", "4", "1234"], e: "1 + 2 + 3 + 4 = 10. Wegen <= läuft die Schleife auch für i = 4." },
  { s: 3, t: "Schleifen", f: "Was gibt der Code aus?", c: ["int z = 0;", "for (int i = 0; i < 3; i++)", "    for (int j = 0; j < 2; j++)", "        z++;", "Console.WriteLine(z);"], o: ["6", "5", "3", "2"], e: "Die innere Schleife läuft 2-mal für jeden der 3 äußeren Durchläufe: 3 · 2 = 6." },

  // ---------- Neu: Strings, Arrays, Listen ----------
  { s: 1, t: "Strings", f: "Was gibt der Code aus?", c: ["string s = \"Hallo\";", "Console.WriteLine(s.Length);"], o: ["5", "4", "6", "Hallo"], e: "Length ist die Anzahl der Zeichen: H-a-l-l-o = 5." },
  { s: 1, t: "Strings", f: "Was gibt der Code aus?", c: ["Console.WriteLine(\"Hallo\".ToUpper());"], o: ["HALLO", "hallo", "Hallo", "H"], e: "ToUpper liefert den Text in Großbuchstaben." },
  { s: 2, t: "Strings", f: "Was gibt der Code aus?", c: ["string s = \"Fachinformatiker\";", "Console.WriteLine(s.Substring(0, 4));"], o: ["Fach", "Fac", "Fachi", "ach"], e: "Substring(start, länge): ab Index 0 genau 4 Zeichen." },
  { s: 2, t: "Strings", f: "Was gibt der Code aus?", c: ["Console.WriteLine(\"Hallo\".IndexOf('l'));"], o: ["2", "3", "1", "-1"], e: "IndexOf liefert die Position des ersten Treffers. Gezählt wird ab 0: H=0, a=1, l=2." },
  { s: 2, t: "Strings", f: "Was gibt der Code aus?", c: ["string a = \"Test\";", "a.ToUpper();", "Console.WriteLine(a);"], o: ["Test", "TEST", "test", "Fehler"], e: "Strings sind unveränderlich. ToUpper liefert einen neuen Text, der hier nicht gespeichert wird. Richtig wäre a = a.ToUpper();" },
  { s: 3, t: "Strings", f: "Was gibt der Code aus?", c: ["string a = \"Hi\";", "string b = \"Hi\";", "Console.WriteLine(a == b);"], o: ["True", "False", "Fehler", "Hi"], e: "Bei string vergleicht == in C# den Inhalt, nicht die Adresse im Speicher." },
  { s: 1, t: "Arrays", f: "Was gibt der Code aus?", c: ["int[] a = new int[3];", "Console.WriteLine(a.Length);"], o: ["3", "2", "0", "4"], e: "new int[3] legt ein Array mit 3 Plätzen an (Index 0 bis 2)." },
  { s: 2, t: "Arrays", f: "Was gibt der Code aus?", c: ["int[] a = new int[3];", "Console.WriteLine(a[0]);"], o: ["0", "null", "Fehler", "3"], e: "Ein neues int-Array ist mit dem Standardwert 0 gefüllt." },
  { s: 2, t: "Arrays", f: "Was passiert hier?", c: ["int[] a = { 1, 2, 3 };", "Console.WriteLine(a[3]);"], o: ["Laufzeitfehler (IndexOutOfRangeException)", "3", "0", "Kompilierfehler"], e: "Die Indizes gehen von 0 bis 2. a[3] gibt es nicht, das merkt das Programm erst beim Ausführen." },
  { s: 1, t: "Listen", f: "Was gibt der Code aus?", c: ["var l = new List<int> { 5, 7 };", "l.Add(9);", "Console.WriteLine(l[2]);"], o: ["9", "7", "5", "Fehler"], e: "Add hängt hinten an: [5, 7, 9]. Index 2 ist das dritte Element." },
  { s: 2, t: "Listen", f: "Was gibt der Code aus?", c: ["var l = new List<string> { \"a\", \"b\", \"c\" };", "l.Remove(\"b\");", "Console.WriteLine(string.Join(\",\", l));"], o: ["a,c", "a,b,c", "b", "c"], e: "Remove entfernt das Element \"b\". string.Join setzt den Rest mit Komma zusammen." },
  { s: 2, t: "Listen", f: "Wann nimmt man eher eine List<T> als ein Array?", o: ["Wenn sich die Anzahl der Elemente ändert", "Wenn man nur Zahlen speichern will", "Wenn die Größe fest ist", "Eine List kann man nicht mit foreach durchlaufen"], e: "Ein Array hat eine feste Größe. Eine List wächst und schrumpft mit Add und Remove." },

  // ---------- Neu: Methoden und Parameter ----------
  { s: 1, t: "Unterprogramme", f: "Was gibt der Code aus?", c: ["static int Doppelt(int x)", "{", "    return x * 2;", "}", "", "Console.WriteLine(Doppelt(Doppelt(3)));"], o: ["12", "6", "9", "Fehler"], e: "Innen zuerst: Doppelt(3) = 6, dann Doppelt(6) = 12." },
  { s: 1, t: "Unterprogramme", f: "Wie heißt die 3 im Aufruf Quadrat(3)?", o: ["Argument", "Rückgabewert", "Feld", "Konstruktor"], e: "Beim Aufruf übergibt man Argumente. In der Methode heißen die Platzhalter dafür Parameter." },
  { s: 1, t: "return", f: "Was gibt der Code aus?", c: ["static bool IstGerade(int n)", "{", "    return n % 2 == 0;", "}", "", "Console.WriteLine(IstGerade(7));"], o: ["False", "True", "1", "7"], e: "7 % 2 ist 1, also ist n % 2 == 0 false. return gibt diesen bool-Wert zurück." },
  { s: 2, t: "Parameter", f: "Was gibt der Code aus?", c: ["static void Verdopple(ref int x) { x *= 2; }", "", "int z = 4;", "Verdopple(ref z);", "Console.WriteLine(z);"], o: ["8", "4", "16", "Fehler"], e: "Mit ref arbeitet die Methode mit der Originalvariable statt mit einer Kopie. z wird also wirklich verdoppelt." },
  { s: 3, t: "Parameter", f: "Was gibt der Code aus?", c: ["static void Teile(int a, int b, out int q, out int r)", "{", "    q = a / b;", "    r = a % b;", "}", "", "Teile(17, 5, out int q, out int r);", "Console.WriteLine($\"{q} {r}\");"], o: ["3 2", "3 0", "2 3", "3.4 0"], e: "Mit out kann eine Methode mehrere Ergebnisse liefern: 17 / 5 = 3 Rest 2." },
  { s: 1, t: "Überladung", f: "Welche zwei Methoden sind eine gültige Überladung?", o: ["void Druck(int x) und void Druck(string x)", "void Druck(int x) und int Druck(int y)", "void Druck(int x) und void Druck(int zahl)", "int Druck() und void Druck()"], e: "Überladungen brauchen unterschiedliche Parameter (hier int und string). Andere Namen oder Rückgabetypen reichen nicht." },
  { s: 1, t: "Standardparameter", f: "Was gibt der Code aus?", c: ["static void Gruss(string name, string gruss = \"Hallo\")", "    => Console.WriteLine($\"{gruss} {name}\");", "", "Gruss(\"Ben\", \"Moin\");"], o: ["Moin Ben", "Hallo Ben", "Ben Moin", "Fehler"], e: "Wer ein Argument angibt, überschreibt den Standardwert. Hier wird \"Moin\" statt \"Hallo\" benutzt." },

  // ---------- Neu: Klassen, Konstruktor, static, Properties ----------
  { s: 1, t: "Konstruktor", f: "Was macht new in new Auto(\"VW\")?", o: ["Es erzeugt ein neues Objekt und ruft den Konstruktor auf", "Es erzeugt eine neue Klasse", "Es löscht ein altes Objekt", "Es kopiert eine Variable"], e: "new reserviert Speicher für ein Objekt und ruft den passenden Konstruktor auf." },
  { s: 1, t: "Konstruktor", f: "Was passiert, wenn man in einer Klasse gar keinen Konstruktor schreibt?", o: ["C# erzeugt automatisch einen leeren Standardkonstruktor", "Man kann keine Objekte erzeugen", "Kompilierfehler", "Die Klasse wird automatisch static"], e: "Ohne eigenen Konstruktor gibt es einen unsichtbaren parameterlosen Konstruktor. Sobald man selbst einen schreibt, fällt er weg." },
  { s: 2, t: "Konstruktor", f: "Was gibt der Code aus?", c: ["class Kreis", "{", "    public double R;", "    public Kreis() { R = 1; }", "    public Kreis(double r) { R = r; }", "}", "", "var k = new Kreis();", "Console.WriteLine(k.R);"], o: ["1", "0", "Fehler", "null"], e: "Konstruktoren kann man überladen. new Kreis() ohne Argument nimmt den parameterlosen, der R auf 1 setzt." },
  { s: 1, t: "static", f: "Warum kann man Math.Max(3, 8) aufrufen, ohne vorher new Math() zu schreiben?", o: ["Weil Max eine statische Methode ist", "Weil Math eine Variable ist", "Weil Max void ist", "Das geht nicht, es fehlt new"], e: "Statische Methoden gehören zur Klasse selbst. Man ruft sie über den Klassennamen auf." },
  { s: 3, t: "static", f: "Was passiert beim letzten Befehl?", c: ["class Spiel { public static int Highscore; }", "", "Spiel a = new Spiel();", "Console.WriteLine(a.Highscore);"], o: ["Kompilierfehler: static-Felder spricht man über den Klassennamen an", "Es wird 0 ausgegeben", "Laufzeitfehler", "Es wird null ausgegeben"], e: "In C# geht ein statisches Feld nur über die Klasse: Spiel.Highscore, nicht über ein Objekt." },
  { s: 1, t: "Property", f: "Welche Property kann man von außen nur lesen?", o: ["public int Alter { get; }", "public int Alter { get; set; }", "public int Alter;", "public int Alter { set; }"], e: "Ohne set gibt es keinen Schreibzugriff von außen. Den Wert setzt man dann im Konstruktor." },
  { s: 2, t: "Property", f: "Was gibt der Code aus?", c: ["class Person", "{", "    public string Vor { get; set; } = \"Ada\";", "    public string Nach { get; set; } = \"Lovelace\";", "    public string Voll => Vor + \" \" + Nach;", "}", "", "Console.WriteLine(new Person().Voll);"], o: ["Ada Lovelace", "AdaLovelace", "Voll", "Fehler"], e: "Voll ist eine berechnete Property (nur get). Sie setzt beim Lesen Vor und Nach mit Leerzeichen zusammen." },
  { s: 2, t: "Property", f: "Was ist der Vorteil einer Property mit Prüfung im set gegenüber einem public-Feld?", o: ["Man kann ungültige Werte abfangen (Kapselung)", "Sie ist schneller", "Sie braucht keinen Speicher", "Sie ist automatisch static"], e: "Im set kann man prüfen, bevor man speichert, z. B. kein negatives Alter. Ein public-Feld nimmt jeden Wert an." },
  { s: 3, t: "Property", f: "Was gibt der Code aus?", c: ["class Person", "{", "    private int _alter;", "    public int Alter", "    {", "        get => _alter;", "        set { if (value >= 0) _alter = value; }", "    }", "}", "", "var p = new Person();", "p.Alter = 20;", "p.Alter = -5;", "Console.WriteLine(p.Alter);"], o: ["20", "-5", "0", "Fehler"], e: "Der set ignoriert -5, weil value < 0 ist. Es bleibt der letzte gültige Wert 20." },

  // ---------- Neu: Vererbung und mehr ----------
  { s: 1, t: "Vererbung", f: "Was bedeutet class Katze : Tier?", o: ["Katze erbt von Tier", "Tier erbt von Katze", "Katze ist ein Objekt von Tier", "Katze und Tier sind dieselbe Klasse"], e: "Hinter dem Doppelpunkt steht die Basisklasse. Katze bekommt alles Öffentliche von Tier und kann mehr." },
  { s: 2, t: "Vererbung", f: "Was gibt der Code aus?", c: ["class A { public A() { Console.Write(\"A\"); } }", "class B : A { public B() { Console.Write(\"B\"); } }", "", "new B();"], o: ["AB", "B", "BA", "A"], e: "Beim Erzeugen läuft zuerst der Konstruktor der Basisklasse, dann der eigene." },
  { s: 3, t: "Vererbung", f: "Was stimmt über eine abstract class?", o: ["Man kann von ihr kein Objekt erzeugen, nur von abgeleiteten Klassen", "Sie darf keine Methoden haben", "Sie ist automatisch static", "Von ihr kann man nicht erben"], e: "Eine abstrakte Klasse ist eine Vorlage. new Tier() geht nicht, new Hund() (abgeleitet) schon." },
  { s: 2, t: "Interface", f: "Was legt ein Interface fest?", o: ["Welche Methoden und Properties eine Klasse anbieten muss", "Den fertigen Code aller Methoden", "Wie viele Objekte es geben darf", "Welche Farbe die Oberfläche hat"], e: "Ein Interface ist ein Vertrag: Wer es implementiert, muss die Mitglieder umsetzen." },
  { s: 2, t: "Exceptions", f: "Was gibt der Code aus?", c: ["try", "{", "    int x = int.Parse(\"abc\");", "    Console.Write(\"A\");", "}", "catch (FormatException)", "{", "    Console.Write(\"B\");", "}", "finally", "{", "    Console.Write(\"C\");", "}"], o: ["BC", "AC", "ABC", "B"], e: "Parse wirft einen Fehler, also wird A übersprungen und catch gibt B aus. finally läuft immer: C." },
  { s: 1, t: "Exceptions", f: "Wozu dient der finally-Block?", o: ["Sein Code läuft immer, egal ob ein Fehler auftrat", "Er läuft nur, wenn ein Fehler auftrat", "Er beendet das Programm", "Er fängt alle Fehler ab"], e: "finally nutzt man zum Aufräumen, z. B. eine Datei schließen. Er läuft mit und ohne Fehler." },
  { s: 3, t: "Enum", f: "Was gibt der Code aus?", c: ["enum Ampel { Rot, Gelb, Gruen }", "", "Console.WriteLine((int)Ampel.Gruen);"], o: ["2", "3", "Gruen", "1"], e: "Enum-Werte werden ab 0 durchnummeriert: Rot = 0, Gelb = 1, Gruen = 2." },
  { s: 3, t: "Objekte", f: "Was gibt der Code aus?", c: ["struct P { public int X; }", "", "P a = new P();", "P b = a;", "b.X = 5;", "Console.WriteLine(a.X);"], o: ["0", "5", "Fehler", "null"], e: "struct ist ein Werttyp: b = a kopiert die Daten. Bei einer class zeigten beide auf dasselbe Objekt (dann wäre es 5)." },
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
  { id: "grundlagen", name: "Grundlagen", t: ["Variablen", "Datentypen", "Operatoren", "Logik", "Bedingungen", "switch", "Umwandlung", "Konstanten"] },
  { id: "schleifen", name: "Schleifen", t: ["Schleifen"] },
  { id: "strings", name: "Strings, Arrays, Listen", t: ["Strings", "Arrays", "Listen"] },
  { id: "methoden", name: "Methoden und return", t: ["Methoden", "Unterprogramme", "return", "Parameter"] },
  { id: "ueberladung", name: "Signatur, Überladung, Standardparameter", t: ["Signatur", "Überladung", "Standardparameter"] },
  { id: "klassen", name: "Klassen und Konstruktor", t: ["Konstruktor", "Objekte", "Zugriff", "Null"] },
  { id: "static", name: "static", t: ["static"] },
  { id: "property", name: "Properties", t: ["Property"] },
  { id: "oop", name: "Vererbung, Interface, Fehler", t: ["Vererbung", "Interface", "Exceptions", "Enum"] },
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
    intro: `${alle.length} Fragen zu Grundlagen, Schleifen, Strings, Methoden, Konstruktoren, static, Properties, Überladung, Standardparametern und Vererbung. Lies den Code genau. ${stufe === "leicht" ? "Nach jeder Antwort gibt es eine Erklärung, und am Ende kannst du deine Fehler wiederholen." : "Bei einem Fehler hält die Zeit an, bis du auf „Weiter“ tippst."}`,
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
