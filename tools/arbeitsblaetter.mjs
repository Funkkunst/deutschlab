/* =========================================================
   Lab-Netzwerk · Arbeitsblätter mit Lösungen
   ---------------------------------------------------------
   Baut aus den Inhalten des Labs ein Arbeitsblatt je Thema:
     /arbeitsblaetter/                 Übersicht
     /arbeitsblaetter/<thema>/         Blatt (Lösungen einblendbar)
     /arbeitsblaetter/<thema>/*.pdf    PDF: Aufgaben und Lösungen

   Aufruf im Lab-Ordner:   node tools/arbeitsblaetter.mjs
   Neu ausführen, wenn sich Inhalte ändern. Die Aufgaben sind
   mit festem Startwert gemischt – gleicher Inhalt, gleiches Blatt.
   Die Datei ist in allen Labs identisch (wie seiten.mjs).
   ========================================================= */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import http from "node:http";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(fs.existsSync);
const INDEX = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const LAB = INDEX.match(/<body data-lab="(\w+)"/)[1];
const HOST = fs.readFileSync(path.join(ROOT, "CNAME"), "utf8").trim();
const BASE = "https://" + HOST + "/";
const OUT = path.join(ROOT, "arbeitsblaetter");
const NO_PDF = process.argv.includes("--ohne-pdf");
const LEGAL = '<a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a>';

const INFO = {
  chemie: { name: "ChemieLab", fach: "Chemie", mark: "Ch", color: "#0e7a57", klasse: "Klasse 9" },
  mathe: { name: "MatheLab", fach: "Mathe", mark: "π", color: "#6b3ff2", klasse: "Klasse 9" },
  deutsch: { name: "DeutschLab", fach: "Deutsch", mark: "Ü", color: "#2b46f5", klasse: "" }
}[LAB];

