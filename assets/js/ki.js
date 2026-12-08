/* =========================================================
   Lumi – lokale Lern-KI
   Kein Server, keine API, keine Kosten. Lumi arbeitet mit
   sprachlichen Regeln, einem Wissenspool und Heuristiken.
   ========================================================= */

window.KiBrain = (function () {

  const norm = function (s) {
    return String(s)
      .toLowerCase()
      .replace(/ß/g, "ss")
      .replace(/[.,!?;:„“"''’()\[\]–—]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const escapeHtml = function (s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  const stripTags = function (s) {
    return String(s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  };

  const shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  };

  const pick = function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  };

  const PRONOUNS = ["du", "ich", "er", "sie", "es", "wir", "ihr", "man", "mich", "dich", "uns", "euch", "mir", "dir"];

  const NOUNS = [
    "haus", "buch", "auto", "hund", "katze", "schule", "stadt", "tag", "jahr", "zeit",
    "mensch", "kind", "frau", "mann", "baum", "blume", "sonne", "mond", "wasser",
    "strasse", "straße", "tisch", "stuhl", "fenster", "tür", "garten", "freund",
    "lehrer", "lehrerin", "schüler", "schülerin", "sprache", "wort", "satz", "gedicht",
    "übung", "mädchen", "junge", "vater", "mutter", "bruder", "schwester", "zug",
    "bahnhof", "wetter", "stück", "kuchen", "fahrrad", "lied", "bild", "traum",
    "nacht", "wind", "arm", "welt", "blick", "erde", "himmel", "stern", "wald",
    "wiese", "nebel", "schloss", "könig", "prinzessin", "brief", "zeitung", "unfall",
    "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag",
    "ferien", "urlaub", "regen", "schnee", "wolke", "berg", "meer", "insel", "straße",
    "zimmer", "küche", "bad", "telefon", "computer", "handy", "uhr", "farbe", "musik",
    "stimme", "geschichte", "frage", "antwort", "aufgabe", "prüfung", "note"
  ];
  const NOUN_SET = new Set(NOUNS);

  const PRAET = ["war", "waren", "warst", "wart", "hatte", "hatten", "hattest",
    "ging", "gingen", "gingst", "kam", "kamen", "kamst", "sah", "sahen", "sahst",
    "schrieb", "schrieben", "schriebst", "las", "lasen", "last", "sprach", "sprachen",
    "aß", "aßen", "trank", "tranken", "lief", "liefen", "fand", "fanden", "gab",
    "gaben", "nahm", "nahmen", "blieb", "blieben", "fuhr", "fuhren", "flog", "flogen",
    "sang", "sangen", "dachte", "dachten", "brachte", "brachten", "wusste", "wussten",
    "konnte", "konnten", "musste", "mussten", "wollte", "wollten", "sollte", "sollten",
    "durfte", "durften", "mochte", "mochten", "wurde", "wurden", "stand", "standen",
    "saß", "saßen", "lag", "lagen", "tat", "taten", "bat", "baten", "hieß", "hießen",
    "fiel", "fielen", "hielt", "hielten", "zog", "zogen"];
  const PRAET_SET = new Set(PRAET);

  const PRESENT = ["bin", "bist", "ist", "sind", "seid", "habe", "hast", "hat",
    "haben", "habt", "gehe", "gehst", "geht", "gehen", "komme", "kommst", "kommt",
    "kommen", "mache", "machst", "macht", "machen", "sehe", "siehst", "sieht",
    "sehen", "lese", "liest", "lesen", "schreibe", "schreibst", "schreibt",
    "schreiben", "esse", "isst", "essen", "trinke", "trinkst", "trinkt", "trinken",
    "laufe", "läufst", "läuft", "laufen", "fahre", "fährst", "fährt", "fahren",
    "spreche", "sprichst", "spricht", "sprechen", "weiß", "weißt", "wissen",
    "kann", "kannst", "können", "muss", "musst", "müssen", "will", "willst",
    "wollen", "soll", "sollst", "sollen", "darf", "darfst", "dürfen", "mag",
    "magst", "mögen"];
  const PRESENT_SET = new Set(PRESENT);

  const VERBISH = new Set(PRESENT.concat(PRAET).concat([
    "schaffe", "schaffst", "schafft", "schaffen", "brauche", "brauchst", "braucht", "brauchen",
    "wohne", "wohnst", "wohnt", "wohnen", "spiele", "spielst", "spielt", "spielen",
    "lerne", "lernst", "lernt", "lernen", "arbeite", "arbeitest", "arbeitet", "arbeiten",
    "rede", "redest", "redet", "reden", "frage", "fragst", "fragt", "fragen",
    "antworte", "antwortest", "antwortet", "antworten", "verstehe", "verstehst", "versteht", "verstehen",
    "koche", "kochst", "kocht", "kochen", "putze", "putzt", "putzen", "warte", "wartest", "wartet", "warten",
    "feiere", "feierst", "feiert", "feiern", "schlafe", "schläfst", "schläft", "schlafen",
    "hilfst", "hilft", "treffe", "triffst", "trifft", "treffen", "fliege", "fliegst", "fliegt", "fliegen",
    "reise", "reist", "reisen", "kaufe", "kaufst", "kauft", "kaufen", "hole", "holst", "holt", "holen"
  ]));

  const WRONG_PRAET = {
    "gehte": "ging", "gehten": "gingen", "gehtest": "gingst",
    "schreibte": "schrieb", "schreibten": "schrieben",
    "laufte": "lief", "lauften": "liefen",
    "sehte": "sah", "sehten": "sahen",
    "trinkte": "trank", "trinkten": "tranken",
    "essete": "aß", "nehmte": "nahm",
    "findete": "fand", "singte": "sang", "denkte": "dachte",
    "bringte": "brachte", "wisste": "wusste"
  };

  const OLD_SPELLING = {
    "daß": "dass", "muß": "muss", "mußt": "musst", "müßt": "müsst",
    "wißt": "wisst", "läßt": "lässt", "haßt": "hasst", "ißt": "isst", "mißt": "misst"
  };

  function ctx(text, idx, len) {
    const start = Math.max(0, idx - 32);
    const end = Math.min(text.length, idx + len + 32);
    return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
  }

  /* ---------------- Textanalyse ---------------- */

  function analyze(raw) {
    const text = String(raw || "").trim();
    if (!text) return "Schreib mir einfach einen Satz oder Absatz – ich prüfe ihn dann. ✍️";
    if (text.split(/\s+/).length < 2) {
      return "Das ist noch etwas kurz. Schreib mir mindestens einen ganzen Satz, z. B.: „Ich hoffe, dass du kommst.“";
    }

    const issues = [];
    const checkedNotes = [];
    let dassCount = 0;

    /* 1. das / dass */
    const re = /\b(das|dass|daß)\b/gi;
    let m;
    while ((m = re.exec(text)) !== null) {
      dassCount++;
      const word = m[1].toLowerCase();
      const idx = m.index;
      const after = text.slice(idx + m[0].length);
      const nextWordMatch = after.match(/^\s*([A-Za-zÄÖÜäöüß]+)/);
      const nextWord = nextWordMatch ? nextWordMatch[1].toLowerCase() : "";
      const before = text.slice(0, idx);
      const prevChar = before.trimEnd().slice(-1);

      if (word === "das") {
        const afterTokens = after.trim().split(/\s+/).filter(Boolean).slice(0, 4).map(function (w) {
          return w.toLowerCase().replace(/[^a-zäöüß]/g, "");
        });
        const restTokens = afterTokens.slice(1);
        const hasVerb = restTokens.some(function (w) { return VERBISH.has(w); });

        const prevWordMatch = before.replace(/[,\s]+$/, "").match(/([A-Za-zÄÖÜäöüß]+)$/);
        const prevWord = prevWordMatch ? prevWordMatch[1].toLowerCase() : "";
        const commaBefore = prevChar === ",";
        const THINK = ["hoffe", "hoffst", "glaube", "glaubst", "denke", "denkst", "sage", "sagst",
          "finde", "findest", "weiß", "weißt", "meine", "meinst", "behaupte", "behauptest",
          "wünsche", "wünschst", "fürchte", "fürchtest", "freue", "freust", "ärgert", "ärgerst",
          "wichtig", "gut", "schön", "klar", "richtig", "falsch", "besser", "traurig", "schade",
          "möglich", "nötig", "üblich", "bekannt", "sicher"];
        const likelyConjunction = commaBefore ? THINK.indexOf(prevWord) !== -1 : true;

        if (PRONOUNS.indexOf(nextWord) !== -1 && hasVerb && likelyConjunction) {
          const commaHint = commaBefore
            ? "Das Komma davor ist richtig."
            : "Und davor gehört ein **Komma**.";
          issues.push({
            kind: "fix",
            text: "„" + ctx(text, idx, m[0].length) + "“ → Hier muss **dass** stehen (Konjunktion). " + commaHint + " Die Ersatzprobe mit „dieses“ funktioniert nicht."
          });
        }
      }

      if (word === "dass" || word === "daß") {
        if (before && /[A-Za-zÄÖÜäöüß0-9]/.test(prevChar)) {
          issues.push({
            kind: "fix",
            text: "Vor „**dass**“ fehlt vermutlich ein **Komma**: „" + ctx(text, idx, m[0].length) + "“ – Nebensätze mit „dass“ werden abgetrennt."
          });
        }
      }
    }
    if (dassCount) checkedNotes.push(dassCount + "× das/dass geprüft");

    /* 2. Alte Rechtschreibung */
    Object.keys(OLD_SPELLING).forEach(function (oldWord) {
      const rx = new RegExp("\\b" + oldWord + "\\b", "gi");
      let found;
      while ((found = rx.exec(text)) !== null) {
        const original = found[0];
        const replacement = original[0] === original[0].toUpperCase()
          ? OLD_SPELLING[oldWord][0].toUpperCase() + OLD_SPELLING[oldWord].slice(1)
          : OLD_SPELLING[oldWord];
        issues.push({
          kind: "fix",
          text: "„" + original + "“ ist **alte Rechtschreibung** → heute: „" + replacement + "“."
        });
      }
    });

    /* 3. Falsche Präteritum-Formen */
    Object.keys(WRONG_PRAET).forEach(function (wrong) {
      const rx = new RegExp("\\b" + wrong + "\\b", "gi");
      let found;
      while ((found = rx.exec(text)) !== null) {
        issues.push({
          kind: "fix",
          text: "„" + found[0] + "“ ist keine korrekte Präteritumform → richtig: „" + WRONG_PRAET[wrong] + "“."
        });
      }
    });

    /* 4. Zeitformen-Mix */
    const tokens = text.toLowerCase().match(/[a-zäöüß]+/g) || [];
    const hasPast = tokens.some(function (w) { return PRAET_SET.has(w); });
    const hasPresent = tokens.some(function (w) { return PRESENT_SET.has(w); });
    if (hasPast && hasPresent) {
      issues.push({
        kind: "tip",
        text: "Du mischst **Präsens und Präteritum**. Das kann gewollt sein – in einer Erzählung solltest du aber meist bei einer Zeitform bleiben."
      });
    }

    /* 5. Perfekt entdeckt */
    if (/\b(habe|hast|hat|haben|habt)\s+(ge[a-zäöüß]{2,}|[a-zäöüß]{3,}t)\b/i.test(text)) {
      issues.push({
        kind: "tip",
        text: "Du verwendest das **Perfekt** („habe … gemacht“). Das passt gut zum Sprechen – beim Schreiben von Geschichten ist das Präteritum üblicher."
      });
    }

    /* 6. Großschreibung von „ich“ */
    const ichRx = /\bich\b/g;
    let ichMatch;
    while ((ichMatch = ichRx.exec(text)) !== null) {
      issues.push({
        kind: "fix",
        text: "„**ich**“ wird im Deutschen immer **großgeschrieben**: „" + ctx(text, ichMatch.index, 3) + "“."
      });
      break;
    }

    /* 7. Satzanfänge klein */
    const startRx = /(^|[.!?]\s+)([a-zäöüß])/g;
    let sm;
    while ((sm = startRx.exec(text)) !== null) {
      const letterIdx = sm.index + sm[0].length - 1;
      issues.push({
        kind: "fix",
        text: "Ein **Satzanfang** ist klein: „" + ctx(text, letterIdx, 1) + "“ → Großbuchstaben nicht vergessen."
      });
      break;
    }

    /* 8. Nomen klein */
    const nounRx = new RegExp("\\b(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|mein|meine|meinen|meinem|dein|deine|sein|seine|ihre|ihren|ihrem|unser|unsere|kein|keine|keinen)\\s+([a-zäöüß]{3,})\\b", "g");
    let nm;
    while ((nm = nounRx.exec(text)) !== null) {
      const noun = nm[1];
      if (NOUN_SET.has(noun)) {
        issues.push({
          kind: "fix",
          text: "**Nomen** schreibt man groß: „" + noun + "“ → „" + noun[0].toUpperCase() + noun.slice(1) + "“ in „" + ctx(text, nm.index, nm[0].length) + "“."
        });
        break;
      }
    }

    /* 9. Komma-Abstand & doppelte Leerzeichen */
    if (/,[^\s\d]/.test(text)) {
      issues.push({ kind: "fix", text: "Nach einem **Komma** gehört ein Leerzeichen." });
    }
    if (/ {2,}/.test(text)) {
      issues.push({ kind: "fix", text: "Du hast **doppelte Leerzeichen** eingebaut." });
    }

    /* 10. Schlusszeichen */
    if (!/[.!?…"“)]\s*$/.test(text)) {
      issues.push({ kind: "fix", text: "Am Satzende fehlt ein **Satzzeichen** (Punkt, Fragezeichen oder Ausrufezeichen)." });
    }

    const words = text.split(/\s+/).filter(Boolean).length;
    const sentences = text.split(/[.!?]+/).filter(function (s) { return s.trim().length > 0; }).length || 1;

    const lines = [];
    lines.push("**Prüfbericht** · " + words + " Wörter · " + sentences + (sentences === 1 ? " Satz" : " Sätze"));
    lines.push("");

    if (!issues.length) {
      lines.push("**Sieht gut aus!** ✅ Ich habe keinen klaren Fehler gefunden.");
      if (checkedNotes.length) lines.push("Geprüft: " + checkedNotes.join(", ") + ".");
      lines.push("");
      lines.push("_Tipp: Lies deinen Text einmal laut – so hörst du holprige Stellen selbst._");
    } else {
      lines.push("Ich habe **" + issues.length + " Hinweis" + (issues.length === 1 ? "" : "e") + "** für dich:");
      lines.push("");
      issues.forEach(function (issue) {
        lines.push("• " + issue.text);
      });
      lines.push("");
      lines.push("_Das sind Hinweise, keine Note. Übung macht den Meister – und du bist schon dabei._ 💪");
    }

    return lines.join("\n");
  }

  /* ---------------- Wissensantworten ---------------- */

  const ANSWER_DASS = [
    "**das oder dass? – die Ersatzprobe**",
    "",
    "• **das** = Artikel oder Pronomen. Du kannst es durch **dieses, welches, jenes** ersetzen.",
    "  *Das Buch ist neu.* → *Dieses Buch ist neu.* ✅",
    "• **dass** = Konjunktion. Sie leitet einen Nebensatz ein – die Ersatzprobe scheitert.",
    "  *Ich hoffe, dass du kommst.* → ❌ *Dieses du kommst.*",
    "",
    "**Eselsbrücke:** Passt „dieses/welches“? → **das**. Passt es nicht? → **dass**.",
    "",
    "**Achtung:** Auch „das“ kann einen Nebensatz einleiten (Relativsatz): *Das Buch, das dort liegt, ist neu.* → Ersatzprobe: *welches dort liegt* ✅",
    "",
    "Tippe **„übe das/dass“**, dann stelle ich dir eine Aufgabe."
  ].join("\n");

  const ANSWER_ZEITEN = [
    "**Präsens vs. Präteritum**",
    "",
    "• **Präsens** = Gegenwart (auch Zukunft): *ich gehe, du gehst, er geht*",
    "• **Präteritum** = einfache Vergangenheit, typisch für Erzählungen und Berichte: *ich ging*",
    "• **Perfekt** = gesprochene Vergangenheit: *ich bin gegangen* (nur zur Info)",
    "",
    "**Regelmäßig:** Stamm + -te → *machen → machte*",
    "**Unregelmäßig:** eigene Form → *gehen → ging, sein → war, haben → hatte*",
    "",
    "**Merkregel:** Märchen, Romane, Zeitungsberichte → Präteritum. Alltag, Briefe, Anleitungen → Präsens.",
    "",
    "Willst du üben? Tippe **„übe zeiten“**."
  ].join("\n");

  const ANSWER_METRUM = [
    "**Metrum bestimmen – so geht's**",
    "Zähle die betonten (X) und unbetonten (x) Silben:",
    "",
    "• **Jambus** xX → „der **Mond**“",
    "• **Trochäus** Xx → „**Sonn**e“",
    "• **Daktylus** Xxx → „**freund**liche“",
    "• **Anapäst** xxX → „und es **war**“",
    "",
    "**Tipp:** Sprich den Vers laut und klopfe auf den Tisch. Wo du klopfst, sind die Hebungen.",
    "Beispiel: „Wer **rei**tet so **spät** durch **Nacht** und **Wind**“ → **Jambus**, vierhebig.",
    "",
    "Tippe **„übe metrum“** für eine Aufgabe."
  ].join("\n");

  const ANSWER_REIM = [
    "**Reimschema bestimmen**",
    "Schreibe für jeden Versendlaut einen Buchstaben – gleicher Reim, gleicher Buchstabe:",
    "",
    "• **aabb** = Paarreim",
    "• **abab** = Kreuzreim",
    "• **abba** = umarmender Reim",
    "• **aab ccb** = Schweifreim",
    "• **x** = Waise (reimlose Zeile)",
    "",
    "Beispiel „Erlkönig“: Wind/Kind = a, Arm/warm = b → **aabb**.",
    "",
    "Tippe **„übe reime“**, dann frage ich dich ab."
  ].join("\n");

  const ANSWER_STIL = [
    "**Die wichtigsten Stilmittel**",
    "",
    "• **Metapher** – Bild ohne „wie“: *ein Meer aus Tränen*",
    "• **Vergleich** – Bild mit „wie/als ob“: *stark wie ein Löwe*",
    "• **Personifikation** – Ding handelt wie ein Mensch: *die Sonne lacht*",
    "• **Alliteration** – gleicher Anfangslaut: *Milch macht müde Männer munter*",
    "• **Anapher** – Wiederholung am Anfang: *Ich sah … Ich sah …*",
    "• **Hyperbel** – Übertreibung: *tausend Stäbe*",
    "• **Repetitio** – Wiederholung eines Wortes: *Röslein, Röslein*",
    "",
    "Tippe **„übe stilmittel“** und teste dich."
  ].join("\n");

  const ANSWER_GEDICHT = [
    "**Gedichte: die vier Werkzeuge**",
    "",
    "**1. Reimschema** – gleiche Endreime bekommen denselben Buchstaben:",
    "Paarreim **aabb** · Kreuzreim **abab** · umarmender Reim **abba** · Schweifreim **aab ccb**",
    "",
    "**2. Metrum** – Muster aus betonten (X) und unbetonten (x) Silben:",
    "Jambus **xX** · Trochäus **Xx** · Daktylus **Xxx** · Anapäst **xxX**",
    "",
    "**3. Stilmittel** – z. B. Metapher, Vergleich, Personifikation, Alliteration, Hyperbel.",
    "",
    "**4. Deutung** – Was will das Gedicht sagen? Stimmung, Thema, lyrisches Ich.",
    "",
    "Sag mir z. B. „Was ist ein Jambus?“ oder tippe **„übe gedichte“**."
  ].join("\n");

  const HELP = [
    "**Das kann ich für dich tun:**",
    "",
    "• **Erklären:** „Erkläre das/dass“, „Präsens oder Präteritum?“, „Was ist ein Metrum?“",
    "• **Prüfen:** „prüfe: Ich hoffe das du kommst“ – ich finde Fehler bei das/dass, Zeitformen, Kommas und Großschreibung.",
    "• **Üben:** „Gib mir eine Aufgabe“ – ich stelle dir eine Frage und prüfe deine Antwort.",
    "• **Motivieren:** Wenn du keine Lust hast, sag es mir. 😄",
    "",
    "Ich bin eine lokale Regel-KI: kein Internet, keine API, keine Kosten. Deine Texte bleiben in deinem Browser."
  ].join("\n");

  const JOKES = [
    "Treffen sich zwei Zeitformen. Sagt das Präteritum: „War schön mit dir.“ Sagt das Präsens: „Na, dann bis gleich!“ 😄",
    "Warum nimmt ein Gedicht nie den Aufzug? – Es hat schon genug Strophen. 🛗",
    "Was macht ein Komma im Nebensatz? – Es wartet auf das „dass“. 🥁",
    "Sagt ein Schüler: „Ich kann kein Präteritum.“ Sagt die Lehrerin: „Das konntest du schon gestern nicht.“ 😅"
  ];

  function fallback() {
    const tips = [
      "Probier: „Erkläre das/dass“.",
      "Probier: „Präsens oder Präteritum?“",
      "Probier: „Was ist ein Jambus?“",
      "Probier: „prüfe: Ich hoffe das du kommst“.",
      "Probier: „Gib mir eine Aufgabe“."
    ];
    return [
      "Das habe ich nicht ganz verstanden – ich bin eine kleine, lokale KI ohne Internet. 🤖",
      "",
      "So kannst du mich fragen:",
      "• " + pick(tips),
      "• " + pick(tips.filter(function (t) { return t !== tips[0]; })),
      "",
      "Oder schreib **„Hilfe“**, dann zeige ich dir alles."
    ].join("\n");
  }

  /* ---------------- Aufgaben ---------------- */

  function buildPool() {
    const pool = [];

    DATA.dass.forEach(function (item) {
      pool.push({
        topic: "dass-das",
        q: item.s.replace("___", "_____"),
        options: ["das", "dass"],
        a: ["das", "dass"].indexOf(item.a),
        e: item.e
      });
    });

    ["erkennen", "umformen", "signal", "wann"].forEach(function (key) {
      DATA.zeiten[key].forEach(function (item) {
        if (!item.options) return;
        pool.push({
          topic: "zeiten",
          q: stripTags(item.q),
          options: item.options.slice(),
          a: item.a,
          e: item.e
        });
      });
    });

    ["reim", "metrum", "stilmittel", "luecke", "wissen"].forEach(function (key) {
      DATA.gedichte[key].forEach(function (item) {
        if (!item.options) return;
        let q = stripTags(item.q);
        if (item.hint) q = item.hint + " – " + q;
        pool.push({
          topic: "gedichte",
          q: q,
          options: item.options.slice(),
          a: item.a,
          e: item.e
        });
      });
    });

    return pool;
  }

  function makeExercise(topicFilter) {
    let pool = buildPool();
    if (topicFilter) pool = pool.filter(function (p) { return p.topic === topicFilter; });
    if (!pool.length) pool = buildPool();

    const item = pick(pool);

    /* Optionen mischen, damit die richtige Antwort nicht immer an derselben Stelle steht */
    const correctText = item.options[item.a];
    const opts = shuffle(item.options);
    const correctIndex = opts.indexOf(correctText);

    this.pending = {
      options: opts,
      a: correctIndex,
      e: item.e,
      topic: item.topic
    };

    const letters = ["a", "b", "c", "d", "e"];
    const lines = ["**Aufgabe:** " + item.q, ""];
    opts.forEach(function (opt, i) {
      lines.push(letters[i] + ") " + opt);
    });
    lines.push("");
    lines.push("Antworte mit **" + letters.slice(0, opts.length).join(" / ") + "** oder schreib die Lösung.");

    return lines.join("\n");
  }

  function grade(input, t) {
    const p = this.pending;
    if (!p) return null;

    let chosen = -1;
    if (/^[a-e]$/.test(t)) {
      chosen = t.charCodeAt(0) - 97;
    } else {
      p.options.forEach(function (opt, i) {
        const no = norm(opt);
        if (no === t || (t.length >= 3 && no.indexOf(t) !== -1)) chosen = i;
      });
    }

    this.pending = null;

    if (chosen === -1) {
      return {
        text: "Die Antwort konnte ich keiner Option zuordnen. Die richtige Lösung war **" +
          p.options[p.a] + "**.\n\n" + p.e,
        ok: false
      };
    }

    const correct = chosen === p.a;
    if (correct) {
      return {
        text: "**Richtig!** 🎉 Genau so ist es.\n\n" + p.e + "\n\nNoch eine? Tippe **„noch eine“**.",
        ok: true
      };
    }

    return {
      text: "**Nicht ganz.** Die richtige Antwort ist **" + p.options[p.a] + "**.\n\n" + p.e +
        "\n\nKein Stress – noch eine? Tippe **„noch eine“**.",
      ok: false
    };
  }

  /* ---------------- Öffentliche Schnittstelle ---------------- */

  return {
    pending: null,
    lastTopic: null,

    respond: function (raw) {
      const input = String(raw || "").trim();
      if (!input) return { text: "Schreib mir doch eine Frage 🙂", ok: null };

      const t = norm(input);

      /* Laufende Aufgabe? */
      if (this.pending) {
        if (/^[a-e]$/.test(t) || this.pending.options.some(function (o) { return norm(o) === t; })) {
          const result = grade.call(this, input, t);
          return result || { text: fallback(), ok: null };
        }
        this.pending = null;
      }

      /* Witz */
      if (/witz|lach|komisch/.test(t)) {
        return { text: pick(JOKES), ok: null };
      }

      /* Prüfen */
      if (/(prüf|pruef|korrigier|check|verbesser|analysier)/.test(t)) {
        let body = input.replace(/^.*?(prüfe|prüf|pruefe|pruef|korrigiere|korrigier|checke|check|verbessere|verbesser|analysiere|analysier)\s*:?\s*/i, "").trim();
        if (body.length < 3) {
          return {
            text: "Schick mir deinen Text so:\n\n**prüfe: Ich hoffe das du kommst**\n\nDann schaue ich nach das/dass, Zeitformen, Kommas und Großschreibung.",
            ok: null
          };
        }
        return { text: analyze(body), ok: null };
      }

      /* Begrüßung */
      if (/^(hallo|hi|hey|moin|servus|guten morgen|guten tag|guten abend|na)\b/.test(t) && t.split(" ").length <= 5) {
        return {
          text: "**Hallo!** 👋 Ich bin Lumi, deine lokale Deutsch-KI.\n\nWomit fangen wir an?\n• „Erkläre das/dass“\n• „Präsens oder Präteritum?“\n• „prüfe: …“\n• „Gib mir eine Aufgabe“",
          ok: null
        };
      }

      /* Hilfe */
      if (/(hilfe|was kannst du|funktion|wie funktionierst du)/.test(t)) {
        return { text: HELP, ok: null };
      }

      /* das/dass */
      if (/(dass|das)/.test(t) && /(oder|unterschied|regel|wann|erkl|nochmal|noch mal|richtig)/.test(t)) {
        return { text: ANSWER_DASS, ok: null };
      }
      if (/^(erkläre|erklare|erklär)\s+(mir\s+)?(das|dass)\b/.test(t)) {
        return { text: ANSWER_DASS, ok: null };
      }

      /* Metrum / Reim / Stilmittel */
      if (/(metrum|jambus|trochäus|trochaus|daktylus|anapäst|anapast|hebung|senkung)/.test(t)) {
        return { text: ANSWER_METRUM, ok: null };
      }
      if (/(reim|reimschema|paarreim|kreuzreim|umarmend|schweifreim|waise)/.test(t)) {
        return { text: ANSWER_REIM, ok: null };
      }
      if (/(stilmittel|metapher|vergleich|personifikation|alliteration|anapher|hyperbel|repetitio)/.test(t)) {
        return { text: ANSWER_STIL, ok: null };
      }

      /* Zeitformen */
      if (/(präsens|prasens|präteritum|prateritum|zeitform|vergangenheit|konjugier|perfekt|futur)/.test(t)) {
        return { text: ANSWER_ZEITEN, ok: null };
      }

      /* Gedichte allgemein */
      if (/(gedicht|lyrik|strophe|vers|sonett|lyrisches ich|enjambement)/.test(t)) {
        return { text: ANSWER_GEDICHT, ok: null };
      }

      /* Aufgabe */
      if (/(übe|uebe|üben|ueben|aufgabe|teste|quiz|trainier|noch eine|noch mal)/.test(t)) {
        let filter = null;
        if (/dass|das/.test(t)) filter = "dass-das";
        else if (/zeit|präsens|prasens|präteritum|prateritum|verb/.test(t)) filter = "zeiten";
        else if (/gedicht|reim|metrum|stilmittel|lyrik/.test(t)) filter = "gedichte";

        const exercise = makeExercise.call(this, filter);
        this.lastTopic = filter;
        return { text: exercise, ok: null };
      }

      /* Motivation */
      if (/(schwer|keine lust|langweilig|frustriert|schaffe nicht|verstehe nicht|kapiere nicht)/.test(t)) {
        return {
          text: "Ich verstehe das. Grammatik fühlt sich manchmal wie Vokabeln mit Widerhaken an. 🧗\n\nFang klein an: **eine Runde das/dass** (8 Aufgaben, ca. 3 Minuten). Danach ist der Kopf heller.\n\nTippe **„übe das/dass“** – ich bin bei dir.",
          ok: null
        };
      }

      if (/(danke|dankeschön|danke schön)/.test(t)) {
        return { text: "Gern! 💜 Wenn du willst, machen wir noch eine Aufgabe – tippe einfach **„noch eine“**.", ok: null };
      }

      if (/(tschüss|tschuess|bye|ciao|bis später|bis bald)/.test(t)) {
        return { text: "Bis bald! 👋 Denk dran: **täglich 5 Minuten** schlagen eine Stunde vor der Prüfung.", ok: null };
      }

      return { text: fallback(), ok: null };
    },

    analyze: analyze
  };
})();
