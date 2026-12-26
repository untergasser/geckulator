/*
 * Geckulator - ui: all texts of the user interface in five languages
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: every text that the user sees or hears, in German, English, Spanish, French
 * and Chinese. A new text needs an entry in all five languages.
 * Not here: math symbols on keys such as "sin" or "π" (see keys.js). screen.js picks
 * the language.
 *
 * Fields of a language:
 *   name         the language in its own words, for the settings
 *   htmlLang     for the attribute "lang", used by screen readers and for the font
 *   decimalMark  "," or "." in results, in the input line and on the key
 *   keyLabels    words on keys, by the id in keys.js
 *   unitNames    units of the input that are written differently in this language
 *   keyNames     names of the keys for screen readers, by the id in keys.js
 *   display      names of the parts of the screen
 *   pages        names of the pages of the middle field, see pages.js
 *   views        the button that closes a view
 *   settings     the settings in the guide
 *   history      the view of the key "history"
 *   variables    a variable without a value
 *   formulas     the list of the key "formulas", names and symbols
 *   guide        the view of the key "guide": tabs, manual and info
 *   constants    the key "cons": names, descriptions and groups
 *   help         what a held key shows
 *   install      the tab "install" of the guide
 *   update       the banner for a new version
 *   errors       by the error code of the core; "{detail}" is replaced
 */
