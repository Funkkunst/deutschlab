/* =========================================================
   Datenpool für DeutschLab
   Alle Inhalte sind didaktisch aufbereitet. Die Gedichte sind
   gemeinfreie Klassiker (Autoren vor 1900).
   ========================================================= */

window.DATA = {

  /* -------------------------------------------------------
     DAS / DASS
     ------------------------------------------------------- */
  dass: [
    { s: "Ich hoffe, ___ du heute Zeit hast.", a: "dass",
      e: "Hier leitet „dass“ einen Nebensatz ein. Die Ersatzprobe mit „dieses“ funktioniert nicht: „…, dieses du Zeit hast“ ergibt keinen Sinn." },
    { s: "___ Buch dort gehört mir.", a: "das",
      e: "Artikel vor „Buch“: „Dieses Buch dort gehört mir“ ergibt Sinn – also „das“." },
    { s: "Er sagt, ___ er morgen früher kommt.", a: "dass",
      e: "Konjunktion, die den Nebensatz einleitet. Kein Artikel, kein Pronomen." },
    { s: "Ich glaube, ___ du das schaffst.", a: "dass",
      e: "„dass“ verbindet die beiden Teile. „Dieses du das schaffst“ wäre Unsinn." },
    { s: "___ Mädchen lächelt freundlich.", a: "das",
      e: "Artikel für das Neutrum „Mädchen“: „Dieses Mädchen lächelt freundlich.“" },
    { s: "Weißt du, ___ wir morgen Schule haben?", a: "dass",
      e: "Die Konjunktion „dass“ leitet den Nebensatz ein – die Ersatzprobe scheitert." },
    { s: "___ Haus am See ist alt.", a: "das",
      e: "Artikel: „Dieses Haus am See ist alt.“ → das." },
    { s: "Gib mir bitte ___ Buch zurück!", a: "das",
      e: "Artikel bzw. Pronomen: „Gib mir bitte dieses Buch zurück!“" },
    { s: "Sie freut sich, ___ ihr Freund anruft.", a: "dass",
      e: "Konjunktion. „Dieses ihr Freund anruft“ funktioniert nicht." },
    { s: "___ ist mein Lieblingslied.", a: "das",
      e: "Pronomen für ein Nomen (das Lied): „Dieses ist mein Lieblingslied.“" },
    { s: "Ich finde, ___ du müde aussiehst.", a: "dass",
      e: "Nebensatz mit „dass“. Ersatzprobe: „Dieses du müde aussiehst“ – geht nicht." },
    { s: "___ Wetter ist heute schön.", a: "das",
      e: "Artikel: „Dieses Wetter ist heute schön.“" },
    { s: "Nimm dir ___ Stück Kuchen!", a: "das",
      e: "Artikel: „Nimm dir dieses Stück Kuchen!“" },
    { s: "Es tut mir leid, ___ ich zu spät bin.", a: "dass",
      e: "Konjunktion, die den Nebensatz einleitet." },
    { s: "Mich ärgert, ___ du immer zu spät kommst.", a: "dass",
      e: "Der Nebensatz mit „dass“ ist hier das Subjekt. Ersatzprobe: „Dieses du …“ geht nicht." },
    { s: "___ ist doch klar!", a: "das",
      e: "Pronomen: „Dieses ist doch klar!“ → das." },
    { s: "Er hat mir erzählt, ___ er umzieht.", a: "dass",
      e: "Konjunktion: „…, dass er umzieht.“" },
    { s: "Ich möchte ___ rote Auto kaufen.", a: "das",
      e: "Artikel vor „Auto“: „dieses rote Auto“." },
    { s: "Ich habe gehört, ___ es morgen regnet.", a: "dass",
      e: "Nebensatz mit „dass“ – die Ersatzprobe mit „dieses“ scheitert." },
    { s: "___ kleine Kind spielt im Garten.", a: "das",
      e: "Artikel: „Dieses kleine Kind spielt im Garten.“" },
    { s: "Kannst du mir sagen, ___ der Zug pünktlich ist?", a: "dass",
      e: "Indirekte Aussage mit „dass“. (Bei einer indirekten Frage stünde „ob“.)" },
    { s: "Ich nehme ___ Fahrrad.", a: "das",
      e: "Artikel: „dieses Fahrrad“." }
  ],

  /* -------------------------------------------------------
     ZEITFORMEN
     ------------------------------------------------------- */
  zeiten: {

    praesens: [
      { input: true, q: "Konjugiere <b>gehen</b> im Präsens für <b>ich</b>.", a: ["gehe"], ph: "z. B. gehe",
        e: "ich gehe – Stamm „geh“ + Endung „-e“." },
      { input: true, q: "Konjugiere <b>laufen</b> im Präsens für <b>du</b>.", a: ["läufst"], ph: "z. B. läufst",
        e: "Bei „laufen“ wird das a zu ä: du läufst. (starker Vokalwechsel)" },
      { input: true, q: "Konjugiere <b>essen</b> im Präsens für <b>du</b>.", a: ["isst"], ph: "z. B. isst",
        e: "essen: du isst – der Vokal wechselt von e zu i." },
      { input: true, q: "Konjugiere <b>fahren</b> im Präsens für <b>ihr</b>.", a: ["fahrt"], ph: "z. B. fahrt",
        e: "ihr fahrt – Stamm „fahr“ + Endung „-t“." },
      { input: true, q: "Konjugiere <b>geben</b> im Präsens für <b>du</b>.", a: ["gibst"], ph: "z. B. gibst",
        e: "geben: du gibst – e wird zu i." },
      { input: true, q: "Konjugiere <b>helfen</b> im Präsens für <b>er</b>.", a: ["hilft"], ph: "z. B. hilft",
        e: "helfen: er hilft – e wird zu i." },
      { input: true, q: "Konjugiere <b>wissen</b> im Präsens für <b>ich</b>.", a: ["weiß", "weiss"], ph: "z. B. weiß",
        e: "wissen ist unregelmäßig: ich weiß, du weißt, er weiß." },
      { input: true, q: "Konjugiere <b>sprechen</b> im Präsens für <b>sie</b> (Plural).", a: ["sprechen"], ph: "z. B. sprechen",
        e: "sie sprechen – hier bleibt der Stamm unverändert, Endung „-en“." },
      { input: true, q: "Konjugiere <b>lesen</b> im Präsens für <b>er</b>.", a: ["liest"], ph: "z. B. liest",
        e: "lesen: er liest – e wird zu ie." },
      { input: true, q: "Konjugiere <b>sein</b> im Präsens für <b>du</b>.", a: ["bist"], ph: "z. B. bist",
        e: "sein ist unregelmäßig: ich bin, du bist, er ist." },
      { input: true, q: "Konjugiere <b>haben</b> im Präsens für <b>ihr</b>.", a: ["habt"], ph: "z. B. habt",
        e: "ihr habt – Stamm „hab“ + Endung „-t“." },
      { input: true, q: "Konjugiere <b>werden</b> im Präsens für <b>er</b>.", a: ["wird"], ph: "z. B. wird",
        e: "werden: er wird – e wird zu i." },
      { input: true, q: "Konjugiere <b>nehmen</b> im Präsens für <b>du</b>.", a: ["nimmst"], ph: "z. B. nimmst",
        e: "nehmen: du nimmst – e wird zu i, der Stamm verdoppelt das m." },
      { input: true, q: "Konjugiere <b>sehen</b> im Präsens für <b>du</b>.", a: ["siehst"], ph: "z. B. siehst",
        e: "sehen: du siehst – e wird zu ie." }
    ],

    praeteritum: [
      { input: true, q: "Konjugiere <b>sein</b> im Präteritum für <b>wir</b>.", a: ["waren"], ph: "z. B. waren",
        e: "sein: ich war, du warst, er war, wir waren." },
      { input: true, q: "Konjugiere <b>haben</b> im Präteritum für <b>er</b>.", a: ["hatte"], ph: "z. B. hatte",
        e: "haben: er hatte – regelmäßig mit „-te“." },
      { input: true, q: "Konjugiere <b>schreiben</b> im Präteritum für <b>ich</b>.", a: ["schrieb"], ph: "z. B. schrieb",
        e: "schreiben ist stark: ich schrieb (kein „-te“)." },
      { input: true, q: "Konjugiere <b>lesen</b> im Präteritum für <b>sie</b> (Singular).", a: ["las"], ph: "z. B. las",
        e: "lesen: sie las – starker Vokalwechsel e → a." },
      { input: true, q: "Konjugiere <b>nehmen</b> im Präteritum für <b>er</b>.", a: ["nahm"], ph: "z. B. nahm",
        e: "nehmen: er nahm." },
      { input: true, q: "Konjugiere <b>sehen</b> im Präteritum für <b>du</b>.", a: ["sahst"], ph: "z. B. sahst",
        e: "sehen: du sahst – Stamm „sah“ + „-st“." },
      { input: true, q: "Konjugiere <b>trinken</b> im Präteritum für <b>wir</b>.", a: ["tranken"], ph: "z. B. tranken",
        e: "trinken: wir tranken – i → a." },
      { input: true, q: "Konjugiere <b>kommen</b> im Präteritum für <b>ihr</b>.", a: ["kamt"], ph: "z. B. kamt",
        e: "kommen: ihr kamt – Stamm „kam“ + „-t“." },
      { input: true, q: "Konjugiere <b>bleiben</b> im Präteritum für <b>ich</b>.", a: ["blieb"], ph: "z. B. blieb",
        e: "bleiben: ich blieb – ei → ie." },
      { input: true, q: "Konjugiere <b>finden</b> im Präteritum für <b>sie</b> (Singular).", a: ["fand"], ph: "z. B. fand",
        e: "finden: sie fand – i → a." },
      { input: true, q: "Konjugiere <b>singen</b> im Präteritum für <b>ich</b>.", a: ["sang"], ph: "z. B. sang",
        e: "singen: ich sang – i → a." },
      { input: true, q: "Konjugiere <b>bringen</b> im Präteritum für <b>du</b>.", a: ["brachtest"], ph: "z. B. brachtest",
        e: "bringen: du brachtest – Stamm „brach“ + „-test“." },
      { input: true, q: "Konjugiere <b>denken</b> im Präteritum für <b>er</b>.", a: ["dachte"], ph: "z. B. dachte",
        e: "denken: er dachte – hier mit „-te“, aber der Stamm ändert sich." },
      { input: true, q: "Konjugiere <b>tun</b> im Präteritum für <b>ich</b>.", a: ["tat"], ph: "z. B. tat",
        e: "tun: ich tat." },
      { input: true, q: "Konjugiere <b>können</b> im Präteritum für <b>ich</b>.", a: ["konnte"], ph: "z. B. konnte",
        e: "können: ich konnte – Modalverben bilden das Präteritum mit „-te“." }
    ],

    erkennen: [
      { q: "Es war einmal ein König.", options: ["Präsens", "Präteritum"], a: 1,
        e: "„Es war einmal“ ist das klassische Märchen-Signal – und „war“ ist Präteritum." },
      { q: "Ich lese gerade ein spannendes Buch.", options: ["Präsens", "Präteritum"], a: 0,
        e: "„lese“ und „gerade“ zeigen die Gegenwart → Präsens." },
      { q: "Sie machte ihre Hausaufgaben.", options: ["Präsens", "Präteritum"], a: 1,
        e: "„machte“ ist die einfache Vergangenheit → Präteritum." },
      { q: "Wir treffen uns morgen um acht.", options: ["Präsens", "Präteritum"], a: 0,
        e: "„treffen“ ist Präsens. Mit einer Zeitangabe drückt es hier die Zukunft aus." },
      { q: "Er aß einen roten Apfel.", options: ["Präsens", "Präteritum"], a: 1,
        e: "„aß“ ist die Präteritum-Form von „essen“." },
      { q: "Der Hund bellt laut.", options: ["Präsens", "Präteritum"], a: 0,
        e: "„bellt“ beschreibt, was gerade passiert → Präsens." },
      { q: "Damals spielte sie jeden Tag Klavier.", options: ["Präsens", "Präteritum"], a: 1,
        e: "„damals“ ist ein Signalwort für die Vergangenheit, „spielte“ ist Präteritum." },
      { q: "Die Sonne scheint.", options: ["Präsens", "Präteritum"], a: 0,
        e: "„scheint“ ist Präsens – eine allgemeine Feststellung." },
      { q: "Gestern ging ich früh ins Bett.", options: ["Präsens", "Präteritum"], a: 1,
        e: "„gestern“ + „ging“ (Präteritum von „gehen“)." },
      { q: "Wir wohnen seit 2020 in Berlin.", options: ["Präsens", "Präteritum"], a: 0,
        e: "„wohnen“ beschreibt einen Zustand, der bis jetzt andauert → Präsens." }
    ],

    umformen: [
      { q: "Setze ins Präteritum: <b>Er geht nach Hause.</b>", options: [
          "Er ging nach Hause.", "Er gehte nach Hause.", "Er ist nach Hause geht.", "Er gehen nach Hause."], a: 0,
        e: "„gehen“ ist stark: gehen → ging. „gehte“ gibt es nicht." },
      { q: "Setze ins Präteritum: <b>Sie schreibt einen Brief.</b>", options: [
          "Sie schreibte einen Brief.", "Sie schrieb einen Brief.", "Sie hat schreibt einen Brief.", "Sie schreiben einen Brief."], a: 1,
        e: "schreiben → schrieb (starkes Verb, kein „-te“)." },
      { q: "Setze ins Präteritum: <b>Wir trinken Tee.</b>", options: [
          "Wir trinkten Tee.", "Wir tranken Tee.", "Wir trinkte Tee.", "Wir haben trinkt Tee."], a: 1,
        e: "trinken → tranken (i → a)." },
      { q: "Setze ins Präteritum: <b>Ich sehe den Vogel.</b>", options: [
          "Ich sehte den Vogel.", "Ich sah den Vogel.", "Ich gesehen den Vogel.", "Ich sieh den Vogel."], a: 1,
        e: "sehen → sah (e → a)." },
      { q: "Setze ins Präteritum: <b>Sie läuft schnell.</b>", options: [
          "Sie laufte schnell.", "Sie lief schnell.", "Sie läufte schnell.", "Sie gelaufen schnell."], a: 1,
        e: "laufen → lief (stark). „laufte“ ist falsch." },
      { q: "Setze ins Präteritum: <b>Die Kinder essen Kuchen.</b>", options: [
          "Die Kinder aßen Kuchen.", "Die Kinder essten Kuchen.", "Die Kinder essen Kuchen.", "Die Kinder geessen Kuchen."], a: 0,
        e: "essen → aßen (e → a, Endung „-en“)." }
    ],

    signal: [
      { q: "Welches Signalwort deutet auf das <b>Präteritum</b> hin?", options: ["gestern", "morgen", "gerade", "jeden Tag"], a: 0,
        e: "„gestern“ zeigt Vergangenheit. „morgen“ und „jeden Tag“ passen zum Präsens." },
      { q: "Welches Signalwort deutet auf das <b>Präsens</b> hin?", options: ["damals", "früher", "gerade", "eines Tages"], a: 2,
        e: "„gerade“ bedeutet „im Moment“ → Präsens." },
      { q: "Welche Wendung leitet typischerweise ein Präteritum ein?", options: ["Es war einmal", "Morgen wird", "Jetzt gerade", "Jeden Morgen"], a: 0,
        e: "„Es war einmal …“ ist der klassische Märchenanfang im Präteritum." },
      { q: "Welches Signalwort gehört zur Vergangenheit?", options: ["heute", "morgen", "damals", "gerade eben"], a: 2,
        e: "„damals“ verweist auf einen abgeschlossenen Zeitpunkt in der Vergangenheit." },
      { q: "Welche Zeitangabe passt typisch zum Präsens?", options: ["letzte Woche", "jeden Tag", "damals", "vor drei Jahren"], a: 1,
        e: "„jeden Tag“ beschreibt eine wiederkehrende Handlung → Präsens." },
      { q: "„Plötzlich“ und „eines Tages“ sind typische Signale für …", options: ["das Präsens", "das Präteritum", "eine Anleitung", "einen Witz"], a: 1,
        e: "Solche Erzähl-Signale stehen meist im Präteritum." }
    ],

    wann: [
      { q: "Du schreibst ein Märchen. Welche Zeitform passt?", options: ["Präsens", "Präteritum"], a: 1,
        e: "Märchen und Erzählungen stehen traditionell im Präteritum: „Es war einmal …“" },
      { q: "Du beschreibst, was du gerade machst. Welche Zeitform?", options: ["Präsens", "Präteritum"], a: 0,
        e: "Für alles, was jetzt passiert, nutzt du das Präsens." },
      { q: "Du schreibst einen Zeitungsbericht über ein Ereignis von gestern. Welche Zeitform?", options: ["Präsens", "Präteritum"], a: 1,
        e: "Schriftliche Berichte verwenden meist das Präteritum." },
      { q: "Du schreibst eine Kochanleitung. Welche Zeitform?", options: ["Präsens", "Präteritum"], a: 0,
        e: "Anleitungen und Rezepte stehen im Präsens (oft im Imperativ): „Nimm die Eier …“" },
      { q: "Du erzählst von deinem letzten Urlaub. Welche Form ist im schriftlichen Erzählen üblich?", options: ["Präsens", "Präteritum"], a: 1,
        e: "Im schriftlichen Erzählen ist das Präteritum die typische Erzählzeit." },
      { q: "Eine Geschichte beginnt mit „Es war einmal“. Welche Zeitform folgt?", options: ["Präsens", "Präteritum"], a: 1,
        e: "Der Märchenanfang ist bereits Präteritum – die Erzählung bleibt in dieser Zeit." }
    ]
  },

  /* -------------------------------------------------------
     GEDICHTE
     ------------------------------------------------------- */
  gedichte: {

    poems: [
      {
        id: "erlkoenig",
        title: "Erlkönig",
        author: "Johann Wolfgang von Goethe",
        year: "1782",
        epoch: "Sturm und Drang",
        lines: "Wer reitet so spät durch Nacht und Wind?\nEs ist der Vater mit seinem Kind;\nEr hat den Knaben wohl in dem Arm,\nEr faßt ihn sicher, er hält ihn warm.",
        facts: [
          "Reimschema: aabb – Paarreim",
          "Metrum: Jambus, vierhebige Verse",
          "Der Erlkönig erscheint nur dem Kind – Realität und Fantasie überlagern sich.",
          "Berühmte Ballade: Dialoge zwischen Vater, Kind und Erlkönig."
        ],
        tags: ["Paarreim aabb", "Jambus", "Ballade"]
      },
      {
        id: "zauberlehrling",
        title: "Der Zauberlehrling",
        author: "Johann Wolfgang von Goethe",
        year: "1797",
        epoch: "Weimarer Klassik",
        lines: "Hat der alte Hexenmeister\nsich doch einmal wegbegeben!\nUnd nun sollen seine Geister\nauch nach meinem Willen leben.",
        facts: [
          "Reimschema: abab – Kreuzreim",
          "Metrum: Trochäus",
          "Thema: Der Mensch verliert die Kontrolle über die Kräfte, die er gerufen hat.",
          "Die Ballade wurde später von Disney („Fantasia“) berühmt gemacht."
        ],
        tags: ["Kreuzreim abab", "Trochäus", "Ballade"]
      },
      {
        id: "panther",
        title: "Der Panther",
        author: "Rainer Maria Rilke",
        year: "1903",
        epoch: "Moderne / Symbolismus",
        lines: "Sein Blick ist vom Vorübergehn der Stäbe\nso müd geworden, daß er nichts mehr hält.\nIhm ist, als ob es tausend Stäbe gäbe\nund hinter tausend Stäben keine Welt.",
        facts: [
          "Reimschema: abab – Kreuzreim",
          "Metrum: Jambus, fünfhebige Verse",
          "Stilmittel: Hyperbel („tausend Stäbe“), Metapher für Gefangenschaft",
          "Stimmung: Erstarrung, Resignation, Einsamkeit."
        ],
        tags: ["Kreuzreim abab", "Jambus", "Hyperbel"]
      },
      {
        id: "mondnacht",
        title: "Mondnacht",
        author: "Joseph von Eichendorff",
        year: "1837",
        epoch: "Romantik",
        lines: "Es war, als hätt' der Himmel\ndie Erde still geküsst,\ndass sie im Blütenschimmer\nvon ihm nun träumen müsst.",
        facts: [
          "Reimschema: abab – Kreuzreim",
          "Stilmittel: Personifikation (Himmel und Erde werden vermenschlicht)",
          "Thema: Sehnsucht und Einswerden mit der Natur – typisch Romantik.",
          "Der Reim Himmel/Schimmer ist ein unreiner Reim."
        ],
        tags: ["Kreuzreim abab", "Personifikation", "Romantik"]
      },
      {
        id: "mond",
        title: "Der Mond ist aufgegangen",
        author: "Matthias Claudius",
        year: "1779",
        epoch: "Empfindsamkeit",
        lines: "Der Mond ist aufgegangen,\ndie goldnen Sternlein prangen\nam Himmel hell und klar;\nder Wald steht schwarz und schweiget,\nund aus den Wiesen steiget\nder weiße Nebel wunderbar.",
        facts: [
          "Reimschema: aab ccb – Schweifreim",
          "Metrum: Jambus",
          "Stilmittel: Personifikation („der Wald … schweiget“), Alliteration („schwarz und schweiget“)",
          "Abendlied mit ruhiger, andächtiger Stimmung."
        ],
        tags: ["Schweifreim", "Jambus", "Personifikation"]
      },
      {
        id: "loreley",
        title: "Die Loreley",
        author: "Heinrich Heine",
        year: "1824",
        epoch: "Romantik",
        lines: "Ich weiß nicht, was soll es bedeuten,\nDaß ich so traurig bin;\nEin Märchen aus alten Zeiten,\nDas kommt mir nicht aus dem Sinn.",
        facts: [
          "Reimschema: abab – Kreuzreim",
          "„Daß“ ist die alte Schreibweise von „dass“ – hier eine Konjunktion.",
          "Thema: unerklärliche Traurigkeit und Sehnsucht – typisch Romantik.",
          "Die Figur der Loreley lockt Männer in den Rhein."
        ],
        tags: ["Kreuzreim abab", "Romantik", "Heine"]
      }
    ],

    reim: [
      { q: "Welches Wort reimt sich auf <b>Haus</b>?", options: ["Maus", "Baum", "Tisch", "Licht"], a: 0,
        e: "Haus – Maus: gleicher Endlaut „-aus“." },
      { q: "Welches Wort reimt sich auf <b>Wind</b>?", options: ["Kind", "Berg", "Sonne", "Nacht"], a: 0,
        e: "Wind – Kind: gleicher Endlaut „-ind“." },
      { q: "Welches Wort reimt sich auf <b>Nacht</b>?", options: ["Pracht", "Tag", "Stern", "Wald"], a: 0,
        e: "Nacht – Pracht: gleicher Endlaut „-acht“." },
      { q: "Welches Wort reimt sich auf <b>Herz</b>?", options: ["Schmerz", "Liebe", "Freude", "Glück"], a: 0,
        e: "Herz – Schmerz: gleicher Endlaut „-erz“." },
      { q: "Welches Wort reimt sich auf <b>Klang</b>?", options: ["Gesang", "Bild", "Ton", "Musik"], a: 0,
        e: "Klang – Gesang: gleicher Endlaut „-ang“." },
      { q: "Welches Wort reimt sich auf <b>Sonne</b>?", options: ["Wonne", "Mond", "Schein", "Licht"], a: 0,
        e: "Sonne – Wonne: gleicher Endlaut „-onne“." },
      { q: "Wie heißt das Reimschema <b>aabb</b>?", options: ["Paarreim", "Kreuzreim", "umarmender Reim", "Schweifreim"], a: 0,
        e: "Zwei aufeinanderfolgende Verse reimen sich: aa, bb → Paarreim." },
      { q: "Wie heißt das Reimschema <b>abab</b>?", options: ["Kreuzreim", "Paarreim", "umarmender Reim", "Schweifreim"], a: 0,
        e: "Die Reime wechseln sich ab: a b a b → Kreuzreim." },
      { q: "Wie heißt das Reimschema <b>abba</b>?", options: ["umarmender Reim", "Kreuzreim", "Paarreim", "Schweifreim"], a: 0,
        e: "Der a-Reim umschließt den b-Reim: a b b a → umarmender Reim." },
      { q: "Welches Reimschema hat der Anfang von Goethes „Erlkönig“ (Wind / Kind / Arm / warm)?", options: ["aabb", "abab", "abba", "aab"], a: 0,
        e: "Wind und Kind reimen sich (a), Arm und warm reimen sich (b) → aabb, ein Paarreim." },
      { q: "Welches Reimschema hat der Anfang von Goethes „Zauberlehrling“ (Hexenmeister / wegbegeben / Geister / leben)?", options: ["abab", "aabb", "abba", "aab"], a: 0,
        e: "meister und Geister reimen sich (a), wegbegeben und leben (b) → abab, ein Kreuzreim." },
      { q: "Was ist ein <b>unreiner Reim</b>?", options: [
          "Die Endsilben klingen nur ähnlich, z. B. Himmel/Schimmer.",
          "Ein Reim, der gar nicht vorkommt.",
          "Ein Reim mit drei Silben.",
          "Ein Reim am Strophenende."], a: 0,
        e: "Beim unreinen Reim stimmen die Endlaute nicht exakt überein – Himmel/Schimmer ist so ein Fall." }
    ],

    metrum: [
      { q: "Welches Metrum: „Wer <span class='stress'>rei</span>tet so <span class='stress'>spät</span> durch <span class='stress'>Nacht</span> und <span class='stress'>Wind</span>“?", options: ["Jambus", "Trochäus", "Daktylus", "Anapäst"], a: 0,
        e: "Unbetont–betont (xX): wer REI-tet so SPÄT … Die Betonung steigt an → Jambus.", rhythm: [0,1,0,0,1,0,1,0,1], bpm: 150 },
      { q: "Welches Metrum: „<span class='stress'>Hat</span> der <span class='stress'>al</span>te <span class='stress'>He</span>xen<span class='stress'>meis</span>ter“?", options: ["Trochäus", "Jambus", "Daktylus", "Anapäst"], a: 0,
        e: "Betont–unbetont (Xx): HAT der AL-te HE-xen-MEIS-ter → Trochäus.", rhythm: [1,0,1,0,1,0,1,0], bpm: 132 },
      { q: "Welches Metrum: „<span class='stress'>Freund</span>li-che <span class='stress'>Wor</span>te“?", options: ["Daktylus", "Jambus", "Trochäus", "Anapäst"], a: 0,
        e: "Betont–unbetont–unbetont (Xxx): FREUND-li-che WOR-te → Daktylus." },
      { q: "Welches Metrum: „und es <span class='stress'>war</span>“?", options: ["Anapäst", "Jambus", "Trochäus", "Daktylus"], a: 0,
        e: "Unbetont–unbetont–betont (xxX): und es WAR → Anapäst." },
      { q: "Was beschreibt das <b>Metrum</b> eines Gedichts?", options: [
          "Das Muster aus betonten und unbetonten Silben",
          "Die Anzahl der Strophen",
          "Den Klang der Reimwörter",
          "Das Thema des Gedichts"], a: 0,
        e: "Das Metrum ist der regelmäßige Wechsel von Hebungen (betont) und Senkungen (unbetont)." },
      { q: "Welches Metrum hat „Der <span class='stress'>Mond</span> ist <span class='stress'>auf</span>ge<span class='stress'>gan</span>gen“?", options: ["Jambus", "Trochäus", "Daktylus", "Anapäst"], a: 0,
        e: "der MOND ist AUF-ge-GAN-gen → unbetont–betont, also Jambus.", rhythm: [0,1,0,1,0,1,0], bpm: 140 },
      { q: "Welches Metrum hat „<span class='stress'>Sah</span> ein <span class='stress'>Knab</span>' ein <span class='stress'>Rös</span>lein <span class='stress'>stehn</span>“?", options: ["Trochäus", "Jambus", "Daktylus", "Anapäst"], a: 0,
        e: "SAH ein KNAB ein RÖS-lein STEHN → betont–unbetont, also Trochäus." },
      { q: "Was ist eine <b>Hebung</b>?", options: ["Eine betonte Silbe", "Eine unbetonte Silbe", "Eine Strophe", "Ein Reim"], a: 0,
        e: "Hebung = betonte Silbe, Senkung = unbetonte Silbe." },
      { q: "Was ist eine <b>Senkung</b>?", options: ["Eine unbetonte Silbe", "Eine betonte Silbe", "Das Versende", "Der Reim"], a: 0,
        e: "Senkungen sind die unbetonten Silben im metrischen Muster." },
      { q: "Wie viele Hebungen hat ein <b>Vierheber</b>?", options: ["4", "2", "6", "8"], a: 0,
        e: "Ein Vierheber hat vier betonte Silben pro Vers." }
    ],

    stilmittel: [
      { q: "„Der Wald steht schwarz und schweiget.“ – Welches Stilmittel?", options: ["Personifikation", "Vergleich", "Hyperbel", "Anapher"], a: 0,
        e: "Der Wald bekommt eine menschliche Fähigkeit: Er schweigt → Personifikation." },
      { q: "„Ihm ist, als ob es tausend Stäbe gäbe.“ – Welches Stilmittel?", options: ["Vergleich", "Metapher", "Alliteration", "Personifikation"], a: 0,
        e: "Der Vergleich wird mit „als ob“ eingeleitet. Eine Metapher käme ohne „wie/als ob“ aus." },
      { q: "„tausend Stäbe“ – Welches Stilmittel?", options: ["Hyperbel", "Metapher", "Anapher", "Vergleich"], a: 0,
        e: "Eine bewusste Übertreibung nennt man Hyperbel." },
      { q: "„Röslein, Röslein, Röslein rot“ – Welches Stilmittel?", options: ["Repetitio", "Metapher", "Vergleich", "Hyperbel"], a: 0,
        e: "Die Wiederholung desselben Wortes heißt Repetitio." },
      { q: "„schwarz und schweiget“ – Welches Stilmittel?", options: ["Alliteration", "Anapher", "Vergleich", "Personifikation"], a: 0,
        e: "Beide Wörter beginnen mit dem gleichen Laut „schw“ → Alliteration." },
      { q: "Was ist eine <b>Metapher</b>?", options: [
          "Ein sprachliches Bild ohne „wie“",
          "Ein Bild mit „wie“",
          "Eine Übertreibung",
          "Eine Wiederholung am Versanfang"], a: 0,
        e: "Die Metapher überträgt eine Bedeutung direkt, ohne Vergleichswort: „ein Meer aus Tränen“." },
      { q: "Was ist ein <b>Vergleich</b>?", options: [
          "Ein Bild mit „wie“ oder „als ob“",
          "Ein Bild ohne „wie“",
          "Eine Lautwiederholung",
          "Eine Strophe mit vier Versen"], a: 0,
        e: "Beim Vergleich wird ausdrücklich verglichen: „stark wie ein Löwe“." },
      { q: "Was ist eine <b>Anapher</b>?", options: [
          "Wiederholung eines Wortes am Anfang mehrerer Verse",
          "Wiederholung eines Lautes",
          "Eine Übertreibung",
          "Ein Reim im Inneren eines Verses"], a: 0,
        e: "Die Anapher wiederholt Wörter am Satz- oder Versanfang: „Ich sah … Ich sah …“" },
      { q: "Was ist eine <b>Alliteration</b>?", options: [
          "Mehrere Wörter beginnen mit demselben Laut",
          "Mehrere Verse enden gleich",
          "Ein Wort wird übertrieben",
          "Ein Ding wird vermenschlicht"], a: 0,
        e: "Alliteration = Stabreim: „Milch macht müde Männer munter“." },
      { q: "Was ist eine <b>Personifikation</b>?", options: [
          "Ein Gegenstand oder Tier handelt wie ein Mensch",
          "Eine starke Übertreibung",
          "Ein Vergleich mit „wie“",
          "Eine Wiederholung von Lauten"], a: 0,
        e: "Bei der Personifikation werden Dinge vermenschlicht: „Die Sonne lacht.“" },
      { q: "„die goldnen Sternlein prangen“ – Welches Stilmittel?", options: ["Personifikation", "Vergleich", "Hyperbel", "Alliteration"], a: 0,
        e: "„Prangen“ (sich schmücken, stolz leuchten) ist eine menschliche Eigenschaft → Personifikation." },
      { q: "Welches Stilmittel steckt in „Nacht und Wind“ (Erlkönig)?", options: ["Paarformel / Hendiadyoin", "Anapher", "Hyperbel", "Vergleich"], a: 0,
        e: "Zwei verwandte Begriffe werden mit „und“ verbunden: eine Paarformel. Sie verstärkt die bedrohliche Stimmung." }
    ],

    luecke: [
      { q: "Wer reitet so spät durch Nacht und ___?", options: ["Wind", "Kind", "Wald", "Sturm"], a: 0,
        hint: "Erlkönig · Goethe",
        e: "„… durch Nacht und Wind“ – der Wind gehört zur unheimlichen Atmosphäre der Ballade." },
      { q: "Es ist der Vater mit seinem ___", options: ["Kind", "Pferd", "Hund", "Freund"], a: 0,
        hint: "Erlkönig · Goethe",
        e: "Der Vater reitet mit seinem kranken Kind durch die Nacht." },
      { q: "Röslein auf der ___", options: ["Heiden", "Weiden", "Wiesen", "Matten"], a: 0,
        hint: "Heidenröslein · Goethe",
        e: "„Röslein auf der Heiden“ – die Heide ist eine karge Landschaft." },
      { q: "Sah ein Knab' ein Röslein ___", options: ["stehn", "gehn", "blühn", "wehn"], a: 0,
        hint: "Heidenröslein · Goethe",
        e: "„Sah ein Knab' ein Röslein stehn“ – der Knabe entdeckt die Rose." },
      { q: "Sein Blick ist vom Vorübergehn der ___", options: ["Stäbe", "Bäume", "Mauern", "Menschen"], a: 0,
        hint: "Der Panther · Rilke",
        e: "Die Stäbe des Käfigs sind das zentrale Bild für die Gefangenschaft." },
      { q: "Der Mond ist ___", options: ["aufgegangen", "untergegangen", "verschwunden", "erwacht"], a: 0,
        hint: "Abendlied · Claudius",
        e: "„Der Mond ist aufgegangen“ – der Beginn des berühmten Abendlieds." },
      { q: "Es war, als hätt' der Himmel die Erde still ___", options: ["geküsst", "berührt", "gesehen", "geliebt"], a: 0,
        hint: "Mondnacht · Eichendorff",
        e: "„… die Erde still geküsst“ – eine Personifikation und ein romantisches Bild." },
      { q: "Hat der alte Hexen___ sich doch einmal wegbegeben!", options: ["meister", "geist", "zauber", "lehrer"], a: 0,
        hint: "Der Zauberlehrling · Goethe",
        e: "„Hat der alte Hexenmeister sich doch einmal wegbegeben!“ – der Lehrling ist allein." },
      { q: "Ich weiß nicht, was soll es ___", options: ["bedeuten", "bedeutet", "zeigen", "sagen"], a: 0,
        hint: "Die Loreley · Heine",
        e: "„Ich weiß nicht, was soll es bedeuten, / Daß ich so traurig bin“." }
    ],

    wissen: [
      { q: "Wie nennt man eine Zeile in einem Gedicht?", options: ["Vers", "Strophe", "Absatz", "Kapitel"], a: 0,
        e: "Eine Zeile im Gedicht heißt Vers. Mehrere Verse bilden eine Strophe." },
      { q: "Wie nennt man eine Gruppe von Versen?", options: ["Strophe", "Vers", "Reim", "Kadenz"], a: 0,
        e: "Mehrere Verse bilden eine Strophe – meist durch eine Leerzeile getrennt." },
      { q: "Wie viele Verse hat ein klassisches <b>Sonett</b>?", options: ["14", "8", "16", "12"], a: 0,
        e: "Ein Sonett hat 14 Verse: zwei Quartette (4+4) und zwei Terzette (3+3)." },
      { q: "Wie heißt der Sprecher im Gedicht?", options: ["Lyrisches Ich", "Erzähler", "Autor", "Protagonist"], a: 0,
        e: "Das lyrische Ich ist die Stimme im Gedicht – nicht automatisch der Autor." },
      { q: "Was ist ein <b>Enjambement</b>?", options: [
          "Ein Zeilensprung: Der Satz läuft über das Versende hinaus",
          "Ein Reim im Versinneren",
          "Eine besonders lange Strophe",
          "Ein fehlender Reim"], a: 0,
        e: "Beim Enjambement (Zeilensprung) endet der Satz nicht mit dem Vers, sondern läuft weiter." },
      { q: "Welche Epoche: „Mondnacht“ (Eichendorff) und „Loreley“ (Heine)?", options: ["Romantik", "Aufklärung", "Naturalismus", "Expressionismus"], a: 0,
        e: "Sehnsucht, Natur und das Unheimliche sind typische Motive der Romantik." },
      { q: "Welches Reimschema hat der <b>Schweifreim</b>?", options: ["aab ccb", "aabb", "abab", "abba"], a: 0,
        e: "Der Schweifreim verbindet einen Paarreim mit einer Waise: aab ccb." },
      { q: "Wer schrieb „Der Panther“?", options: ["Rainer Maria Rilke", "Johann Wolfgang von Goethe", "Heinrich Heine", "Theodor Fontane"], a: 0,
        e: "„Der Panther“ stammt von Rainer Maria Rilke (1903)." },
      { q: "Wer schrieb „Erlkönig“?", options: ["Johann Wolfgang von Goethe", "Friedrich Schiller", "Heinrich Heine", "Eichendorff"], a: 0,
        e: "Goethe schrieb die Ballade „Erlkönig“ im Jahr 1782." },
      { q: "Was ist eine <b>Waise</b> im Reimschema?", options: [
          "Eine reimlose Zeile",
          "Ein Reim mit drei Silben",
          "Der erste Vers",
          "Ein Vers ohne Metrum"], a: 0,
        e: "Eine Waise ist eine Zeile ohne Reimpartner – im Schema oft mit „x“ markiert." },
      { q: "Was ist ein <b>Paarreim</b>?", options: [
          "Zwei aufeinanderfolgende Verse reimen sich",
          "Vier Verse reimen sich kreuzweise",
          "Der erste und der letzte Vers reimen sich",
          "Jede Strophe reimt anders"], a: 0,
        e: "Beim Paarreim reimen sich jeweils zwei direkt aufeinanderfolgende Verse: aa bb." },
      { q: "Wie viele Strophen hat ein klassisches Sonett?", options: ["4", "3", "2", "5"], a: 0,
        e: "Zwei Quartette und zwei Terzette – also vier Strophen." }
    ]
  }
};
