/* =========================================================
   Lab-Netzwerk · Themen-Unterseiten für Suchmaschinen
   ---------------------------------------------------------
   Erzeugt für jedes Thema eine echte Seite (z. B. /redox/),
   die Google einzeln findet. Jede Seite enthält den fertig
   gerenderten Inhalt des Themas und startet danach die
   normale App – alles bleibt interaktiv.

   Aufruf im Lab-Ordner:   node tools/seiten.mjs
   Neu ausführen, wenn sich Inhalte oder index.html ändern!
   Die Datei ist in allen Labs identisch (wie labs.js).
   ========================================================= */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find(fs.existsSync);
const INDEX = path.join(ROOT, "index.html");
const MANIFEST = path.join(ROOT, "tools", "seiten.json");

let shell = fs.readFileSync(INDEX, "utf8");
const LAB = shell.match(/<body data-lab="(\w+)"/)[1];
const HOST = fs.readFileSync(path.join(ROOT, "CNAME"), "utf8").trim();
const BASE = "https://" + HOST + "/";
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------- Hilfen ---------- */
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const loadWindow = (...files) => { const ctx = { window: {} }; vm.createContext(ctx); files.forEach((f) => vm.runInContext(read(f), ctx)); return ctx.window; };
const strip = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cut = (s, n = 155) => { s = strip(s); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(" ")).replace(/[,;:–-]$/, "") + "…"; };
const iso = (sec) => "PT" + Math.floor(sec / 60) + "M" + Math.round(sec % 60) + "S";
const added = (f) => { try { return execFileSync("git", ["log", "--diff-filter=A", "--format=%cs", "--", f], { cwd: ROOT }).toString().trim().split("\n").pop() || TODAY; } catch (e) { return TODAY; } };

// Array-Literal aus einem Skript herauslösen (für Daten, die nur in app.js stehen)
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

/* ---------- Seitenlisten je Lab ----------
   slug: Pfad der Unterseite · route: App-Route · title/desc: für Google
   nav: erscheint in der Themenleiste im Footer · parent: für Brotkrumen */
function pagesChemie() {
  const W = loadWindow("assets/js/data.js", "assets/js/long-videos.js");
  const D = W.CHEMIE, P = [];
  D.topics.forEach((t) => {
    P.push({ slug: t.id, route: "/thema/" + t.id, nav: t.title, title: t.title + " – Chemie Klasse 9 | ChemieLab", desc: t.short });
    t.lessons.forEach((l) => {
      const first = (l.blocks.find((b) => b.t === "p") || {}).text;
      P.push({ slug: t.id + "/" + l.id, route: "/lektion/" + t.id + "/" + l.id, parent: t.id, title: l.title + " einfach erklärt | ChemieLab", desc: l.summary + " " + strip(first) });
    });
  });
  (W.LONG_VIDEOS || []).concat(W.DEEP_VIDEOS || []).forEach((f) => {
    const deep = f.series === "deep";
    P.push({
      slug: "film/" + f.id, route: "/film/" + f.id, parent: "videos",
      title: f.title + (deep ? " – Prüfungstraining" : "") + " (Video) | ChemieLab", desc: f.description,
      video: { name: f.title, desc: f.description, thumb: f.poster, src: f.src, duration: f.duration, date: added(f.src) }
    });
  });
  P.push({ slug: "videos", route: "/videos", nav: "Lernvideos", title: "Chemie-Lernvideos Klasse 9 – 14 Filme & Prüfungstrainings | ChemieLab" });
  P.push({ slug: "periodensystem", route: "/periodensystem", nav: "Periodensystem", title: "Periodensystem interaktiv – Chemie Klasse 9 | ChemieLab" });
  P.push({ slug: "labor", route: "/labor", nav: "Experimente", title: "Chemie-Experimente simuliert – Klasse 9 | ChemieLab" });
  P.push({ slug: "formeln", route: "/formeln", nav: "Formelsammlung", title: "Formelsammlung Chemie Klasse 9 | ChemieLab" });
  P.push({ slug: "training", route: "/training", nav: "Training", title: "Chemie üben – Training & Probe-Klassenarbeit Klasse 9 | ChemieLab" });
  return P;
}