(function () {
  'use strict';

  const Geckulator = (globalThis.Geckulator = globalThis.Geckulator || {});
  const ui = (Geckulator.ui = Geckulator.ui || {});

  // Digit keys have the same name in every language.
  const DIGIT_NAMES = {};
  for (let digit = 0; digit <= 9; digit += 1) {
    DIGIT_NAMES[`digit${digit}`] = String(digit);
  }

  const german = {
    name: 'Deutsch',
    htmlLang: 'de',
    decimalMark: ',',
    keyLabels: {
      history: 'Verlauf',
      guide: 'Hilfe',
      conj: 'konj',
      decimal: '⇄0,5',
      formulas: 'Formeln',
      enter: 'Enter',
      ok: 'OK',
    },
    unitNames: { 'conj(': 'konj(' },
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Konstanten',
      history: 'Verlauf',
      guide: 'Hilfe',
      angle: 'Winkelmodus DEG oder RAD umschalten',
      format: 'Zahlenformat umschalten: normal, wissenschaftlich, technisch, hexadezimal',
      memoryRecall: 'Speicher M einfügen',
      memoryStore: 'Ergebnis in den Speicher',
      memoryAdd: 'Ergebnis zum Speicher addieren',
      memorySubtract: 'Ergebnis vom Speicher abziehen',
      memoryClear: 'Speicher löschen',
      sin: 'Sinus',
      cos: 'Kosinus',
      tan: 'Tangens',
      ln: 'Natürlicher Logarithmus',
      log: 'Logarithmus zur Basis 10',
      logBase: 'Logarithmus zu beliebiger Basis',
      log2: 'Logarithmus zur Basis 2',
      exp2: '2 hoch',
      power: 'x hoch y',
      sqrt: 'Quadratwurzel',
      square: 'Quadrat',
      percent: 'Prozent',
      open: 'Klammer auf',
      close: 'Klammer zu',
      semicolon: 'Trennzeichen Semikolon',
      fraction: 'Bruchstrich',
      decimal: 'Als Bruch oder Dezimalzahl anzeigen',
      formulas: 'Formeln',
      enter: 'Wert bestätigen',
      ok: 'Formel speichern',
      delete: 'Löschen',
      clear: 'Alles löschen',
      multiply: 'Mal',
      divide: 'Geteilt durch',
      add: 'Plus',
      subtract: 'Minus',
      sign: 'Vorzeichen wechseln',
      comma: 'Komma',
      exponent: 'Zehnerexponent',
      equals: 'Ergibt',
      arcsin: 'Arkussinus',
      arccos: 'Arkuskosinus',
      arctan: 'Arkustangens',
      exp: 'e hoch',
      exp10: '10 hoch',
      reciprocal: 'Kehrwert',
      cube: 'Hoch 3',
      cbrt: 'Kubikwurzel',
      root: 'x-te Wurzel',
      factorial: 'Fakultät',
      combinations: 'Kombinationen n über r',
      permutations: 'Permutationen',
      i: 'Imaginäre Einheit i',
      polar: 'Winkel für die Polarform',
      abs: 'Betrag',
      arg: 'Argument',
      conj: 'Konjugiert komplex',
      re: 'Realteil',
      im: 'Imaginärteil',
      pi: 'Pi',
      e: 'Eulersche Zahl e',
      ans: 'Letztes Ergebnis Ans',
      complexFormat: 'Komplexe Zahlen als a+bi oder r∠φ anzeigen',
      store: 'In Variable speichern',
      clearVariables: 'Variablen A bis Y leeren',
      variableA: 'Variable A',
      variableB: 'Variable B',
      variableC: 'Variable C',
      variableD: 'Variable D',
      variableX: 'Variable X',
      variableY: 'Variable Y',
      hexA: 'Hexadezimalziffer A',
      hexB: 'Hexadezimalziffer B',
      hexC: 'Hexadezimalziffer C',
      hexD: 'Hexadezimalziffer D',
      hexE: 'Hexadezimalziffer E',
      hexF: 'Hexadezimalziffer F',
      sinh: 'Sinus hyperbolicus',
      cosh: 'Kosinus hyperbolicus',
      tanh: 'Tangens hyperbolicus',
      arsinh: 'Areasinus hyperbolicus',
      arcosh: 'Areakosinus hyperbolicus',
      artanh: 'Areatangens hyperbolicus',
    },
    display: {
      area: 'Anzeige',
      input: 'Eingabe',
      empty: 'leer',
      cursorLeft: 'Cursor nach links',
      cursorRight: 'Cursor nach rechts',
      memory: 'M',
      formats: { normal: 'NORM', sci: 'SCI', eng: 'ENG', hex: 'HEX' },
      settingKeys: 'Obere Tastenreihe',
      functionKeys: 'Funktionstasten',
      numberKeys: 'Zahlen und Rechenzeichen',
    },
    pages: {
      start: 'Grundfunktionen',
      left: 'Hyperbelfunktionen, freie Basis',
      right: 'Zählen, Umkehrfunktionen, Basis e und 3',
      memory: 'Speicher und Variablen',
      complex: 'Komplexe Zahlen, Basis 2 und HEX-Ziffern',
    },
    views: { close: 'Schließen' },
    settings: {
      reset: {
        title: 'Zurücksetzen',
        defaults: 'Auf Standard zurücksetzen',
        defaultsHint:
          'Winkelmodus, Zahlenformat, komplexe Zahlen und Sprache wie beim ersten Start. ' +
          'Gespeichertes bleibt.',
        all: 'Vollständig zurücksetzen',
        allHint:
          'Löscht auch alles Gespeicherte: Variablen, Speicher, Verlauf, eigene Formeln und die ' +
          'zuletzt benutzten Konstanten.',
        question: 'Wirklich alles löschen? Das lässt sich nicht rückgängig machen.',
        yes: 'Ja, alles löschen',
        no: 'Abbrechen',
      },
      angleMode: 'Winkelmodus',
      numberFormat: 'Zahlenformat',
      complexFormat: 'Komplexe Zahlen',
      language: 'Sprache',
      values: {
        DEG: 'Grad (DEG)',
        RAD: 'Bogenmaß (RAD)',
        normal: 'Normal',
        sci: 'Wissenschaftlich',
        eng: 'Technisch',
        hex: 'Hexadezimal (HEX)',
        rect: 'a+bi',
        polar: 'r∠φ',
      },
    },
    history: {
      title: 'Verlauf',
      empty: 'Noch nichts berechnet.',
      remove: 'Eintrag löschen',
      clear: 'Verlauf löschen',
    },
    variables: { empty: 'leer' },
    formulas: {
      title: 'Formeln',
      hint: 'Werte nacheinander eingeben und mit „Enter“ bestätigen. ◀ geht zurück, AC bricht ab.',
      names: {
        pq: 'pq-Formel',
        abc: 'Mitternachtsformel',
        hypotenuse: 'Pythagoras: Hypotenuse',
        leg: 'Pythagoras: Kathete',
        circle: 'Kreis',
        sphere: 'Kugel',
        cylinder: 'Zylinder',
        triangle: 'Dreieck',
        interest: 'Zinseszins',
        ruleOfThree: 'Dreisatz',
        speed: 'Geschwindigkeit',
        fall: 'Freier Fall (s, m)',
        force: 'Kraft',
        kinetic: 'Bewegungsenergie',
        ohm: 'Ohmsches Gesetz und Leistung',
        density: 'Dichte',
        amount: 'Stoffmenge',
        weighOut: 'Einwaage (mol/l, l, g/mol)',
        dilution: 'Verdünnung',
        gas: 'Ideales Gas (Pa, K, m³)',
        ph: 'pH-Wert (25 °C)',
        pcr: 'PCR-Kopien',
        dnaCopies: 'DNA-Kopienzahl (ng, bp)',
        dnaConc: 'DNA-Konzentration (ng/µl)',
        doubling: 'Verdopplungszeit',
        hardyWeinberg: 'Hardy-Weinberg',
      },
      explain: 'Erklärung',
      method: 'So wird gerechnet',
      // For each formula: what it is for, how it is calculated and an example.
      explanations: {
        pq: [
          'Löst quadratische Gleichungen der Form x² + p·x + q = 0. p ist die Zahl vor x, q ' +
            'die Zahl ohne x. Steht vor x² noch eine Zahl, teile vorher alle Glieder durch sie.',
          'x₁,₂ = −p/2 ± √((p/2)² − q). Ist der Wert unter der Wurzel positiv, gibt es zwei ' +
            'Lösungen, ist er 0, eine doppelte, ist er negativ, zwei komplexe. Liegen die ' +
            'Lösungen weit auseinander, wird die kleinere als q ÷ (die größere) berechnet, damit ' +
            'keine Stellen verloren gehen.',
          'p = −3, q = 2: x₁,₂ = 1,5 ± √(1,5² − 2) = 1,5 ± 0,5, also x₁ = 2 und x₂ = 1.',
        ],
        abc: [
          'Löst a·x² + b·x + c = 0. a darf nicht 0 sein, sonst ist die Gleichung nicht ' +
            'quadratisch.',
          'x₁,₂ = (−b ± √(b² − 4·a·c)) ÷ (2·a). Der Rechner teilt zuerst durch a und rechnet ' +
            'dann wie bei der pq-Formel mit p = b ÷ a und q = c ÷ a. Das Ergebnis ist dasselbe.',
          'a = 2, b = −6, c = 4: p = −3, q = 2, also x₁ = 2 und x₂ = 1.',
        ],
        hypotenuse: [
          'Im rechtwinkligen Dreieck ist c die längste Seite, gegenüber dem rechten Winkel. a ' +
            'und b sind die beiden Katheten, die den rechten Winkel bilden.',
          'c = √(a² + b²): beide Katheten quadrieren, addieren und daraus die Wurzel ziehen.',
          'a = 3, b = 4: c = √(9 + 16) = √25 = 5.',
        ],
        leg: [
          'Berechnet in einem rechtwinkligen Dreieck eine Kathete a. c ist die Hypotenuse ' +
            '(gegenüber dem rechten Winkel), b die andere Kathete.',
          'a = √(c² − b²): b² von c² abziehen und die Wurzel ziehen. Ist b länger als c, gibt ' +
            'es kein solches Dreieck, und das Ergebnis ist eine imaginäre Zahl.',
          'c = 5, b = 3: a = √(25 − 9) = √16 = 4.',
        ],
        circle: [
          'Fläche A und Umfang U eines Kreises mit dem Radius r (dem halben Durchmesser).',
          'A = π·r² und U = 2·π·r. π ist etwa 3,14159.',
          'r = 5: A = π·25 ≈ 78,54 und U = 10·π ≈ 31,42.',
        ],
        sphere: [
          'Volumen V und Oberfläche O einer Kugel mit dem Radius r.',
          'V = 4⁄3·π·r³ (erst 4·π·r³, dann durch 3) und O = 4·π·r².',
          'r = 2: V = 4·π·8 ÷ 3 ≈ 33,51 und O = 4·π·4 ≈ 50,27.',
        ],
        cylinder: [
          'Volumen V eines Zylinders mit dem Radius r und der Höhe h.',
          'V = π·r²·h: die runde Grundfläche π·r² mal die Höhe.',
          'r = 2, h = 5: V = π·4·5 ≈ 62,83.',
        ],
        triangle: [
          'Fläche A eines Dreiecks mit der Grundseite a und der Höhe h darauf.',
          'A = a·h ÷ 2: die halbe Fläche des Rechtecks mit den Seiten a und h.',
          'a = 3, h = 4: A = 3·4 ÷ 2 = 6.',
        ],
        interest: [
          'Endkapital Kₙ, wenn das Anfangskapital K₀ n Jahre lang mit p % Zinsen im Jahr ' +
            'wächst und die Zinsen mitverzinst werden.',
          'Kₙ = K₀·(1 + p ÷ 100)ⁿ: In jedem Jahr wird das Kapital mit 1 + p ÷ 100 malgenommen.',
          'K₀ = 1000, p = 5, n = 2: Kₙ = 1000·1,05² = 1102,5.',
        ],
        ruleOfThree: [
          'Dreisatz für Größen, die im gleichen Verhältnis wachsen: Zu a gehört b. Gesucht ist ' +
            'x, das zu c gehört.',
          'x = b·c ÷ a: Das ist dasselbe wie erst den Wert für 1 berechnen (b ÷ a) und dann ' +
            'mal c.',
          '3 kg kosten 4,50 €, was kosten 5 kg? a = 3, b = 4,5, c = 5: x = 4,5·5 ÷ 3 = 7,5 €.',
        ],
        speed: [
          'Durchschnittsgeschwindigkeit v aus Strecke s und Zeit t. Mit s in m und t in s ist ' +
            'v in m/s. Mal 3,6 ergibt km/h.',
          'v = s ÷ t.',
          's = 100, t = 8: v = 12,5 m/s, das sind 45 km/h.',
        ],
        fall: [
          'Freier Fall aus der Ruhe ohne Luftwiderstand: Nach der Zeit t (in s) ist der Körper ' +
            'h Meter gefallen und v m/s schnell.',
          'h = g·t² ÷ 2 und v = g·t, mit der Fallbeschleunigung g = 9,80665 m/s².',
          't = 3: h = 9,80665·9 ÷ 2 ≈ 44,13 m und v ≈ 29,42 m/s.',
        ],
        force: [
          'Kraft F, die eine Masse m mit a beschleunigt (2. Gesetz von Newton). m in kg und a ' +
            'in m/s² geben F in Newton (N).',
          'F = m·a. Für die Gewichtskraft nimm für a die Fallbeschleunigung 9,81 m/s².',
          'm = 1500, a = 2: F = 3000 N.',
        ],
        kinetic: [
          'Bewegungsenergie E einer Masse m mit der Geschwindigkeit v. m in kg und v in m/s ' +
            'geben E in Joule (J).',
          'E = m·v² ÷ 2. Doppelt so schnell bedeutet viermal so viel Energie.',
          'm = 1500, v = 20 (72 km/h): E = 1500·400 ÷ 2 = 300000 J = 300 kJ.',
        ],
        ohm: [
          'Spannung U (in V) und Leistung P (in W) an einem Widerstand R (in Ω), durch den der ' +
            'Strom I (in A) fließt.',
          'U = R·I (ohmsches Gesetz) und P = U·I, also P = R·I².',
          'R = 100, I = 0,5: U = 50 V und P = 25 W.',
        ],
        density: [
          'Dichte ρ: wie viel Masse m in einem Volumen V steckt. m in g und V in cm³ geben ρ ' +
            'in g/cm³.',
          'ρ = m ÷ V.',
          'm = 270, V = 100: ρ = 2,7 g/cm³, so dicht ist Aluminium.',
        ],
        amount: [
          'Stoffmenge n (in mol) einer Masse m (in g) mit der molaren Masse M (in g/mol).',
          'n = m ÷ M.',
          'Kochsalz, M = 58,44: m = 5,844 g sind n = 0,1 mol.',
        ],
        weighOut: [
          'Wie viel Substanz du für eine Lösung einwiegst: c ist die gewünschte Konzentration ' +
            '(mol/l), V das Volumen (l), M die molare Masse (g/mol).',
          'm = c·V·M: erst die Stoffmenge c·V (in mol), dann mal M. Das Ergebnis ist in g.',
          '500 ml Kochsalzlösung mit 0,15 mol/l: c = 0,15, V = 0,5, M = 58,44: m ≈ 4,38 g.',
        ],
        dilution: [
          'Verdünnen: Wie viel Volumen V₁ der Stammlösung mit der Konzentration c₁ brauchst du ' +
            'für das Volumen V₂ mit der Konzentration c₂?',
          'V₁ = c₂·V₂ ÷ c₁, weil die Stoffmenge gleich bleibt (c₁·V₁ = c₂·V₂). Danach mit ' +
            'Lösungsmittel auf V₂ auffüllen. c₁ und c₂ in derselben Einheit, V₁ hat die Einheit ' +
            'von V₂.',
          'Stammlösung 10-fach, gewünscht 100 ml 1-fach: c₁ = 10, c₂ = 1, V₂ = 100: V₁ = 10 ' +
            'ml, dazu 90 ml Wasser.',
        ],
        gas: [
          'Volumen V eines idealen Gases mit der Stoffmenge n (mol), der Temperatur T (K) und ' +
            'dem Druck p (Pa). T = °C + 273,15.',
          'V = n·R·T ÷ p mit der Gaskonstante R = 8,314 J/(mol·K). V kommt in m³ heraus, 1 m³ ' +
            '= 1000 l.',
          '1 mol bei 0 °C und 101325 Pa: V = 8,314·273,15 ÷ 101325 ≈ 0,0224 m³ = 22,4 l.',
        ],
        ph: [
          'pH- und pOH-Wert aus der Konzentration der H⁺-Ionen c(H⁺) in mol/l, bei 25 °C.',
          'pH = −log(c(H⁺)) (Zehnerlogarithmus) und pOH = 14 − pH. Unter 7 ist die Lösung ' +
            'sauer, über 7 basisch. Bei einer starken Säure wie HCl ist c(H⁺) die Konzentration ' +
            'der Säure.',
          'c(H⁺) = 0,001: pH = 3 und pOH = 11.',
        ],
        pcr: [
          'Kopien N nach n PCR-Zyklen, ausgehend von N₀ Kopien. E ist die Effizienz in ' +
            'Prozent: 100 % bedeutet Verdopplung in jedem Zyklus.',
          'N = N₀·(1 + E ÷ 100)ⁿ. Das gilt nur in der exponentiellen Phase, später wird die ' +
            'PCR langsamer.',
          'N₀ = 100, E = 100, n = 10: N = 100·2¹⁰ = 102400.',
        ],
        dnaCopies: [
          'Anzahl N der DNA-Moleküle in m Nanogramm doppelsträngiger DNA mit der Länge L in ' +
            'Basenpaaren (bp).',
          'Die Masse in g ist m·10⁻⁹, die molare Masse L·650 g/mol. Masse ÷ molare Masse ist ' +
            'die Stoffmenge in mol, mal die Avogadro-Konstante 6,022·10²³ sind das die Moleküle.',
          'm = 1, L = 1000: N = 10⁻⁹ ÷ 650000 · 6,022·10²³ ≈ 9,26·10⁸.',
        ],
        dnaConc: [
          'Konzentration c (ng/µl) doppelsträngiger DNA aus der Absorption A₂₆₀ bei 260 nm ' +
            '(Schichtdicke 1 cm). F ist der Verdünnungsfaktor der gemessenen Probe (unverdünnt: ' +
            '1).',
          'c = A₂₆₀·50·F: A₂₆₀ = 1 entspricht 50 ng/µl doppelsträngiger DNA. Für RNA wären es ' +
            '40, für einzelsträngige DNA 33 ng/µl.',
          'A₂₆₀ = 0,25, Probe 1:20 verdünnt (F = 20): c = 0,25·50·20 = 250 ng/µl.',
        ],
        doubling: [
          'Verdopplungszeit t₂ beim exponentiellen Wachstum: In der Zeit t werden aus N₀ genau ' +
            'N (Zellen, optische Dichte, …).',
          'Die Zahl der Verdopplungen ist ln(N ÷ N₀) ÷ ln 2, also t₂ = t·ln 2 ÷ ln(N ÷ N₀). t₂ ' +
            'hat dieselbe Einheit wie t.',
          'N₀ = 100, N = 800, t = 6 Stunden: 3 Verdopplungen, also t₂ = 2 Stunden.',
        ],
        hardyWeinberg: [
          'Ein Gen mit zwei Allelen, dominant (Anteil p) und rezessiv (Anteil q), p + q = 1. ' +
            'q² ist der Anteil der reinerbig Rezessiven, zum Beispiel der Erkrankten. Gilt in ' +
            'großen Populationen mit zufälliger Paarung, ohne Auslese, Mutation und Wanderung.',
          'q = √(q²), p = 1 − q, und der Anteil der Mischerbigen (Träger) ist 2pq = 2·(1 − ' +
            'q)·q.',
          '1 von 2500 ist erkrankt, q² = 0,0004: q = 0,02 und 2pq = 0,0392, also etwa 4 % ' +
            'Träger.',
        ],
      },
      newFormula: 'Neue Formel',
      remove: 'Formel löschen',
      draftHint: 'Mit A–D, X, Y tippen, dann OK',
      // Variables and results written differently in this language.
      symbols: {
        capital: 'K₀',
        endCapital: 'Kₙ',
        circumference: 'U',
        surface: 'O',
        distance: 's',
        voltage: 'U',
      },
      tabs: {
        math: 'Mathe', physics: 'Physik', chemistry: 'Chemie', biology: 'Bio', own: 'Eigene',
      },
    },
    guide: {
      title: 'Hilfe',
      tabs: { manual: 'Hilfe', info: 'Info', settings: 'Einstellungen', install: 'Installieren' },
      // [title, paragraph, paragraph, ...]
      manual: [
        [
          'So rechnest du',
          'Tippe die Rechnung so ein, wie du sie im Heft schreibst, zum Beispiel 3 + 4 × 2, und ' +
            'dann =. Punkt geht vor Strich, es kommt also 11 heraus.',
          'Schon beim Tippen zeigt die Anzeige unter der Eingabe eine Vorschau. Nach = beginnt ' +
            'eine Ziffer eine neue Rechnung, + − × ÷ rechnen mit dem Ergebnis (Ans) weiter.',
        ],
        [
          'Korrigieren',
          'DEL löscht das Zeichen links vom Cursor, AC die ganze Eingabe. Den Cursor setzt du ' +
            'mit ◀ und ▶ oder durch Antippen der Eingabe.',
        ],
        [
          'Die Mitte verschieben',
          'Die drei Tastenreihen in der Mitte kann man austauschen: mit dem Finger wischen, am ' +
            'Computer mit gedrückter Maustaste ziehen. Die oberste Reihe bleibt.',
          'Nach rechts wischen: sinh, cosh, tanh und Tasten mit eigener Basis (ˣ√y, xʸ, logₓ).',
          'Nach links wischen: n!, nCr, nPr, arcsin, arccos, arctan und ³√, x³, ln, eˣ.',
          'Nach unten wischen: Speicher M, die Variablen und arsinh, arcosh, artanh.',
          'Nach oben wischen: komplexe Zahlen, log₂, 2ˣ und die HEX-Ziffern A–F.',
          'Nach einem Tastendruck kommt von selbst wieder die Grundseite.',
        ],
        [
          'Klammern',
          'Was in Klammern steht, wird zuerst gerechnet. Jede Klammerebene hat ihre eigene ' +
            'Farbe, so siehst du, welche Klammern zusammengehören. Am Ende darfst du „)“ ' +
            'weglassen.',
        ],
        [
          'Prozent',
          '50 % ist 50 ÷ 100, also 0,5. Nach + oder − zählt der Anteil: 200 + 10 % ergibt 220, ' +
            '200 − 25 % ergibt 150.',
        ],
        [
          'Brüche',
          'Tippe erst den Zähler, dann a/b, dann den Nenner: 1 a/b 2 + 1 a/b 3 ergibt 5⁄6. Der ' +
            'Bruchstrich bindet stärker als × und ÷, darum ist 1⁄2 ÷ 3⁄4 = 2⁄3.',
          'Das Ergebnis erscheint als Bruch. ⇄0,5 zeigt es als Dezimalzahl und wieder zurück. ' +
            'Gemischte Zahlen tippst du als Summe, zum Beispiel 2 + 1⁄3. Mit Wurzeln, sin oder π ' +
            'wird das Ergebnis eine Dezimalzahl.',
        ],
        [
          'Potenzen, Wurzeln, Logarithmen',
          'x² und x³ rechnen die Zahl davor hoch 2 oder 3. Bei xʸ tippst du erst die Basis, dann ' +
            'die Hochzahl. Bei ˣ√y zuerst, die wievielte Wurzel du willst, dann die Zahl.',
          'log fragt „10 hoch was?“, ln „e hoch was?“ und log₂ „2 hoch was?“. Mit logₓ wählst du ' +
            'die Basis selbst: log(81;3) ist 4, denn 3⁴ = 81.',
        ],
        [
          'Winkelfunktionen',
          'Oben siehst du, ob DEG (Grad, ein Kreis hat 360°) oder RAD (Bogenmaß, ein Kreis hat ' +
            '2π) gilt. In der Schule rechnet man meist in DEG.',
          'sin, cos und tan geben zu einem Winkel das Seitenverhältnis im rechtwinkligen Dreieck ' +
            'an. arcsin, arccos und arctan finden umgekehrt den Winkel. Halte eine Taste ' +
            'gedrückt, dann siehst du die Zeichnung.',
        ],
        [
          'Fakultät und Zählen',
          'n! = 1×2×…×n. nCr zählt Auswahlen ohne Reihenfolge, zum Beispiel beim Lotto: 49 nCr 6 ' +
            '= 13983816. nPr zählt Auswahlen, bei denen die Reihenfolge wichtig ist.',
        ],
        [
          'Speicher und Variablen',
          'Wische die Mitte nach unten. MS legt das Ergebnis in den Speicher M, M+ zählt dazu, ' +
            'M− zieht ab, MR holt M in die Eingabe, MC leert M.',
          'STO und dann A, B, C, D, X oder Y speichert in einer Variablen. Die Werte stehen auf ' +
            'den Tasten. Die Löschtaste „A–Y“ leert alle Variablen.',
        ],
        [
          'Verlauf',
          'Die Taste „Verlauf“ oben zeigt die letzten Rechnungen. Antippen holt eine zurück in ' +
            'die Eingabe.',
        ],
        [
          'Komplexe Zahlen',
          'i ist die Zahl mit i² = −1. Damit hat auch √(−4) ein Ergebnis: 2i. Die Tasten dafür ' +
            'holst du mit einem Wisch nach oben.',
          'Mit der Taste oben (a+bi oder r∠φ) wählst du, ob du Real- und Imaginärteil oder Länge ' +
            'und Winkel siehst. Normale Zahlen bleiben gleich.',
        ],
        [
          'Konstanten',
          '„cons“ zeigt wichtige Werte wie die Lichtgeschwindigkeit c. Antippen setzt einen ein, ' +
            'die zuletzt benutzten stehen oben. Halte eine Konstante gedrückt, um Wert und ' +
            'Einheit zu sehen.',
        ],
        [
          'Formeln',
          'Die Taste „Formeln“ unter „Hilfe“ zeigt Formeln, nach Reitern sortiert: Mathe, ' +
            'Physik, Chemie, Bio und deine eigenen. Wähle eine aus, dann fragt der Rechner die ' +
            'Werte nacheinander ab. Tippe jeden ein und drücke „Enter“. Statt einer Zahl geht ' +
            'auch eine Rechnung.',
          '◀ geht einen Wert zurück, AC verlässt die Formel. Nach dem letzten Wert erscheint das ' +
            'Ergebnis, bei der pq-Formel beide Lösungen. Ans ist danach das erste Ergebnis.',
          'Mit „Neue Formel“ legst du eigene an: Tippe eine Rechnung mit A, B, C, D, X oder Y ' +
            '(Mitte nach unten wischen) und drücke OK. Sie steht unter „Eigene“, die zuletzt ' +
            'benutzte zuerst, ✕ löscht sie. ' +
            'Der Rechner setzt die Werte nur ein, er stellt die Formel nicht um.',
        ],
        [
          'Sehr große und kleine Zahlen',
          'EXP heißt „mal 10 hoch“: 3 EXP 8 ist 3×10⁸.',
          'Die Taste oben (NORM, SCI, ENG oder HEX) wählt die Schreibweise: normal, SCI (eine ' +
            'Stelle vor dem Komma), ENG (Hochzahl in Dreierschritten, passend zu Kilo und Milli) ' +
            'oder HEX.',
        ],
        [
          'Hexadezimalzahlen',
          'Im Format HEX rechnest du zur Basis 16, mit den Ziffern 0–9 und A–F (A = 10, F = 15). ' +
            'A bis F liegen auf der Seite, die du mit einem Wisch nach oben holst, am Computer ' +
            'tippst du a bis f.',
          'HEX zeigt nur ganze Zahlen. Vor jeder HEX-Zahl steht grau 0x, eine Zahl ohne 0x ist ' +
            'dezimal. Eine getippte Zahl behält beim Umschalten ihre Basis.',
        ],
        [
          'Erklärungen zu jeder Taste',
          'Halte eine Taste gedrückt: Es erscheint, was sie tut, mit Beispiel. Die Taste wird ' +
            'dabei nicht ausgelöst.',
        ],
        [
          'Tastatur',
          'Am Computer kannst du auch tippen: Ziffern, + − * /, ^ und Klammern, p für π, Enter ' +
            'für =, Esc für AC.',
        ],
      ],
      info: {
        about: 'Geckulator ist ein wissenschaftlicher Taschenrechner, der auch mit komplexen ' +
          'Zahlen rechnet. Er läuft im Browser, lässt sich wie eine App installieren und ' +
          'funktioniert dann ohne Internet.',
        version: 'Version',
        web: 'Webseite',
        license: 'Lizenz',
        summary: 'Freie Software unter der GNU General Public License, Version 3 oder neuer: Du ' +
          'darfst sie nutzen, ändern und weitergeben, ohne Garantie. Der Lizenztext folgt auf ' +
          'Englisch.',
        math: 'Rechnet mit math.js (Apache-2.0). Keine Cookies, kein Tracking, keine Daten an ' +
          'fremde Server.',
      },
    },
    constants: {
      title: 'Konstanten',
      close: 'Abbrechen',
      recent: 'Zuletzt benutzt',
      groups: {
        math: 'Mathematik',
        physics: 'Physik',
        chemistry: 'Chemie',
        astronomy: 'Astronomie',
        biology: 'Biologie',
      },
      note: 'Halte eine Taste, um Wert und Einheit zu sehen. Physik und Chemie nach CODATA 2022.',
      // [name, short name on the key] by the id in core.CONSTANT_GROUPS.
      names: {
        pi: ['Kreiszahl π', 'Pi'],
        e: ['Eulersche Zahl e', 'Euler'],
        i: ['Imaginäre Einheit i', 'Imaginär'],
        phi: ['Goldener Schnitt', 'Goldzahl'],
        gamma: ['Euler-Mascheroni-Konstante', 'Euler-M.'],
        zeta3: ['Apéry-Konstante ζ(3)', 'Apéry'],
        delta: ['Feigenbaum-Konstante', 'Feigenb.'],
        c: ['Lichtgeschwindigkeit im Vakuum', 'Licht'],
        h: ['Plancksches Wirkungsquantum', 'Planck'],
        hbar: ['Reduziertes Wirkungsquantum', 'Planck/2π'],
        G: ['Gravitationskonstante', 'Gravit.'],
        g: ['Normfallbeschleunigung', 'Schwere'],
        qe: ['Elementarladung', 'Ladung'],
        eV: ['Elektronenvolt', 'El.-Volt'],
        me: ['Masse des Elektrons', 'Elektron'],
        mmu: ['Masse des Myons', 'Myon'],
        mp: ['Masse des Protons', 'Proton'],
        mn: ['Masse des Neutrons', 'Neutron'],
        eps0: ['Elektrische Feldkonstante', 'El. Feld'],
        mu0: ['Magnetische Feldkonstante', 'Mag. Feld'],
        ke: ['Coulomb-Konstante', 'Coulomb'],
        k: ['Boltzmann-Konstante', 'Boltzm.'],
        sigma: ['Stefan-Boltzmann-Konstante', 'Stefan-B.'],
        alpha: ['Feinstrukturkonstante', 'Feinstr.'],
        a0: ['Bohrscher Radius', 'Bohr'],
        Rinf: ['Rydberg-Konstante', 'Rydberg'],
        muB: ['Bohrsches Magneton', 'Magneton'],
        muN: ['Kernmagneton', 'Kern'],
        Phi0: ['Magnetisches Flussquant', 'Flussq.'],
        wien: ['Wiensche Verschiebungskonstante', 'Wien'],
        lPl: ['Planck-Länge', 'Planck-L.'],
        mPl: ['Planck-Masse', 'Planck-M.'],
        tPl: ['Planck-Zeit', 'Planck-Z.'],
        NA: ['Avogadro-Konstante', 'Avogadro'],
        R: ['Universelle Gaskonstante', 'Gas'],
        F: ['Faraday-Konstante', 'Faraday'],
        u: ['Atomare Masseneinheit', 'At. Masse'],
        Vm: ['Molvolumen eines idealen Gases bei 0 °C und 101325 Pa', 'Molvol.'],
        V25: ['Molvolumen eines idealen Gases bei 25 °C und 101325 Pa', 'Mol 25°C'],
        T0: ['Nullpunkt der Celsius-Skala', '0 °C'],
        atm: ['Normaldruck', 'Luftdruck'],
        cal: ['Kalorie', 'Kalorie'],
        Kw: ['Ionenprodukt des Wassers', 'Wasser'],
        au: ['Astronomische Einheit', 'AE'],
        ly: ['Lichtjahr', 'Lichtjahr'],
        pc: ['Parsec', 'Parsec'],
        yr: ['Julianisches Jahr', 'Jahr'],
        Msun: ['Sonnenmasse', 'Sonne'],
        Rsun: ['Sonnenradius', 'R Sonne'],
        Lsun: ['Leuchtkraft der Sonne', 'Leucht.'],
        Mearth: ['Erdmasse', 'Erde'],
        Rearth: ['Mittlerer Erdradius', 'Erdradius'],
        Mmoon: ['Mondmasse', 'Mond'],
        dmoon: ['Mittlerer Abstand Erde–Mond', 'Mondabst.'],
        Mbp: ['Mittlere Molmasse eines Basenpaars (DNA)', 'je bp'],
        Mnt: ['Mittlere Molmasse eines Nukleotids (DNA)', 'je nt'],
        Maa: ['Mittlere Molmasse einer Aminosäure', 'je AS'],
      },
      // What a constant is, shown when its key is held.
      about: {
        pi: 'Umfang eines Kreises geteilt durch seinen Durchmesser, bei jedem Kreis gleich.',
        e: 'Basis des natürlichen Logarithmus. Sie taucht auf, wo etwas gleichmäßig wächst oder ' +
          'zerfällt.',
        i: 'Die imaginäre Einheit mit i² = −1, Grundlage der komplexen Zahlen.',
        phi: 'Goldener Schnitt: eine Strecke so geteilt, dass Ganzes ÷ großer Teil = großer ÷ ' +
          'kleiner Teil.',
        gamma: 'Der Wert, dem 1 + 1/2 + … + 1/n − ln n immer näher kommt.',
        zeta3: 'Die unendliche Summe 1 + 1/2³ + 1/3³ + 1/4³ + …',
        delta: 'Wie schnell sich bei manchen Systemen die Periode verdoppelt, bis Chaos entsteht.',
        c: 'So schnell ist Licht im Vakuum, das Tempolimit der Natur. Der Meter ist damit ' +
          'festgelegt.',
        h: 'Energie eines Lichtteilchens: E = h × Frequenz.',
        hbar: 'h geteilt durch 2π, die Einheit des Drehimpulses in der Quantenphysik.',
        G: 'Wie stark sich Massen anziehen: Kraft F = G m₁ m₂ ÷ r².',
        g: 'Genormte Fallbeschleunigung: So viel wird ein fallender Körper je Sekunde schneller.',
        qe: 'Ladung eines Protons. Ein Elektron hat dieselbe, aber negativ.',
        eV: 'Energie, die ein Elektron durch 1 Volt Spannung bekommt, in Joule.',
        me: 'Masse eines ruhenden Elektrons, des leichten negativen Teilchens im Atom.',
        mmu: 'Das Myon ist wie ein schweres Elektron (≈ 207-mal schwerer), zerfällt aber schnell.',
        mp: 'Masse eines ruhenden Protons, eines positiven Teilchens im Atomkern.',
        mn: 'Masse eines ruhenden Neutrons, eines ungeladenen Teilchens im Atomkern.',
        eps0: 'Steht im Coulomb-Gesetz und verbindet Ladung und elektrisches Feld.',
        mu0: 'Verbindet einen elektrischen Strom mit dem Magnetfeld, das er erzeugt.',
        ke: 'Kraft zwischen zwei Ladungen (Coulomb-Gesetz): F = k_e q₁ q₂ ÷ r².',
        k: 'Verbindet Temperatur und Energie: Teilchen haben etwa die Energie k_B × T.',
        sigma: 'Ein heißer schwarzer Körper strahlt die Leistung σ A T⁴ ab (A: Fläche, T: ' +
          'Temperatur).',
        alpha: 'Stärke der elektromagnetischen Kraft, eine reine Zahl ≈ 1/137.',
        a0: 'Typischer Abstand des Elektrons vom Kern im Wasserstoffatom.',
        Rinf: 'Bestimmt, welche Farben (Wellenlängen) Wasserstoff aussendet.',
        muB: 'Natürliche Einheit für den Magnetismus eines Elektrons.',
        muN: 'Natürliche Einheit für den Magnetismus von Atomkernen.',
        Phi0: 'Kleinster magnetischer Fluss durch einen supraleitenden Ring: h ÷ 2e.',
        wien: 'λ_max = b ÷ T: Bei dieser Wellenlänge strahlt ein Körper mit der Temperatur T am ' +
          'stärksten.',
        lPl: 'Winzige Länge, unterhalb der unsere Physik nicht mehr reicht: √(ħG ÷ c³).',
        mPl: 'Massenskala, bei der Quanten und Schwerkraft beide wichtig werden: √(ħc ÷ G).',
        tPl: 'So lange braucht das Licht für eine Planck-Länge.',
        NA: 'So viele Teilchen sind in 1 Mol eines Stoffes.',
        R: 'Die Gaskonstante im Gesetz für ideale Gase: p V = n R T.',
        F: 'Ladung von 1 Mol Elektronen, wichtig bei der Elektrolyse.',
        u: '1/12 der Masse eines ¹²C-Atoms, die Einheit der Atommassen.',
        Vm: 'So viel Platz braucht 1 Mol ideales Gas bei 0 °C und 1013 hPa.',
        V25: 'So viel Platz braucht 1 Mol ideales Gas bei 25 °C und 1013 hPa.',
        T0: '0 °C in Kelvin: Kelvin = °C + diese Zahl.',
        atm: 'Normaler Luftdruck auf Höhe des Meeres.',
        cal: 'Energie einer Kalorie in Joule (thermochemisch). 1 kcal = 1000 cal.',
        Kw: '[H⁺]·[OH⁻] in reinem Wasser bei 25 °C (gerundet), daher pH 7.',
        au: 'Mittlerer Abstand Erde–Sonne, heute als fester Wert definiert.',
        ly: 'Die Strecke, die das Licht in einem Jahr zurücklegt: eine Länge, keine Zeit.',
        pc: 'Abstand, aus dem 1 AE unter dem Winkel 1 Bogensekunde erscheint.',
        yr: 'Ein julianisches Jahr mit 365,25 Tagen, in Sekunden.',
        Msun: 'Masse der Sonne, in der Astronomie oft die Einheit für Massen.',
        Rsun: 'Radius der Sonne, ein fester Vergleichswert der IAU.',
        Lsun: 'Leistung, die die Sonne abstrahlt (Vergleichswert der IAU).',
        Mearth: 'Masse der Erde, der Vergleichswert für Planeten.',
        Rearth: 'Mittlerer Radius der Erde (an den Polen ist sie etwas flacher).',
        Mmoon: 'Masse des Mondes, etwa 1/81 der Erde.',
        dmoon: 'Mittlerer Abstand Erde–Mond (große Halbachse), etwa 30 Erddurchmesser.',
        Mbp: 'Richtwert der Molmasse je Basenpaar doppelsträngiger DNA.',
        Mnt: 'Richtwert der Molmasse je Nukleotid einzelsträngiger DNA.',
        Maa: 'Richtwert der Molmasse je Aminosäure in einem Protein.',
      },
    },
    help: {
      example: 'Beispiel',
      now: 'Jetzt',
      // The sides of the right triangle.
      triangle: { opposite: 'Gegenkathete', adjacent: 'Ankathete',
        hypotenuse: 'Hypotenuse' },
      // By the id of a key; "digit" and "variable" stand for all of them.
      keys: {
        constants: 'Naturkonstanten und andere feste Werte, nach Gebieten sortiert. Antippen ' +
          'setzt einen in die Eingabe.',
        angle: 'Wie Winkel gemessen werden. DEG: in Grad, ein ganzer Kreis hat 360°. RAD: im ' +
          'Bogenmaß, ein Kreis hat 2π.',
        format: 'Wie Ergebnisse geschrieben werden: normal, wissenschaftlich (SCI: eine Stelle ' +
          'vor dem Komma × 10ⁿ) oder technisch (ENG: n in Dreierschritten). HEX zeigt und ' +
          'liest ganze Zahlen zur Basis 16; A bis F liegen auf der Seite von unten.',
        complexFormat: 'Wie komplexe Ergebnisse erscheinen: als a+bi oder als Länge und Winkel ' +
          'r∠φ. Reelle Zahlen bleiben gleich.',
        history: 'Zeigt die letzten Rechnungen. Antippen holt eine davon zurück in die Eingabe.',
        guide: 'Anleitung, Infos zur App, Einstellungen und Installieren.',
        reciprocal: '1 geteilt durch die Zahl davor. Aus 4 wird ein Viertel.',
        fraction: 'Bruchstrich: erst der Zähler, dann a/b, dann der Nenner. Er bindet stärker ' +
          'als × und ÷. Mit Wurzeln, sin und Co. wird eine Dezimalzahl daraus.',
        decimal: 'Zeigt ein Bruch-Ergebnis als Dezimalzahl, noch einmal gedrückt wieder als ' +
          'Bruch. Nach der nächsten Eingabe erscheinen wieder Brüche.',
        hex: 'Die Ziffern A bis F (10 bis 15) im Zahlenformat HEX. Außerhalb von HEX sind sie ' +
          'gesperrt, ebenso in HEX das Komma und EXP.',
        formulas: 'Formeln aus Mathe, Physik, Chemie und Bio sowie eigene: eine wählen, die ' +
          'Werte nacheinander eingeben und mit „Enter“ bestätigen. ◀ geht zurück, AC bricht ab. ' +
          'Ans ist danach das erste Ergebnis.',
        factorial: 'n! = 1×2×…×n. So viele Reihenfolgen gibt es für n Dinge. Für ganze Zahlen ab ' +
          '0.',
        combinations: 'Auf wie viele Arten man r von n Dingen auswählen kann, wenn die ' +
          'Reihenfolge egal ist, wie beim Lotto. Eingabe: n nCr r.',
        permutations: 'Auf wie viele Arten man r von n Dingen auswählen kann, wenn die ' +
          'Reihenfolge zählt, wie bei Gold, Silber, Bronze. Eingabe: n nPr r.',
        e: 'Eulersche Zahl e ≈ 2,718. Die Basis von ln und eˣ, wichtig bei Wachstum und Zerfall.',
        semicolon: 'Trennt zwei Werte in einer Klammer: log(8;2) ist der Logarithmus von 8 zur ' +
          'Basis 2.',
        sin: 'Der Sinus sagt, wie lang die Gegenkathete im Vergleich zur Hypotenuse ist. Aus dem ' +
          'Winkel α wird eine Zahl von −1 bis 1.',
        cos: 'Der Kosinus sagt, wie lang die Ankathete im Vergleich zur Hypotenuse ist. Aus dem ' +
          'Winkel α wird eine Zahl von −1 bis 1.',
        tan: 'Der Tangens sagt, wie steil es ansteigt: Gegenkathete durch Ankathete, auch ' +
          'sin\u00a0÷\u00a0cos. 45° sind 100 % Steigung.',
        percent: 'Teilt durch 100. Nach + oder − ist es der Anteil der Zahl davor, praktisch für ' +
          'Aufschlag und Rabatt.',
        pi: 'Kreiszahl π ≈ 3,14159: Umfang eines Kreises geteilt durch seinen Durchmesser.',
        ans: 'Das letzte Ergebnis (answer). Nach = rechnen + − × ÷ damit weiter.',
        sqrt: 'Welche Zahl ergibt mal sich selbst diesen Wert? Aus Negativem wird sie imaginär: ' +
          '√(−4) = 2i.',
        square: 'Die Zahl davor mal sich selbst, wie die Fläche eines Quadrats.',
        log: '„10 hoch was ergibt x?“ log(x) = y heißt 10ʸ = x.',
        exp10: '10 hoch x, die Umkehrung von log. Praktisch für sehr große und sehr kleine Zahlen.',
        open: 'Was in Klammern steht, wird zuerst gerechnet. Jede Ebene hat eine eigene Farbe. ' +
          'Am Ende darf „)“ fehlen.',
        close: 'Schließt die letzte offene Klammer. Zusammengehörende Klammern haben dieselbe ' +
          'Farbe.',
        arsinh: 'Umkehrung von sinh: Für welches t ist sinh t gleich der eingegebenen Zahl?',
        arcosh: 'Umkehrung von cosh: Für welches t ist cosh t gleich der Zahl? Ab 1 ist das ' +
          'Ergebnis reell.',
        artanh: 'Umkehrung von tanh: Für welches t ist tanh t gleich der Zahl? Zwischen −1 und 1 ' +
          'ist das Ergebnis reell.',
        sinh: 'Die Höhe eines Punktes auf der Hyperbel x² − y² = 1, wie sin am Einheitskreis. ' +
          'DEG/RAD spielt keine Rolle.',
        cosh: 'Die Breite eines Punktes auf der Hyperbel x² − y² = 1. Eine durchhängende Kette ' +
          'hat die Form von cosh.',
        tanh: 'sinh\u00a0÷\u00a0cosh. Er liegt immer zwischen −1 und 1.',
        root: 'Welche Zahl ergibt hoch x den Wert? Erst x eingeben, dann die Taste, dann den Wert.',
        power: 'Erst x, dann die Taste, dann y. 2⁴ bedeutet 2×2×2×2.',
        logBase: '„b hoch was ergibt x?“ Die Basis b wählst du selbst. Eingabe: x, dann ;, dann b.',
        arcsin: 'Rückwärts zum Sinus: aus Gegenkathete ÷ Hypotenuse (−1 bis 1) wird der Winkel ' +
          'α. Anderswo heißt das sin⁻¹.',
        arccos: 'Rückwärts zum Kosinus: aus Ankathete ÷ Hypotenuse (−1 bis 1) wird der Winkel α. ' +
          'Anderswo heißt das cos⁻¹.',
        arctan: 'Rückwärts zum Tangens: aus der Steigung Gegenkathete ÷ Ankathete wird der ' +
          'Winkel α. Anderswo heißt das tan⁻¹.',
        cbrt: 'Dritte Wurzel: Welche Zahl ergibt hoch 3 den Wert? Aus Negativem bleibt sie ' +
          'reell: ∛(−8) = −2.',
        cube: 'Die Zahl davor dreimal als Faktor, wie das Volumen eines Würfels.',
        ln: '„e hoch was ergibt x?“ mit e ≈ 2,718. ln(x) = y heißt eʸ = x.',
        exp: 'e hoch x, die Umkehrung von ln. Damit beschreibt man Wachstum und Zerfall.',
        memoryStore: 'Speichert das Ergebnis der Eingabe (oder Ans) im Speicher M. Der alte Wert ' +
          'wird ersetzt.',
        memoryRecall: 'Setzt den Speicher M in die Eingabe. Auf der Taste steht, was darin liegt.',
        memoryAdd: 'Rechnet das Ergebnis der Eingabe (oder Ans) zum Speicher M dazu, praktisch ' +
          'für Summen.',
        memorySubtract: 'Zieht das Ergebnis der Eingabe (oder Ans) vom Speicher M ab.',
        memoryClear: 'Löscht den Speicher M.',
        variable: 'Ein Platz für eine Zahl. Antippen setzt den Namen in die Eingabe. Speichern: ' +
          'STO, dann diese Taste.',
        store: 'Speichert das Ergebnis der Eingabe (oder Ans) in einer Variablen: erst STO, dann ' +
          'A, B, C, D, X oder Y.',
        clearVariables: 'Leert alle Variablen A bis Y. Der Speicher M bleibt.',
        abs: 'Der Abstand der Zahl von 0. |−5| ist 5, bei komplexen Zahlen ist es die Länge r.',
        arg: 'Der Winkel φ, unter dem z in der Zahlenebene liegt, gemessen ab der reellen Achse.',
        conj: 'Aus a+bi wird a−bi, gespiegelt an der reellen Achse.',
        re: 'Die Zahl a von a+bi, die Lage auf der waagrechten Achse.',
        im: 'Die Zahl b von a+bi, die Lage auf der senkrechten Achse.',
        i: 'Die imaginäre Einheit mit i²\u00a0=\u00a0−1. Damit hat auch √(−1) eine Lösung, wie ' +
          'in 3+4i.',
        polar: 'Polarform r∠φ: komplexe Zahl aus Länge r und Winkel φ. ∠ bindet stärker als × ' +
          'und ÷.',
        log2: '„2 hoch was ergibt x?“ Für Bits wichtig: 8 Möglichkeiten brauchen 3 Bits.',
        exp2: '2 hoch x, die Umkehrung von log₂. Jeder Schritt verdoppelt den Wert.',
        digit: 'Setzt die Ziffer in die Eingabe.',
        delete: 'Löscht das Zeichen links vom Cursor. Funktionen wie „sin(“ verschwinden am Stück.',
        clear: 'Leert die ganze Eingabe. Speicher, Variablen und Verlauf bleiben.',
        multiply: 'Malnehmen. Vor π, Klammern, Funktionen und Konstanten darf × fehlen: 2π = 2×π.',
        divide: 'Durch 0 kann man nicht teilen.',
        add: 'Punkt vor Strich: × und ÷ werden zuerst gerechnet.',
        subtract: 'Abziehen, am Anfang einer Zahl auch als Vorzeichen.',
        sign: 'Wechselt das Vorzeichen der Zahl am Cursor: aus 5 wird −5 und umgekehrt.',
        comma: 'Dezimalkomma. Die Eingabe nimmt auch einen Punkt an.',
        exponent: 'Mal 10 hoch …: danach kommt die Hochzahl. 3×10⁸ tippt man als 3 EXP 8.',
        equals: 'Rechnet die Eingabe aus. Danach beginnt eine Ziffer neu, + − × ÷ rechnen mit ' +
          'dem Ergebnis weiter. In einer Formel heißt sie „Enter“ und bestätigt den ' +
          'Wert.',
        cursorLeft: 'Setzt den Cursor nach links. Man kann auch auf eine Stelle der Eingabe ' +
          'tippen.',
        cursorRight: 'Setzt den Cursor nach rechts. Man kann auch auf eine Stelle der Eingabe ' +
          'tippen.',
        constantsClose: 'Schließt die Konstanten, ohne etwas einzusetzen.',
        viewClose: 'Schließt diese Ansicht und zeigt wieder die Tasten.',
        tabManual: 'Wie der Rechner funktioniert, Schritt für Schritt erklärt.',
        tabInfo: 'Über Geckulator: Webadresse und Lizenz.',
        tabSettings: 'Winkel, Zahlenformat, komplexe Zahlen und Sprache.',
        tabInstall: 'Damit Geckulator wie eine App startet, auch ohne Internet.',
        tabMath: 'Formeln der Mathematik: Gleichungen, Flächen, Körper, Zinsen und Dreisatz.',
        tabPhysics: 'Formeln der Physik: Bewegung, Kraft, Energie, Strom und Dichte.',
        tabChemistry: 'Formeln der Chemie: Stoffmenge, Einwaage, Verdünnung, Gase und pH.',
        tabBiology: 'Formeln der Biologie und des Labors: PCR, DNA, Wachstum und Genetik.',
        tabOwn: 'Deine eigenen Formeln, die zuletzt benutzte zuerst. Hier legst du neue an.',
        formulaHelp: 'Erklärt die Formel und wie das Ergebnis berechnet wird.',
        explanationClose: 'Schließt die Erklärung und zeigt wieder die Formeln.',
      },
    },
    install: {
      button: 'Installieren',
      installed: 'Geckulator ist bereits als App installiert.',
      file: 'Aus einer lokalen Datei lässt sich Geckulator nicht installieren. Öffne ihn über ' +
        'seine Webadresse:',
      prompt: 'Als App installiert startet Geckulator wie ein Programm und funktioniert auch ' +
        'ohne Internet.',
      apple: 'Im Browser auf „Teilen“ tippen, dann „Zum Home-Bildschirm“ wählen.',
      other: 'Im Menü des Browsers „Installieren“, „Zum Startbildschirm hinzufügen“ oder „Zum ' +
        'Dock hinzufügen“ wählen. Nicht jeder Browser kann das.',
    },
    update: {
      text: 'Neue Version verfügbar',
      reload: 'Neu laden',
    },
    errors: {
      incomplete: 'Eingabe unvollständig',
      syntax: 'Eingabefehler',
      unbalanced: 'Klammer zu viel',
      missingOperator: 'Rechenzeichen fehlt',
      afterPercent: 'Nach % fehlt ein Rechenzeichen',
      badNumber: 'Zahl ist ungültig',
      exponent: 'Vor und nach ×10 gehört eine Zahl',
      unknownSymbol: 'Unbekanntes Zeichen: {detail}',
      argumentCount: 'Falsche Anzahl Werte in der Klammer',
      divisionByZero: 'Division durch 0',
      undefinedResult: 'Nicht definiert',
      tooLarge: 'Ergebnis ist zu groß',
      hexInteger: 'HEX nur für ganze Zahlen',
      hexRange: 'Zu groß für HEX',
      noVariable: 'Formel braucht eine Variable: A–D, X, Y',
      tooLong: 'Eingabe ist zu lang',
      emptyVariable: 'Leere Variable: {detail}',
      factorial: 'n! nur für ganze Zahlen ab 0',
      combinatorics: 'nCr/nPr: nur ganze Zahlen mit 0 ≤ r ≤ n',
      angle: 'Der Winkel muss reell sein',
      tangentPole: 'tan ist hier nicht definiert',
      notAllowed: 'Nicht erlaubt',
      internal: 'Rechenfehler',
    },
  };

  const english = {
    name: 'English',
    htmlLang: 'en',
    decimalMark: '.',
    keyLabels: {
      history: 'History',
      guide: 'Help',
      conj: 'conj',
      decimal: '⇄0.5',
      formulas: 'Formulas',
      enter: 'Enter',
      ok: 'OK',
    },
    unitNames: {},
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Constants',
      history: 'History',
      guide: 'Help',
      angle: 'Switch angle mode DEG or RAD',
      format: 'Switch number format: normal, scientific, engineering, hexadecimal',
      memoryRecall: 'Insert memory M',
      memoryStore: 'Store result in memory',
      memoryAdd: 'Add result to memory',
      memorySubtract: 'Subtract result from memory',
      memoryClear: 'Clear memory',
      sin: 'Sine',
      cos: 'Cosine',
      tan: 'Tangent',
      ln: 'Natural logarithm',
      log: 'Base 10 logarithm',
      logBase: 'Logarithm to any base',
      log2: 'Base 2 logarithm',
      exp2: '2 to the power of',
      power: 'x to the power of y',
      sqrt: 'Square root',
      square: 'Square',
      percent: 'Percent',
      open: 'Open bracket',
      close: 'Close bracket',
      semicolon: 'Separator semicolon',
      fraction: 'Fraction bar',
      decimal: 'Show as fraction or decimal number',
      formulas: 'Formulas',
      enter: 'Confirm value',
      ok: 'Save formula',
      delete: 'Delete',
      clear: 'Clear all',
      multiply: 'Times',
      divide: 'Divided by',
      add: 'Plus',
      subtract: 'Minus',
      sign: 'Change sign',
      comma: 'Decimal point',
      exponent: 'Power of ten',
      equals: 'Equals',
      arcsin: 'Arcsine',
      arccos: 'Arccosine',
      arctan: 'Arctangent',
      exp: 'e to the power of',
      exp10: '10 to the power of',
      reciprocal: 'Reciprocal',
      cube: 'Cube',
      cbrt: 'Cube root',
      root: 'x-th root',
      factorial: 'Factorial',
      combinations: 'Combinations n choose r',
      permutations: 'Permutations',
      i: 'Imaginary unit i',
      polar: 'Angle of the polar form',
      abs: 'Absolute value',
      arg: 'Argument',
      conj: 'Complex conjugate',
      re: 'Real part',
      im: 'Imaginary part',
      pi: 'Pi',
      e: 'Euler\'s number e',
      ans: 'Last answer Ans',
      complexFormat: 'Show complex numbers as a+bi or r∠φ',
      store: 'Store in a variable',
      clearVariables: 'Empty the variables A to Y',
      variableA: 'Variable A',
      variableB: 'Variable B',
      variableC: 'Variable C',
      variableD: 'Variable D',
      variableX: 'Variable X',
      variableY: 'Variable Y',
      hexA: 'Hex digit A',
      hexB: 'Hex digit B',
      hexC: 'Hex digit C',
      hexD: 'Hex digit D',
      hexE: 'Hex digit E',
      hexF: 'Hex digit F',
      sinh: 'Hyperbolic sine',
      cosh: 'Hyperbolic cosine',
      tanh: 'Hyperbolic tangent',
      arsinh: 'Inverse hyperbolic sine',
      arcosh: 'Inverse hyperbolic cosine',
      artanh: 'Inverse hyperbolic tangent',
    },
    display: {
      area: 'Display',
      input: 'Input',
      empty: 'empty',
      cursorLeft: 'Move cursor left',
      cursorRight: 'Move cursor right',
      memory: 'M',
      formats: { normal: 'NORM', sci: 'SCI', eng: 'ENG', hex: 'HEX' },
      settingKeys: 'Top row of keys',
      functionKeys: 'Function keys',
      numberKeys: 'Digits and operators',
    },
    pages: {
      start: 'Basic functions',
      left: 'Hyperbolic functions, any base',
      right: 'Counting, inverse functions, base e and 3',
      memory: 'Memory and variables',
      complex: 'Complex numbers, base 2 and hex digits',
    },
    views: { close: 'Close' },
    settings: {
      reset: {
        title: 'Reset',
        defaults: 'Reset to defaults',
        defaultsHint:
          'Angle mode, number format, complex numbers and language as at the first start. Saved ' +
          'data stays.',
        all: 'Reset completely',
        allHint:
          'Also deletes everything saved: variables, memory, history, your formulas and the ' +
          'constants used last.',
        question: 'Really delete everything? This cannot be undone.',
        yes: 'Yes, delete everything',
        no: 'Cancel',
      },
      angleMode: 'Angle mode',
      numberFormat: 'Number format',
      complexFormat: 'Complex numbers',
      language: 'Language',
      values: {
        DEG: 'Degrees (DEG)',
        RAD: 'Radians (RAD)',
        normal: 'Normal',
        sci: 'Scientific',
        eng: 'Engineering',
        hex: 'Hexadecimal (HEX)',
        rect: 'a+bi',
        polar: 'r∠φ',
      },
    },
    history: {
      title: 'History',
      empty: 'Nothing calculated yet.',
      remove: 'Delete entry',
      clear: 'Clear history',
    },
    variables: { empty: 'empty' },
    formulas: {
      title: 'Formulas',
      hint: 'Type the values one by one and confirm each with “Enter”. ◀ goes back, AC stops.',
      names: {
        pq: 'pq formula',
        abc: 'Quadratic formula',
        hypotenuse: 'Pythagoras: hypotenuse',
        leg: 'Pythagoras: leg',
        circle: 'Circle',
        sphere: 'Sphere',
        cylinder: 'Cylinder',
        triangle: 'Triangle',
        interest: 'Compound interest',
        ruleOfThree: 'Rule of three',
        speed: 'Speed',
        fall: 'Free fall (s, m)',
        force: 'Force',
        kinetic: 'Kinetic energy',
        ohm: "Ohm's law and power",
        density: 'Density',
        amount: 'Amount of substance',
        weighOut: 'Mass to weigh (mol/L, L, g/mol)',
        dilution: 'Dilution',
        gas: 'Ideal gas (Pa, K, m³)',
        ph: 'pH value (25 °C)',
        pcr: 'PCR copies',
        dnaCopies: 'DNA copy number (ng, bp)',
        dnaConc: 'DNA concentration (ng/µL)',
        doubling: 'Doubling time',
        hardyWeinberg: 'Hardy–Weinberg',
      },
      explain: 'Explanation',
      method: 'How it is calculated',
      // For each formula: what it is for, how it is calculated and an example.
      explanations: {
        pq: [
          'Solves quadratic equations of the form x² + p·x + q = 0. p is the number before x, ' +
            'q the number without x. If x² has a factor, divide every term by it first.',
          'x₁,₂ = −p/2 ± √((p/2)² − q). If the value under the root is positive, there are two ' +
            'solutions, if it is 0, one double solution, if it is negative, two complex ones. If ' +
            'the solutions are far apart, the smaller one is calculated as q ÷ (the larger one), ' +
            'so that no digits get lost.',
          'p = −3, q = 2: x₁,₂ = 1.5 ± √(1.5² − 2) = 1.5 ± 0.5, so x₁ = 2 and x₂ = 1.',
        ],
        abc: [
          'Solves a·x² + b·x + c = 0. a must not be 0, or the equation is not quadratic.',
          'x₁,₂ = (−b ± √(b² − 4·a·c)) ÷ (2·a). The calculator divides by a first and goes on ' +
            'as in the pq formula with p = b ÷ a and q = c ÷ a. The result is the same.',
          'a = 2, b = −6, c = 4: p = −3, q = 2, so x₁ = 2 and x₂ = 1.',
        ],
        hypotenuse: [
          'In a right triangle, c is the longest side, opposite the right angle. a and b are ' +
            'the two legs that form the right angle.',
          'c = √(a² + b²): square both legs, add them and take the square root.',
          'a = 3, b = 4: c = √(9 + 16) = √25 = 5.',
        ],
        leg: [
          'Finds a leg a of a right triangle. c is the hypotenuse (opposite the right angle), ' +
            'b the other leg.',
          'a = √(c² − b²): subtract b² from c² and take the square root. If b is longer than ' +
            'c, there is no such triangle, and the result is an imaginary number.',
          'c = 5, b = 3: a = √(25 − 9) = √16 = 4.',
        ],
        circle: [
          'Area A and circumference C of a circle with radius r (half the diameter).',
          'A = π·r² and C = 2·π·r. π is about 3.14159.',
          'r = 5: A = π·25 ≈ 78.54 and C = 10·π ≈ 31.42.',
        ],
        sphere: [
          'Volume V and surface S of a sphere with radius r.',
          'V = 4⁄3·π·r³ (first 4·π·r³, then divided by 3) and S = 4·π·r².',
          'r = 2: V = 4·π·8 ÷ 3 ≈ 33.51 and S = 4·π·4 ≈ 50.27.',
        ],
        cylinder: [
          'Volume V of a cylinder with radius r and height h.',
          'V = π·r²·h: the round base π·r² times the height.',
          'r = 2, h = 5: V = π·4·5 ≈ 62.83.',
        ],
        triangle: [
          'Area A of a triangle with base a and height h on it.',
          'A = a·h ÷ 2: half the area of the rectangle with the sides a and h.',
          'a = 3, h = 4: A = 3·4 ÷ 2 = 6.',
        ],
        interest: [
          'Amount A after n years, when the principal P grows by p % interest each year and ' +
            'the interest earns interest too.',
          'A = P·(1 + p ÷ 100)ⁿ: every year the money is multiplied by 1 + p ÷ 100.',
          'P = 1000, p = 5, n = 2: A = 1000·1.05² = 1102.5.',
        ],
        ruleOfThree: [
          'For quantities that grow in the same ratio: b belongs to a. Wanted is x, which ' +
            'belongs to c.',
          'x = b·c ÷ a: the same as finding the value for 1 first (b ÷ a) and then times c.',
          '3 kg cost 4.50, what do 5 kg cost? a = 3, b = 4.5, c = 5: x = 4.5·5 ÷ 3 = 7.5.',
        ],
        speed: [
          'Average speed v from distance d and time t. With d in m and t in s, v is in m/s. ' +
            'Times 3.6 gives km/h.',
          'v = d ÷ t.',
          'd = 100, t = 8: v = 12.5 m/s, that is 45 km/h.',
        ],
        fall: [
          'Free fall from rest without air resistance: after the time t (in s), the body has ' +
            'fallen h metres and is v m/s fast.',
          'h = g·t² ÷ 2 and v = g·t, with the acceleration of gravity g = 9.80665 m/s².',
          't = 3: h = 9.80665·9 ÷ 2 ≈ 44.13 m and v ≈ 29.42 m/s.',
        ],
        force: [
          'Force F that accelerates a mass m with a (Newton’s second law). m in kg and a in ' +
            'm/s² give F in newtons (N).',
          'F = m·a. For the weight, use the acceleration of gravity 9.81 m/s² for a.',
          'm = 1500, a = 2: F = 3000 N.',
        ],
        kinetic: [
          'Kinetic energy E of a mass m moving with speed v. m in kg and v in m/s give E in ' +
            'joules (J).',
          'E = m·v² ÷ 2. Twice the speed means four times the energy.',
          'm = 1500, v = 20 (72 km/h): E = 1500·400 ÷ 2 = 300000 J = 300 kJ.',
        ],
        ohm: [
          'Voltage V and power P at a resistor R (in Ω) with the current I (in A). V is in ' +
            'volts, P in watts.',
          'V = R·I (Ohm’s law) and P = V·I, so P = R·I².',
          'R = 100, I = 0.5: V = 50 volts and P = 25 watts.',
        ],
        density: [
          'Density ρ: how much mass m is in a volume V. m in g and V in cm³ give ρ in g/cm³.',
          'ρ = m ÷ V.',
          'm = 270, V = 100: ρ = 2.7 g/cm³, which is aluminium.',
        ],
        amount: [
          'Amount of substance n (in mol) of a mass m (in g) with the molar mass M (in g/mol).',
          'n = m ÷ M.',
          'Table salt, M = 58.44: m = 5.844 g are n = 0.1 mol.',
        ],
        weighOut: [
          'How much substance to weigh for a solution: c is the wanted concentration (mol/L), ' +
            'V the volume (L), M the molar mass (g/mol).',
          'm = c·V·M: first the amount of substance c·V (in mol), then times M. The result is ' +
            'in g.',
          '500 mL of salt water with 0.15 mol/L: c = 0.15, V = 0.5, M = 58.44: m ≈ 4.38 g.',
        ],
        dilution: [
          'Diluting: how much volume V₁ of the stock with the concentration c₁ do you need for ' +
            'the volume V₂ with the concentration c₂?',
          'V₁ = c₂·V₂ ÷ c₁, because the amount of substance stays the same (c₁·V₁ = c₂·V₂). ' +
            'Then fill up to V₂ with solvent. c₁ and c₂ in the same unit, V₁ has the unit of V₂.',
          'Stock 10×, wanted 100 mL of 1×: c₁ = 10, c₂ = 1, V₂ = 100: V₁ = 10 mL, plus 90 mL ' +
            'of water.',
        ],
        gas: [
          'Volume V of an ideal gas with the amount of substance n (mol), the temperature T ' +
            '(K) and the pressure p (Pa). T = °C + 273.15.',
          'V = n·R·T ÷ p with the gas constant R = 8.314 J/(mol·K). V comes out in m³, 1 m³ = ' +
            '1000 L.',
          '1 mol at 0 °C and 101325 Pa: V = 8.314·273.15 ÷ 101325 ≈ 0.0224 m³ = 22.4 L.',
        ],
        ph: [
          'pH and pOH from the concentration of H⁺ ions c(H⁺) in mol/L, at 25 °C.',
          'pH = −log(c(H⁺)) (base 10) and pOH = 14 − pH. Below 7 a solution is acidic, above 7 ' +
            'basic. For a strong acid such as HCl, c(H⁺) is the concentration of the acid.',
          'c(H⁺) = 0.001: pH = 3 and pOH = 11.',
        ],
        pcr: [
          'Copies N after n PCR cycles, starting with N₀ copies. E is the efficiency in ' +
            'percent: 100 % doubles in every cycle.',
          'N = N₀·(1 + E ÷ 100)ⁿ. This holds only in the exponential phase, later the PCR ' +
            'slows down.',
          'N₀ = 100, E = 100, n = 10: N = 100·2¹⁰ = 102400.',
        ],
        dnaCopies: [
          'Number N of DNA molecules in m nanograms of double-stranded DNA with the length L ' +
            'in base pairs (bp).',
          'The mass in g is m·10⁻⁹, the molar mass L·650 g/mol. Mass ÷ molar mass is the ' +
            'amount in mol, times the Avogadro constant 6.022·10²³ gives the molecules.',
          'm = 1, L = 1000: N = 10⁻⁹ ÷ 650000 · 6.022·10²³ ≈ 9.26·10⁸.',
        ],
        dnaConc: [
          'Concentration c (ng/µL) of double-stranded DNA from the absorbance A₂₆₀ at 260 nm ' +
            '(1 cm path). F is the dilution factor of the sample measured (undiluted: 1).',
          'c = A₂₆₀·50·F: A₂₆₀ = 1 is 50 ng/µL of double-stranded DNA. For RNA it would be 40, ' +
            'for single-stranded DNA 33 ng/µL.',
          'A₂₆₀ = 0.25, sample diluted 1:20 (F = 20): c = 0.25·50·20 = 250 ng/µL.',
        ],
        doubling: [
          'Doubling time t₂ of exponential growth: N₀ becomes N in the time t (cells, optical ' +
            'density, …).',
          'The number of doublings is ln(N ÷ N₀) ÷ ln 2, so t₂ = t·ln 2 ÷ ln(N ÷ N₀). t₂ has ' +
            'the unit of t.',
          'N₀ = 100, N = 800, t = 6 hours: 3 doublings, so t₂ = 2 hours.',
        ],
        hardyWeinberg: [
          'A gene with two alleles, dominant (share p) and recessive (share q), p + q = 1. q² ' +
            'is the share of recessive homozygotes, e.g. the affected. This holds in large ' +
            'populations with random mating and without selection, mutation or migration.',
          'q = √(q²), p = 1 − q, and the share of heterozygotes (carriers) is 2pq = 2·(1 − ' +
            'q)·q.',
          '1 in 2500 is affected, q² = 0.0004: q = 0.02 and 2pq = 0.0392, so about 4 % are ' +
            'carriers.',
        ],
      },
      newFormula: 'New formula',
      remove: 'Remove formula',
      draftHint: 'Type it with A–D, X, Y, then OK',
      // Variables and results written differently in this language.
      symbols: {
        capital: 'P',
        endCapital: 'A',
        circumference: 'C',
        surface: 'S',
        distance: 'd',
        voltage: 'V',
      },
      tabs: { math: 'Maths', physics: 'Physics', chemistry: 'Chem', biology: 'Bio', own: 'Own' },
    },
    guide: {
      title: 'Help',
      tabs: { manual: 'Help', info: 'About', settings: 'Settings', install: 'Install' },
      // [title, paragraph, paragraph, ...]
      manual: [
        [
          'How to calculate',
          'Type the calculation as you would write it, for example 3 + 4 × 2, then =. × and ÷ ' +
            'are done first, so the result is 11.',
          'While you type, a preview appears below the input. After =, a digit starts a new ' +
            'calculation, and + − × ÷ go on with the result (Ans).',
        ],
        [
          'Correcting',
          'DEL deletes left of the cursor, AC the whole input. Move the cursor with ◀ and ▶, or ' +
            'tap the input.',
        ],
        [
          'Moving the middle rows',
          'The three rows in the middle can be exchanged: swipe with your finger, or drag with ' +
            'the mouse. The top row stays.',
          'Swipe right: sinh, cosh, tanh and keys with your own base (ˣ√y, xʸ, logₓ).',
          'Swipe left: n!, nCr, nPr, arcsin, arccos, arctan and ³√, x³, ln, eˣ.',
          'Swipe down: the memory M, the variables and arsinh, arcosh, artanh.',
          'Swipe up: complex numbers, log₂, 2ˣ and the hex digits A–F.',
          'After a key, the start page comes back by itself.',
        ],
        [
          'Brackets',
          'Brackets are calculated first. Each level has its own colour, so you see which ' +
            'brackets belong together. At the end you may leave out ")".',
        ],
        [
          'Percent',
          '50% is 50 ÷ 100, that is 0.5. After + or − it is the share: 200 + 10% is 220, 200 − ' +
            '25% is 150.',
        ],
        [
          'Fractions',
          'Type the numerator, then a/b, then the denominator: 1 a/b 2 + 1 a/b 3 gives 5⁄6. The ' +
            'fraction bar binds stronger than × and ÷, so 1⁄2 ÷ 3⁄4 = 2⁄3.',
          'The result is a fraction. ⇄0.5 shows it as a decimal number and back. Type mixed ' +
            'numbers as a sum, for example 2 + 1⁄3. With roots, sin or π the result becomes a ' +
            'decimal number.',
        ],
        [
          'Powers, roots, logarithms',
          'x² and x³ raise the number before them to 2 or 3. For xʸ type the base first, then ' +
            'the exponent. For ˣ√y type first which root you want, then the number.',
          'log asks "10 to what?", ln "e to what?" and log₂ "2 to what?". With logₓ you choose ' +
            'the base yourself: log(81;3) is 4, because 3⁴ = 81.',
        ],
        [
          'Trigonometry',
          'At the top you see whether DEG (degrees, a circle has 360°) or RAD (radians, a circle ' +
            'has 2π) is used. School usually uses DEG.',
          'sin, cos and tan give the ratio of two sides of a right triangle for an angle. ' +
            'arcsin, arccos and arctan find the angle back. Hold a key to see the drawing.',
        ],
        [
          'Factorial and counting',
          'n! = 1×2×…×n. nCr counts choices where the order does not matter, as in a lottery: 49 ' +
            'nCr 6 = 13983816. nPr counts choices where the order matters.',
        ],
        [
          'Memory and variables',
          'Swipe the middle rows down. MS puts the result into the memory M, M+ adds to it, M− ' +
            'subtracts, MR puts M into the input, MC clears M.',
          'STO and then A, B, C, D, X or Y stores into a variable. The values are shown on the ' +
            'keys. The delete key "A–Y" empties all variables.',
        ],
        [
          'History',
          'The key "History" at the top shows your last calculations. Tap one to get it back ' +
            'into the input.',
        ],
        [
          'Complex numbers',
          'i is the number with i² = −1. With it √(−4) has a result: 2i. Swipe up for the keys.',
          'The key at the top (a+bi or r∠φ) chooses whether you see the real and the imaginary ' +
            'part, or length and angle. Real numbers stay as they are.',
        ],
        [
          'Constants',
          '"cons" shows important values such as the speed of light c. Tap one to insert it, the ' +
            'ones used last are on top. Hold a constant to see its value and unit.',
        ],
        [
          'Formulas',
          'The key "Formulas" below "Help" shows formulas in tabs: Maths, Physics, Chem, Bio ' +
            'and your own. Choose one and the calculator asks for the values one by one. Type ' +
            'each and press "Enter". A value may also be a calculation.',
          '◀ goes back one value, AC leaves the formula. After the last value you see the ' +
            'result, with the pq formula both solutions. Ans is then the first one.',
          'With "New formula" you make your own: type a calculation with A, B, C, D, X or Y ' +
            '(swipe the middle rows down) and press OK. It is under "Own", the one used last ' +
            'first, ✕ removes it. The ' +
            'calculator only puts the values in, it does not rearrange the formula.',
        ],
        [
          'Very large and very small numbers',
          'EXP means "times 10 to the power of": 3 EXP 8 is 3×10⁸.',
          'The key at the top (NORM, SCI, ENG or HEX) chooses how numbers are written: normal, ' +
            'SCI (one digit before the point), ENG (exponent in steps of three, as in kilo and ' +
            'milli) or HEX.',
        ],
        [
          'Hexadecimal numbers',
          'In the format HEX you calculate in base 16, with the digits 0–9 and A–F (A = 10, F = ' +
            '15). A to F are on the page you get by swiping up, on a computer type a to f.',
          'HEX shows whole numbers only. Every hex number has a grey 0x, a number without it is ' +
            'decimal. A typed number keeps its base when the format changes.',
        ],
        [
          'Explanations for every key',
          'Hold a key: you see what it does, with an example. The key does not act then.',
        ],
        [
          'Keyboard',
          'On a computer you can also type: digits, + − * /, ^ and brackets, p for π, Enter for ' +
            '=, Esc for AC.',
        ],
      ],
      info: {
        about: 'Geckulator is a scientific calculator that also works with complex numbers. It ' +
          'runs in the browser, can be installed like an app and then works without internet.',
        version: 'Version',
        web: 'Website',
        license: 'Licence',
        summary: 'Free software under the GNU General Public License, version 3 or later: you ' +
          'may use, change and share it, without any warranty. The licence text follows.',
        math: 'Calculates with math.js (Apache-2.0). No cookies, no tracking, no data sent to ' +
          'other servers.',
      },
    },
    constants: {
      title: 'Constants',
      close: 'Cancel',
      recent: 'Used last',
      groups: {
        math: 'Mathematics',
        physics: 'Physics',
        chemistry: 'Chemistry',
        astronomy: 'Astronomy',
        biology: 'Biology',
      },
      note: 'Hold a key to see value and unit. Physics and chemistry follow CODATA 2022.',
      // [name, short name on the key] by the id in core.CONSTANT_GROUPS.
      names: {
        pi: ['Pi', 'Pi'],
        e: ['Euler\'s number e', 'Euler'],
        i: ['Imaginary unit i', 'Imaginary'],
        phi: ['Golden ratio', 'Golden'],
        gamma: ['Euler–Mascheroni constant', 'Euler-M.'],
        zeta3: ['Apéry\'s constant ζ(3)', 'Apéry'],
        delta: ['Feigenbaum constant', 'Feigenb.'],
        c: ['Speed of light in vacuum', 'Light'],
        h: ['Planck constant', 'Planck'],
        hbar: ['Reduced Planck constant', 'Planck/2π'],
        G: ['Gravitational constant', 'Gravity'],
        g: ['Standard gravity', 'Free fall'],
        qe: ['Elementary charge', 'Charge'],
        eV: ['Electronvolt', 'E-volt'],
        me: ['Electron mass', 'Electron'],
        mmu: ['Muon mass', 'Muon'],
        mp: ['Proton mass', 'Proton'],
        mn: ['Neutron mass', 'Neutron'],
        eps0: ['Vacuum electric permittivity', 'Electric'],
        mu0: ['Vacuum magnetic permeability', 'Magnetic'],
        ke: ['Coulomb constant', 'Coulomb'],
        k: ['Boltzmann constant', 'Boltzm.'],
        sigma: ['Stefan–Boltzmann constant', 'Stefan-B.'],
        alpha: ['Fine-structure constant', 'Fine str.'],
        a0: ['Bohr radius', 'Bohr'],
        Rinf: ['Rydberg constant', 'Rydberg'],
        muB: ['Bohr magneton', 'Magneton'],
        muN: ['Nuclear magneton', 'Nuclear'],
        Phi0: ['Magnetic flux quantum', 'Flux q.'],
        wien: ['Wien displacement constant', 'Wien'],
        lPl: ['Planck length', 'Planck l.'],
        mPl: ['Planck mass', 'Planck m.'],
        tPl: ['Planck time', 'Planck t.'],
        NA: ['Avogadro constant', 'Avogadro'],
        R: ['Molar gas constant', 'Gas'],
        F: ['Faraday constant', 'Faraday'],
        u: ['Atomic mass constant', 'At. mass'],
        Vm: ['Molar volume of an ideal gas at 0 °C and 101325 Pa', 'Molar V.'],
        V25: ['Molar volume of an ideal gas at 25 °C and 101325 Pa', 'Molar 25°'],
        T0: ['Zero degrees Celsius', '0 °C'],
        atm: ['Standard atmosphere', 'Pressure'],
        cal: ['Calorie', 'Calorie'],
        Kw: ['Ionic product of water', 'Water'],
        au: ['Astronomical unit', 'Sun dist.'],
        ly: ['Light year', 'Light yr'],
        pc: ['Parsec', 'Parsec'],
        yr: ['Julian year', 'Year'],
        Msun: ['Solar mass', 'Sun'],
        Rsun: ['Solar radius', 'Sun r.'],
        Lsun: ['Solar luminosity', 'Sun lum.'],
        Mearth: ['Earth mass', 'Earth'],
        Rearth: ['Mean Earth radius', 'Earth r.'],
        Mmoon: ['Moon mass', 'Moon'],
        dmoon: ['Mean distance Earth–Moon', 'Moon d.'],
        Mbp: ['Average molar mass per base pair (DNA)', 'per bp'],
        Mnt: ['Average molar mass per nucleotide (DNA)', 'per nt'],
        Maa: ['Average molar mass per amino acid', 'per aa'],
      },
      // What a constant is, shown when its key is held.
      about: {
        pi: 'Circumference of a circle divided by its diameter, the same for every circle.',
        e: 'Base of the natural logarithm. It shows up wherever something grows or decays ' +
          'steadily.',
        i: 'The imaginary unit with i² = −1, the basis of complex numbers.',
        phi: 'Golden ratio: a line split so that whole ÷ larger part = larger ÷ smaller part.',
        gamma: 'The value that 1 + 1/2 + … + 1/n − ln n gets closer and closer to.',
        zeta3: 'The endless sum 1 + 1/2³ + 1/3³ + 1/4³ + …',
        delta: 'How fast the period doubles in some systems until chaos begins.',
        c: 'How fast light is in vacuum, nature\'s speed limit. The metre is defined by it.',
        h: 'Energy of a light particle: E = h × frequency.',
        hbar: 'h divided by 2π, the unit of angular momentum in quantum physics.',
        G: 'How strongly masses attract: force F = G m₁ m₂ ÷ r².',
        g: 'Standard free fall on Earth: a falling body gets this much faster every second.',
        qe: 'Charge of a proton. An electron has the same, but negative.',
        eV: 'Energy an electron gains across 1 volt, in joules.',
        me: 'Rest mass of an electron, the light negative particle of atoms.',
        mmu: 'The muon is like a heavy electron (≈ 207 times heavier), but it decays quickly.',
        mp: 'Rest mass of a proton, a positive particle of the nucleus.',
        mn: 'Rest mass of a neutron, an uncharged particle of the nucleus.',
        eps0: 'In Coulomb\'s law it links charge and electric field.',
        mu0: 'Links an electric current with the magnetic field it makes.',
        ke: 'Force between two charges (Coulomb\'s law): F = k_e q₁ q₂ ÷ r².',
        k: 'Links temperature and energy: particles have about the energy k_B × T.',
        sigma: 'A hot black body radiates the power σ A T⁴ (A: area, T: temperature).',
        alpha: 'Strength of the electromagnetic force, a pure number ≈ 1/137.',
        a0: 'Typical distance of the electron from the nucleus in a hydrogen atom.',
        Rinf: 'Decides which colours (wavelengths) hydrogen gives off.',
        muB: 'Natural unit for the magnetism of an electron.',
        muN: 'Natural unit for the magnetism of atomic nuclei.',
        Phi0: 'Smallest magnetic flux through a superconducting ring: h ÷ 2e.',
        wien: 'λ_max = b ÷ T: a body at temperature T radiates most at this wavelength.',
        lPl: 'Tiny length below which our physics no longer works: √(ħG ÷ c³).',
        mPl: 'Mass scale where quantum effects and gravity both matter: √(ħc ÷ G).',
        tPl: 'Time light needs for one Planck length.',
        NA: 'Number of particles in 1 mol of a substance.',
        R: 'The gas constant in the ideal gas law p V = n R T.',
        F: 'Charge of 1 mol of electrons, used in electrolysis.',
        u: '1/12 of the mass of a ¹²C atom, the unit of atomic masses.',
        Vm: 'Space taken by 1 mol of ideal gas at 0 °C and 1013 hPa.',
        V25: 'Space taken by 1 mol of ideal gas at 25 °C and 1013 hPa.',
        T0: '0 °C in kelvin: kelvin = °C + this number.',
        atm: 'Normal air pressure at sea level.',
        cal: 'Energy of one calorie in joules (thermochemical). 1 kcal = 1000 cal.',
        Kw: '[H⁺]·[OH⁻] in pure water at 25 °C (rounded), hence pH 7.',
        au: 'Mean distance Earth–Sun, today defined as a fixed value.',
        ly: 'Distance light travels in one year: a length, not a time.',
        pc: 'Distance from which 1 au appears under an angle of 1 arcsecond.',
        yr: 'A Julian year of 365.25 days, in seconds.',
        Msun: 'Mass of the Sun, often the unit for masses in astronomy.',
        Rsun: 'Radius of the Sun, a fixed reference value of the IAU.',
        Lsun: 'Power the Sun radiates (IAU reference value).',
        Mearth: 'Mass of the Earth, the yardstick for planets.',
        Rearth: 'Mean radius of the Earth (it is slightly flatter at the poles).',
        Mmoon: 'Mass of the Moon, about 1/81 of the Earth.',
        dmoon: 'Mean distance Earth–Moon (semi-major axis), about 30 Earth diameters.',
        Mbp: 'Rounded molar mass per base pair of double-stranded DNA.',
        Mnt: 'Rounded molar mass per nucleotide of single-stranded DNA.',
        Maa: 'Rounded molar mass per amino acid in a protein.',
      },
    },
    help: {
      example: 'Example',
      now: 'Now',
      // The sides of the right triangle.
      triangle: { opposite: 'opposite', adjacent: 'adjacent',
        hypotenuse: 'hypotenuse' },
      // By the id of a key; "digit" and "variable" stand for all of them.
      keys: {
        constants: 'Constants of nature and other fixed values, sorted by field. Tap one to ' +
          'insert it.',
        angle: 'How angles are measured. DEG: degrees, a full turn is 360°. RAD: radians, a full ' +
          'turn is 2π.',
        format: 'How results are written: normal, scientific (SCI: one digit before the point × ' +
          '10ⁿ) or engineering (ENG: n in steps of three). HEX shows and reads whole ' +
          'numbers in base 16; A to F are on the page from below.',
        complexFormat: 'How complex results appear: as a+bi or as length and angle r∠φ. Real ' +
          'numbers stay as they are.',
        history: 'Shows your last calculations. Tap one to get it back into the input.',
        guide: 'Help, about the app, settings and installing.',
        reciprocal: '1 divided by the number before it. 4 becomes a quarter.',
        fraction: 'Fraction bar: numerator, then a/b, then denominator. It binds stronger than ' +
          '× and ÷. With roots, sin and the like the result is a decimal number.',
        decimal: 'Shows a fraction result as a decimal number, pressed again as a fraction. ' +
          'After the next input fractions are shown again.',
        hex: 'The digits A to F (10 to 15) of the number format HEX. Outside of HEX they are ' +
          'locked, as are the comma and EXP in HEX.',
        formulas: 'Formulas of maths, physics, chemistry and biology, and your own: choose one, ' +
          'type the values one by one and confirm each with “Enter”. ◀ goes back, AC stops. Ans ' +
          'is then the first result.',
        factorial: 'n! = 1×2×…×n, the number of orders of n things. For whole numbers from 0.',
        combinations: 'In how many ways you can choose r of n things when the order does not ' +
          'matter, as in a lottery. Type n nCr r.',
        permutations: 'In how many ways you can choose r of n things when the order matters, ' +
          'like gold, silver, bronze. Type n nPr r.',
        e: 'Euler\'s number e ≈ 2.718, the base of ln and eˣ, important for growth and decay.',
        semicolon: 'Separates two values in a bracket: log(8;2) is the logarithm of 8 to base 2.',
        sin: 'The sine tells how long the opposite side is compared with the hypotenuse. An ' +
          'angle α gives a number from −1 to 1.',
        cos: 'The cosine tells how long the adjacent side is compared with the hypotenuse. An ' +
          'angle α gives a number from −1 to 1.',
        tan: 'The tangent tells how steep it is: opposite over adjacent, also ' +
          'sin\u00a0÷\u00a0cos. 45° is a 100% slope.',
        percent: 'Divides by 100. After + or − it is the share of the number before, handy for ' +
          'extra charges and discounts.',
        pi: 'Pi ≈ 3.14159: the circumference of a circle divided by its diameter.',
        ans: 'The last result (answer). After =, + − × ÷ go on with it.',
        sqrt: 'Which number times itself gives this value? Of a negative number it is imaginary: ' +
          '√(−4) = 2i.',
        square: 'The number before it times itself, like the area of a square.',
        log: '"10 to what gives x?" log(x) = y means 10ʸ = x.',
        exp10: '10 to the power of x, the inverse of log. Handy for very large and very small ' +
          'numbers.',
        open: 'Brackets are calculated first. Each level has its own colour. At the end ")" may ' +
          'be left out.',
        close: 'Closes the last open bracket. Brackets that belong together share a colour.',
        arsinh: 'Inverse of sinh: for which t is sinh t equal to the number you enter?',
        arcosh: 'Inverse of cosh: for which t is cosh t equal to the number? From 1 on the ' +
          'result is real.',
        artanh: 'Inverse of tanh: for which t is tanh t equal to the number? Between −1 and 1 ' +
          'the result is real.',
        sinh: 'The height of a point on the hyperbola x² − y² = 1, like sin on the unit circle. ' +
          'DEG/RAD does not matter.',
        cosh: 'The width of a point on the hyperbola x² − y² = 1. A hanging chain has the shape ' +
          'of cosh.',
        tanh: 'sinh\u00a0÷\u00a0cosh. It is always between −1 and 1.',
        root: 'Which number to the power of x gives the value? Type x first, then the key, then ' +
          'the value.',
        power: 'First x, then the key, then y. 2⁴ means 2×2×2×2.',
        logBase: '"b to what gives x?" You choose the base b. Type x, then ;, then b.',
        arcsin: 'Sine backwards: opposite ÷ hypotenuse (−1 to 1) gives the angle α. Also written ' +
          'sin⁻¹.',
        arccos: 'Cosine backwards: adjacent ÷ hypotenuse (−1 to 1) gives the angle α. Also ' +
          'written cos⁻¹.',
        arctan: 'Tangent backwards: the slope opposite ÷ adjacent gives the angle α. Also ' +
          'written tan⁻¹.',
        cbrt: 'Cube root: which number to the power of 3 gives the value? Of a negative number ' +
          'it stays real: ∛(−8) = −2.',
        cube: 'The number before it three times as a factor, like the volume of a cube.',
        ln: '"e to what gives x?" with e ≈ 2.718. ln(x) = y means eʸ = x.',
        exp: 'e to the power of x, the inverse of ln. It describes growth and decay.',
        memoryStore: 'Stores the result of the input (or Ans) in the memory M. The old value is ' +
          'replaced.',
        memoryRecall: 'Puts the memory M into the input. The key shows what it holds.',
        memoryAdd: 'Adds the result of the input (or Ans) to the memory M, handy for sums.',
        memorySubtract: 'Subtracts the result of the input (or Ans) from the memory M.',
        memoryClear: 'Clears the memory M.',
        variable: 'A place for a number. Tap it to put its name into the input. To store: STO, ' +
          'then this key.',
        store: 'Stores the result of the input (or Ans) in a variable: first STO, then A, B, C, ' +
          'D, X or Y.',
        clearVariables: 'Empties all variables A to Y. The memory M stays.',
        abs: 'The distance of the number from 0. |−5| is 5, for complex numbers it is the length ' +
          'r.',
        arg: 'The angle φ at which z lies in the complex plane, measured from the real axis.',
        conj: 'a+bi becomes a−bi, mirrored at the real axis.',
        re: 'The number a of a+bi, the position on the horizontal axis.',
        im: 'The number b of a+bi, the position on the vertical axis.',
        i: 'The imaginary unit with i²\u00a0=\u00a0−1. With it even √(−1) has a solution, as in ' +
          '3+4i.',
        polar: 'Polar form r∠φ: a complex number from length r and angle φ. ∠ binds stronger ' +
          'than × and ÷.',
        log2: '"2 to what gives x?" Useful for bits: 8 choices need 3 bits.',
        exp2: '2 to the power of x, the inverse of log₂. Each step doubles the value.',
        digit: 'Puts the digit into the input.',
        delete: 'Deletes left of the cursor. Functions like "sin(" go as one.',
        clear: 'Empties the whole input. Memory, variables and history stay.',
        multiply: 'Multiply. Before π, brackets, functions and constants × may be left out: 2π = ' +
          '2×π.',
        divide: 'You cannot divide by 0.',
        add: '× and ÷ are calculated first.',
        subtract: 'Take away, at the start of a number also its sign.',
        sign: 'Changes the sign of the number at the cursor: 5 becomes −5 and back.',
        comma: 'Decimal point. The input also accepts a comma.',
        exponent: 'Times 10 to the power of …: the exponent comes next. Type 3×10⁸ as 3 EXP 8.',
        equals: 'Calculates the input. Then a digit starts anew, + − × ÷ go on with the ' +
          'result. In a formula it reads “Enter” and confirms the value.',
        cursorLeft: 'Moves the cursor left. You can also tap a place in the input.',
        cursorRight: 'Moves the cursor right. You can also tap a place in the input.',
        constantsClose: 'Closes the constants without inserting one.',
        viewClose: 'Closes this view and shows the keys again.',
        tabManual: 'How the calculator works, step by step.',
        tabInfo: 'About Geckulator: web address and licence.',
        tabSettings: 'Angles, number format, complex numbers and language.',
        tabInstall: 'So that Geckulator starts like an app, also without internet.',
        tabMath: 'Maths formulas: equations, areas, solids, interest and the rule of three.',
        tabPhysics: 'Physics formulas: motion, force, energy, electricity and density.',
        tabChemistry: 'Chemistry formulas: amount of substance, weighing out, dilution, gases ' +
          'and pH.',
        tabBiology: 'Biology and lab formulas: PCR, DNA, growth and genetics.',
        tabOwn: 'Your own formulas, the one used last first. Here you make new ones.',
        formulaHelp: 'Explains the formula and how the result is calculated.',
        explanationClose: 'Closes the explanation and shows the formulas again.',
      },
    },
    install: {
      button: 'Install',
      installed: 'Geckulator is already installed as an app.',
      file: 'Geckulator cannot be installed from a local file. Open it at its web address:',
      prompt: 'Installed as an app, Geckulator starts like a program and also works without ' +
        'internet.',
      apple: 'In your browser, tap "Share", then choose "Add to Home Screen".',
      other: 'In the browser menu, choose "Install", "Add to Home screen" or "Add to Dock". Not ' +
        'every browser can do this.',
    },
    update: {
      text: 'New version available',
      reload: 'Reload',
    },
    errors: {
      incomplete: 'Incomplete input',
      syntax: 'Input error',
      unbalanced: 'One bracket too many',
      missingOperator: 'Operator missing',
      afterPercent: 'Operator missing after %',
      badNumber: 'Invalid number',
      exponent: '×10 needs a number before and after it',
      unknownSymbol: 'Unknown symbol: {detail}',
      argumentCount: 'Wrong number of values in the brackets',
      divisionByZero: 'Division by 0',
      undefinedResult: 'Undefined',
      tooLarge: 'Result is too large',
      hexInteger: 'HEX only for whole numbers',
      hexRange: 'Too large for HEX',
      noVariable: 'A formula needs a variable: A–D, X, Y',
      tooLong: 'Input is too long',
      emptyVariable: 'Empty variable: {detail}',
      factorial: 'n! only for whole numbers from 0',
      combinatorics: 'nCr/nPr: only whole numbers with 0 ≤ r ≤ n',
      angle: 'The angle must be real',
      tangentPole: 'tan is not defined here',
      notAllowed: 'Not allowed',
      internal: 'Calculation error',
    },
  };

  const spanish = {
    name: 'Español',
    htmlLang: 'es',
    decimalMark: ',',
    keyLabels: {
      history: 'Historial',
      guide: 'Ayuda',
      conj: 'conj',
      decimal: '⇄0,5',
      formulas: 'Fórmulas',
      enter: 'Intro',
      ok: 'OK',
    },
    unitNames: {},
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Constantes',
      history: 'Historial',
      guide: 'Ayuda',
      angle: 'Cambiar el modo de ángulo DEG o RAD',
      format: 'Cambiar el formato de número: normal, científico, ingeniería, hexadecimal',
      memoryRecall: 'Insertar la memoria M',
      memoryStore: 'Guardar el resultado en la memoria',
      memoryAdd: 'Sumar el resultado a la memoria',
      memorySubtract: 'Restar el resultado de la memoria',
      memoryClear: 'Borrar la memoria',
      sin: 'Seno',
      cos: 'Coseno',
      tan: 'Tangente',
      ln: 'Logaritmo natural',
      log: 'Logaritmo en base 10',
      logBase: 'Logaritmo en cualquier base',
      log2: 'Logaritmo en base 2',
      exp2: '2 elevado a',
      power: 'x elevado a y',
      sqrt: 'Raíz cuadrada',
      square: 'Al cuadrado',
      percent: 'Por ciento',
      open: 'Abrir paréntesis',
      close: 'Cerrar paréntesis',
      semicolon: 'Separador punto y coma',
      fraction: 'Raya de fracción',
      decimal: 'Mostrar como fracción o decimal',
      formulas: 'Fórmulas',
      enter: 'Confirmar valor',
      ok: 'Guardar fórmula',
      delete: 'Borrar',
      clear: 'Borrar todo',
      multiply: 'Por',
      divide: 'Dividido entre',
      add: 'Más',
      subtract: 'Menos',
      sign: 'Cambiar el signo',
      comma: 'Coma decimal',
      exponent: 'Potencia de diez',
      equals: 'Igual',
      arcsin: 'Arcoseno',
      arccos: 'Arcocoseno',
      arctan: 'Arcotangente',
      exp: 'e elevado a',
      exp10: '10 elevado a',
      reciprocal: 'Inverso',
      cube: 'Al cubo',
      cbrt: 'Raíz cúbica',
      root: 'Raíz de índice x',
      factorial: 'Factorial',
      combinations: 'Combinaciones de n en r',
      permutations: 'Permutaciones',
      i: 'Unidad imaginaria i',
      polar: 'Ángulo de la forma polar',
      abs: 'Valor absoluto',
      arg: 'Argumento',
      conj: 'Conjugado',
      re: 'Parte real',
      im: 'Parte imaginaria',
      pi: 'Pi',
      e: 'Número e',
      ans: 'Último resultado Ans',
      complexFormat: 'Mostrar los números complejos como a+bi o r∠φ',
      store: 'Guardar en una variable',
      clearVariables: 'Vaciar las variables A a Y',
      variableA: 'Variable A',
      variableB: 'Variable B',
      variableC: 'Variable C',
      variableD: 'Variable D',
      variableX: 'Variable X',
      variableY: 'Variable Y',
      hexA: 'Cifra hexadecimal A',
      hexB: 'Cifra hexadecimal B',
      hexC: 'Cifra hexadecimal C',
      hexD: 'Cifra hexadecimal D',
      hexE: 'Cifra hexadecimal E',
      hexF: 'Cifra hexadecimal F',
      sinh: 'Seno hiperbólico',
      cosh: 'Coseno hiperbólico',
      tanh: 'Tangente hiperbólica',
      arsinh: 'Argumento seno hiperbólico',
      arcosh: 'Argumento coseno hiperbólico',
      artanh: 'Argumento tangente hiperbólica',
    },
    display: {
      area: 'Pantalla',
      input: 'Entrada',
      empty: 'vacía',
      cursorLeft: 'Mover el cursor a la izquierda',
      cursorRight: 'Mover el cursor a la derecha',
      memory: 'M',
      formats: { normal: 'NORM', sci: 'SCI', eng: 'ENG', hex: 'HEX' },
      settingKeys: 'Fila superior de teclas',
      functionKeys: 'Teclas de funciones',
      numberKeys: 'Números y operadores',
    },
    pages: {
      start: 'Funciones básicas',
      left: 'Funciones hiperbólicas, base libre',
      right: 'Conteo, funciones inversas, base e y 3',
      memory: 'Memoria y variables',
      complex: 'Números complejos, base 2 y cifras hex',
    },
    views: { close: 'Cerrar' },
    settings: {
      reset: {
        title: 'Restablecer',
        defaults: 'Volver a los valores iniciales',
        defaultsHint:
          'Modo de ángulo, formato de número, números complejos e idioma como al principio. Lo ' +
          'guardado se queda.',
        all: 'Restablecer del todo',
        allHint:
          'Borra además todo lo guardado: variables, memoria, historial, fórmulas propias y las ' +
          'últimas constantes usadas.',
        question: '¿Borrar de verdad todo? No se puede deshacer.',
        yes: 'Sí, borrar todo',
        no: 'Cancelar',
      },
      angleMode: 'Modo de ángulo',
      numberFormat: 'Formato de número',
      complexFormat: 'Números complejos',
      language: 'Idioma',
      values: {
        DEG: 'Grados (DEG)',
        RAD: 'Radianes (RAD)',
        normal: 'Normal',
        sci: 'Científico',
        eng: 'Ingeniería',
        hex: 'Hexadecimal (HEX)',
        rect: 'a+bi',
        polar: 'r∠φ',
      },
    },
    history: {
      title: 'Historial',
      empty: 'Todavía no hay cálculos.',
      remove: 'Borrar la entrada',
      clear: 'Borrar el historial',
    },
    variables: { empty: 'vacía' },
    formulas: {
      title: 'Fórmulas',
      hint: 'Escribe los valores uno a uno y confirma cada uno con «Intro». ◀ vuelve atrás, AC ' +
        'cancela.',
      names: {
        pq: 'Fórmula pq',
        abc: 'Fórmula cuadrática',
        hypotenuse: 'Pitágoras: hipotenusa',
        leg: 'Pitágoras: cateto',
        circle: 'Círculo',
        sphere: 'Esfera',
        cylinder: 'Cilindro',
        triangle: 'Triángulo',
        interest: 'Interés compuesto',
        ruleOfThree: 'Regla de tres',
        speed: 'Velocidad',
        fall: 'Caída libre (s, m)',
        force: 'Fuerza',
        kinetic: 'Energía cinética',
        ohm: 'Ley de Ohm y potencia',
        density: 'Densidad',
        amount: 'Cantidad de sustancia',
        weighOut: 'Masa que pesar (mol/L, L, g/mol)',
        dilution: 'Dilución',
        gas: 'Gas ideal (Pa, K, m³)',
        ph: 'Valor de pH (25 °C)',
        pcr: 'Copias de PCR',
        dnaCopies: 'Número de copias de ADN (ng, bp)',
        dnaConc: 'Concentración de ADN (ng/µL)',
        doubling: 'Tiempo de duplicación',
        hardyWeinberg: 'Hardy-Weinberg',
      },
      explain: 'Explicación',
      method: 'Cómo se calcula',
      // For each formula: what it is for, how it is calculated and an example.
      explanations: {
        pq: [
          'Resuelve ecuaciones de segundo grado de la forma x² + p·x + q = 0. p es el número ' +
            'delante de x, q el número sin x. Si x² lleva un factor, divide antes todo por él.',
          'x₁,₂ = −p/2 ± √((p/2)² − q). Si lo que está bajo la raíz es positivo, hay dos ' +
            'soluciones; si es 0, una doble; si es negativo, dos complejas. Si las soluciones ' +
            'están muy separadas, la menor se calcula como q ÷ (la mayor), para no perder cifras.',
          'p = −3, q = 2: x₁,₂ = 1,5 ± √(1,5² − 2) = 1,5 ± 0,5, así que x₁ = 2 y x₂ = 1.',
        ],
        abc: [
          'Resuelve a·x² + b·x + c = 0. a no puede ser 0; si no, la ecuación no es de segundo ' +
            'grado.',
          'x₁,₂ = (−b ± √(b² − 4·a·c)) ÷ (2·a). La calculadora divide primero por a y sigue ' +
            'como en la fórmula pq con p = b ÷ a y q = c ÷ a. El resultado es el mismo.',
          'a = 2, b = −6, c = 4: p = −3, q = 2, así que x₁ = 2 y x₂ = 1.',
        ],
        hypotenuse: [
          'En un triángulo rectángulo, c es el lado más largo, frente al ángulo recto. a y b ' +
            'son los dos catetos, que forman el ángulo recto.',
          'c = √(a² + b²): eleva al cuadrado los dos catetos, súmalos y saca la raíz.',
          'a = 3, b = 4: c = √(9 + 16) = √25 = 5.',
        ],
        leg: [
          'Calcula un cateto a de un triángulo rectángulo. c es la hipotenusa (frente al ' +
            'ángulo recto), b el otro cateto.',
          'a = √(c² − b²): resta b² de c² y saca la raíz. Si b es más largo que c, ese ' +
            'triángulo no existe y el resultado es un número imaginario.',
          'c = 5, b = 3: a = √(25 − 9) = √16 = 4.',
        ],
        circle: [
          'Área A y perímetro C de un círculo de radio r (la mitad del diámetro).',
          'A = π·r² y C = 2·π·r. π vale aproximadamente 3,14159.',
          'r = 5: A = π·25 ≈ 78,54 y C = 10·π ≈ 31,42.',
        ],
        sphere: [
          'Volumen V y superficie S de una esfera de radio r.',
          'V = 4⁄3·π·r³ (primero 4·π·r³, luego entre 3) y S = 4·π·r².',
          'r = 2: V = 4·π·8 ÷ 3 ≈ 33,51 y S = 4·π·4 ≈ 50,27.',
        ],
        cylinder: [
          'Volumen V de un cilindro de radio r y altura h.',
          'V = π·r²·h: la base redonda π·r² por la altura.',
          'r = 2, h = 5: V = π·4·5 ≈ 62,83.',
        ],
        triangle: [
          'Área A de un triángulo de base a y altura h sobre ella.',
          'A = a·h ÷ 2: la mitad del área del rectángulo de lados a y h.',
          'a = 3, h = 4: A = 3·4 ÷ 2 = 6.',
        ],
        interest: [
          'Capital final Cₙ cuando el capital inicial C₀ crece n años con un interés del p % ' +
            'anual y los intereses también dan interés.',
          'Cₙ = C₀·(1 + p ÷ 100)ⁿ: cada año el capital se multiplica por 1 + p ÷ 100.',
          'C₀ = 1000, p = 5, n = 2: Cₙ = 1000·1,05² = 1102,5.',
        ],
        ruleOfThree: [
          'Regla de tres para magnitudes proporcionales: con a va b, y se busca x, que va con ' +
            'c.',
          'x = b·c ÷ a: es como calcular primero el valor de 1 (b ÷ a) y luego multiplicar por ' +
            'c.',
          '3 kg cuestan 4,50 €, ¿cuánto cuestan 5 kg? a = 3, b = 4,5, c = 5: x = 4,5·5 ÷ 3 = ' +
            '7,5 €.',
        ],
        speed: [
          'Velocidad media v a partir de la distancia d y el tiempo t. Con d en m y t en s, v ' +
            'sale en m/s. Por 3,6 da km/h.',
          'v = d ÷ t.',
          'd = 100, t = 8: v = 12,5 m/s, es decir, 45 km/h.',
        ],
        fall: [
          'Caída libre desde el reposo sin rozamiento del aire: tras el tiempo t (en s), el ' +
            'cuerpo ha caído h metros y va a v m/s.',
          'h = g·t² ÷ 2 y v = g·t, con la aceleración de la gravedad g = 9,80665 m/s².',
          't = 3: h = 9,80665·9 ÷ 2 ≈ 44,13 m y v ≈ 29,42 m/s.',
        ],
        force: [
          'Fuerza F que acelera una masa m con a (segunda ley de Newton). Con m en kg y a en ' +
            'm/s², F sale en newtons (N).',
          'F = m·a. Para el peso, toma como a la gravedad, 9,81 m/s².',
          'm = 1500, a = 2: F = 3000 N.',
        ],
        kinetic: [
          'Energía cinética E de una masa m con la velocidad v. Con m en kg y v en m/s, E sale ' +
            'en julios (J).',
          'E = m·v² ÷ 2. El doble de velocidad significa cuatro veces más energía.',
          'm = 1500, v = 20 (72 km/h): E = 1500·400 ÷ 2 = 300000 J = 300 kJ.',
        ],
        ohm: [
          'Tensión V y potencia P en una resistencia R (en Ω) con la corriente I (en A). V ' +
            'sale en voltios y P en vatios.',
          'V = R·I (ley de Ohm) y P = V·I, o sea, P = R·I².',
          'R = 100, I = 0,5: V = 50 voltios y P = 25 vatios.',
        ],
        density: [
          'Densidad ρ: cuánta masa m hay en un volumen V. Con m en g y V en cm³, ρ sale en ' +
            'g/cm³.',
          'ρ = m ÷ V.',
          'm = 270, V = 100: ρ = 2,7 g/cm³, como el aluminio.',
        ],
        amount: [
          'Cantidad de sustancia n (en mol) de una masa m (en g) con la masa molar M (en ' +
            'g/mol).',
          'n = m ÷ M.',
          'Sal común, M = 58,44: m = 5,844 g son n = 0,1 mol.',
        ],
        weighOut: [
          'Cuánta sustancia pesar para una disolución: c es la concentración deseada (mol/L), ' +
            'V el volumen (L) y M la masa molar (g/mol).',
          'm = c·V·M: primero la cantidad de sustancia c·V (en mol), luego por M. El resultado ' +
            'está en g.',
          '500 mL de agua salada de 0,15 mol/L: c = 0,15, V = 0,5, M = 58,44: m ≈ 4,38 g.',
        ],
        dilution: [
          'Diluir: ¿qué volumen V₁ de la disolución madre de concentración c₁ necesitas para ' +
            'el volumen V₂ de concentración c₂?',
          'V₁ = c₂·V₂ ÷ c₁, porque la cantidad de sustancia no cambia (c₁·V₁ = c₂·V₂). Después ' +
            'se completa hasta V₂ con disolvente. c₁ y c₂ en la misma unidad, V₁ tiene la unidad ' +
            'de V₂.',
          'Disolución madre 10×, se quieren 100 mL a 1×: c₁ = 10, c₂ = 1, V₂ = 100: V₁ = 10 ' +
            'mL, más 90 mL de agua.',
        ],
        gas: [
          'Volumen V de un gas ideal con la cantidad de sustancia n (mol), la temperatura T ' +
            '(K) y la presión p (Pa). T = °C + 273,15.',
          'V = n·R·T ÷ p con la constante de los gases R = 8,314 J/(mol·K). V sale en m³, 1 m³ ' +
            '= 1000 L.',
          '1 mol a 0 °C y 101325 Pa: V = 8,314·273,15 ÷ 101325 ≈ 0,0224 m³ = 22,4 L.',
        ],
        ph: [
          'pH y pOH a partir de la concentración de iones H⁺, c(H⁺), en mol/L, a 25 °C.',
          'pH = −log(c(H⁺)) (logaritmo decimal) y pOH = 14 − pH. Por debajo de 7 la disolución ' +
            'es ácida, por encima, básica. En un ácido fuerte como el HCl, c(H⁺) es la ' +
            'concentración del ácido.',
          'c(H⁺) = 0,001: pH = 3 y pOH = 11.',
        ],
        pcr: [
          'Copias N tras n ciclos de PCR, a partir de N₀ copias. E es la eficiencia en tanto ' +
            'por ciento: con 100 % se duplican en cada ciclo.',
          'N = N₀·(1 + E ÷ 100)ⁿ. Solo vale en la fase exponencial, después la PCR se frena.',
          'N₀ = 100, E = 100, n = 10: N = 100·2¹⁰ = 102400.',
        ],
        dnaCopies: [
          'Número N de moléculas de ADN en m nanogramos de ADN de doble cadena con la longitud ' +
            'L en pares de bases (bp).',
          'La masa en g es m·10⁻⁹ y la masa molar L·650 g/mol. Masa ÷ masa molar es la ' +
            'cantidad en mol; por la constante de Avogadro, 6,022·10²³, da las moléculas.',
          'm = 1, L = 1000: N = 10⁻⁹ ÷ 650000 · 6,022·10²³ ≈ 9,26·10⁸.',
        ],
        dnaConc: [
          'Concentración c (ng/µL) de ADN de doble cadena a partir de la absorbancia A₂₆₀ a ' +
            '260 nm (paso de 1 cm). F es el factor de dilución de la muestra medida (sin diluir: ' +
            '1).',
          'c = A₂₆₀·50·F: A₂₆₀ = 1 son 50 ng/µL de ADN de doble cadena. Para ARN serían 40 y ' +
            'para ADN de cadena sencilla 33 ng/µL.',
          'A₂₆₀ = 0,25, muestra diluida 1:20 (F = 20): c = 0,25·50·20 = 250 ng/µL.',
        ],
        doubling: [
          'Tiempo de duplicación t₂ en el crecimiento exponencial: de N₀ se llega a N en el ' +
            'tiempo t (células, densidad óptica, …).',
          'El número de duplicaciones es ln(N ÷ N₀) ÷ ln 2, así que t₂ = t·ln 2 ÷ ln(N ÷ N₀). ' +
            't₂ tiene la unidad de t.',
          'N₀ = 100, N = 800, t = 6 horas: 3 duplicaciones, así que t₂ = 2 horas.',
        ],
        hardyWeinberg: [
          'Un gen con dos alelos, dominante (proporción p) y recesivo (proporción q), p + q = ' +
            '1. q² es la proporción de homocigotos recesivos, por ejemplo los afectados. Vale en ' +
            'poblaciones grandes, con apareamiento al azar y sin selección, mutación ni ' +
            'migración.',
          'q = √(q²), p = 1 − q, y la proporción de heterocigotos (portadores) es 2pq = 2·(1 − ' +
            'q)·q.',
          '1 de cada 2500 está afectado, q² = 0,0004: q = 0,02 y 2pq = 0,0392, es decir, un 4 ' +
            '% son portadores.',
        ],
      },
      newFormula: 'Fórmula nueva',
      remove: 'Borrar fórmula',
      draftHint: 'Con A–D, X, Y y luego OK',
      // Variables and results written differently in this language.
      symbols: {
        capital: 'C₀',
        endCapital: 'Cₙ',
        circumference: 'C',
        surface: 'S',
        distance: 'd',
        voltage: 'V',
      },
      tabs: {
        math: 'Mates', physics: 'Física', chemistry: 'Quím.', biology: 'Bio', own: 'Propias',
      },
    },
    guide: {
      title: 'Ayuda',
      tabs: { manual: 'Ayuda', info: 'Info', settings: 'Ajustes', install: 'Instalar' },
      // [title, paragraph, paragraph, ...]
      manual: [
        [
          'Cómo calcular',
          'Escribe la cuenta como en el cuaderno, por ejemplo 3 + 4 × 2, y luego =. Primero se ' +
            'hacen × y ÷, así que sale 11.',
          'Mientras escribes, debajo de la entrada aparece una vista previa. Después de =, una ' +
            'cifra empieza una cuenta nueva y + − × ÷ siguen con el resultado (Ans).',
        ],
        [
          'Corregir',
          'DEL borra a la izquierda del cursor, AC toda la entrada. Mueve el cursor con ◀ y ▶, o ' +
            'tocando la entrada.',
        ],
        [
          'Mover las filas del centro',
          'Las tres filas del centro se pueden cambiar: desliza el dedo o arrastra con el ratón. ' +
            'La fila de arriba se queda.',
          'Desliza hacia la derecha: sinh, cosh, tanh y teclas con tu propia base (ˣ√y, xʸ, logₓ).',
          'Desliza hacia la izquierda: n!, nCr, nPr, arcsin, arccos, arctan y ³√, x³, ln, eˣ.',
          'Desliza hacia abajo: la memoria M, las variables y arsinh, arcosh, artanh.',
          'Desliza hacia arriba: números complejos, log₂, 2ˣ y las cifras hex A–F.',
          'Después de una tecla vuelve sola la página inicial.',
        ],
        [
          'Paréntesis',
          'Lo que está entre paréntesis se calcula primero. Cada nivel tiene su color, así ves ' +
            'qué paréntesis van juntos. Al final puedes omitir ")".',
        ],
        [
          'Porcentaje',
          '50 % es 50 ÷ 100, o sea 0,5. Después de + o − es la parte: 200 + 10 % da 220, 200 − ' +
            '25 % da 150.',
        ],
        [
          'Fracciones',
          'Escribe el numerador, luego a/b y luego el denominador: 1 a/b 2 + 1 a/b 3 da 5⁄6. La ' +
            'raya de fracción une más que × y ÷, por eso 1⁄2 ÷ 3⁄4 = 2⁄3.',
          'El resultado es una fracción. ⇄0,5 lo muestra como decimal y al revés. Los números ' +
            'mixtos se escriben como suma, por ejemplo 2 + 1⁄3. Con raíces, sin o π el resultado ' +
            'es un número decimal.',
        ],
        [
          'Potencias, raíces, logaritmos',
          'x² y x³ elevan el número anterior a 2 o a 3. En xʸ escribe primero la base y luego el ' +
            'exponente. En ˣ√y primero qué raíz quieres y luego el número.',
          'log pregunta «¿10 elevado a qué?», ln «¿e elevado a qué?» y log₂ «¿2 elevado a qué?». ' +
            'Con logₓ eliges la base: log(81;3) es 4, porque 3⁴ = 81.',
        ],
        [
          'Trigonometría',
          'Arriba ves si se usa DEG (grados, un giro son 360°) o RAD (radianes, un giro son 2π). ' +
            'En el colegio se suele usar DEG.',
          'sin, cos y tan dan para un ángulo la razón entre dos lados de un triángulo ' +
            'rectángulo. arcsin, arccos y arctan encuentran el ángulo. Mantén una tecla para ver ' +
            'el dibujo.',
        ],
        [
          'Factorial y contar',
          'n! = 1×2×…×n. nCr cuenta selecciones en las que no importa el orden, como en la ' +
            'lotería: 49 nCr 6 = 13983816. nPr cuenta selecciones en las que el orden importa.',
        ],
        [
          'Memoria y variables',
          'Desliza las filas del centro hacia abajo. MS guarda el resultado en la memoria M, M+ ' +
            'suma, M− resta, MR pone M en la entrada, MC vacía M.',
          'STO y luego A, B, C, D, X o Y guarda en una variable. Las teclas muestran los ' +
            'valores. La tecla «A–Y» vacía todas las variables.',
        ],
        [
          'Historial',
          'La tecla «Historial» de arriba muestra los últimos cálculos. Toca uno para volver a ' +
            'ponerlo en la entrada.',
        ],
        [
          'Números complejos',
          'i es el número con i² = −1. Con él, √(−4) tiene resultado: 2i. Desliza hacia arriba ' +
            'para ver las teclas.',
          'La tecla de arriba (a+bi o r∠φ) elige si ves parte real e imaginaria, o longitud y ' +
            'ángulo. Los números reales no cambian.',
        ],
        [
          'Constantes',
          '«cons» muestra valores importantes como la velocidad de la luz c. Toca uno para ' +
            'ponerlo; arriba están los últimos usados. Mantén una constante para ver su valor y ' +
            'unidad.',
        ],
        [
          'Fórmulas',
          'La tecla «Fórmulas», debajo de «Ayuda», muestra fórmulas en pestañas: Mates, ' +
            'Física, Quím., Bio y las tuyas. Elige una y la calculadora pide los valores uno a ' +
            'uno. Escribe cada uno y pulsa «Intro». Un valor también puede ser un cálculo.',
          '◀ vuelve un valor atrás, AC sale de la fórmula. Tras el último valor aparece el ' +
            'resultado, con la fórmula pq las dos soluciones. Después, Ans es la primera.',
          'Con «Fórmula nueva» creas las tuyas: escribe un cálculo con A, B, C, D, X o Y ' +
            '(desliza las filas del centro hacia abajo) y pulsa OK. Está en «Propias», la ' +
            'última usada primero, y ✕ la borra. La calculadora solo pone los valores, no ' +
            'despeja la fórmula.',
        ],
        [
          'Números muy grandes o pequeños',
          'EXP significa «por 10 elevado a»: 3 EXP 8 es 3×10⁸.',
          'La tecla de arriba (NORM, SCI, ENG o HEX) elige la escritura: normal, SCI (una cifra ' +
            'antes de la coma), ENG (exponente de tres en tres, como kilo y mili) o HEX.',
        ],
        [
          'Números hexadecimales',
          'En el formato HEX calculas en base 16, con las cifras 0–9 y A–F (A = 10, F = 15). De ' +
            'A a F están en la página que aparece al deslizar hacia arriba, en el ordenador ' +
            'escribe de a a f.',
          'HEX solo muestra números enteros. Cada número hex lleva delante 0x en gris; sin él, ' +
            'un número es decimal. Un número escrito conserva su base al cambiar de formato.',
        ],
        [
          'Explicación de cada tecla',
          'Mantén una tecla: verás qué hace, con un ejemplo. La tecla no actúa mientras tanto.',
        ],
        [
          'Teclado',
          'En el ordenador también puedes escribir: cifras, + − * /, ^ y paréntesis, p para π, ' +
            'Intro para =, Esc para AC.',
        ],
      ],
      info: {
        about: 'Geckulator es una calculadora científica que también calcula con números ' +
          'complejos. Funciona en el navegador, se puede instalar como una aplicación y entonces ' +
          'funciona sin internet.',
        version: 'Versión',
        web: 'Página web',
        license: 'Licencia',
        summary: 'Software libre bajo la GNU General Public License, versión 3 o posterior: ' +
          'puedes usarlo, cambiarlo y compartirlo, sin garantía. El texto de la licencia está en ' +
          'inglés.',
        math: 'Calcula con math.js (Apache-2.0). Sin cookies, sin rastreo, sin datos enviados a ' +
          'otros servidores.',
      },
    },
    constants: {
      title: 'Constantes',
      close: 'Cancelar',
      recent: 'Usadas recientemente',
      groups: {
        math: 'Matemáticas',
        physics: 'Física',
        chemistry: 'Química',
        astronomy: 'Astronomía',
        biology: 'Biología',
      },
      note: 'Mantén una tecla para ver valor y unidad. Física y química según CODATA 2022.',
      // [name, short name on the key] by the id in core.CONSTANT_GROUPS.
      names: {
        pi: ['Número pi', 'Pi'],
        e: ['Número de Euler e', 'Euler'],
        i: ['Unidad imaginaria i', 'Imaginaria'],
        phi: ['Número áureo', 'Áureo'],
        gamma: ['Constante de Euler-Mascheroni', 'Euler-M.'],
        zeta3: ['Constante de Apéry ζ(3)', 'Apéry'],
        delta: ['Constante de Feigenbaum', 'Feigenb.'],
        c: ['Velocidad de la luz en el vacío', 'Luz'],
        h: ['Constante de Planck', 'Planck'],
        hbar: ['Constante de Planck reducida', 'Planck/2π'],
        G: ['Constante de gravitación', 'Gravit.'],
        g: ['Gravedad estándar', 'Caída'],
        qe: ['Carga elemental', 'Carga'],
        eV: ['Electronvoltio', 'eVoltio'],
        me: ['Masa del electrón', 'Electrón'],
        mmu: ['Masa del muón', 'Muón'],
        mp: ['Masa del protón', 'Protón'],
        mn: ['Masa del neutrón', 'Neutrón'],
        eps0: ['Permitividad del vacío', 'Eléctrica'],
        mu0: ['Permeabilidad del vacío', 'Magnética'],
        ke: ['Constante de Coulomb', 'Coulomb'],
        k: ['Constante de Boltzmann', 'Boltzm.'],
        sigma: ['Constante de Stefan-Boltzmann', 'Stefan-B.'],
        alpha: ['Constante de estructura fina', 'E. fina'],
        a0: ['Radio de Bohr', 'Bohr'],
        Rinf: ['Constante de Rydberg', 'Rydberg'],
        muB: ['Magnetón de Bohr', 'Magnetón'],
        muN: ['Magnetón nuclear', 'Nuclear'],
        Phi0: ['Cuanto de flujo magnético', 'Flujo'],
        wien: ['Constante de desplazamiento de Wien', 'Wien'],
        lPl: ['Longitud de Planck', 'Planck l.'],
        mPl: ['Masa de Planck', 'Planck m.'],
        tPl: ['Tiempo de Planck', 'Planck t.'],
        NA: ['Constante de Avogadro', 'Avogadro'],
        R: ['Constante de los gases', 'Gases'],
        F: ['Constante de Faraday', 'Faraday'],
        u: ['Unidad de masa atómica', 'Masa at.'],
        Vm: ['Volumen molar de un gas ideal a 0 °C y 101325 Pa', 'V. molar'],
        V25: ['Volumen molar de un gas ideal a 25 °C y 101325 Pa', 'Molar 25°'],
        T0: ['Cero grados Celsius', '0 °C'],
        atm: ['Atmósfera estándar', 'Presión'],
        cal: ['Caloría', 'Caloría'],
        Kw: ['Producto iónico del agua', 'Agua'],
        au: ['Unidad astronómica', 'UA'],
        ly: ['Año luz', 'Año luz'],
        pc: ['Pársec', 'Pársec'],
        yr: ['Año juliano', 'Año'],
        Msun: ['Masa solar', 'Sol'],
        Rsun: ['Radio solar', 'R. solar'],
        Lsun: ['Luminosidad solar', 'Lum. sol'],
        Mearth: ['Masa de la Tierra', 'Tierra'],
        Rearth: ['Radio medio de la Tierra', 'Radio T.'],
        Mmoon: ['Masa de la Luna', 'Luna'],
        dmoon: ['Distancia media Tierra-Luna', 'D. Luna'],
        Mbp: ['Masa molar media por par de bases (ADN)', 'por pb'],
        Mnt: ['Masa molar media por nucleótido (ADN)', 'por nt'],
        Maa: ['Masa molar media por aminoácido', 'por aa'],
      },
      // What a constant is, shown when its key is held.
      about: {
        pi: 'Perímetro de un círculo dividido entre su diámetro, igual en todos los círculos.',
        e: 'Base del logaritmo natural. Aparece donde algo crece o decae de forma constante.',
        i: 'La unidad imaginaria con i² = −1, base de los números complejos.',
        phi: 'Número áureo: un segmento partido de modo que todo ÷ parte mayor = mayor ÷ menor.',
        gamma: 'El valor al que se acerca cada vez más 1 + 1/2 + … + 1/n − ln n.',
        zeta3: 'La suma infinita 1 + 1/2³ + 1/3³ + 1/4³ + …',
        delta: 'Lo rápido que en algunos sistemas se dobla el periodo hasta llegar al caos.',
        c: 'La velocidad de la luz en el vacío, el límite de la naturaleza. Con ella se define ' +
          'el metro.',
        h: 'Energía de una partícula de luz: E = h × frecuencia.',
        hbar: 'h dividido entre 2π, la unidad del momento angular en física cuántica.',
        G: 'Con qué fuerza se atraen las masas: F = G m₁ m₂ ÷ r².',
        g: 'Caída libre normalizada en la Tierra: un cuerpo que cae gana esta velocidad cada ' +
          'segundo.',
        qe: 'Carga de un protón. El electrón tiene la misma, pero negativa.',
        eV: 'Energía que gana un electrón con 1 voltio, en julios.',
        me: 'Masa de un electrón en reposo, la partícula ligera y negativa de los átomos.',
        mmu: 'El muón es como un electrón pesado (≈ 207 veces más), pero se desintegra pronto.',
        mp: 'Masa de un protón en reposo, partícula positiva del núcleo.',
        mn: 'Masa de un neutrón en reposo, partícula sin carga del núcleo.',
        eps0: 'En la ley de Coulomb une la carga con el campo eléctrico.',
        mu0: 'Une una corriente eléctrica con el campo magnético que crea.',
        ke: 'Fuerza entre dos cargas (ley de Coulomb): F = k_e q₁ q₂ ÷ r².',
        k: 'Une temperatura y energía: las partículas tienen más o menos la energía k_B × T.',
        sigma: 'Un cuerpo negro caliente irradia la potencia σ A T⁴ (A: área, T: temperatura).',
        alpha: 'Intensidad de la fuerza electromagnética, un número puro ≈ 1/137.',
        a0: 'Distancia típica del electrón al núcleo en el átomo de hidrógeno.',
        Rinf: 'Determina qué colores (longitudes de onda) emite el hidrógeno.',
        muB: 'Unidad natural del magnetismo de un electrón.',
        muN: 'Unidad natural del magnetismo de los núcleos atómicos.',
        Phi0: 'El flujo magnético más pequeño a través de un anillo superconductor: h ÷ 2e.',
        wien: 'λ_max = b ÷ T: un cuerpo a la temperatura T irradia más en esta longitud de onda.',
        lPl: 'Longitud diminuta por debajo de la cual nuestra física no basta: √(ħG ÷ c³).',
        mPl: 'Escala de masa donde importan la cuántica y la gravedad: √(ħc ÷ G).',
        tPl: 'Lo que tarda la luz en recorrer una longitud de Planck.',
        NA: 'Número de partículas en 1 mol de una sustancia.',
        R: 'La constante de los gases en la ley de los gases ideales p V = n R T.',
        F: 'Carga de 1 mol de electrones, usada en la electrólisis.',
        u: '1/12 de la masa de un átomo de ¹²C, la unidad de las masas atómicas.',
        Vm: 'Espacio que ocupa 1 mol de gas ideal a 0 °C y 1013 hPa.',
        V25: 'Espacio que ocupa 1 mol de gas ideal a 25 °C y 1013 hPa.',
        T0: '0 °C en kelvin: kelvin = °C + este número.',
        atm: 'Presión normal del aire al nivel del mar.',
        cal: 'Energía de una caloría en julios (termoquímica). 1 kcal = 1000 cal.',
        Kw: '[H⁺]·[OH⁻] en agua pura a 25 °C (redondeado), de ahí el pH 7.',
        au: 'Distancia media Tierra–Sol, hoy definida como valor fijo.',
        ly: 'Distancia que recorre la luz en un año: una longitud, no un tiempo.',
        pc: 'Distancia desde la que 1 UA se ve bajo un ángulo de 1 segundo de arco.',
        yr: 'Un año juliano de 365,25 días, en segundos.',
        Msun: 'Masa del Sol, a menudo la unidad de masa en astronomía.',
        Rsun: 'Radio del Sol, valor de referencia fijo de la IAU.',
        Lsun: 'Potencia que irradia el Sol (valor de referencia de la IAU).',
        Mearth: 'Masa de la Tierra, la medida de comparación para planetas.',
        Rearth: 'Radio medio de la Tierra (algo achatada en los polos).',
        Mmoon: 'Masa de la Luna, cerca de 1/81 de la Tierra.',
        dmoon: 'Distancia media Tierra–Luna (semieje mayor), unos 30 diámetros terrestres.',
        Mbp: 'Masa molar redondeada por par de bases de ADN de doble cadena.',
        Mnt: 'Masa molar redondeada por nucleótido de ADN de cadena simple.',
        Maa: 'Masa molar redondeada por aminoácido de una proteína.',
      },
    },
    help: {
      example: 'Ejemplo',
      now: 'Ahora',
      // The sides of the right triangle.
      triangle: { opposite: 'cateto opuesto', adjacent: 'cateto adyacente',
        hypotenuse: 'hipotenusa' },
      // By the id of a key; "digit" and "variable" stand for all of them.
      keys: {
        constants: 'Constantes de la naturaleza y otros valores fijos, ordenados por materia. ' +
          'Toca una para ponerla.',
        angle: 'Cómo se miden los ángulos. DEG: en grados, un giro son 360°. RAD: en radianes, ' +
          'un giro son 2π.',
        format: 'Cómo se escriben los resultados: normal, científico (SCI: una cifra antes de la ' +
          'coma × 10ⁿ) o ingeniería (ENG: n de tres en tres). HEX muestra y lee enteros ' +
          'en base 16; de A a F están en la página de abajo.',
        complexFormat: 'Cómo se muestran los resultados complejos: como a+bi o como longitud y ' +
          'ángulo r∠φ. Los reales no cambian.',
        history: 'Muestra los últimos cálculos. Toca uno para volver a ponerlo en la entrada.',
        guide: 'Ayuda, información de la aplicación, ajustes e instalación.',
        reciprocal: '1 dividido entre el número anterior. De 4 sale un cuarto.',
        fraction: 'Raya de fracción: numerador, a/b y denominador. Une más que × y ÷. Con ' +
          'raíces, sin y similares el resultado es un decimal.',
        decimal: 'Muestra un resultado en fracción como decimal y, al pulsar otra vez, como ' +
          'fracción. Tras la siguiente entrada vuelven las fracciones.',
        hex: 'Las cifras de A a F (10 a 15) del formato HEX. Fuera de HEX están bloqueadas, ' +
          'igual que la coma y EXP dentro de HEX.',
        formulas: 'Fórmulas de matemáticas, física, química y biología, y las tuyas: elige una, ' +
          'escribe los valores uno a uno y confirma cada uno con «Intro». ◀ vuelve atrás, AC ' +
          'cancela. Luego Ans es el primer resultado.',
        factorial: 'n! = 1×2×…×n, las formas de ordenar n cosas. Para enteros desde 0.',
        combinations: 'De cuántas formas se pueden elegir r de n cosas si el orden no importa, ' +
          'como en la lotería. Escribe n nCr r.',
        permutations: 'De cuántas formas se pueden elegir r de n cosas si el orden importa, como ' +
          'oro, plata y bronce. Escribe n nPr r.',
        e: 'Número de Euler e ≈ 2,718, la base de ln y eˣ, importante en crecimientos y ' +
          'desintegraciones.',
        semicolon: 'Separa dos valores en un paréntesis: log(8;2) es el logaritmo de 8 en base 2.',
        sin: 'El seno dice cuánto mide el cateto opuesto comparado con la hipotenusa. De un ' +
          'ángulo α sale un número de −1 a 1.',
        cos: 'El coseno dice cuánto mide el cateto adyacente comparado con la hipotenusa. De un ' +
          'ángulo α sale un número de −1 a 1.',
        tan: 'La tangente dice la pendiente: cateto opuesto entre adyacente, también ' +
          'sin\u00a0÷\u00a0cos. 45° son un 100 % de pendiente.',
        percent: 'Divide entre 100. Después de + o − es la parte del número anterior, útil para ' +
          'recargos y rebajas.',
        pi: 'Pi ≈ 3,14159: el perímetro de un círculo dividido entre su diámetro.',
        ans: 'El último resultado (answer). Después de =, + − × ÷ siguen con él.',
        sqrt: '¿Qué número por sí mismo da este valor? De un negativo sale imaginaria: √(−4) = 2i.',
        square: 'El número anterior por sí mismo, como el área de un cuadrado.',
        log: '«¿10 elevado a qué da x?» log(x) = y significa 10ʸ = x.',
        exp10: '10 elevado a x, la inversa de log. Útil para números muy grandes o muy pequeños.',
        open: 'Lo que está entre paréntesis se calcula primero. Cada nivel tiene su color. Al ' +
          'final puede faltar ")".',
        close: 'Cierra el último paréntesis abierto. Los que van juntos tienen el mismo color.',
        arsinh: 'Inversa de sinh: ¿para qué t es sinh t igual al número?',
        arcosh: 'Inversa de cosh: ¿para qué t es cosh t igual al número? Desde 1 el resultado es ' +
          'real.',
        artanh: 'Inversa de tanh: ¿para qué t es tanh t igual al número? Entre −1 y 1 el ' +
          'resultado es real.',
        sinh: 'La altura de un punto de la hipérbola x² − y² = 1, como sin en el círculo unidad. ' +
          'DEG/RAD no importa.',
        cosh: 'La anchura de un punto de la hipérbola x² − y² = 1. Una cadena colgante tiene la ' +
          'forma de cosh.',
        tanh: 'sinh\u00a0÷\u00a0cosh. Siempre está entre −1 y 1.',
        root: '¿Qué número elevado a x da el valor? Escribe primero x, luego la tecla y luego el ' +
          'valor.',
        power: 'Primero x, luego la tecla, luego y. 2⁴ es 2×2×2×2.',
        logBase: '«¿b elevado a qué da x?» La base b la eliges tú. Escribe x, luego ; y b.',
        arcsin: 'El seno al revés: de cateto opuesto ÷ hipotenusa (−1 a 1) sale el ángulo α. ' +
          'También se escribe sin⁻¹.',
        arccos: 'El coseno al revés: de cateto adyacente ÷ hipotenusa (−1 a 1) sale el ángulo α. ' +
          'También se escribe cos⁻¹.',
        arctan: 'La tangente al revés: de la pendiente, cateto opuesto ÷ adyacente, sale el ' +
          'ángulo α. También se escribe tan⁻¹.',
        cbrt: 'Raíz cúbica: ¿qué número elevado a 3 da el valor? De un negativo sale real: ∛(−8) ' +
          '= −2.',
        cube: 'El número anterior tres veces como factor, como el volumen de un cubo.',
        ln: '«¿e elevado a qué da x?», con e ≈ 2,718. ln(x) = y significa eʸ = x.',
        exp: 'e elevado a x, la inversa de ln. Describe crecimientos y desintegraciones.',
        memoryStore: 'Guarda el resultado de la entrada (o Ans) en la memoria M. El valor ' +
          'anterior se pierde.',
        memoryRecall: 'Pone la memoria M en la entrada. La tecla muestra lo que contiene.',
        memoryAdd: 'Suma el resultado de la entrada (o Ans) a la memoria M, útil para sumas.',
        memorySubtract: 'Resta el resultado de la entrada (o Ans) de la memoria M.',
        memoryClear: 'Vacía la memoria M.',
        variable: 'Un sitio para un número. Tócala para poner su nombre en la entrada. Para ' +
          'guardar: STO y esta tecla.',
        store: 'Guarda el resultado de la entrada (o Ans) en una variable: primero STO y luego ' +
          'A, B, C, D, X o Y.',
        clearVariables: 'Vacía todas las variables de A a Y. La memoria M se queda.',
        abs: 'La distancia del número a 0. |−5| es 5; en números complejos es la longitud r.',
        arg: 'El ángulo φ de z en el plano complejo, medido desde el eje real.',
        conj: 'a+bi pasa a ser a−bi, reflejado en el eje real.',
        re: 'El número a de a+bi, la posición en el eje horizontal.',
        im: 'El número b de a+bi, la posición en el eje vertical.',
        i: 'La unidad imaginaria con i²\u00a0=\u00a0−1. Con ella √(−1) también tiene solución, ' +
          'como en 3+4i.',
        polar: 'Forma polar r∠φ: número complejo de longitud r y ángulo φ. ∠ liga más fuerte que ' +
          '× y ÷.',
        log2: '«¿2 elevado a qué da x?» Útil para bits: 8 opciones necesitan 3 bits.',
        exp2: '2 elevado a x, la inversa de log₂. Cada paso duplica el valor.',
        digit: 'Pone la cifra en la entrada.',
        delete: 'Borra a la izquierda del cursor. Funciones como "sin(" se borran enteras.',
        clear: 'Vacía toda la entrada. La memoria, las variables y el historial se quedan.',
        multiply: 'Multiplicar. Antes de π, paréntesis, funciones y constantes puede faltar ×: ' +
          '2π = 2×π.',
        divide: 'No se puede dividir entre 0.',
        add: 'Primero se calculan × y ÷.',
        subtract: 'Restar, y al principio de un número también su signo.',
        sign: 'Cambia el signo del número junto al cursor: 5 pasa a −5 y al revés.',
        comma: 'Coma decimal. La entrada también acepta un punto.',
        exponent: 'Por 10 elevado a …: después va el exponente. 3×10⁸ se escribe 3 EXP 8.',
        equals: 'Calcula la entrada. Después, una cifra empieza de nuevo y + − × ÷ siguen con el ' +
          'resultado. En una fórmula pone «Intro» y confirma el valor.',
        cursorLeft: 'Mueve el cursor a la izquierda. También puedes tocar un punto de la entrada.',
        cursorRight: 'Mueve el cursor a la derecha. También puedes tocar un punto de la entrada.',
        constantsClose: 'Cierra las constantes sin poner ninguna.',
        viewClose: 'Cierra esta vista y vuelve a mostrar las teclas.',
        tabManual: 'Cómo funciona la calculadora, paso a paso.',
        tabInfo: 'Sobre Geckulator: dirección web y licencia.',
        tabSettings: 'Ángulos, formato de número, números complejos e idioma.',
        tabInstall: 'Para que Geckulator se abra como una aplicación, también sin internet.',
        tabMath: 'Fórmulas de matemáticas: ecuaciones, áreas, cuerpos, interés y regla de tres.',
        tabPhysics: 'Fórmulas de física: movimiento, fuerza, energía, electricidad y densidad.',
        tabChemistry: 'Fórmulas de química: cantidad de sustancia, pesada, dilución, gases y pH.',
        tabBiology: 'Fórmulas de biología y laboratorio: PCR, ADN, crecimiento y genética.',
        tabOwn: 'Tus propias fórmulas, la última usada primero. Aquí creas nuevas.',
        formulaHelp: 'Explica la fórmula y cómo se calcula el resultado.',
        explanationClose: 'Cierra la explicación y vuelve a mostrar las fórmulas.',
      },
    },
    install: {
      button: 'Instalar',
      installed: 'Geckulator ya está instalado como aplicación.',
      file: 'Geckulator no se puede instalar desde un archivo local. Ábrelo en su dirección web:',
      prompt: 'Instalado como aplicación, Geckulator se abre como un programa y también funciona ' +
        'sin internet.',
      apple: 'En el navegador, toca "Compartir" y elige "Añadir a pantalla de inicio".',
      other: 'En el menú del navegador, elige "Instalar", "Añadir a la pantalla de inicio" o ' +
        '"Añadir al Dock". No todos los navegadores pueden hacerlo.',
    },
    update: {
      text: 'Hay una versión nueva',
      reload: 'Recargar',
    },
    errors: {
      incomplete: 'Entrada incompleta',
      syntax: 'Error de entrada',
      unbalanced: 'Sobra un paréntesis',
      missingOperator: 'Falta un operador',
      afterPercent: 'Falta un operador después de %',
      badNumber: 'Número no válido',
      exponent: '×10 necesita un número antes y después',
      unknownSymbol: 'Símbolo desconocido: {detail}',
      argumentCount: 'Número de valores incorrecto en el paréntesis',
      divisionByZero: 'División por 0',
      undefinedResult: 'No definido',
      tooLarge: 'El resultado es demasiado grande',
      hexInteger: 'HEX solo para números enteros',
      hexRange: 'Demasiado grande para HEX',
      noVariable: 'La fórmula necesita una variable: A–D, X, Y',
      tooLong: 'La entrada es demasiado larga',
      emptyVariable: 'Variable vacía: {detail}',
      factorial: 'n! solo para números enteros desde 0',
      combinatorics: 'nCr/nPr: solo enteros con 0 ≤ r ≤ n',
      angle: 'El ángulo debe ser real',
      tangentPole: 'tan no está definida aquí',
      notAllowed: 'No permitido',
      internal: 'Error de cálculo',
    },
  };

  const french = {
    name: 'Français',
    htmlLang: 'fr',
    decimalMark: ',',
    keyLabels: {
      history: 'Historique',
      guide: 'Aide',
      conj: 'conj',
      decimal: '⇄0,5',
      formulas: 'Formules',
      enter: 'Entrée',
      ok: 'OK',
    },
    unitNames: {},
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Constantes',
      history: 'Historique',
      guide: 'Aide',
      angle: 'Changer le mode d’angle DEG ou RAD',
      format: 'Changer le format des nombres : normal, scientifique, ingénieur, hexadécimal',
      memoryRecall: 'Insérer la mémoire M',
      memoryStore: 'Mettre le résultat en mémoire',
      memoryAdd: 'Ajouter le résultat à la mémoire',
      memorySubtract: 'Soustraire le résultat de la mémoire',
      memoryClear: 'Effacer la mémoire',
      sin: 'Sinus',
      cos: 'Cosinus',
      tan: 'Tangente',
      ln: 'Logarithme népérien',
      log: 'Logarithme décimal',
      logBase: 'Logarithme de base au choix',
      log2: 'Logarithme de base 2',
      exp2: '2 puissance',
      power: 'x puissance y',
      sqrt: 'Racine carrée',
      square: 'Au carré',
      percent: 'Pour cent',
      open: 'Parenthèse ouvrante',
      close: 'Parenthèse fermante',
      semicolon: 'Séparateur point-virgule',
      fraction: 'Barre de fraction',
      decimal: 'Afficher en fraction ou en décimal',
      formulas: 'Formules',
      enter: 'Valider la valeur',
      ok: 'Enregistrer la formule',
      delete: 'Supprimer',
      clear: 'Tout effacer',
      multiply: 'Multiplié par',
      divide: 'Divisé par',
      add: 'Plus',
      subtract: 'Moins',
      sign: 'Changer le signe',
      comma: 'Virgule',
      exponent: 'Puissance de dix',
      equals: 'Égal',
      arcsin: 'Arc sinus',
      arccos: 'Arc cosinus',
      arctan: 'Arc tangente',
      exp: 'e puissance',
      exp10: '10 puissance',
      reciprocal: 'Inverse',
      cube: 'Au cube',
      cbrt: 'Racine cubique',
      root: 'Racine x-ième',
      factorial: 'Factorielle',
      combinations: 'Combinaisons de r parmi n',
      permutations: 'Arrangements',
      i: 'Unité imaginaire i',
      polar: 'Angle de la forme polaire',
      abs: 'Module',
      arg: 'Argument',
      conj: 'Conjugué',
      re: 'Partie réelle',
      im: 'Partie imaginaire',
      pi: 'Pi',
      e: 'Nombre e',
      ans: 'Dernier résultat Ans',
      complexFormat: 'Afficher les nombres complexes en a+bi ou r∠φ',
      store: 'Enregistrer dans une variable',
      clearVariables: 'Vider les variables A à Y',
      variableA: 'Variable A',
      variableB: 'Variable B',
      variableC: 'Variable C',
      variableD: 'Variable D',
      variableX: 'Variable X',
      variableY: 'Variable Y',
      hexA: 'Chiffre hexadécimal A',
      hexB: 'Chiffre hexadécimal B',
      hexC: 'Chiffre hexadécimal C',
      hexD: 'Chiffre hexadécimal D',
      hexE: 'Chiffre hexadécimal E',
      hexF: 'Chiffre hexadécimal F',
      sinh: 'Sinus hyperbolique',
      cosh: 'Cosinus hyperbolique',
      tanh: 'Tangente hyperbolique',
      arsinh: 'Argument sinus hyperbolique',
      arcosh: 'Argument cosinus hyperbolique',
      artanh: 'Argument tangente hyperbolique',
    },
    display: {
      area: 'Affichage',
      input: 'Saisie',
      empty: 'vide',
      cursorLeft: 'Déplacer le curseur vers la gauche',
      cursorRight: 'Déplacer le curseur vers la droite',
      memory: 'M',
      formats: { normal: 'NORM', sci: 'SCI', eng: 'ENG', hex: 'HEX' },
      settingKeys: 'Rangée du haut',
      functionKeys: 'Touches de fonction',
      numberKeys: 'Chiffres et opérateurs',
    },
    pages: {
      start: 'Fonctions de base',
      left: 'Fonctions hyperboliques, base au choix',
      right: 'Dénombrement, réciproques, base e et 3',
      memory: 'Mémoire et variables',
      complex: 'Nombres complexes, base 2 et chiffres hex',
    },
    views: { close: 'Fermer' },
    settings: {
      reset: {
        title: 'Réinitialiser',
        defaults: 'Revenir aux réglages de départ',
        defaultsHint:
          'Mode d’angle, format des nombres, nombres complexes et langue comme au premier ' +
          'démarrage. Les données restent.',
        all: 'Tout réinitialiser',
        allHint:
          'Efface aussi tout ce qui est enregistré : variables, mémoire, historique, vos ' +
          'formules et les dernières constantes utilisées.',
        question: 'Vraiment tout effacer ? C’est irréversible.',
        yes: 'Oui, tout effacer',
        no: 'Annuler',
      },
      angleMode: 'Mode d’angle',
      numberFormat: 'Format des nombres',
      complexFormat: 'Nombres complexes',
      language: 'Langue',
      values: {
        DEG: 'Degrés (DEG)',
        RAD: 'Radians (RAD)',
        normal: 'Normal',
        sci: 'Scientifique',
        eng: 'Ingénieur',
        hex: 'Hexadécimal (HEX)',
        rect: 'a+bi',
        polar: 'r∠φ',
      },
    },
    history: {
      title: 'Historique',
      empty: 'Aucun calcul pour l’instant.',
      remove: 'Supprimer l’entrée',
      clear: 'Effacer l’historique',
    },
    variables: { empty: 'vide' },
    formulas: {
      title: 'Formules',
      hint: 'Saisissez les valeurs une à une et validez avec « Entrée ». ◀ revient, AC arrête.',
      names: {
        pq: 'Formule pq',
        abc: 'Équation du second degré',
        hypotenuse: 'Pythagore : hypoténuse',
        leg: 'Pythagore : côté',
        circle: 'Cercle',
        sphere: 'Sphère',
        cylinder: 'Cylindre',
        triangle: 'Triangle',
        interest: 'Intérêts composés',
        ruleOfThree: 'Règle de trois',
        speed: 'Vitesse',
        fall: 'Chute libre (s, m)',
        force: 'Force',
        kinetic: 'Énergie cinétique',
        ohm: 'Loi d’Ohm et puissance',
        density: 'Masse volumique',
        amount: 'Quantité de matière',
        weighOut: 'Masse à peser (mol/L, L, g/mol)',
        dilution: 'Dilution',
        gas: 'Gaz parfait (Pa, K, m³)',
        ph: 'pH (25 °C)',
        pcr: 'Copies PCR',
        dnaCopies: 'Nombre de copies d’ADN (ng, pb)',
        dnaConc: 'Concentration d’ADN (ng/µL)',
        doubling: 'Temps de doublement',
        hardyWeinberg: 'Hardy-Weinberg',
      },
      explain: 'Explication',
      method: 'Comment on calcule',
      // For each formula: what it is for, how it is calculated and an example.
      explanations: {
        pq: [
          'Résout les équations du second degré de la forme x² + p·x + q = 0. p est le nombre ' +
            'devant x, q le nombre sans x. Si x² a un coefficient, divisez d’abord tout par lui.',
          'x₁,₂ = −p/2 ± √((p/2)² − q). Si la valeur sous la racine est positive, il y a deux ' +
            'solutions ; si elle vaut 0, une solution double ; si elle est négative, deux ' +
            'solutions complexes. Si les solutions sont très différentes, la plus petite est ' +
            'calculée comme q ÷ (la plus grande), pour ne pas perdre de chiffres.',
          'p = −3, q = 2 : x₁,₂ = 1,5 ± √(1,5² − 2) = 1,5 ± 0,5, donc x₁ = 2 et x₂ = 1.',
        ],
        abc: [
          'Résout a·x² + b·x + c = 0. a ne doit pas valoir 0, sinon l’équation n’est pas du ' +
            'second degré.',
          'x₁,₂ = (−b ± √(b² − 4·a·c)) ÷ (2·a). La calculatrice divise d’abord par a, puis ' +
            'continue comme avec la formule pq, avec p = b ÷ a et q = c ÷ a. Le résultat est le ' +
            'même.',
          'a = 2, b = −6, c = 4 : p = −3, q = 2, donc x₁ = 2 et x₂ = 1.',
        ],
        hypotenuse: [
          'Dans un triangle rectangle, c est le côté le plus long, face à l’angle droit. a et ' +
            'b sont les deux côtés qui forment l’angle droit.',
          'c = √(a² + b²) : mettez les deux côtés au carré, additionnez et prenez la racine.',
          'a = 3, b = 4 : c = √(9 + 16) = √25 = 5.',
        ],
        leg: [
          'Calcule un côté a de l’angle droit. c est l’hypoténuse (face à l’angle droit), b ' +
            'l’autre côté.',
          'a = √(c² − b²) : retirez b² de c² et prenez la racine. Si b est plus long que c, ce ' +
            'triangle n’existe pas et le résultat est un nombre imaginaire.',
          'c = 5, b = 3 : a = √(25 − 9) = √16 = 4.',
        ],
        circle: [
          'Aire A et circonférence C d’un cercle de rayon r (la moitié du diamètre).',
          'A = π·r² et C = 2·π·r. π vaut environ 3,14159.',
          'r = 5 : A = π·25 ≈ 78,54 et C = 10·π ≈ 31,42.',
        ],
        sphere: [
          'Volume V et surface S d’une boule de rayon r.',
          'V = 4⁄3·π·r³ (d’abord 4·π·r³, puis divisé par 3) et S = 4·π·r².',
          'r = 2 : V = 4·π·8 ÷ 3 ≈ 33,51 et S = 4·π·4 ≈ 50,27.',
        ],
        cylinder: [
          'Volume V d’un cylindre de rayon r et de hauteur h.',
          'V = π·r²·h : la base ronde π·r² fois la hauteur.',
          'r = 2, h = 5 : V = π·4·5 ≈ 62,83.',
        ],
        triangle: [
          'Aire A d’un triangle de base a et de hauteur h sur cette base.',
          'A = a·h ÷ 2 : la moitié de l’aire du rectangle de côtés a et h.',
          'a = 3, h = 4 : A = 3·4 ÷ 2 = 6.',
        ],
        interest: [
          'Capital final Cₙ quand le capital de départ C₀ croît pendant n ans avec p % ' +
            'd’intérêts par an, les intérêts rapportant eux aussi.',
          'Cₙ = C₀·(1 + p ÷ 100)ⁿ : chaque année, le capital est multiplié par 1 + p ÷ 100.',
          'C₀ = 1000, p = 5, n = 2 : Cₙ = 1000·1,05² = 1102,5.',
        ],
        ruleOfThree: [
          'Règle de trois pour des grandeurs proportionnelles : b va avec a, on cherche x qui ' +
            'va avec c.',
          'x = b·c ÷ a : c’est comme calculer d’abord la valeur pour 1 (b ÷ a), puis ' +
            'multiplier par c.',
          '3 kg coûtent 4,50 €, combien coûtent 5 kg ? a = 3, b = 4,5, c = 5 : x = 4,5·5 ÷ 3 = ' +
            '7,5 €.',
        ],
        speed: [
          'Vitesse moyenne v à partir de la distance d et du temps t. Avec d en m et t en s, v ' +
            'est en m/s. Fois 3,6 donne des km/h.',
          'v = d ÷ t.',
          'd = 100, t = 8 : v = 12,5 m/s, soit 45 km/h.',
        ],
        fall: [
          'Chute libre sans vitesse initiale ni frottement de l’air : après le temps t (en s), ' +
            'le corps est tombé de h mètres et va à v m/s.',
          'h = g·t² ÷ 2 et v = g·t, avec l’accélération de la pesanteur g = 9,80665 m/s².',
          't = 3 : h = 9,80665·9 ÷ 2 ≈ 44,13 m et v ≈ 29,42 m/s.',
        ],
        force: [
          'Force F qui donne à une masse m l’accélération a (deuxième loi de Newton). Avec m ' +
            'en kg et a en m/s², F est en newtons (N).',
          'F = m·a. Pour le poids, prenez pour a la pesanteur, 9,81 m/s².',
          'm = 1500, a = 2 : F = 3000 N.',
        ],
        kinetic: [
          'Énergie cinétique E d’une masse m à la vitesse v. Avec m en kg et v en m/s, E est ' +
            'en joules (J).',
          'E = m·v² ÷ 2. Deux fois plus vite signifie quatre fois plus d’énergie.',
          'm = 1500, v = 20 (72 km/h) : E = 1500·400 ÷ 2 = 300000 J = 300 kJ.',
        ],
        ohm: [
          'Tension U et puissance P aux bornes d’une résistance R (en Ω) traversée par le ' +
            'courant I (en A). U est en volts, P en watts.',
          'U = R·I (loi d’Ohm) et P = U·I, donc P = R·I².',
          'R = 100, I = 0,5 : U = 50 volts et P = 25 watts.',
        ],
        density: [
          'Masse volumique ρ : quelle masse m tient dans un volume V. Avec m en g et V en cm³, ' +
            'ρ est en g/cm³.',
          'ρ = m ÷ V.',
          'm = 270, V = 100 : ρ = 2,7 g/cm³, comme l’aluminium.',
        ],
        amount: [
          'Quantité de matière n (en mol) d’une masse m (en g) de masse molaire M (en g/mol).',
          'n = m ÷ M.',
          'Sel de table, M = 58,44 : m = 5,844 g font n = 0,1 mol.',
        ],
        weighOut: [
          'Quelle masse peser pour une solution : c est la concentration voulue (mol/L), V le ' +
            'volume (L), M la masse molaire (g/mol).',
          'm = c·V·M : d’abord la quantité de matière c·V (en mol), puis fois M. Le résultat ' +
            'est en g.',
          '500 mL d’eau salée à 0,15 mol/L : c = 0,15, V = 0,5, M = 58,44 : m ≈ 4,38 g.',
        ],
        dilution: [
          'Dilution : quel volume V₁ de la solution mère de concentration c₁ faut-il pour le ' +
            'volume V₂ à la concentration c₂ ?',
          'V₁ = c₂·V₂ ÷ c₁, car la quantité de matière ne change pas (c₁·V₁ = c₂·V₂). ' +
            'Complétez ensuite à V₂ avec le solvant. c₁ et c₂ dans la même unité, V₁ a l’unité ' +
            'de V₂.',
          'Solution mère 10×, on veut 100 mL à 1× : c₁ = 10, c₂ = 1, V₂ = 100 : V₁ = 10 mL, ' +
            'plus 90 mL d’eau.',
        ],
        gas: [
          'Volume V d’un gaz parfait avec la quantité de matière n (mol), la température T (K) ' +
            'et la pression p (Pa). T = °C + 273,15.',
          'V = n·R·T ÷ p avec la constante des gaz parfaits R = 8,314 J/(mol·K). V est en m³, ' +
            '1 m³ = 1000 L.',
          '1 mol à 0 °C et 101325 Pa : V = 8,314·273,15 ÷ 101325 ≈ 0,0224 m³ = 22,4 L.',
        ],
        ph: [
          'pH et pOH à partir de la concentration en ions H⁺, c(H⁺), en mol/L, à 25 °C.',
          'pH = −log(c(H⁺)) (logarithme décimal) et pOH = 14 − pH. Sous 7 la solution est ' +
            'acide, au-dessus basique. Pour un acide fort comme HCl, c(H⁺) est la concentration ' +
            'de l’acide.',
          'c(H⁺) = 0,001 : pH = 3 et pOH = 11.',
        ],
        pcr: [
          'Copies N après n cycles de PCR, à partir de N₀ copies. E est le rendement en pour ' +
            'cent : 100 % double à chaque cycle.',
          'N = N₀·(1 + E ÷ 100)ⁿ. Ce n’est valable que dans la phase exponentielle, ensuite la ' +
            'PCR ralentit.',
          'N₀ = 100, E = 100, n = 10 : N = 100·2¹⁰ = 102400.',
        ],
        dnaCopies: [
          'Nombre N de molécules d’ADN dans m nanogrammes d’ADN double brin de longueur L en ' +
            'paires de bases (pb).',
          'La masse en g est m·10⁻⁹ et la masse molaire L·650 g/mol. Masse ÷ masse molaire est ' +
            'la quantité en mol, fois la constante d’Avogadro 6,022·10²³ cela donne les ' +
            'molécules.',
          'm = 1, L = 1000 : N = 10⁻⁹ ÷ 650000 · 6,022·10²³ ≈ 9,26·10⁸.',
        ],
        dnaConc: [
          'Concentration c (ng/µL) d’ADN double brin à partir de l’absorbance A₂₆₀ à 260 nm ' +
            '(trajet de 1 cm). F est le facteur de dilution de l’échantillon mesuré (non dilué : ' +
            '1).',
          'c = A₂₆₀·50·F : A₂₆₀ = 1 correspond à 50 ng/µL d’ADN double brin. Pour l’ARN ce ' +
            'serait 40, pour l’ADN simple brin 33 ng/µL.',
          'A₂₆₀ = 0,25, échantillon dilué au 1:20 (F = 20) : c = 0,25·50·20 = 250 ng/µL.',
        ],
        doubling: [
          'Temps de doublement t₂ d’une croissance exponentielle : N₀ devient N en un temps t ' +
            '(cellules, densité optique, …).',
          'Le nombre de doublements est ln(N ÷ N₀) ÷ ln 2, donc t₂ = t·ln 2 ÷ ln(N ÷ N₀). t₂ a ' +
            'l’unité de t.',
          'N₀ = 100, N = 800, t = 6 heures : 3 doublements, donc t₂ = 2 heures.',
        ],
        hardyWeinberg: [
          'Un gène à deux allèles, dominant (part p) et récessif (part q), p + q = 1. q² est ' +
            'la part des homozygotes récessifs, par exemple les malades. Valable dans une grande ' +
            'population, avec des unions au hasard, sans sélection, mutation ni migration.',
          'q = √(q²), p = 1 − q, et la part des hétérozygotes (porteurs) est 2pq = 2·(1 − q)·q.',
          '1 sur 2500 est atteint, q² = 0,0004 : q = 0,02 et 2pq = 0,0392, soit environ 4 % de ' +
            'porteurs.',
        ],
      },
      newFormula: 'Nouvelle formule',
      remove: 'Supprimer la formule',
      draftHint: 'Avec A–D, X, Y, puis OK',
      // Variables and results written differently in this language.
      symbols: {
        capital: 'C₀',
        endCapital: 'Cₙ',
        circumference: 'C',
        surface: 'S',
        distance: 'd',
        voltage: 'U',
      },
      tabs: { math: 'Maths', physics: 'Phys.', chemistry: 'Chimie', biology: 'Bio', own: 'Perso' },
    },
    guide: {
      title: 'Aide',
      tabs: { manual: 'Aide', info: 'Infos', settings: 'Réglages', install: 'Installer' },
      // [title, paragraph, paragraph, ...]
      manual: [
        [
          'Comment calculer',
          'Tapez le calcul comme dans un cahier, par exemple 3 + 4 × 2, puis =. × et ÷ passent ' +
            'd’abord, on obtient donc 11.',
          'Pendant que vous tapez, un aperçu apparaît sous la saisie. Après =, un chiffre ' +
            'commence un nouveau calcul, et + − × ÷ continuent avec le résultat (Ans).',
        ],
        [
          'Corriger',
          'DEL efface à gauche du curseur, AC toute la saisie. Déplacez le curseur avec ◀ et ▶, ' +
            'ou touchez la saisie.',
        ],
        [
          'Faire glisser les rangées du milieu',
          'Les trois rangées du milieu s’échangent : balayez avec le doigt, ou faites glisser ' +
            'avec la souris. La rangée du haut reste.',
          'Vers la droite : sinh, cosh, tanh et des touches avec votre propre base (ˣ√y, xʸ, ' +
            'logₓ).',
          'Vers la gauche : n!, nCr, nPr, arcsin, arccos, arctan et ³√, x³, ln, eˣ.',
          'Vers le bas : la mémoire M, les variables et arsinh, arcosh, artanh.',
          'Vers le haut : les nombres complexes, log₂, 2ˣ et les chiffres hex A–F.',
          'Après une touche, la page de départ revient d’elle-même.',
        ],
        [
          'Parenthèses',
          'Ce qui est entre parenthèses est calculé d’abord. Chaque niveau a sa couleur : on ' +
            'voit quelles parenthèses vont ensemble. À la fin, « ) » peut être omise.',
        ],
        [
          'Pourcentage',
          '50 % vaut 50 ÷ 100, soit 0,5. Après + ou −, c’est la part : 200 + 10 % donne 220, 200 ' +
            '− 25 % donne 150.',
        ],
        [
          'Fractions',
          'Tapez le numérateur, puis a/b, puis le dénominateur : 1 a/b 2 + 1 a/b 3 donne 5⁄6. La ' +
            'barre de fraction lie plus fort que × et ÷, donc 1⁄2 ÷ 3⁄4 = 2⁄3.',
          'Le résultat est une fraction. ⇄0,5 l’affiche en nombre décimal, et inversement. Un ' +
            'nombre mixte se tape comme une somme, par exemple 2 + 1⁄3. Avec des racines, sin ou ' +
            'π, le résultat devient décimal.',
        ],
        [
          'Puissances, racines, logarithmes',
          'x² et x³ élèvent le nombre précédent à la puissance 2 ou 3. Pour xʸ, tapez d’abord la ' +
            'base puis l’exposant. Pour ˣ√y, d’abord l’indice de la racine, puis le nombre.',
          'log demande « 10 puissance combien ? », ln « e puissance combien ? » et log₂ « 2 ' +
            'puissance combien ? ». Avec logₓ, vous choisissez la base : log(81;3) vaut 4, car ' +
            '3⁴ = 81.',
        ],
        [
          'Trigonométrie',
          'En haut, vous voyez si les angles sont en DEG (degrés, un tour = 360°) ou en RAD ' +
            '(radians, un tour = 2π). À l’école, on utilise surtout DEG.',
          'sin, cos et tan donnent pour un angle le rapport de deux côtés d’un triangle ' +
            'rectangle. arcsin, arccos et arctan retrouvent l’angle. Maintenez une touche pour ' +
            'voir le dessin.',
        ],
        [
          'Factorielle et dénombrement',
          'n! = 1×2×…×n. nCr compte les choix sans ordre, comme au loto : 49 nCr 6 = 13983816. ' +
            'nPr compte les choix où l’ordre compte.',
        ],
        [
          'Mémoire et variables',
          'Faites glisser les rangées du milieu vers le bas. MS met le résultat dans la mémoire ' +
            'M, M+ ajoute, M− soustrait, MR place M dans la saisie, MC vide M.',
          'STO puis A, B, C, D, X ou Y enregistre dans une variable. Les touches montrent les ' +
            'valeurs. La touche « A–Y » vide toutes les variables.',
        ],
        [
          'Historique',
          'La touche « Historique » en haut montre les derniers calculs. Touchez-en un pour le ' +
            'remettre dans la saisie.',
        ],
        [
          'Nombres complexes',
          'i est le nombre tel que i² = −1. Grâce à lui, √(−4) a un résultat : 2i. Balayez vers ' +
            'le haut pour les touches.',
          'La touche du haut (a+bi ou r∠φ) choisit : partie réelle et imaginaire, ou longueur et ' +
            'angle. Les nombres réels ne changent pas.',
        ],
        [
          'Constantes',
          '« cons » affiche des valeurs importantes comme la vitesse de la lumière c. Touchez-en ' +
            'une pour l’insérer ; les dernières utilisées sont en haut. Maintenez une constante ' +
            'pour voir sa valeur et son unité.',
        ],
        [
          'Formules',
          'La touche « Formules », sous « Aide », affiche des formules en onglets : Maths, ' +
            'Phys., Chimie, Bio et les vôtres. Choisissez-en une : la calculatrice demande les ' +
            'valeurs une à une. Tapez chacune puis « Entrée ». Une valeur peut aussi être un ' +
            'calcul.',
          '◀ revient d’une valeur, AC quitte la formule. Après la dernière valeur, le résultat ' +
            's’affiche, avec la formule pq les deux solutions. Ans est alors la première.',
          '« Nouvelle formule » permet de créer les vôtres : tapez un calcul avec A, B, C, D, X ' +
            'ou Y (faites glisser les rangées du milieu vers le bas), puis OK. Elle est sous ' +
            '« Perso », la dernière utilisée en premier, ✕ la supprime. La calculatrice place ' +
            'seulement les valeurs, elle ne transforme pas la formule.',
        ],
        [
          'Très grands et très petits nombres',
          'EXP veut dire « fois 10 puissance » : 3 EXP 8 vaut 3×10⁸.',
          'La touche du haut (NORM, SCI, ENG ou HEX) choisit l’écriture : normal, SCI (un ' +
            'chiffre avant la virgule), ENG (exposant de trois en trois, comme kilo et milli) ou ' +
            'HEX.',
        ],
        [
          'Nombres hexadécimaux',
          'Au format HEX, on calcule en base 16, avec les chiffres 0–9 et A–F (A = 10, F = 15). ' +
            'A à F sont sur la page obtenue en balayant vers le haut, sur ordinateur tapez a à f.',
          'HEX n’affiche que des nombres entiers. Chaque nombre hex porte un 0x gris, sans lui ' +
            'un nombre est décimal. Un nombre tapé garde sa base quand le format change.',
        ],
        [
          'Une explication pour chaque touche',
          'Maintenez une touche : vous voyez ce qu’elle fait, avec un exemple. La touche n’agit ' +
            'pas pendant ce temps.',
        ],
        [
          'Clavier',
          'Sur ordinateur, vous pouvez aussi taper : chiffres, + − * /, ^ et parenthèses, p pour ' +
            'π, Entrée pour =, Échap pour AC.',
        ],
      ],
      info: {
        about: 'Geckulator est une calculatrice scientifique qui calcule aussi avec les nombres ' +
          'complexes. Elle fonctionne dans le navigateur, s’installe comme une application et ' +
          'marche alors sans internet.',
        version: 'Version',
        web: 'Site web',
        license: 'Licence',
        summary: 'Logiciel libre sous GNU General Public License, version 3 ou ultérieure : vous ' +
          'pouvez l’utiliser, le modifier et le partager, sans aucune garantie. Le texte de la ' +
          'licence est en anglais.',
        math: 'Calcule avec math.js (Apache-2.0). Pas de cookies, pas de pistage, aucune donnée ' +
          'envoyée à d’autres serveurs.',
      },
    },
    constants: {
      title: 'Constantes',
      close: 'Annuler',
      recent: 'Utilisées récemment',
      groups: {
        math: 'Mathématiques',
        physics: 'Physique',
        chemistry: 'Chimie',
        astronomy: 'Astronomie',
        biology: 'Biologie',
      },
      note: 'Maintenez une touche pour voir valeur et unité. Physique et chimie : CODATA 2022.',
      // [name, short name on the key] by the id in core.CONSTANT_GROUPS.
      names: {
        pi: ['Nombre pi', 'Pi'],
        e: ['Nombre d\'Euler e', 'Euler'],
        i: ['Unité imaginaire i', 'Imaginaire'],
        phi: ['Nombre d\'or', 'N. d\'or'],
        gamma: ['Constante d\'Euler-Mascheroni', 'Euler-M.'],
        zeta3: ['Constante d\'Apéry ζ(3)', 'Apéry'],
        delta: ['Constante de Feigenbaum', 'Feigenb.'],
        c: ['Vitesse de la lumière dans le vide', 'Lumière'],
        h: ['Constante de Planck', 'Planck'],
        hbar: ['Constante de Planck réduite', 'Planck/2π'],
        G: ['Constante gravitationnelle', 'Gravit.'],
        g: ['Pesanteur normale', 'Pesanteur'],
        qe: ['Charge élémentaire', 'Charge'],
        eV: ['Électronvolt', 'É-volt'],
        me: ['Masse de l\'électron', 'Électron'],
        mmu: ['Masse du muon', 'Muon'],
        mp: ['Masse du proton', 'Proton'],
        mn: ['Masse du neutron', 'Neutron'],
        eps0: ['Permittivité du vide', 'Électr.'],
        mu0: ['Perméabilité du vide', 'Magnét.'],
        ke: ['Constante de Coulomb', 'Coulomb'],
        k: ['Constante de Boltzmann', 'Boltzm.'],
        sigma: ['Constante de Stefan-Boltzmann', 'Stefan-B.'],
        alpha: ['Constante de structure fine', 'Str. fine'],
        a0: ['Rayon de Bohr', 'Bohr'],
        Rinf: ['Constante de Rydberg', 'Rydberg'],
        muB: ['Magnéton de Bohr', 'Magnéton'],
        muN: ['Magnéton nucléaire', 'Nucléaire'],
        Phi0: ['Quantum de flux magnétique', 'Flux'],
        wien: ['Constante de déplacement de Wien', 'Wien'],
        lPl: ['Longueur de Planck', 'Planck l.'],
        mPl: ['Masse de Planck', 'Planck m.'],
        tPl: ['Temps de Planck', 'Planck t.'],
        NA: ['Constante d\'Avogadro', 'Avogadro'],
        R: ['Constante des gaz parfaits', 'Gaz'],
        F: ['Constante de Faraday', 'Faraday'],
        u: ['Unité de masse atomique', 'Masse at.'],
        Vm: ['Volume molaire d\'un gaz parfait à 0 °C et 101325 Pa', 'Vol. mol.'],
        V25: ['Volume molaire d’un gaz parfait à 25 °C et 101325 Pa', 'Vol. 25°'],
        T0: ['Zéro degré Celsius', '0 °C'],
        atm: ['Atmosphère normale', 'Pression'],
        cal: ['Calorie', 'Calorie'],
        Kw: ['Produit ionique de l’eau', 'Eau'],
        au: ['Unité astronomique', 'UA'],
        ly: ['Année-lumière', 'A.-lum.'],
        pc: ['Parsec', 'Parsec'],
        yr: ['Année julienne', 'Année'],
        Msun: ['Masse solaire', 'Soleil'],
        Rsun: ['Rayon solaire', 'R. Soleil'],
        Lsun: ['Luminosité solaire', 'Lum. Sol.'],
        Mearth: ['Masse de la Terre', 'Terre'],
        Rearth: ['Rayon moyen de la Terre', 'Rayon T.'],
        Mmoon: ['Masse de la Lune', 'Lune'],
        dmoon: ['Distance moyenne Terre-Lune', 'D. Lune'],
        Mbp: ['Masse molaire moyenne par paire de bases (ADN)', 'par pb'],
        Mnt: ['Masse molaire moyenne par nucléotide (ADN)', 'par nt'],
        Maa: ['Masse molaire moyenne par acide aminé', 'par aa'],
      },
      // What a constant is, shown when its key is held.
      about: {
        pi: 'Circonférence d’un cercle divisée par son diamètre, la même pour tous les cercles.',
        e: 'Base du logarithme népérien. Elle apparaît dès que quelque chose croît ou décroît ' +
          'régulièrement.',
        i: 'L’unité imaginaire avec i² = −1, base des nombres complexes.',
        phi: 'Nombre d’or : un segment coupé tel que le tout ÷ grande part = grande ÷ petite part.',
        gamma: 'La valeur dont 1 + 1/2 + … + 1/n − ln n s’approche de plus en plus.',
        zeta3: 'La somme infinie 1 + 1/2³ + 1/3³ + 1/4³ + …',
        delta: 'La vitesse à laquelle la période double dans certains systèmes jusqu’au chaos.',
        c: 'La vitesse de la lumière dans le vide, limite de la nature. Le mètre est défini par ' +
          'elle.',
        h: 'Énergie d’un grain de lumière : E = h × fréquence.',
        hbar: 'h divisé par 2π, l’unité du moment angulaire en physique quantique.',
        G: 'La force avec laquelle les masses s’attirent : F = G m₁ m₂ ÷ r².',
        g: 'Chute libre normalisée sur Terre : un corps qui tombe gagne cette vitesse chaque ' +
          'seconde.',
        qe: 'Charge d’un proton. L’électron a la même, mais négative.',
        eV: 'Énergie gagnée par un électron sous 1 volt, en joules.',
        me: 'Masse au repos de l’électron, la particule légère et négative des atomes.',
        mmu: 'Le muon ressemble à un électron lourd (≈ 207 fois plus), mais se désintègre vite.',
        mp: 'Masse au repos du proton, particule positive du noyau.',
        mn: 'Masse au repos du neutron, particule sans charge du noyau.',
        eps0: 'Dans la loi de Coulomb, elle relie charge et champ électrique.',
        mu0: 'Relie un courant électrique au champ magnétique qu’il crée.',
        ke: 'Force entre deux charges (loi de Coulomb) : F = k_e q₁ q₂ ÷ r².',
        k: 'Relie température et énergie : les particules ont environ l’énergie k_B × T.',
        sigma: 'Un corps noir chaud rayonne la puissance σ A T⁴ (A : surface, T : température).',
        alpha: 'Intensité de la force électromagnétique, un nombre pur ≈ 1/137.',
        a0: 'Distance typique de l’électron au noyau dans l’atome d’hydrogène.',
        Rinf: 'Fixe les couleurs (longueurs d’onde) émises par l’hydrogène.',
        muB: 'Unité naturelle du magnétisme d’un électron.',
        muN: 'Unité naturelle du magnétisme des noyaux.',
        Phi0: 'Plus petit flux magnétique à travers un anneau supraconducteur : h ÷ 2e.',
        wien: 'λ_max = b ÷ T : un corps à la température T rayonne le plus à cette longueur ' +
          'd’onde.',
        lPl: 'Longueur minuscule sous laquelle notre physique ne suffit plus : √(ħG ÷ c³).',
        mPl: 'Échelle de masse où comptent le quantique et la gravité : √(ħc ÷ G).',
        tPl: 'Temps que met la lumière pour une longueur de Planck.',
        NA: 'Nombre de particules dans 1 mol d’une substance.',
        R: 'La constante des gaz dans la loi des gaz parfaits p V = n R T.',
        F: 'Charge de 1 mol d’électrons, utilisée en électrolyse.',
        u: '1/12 de la masse d’un atome de ¹²C, l’unité des masses atomiques.',
        Vm: 'Place qu’occupe 1 mol de gaz parfait à 0 °C et 1013 hPa.',
        V25: 'Place qu’occupe 1 mol de gaz parfait à 25 °C et 1013 hPa.',
        T0: '0 °C en kelvin : kelvin = °C + ce nombre.',
        atm: 'Pression normale de l’air au niveau de la mer.',
        cal: 'Énergie d’une calorie en joules (thermochimique). 1 kcal = 1000 cal.',
        Kw: '[H⁺]·[OH⁻] dans l’eau pure à 25 °C (arrondi), d’où le pH 7.',
        au: 'Distance moyenne Terre–Soleil, aujourd’hui définie comme valeur fixe.',
        ly: 'Distance parcourue par la lumière en un an : une longueur, pas une durée.',
        pc: 'Distance d’où 1 ua est vue sous un angle de 1 seconde d’arc.',
        yr: 'Une année julienne de 365,25 jours, en secondes.',
        Msun: 'Masse du Soleil, souvent l’unité des masses en astronomie.',
        Rsun: 'Rayon du Soleil, valeur de référence fixe de l’UAI.',
        Lsun: 'Puissance rayonnée par le Soleil (valeur de référence de l’UAI).',
        Mearth: 'Masse de la Terre, l’unité de comparaison pour les planètes.',
        Rearth: 'Rayon moyen de la Terre (un peu aplatie aux pôles).',
        Mmoon: 'Masse de la Lune, environ 1/81 de la Terre.',
        dmoon: 'Distance moyenne Terre–Lune (demi-grand axe), environ 30 diamètres terrestres.',
        Mbp: 'Masse molaire arrondie par paire de bases d’ADN double brin.',
        Mnt: 'Masse molaire arrondie par nucléotide d’ADN simple brin.',
        Maa: 'Masse molaire arrondie par acide aminé d’une protéine.',
      },
    },
    help: {
      example: 'Exemple',
      now: 'Actuellement',
      // The sides of the right triangle.
      triangle: { opposite: 'côté opposé', adjacent: 'côté adjacent',
        hypotenuse: 'hypoténuse' },
      // By the id of a key; "digit" and "variable" stand for all of them.
      keys: {
        constants: 'Constantes de la nature et autres valeurs fixes, classées par domaine. ' +
          'Touchez-en une pour l’insérer.',
        angle: 'Comment les angles sont mesurés. DEG : en degrés, un tour vaut 360°. RAD : en ' +
          'radians, un tour vaut 2π.',
        format: 'Comment les résultats s’écrivent : normal, scientifique (SCI : un chiffre avant ' +
          'la virgule × 10ⁿ) ou ingénieur (ENG : n de trois en trois). HEX affiche et lit ' +
          'des entiers en base 16 ; A à F sont sur la page du bas.',
        complexFormat: 'Comment les résultats complexes s’affichent : a+bi, ou longueur et angle ' +
          'r∠φ. Les réels ne changent pas.',
        history: 'Montre les derniers calculs. Touchez-en un pour le remettre dans la saisie.',
        guide: 'Aide, infos sur l’application, réglages et installation.',
        reciprocal: '1 divisé par le nombre précédent. De 4 on obtient un quart.',
        fraction: 'Barre de fraction : numérateur, a/b, puis dénominateur. Elle lie plus fort ' +
          'que × et ÷. Avec racines, sin et autres, le résultat est décimal.',
        decimal: 'Affiche un résultat en fraction comme nombre décimal, puis de nouveau en ' +
          'fraction. Après la saisie suivante, les fractions reviennent.',
        hex: 'Les chiffres A à F (10 à 15) du format HEX. Hors de HEX, ils sont bloqués, comme ' +
          'la virgule et EXP en HEX.',
        formulas: 'Formules de maths, physique, chimie et biologie, et les vôtres : ' +
          'choisissez-en une, saisissez les valeurs une à une et validez avec « Entrée ». ◀ ' +
          'revient, AC arrête. Ans est ensuite le premier résultat.',
        factorial: 'n! = 1×2×…×n, le nombre d’ordres de n objets. Pour les entiers à partir de 0.',
        combinations: 'De combien de façons choisir r parmi n objets quand l’ordre ne compte ' +
          'pas, comme au loto. Saisir n nCr r.',
        permutations: 'De combien de façons choisir r parmi n objets quand l’ordre compte, comme ' +
          'or, argent, bronze. Saisir n nPr r.',
        e: 'Le nombre d’Euler e ≈ 2,718, base de ln et de eˣ, important pour la croissance et la ' +
          'décroissance.',
        semicolon: 'Sépare deux valeurs dans une parenthèse : log(8;2) est le logarithme de 8 en ' +
          'base 2.',
        sin: 'Le sinus dit la longueur du côté opposé comparée à l’hypoténuse. D’un angle α sort ' +
          'un nombre de −1 à 1.',
        cos: 'Le cosinus dit la longueur du côté adjacent comparée à l’hypoténuse. D’un angle α ' +
          'sort un nombre de −1 à 1.',
        tan: 'La tangente dit la pente : côté opposé sur côté adjacent, aussi ' +
          'sin\u00a0÷\u00a0cos. 45° font une pente de 100 %.',
        percent: 'Divise par 100. Après + ou −, c’est la part du nombre précédent, pratique pour ' +
          'les majorations et les remises.',
        pi: 'Pi ≈ 3,14159 : la circonférence d’un cercle divisée par son diamètre.',
        ans: 'Le dernier résultat (answer). Après =, + − × ÷ continuent avec lui.',
        sqrt: 'Quel nombre fois lui-même donne cette valeur ? D’un négatif, le résultat est ' +
          'imaginaire : √(−4) = 2i.',
        square: 'Le nombre précédent fois lui-même, comme l’aire d’un carré.',
        log: '« 10 puissance combien donne x ? » log(x) = y signifie 10ʸ = x.',
        exp10: '10 puissance x, la réciproque de log. Pratique pour les très grands et très ' +
          'petits nombres.',
        open: 'Ce qui est entre parenthèses est calculé d’abord. Chaque niveau a sa couleur. À ' +
          'la fin, « ) » peut manquer.',
        close: 'Ferme la dernière parenthèse ouverte. Celles qui vont ensemble ont la même ' +
          'couleur.',
        arsinh: 'Réciproque de sinh : pour quel t sinh t vaut-il le nombre saisi ?',
        arcosh: 'Réciproque de cosh : pour quel t cosh t vaut-il le nombre ? À partir de 1, le ' +
          'résultat est réel.',
        artanh: 'Réciproque de tanh : pour quel t tanh t vaut-il le nombre ? Entre −1 et 1, le ' +
          'résultat est réel.',
        sinh: 'La hauteur d’un point sur l’hyperbole x² − y² = 1, comme sin sur le cercle unité. ' +
          'DEG/RAD n’a pas d’effet.',
        cosh: 'La largeur d’un point sur l’hyperbole x² − y² = 1. Une chaîne qui pend a la forme ' +
          'de cosh.',
        tanh: 'sinh\u00a0÷\u00a0cosh. Elle reste toujours entre −1 et 1.',
        root: 'Quel nombre puissance x donne la valeur ? Tapez d’abord x, puis la touche, puis ' +
          'la valeur.',
        power: 'D’abord x, puis la touche, puis y. 2⁴ signifie 2×2×2×2.',
        logBase: '« b puissance combien donne x ? » Vous choisissez la base b. Saisir x, puis ;, ' +
          'puis b.',
        arcsin: 'Le sinus à l’envers : côté opposé ÷ hypoténuse (−1 à 1) donne l’angle α. ' +
          'S’écrit aussi sin⁻¹.',
        arccos: 'Le cosinus à l’envers : côté adjacent ÷ hypoténuse (−1 à 1) donne l’angle α. ' +
          'S’écrit aussi cos⁻¹.',
        arctan: 'La tangente à l’envers : la pente côté opposé ÷ adjacent donne l’angle α. ' +
          'S’écrit aussi tan⁻¹.',
        cbrt: 'Racine cubique : quel nombre puissance 3 donne la valeur ? D’un négatif elle ' +
          'reste réelle : ∛(−8) = −2.',
        cube: 'Le nombre précédent trois fois comme facteur, comme le volume d’un cube.',
        ln: '« e puissance combien donne x ? » avec e ≈ 2,718. ln(x) = y signifie eʸ = x.',
        exp: 'e puissance x, la réciproque de ln. Elle décrit la croissance et la décroissance.',
        memoryStore: 'Met le résultat de la saisie (ou Ans) dans la mémoire M. L’ancienne valeur ' +
          'est remplacée.',
        memoryRecall: 'Insère la mémoire M dans la saisie. La touche montre ce qu’elle contient.',
        memoryAdd: 'Ajoute à la mémoire M le résultat de la saisie (ou Ans), pratique pour les ' +
          'sommes.',
        memorySubtract: 'Soustrait de la mémoire M le résultat de la saisie (ou Ans).',
        memoryClear: 'Efface la mémoire M.',
        variable: 'Une place pour un nombre. Touchez-la pour saisir son nom. Pour enregistrer : ' +
          'STO, puis cette touche.',
        store: 'Enregistre le résultat de la saisie (ou Ans) dans une variable : d’abord STO, ' +
          'puis A, B, C, D, X ou Y.',
        clearVariables: 'Vide toutes les variables de A à Y. La mémoire M reste.',
        abs: 'La distance du nombre à 0. |−5| vaut 5 ; pour les complexes, c’est la longueur r.',
        arg: 'L’angle φ de z dans le plan complexe, mesuré depuis l’axe réel.',
        conj: 'a+bi devient a−bi, symétrique par rapport à l’axe réel.',
        re: 'Le nombre a de a+bi, la position sur l’axe horizontal.',
        im: 'Le nombre b de a+bi, la position sur l’axe vertical.',
        i: 'L’unité imaginaire avec i²\u00a0=\u00a0−1. Grâce à elle, √(−1) a une solution, comme ' +
          'dans 3+4i.',
        polar: 'Forme polaire r∠φ : nombre complexe de longueur r et d’angle φ. ∠ lie plus fort ' +
          'que × et ÷.',
        log2: '« 2 puissance combien donne x ? » Utile pour les bits : 8 choix demandent 3 bits.',
        exp2: '2 puissance x, la réciproque de log₂. Chaque pas double la valeur.',
        digit: 'Insère le chiffre dans la saisie.',
        delete: 'Efface à gauche du curseur. Les fonctions comme « sin( » partent d’un coup.',
        clear: 'Vide toute la saisie. Mémoire, variables et historique restent.',
        multiply: 'Multiplier. Devant π, parenthèses, fonctions et constantes, × peut être omis ' +
          ': 2π = 2×π.',
        divide: 'On ne peut pas diviser par 0.',
        add: '× et ÷ sont calculés d’abord.',
        subtract: 'Soustraire, et au début d’un nombre aussi son signe.',
        sign: 'Change le signe du nombre au curseur : 5 devient −5, et inversement.',
        comma: 'Virgule. La saisie accepte aussi un point.',
        exponent: 'Fois 10 puissance … : l’exposant suit. 3×10⁸ se tape 3 EXP 8.',
        equals: 'Calcule la saisie. Ensuite un chiffre recommence, + − × ÷ continuent avec le ' +
          'résultat. Dans une formule, elle affiche « Entrée » et valide la valeur.',
        cursorLeft: 'Déplace le curseur à gauche. On peut aussi toucher un endroit de la saisie.',
        cursorRight: 'Déplace le curseur à droite. On peut aussi toucher un endroit de la saisie.',
        constantsClose: 'Ferme les constantes sans rien insérer.',
        viewClose: 'Ferme cette vue et montre à nouveau les touches.',
        tabManual: 'Comment marche la calculatrice, pas à pas.',
        tabInfo: 'À propos de Geckulator : adresse web et licence.',
        tabSettings: 'Angles, format des nombres, nombres complexes et langue.',
        tabInstall: 'Pour que Geckulator démarre comme une application, même sans internet.',
        tabMath: 'Formules de mathématiques : équations, aires, solides, intérêts et règle de ' +
          'trois.',
        tabPhysics: 'Formules de physique : mouvement, force, énergie, électricité et masse ' +
          'volumique.',
        tabChemistry: 'Formules de chimie : quantité de matière, pesée, dilution, gaz et pH.',
        tabBiology: 'Formules de biologie et de labo : PCR, ADN, croissance et génétique.',
        tabOwn: 'Vos propres formules, la dernière utilisée en premier. Ici, vous en créez.',
        formulaHelp: 'Explique la formule et comment le résultat est calculé.',
        explanationClose: 'Ferme l’explication et montre à nouveau les formules.',
      },
    },
    install: {
      button: 'Installer',
      installed: 'Geckulator est déjà installé comme application.',
      file: 'Geckulator ne peut pas être installé depuis un fichier local. Ouvrez-le à son ' +
        'adresse web :',
      prompt: 'Installé comme application, Geckulator démarre comme un programme et fonctionne ' +
        'aussi sans internet.',
      apple: 'Dans le navigateur, touchez "Partager", puis "Sur l’écran d’accueil".',
      other: 'Dans le menu du navigateur, choisissez "Installer", "Ajouter à l’écran d’accueil" ' +
        'ou "Ajouter au Dock". Tous les navigateurs ne le permettent pas.',
    },
    update: {
      text: 'Nouvelle version disponible',
      reload: 'Recharger',
    },
    errors: {
      incomplete: 'Saisie incomplète',
      syntax: 'Erreur de saisie',
      unbalanced: 'Une parenthèse en trop',
      missingOperator: 'Il manque un opérateur',
      afterPercent: 'Il manque un opérateur après %',
      badNumber: 'Nombre non valide',
      exponent: '×10 demande un nombre avant et après',
      unknownSymbol: 'Symbole inconnu : {detail}',
      argumentCount: 'Nombre de valeurs incorrect dans la parenthèse',
      divisionByZero: 'Division par 0',
      undefinedResult: 'Non défini',
      tooLarge: 'Résultat trop grand',
      hexInteger: 'HEX seulement pour les entiers',
      hexRange: 'Trop grand pour HEX',
      noVariable: 'La formule a besoin d’une variable : A–D, X, Y',
      tooLong: 'Saisie trop longue',
      emptyVariable: 'Variable vide : {detail}',
      factorial: 'n! seulement pour les entiers à partir de 0',
      combinatorics: 'nCr/nPr : seulement des entiers avec 0 ≤ r ≤ n',
      angle: 'L’angle doit être réel',
      tangentPole: 'tan n’est pas définie ici',
      notAllowed: 'Non autorisé',
      internal: 'Erreur de calcul',
    },
  };

  const chinese = {
    name: '中文',
    htmlLang: 'zh-Hans',
    decimalMark: '.',
    keyLabels: {
      history: '历史',
      guide: '帮助',
      conj: 'conj',
      decimal: '⇄0.5',
      formulas: '公式',
      enter: '确定',
      ok: 'OK',
    },
    unitNames: {},
    keyNames: {
      ...DIGIT_NAMES,
      constants: '常数',
      history: '历史记录',
      guide: '帮助',
      angle: '切换角度单位 DEG 或 RAD',
      format: '切换数字格式：常规、科学、工程、十六进制',
      memoryRecall: '插入存储器 M',
      memoryStore: '将结果存入存储器',
      memoryAdd: '将结果加到存储器',
      memorySubtract: '从存储器中减去结果',
      memoryClear: '清除存储器',
      sin: '正弦',
      cos: '余弦',
      tan: '正切',
      ln: '自然对数',
      log: '常用对数',
      logBase: '任意底数的对数',
      log2: '以 2 为底的对数',
      exp2: '2 的幂',
      power: 'x 的 y 次方',
      sqrt: '平方根',
      square: '平方',
      percent: '百分号',
      open: '左括号',
      close: '右括号',
      semicolon: '分号',
      fraction: '分数线',
      decimal: '以分数或小数显示',
      formulas: '公式',
      enter: '确认数值',
      ok: '保存公式',
      delete: '删除',
      clear: '全部清除',
      multiply: '乘',
      divide: '除以',
      add: '加',
      subtract: '减',
      sign: '改变正负号',
      comma: '小数点',
      exponent: '10 的幂指数',
      equals: '等于',
      arcsin: '反正弦',
      arccos: '反余弦',
      arctan: '反正切',
      exp: 'e 的幂',
      exp10: '10 的幂',
      reciprocal: '倒数',
      cube: '立方',
      cbrt: '立方根',
      root: 'x 次方根',
      factorial: '阶乘',
      combinations: '组合数 C(n,r)',
      permutations: '排列数 P(n,r)',
      i: '虚数单位 i',
      polar: '极坐标形式的角',
      abs: '模',
      arg: '辐角',
      conj: '共轭复数',
      re: '实部',
      im: '虚部',
      pi: '圆周率',
      e: '自然常数 e',
      ans: '上次结果 Ans',
      complexFormat: '复数显示为 a+bi 或 r∠φ',
      store: '存入变量',
      clearVariables: '清空变量 A 到 Y',
      variableA: '变量 A',
      variableB: '变量 B',
      variableC: '变量 C',
      variableD: '变量 D',
      variableX: '变量 X',
      variableY: '变量 Y',
      hexA: '十六进制数字 A',
      hexB: '十六进制数字 B',
      hexC: '十六进制数字 C',
      hexD: '十六进制数字 D',
      hexE: '十六进制数字 E',
      hexF: '十六进制数字 F',
      sinh: '双曲正弦',
      cosh: '双曲余弦',
      tanh: '双曲正切',
      arsinh: '反双曲正弦',
      arcosh: '反双曲余弦',
      artanh: '反双曲正切',
    },
    display: {
      area: '显示屏',
      input: '输入',
      empty: '空',
      cursorLeft: '光标左移',
      cursorRight: '光标右移',
      memory: 'M',
      formats: { normal: 'NORM', sci: 'SCI', eng: 'ENG', hex: 'HEX' },
      settingKeys: '顶行按键',
      functionKeys: '函数键',
      numberKeys: '数字和运算符',
    },
    pages: {
      start: '基本函数',
      left: '双曲函数和任意底数',
      right: '计数、反函数、以 e 和 3 为底',
      memory: '存储器和变量',
      complex: '复数、以 2 为底和十六进制数字',
    },
    views: { close: '关闭' },
    settings: {
      reset: {
        title: '重置',
        defaults: '恢复默认设置',
        defaultsHint: '角度单位、数字格式、复数和语言恢复为首次启动时的状态。保存的数据保留。',
        all: '完全重置',
        allHint: '同时删除所有保存的内容：变量、存储器、历史记录、自定义公式和最近使用的常数。',
        question: '确定删除全部内容吗？此操作无法撤销。',
        yes: '是，全部删除',
        no: '取消',
      },
      angleMode: '角度单位',
      numberFormat: '数字格式',
      complexFormat: '复数',
      language: '语言',
      values: {
        DEG: '度 (DEG)',
        RAD: '弧度 (RAD)',
        normal: '常规',
        sci: '科学',
        eng: '工程',
        hex: '十六进制 (HEX)',
        rect: 'a+bi',
        polar: 'r∠φ',
      },
    },
    history: { title: '历史记录', empty: '还没有计算记录。', remove: '删除记录', clear: '清除历史记录' },
    variables: { empty: '空' },
    formulas: {
      title: '公式',
      hint: '依次输入数值，每次按“确定”确认。◀ 返回上一个，AC 退出。',
      names: {
        pq: 'pq 公式',
        abc: '求根公式',
        hypotenuse: '勾股定理：斜边',
        leg: '勾股定理：直角边',
        circle: '圆',
        sphere: '球',
        cylinder: '圆柱',
        triangle: '三角形',
        interest: '复利',
        ruleOfThree: '比例（三数法）',
        speed: '速度',
        fall: '自由落体（s，m）',
        force: '力',
        kinetic: '动能',
        ohm: '欧姆定律和功率',
        density: '密度',
        amount: '物质的量',
        weighOut: '称量质量（mol/L，L，g/mol）',
        dilution: '稀释',
        gas: '理想气体（Pa，K，m³）',
        ph: 'pH 值（25 °C）',
        pcr: 'PCR 拷贝数',
        dnaCopies: 'DNA 拷贝数（ng，bp）',
        dnaConc: 'DNA 浓度（ng/µL）',
        doubling: '倍增时间',
        hardyWeinberg: '哈迪-温伯格定律',
      },
      explain: '说明',
      method: '计算方法',
      // For each formula: what it is for, how it is calculated and an example.
      explanations: {
        pq: [
          '解 x² + p·x + q = 0 形式的一元二次方程。p 是 x 前面的数，q 是不含 x 的数。如果 x² ' +
            '前面还有系数，先把各项都除以它。',
          'x₁,₂ = −p/2 ± √((p/2)² − q)。根号下的值为正时有两个解，为 0 时是一个重根，' +
            '为负时是两个复数解。两个解相差很大时，较小的解按 q ÷ 较大的解计算，以免丢失有效数字。',
          'p = −3，q = 2：x₁,₂ = 1.5 ± √(1.5² − 2) = 1.5 ± 0.5，所以 x₁ = 2，' +
            'x₂ = 1。',
        ],
        abc: [
          '解 a·x² + b·x + c = 0。a 不能为 0，否则不是二次方程。',
          'x₁,₂ = (−b ± √(b² − 4·a·c)) ÷ (2·a)。计算器先除以 a，再按 pq 公式计算，其中 ' +
            'p = b ÷ a，q = c ÷ a，结果相同。',
          'a = 2，b = −6，c = 4：p = −3，q = 2，所以 x₁ = 2，x₂ = 1。',
        ],
        hypotenuse: [
          '直角三角形中，c 是最长的边，即直角所对的斜边；a 和 b 是构成直角的两条直角边。',
          'c = √(a² + b²)：两条直角边分别平方、相加，再开平方。',
          'a = 3，b = 4：c = √(9 + 16) = √25 = 5。',
        ],
        leg: [
          '求直角三角形的一条直角边 a。c 是斜边（直角所对的边），b 是另一条直角边。',
          'a = √(c² − b²)：用 c² 减去 b²，再开平方。如果 b 比 c 长，这样的三角形不存在，结果是虚数。',
          'c = 5，b = 3：a = √(25 − 9) = √16 = 4。',
        ],
        circle: [
          '半径为 r（直径的一半）的圆的面积 A 和周长 C。',
          'A = π·r²，C = 2·π·r。π 约等于 3.14159。',
          'r = 5：A = π·25 ≈ 78.54，C = 10·π ≈ 31.42。',
        ],
        sphere: [
          '半径为 r 的球的体积 V 和表面积 S。',
          'V = 4⁄3·π·r³（先算 4·π·r³，再除以 3），S = 4·π·r²。',
          'r = 2：V = 4·π·8 ÷ 3 ≈ 33.51，S = 4·π·4 ≈ 50.27。',
        ],
        cylinder: [
          '底面半径为 r、高为 h 的圆柱的体积 V。',
          'V = π·r²·h：圆形底面积 π·r² 乘以高。',
          'r = 2，h = 5：V = π·4·5 ≈ 62.83。',
        ],
        triangle: [
          '底为 a、高为 h 的三角形的面积 A。',
          'A = a·h ÷ 2：以 a 和 h 为边的长方形面积的一半。',
          'a = 3，h = 4：A = 3·4 ÷ 2 = 6。',
        ],
        interest: [
          '本金 P 按每年 p % 的利率增长 n 年、利息再生利息时的本利和 A。',
          'A = P·(1 + p ÷ 100)ⁿ：每年把本金乘以 1 + p ÷ 100。',
          'P = 1000，p = 5，n = 2：A = 1000·1.05² = 1102.5。',
        ],
        ruleOfThree: [
          '用于成正比的量：a 对应 b，求与 c 对应的 x。',
          'x = b·c ÷ a：相当于先求 1 对应的值（b ÷ a），再乘以 c。',
          '3 千克 4.5 元，5 千克多少钱？a = 3，b = 4.5，c = 5：x = 4.5·5 ÷ 3 = 7.5 ' +
            '元。',
        ],
        speed: [
          '由路程 s 和时间 t 求平均速度 v。s 用米、t 用秒时，v 的单位是米/秒；乘以 3.6 得千米/时。',
          'v = s ÷ t。',
          's = 100，t = 8：v = 12.5 米/秒，即 45 千米/时。',
        ],
        fall: [
          '不计空气阻力、从静止开始的自由落体：经过时间 t（秒）后，物体下落了 h 米，速度为 v 米/秒。',
          'h = g·t² ÷ 2，v = g·t，重力加速度 g = 9.80665 m/s²。',
          't = 3：h = 9.80665·9 ÷ 2 ≈ 44.13 米，v ≈ 29.42 米/秒。',
        ],
        force: [
          '使质量 m 产生加速度 a 的力 F（牛顿第二定律）。m 用 kg、a 用 m/s² 时，F 的单位是牛（N）。',
          'F = m·a。求重力时，a 取重力加速度 9.81 m/s²。',
          'm = 1500，a = 2：F = 3000 N。',
        ],
        kinetic: [
          '质量为 m、速度为 v 的物体的动能 E。m 用 kg、v 用 m/s 时，E 的单位是焦（J）。',
          'E = m·v² ÷ 2。速度加倍，动能变为 4 倍。',
          'm = 1500，v = 20（72 km/h）：E = 1500·400 ÷ 2 = 300000 J = 300 ' +
            'kJ。',
        ],
        ohm: [
          '电阻 R（Ω）中通过电流 I（A）时的电压 U 和功率 P。U 的单位是伏，P 的单位是瓦。',
          'U = R·I（欧姆定律），P = U·I，即 P = R·I²。',
          'R = 100，I = 0.5：U = 50 V，P = 25 W。',
        ],
        density: [
          '密度 ρ：体积 V 中含有质量 m。m 用 g、V 用 cm³ 时，ρ 的单位是 g/cm³。',
          'ρ = m ÷ V。',
          'm = 270，V = 100：ρ = 2.7 g/cm³，这是铝的密度。',
        ],
        amount: [
          '质量 m（g）、摩尔质量 M（g/mol）的物质的量 n（mol）。',
          'n = m ÷ M。',
          '食盐，M = 58.44：m = 5.844 g 即 n = 0.1 mol。',
        ],
        weighOut: [
          '配制溶液需要称取的质量：c 是目标浓度（mol/L），V 是体积（L），M 是摩尔质量（g/mol）。',
          'm = c·V·M：先算物质的量 c·V（mol），再乘以 M，结果单位是 g。',
          '500 mL 0.15 mol/L 的食盐水：c = 0.15，V = 0.5，M = 58.44：m ≈ 4.38 ' +
            'g。',
        ],
        dilution: [
          '稀释：要配制浓度为 c₂、体积为 V₂ 的溶液，需要取多少体积 V₁ 的浓度为 c₁ 的母液？',
          'V₁ = c₂·V₂ ÷ c₁，因为物质的量不变（c₁·V₁ = c₂·V₂）。然后加溶剂定容到 V₂。c₁ 和 c₂ ' +
            '单位相同，V₁ 的单位与 V₂ 相同。',
          '母液为 10×，要配 100 mL 1×：c₁ = 10，c₂ = 1，V₂ = 100：V₁ = 10 mL，再加 ' +
            '90 mL 水。',
        ],
        gas: [
          '物质的量为 n（mol）、温度 T（K）、压强 p（Pa）的理想气体的体积 V。T = °C + 273.15。',
          'V = n·R·T ÷ p，气体常数 R = 8.314 J/(mol·K)。V 的单位是 m³，1 m³ = ' +
            '1000 L。',
          '0 °C、101325 Pa 下的 1 mol：V = 8.314·273.15 ÷ 101325 ≈ 0.0224 ' +
            'm³ = 22.4 L。',
        ],
        ph: [
          '由氢离子浓度 c(H⁺)（mol/L）求 pH 和 pOH（25 °C）。',
          'pH = −log(c(H⁺))（常用对数），pOH = 14 − pH。pH 小于 7 为酸性，大于 7 为碱性。' +
            '强酸（如 HCl）的 c(H⁺) 就是酸的浓度。',
          'c(H⁺) = 0.001：pH = 3，pOH = 11。',
        ],
        pcr: [
          '从 N₀ 个拷贝开始，经过 n 个 PCR 循环后的拷贝数 N。E 是扩增效率（百分数）：100 % ' +
            '表示每个循环翻一倍。',
          'N = N₀·(1 + E ÷ 100)ⁿ。只适用于指数期，之后 PCR 会变慢。',
          'N₀ = 100，E = 100，n = 10：N = 100·2¹⁰ = 102400。',
        ],
        dnaCopies: [
          'm 纳克、长度为 L 个碱基对（bp）的双链 DNA 中的分子数 N。',
          '质量（g）为 m·10⁻⁹，摩尔质量为 L·650 g/mol。两者相除得物质的量（mol），再乘以阿伏伽德罗常数 ' +
            '6.022·10²³ 得分子数。',
          'm = 1，L = 1000：N = 10⁻⁹ ÷ 650000 · 6.022·10²³ ≈ 9.26·10⁸。',
        ],
        dnaConc: [
          '由 260 nm 处吸光度 A₂₆₀（光程 1 cm）求双链 DNA 浓度 c（ng/µL）。F ' +
            '是所测样品的稀释倍数（未稀释为 1）。',
          'c = A₂₆₀·50·F：A₂₆₀ = 1 相当于 50 ng/µL 双链 DNA。RNA 为 40，单链 DNA ' +
            '为 33 ng/µL。',
          'A₂₆₀ = 0.25，样品稀释 20 倍（F = 20）：c = 0.25·50·20 = 250 ng/µL。',
        ],
        doubling: [
          '指数生长的倍增时间 t₂：在时间 t 内 N₀ 增长到 N（细胞数、光密度等）。',
          '倍增次数为 ln(N ÷ N₀) ÷ ln 2，所以 t₂ = t·ln 2 ÷ ln(N ÷ N₀)。t₂ 与 t ' +
            '单位相同。',
          'N₀ = 100，N = 800，t = 6 小时：倍增 3 次，所以 t₂ = 2 小时。',
        ],
        hardyWeinberg: [
          '一个基因有显性和隐性两个等位基因，频率为 p 和 q，p + q = 1。q² 是隐性纯合子（例如患者）所占的比例。' +
            '适用于随机交配、没有选择、突变和迁移的大群体。',
          'q = √(q²)，p = 1 − q，杂合子（携带者）所占比例为 2pq = 2·(1 − q)·q。',
          '2500 人中有 1 人患病，q² = 0.0004：q = 0.02，2pq = 0.0392，即约 4 % ' +
            '是携带者。',
        ],
      },
      newFormula: '新公式',
      remove: '删除公式',
      draftHint: '用 A–D、X、Y 输入，然后按 OK',
      // Variables and results written differently in this language.
      symbols: {
        capital: 'P',
        endCapital: 'A',
        circumference: 'C',
        surface: 'S',
        distance: 's',
        voltage: 'U',
      },
      tabs: { math: '数学', physics: '物理', chemistry: '化学', biology: '生物', own: '自定义' },
    },
    guide: {
      title: '帮助',
      tabs: { manual: '帮助', info: '关于', settings: '设置', install: '安装' },
      // [title, paragraph, paragraph, ...]
      manual: [
        [
          '如何计算',
          '像在本子上写算式一样输入，例如 3 + 4 × 2，然后按 =。先算乘除，所以结果是 11。',
          '输入时，输入行下方会显示预览。按 = 之后，输入数字就开始新的算式，+ − × ÷ 则接着用结果（Ans）计算。',
        ],
        [
          '修改输入',
          'DEL 删除光标左边的内容，AC 清空全部。用 ◀ ▶ 或点按输入行移动光标。',
        ],
        [
          '滑动中间三行',
          '中间三行按键可以更换：用手指滑动，电脑上按住鼠标拖动。最上面一行保持不变。',
          '向右滑：sinh、cosh、tanh 和自选底数的键（ˣ√y、xʸ、logₓ）。',
          '向左滑：n!、nCr、nPr、arcsin、arccos、arctan 以及 ³√、x³、ln、eˣ。',
          '向下滑：存储器 M、变量以及 arsinh、arcosh、artanh。',
          '向上滑：复数、log₂、2ˣ 和十六进制数字 A–F。',
          '按下一个键后，自动回到首页。',
        ],
        [
          '括号',
          '括号里的内容先计算。每一层括号有自己的颜色，容易看出哪两个是一对。末尾的“)”可以省略。',
        ],
        [
          '百分号',
          '50% 就是 50 ÷ 100，即 0.5。在 + 或 − 后面表示前一个数的百分比：200 + 10% 等于 220，200 − 25% 等于 150。',
        ],
        [
          '分数',
          '先输入分子，按 a/b，再输入分母：1 a/b 2 + 1 a/b 3 等于 5⁄6。分数线比 × 和 ÷ 优先，' +
            '所以 1⁄2 ÷ 3⁄4 = 2⁄3。',
          '结果以分数显示。按 ⇄0.5 在分数和小数之间切换。带分数按加法输入，例如 2 + 1⁄3。' +
            '用到开方、sin 或 π 时，结果是小数。',
        ],
        [
          '幂、根和对数',
          'x² 和 x³ 把前面的数平方或立方。xʸ 先输入底数，再输入指数。ˣ√y 先输入开几次方，再输入被开方数。',
          'log 问“10 的几次方等于它？”，ln 问“e 的几次方？”，log₂ 问“2 的几次方？”。logₓ 可以自选底数：log(81;3) 等于 4，因为 3⁴ = 81。',
        ],
        [
          '三角函数',
          '顶行显示当前用 DEG（角度，一圈 360°）还是 RAD（弧度，一圈 2π）。学校里一般用 DEG。',
          'sin、cos、tan 给出直角三角形中某个角对应的边长比。arcsin、arccos、arctan 反过来求角。长按按键可以看到图示。',
        ],
        [
          '阶乘与计数',
          'n! = 1×2×…×n。nCr 计算不分顺序的选法，如彩票：49 nCr 6 = 13983816。nPr 计算分顺序的选法。',
        ],
        [
          '存储器和变量',
          '把中间三行向下滑。MS 把结果存入存储器 M，M+ 累加，M− 减去，MR 把 M 放入输入行，MC 清空 M。',
          '按 STO 再按 A、B、C、D、X 或 Y 即可存入变量。按键上显示数值。“A–Y”键清空所有变量。',
        ],
        [
          '历史记录',
          '顶行的“历史”键显示最近的计算。点按某一条即可放回输入行。',
        ],
        [
          '复数',
          'i 是满足 i² = −1 的数。有了它，√(−4) 也有结果：2i。向上滑即可看到相关按键。',
          '顶行的键（a+bi 或 r∠φ）决定显示实部和虚部，还是模和角。实数不受影响。',
        ],
        [
          '常数',
          '“cons”显示重要数值，例如光速 c。点按即可放入输入行，最近用过的排在最上面。长按常数可查看数值和单位。',
        ],
        [
          '公式',
          '“帮助”下面的“公式”键打开按页签分类的公式：数学、物理、化学、生物和自定义。' +
            '选一个后，计算器依次询问各个数值，每次输入后按“确定”。数值也可以是一个算式。',
          '◀ 返回上一个数值，AC 退出公式。输入最后一个数值后显示结果，pq 公式给出两个解。' +
            '之后 Ans 是第一个结果。',
          '用“新公式”可以自己建立公式：用 A、B、C、D、X 或 Y 输入算式（把中间三行向下滑），' +
            '然后按 OK。它保存在“自定义”里，最近用过的排在最前，按 ✕ 删除。计算器只代入数值，' +
            '不会变换公式。',
        ],
        [
          '很大和很小的数',
          'EXP 表示“乘以 10 的几次方”：3 EXP 8 就是 3×10⁸。',
          '上方的键（NORM、SCI、ENG 或 HEX）选择数的写法：常规、SCI（小数点前一位）、' +
            'ENG（指数以 3 为步长，对应千、毫等单位）或 HEX。',
        ],
        [
          '十六进制数',
          'HEX 格式以 16 为底计算，数字是 0–9 和 A–F（A = 10，F = 15）。' +
            'A–F 在向上滑出的页面上，电脑键盘用 a–f。',
          'HEX 只显示整数。每个十六进制数前都有灰色的 0x，没有 0x 的是十进制数。' +
            '切换格式时，已输入的数保持原来的进制。',
        ],
        [
          '每个键都有说明',
          '长按任意按键，会显示它的作用和例子，此时按键不会生效。',
        ],
        [
          '键盘',
          '在电脑上也可以用键盘输入：数字、+ − * /、^ 和括号，p 表示 π，Enter 表示 =，Esc 表示 AC。',
        ],
      ],
      info: {
        about: 'Geckulator 是一款支持复数的科学计算器。它在浏览器中运行，可以像应用一样安装，安装后无需联网。',
        version: '版本',
        web: '网站',
        license: '许可证',
        summary: '以 GNU 通用公共许可证第 3 版或更高版本授权的自由软件：你可以使用、修改和分享它，但不提供任何担保。下面是英文许可证全文。',
        math: '使用 math.js（Apache-2.0）计算。没有 cookie，没有跟踪，不向其他服务器发送数据。',
      },
    },
    constants: {
      title: '常数',
      close: '取消',
      recent: '最近使用',
      groups: { math: '数学', physics: '物理', chemistry: '化学', astronomy: '天文', biology: '生物' },
      note: '长按按键查看数值和单位。物理和化学常数依据 CODATA 2022。',
      // [name, short name on the key] by the id in core.CONSTANT_GROUPS.
      names: {
        pi: ['圆周率 π', '圆周率'],
        e: ['自然常数 e', '自然常数'],
        i: ['虚数单位 i', '虚数单位'],
        phi: ['黄金比', '黄金比'],
        gamma: ['欧拉-马歇罗尼常数', '欧马常数'],
        zeta3: ['阿培里常数 ζ(3)', '阿培里'],
        delta: ['费根鲍姆常数', '费根鲍姆'],
        c: ['真空光速', '光速'],
        h: ['普朗克常数', '普朗克'],
        hbar: ['约化普朗克常数', '狄拉克'],
        G: ['万有引力常数', '引力'],
        g: ['标准重力加速度', '重力'],
        qe: ['元电荷', '元电荷'],
        eV: ['电子伏特', '电子伏特'],
        me: ['电子质量', '电子'],
        mmu: ['μ子质量', 'μ子'],
        mp: ['质子质量', '质子'],
        mn: ['中子质量', '中子'],
        eps0: ['真空介电常数', '介电常数'],
        mu0: ['真空磁导率', '磁导率'],
        ke: ['库仑常数', '库仑'],
        k: ['玻尔兹曼常数', '玻尔兹曼'],
        sigma: ['斯特藩-玻尔兹曼常数', '斯特藩'],
        alpha: ['精细结构常数', '精细结构'],
        a0: ['玻尔半径', '玻尔半径'],
        Rinf: ['里德伯常数', '里德伯'],
        muB: ['玻尔磁子', '玻尔磁子'],
        muN: ['核磁子', '核磁子'],
        Phi0: ['磁通量子', '磁通量子'],
        wien: ['维恩位移常数', '维恩'],
        lPl: ['普朗克长度', '普朗克长度'],
        mPl: ['普朗克质量', '普朗克质量'],
        tPl: ['普朗克时间', '普朗克时间'],
        NA: ['阿伏伽德罗常数', '阿伏伽德罗'],
        R: ['摩尔气体常数', '气体常数'],
        F: ['法拉第常数', '法拉第'],
        u: ['原子质量常数', '原子质量'],
        Vm: ['理想气体摩尔体积 (0 °C, 101325 Pa)', '摩尔体积'],
        V25: ['理想气体摩尔体积 (25 °C, 101325 Pa)', '25°C体积'],
        T0: ['摄氏零度', '0 °C'],
        atm: ['标准大气压', '大气压'],
        cal: ['卡路里', '卡'],
        Kw: ['水的离子积', '离子积'],
        au: ['天文单位', '天文单位'],
        ly: ['光年', '光年'],
        pc: ['秒差距', '秒差距'],
        yr: ['儒略年', '儒略年'],
        Msun: ['太阳质量', '太阳'],
        Rsun: ['太阳半径', '太阳半径'],
        Lsun: ['太阳光度', '太阳光度'],
        Mearth: ['地球质量', '地球'],
        Rearth: ['地球平均半径', '地球半径'],
        Mmoon: ['月球质量', '月球'],
        dmoon: ['地月平均距离', '地月距离'],
        Mbp: ['每个碱基对的平均摩尔质量 (DNA)', '每碱基对'],
        Mnt: ['每个核苷酸的平均摩尔质量 (DNA)', '每核苷酸'],
        Maa: ['每个氨基酸的平均摩尔质量', '每氨基酸'],
      },
      // What a constant is, shown when its key is held.
      about: {
        pi: '圆的周长除以直径，对任何圆都一样。',
        e: '自然对数的底。凡是按比例稳定增长或衰减的地方都会出现它。',
        i: '虚数单位，i² = −1，复数的基础。',
        phi: '黄金比例：分割线段，使整段 ÷ 长段 = 长段 ÷ 短段。',
        gamma: '1 + 1/2 + … + 1/n − ln n 越来越接近的值。',
        zeta3: '无穷级数 1 + 1/2³ + 1/3³ + 1/4³ + …',
        delta: '在某些系统中周期不断加倍、直到出现混沌的速度。',
        c: '光在真空中的速度，自然界的速度极限。米就由它定义。',
        h: '一个光子的能量：E = h × 频率。',
        hbar: 'h 除以 2π，量子物理中角动量的单位。',
        G: '质量之间引力的强弱：F = G m₁ m₂ ÷ r²。',
        g: '地球上的标准自由落体加速度：下落物体每秒增加这么多速度。',
        qe: '质子的电荷。电子的电荷大小相同，但为负。',
        eV: '一个电子经过 1 伏电压获得的能量，以焦耳计。',
        me: '电子的静止质量，原子中带负电的轻粒子。',
        mmu: 'μ 子像一个重电子（≈ 重 207 倍），但很快衰变。',
        mp: '质子的静止质量，原子核中带正电的粒子。',
        mn: '中子的静止质量，原子核中不带电的粒子。',
        eps0: '库仑定律中联系电荷与电场的常数。',
        mu0: '联系电流与它产生的磁场。',
        ke: '两个电荷之间的力（库仑定律）：F = k_e q₁ q₂ ÷ r²。',
        k: '联系温度与能量：粒子的能量约为 k_B × T。',
        sigma: '高温黑体辐射的功率 σ A T⁴（A：面积，T：温度）。',
        alpha: '电磁力的强弱，一个纯数 ≈ 1/137。',
        a0: '氢原子中电子到原子核的典型距离。',
        Rinf: '决定氢原子发出哪些颜色（波长）的光。',
        muB: '电子磁性的天然单位。',
        muN: '原子核磁性的天然单位。',
        Phi0: '穿过超导环的最小磁通量：h ÷ 2e。',
        wien: 'λ_max = b ÷ T：温度为 T 的物体在此波长辐射最强。',
        lPl: '极小的长度，比它更小时现有物理不再适用：√(ħG ÷ c³)。',
        mPl: '量子效应和引力同样重要的质量尺度：√(ħc ÷ G)。',
        tPl: '光走过一个普朗克长度所需的时间。',
        NA: '1 摩尔物质中的粒子数。',
        R: '理想气体定律 p V = n R T 中的气体常数。',
        F: '1 摩尔电子的电荷，用于电解计算。',
        u: '¹²C 原子质量的 1/12，原子质量的单位。',
        Vm: '1 摩尔理想气体在 0 °C、1013 hPa 下占的体积。',
        V25: '1 摩尔理想气体在 25 °C、1013 hPa 下占的体积。',
        T0: '用开尔文表示的 0 °C：开尔文 = °C + 这个数。',
        atm: '海平面的标准气压。',
        cal: '一卡路里的能量（热化学卡），以焦耳计。1 kcal = 1000 cal。',
        Kw: '25 °C 纯水中的 [H⁺]·[OH⁻]（取整），所以 pH 为 7。',
        au: '日地平均距离，现在定义为固定值。',
        ly: '光一年走过的距离：是长度，不是时间。',
        pc: '在这个距离上看 1 天文单位，张角为 1 角秒。',
        yr: '365.25 天的儒略年，以秒计。',
        Msun: '太阳的质量，天文学中常用的质量单位。',
        Rsun: '太阳半径，IAU 规定的参考值。',
        Lsun: '太阳辐射的功率（IAU 参考值）。',
        Mearth: '地球的质量，比较行星时常用。',
        Rearth: '地球的平均半径（两极略扁）。',
        Mmoon: '月球的质量，约为地球的 1/81。',
        dmoon: '地月平均距离（半长轴），约 30 个地球直径。',
        Mbp: '双链 DNA 每个碱基对的平均摩尔质量（取整值）。',
        Mnt: '单链 DNA 每个核苷酸的平均摩尔质量（取整值）。',
        Maa: '蛋白质中每个氨基酸的平均摩尔质量（取整值）。',
      },
    },
    help: {
      example: '例如',
      now: '当前',
      // The sides of the right triangle.
      triangle: { opposite: '对边', adjacent: '邻边',
        hypotenuse: '斜边' },
      // By the id of a key; "digit" and "variable" stand for all of them.
      keys: {
        constants: '自然常数和其他固定数值，按学科分类。点按即可放入输入行。',
        angle: '角度的单位。DEG：角度制，一圈是 360°。RAD：弧度制，一圈是 2π。',
        format: '结果的写法：常规、科学记数法（SCI：小数点前一位 × 10ⁿ）或工程记数法（ENG：n 以 3 为步长）。' +
          'HEX 以 16 为底显示和读取整数；A 到 F 在从下方滑入的页面上。',
        complexFormat: '复数结果的显示方式：a+bi，或模和角 r∠φ。实数不受影响。',
        history: '显示最近的计算。点按某一条即可放回输入行。',
        guide: '帮助、应用信息、设置和安装。',
        reciprocal: '1 除以前面的数。4 变成四分之一。',
        fraction: '分数线：先输入分子，按 a/b，再输入分母。它比 × 和 ÷ 结合得更紧。经过根号、sin ' +
          '等运算后结果为小数。',
        decimal: '把分数结果显示为小数，再按一次变回分数。输入新内容后重新显示分数。',
        hex: '十六进制 (HEX) 格式中的数字 A 到 F（10 到 15）。' +
          '非 HEX 时它们被锁定；HEX 时小数点和 EXP 被锁定。',
        formulas: '数学、物理、化学、生物公式和你自己的公式：选择一个，依次输入数值，每次按“确定”确认。' +
          '◀ 返回上一个，AC 退出。之后 Ans 是第一个结果。',
        factorial: 'n! = 1×2×…×n，即 n 个物体的排列方式数。用于从 0 开始的整数。',
        combinations: '从 n 个中选 r 个、不分顺序的选法数，如彩票。输入：n nCr r。',
        permutations: '从 n 个中选 r 个、分顺序的选法数，如金银铜牌。输入：n nPr r。',
        e: '自然常数 e ≈ 2.718，ln 和 eˣ 的底，常用于增长和衰减。',
        semicolon: '分隔括号中的两个值：log(8;2) 是以 2 为底 8 的对数。',
        sin: '正弦表示对边相对于斜边有多长。输入角 α，得到 −1 到 1 之间的数。',
        cos: '余弦表示邻边相对于斜边有多长。输入角 α，得到 −1 到 1 之间的数。',
        tan: '正切表示有多陡：对边除以邻边，也等于 sin\u00a0÷\u00a0cos。45° 相当于 100% 的坡度。',
        percent: '除以 100。在 + 或 − 后面表示前一个数的百分比，常用于加价和打折。',
        pi: '圆周率 π ≈ 3.14159：圆的周长除以直径。',
        ans: '上一次的结果（answer）。按 = 后，+ − × ÷ 接着用它计算。',
        sqrt: '哪个数自乘等于它？负数的平方根是虚数：√(−4) = 2i。',
        square: '前面的数乘以自身，就像正方形的面积。',
        log: '“10 的几次方等于 x？”log(x) = y 即 10ʸ = x。',
        exp10: '10 的 x 次方，log 的反函数。适合很大和很小的数。',
        open: '括号里的内容先计算。每一层有自己的颜色。末尾的“)”可以省略。',
        close: '关闭最后一个未配对的括号。成对的括号颜色相同。',
        arsinh: 'sinh 的反函数：t 取何值时 sinh t 等于输入的数？',
        arcosh: 'cosh 的反函数：t 取何值时 cosh t 等于这个数？从 1 起结果是实数。',
        artanh: 'tanh 的反函数：t 取何值时 tanh t 等于这个数？在 −1 和 1 之间结果是实数。',
        sinh: '双曲线 x² − y² = 1 上某点的高度，类似单位圆上的 sin。与 DEG/RAD 无关。',
        cosh: '双曲线 x² − y² = 1 上某点的横坐标。自然下垂的链条就是 cosh 的形状。',
        tanh: 'sinh\u00a0÷\u00a0cosh。总在 −1 和 1 之间。',
        root: '哪个数的 x 次方等于它？先输入 x，再按此键，最后输入被开方数。',
        power: '先输入 x，再按此键，然后输入 y。2⁴ 就是 2×2×2×2。',
        logBase: '“b 的几次方等于 x？”底数 b 由你选。依次输入 x、;、b。',
        arcsin: '反正弦：由对边 ÷ 斜边（−1 到 1）求角 α。也写作 sin⁻¹。',
        arccos: '反余弦：由邻边 ÷ 斜边（−1 到 1）求角 α。也写作 cos⁻¹。',
        arctan: '反正切：由坡度（对边 ÷ 邻边）求角 α。也写作 tan⁻¹。',
        cbrt: '立方根：哪个数的立方等于它？负数的立方根仍是实数：∛(−8) = −2。',
        cube: '前面的数连乘三次，就像正方体的体积。',
        ln: '“e 的几次方等于 x？”，e ≈ 2.718。ln(x) = y 即 eʸ = x。',
        exp: 'e 的 x 次方，ln 的反函数，用来描述增长和衰减。',
        memoryStore: '把输入的结果（或 Ans）存入存储器 M，原来的值被替换。',
        memoryRecall: '把存储器 M 放入输入行。按键上显示其中的值。',
        memoryAdd: '把输入的结果（或 Ans）加到存储器 M 上，适合累加。',
        memorySubtract: '从存储器 M 中减去输入的结果（或 Ans）。',
        memoryClear: '清除存储器 M。',
        variable: '存放一个数的位置。点按即可把它的名称放入输入行。存入时先按 STO，再按此键。',
        store: '把输入的结果（或 Ans）存入变量：先按 STO，再按 A、B、C、D、X 或 Y。',
        clearVariables: '清空所有变量 A 到 Y。存储器 M 保留。',
        abs: '数到 0 的距离。|−5| 是 5，复数则是模 r。',
        arg: 'z 在复平面中的角 φ，从实轴量起。',
        conj: 'a+bi 变为 a−bi，关于实轴对称。',
        re: 'a+bi 中的 a，即水平轴上的位置。',
        im: 'a+bi 中的 b，即竖直轴上的位置。',
        i: '虚数单位，i²\u00a0=\u00a0−1。有了它，√(−1) 也有解，例如 3+4i。',
        polar: '极坐标形式 r∠φ：由模 r 和角 φ 组成的复数。∠ 的优先级高于 × 和 ÷。',
        log2: '“2 的几次方等于 x？”常用于比特：8 种可能需要 3 比特。',
        exp2: '2 的 x 次方，log₂ 的反函数。每进一步，值翻一倍。',
        digit: '把该数字放入输入行。',
        delete: '删除光标左边的内容。“sin(”这样的函数整体删除。',
        clear: '清空整个输入。存储器、变量和历史记录保留。',
        multiply: '乘。在 π、括号、函数和常数前面可以省略 ×：2π = 2×π。',
        divide: '不能除以 0。',
        add: '先算乘除。',
        subtract: '减；写在数的开头时表示负号。',
        sign: '改变光标处数字的正负号：5 变成 −5，反之亦然。',
        comma: '小数点。输入时逗号也可以。',
        exponent: '乘以 10 的几次方：接着输入指数。3×10⁸ 输入为 3 EXP 8。',
        equals: '计算输入的算式。之后输入数字开始新算式，+ − × ÷ 则接着用结果。在公式中它显示为' +
          '“确定”，用于确认数值。',
        cursorLeft: '向左移动光标。也可以直接点按输入行中的位置。',
        cursorRight: '向右移动光标。也可以直接点按输入行中的位置。',
        constantsClose: '关闭常数列表，不放入任何内容。',
        viewClose: '关闭此页面，回到按键。',
        tabManual: '逐步说明计算器的用法。',
        tabInfo: '关于 Geckulator：网址和许可证。',
        tabSettings: '角度单位、数字格式、复数和语言。',
        tabInstall: '让 Geckulator 像应用一样启动，无需联网。',
        tabMath: '数学公式：方程、面积、立体、利息和比例。',
        tabPhysics: '物理公式：运动、力、能量、电学和密度。',
        tabChemistry: '化学公式：物质的量、称量、稀释、气体和 pH。',
        tabBiology: '生物和实验室公式：PCR、DNA、生长和遗传。',
        tabOwn: '你自己的公式，最近用过的排在最前。在这里新建公式。',
        formulaHelp: '说明公式以及结果是怎样算出来的。',
        explanationClose: '关闭说明，回到公式列表。',
      },
    },
    install: {
      button: '安装',
      installed: 'Geckulator 已作为应用安装。',
      file: '无法从本地文件安装 Geckulator。请打开它的网址：',
      prompt: '安装为应用后，Geckulator 像程序一样启动，无需联网也能使用。',
      apple: '在浏览器中点按“分享”，然后选择“添加到主屏幕”。',
      other: '在浏览器菜单中选择“安装”、“添加到主屏幕”或“添加到程序坞”。并非所有浏览器都支持。',
    },
    update: {
      text: '有新版本可用',
      reload: '重新加载',
    },
    errors: {
      incomplete: '输入不完整',
      syntax: '输入错误',
      unbalanced: '多了一个括号',
      missingOperator: '缺少运算符',
      afterPercent: '% 后缺少运算符',
      badNumber: '数字无效',
      exponent: '×10 前后都需要数字',
      unknownSymbol: '未知字符：{detail}',
      argumentCount: '括号中数值的个数不对',
      divisionByZero: '除数为 0',
      undefinedResult: '无定义',
      tooLarge: '结果太大',
      hexInteger: 'HEX 只能显示整数',
      hexRange: '数字过大，无法以 HEX 显示',
      noVariable: '公式需要变量：A–D、X、Y',
      tooLong: '输入太长',
      emptyVariable: '变量为空：{detail}',
      factorial: 'n! 只适用于从 0 开始的整数',
      combinatorics: 'nCr/nPr：只适用于满足 0 ≤ r ≤ n 的整数',
      angle: '角度必须是实数',
      tangentPole: 'tan 在此处无定义',
      notAllowed: '不允许',
      internal: '计算错误',
    },
  };

  // In the order of the settings.
  ui.LANGUAGES = { de: german, en: english, es: spanish, fr: french, zh: chinese };
  // If the app has none of the languages of the browser.
  ui.FALLBACK_LANGUAGE = 'en';
  // Both are set by screen.js to the language of the user.
  ui.language = null;
  ui.texts = english;
})();
