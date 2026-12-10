/* =========================================================
   Lab-Netzwerk – gemeinsamer Umschalter für alle Labs
   Diese Datei ist in jedem Lab identisch. Ein neues Lab nur
   hier in LABS eintragen und die Datei in alle Labs kopieren.
   Das aktuelle Lab steht als <body data-lab="…"> im HTML.
   ========================================================= */

(function () {
  "use strict";

  const LABS = [
    { id: "deutsch", name: "DeutschLab", mark: "Ü", color: "#2b46f5", url: "https://deutschlab.funkkunst.de/", devPort: 5501, tagline: "das/dass, Zeiten, Gedichte", live: true },
    { id: "mathe", name: "MatheLab", mark: "π", color: "#6b3ff2", url: "https://mathelab.funkkunst.de/", devPort: 5502, tagline: "Klasse 9: Wurzeln, Parabeln, Pythagoras", live: true },
    { id: "chemie", name: "ChemieLab", mark: "Ch", color: "#0e7a57", url: "https://chemielab.funkkunst.de/", devPort: 5504, tagline: "Klasse 9: Atombau, Redox, Säuren & Basen", live: true },
    { id: "geschichte", name: "GeschichteLab", mark: "G", color: "#8c2f39", url: "https://geschichtelab.funkkunst.de/", devPort: 5505, tagline: "Klasse 9: Revolution, Kaiserreich, Weltkrieg", live: true },
    { id: "ethik", name: "EthikLab", mark: "φ", color: "#2f6b5e", url: "https://ethiklab.funkkunst.de/", devPort: 5507, tagline: "Klasse 9: Glück, Würde, Gerechtigkeit, KI", live: true },
    { id: "physik", name: "PhysikLab", mark: "Ph", color: "#f2711c", url: "https://physiklab.funkkunst.de/", devPort: 5503, tagline: "Mechanik, Strom, Optik, Wärme", live: true },
    { id: "bio", name: "BioLab", mark: "Bi", color: "#2f8f4e", url: "https://biolab.funkkunst.de/", devPort: 5509, tagline: "Klasse 9: Zelle, Genetik, Evolution, Immunbiologie", live: false },
    { id: "englisch", name: "EnglischLab", mark: "En", color: "#c42452", url: "https://englischlab.funkkunst.de/", devPort: 5508, tagline: "Klasse 9: Grammar, Skills, Vocabulary", live: true },
    { id: "powi", name: "PoWiLab", mark: "Pw", color: "#1d4e89", url: "https://powilab.funkkunst.de/", devPort: 5510, tagline: "Klasse 9: Demokratie, Markt, Europa", live: true }
  ];

  // Startseite des Netzwerks mit allen Labs
  const HUB = { name: "UnterrichtsLab", url: "https://unterrichtslab.funkkunst.de/", devPort: 5506 };

  const current = (document.body && document.body.getAttribute("data-lab")) || "";

  function hrefFor(lab) {
    const h = location.hostname;
    if ((h === "localhost" || h === "127.0.0.1") && lab.devPort) {
      return location.protocol + "//" + h + ":" + lab.devPort + "/";
    }
    return lab.url;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  const CSS = [
    ".lab-switch{position:relative;height:38px;display:inline-flex;align-items:center;gap:8px;padding:0 13px 0 10px;border:1px solid var(--line);border-radius:999px;background:var(--surface);font:700 11px/1 var(--sans);letter-spacing:.02em;color:var(--ink-2);transition:border-color .15s,color .15s,background .15s}",
    ".lab-switch:hover,.lab-switch[aria-expanded=true]{border-color:var(--ink);color:var(--ink)}",
    ".lab-switch .ls-grid{display:grid;grid-template-columns:repeat(3,6px);gap:2px}",
    ".lab-switch .ls-grid i{width:6px;height:6px;border-radius:2px;background:var(--line-strong,#ceccc0)}",
    ".lab-switch .ls-grid i.on{background:var(--lab-accent,var(--blue))}",
    ".lab-menu{position:absolute;top:calc(100% + 10px);right:0;z-index:60;width:min(360px,calc(100vw - 24px));padding:10px;border:1px solid var(--line);border-radius:20px;background:var(--surface);box-shadow:0 30px 70px -24px rgba(17,18,11,.35);opacity:0;transform:translateY(-6px);pointer-events:none;transition:.18s var(--ease)}",
    ".lab-menu.open{opacity:1;transform:none;pointer-events:auto}",
    ".lab-menu-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 8px 10px}",
    ".lab-menu-head b{font:700 15px/1.1 var(--display);letter-spacing:-.02em}",
    ".lab-menu-head span{font:800 8.5px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}",
    ".lab-item{display:flex;align-items:center;gap:11px;padding:9px 8px;border-radius:14px;color:var(--ink);transition:background .15s}",
    "a.lab-item:hover{background:var(--surface-2)}",
    ".lab-item.soon{opacity:.55;cursor:default}",
    ".lab-item.here{background:var(--surface-2)}",
    ".lab-mark{width:36px;height:36px;flex-shrink:0;display:grid;place-items:center;border-radius:11px;color:#fff;font:700 17px/1 var(--display);box-shadow:2px 2px 0 var(--ink)}",
    ".lab-item.soon .lab-mark{box-shadow:none}",
    ".lab-txt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
    ".lab-txt b{font:700 13.5px/1.15 var(--display);letter-spacing:-.01em}",
    ".lab-txt small{font-size:11px;line-height:1.35;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".lab-tag{flex-shrink:0;padding:4px 8px;border-radius:999px;font:800 8px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase;background:var(--lime);color:var(--ink)}",
    ".lab-tag.soon{background:var(--surface-2);color:var(--muted);border:1px solid var(--line)}",
    ".lab-tag.here{background:var(--ink);color:var(--lime)}",
    ".lab-menu-hub{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;padding:12px 14px;border-radius:14px;background:var(--ink);color:#fff;font:700 12.5px/1.2 var(--sans);transition:background .15s}",
    ".lab-menu-hub b{color:var(--lime);font-weight:700}",
    ".lab-menu-hub:hover{background:var(--lab-accent,var(--ink))}",
    ".lab-menu-hub i{font-style:normal;font-size:15px;line-height:1}",
    "a.lab-net-label{transition:color .15s}",
    "a.lab-net-label:hover{color:var(--lime)}",
    ".lab-net.on-light a.lab-net-label:hover{color:var(--ink)}",
    ".lab-menu-foot{margin-top:6px;padding:9px 8px 4px;border-top:1px solid var(--line);font-size:10.5px;line-height:1.45;color:var(--muted)}",
    ".lab-net{border-top:1px solid rgba(255,255,255,.1)}",
    ".lab-net-inner{display:flex;align-items:center;gap:10px 16px;flex-wrap:wrap;padding-top:16px;padding-bottom:16px}",
    ".lab-net-label{font:800 9px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:#9c9e90}",
    ".lab-net-list{display:flex;flex-wrap:wrap;gap:6px}",
    ".lab-chip{display:inline-flex;align-items:center;gap:7px;padding:5px 11px 5px 5px;border:1px solid rgba(255,255,255,.14);border-radius:999px;font:700 11px/1 var(--sans);color:#e6e7df;transition:border-color .15s,background .15s}",
    "a.lab-chip:hover{border-color:var(--lime);color:var(--lime)}",
    ".lab-chip i{width:20px;height:20px;display:grid;place-items:center;border-radius:7px;color:#fff;font:700 10px/1 var(--display);font-style:normal;filter:brightness(.82)}",
    ".lab-chip.soon{opacity:.8}",
    ".lab-chip.here{background:rgba(255,255,255,.08)}",
    ".lab-net.on-light{border-top-color:rgba(17,18,11,.1)}",
    ".lab-net.on-light .lab-net-label{color:var(--muted)}",
    ".lab-net.on-light .lab-chip{border-color:rgba(17,18,11,.14);color:var(--ink-2)}",
    ".lab-net.on-light a.lab-chip:hover{border-color:var(--ink);color:var(--ink)}",
    ".lab-net.on-light .lab-chip.here{background:rgba(17,18,11,.05)}",
    "@media (max-width:640px){.lab-switch{height:34px;width:34px;padding:0;justify-content:center}.lab-switch .ls-text{display:none}}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("lab-net-css")) return;
    const st = document.createElement("style");
    st.id = "lab-net-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* Heller Footer (dunkle Schrift) oder dunkler Footer (helle Schrift)? */
  function hasLightText(el) {
    const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g);
    if (!m) return true;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 > 0.5;
  }

  function itemHtml(l) {
    const here = l.id === current;
    const tag = here ? '<span class="lab-tag here">Du bist hier</span>'
      : l.live ? '<span class="lab-tag">Live</span>'
      : '<span class="lab-tag soon">Bald</span>';
    const inner =
      '<span class="lab-mark" aria-hidden="true" style="background:' + l.color + '">' + esc(l.mark) + "</span>" +
      '<span class="lab-txt"><b>' + esc(l.name) + "</b><small>" + esc(l.tagline) + "</small></span>" + tag;
    if (l.live && !here) return '<a class="lab-item" href="' + hrefFor(l) + '">' + inner + "</a>";
    return '<div class="lab-item' + (here ? " here" : " soon") + '"' + (here ? ' aria-current="page"' : ' aria-disabled="true"') + ">" + inner + "</div>";
  }

  function buildSwitcher() {
    const actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("labSwitch")) return;
    const me = LABS.find(function (l) { return l.id === current; });
    if (me) document.documentElement.style.setProperty("--lab-accent", me.color);

    const wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.innerHTML =
      '<button class="lab-switch" id="labSwitch" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="labMenu" title="Labs" aria-label="Labs">' +
        '<span class="ls-grid" aria-hidden="true">' + LABS.slice(0, 9).map(function (l) { return "<i" + (l.id === current ? ' class="on"' : "") + "></i>"; }).join("") + "</span>" +
        '<span class="ls-text">Labs</span>' +
      "</button>" +
      '<div class="lab-menu" id="labMenu" role="group" aria-label="Lab-Netzwerk">' +
        '<div class="lab-menu-head"><b>Lab-Netzwerk</b><span>' + LABS.filter(function (l) { return l.live; }).length + " live · " + LABS.filter(function (l) { return !l.live; }).length + " bald</span></div>" +
        LABS.map(itemHtml).join("") +
        '<a class="lab-menu-hub" href="' + hrefFor(HUB) + '"><span>Alle Labs auf <b>UnterrichtsLab</b></span><i aria-hidden="true">→</i></a>' +
        '<div class="lab-menu-foot">Gleiches Prinzip in jedem Fach: kostenlos, ohne Anmeldung, läuft komplett im Browser.</div>' +
      "</div>";
    actions.insertBefore(wrap, actions.firstChild);

    const btn = wrap.querySelector("#labSwitch");
    const menu = wrap.querySelector("#labMenu");
    function setOpen(open) {
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!menu.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setOpen(false); btn.focus(); }
    });
  }

  function buildFooter() {
    const footer = document.querySelector(".site-footer");
    if (!footer || footer.querySelector(".lab-net")) return;
    const note = footer.querySelector(".footer-note");
    const row = document.createElement("div");
    row.className = "lab-net" + (hasLightText(footer) ? "" : " on-light");
    row.innerHTML =
      '<div class="container lab-net-inner">' +
        '<a class="lab-net-label" href="' + hrefFor(HUB) + '" title="Alle Labs auf UnterrichtsLab">Lab-Netzwerk ↗</a>' +
        '<div class="lab-net-list">' +
          LABS.map(function (l) {
            const here = l.id === current;
            const inner = '<i aria-hidden="true" style="background:' + l.color + '">' + esc(l.mark) + "</i>" + esc(l.name) + (l.live ? "" : " · bald");
            if (l.live && !here) return '<a class="lab-chip" href="' + hrefFor(l) + '">' + inner + "</a>";
            return '<span class="lab-chip' + (here ? " here" : " soon") + '">' + inner + "</span>";
          }).join("") +
        "</div>" +
      "</div>";
    if (note) footer.insertBefore(row, note);
    else footer.appendChild(row);
  }

  function init() {
    injectCss();
    buildSwitcher();
    buildFooter();
  }

  window.LabNet = { labs: LABS, hub: HUB, current: current, hrefFor: hrefFor };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