function pagesMathe() {
  const T = extractArray(read("assets/js/app.js"), "const TOPICS = [");
  const SLUG = { funktionen: "quadratische-funktionen", gleichungen: "quadratische-gleichungen", pythagoras: "satz-des-pythagoras", strahlensatz: "strahlensaetze", trigo: "trigonometrie", stochastik: "wahrscheinlichkeit" };
  const P = T.map((t) => ({ slug: SLUG[t.id] || t.id, route: "/" + t.id, nav: t.short || t.title, title: t.title + " – Mathe Klasse 9 | MatheLab", desc: t.lead || t.desc }));
  P.push({ slug: "formeln", route: "/formeln", nav: "Formelsammlung", title: "Formelsammlung Mathe Klasse 9 | MatheLab" });
  P.push({ slug: "klassenarbeit", route: "/test", nav: "Probe-Klassenarbeit", title: "Probe-Klassenarbeit Mathe Klasse 9 mit Note | MatheLab" });
  return P;
}

function pagesDeutsch() {
  return [
    { slug: "das-dass", route: "/dass-das", nav: "das oder dass", title: "Das oder dass? Regel, Ersatzprobe & 22 Übungen | DeutschLab" },
    { slug: "zeiten", route: "/zeiten", nav: "Präsens & Präteritum", title: "Präsens & Präteritum üben – Zeitformen | DeutschLab" },
    { slug: "gedichte", route: "/gedichte", nav: "Gedichte analysieren", title: "Gedichte analysieren: Reim, Metrum & Stilmittel | DeutschLab" },
    { slug: "videos", route: "/videos", nav: "Lernvideos", title: "Deutsch-Lernvideos – das oder dass & mehr | DeutschLab" }
  ];
}

const PAGES = { chemie: pagesChemie, mathe: pagesMathe, deutsch: pagesDeutsch }[LAB]();

/* ---------- Themenleiste im Footer (echte Links für Google) ---------- */
const NAV_START = "<!-- seiten:start -->", NAV_END = "<!-- seiten:end -->";
const navHtml = NAV_START + '\n  <nav class="container seo-links" aria-label="Alle Themen" style="display:flex;flex-wrap:wrap;gap:6px 16px;padding-top:16px;font-size:13px;opacity:.8">' +
  PAGES.filter((p) => p.nav).map((p) => '<a href="/' + p.slug + '/">' + esc(p.nav) + "</a>").join(" ") + "</nav>\n  " + NAV_END;
shell = shell.includes(NAV_START)
  ? shell.slice(0, shell.indexOf(NAV_START)) + navHtml + shell.slice(shell.indexOf(NAV_END) + NAV_END.length)
  : shell.replace('<div class="container footer-note">', navHtml + '\n  <div class="container footer-note">');
fs.writeFileSync(INDEX, shell);

/* ---------- Route im Browser rendern ---------- */
function render(route) {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "seiten-"));
  try {
    const out = execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--mute-audio", "--no-first-run", "--user-data-dir=" + prof,
      "--virtual-time-budget=6000", "--dump-dom", pathToFileURL(INDEX).href + "#" + route], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).toString();
    const a = out.indexOf(">", out.indexOf('<main id="app"')) + 1, b = out.indexOf("</main>", a);
    return out.slice(a, b).replace(/<script\b[\s\S]*?<\/script>/gi, "").trim();
  } finally { fs.rmSync(prof, { recursive: true, force: true }); }
}

/* ---------- Seite bauen ---------- */
// Wert eines Attributs ersetzen, das mit `start` beginnt (bricht ab, wenn das Tag fehlt)
function setAttr(h, start, value) {
  const i = h.indexOf(start);
  if (i < 0) throw new Error("Tag fehlt in index.html: " + start);
  const j = h.indexOf('"', i + start.length);
  return h.slice(0, i + start.length) + esc(value) + h.slice(j);
}

