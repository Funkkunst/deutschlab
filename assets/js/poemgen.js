/* =========================================================
   PoemGen – lokale Lyrik-Werkstatt
   Kombiniert gereimte Bildpaare zu Strophen. Kein Server,
   keine API, keine Kosten.
   ========================================================= */

window.PoemGen = (function () {
  const THEMES = {
    natur: {
      label: "Natur",
      titles: ["Zwischen Grün und Licht", "Was der Morgen weiß", "Im Atem der Wiese", "Leise, wie Regen"],
      couplets: [
        ["Der Morgen liegt wie Glas im Tal,", "und leise rinnt der erste Strahl."],
        ["Die Wiese atmet, grün und weit,", "und trägt das Licht der stillen Zeit."],
        ["Ein Vogel schreibt sein Lied ins Blau,", "als wäre jede Luft aus Tau."],
        ["Der Wald hält seinen Atem an,", "bis er den Wind nicht mehr verbergen kann."],
        ["Ein Blatt fällt langsam, ohne Rast,", "als hätte es die Welt gefasst."],
        ["Der Fluss erzählt in leisen Ringen", "von Dingen, die ihm Frühling bringen."],
        ["Im Gras steht noch ein Rest von Licht,", "das sich im kühlen Abend bricht."]
      ]
    },
    liebe: {
      label: "Liebe",
      titles: ["Zwischen dir und mir", "Was Nähe heißt", "Ein Lied aus Licht", "Dein Name im Raum"],
      couplets: [
        ["Du bist der leise Held der Nacht,", "der meine Dunkelheit bewacht."],
        ["Ich trag dein Lachen wie ein Licht,", "das durch die kalten Räume bricht."],
        ["Zwei Herzen lernen, leise, sacht,", "dass Nähe keine Furcht entfacht."],
        ["Du bleibst, wenn alles weiterfliegt,", "wie ein Lied, das in mir liegt."],
        ["Dein Name ist ein heller Raum,", "erfüllt von einem süßen Traum."],
        ["Wenn ich dich suche, find ich mich,", "ganz ohne Angst, ganz ohne Ich."],
        ["Die Zeit wird weit, wenn du sie teilst,", "und jedes Dunkel sacht verheilst."]
      ]
    },
    nacht: {
      label: "Nacht",
      titles: ["Die Stunde ohne Namen", "Nachtschrift", "Zwischen Mond und Tür", "Was im Dunkeln bleibt"],
      couplets: [
        ["Die Nacht legt ihre Hände aus,", "und leuchtet leise jedes Haus."],
        ["Ein Stern fällt aus dem dunklen Ring,", "der leise durch die Stille ging."],
        ["Die Straße schweigt in nassen Zügen,", "und lässt den Tag im Schatten liegen."],
        ["Der Mond steht über meinem Tor,", "und zieht die Schatten zu sich vor."],
        ["Ein Fenster brennt im kalten Grau,", "und macht die Nacht ein wenig blau."],
        ["Was tags verborgen war, erwacht", "und hält die Welt mit sanfter Macht."],
        ["Ich gehe durch die schwarze Wand,", "mit einem Licht in meiner Hand."]
      ]
    },
    stadt: {
      label: "Stadt",
      titles: ["Stadt aus Glas", "Zwischen Bahn und Licht", "Die leise Großstadt", "Was der Asphalt erzählt"],
      couplets: [
        ["Die Straße klingt nach Glas und Zeit,", "und alles ist zum Aufbruch bereit."],
        ["Der Morgen schiebt sich durch die Stadt,", "die über Nacht gesprochen hat."],
        ["Im Fenster spiegelt sich der Tag,", "der sich noch einmal fragen mag."],
        ["Die U-Bahn flüstert unter Stein", "und lässt uns kurz nicht einsam sein."],
        ["Ein Taxi zieht am Ufer lang,", "im Takt der Nacht, im leichten Klang."],
        ["Die Lichter brennen kalt und klar,", "und machen alles wieder wahr."],
        ["Was bleibt, ist nicht die große Zahl,", "sondern ein Blick im Wartesaal."]
      ]
    },
    zeit: {
      label: "Zeit",
      titles: ["Was bleibt", "Im Flur der Stunden", "Zeit ohne Uhr", "Die Spur im Licht"],
      couplets: [
        ["Die Zeit geht leise durch das Haus,", "und nimmt sich ihre Bilder aus."],
        ["Was gestern noch die Zukunft war,", "liegt heute als Erinnerung da."],
        ["Ein Augenblick bleibt stehn im Flur,", "als kleine, ungeheure Spur."],
        ["Was bleibt, ist nicht die laute Zahl,", "nur ein Geräusch im leeren Saal."],
        ["Die Zeit ist kein gerader Fluss,", "sie ist ein offener Abschiedsgruß."],
        ["Im Spiegel altert nur das Licht,", "der Augenblick verändert sich nicht."],
        ["Wir lernen langsam, was verweht,", "und was in unserm Atem steht."]
      ]
    },
    mut: {
      label: "Mut",
      titles: ["Der nächste Schritt", "Licht im Anzug", "Mut ist leise", "Weiter, als du denkst"],
      couplets: [
        ["Der erste Schritt ist klein und schwer,", "doch hinter ihm liegt mehr und mehr."],
        ["Wer stolpert, kennt den Boden schon,", "und lernt daraus den nächsten Ton."],
        ["Das Dunkel hat ein Ende weit,", "geduldig wartet deine Zeit."],
        ["Du musst nicht alles heute sehen,", "nur einmal mutig weitergehen."],
        ["Die Angst ist nur ein leiser Gast,", "der dich an deine Grenzen fasst."],
        ["Was du beginnst, wird irgendwann", "ein Licht, das dich erkennen kann."],
        ["Und wenn die Kraft im Atem bricht,", "vergiss die Hoffnung nicht."]
      ]
    }
  };

  const SCHEMES = {
    aabb: { label: "Paarreim", code: "aabb" },
    abab: { label: "Kreuzreim", code: "abab" },
    abba: { label: "Umarmender Reim", code: "abba" }
  };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function generate(options) {
    const opt = options || {};
    const themeKey = THEMES[opt.theme] ? opt.theme : "natur";
    const schemeKey = SCHEMES[opt.scheme] ? opt.scheme : "abab";
    const stanzaCount = opt.stanzas === 3 ? 3 : 2;
    const theme = THEMES[themeKey];
    const scheme = SCHEMES[schemeKey];

    const needed = stanzaCount * 2;
    const picked = shuffle(theme.couplets).slice(0, needed);

    while (picked.length < needed) picked.push(theme.couplets[picked.length % theme.couplets.length]);

    const stanzas = [];
    for (let i = 0; i < stanzaCount; i++) {
      const a = picked[i * 2];
      const b = picked[i * 2 + 1];
      let lines;

      if (schemeKey === "aabb") {
        lines = [a[0], a[1], b[0], b[1]];
      } else if (schemeKey === "abba") {
        lines = [a[0], b[0], b[1], a[1]];
      } else {
        lines = [a[0], b[0], a[1], b[1]];
      }

      stanzas.push(lines);
    }

    const title = theme.titles[Math.floor(Math.random() * theme.titles.length)];

    return {
      title: title,
      stanzas: stanzas,
      theme: themeKey,
      themeLabel: theme.label,
      scheme: schemeKey,
      schemeLabel: scheme.label,
      schemeCode: scheme.code
    };
  }

  function toText(poem) {
    return poem.title + "\n\n" + poem.stanzas.map(function (stanza) {
      return stanza.join("\n");
    }).join("\n\n");
  }

  function render(poem) {
    const lines = poem.stanzas.map(function (stanza, si) {
      return '<div class="pg-stanza">' + stanza.map(function (line, li) {
        return '<span class="pg-line" style="--i:' + (si * 4 + li) + '">' + line + "</span>";
      }).join("") + "</div>";
    }).join("");

    return (
      '<div class="pg-poem">' +
        '<div class="pg-poem-head">' +
          '<span class="pg-poem-kicker">' + poem.themeLabel + " · " + poem.schemeLabel + "</span>" +
          "<h3>" + poem.title + "</h3>" +
        "</div>" +
        lines +
        '<div class="pg-poem-foot">' +
          "<span>" + poem.stanzas.length + " Strophen</span>" +
          "<span>" + poem.schemeCode + "</span>" +
          "<span>Lokale Lyrik-KI</span>" +
        "</div>" +
      "</div>"
    );
  }

  return {
    themes: THEMES,
    schemes: SCHEMES,
    generate: generate,
    toText: toText,
    render: render
  };
})();