/* ---------- Hilfen ---------- */
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const ABC = "abcdefghijklmnop";
function loadWindow(files, seed) {
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  if (seed) { ctx.__rand = rng(seed); vm.runInContext("Math.random = __rand;", ctx); }
  files.forEach((f) => vm.runInContext(read(f), ctx));
  return ctx.window;
}
// fester Zufall (mulberry32) – gleiche Eingabe, gleiches Blatt
function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return function () { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function extractArray(src, marker) {
  const j = src.indexOf("[", src.indexOf(marker));
  let d = 0, q = null, k = j;
  for (; k < src.length; k++) {
    const c = src[k];
    if (q) { if (c === "\\") { k++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "[") d++;
    if (c === "]" && --d === 0) break;
  }
  return new Function("return " + src.slice(j, k + 1))();
}

/* ---------- Bausteine für Aufgaben ---------- */
const lines = (n) => '<div class="lines" style="--n:' + n + '"></div>';
const grid = (h) => '<div class="grid" style="--h:' + h + 'mm"></div>';
function mc(options, correct) {
  return {
    html: '<ul class="mc">' + options.map((o) => '<li><span class="cb"></span><span>' + o + "</span></li>").join("") + "</ul>",
    sol: '<span class="ok">✓</span> <b>' + options[correct] + "</b>"
  };
}
// Teil a), b), … einer Aufgabe
const part = (i, html) => '<div class="part"><span class="pn">' + ABC[i] + ")</span><div>" + html + "</div></div>";
const solPart = (i, html) => '<div class="part"><span class="pn">' + ABC[i] + ")</span><div>" + html + "</div></div>";
const why = (e) => (e ? '<div class="why">' + e + "</div>" : "");

/* =========================================================
   ChemieLab
   ========================================================= */
// Überschriften der Musteraufgaben → Arbeitsaufträge fürs Blatt
const AUFTRAG = {
  "Ein Kohlenstoffatom hat Z = 6 und A = 12.": "Ein Kohlenstoffatom hat Z = 6 und A = 12. Wie viele Protonen, Neutronen und Elektronen hat es?",
  "Chlor (Z = 17) im Schalenmodell": "Verteile die Elektronen von Chlor (Z = 17) auf die Schalen. Wie viele Valenzelektronen hat Chlor?",
  "Die Isotope des Wasserstoffs": "Wasserstoff hat drei Isotope: Protium, Deuterium und Tritium. Gib jeweils die Zahl der Protonen und Neutronen an. Was haben alle gemeinsam?",
  "Magnesiumoxid: Welche Formel entsteht?": "Magnesium und Sauerstoff bilden Magnesiumoxid. Welche Formel entsteht? Begründe mit den Ionenladungen.",
  "Eisen rostet": "Eisen rostet. Erkläre mit Teilgleichungen, warum das eine Redoxreaktion ist.",
  "Oxidationszahlen in Schwefelsäure (H₂SO₄)": "Bestimme die Oxidationszahlen in Schwefelsäure (H₂SO₄). Welche Oxidationszahl hat Schwefel?",
  "Aluminium reagiert mit Sauerstoff zu Aluminiumoxid (Al₂O₃)": "Aluminium reagiert mit Sauerstoff zu Aluminiumoxid (Al₂O₃). Stelle die ausgeglichene Reaktionsgleichung auf.",
  "Molare Masse von Wasser (H₂O)": "Berechne die molare Masse von Wasser (H₂O). Wie viel wiegt 1 mol Wasser?",
  "500 mL einer 0,2-mol/L-Lösung herstellen": "Du sollst 500 mL Kochsalzlösung (NaCl) mit c = 0,2 mol/L herstellen. Wie viel Gramm NaCl musst du einwiegen? (M(NaCl) = 58,5 g/mol)"
};

function sheetsChemie() {
  const D = loadWindow(["assets/js/data.js"]).CHEMIE;
  return D.topics.map((t) => {
    const r = rng("chemie/" + t.id);
    const tasks = [];
    const blocks = [];
    t.lessons.forEach((l) => l.blocks.forEach((b) => blocks.push(Object.assign({ lesson: l }, b))));

    // 1 · Fachbegriffe zuordnen
    const gl = D.glossary.filter((g) => g.topic === t.id).slice(0, 6);
    if (gl.length >= 3) {
      const defs = shuffle(gl, r);
      // nur ganze Wörter verdecken („Oxidation“, nicht „Oxidationszahl“)
      const L = "A-Za-zÄÖÜäöüß";
      const mask = (g) => g.d.replace(new RegExp("(^|[^" + L + "])" + g.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=[^" + L + "]|$)", "gi"), "$1…");
      tasks.push({
        title: "Fachbegriffe zuordnen",
        lead: "Ordne jeder Beschreibung den passenden Fachbegriff zu. Trage den Buchstaben ins Kästchen ein.",
        html: '<div class="bank">' + gl.map((g, i) => "<span><b>" + "ABCDEF"[i] + "</b> " + g.t + "</span>").join("") + "</div>" +
          '<ol class="match">' + defs.map((g) => '<li><span class="slot"></span>' + mask(g) + "</li>").join("") + "</ol>",
        sol: '<ol class="match">' + defs.map((g) => "<li><b>" + "ABCDEF"[gl.indexOf(g)] + " – " + g.t + "</b></li>").join("") + "</ol>"
      });
    }

    // 2 · Ankreuzen (reihum aus allen Lektionen)
    const pools = t.lessons.map((l) => l.quiz.slice());
    const qs = [];
    for (let round = 0; qs.length < 6 && round < 4; round++) pools.forEach((p) => { if (p[round] && qs.length < 6) qs.push(p[round]); });
    if (qs.length) {
      tasks.push({
        title: "Kreuze die richtige Antwort an",
        lead: "Pro Frage ist genau eine Antwort richtig.",
        html: qs.map((q, i) => { const m = mc(q.options, q.correct); return part(i, "<p>" + q.q + "</p>" + m.html); }).join(""),
        sol: qs.map((q, i) => solPart(i, mc(q.options, q.correct).sol + why(q.e))).join("")
      });
    }

    // 3 · Tabelle vervollständigen (größte Tabelle des Themas)
    const tables = blocks.filter((b) => b.t === "table" && b.rows.length >= 2 && b.head.length >= 2)
      .sort((a, b) => b.rows.length * (b.head.length - 1) - a.rows.length * (a.head.length - 1));
    if (tables.length) {
      const tb = tables[0];
      const example = tb.rows.length >= 3;
      const row = (cells, ri, fill) => "<tr>" + cells.map((c, ci) => {
        const given = ci === 0 || (example && ri === 0);
        return given ? "<td>" + c + "</td>" : (fill ? '<td class="fill">' + c + "</td>" : '<td class="blank"></td>');
      }).join("") + "</tr>";
      const head = "<thead><tr>" + tb.head.map((h) => "<th>" + h + "</th>").join("") + "</tr></thead>";
      tasks.push({
        title: "Vervollständige die Tabelle",
        lead: (example ? "Die erste Zeile ist ein Beispiel. " : "") + "Thema: " + tb.lesson.title + ".",
        html: '<table class="tab">' + head + "<tbody>" + tb.rows.map((rw, ri) => row(rw, ri, false)).join("") + "</tbody></table>",
        sol: '<table class="tab">' + head + "<tbody>" + tb.rows.map((rw, ri) => row(rw, ri, true)).join("") + "</tbody></table>"
      });
    }

    // 4 · Reaktionsgleichungen vervollständigen
    const eqs = [];
    blocks.filter((b) => b.t === "formula").forEach((b) => b.lines.forEach((ln) => {
      const m = ln.match(/^(.*?)\s*→\s*(.*?)(?:\s{2,}\(([^)]*)\))?\s*$/);
      if (m && m[1] && m[2] && eqs.length < 4) eqs.push({ left: m[1], right: m[2], note: m[3] || "", caption: b.caption });
    }));
    if (eqs.length) {
      tasks.push({
        title: "Vervollständige die Reaktionsgleichungen",
        lead: "Ergänze die rechte Seite.",
        html: eqs.map((q, i) => part(i, '<div class="cap">' + q.caption + (q.note ? " · " + q.note : "") + '</div><div class="eq">' + q.left + ' → <span class="eqblank"></span></div>')).join(""),
        sol: eqs.map((q, i) => solPart(i, '<span class="eq">' + q.left + " → <b>" + q.right + "</b></span>")).join("")
      });
    }

    // 5 · Rechnen & Erklären (Musteraufgaben und offene Prüfungsaufgaben)
    const open = [];
    blocks.filter((b) => b.t === "example").forEach((b) => open.push({ q: AUFTRAG[b.title] || b.title, sol: '<ol class="steps">' + b.steps.map((s) => "<li>" + s + "</li>").join("") + "</ol><p><b>" + b.result + "</b></p>", n: 5 }));
    D.exam.filter((e) => e.topic === t.id && e.type === "open").forEach((e) => open.push({ q: e.q, tip: e.hint, sol: "<p>" + e.solution + "</p>", n: 6 }));
    if (!open.length) {
      blocks.filter((b) => b.t === "def").slice(0, 3).forEach((b) => open.push({ q: "Erkläre den Begriff <b>" + b.term + "</b> in eigenen Worten.", sol: "<p>" + b.text + "</p>", n: 3 }));
    }
    if (open.length) {
      tasks.push({
        title: open.some((o) => /mol|masse|konzentration|teilchen|berechne|wie viel/i.test(o.q)) ? "Rechnen und erklären" : "Erkläre und begründe",
        lead: "Schreibe vollständig auf – mit Rechenweg bzw. ganzen Sätzen.",
        html: open.slice(0, 3).map((o, i) => part(i, "<p>" + o.q + "</p>" + (o.tip ? '<p class="tip">Tipp: ' + o.tip + "</p>" : "") + lines(o.n))).join(""),
        sol: open.slice(0, 3).map((o, i) => solPart(i, o.sol)).join("")
      });
    }

    return {
      slug: t.id, title: t.title, topicUrl: BASE + t.id + "/", intro: t.short,
      goals: t.goals, tasks
    };
  });
}

/* =========================================================
   MatheLab
   ========================================================= */
function sheetsMathe() {
  const T = extractArray(read("assets/js/app.js"), "const TOPICS = [");
  const SLUG = { funktionen: "quadratische-funktionen", gleichungen: "quadratische-gleichungen", pythagoras: "satz-des-pythagoras", strahlensatz: "strahlensaetze", trigo: "trigonometrie", stochastik: "wahrscheinlichkeit" };
  let figId = 0;
  // IDs in Grafiken eindeutig machen (mehrere SVGs auf einer Seite)
  const uniq = (svg) => { if (!svg) return ""; const n = ++figId; return svg.replace(/id="([^"]+)"/g, 'id="$1-f' + n + '"').replace(/url\(#([^)]+)\)/g, "url(#$1-f" + n + ")").replace(/href="#([^"]+)"/g, 'href="#$1-f' + n + '"'); };
  const steps = (st) => '<ol class="steps">' + (st || []).map((s) => "<li>" + s.m + (s.n ? ' <span class="note">' + s.n + "</span>" : "") + "</li>").join("") + "</ol>";

  return T.map((t) => {
    const W = loadWindow(["assets/js/mathcore.js", "assets/js/tasks.js"], "mathe/" + t.id);
    const sets = W.TASKS.topics[t.id];
    const tasks = [];

    sets.filter((s) => !s.concept).forEach((s) => {
      const count = 2;
      const items = W.TASKS.make(t.id, s.id, count);
      if (!items.length) return;
      // Rechenaufgaben ohne Grafik nebeneinander – spart eine halbe Seite pro Blatt
      const twoCol = items.every((it) => !it.fig && it.type !== "mc");
      tasks.push({
        title: s.title,
        lead: s.sub,
        cols: twoCol,
        html: items.map((it, i) => {
          const fig = it.fig ? '<div class="fig">' + uniq(it.fig) + "</div>" : "";
          const body = it.type === "mc" ? (fig ? '<div class="duo">' + fig + mc(it.options, it.a).html + "</div>" : mc(it.options, it.a).html) : fig ? '<div class="duo">' + fig + grid(30) + "</div>" : grid(22);
          return part(i, "<p>" + it.q + "</p>" + body);
        }).join(""),
        sol: items.map((it, i) => solPart(i, (it.type === "mc" ? mc(it.options, it.a).sol : "<b>" + it.ans + "</b>") + (it.steps ? steps(it.steps) : "") + why(it.e))).join("")
      });
    });

    if (t.fehler && t.fehler.length) {
      const f = t.fehler.slice(0, 3);
      tasks.push({
        title: "Finde den Fehler",
        lead: "Jede Rechnung enthält einen typischen Fehler. Streiche ihn an und schreibe es richtig auf.",
        html: f.map((x, i) => part(i, '<p class="bad">' + x.bad + "</p>" + lines(2))).join(""),
        sol: f.map((x, i) => solPart(i, "Richtig: <b>" + x.good + "</b>" + why(x.why))).join("")
      });
    }

    const concept = sets.find((s) => s.concept);
    if (concept) {
      const items = W.TASKS.make(t.id, concept.id, 3);
      tasks.push({
        title: "Verständnis-Check",
        lead: "Kreuze an. Pro Frage ist genau eine Antwort richtig.",
        html: items.map((it, i) => part(i, "<p>" + it.q + "</p>" + mc(it.options, it.a).html)).join(""),
        sol: items.map((it, i) => solPart(i, mc(it.options, it.a).sol + why(it.e))).join("")
      });
    }

    return {
      slug: SLUG[t.id] || t.id, title: t.title, topicUrl: BASE + (SLUG[t.id] || t.id) + "/", intro: strip(t.lead || t.desc),
      merke: t.merke, tasks
    };
  });
}

/* =========================================================
   DeutschLab
   ========================================================= */
function sheetsDeutsch() {
  const D = loadWindow(["assets/js/data.js"]).DATA;
  const sheets = [];

  /* das oder dass */
  {
    const r = rng("deutsch/das-dass");
    const all = shuffle(D.dass, r);
    const a = all.slice(0, 12), b = all.slice(12, 15);
    const gap = (s) => s.replace(/___/g, '<span class="gap"></span>');
    // Lösung einsetzen – am Satzanfang großgeschrieben („Das Buch …“)
    const fillGap = (x) => x.s.replace(/___/g, (m, pos) => "<b>" + (pos === 0 ? x.a[0].toUpperCase() + x.a.slice(1) : x.a) + "</b>");
    sheets.push({
      slug: "das-dass", title: "das oder dass", topicUrl: BASE + "das-dass/",
      intro: "Artikel, Relativpronomen oder Konjunktion? Mit der Ersatzprobe findest du es sicher heraus.",
      merke: "<b>das</b> kannst du durch <i>dieses</i>, <i>jenes</i> oder <i>welches</i> ersetzen (Artikel oder Pronomen). " +
        "<b>dass</b> lässt sich nicht ersetzen – es ist eine Konjunktion und leitet einen Nebensatz ein, oft nach Verben wie <i>glauben, hoffen, wissen, sagen</i>.",
      tasks: [
        {
          title: "Setze das oder dass ein",
          lead: "Schreibe das richtige Wort in die Lücke.",
          html: '<ol class="gaps">' + a.map((x) => "<li>" + gap(x.s) + "</li>").join("") + "</ol>",
          sol: '<ol class="gaps">' + a.map((x) => "<li>" + fillGap(x) + "</li>").join("") + "</ol>"
        },
        {
          title: "Begründe mit der Ersatzprobe",
          lead: "Setze ein und begründe deine Entscheidung in einem Satz.",
          html: b.map((x, i) => part(i, "<p>" + gap(x.s) + "</p>" + lines(2))).join(""),
          sol: b.map((x, i) => solPart(i, fillGap(x) + why(x.e))).join("")
        },
        {
          title: "Schreib selbst",
          lead: "Schreibe je zwei eigene Sätze: mit <b>das</b> als Artikel oder Pronomen und mit <b>dass</b> als Konjunktion.",
          html: part(0, "<p>Sätze mit <b>das</b>:</p>" + lines(2)) + part(1, "<p>Sätze mit <b>dass</b>:</p>" + lines(2)),
          sol: solPart(0, "Beispiele: <i>Das Fahrrad ist neu.</i> · <i>Das Lied, das du singst, gefällt mir.</i> (Ersatzprobe: dieses / welches)") +
            solPart(1, "Beispiele: <i>Ich weiß, dass du recht hast.</i> · <i>Es freut mich, dass du kommst.</i> (keine Ersatzprobe möglich)")
        }
      ]
    });
  }

  /* Präsens & Präteritum */
  {
    const Z = D.zeiten;
    const r = rng("deutsch/zeiten");
    const conj = shuffle(Z.praesens, r).slice(0, 6).concat(shuffle(Z.praeteritum, r).slice(0, 6));
    const parse = (q) => { const m = strip(q).match(/^Konjugiere (.+?) im (Präsens|Präteritum) für (.+?)\.?$/); return m ? { verb: m[1], zeit: m[2], person: m[3] } : null; };
    const rows = conj.map((x) => Object.assign({ a: x.a[0], e: x.e }, parse(x.q))).filter((x) => x.verb);
    const erk = shuffle(Z.erkennen, r).slice(0, 6);
    const um = Z.umformen.slice(0, 5);
    const sig = Z.signal.slice(0, 3).concat(Z.wann.slice(0, 3));
    sheets.push({
      slug: "zeiten", title: "Präsens und Präteritum", topicUrl: BASE + "zeiten/",
      intro: "Verben richtig beugen, Zeitformen erkennen und Sätze ins Präteritum setzen.",
      merke: "Das <b>Präsens</b> beschreibt, was jetzt oder immer wieder passiert (<i>ich gehe</i>). Das <b>Präteritum</b> ist die Erzählzeit für Vergangenes (<i>ich ging</i>). " +
        "Schwache Verben bilden es mit <i>-te</i> (<i>spielen → spielte</i>), starke Verben ändern den Stammvokal (<i>gehen → ging</i>).",
      tasks: [
        {
          title: "Konjugiere die Verben",
          lead: "Trage die richtige Verbform ein.",
          html: '<table class="tab"><thead><tr><th>Verb</th><th>Zeitform</th><th>Person</th><th>Verbform</th></tr></thead><tbody>' +
            rows.map((x) => "<tr><td>" + x.verb + "</td><td>" + x.zeit + "</td><td>" + x.person + '</td><td class="blank"></td></tr>').join("") + "</tbody></table>",
          sol: '<table class="tab"><thead><tr><th>Verb</th><th>Zeitform</th><th>Person</th><th>Verbform</th></tr></thead><tbody>' +
            rows.map((x) => "<tr><td>" + x.verb + "</td><td>" + x.zeit + "</td><td>" + x.person + '</td><td class="fill">' + x.a + "</td></tr>").join("") + "</tbody></table>"
        },
        {
          title: "Präsens oder Präteritum?",
          lead: "Kreuze die Zeitform an.",
          html: erk.map((x, i) => part(i, "<p>" + x.q + '</p><div class="pick"><span><span class="cb"></span>Präsens</span><span><span class="cb"></span>Präteritum</span></div>')).join(""),
          sol: erk.map((x, i) => solPart(i, "<b>" + x.options[x.a] + "</b>" + why(x.e))).join("")
        },
        {
          title: "Setze ins Präteritum",
          lead: "Schreibe den ganzen Satz im Präteritum auf.",
          html: um.map((x, i) => part(i, "<p>" + (x.q.match(/<b>(.*?)<\/b>/) || [, strip(x.q)])[1] + "</p>" + lines(1))).join(""),
          sol: um.map((x, i) => solPart(i, "<b>" + x.options[x.a] + "</b>" + why(x.e))).join("")
        },
        {
          title: "Signalwörter und Zeitformen",
          lead: "Kreuze an.",
          html: sig.map((x, i) => part(i, "<p>" + x.q + "</p>" + mc(x.options, x.a).html)).join(""),
          sol: sig.map((x, i) => solPart(i, mc(x.options, x.a).sol + why(x.e))).join("")
        }
      ]
    });
  }

  /* Gedichte */
  {
    const G = D.gedichte;
    const r = rng("deutsch/gedichte");
    const pick = ["zauberlehrling", "mond", "erlkoenig"].map((id) => G.poems.find((p) => p.id === id)).filter(Boolean);
    const fact = (p, key) => (p.facts.find((f) => f.indexOf(key) === 0) || "").replace(key + ":", "").trim();
    // nur Zitat-Aufgaben („…“ – Welches Stilmittel?), keine Definitionsfragen
    const sm = shuffle(G.stilmittel.filter((x) => /^„.*“ – Welches Stilmittel\?$/.test(strip(x.q))), r).slice(0, 6);
    const bank = shuffle(Array.from(new Set(sm.map((x) => x.options[x.a]).concat(["Metapher", "Anapher"]))), r);
    // nur Verse mit markierten Hebungen
    const met = shuffle(G.metrum.filter((x) => x.q.includes("stress")), r).slice(0, 4);
    const plain = (q) => (q.match(/„(.*)“/) || [, q])[1];
    const verse = (q) => plain(q).replace(/<[^>]+>/g, "").replace(/(\p{L})-(\p{L})/gu, "$1$2");
    const wis = shuffle(G.wissen, r).slice(0, 5);
    sheets.push({
      slug: "gedichte", title: "Gedichte untersuchen", topicUrl: BASE + "gedichte/",
      intro: "Reimschema, Metrum und Stilmittel bestimmen – an bekannten Gedichten.",
      merke: "<b>Reimschemata:</b> Paarreim <i>aabb</i>, Kreuzreim <i>abab</i>, umarmender Reim <i>abba</i>, Schweifreim <i>aab ccb</i>. " +
        "<b>Metren:</b> Jambus (unbetont – betont), Trochäus (betont – unbetont), Daktylus (betont – unbetont – unbetont), Anapäst (unbetont – unbetont – betont).",
      tasks: [
        {
          title: "Untersuche die Gedichtanfänge",
          lead: "Bestimme jeweils Reimschema und Metrum. Markiere dazu Reime und betonte Silben im Text.",
          html: pick.map((p, i) => part(i, '<div class="poem"><div class="poem-t">' + p.title + " <small>" + p.author + ", " + p.year + "</small></div>" + p.lines.split("\n").map((l) => "<div>" + l + "</div>").join("") +
            '</div><div class="kv"><span>Reimschema:</span><span class="eqblank"></span><span>Metrum:</span><span class="eqblank"></span></div>')).join(""),
          sol: pick.map((p, i) => solPart(i, "<b>" + p.title + ":</b> Reimschema " + (fact(p, "Reimschema") || "–") + " · Metrum " + (fact(p, "Metrum") || "–"))).join("")
        },
        {
          title: "Welches Stilmittel?",
          lead: "Ordne jedem Zitat ein Stilmittel aus dem Kasten zu.",
          html: '<div class="bank">' + bank.map((b) => "<span>" + b + "</span>").join("") + "</div>" + sm.map((x, i) => part(i, "<p>" + strip(x.q).replace(/\s*–\s*Welches Stilmittel\??$/, "") + '</p><div class="kv"><span>Stilmittel:</span><span class="eqblank"></span></div>')).join(""),
          sol: sm.map((x, i) => solPart(i, "<b>" + x.options[x.a] + "</b>" + why(x.e))).join("")
        },
        {
          title: "Bestimme das Metrum",
          lead: "Markiere die betonten Silben und benenne das Metrum.",
          html: met.map((x, i) => part(i, '<p class="verse">' + verse(x.q) + '</p><div class="kv"><span>Metrum:</span><span class="eqblank"></span></div>')).join(""),
          sol: met.map((x, i) => solPart(i, '<span class="verse">' + plain(x.q).replace(/<span class='stress'>(.*?)<\/span>/g, "<b><u>$1</u></b>") + "</span> → <b>" + x.options[x.a] + "</b>" + why(x.e))).join("")
        },
        {
          title: "Fachwissen",
          lead: "Kreuze an.",
          html: wis.map((x, i) => part(i, "<p>" + x.q + "</p>" + mc(x.options, x.a).html)).join(""),
          sol: wis.map((x, i) => solPart(i, mc(x.options, x.a).sol + why(x.e))).join("")
        }
      ]
    });
  }
  return sheets;
}

/* ---------- Gestaltung ---------- */
const FAV = (INDEX.match(/<link rel="icon" href="([^"]+)"/) || [])[1] || "";
const FAVICON = FAV && !/^(data:|https?:|\/)/.test(FAV) ? "/" + FAV : FAV;

// Mathe: Regeln für Brüche, Wurzeln und Grafiken aus dem Lab-CSS übernehmen
function mathCss(html) {
  if (LAB !== "mathe") return "";
  // nur Klassen aus den Aufgaben selbst – nicht die des Blatts (sonst greift z. B. .grid des Labs)
  const own = new Set((BASE_CSS.match(/\.[a-zA-Z][\w-]*/g) || []).map((c) => c.slice(1)));
  const used = new Set();
  (html.match(/class="([^"]+)"/g) || []).forEach((m) => m.slice(7, -1).split(/\s+/).forEach((c) => { if (!own.has(c)) used.add(c); }));
  let css = "";
  for (const f of ["assets/css/style.css", "assets/css/mathe.css"]) {
    const src = read(f).replace(/\/\*[\s\S]*?\*\//g, "");
    let i = 0, depth = 0, start = 0;
    for (; i < src.length; i++) {
      if (src[i] === "{") { if (depth === 0) { const sel = src.slice(start, i).trim(); const end = src.indexOf("}", i); if (!sel.startsWith("@")) {
        const classes = sel.match(/\.[\w-]+/g) || [];
        if (sel === ":root" || (classes.length && classes.every((c) => used.has(c.slice(1))))) css += sel + "{" + src.slice(i + 1, end) + "}\n";
        i = end; start = end + 1; continue; } }
        depth++;
      } else if (src[i] === "}") { depth--; if (depth === 0) start = i + 1; }
    }
  }
  return css;
}

const BASE_CSS = `
@font-face{font-family:"SG";src:url(/assets/fonts/space-grotesk-700.woff2) format("woff2");font-weight:700}
@font-face{font-family:"Inter";src:url(/assets/fonts/inter-400.woff2) format("woff2");font-weight:400}
@font-face{font-family:"Inter";src:url(/assets/fonts/inter-600.woff2) format("woff2");font-weight:600}
@font-face{font-family:"Inter";src:url(/assets/fonts/inter-800.woff2) format("woff2");font-weight:800}
:root{--c:${INFO.color};--ink:#11120b;--muted:#5f6155;--line:#c9c8bf;--paper:#fff;--cream:#f2f1ea}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:var(--cream);color:var(--ink);font:400 11pt/1.5 "Inter",system-ui,sans-serif}
a{color:var(--c)}
.bar{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 16px;background:#11120b;color:#fff;font:600 14px/1 "Inter",sans-serif}
.bar .home{display:inline-flex;align-items:center;gap:9px;margin-right:auto;color:#fff;text-decoration:none;font:700 17px/1 "SG",sans-serif;letter-spacing:-.03em}
.bar .home i{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:var(--c);font-style:normal;font-size:13px}
.bar a.b,.bar button{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:transparent;color:#fff;font:600 13.5px/1 "Inter",sans-serif;text-decoration:none;cursor:pointer}
.bar a.b:hover,.bar button:hover{border-color:#d4fa55;color:#d4fa55}
.bar .primary{background:#d4fa55;border-color:#d4fa55;color:#11120b}
.bar .primary:hover{color:#11120b;background:#e2ff7c}
.sheet{max-width:210mm;margin:24px auto 60px;padding:15mm 15mm 18mm;background:var(--paper);box-shadow:0 20px 50px -20px rgba(17,18,11,.35);border-radius:6px}
.head{display:flex;justify-content:space-between;align-items:flex-start;gap:12mm;padding-bottom:4mm;border-bottom:2px solid var(--ink)}
.brand{display:flex;align-items:center;gap:3mm;font:700 12pt/1 "SG",sans-serif;letter-spacing:-.02em}
.brand i{width:9mm;height:9mm;display:grid;place-items:center;border-radius:2.5mm;background:var(--c);color:#fff;font-style:normal;font-size:10pt}
.brand small{display:block;margin-top:1mm;font:600 8pt/1 "Inter",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.who{display:grid;grid-template-columns:auto 52mm;gap:2.5mm 3mm;font-size:9pt;color:var(--muted)}
.who span:nth-child(even){border-bottom:1px solid var(--ink)}
h1{margin:6mm 0 1mm;font:700 22pt/1.1 "SG",sans-serif;letter-spacing:-.03em}
.intro{margin:0 0 4mm;color:var(--muted)}
.merke{margin:0 0 5mm;padding:3mm 4mm;border-left:3px solid var(--c);background:color-mix(in srgb,var(--c) 8%,#fff);font-size:10pt}
.merke b:first-child{color:var(--c)}
.task{margin:6mm 0 0}
.task h2{display:flex;align-items:baseline;gap:3mm;margin:0 0 1.5mm;font:700 13pt/1.25 "SG",sans-serif;letter-spacing:-.02em;break-after:avoid}
.task h2 span{flex-shrink:0;min-width:7mm;height:7mm;padding:0 1.5mm;display:inline-grid;place-items:center;border-radius:2mm;background:var(--c);color:#fff;font-size:10pt}
.lead{margin:0 0 2.5mm;color:var(--muted);font-size:10pt;break-after:avoid}
.part{display:grid;grid-template-columns:6mm 1fr;gap:0 1mm;margin:0 0 3mm;break-inside:avoid}
.pn{font-weight:800;color:var(--c)}
.part p{margin:0 0 1.5mm}
.lines{height:calc(var(--n) * 8.5mm);background:repeating-linear-gradient(to bottom,transparent 0 calc(8.5mm - 1px),var(--line) calc(8.5mm - 1px) 8.5mm)}
.grid{height:var(--h);border:1px solid var(--line);border-radius:2mm;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:5mm 5mm;background-position:-1px -1px;opacity:.85}
.mc{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:1.2mm 6mm}
.mc li{display:flex;align-items:flex-start;gap:2mm}
.cb{flex-shrink:0;display:inline-block;width:3.8mm;height:3.8mm;margin-top:.8mm;border:1.2px solid var(--ink);border-radius:.8mm}
.pick{display:flex;gap:8mm}.pick>span{display:inline-flex;align-items:center;gap:2mm}
.bank{display:flex;flex-wrap:wrap;gap:2mm;margin:0 0 3mm;padding:2.5mm 3mm;border:1.2px dashed var(--line);border-radius:2mm}
.bank span{padding:.6mm 2.5mm;border-radius:1.5mm;background:var(--cream);font-weight:600}
.match{margin:0;padding-left:6mm}
.match li{margin:0 0 2mm;padding-left:1mm}
.slot{display:inline-block;width:7mm;height:6mm;margin:0 2.5mm -1.5mm 0;border:1.2px solid var(--ink);border-radius:1mm}
.tab{width:100%;border-collapse:collapse;font-size:10pt}
.tab th,.tab td{padding:2mm 2.5mm;border:1px solid var(--ink);text-align:left;vertical-align:top}
.tab th{background:var(--cream);font-weight:700}
.tab td.blank{height:10mm}
.tab td.fill{color:var(--c);font-weight:600}
.cap{font-size:9.5pt;color:var(--muted)}
.eq{font-size:12pt}
.eqblank{display:inline-block;min-width:48mm;border-bottom:1.2px solid var(--ink);height:5mm;vertical-align:-1mm}
.gaps{margin:0;padding-left:6mm}.gaps li{margin:0 0 2.6mm}
.gap{display:inline-block;width:16mm;border-bottom:1.2px solid var(--ink);height:4.5mm;vertical-align:-1mm}
.poem{margin:0 0 2mm;padding:2.5mm 4mm;border-left:3px solid var(--line);font-size:10.5pt;line-height:1.6}
.poem-t{margin-bottom:1mm;font-weight:700}.poem-t small{font-weight:400;color:var(--muted)}
.kv{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:2mm;align-items:end;font-size:10pt;color:var(--muted)}
.kv .eqblank{min-width:0;width:100%}
.verse{font-style:italic}
.bad{display:inline-block;padding:1mm 3mm;border:1px solid var(--line);border-radius:1.5mm;font-size:11.5pt}
.tip{font-size:9.5pt;color:var(--muted)}
.fig{margin:1mm 0 2mm;max-width:85mm}
.duo{display:grid;grid-template-columns:62mm 1fr;gap:5mm;align-items:stretch}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 6mm;align-items:end}
.duo .fig{margin:0;max-width:none;align-self:center}
.duo .grid{height:auto;min-height:var(--h)}
.duo .mc{grid-template-columns:1fr;align-content:center}
.fig svg{width:100%;height:auto;max-height:46mm;display:block}
.steps{margin:1mm 0 0;padding-left:5mm;font-size:10pt}
.steps .note{color:var(--muted);font-size:9pt}
.why{margin-top:.8mm;font-size:9.5pt;color:var(--muted)}
.ok{color:var(--c);font-weight:800}
.loesungen{display:none}
.sol-head{margin-top:0}
.loesungen .task h2 span{background:var(--ink)}
.foot{margin-top:8mm;padding-top:3mm;border-top:1px solid var(--line);font-size:8.5pt;color:var(--muted)}
html.zeige .loesungen{display:block;margin-top:14mm;padding-top:8mm;border-top:3px dashed var(--line)}
html.nur-loesungen .aufgaben{display:none}
html.nur-loesungen .loesungen{display:block}
@media (max-width:640px){.sheet{margin:0;border-radius:0;padding:18px}.head{flex-direction:column;gap:12px}.mc{grid-template-columns:1fr}}
@page{size:A4;margin:13mm 14mm 16mm}
@media print{
  body{background:#fff}
  .bar{display:none}
  .sheet{max-width:none;margin:0;padding:0;box-shadow:none;border-radius:0}
  html.zeige .loesungen{break-before:page;margin-top:0;padding-top:0;border-top:0}
  .foot{display:none}
}`;

function sheetHtml(s, idx, all) {
  const pdfA = "arbeitsblatt-" + s.slug + ".pdf", pdfL = "loesungen-" + s.slug + ".pdf";
  // Fußzeile und Seitenzahl im Druck – als Seitenrand, damit nichts den Text überdeckt
  const pageCss = () => '\n@page{@bottom-left{content:"' + INFO.name + " · " + HOST + "/arbeitsblaetter/" + s.slug + '/ · frei für den Unterricht";font:400 7.5pt "Inter",sans-serif;color:#5f6155}' +
    '@bottom-right{content:"Seite " counter(page) " / " counter(pages);font:400 7.5pt "Inter",sans-serif;color:#5f6155}}';
  const tasksHtml = s.tasks.map((t, i) => '<section class="task"><h2><span>' + (i + 1) + "</span>" + t.title + "</h2>" + (t.lead ? '<p class="lead">' + t.lead + "</p>" : "") + (t.cols ? '<div class="cols">' + t.html + "</div>" : t.html) + "</section>").join("\n");
  const solHtml = s.tasks.map((t, i) => '<section class="task"><h2><span>' + (i + 1) + "</span>" + t.title + "</h2>" + t.sol + "</section>").join("\n");
  const title = "Arbeitsblatt " + s.title + " mit Lösungen" + (INFO.klasse ? " – " + INFO.fach + " " + INFO.klasse : "") + " | " + INFO.name;
  const desc = "Kostenloses Arbeitsblatt „" + s.title + "“ " + (INFO.klasse ? "für " + INFO.fach + " " + INFO.klasse + " " : "") + "mit " + s.tasks.length + " Aufgaben und Lösungen – als PDF zum Ausdrucken. Frei für den Unterricht.";
  const url = BASE + "arbeitsblaetter/" + s.slug + "/";
  const ld = { "@context": "https://schema.org", "@type": "LearningResource", name: "Arbeitsblatt " + s.title, description: desc, url, inLanguage: "de", learningResourceType: "Arbeitsblatt", isAccessibleForFree: true, educationalLevel: INFO.klasse || undefined, teaches: s.title, isPartOf: { "@type": "WebSite", name: INFO.name, url: BASE } };
  const body = tasksHtml + solHtml;
  const head = (label) => '<div class="head"><div class="brand"><i>' + INFO.mark + "</i><div>" + INFO.name + "<small>" + label + "</small></div></div>" +
    '<div class="who"><span>Name</span><span></span><span>Klasse</span><span></span><span>Datum</span><span></span></div></div>';
  return '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '">\n<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:type" content="article">\n<meta property="og:title" content="' + esc("Arbeitsblatt: " + s.title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:url" content="' + url + '">\n<meta property="og:image" content="' + BASE + 'assets/og.png">\n' +
    (FAVICON ? '<link rel="icon" href="' + FAVICON + '">\n' : "") +
    '<script type="application/ld+json">' + JSON.stringify(ld) + "</script>\n" +
    "<style>" + mathCss(body) + "\n" + BASE_CSS + pageCss(s) + "</style>\n</head>\n<body>\n" +
    '<nav class="bar" aria-label="Werkzeuge"><a class="home" href="/arbeitsblaetter/"><i>' + INFO.mark + "</i>Arbeitsblätter</a>" +
    '<a class="b" href="' + s.topicUrl.replace(BASE, "/") + '">Zum Thema im Lab</a>' +
    '<button type="button" id="sol" aria-pressed="false">Lösungen einblenden</button>' +
    '<button type="button" onclick="print()">Drucken</button>' +
    '<a class="b primary" href="' + pdfA + '" download>PDF Aufgaben</a><a class="b" href="' + pdfL + '" download>PDF Lösungen</a></nav>\n' +
    '<main class="sheet">\n<div class="aufgaben">' + head("Arbeitsblatt" + (INFO.klasse ? " · " + INFO.klasse : "")) +
    "<h1>" + s.title + "</h1>" + (s.intro ? '<p class="intro">' + s.intro + "</p>" : "") + (s.merke ? '<div class="merke"><b>Merke:</b> ' + s.merke + "</div>" : "") + tasksHtml + "</div>\n" +
    '<div class="loesungen"><div class="brand"><i>' + INFO.mark + "</i><div>" + INFO.name + "<small>Lösungen</small></div></div><h1 class=\"sol-head\">Lösungen: " + s.title + "</h1>" + solHtml + "</div>\n" +
    '<div class="foot">' + INFO.name + " · " + HOST + "/arbeitsblaetter/" + s.slug + "/ · frei für den Unterricht: kopieren und weitergeben erlaubt · " + LEGAL + "</div>\n</main>\n" +
    "<script>\n(function(){var h=document.documentElement,b=document.getElementById('sol');" +
    "if(/[?&]pdf=loesungen/.test(location.search))h.classList.add('nur-loesungen');" +
    "b.addEventListener('click',function(){var on=h.classList.toggle('zeige');b.textContent=on?'Lösungen ausblenden':'Lösungen einblenden';b.setAttribute('aria-pressed',on);});})();\n</script>\n</body>\n</html>\n";
}

function overviewHtml(sheets) {
  const title = "Arbeitsblätter " + INFO.fach + (INFO.klasse ? " " + INFO.klasse : "") + " mit Lösungen (PDF) | " + INFO.name;
  const desc = sheets.length + " kostenlose Arbeitsblätter " + INFO.fach + (INFO.klasse ? " " + INFO.klasse : "") + " mit Lösungen zum Ausdrucken: " + sheets.map((s) => s.title).join(", ") + ". Frei für den Unterricht.";
  const card = (s) => '<article class="card"><h2><a href="' + s.slug + '/">' + s.title + "</a></h2><p>" + (s.intro || "") + "</p><p class=\"meta\">" + s.tasks.length + " Aufgaben · mit Lösungen</p>" +
    '<div class="acts"><a class="b primary" href="' + s.slug + '/">Ansehen</a><a class="b" href="' + s.slug + "/arbeitsblatt-" + s.slug + '.pdf" download>PDF</a><a class="b" href="' + s.slug + "/loesungen-" + s.slug + '.pdf" download>Lösungen</a></div></article>';
  return '<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '">\n<link rel="canonical" href="' + BASE + 'arbeitsblaetter/">\n<meta property="og:title" content="' + esc("Arbeitsblätter " + INFO.fach + " mit Lösungen") + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + BASE + 'assets/og.png">\n' +
    (FAVICON ? '<link rel="icon" href="' + FAVICON + '">\n' : "") +
    "<style>" + BASE_CSS + `
.wrap{width:min(1000px,100% - 32px);margin:0 auto 70px}
.hero{padding:44px 0 10px}.hero h1{margin:0;font-size:clamp(30px,5vw,46px)}.hero p{max-width:640px;color:var(--muted);font-size:16px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;margin-top:22px}
.card{display:flex;flex-direction:column;padding:20px 22px;background:#fff;border:1.5px solid var(--ink);border-radius:20px;box-shadow:4px 4px 0 var(--ink)}
.card h2{margin:0;font:700 21px/1.2 "SG",sans-serif;letter-spacing:-.02em}.card h2 a{color:var(--ink);text-decoration:none}.card h2 a:hover{color:var(--c)}
.card p{margin:8px 0 0;color:var(--muted);font-size:14.5px}.card .meta{font-weight:600;color:var(--c)}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:16px}
.acts .b{display:inline-flex;align-items:center;height:38px;padding:0 15px;border:1.5px solid var(--ink);border-radius:999px;color:var(--ink);text-decoration:none;font:600 13.5px/1 "Inter",sans-serif}
.acts .b.primary{background:var(--ink);color:#fff}.acts .b:hover{border-color:var(--c);color:var(--c)}.acts .b.primary:hover{background:var(--c);color:#fff}
.note{margin-top:26px;padding:16px 20px;border-radius:16px;background:#fff;border:1px solid var(--line);font-size:14.5px;color:var(--muted)}
.legal{margin-top:28px;font-size:13.5px;color:var(--muted)}.legal a{color:inherit}
</style>\n</head>\n<body>\n` +
    '<nav class="bar"><a class="home" href="/"><i>' + INFO.mark + "</i>" + INFO.name + '</a><a class="b" href="/">Zum Lab</a><a class="b" href="https://unterrichtslab.funkkunst.de/">Alle Labs</a></nav>\n' +
    '<main class="wrap"><div class="hero"><h1>Arbeitsblätter ' + INFO.fach + "</h1><p>" + sheets.length + " Arbeitsblätter" + (INFO.klasse ? " für " + INFO.klasse : "") + " – passend zu den Themen im " + INFO.name +
    ". Jedes Blatt gibt es zum Ausdrucken, als PDF und mit Lösungen zum Ein- und Ausblenden.</p></div>\n" +
    '<div class="cards">' + sheets.map(card).join("\n") + "</div>\n" +
    '<p class="note"><b>Frei für den Unterricht:</b> Drucken, kopieren und an die Klasse weitergeben ist ausdrücklich erlaubt. Die Aufgaben passen zu den Erklärungen und Übungen im ' + INFO.name + '.</p>\n<p class="legal">' + LEGAL + "</p></main>\n</body>\n</html>\n";
}

/* ---------- PDF über einen kurzen lokalen Server ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((q, s) => {
      let u = decodeURIComponent(q.url.split("?")[0]);
      if (u.endsWith("/")) u += "index.html";
      const fp = path.join(ROOT, u);
      if (!fp.startsWith(ROOT)) { s.writeHead(403); return s.end(); }
      fs.readFile(fp, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" }); s.end(d); });
    }).listen(0, "127.0.0.1", () => resolve(srv));
  });
}
function printPdf(url, out) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "ab-"));
  return new Promise((resolve, reject) => {
    execFile(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + prof, "--no-pdf-header-footer",
      "--virtual-time-budget=4000", "--print-to-pdf=" + out, url], { timeout: 90000 }, (err) => {
      fs.rmSync(prof, { recursive: true, force: true });
      if (err || !fs.existsSync(out)) reject(err || new Error("PDF fehlt: " + out)); else resolve();
    });
  });
}

/* ---------- Sitemap: Arbeitsblätter ergänzen, Rest behalten ---------- */
function updateSitemap(urls) {
  const f = path.join(ROOT, "sitemap.xml");
  const today = new Date().toISOString().slice(0, 10);
  const old = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
  const keep = (old.match(/<url>[\s\S]*?<\/url>/g) || []).filter((u) => !u.includes("/arbeitsblaetter/"));
  const add = urls.map((u) => "  <url><loc>" + u + "</loc><lastmod>" + today + "</lastmod></url>");
  fs.writeFileSync(f, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + keep.map((u) => "  " + u.trim()).concat(add).join("\n") + "\n</urlset>\n");
}

/* ---------- Los ---------- */
const sheets = { chemie: sheetsChemie, mathe: sheetsMathe, deutsch: sheetsDeutsch }[LAB]();
// mit --ohne-pdf bleiben vorhandene PDFs liegen (nur die HTML-Seiten werden neu geschrieben)
if (!NO_PDF) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
sheets.forEach((s, i) => {
  fs.mkdirSync(path.join(OUT, s.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, s.slug, "index.html"), sheetHtml(s, i, sheets));
  console.log(String(i + 1).padStart(2), "/arbeitsblaetter/" + s.slug + "/", "·", s.tasks.length, "Aufgaben");
});
fs.writeFileSync(path.join(OUT, "index.html"), overviewHtml(sheets));
updateSitemap([BASE + "arbeitsblaetter/"].concat(sheets.map((s) => BASE + "arbeitsblaetter/" + s.slug + "/")));

if (!NO_PDF) {
  const srv = await serve();
  const port = srv.address().port;
  for (const s of sheets) {
    const dir = path.join(OUT, s.slug);
    await printPdf("http://127.0.0.1:" + port + "/arbeitsblaetter/" + s.slug + "/", path.join(dir, "arbeitsblatt-" + s.slug + ".pdf"));
    await printPdf("http://127.0.0.1:" + port + "/arbeitsblaetter/" + s.slug + "/?pdf=loesungen", path.join(dir, "loesungen-" + s.slug + ".pdf"));
    const kb = (f) => Math.round(fs.statSync(path.join(dir, f)).size / 1024);
    console.log("   PDF", s.slug, kb("arbeitsblatt-" + s.slug + ".pdf") + " KB +", kb("loesungen-" + s.slug + ".pdf") + " KB");
  }
  srv.close();
}
console.log("fertig:", sheets.length, "Arbeitsblätter, sitemap.xml ergänzt");
