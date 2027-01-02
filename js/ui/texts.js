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
 *   appTitle     the full name of the app, for the title of the page and the guide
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
 *   legal        the links to the legal notice and the privacy policy (legal/*.html)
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
    appTitle: 'Geckulator - Der Rechner mit dem Gecko',
    decimalMark: ',',
    keyLabels: {
      history: 'Verlauf',
      guide: 'Hilfe',
      conj: 'konj',
      decimal: '½⇄0,5',
      formulas: 'Formeln',
      enter: 'Enter',
      ok: 'OK',
      gcd: 'ggT',
      lcm: 'kgV',
    },
    unitNames: { 'conj(': 'konj(', 'gcd': 'ggT', 'lcm': 'kgV' },
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Konstanten',
      history: 'Verlauf',
      guide: 'Hilfe',
      angle: 'Winkelmodus umschalten: DEG, RAD oder GON',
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
      power: 'a hoch x',
      sqrt: 'Quadratwurzel',
      square: 'Quadrat',
      percent: 'Prozent',
      open: 'Klammer auf',
      close: 'Klammer zu',
      fraction: 'Bruchstrich',
      sexagesimal: 'Grad, Minuten, Sekunden',
      random: 'Zufallszahl',
      gcd: 'Größter gemeinsamer Teiler',
      lcm: 'Kleinstes gemeinsames Vielfaches',
      int: 'Ganzzahliger Teil',
      remainder: 'Rest einer Division',
      round: 'Runden',
      factors: 'Primfaktoren',
      engLeft: 'Exponent um 3 größer',
      engRight: 'Exponent um 3 kleiner',
      angleUnit: 'Winkeleinheit eines Werts',
      decimal: 'Schreibweise des Ergebnisses wechseln',
      formulas: 'Formeln',
      enter: 'Wert bestätigen',
      ok: 'Formel speichern',
      again: 'Formel neu beginnen',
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
      root: 'a-te Wurzel',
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
      left: 'Hyperbelfunktionen, freie Basis, ganze Zahlen, Runden, ENG',
      right: 'Zählen, Zufall, Teiler, Umkehrfunktionen, Grad-Minute-Sekunde, Basis e und 3',
      memory: 'Speicher und Variablen',
      complex: 'Komplexe Zahlen, Winkeleinheit, Basis 2 und HEX-Ziffern',
    },
    views: { close: 'Schließen' },
    settings: {
      reset: {
        title: 'Zurücksetzen',
        defaults: 'Auf Standard zurücksetzen',
        defaultsHint:
          'Winkelmodus, Zahlenformat, Nachkommastellen, komplexe Zahlen und Sprache wie beim ' +
          'ersten Start. Gespeichertes bleibt.',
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
      decimals: 'Nachkommastellen',
      complexFormat: 'Komplexe Zahlen',
      language: 'Sprache',
      languageAuto: 'Automatisch',
      values: {
        auto: 'Automatisch',
        DEG: 'Grad (DEG)',
        RAD: 'Bogenmaß (RAD)',
        GON: 'Gon (GON)',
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
      hint: 'Werte nacheinander eingeben und mit „Enter“ bestätigen. ◂ geht zurück, AC bricht ab.',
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
        cosineRule: 'Kosinussatz',
        heron: 'Dreieck aus drei Seiten (Heron)',
        toPolar: 'Rechtwinklig → polar',
        toRect: 'Polar → rechtwinklig',
        normal: 'Normalverteilung',
        stadiaHeight: 'Tachymetrie: Höhe',
        stadiaDistance: 'Tachymetrie: Entfernung',
        drop: 'Fall mit Startgeschwindigkeit (s, m)',
        centrifugal: 'Zentrifugalkraft',
        elastic: 'Spannenergie einer Feder',
        pendulum: 'Fadenpendel',
        spring: 'Federpendel',
        doppler: 'Doppler-Effekt',
        resistance: 'Widerstand eines Leiters',
        coulomb: 'Coulomb-Gesetz',
        magneticForce: 'Kraft auf einen Leiter im Magnetfeld',
        rcVoltage: 'RC-Glied: Spannung am Widerstand',
        gain: 'Spannungsverstärkung (dB)',
        impedanceSeries: 'Scheinwiderstand R, L, C in Reihe',
        impedanceParallel: 'Scheinwiderstand R, L, C parallel',
        resonance: 'Schwingkreis: Eigenfrequenz',
        bernoulli: 'Bernoulli-Gleichung',
        gasPressure: 'Ideales Gas: Druck (mol, K, m³)',
        fahrenheit: 'Fahrenheit ⇄ Celsius',
        mile: 'Meile ⇄ Kilometer',
        inch: 'Zoll ⇄ Zentimeter',
        foot: 'Fuß ⇄ Meter',
        yard: 'Yard ⇄ Meter',
        pound: 'Pfund (lb) ⇄ Kilogramm',
        ounce: 'Unze ⇄ Gramm',
        gallonUS: 'Gallone (USA) ⇄ Liter',
        mph: 'Meilen pro Stunde ⇄ km/h',
        psi: 'psi ⇄ bar',
        kcal: 'Kilokalorie ⇄ Kilojoule',
        horsepower: 'PS ⇄ Kilowatt',
        kmh: 'km/h ⇄ m/s',
        kwh: 'Kilowattstunde ⇄ Megajoule',
        kelvin: 'Celsius ⇄ Kelvin',
        gallonUK: 'Gallone (GB) ⇄ Liter',
        nauticalMile: 'Seemeile ⇄ Kilometer',
        knot: 'Knoten ⇄ km/h',
        atm: 'Atmosphäre ⇄ Hektopascal',
        mmHg: 'mmHg ⇄ Hektopascal',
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
          'K₀ = 1000, p = 5 (ohne %), n = 2: Kₙ = 1000·1,05² = 1102,5.',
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
          'N₀ = 100, E = 100 (ohne %), n = 10: N = 100·2¹⁰ = 102400.',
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
        cosineRule: [
          'Berechnet in einem beliebigen Dreieck die Seite a aus den Seiten b und c und dem ' +
            'Winkel α, den die beiden einschließen. Der Winkel gilt im eingestellten Winkelmodus.',
          'a = √(b² + c² − 2·b·c·cos α). Bei α = 90° ist cos α = 0, und es bleibt der Satz des ' +
            'Pythagoras.',
          'b = 5, c = 8, α = 60° (DEG): a = √(25 + 64 − 40) = √49 = 7.',
        ],
        heron: [
          'Fläche A eines Dreiecks, von dem nur die drei Seiten a, b und c bekannt sind.',
          'A = √(s·(s − a)·(s − b)·(s − c)) mit dem halben Umfang s = (a + b + c) ÷ 2. Ist eine ' +
            'Seite länger als die beiden anderen zusammen, gibt es kein solches Dreieck, und das ' +
            'Ergebnis ist eine imaginäre Zahl.',
          'a = 3, b = 4, c = 5: s = 6, A = √(6·3·2·1) = √36 = 6.',
        ],
        toPolar: [
          'Rechnet einen Punkt (x; y) in Polarkoordinaten um: r ist sein Abstand vom Ursprung, φ ' +
            'der Winkel gegen die x-Achse, im eingestellten Winkelmodus.',
          'r = √(x² + y²), und φ ist der Winkel der komplexen Zahl x + y·i (Taste arg). So ' +
            'stimmt φ in allen vier Quadranten, anders als bei arctan(y ÷ x).',
          'x = 3, y = 4 (DEG): r = 5 und φ ≈ 53,13°.',
        ],
        toRect: [
          'Rechnet Polarkoordinaten in x und y um: r ist der Abstand vom Ursprung, φ der Winkel ' +
            'gegen die x-Achse, im eingestellten Winkelmodus.',
          'x = r·cos φ und y = r·sin φ.',
          'r = 10, φ = 60° (DEG): x = 5 und y ≈ 8,66.',
        ],
        normal: [
          'Standardnormalverteilung (Mittelwert 0, Standardabweichung 1). P ist der Anteil aller ' +
            'Werte unterhalb von x, Q der Anteil zwischen 0 und x. Für andere Normalverteilungen ' +
            'vorher x = (Wert − Mittelwert) ÷ Standardabweichung berechnen.',
          'P = Φ(x) ist die Fläche unter der Glockenkurve links von x, Q = Φ(|x|) − ½. Der ' +
            'Anteil oberhalb von x ist 1 − P. Gerechnet wird mit einer Reihe und weit außen mit ' +
            'einem Kettenbruch, auf alle angezeigten Stellen genau.',
          'x = 1: P ≈ 0,8413 und Q ≈ 0,3413. Etwa 84 % aller Werte liegen also unter Mittelwert ' +
            '+ 1 Standardabweichung.',
        ],
        stadiaHeight: [
          'Vermessung mit Tachymeter und Messlatte: Höhenunterschied h zum Lattenpunkt. l ist ' +
            'der Lattenabschnitt zwischen den Distanzstrichen, α der Höhenwinkel der Ziellinie, ' +
            'K und C sind die Konstanten des Geräts (meist K = 100 und C = 0).',
          'h = ½·K·l·sin(2·α) + C·sin α. Der Winkel gilt im eingestellten Winkelmodus.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG): h = 75·sin 60° ≈ 64,95 m.',
        ],
        stadiaDistance: [
          'Vermessung mit Tachymeter und Messlatte: waagrechte Entfernung s zum Lattenpunkt. l ' +
            'ist der Lattenabschnitt zwischen den Distanzstrichen, α der Höhenwinkel der ' +
            'Ziellinie, K und C sind die Konstanten des Geräts (meist K = 100 und C = 0).',
          's = K·l·cos² α + C·cos α. Bei waagrechter Ziellinie (α = 0) ist s = K·l + C.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG): s = 150·0,75 = 112,5 m.',
        ],
        drop: [
          'Senkrechter Wurf nach unten ohne Luftwiderstand: Weg s (in m) nach der Zeit t (in s), ' +
            'wenn der Körper mit der Geschwindigkeit v₀ (in m/s) startet.',
          's = v₀·t + g·t² ÷ 2 mit der Fallbeschleunigung g = 9,80665 m/s². Mit v₀ = 0 ist es ' +
            'der freie Fall.',
          'v₀ = 5, t = 2: s = 10 + 9,80665·4 ÷ 2 ≈ 29,61 m.',
        ],
        centrifugal: [
          'Kraft F, die einen Körper der Masse m auf einer Kreisbahn mit dem Radius r hält, wenn ' +
            'er die Geschwindigkeit v hat. m in kg, v in m/s und r in m geben F in Newton (N).',
          'F = m·v² ÷ r. Doppelt so schnell bedeutet die vierfache Kraft.',
          'Auto mit m = 1000 und v = 20 (72 km/h) in einer Kurve mit r = 50: F = 1000·400 ÷ 50 = ' +
            '8000 N.',
        ],
        elastic: [
          'Energie E, die in einer um die Strecke x gedehnten oder gestauchten Feder steckt. D ' +
            'ist die Federkonstante in N/m; mit x in m ist E in Joule (J).',
          'E = D·x² ÷ 2 (hookesches Gesetz).',
          'D = 200, x = 0,1: E = 200·0,01 ÷ 2 = 1 J.',
        ],
        pendulum: [
          'Schwingungsdauer T (in s) eines Fadenpendels der Länge l (in m) bei kleinen ' +
            'Ausschlägen. Die Masse spielt keine Rolle.',
          'T = 2π·√(l ÷ g) mit g = 9,80665 m/s².',
          'l = 1: T ≈ 2,006 s. Ein Pendel von 1 m braucht für Hin und Zurück etwa 2 Sekunden.',
        ],
        spring: [
          'Schwingungsdauer T (in s) einer Masse m (in kg) an einer Feder mit der Federkonstante ' +
            'D (in N/m).',
          'T = 2π·√(m ÷ D). Die vierfache Masse schwingt halb so schnell.',
          'm = 0,5, D = 200: T = 2π·√0,0025 = 2π·0,05 ≈ 0,314 s.',
        ],
        doppler: [
          'Frequenz f, die ein Beobachter hört, wenn sich die Schallquelle oder der Beobachter ' +
            'bewegt. f₀ ist die ausgesendete Frequenz, c die Schallgeschwindigkeit (in Luft etwa ' +
            '340 m/s), v₁ die Geschwindigkeit der Quelle, v₂ die des Beobachters.',
          'f = f₀·(c − v₂) ÷ (c − v₁). Beide Geschwindigkeiten zählen positiv in der Richtung ' +
            'von der Quelle zum Beobachter: Fährt die Quelle auf den Beobachter zu, ist v₁ ' +
            'positiv; läuft er ihr entgegen, ist v₂ negativ.',
          'f₀ = 440, c = 340, v₁ = 20, v₂ = 0: f = 440·340 ÷ 320 = 467,5 Hz, der Ton klingt ' +
            'höher.',
        ],
        resistance: [
          'Widerstand R (in Ω) eines Drahts mit der Länge l (in m), der Querschnittsfläche A (in ' +
            'm²) und dem spezifischen Widerstand ρ (in Ω·m) seines Materials.',
          'R = ρ·l ÷ A. Mit ρ in Ω·mm²/m und A in mm² kommt dasselbe heraus.',
          'Kupfer, ρ = 0,017 Ω·mm²/m, l = 100 m, A = 1,5 mm²: R = 0,017·100 ÷ 1,5 ≈ 1,13 Ω.',
        ],
        coulomb: [
          'Kraft F (in N) zwischen zwei Punktladungen Q₁ und Q₂ (in C) im Abstand r (in m). Ein ' +
            'positives Ergebnis bedeutet Abstoßung, ein negatives Anziehung.',
          'F = Q₁·Q₂ ÷ (4π·ε₀·r²) mit der elektrischen Feldkonstante ε₀ ≈ 8,854·10⁻¹² F/m.',
          'Q₁ = 1·10⁻⁶, Q₂ = 2·10⁻⁶, r = 0,1: F ≈ 1,8 N.',
        ],
        magneticForce: [
          'Kraft F (in N) auf einen Leiter der Länge l (in m), durch den der Strom I (in A) ' +
            'fließt, im Magnetfeld B (in T). α ist der Winkel zwischen Leiter und Feld, im ' +
            'eingestellten Winkelmodus.',
          'F = I·B·l·sin α. Am größten ist die Kraft, wenn der Leiter quer zum Feld liegt (α = ' +
            '90°).',
          'I = 5, B = 0,2, l = 0,3, α = 30° (DEG): F = 5·0,2·0,3·0,5 = 0,15 N.',
        ],
        rcVoltage: [
          'Ein Kondensator C (in F) wird über einen Widerstand R (in Ω) an der Spannung U₀ ' +
            'geladen. U(t) ist die Spannung am Widerstand nach der Zeit t (in s).',
          'U(t) = U₀·e^(−t ÷ (R·C)). Nach der Zeit R·C ist sie auf etwa 37 % gefallen. Dieselbe ' +
            'Formel gibt die Spannung am Kondensator, wenn er sich über R entlädt.',
          'U₀ = 12, R = 1000, C = 0,001, t = 1: R·C = 1 s, also U(t) = 12 ÷ e ≈ 4,41 V.',
        ],
        gain: [
          'Verstärkung G eines Verstärkers in Dezibel (dB), aus der Eingangsspannung U₁ und der ' +
            'Ausgangsspannung U₂.',
          'G = 20·log(U₂ ÷ U₁) mit dem Zehnerlogarithmus. Die zehnfache Spannung sind 20 dB, ' +
            'eine Abschwächung gibt negative Werte.',
          'U₁ = 1, U₂ = 100: G = 20·log 100 = 40 dB.',
        ],
        impedanceSeries: [
          'Scheinwiderstand Z (in Ω) einer Reihenschaltung aus Widerstand R (Ω), Spule L (H) und ' +
            'Kondensator C (F) bei der Frequenz f (Hz).',
          'Z = √(R² + (2π·f·L − 1 ÷ (2π·f·C))²). Bei der Eigenfrequenz heben sich Spule und ' +
            'Kondensator auf, und es bleibt Z = R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶: 2π·f·L ≈ 157,1 und 1 ÷ (2π·f·C) ≈ 318,3, also ' +
            'Z ≈ 189,7 Ω.',
        ],
        impedanceParallel: [
          'Scheinwiderstand Z (in Ω) einer Parallelschaltung aus Widerstand R (Ω), Spule L (H) ' +
            'und Kondensator C (F) bei der Frequenz f (Hz).',
          'Z = 1 ÷ √((1 ÷ R)² + (2π·f·C − 1 ÷ (2π·f·L))²). Bei der Eigenfrequenz ist Z am ' +
            'größten und gleich R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶: Z ≈ 95,17 Ω.',
        ],
        resonance: [
          'Eigenfrequenz f (in Hz) eines Schwingkreises aus einer Spule L (in H) und einem ' +
            'Kondensator C (in F).',
          'f = 1 ÷ (2π·√(L·C)) (thomsonsche Schwingungsgleichung).',
          'L = 0,1, C = 10·10⁻⁶: f ≈ 159,2 Hz.',
        ],
        bernoulli: [
          'Energie C je Kilogramm einer strömenden Flüssigkeit (in J/kg). Entlang einer ' +
            'Stromlinie bleibt sie gleich, wenn keine Reibung bremst. v ist die Geschwindigkeit ' +
            '(m/s), p der Druck (Pa), ρ die Dichte (kg/m³) und h die Höhe (m).',
          'C = v² ÷ 2 + p ÷ ρ + g·h mit g = 9,80665 m/s². Rechne C an zwei Stellen aus: Sind die ' +
            'Werte gleich, passen Druck, Geschwindigkeit und Höhe zusammen.',
          'Wasser: v = 2, p = 100000, ρ = 1000, h = 5: C = 2 + 100 + 49,03 ≈ 151,03 J/kg.',
        ],
        gasPressure: [
          'Druck p (in Pa) eines idealen Gases mit der Stoffmenge n (mol), der Temperatur T (K) ' +
            'und dem Volumen V (m³). T = °C + 273,15; 1 l = 0,001 m³.',
          'p = n·R·T ÷ V mit der Gaskonstante R = 8,314 J/(mol·K).',
          '2 mol bei 300 K in 50 l (V = 0,05): p = 2·8,314·300 ÷ 0,05 ≈ 99774 Pa, etwa 1 bar.',
        ],
        fahrenheit: [
          'Rechnet Temperaturen zwischen Grad Fahrenheit (°F), wie in den USA üblich, und Grad ' +
            'Celsius (°C) um. Du tippst eine Zahl x und bekommst beide Richtungen.',
          '°C = (x − 32)·5⁄9 liest x als °F, °F = x·9⁄5 + 32 liest x als °C. Wasser gefriert bei ' +
            '0 °C = 32 °F und siedet bei 100 °C = 212 °F.',
          'x = 50: 50 °F sind 10 °C, und 50 °C sind 122 °F.',
        ],
        mile: [
          'Rechnet Meilen (mi) in Kilometer um und Kilometer in Meilen. Gemeint ist die ' +
            'Landmeile der USA und Großbritanniens.',
          '1 mi = 1,609344 km, genau so festgelegt. km = x·1,609344 liest x als Meilen, mi = x ÷ ' +
            '1,609344 liest x als Kilometer.',
          'x = 5: 5 mi sind 8,04672 km, und 5 km sind etwa 3,107 mi.',
        ],
        inch: [
          'Rechnet Zoll (in, englisch inch) in Zentimeter um und zurück. In Zoll misst man zum ' +
            'Beispiel Bildschirme und Fahrradreifen.',
          '1 in = 2,54 cm, genau so festgelegt. cm = x·2,54 liest x als Zoll, in = x ÷ 2,54 ' +
            'liest x als Zentimeter.',
          'x = 10: 10 in sind 25,4 cm, und 10 cm sind etwa 3,937 in.',
        ],
        foot: [
          'Rechnet Fuß (ft, englisch foot) in Meter um und zurück. Ein Fuß hat 12 Zoll. In Fuß ' +
            'stehen in den USA Körpergrößen und in der Luftfahrt die Flughöhen.',
          '1 ft = 0,3048 m, genau so festgelegt. m = x·0,3048 liest x als Fuß, ft = x ÷ 0,3048 ' +
            'liest x als Meter.',
          'x = 6: 6 ft sind 1,8288 m, und 6 m sind etwa 19,69 ft.',
        ],
        yard: [
          'Rechnet Yards (yd) in Meter um und zurück. Ein Yard hat 3 Fuß. In Yards misst man zum ' +
            'Beispiel beim American Football und beim Golf.',
          '1 yd = 0,9144 m, genau so festgelegt. m = x·0,9144 liest x als Yards, yd = x ÷ 0,9144 ' +
            'liest x als Meter.',
          'x = 100: 100 yd sind 91,44 m, und 100 m sind etwa 109,36 yd.',
        ],
        pound: [
          'Rechnet das englische Pfund (lb) in Kilogramm um und zurück. Es ist leichter als das ' +
            'deutsche Pfund von 500 g.',
          '1 lb = 0,45359237 kg, genau so festgelegt. kg = x·0,45359237 liest x als Pfund, lb = ' +
            'x ÷ 0,45359237 liest x als Kilogramm.',
          'x = 150: 150 lb sind etwa 68,04 kg, und 150 kg sind etwa 330,69 lb.',
        ],
        ounce: [
          'Rechnet Unzen (oz) in Gramm um und zurück. 16 Unzen sind ein englisches Pfund. Für ' +
            'Gold und Silber gilt eine andere Unze, die Feinunze von etwa 31,1 g.',
          '1 oz = 28,349523125 g, genau so festgelegt. g = x·28,349523125 liest x als Unzen, oz ' +
            '= x ÷ 28,349523125 liest x als Gramm.',
          'x = 8: 8 oz sind etwa 226,8 g, und 8 g sind etwa 0,2822 oz.',
        ],
        gallonUS: [
          'Rechnet amerikanische Gallonen (US gal) in Liter um und zurück. In Gallonen wird in ' +
            'den USA Benzin verkauft. Die britische Gallone ist größer und hat einen eigenen ' +
            'Eintrag.',
          '1 US gal = 3,785411784 l, genau so festgelegt (231 Kubikzoll). l = x·3,785411784 ' +
            'liest x als Gallonen, US gal = x ÷ 3,785411784 liest x als Liter.',
          'x = 10: 10 US gal sind etwa 37,85 l, und 10 l sind etwa 2,642 US gal.',
        ],
        mph: [
          'Rechnet Meilen pro Stunde (mph) in Kilometer pro Stunde um und zurück. In mph stehen ' +
            'die Tempolimits in den USA und in Großbritannien.',
          '1 mph = 1,609344 km/h, genau so festgelegt. km/h = x·1,609344 liest x als mph, mph = ' +
            'x ÷ 1,609344 liest x als km/h.',
          'x = 60: 60 mph sind etwa 96,56 km/h, und 60 km/h sind etwa 37,28 mph.',
        ],
        psi: [
          'Rechnet den Druck von psi (englisch pounds per square inch) in bar um und zurück. In ' +
            'psi steht in den USA der Reifendruck.',
          '1 psi ≈ 0,0689476 bar. Es ist das Gewicht eines englischen Pfunds auf einem ' +
            'Quadratzoll; der Rechner nimmt den genauen Wert. Das Ergebnis bar liest x als psi, ' +
            'das Ergebnis psi liest x als bar.',
          'x = 30: 30 psi sind etwa 2,068 bar, und 30 bar sind etwa 435,1 psi.',
        ],
        kcal: [
          'Rechnet Kilokalorien (kcal) in Kilojoule um und zurück, zum Beispiel für den ' +
            'Brennwert von Lebensmitteln. Im Alltag sagt man zu Kilokalorien oft nur „Kalorien“.',
          '1 kcal = 4,184 kJ. Das ist die Kalorie der Chemie und der Ernährung; in der Technik ' +
            'gibt es auch eine mit 4,1868 kJ. kJ = x·4,184 liest x als kcal, kcal = x ÷ 4,184 ' +
            'liest x als kJ.',
          'x = 500: 500 kcal sind 2092 kJ, und 500 kJ sind etwa 119,5 kcal.',
        ],
        horsepower: [
          'Rechnet Pferdestärken (PS) in Kilowatt um und zurück, wie bei Automotoren. Das ' +
            'amerikanische horsepower (hp) ist etwas größer: 1 hp ≈ 0,7457 kW.',
          '1 PS = 0,73549875 kW, genau so festgelegt: 75 kg in einer Sekunde einen Meter heben. ' +
            'kW = x·0,73549875 liest x als PS, PS = x ÷ 0,73549875 liest x als kW.',
          'x = 100: 100 PS sind etwa 73,55 kW, und 100 kW sind etwa 135,96 PS.',
        ],
        kmh: [
          'Rechnet Kilometer pro Stunde in Meter pro Sekunde um und zurück. In der Physik ' +
            'rechnet man mit m/s.',
          '1 m/s = 3,6 km/h, weil eine Stunde 3600 s und ein Kilometer 1000 m hat. m/s = x ÷ 3,6 ' +
            'liest x als km/h, km/h = x·3,6 liest x als m/s.',
          'x = 72: 72 km/h sind 20 m/s, und 72 m/s sind 259,2 km/h.',
        ],
        kwh: [
          'Rechnet Kilowattstunden (kWh), die Einheit der Stromrechnung, in Megajoule um und ' +
            'zurück.',
          '1 kWh = 3,6 MJ: 1000 W eine Stunde lang sind 1000 W·3600 s. MJ = x·3,6 liest x als ' +
            'kWh, kWh = x ÷ 3,6 liest x als MJ.',
          'x = 10: 10 kWh sind 36 MJ, und 10 MJ sind etwa 2,778 kWh.',
        ],
        kelvin: [
          'Rechnet Grad Celsius in Kelvin (K) um und zurück. Kelvin zählt vom absoluten ' +
            'Nullpunkt an und wird in Physik und Chemie gebraucht, etwa beim idealen Gas.',
          'K = x + 273,15 liest x als °C, °C = x − 273,15 liest x als Kelvin. Die Schritte sind ' +
            'gleich groß: 1 K Unterschied ist 1 °C Unterschied.',
          'x = 20: 20 °C sind 293,15 K, und 20 K sind −253,15 °C.',
        ],
        gallonUK: [
          'Rechnet britische Gallonen (UK gal) in Liter um und zurück. Die britische Gallone ist ' +
            'rund ein Fünftel größer als die amerikanische.',
          '1 UK gal = 4,54609 l, genau so festgelegt. l = x·4,54609 liest x als Gallonen, UK gal ' +
            '= x ÷ 4,54609 liest x als Liter.',
          'x = 10: 10 UK gal sind 45,4609 l, und 10 l sind etwa 2,2 UK gal.',
        ],
        nauticalMile: [
          'Rechnet Seemeilen (sm) in Kilometer um und zurück. Seemeilen gelten in der ' +
            'Schifffahrt und in der Luftfahrt. Eine Seemeile ist etwa eine Bogenminute auf der ' +
            'Erdkugel.',
          '1 sm = 1,852 km, genau so festgelegt. km = x·1,852 liest x als Seemeilen, sm = x ÷ ' +
            '1,852 liest x als Kilometer.',
          'x = 10: 10 sm sind 18,52 km, und 10 km sind etwa 5,4 sm.',
        ],
        knot: [
          'Rechnet Knoten (kn) in Kilometer pro Stunde um und zurück. Ein Knoten ist eine ' +
            'Seemeile pro Stunde: das Tempo von Schiffen, Flugzeugen und Wind.',
          '1 kn = 1,852 km/h, genau so festgelegt. km/h = x·1,852 liest x als Knoten, kn = x ÷ ' +
            '1,852 liest x als km/h.',
          'x = 20: 20 kn sind 37,04 km/h, und 20 km/h sind etwa 10,8 kn.',
        ],
        atm: [
          'Rechnet die Normalatmosphäre (atm), den mittleren Luftdruck auf Meereshöhe, in ' +
            'Hektopascal um und zurück. 1 hPa ist 1 mbar.',
          '1 atm = 1013,25 hPa = 101325 Pa, genau so festgelegt. hPa = x·1013,25 liest x als ' +
            'atm, atm = x ÷ 1013,25 liest x als hPa.',
          'x = 2: 2 atm sind 2026,5 hPa, und 2 hPa sind etwa 0,001974 atm.',
        ],
        mmHg: [
          'Rechnet Millimeter Quecksilbersäule (mmHg), die Einheit des Blutdrucks, in ' +
            'Hektopascal um und zurück. 760 mmHg sind fast genau eine Atmosphäre.',
          '1 mmHg ≈ 1,33322 hPa; der Rechner nimmt den genauen Wert 1,33322387415. Das Ergebnis ' +
            'hPa liest x als mmHg, das Ergebnis mmHg liest x als hPa.',
          'x = 120: 120 mmHg sind etwa 159,99 hPa, und 120 hPa sind etwa 90,01 mmHg.',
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
        voltage0: 'U₀',
        voltageT: 'U(t)',
        voltageIn: 'U₁',
        voltageOut: 'U₂',
        springConstant: 'D',
        liter: 'l',
        nauticalMile: 'sm',
        metricHorsepower: 'PS',
      },
      tabs: {
        math: 'Mathe', physics: 'Physik', chemistry: 'Chemie', biology: 'Bio', units: 'Einh.',
        own: 'Eigene',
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
          'Erst der Wert, dann die Taste',
          'Funktionen wie √, sin oder log rechnen mit dem Wert, der links vom Cursor steht: ' +
            'Tippe 9 und dann √, es erscheint √(9) und sofort das Ergebnis 3. Steht dort kein ' +
            'Wert, tut die Taste nichts.',
          'Soll eine ganze Rechnung in die Funktion, setze sie in Klammern: (2 + 3) und dann √ ' +
            'ergibt √(2+3). Ein Vorzeichen gehört immer zur Zahl: 5, ± und √ ergibt √(−5), und ' +
            '2, ± und x² ergibt (−2)², also 4. Für −(2²) brauchst du Klammern.',
          'Nach = rechnen auch diese Tasten mit dem Ergebnis weiter.',
        ],
        [
          'Korrigieren',
          'DEL löscht das Zeichen links vom Cursor, AC die ganze Eingabe. Den Cursor setzt du ' +
            'mit ◂ und ▸ oder durch Antippen der Eingabe.',
        ],
        [
          'Die Mitte verschieben',
          'Die drei Tastenreihen in der Mitte kann man austauschen: mit dem Finger wischen, am ' +
            'Computer mit gedrückter Maustaste ziehen. Die oberste Reihe bleibt.',
          'Nach rechts wischen: Int, mod, rnd, p·q und die Tasten für ENG, darunter sinh, cosh, ' +
            'tanh und die Tasten mit eigener Basis a (ₐ√x, aˣ, ₐlog x).',
          'Nach links wischen: n!, nCr, nPr, rand, ggT, kgV, darunter arcsin, arccos, arctan, ' +
            '°′″ und ₃√, x³, ln, eˣ.',
          'Nach unten wischen: Speicher M, die Variablen und arsinh, arcosh, artanh.',
          'Nach oben wischen: komplexe Zahlen, DRG, ₂log x, 2ˣ und die HEX-Ziffern A–F.',
          'Nach einem Tastendruck kommt von selbst wieder die Grundseite. Nur bei °′″, DRG, den ' +
            'Tasten für ENG und den HEX-Ziffern bleibt die Seite stehen.',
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
          'Eine gemischte Zahl tippst du mit a/b zweimal: 2 a/b 1 a/b 3 ist 2 1⁄3.',
          'Das Ergebnis erscheint als Bruch, nach einer gemischten Zahl gemischt. ½⇄0,5 schaltet ' +
            'weiter zwischen gemischter Zahl, Bruch und Dezimalzahl. Mit Wurzeln, sin oder π ' +
            'wird das Ergebnis eine Dezimalzahl.',
        ],
        [
          'Potenzen, Wurzeln, Logarithmen',
          'x² und x³ rechnen die Zahl davor hoch 2 oder 3, √ und ₃√ ziehen daraus die Wurzel. ' +
            'Bei aˣ ist die Zahl davor die Hochzahl x, die Taste fragt mit „a =“ nach der Basis: ' +
            '10, aˣ, 2 und „Enter“ ergibt 2^10, also 1024. ₐ√x fragt genauso, die wievielte ' +
            'Wurzel du willst: 8, ₐ√x, 3 und „Enter“ ergibt ₃√8, also 2.',
          'log fragt „10 hoch was?“, ln „e hoch was?“ und ₂log x „2 hoch was?“, immer für die ' +
            'Zahl davor. Bei ₐlog x wählst du die Basis selbst, die Taste fragt danach: 81, ₐlog ' +
            'x, 3 und „Enter“ ergibt ₃log81, also 4, denn 3⁴ = 81.',
        ],
        [
          'Winkelfunktionen',
          'Oben siehst du, ob DEG (Grad, ein Kreis hat 360°), RAD (Bogenmaß, ein Kreis hat 2π) ' +
            'oder GON (Gon, ein Kreis hat 400) gilt; die Taste schaltet weiter. In der Schule ' +
            'rechnet man meist in DEG.',
          'sin, cos und tan geben zu einem Winkel das Seitenverhältnis im rechtwinkligen Dreieck ' +
            'an: Tippe erst den Winkel, dann die Taste, 30 und sin ergibt sin(30) = 0,5. arcsin, ' +
            'arccos und arctan finden umgekehrt den Winkel. Halte eine Taste gedrückt, dann ' +
            'siehst du die Zeichnung.',
          'Die Taste DRG (Mitte nach oben wischen) schreibt deg, rad oder gon hinter einen ' +
            'einzelnen Wert: sin(30 deg) ist in jedem Winkelmodus 0,5.',
        ],
        [
          'Grad, Minuten, Sekunden',
          'Die Taste °′″ (Mitte nach links wischen) schreibt der Reihe nach °, ′ und ″, zum ' +
            'Beispiel 2°30′15″. Gleich noch einmal gedrückt, wechselt sie das Zeichen: Aus 30° ' +
            'wird 30′, dann 30″.',
          'Damit rechnest du auch Zeiten: 1°45′ + 50′ ergibt 2°35′0″, also 2 Stunden 35 Minuten. ' +
            'Nach = zeigt die Taste ein Ergebnis in dieser Schreibweise, ½⇄0,5 wieder als ' +
            'Dezimalzahl.',
          'Die Zeichen schreiben nur eine Zahl: 2°30′ ist 2,5. Der Winkelmodus bleibt, wie er ' +
            'ist.',
        ],
        [
          'Fakultät und Zählen',
          'n! = 1×2×…×n. nCr zählt Auswahlen ohne Reihenfolge, zum Beispiel beim Lotto: 49 nCr 6 ' +
            '= 13983816. nPr zählt Auswahlen, bei denen die Reihenfolge wichtig ist.',
        ],
        [
          'Ganze Zahlen, Runden, Zufall',
          'Int nimmt den Teil vor dem Komma. mod gibt den Rest beim Teilen: 7 mod 3 ist 1. ggT ' +
            'und kgV stehen wie mod zwischen ihren beiden Zahlen: 12 ggT 18 ist 6, 4 kgV 6 ist ' +
            '12.',
          'p·q zerlegt ein ganzzahliges Ergebnis in Primfaktoren: 360 = 2³×3²×5. Noch einmal ' +
            'gedrückt, steht wieder die Zahl da.',
          'rnd rundet alles, was davor steht, auf die Stellenzahl dahinter: 1 ÷ 3 rnd 2 ist ' +
            '0,33. Unter ⚙ kannst du außerdem „Nachkommastellen“ festlegen: Dann rundet nur die ' +
            'Anzeige, gerechnet wird genau weiter, und die Taste NORM zeigt die Stellenzahl.',
          'rand gibt eine Zufallszahl von 0 bis 0,999. Ein Würfel ist Int(rand×6)+1.',
        ],
        [
          'Speicher und Variablen',
          'Wische die Mitte nach unten. MS legt das Ergebnis in den Speicher M, M+ zählt dazu, ' +
            'M− zieht ab, MR holt M in die Eingabe, MC leert M.',
          'STO und dann A, B, C, D, X oder Y speichert in einer Variablen. Die Werte stehen auf ' +
            'den Tasten. Die Löschtaste „A–Y“ leert alle Variablen.',
          'Steht noch eine Rechnung in der Eingabe, rechnen MS, M+, M− und STO sie zuerst aus, ' +
            'wie =.',
        ],
        [
          'Verlauf',
          'Die Taste „Verlauf“ oben zeigt die letzten Rechnungen. Antippen holt eine zurück in ' +
            'die Eingabe.',
          'Bei Rechnungen mit Winkeln steht ein kleines DEG, RAD oder GON, wenn sie in einem ' +
            'anderen Winkelmaß gerechnet wurden, als jetzt eingestellt ist.',
        ],
        [
          'Komplexe Zahlen',
          'i ist die Zahl mit i² = −1. Damit hat auch √(−4) ein Ergebnis: 2i. Die Tasten dafür ' +
            'holst du mit einem Wisch nach oben.',
          'Mit der Taste oben (a+bi oder r∠φ) wählst du, ob du Real- und Imaginärteil oder Länge ' +
            'und Winkel siehst. Normale Zahlen bleiben gleich.',
          'Tippst du 3 + 4i, setzt der Rechner die Zahl beim i in Klammern: Real- und ' +
            'Imaginärteil gehören zusammen, und was folgt, rechnet mit der ganzen Zahl. So ' +
            'ergibt 3 + 4i und dann |z| die Länge 5.',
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
            'Physik, Chemie, Bio, Einh. (Einheiten umrechnen) und deine eigenen. Wähle eine aus, ' +
            'dann fragt der Rechner die Werte nacheinander ab. Tippe jeden ein und drücke ' +
            '„Enter“. Statt einer Zahl geht auch eine Rechnung.',
          'Das ? hinter einer Formel zeigt, wofür sie ist, wie gerechnet wird und ein Beispiel.',
          '◂ geht einen Wert zurück, AC verlässt die Formel. Nach dem letzten Wert erscheint das ' +
            'Ergebnis, bei der pq-Formel beide Lösungen. Ans ist danach das erste Ergebnis. Ein ' +
            'Rechenzeichen rechnet dann mit Ans weiter, eine Ziffer oder „Enter“ startet die ' +
            'Formel neu.',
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
          'Im Format ENG verschieben ◂ENG und ENG▸ (Mitte nach rechts wischen) das Komma des ' +
            'Ergebnisses um drei Stellen.',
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
          'Erklärungen zu den Tasten',
          'Halte eine Taste gedrückt: Es erscheint, was sie tut, mit Beispiel. Die Taste wird ' +
            'dabei nicht ausgelöst.',
          'Die Ziffern und Rechenzeichen im unteren Block haben keine Erklärung: Sie tippen auch ' +
            'bei langem Druck.',
        ],
        [
          'Tastatur',
          'Am Computer kannst du auch tippen: Ziffern, + − * / (auch x für ×), ^ und Klammern, p ' +
            'für π, ° wie die Taste °′″, \' und " für ′ und ″, Enter für =, Esc für AC.',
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
        Z0: ['Wellenwiderstand des Vakuums', 'Wellenw.'],
        ke: ['Coulomb-Konstante', 'Coulomb'],
        k: ['Boltzmann-Konstante', 'Boltzm.'],
        sigma: ['Stefan-Boltzmann-Konstante', 'Stefan-B.'],
        c1: ['Erste Strahlungskonstante', 'Strahl. 1'],
        c2: ['Zweite Strahlungskonstante', 'Strahl. 2'],
        alpha: ['Feinstrukturkonstante', 'Feinstr.'],
        a0: ['Bohrscher Radius', 'Bohr'],
        re: ['Klassischer Elektronenradius', 'Radius e'],
        lamC: ['Compton-Wellenlänge des Elektrons', 'Compton'],
        lamCp: ['Compton-Wellenlänge des Protons', 'Compt. p'],
        lamCn: ['Compton-Wellenlänge des Neutrons', 'Compt. n'],
        Rinf: ['Rydberg-Konstante', 'Rydberg'],
        muB: ['Bohrsches Magneton', 'Magneton'],
        muN: ['Kernmagneton', 'Kern'],
        mue: ['Magnetisches Moment des Elektrons', 'Moment e'],
        mumu: ['Magnetisches Moment des Myons', 'Moment μ'],
        mup: ['Magnetisches Moment des Protons', 'Moment p'],
        mun: ['Magnetisches Moment des Neutrons', 'Moment n'],
        gamp: ['Gyromagnetisches Verhältnis des Protons', 'Gyromag.'],
        Phi0: ['Magnetisches Flussquant', 'Flussq.'],
        G0: ['Leitwertquantum', 'Leitwert'],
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
        Z0: 'Verhältnis von elektrischem zu magnetischem Feld einer Lichtwelle im Vakuum: μ₀ × c.',
        ke: 'Kraft zwischen zwei Ladungen (Coulomb-Gesetz): F = k_e q₁ q₂ ÷ r².',
        k: 'Verbindet Temperatur und Energie: Teilchen haben etwa die Energie k_B × T.',
        sigma: 'Ein heißer schwarzer Körper strahlt die Leistung σ A T⁴ ab (A: Fläche, T: ' +
          'Temperatur).',
        c1: 'Steht im Planckschen Strahlungsgesetz für die Strahlung heißer Körper: 2π h c².',
        c2: 'Steht im Exponenten des Planckschen Strahlungsgesetzes: h c ÷ k_B.',
        alpha: 'Stärke der elektromagnetischen Kraft, eine reine Zahl ≈ 1/137.',
        a0: 'Typischer Abstand des Elektrons vom Kern im Wasserstoffatom.',
        re: 'So groß wäre das Elektron, wenn seine Masse nur aus seinem elektrischen Feld käme.',
        lamC: 'Wellenlänge eines Lichtteilchens, das so viel Energie hat wie ein ruhendes ' +
          'Elektron: h ÷ (m_e c).',
        lamCp: 'Wellenlänge eines Lichtteilchens mit der Ruheenergie eines Protons: h ÷ (m_p c).',
        lamCn: 'Wellenlänge eines Lichtteilchens mit der Ruheenergie eines Neutrons: h ÷ (m_n c).',
        Rinf: 'Bestimmt, welche Farben (Wellenlängen) Wasserstoff aussendet.',
        muB: 'Natürliche Einheit für den Magnetismus eines Elektrons.',
        muN: 'Natürliche Einheit für den Magnetismus von Atomkernen.',
        mue: 'So stark ist der winzige Magnet, der ein Elektron ist. Das Minus sagt: Er zeigt ' +
          'gegen den Drehimpuls.',
        mumu: 'Magnetisches Moment des Myons, etwa 207-mal kleiner als das des Elektrons.',
        mup: 'So stark ist der Magnet, der ein Proton ist. Darauf beruht die Kernspintomografie.',
        mun: 'Auch das ungeladene Neutron ist ein kleiner Magnet, weil es aus geladenen Quarks ' +
          'besteht.',
        gamp: 'Wie schnell Protonen im Magnetfeld B kreiseln: Kreisfrequenz = γ_p × B. Grundlage ' +
          'der Kernspintomografie.',
        Phi0: 'Kleinster magnetischer Fluss durch einen supraleitenden Ring: h ÷ 2e.',
        G0: 'Leitwert des dünnsten möglichen Drahts, eines einzelnen Quantenkanals: 2e² ÷ h.',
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
      valueFirst: 'Erst den Wert tippen, dann die Taste. Ohne Wert davor tut sie nichts.',
      // The sides of the right triangle.
      triangle: { opposite: 'Gegenkathete', adjacent: 'Ankathete',
        hypotenuse: 'Hypotenuse' },
      // By the id of a key; "variable" and "hex" stand for all of them. The keys of the
      // number block have none: holding them types.
      keys: {
        constants: 'Naturkonstanten und andere feste Werte, nach Gebieten sortiert. Antippen ' +
          'setzt einen in die Eingabe.',
        angle: 'Wie Winkel gemessen werden. DEG: in Grad, ein ganzer Kreis hat 360°. RAD: im ' +
          'Bogenmaß, ein Kreis hat 2π. GON: in Gon, ein Kreis hat 400 gon.',
        format: 'Wie Ergebnisse geschrieben werden: normal, wissenschaftlich (SCI: eine Stelle ' +
          'vor dem Komma × 10ⁿ) oder technisch (ENG: n in Dreierschritten). HEX zeigt und ' +
          'liest ganze Zahlen zur Basis 16; A bis F liegen auf der Seite von unten.',
        complexFormat: 'Wie komplexe Ergebnisse erscheinen: als a+bi oder als Länge und Winkel ' +
          'r∠φ. Reelle Zahlen bleiben gleich.',
        history: 'Zeigt die letzten Rechnungen. Antippen holt eine davon zurück in die Eingabe.',
        guide: 'Anleitung, Infos zur App, Einstellungen und Installieren.',
        reciprocal: '1 geteilt durch die Zahl davor. Aus 4 wird ein Viertel.',
        fraction: 'Bruchstrich: erst der Zähler, dann a/b, dann der Nenner. Er bindet stärker ' +
          'als × und ÷. Zweimal ergibt eine gemischte Zahl: 2 a/b 1 a/b 3 ist 2 1⁄3. Mit ' +
          'Wurzeln, sin und Co. wird eine Dezimalzahl daraus.',
        random: 'Eine Zufallszahl von 0 bis 0,999. Schon die Vorschau zeigt sie, = übernimmt ' +
          'genau diese, ein weiteres = würfelt neu. Ein Würfel: Int(rand×6)+1.',
        gcd: 'Größter gemeinsamer Teiler zweier ganzer Zahlen: die größte Zahl, durch die sich ' +
          'beide teilen lassen. Die Taste steht zwischen den beiden Zahlen.',
        lcm: 'Kleinstes gemeinsames Vielfaches zweier ganzer Zahlen: die kleinste Zahl, die sich ' +
          'durch beide teilen lässt. Die Taste steht zwischen den beiden Zahlen.',
        int: 'Der Teil vor dem Komma: Aus 2,7 wird 2, aus −2,7 wird −2.',
        remainder: 'Der Rest beim Teilen: 7 mod 3 ist 1, denn 7 = 2×3 + 1. Die Taste steht ' +
          'zwischen den beiden Zahlen.',
        round: 'Rundet alles, was davor steht, auf so viele Nachkommastellen, wie danach stehen. ' +
          'Ab 5 wird aufgerundet. Mit dem Ergebnis rechnest du gerundet weiter.',
        factors: 'Zeigt ein ganzzahliges Ergebnis als Produkt von Primzahlen und beim nächsten ' +
          'Druck wieder als Zahl: 360 = 2³×3²×5. Für ganze Zahlen von 2 bis 10¹².',
        engLeft: 'Nur im Format ENG: Das Komma des Ergebnisses rückt drei Stellen nach links, ' +
          'die Hochzahl wird um 3 größer. Aus 12,3×10³ wird 0,0123×10⁶.',
        engRight: 'Nur im Format ENG: Das Komma des Ergebnisses rückt drei Stellen nach rechts, ' +
          'die Hochzahl wird um 3 kleiner. Aus 12,3×10³ wird 12300.',
        angleUnit: 'Sagt für einen einzelnen Wert, in welcher Einheit der Winkel gemeint ist, ' +
          'egal welcher Winkelmodus gilt: deg (Grad), rad (Bogenmaß) oder gon. Noch einmal ' +
          'gedrückt, wechselt die Einheit.',
        sexagesimal: 'Zahlen in Grad (oder Stunden), Minuten und Sekunden: 2°30′ ist 2,5. Die ' +
          'Taste schreibt der Reihe nach °, ′ und ″; gleich noch einmal gedrückt, wechselt sie ' +
          'das Zeichen. Nach = zeigt sie das Ergebnis so. Der Winkelmodus bleibt, wie er ist.',
        decimal: 'Zeigt das Ergebnis in seiner nächsten Schreibweise: Bruch, gemischte Zahl, ' +
          'Dezimalzahl, nach °′″ auch Grad mit Minuten und Sekunden. Nach der nächsten Eingabe ' +
          'gilt wieder die erste.',
        hex: 'Die Ziffern A bis F (10 bis 15) im Zahlenformat HEX. Außerhalb von HEX sind sie ' +
          'gesperrt, ebenso in HEX das Komma und EXP.',
        formulas: 'Formeln aus Mathe, Physik, Chemie und Bio, Umrechnungen von Einheiten und ' +
          'eigene Formeln: eine wählen, die Werte nacheinander eingeben und mit „Enter“ ' +
          'bestätigen. ◂ geht zurück, AC bricht ab. Ans ist danach das erste Ergebnis.',
        factorial: 'n! = 1×2×…×n. So viele Reihenfolgen gibt es für n Dinge. Für ganze Zahlen ab ' +
          '0.',
        combinations: 'Auf wie viele Arten man r von n Dingen auswählen kann, wenn die ' +
          'Reihenfolge egal ist, wie beim Lotto. Eingabe: n nCr r.',
        permutations: 'Auf wie viele Arten man r von n Dingen auswählen kann, wenn die ' +
          'Reihenfolge zählt, wie bei Gold, Silber, Bronze. Eingabe: n nPr r.',
        e: 'Eulersche Zahl e ≈ 2,718. Die Basis von ln und eˣ, wichtig bei Wachstum und Zerfall.',
        sin: 'Der Sinus sagt, wie lang die Gegenkathete im Vergleich zur Hypotenuse ist. Aus dem ' +
          'Winkel α wird eine Zahl von −1 bis 1.',
        cos: 'Der Kosinus sagt, wie lang die Ankathete im Vergleich zur Hypotenuse ist. Aus dem ' +
          'Winkel α wird eine Zahl von −1 bis 1.',
        tan: 'Der Tangens sagt, wie steil es ansteigt: Gegenkathete durch Ankathete, auch ' +
          'sin\u00a0÷\u00a0cos. 45° sind 100 % Steigung.',
        percent: 'Teilt durch 100. Nach + oder − ist es der Anteil der Zahl davor, praktisch für ' +
          'Aufschlag und Rabatt: 200−10% ist 180. Steht noch × oder ÷ daneben, teilt es nur ' +
          'durch 100: 200−10%×2 ist 199,8.',
        pi: 'Kreiszahl π ≈ 3,14159: Umfang eines Kreises geteilt durch seinen Durchmesser.',
        ans: 'Das letzte Ergebnis (answer). Nach = rechnen + − × ÷ und die Funktionstasten damit ' +
          'weiter.',
        sqrt: 'Welche Zahl ergibt mal sich selbst diesen Wert? Aus Negativem wird sie imaginär: ' +
          '√(−4) = 2i.',
        square: 'Die Zahl davor mal sich selbst, wie die Fläche eines Quadrats.',
        log: '„10 hoch was ergibt x?“ log(x) = y heißt 10ʸ = x.',
        exp10: '10 hoch x, die Umkehrung von log. Praktisch für sehr große und sehr kleine Zahlen.',
        open: 'Was in Klammern steht, wird zuerst gerechnet. Jede Ebene hat eine eigene Farbe. ' +
          'Am Ende darf „)“ fehlen.',
        close: 'Schließt die letzte offene Klammer. Zusammengehörende Klammern haben dieselbe ' +
          'Farbe. Eine Funktionstaste danach rechnet mit der ganzen Klammer.',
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
        root: 'Welche Zahl ergibt hoch a den Wert x? Erst x tippen, dann die Taste: Sie fragt ' +
          'nach a, „Enter“ bestätigt.',
        power: 'Erst x tippen, dann die Taste: Sie fragt nach a, „Enter“ bestätigt. 2⁴ bedeutet ' +
          '2×2×2×2.',
        logBase: '„a hoch was ergibt x?“ Die Basis a wählst du selbst. Erst x tippen, dann die ' +
          'Taste: Sie fragt nach a, „Enter“ bestätigt.',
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
        i: 'Die imaginäre Einheit mit i²\u00a0=\u00a0−1. Damit hat auch √(−1) eine Lösung. Eine ' +
          'Zahl wie 3+4i bekommt beim Tippen von i Klammern, damit sie zusammenbleibt.',
        polar: 'Polarform r∠φ: komplexe Zahl aus Länge r und Winkel φ. ∠ bindet stärker als × ' +
          'und ÷.',
        log2: '„2 hoch was ergibt x?“ Für Bits wichtig: 8 Möglichkeiten brauchen 3 Bits.',
        exp2: '2 hoch x, die Umkehrung von ₂log x. Jeder Schritt verdoppelt den Wert.',
        cursorLeft: 'Setzt den Cursor nach links. Man kann auch auf eine Stelle der Eingabe ' +
          'tippen.',
        cursorRight: 'Setzt den Cursor nach rechts. Man kann auch auf eine Stelle der Eingabe ' +
          'tippen.',
        constantsClose: 'Schließt die Konstanten, ohne etwas einzusetzen.',
        viewClose: 'Schließt diese Ansicht und zeigt wieder die Tasten.',
        tabManual: 'Wie der Rechner funktioniert, Schritt für Schritt erklärt.',
        tabInfo: 'Über Geckulator: Webadresse und Lizenz.',
        tabSettings: 'Winkel, Zahlenformat, Nachkommastellen, komplexe Zahlen und Sprache.',
        tabInstall: 'Damit Geckulator wie eine App startet, auch ohne Internet.',
        tabMath: 'Formeln der Mathematik: Gleichungen, Dreiecke, Flächen, Körper, ' +
          'Polarkoordinaten, Zinsen, Dreisatz, Normalverteilung und Vermessung.',
        tabPhysics: 'Formeln der Physik: Bewegung, Kraft, Energie, Schwingungen, Strom, ' +
          'Wechselstrom, Strömung und Dichte.',
        tabChemistry: 'Formeln der Chemie: Stoffmenge, Einwaage, Verdünnung, Gase und pH.',
        tabBiology: 'Formeln der Biologie und des Labors: PCR, DNA, Wachstum und Genetik.',
        tabUnits: 'Einheiten umrechnen: Temperatur, Länge, Masse, Volumen, Tempo, Energie, Druck ' +
          'und Leistung. Du tippst eine Zahl, jede Formel zeigt beide Richtungen. Alltag und USA ' +
          'stehen oben.',
        tabOwn: 'Deine eigenen Formeln, die zuletzt benutzte zuerst. Hier legst du neue an.',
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
    legal: {
      title: 'Rechtliches',
      notice: 'Impressum',
      privacy: 'Datenschutz',
      language: 'Beide Seiten sind auf Deutsch, mit einer englischen Kurzfassung.',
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
      divisionByZero: 'Division durch 0',
      undefinedResult: 'Nicht definiert',
      tooLarge: 'Ergebnis ist zu groß',
      numberTooLarge: 'Zahl ist zu groß',
      hexInteger: 'HEX nur für ganze Zahlen',
      hexRange: 'Zu groß für HEX',
      noVariable: 'Formel braucht eine Variable: A–D, X, Y',
      tooLong: 'Eingabe ist zu lang',
      emptyVariable: 'Leere Variable: {detail}',
      factorial: 'n! nur für ganze Zahlen ab 0',
      combinatorics: 'nCr/nPr: nur ganze Zahlen mit 0 ≤ r ≤ n ≤ 10¹⁵',
      angle: 'Der Winkel muss reell sein',
      tangentPole: 'tan ist hier nicht definiert',
      realNumber: 'Nur für reelle Zahlen',
      wholeNumber: 'Nur für ganze Zahlen',
      roundPlaces: 'rnd: ganze Zahl von −12 bis 12',
      noFactors: 'Primfaktoren nur für ganze Zahlen von 2 bis 10¹²',
      notAllowed: 'Nicht erlaubt',
      internal: 'Rechenfehler',
    },
  };

  const english = {
    name: 'English',
    htmlLang: 'en',
    appTitle: 'Geckulator - The calculator with the gecko',
    decimalMark: '.',
    keyLabels: {
      history: 'History',
      guide: 'Help',
      conj: 'conj',
      decimal: '½⇄0.5',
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
      angle: 'Switch angle mode: DEG, RAD or GON',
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
      power: 'a to the power of x',
      sqrt: 'Square root',
      square: 'Square',
      percent: 'Percent',
      open: 'Open bracket',
      close: 'Close bracket',
      fraction: 'Fraction bar',
      sexagesimal: 'Degrees, minutes, seconds',
      random: 'Random number',
      gcd: 'Greatest common divisor',
      lcm: 'Least common multiple',
      int: 'Whole part',
      remainder: 'Remainder of a division',
      round: 'Round',
      factors: 'Prime factors',
      engLeft: 'Exponent larger by 3',
      engRight: 'Exponent smaller by 3',
      angleUnit: 'Angle unit of a value',
      decimal: 'Change the form of the result',
      formulas: 'Formulas',
      enter: 'Confirm value',
      ok: 'Save formula',
      again: 'Start the formula again',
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
      root: 'a-th root',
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
      left: 'Hyperbolic functions, any base, whole numbers, rounding, ENG',
      right: 'Counting, random, divisors, inverse functions, degrees-minutes-seconds, base e and ' +
        '3',
      memory: 'Memory and variables',
      complex: 'Complex numbers, angle unit, base 2 and hex digits',
    },
    views: { close: 'Close' },
    settings: {
      reset: {
        title: 'Reset',
        defaults: 'Reset to defaults',
        defaultsHint:
          'Angle mode, number format, decimal places, complex numbers and language as at the ' +
          'first start. Saved data stays.',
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
      decimals: 'Decimal places',
      complexFormat: 'Complex numbers',
      language: 'Language',
      languageAuto: 'Automatic',
      values: {
        auto: 'Automatic',
        DEG: 'Degrees (DEG)',
        RAD: 'Radians (RAD)',
        GON: 'Gradians (GON)',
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
      hint: 'Type the values one by one and confirm each with “Enter”. ◂ goes back, AC stops.',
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
        cosineRule: 'Law of cosines',
        heron: 'Triangle from three sides (Heron)',
        toPolar: 'Rectangular → polar',
        toRect: 'Polar → rectangular',
        normal: 'Normal distribution',
        stadiaHeight: 'Stadia: height',
        stadiaDistance: 'Stadia: distance',
        drop: 'Fall with a starting speed (s, m)',
        centrifugal: 'Centrifugal force',
        elastic: 'Energy of a spring',
        pendulum: 'Simple pendulum',
        spring: 'Mass on a spring',
        doppler: 'Doppler effect',
        resistance: 'Resistance of a conductor',
        coulomb: 'Coulomb’s law',
        magneticForce: 'Force on a wire in a magnetic field',
        rcVoltage: 'RC circuit: voltage across R',
        gain: 'Voltage gain (dB)',
        impedanceSeries: 'Impedance of R, L, C in series',
        impedanceParallel: 'Impedance of R, L, C in parallel',
        resonance: 'LC circuit: natural frequency',
        bernoulli: 'Bernoulli’s equation',
        gasPressure: 'Ideal gas: pressure (mol, K, m³)',
        fahrenheit: 'Fahrenheit ⇄ Celsius',
        mile: 'Mile ⇄ kilometre',
        inch: 'Inch ⇄ centimetre',
        foot: 'Foot ⇄ metre',
        yard: 'Yard ⇄ metre',
        pound: 'Pound ⇄ kilogram',
        ounce: 'Ounce ⇄ gram',
        gallonUS: 'Gallon (US) ⇄ litre',
        mph: 'Miles per hour ⇄ km/h',
        psi: 'psi ⇄ bar',
        kcal: 'Kilocalorie ⇄ kilojoule',
        horsepower: 'Metric horsepower ⇄ kilowatt',
        kmh: 'km/h ⇄ m/s',
        kwh: 'Kilowatt hour ⇄ megajoule',
        kelvin: 'Celsius ⇄ kelvin',
        gallonUK: 'Gallon (UK) ⇄ litre',
        nauticalMile: 'Nautical mile ⇄ kilometre',
        knot: 'Knot ⇄ km/h',
        atm: 'Atmosphere ⇄ hectopascal',
        mmHg: 'mmHg ⇄ hectopascal',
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
          'P = 1000, p = 5 (without %), n = 2: A = 1000·1.05² = 1102.5.',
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
          'N₀ = 100, E = 100 (without %), n = 10: N = 100·2¹⁰ = 102400.',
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
        cosineRule: [
          'Finds side a of any triangle from the sides b and c and the angle α between them. The ' +
            'angle counts in the angle mode that is set.',
          'a = √(b² + c² − 2·b·c·cos α). For α = 90°, cos α is 0 and the Pythagorean theorem is ' +
            'left.',
          'b = 5, c = 8, α = 60° (DEG): a = √(25 + 64 − 40) = √49 = 7.',
        ],
        heron: [
          'Area A of a triangle of which only the three sides a, b and c are known.',
          'A = √(s·(s − a)·(s − b)·(s − c)) with half the perimeter s = (a + b + c) ÷ 2. If one ' +
            'side is longer than the other two together, there is no such triangle, and the ' +
            'result is an imaginary number.',
          'a = 3, b = 4, c = 5: s = 6, A = √(6·3·2·1) = √36 = 6.',
        ],
        toPolar: [
          'Converts a point (x; y) to polar coordinates: r is its distance from the origin, φ ' +
            'the angle from the x-axis, in the angle mode that is set.',
          'r = √(x² + y²), and φ is the angle of the complex number x + y·i (key arg). That way ' +
            'φ is right in all four quadrants, unlike arctan(y ÷ x).',
          'x = 3, y = 4 (DEG): r = 5 and φ ≈ 53.13°.',
        ],
        toRect: [
          'Converts polar coordinates to x and y: r is the distance from the origin, φ the angle ' +
            'from the x-axis, in the angle mode that is set.',
          'x = r·cos φ and y = r·sin φ.',
          'r = 10, φ = 60° (DEG): x = 5 and y ≈ 8.66.',
        ],
        normal: [
          'Standard normal distribution (mean 0, standard deviation 1). P is the share of all ' +
            'values below x, Q the share between 0 and x. For other normal distributions first ' +
            'calculate x = (value − mean) ÷ standard deviation.',
          'P = Φ(x) is the area under the bell curve left of x, Q = Φ(|x|) − ½. The share above ' +
            'x is 1 − P. It is calculated with a series, and far out with a continued fraction, ' +
            'right in all digits shown.',
          'x = 1: P ≈ 0.8413 and Q ≈ 0.3413. So about 84 % of all values lie below the mean + 1 ' +
            'standard deviation.',
        ],
        stadiaHeight: [
          'Surveying with a tacheometer and a levelling rod: difference in height h to the rod. ' +
            'l is the length on the rod between the stadia lines, α the vertical angle of the ' +
            'line of sight, K and C are the constants of the instrument (mostly K = 100 and C = ' +
            '0).',
          'h = ½·K·l·sin(2·α) + C·sin α. The angle counts in the angle mode that is set.',
          'K = 100, C = 0, l = 1.5 m, α = 30° (DEG): h = 75·sin 60° ≈ 64.95 m.',
        ],
        stadiaDistance: [
          'Surveying with a tacheometer and a levelling rod: horizontal distance d to the rod. l ' +
            'is the length on the rod between the stadia lines, α the vertical angle of the line ' +
            'of sight, K and C are the constants of the instrument (mostly K = 100 and C = 0).',
          'd = K·l·cos² α + C·cos α. With a level line of sight (α = 0) it is d = K·l + C.',
          'K = 100, C = 0, l = 1.5 m, α = 30° (DEG): d = 150·0.75 = 112.5 m.',
        ],
        drop: [
          'Thrown straight down without air resistance: distance d (in m) after the time t (in ' +
            's), if the body starts with the speed v₀ (in m/s).',
          'd = v₀·t + g·t² ÷ 2 with the acceleration of gravity g = 9.80665 m/s². With v₀ = 0 it ' +
            'is the free fall.',
          'v₀ = 5, t = 2: d = 10 + 9.80665·4 ÷ 2 ≈ 29.61 m.',
        ],
        centrifugal: [
          'Force F that keeps a body of mass m on a circle of radius r at the speed v. m in kg, ' +
            'v in m/s and r in m give F in newtons (N).',
          'F = m·v² ÷ r. Twice as fast means four times the force.',
          'A car with m = 1000 and v = 20 (72 km/h) in a bend with r = 50: F = 1000·400 ÷ 50 = ' +
            '8000 N.',
        ],
        elastic: [
          'Energy E stored in a spring that is stretched or compressed by the distance x. k is ' +
            'the spring constant in N/m; with x in m, E is in joules (J).',
          'E = k·x² ÷ 2 (Hooke’s law).',
          'k = 200, x = 0.1: E = 200·0.01 ÷ 2 = 1 J.',
        ],
        pendulum: [
          'Period T (in s) of a simple pendulum of length l (in m) for small swings. The mass ' +
            'does not matter.',
          'T = 2π·√(l ÷ g) with g = 9.80665 m/s².',
          'l = 1: T ≈ 2.006 s. A pendulum of 1 m takes about 2 seconds to swing there and back.',
        ],
        spring: [
          'Period T (in s) of a mass m (in kg) on a spring with the spring constant k (in N/m).',
          'T = 2π·√(m ÷ k). Four times the mass swings half as fast.',
          'm = 0.5, k = 200: T = 2π·√0.0025 = 2π·0.05 ≈ 0.314 s.',
        ],
        doppler: [
          'Frequency f that an observer hears when the source of the sound or the observer ' +
            'moves. f₀ is the frequency sent out, c the speed of sound (about 340 m/s in air), ' +
            'v₁ the speed of the source, v₂ that of the observer.',
          'f = f₀·(c − v₂) ÷ (c − v₁). Both speeds count as positive in the direction from the ' +
            'source to the observer: a source driving towards the observer has a positive v₁, an ' +
            'observer walking towards it a negative v₂.',
          'f₀ = 440, c = 340, v₁ = 20, v₂ = 0: f = 440·340 ÷ 320 = 467.5 Hz, the tone sounds ' +
            'higher.',
        ],
        resistance: [
          'Resistance R (in Ω) of a wire with the length l (in m), the cross-section A (in m²) ' +
            'and the resistivity ρ (in Ω·m) of its material.',
          'R = ρ·l ÷ A. With ρ in Ω·mm²/m and A in mm² the result is the same.',
          'Copper, ρ = 0.017 Ω·mm²/m, l = 100 m, A = 1.5 mm²: R = 0.017·100 ÷ 1.5 ≈ 1.13 Ω.',
        ],
        coulomb: [
          'Force F (in N) between two point charges Q₁ and Q₂ (in C) at the distance r (in m). A ' +
            'positive result means that they repel, a negative one that they attract.',
          'F = Q₁·Q₂ ÷ (4π·ε₀·r²) with the electric constant ε₀ ≈ 8.854·10⁻¹² F/m.',
          'Q₁ = 1·10⁻⁶, Q₂ = 2·10⁻⁶, r = 0.1: F ≈ 1.8 N.',
        ],
        magneticForce: [
          'Force F (in N) on a wire of length l (in m) that carries the current I (in A) in the ' +
            'magnetic field B (in T). α is the angle between wire and field, in the angle mode ' +
            'that is set.',
          'F = I·B·l·sin α. The force is largest when the wire lies across the field (α = 90°).',
          'I = 5, B = 0.2, l = 0.3, α = 30° (DEG): F = 5·0.2·0.3·0.5 = 0.15 N.',
        ],
        rcVoltage: [
          'A capacitor C (in F) is charged through a resistor R (in Ω) from the voltage V₀. V(t) ' +
            'is the voltage across the resistor after the time t (in s).',
          'V(t) = V₀·e^(−t ÷ (R·C)). After the time R·C it has dropped to about 37 %. The same ' +
            'formula gives the voltage of the capacitor while it discharges through R.',
          'V₀ = 12, R = 1000, C = 0.001, t = 1: R·C = 1 s, so V(t) = 12 ÷ e ≈ 4.41 V.',
        ],
        gain: [
          'Gain G of an amplifier in decibels (dB), from the input voltage V₁ and the output ' +
            'voltage V₂.',
          'G = 20·log(V₂ ÷ V₁) with the logarithm to base 10. Ten times the voltage is 20 dB, a ' +
            'loss gives negative values.',
          'V₁ = 1, V₂ = 100: G = 20·log 100 = 40 dB.',
        ],
        impedanceSeries: [
          'Impedance Z (in Ω) of a resistor R (Ω), a coil L (H) and a capacitor C (F) in series ' +
            'at the frequency f (Hz).',
          'Z = √(R² + (2π·f·L − 1 ÷ (2π·f·C))²). At the natural frequency coil and capacitor ' +
            'cancel, and Z = R is left.',
          'R = 100, f = 50, L = 0.5, C = 10·10⁻⁶: 2π·f·L ≈ 157.1 and 1 ÷ (2π·f·C) ≈ 318.3, so Z ' +
            '≈ 189.7 Ω.',
        ],
        impedanceParallel: [
          'Impedance Z (in Ω) of a resistor R (Ω), a coil L (H) and a capacitor C (F) in ' +
            'parallel at the frequency f (Hz).',
          'Z = 1 ÷ √((1 ÷ R)² + (2π·f·C − 1 ÷ (2π·f·L))²). At the natural frequency Z is largest ' +
            'and equal to R.',
          'R = 100, f = 50, L = 0.5, C = 10·10⁻⁶: Z ≈ 95.17 Ω.',
        ],
        resonance: [
          'Natural frequency f (in Hz) of a circuit of a coil L (in H) and a capacitor C (in F).',
          'f = 1 ÷ (2π·√(L·C)) (Thomson’s formula).',
          'L = 0.1, C = 10·10⁻⁶: f ≈ 159.2 Hz.',
        ],
        bernoulli: [
          'Energy C per kilogram of a flowing liquid (in J/kg). Along a streamline it stays the ' +
            'same if no friction slows the flow. v is the speed (m/s), p the pressure (Pa), ρ ' +
            'the density (kg/m³) and h the height (m).',
          'C = v² ÷ 2 + p ÷ ρ + g·h with g = 9.80665 m/s². Calculate C at two places: if the ' +
            'values are equal, pressure, speed and height fit together.',
          'Water: v = 2, p = 100000, ρ = 1000, h = 5: C = 2 + 100 + 49.03 ≈ 151.03 J/kg.',
        ],
        gasPressure: [
          'Pressure p (in Pa) of an ideal gas with the amount n (mol), the temperature T (K) and ' +
            'the volume V (m³). T = °C + 273.15; 1 l = 0.001 m³.',
          'p = n·R·T ÷ V with the gas constant R = 8.314 J/(mol·K).',
          '2 mol at 300 K in 50 l (V = 0.05): p = 2·8.314·300 ÷ 0.05 ≈ 99774 Pa, about 1 bar.',
        ],
        fahrenheit: [
          'Converts temperatures between degrees Fahrenheit (°F), as used in the USA, and ' +
            'degrees Celsius (°C). You type one number x and get both directions.',
          '°C = (x − 32)·5⁄9 reads x as °F, °F = x·9⁄5 + 32 reads x as °C. Water freezes at 0 °C ' +
            '= 32 °F and boils at 100 °C = 212 °F.',
          'x = 50: 50 °F are 10 °C, and 50 °C are 122 °F.',
        ],
        mile: [
          'Converts miles (mi) into kilometres and kilometres into miles. This is the statute ' +
            'mile of the USA and the United Kingdom.',
          '1 mi = 1.609344 km, exactly, by definition. km = x·1.609344 reads x as miles, mi = x ' +
            '÷ 1.609344 reads x as kilometres.',
          'x = 5: 5 mi are 8.04672 km, and 5 km are about 3.107 mi.',
        ],
        inch: [
          'Converts inches (in) into centimetres and back. Screens and bicycle tyres, for ' +
            'example, are measured in inches.',
          '1 in = 2.54 cm, exactly, by definition. cm = x·2.54 reads x as inches, in = x ÷ 2.54 ' +
            'reads x as centimetres.',
          'x = 10: 10 in are 25.4 cm, and 10 cm are about 3.937 in.',
        ],
        foot: [
          'Converts feet (ft) into metres and back. A foot has 12 inches. In the USA body ' +
            'heights are given in feet, and in aviation the flight altitudes.',
          '1 ft = 0.3048 m, exactly, by definition. m = x·0.3048 reads x as feet, ft = x ÷ ' +
            '0.3048 reads x as metres.',
          'x = 6: 6 ft are 1.8288 m, and 6 m are about 19.69 ft.',
        ],
        yard: [
          'Converts yards (yd) into metres and back. A yard has 3 feet. Yards are used in ' +
            'American football and golf, for example.',
          '1 yd = 0.9144 m, exactly, by definition. m = x·0.9144 reads x as yards, yd = x ÷ ' +
            '0.9144 reads x as metres.',
          'x = 100: 100 yd are 91.44 m, and 100 m are about 109.36 yd.',
        ],
        pound: [
          'Converts pounds (lb) into kilograms and back. This is the pound of the USA and the ' +
            'United Kingdom, with 16 ounces.',
          '1 lb = 0.45359237 kg, exactly, by definition. kg = x·0.45359237 reads x as pounds, lb ' +
            '= x ÷ 0.45359237 reads x as kilograms.',
          'x = 150: 150 lb are about 68.04 kg, and 150 kg are about 330.69 lb.',
        ],
        ounce: [
          'Converts ounces (oz) into grams and back. 16 ounces are one pound. Gold and silver ' +
            'use another ounce, the troy ounce of about 31.1 g.',
          '1 oz = 28.349523125 g, exactly, by definition. g = x·28.349523125 reads x as ounces, ' +
            'oz = x ÷ 28.349523125 reads x as grams.',
          'x = 8: 8 oz are about 226.8 g, and 8 g are about 0.2822 oz.',
        ],
        gallonUS: [
          'Converts US gallons (US gal) into litres and back. Petrol is sold by the gallon in ' +
            'the USA. The UK gallon is larger and has an entry of its own.',
          '1 US gal = 3.785411784 L, exactly, by definition (231 cubic inches). L = ' +
            'x·3.785411784 reads x as gallons, US gal = x ÷ 3.785411784 reads x as litres.',
          'x = 10: 10 US gal are about 37.85 L, and 10 L are about 2.642 US gal.',
        ],
        mph: [
          'Converts miles per hour (mph) into kilometres per hour and back. Speed limits in the ' +
            'USA and the United Kingdom are given in mph.',
          '1 mph = 1.609344 km/h, exactly, by definition. km/h = x·1.609344 reads x as mph, mph ' +
            '= x ÷ 1.609344 reads x as km/h.',
          'x = 60: 60 mph are about 96.56 km/h, and 60 km/h are about 37.28 mph.',
        ],
        psi: [
          'Converts pressure from psi (pounds per square inch) into bar and back. Tyre pressure ' +
            'is given in psi in the USA.',
          '1 psi ≈ 0.0689476 bar. It is the weight of one pound on one square inch; the ' +
            'calculator uses the exact value. The result bar reads x as psi, the result psi ' +
            'reads x as bar.',
          'x = 30: 30 psi are about 2.068 bar, and 30 bar are about 435.1 psi.',
        ],
        kcal: [
          'Converts kilocalories (kcal) into kilojoules and back, for example for the energy of ' +
            'food. In everyday speech kilocalories are often just called “calories”.',
          '1 kcal = 4.184 kJ. This is the calorie of chemistry and nutrition; engineering also ' +
            'knows one of 4.1868 kJ. kJ = x·4.184 reads x as kcal, kcal = x ÷ 4.184 reads x as ' +
            'kJ.',
          'x = 500: 500 kcal are 2092 kJ, and 500 kJ are about 119.5 kcal.',
        ],
        horsepower: [
          'Converts metric horsepower (PS) into kilowatts and back, as used for car engines. The ' +
            'horsepower of the USA (hp) is a little larger: 1 hp ≈ 0.7457 kW.',
          '1 PS = 0.73549875 kW, exactly, by definition: lifting 75 kg by one metre in one ' +
            'second. kW = x·0.73549875 reads x as PS, PS = x ÷ 0.73549875 reads x as kW.',
          'x = 100: 100 PS are about 73.55 kW, and 100 kW are about 135.96 PS.',
        ],
        kmh: [
          'Converts kilometres per hour into metres per second and back. Physics calculates in ' +
            'm/s.',
          '1 m/s = 3.6 km/h, because an hour has 3600 s and a kilometre 1000 m. m/s = x ÷ 3.6 ' +
            'reads x as km/h, km/h = x·3.6 reads x as m/s.',
          'x = 72: 72 km/h are 20 m/s, and 72 m/s are 259.2 km/h.',
        ],
        kwh: [
          'Converts kilowatt hours (kWh), the unit on the electricity bill, into megajoules and ' +
            'back.',
          '1 kWh = 3.6 MJ: 1000 W for one hour are 1000 W·3600 s. MJ = x·3.6 reads x as kWh, kWh ' +
            '= x ÷ 3.6 reads x as MJ.',
          'x = 10: 10 kWh are 36 MJ, and 10 MJ are about 2.778 kWh.',
        ],
        kelvin: [
          'Converts degrees Celsius into kelvin (K) and back. Kelvin counts from absolute zero ' +
            'and is used in physics and chemistry, for example for the ideal gas.',
          'K = x + 273.15 reads x as °C, °C = x − 273.15 reads x as kelvin. The steps have the ' +
            'same size: a difference of 1 K is a difference of 1 °C.',
          'x = 20: 20 °C are 293.15 K, and 20 K are −253.15 °C.',
        ],
        gallonUK: [
          'Converts UK gallons (UK gal), also called imperial gallons, into litres and back. The ' +
            'UK gallon is about a fifth larger than the US gallon.',
          '1 UK gal = 4.54609 L, exactly, by definition. L = x·4.54609 reads x as gallons, UK ' +
            'gal = x ÷ 4.54609 reads x as litres.',
          'x = 10: 10 UK gal are 45.4609 L, and 10 L are about 2.2 UK gal.',
        ],
        nauticalMile: [
          'Converts nautical miles (NM) into kilometres and back. Nautical miles are used at sea ' +
            'and in aviation. One nautical mile is about one minute of arc on the globe.',
          '1 NM = 1.852 km, exactly, by definition. km = x·1.852 reads x as nautical miles, NM = ' +
            'x ÷ 1.852 reads x as kilometres.',
          'x = 10: 10 NM are 18.52 km, and 10 km are about 5.4 NM.',
        ],
        knot: [
          'Converts knots (kn) into kilometres per hour and back. A knot is one nautical mile ' +
            'per hour: the speed of ships, aircraft and wind.',
          '1 kn = 1.852 km/h, exactly, by definition. km/h = x·1.852 reads x as knots, kn = x ÷ ' +
            '1.852 reads x as km/h.',
          'x = 20: 20 kn are 37.04 km/h, and 20 km/h are about 10.8 kn.',
        ],
        atm: [
          'Converts the standard atmosphere (atm), the mean air pressure at sea level, into ' +
            'hectopascals and back. 1 hPa is 1 mbar.',
          '1 atm = 1013.25 hPa = 101325 Pa, exactly, by definition. hPa = x·1013.25 reads x as ' +
            'atm, atm = x ÷ 1013.25 reads x as hPa.',
          'x = 2: 2 atm are 2026.5 hPa, and 2 hPa are about 0.001974 atm.',
        ],
        mmHg: [
          'Converts millimetres of mercury (mmHg), the unit of blood pressure, into hectopascals ' +
            'and back. 760 mmHg are almost exactly one atmosphere.',
          '1 mmHg ≈ 1.33322 hPa; the calculator uses the exact value 1.33322387415. The result ' +
            'hPa reads x as mmHg, the result mmHg reads x as hPa.',
          'x = 120: 120 mmHg are about 159.99 hPa, and 120 hPa are about 90.01 mmHg.',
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
        voltage0: 'V₀',
        voltageT: 'V(t)',
        voltageIn: 'V₁',
        voltageOut: 'V₂',
        springConstant: 'k',
        liter: 'L',
        nauticalMile: 'NM',
        metricHorsepower: 'PS',
      },
      tabs: {
        math: 'Maths', physics: 'Physics', chemistry: 'Chem', biology: 'Bio', units: 'Units',
        own: 'Own',
      },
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
          'First the value, then the key',
          'Functions such as √, sin or log work on the value left of the cursor: type 9 and then ' +
            '√, and √(9) appears with its result 3 at once. Without a value there, the key does ' +
            'nothing.',
          'To put a whole calculation into a function, set it in brackets: (2 + 3) and then √ ' +
            'give √(2+3). A sign always belongs to its number: 5, ± and √ give √(−5), and 2, ± ' +
            'and x² give (−2)², that is 4. For −(2²) you need brackets.',
          'After =, these keys go on with the result too.',
        ],
        [
          'Correcting',
          'DEL deletes left of the cursor, AC the whole input. Move the cursor with ◂ and ▸, or ' +
            'tap the input.',
        ],
        [
          'Moving the middle rows',
          'The three rows in the middle can be exchanged: swipe with your finger, or drag with ' +
            'the mouse. The top row stays.',
          'Swipe right: Int, mod, rnd, p·q and the keys for ENG, below them sinh, cosh, tanh and ' +
            'the keys with your own base a (ₐ√x, aˣ, ₐlog x).',
          'Swipe left: n!, nCr, nPr, rand, gcd, lcm, below them arcsin, arccos, arctan, °′″ and ' +
            '₃√, x³, ln, eˣ.',
          'Swipe down: the memory M, the variables and arsinh, arcosh, artanh.',
          'Swipe up: complex numbers, DRG, ₂log x, 2ˣ and the hex digits A–F.',
          'After a key, the start page comes back by itself. Only with °′″, DRG, the keys for ' +
            'ENG and the hex digits the page stays.',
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
          'For a mixed number press a/b twice: 2 a/b 1 a/b 3 is 2 1⁄3.',
          'The result is a fraction, and a mixed number if you typed one. ½⇄0.5 goes on through ' +
            'mixed number, fraction and decimal number. With roots, sin or π the result becomes ' +
            'a decimal number.',
        ],
        [
          'Powers, roots, logarithms',
          'x² and x³ raise the number before them to 2 or 3, √ and ₃√ take its root. For aˣ the ' +
            'number before it is the exponent x, and the key asks with "a =" for the base: 10, ' +
            'aˣ, 2 and "Enter" give 2^10, that is 1024. ₐ√x asks in the same way which root you ' +
            'want: 8, ₐ√x, 3 and "Enter" give ₃√8, that is 2.',
          'log asks "10 to what?", ln "e to what?" and ₂log x "2 to what?", always for the ' +
            'number before them. With ₐlog x you choose the base yourself, and the key asks for ' +
            'it: 81, ₐlog x, 3 and "Enter" give ₃log81, that is 4, because 3⁴ = 81.',
        ],
        [
          'Trigonometry',
          'At the top you see whether DEG (degrees, a circle has 360°), RAD (radians, a circle ' +
            'has 2π) or GON (gradians, a circle has 400) is used; the key goes on to the next ' +
            'one. School usually uses DEG.',
          'sin, cos and tan give the ratio of two sides of a right triangle for an angle: type ' +
            'the angle first, then the key, so 30 and sin give sin(30) = 0.5. arcsin, arccos and ' +
            'arctan find the angle back. Hold a key to see the drawing.',
          'The key DRG (swipe up) writes deg, rad or gon behind a single value: sin(30 deg) is ' +
            '0.5 in every angle mode.',
        ],
        [
          'Degrees, minutes, seconds',
          'The key °′″ (swipe left) writes °, ′ and ″ in turn, for example 2°30′15″. Pressed ' +
            'again at once, it changes the mark: 30° becomes 30′ and then 30″.',
          'It also calculates times: 1°45′ + 50′ is 2°35′0″, that is 2 hours 35 minutes. After = ' +
            'the key shows a result in this form, and ½⇄0.5 as a decimal number again.',
          'The marks only write a number: 2°30′ is 2.5. The angle mode stays as it is.',
        ],
        [
          'Factorial and counting',
          'n! = 1×2×…×n. nCr counts choices where the order does not matter, as in a lottery: 49 ' +
            'nCr 6 = 13983816. nPr counts choices where the order matters.',
        ],
        [
          'Whole numbers, rounding, random',
          'Int takes the part before the decimal point. mod gives the remainder of a division: 7 ' +
            'mod 3 is 1. gcd and lcm stand between their two numbers like mod: 12 gcd 18 is 6, 4 ' +
            'lcm 6 is 12.',
          'p·q splits a whole result into prime factors: 360 = 2³×3²×5. Pressed again, the ' +
            'number is back.',
          'rnd rounds all that stands before it to the number of places behind it: 1 ÷ 3 rnd 2 ' +
            'is 0.33. Under ⚙ you can also set "Decimal places": then only the display rounds, ' +
            'the calculation stays exact, and the key NORM shows the number of places.',
          'rand gives a random number from 0 to 0.999. A die is Int(rand×6)+1.',
        ],
        [
          'Memory and variables',
          'Swipe the middle rows down. MS puts the result into the memory M, M+ adds to it, M− ' +
            'subtracts, MR puts M into the input, MC clears M.',
          'STO and then A, B, C, D, X or Y stores into a variable. The values are shown on the ' +
            'keys. The delete key "A–Y" empties all variables.',
          'If a calculation is still in the input, MS, M+, M− and STO calculate it first, like =.',
        ],
        [
          'History',
          'The key "History" at the top shows your last calculations. Tap one to get it back ' +
            'into the input.',
          'A small DEG, RAD or GON marks a calculation with angles that was made in another ' +
            'angle mode than the one set now.',
        ],
        [
          'Complex numbers',
          'i is the number with i² = −1. With it √(−4) has a result: 2i. Swipe up for the keys.',
          'The key at the top (a+bi or r∠φ) chooses whether you see the real and the imaginary ' +
            'part, or length and angle. Real numbers stay as they are.',
          'When you type 3 + 4i, the calculator puts the number into brackets at the i: the real ' +
            'and the imaginary part belong together, and what follows works on the whole number. ' +
            'So 3 + 4i and then |z| give the length 5.',
        ],
        [
          'Constants',
          '"cons" shows important values such as the speed of light c. Tap one to insert it, the ' +
            'ones used last are on top. Hold a constant to see its value and unit.',
        ],
        [
          'Formulas',
          'The key "Formulas" below "Help" shows formulas in tabs: Maths, Physics, Chem, Bio, ' +
            'Units (conversions) and your own. Choose one and the calculator asks for the values ' +
            'one by one. Type each and press "Enter". A value may also be a calculation.',
          'The ? behind a formula shows what it is for, how it is calculated and an example.',
          '◂ goes back one value, AC leaves the formula. After the last value you see the ' +
            'result, with the pq formula both solutions. Ans is then the first one. An operator ' +
            'then goes on with Ans, a digit or "Enter" starts the formula again.',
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
          'In the format ENG, ◂ENG and ENG▸ (swipe right) move the decimal point of the result ' +
            'by three places.',
        ],
        [
          'Hexadecimal numbers',
          'In the format HEX you calculate in base 16, with the digits 0–9 and A–F (A = 10, F = ' +
            '15). A to F are on the page you get by swiping up, on a computer type a to f.',
          'HEX shows whole numbers only. Every hex number has a grey 0x, a number without it is ' +
            'decimal. A typed number keeps its base when the format changes.',
        ],
        [
          'Explanations for the keys',
          'Hold a key: you see what it does, with an example. The key does not act then.',
          'The digits and operators of the lower block have no explanation: they type also when ' +
            'pressed long.',
        ],
        [
          'Keyboard',
          'On a computer you can also type: digits, + − * / (also x for ×), ^ and brackets, p ' +
            'for π, ° like the key °′″, \' and " for ′ and ″, Enter for =, Esc for AC.',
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
        Z0: ['Characteristic impedance of vacuum', 'Impedance'],
        ke: ['Coulomb constant', 'Coulomb'],
        k: ['Boltzmann constant', 'Boltzm.'],
        sigma: ['Stefan–Boltzmann constant', 'Stefan-B.'],
        c1: ['First radiation constant', 'Radiat. 1'],
        c2: ['Second radiation constant', 'Radiat. 2'],
        alpha: ['Fine-structure constant', 'Fine str.'],
        a0: ['Bohr radius', 'Bohr'],
        re: ['Classical electron radius', 'Radius e'],
        lamC: ['Compton wavelength of the electron', 'Compton'],
        lamCp: ['Compton wavelength of the proton', 'Compt. p'],
        lamCn: ['Compton wavelength of the neutron', 'Compt. n'],
        Rinf: ['Rydberg constant', 'Rydberg'],
        muB: ['Bohr magneton', 'Magneton'],
        muN: ['Nuclear magneton', 'Nuclear'],
        mue: ['Electron magnetic moment', 'Moment e'],
        mumu: ['Muon magnetic moment', 'Moment μ'],
        mup: ['Proton magnetic moment', 'Moment p'],
        mun: ['Neutron magnetic moment', 'Moment n'],
        gamp: ['Proton gyromagnetic ratio', 'Gyromag.'],
        Phi0: ['Magnetic flux quantum', 'Flux q.'],
        G0: ['Conductance quantum', 'Conduct.'],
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
        Z0: 'Ratio of the electric to the magnetic field of a light wave in a vacuum: μ₀ × c.',
        ke: 'Force between two charges (Coulomb\'s law): F = k_e q₁ q₂ ÷ r².',
        k: 'Links temperature and energy: particles have about the energy k_B × T.',
        sigma: 'A hot black body radiates the power σ A T⁴ (A: area, T: temperature).',
        c1: 'Part of Planck’s law for the radiation of hot bodies: 2π h c².',
        c2: 'Stands in the exponent of Planck’s law of radiation: h c ÷ k_B.',
        alpha: 'Strength of the electromagnetic force, a pure number ≈ 1/137.',
        a0: 'Typical distance of the electron from the nucleus in a hydrogen atom.',
        re: 'The size an electron would have if all its mass came from its electric field.',
        lamC: 'Wavelength of a light particle with as much energy as an electron at rest: h ÷ ' +
          '(m_e c).',
        lamCp: 'Wavelength of a light particle with the rest energy of a proton: h ÷ (m_p c).',
        lamCn: 'Wavelength of a light particle with the rest energy of a neutron: h ÷ (m_n c).',
        Rinf: 'Decides which colours (wavelengths) hydrogen gives off.',
        muB: 'Natural unit for the magnetism of an electron.',
        muN: 'Natural unit for the magnetism of atomic nuclei.',
        mue: 'Strength of the tiny magnet that an electron is. The minus says: it points against ' +
          'the spin.',
        mumu: 'Magnetic moment of the muon, about 207 times smaller than that of the electron.',
        mup: 'Strength of the magnet that a proton is. Magnetic resonance imaging relies on it.',
        mun: 'The uncharged neutron is a small magnet too, because it is made of charged quarks.',
        gamp: 'How fast protons precess in a magnetic field B: angular frequency = γ_p × B. The ' +
          'basis of magnetic resonance imaging.',
        Phi0: 'Smallest magnetic flux through a superconducting ring: h ÷ 2e.',
        G0: 'Conductance of the thinnest possible wire, a single quantum channel: 2e² ÷ h.',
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
      valueFirst: 'Type the value first, then the key. Without a value before it, it does ' +
        'nothing.',
      // The sides of the right triangle.
      triangle: { opposite: 'opposite', adjacent: 'adjacent',
        hypotenuse: 'hypotenuse' },
      // By the id of a key; "variable" and "hex" stand for all of them. The keys of the
      // number block have none: holding them types.
      keys: {
        constants: 'Constants of nature and other fixed values, sorted by field. Tap one to ' +
          'insert it.',
        angle: 'How angles are measured. DEG: degrees, a full turn is 360°. RAD: radians, a full ' +
          'turn is 2π. GON: gradians (gon), a full turn is 400.',
        format: 'How results are written: normal, scientific (SCI: one digit before the point × ' +
          '10ⁿ) or engineering (ENG: n in steps of three). HEX shows and reads whole ' +
          'numbers in base 16; A to F are on the page from below.',
        complexFormat: 'How complex results appear: as a+bi or as length and angle r∠φ. Real ' +
          'numbers stay as they are.',
        history: 'Shows your last calculations. Tap one to get it back into the input.',
        guide: 'Help, about the app, settings and installing.',
        reciprocal: '1 divided by the number before it. 4 becomes a quarter.',
        fraction: 'Fraction bar: numerator, then a/b, then denominator. It binds stronger than ' +
          '× and ÷. Twice gives a mixed number: 2 a/b 1 a/b 3 is 2 1⁄3. With roots, sin and the ' +
          'like the result is a decimal number.',
        random: 'A random number from 0 to 0.999. The preview already shows it, = takes exactly ' +
          'this one, another = rolls again. A die: Int(rand×6)+1.',
        gcd: 'Greatest common divisor of two whole numbers: the largest number that divides ' +
          'both. The key stands between the two numbers.',
        lcm: 'Least common multiple of two whole numbers: the smallest number that both divide. ' +
          'The key stands between the two numbers.',
        int: 'The part before the decimal point: 2.7 gives 2, −2.7 gives −2.',
        remainder: 'What is left after dividing: 7 mod 3 is 1, because 7 = 2×3 + 1. The key ' +
          'stands between the two numbers.',
        round: 'Rounds all that stands before it to as many decimal places as stand after it. ' +
          'From 5 on it rounds up. You go on calculating with the rounded result.',
        factors: 'Shows a whole result as a product of primes, and as a number again when ' +
          'pressed once more: 360 = 2³×3²×5. For whole numbers from 2 to 10¹².',
        engLeft: 'In the format ENG only: the decimal point of the result moves three places to ' +
          'the left and the exponent grows by 3. 12.3×10³ becomes 0.0123×10⁶.',
        engRight: 'In the format ENG only: the decimal point of the result moves three places to ' +
          'the right and the exponent shrinks by 3. 12.3×10³ becomes 12300.',
        angleUnit: 'Says for a single value in which unit the angle is meant, whatever the angle ' +
          'mode is: deg (degrees), rad (radians) or gon. Pressed again, it changes the unit.',
        sexagesimal: 'Numbers in degrees (or hours), minutes and seconds: 2°30′ is 2.5. The key ' +
          'writes °, ′ and ″ in turn; pressed again at once, it changes the mark. After = it ' +
          'shows the result this way. The angle mode stays as it is.',
        decimal: 'Shows the result in its next form: fraction, mixed number, decimal number, and ' +
          'after °′″ also degrees with minutes and seconds. After the next input the first ' +
          'form is back.',
        hex: 'The digits A to F (10 to 15) of the number format HEX. Outside of HEX they are ' +
          'locked, as are the comma and EXP in HEX.',
        formulas: 'Formulas of maths, physics, chemistry and biology, unit conversions, and your ' +
          'own: choose one, type the values one by one and confirm each with “Enter”. ◂ goes ' +
          'back, AC stops. Ans is then the first result.',
        factorial: 'n! = 1×2×…×n, the number of orders of n things. For whole numbers from 0.',
        combinations: 'In how many ways you can choose r of n things when the order does not ' +
          'matter, as in a lottery. Type n nCr r.',
        permutations: 'In how many ways you can choose r of n things when the order matters, ' +
          'like gold, silver, bronze. Type n nPr r.',
        e: 'Euler\'s number e ≈ 2.718, the base of ln and eˣ, important for growth and decay.',
        sin: 'The sine tells how long the opposite side is compared with the hypotenuse. An ' +
          'angle α gives a number from −1 to 1.',
        cos: 'The cosine tells how long the adjacent side is compared with the hypotenuse. An ' +
          'angle α gives a number from −1 to 1.',
        tan: 'The tangent tells how steep it is: opposite over adjacent, also ' +
          'sin\u00a0÷\u00a0cos. 45° is a 100% slope.',
        percent: 'Divides by 100. After + or − it is the share of the number before, handy for ' +
          'extra charges and discounts: 200−10% is 180. With × or ÷ beside it, it only divides ' +
          'by 100: 200−10%×2 is 199.8.',
        pi: 'Pi ≈ 3.14159: the circumference of a circle divided by its diameter.',
        ans: 'The last result (answer). After =, + − × ÷ and the function keys go on with it.',
        sqrt: 'Which number times itself gives this value? Of a negative number it is imaginary: ' +
          '√(−4) = 2i.',
        square: 'The number before it times itself, like the area of a square.',
        log: '"10 to what gives x?" log(x) = y means 10ʸ = x.',
        exp10: '10 to the power of x, the inverse of log. Handy for very large and very small ' +
          'numbers.',
        open: 'Brackets are calculated first. Each level has its own colour. At the end ")" may ' +
          'be left out.',
        close: 'Closes the last open bracket. Brackets that belong together share a colour. A ' +
          'function key after it works on the whole bracket.',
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
        root: 'Which number to the power of a gives x? Type x first, then the key: it asks for ' +
          'a, and "Enter" confirms.',
        power: 'Type x first, then the key: it asks for a, and "Enter" confirms. 2⁴ means ' +
          '2×2×2×2.',
        logBase: '"a to what gives x?" You choose the base a. Type x first, then the key: it ' +
          'asks for a, and "Enter" confirms.',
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
        i: 'The imaginary unit with i²\u00a0=\u00a0−1. With it even √(−1) has a solution. A ' +
          'number such as 3+4i gets brackets when you type i, so that it stays together.',
        polar: 'Polar form r∠φ: a complex number from length r and angle φ. ∠ binds stronger ' +
          'than × and ÷.',
        log2: '"2 to what gives x?" Useful for bits: 8 choices need 3 bits.',
        exp2: '2 to the power of x, the inverse of ₂log x. Each step doubles the value.',
        cursorLeft: 'Moves the cursor left. You can also tap a place in the input.',
        cursorRight: 'Moves the cursor right. You can also tap a place in the input.',
        constantsClose: 'Closes the constants without inserting one.',
        viewClose: 'Closes this view and shows the keys again.',
        tabManual: 'How the calculator works, step by step.',
        tabInfo: 'About Geckulator: web address and licence.',
        tabSettings: 'Angles, number format, decimal places, complex numbers and language.',
        tabInstall: 'So that Geckulator starts like an app, also without internet.',
        tabMath: 'Maths formulas: equations, triangles, areas, solids, polar coordinates, ' +
          'interest, the rule of three, the normal distribution and surveying.',
        tabPhysics: 'Physics formulas: motion, force, energy, oscillations, electricity, ' +
          'alternating current, flow and density.',
        tabChemistry: 'Chemistry formulas: amount of substance, weighing out, dilution, gases ' +
          'and pH.',
        tabBiology: 'Biology and lab formulas: PCR, DNA, growth and genetics.',
        tabUnits: 'Unit conversions: temperature, length, mass, volume, speed, energy, pressure ' +
          'and power. You type one number, and each formula shows both directions. Everyday ' +
          'units and those of the USA come first.',
        tabOwn: 'Your own formulas, the one used last first. Here you make new ones.',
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
    legal: {
      title: 'Legal',
      notice: 'Legal notice',
      privacy: 'Privacy',
      language: 'Both pages are in German, with a short summary in English.',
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
      divisionByZero: 'Division by 0',
      undefinedResult: 'Undefined',
      tooLarge: 'Result is too large',
      numberTooLarge: 'Number is too large',
      hexInteger: 'HEX only for whole numbers',
      hexRange: 'Too large for HEX',
      noVariable: 'A formula needs a variable: A–D, X, Y',
      tooLong: 'Input is too long',
      emptyVariable: 'Empty variable: {detail}',
      factorial: 'n! only for whole numbers from 0',
      combinatorics: 'nCr/nPr: only whole numbers with 0 ≤ r ≤ n ≤ 10¹⁵',
      angle: 'The angle must be real',
      tangentPole: 'tan is not defined here',
      realNumber: 'Only for real numbers',
      wholeNumber: 'Only for whole numbers',
      roundPlaces: 'rnd: a whole number from −12 to 12',
      noFactors: 'Prime factors only for whole numbers from 2 to 10¹²',
      notAllowed: 'Not allowed',
      internal: 'Calculation error',
    },
  };

  const spanish = {
    name: 'Español',
    htmlLang: 'es',
    appTitle: 'Geckulator - La calculadora con el geco',
    decimalMark: ',',
    keyLabels: {
      history: 'Historial',
      guide: 'Ayuda',
      conj: 'conj',
      decimal: '½⇄0,5',
      formulas: 'Fórmulas',
      enter: 'Intro',
      ok: 'OK',
      gcd: 'mcd',
      lcm: 'mcm',
    },
    unitNames: { 'gcd': 'mcd', 'lcm': 'mcm' },
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Constantes',
      history: 'Historial',
      guide: 'Ayuda',
      angle: 'Cambiar el modo de ángulo: DEG, RAD o GON',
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
      power: 'a elevado a x',
      sqrt: 'Raíz cuadrada',
      square: 'Al cuadrado',
      percent: 'Por ciento',
      open: 'Abrir paréntesis',
      close: 'Cerrar paréntesis',
      fraction: 'Raya de fracción',
      sexagesimal: 'Grados, minutos, segundos',
      random: 'Número aleatorio',
      gcd: 'Máximo común divisor',
      lcm: 'Mínimo común múltiplo',
      int: 'Parte entera',
      remainder: 'Resto de una división',
      round: 'Redondear',
      factors: 'Factores primos',
      engLeft: 'Exponente 3 mayor',
      engRight: 'Exponente 3 menor',
      angleUnit: 'Unidad de ángulo de un valor',
      decimal: 'Cambiar la forma del resultado',
      formulas: 'Fórmulas',
      enter: 'Confirmar valor',
      ok: 'Guardar fórmula',
      again: 'Empezar la fórmula de nuevo',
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
      root: 'Raíz de índice a',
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
      left: 'Funciones hiperbólicas, base libre, enteros, redondeo, ENG',
      right: 'Conteo, azar, divisores, funciones inversas, grados-minutos-segundos, base e y 3',
      memory: 'Memoria y variables',
      complex: 'Números complejos, unidad de ángulo, base 2 y cifras hex',
    },
    views: { close: 'Cerrar' },
    settings: {
      reset: {
        title: 'Restablecer',
        defaults: 'Volver a los valores iniciales',
        defaultsHint:
          'Modo de ángulo, formato de número, decimales, números complejos e idioma como al ' +
          'principio. Lo guardado se queda.',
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
      decimals: 'Decimales',
      complexFormat: 'Números complejos',
      language: 'Idioma',
      languageAuto: 'Automático',
      values: {
        auto: 'Automático',
        DEG: 'Grados (DEG)',
        RAD: 'Radianes (RAD)',
        GON: 'Gradianes (GON)',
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
      hint: 'Escribe los valores uno a uno y confirma cada uno con «Intro». ◂ vuelve atrás, AC ' +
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
        cosineRule: 'Teorema del coseno',
        heron: 'Triángulo con tres lados (Herón)',
        toPolar: 'Rectangulares → polares',
        toRect: 'Polares → rectangulares',
        normal: 'Distribución normal',
        stadiaHeight: 'Taquimetría: desnivel',
        stadiaDistance: 'Taquimetría: distancia',
        drop: 'Caída con velocidad inicial (s, m)',
        centrifugal: 'Fuerza centrífuga',
        elastic: 'Energía de un muelle',
        pendulum: 'Péndulo simple',
        spring: 'Masa en un muelle',
        doppler: 'Efecto Doppler',
        resistance: 'Resistencia de un conductor',
        coulomb: 'Ley de Coulomb',
        magneticForce: 'Fuerza sobre un conductor en un campo magnético',
        rcVoltage: 'Circuito RC: tensión en R',
        gain: 'Ganancia de tensión (dB)',
        impedanceSeries: 'Impedancia de R, L, C en serie',
        impedanceParallel: 'Impedancia de R, L, C en paralelo',
        resonance: 'Circuito LC: frecuencia propia',
        bernoulli: 'Ecuación de Bernoulli',
        gasPressure: 'Gas ideal: presión (mol, K, m³)',
        fahrenheit: 'Fahrenheit ⇄ Celsius',
        mile: 'Milla ⇄ kilómetro',
        inch: 'Pulgada ⇄ centímetro',
        foot: 'Pie ⇄ metro',
        yard: 'Yarda ⇄ metro',
        pound: 'Libra ⇄ kilogramo',
        ounce: 'Onza ⇄ gramo',
        gallonUS: 'Galón (EE. UU.) ⇄ litro',
        mph: 'Millas por hora ⇄ km/h',
        psi: 'psi ⇄ bar',
        kcal: 'Kilocaloría ⇄ kilojulio',
        horsepower: 'Caballo de vapor ⇄ kilovatio',
        kmh: 'km/h ⇄ m/s',
        kwh: 'Kilovatio hora ⇄ megajulio',
        kelvin: 'Celsius ⇄ kelvin',
        gallonUK: 'Galón (R. U.) ⇄ litro',
        nauticalMile: 'Milla náutica ⇄ kilómetro',
        knot: 'Nudo ⇄ km/h',
        atm: 'Atmósfera ⇄ hectopascal',
        mmHg: 'mmHg ⇄ hectopascal',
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
          'C₀ = 1000, p = 5 (sin %), n = 2: Cₙ = 1000·1,05² = 1102,5.',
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
          'N₀ = 100, E = 100 (sin %), n = 10: N = 100·2¹⁰ = 102400.',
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
        cosineRule: [
          'Calcula el lado a de un triángulo cualquiera a partir de los lados b y c y del ángulo ' +
            'α que forman. El ángulo va en el modo de ángulo elegido.',
          'a = √(b² + c² − 2·b·c·cos α). Con α = 90°, cos α es 0 y queda el teorema de Pitágoras.',
          'b = 5, c = 8, α = 60° (DEG): a = √(25 + 64 − 40) = √49 = 7.',
        ],
        heron: [
          'Área A de un triángulo del que solo se conocen los tres lados a, b y c.',
          'A = √(s·(s − a)·(s − b)·(s − c)) con el semiperímetro s = (a + b + c) ÷ 2. Si un lado ' +
            'es más largo que los otros dos juntos, ese triángulo no existe y el resultado es un ' +
            'número imaginario.',
          'a = 3, b = 4, c = 5: s = 6, A = √(6·3·2·1) = √36 = 6.',
        ],
        toPolar: [
          'Convierte un punto (x; y) a coordenadas polares: r es su distancia al origen y φ el ' +
            'ángulo con el eje x, en el modo de ángulo elegido.',
          'r = √(x² + y²), y φ es el ángulo del número complejo x + y·i (tecla arg). Así φ es ' +
            'correcto en los cuatro cuadrantes, a diferencia de arctan(y ÷ x).',
          'x = 3, y = 4 (DEG): r = 5 y φ ≈ 53,13°.',
        ],
        toRect: [
          'Convierte coordenadas polares en x e y: r es la distancia al origen y φ el ángulo con ' +
            'el eje x, en el modo de ángulo elegido.',
          'x = r·cos φ e y = r·sin φ.',
          'r = 10, φ = 60° (DEG): x = 5 e y ≈ 8,66.',
        ],
        normal: [
          'Distribución normal estándar (media 0, desviación típica 1). P es la parte de todos ' +
            'los valores por debajo de x, Q la parte entre 0 y x. Para otras distribuciones ' +
            'normales calcula antes x = (valor − media) ÷ desviación típica.',
          'P = Φ(x) es el área bajo la campana a la izquierda de x, Q = Φ(|x|) − ½. La parte por ' +
            'encima de x es 1 − P. Se calcula con una serie y, muy lejos, con una fracción ' +
            'continua; todas las cifras mostradas son exactas.',
          'x = 1: P ≈ 0,8413 y Q ≈ 0,3413. Es decir, cerca del 84 % de los valores queda por ' +
            'debajo de la media + 1 desviación típica.',
        ],
        stadiaHeight: [
          'Topografía con taquímetro y mira: desnivel h hasta la mira. l es el tramo de mira ' +
            'entre los hilos estadimétricos, α el ángulo vertical de la visual, K y C son las ' +
            'constantes del aparato (casi siempre K = 100 y C = 0).',
          'h = ½·K·l·sin(2·α) + C·sin α. El ángulo va en el modo de ángulo elegido.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG): h = 75·sin 60° ≈ 64,95 m.',
        ],
        stadiaDistance: [
          'Topografía con taquímetro y mira: distancia horizontal d hasta la mira. l es el tramo ' +
            'de mira entre los hilos estadimétricos, α el ángulo vertical de la visual, K y C ' +
            'son las constantes del aparato (casi siempre K = 100 y C = 0).',
          'd = K·l·cos² α + C·cos α. Con la visual horizontal (α = 0) queda d = K·l + C.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG): d = 150·0,75 = 112,5 m.',
        ],
        drop: [
          'Lanzamiento vertical hacia abajo sin rozamiento del aire: distancia d (en m) tras el ' +
            'tiempo t (en s), si el cuerpo parte con la velocidad v₀ (en m/s).',
          'd = v₀·t + g·t² ÷ 2 con la aceleración de la gravedad g = 9,80665 m/s². Con v₀ = 0 es ' +
            'la caída libre.',
          'v₀ = 5, t = 2: d = 10 + 9,80665·4 ÷ 2 ≈ 29,61 m.',
        ],
        centrifugal: [
          'Fuerza F que mantiene un cuerpo de masa m en una circunferencia de radio r cuando va ' +
            'a la velocidad v. Con m en kg, v en m/s y r en m, F sale en newtons (N).',
          'F = m·v² ÷ r. El doble de velocidad supone cuatro veces la fuerza.',
          'Un coche con m = 1000 y v = 20 (72 km/h) en una curva de r = 50: F = 1000·400 ÷ 50 = ' +
            '8000 N.',
        ],
        elastic: [
          'Energía E almacenada en un muelle estirado o comprimido la distancia x. k es la ' +
            'constante del muelle en N/m; con x en m, E sale en julios (J).',
          'E = k·x² ÷ 2 (ley de Hooke).',
          'k = 200, x = 0,1: E = 200·0,01 ÷ 2 = 1 J.',
        ],
        pendulum: [
          'Periodo T (en s) de un péndulo simple de longitud l (en m) para oscilaciones ' +
            'pequeñas. La masa no influye.',
          'T = 2π·√(l ÷ g) con g = 9,80665 m/s².',
          'l = 1: T ≈ 2,006 s. Un péndulo de 1 m tarda unos 2 segundos en ir y volver.',
        ],
        spring: [
          'Periodo T (en s) de una masa m (en kg) colgada de un muelle de constante k (en N/m).',
          'T = 2π·√(m ÷ k). Con cuatro veces la masa oscila la mitad de rápido.',
          'm = 0,5, k = 200: T = 2π·√0,0025 = 2π·0,05 ≈ 0,314 s.',
        ],
        doppler: [
          'Frecuencia f que oye un observador cuando se mueve la fuente del sonido o el ' +
            'observador. f₀ es la frecuencia emitida, c la velocidad del sonido (unos 340 m/s en ' +
            'el aire), v₁ la velocidad de la fuente y v₂ la del observador.',
          'f = f₀·(c − v₂) ÷ (c − v₁). Las dos velocidades son positivas en el sentido de la ' +
            'fuente al observador: si la fuente se acerca al observador, v₁ es positiva; si él ' +
            'va hacia ella, v₂ es negativa.',
          'f₀ = 440, c = 340, v₁ = 20, v₂ = 0: f = 440·340 ÷ 320 = 467,5 Hz, el tono suena más ' +
            'agudo.',
        ],
        resistance: [
          'Resistencia R (en Ω) de un hilo de longitud l (en m), sección A (en m²) y ' +
            'resistividad ρ (en Ω·m) del material.',
          'R = ρ·l ÷ A. Con ρ en Ω·mm²/m y A en mm² sale lo mismo.',
          'Cobre, ρ = 0,017 Ω·mm²/m, l = 100 m, A = 1,5 mm²: R = 0,017·100 ÷ 1,5 ≈ 1,13 Ω.',
        ],
        coulomb: [
          'Fuerza F (en N) entre dos cargas puntuales Q₁ y Q₂ (en C) a la distancia r (en m). Un ' +
            'resultado positivo significa repulsión; uno negativo, atracción.',
          'F = Q₁·Q₂ ÷ (4π·ε₀·r²) con la constante eléctrica ε₀ ≈ 8,854·10⁻¹² F/m.',
          'Q₁ = 1·10⁻⁶, Q₂ = 2·10⁻⁶, r = 0,1: F ≈ 1,8 N.',
        ],
        magneticForce: [
          'Fuerza F (en N) sobre un conductor de longitud l (en m) por el que pasa la corriente ' +
            'I (en A) en el campo magnético B (en T). α es el ángulo entre el conductor y el ' +
            'campo, en el modo de ángulo elegido.',
          'F = I·B·l·sin α. La fuerza es máxima cuando el conductor es perpendicular al campo (α ' +
            '= 90°).',
          'I = 5, B = 0,2, l = 0,3, α = 30° (DEG): F = 5·0,2·0,3·0,5 = 0,15 N.',
        ],
        rcVoltage: [
          'Un condensador C (en F) se carga a través de una resistencia R (en Ω) con la tensión ' +
            'V₀. V(t) es la tensión en la resistencia tras el tiempo t (en s).',
          'V(t) = V₀·e^(−t ÷ (R·C)). Pasado el tiempo R·C ha bajado a cerca del 37 %. La misma ' +
            'fórmula da la tensión del condensador cuando se descarga a través de R.',
          'V₀ = 12, R = 1000, C = 0,001, t = 1: R·C = 1 s, así que V(t) = 12 ÷ e ≈ 4,41 V.',
        ],
        gain: [
          'Ganancia G de un amplificador en decibelios (dB), a partir de la tensión de entrada ' +
            'V₁ y la de salida V₂.',
          'G = 20·log(V₂ ÷ V₁) con el logaritmo en base 10. Diez veces la tensión son 20 dB; una ' +
            'atenuación da valores negativos.',
          'V₁ = 1, V₂ = 100: G = 20·log 100 = 40 dB.',
        ],
        impedanceSeries: [
          'Impedancia Z (en Ω) de una resistencia R (Ω), una bobina L (H) y un condensador C (F) ' +
            'en serie a la frecuencia f (Hz).',
          'Z = √(R² + (2π·f·L − 1 ÷ (2π·f·C))²). En la frecuencia propia, bobina y condensador ' +
            'se anulan y queda Z = R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶: 2π·f·L ≈ 157,1 y 1 ÷ (2π·f·C) ≈ 318,3, luego Z ' +
            '≈ 189,7 Ω.',
        ],
        impedanceParallel: [
          'Impedancia Z (en Ω) de una resistencia R (Ω), una bobina L (H) y un condensador C (F) ' +
            'en paralelo a la frecuencia f (Hz).',
          'Z = 1 ÷ √((1 ÷ R)² + (2π·f·C − 1 ÷ (2π·f·L))²). En la frecuencia propia Z es máxima e ' +
            'igual a R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶: Z ≈ 95,17 Ω.',
        ],
        resonance: [
          'Frecuencia propia f (en Hz) de un circuito formado por una bobina L (en H) y un ' +
            'condensador C (en F).',
          'f = 1 ÷ (2π·√(L·C)) (fórmula de Thomson).',
          'L = 0,1, C = 10·10⁻⁶: f ≈ 159,2 Hz.',
        ],
        bernoulli: [
          'Energía C por kilogramo de un líquido que fluye (en J/kg). A lo largo de una línea de ' +
            'corriente no cambia si no hay rozamiento. v es la velocidad (m/s), p la presión ' +
            '(Pa), ρ la densidad (kg/m³) y h la altura (m).',
          'C = v² ÷ 2 + p ÷ ρ + g·h con g = 9,80665 m/s². Calcula C en dos puntos: si los ' +
            'valores coinciden, presión, velocidad y altura encajan.',
          'Agua: v = 2, p = 100000, ρ = 1000, h = 5: C = 2 + 100 + 49,03 ≈ 151,03 J/kg.',
        ],
        gasPressure: [
          'Presión p (en Pa) de un gas ideal con la cantidad n (mol), la temperatura T (K) y el ' +
            'volumen V (m³). T = °C + 273,15; 1 l = 0,001 m³.',
          'p = n·R·T ÷ V con la constante de los gases R = 8,314 J/(mol·K).',
          '2 mol a 300 K en 50 l (V = 0,05): p = 2·8,314·300 ÷ 0,05 ≈ 99774 Pa, cerca de 1 bar.',
        ],
        fahrenheit: [
          'Convierte temperaturas entre grados Fahrenheit (°F), usados en EE. UU., y grados ' +
            'Celsius (°C). Escribes un número x y obtienes los dos sentidos.',
          '°C = (x − 32)·5⁄9 toma x como °F, °F = x·9⁄5 + 32 toma x como °C. El agua se congela ' +
            'a 0 °C = 32 °F y hierve a 100 °C = 212 °F.',
          'x = 50: 50 °F son 10 °C, y 50 °C son 122 °F.',
        ],
        mile: [
          'Convierte millas (mi) en kilómetros y kilómetros en millas. Es la milla terrestre de ' +
            'EE. UU. y del Reino Unido.',
          '1 mi = 1,609344 km, exactamente, por definición. km = x·1,609344 toma x como millas, ' +
            'mi = x ÷ 1,609344 toma x como kilómetros.',
          'x = 5: 5 mi son 8,04672 km, y 5 km son unas 3,107 mi.',
        ],
        inch: [
          'Convierte pulgadas (in) en centímetros y al revés. En pulgadas se miden, por ejemplo, ' +
            'las pantallas y las ruedas de bicicleta.',
          '1 in = 2,54 cm, exactamente, por definición. cm = x·2,54 toma x como pulgadas, in = x ' +
            '÷ 2,54 toma x como centímetros.',
          'x = 10: 10 in son 25,4 cm, y 10 cm son unas 3,937 in.',
        ],
        foot: [
          'Convierte pies (ft) en metros y al revés. Un pie tiene 12 pulgadas. En pies se dan la ' +
            'estatura en EE. UU. y la altitud de vuelo en la aviación.',
          '1 ft = 0,3048 m, exactamente, por definición. m = x·0,3048 toma x como pies, ft = x ÷ ' +
            '0,3048 toma x como metros.',
          'x = 6: 6 ft son 1,8288 m, y 6 m son unos 19,69 ft.',
        ],
        yard: [
          'Convierte yardas (yd) en metros y al revés. Una yarda tiene 3 pies. En yardas se ' +
            'mide, por ejemplo, en el fútbol americano y en el golf.',
          '1 yd = 0,9144 m, exactamente, por definición. m = x·0,9144 toma x como yardas, yd = x ' +
            '÷ 0,9144 toma x como metros.',
          'x = 100: 100 yd son 91,44 m, y 100 m son unas 109,36 yd.',
        ],
        pound: [
          'Convierte libras (lb) en kilogramos y al revés. Es la libra de EE. UU. y del Reino ' +
            'Unido, de 16 onzas.',
          '1 lb = 0,45359237 kg, exactamente, por definición. kg = x·0,45359237 toma x como ' +
            'libras, lb = x ÷ 0,45359237 toma x como kilogramos.',
          'x = 150: 150 lb son unos 68,04 kg, y 150 kg son unas 330,69 lb.',
        ],
        ounce: [
          'Convierte onzas (oz) en gramos y al revés. 16 onzas son una libra. Para el oro y la ' +
            'plata se usa otra onza, la onza troy, de unos 31,1 g.',
          '1 oz = 28,349523125 g, exactamente, por definición. g = x·28,349523125 toma x como ' +
            'onzas, oz = x ÷ 28,349523125 toma x como gramos.',
          'x = 8: 8 oz son unos 226,8 g, y 8 g son unas 0,2822 oz.',
        ],
        gallonUS: [
          'Convierte galones de EE. UU. (US gal) en litros y al revés. En EE. UU. la gasolina se ' +
            'vende por galones. El galón británico es mayor y tiene su propia entrada.',
          '1 US gal = 3,785411784 L, exactamente, por definición (231 pulgadas cúbicas). L = ' +
            'x·3,785411784 toma x como galones, US gal = x ÷ 3,785411784 toma x como litros.',
          'x = 10: 10 US gal son unos 37,85 L, y 10 L son unos 2,642 US gal.',
        ],
        mph: [
          'Convierte millas por hora (mph) en kilómetros por hora y al revés. En mph se indican ' +
            'los límites de velocidad en EE. UU. y en el Reino Unido.',
          '1 mph = 1,609344 km/h, exactamente, por definición. km/h = x·1,609344 toma x como ' +
            'mph, mph = x ÷ 1,609344 toma x como km/h.',
          'x = 60: 60 mph son unos 96,56 km/h, y 60 km/h son unas 37,28 mph.',
        ],
        psi: [
          'Convierte la presión de psi (libras por pulgada cuadrada) en bar y al revés. En EE. ' +
            'UU. la presión de los neumáticos se da en psi.',
          '1 psi ≈ 0,0689476 bar. Es el peso de una libra sobre una pulgada cuadrada; la ' +
            'calculadora usa el valor exacto. El resultado bar toma x como psi, el resultado psi ' +
            'toma x como bar.',
          'x = 30: 30 psi son unos 2,068 bar, y 30 bar son unos 435,1 psi.',
        ],
        kcal: [
          'Convierte kilocalorías (kcal) en kilojulios y al revés, por ejemplo para la energía ' +
            'de los alimentos. En el habla diaria las kilocalorías se llaman a menudo solo ' +
            '«calorías».',
          '1 kcal = 4,184 kJ. Es la caloría de la química y la nutrición; en la técnica existe ' +
            'también una de 4,1868 kJ. kJ = x·4,184 toma x como kcal, kcal = x ÷ 4,184 toma x ' +
            'como kJ.',
          'x = 500: 500 kcal son 2092 kJ, y 500 kJ son unas 119,5 kcal.',
        ],
        horsepower: [
          'Convierte caballos de vapor (CV) en kilovatios y al revés, como en los motores de ' +
            'coche. El horsepower de EE. UU. (hp) es algo mayor: 1 hp ≈ 0,7457 kW.',
          '1 CV = 0,73549875 kW, exactamente, por definición: levantar 75 kg un metro en un ' +
            'segundo. kW = x·0,73549875 toma x como CV, CV = x ÷ 0,73549875 toma x como kW.',
          'x = 100: 100 CV son unos 73,55 kW, y 100 kW son unos 135,96 CV.',
        ],
        kmh: [
          'Convierte kilómetros por hora en metros por segundo y al revés. En física se calcula ' +
            'en m/s.',
          '1 m/s = 3,6 km/h, porque una hora tiene 3600 s y un kilómetro 1000 m. m/s = x ÷ 3,6 ' +
            'toma x como km/h, km/h = x·3,6 toma x como m/s.',
          'x = 72: 72 km/h son 20 m/s, y 72 m/s son 259,2 km/h.',
        ],
        kwh: [
          'Convierte kilovatios hora (kWh), la unidad de la factura de la luz, en megajulios y ' +
            'al revés.',
          '1 kWh = 3,6 MJ: 1000 W durante una hora son 1000 W·3600 s. MJ = x·3,6 toma x como ' +
            'kWh, kWh = x ÷ 3,6 toma x como MJ.',
          'x = 10: 10 kWh son 36 MJ, y 10 MJ son unos 2,778 kWh.',
        ],
        kelvin: [
          'Convierte grados Celsius en kelvin (K) y al revés. El kelvin cuenta desde el cero ' +
            'absoluto y se usa en física y química, por ejemplo para el gas ideal.',
          'K = x + 273,15 toma x como °C, °C = x − 273,15 toma x como kelvin. Los pasos son ' +
            'iguales: una diferencia de 1 K es una diferencia de 1 °C.',
          'x = 20: 20 °C son 293,15 K, y 20 K son −253,15 °C.',
        ],
        gallonUK: [
          'Convierte galones británicos (UK gal), también llamados imperiales, en litros y al ' +
            'revés. El galón británico es cerca de un quinto mayor que el de EE. UU.',
          '1 UK gal = 4,54609 L, exactamente, por definición. L = x·4,54609 toma x como galones, ' +
            'UK gal = x ÷ 4,54609 toma x como litros.',
          'x = 10: 10 UK gal son 45,4609 L, y 10 L son unos 2,2 UK gal.',
        ],
        nauticalMile: [
          'Convierte millas náuticas (NM) en kilómetros y al revés. Se usan en la navegación ' +
            'marítima y aérea. Una milla náutica es más o menos un minuto de arco sobre la ' +
            'Tierra.',
          '1 NM = 1,852 km, exactamente, por definición. km = x·1,852 toma x como millas ' +
            'náuticas, NM = x ÷ 1,852 toma x como kilómetros.',
          'x = 10: 10 NM son 18,52 km, y 10 km son unas 5,4 NM.',
        ],
        knot: [
          'Convierte nudos (kn) en kilómetros por hora y al revés. Un nudo es una milla náutica ' +
            'por hora: la velocidad de barcos, aviones y viento.',
          '1 kn = 1,852 km/h, exactamente, por definición. km/h = x·1,852 toma x como nudos, kn ' +
            '= x ÷ 1,852 toma x como km/h.',
          'x = 20: 20 kn son 37,04 km/h, y 20 km/h son unos 10,8 kn.',
        ],
        atm: [
          'Convierte la atmósfera normal (atm), la presión media del aire al nivel del mar, en ' +
            'hectopascales y al revés. 1 hPa es 1 mbar.',
          '1 atm = 1013,25 hPa = 101325 Pa, exactamente, por definición. hPa = x·1013,25 toma x ' +
            'como atm, atm = x ÷ 1013,25 toma x como hPa.',
          'x = 2: 2 atm son 2026,5 hPa, y 2 hPa son unas 0,001974 atm.',
        ],
        mmHg: [
          'Convierte milímetros de mercurio (mmHg), la unidad de la presión arterial, en ' +
            'hectopascales y al revés. 760 mmHg son casi exactamente una atmósfera.',
          '1 mmHg ≈ 1,33322 hPa; la calculadora usa el valor exacto 1,33322387415. El resultado ' +
            'hPa toma x como mmHg, el resultado mmHg toma x como hPa.',
          'x = 120: 120 mmHg son unos 159,99 hPa, y 120 hPa son unos 90,01 mmHg.',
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
        voltage0: 'V₀',
        voltageT: 'V(t)',
        voltageIn: 'V₁',
        voltageOut: 'V₂',
        springConstant: 'k',
        liter: 'L',
        nauticalMile: 'NM',
        metricHorsepower: 'CV',
      },
      tabs: {
        math: 'Mates', physics: 'Física', chemistry: 'Quím.', biology: 'Bio', units: 'Unid.',
        own: 'Propias',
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
          'Primero el valor, después la tecla',
          'Las funciones como √, sin o log calculan con el valor que está a la izquierda del ' +
            'cursor: escribe 9 y luego √; aparece √(9) y enseguida el resultado 3. Si ahí no hay ' +
            'ningún valor, la tecla no hace nada.',
          'Para meter una cuenta entera en la función, ponla entre paréntesis: (2 + 3) y luego √ ' +
            'dan √(2+3). El signo pertenece siempre al número: 5, ± y √ dan √(−5), y 2, ± y x² ' +
            'dan (−2)², es decir, 4. Para −(2²) hacen falta paréntesis.',
          'Después de =, estas teclas también siguen con el resultado.',
        ],
        [
          'Corregir',
          'DEL borra a la izquierda del cursor, AC toda la entrada. Mueve el cursor con ◂ y ▸, o ' +
            'tocando la entrada.',
        ],
        [
          'Mover las filas del centro',
          'Las tres filas del centro se pueden cambiar: desliza el dedo o arrastra con el ratón. ' +
            'La fila de arriba se queda.',
          'Desliza hacia la derecha: Int, mod, rnd, p·q y las teclas de ENG; debajo sinh, cosh, ' +
            'tanh y las teclas con tu propia base a (ₐ√x, aˣ, ₐlog x).',
          'Desliza hacia la izquierda: n!, nCr, nPr, rand, mcd, mcm; debajo arcsin, arccos, ' +
            'arctan, °′″ y ₃√, x³, ln, eˣ.',
          'Desliza hacia abajo: la memoria M, las variables y arsinh, arcosh, artanh.',
          'Desliza hacia arriba: números complejos, DRG, ₂log x, 2ˣ y las cifras hex A–F.',
          'Después de una tecla vuelve sola la página inicial. Solo con °′″, DRG, las teclas de ' +
            'ENG y las cifras hex se queda la página.',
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
          'Un número mixto se escribe con a/b dos veces: 2 a/b 1 a/b 3 es 2 1⁄3.',
          'El resultado es una fracción, y un número mixto si escribiste uno. ½⇄0,5 pasa por ' +
            'número mixto, fracción y decimal. Con raíces, sin o π el resultado es un número ' +
            'decimal.',
        ],
        [
          'Potencias, raíces, logaritmos',
          'x² y x³ elevan el número anterior a 2 o a 3; √ y ₃√ sacan su raíz. En aˣ el número ' +
            'anterior es el exponente x, y la tecla pregunta con «a =» por la base: 10, aˣ, 2 e ' +
            '«Intro» dan 2^10, es decir, 1024. ₐ√x pregunta igual qué raíz quieres: 8, ₐ√x, 3 e ' +
            '«Intro» dan ₃√8, es decir, 2.',
          'log pregunta «¿10 elevado a qué?», ln «¿e elevado a qué?» y ₂log x «¿2 elevado a ' +
            'qué?», siempre para el número anterior. Con ₐlog x eliges la base, y la tecla ' +
            'pregunta por ella: 81, ₐlog x, 3 e «Intro» dan ₃log81, es decir, 4, porque 3⁴ = 81.',
        ],
        [
          'Trigonometría',
          'Arriba ves si se usa DEG (grados, un giro son 360°), RAD (radianes, un giro son 2π) o ' +
            'GON (gradianes, un giro son 400); la tecla pasa al siguiente. En el colegio se ' +
            'suele usar DEG.',
          'sin, cos y tan dan para un ángulo la razón entre dos lados de un triángulo ' +
            'rectángulo: escribe primero el ángulo y luego la tecla; 30 y sin dan sin(30) = 0,5. ' +
            'arcsin, arccos y arctan encuentran el ángulo. Mantén una tecla para ver el dibujo.',
          'La tecla DRG (desliza hacia arriba) escribe deg, rad o gon detrás de un solo valor: ' +
            'sin(30 deg) es 0,5 en cualquier modo de ángulo.',
        ],
        [
          'Grados, minutos, segundos',
          'La tecla °′″ (desliza hacia la izquierda) escribe por orden °, ′ y ″, por ejemplo ' +
            '2°30′15″. Si la pulsas otra vez enseguida, cambia el símbolo: 30° pasa a 30′ y ' +
            'luego a 30″.',
          'Así también calculas tiempos: 1°45′ + 50′ da 2°35′0″, es decir, 2 horas y 35 minutos. ' +
            'Después de =, la tecla muestra un resultado de esta forma, y ½⇄0,5 otra vez como ' +
            'decimal.',
          'Los símbolos solo escriben un número: 2°30′ es 2,5. El modo de ángulo no cambia.',
        ],
        [
          'Factorial y contar',
          'n! = 1×2×…×n. nCr cuenta selecciones en las que no importa el orden, como en la ' +
            'lotería: 49 nCr 6 = 13983816. nPr cuenta selecciones en las que el orden importa.',
        ],
        [
          'Enteros, redondeo, azar',
          'Int toma la parte antes de la coma. mod da el resto de una división: 7 mod 3 es 1. ' +
            'mcd y mcm van entre sus dos números, como mod: 12 mcd 18 es 6, 4 mcm 6 es 12.',
          'p·q descompone un resultado entero en factores primos: 360 = 2³×3²×5. Al pulsar otra ' +
            'vez vuelve el número.',
          'rnd redondea todo lo que está delante al número de decimales que va detrás: 1 ÷ 3 rnd ' +
            '2 es 0,33. En ⚙ puedes fijar además «Decimales»: entonces solo redondea la ' +
            'pantalla, el cálculo sigue siendo exacto y la tecla NORM muestra el número de ' +
            'decimales.',
          'rand da un número aleatorio de 0 a 0,999. Un dado es Int(rand×6)+1.',
        ],
        [
          'Memoria y variables',
          'Desliza las filas del centro hacia abajo. MS guarda el resultado en la memoria M, M+ ' +
            'suma, M− resta, MR pone M en la entrada, MC vacía M.',
          'STO y luego A, B, C, D, X o Y guarda en una variable. Las teclas muestran los ' +
            'valores. La tecla «A–Y» vacía todas las variables.',
          'Si todavía hay un cálculo en la entrada, MS, M+, M− y STO lo calculan primero, como =.',
        ],
        [
          'Historial',
          'La tecla «Historial» de arriba muestra los últimos cálculos. Toca uno para volver a ' +
            'ponerlo en la entrada.',
          'Un pequeño DEG, RAD o GON marca un cálculo con ángulos hecho en otro modo de ángulo ' +
            'que el actual.',
        ],
        [
          'Números complejos',
          'i es el número con i² = −1. Con él, √(−4) tiene resultado: 2i. Desliza hacia arriba ' +
            'para ver las teclas.',
          'La tecla de arriba (a+bi o r∠φ) elige si ves parte real e imaginaria, o longitud y ' +
            'ángulo. Los números reales no cambian.',
          'Si escribes 3 + 4i, la calculadora pone el número entre paréntesis al llegar a la i: ' +
            'la parte real y la imaginaria van juntas, y lo que sigue calcula con el número ' +
            'entero. Así, 3 + 4i y luego |z| dan la longitud 5.',
        ],
        [
          'Constantes',
          '«cons» muestra valores importantes como la velocidad de la luz c. Toca uno para ' +
            'ponerlo; arriba están los últimos usados. Mantén una constante para ver su valor y ' +
            'unidad.',
        ],
        [
          'Fórmulas',
          'La tecla «Fórmulas», debajo de «Ayuda», muestra fórmulas en pestañas: Mates, Física, ' +
            'Quím., Bio, Unid. (conversión de unidades) y las tuyas. Elige una y la calculadora ' +
            'pide los valores uno a uno. Escribe cada uno y pulsa «Intro». Un valor también ' +
            'puede ser un cálculo.',
          'El ? detrás de una fórmula muestra para qué sirve, cómo se calcula y un ejemplo.',
          '◂ vuelve un valor atrás, AC sale de la fórmula. Tras el último valor aparece el ' +
            'resultado, con la fórmula pq las dos soluciones. Después, Ans es la primera. Un ' +
            'signo de operación sigue entonces con Ans; una cifra o «Intro» empieza la fórmula ' +
            'de nuevo.',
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
          'En el formato ENG, ◂ENG y ENG▸ (desliza hacia la derecha) mueven la coma del ' +
            'resultado tres lugares.',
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
          'Explicación de las teclas',
          'Mantén una tecla: verás qué hace, con un ejemplo. La tecla no actúa mientras tanto.',
          'Las cifras y los signos de operación del bloque inferior no tienen explicación: ' +
            'escriben también con una pulsación larga.',
        ],
        [
          'Teclado',
          'En el ordenador también puedes escribir: cifras, + − * / (también x para ×), ^ y ' +
            'paréntesis, p para π, ° como la tecla °′″, \' y " para ′ y ″, Intro para =, Esc ' +
            'para AC.',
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
        Z0: ['Impedancia característica del vacío', 'Impedanc.'],
        ke: ['Constante de Coulomb', 'Coulomb'],
        k: ['Constante de Boltzmann', 'Boltzm.'],
        sigma: ['Constante de Stefan-Boltzmann', 'Stefan-B.'],
        c1: ['Primera constante de radiación', 'Radiac. 1'],
        c2: ['Segunda constante de radiación', 'Radiac. 2'],
        alpha: ['Constante de estructura fina', 'E. fina'],
        a0: ['Radio de Bohr', 'Bohr'],
        re: ['Radio clásico del electrón', 'Radio e'],
        lamC: ['Longitud de onda de Compton del electrón', 'Compton'],
        lamCp: ['Longitud de onda de Compton del protón', 'Compt. p'],
        lamCn: ['Longitud de onda de Compton del neutrón', 'Compt. n'],
        Rinf: ['Constante de Rydberg', 'Rydberg'],
        muB: ['Magnetón de Bohr', 'Magnetón'],
        muN: ['Magnetón nuclear', 'Nuclear'],
        mue: ['Momento magnético del electrón', 'Momento e'],
        mumu: ['Momento magnético del muón', 'Momento μ'],
        mup: ['Momento magnético del protón', 'Momento p'],
        mun: ['Momento magnético del neutrón', 'Momento n'],
        gamp: ['Razón giromagnética del protón', 'Giromag.'],
        Phi0: ['Cuanto de flujo magnético', 'Flujo'],
        G0: ['Cuanto de conductancia', 'Conduct.'],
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
        Z0: 'Cociente entre el campo eléctrico y el magnético de una onda de luz en el vacío: μ₀ ' +
          '× c.',
        ke: 'Fuerza entre dos cargas (ley de Coulomb): F = k_e q₁ q₂ ÷ r².',
        k: 'Une temperatura y energía: las partículas tienen más o menos la energía k_B × T.',
        sigma: 'Un cuerpo negro caliente irradia la potencia σ A T⁴ (A: área, T: temperatura).',
        c1: 'Aparece en la ley de Planck para la radiación de los cuerpos calientes: 2π h c².',
        c2: 'Está en el exponente de la ley de radiación de Planck: h c ÷ k_B.',
        alpha: 'Intensidad de la fuerza electromagnética, un número puro ≈ 1/137.',
        a0: 'Distancia típica del electrón al núcleo en el átomo de hidrógeno.',
        re: 'El tamaño que tendría el electrón si toda su masa viniera de su campo eléctrico.',
        lamC: 'Longitud de onda de una partícula de luz con la energía de un electrón en reposo: ' +
          'h ÷ (m_e c).',
        lamCp: 'Longitud de onda de una partícula de luz con la energía en reposo de un protón: ' +
          'h ÷ (m_p c).',
        lamCn: 'Longitud de onda de una partícula de luz con la energía en reposo de un neutrón: ' +
          'h ÷ (m_n c).',
        Rinf: 'Determina qué colores (longitudes de onda) emite el hidrógeno.',
        muB: 'Unidad natural del magnetismo de un electrón.',
        muN: 'Unidad natural del magnetismo de los núcleos atómicos.',
        mue: 'Fuerza del diminuto imán que es un electrón. El signo menos indica que apunta ' +
          'contra el espín.',
        mumu: 'Momento magnético del muón, unas 207 veces menor que el del electrón.',
        mup: 'Fuerza del imán que es un protón. En ella se basa la resonancia magnética.',
        mun: 'También el neutrón, sin carga, es un pequeño imán, porque está hecho de quarks con ' +
          'carga.',
        gamp: 'Rapidez con que los protones precesan en un campo magnético B: frecuencia angular ' +
          '= γ_p × B. Base de la resonancia magnética.',
        Phi0: 'El flujo magnético más pequeño a través de un anillo superconductor: h ÷ 2e.',
        G0: 'Conductancia del hilo más fino posible, un solo canal cuántico: 2e² ÷ h.',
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
      valueFirst: 'Primero el valor, después la tecla. Sin un valor delante no hace nada.',
      // The sides of the right triangle.
      triangle: { opposite: 'cateto opuesto', adjacent: 'cateto adyacente',
        hypotenuse: 'hipotenusa' },
      // By the id of a key; "variable" and "hex" stand for all of them. The keys of the
      // number block have none: holding them types.
      keys: {
        constants: 'Constantes de la naturaleza y otros valores fijos, ordenados por materia. ' +
          'Toca una para ponerla.',
        angle: 'Cómo se miden los ángulos. DEG: en grados, un giro son 360°. RAD: en radianes, ' +
          'un giro son 2π. GON: en gradianes (gon), un giro son 400.',
        format: 'Cómo se escriben los resultados: normal, científico (SCI: una cifra antes de la ' +
          'coma × 10ⁿ) o ingeniería (ENG: n de tres en tres). HEX muestra y lee enteros ' +
          'en base 16; de A a F están en la página de abajo.',
        complexFormat: 'Cómo se muestran los resultados complejos: como a+bi o como longitud y ' +
          'ángulo r∠φ. Los reales no cambian.',
        history: 'Muestra los últimos cálculos. Toca uno para volver a ponerlo en la entrada.',
        guide: 'Ayuda, información de la aplicación, ajustes e instalación.',
        reciprocal: '1 dividido entre el número anterior. De 4 sale un cuarto.',
        fraction: 'Raya de fracción: numerador, a/b y denominador. Une más que × y ÷. Dos veces ' +
          'da un número mixto: 2 a/b 1 a/b 3 es 2 1⁄3. Con raíces, sin y similares el resultado ' +
          'es un decimal.',
        random: 'Un número aleatorio de 0 a 0,999. La vista previa ya lo muestra, = toma justo ' +
          'ese y otro = vuelve a tirar. Un dado: Int(rand×6)+1.',
        gcd: 'Máximo común divisor de dos números enteros: el mayor número que divide a los dos. ' +
          'La tecla va entre los dos números.',
        lcm: 'Mínimo común múltiplo de dos números enteros: el menor número divisible por los ' +
          'dos. La tecla va entre los dos números.',
        int: 'La parte antes de la coma: de 2,7 queda 2, de −2,7 queda −2.',
        remainder: 'Lo que sobra al dividir: 7 mod 3 es 1, porque 7 = 2×3 + 1. La tecla va entre ' +
          'los dos números.',
        round: 'Redondea todo lo que está delante a tantos decimales como indica el número que ' +
          'va detrás. A partir de 5 redondea hacia arriba. Sigues calculando con el resultado ' +
          'redondeado.',
        factors: 'Muestra un resultado entero como producto de números primos y, al pulsar otra ' +
          'vez, de nuevo como número: 360 = 2³×3²×5. Para enteros de 2 a 10¹².',
        engLeft: 'Solo en el formato ENG: la coma del resultado se mueve tres lugares a la ' +
          'izquierda y el exponente aumenta en 3. 12,3×10³ pasa a 0,0123×10⁶.',
        engRight: 'Solo en el formato ENG: la coma del resultado se mueve tres lugares a la ' +
          'derecha y el exponente disminuye en 3. 12,3×10³ pasa a 12300.',
        angleUnit: 'Indica para un solo valor en qué unidad está el ángulo, sea cual sea el modo ' +
          'de ángulo: deg (grados), rad (radianes) o gon. Al pulsar otra vez cambia la unidad.',
        sexagesimal: 'Números en grados (u horas), minutos y segundos: 2°30′ es 2,5. La tecla ' +
          'escribe por turno °, ′ y ″; pulsada otra vez enseguida, cambia el símbolo. Después de ' +
          '= muestra así el resultado. El modo de ángulo no cambia.',
        decimal: 'Muestra el resultado en su forma siguiente: fracción, número mixto, decimal y, ' +
          'tras °′″, también grados con minutos y segundos. Tras la siguiente entrada vuelve la ' +
          'primera.',
        hex: 'Las cifras de A a F (10 a 15) del formato HEX. Fuera de HEX están bloqueadas, ' +
          'igual que la coma y EXP dentro de HEX.',
        formulas: 'Fórmulas de matemáticas, física, química y biología, conversiones de unidades ' +
          'y las tuyas: elige una, escribe los valores uno a uno y confirma cada uno con ' +
          '«Intro». ◂ vuelve atrás, AC cancela. Luego Ans es el primer resultado.',
        factorial: 'n! = 1×2×…×n, las formas de ordenar n cosas. Para enteros desde 0.',
        combinations: 'De cuántas formas se pueden elegir r de n cosas si el orden no importa, ' +
          'como en la lotería. Escribe n nCr r.',
        permutations: 'De cuántas formas se pueden elegir r de n cosas si el orden importa, como ' +
          'oro, plata y bronce. Escribe n nPr r.',
        e: 'Número de Euler e ≈ 2,718, la base de ln y eˣ, importante en crecimientos y ' +
          'desintegraciones.',
        sin: 'El seno dice cuánto mide el cateto opuesto comparado con la hipotenusa. De un ' +
          'ángulo α sale un número de −1 a 1.',
        cos: 'El coseno dice cuánto mide el cateto adyacente comparado con la hipotenusa. De un ' +
          'ángulo α sale un número de −1 a 1.',
        tan: 'La tangente dice la pendiente: cateto opuesto entre adyacente, también ' +
          'sin\u00a0÷\u00a0cos. 45° son un 100 % de pendiente.',
        percent: 'Divide entre 100. Después de + o − es la parte del número anterior, útil para ' +
          'recargos y rebajas: 200−10% es 180. Junto a × o ÷ solo divide entre 100: 200−10%×2 ' +
          'es 199,8.',
        pi: 'Pi ≈ 3,14159: el perímetro de un círculo dividido entre su diámetro.',
        ans: 'El último resultado (answer). Después de =, + − × ÷ y las teclas de función siguen ' +
          'con él.',
        sqrt: '¿Qué número por sí mismo da este valor? De un negativo sale imaginaria: √(−4) = 2i.',
        square: 'El número anterior por sí mismo, como el área de un cuadrado.',
        log: '«¿10 elevado a qué da x?» log(x) = y significa 10ʸ = x.',
        exp10: '10 elevado a x, la inversa de log. Útil para números muy grandes o muy pequeños.',
        open: 'Lo que está entre paréntesis se calcula primero. Cada nivel tiene su color. Al ' +
          'final puede faltar ")".',
        close: 'Cierra el último paréntesis abierto. Los que van juntos tienen el mismo color. ' +
          'Una tecla de función después calcula con todo el paréntesis.',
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
        root: '¿Qué número elevado a la potencia a da x? Escribe primero x y luego la tecla: ' +
          'pregunta por a, e «Intro» confirma.',
        power: 'Escribe primero x y luego la tecla: pregunta por a, e «Intro» confirma. 2⁴ es ' +
          '2×2×2×2.',
        logBase: '«¿a elevado a qué da x?» La base a la eliges tú. Escribe primero x y luego la ' +
          'tecla: pregunta por a, e «Intro» confirma.',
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
        i: 'La unidad imaginaria con i²\u00a0=\u00a0−1. Con ella √(−1) también tiene solución. ' +
          'Un número como 3+4i recibe paréntesis al escribir i, para que quede unido.',
        polar: 'Forma polar r∠φ: número complejo de longitud r y ángulo φ. ∠ liga más fuerte que ' +
          '× y ÷.',
        log2: '«¿2 elevado a qué da x?» Útil para bits: 8 opciones necesitan 3 bits.',
        exp2: '2 elevado a x, la inversa de ₂log x. Cada paso duplica el valor.',
        cursorLeft: 'Mueve el cursor a la izquierda. También puedes tocar un punto de la entrada.',
        cursorRight: 'Mueve el cursor a la derecha. También puedes tocar un punto de la entrada.',
        constantsClose: 'Cierra las constantes sin poner ninguna.',
        viewClose: 'Cierra esta vista y vuelve a mostrar las teclas.',
        tabManual: 'Cómo funciona la calculadora, paso a paso.',
        tabInfo: 'Sobre Geckulator: dirección web y licencia.',
        tabSettings: 'Ángulos, formato de número, decimales, números complejos e idioma.',
        tabInstall: 'Para que Geckulator se abra como una aplicación, también sin internet.',
        tabMath: 'Fórmulas de matemáticas: ecuaciones, triángulos, áreas, cuerpos, ' +
          'coordenadas polares, interés, regla de tres, distribución normal y topografía.',
        tabPhysics: 'Fórmulas de física: movimiento, fuerza, energía, oscilaciones, ' +
          'electricidad, corriente alterna, fluidos y densidad.',
        tabChemistry: 'Fórmulas de química: cantidad de sustancia, pesada, dilución, gases y pH.',
        tabBiology: 'Fórmulas de biología y laboratorio: PCR, ADN, crecimiento y genética.',
        tabUnits: 'Conversión de unidades: temperatura, longitud, masa, volumen, velocidad, ' +
          'energía, presión y potencia. Escribes un número y cada fórmula muestra los dos ' +
          'sentidos. Las unidades cotidianas y las de EE. UU. van primero.',
        tabOwn: 'Tus propias fórmulas, la última usada primero. Aquí creas nuevas.',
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
    legal: {
      title: 'Información legal',
      notice: 'Aviso legal',
      privacy: 'Privacidad',
      language: 'Las dos páginas están en alemán, con un breve resumen en inglés.',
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
      divisionByZero: 'División por 0',
      undefinedResult: 'No definido',
      tooLarge: 'El resultado es demasiado grande',
      numberTooLarge: 'El número es demasiado grande',
      hexInteger: 'HEX solo para números enteros',
      hexRange: 'Demasiado grande para HEX',
      noVariable: 'La fórmula necesita una variable: A–D, X, Y',
      tooLong: 'La entrada es demasiado larga',
      emptyVariable: 'Variable vacía: {detail}',
      factorial: 'n! solo para números enteros desde 0',
      combinatorics: 'nCr/nPr: solo enteros con 0 ≤ r ≤ n ≤ 10¹⁵',
      angle: 'El ángulo debe ser real',
      tangentPole: 'tan no está definida aquí',
      realNumber: 'Solo para números reales',
      wholeNumber: 'Solo para números enteros',
      roundPlaces: 'rnd: un entero de −12 a 12',
      noFactors: 'Factores primos solo para enteros de 2 a 10¹²',
      notAllowed: 'No permitido',
      internal: 'Error de cálculo',
    },
  };

  const french = {
    name: 'Français',
    htmlLang: 'fr',
    appTitle: 'Geckulator - La calculatrice au gecko',
    decimalMark: ',',
    keyLabels: {
      history: 'Historique',
      guide: 'Aide',
      conj: 'conj',
      decimal: '½⇄0,5',
      formulas: 'Formules',
      enter: 'Entrée',
      ok: 'OK',
      gcd: 'pgcd',
      lcm: 'ppcm',
    },
    unitNames: { 'gcd': 'pgcd', 'lcm': 'ppcm' },
    keyNames: {
      ...DIGIT_NAMES,
      constants: 'Constantes',
      history: 'Historique',
      guide: 'Aide',
      angle: 'Changer le mode d’angle : DEG, RAD ou GON',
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
      power: 'a puissance x',
      sqrt: 'Racine carrée',
      square: 'Au carré',
      percent: 'Pour cent',
      open: 'Parenthèse ouvrante',
      close: 'Parenthèse fermante',
      fraction: 'Barre de fraction',
      sexagesimal: 'Degrés, minutes, secondes',
      random: 'Nombre aléatoire',
      gcd: 'Plus grand commun diviseur',
      lcm: 'Plus petit commun multiple',
      int: 'Partie entière',
      remainder: 'Reste d’une division',
      round: 'Arrondir',
      factors: 'Facteurs premiers',
      engLeft: 'Exposant plus grand de 3',
      engRight: 'Exposant plus petit de 3',
      angleUnit: 'Unité d’angle d’une valeur',
      decimal: 'Changer la forme du résultat',
      formulas: 'Formules',
      enter: 'Valider la valeur',
      ok: 'Enregistrer la formule',
      again: 'Recommencer la formule',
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
      root: 'Racine a-ième',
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
      left: 'Fonctions hyperboliques, base au choix, entiers, arrondi, ENG',
      right: 'Dénombrement, hasard, diviseurs, réciproques, degrés-minutes-secondes, base e et 3',
      memory: 'Mémoire et variables',
      complex: 'Nombres complexes, unité d’angle, base 2 et chiffres hex',
    },
    views: { close: 'Fermer' },
    settings: {
      reset: {
        title: 'Réinitialiser',
        defaults: 'Revenir aux réglages de départ',
        defaultsHint:
          'Mode d’angle, format des nombres, décimales, nombres complexes et langue comme au ' +
          'premier démarrage. Les données restent.',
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
      decimals: 'Décimales',
      complexFormat: 'Nombres complexes',
      language: 'Langue',
      languageAuto: 'Automatique',
      values: {
        auto: 'Automatique',
        DEG: 'Degrés (DEG)',
        RAD: 'Radians (RAD)',
        GON: 'Grades (GON)',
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
      hint: 'Saisissez les valeurs une à une et validez avec « Entrée ». ◂ revient, AC arrête.',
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
        cosineRule: 'Loi des cosinus (Al-Kashi)',
        heron: 'Triangle par trois côtés (Héron)',
        toPolar: 'Cartésien → polaire',
        toRect: 'Polaire → cartésien',
        normal: 'Loi normale',
        stadiaHeight: 'Tachéométrie : dénivelé',
        stadiaDistance: 'Tachéométrie : distance',
        drop: 'Chute avec vitesse initiale (s, m)',
        centrifugal: 'Force centrifuge',
        elastic: 'Énergie d’un ressort',
        pendulum: 'Pendule simple',
        spring: 'Masse sur un ressort',
        doppler: 'Effet Doppler',
        resistance: 'Résistance d’un conducteur',
        coulomb: 'Loi de Coulomb',
        magneticForce: 'Force sur un conducteur dans un champ magnétique',
        rcVoltage: 'Circuit RC : tension aux bornes de R',
        gain: 'Gain en tension (dB)',
        impedanceSeries: 'Impédance de R, L, C en série',
        impedanceParallel: 'Impédance de R, L, C en parallèle',
        resonance: 'Circuit LC : fréquence propre',
        bernoulli: 'Équation de Bernoulli',
        gasPressure: 'Gaz parfait : pression (mol, K, m³)',
        fahrenheit: 'Fahrenheit ⇄ Celsius',
        mile: 'Mile ⇄ kilomètre',
        inch: 'Pouce ⇄ centimètre',
        foot: 'Pied ⇄ mètre',
        yard: 'Yard ⇄ mètre',
        pound: 'Livre ⇄ kilogramme',
        ounce: 'Once ⇄ gramme',
        gallonUS: 'Gallon (USA) ⇄ litre',
        mph: 'Miles par heure ⇄ km/h',
        psi: 'psi ⇄ bar',
        kcal: 'Kilocalorie ⇄ kilojoule',
        horsepower: 'Cheval-vapeur ⇄ kilowatt',
        kmh: 'km/h ⇄ m/s',
        kwh: 'Kilowattheure ⇄ mégajoule',
        kelvin: 'Celsius ⇄ kelvin',
        gallonUK: 'Gallon (R.-U.) ⇄ litre',
        nauticalMile: 'Mille marin ⇄ kilomètre',
        knot: 'Nœud ⇄ km/h',
        atm: 'Atmosphère ⇄ hectopascal',
        mmHg: 'mmHg ⇄ hectopascal',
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
          'C₀ = 1000, p = 5 (sans %), n = 2 : Cₙ = 1000·1,05² = 1102,5.',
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
          'N₀ = 100, E = 100 (sans %), n = 10 : N = 100·2¹⁰ = 102400.',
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
        cosineRule: [
          'Calcule le côté a d’un triangle quelconque à partir des côtés b et c et de l’angle α ' +
            'qu’ils forment. L’angle est pris dans le mode d’angle choisi.',
          'a = √(b² + c² − 2·b·c·cos α). Pour α = 90°, cos α vaut 0 et il reste le théorème de ' +
            'Pythagore.',
          'b = 5, c = 8, α = 60° (DEG) : a = √(25 + 64 − 40) = √49 = 7.',
        ],
        heron: [
          'Aire A d’un triangle dont on ne connaît que les trois côtés a, b et c.',
          'A = √(s·(s − a)·(s − b)·(s − c)) avec le demi-périmètre s = (a + b + c) ÷ 2. Si un ' +
            'côté est plus long que les deux autres réunis, ce triangle n’existe pas et le ' +
            'résultat est un nombre imaginaire.',
          'a = 3, b = 4, c = 5 : s = 6, A = √(6·3·2·1) = √36 = 6.',
        ],
        toPolar: [
          'Convertit un point (x ; y) en coordonnées polaires : r est sa distance à l’origine, φ ' +
            'l’angle avec l’axe des x, dans le mode d’angle choisi.',
          'r = √(x² + y²), et φ est l’angle du nombre complexe x + y·i (touche arg). Ainsi φ est ' +
            'juste dans les quatre quadrants, contrairement à arctan(y ÷ x).',
          'x = 3, y = 4 (DEG) : r = 5 et φ ≈ 53,13°.',
        ],
        toRect: [
          'Convertit des coordonnées polaires en x et y : r est la distance à l’origine, φ ' +
            'l’angle avec l’axe des x, dans le mode d’angle choisi.',
          'x = r·cos φ et y = r·sin φ.',
          'r = 10, φ = 60° (DEG) : x = 5 et y ≈ 8,66.',
        ],
        normal: [
          'Loi normale centrée réduite (moyenne 0, écart-type 1). P est la part de toutes les ' +
            'valeurs inférieures à x, Q la part comprise entre 0 et x. Pour une autre loi ' +
            'normale, calculez d’abord x = (valeur − moyenne) ÷ écart-type.',
          'P = Φ(x) est l’aire sous la courbe en cloche à gauche de x, Q = Φ(|x|) − ½. La part ' +
            'au-dessus de x vaut 1 − P. Le calcul utilise une série et, très loin, une fraction ' +
            'continue ; tous les chiffres affichés sont exacts.',
          'x = 1 : P ≈ 0,8413 et Q ≈ 0,3413. Environ 84 % des valeurs sont donc inférieures à la ' +
            'moyenne + 1 écart-type.',
        ],
        stadiaHeight: [
          'Topographie au tachéomètre avec une mire : dénivelé h jusqu’à la mire. l est la ' +
            'longueur lue sur la mire entre les traits stadimétriques, α l’angle vertical de la ' +
            'visée, K et C sont les constantes de l’appareil (le plus souvent K = 100 et C = 0).',
          'h = ½·K·l·sin(2·α) + C·sin α. L’angle est pris dans le mode d’angle choisi.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG) : h = 75·sin 60° ≈ 64,95 m.',
        ],
        stadiaDistance: [
          'Topographie au tachéomètre avec une mire : distance horizontale d jusqu’à la mire. l ' +
            'est la longueur lue sur la mire entre les traits stadimétriques, α l’angle vertical ' +
            'de la visée, K et C sont les constantes de l’appareil (le plus souvent K = 100 et C ' +
            '= 0).',
          'd = K·l·cos² α + C·cos α. Avec une visée horizontale (α = 0), d = K·l + C.',
          'K = 100, C = 0, l = 1,5 m, α = 30° (DEG) : d = 150·0,75 = 112,5 m.',
        ],
        drop: [
          'Lancer vertical vers le bas sans frottement de l’air : distance d (en m) après le ' +
            'temps t (en s), si le corps part avec la vitesse v₀ (en m/s).',
          'd = v₀·t + g·t² ÷ 2 avec l’accélération de la pesanteur g = 9,80665 m/s². Avec v₀ = ' +
            '0, c’est la chute libre.',
          'v₀ = 5, t = 2 : d = 10 + 9,80665·4 ÷ 2 ≈ 29,61 m.',
        ],
        centrifugal: [
          'Force F qui maintient un corps de masse m sur un cercle de rayon r à la vitesse v. ' +
            'Avec m en kg, v en m/s et r en m, F est en newtons (N).',
          'F = m·v² ÷ r. Deux fois plus vite, c’est quatre fois plus de force.',
          'Une voiture avec m = 1000 et v = 20 (72 km/h) dans un virage de r = 50 : F = 1000·400 ' +
            '÷ 50 = 8000 N.',
        ],
        elastic: [
          'Énergie E emmagasinée dans un ressort allongé ou comprimé de la longueur x. k est la ' +
            'raideur du ressort en N/m ; avec x en m, E est en joules (J).',
          'E = k·x² ÷ 2 (loi de Hooke).',
          'k = 200, x = 0,1 : E = 200·0,01 ÷ 2 = 1 J.',
        ],
        pendulum: [
          'Période T (en s) d’un pendule simple de longueur l (en m) pour de petites ' +
            'oscillations. La masse ne joue aucun rôle.',
          'T = 2π·√(l ÷ g) avec g = 9,80665 m/s².',
          'l = 1 : T ≈ 2,006 s. Un pendule de 1 m met environ 2 secondes pour un aller-retour.',
        ],
        spring: [
          'Période T (en s) d’une masse m (en kg) accrochée à un ressort de raideur k (en N/m).',
          'T = 2π·√(m ÷ k). Avec une masse quatre fois plus grande, l’oscillation est deux fois ' +
            'plus lente.',
          'm = 0,5, k = 200 : T = 2π·√0,0025 = 2π·0,05 ≈ 0,314 s.',
        ],
        doppler: [
          'Fréquence f entendue par un observateur quand la source du son ou l’observateur se ' +
            'déplace. f₀ est la fréquence émise, c la vitesse du son (environ 340 m/s dans ' +
            'l’air), v₁ la vitesse de la source, v₂ celle de l’observateur.',
          'f = f₀·(c − v₂) ÷ (c − v₁). Les deux vitesses sont positives dans le sens de la ' +
            'source vers l’observateur : si la source s’approche de l’observateur, v₁ est ' +
            'positive ; s’il va vers elle, v₂ est négative.',
          'f₀ = 440, c = 340, v₁ = 20, v₂ = 0 : f = 440·340 ÷ 320 = 467,5 Hz, le son paraît plus ' +
            'aigu.',
        ],
        resistance: [
          'Résistance R (en Ω) d’un fil de longueur l (en m), de section A (en m²) et de ' +
            'résistivité ρ (en Ω·m).',
          'R = ρ·l ÷ A. Avec ρ en Ω·mm²/m et A en mm², le résultat est le même.',
          'Cuivre, ρ = 0,017 Ω·mm²/m, l = 100 m, A = 1,5 mm² : R = 0,017·100 ÷ 1,5 ≈ 1,13 Ω.',
        ],
        coulomb: [
          'Force F (en N) entre deux charges ponctuelles Q₁ et Q₂ (en C) à la distance r (en m). ' +
            'Un résultat positif signifie une répulsion, un résultat négatif une attraction.',
          'F = Q₁·Q₂ ÷ (4π·ε₀·r²) avec la constante électrique ε₀ ≈ 8,854·10⁻¹² F/m.',
          'Q₁ = 1·10⁻⁶, Q₂ = 2·10⁻⁶, r = 0,1 : F ≈ 1,8 N.',
        ],
        magneticForce: [
          'Force F (en N) sur un conducteur de longueur l (en m) parcouru par le courant I (en ' +
            'A) dans le champ magnétique B (en T). α est l’angle entre le conducteur et le ' +
            'champ, dans le mode d’angle choisi.',
          'F = I·B·l·sin α. La force est maximale quand le conducteur est perpendiculaire au ' +
            'champ (α = 90°).',
          'I = 5, B = 0,2, l = 0,3, α = 30° (DEG) : F = 5·0,2·0,3·0,5 = 0,15 N.',
        ],
        rcVoltage: [
          'Un condensateur C (en F) se charge à travers une résistance R (en Ω) sous la tension ' +
            'U₀. U(t) est la tension aux bornes de la résistance après le temps t (en s).',
          'U(t) = U₀·e^(−t ÷ (R·C)). Au bout du temps R·C, elle est tombée à environ 37 %. La ' +
            'même formule donne la tension du condensateur quand il se décharge dans R.',
          'U₀ = 12, R = 1000, C = 0,001, t = 1 : R·C = 1 s, donc U(t) = 12 ÷ e ≈ 4,41 V.',
        ],
        gain: [
          'Gain G d’un amplificateur en décibels (dB), à partir de la tension d’entrée U₁ et de ' +
            'la tension de sortie U₂.',
          'G = 20·log(U₂ ÷ U₁) avec le logarithme décimal. Dix fois la tension donne 20 dB ; une ' +
            'atténuation donne des valeurs négatives.',
          'U₁ = 1, U₂ = 100 : G = 20·log 100 = 40 dB.',
        ],
        impedanceSeries: [
          'Impédance Z (en Ω) d’une résistance R (Ω), d’une bobine L (H) et d’un condensateur C ' +
            '(F) en série à la fréquence f (Hz).',
          'Z = √(R² + (2π·f·L − 1 ÷ (2π·f·C))²). À la fréquence propre, bobine et condensateur ' +
            'se compensent et il reste Z = R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶ : 2π·f·L ≈ 157,1 et 1 ÷ (2π·f·C) ≈ 318,3, donc ' +
            'Z ≈ 189,7 Ω.',
        ],
        impedanceParallel: [
          'Impédance Z (en Ω) d’une résistance R (Ω), d’une bobine L (H) et d’un condensateur C ' +
            '(F) en parallèle à la fréquence f (Hz).',
          'Z = 1 ÷ √((1 ÷ R)² + (2π·f·C − 1 ÷ (2π·f·L))²). À la fréquence propre, Z est maximale ' +
            'et égale à R.',
          'R = 100, f = 50, L = 0,5, C = 10·10⁻⁶ : Z ≈ 95,17 Ω.',
        ],
        resonance: [
          'Fréquence propre f (en Hz) d’un circuit formé d’une bobine L (en H) et d’un ' +
            'condensateur C (en F).',
          'f = 1 ÷ (2π·√(L·C)) (formule de Thomson).',
          'L = 0,1, C = 10·10⁻⁶ : f ≈ 159,2 Hz.',
        ],
        bernoulli: [
          'Énergie C par kilogramme d’un liquide en écoulement (en J/kg). Le long d’une ligne de ' +
            'courant, elle reste la même s’il n’y a pas de frottement. v est la vitesse (m/s), p ' +
            'la pression (Pa), ρ la masse volumique (kg/m³) et h la hauteur (m).',
          'C = v² ÷ 2 + p ÷ ρ + g·h avec g = 9,80665 m/s². Calculez C en deux points : si les ' +
            'valeurs sont égales, pression, vitesse et hauteur sont cohérentes.',
          'Eau : v = 2, p = 100000, ρ = 1000, h = 5 : C = 2 + 100 + 49,03 ≈ 151,03 J/kg.',
        ],
        gasPressure: [
          'Pression p (en Pa) d’un gaz parfait de quantité n (mol), de température T (K) et de ' +
            'volume V (m³). T = °C + 273,15 ; 1 l = 0,001 m³.',
          'p = n·R·T ÷ V avec la constante des gaz R = 8,314 J/(mol·K).',
          '2 mol à 300 K dans 50 l (V = 0,05) : p = 2·8,314·300 ÷ 0,05 ≈ 99774 Pa, environ 1 bar.',
        ],
        fahrenheit: [
          'Convertit les températures entre degrés Fahrenheit (°F), utilisés aux États-Unis, et ' +
            'degrés Celsius (°C). Vous saisissez un nombre x et obtenez les deux sens.',
          '°C = (x − 32)·5⁄9 lit x en °F, °F = x·9⁄5 + 32 lit x en °C. L’eau gèle à 0 °C = 32 °F ' +
            'et bout à 100 °C = 212 °F.',
          'x = 50 : 50 °F font 10 °C, et 50 °C font 122 °F.',
        ],
        mile: [
          'Convertit les miles (mi) en kilomètres et les kilomètres en miles. Il s’agit du mile ' +
            'terrestre des États-Unis et du Royaume-Uni.',
          '1 mi = 1,609344 km, exactement, par définition. km = x·1,609344 lit x en miles, mi = ' +
            'x ÷ 1,609344 lit x en kilomètres.',
          'x = 5 : 5 mi font 8,04672 km, et 5 km font environ 3,107 mi.',
        ],
        inch: [
          'Convertit les pouces (in) en centimètres et inversement. On mesure en pouces, par ' +
            'exemple, les écrans et les roues de vélo.',
          '1 in = 2,54 cm, exactement, par définition. cm = x·2,54 lit x en pouces, in = x ÷ ' +
            '2,54 lit x en centimètres.',
          'x = 10 : 10 in font 25,4 cm, et 10 cm font environ 3,937 in.',
        ],
        foot: [
          'Convertit les pieds (ft) en mètres et inversement. Un pied vaut 12 pouces. On donne ' +
            'en pieds la taille des personnes aux États-Unis et l’altitude de vol en aviation.',
          '1 ft = 0,3048 m, exactement, par définition. m = x·0,3048 lit x en pieds, ft = x ÷ ' +
            '0,3048 lit x en mètres.',
          'x = 6 : 6 ft font 1,8288 m, et 6 m font environ 19,69 ft.',
        ],
        yard: [
          'Convertit les yards (yd) en mètres et inversement. Un yard vaut 3 pieds. On mesure en ' +
            'yards, par exemple, au football américain et au golf.',
          '1 yd = 0,9144 m, exactement, par définition. m = x·0,9144 lit x en yards, yd = x ÷ ' +
            '0,9144 lit x en mètres.',
          'x = 100 : 100 yd font 91,44 m, et 100 m font environ 109,36 yd.',
        ],
        pound: [
          'Convertit les livres (lb) en kilogrammes et inversement. C’est la livre des ' +
            'États-Unis et du Royaume-Uni, plus légère que la livre de 500 g du langage courant.',
          '1 lb = 0,45359237 kg, exactement, par définition. kg = x·0,45359237 lit x en livres, ' +
            'lb = x ÷ 0,45359237 lit x en kilogrammes.',
          'x = 150 : 150 lb font environ 68,04 kg, et 150 kg font environ 330,69 lb.',
        ],
        ounce: [
          'Convertit les onces (oz) en grammes et inversement. 16 onces font une livre. Pour ' +
            'l’or et l’argent, on utilise une autre once, l’once troy d’environ 31,1 g.',
          '1 oz = 28,349523125 g, exactement, par définition. g = x·28,349523125 lit x en onces, ' +
            'oz = x ÷ 28,349523125 lit x en grammes.',
          'x = 8 : 8 oz font environ 226,8 g, et 8 g font environ 0,2822 oz.',
        ],
        gallonUS: [
          'Convertit les gallons américains (US gal) en litres et inversement. Aux États-Unis, ' +
            'l’essence se vend au gallon. Le gallon britannique est plus grand et a sa propre ' +
            'entrée.',
          '1 US gal = 3,785411784 L, exactement, par définition (231 pouces cubes). L = ' +
            'x·3,785411784 lit x en gallons, US gal = x ÷ 3,785411784 lit x en litres.',
          'x = 10 : 10 US gal font environ 37,85 L, et 10 L font environ 2,642 US gal.',
        ],
        mph: [
          'Convertit les miles par heure (mph) en kilomètres par heure et inversement. Les ' +
            'limitations de vitesse sont indiquées en mph aux États-Unis et au Royaume-Uni.',
          '1 mph = 1,609344 km/h, exactement, par définition. km/h = x·1,609344 lit x en mph, ' +
            'mph = x ÷ 1,609344 lit x en km/h.',
          'x = 60 : 60 mph font environ 96,56 km/h, et 60 km/h font environ 37,28 mph.',
        ],
        psi: [
          'Convertit la pression de psi (livres par pouce carré) en bars et inversement. Aux ' +
            'États-Unis, la pression des pneus se donne en psi.',
          '1 psi ≈ 0,0689476 bar. C’est le poids d’une livre sur un pouce carré ; la ' +
            'calculatrice utilise la valeur exacte. Le résultat bar lit x en psi, le résultat ' +
            'psi lit x en bars.',
          'x = 30 : 30 psi font environ 2,068 bar, et 30 bar font environ 435,1 psi.',
        ],
        kcal: [
          'Convertit les kilocalories (kcal) en kilojoules et inversement, par exemple pour ' +
            'l’énergie des aliments. Dans la vie courante, on dit souvent seulement « calories ».',
          '1 kcal = 4,184 kJ. C’est la calorie de la chimie et de la nutrition ; la technique en ' +
            'connaît aussi une de 4,1868 kJ. kJ = x·4,184 lit x en kcal, kcal = x ÷ 4,184 lit x ' +
            'en kJ.',
          'x = 500 : 500 kcal font 2092 kJ, et 500 kJ font environ 119,5 kcal.',
        ],
        horsepower: [
          'Convertit les chevaux-vapeur (ch) en kilowatts et inversement, comme pour les moteurs ' +
            'de voiture. Le horsepower des États-Unis (hp) est un peu plus grand : 1 hp ≈ 0,7457 ' +
            'kW.',
          '1 ch = 0,73549875 kW, exactement, par définition : soulever 75 kg d’un mètre en une ' +
            'seconde. kW = x·0,73549875 lit x en ch, ch = x ÷ 0,73549875 lit x en kW.',
          'x = 100 : 100 ch font environ 73,55 kW, et 100 kW font environ 135,96 ch.',
        ],
        kmh: [
          'Convertit les kilomètres par heure en mètres par seconde et inversement. En physique, ' +
            'on calcule en m/s.',
          '1 m/s = 3,6 km/h, car une heure compte 3600 s et un kilomètre 1000 m. m/s = x ÷ 3,6 ' +
            'lit x en km/h, km/h = x·3,6 lit x en m/s.',
          'x = 72 : 72 km/h font 20 m/s, et 72 m/s font 259,2 km/h.',
        ],
        kwh: [
          'Convertit les kilowattheures (kWh), l’unité de la facture d’électricité, en ' +
            'mégajoules et inversement.',
          '1 kWh = 3,6 MJ : 1000 W pendant une heure font 1000 W·3600 s. MJ = x·3,6 lit x en ' +
            'kWh, kWh = x ÷ 3,6 lit x en MJ.',
          'x = 10 : 10 kWh font 36 MJ, et 10 MJ font environ 2,778 kWh.',
        ],
        kelvin: [
          'Convertit les degrés Celsius en kelvins (K) et inversement. Le kelvin compte à partir ' +
            'du zéro absolu et sert en physique et en chimie, par exemple pour le gaz parfait.',
          'K = x + 273,15 lit x en °C, °C = x − 273,15 lit x en kelvins. Les pas sont égaux : un ' +
            'écart de 1 K est un écart de 1 °C.',
          'x = 20 : 20 °C font 293,15 K, et 20 K font −253,15 °C.',
        ],
        gallonUK: [
          'Convertit les gallons britanniques (UK gal), dits aussi impériaux, en litres et ' +
            'inversement. Le gallon britannique est plus grand d’environ un cinquième que le ' +
            'gallon américain.',
          '1 UK gal = 4,54609 L, exactement, par définition. L = x·4,54609 lit x en gallons, UK ' +
            'gal = x ÷ 4,54609 lit x en litres.',
          'x = 10 : 10 UK gal font 45,4609 L, et 10 L font environ 2,2 UK gal.',
        ],
        nauticalMile: [
          'Convertit les milles marins (NM) en kilomètres et inversement. On les utilise en ' +
            'navigation maritime et aérienne. Un mille marin vaut à peu près une minute d’arc ' +
            'sur le globe.',
          '1 NM = 1,852 km, exactement, par définition. km = x·1,852 lit x en milles marins, NM ' +
            '= x ÷ 1,852 lit x en kilomètres.',
          'x = 10 : 10 NM font 18,52 km, et 10 km font environ 5,4 NM.',
        ],
        knot: [
          'Convertit les nœuds (kn) en kilomètres par heure et inversement. Un nœud est un mille ' +
            'marin par heure : la vitesse des navires, des avions et du vent.',
          '1 kn = 1,852 km/h, exactement, par définition. km/h = x·1,852 lit x en nœuds, kn = x ' +
            '÷ 1,852 lit x en km/h.',
          'x = 20 : 20 kn font 37,04 km/h, et 20 km/h font environ 10,8 kn.',
        ],
        atm: [
          'Convertit l’atmosphère normale (atm), la pression moyenne de l’air au niveau de la ' +
            'mer, en hectopascals et inversement. 1 hPa vaut 1 mbar.',
          '1 atm = 1013,25 hPa = 101325 Pa, exactement, par définition. hPa = x·1013,25 lit x en ' +
            'atm, atm = x ÷ 1013,25 lit x en hPa.',
          'x = 2 : 2 atm font 2026,5 hPa, et 2 hPa font environ 0,001974 atm.',
        ],
        mmHg: [
          'Convertit les millimètres de mercure (mmHg), l’unité de la tension artérielle, en ' +
            'hectopascals et inversement. 760 mmHg font presque exactement une atmosphère.',
          '1 mmHg ≈ 1,33322 hPa ; la calculatrice utilise la valeur exacte 1,33322387415. Le ' +
            'résultat hPa lit x en mmHg, le résultat mmHg lit x en hPa.',
          'x = 120 : 120 mmHg font environ 159,99 hPa, et 120 hPa font environ 90,01 mmHg.',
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
        voltage0: 'U₀',
        voltageT: 'U(t)',
        voltageIn: 'U₁',
        voltageOut: 'U₂',
        springConstant: 'k',
        liter: 'L',
        nauticalMile: 'NM',
        metricHorsepower: 'ch',
      },
      tabs: {
        math: 'Maths', physics: 'Phys.', chemistry: 'Chimie', biology: 'Bio', units: 'Unités',
        own: 'Perso',
      },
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
          'D’abord la valeur, puis la touche',
          'Les fonctions comme √, sin ou log calculent avec la valeur située à gauche du curseur ' +
            ': tapez 9 puis √ ; √(9) apparaît, avec aussitôt le résultat 3. S’il n’y a pas de ' +
            'valeur à cet endroit, la touche ne fait rien.',
          'Pour mettre tout un calcul dans la fonction, placez-le entre parenthèses : (2 + 3) ' +
            'puis √ donnent √(2+3). Le signe appartient toujours au nombre : 5, ± puis √ donnent ' +
            '√(−5), et 2, ± puis x² donnent (−2)², soit 4. Pour −(2²), il faut des parenthèses.',
          'Après =, ces touches continuent elles aussi avec le résultat.',
        ],
        [
          'Corriger',
          'DEL efface à gauche du curseur, AC toute la saisie. Déplacez le curseur avec ◂ et ▸, ' +
            'ou touchez la saisie.',
        ],
        [
          'Faire glisser les rangées du milieu',
          'Les trois rangées du milieu s’échangent : balayez avec le doigt, ou faites glisser ' +
            'avec la souris. La rangée du haut reste.',
          'Vers la droite : Int, mod, rnd, p·q et les touches pour ENG ; en dessous sinh, cosh, ' +
            'tanh et les touches avec votre propre base a (ₐ√x, aˣ, ₐlog x).',
          'Vers la gauche : n!, nCr, nPr, rand, pgcd, ppcm ; en dessous arcsin, arccos, arctan, ' +
            '°′″ et ₃√, x³, ln, eˣ.',
          'Vers le bas : la mémoire M, les variables et arsinh, arcosh, artanh.',
          'Vers le haut : les nombres complexes, DRG, ₂log x, 2ˣ et les chiffres hex A–F.',
          'Après une touche, la page de départ revient d’elle-même. Seuls °′″, DRG, les touches ' +
            'pour ENG et les chiffres hex gardent leur page.',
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
          'Un nombre mixte se tape avec a/b deux fois : 2 a/b 1 a/b 3 vaut 2 1⁄3.',
          'Le résultat est une fraction, et un nombre mixte si vous en avez tapé un. ½⇄0,5 passe ' +
            'du nombre mixte à la fraction, puis au nombre décimal. Avec des racines, sin ou π, ' +
            'le résultat devient décimal.',
        ],
        [
          'Puissances, racines, logarithmes',
          'x² et x³ élèvent le nombre précédent à la puissance 2 ou 3 ; √ et ₃√ en prennent la ' +
            'racine. Pour aˣ, le nombre précédent est l’exposant x, et la touche demande la base ' +
            'avec « a = » : 10, aˣ, 2 puis « Entrée » donnent 2^10, soit 1024. ₐ√x demande de ' +
            'même l’indice de la racine : 8, ₐ√x, 3 puis « Entrée » donnent ₃√8, soit 2.',
          'log demande « 10 puissance combien ? », ln « e puissance combien ? » et ₂log x « 2 ' +
            'puissance combien ? », toujours pour le nombre précédent. Avec ₐlog x, vous ' +
            'choisissez la base, et la touche la demande : 81, ₐlog x, 3 puis « Entrée » donnent ' +
            '₃log81, soit 4, car 3⁴ = 81.',
        ],
        [
          'Trigonométrie',
          'En haut, vous voyez si les angles sont en DEG (degrés, un tour = 360°), en RAD ' +
            '(radians, un tour = 2π) ou en GON (grades, un tour = 400) ; la touche passe au ' +
            'suivant. À l’école, on utilise surtout DEG.',
          'sin, cos et tan donnent pour un angle le rapport de deux côtés d’un triangle ' +
            'rectangle : tapez d’abord l’angle, puis la touche ; 30 puis sin donnent sin(30) = ' +
            '0,5. arcsin, arccos et arctan retrouvent l’angle. Maintenez une touche pour voir le ' +
            'dessin.',
          'La touche DRG (vers le haut) écrit deg, rad ou gon derrière une seule valeur : sin(30 ' +
            'deg) vaut 0,5 dans tous les modes d’angle.',
        ],
        [
          'Degrés, minutes, secondes',
          'La touche °′″ (vers la gauche) écrit tour à tour °, ′ et ″, par exemple 2°30′15″. ' +
            'Pressée de nouveau aussitôt, elle change le symbole : 30° devient 30′, puis 30″.',
          'Elle sert aussi pour les durées : 1°45′ + 50′ donne 2°35′0″, soit 2 heures 35 ' +
            'minutes. Après =, la touche affiche un résultat sous cette forme, et ½⇄0,5 de ' +
            'nouveau en nombre décimal.',
          'Les symboles écrivent seulement un nombre : 2°30′ vaut 2,5. Le mode d’angle ne change ' +
            'pas.',
        ],
        [
          'Factorielle et dénombrement',
          'n! = 1×2×…×n. nCr compte les choix sans ordre, comme au loto : 49 nCr 6 = 13983816. ' +
            'nPr compte les choix où l’ordre compte.',
        ],
        [
          'Entiers, arrondi, hasard',
          'Int prend la partie avant la virgule. mod donne le reste d’une division : 7 mod 3 ' +
            'vaut 1. pgcd et ppcm se placent entre leurs deux nombres, comme mod : 12 pgcd 18 ' +
            'vaut 6, 4 ppcm 6 vaut 12.',
          'p·q décompose un résultat entier en facteurs premiers : 360 = 2³×3²×5. Pressée de ' +
            'nouveau, elle réaffiche le nombre.',
          'rnd arrondit tout ce qui précède au nombre de décimales indiqué après : 1 ÷ 3 rnd 2 ' +
            'vaut 0,33. Sous ⚙, vous pouvez aussi fixer « Décimales » : seul l’affichage est ' +
            'alors arrondi, le calcul reste exact et la touche NORM montre le nombre de ' +
            'décimales.',
          'rand donne un nombre aléatoire de 0 à 0,999. Un dé : Int(rand×6)+1.',
        ],
        [
          'Mémoire et variables',
          'Faites glisser les rangées du milieu vers le bas. MS met le résultat dans la mémoire ' +
            'M, M+ ajoute, M− soustrait, MR place M dans la saisie, MC vide M.',
          'STO puis A, B, C, D, X ou Y enregistre dans une variable. Les touches montrent les ' +
            'valeurs. La touche « A–Y » vide toutes les variables.',
          'S’il reste un calcul dans la saisie, MS, M+, M− et STO le calculent d’abord, comme =.',
        ],
        [
          'Historique',
          'La touche « Historique » en haut montre les derniers calculs. Touchez-en un pour le ' +
            'remettre dans la saisie.',
          'Un petit DEG, RAD ou GON signale un calcul avec des angles fait dans un autre mode ' +
            'd’angle que le mode actuel.',
        ],
        [
          'Nombres complexes',
          'i est le nombre tel que i² = −1. Grâce à lui, √(−4) a un résultat : 2i. Balayez vers ' +
            'le haut pour les touches.',
          'La touche du haut (a+bi ou r∠φ) choisit : partie réelle et imaginaire, ou longueur et ' +
            'angle. Les nombres réels ne changent pas.',
          'Quand vous tapez 3 + 4i, la calculatrice met le nombre entre parenthèses au moment du ' +
            'i : partie réelle et partie imaginaire vont ensemble, et ce qui suit calcule avec ' +
            'le nombre entier. Ainsi, 3 + 4i puis |z| donnent la longueur 5.',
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
            'Phys., Chimie, Bio, Unités (conversions) et les vôtres. Choisissez-en une : la ' +
            'calculatrice demande les valeurs une à une. Tapez chacune puis « Entrée ». Une ' +
            'valeur peut aussi être un calcul.',
          'Le ? derrière une formule montre à quoi elle sert, comment on calcule et un exemple.',
          '◂ revient d’une valeur, AC quitte la formule. Après la dernière valeur, le résultat ' +
            's’affiche, avec la formule pq les deux solutions. Ans est alors la première. Un ' +
            'signe d’opération continue ensuite avec Ans ; un chiffre ou « Entrée » relance la ' +
            'formule.',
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
          'En format ENG, ◂ENG et ENG▸ (vers la droite) déplacent la virgule du résultat de ' +
            'trois rangs.',
        ],
        [
          'Nombres hexadécimaux',
          'Au format HEX, on calcule en base 16, avec les chiffres 0–9 et A–F (A = 10, F = 15). ' +
            'A à F sont sur la page obtenue en balayant vers le haut, sur ordinateur tapez a à f.',
          'HEX n’affiche que des nombres entiers. Chaque nombre hex porte un 0x gris, sans lui ' +
            'un nombre est décimal. Un nombre tapé garde sa base quand le format change.',
        ],
        [
          'Une explication pour les touches',
          'Maintenez une touche : vous voyez ce qu’elle fait, avec un exemple. La touche n’agit ' +
            'pas pendant ce temps.',
          'Les chiffres et les signes d’opération du bloc du bas n’ont pas d’explication : ils ' +
            's’écrivent aussi avec un appui long.',
        ],
        [
          'Clavier',
          'Sur ordinateur, vous pouvez aussi taper : chiffres, + − * / (ou x pour ×), ^ et ' +
            'parenthèses, p pour π, ° comme la touche °′″, \' et " pour ′ et ″, Entrée pour =, ' +
            'Échap pour AC.',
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
        Z0: ['Impédance caractéristique du vide', 'Impédance'],
        ke: ['Constante de Coulomb', 'Coulomb'],
        k: ['Constante de Boltzmann', 'Boltzm.'],
        sigma: ['Constante de Stefan-Boltzmann', 'Stefan-B.'],
        c1: ['Première constante de rayonnement', 'Rayonn. 1'],
        c2: ['Deuxième constante de rayonnement', 'Rayonn. 2'],
        alpha: ['Constante de structure fine', 'Str. fine'],
        a0: ['Rayon de Bohr', 'Bohr'],
        re: ['Rayon classique de l’électron', 'Rayon e'],
        lamC: ['Longueur d’onde de Compton de l’électron', 'Compton'],
        lamCp: ['Longueur d’onde de Compton du proton', 'Compt. p'],
        lamCn: ['Longueur d’onde de Compton du neutron', 'Compt. n'],
        Rinf: ['Constante de Rydberg', 'Rydberg'],
        muB: ['Magnéton de Bohr', 'Magnéton'],
        muN: ['Magnéton nucléaire', 'Nucléaire'],
        mue: ['Moment magnétique de l’électron', 'Moment e'],
        mumu: ['Moment magnétique du muon', 'Moment μ'],
        mup: ['Moment magnétique du proton', 'Moment p'],
        mun: ['Moment magnétique du neutron', 'Moment n'],
        gamp: ['Rapport gyromagnétique du proton', 'Gyromag.'],
        Phi0: ['Quantum de flux magnétique', 'Flux'],
        G0: ['Quantum de conductance', 'Conduct.'],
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
        Z0: 'Rapport entre le champ électrique et le champ magnétique d’une onde lumineuse dans ' +
          'le vide : μ₀ × c.',
        ke: 'Force entre deux charges (loi de Coulomb) : F = k_e q₁ q₂ ÷ r².',
        k: 'Relie température et énergie : les particules ont environ l’énergie k_B × T.',
        sigma: 'Un corps noir chaud rayonne la puissance σ A T⁴ (A : surface, T : température).',
        c1: 'Figure dans la loi de Planck pour le rayonnement des corps chauds : 2π h c².',
        c2: 'Se trouve dans l’exposant de la loi de rayonnement de Planck : h c ÷ k_B.',
        alpha: 'Intensité de la force électromagnétique, un nombre pur ≈ 1/137.',
        a0: 'Distance typique de l’électron au noyau dans l’atome d’hydrogène.',
        re: 'La taille qu’aurait l’électron si toute sa masse venait de son champ électrique.',
        lamC: 'Longueur d’onde d’une particule de lumière ayant l’énergie d’un électron au repos ' +
          ': h ÷ (m_e c).',
        lamCp: 'Longueur d’onde d’une particule de lumière ayant l’énergie au repos d’un proton ' +
          ': h ÷ (m_p c).',
        lamCn: 'Longueur d’onde d’une particule de lumière ayant l’énergie au repos d’un neutron ' +
          ': h ÷ (m_n c).',
        Rinf: 'Fixe les couleurs (longueurs d’onde) émises par l’hydrogène.',
        muB: 'Unité naturelle du magnétisme d’un électron.',
        muN: 'Unité naturelle du magnétisme des noyaux.',
        mue: 'Force du minuscule aimant qu’est un électron. Le signe moins indique qu’il pointe ' +
          'à l’opposé du spin.',
        mumu: 'Moment magnétique du muon, environ 207 fois plus petit que celui de l’électron.',
        mup: 'Force de l’aimant qu’est un proton. L’imagerie par résonance magnétique repose sur ' +
          'lui.',
        mun: 'Le neutron, sans charge, est aussi un petit aimant, car il est fait de quarks ' +
          'chargés.',
        gamp: 'Vitesse à laquelle les protons précessent dans un champ magnétique B : pulsation ' +
          '= γ_p × B. Base de l’imagerie par résonance magnétique.',
        Phi0: 'Plus petit flux magnétique à travers un anneau supraconducteur : h ÷ 2e.',
        G0: 'Conductance du fil le plus fin possible, un seul canal quantique : 2e² ÷ h.',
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
      valueFirst: 'D’abord la valeur, puis la touche. Sans valeur devant, elle ne fait rien.',
      // The sides of the right triangle.
      triangle: { opposite: 'côté opposé', adjacent: 'côté adjacent',
        hypotenuse: 'hypoténuse' },
      // By the id of a key; "variable" and "hex" stand for all of them. The keys of the
      // number block have none: holding them types.
      keys: {
        constants: 'Constantes de la nature et autres valeurs fixes, classées par domaine. ' +
          'Touchez-en une pour l’insérer.',
        angle: 'Comment les angles sont mesurés. DEG : en degrés, un tour vaut 360°. RAD : en ' +
          'radians, un tour vaut 2π. GON : en grades (gon), un tour vaut 400.',
        format: 'Comment les résultats s’écrivent : normal, scientifique (SCI : un chiffre avant ' +
          'la virgule × 10ⁿ) ou ingénieur (ENG : n de trois en trois). HEX affiche et lit ' +
          'des entiers en base 16 ; A à F sont sur la page du bas.',
        complexFormat: 'Comment les résultats complexes s’affichent : a+bi, ou longueur et angle ' +
          'r∠φ. Les réels ne changent pas.',
        history: 'Montre les derniers calculs. Touchez-en un pour le remettre dans la saisie.',
        guide: 'Aide, infos sur l’application, réglages et installation.',
        reciprocal: '1 divisé par le nombre précédent. De 4 on obtient un quart.',
        fraction: 'Barre de fraction : numérateur, a/b, puis dénominateur. Elle lie plus fort ' +
          'que × et ÷. Deux fois, elle donne un nombre mixte : 2 a/b 1 a/b 3 vaut 2 1⁄3. Avec ' +
          'racines, sin et autres, le résultat est décimal.',
        random: 'Un nombre aléatoire de 0 à 0,999. L’aperçu le montre déjà, = prend exactement ' +
          'celui-ci, un autre = relance. Un dé : Int(rand×6)+1.',
        gcd: 'Plus grand commun diviseur de deux nombres entiers : le plus grand nombre qui ' +
          'divise les deux. La touche se place entre les deux nombres.',
        lcm: 'Plus petit commun multiple de deux nombres entiers : le plus petit nombre ' +
          'divisible par les deux. La touche se place entre les deux nombres.',
        int: 'La partie avant la virgule : 2,7 donne 2, −2,7 donne −2.',
        remainder: 'Ce qui reste d’une division : 7 mod 3 vaut 1, car 7 = 2×3 + 1. La touche se ' +
          'place entre les deux nombres.',
        round: 'Arrondit tout ce qui précède au nombre de décimales indiqué après la touche. À ' +
          'partir de 5, on arrondit vers le haut. On continue le calcul avec le résultat arrondi.',
        factors: 'Affiche un résultat entier comme produit de nombres premiers, puis de nouveau ' +
          'comme nombre : 360 = 2³×3²×5. Pour les entiers de 2 à 10¹².',
        engLeft: 'Seulement en format ENG : la virgule du résultat se déplace de trois rangs ' +
          'vers la gauche et l’exposant augmente de 3. 12,3×10³ devient 0,0123×10⁶.',
        engRight: 'Seulement en format ENG : la virgule du résultat se déplace de trois rangs ' +
          'vers la droite et l’exposant diminue de 3. 12,3×10³ devient 12300.',
        angleUnit: 'Indique pour une seule valeur dans quelle unité l’angle est donné, quel que ' +
          'soit le mode d’angle : deg (degrés), rad (radians) ou gon (grades). Pressée de ' +
          'nouveau, elle change l’unité.',
        sexagesimal: 'Nombres en degrés (ou heures), minutes et secondes : 2°30′ vaut 2,5. La ' +
          'touche écrit tour à tour °, ′ et ″ ; pressée de nouveau aussitôt, elle change le ' +
          'symbole. Après =, elle affiche ainsi le résultat. Le mode d’angle ne change pas.',
        decimal: 'Affiche le résultat sous sa forme suivante : fraction, nombre mixte, nombre ' +
          'décimal et, après °′″, degrés avec minutes et secondes. Après la saisie suivante, la ' +
          'première forme revient.',
        hex: 'Les chiffres A à F (10 à 15) du format HEX. Hors de HEX, ils sont bloqués, comme ' +
          'la virgule et EXP en HEX.',
        formulas: 'Formules de maths, physique, chimie et biologie, conversions d’unités, et les ' +
          'vôtres : choisissez-en une, saisissez les valeurs une à une et validez avec « Entrée ' +
          '». ◂ revient, AC arrête. Ans est ensuite le premier résultat.',
        factorial: 'n! = 1×2×…×n, le nombre d’ordres de n objets. Pour les entiers à partir de 0.',
        combinations: 'De combien de façons choisir r parmi n objets quand l’ordre ne compte ' +
          'pas, comme au loto. Saisir n nCr r.',
        permutations: 'De combien de façons choisir r parmi n objets quand l’ordre compte, comme ' +
          'or, argent, bronze. Saisir n nPr r.',
        e: 'Le nombre d’Euler e ≈ 2,718, base de ln et de eˣ, important pour la croissance et la ' +
          'décroissance.',
        sin: 'Le sinus dit la longueur du côté opposé comparée à l’hypoténuse. D’un angle α sort ' +
          'un nombre de −1 à 1.',
        cos: 'Le cosinus dit la longueur du côté adjacent comparée à l’hypoténuse. D’un angle α ' +
          'sort un nombre de −1 à 1.',
        tan: 'La tangente dit la pente : côté opposé sur côté adjacent, aussi ' +
          'sin\u00a0÷\u00a0cos. 45° font une pente de 100 %.',
        percent: 'Divise par 100. Après + ou −, c’est la part du nombre précédent, pratique pour ' +
          'les majorations et les remises : 200−10% vaut 180. À côté de × ou ÷, elle divise ' +
          'seulement par 100 : 200−10%×2 vaut 199,8.',
        pi: 'Pi ≈ 3,14159 : la circonférence d’un cercle divisée par son diamètre.',
        ans: 'Le dernier résultat (answer). Après =, + − × ÷ et les touches de fonction ' +
          'continuent avec lui.',
        sqrt: 'Quel nombre fois lui-même donne cette valeur ? D’un négatif, le résultat est ' +
          'imaginaire : √(−4) = 2i.',
        square: 'Le nombre précédent fois lui-même, comme l’aire d’un carré.',
        log: '« 10 puissance combien donne x ? » log(x) = y signifie 10ʸ = x.',
        exp10: '10 puissance x, la réciproque de log. Pratique pour les très grands et très ' +
          'petits nombres.',
        open: 'Ce qui est entre parenthèses est calculé d’abord. Chaque niveau a sa couleur. À ' +
          'la fin, « ) » peut manquer.',
        close: 'Ferme la dernière parenthèse ouverte. Celles qui vont ensemble ont la même ' +
          'couleur. Une touche de fonction ensuite calcule avec toute la parenthèse.',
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
        root: 'Quel nombre puissance a donne x ? Tapez d’abord x, puis la touche : elle demande ' +
          'a, et « Entrée » valide.',
        power: 'Tapez d’abord x, puis la touche : elle demande a, et « Entrée » valide. 2⁴ ' +
          'signifie 2×2×2×2.',
        logBase: '« a puissance combien donne x ? » Vous choisissez la base a. Tapez d’abord x, ' +
          'puis la touche : elle demande a, et « Entrée » valide.',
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
        i: 'L’unité imaginaire avec i²\u00a0=\u00a0−1. Grâce à elle, √(−1) a une solution. Un ' +
          'nombre comme 3+4i reçoit des parenthèses quand vous tapez i, pour rester groupé.',
        polar: 'Forme polaire r∠φ : nombre complexe de longueur r et d’angle φ. ∠ lie plus fort ' +
          'que × et ÷.',
        log2: '« 2 puissance combien donne x ? » Utile pour les bits : 8 choix demandent 3 bits.',
        exp2: '2 puissance x, la réciproque de ₂log x. Chaque pas double la valeur.',
        cursorLeft: 'Déplace le curseur à gauche. On peut aussi toucher un endroit de la saisie.',
        cursorRight: 'Déplace le curseur à droite. On peut aussi toucher un endroit de la saisie.',
        constantsClose: 'Ferme les constantes sans rien insérer.',
        viewClose: 'Ferme cette vue et montre à nouveau les touches.',
        tabManual: 'Comment marche la calculatrice, pas à pas.',
        tabInfo: 'À propos de Geckulator : adresse web et licence.',
        tabSettings: 'Angles, format des nombres, décimales, nombres complexes et langue.',
        tabInstall: 'Pour que Geckulator démarre comme une application, même sans internet.',
        tabMath: 'Formules de mathématiques : équations, triangles, aires, solides, ' +
          'coordonnées polaires, intérêts, règle de trois, loi normale et topographie.',
        tabPhysics: 'Formules de physique : mouvement, force, énergie, oscillations, ' +
          'électricité, courant alternatif, écoulement et masse volumique.',
        tabChemistry: 'Formules de chimie : quantité de matière, pesée, dilution, gaz et pH.',
        tabBiology: 'Formules de biologie et de labo : PCR, ADN, croissance et génétique.',
        tabUnits: 'Conversion d’unités : température, longueur, masse, volume, vitesse, énergie, ' +
          'pression et puissance. Vous saisissez un nombre et chaque formule donne les deux ' +
          'sens. Les unités courantes et celles des États-Unis viennent en premier.',
        tabOwn: 'Vos propres formules, la dernière utilisée en premier. Ici, vous en créez.',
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
    legal: {
      title: 'Informations légales',
      notice: 'Mentions légales',
      privacy: 'Confidentialité',
      language: 'Les deux pages sont en allemand, avec un court résumé en anglais.',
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
      divisionByZero: 'Division par 0',
      undefinedResult: 'Non défini',
      tooLarge: 'Résultat trop grand',
      numberTooLarge: 'Nombre trop grand',
      hexInteger: 'HEX seulement pour les entiers',
      hexRange: 'Trop grand pour HEX',
      noVariable: 'La formule a besoin d’une variable : A–D, X, Y',
      tooLong: 'Saisie trop longue',
      emptyVariable: 'Variable vide : {detail}',
      factorial: 'n! seulement pour les entiers à partir de 0',
      combinatorics: 'nCr/nPr : seulement des entiers avec 0 ≤ r ≤ n ≤ 10¹⁵',
      angle: 'L’angle doit être réel',
      tangentPole: 'tan n’est pas définie ici',
      realNumber: 'Seulement pour les nombres réels',
      wholeNumber: 'Seulement pour les nombres entiers',
      roundPlaces: 'rnd : un entier de −12 à 12',
      noFactors: 'Facteurs premiers seulement pour les entiers de 2 à 10¹²',
      notAllowed: 'Non autorisé',
      internal: 'Erreur de calcul',
    },
  };

  const chinese = {
    name: '中文',
    htmlLang: 'zh-Hans',
    appTitle: 'Geckulator - 带壁虎的计算器',
    decimalMark: '.',
    keyLabels: {
      history: '历史',
      guide: '帮助',
      conj: 'conj',
      decimal: '½⇄0.5',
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
      angle: '切换角度单位：DEG、RAD 或 GON',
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
      power: 'a 的 x 次方',
      sqrt: '平方根',
      square: '平方',
      percent: '百分号',
      open: '左括号',
      close: '右括号',
      fraction: '分数线',
      sexagesimal: '度、分、秒',
      random: '随机数',
      gcd: '最大公约数',
      lcm: '最小公倍数',
      int: '整数部分',
      remainder: '除法的余数',
      round: '四舍五入',
      factors: '质因数',
      engLeft: '指数加 3',
      engRight: '指数减 3',
      angleUnit: '数值的角度单位',
      decimal: '切换结果的显示形式',
      formulas: '公式',
      enter: '确认数值',
      ok: '保存公式',
      again: '重新开始公式',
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
      root: 'a 次方根',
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
      left: '双曲函数、任意底数、整数、舍入和 ENG',
      right: '计数、随机数、约数、反函数、度分秒、以 e 和 3 为底',
      memory: '存储器和变量',
      complex: '复数、角度单位、以 2 为底和十六进制数字',
    },
    views: { close: '关闭' },
    settings: {
      reset: {
        title: '重置',
        defaults: '恢复默认设置',
        defaultsHint: '角度单位、数字格式、小数位数、复数和语言恢复为首次启动时的状态。保存的数据保留。',
        all: '完全重置',
        allHint: '同时删除所有保存的内容：变量、存储器、历史记录、自定义公式和最近使用的常数。',
        question: '确定删除全部内容吗？此操作无法撤销。',
        yes: '是，全部删除',
        no: '取消',
      },
      angleMode: '角度单位',
      numberFormat: '数字格式',
      decimals: '小数位数',
      complexFormat: '复数',
      language: '语言',
      languageAuto: '自动',
      values: {
        auto: '自动',
        DEG: '度 (DEG)',
        RAD: '弧度 (RAD)',
        GON: '百分度 (GON)',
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
      hint: '依次输入数值，每次按“确定”确认。◂ 返回上一个，AC 退出。',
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
        cosineRule: '余弦定理',
        heron: '三边求三角形面积（海伦公式）',
        toPolar: '直角坐标 → 极坐标',
        toRect: '极坐标 → 直角坐标',
        normal: '正态分布',
        stadiaHeight: '视距测量：高差',
        stadiaDistance: '视距测量：水平距离',
        drop: '有初速度的下落 (s, m)',
        centrifugal: '离心力',
        elastic: '弹簧的弹性势能',
        pendulum: '单摆',
        spring: '弹簧振子',
        doppler: '多普勒效应',
        resistance: '导体的电阻',
        coulomb: '库仑定律',
        magneticForce: '磁场中通电导线受的力',
        rcVoltage: 'RC 电路：电阻上的电压',
        gain: '电压增益 (dB)',
        impedanceSeries: 'R、L、C 串联的阻抗',
        impedanceParallel: 'R、L、C 并联的阻抗',
        resonance: 'LC 电路：固有频率',
        bernoulli: '伯努利方程',
        gasPressure: '理想气体：压强 (mol, K, m³)',
        fahrenheit: '华氏度 ⇄ 摄氏度',
        mile: '英里 ⇄ 千米',
        inch: '英寸 ⇄ 厘米',
        foot: '英尺 ⇄ 米',
        yard: '码 ⇄ 米',
        pound: '磅 ⇄ 千克',
        ounce: '盎司 ⇄ 克',
        gallonUS: '加仑（美制）⇄ 升',
        mph: '英里/时 ⇄ 千米/时',
        psi: 'psi ⇄ bar',
        kcal: '千卡 ⇄ 千焦',
        horsepower: '公制马力 ⇄ 千瓦',
        kmh: 'km/h ⇄ m/s',
        kwh: '千瓦时 ⇄ 兆焦',
        kelvin: '摄氏度 ⇄ 开尔文',
        gallonUK: '加仑（英制）⇄ 升',
        nauticalMile: '海里 ⇄ 千米',
        knot: '节 ⇄ 千米/时',
        atm: '标准大气压 ⇄ 百帕',
        mmHg: '毫米汞柱 ⇄ 百帕',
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
          'P = 1000，p = 5（不加 %），n = 2：A = 1000·1.05² = 1102.5。',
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
          'N₀ = 100，E = 100（不加 %），n = 10：N = 100·2¹⁰ = 102400。',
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
        cosineRule: [
          '由任意三角形的两边 b、c 和它们的夹角 α 求第三边 a。角度按当前的角度单位计算。',
          'a = √(b² + c² − 2·b·c·cos α)。当 α = 90° 时 cos α = 0，就是勾股定理。',
          'b = 5，c = 8，α = 60° (DEG)：a = √(25 + 64 − 40) = √49 = 7。',
        ],
        heron: [
          '只知道三条边 a、b、c 时求三角形的面积 A。',
          'A = √(s·(s − a)·(s − b)·(s − c))，其中半周长 s = (a + b + c) ÷ ' +
            '2。如果一条边比另外两条边之和还长，就不存在这样的三角形，结果是虚数。',
          'a = 3，b = 4，c = 5：s = 6，A = √(6·3·2·1) = √36 = 6。',
        ],
        toPolar: [
          '把点 (x; y) 换算成极坐标：r 是它到原点的距离，φ 是与 x 轴的夹角，按当前的角度单位。',
          'r = √(x² + y²)，φ 是复数 x + y·i 的辐角（arg 键）。这样 φ 在四个象限都正确，而 arctan(y ÷ x) 做不到。',
          'x = 3，y = 4 (DEG)：r = 5，φ ≈ 53.13°。',
        ],
        toRect: [
          '把极坐标换算成 x 和 y：r 是到原点的距离，φ 是与 x 轴的夹角，按当前的角度单位。',
          'x = r·cos φ，y = r·sin φ。',
          'r = 10，φ = 60° (DEG)：x = 5，y ≈ 8.66。',
        ],
        normal: [
          '标准正态分布（均值 0，标准差 1）。P 是所有取值中小于 x 的比例，Q 是介于 0 和 x 之间的比例。对其他正态分布，先算 x = (数值 − 均值) ÷ 标准差。',
          'P = Φ(x) 是钟形曲线下 x 左侧的面积，Q = Φ(|x|) − ½。大于 x 的比例是 1 − P。计算时用级数，远处用连分数，显示的各位数字都准确。',
          'x = 1：P ≈ 0.8413，Q ≈ 0.3413。也就是说，约 84 % 的取值小于均值 + 1 个标准差。',
        ],
        stadiaHeight: [
          '用视距仪和标尺测量：到标尺点的高差 h。l 是上下视距丝之间的标尺读数差，α 是视线的竖直角，K 和 C 是仪器常数（通常 K = 100，C = 0）。',
          'h = ½·K·l·sin(2·α) + C·sin α。角度按当前的角度单位计算。',
          'K = 100，C = 0，l = 1.5 m，α = 30° (DEG)：h = 75·sin 60° ≈ 64.95 m。',
        ],
        stadiaDistance: [
          '用视距仪和标尺测量：到标尺点的水平距离 s。l 是上下视距丝之间的标尺读数差，α 是视线的竖直角，K 和 C 是仪器常数（通常 K = 100，C = 0）。',
          's = K·l·cos² α + C·cos α。视线水平 (α = 0) 时 s = K·l + C。',
          'K = 100，C = 0，l = 1.5 m，α = 30° (DEG)：s = 150·0.75 = 112.5 m。',
        ],
        drop: [
          '不计空气阻力的竖直下抛：物体以初速度 v₀ (m/s) 出发，经过时间 t (s) 后走过的路程 s (m)。',
          's = v₀·t + g·t² ÷ 2，重力加速度 g = 9.80665 m/s²。v₀ = 0 时就是自由落体。',
          'v₀ = 5，t = 2：s = 10 + 9.80665·4 ÷ 2 ≈ 29.61 m。',
        ],
        centrifugal: [
          '质量为 m 的物体以速度 v 沿半径为 r 的圆周运动时所需的力 F。m 用 kg、v 用 m/s、r 用 m，F 的单位是牛顿 (N)。',
          'F = m·v² ÷ r。速度加倍，力变为四倍。',
          '汽车 m = 1000，v = 20 (72 km/h)，弯道半径 r = 50：F = 1000·400 ÷ 50 = 8000 N。',
        ],
        elastic: [
          '弹簧被拉长或压缩 x 时储存的能量 E。k 是劲度系数 (N/m)；x 用 m，E 的单位是焦耳 (J)。',
          'E = k·x² ÷ 2（胡克定律）。',
          'k = 200，x = 0.1：E = 200·0.01 ÷ 2 = 1 J。',
        ],
        pendulum: [
          '摆长为 l (m) 的单摆在小幅摆动时的周期 T (s)。周期与质量无关。',
          'T = 2π·√(l ÷ g)，g = 9.80665 m/s²。',
          'l = 1：T ≈ 2.006 s。1 m 长的摆来回一次约需 2 秒。',
        ],
        spring: [
          '质量为 m (kg) 的物体挂在劲度系数为 k (N/m) 的弹簧上时的振动周期 T (s)。',
          'T = 2π·√(m ÷ k)。质量变为四倍，振动慢一半。',
          'm = 0.5，k = 200：T = 2π·√0.0025 = 2π·0.05 ≈ 0.314 s。',
        ],
        doppler: [
          '声源或观察者运动时，观察者听到的频率 f。f₀ 是发出的频率，c 是声速（空气中约 340 m/s），v₁ 是声源的速度，v₂ 是观察者的速度。',
          'f = f₀·(c − v₂) ÷ (c − v₁)。两个速度都以从声源指向观察者的方向为正：声源驶向观察者时 v₁ 为正，观察者迎向声源时 v₂ 为负。',
          'f₀ = 440，c = 340，v₁ = 20，v₂ = 0：f = 440·340 ÷ 320 = 467.5 Hz，音调变高。',
        ],
        resistance: [
          '长度为 l (m)、横截面积为 A (m²)、材料电阻率为 ρ (Ω·m) 的导线的电阻 R (Ω)。',
          'R = ρ·l ÷ A。ρ 用 Ω·mm²/m、A 用 mm² 时结果相同。',
          '铜，ρ = 0.017 Ω·mm²/m，l = 100 m，A = 1.5 mm²：R = 0.017·100 ÷ 1.5 ≈ 1.13 Ω。',
        ],
        coulomb: [
          '相距 r (m) 的两个点电荷 Q₁、Q₂ (C) 之间的力 F (N)。结果为正表示相斥，为负表示相吸。',
          'F = Q₁·Q₂ ÷ (4π·ε₀·r²)，真空电容率 ε₀ ≈ 8.854·10⁻¹² F/m。',
          'Q₁ = 1·10⁻⁶，Q₂ = 2·10⁻⁶，r = 0.1：F ≈ 1.8 N。',
        ],
        magneticForce: [
          '长度为 l (m)、通有电流 I (A) 的导线在磁场 B (T) 中受的力 F (N)。α 是导线与磁场的夹角，按当前的角度单位。',
          'F = I·B·l·sin α。导线与磁场垂直 (α = 90°) 时力最大。',
          'I = 5，B = 0.2，l = 0.3，α = 30° (DEG)：F = 5·0.2·0.3·0.5 = 0.15 N。',
        ],
        rcVoltage: [
          '电容 C (F) 经电阻 R (Ω) 接到电压 U₀ 上充电。U(t) 是经过时间 t (s) 后电阻两端的电压。',
          'U(t) = U₀·e^(−t ÷ (R·C))。经过时间 R·C 后降到约 37 %。电容经 R 放电时，它两端的电压也用这个公式。',
          'U₀ = 12，R = 1000，C = 0.001，t = 1：R·C = 1 s，所以 U(t) = 12 ÷ e ≈ 4.41 V。',
        ],
        gain: [
          '由输入电压 U₁ 和输出电压 U₂ 求放大器的增益 G，单位是分贝 (dB)。',
          'G = 20·log(U₂ ÷ U₁)，用常用对数。电压变为 10 倍是 20 dB；衰减时为负值。',
          'U₁ = 1，U₂ = 100：G = 20·log 100 = 40 dB。',
        ],
        impedanceSeries: [
          '电阻 R (Ω)、电感 L (H) 和电容 C (F) 串联，在频率 f (Hz) 下的阻抗 Z (Ω)。',
          'Z = √(R² + (2π·f·L − 1 ÷ (2π·f·C))²)。在固有频率下电感和电容互相抵消，只剩 Z = R。',
          'R = 100，f = 50，L = 0.5，C = 10·10⁻⁶：2π·f·L ≈ 157.1，1 ÷ (2π·f·C) ≈ 318.3，所以 Z ≈ 189.7 Ω。',
        ],
        impedanceParallel: [
          '电阻 R (Ω)、电感 L (H) 和电容 C (F) 并联，在频率 f (Hz) 下的阻抗 Z (Ω)。',
          'Z = 1 ÷ √((1 ÷ R)² + (2π·f·C − 1 ÷ (2π·f·L))²)。在固有频率下 Z 最大，等于 R。',
          'R = 100，f = 50，L = 0.5，C = 10·10⁻⁶：Z ≈ 95.17 Ω。',
        ],
        resonance: [
          '由电感 L (H) 和电容 C (F) 组成的振荡电路的固有频率 f (Hz)。',
          'f = 1 ÷ (2π·√(L·C))（汤姆孙公式）。',
          'L = 0.1，C = 10·10⁻⁶：f ≈ 159.2 Hz。',
        ],
        bernoulli: [
          '流动液体每千克的能量 C (J/kg)。没有摩擦时，它沿一条流线保持不变。v 是流速 (m/s)，p 是压强 (Pa)，ρ 是密度 (kg/m³)，h 是高度 (m)。',
          'C = v² ÷ 2 + p ÷ ρ + g·h，g = 9.80665 m/s²。在两处分别算出 C：数值相等，说明压强、流速和高度相符。',
          '水：v = 2，p = 100000，ρ = 1000，h = 5：C = 2 + 100 + 49.03 ≈ 151.03 J/kg。',
        ],
        gasPressure: [
          '物质的量为 n (mol)、温度为 T (K)、体积为 V (m³) 的理想气体的压强 p (Pa)。T = °C + 273.15，1 L = 0.001 m³。',
          'p = n·R·T ÷ V，气体常数 R = 8.314 J/(mol·K)。',
          '2 mol 气体在 300 K 下占 50 L (V = 0.05)：p = 2·8.314·300 ÷ 0.05 ≈ 99774 Pa，约 1 bar。',
        ],
        fahrenheit: [
          '在华氏度 (°F，美国常用) 和摄氏度 (°C) 之间换算温度。输入一个数 x，同时得到两个方向的结果。',
          '°C = (x − 32)·5⁄9 把 x 当作 °F，°F = x·9⁄5 + 32 把 x 当作 °C。水在 0 °C = 32 °F 结冰，在 100 °C = ' +
            '212 °F 沸腾。',
          'x = 50：50 °F 是 10 °C，50 °C 是 122 °F。',
        ],
        mile: [
          '把英里 (mi) 换算成千米，也把千米换算成英里。这里指美国和英国使用的陆地英里。',
          '1 mi = 1.609344 km，这是精确的定义值。km = x·1.609344 把 x 当作英里，mi = x ÷ 1.609344 把 x 当作千米。',
          'x = 5：5 mi 是 8.04672 km，5 km 约为 3.107 mi。',
        ],
        inch: [
          '英寸 (in) 和厘米互相换算。屏幕和自行车轮胎等常用英寸表示。',
          '1 in = 2.54 cm，这是精确的定义值。cm = x·2.54 把 x 当作英寸，in = x ÷ 2.54 把 x 当作厘米。',
          'x = 10：10 in 是 25.4 cm，10 cm 约为 3.937 in。',
        ],
        foot: [
          '英尺 (ft) 和米互相换算。1 英尺等于 12 英寸。美国用英尺表示身高，航空中用英尺表示飞行高度。',
          '1 ft = 0.3048 m，这是精确的定义值。m = x·0.3048 把 x 当作英尺，ft = x ÷ 0.3048 把 x 当作米。',
          'x = 6：6 ft 是 1.8288 m，6 m 约为 19.69 ft。',
        ],
        yard: [
          '码 (yd) 和米互相换算。1 码等于 3 英尺。美式橄榄球和高尔夫球等用码计量。',
          '1 yd = 0.9144 m，这是精确的定义值。m = x·0.9144 把 x 当作码，yd = x ÷ 0.9144 把 x 当作米。',
          'x = 100：100 yd 是 91.44 m，100 m 约为 109.36 yd。',
        ],
        pound: [
          '磅 (lb) 和千克互相换算。这里指英美的磅，1 磅等于 16 盎司，比 500 克的市斤轻。',
          '1 lb = 0.45359237 kg，这是精确的定义值。kg = x·0.45359237 把 x 当作磅，lb = x ÷ 0.45359237 把 x 当作千克。',
          'x = 150：150 lb 约为 68.04 kg，150 kg 约为 330.69 lb。',
        ],
        ounce: [
          '盎司 (oz) 和克互相换算。16 盎司等于 1 磅。黄金和白银使用另一种盎司，即约 31.1 克的金衡盎司。',
          '1 oz = 28.349523125 g，这是精确的定义值。g = x·28.349523125 把 x 当作盎司，oz = x ÷ 28.349523125 把 x ' +
            '当作克。',
          'x = 8：8 oz 约为 226.8 g，8 g 约为 0.2822 oz。',
        ],
        gallonUS: [
          '美制加仑 (US gal) 和升互相换算。美国的汽油按加仑出售。英制加仑更大，另有一个条目。',
          '1 US gal = 3.785411784 L，这是精确的定义值 (231 立方英寸)。L = x·3.785411784 把 x 当作加仑，US gal = x ÷ ' +
            '3.785411784 把 x 当作升。',
          'x = 10：10 US gal 约为 37.85 L，10 L 约为 2.642 US gal。',
        ],
        mph: [
          '英里每小时 (mph) 和千米每小时互相换算。美国和英国的限速用 mph 表示。',
          '1 mph = 1.609344 km/h，这是精确的定义值。km/h = x·1.609344 把 x 当作 mph，mph = x ÷ 1.609344 把 x 当作 ' +
            'km/h。',
          'x = 60：60 mph 约为 96.56 km/h，60 km/h 约为 37.28 mph。',
        ],
        psi: [
          '压强单位 psi (磅每平方英寸) 和 bar 互相换算。美国的轮胎气压用 psi 表示。',
          '1 psi ≈ 0.0689476 bar。它是 1 磅的重量压在 1 平方英寸上的压强，计算器使用精确值。结果 bar 把 x 当作 psi，结果 psi 把 x 当作 ' +
            'bar。',
          'x = 30：30 psi 约为 2.068 bar，30 bar 约为 435.1 psi。',
        ],
        kcal: [
          '千卡 (kcal) 和千焦互相换算，例如食物的能量。日常所说的“卡路里”通常指千卡。',
          '1 kcal = 4.184 kJ。这是化学和营养学使用的卡；工程上还有一种 4.1868 kJ 的卡。kJ = x·4.184 把 x 当作 kcal，kcal = x ' +
            '÷ 4.184 把 x 当作 kJ。',
          'x = 500：500 kcal 是 2092 kJ，500 kJ 约为 119.5 kcal。',
        ],
        horsepower: [
          '公制马力 (PS) 和千瓦互相换算，常用于汽车发动机。美国的马力 (hp) 稍大：1 hp ≈ 0.7457 kW。',
          '1 PS = 0.73549875 kW，这是精确的定义值：在 1 秒内把 75 kg 提升 1 米。kW = x·0.73549875 把 x 当作 PS，PS = x ' +
            '÷ 0.73549875 把 x 当作 kW。',
          'x = 100：100 PS 约为 73.55 kW，100 kW 约为 135.96 PS。',
        ],
        kmh: [
          '千米每小时和米每秒互相换算。物理中用 m/s 计算。',
          '1 m/s = 3.6 km/h，因为 1 小时有 3600 秒，1 千米有 1000 米。m/s = x ÷ 3.6 把 x 当作 km/h，km/h = x·3.6 ' +
            '把 x 当作 m/s。',
          'x = 72：72 km/h 是 20 m/s，72 m/s 是 259.2 km/h。',
        ],
        kwh: [
          '千瓦时 (kWh，电费单上的“度”) 和兆焦互相换算。',
          '1 kWh = 3.6 MJ：1000 W 用 1 小时就是 1000 W·3600 s。MJ = x·3.6 把 x 当作 kWh，kWh = x ÷ 3.6 把 x ' +
            '当作 MJ。',
          'x = 10：10 kWh 是 36 MJ，10 MJ 约为 2.778 kWh。',
        ],
        kelvin: [
          '摄氏度和开尔文 (K) 互相换算。开尔文从绝对零度算起，用于物理和化学，例如理想气体。',
          'K = x + 273.15 把 x 当作 °C，°C = x − 273.15 把 x 当作开尔文。两者的间隔相同：相差 1 K 就是相差 1 °C。',
          'x = 20：20 °C 是 293.15 K，20 K 是 −253.15 °C。',
        ],
        gallonUK: [
          '英制加仑 (UK gal) 和升互相换算。英制加仑比美制加仑大约五分之一。',
          '1 UK gal = 4.54609 L，这是精确的定义值。L = x·4.54609 把 x 当作加仑，UK gal = x ÷ 4.54609 把 x 当作升。',
          'x = 10：10 UK gal 是 45.4609 L，10 L 约为 2.2 UK gal。',
        ],
        nauticalMile: [
          '海里 (n mile) 和千米互相换算。海里用于航海和航空。1 海里大约是地球表面上 1 角分的弧长。',
          '1 n mile = 1.852 km，这是精确的定义值。km = x·1.852 把 x 当作海里，n mile = x ÷ 1.852 把 x 当作千米。',
          'x = 10：10 n mile 是 18.52 km，10 km 约为 5.4 n mile。',
        ],
        knot: [
          '节 (kn) 和千米每小时互相换算。1 节是每小时 1 海里，用来表示船、飞机和风的速度。',
          '1 kn = 1.852 km/h，这是精确的定义值。km/h = x·1.852 把 x 当作节，kn = x ÷ 1.852 把 x 当作 km/h。',
          'x = 20：20 kn 是 37.04 km/h，20 km/h 约为 10.8 kn。',
        ],
        atm: [
          '标准大气压 (atm，海平面的平均气压) 和百帕互相换算。1 hPa 等于 1 mbar。',
          '1 atm = 1013.25 hPa = 101325 Pa，这是精确的定义值。hPa = x·1013.25 把 x 当作 atm，atm = x ÷ 1013.25 ' +
            '把 x 当作 hPa。',
          'x = 2：2 atm 是 2026.5 hPa，2 hPa 约为 0.001974 atm。',
        ],
        mmHg: [
          '毫米汞柱 (mmHg，血压的单位) 和百帕互相换算。760 mmHg 几乎正好是 1 个标准大气压。',
          '1 mmHg ≈ 1.33322 hPa，计算器使用精确值 1.33322387415。结果 hPa 把 x 当作 mmHg，结果 mmHg 把 x 当作 hPa。',
          'x = 120：120 mmHg 约为 159.99 hPa，120 hPa 约为 90.01 mmHg。',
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
        voltage0: 'U₀',
        voltageT: 'U(t)',
        voltageIn: 'U₁',
        voltageOut: 'U₂',
        springConstant: 'k',
        liter: 'L',
        nauticalMile: 'n mile',
        metricHorsepower: 'PS',
      },
      tabs: {
        math: '数学', physics: '物理', chemistry: '化学', biology: '生物', units: '单位', own: '自定义',
      },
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
          '先输入数值，再按键',
          '√、sin、log 这样的函数用光标左边的数值计算：先输入 9，再按 √，就出现 √(9)，并立刻显示结果 3。光标左边没有数值时，按键不起作用。',
          '要把整个算式放进函数里，就先加上括号：输入 (2 + 3) 再按 √，得到 √(2+3)。符号始终属于数本身：依次按 5、± 和 √，得到 √(−5)；依次按 2、± 和 ' +
            'x²，得到 (−2)²，也就是 4。想要 −(2²)，就要加括号。',
          '按 = 之后，这些键也接着用结果计算。',
        ],
        [
          '修改输入',
          'DEL 删除光标左边的内容，AC 清空全部。用 ◂ ▸ 或点按输入行移动光标。',
        ],
        [
          '滑动中间三行',
          '中间三行按键可以更换：用手指滑动，电脑上按住鼠标拖动。最上面一行保持不变。',
          '向右滑：Int、mod、rnd、p·q 和 ENG 的两个键，下面是 sinh、cosh、tanh 和自选底数 a 的键（ₐ√x、aˣ、ₐlog x）。',
          '向左滑：n!、nCr、nPr、rand、gcd、lcm，下面是 arcsin、arccos、arctan、°′″ 以及 ₃√、x³、ln、eˣ。',
          '向下滑：存储器 M、变量以及 arsinh、arcosh、artanh。',
          '向上滑：复数、DRG、₂log x、2ˣ 和十六进制数字 A–F。',
          '按下一个键后，自动回到首页。只有 °′″、DRG、ENG 的两个键和十六进制数字会留在原页。',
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
          '带分数连按两次 a/b 输入：2 a/b 1 a/b 3 就是 2 1⁄3。',
          '结果以分数显示；输入过带分数时，结果也是带分数。按 ½⇄0.5 依次切换带分数、分数和小数。用到开方、sin 或 π 时，结果是小数。',
        ],
        [
          '幂、根和对数',
          'x² 和 x³ 把前面的数平方或立方，√ 和 ₃√ 对它开方。aˣ 把前面的数作为指数 x，并用“a =”询问底数：依次按 10、aˣ、2 和“确定”，得到 ' +
            '2^10，也就是 1024。ₐ√x 同样询问开几次方：依次按 8、ₐ√x、3 和“确定”，得到 ₃√8，也就是 2。',
          'log 问“10 的几次方等于它？”，ln 问“e 的几次方？”，₂log x 问“2 的几次方？”，都是针对前面的数。ₐlog x 可以自选底数，按键会询问它：依次按 ' +
            '81、ₐlog x、3 和“确定”，得到 ₃log81，也就是 4，因为 3⁴ = 81。',
        ],
        [
          '三角函数',
          '顶行显示当前用 DEG（角度，一圈 360°）、RAD（弧度，一圈 2π）还是 GON（百分度，一圈 400）；按这个键依次切换。学校里一般用 DEG。',
          'sin、cos、tan 给出直角三角形中某个角对应的边长比：先输入角度，再按键，30 和 sin 得到 sin(30) = ' +
            '0.5。arcsin、arccos、arctan 反过来求角。长按按键可以看到图示。',
          'DRG 键（向上滑）在单个数值后面写上 deg、rad 或 gon：无论哪种角度模式，sin(30 deg) 都等于 0.5。',
        ],
        [
          '度、分、秒',
          '°′″ 键（向左滑）依次写出 °、′ 和 ″，例如 2°30′15″。紧接着再按一次，就换成下一个符号：30° 变成 30′，再变成 30″。',
          '也可以用来算时间：1°45′ + 50′ 等于 2°35′0″，也就是 2 小时 35 分。按 = 之后，这个键把结果显示成这种形式，按 ½⇄0.5 又变回小数。',
          '这些符号只是写出一个数：2°30′ 就是 2.5。角度模式保持不变。',
        ],
        [
          '阶乘与计数',
          'n! = 1×2×…×n。nCr 计算不分顺序的选法，如彩票：49 nCr 6 = 13983816。nPr 计算分顺序的选法。',
        ],
        [
          '整数、舍入和随机数',
          'Int 取小数点前面的部分。mod 给出除法的余数：7 mod 3 等于 1。gcd 和 lcm 像 mod 一样放在两个数之间：12 gcd 18 等于 6，4 lcm ' +
            '6 等于 12。',
          'p·q 把整数结果分解成质因数：360 = 2³×3²×5。再按一次又显示原来的数。',
          'rnd 把前面的全部结果四舍五入到后面给出的小数位数：1 ÷ 3 rnd 2 等于 0.33。在 ⚙ 里还可以设定“小数位数”：这时只有显示被舍入，计算仍然精确，NORM ' +
            '键上会显示位数。',
          'rand 给出 0 到 0.999 之间的随机数。掷骰子：Int(rand×6)+1。',
        ],
        [
          '存储器和变量',
          '把中间三行向下滑。MS 把结果存入存储器 M，M+ 累加，M− 减去，MR 把 M 放入输入行，MC 清空 M。',
          '按 STO 再按 A、B、C、D、X 或 Y 即可存入变量。按键上显示数值。“A–Y”键清空所有变量。',
          '如果输入行里还有算式，MS、M+、M− 和 STO 会先把它算出来，和按 = 一样。',
        ],
        [
          '历史记录',
          '顶行的“历史”键显示最近的计算。点按某一条即可放回输入行。',
          '带角度的计算如果用的不是当前的角度模式，旁边会有小字 DEG、RAD 或 GON。',
        ],
        [
          '复数',
          'i 是满足 i² = −1 的数。有了它，√(−4) 也有结果：2i。向上滑即可看到相关按键。',
          '顶行的键（a+bi 或 r∠φ）决定显示实部和虚部，还是模和角。实数不受影响。',
          '输入 3 + 4i 时，计算器会在输入 i 的时候给这个数加上括号：实部和虚部是一个整体，后面的运算针对整个数。所以 3 + 4i 再按 |z|，得到模 5。',
        ],
        [
          '常数',
          '“cons”显示重要数值，例如光速 c。点按即可放入输入行，最近用过的排在最上面。长按常数可查看数值和单位。',
        ],
        [
          '公式',
          '“帮助”下面的“公式”键打开按页签分类的公式：数学、物理、化学、生物、单位（换算）和自定义。选一个后，计算器依次询问各个数值，每次输入后按“确定”。数值也可以是一个算式。',
          '公式后面的 ? 说明它的用途、算法和一个例子。',
          '◂ 返回上一个数值，AC 退出公式。输入最后一个数值后显示结果，pq 公式给出两个解。之后 Ans 是第一个结果。接着按运算符就用 Ans ' +
            '继续计算，按数字或“确定”则重新开始这个公式。',
          '用“新公式”可以自己建立公式：用 A、B、C、D、X 或 Y 输入算式（把中间三行向下滑），' +
            '然后按 OK。它保存在“自定义”里，最近用过的排在最前，按 ✕ 删除。计算器只代入数值，' +
            '不会变换公式。',
        ],
        [
          '很大和很小的数',
          'EXP 表示“乘以 10 的几次方”：3 EXP 8 就是 3×10⁸。',
          '上方的键（NORM、SCI、ENG 或 HEX）选择数的写法：常规、SCI（小数点前一位）、' +
            'ENG（指数以 3 为步长，对应千、毫等单位）或 HEX。',
          '在 ENG 格式下，◂ENG 和 ENG▸（向右滑）把结果的小数点移动三位。',
        ],
        [
          '十六进制数',
          'HEX 格式以 16 为底计算，数字是 0–9 和 A–F（A = 10，F = 15）。' +
            'A–F 在向上滑出的页面上，电脑键盘用 a–f。',
          'HEX 只显示整数。每个十六进制数前都有灰色的 0x，没有 0x 的是十进制数。' +
            '切换格式时，已输入的数保持原来的进制。',
        ],
        [
          '按键说明',
          '长按一个按键，会显示它的作用和例子，此时按键不会生效。',
          '下方的数字键和运算符没有说明：长按时照常输入。',
        ],
        [
          '键盘',
          '在电脑上也可以用键盘输入：数字、+ − * /（x 也表示 ×）、^ 和括号，p 表示 π，° 相当于 °′″ 键，\' 和 " 表示 ′ 和 ″，Enter 表示 ' +
            '=，Esc 表示 AC。',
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
        Z0: ['真空特性阻抗', '真空阻抗'],
        ke: ['库仑常数', '库仑'],
        k: ['玻尔兹曼常数', '玻尔兹曼'],
        sigma: ['斯特藩-玻尔兹曼常数', '斯特藩'],
        c1: ['第一辐射常数', '辐射常数1'],
        c2: ['第二辐射常数', '辐射常数2'],
        alpha: ['精细结构常数', '精细结构'],
        a0: ['玻尔半径', '玻尔半径'],
        re: ['经典电子半径', '电子半径'],
        lamC: ['电子的康普顿波长', '康普顿'],
        lamCp: ['质子的康普顿波长', '康普顿 p'],
        lamCn: ['中子的康普顿波长', '康普顿 n'],
        Rinf: ['里德伯常数', '里德伯'],
        muB: ['玻尔磁子', '玻尔磁子'],
        muN: ['核磁子', '核磁子'],
        mue: ['电子磁矩', '电子磁矩'],
        mumu: ['μ子磁矩', 'μ子磁矩'],
        mup: ['质子磁矩', '质子磁矩'],
        mun: ['中子磁矩', '中子磁矩'],
        gamp: ['质子旋磁比', '旋磁比'],
        Phi0: ['磁通量子', '磁通量子'],
        G0: ['电导量子', '电导量子'],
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
        Z0: '真空中光波的电场与磁场之比：μ₀ × c。',
        ke: '两个电荷之间的力（库仑定律）：F = k_e q₁ q₂ ÷ r²。',
        k: '联系温度与能量：粒子的能量约为 k_B × T。',
        sigma: '高温黑体辐射的功率 σ A T⁴（A：面积，T：温度）。',
        c1: '出现在描述热物体辐射的普朗克定律中：2π h c²。',
        c2: '位于普朗克辐射定律的指数中：h c ÷ k_B。',
        alpha: '电磁力的强弱，一个纯数 ≈ 1/137。',
        a0: '氢原子中电子到原子核的典型距离。',
        re: '假如电子的质量全部来自它的电场，它应有的大小。',
        lamC: '能量等于电子静止能量的光子的波长：h ÷ (m_e c)。',
        lamCp: '能量等于质子静止能量的光子的波长：h ÷ (m_p c)。',
        lamCn: '能量等于中子静止能量的光子的波长：h ÷ (m_n c)。',
        Rinf: '决定氢原子发出哪些颜色（波长）的光。',
        muB: '电子磁性的天然单位。',
        muN: '原子核磁性的天然单位。',
        mue: '电子这个微小磁体的强度。负号表示它与自旋方向相反。',
        mumu: 'μ 子的磁矩，约为电子磁矩的 1/207。',
        mup: '质子这个小磁体的强度。磁共振成像就以它为基础。',
        mun: '不带电的中子也是一个小磁体，因为它由带电的夸克组成。',
        gamp: '质子在磁场 B 中进动的快慢：角频率 = γ_p × B。它是磁共振成像的基础。',
        Phi0: '穿过超导环的最小磁通量：h ÷ 2e。',
        G0: '最细的导线（单个量子通道）的电导：2e² ÷ h。',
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
      valueFirst: '先输入数值，再按此键。前面没有数值时，它不起作用。',
      // The sides of the right triangle.
      triangle: { opposite: '对边', adjacent: '邻边',
        hypotenuse: '斜边' },
      // By the id of a key; "variable" and "hex" stand for all of them. The keys of the
      // number block have none: holding them types.
      keys: {
        constants: '自然常数和其他固定数值，按学科分类。点按即可放入输入行。',
        angle: '角度的单位。DEG：角度制，一圈是 360°。RAD：弧度制，一圈是 2π。GON：百分度制，' +
          '一圈是 400。',
        format: '结果的写法：常规、科学记数法（SCI：小数点前一位 × 10ⁿ）或工程记数法（ENG：n 以 3 为步长）。' +
          'HEX 以 16 为底显示和读取整数；A 到 F 在从下方滑入的页面上。',
        complexFormat: '复数结果的显示方式：a+bi，或模和角 r∠φ。实数不受影响。',
        history: '显示最近的计算。点按某一条即可放回输入行。',
        guide: '帮助、应用信息、设置和安装。',
        reciprocal: '1 除以前面的数。4 变成四分之一。',
        fraction: '分数线：先输入分子，按 a/b，再输入分母。它比 × 和 ÷ 结合得更紧。按两次可输入带分数：' +
          '2 a/b 1 a/b 3 即 2 1⁄3。经过根号、sin 等运算后结果为小数。',
        random: '0 到 0.999 之间的一个随机数。预览里已经显示，按 = 就取这个数，再按一次 = 重新取数。掷骰子：Int(rand×6)+1。',
        gcd: '两个整数的最大公约数：能同时整除它们的最大的数。此键放在两个数之间。',
        lcm: '两个整数的最小公倍数：能同时被它们整除的最小的数。此键放在两个数之间。',
        int: '小数点前面的部分：2.7 得 2，−2.7 得 −2。',
        remainder: '除法的余数：7 mod 3 等于 1，因为 7 = 2×3 + 1。此键放在两个数之间。',
        round: '把前面的全部结果四舍五入到后面给出的小数位数。之后用舍入后的结果继续计算。',
        factors: '把整数结果显示成质数的乘积，再按一次又显示成数：360 = 2³×3²×5。适用于 2 到 10¹² 的整数。',
        engLeft: '只在 ENG 格式下：结果的小数点左移三位，指数加 3。12.3×10³ 变成 0.0123×10⁶。',
        engRight: '只在 ENG 格式下：结果的小数点右移三位，指数减 3。12.3×10³ 变成 12300。',
        angleUnit: '说明单个数值的角度用哪种单位，与角度模式无关：deg（度）、rad（弧度）或 gon（百分度）。再按一次切换单位。',
        sexagesimal: '用度（或小时）、分、秒表示数：2°30′ 就是 2.5。此键依次输入 °、′ 和 ″；紧接着再按一次' +
          '则更换符号。按 = 之后可把结果显示为度分秒。角度单位保持不变。',
        decimal: '把结果切换到下一种形式：分数、带分数、小数；用过 °′″ 时还有度分秒。输入新内容后恢复' +
          '第一种形式。',
        hex: '十六进制 (HEX) 格式中的数字 A 到 F（10 到 15）。' +
          '非 HEX 时它们被锁定；HEX 时小数点和 EXP 被锁定。',
        formulas: '数学、物理、化学、生物公式、单位换算和你自己的公式：选择一个，依次输入数值，每次按“确定”确认。◂ 返回上一个，AC 退出。之后 Ans 是第一个结果。',
        factorial: 'n! = 1×2×…×n，即 n 个物体的排列方式数。用于从 0 开始的整数。',
        combinations: '从 n 个中选 r 个、不分顺序的选法数，如彩票。输入：n nCr r。',
        permutations: '从 n 个中选 r 个、分顺序的选法数，如金银铜牌。输入：n nPr r。',
        e: '自然常数 e ≈ 2.718，ln 和 eˣ 的底，常用于增长和衰减。',
        sin: '正弦表示对边相对于斜边有多长。输入角 α，得到 −1 到 1 之间的数。',
        cos: '余弦表示邻边相对于斜边有多长。输入角 α，得到 −1 到 1 之间的数。',
        tan: '正切表示有多陡：对边除以邻边，也等于 sin\u00a0÷\u00a0cos。45° 相当于 100% 的坡度。',
        percent: '除以 100。在 + 或 − 后面表示前一个数的百分比，常用于加价和打折：200−10% 等于 ' +
          '180。旁边还有 × 或 ÷ 时，只除以 100：200−10%×2 等于 199.8。',
        pi: '圆周率 π ≈ 3.14159：圆的周长除以直径。',
        ans: '上一次的结果（answer）。按 = 后，+ − × ÷ 和函数键接着用它计算。',
        sqrt: '哪个数自乘等于它？负数的平方根是虚数：√(−4) = 2i。',
        square: '前面的数乘以自身，就像正方形的面积。',
        log: '“10 的几次方等于 x？”log(x) = y 即 10ʸ = x。',
        exp10: '10 的 x 次方，log 的反函数。适合很大和很小的数。',
        open: '括号里的内容先计算。每一层有自己的颜色。末尾的“)”可以省略。',
        close: '关闭最后一个未配对的括号。成对的括号颜色相同。之后按函数键，会对整个括号计算。',
        arsinh: 'sinh 的反函数：t 取何值时 sinh t 等于输入的数？',
        arcosh: 'cosh 的反函数：t 取何值时 cosh t 等于这个数？从 1 起结果是实数。',
        artanh: 'tanh 的反函数：t 取何值时 tanh t 等于这个数？在 −1 和 1 之间结果是实数。',
        sinh: '双曲线 x² − y² = 1 上某点的高度，类似单位圆上的 sin。与 DEG/RAD 无关。',
        cosh: '双曲线 x² − y² = 1 上某点的横坐标。自然下垂的链条就是 cosh 的形状。',
        tanh: 'sinh\u00a0÷\u00a0cosh。总在 −1 和 1 之间。',
        root: '哪个数的 a 次方等于 x？先输入 x，再按此键：它会询问 a，按“确定”确认。',
        power: '先输入 x，再按此键：它会询问 a，按“确定”确认。2⁴ 就是 2×2×2×2。',
        logBase: '“a 的几次方等于 x？”底数 a 由你选。先输入 x，再按此键：它会询问 a，按“确定”确认。',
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
        i: '虚数单位，i²\u00a0=\u00a0−1。有了它，√(−1) 也有解。输入 i 时，像 3+4i 这样的数会自动加上括号，使它保持为一个整体。',
        polar: '极坐标形式 r∠φ：由模 r 和角 φ 组成的复数。∠ 的优先级高于 × 和 ÷。',
        log2: '“2 的几次方等于 x？”常用于比特：8 种可能需要 3 比特。',
        exp2: '2 的 x 次方，₂log x 的反函数。每进一步，值翻一倍。',
        cursorLeft: '向左移动光标。也可以直接点按输入行中的位置。',
        cursorRight: '向右移动光标。也可以直接点按输入行中的位置。',
        constantsClose: '关闭常数列表，不放入任何内容。',
        viewClose: '关闭此页面，回到按键。',
        tabManual: '逐步说明计算器的用法。',
        tabInfo: '关于 Geckulator：网址和许可证。',
        tabSettings: '角度单位、数字格式、小数位数、复数和语言。',
        tabInstall: '让 Geckulator 像应用一样启动，无需联网。',
        tabMath: '数学公式：方程、三角形、面积、立体、极坐标、利息、比例、正态分布和测量。',
        tabPhysics: '物理公式：运动、力、能量、振动、电学、交流电、流体和密度。',
        tabChemistry: '化学公式：物质的量、称量、稀释、气体和 pH。',
        tabBiology: '生物和实验室公式：PCR、DNA、生长和遗传。',
        tabUnits: '单位换算：温度、长度、质量、体积、速度、能量、压强和功率。输入一个数，每个公式同时给出两个方向的结果。日常单位和美国单位排在前面。',
        tabOwn: '你自己的公式，最近用过的排在最前。在这里新建公式。',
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
    legal: {
      title: '法律与隐私',
      notice: '法律信息',
      privacy: '隐私政策',
      language: '两个页面均为德语，并附有简短的英文摘要。',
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
      divisionByZero: '除数为 0',
      undefinedResult: '无定义',
      tooLarge: '结果太大',
      numberTooLarge: '数字太大',
      hexInteger: 'HEX 只能显示整数',
      hexRange: '数字过大，无法以 HEX 显示',
      noVariable: '公式需要变量：A–D、X、Y',
      tooLong: '输入太长',
      emptyVariable: '变量为空：{detail}',
      factorial: 'n! 只适用于从 0 开始的整数',
      combinatorics: 'nCr/nPr：只适用于满足 0 ≤ r ≤ n ≤ 10¹⁵ 的整数',
      angle: '角度必须是实数',
      tangentPole: 'tan 在此处无定义',
      realNumber: '只适用于实数',
      wholeNumber: '只适用于整数',
      roundPlaces: 'rnd：−12 到 12 的整数',
      noFactors: '质因数只适用于 2 到 10¹² 的整数',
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