function build(p, appHtml) {
  const url = BASE + p.slug + "/";
  const desc = cut(p.desc || (appHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1] || p.title);
  const parent = p.parent && PAGES.find((x) => x.slug === p.parent);
  const crumbs = [{ name: LAB.charAt(0).toUpperCase() + LAB.slice(1) + "Lab", url: BASE }].concat(parent ? [{ name: parent.nav || parent.title, url: BASE + parent.slug + "/" }] : [], [{ name: strip(p.title.split(" | ")[0]), url }]);
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })) }];
  if (p.video) ld.push({
    "@context": "https://schema.org", "@type": "VideoObject", name: p.video.name, description: cut(p.video.desc, 300), inLanguage: "de",
    thumbnailUrl: BASE + p.video.thumb, contentUrl: BASE + p.video.src, uploadDate: p.video.date, duration: iso(p.video.duration),
    isFamilyFriendly: true, learningResourceType: "Lernvideo", educationalLevel: "Klasse 9"
  });

  let h = shell;
  // Alle Ersetzungen mit Funktion, damit „$“ im Inhalt nicht als Platzhalter gilt
  h = h.replace(/<meta charset="utf-8">/i, (m) => m + '\n<base href="/">');
  h = h.replace(/<title>[^<]*<\/title>/, () => "<title>" + esc(p.title) + "</title>");
  h = setAttr(h, '<meta name="description" content="', desc);
  h = setAttr(h, '<link rel="canonical" href="', url);
  h = setAttr(h, '<meta property="og:url" content="', url);
  h = setAttr(h, '<meta property="og:title" content="', p.title);
  h = setAttr(h, '<meta property="og:description" content="', desc);
  h = h.replace("</head>", () =>
    '<script type="application/ld+json">' + JSON.stringify(ld.length === 1 ? ld[0] : ld) + "</script>\n" +
    // Ohne Hash startet die App auf der Startseite – darum die Route vorab setzen
    "<script>if(!location.hash)history.replaceState(null,\"\",location.pathname+location.search+\"#" + p.route + "\")</script>\n</head>");
  h = h.replace(/<main id="app"([^>]*)><\/main>/, (m, attrs) => '<main id="app"' + attrs + ">\n" + appHtml + "\n</main>");
  h = h.replace("</body>", () =>
    "<script>\n" +
    // Seitentitel für Suchmaschinen behalten, solange die Themenseite offen ist
    // (manche Apps starten erst bei DOMContentLoaded/load und setzen dann ihren eigenen Titel)
    "(function(){function t(){if(location.hash===" + JSON.stringify("#" + p.route) + ")document.title=" + JSON.stringify(p.title) + "}t();addEventListener(\"DOMContentLoaded\",t);addEventListener(\"load\",t)})();\n" +
    // Wegen <base href=\"/\"> würden #-Links zur Startseite springen – stattdessen in der Seite bleiben
    "document.addEventListener(\"click\",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest('a[href^=\"#\"]');if(!a||a.target)return;e.preventDefault();location.hash=a.getAttribute(\"href\");});\n" +
    "</script>\n</body>");
  return h;
}

/* ---------- Los ---------- */
const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : [];
const slugs = PAGES.map((p) => p.slug);
old.filter((s) => !slugs.includes(s)).forEach((s) => fs.rmSync(path.join(ROOT, s), { recursive: true, force: true }));

PAGES.forEach((p, i) => {
  const app = render(p.route);
  if (app.length < 300) throw new Error("Route " + p.route + " lieferte kaum Inhalt");
  const dir = path.join(ROOT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), build(p, app));
  console.log(String(i + 1).padStart(2), "/" + p.slug + "/", "·", strip(app).split(" ").length, "Wörter");
});

fs.writeFileSync(MANIFEST, JSON.stringify(slugs, null, 2) + "\n");
// Einträge anderer Generatoren (arbeitsblaetter.mjs) bleiben erhalten
const SITEMAP = path.join(ROOT, "sitemap.xml");
const extra = ((fs.existsSync(SITEMAP) ? fs.readFileSync(SITEMAP, "utf8") : "").match(/<url>[\s\S]*?<\/url>/g) || []).filter((u) => u.includes("/arbeitsblaetter/"));
fs.writeFileSync(SITEMAP, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE].concat(slugs.map((s) => BASE + s + "/")).map((u) => "  <url><loc>" + u + "</loc><lastmod>" + TODAY + "</lastmod></url>").concat(extra.map((u) => "  " + u)).join("\n") + "\n</urlset>\n");
console.log("fertig:", PAGES.length, "Seiten, sitemap.xml aktualisiert");
