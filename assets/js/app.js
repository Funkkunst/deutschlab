/* =========================================================
   DeutschLab – App-Logik
   ========================================================= */

(function () {
  "use strict";

  /* ---------------- Basics ---------------- */

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripTags(s) {
    return String(s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function normAnswer(s) {
    return String(s)
      .toLowerCase()
      .replace(/ß/g, "ss")
      .replace(/[.,!?;:]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function pct(c, t) { return t ? Math.round((c / t) * 100) : 0; }

  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function dayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / 86400000);
  }

  /* ---------------- Store ---------------- */

  const STORAGE_KEY = "deutschlab.v1";

  const BADGES = [
    { id: "first", mark: "01", name: "Erste Schritte", desc: "Erste Aufgabe gelöst", test: function (s) { return s.answered >= 1; } },
    { id: "ten", mark: "10", name: "Durchstarter", desc: "10 Aufgaben geschafft", test: function (s) { return s.answered >= 10; } },
    { id: "fifty", mark: "50", name: "Fleißig", desc: "50 Aufgaben geschafft", test: function (s) { return s.answered >= 50; } },
    { id: "dass", mark: "D", name: "Dass-Profi", desc: "10 richtige das/dass", test: function (s) { return s.topics["dass-das"].c >= 10; } },
    { id: "zeit", mark: "Z", name: "Zeitreisender", desc: "10 richtige Zeitformen", test: function (s) { return s.topics.zeiten.c >= 10; } },
    { id: "dichter", mark: "L", name: "Dichter", desc: "10 richtige Gedicht-Aufgaben", test: function (s) { return s.topics.gedichte.c >= 10; } },
    { id: "ki", mark: "KI", name: "Neugierig", desc: "Zum ersten Mal Lumi gefragt", test: function (s) { return s.topics.ki.t >= 1; } },
    { id: "serie3", mark: "3T", name: "Dreitagebart", desc: "3 Tage in Folge geübt", test: function (s) { return s.bestStreak >= 3; } },
    { id: "perfect", mark: "100", name: "Perfekt", desc: "Eine Runde mit 100 %", test: function (s) { return s.perfectRuns >= 1; } },
    { id: "level5", mark: "L5", name: "Level 5", desc: "400 XP gesammelt", test: function (s) { return s.xp >= 400; } },
    { id: "combo5", mark: "5×", name: "Serien-Blitz", desc: "5 richtige in Folge", test: function (s) { return s.bestCombo >= 5; } },
    { id: "allround", mark: "A", name: "Allrounder", desc: "In allen Bereichen geübt", test: function (s) {
        return s.topics["dass-das"].t > 0 && s.topics.zeiten.t > 0 && s.topics.gedichte.t > 0 && s.topics.ki.t > 0;
      } }
  ];

  const Store = {
    data: null,

    init: function () {
      const def = {
        xp: 0, answered: 0, correct: 0,
        topics: {
          "dass-das": { c: 0, t: 0 },
          zeiten: { c: 0, t: 0 },
          gedichte: { c: 0, t: 0 },
          ki: { c: 0, t: 0 }
        },
        days: [], lastDay: null, streak: 0, bestStreak: 0,
        badges: [], sound: true, bestQuiz: 0, quizzes: 0,
        perfectRuns: 0, bestCombo: 0
      };

      let saved = null;
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      } catch (e) { saved = null; }

      if (saved && typeof saved === "object") {
        this.data = Object.assign({}, def, saved);
        this.data.topics = Object.assign({}, def.topics, saved.topics || {});
        Object.keys(def.topics).forEach(function (k) {
          if (!this.data.topics[k]) this.data.topics[k] = { c: 0, t: 0 };
        }, this);
        if (!Array.isArray(this.data.badges)) this.data.badges = [];
        if (!Array.isArray(this.data.days)) this.data.days = [];
      } else {
        this.data = def;
      }

      this.save();
    },

    save: function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); } catch (e) { /* Speicher voll / privat */ }
    },

    markDay: function () {
      const today = dayKey();
      if (this.data.lastDay === today) return;

      const yesterday = dayKey(new Date(Date.now() - 86400000));
      if (this.data.lastDay === yesterday) this.data.streak = (this.data.streak || 0) + 1;
      else this.data.streak = 1;

      this.data.lastDay = today;
      if (this.data.streak > this.data.bestStreak) this.data.bestStreak = this.data.streak;
      if (this.data.days.indexOf(today) === -1) this.data.days.push(today);
      this.data.days = this.data.days.slice(-90);
      this.save();
    },

    effectiveStreak: function () {
      const today = dayKey();
      const yesterday = dayKey(new Date(Date.now() - 86400000));
      if (this.data.lastDay === today || this.data.lastDay === yesterday) return this.data.streak || 0;
      return 0;
    },

    answer: function (topic, ok) {
      this.markDay();
      const d = this.data;
      d.answered++;
      if (ok) d.correct++;
      if (!d.topics[topic]) d.topics[topic] = { c: 0, t: 0 };
      d.topics[topic].t++;
      if (ok) d.topics[topic].c++;
      this.save();
      checkBadges();
    },

    addXp: function (n) {
      this.data.xp += n;
      this.save();
    },

    level: function () {
      const xp = this.data.xp;
      return {
        level: Math.floor(xp / 100) + 1,
        into: xp % 100,
        need: 100,
        pct: xp % 100
      };
    }
  };

  /* ---------------- UI-Helfer ---------------- */

  function toast(icon, text, opts) {
    opts = opts || {};
    const host = $("#toasts");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast" + (opts.gold ? " gold" : "");
    el.innerHTML = '<span class="t-ico">' + icon + "</span><span>" + escapeHtml(text) + "</span>";
    host.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 340);
    }, opts.duration || 3200);
  }

  function checkBadges() {
    const s = Store.data;
    const unlocked = BADGES.filter(function (b) { return b.test(s); }).map(function (b) { return b.id; });
    const newly = unlocked.filter(function (id) { return s.badges.indexOf(id) === -1; });

    if (newly.length) {
      s.badges = s.badges.concat(newly).filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
      Store.save();
      newly.forEach(function (id, i) {
        const b = BADGES.find(function (x) { return x.id === id; });
        if (!b) return;
        setTimeout(function () {
          SFX.play("level");
          toast(b.mark, "Badge freigeschaltet: " + b.name, { gold: true, duration: 4200 });
        }, 650 + i * 950);
      });
    }
  }

  function updateHeader() {
    const xpEl = $("#hdrXp");
    const streakEl = $("#hdrStreak");
    if (xpEl) xpEl.textContent = Store.data.xp;
    if (streakEl) streakEl.textContent = Store.effectiveStreak();
  }

  function updateSoundUI() {
    const btn = $("#soundToggle");
    if (!btn) return;
    const on = Store.data.sound;
    btn.setAttribute("aria-pressed", String(on));
    const label = btn.querySelector(".sound-label");
    if (label) label.textContent = "SFX";
    btn.title = on ? "Sound ausschalten" : "Sound einschalten";
  }

  function setActiveNav(path) {
    $$("#mainNav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === path);
    });
  }

  function closeMenu() {
    const nav = $("#mainNav");
    const btn = $("#menuBtn");
    if (nav) nav.classList.remove("open");
    if (btn) {
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Menü öffnen");
    }
  }

  /* ---------------- Konfetti ---------------- */

  let confettiRaf = null;

  function launchConfetti(duration) {
    const canvas = $("#confetti");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#2b46f5", "#d4fa55", "#ff5b3d", "#11120b", "#ffffff", "#b9e52f"];
    const particles = [];
    const count = 130;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 180,
        y: window.innerHeight * 0.34 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 13,
        vy: -Math.random() * 13 - 3,
        size: Math.random() * 7 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        shape: Math.random() > 0.5 ? "rect" : "circle",
        life: 1
      });
    }

    const start = performance.now();
    const total = duration || 2400;

    if (confettiRaf) cancelAnimationFrame(confettiRaf);

    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach(function (p) {
        p.vy += 0.32;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life = Math.max(0, 1 - elapsed / total);

        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.6);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (elapsed < total) {
        confettiRaf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        confettiRaf = null;
      }
    }

    confettiRaf = requestAnimationFrame(frame);
  }

  /* ---------------- Quiz ---------------- */

  function buildDassItems() {
    return DATA.dass.map(function (x) {
      return {
        topic: "dass-das",
        q: x.s.replace("___", '<span class="blank"></span>'),
        options: ["das", "dass"],
        a: x.a === "das" ? 0 : 1,
        e: x.e
      };
    });
  }

  function allZeitenItems() {
    const keys = ["praesens", "praeteritum", "erkennen", "umformen", "signal", "wann"];
    let out = [];
    keys.forEach(function (k) {
      DATA.zeiten[k].forEach(function (item) {
        out.push(Object.assign({ topic: "zeiten" }, item));
      });
    });
    return out;
  }

  function allGedichteItems() {
    const keys = ["reim", "metrum", "stilmittel", "luecke", "wissen"];
    let out = [];
    keys.forEach(function (k) {
      DATA.gedichte[k].forEach(function (item) {
        out.push(Object.assign({ topic: "gedichte" }, item));
      });
    });
    return out;
  }

  function prepareItem(raw) {
    if (raw.input) {
      return {
        topic: raw.topic,
        q: raw.q,
        input: true,
        a: raw.a.slice(),
        e: raw.e,
        ph: raw.ph || "Deine Antwort …"
      };
    }

    const opts = raw.options.map(function (text, i) {
      return { text: text, ok: i === raw.a };
    });

    return {
      topic: raw.topic,
      q: raw.q,
      options: shuffle(opts),
      e: raw.e,
      hint: raw.hint || "",
      rhythm: raw.rhythm || null,
      bpm: raw.bpm || 108
    };
  }

  const QSETS = {
    "dass-das": {
      label: "Das/Dass",
      sets: {
        runde: { title: "Das oder dass", sub: "10 zufällige Sätze", count: 10, make: buildDassItems },
        alle: { title: "Das oder dass", sub: "Alle 22 Sätze", count: 22, make: buildDassItems }
      }
    },
    zeiten: {
      label: "Zeitformen",
      sets: {
        praesens: { title: "Präsens konjugieren", sub: "Regelmäßige und unregelmäßige Verben", count: 10, make: function () { return DATA.zeiten.praesens.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        praeteritum: { title: "Präteritum konjugieren", sub: "Die Erzählzeit sicher bilden", count: 10, make: function () { return DATA.zeiten.praeteritum.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        erkennen: { title: "Zeitform erkennen", sub: "Präsens oder Präteritum?", count: 8, make: function () { return DATA.zeiten.erkennen.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        umformen: { title: "Sätze umformen", sub: "Vom Präsens ins Präteritum", count: 6, make: function () { return DATA.zeiten.umformen.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        signal: { title: "Signalwörter", sub: "Woran erkennst du die Zeit?", count: 6, make: function () { return DATA.zeiten.signal.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        wann: { title: "Welche Zeit wann?", sub: "Textsorten und Zeitformen", count: 6, make: function () { return DATA.zeiten.wann.map(function (x) { return Object.assign({ topic: "zeiten" }, x); }); } },
        mix: { title: "Zeiten-Mix", sub: "12 gemischte Aufgaben", count: 12, make: allZeitenItems }
      }
    },
    gedichte: {
      label: "Gedichte",
      sets: {
        reim: { title: "Reim & Reimschema", sub: "Paarreim, Kreuzreim & Co.", count: 8, make: function () { return DATA.gedichte.reim.map(function (x) { return Object.assign({ topic: "gedichte" }, x); }); } },
        metrum: { title: "Metrum & Rhythmus", sub: "Jambus, Trochäus, Daktylus", count: 8, make: function () { return DATA.gedichte.metrum.map(function (x) { return Object.assign({ topic: "gedichte" }, x); }); } },
        stilmittel: { title: "Stilmittel erkennen", sub: "Metapher, Personifikation, Hyperbel", count: 8, make: function () { return DATA.gedichte.stilmittel.map(function (x) { return Object.assign({ topic: "gedichte" }, x); }); } },
        luecke: { title: "Gedicht-Lückentext", sub: "Berühmte Verse ergänzen", count: 8, make: function () { return DATA.gedichte.luecke.map(function (x) { return Object.assign({ topic: "gedichte" }, x); }); } },
        wissen: { title: "Lyrik-Wissen", sub: "Vers, Strophe, Sonett & Epochen", count: 8, make: function () { return DATA.gedichte.wissen.map(function (x) { return Object.assign({ topic: "gedichte" }, x); }); } },
        mix: { title: "Gedichte-Mix", sub: "12 gemischte Aufgaben", count: 12, make: allGedichteItems }
      }
    }
  };

  const DEFAULT_SET = { "dass-das": "runde", zeiten: "mix", gedichte: "mix" };
  const BACK_LINK = { "dass-das": "#/dass-das", zeiten: "#/zeiten", gedichte: "#/gedichte", mix: "#/" };

  const Quiz = {
    active: false,
    state: null,

    start: function (config) {
      const prepared = shuffle(config.items.map(prepareItem));
      const items = prepared.slice(0, Math.min(config.count || 10, prepared.length));

      this.active = true;
      this.state = {
        config: config,
        items: items,
        idx: 0,
        correct: 0,
        wrong: [],
        streak: 0,
        bestStreak: 0,
        answered: false,
        xp: 0,
        chosen: null
      };

      this.renderShell();
      this.paintQuestion();
    },

    renderShell: function () {
      const s = this.state;
      const back = s.config.backHref || "#/";
      const hints = {
        "dass-das": "Ersatzprobe: Passt „dieses“ oder „welches“? Dann „das“. Passt es nicht? Dann „dass“.",
        zeiten: "Erzählungen und Berichte stehen im Präteritum, Alltag und Anleitungen im Präsens.",
        gedichte: "Reim: aabb Paarreim, abab Kreuzreim, abba umarmender Reim. Metrum: Jambus xX, Trochäus Xx.",
        mix: "Erst prüfen, dann entscheiden: Ersatzprobe bei das/dass, Signalwörter bei den Zeiten."
      };
      const hint = hints[s.config.topic] || hints.mix;

      $("#app").innerHTML =
        '<div class="container">' +
          '<div class="quiz-wrap">' +
            '<div class="quiz-bar">' +
              '<a class="qback" href="' + back + '">← Verlassen</a>' +
              '<div class="qmeta" id="quizMeta"></div>' +
            "</div>" +
            '<div class="qprogress"><i id="quizProgress" style="width:0%"></i></div>' +
            '<div id="quizStage"></div>' +
            '<p class="kbd-hint">Tipp: Mit <kbd>1</kbd>–<kbd>4</kbd> wählen, mit <kbd>Enter</kbd> weiter.</p>' +
            '<div class="quiz-note"><span>Merke</span><p>' + hint + "</p></div>" +
          "</div>" +
        "</div>";
    },

    updateMeta: function () {
      const s = this.state;
      const meta = $("#quizMeta");
      const bar = $("#quizProgress");
      if (meta) {
        meta.innerHTML = "Frage <b>" + (s.idx + 1) + "</b> / " + s.items.length +
          " &nbsp;·&nbsp; <b>" + s.correct + "</b> richtig" +
          (s.streak >= 2 ? ' &nbsp;·&nbsp; Serie <b>' + s.streak + "</b>" : "");
      }
      if (bar) bar.style.width = ((s.idx) / s.items.length * 100) + "%";
    },

    paintQuestion: function () {
      const s = this.state;
      const item = s.items[s.idx];
      const stage = $("#quizStage");
      if (!stage) return;

      s.answered = false;
      s.chosen = null;
      this.updateMeta();

      let html = '<div class="question-card">';
      if (item.hint) html += '<span class="q-hint">' + item.hint + "</span>";
      html += '<h2 class="q-text">' + item.q + "</h2>";

      if (item.rhythm) {
        html += '<button class="rhythm-btn" type="button" id="rhythmBtn">▶ Rhythmus hören</button>';
      }

      if (item.input) {
        html +=
          '<form class="answer-form" id="answerForm" autocomplete="off">' +
            '<input class="answer-input" id="answerInput" type="text" placeholder="' + escapeHtml(item.ph) +
              '" aria-label="Deine Antwort" autocomplete="off" autocapitalize="off" spellcheck="false">' +
            '<button class="btn primary" type="submit">Prüfen</button>' +
          "</form>";
      } else {
        html += '<div class="options" role="group" aria-label="Antwortmöglichkeiten">';
        item.options.forEach(function (opt, i) {
          html += '<button class="opt" type="button" data-i="' + i + '">' +
            '<span class="key">' + (i + 1) + "</span>" +
            '<span class="opt-text">' + opt.text + "</span>" +
          "</button>";
        });
        html += "</div>";
      }

      html += '<div id="feedback"></div>';
      html += "</div>";

      stage.innerHTML = html;

      if (item.rhythm) {
        const rb = $("#rhythmBtn");
        if (rb) {
          rb.addEventListener("click", function () {
            const ms = SFX.playRhythm(item.rhythm, item.bpm);
            rb.classList.add("playing");
            setTimeout(function () { rb.classList.remove("playing"); }, Math.max(600, ms));
          });
        }
      }

      if (item.input) {
        const form = $("#answerForm");
        const input = $("#answerInput");
        if (form) {
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            const val = input ? input.value : "";
            Quiz.answerInput(val);
          });
        }
      } else {
        $$(".opt", stage).forEach(function (btn) {
          btn.addEventListener("click", function () {
            Quiz.answerMC(Number(btn.getAttribute("data-i")));
          });
        });
      }

      window.scrollTo(0, 0);
    },

    answerMC: function (i) {
      const s = this.state;
      if (s.answered) return;
      const item = s.items[s.idx];
      if (!item.options || !item.options[i]) return;

      s.answered = true;
      s.chosen = i;
      const ok = item.options[i].ok;

      $$(".opt").forEach(function (btn, idx) {
        btn.disabled = true;
        if (item.options[idx].ok) btn.classList.add("correct");
        else if (idx === i) btn.classList.add("wrong");
        else btn.classList.add("dim");
      });

      this.finishAnswer(ok, item.options[i].text);
    },

    answerInput: function (raw) {
      const s = this.state;
      if (s.answered) return;
      const item = s.items[s.idx];
      if (!item.input) return;

      const val = String(raw || "").trim();
      if (!val) {
        SFX.play("wrong");
        const input = $("#answerInput");
        if (input) {
          input.focus();
          input.style.borderColor = "rgba(251,113,133,.7)";
          setTimeout(function () { input.style.borderColor = ""; }, 900);
        }
        return;
      }

      const n = normAnswer(val);
      const ok = item.a.some(function (a) { return normAnswer(a) === n; });

      s.answered = true;
      s.chosen = val;

      const input = $("#answerInput");
      const form = $("#answerForm");
      if (input) input.disabled = true;
      if (form) {
        const btn = form.querySelector("button");
        if (btn) btn.disabled = true;
      }
      if (input) input.style.borderColor = ok ? "rgba(52,211,153,.7)" : "rgba(251,113,133,.7)";

      this.finishAnswer(ok, val);
    },

    finishAnswer: function (ok, given) {
      const s = this.state;
      const item = s.items[s.idx];

      if (ok) {
        s.streak++;
        if (s.streak > s.bestStreak) s.bestStreak = s.streak;
        if (s.streak > Store.data.bestCombo) Store.data.bestCombo = s.streak;
        s.correct++;
      } else {
        s.streak = 0;
      }

      const bonus = ok ? Math.min(s.streak - 1, 5) * 2 : 0;
      const gained = ok ? 10 + bonus : 2;
      s.xp += gained;

      Store.addXp(gained);
      Store.answer(item.topic || s.config.topic, ok);

      if (!ok) {
        const correctText = item.input
          ? item.a[0]
          : (item.options.find(function (o) { return o.ok; }) || {}).text || "—";
        s.wrong.push({
          q: stripTags(item.q.replace(/<span class="blank">[\s\S]*?<\/span>/g, "_____")),
          answer: correctText,
          e: item.e
        });
      }

      updateHeader();
      checkBadges();

      const fb = $("#feedback");
      if (!fb) return;

      const isLast = s.idx + 1 >= s.items.length;

      let html = '<div class="feedback ' + (ok ? "ok" : "bad") + '">';
      html += '<div class="feedback-head"><span class="f-icon">' + (ok ? "✓" : "✕") + "</span>" +
        (ok ? "Richtig!" : "Nicht ganz.") + "</div>";

      if (!ok) {
        html += '<p class="correct-answer">Richtige Antwort: <b>' + escapeHtml(stripTags(
          item.input ? item.a[0] : (item.options.find(function (o) { return o.ok; }) || {}).text || ""
        )) + "</b></p>";
        if (item.input) {
          html += '<p>Deine Antwort: „' + escapeHtml(given) + "“</p>";
        }
      }

      html += "<p>" + item.e + "</p>";
      html += '<div class="feedback-foot">';
      html += '<span class="xp-gain">⭐ +' + gained + " XP</span>";
      if (s.streak >= 3) html += '<span class="streak-chip">Serie ' + s.streak + "er-Serie</span>";
      html += '<button class="btn primary small" type="button" id="nextBtn">' +
        (isLast ? "Ergebnis ansehen" : "Weiter") + ' <span class="arrow">→</span></button>';
      html += "</div></div>";

      fb.innerHTML = html;

      const nextBtn = $("#nextBtn");
      if (nextBtn) nextBtn.addEventListener("click", function () { Quiz.next(); });

      if (ok) {
        SFX.play("correct");
        if (s.streak === 5) {
          setTimeout(function () { SFX.play("level"); }, 280);
          toast("5×", "5er-Serie! Weiter so.", { gold: true });
        }
      } else {
        SFX.play("wrong");
      }

      this.updateMeta();
    },

    next: function () {
      const s = this.state;
      if (!s.answered) return;
      SFX.play("click");

      if (s.idx + 1 >= s.items.length) {
        this.finish();
      } else {
        s.idx++;
        this.paintQuestion();
      }
    },

    finish: function () {
      const s = this.state;
      this.active = false;

      const total = s.items.length;
      const percent = Math.round((s.correct / total) * 100);
      const perfect = percent === 100;

      Store.data.quizzes = (Store.data.quizzes || 0) + 1;
      if (perfect) Store.data.perfectRuns = (Store.data.perfectRuns || 0) + 1;
      if (s.xp > Store.data.bestQuiz) Store.data.bestQuiz = s.xp;
      if (s.bestStreak > Store.data.bestCombo) Store.data.bestCombo = s.bestStreak;

      if (s.config.bonus) {
        Store.addXp(s.config.bonus);
        s.xp += s.config.bonus;
      }

      Store.save();
      checkBadges();
      updateHeader();

      let headline = "Guter Lauf!";
      let sub = "Schau dir unten die Erklärungen an – dort steckt der größte Lerneffekt.";
      if (percent === 100) {
        headline = "Perfekt!";
        sub = "Alles richtig. Du beherrschst diese Runde komplett.";
      } else if (percent >= 80) {
        headline = "Stark!";
        sub = "Das sitzt schon richtig gut. Die letzten Lücken schließt du auch noch.";
      } else if (percent >= 60) {
        headline = "Solide Basis!";
        sub = "Du bist auf dem richtigen Weg. Lies die Erklärungen zu den Fehlern – dann klappt es beim nächsten Mal.";
      } else if (percent < 40) {
        headline = "Kopf hoch!";
        sub = "Jede falsche Antwort ist ein Lernmoment. Schau dir die Regeln nochmal an und starte eine neue Runde.";
      }

      const back = s.config.backHref || "#/";
      const topicHref = s.config.topicHref || back;

      const wrongHtml = s.wrong.length
        ? '<div class="review"><h3>Das kannst du dir nochmal ansehen</h3>' +
            s.wrong.map(function (w) {
              return '<div class="review-item">' +
                '<div class="ri-q">' + escapeHtml(w.q) + "</div>" +
                '<div class="ri-a">Richtig: ' + escapeHtml(w.answer) + "</div>" +
                '<div class="ri-e">' + escapeHtml(w.e) + "</div>" +
              "</div>";
            }).join("") +
          "</div>"
        : "";

      $("#app").innerHTML =
        '<div class="container">' +
          '<div class="quiz-wrap">' +
            '<div class="result-card">' +
              '<div class="result-score"><b>' + percent + "%</b><span>geprüft</span></div>" +
              "<h2>" + headline + "</h2>" +
              '<p class="result-sub">' + sub + "</p>" +
              '<div class="result-stats">' +
                '<div class="result-stat"><b>' + s.correct + " / " + total + "</b><span>richtig</span></div>" +
                '<div class="result-stat"><b>+' + s.xp + "</b><span>XP</span></div>" +
                '<div class="result-stat"><b>' + (s.bestStreak || 0) + "</b><span>beste Serie</span></div>" +
              "</div>" +
              '<div class="result-actions">' +
                '<button class="btn primary" type="button" id="retryQuiz">Nochmal üben</button>' +
                '<a class="btn ghost" href="' + topicHref + '">Zum Thema</a>' +
                '<a class="btn ghost" href="#/">Zur Startseite</a>' +
              "</div>" +
              wrongHtml +
            "</div>" +
          "</div>" +
        "</div>";

      const retry = $("#retryQuiz");
      if (retry) {
        retry.addEventListener("click", function () {
          Quiz.start(s.config);
        });
      }

      if (s.config.bonus) {
        setTimeout(function () { toast("XP", "Tagesbonus: +" + s.config.bonus + " XP"); }, 500);
      }

      if (percent >= 80) {
        launchConfetti(percent === 100 ? 3400 : 2200);
        SFX.play("finish");
      } else {
        SFX.play("coin");
      }

      window.scrollTo(0, 0);
    }
  };

  /* ---------------- Tages-Challenge ---------------- */

  function dailyConfig() {
    const items = buildDassItems().concat(allZeitenItems()).concat(allGedichteItems());
    return {
      title: "Tages-Challenge",
      sub: "8 gemischte Aufgaben aus allen Bereichen",
      topic: "mix",
      topicHref: "#/",
      backHref: "#/",
      items: items,
      count: 8,
      bonus: 10
    };
  }

  /* ---------------- Views ---------------- */

  function progressBar(topic) {
    const t = Store.data.topics[topic] || { c: 0, t: 0 };
    return pct(t.c, t.t);
  }

  const LEARN_VIDEOS = [
    {
      id: "dass-dass",
      ready: false,
      no: "01",
      title: "Das oder dass?",
      kicker: "Rechtschreibung",
      desc: "Die Ersatzprobe in 102 Sekunden.",
      duration: "1:42",
      topic: "dass-das",
      topicHref: "#/dass-das",
      tone: "blue",
      poster: "assets/videos/dass-dass.jpg",
      src: "assets/videos/dass-dass.mp4",
      long: "Zwei Wörter, ein Buchstabe Unterschied: Der Film zeigt die Ersatzprobe mit „dieses“ und „welches“, zwei Beispielsätze und den häufigsten Fehler.",
      tags: ["Ersatzprobe", "Komma", "22 Übungssätze"]
    },
    {
      id: "zeiten",
      ready: false,
      no: "02",
      title: "Präsens oder Präteritum?",
      kicker: "Grammatik",
      desc: "Zeitformen, Signalwörter, Textsorten.",
      duration: "1:54",
      topic: "zeiten",
      topicHref: "#/zeiten",
      tone: "lime",
      poster: "assets/videos/zeiten.jpg",
      src: "assets/videos/zeiten.mp4",
      long: "Wann erzählst du im Präteritum, wann bleibst du im Präsens? Mit Signalwörtern, Bildungsregeln und einem kurzen Test am Ende.",
      tags: ["Gegenwart", "Erzählzeit", "6 Trainings-Sets"]
    },
    {
      id: "gedichte",
      ready: false,
      no: "03",
      title: "Reim & Metrum",
      kicker: "Lyrik",
      desc: "Gedichte lesen wie Musik.",
      duration: "1:55",
      topic: "gedichte",
      topicHref: "#/gedichte",
      tone: "coral",
      poster: "assets/videos/gedichte.jpg",
      src: "assets/videos/gedichte.mp4",
      long: "Reimschemata, Jambus und Trochäus – erklärt am Erlkönig. Dazu die wichtigsten Stilmittel und ein Mini-Quiz.",
      tags: ["aabb · abab", "Jambus", "Stilmittel"]
    }
  ];

  function videoTileHTML(v) {
    const thumb = v.ready
      ? '<span class="vt-thumb">' +
          '<img src="' + v.poster + '" alt="" loading="lazy">' +
          '<span class="vt-play" aria-hidden="true">▶</span>' +
          '<span class="vt-time">' + v.duration + "</span>" +
        "</span>"
      : '<span class="vt-thumb vt-poster tone-' + v.tone + '">' +
          '<span class="vt-poster-no">' + v.no + "</span>" +
          '<span class="vt-poster-label">Lernvideo · Premiere folgt</span>' +
        "</span>";

    return (
      '<a class="video-tile tone-' + v.tone + '" href="#/videos/' + v.id + '">' +
        thumb +
        '<span class="vt-body">' +
          '<span class="vt-kicker">Folge ' + v.no + " · " + v.kicker + "</span>" +
          '<span class="vt-title">' + v.title + "</span>" +
          '<span class="vt-desc">' + v.desc + "</span>" +
        "</span>" +
      "</a>"
    );
  }

  function viewHome() {
    const d = Store.data;
    const lvl = Store.level();
    const dass = progressBar("dass-das");
    const zeiten = progressBar("zeiten");
    const gedichte = progressBar("gedichte");
    const ki = progressBar("ki");

    return (
      '<div class="container">' +
        '<section class="hero">' +
          '<div class="hero-copy">' +
            '<span class="badge"><span class="dot"></span> Kostenlos · ohne Anmeldung · offline</span>' +
            '<h1>Deutsch lernen,<br><span class="grad">das sitzt.</span></h1>' +
            '<p class="lead">Dein Training für <b>das/dass</b>, <b>Präsens &amp; Präteritum</b> und <b>Gedichte</b> – mit Sound, Sofort-Feedback und einer eigenen KI. Alles läuft direkt in deinem Browser.</p>' +
            '<div class="hero-actions">' +
              '<a class="btn primary" href="#/dass-das">Jetzt üben <span class="arrow">→</span></a>' +
              '<a class="btn ghost" href="#/ki">KI-Tutor fragen</a>' +
            "</div>" +
            '<div class="hero-stats">' +
              "<div><b>" + lvl.level + "</b><span>Level</span></div>" +
              "<div><b>" + d.xp + "</b><span>XP gesammelt</span></div>" +
              "<div><b>" + Store.effectiveStreak() + "</b><span>" + (Store.effectiveStreak() === 1 ? "Tag in Folge" : "Tage in Folge") + "</span></div>" +
            "</div>" +
          "</div>" +

          '<div class="hero-visual">' +
            '<div class="demo-card" id="demoQuiz">' +
              '<div class="demo-top"><span class="chip">Schnelltest</span><span class="dots"><i></i><i></i><i></i></span></div>' +
              '<div class="demo-q">Ich glaube, <span class="blank"></span> du das schaffst.</div>' +
              '<div class="demo-hint">Wähle die richtige Schreibweise.</div>' +
              '<div class="demo-options">' +
                '<button class="demo-opt" type="button" data-answer="das">das <span class="key">1</span></button>' +
                '<button class="demo-opt" type="button" data-answer="dass">dass <span class="key">2</span></button>' +
              "</div>" +
              '<div id="demoFeedback" class="demo-feedback" hidden></div>' +
            "</div>" +
            '<div class="float-chip c1">+10 XP</div>' +
            '<div class="float-chip c2"><span class="dot-coral"></span> Serie ' + Store.effectiveStreak() + "</div>" +
            '<div class="float-chip c3">Lumi hilft</div>' +
          "</div>" +
        "</section>" +

        '<div class="marquee" aria-hidden="true">' +
          '<div class="marquee-track">' +
            "<span>das/dass</span><i></i><span>Präsens</span><i></i><span>Präteritum</span><i></i><span>Reimschema</span><i></i><span>Metrum</span><i></i><span>Stilmittel</span><i></i><span>Konjugation</span><i></i>" +
            "<span>das/dass</span><i></i><span>Präsens</span><i></i><span>Präteritum</span><i></i><span>Reimschema</span><i></i><span>Metrum</span><i></i><span>Stilmittel</span><i></i><span>Konjugation</span><i></i>" +
          "</div>" +
        "</div>" +

        '<section class="section">' +
          '<div class="section-head">' +
            "<div><span class=\"eyebrow\">01 · Inhalt</span><h2>Deine Lernbereiche</h2>" +
            "<p>Vier Baustellen, ein Ziel: Deutsch, das sitzt. Starte einfach da, wo du gerade Lust hast.</p></div>" +
            '<a class="link" href="#/fortschritt">Fortschritt ansehen →</a>' +
          "</div>" +

          '<div class="topic-grid">' +
            '<a class="topic-card ki wide" href="#/ki">' +
              '<span class="topic-icon tone-lime"><b>01</b></span>' +
              '<div class="topic-body"><h3>Lumi – deine eigene KI</h3>' +
              "<p>Erklärt Grammatik, korrigiert deine Sätze und stellt dir Aufgaben. Läuft komplett lokal – ohne API, ohne Kosten.</p></div>" +
              '<div class="topic-meta"><span>Kein Server · deine Texte bleiben bei dir</span>' +
              '<div class="topic-progress"><div class="bar"><i style="width:' + ki + '%"></i></div></div><span>' + ki + "%</span></div>" +
              '<span class="card-arrow">↗</span>' +
            "</a>" +

            '<a class="topic-card challenge" href="#/tag">' +
              '<span class="topic-icon tone-ink"><b>02</b></span>' +
              '<div class="topic-body"><h3>Tages-Challenge</h3>' +
              "<p>8 gemischte Aufgaben. Einmal durchziehen und du hast für heute genug getan.</p></div>" +
              '<div class="topic-meta"><span>+10 XP Bonus</span><span class="card-arrow">→</span></div>' +
            "</a>" +

            '<a class="topic-card" href="#/gedichte">' +
              '<span class="topic-icon tone-coral"><b>03</b></span>' +
              '<div class="topic-body"><h3>Gedichte</h3>' +
              "<p>Reime, Metrum, Stilmittel und Lückentexte zu Goethe, Rilke und Co.</p></div>" +
              '<div class="topic-meta"><div class="topic-progress"><div class="bar"><i style="width:' + gedichte + '%"></i></div></div><span>' + gedichte + "%</span></div>" +
              '<span class="card-arrow">→</span>' +
            "</a>" +

            '<a class="topic-card" href="#/dass-das">' +
              '<span class="topic-icon tone-blue"><b>04</b></span>' +
              '<div class="topic-body"><h3>Das oder dass?</h3>' +
              "<p>Die Ersatzprobe, die fast immer funktioniert – plus 22 Sätze zum Üben.</p></div>" +
              '<div class="topic-meta"><div class="topic-progress"><div class="bar"><i style="width:' + dass + '%"></i></div></div><span>' + dass + "%</span></div>" +
              '<span class="card-arrow">→</span>' +
            "</a>" +

            '<a class="topic-card" href="#/zeiten">' +
              '<span class="topic-icon tone-lime"><b>05</b></span>' +
              '<div class="topic-body"><h3>Präsens &amp; Präteritum</h3>' +
              "<p>Verben konjugieren, Zeitformen erkennen und Sätze umformen.</p></div>" +
              '<div class="topic-meta"><div class="topic-progress"><div class="bar"><i style="width:' + zeiten + '%"></i></div></div><span>' + zeiten + "%</span></div>" +
              '<span class="card-arrow">→</span>' +
            "</a>" +
          "</div>" +

          '<div class="features">' +
            '<div class="feature"><span>01</span><div><b>Sofort-Feedback</b><small>Jede Antwort kommt mit Erklärung – nicht nur „falsch“.</small></div></div>' +
            '<div class="feature"><span>02</span><div><b>Sound &amp; Effekte</b><small>Klicks, Fanfaren und Rhythmus-Taps, live im Browser erzeugt.</small></div></div>' +
            '<div class="feature"><span>03</span><div><b>Fortschritt gespeichert</b><small>XP, Serie und Badges bleiben auf deinem Gerät.</small></div></div>' +
            '<div class="feature"><span>04</span><div><b>Für immer 0 €</b><small>Keine Anmeldung, keine Werbung, keine versteckten Kosten.</small></div></div>' +
          "</div>" +
        "</section>" +

        '<section class="section video-section">' +
          '<div class="section-head">' +
            "<div><span class=\"eyebrow\">04 · Lernvideos</span><h2>In 90 Sekunden weiter.</h2>" +
            "<p>Drei kurze Folgen mit echter Stimme: ansehen, verstehen, direkt danach üben. Insgesamt über fünf Minuten Deutschunterricht.</p></div>" +
            '<a class="link" href="#/videos">Alle Videos →</a>' +
          "</div>" +
          '<div class="video-grid">' + LEARN_VIDEOS.map(videoTileHTML).join("") + "</div>" +
        "</section>" +
      "</div>"
    );
  }

  function setCard(href, title, desc, count) {
    return (
      '<a class="set-card" href="' + href + '">' +
        '<div class="set-top"><span class="set-label">Übung</span>' +
        '<span class="set-count">' + count + "</span></div>" +
        "<h3>" + title + "</h3>" +
        "<p>" + desc + "</p>" +
        '<span class="set-go">Starten <span>→</span></span>' +
      "</a>"
    );
  }

  function viewDass() {
    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">04 · Rechtschreibung</span>' +
          "<h1>Das oder <span class=\"grad\">dass?</span></h1>" +
          "<p>Eine Regel, zwei Buchstaben, unzählige Unsicherheiten. Mit der Ersatzprobe löst du fast jeden Fall – und der Rest wird zur Routine.</p>" +
        "</div>" +

        '<div class="rule-grid">' +
          '<div class="rule-card">' +
            '<span class="rule-tag">das</span>' +
            "<h3>Artikel oder Pronomen</h3>" +
            "<p>„das“ begleitet ein Nomen oder ersetzt es. Du kannst es durch <b>dieses, welches</b> oder <b>jenes</b> ersetzen.</p>" +
            '<div class="mini">Das Buch → <b>Dieses</b> Buch ✓</div>' +
          "</div>" +
          '<div class="rule-card">' +
            '<span class="rule-tag cyan">dass</span>' +
            "<h3>Konjunktion</h3>" +
            "<p>„dass“ leitet einen Nebensatz ein. Es ist kein Artikel und lässt sich nicht durch „dieses“ ersetzen.</p>" +
            '<div class="mini">Ich hoffe, <b>dass</b> du kommst. ✓</div>' +
          "</div>" +
          '<div class="rule-card">' +
            '<span class="rule-tag">Test</span>' +
            "<h3>Die Ersatzprobe</h3>" +
            "<p>Setze „dieses“ oder „welches“ ein. Klingt der Satz sinnvoll? Dann schreibst du „das“. Wenn nicht: „dass“.</p>" +
            '<div class="mini">…, <b>welches</b> dort liegt → das ✓</div>' +
          "</div>" +
        "</div>" +

        '<div class="trick-card">' +
          '<span class="trick-icon">!</span>' +
          "<div><h3>Der 3-Sekunden-Trick</h3>" +
          "<p>Ersetze im Kopf: <code>das → dieses</code>. Geht das? → <b>das</b>. Geht es nicht? → <b>dass</b>. Und: Vor „dass“ steht fast immer ein Komma, weil es einen Nebensatz einleitet.</p></div>" +
        "</div>" +

        '<div class="section-head" style="margin-bottom:18px"><div><span class="eyebrow">Üben</span><h2>Wähle deine Runde</h2></div></div>' +
        '<div class="set-grid">' +
          setCard("#/ueben/dass-das/runde", "Zufallsrunde", "10 der 22 Sätze, jedes Mal neu gemischt. Perfekt für den Einstieg.", "10 Aufgaben") +
          setCard("#/ueben/dass-das/alle", "Alle Sätze", "Der komplette Satzpool – inklusive kniffliger Fälle am Satzanfang.", "22 Aufgaben") +
          setCard("#/ki", "Lumi fragen", "Unsicher bei einem Satz? Schreib „prüfe: …“ und Lumi schaut drüber.", "KI-Check") +
        "</div>" +
      "</div>"
    );
  }

  function viewZeiten() {
    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">05 · Grammatik</span>' +
          "<h1>Präsens oder <span class=\"grad\">Präteritum?</span></h1>" +
          "<p>Die Gegenwart für alles, was jetzt passiert – die einfache Vergangenheit für Erzählungen und Berichte. Hier lernst du beide Formen und wann du sie brauchst.</p>" +
        "</div>" +

        '<div class="rule-grid">' +
          '<div class="rule-card">' +
            '<span class="rule-tag cyan">Präsens</span>' +
            "<h3>Die Gegenwart</h3>" +
            "<p>Drückt aus, was gerade, regelmäßig oder allgemein gilt – und oft auch die Zukunft.</p>" +
            '<div class="mini">ich gehe · du gehst · er geht</div>' +
          "</div>" +
          '<div class="rule-card">' +
            '<span class="rule-tag">Präteritum</span>' +
            "<h3>Die Erzählzeit</h3>" +
            "<p>Die einfache Vergangenheit. Typisch für Märchen, Romane und schriftliche Berichte.</p>" +
            '<div class="mini">ich ging · du gingst · er ging</div>' +
          "</div>" +
          '<div class="rule-card">' +
            '<span class="rule-tag">Bildung</span>' +
            "<h3>Regelmäßig &amp; stark</h3>" +
            "<p>Regelmäßig: Stamm + -te (machen → machte). Stark: eigene Form (gehen → ging).</p>" +
            '<div class="mini">sein → war · haben → hatte</div>' +
          "</div>" +
        "</div>" +

        '<div class="trick-card">' +
          '<span class="trick-icon">i</span>' +
          "<div><h3>Merkregel für die Schule</h3>" +
          "<p><b>Märchen, Erzählung, Bericht</b> → Präteritum. <b>Alltag, Brief, Anleitung</b> → Präsens. Signalwörter wie <code>gestern</code>, <code>damals</code> und <code>früher</code> deuten auf die Vergangenheit, <code>gerade</code> und <code>jeden Tag</code> auf die Gegenwart.</p></div>" +
        "</div>" +

        '<div class="section-head" style="margin-bottom:18px"><div><span class="eyebrow">Üben</span><h2>Deine Trainings-Sets</h2></div></div>' +
        '<div class="set-grid">' +
          setCard("#/ueben/zeiten/praesens", "Präsens konjugieren", "Regelmäßige und unregelmäßige Verben richtig bilden.", "10 Aufgaben") +
          setCard("#/ueben/zeiten/praeteritum", "Präteritum konjugieren", "Gehen, sein, schreiben & Co. in der Vergangenheit.", "10 Aufgaben") +
          setCard("#/ueben/zeiten/erkennen", "Zeitform erkennen", "Präsens oder Präteritum? Trainiere dein Auge.", "8 Aufgaben") +
          setCard("#/ueben/zeiten/umformen", "Sätze umformen", "Bringe ganze Sätze ins Präteritum – inklusive Fallen.", "6 Aufgaben") +
          setCard("#/ueben/zeiten/signal", "Signalwörter", "Gestern, damals, gerade: Woran erkennst du die Zeit?", "6 Aufgaben") +
          setCard("#/ueben/zeiten/mix", "Zeiten-Mix", "Alles gemischt – der echte Test.", "12 Aufgaben") +
        "</div>" +
      "</div>"
    );
  }

  function poemAccordion(poem, idx) {
    return (
      '<details class="poem-card">' +
        "<summary>" +
          '<span class="poem-icon">„</span>' +
          '<span class="poem-title"><b>' + poem.title + "</b><span>" + poem.author + " · " + poem.year + "</span></span>" +
          '<span class="chev">▼</span>' +
        "</summary>" +
        '<div class="poem-body">' +
          '<div class="poem-verse">' + poem.lines + "</div>" +
          '<ul class="poem-facts">' + poem.facts.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
          '<div class="poem-actions">' +
            '<button class="speak-btn" type="button" data-poem="' + idx + '">Vorlesen</button>' +
            '<a class="speak-btn" href="#/ueben/gedichte/mix">Dazu üben</a>' +
          "</div>" +
        "</div>" +
      "</details>"
    );
  }

  function viewGedichte() {
    const poems = DATA.gedichte.poems;
    const idx = dayOfYear() % poems.length;
    const today = poems[idx];

    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">03 · Lyrik</span>' +
          "<h1>Gedichte <span class=\"grad\">verstehen</span> &amp; üben</h1>" +
          "<p>Reimschema, Metrum, Stilmittel – und echte Klassiker zum Hören und Lückenfühlen. Keine Angst vor Lyrik: Sie funktioniert nach erstaunlich klaren Regeln.</p>" +
        "</div>" +

        '<section class="poem-gen" id="poemGen" aria-labelledby="pgTitle">' +
          '<div class="pg-intro">' +
            '<span class="eyebrow">04 · Lyrik-Werkstatt</span>' +
            '<h2 id="pgTitle">Lass dir ein Gedicht <span class="grad">generieren.</span></h2>' +
            "<p>Wähle ein Thema, einen Reim und die Länge. Meine lokale Lyrik-KI baut daraus Strophen aus Bildern und Reimpaaren – ohne Server, ohne Kosten.</p>" +
            '<span class="pg-badge"><span class="dot"></span> Lokale KI · direkt im Browser</span>' +
          "</div>" +

          '<div class="pg-grid">' +
            '<div class="pg-controls">' +
              '<div class="pg-group"><span class="pg-label">Thema</span><div class="pg-chips" id="pgThemes">' +
                '<button class="pg-chip active" type="button" data-theme="natur" aria-pressed="true">Natur</button>' +
                '<button class="pg-chip" type="button" data-theme="liebe" aria-pressed="false">Liebe</button>' +
                '<button class="pg-chip" type="button" data-theme="nacht" aria-pressed="false">Nacht</button>' +
                '<button class="pg-chip" type="button" data-theme="stadt" aria-pressed="false">Stadt</button>' +
                '<button class="pg-chip" type="button" data-theme="zeit" aria-pressed="false">Zeit</button>' +
                '<button class="pg-chip" type="button" data-theme="mut" aria-pressed="false">Mut</button>' +
              "</div></div>" +
              '<div class="pg-group"><span class="pg-label">Reimschema</span><div class="pg-chips" id="pgSchemes">' +
                '<button class="pg-chip active" type="button" data-scheme="aabb" aria-pressed="true">Paarreim</button>' +
                '<button class="pg-chip" type="button" data-scheme="abab" aria-pressed="false">Kreuzreim</button>' +
                '<button class="pg-chip" type="button" data-scheme="abba" aria-pressed="false">Umarmend</button>' +
              "</div></div>" +
              '<div class="pg-group"><span class="pg-label">Länge</span><div class="pg-chips" id="pgStanzas">' +
                '<button class="pg-chip active" type="button" data-stanzas="2" aria-pressed="true">2 Strophen</button>' +
                '<button class="pg-chip" type="button" data-stanzas="3" aria-pressed="false">3 Strophen</button>' +
              "</div></div>" +
              '<button class="btn primary pg-generate" type="button" id="pgGenerate">Gedicht generieren <span class="arrow">→</span></button>' +
              '<p class="pg-hint">Tipp: Jedes Thema hat eigene Motive und Reimpaare. Ein Klick erzeugt eine neue Variante.</p>' +
            "</div>" +

            '<div class="pg-stage">' +
              '<div class="pg-output" id="pgOutput" aria-live="polite">' +
                '<div class="pg-placeholder">Wähle ein Thema und lass dich überraschen.</div>' +
              "</div>" +
              '<div class="pg-actions">' +
                '<button class="btn ghost small" type="button" id="pgSpeak">Vorlesen</button>' +
                '<button class="btn ghost small" type="button" id="pgCopy">Kopieren</button>' +
                '<span class="pg-credit">PoemGen · lokal</span>' +
              "</div>" +
            "</div>" +
          "</div>" +
        "</section>" +

        '<div class="poem-of-day">' +
          '<div class="pod-text">' + today.lines + "</div>" +
          '<div class="pod-side">' +
            '<span class="badge" style="align-self:flex-start"><span class="dot"></span> Gedicht des Tages</span>' +
            "<h3>" + today.title + "</h3>" +
            '<span class="pod-meta">' + today.author + " · " + today.year + " · " + today.epoch + "</span>" +
            '<div class="pod-facts">' + today.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div>" +
            '<div class="poem-actions" style="margin-top:6px">' +
              '<button class="speak-btn" type="button" data-poem="' + idx + '">Vorlesen</button>' +
            "</div>" +
          "</div>" +
        "</div>" +

        '<div class="section-head" style="margin-bottom:18px"><div><span class="eyebrow">Üben</span><h2>Deine Lyrik-Sets</h2></div></div>' +
        '<div class="set-grid">' +
          setCard("#/ueben/gedichte/reim", "Reim &amp; Reimschema", "Paarreim, Kreuzreim, umarmender Reim und der Schweifreim.", "8 Aufgaben") +
          setCard("#/ueben/gedichte/metrum", "Metrum &amp; Rhythmus", "Jambus, Trochäus, Daktylus – mit Rhythmus-Player.", "8 Aufgaben") +
          setCard("#/ueben/gedichte/stilmittel", "Stilmittel erkennen", "Metapher, Personifikation, Hyperbel und Alliteration.", "8 Aufgaben") +
          setCard("#/ueben/gedichte/luecke", "Gedicht-Lückentext", "Ergänze berühmte Verse von Goethe, Rilke und Heine.", "8 Aufgaben") +
          setCard("#/ueben/gedichte/wissen", "Lyrik-Wissen", "Vers, Strophe, Sonett, Epochen und das lyrische Ich.", "8 Aufgaben") +
          setCard("#/ueben/gedichte/mix", "Gedichte-Mix", "Alles gemischt – wie in der Klassenarbeit.", "12 Aufgaben") +
        "</div>" +

        '<div class="section-head" style="margin-top:40px;margin-bottom:18px"><div><span class="eyebrow">Nachschlagen</span><h2>Gedichte &amp; ihre Merkmale</h2><p>Klapp die Karten auf – mit Analyse, Fakten und Vorlesefunktion.</p></div></div>' +
        '<div class="poem-list">' + poems.map(poemAccordion).join("") + "</div>" +

        '<div class="features" style="margin-top:34px">' +
          '<div class="feature"><span>01</span><div><b>Reim</b><small>Gleiche Endlaute markierst du mit Buchstaben: a, b, c.</small></div></div>' +
          '<div class="feature"><span>02</span><div><b>Metrum</b><small>Betont (X) und unbetont (x) wechseln sich ab.</small></div></div>' +
          '<div class="feature"><span>03</span><div><b>Stilmittel</b><small>Bilder, Übertreibungen und Wiederholungen erkennen.</small></div></div>' +
          '<div class="feature"><span>04</span><div><b>Deutung</b><small>Frage nach Stimmung, Thema und Absicht des Textes.</small></div></div>' +
        "</div>" +
      "</div>"
    );
  }

  function viewKi() {
    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">01 · Deine eigene KI</span>' +
          '<h1>Lumi, deine <span class="grad">Deutsch-KI</span></h1>' +
          "<p>Lumi erklärt Grammatik, prüft deine Sätze und stellt dir Aufgaben. Sie läuft komplett in deinem Browser – ohne Server, ohne API, ohne Kosten.</p>" +
        "</div>" +

        '<div class="ki-layout">' +
          '<section class="chat-card" aria-label="Chat mit Lumi">' +
            '<header class="chat-head">' +
              '<div class="chat-avatar" aria-hidden="true">L</div>' +
              '<div class="chat-id"><b>Lumi</b><span class="chat-status"><i></i> lokal · offline · immer da</span></div>' +
              '<button class="icon-btn" id="chatReset" type="button" title="Chat leeren" aria-label="Chat leeren">↺</button>' +
            "</header>" +
            '<div class="chat-log" id="chatLog" aria-live="polite"></div>' +
            '<div class="chips" id="chatChips">' +
              '<button class="chip-btn" type="button" data-prompt="Erkläre das/dass">das/dass</button>' +
              '<button class="chip-btn" type="button" data-prompt="Präsens oder Präteritum?">Zeiten</button>' +
              '<button class="chip-btn" type="button" data-prompt="Was ist ein Jambus?">Metrum</button>' +
              '<button class="chip-btn" type="button" data-prompt="Gib mir eine Aufgabe">Aufgabe</button>' +
              '<button class="chip-btn" type="button" data-prompt="Prüfe: Ich hoffe das du kommst">Text prüfen</button>' +
              '<button class="chip-btn" type="button" data-prompt="Erzähl einen Witz">Witz</button>' +
            "</div>" +
            '<form class="chat-form" id="chatForm">' +
              '<input id="chatInput" type="text" autocomplete="off" placeholder="Frag mich etwas oder schreib: prüfe: …" aria-label="Nachricht an Lumi">' +
              '<button class="send-btn" type="submit" aria-label="Nachricht senden">→</button>' +
            "</form>" +
          "</section>" +

          '<aside class="ki-side">' +
            '<div class="side-card">' +
              "<h3>Was Lumi kann</h3>" +
              '<ul class="check-list">' +
                "<li>das/dass erklären und in deinem Text finden</li>" +
                "<li>Präsens &amp; Präteritum üben</li>" +
                "<li>Reim, Metrum und Stilmittel erklären</li>" +
                "<li>Sätze auf Kommas und Großschreibung prüfen</li>" +
                "<li>dir jederzeit neue Aufgaben stellen</li>" +
              "</ul>" +
            "</div>" +
            '<div class="side-card">' +
              "<h3>So fragst du</h3>" +
              '<ul class="check-list">' +
                '<li>„prüfe: Ich hoffe das du kommst“</li>' +
                '<li>„Erkläre Präsens und Präteritum“</li>' +
                '<li>„Gib mir eine schwere Aufgabe“</li>' +
                '<li>„Was ist eine Metapher?“</li>' +
              "</ul>" +
            "</div>" +
            '<div class="side-note"><b>100 % lokal:</b> Deine Nachrichten verlassen nie deinen Browser. Keine API, keine Anmeldung, keine Kosten – deshalb kann Lumi auch keine Fragen zu anderen Themen beantworten.</div>' +
          "</aside>" +
        "</div>" +
      "</div>"
    );
  }

  function viewProgress() {
    const d = Store.data;
    const lvl = Store.level();
    const accuracy = d.answered ? Math.round((d.correct / d.answered) * 100) : 0;

    const topicRows = [
      { key: "dass-das", label: "Das/Dass", code: "RS" },
      { key: "zeiten", label: "Zeitformen", code: "GR" },
      { key: "gedichte", label: "Gedichte", code: "LY" },
      { key: "ki", label: "KI-Tutor", code: "KI" }
    ].map(function (t) {
      const st = d.topics[t.key] || { c: 0, t: 0 };
      const p = pct(st.c, st.t);
      return '<div class="tp-row">' +
        '<span class="tp-name"><span class="set-label">' + t.code + "</span> " + t.label + "</span>" +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<span class="tp-val">' + p + "% · " + st.c + "/" + st.t + "</span>" +
      "</div>";
    }).join("");

    const badgeHtml = BADGES.map(function (b) {
      const unlocked = d.badges.indexOf(b.id) !== -1;
      return '<div class="badge-card ' + (unlocked ? "unlocked" : "locked") + '">' +
        '<span class="badge-ico">' + (unlocked ? b.mark : "—") + "</span>" +
        "<b>" + b.name + "</b>" +
        "<small>" + b.desc + "</small>" +
      "</div>";
    }).join("");

    const weekLabels = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
    let weekHtml = "";
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 86400000);
      const key = dayKey(dt);
      const active = d.days.indexOf(key) !== -1;
      weekHtml += '<div class="week-day ' + (active ? "active " : "") + (i === 0 ? "today" : "") + '">' +
        "<span>" + weekLabels[dt.getDay()] + "</span><i></i></div>";
    }

    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">Bilanz · dein Heft</span>' +
          "<h1>Deine <span class=\"grad\">Bilanz</span></h1>" +
          "<p>Alles wird lokal auf deinem Gerät gespeichert. Kein Konto, kein Tracking – nur du und deine Zahlen.</p>" +
        "</div>" +

        '<div class="progress-hero">' +
          '<div class="level-block">' +
            '<span class="level-kicker">Level</span>' +
            '<span class="level-num">' + lvl.level + "</span>" +
            '<span class="level-sub">' + d.xp + " XP</span>" +
          "</div>" +
          "<div>" +
            "<h2>Level " + lvl.level + " · " + d.xp + " XP</h2>" +
            "<p>Du bist " + lvl.into + " XP vor Level " + (lvl.level + 1) + ". Jede richtige Antwort bringt dich näher.</p>" +
            '<div class="lvl-next"><span>' + lvl.into + " XP</span><span>100 XP</span></div>" +
            '<div class="bar"><i style="width:' + lvl.pct + '%"></i></div>' +
          "</div>" +
        "</div>" +

        '<div class="stats-grid">' +
          '<div class="stat-box"><span class="sb-label">XP</span><b>' + d.xp + '</b><span class="unit">gesammelt</span></div>' +
          '<div class="stat-box"><span class="sb-label">Aufgaben</span><b>' + d.answered + '</b><span class="unit">gelöst</span></div>' +
          '<div class="stat-box"><span class="sb-label">Genauigkeit</span><b>' + accuracy + '%</b><span class="unit">richtig</span></div>' +
          '<div class="stat-box"><span class="sb-label">Serie</span><b>' + Store.effectiveStreak() + '</b><span class="unit">' + (Store.effectiveStreak() === 1 ? "Tag" : "Tage") + '</span></div>' +
        "</div>" +

        '<div class="section-head" style="margin-bottom:14px"><div><h2 style="font-size:1.2rem">Bereiche</h2></div></div>' +
        '<div class="topic-progress-list">' + topicRows + "</div>" +

        '<div class="section-head" style="margin-bottom:14px"><div><h2 style="font-size:1.2rem">Badges</h2><p>' + d.badges.length + " von " + BADGES.length + " freigeschaltet.</p></div></div>" +
        '<div class="badge-grid">' + badgeHtml + "</div>" +

        '<div class="section-head" style="margin-bottom:14px"><div><h2 style="font-size:1.2rem">Letzte 7 Tage</h2><p>Jeden Tag ein bisschen – das ist der ganze Trick.</p></div></div>' +
        '<div class="week-row">' + weekHtml + "</div>" +

        '<div class="danger-zone">' +
          "<p>Alles zurücksetzen? Dein Fortschritt, deine Badges und deine Serie werden gelöscht.</p>" +
          '<button class="btn ghost small" type="button" id="resetProgress">Fortschritt löschen</button>' +
        "</div>" +
      "</div>"
    );
  }

  /* ---------------- Chat ---------------- */

  const CHAT_GREETING = [
    "**Hallo!** Ich bin Lumi, deine lokale Deutsch-KI.",
    "",
    "Ich kann dir helfen bei:",
    "• **das/dass** – Regel, Ersatzprobe, Textcheck",
    "• **Präsens & Präteritum** – konjugieren und üben",
    "• **Gedichten** – Reim, Metrum, Stilmittel",
    "• **Texten** – schreib **prüfe: …** und ich schaue drüber",
    "",
    "Womit fangen wir an?"
  ].join("\n");

  let chatMessages = null;
  let chatBusy = false;

  function formatMessage(text) {
    const safe = escapeHtml(text);
    const lines = safe.split("\n");
    let html = "";
    let inList = false;

    lines.forEach(function (line) {
      const bullet = /^•\s/.test(line);
      let content = line
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(?!\*)(.+?)\*/g, "<em>$1</em>")
        .replace(/(^|[\s(])_([^_]+)_/g, "$1<em>$2</em>");

      if (bullet) {
        if (!inList) { html += '<ul class="bubble-list">'; inList = true; }
        html += "<li>" + content.replace(/^•\s/, "") + "</li>";
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        if (line.trim() === "") html += "<br>";
        else html += content + "<br>";
      }
    });

    if (inList) html += "</ul>";
    return html.replace(/(<br>)+$/, "");
  }

  function chatBubble(role, text) {
    const wrap = document.createElement("div");
    wrap.className = "msg " + role;
    const avatar = document.createElement("span");
    avatar.className = "msg-avatar";
    avatar.textContent = role === "user" ? "DU" : "L";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (role === "bot") bubble.innerHTML = formatMessage(text);
    else bubble.textContent = text;

    wrap.appendChild(avatar);
    wrap.appendChild(bubble);
    return wrap;
  }

  function scrollChat() {
    const log = $("#chatLog");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function addChatMessage(role, text) {
    if (!chatMessages) chatMessages = [];
    chatMessages.push({ role: role, text: text });
    if (chatMessages.length > 40) chatMessages = chatMessages.slice(-40);

    const log = $("#chatLog");
    if (log) {
      log.appendChild(chatBubble(role, text));
      scrollChat();
    }
  }

  function addTyping() {
    const log = $("#chatLog");
    if (!log) return null;
    const wrap = document.createElement("div");
    wrap.className = "msg bot";
    wrap.innerHTML = '<span class="msg-avatar">L</span><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
    log.appendChild(wrap);
    scrollChat();
    return wrap;
  }

  function sendChat(raw) {
    const text = String(raw || "").trim();
    if (!text || chatBusy) return;

    const input = $("#chatInput");
    const sendBtn = $(".send-btn");
    if (input) input.value = "";

    addChatMessage("user", text);
    SFX.play("whoosh");

    chatBusy = true;
    if (sendBtn) sendBtn.disabled = true;
    const typing = addTyping();

    setTimeout(function () {
      if (typing) typing.remove();

      const result = KiBrain.respond(text);
      addChatMessage("bot", result.text);

      if (result.ok !== null && typeof result.ok === "boolean") {
        Store.answer("ki", result.ok);
        const xp = result.ok ? 10 : 2;
        Store.addXp(xp);
        updateHeader();
        checkBadges();

        if (result.ok) {
          SFX.play("correct");
          addChatMessage("bot", "**+" + xp + " XP** ⭐");
        } else {
          SFX.play("wrong");
          addChatMessage("bot", "**+" + xp + " XP** fürs Dranbleiben ⭐");
        }
      } else {
        SFX.play("pop");
      }

      chatBusy = false;
      if (sendBtn) sendBtn.disabled = false;
      scrollChat();
    }, 520 + Math.random() * 430);
  }

  function initChat() {
    if (!chatMessages) {
      chatMessages = [];
      const log = $("#chatLog");
      if (log) {
        log.innerHTML = "";
        addChatMessage("bot", CHAT_GREETING);
      }
    } else {
      const log = $("#chatLog");
      if (log) {
        log.innerHTML = "";
        chatMessages.forEach(function (m) {
          log.appendChild(chatBubble(m.role, m.text));
        });
        scrollChat();
      }
    }

    const form = $("#chatForm");
    const input = $("#chatInput");

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        sendChat(input ? input.value : "");
      });
    }

    $$("#chatChips .chip-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendChat(btn.getAttribute("data-prompt") || "");
      });
    });

    const reset = $("#chatReset");
    if (reset) {
      reset.addEventListener("click", function () {
        chatMessages = null;
        chatBusy = false;
        KiBrain.pending = null;
        SFX.play("pop");
        initChat();
        toast("↺", "Chat geleert. Frag mich neu!");
      });
    }
  }

  /* ---------------- Demo-Quiz ---------------- */

  function initDemo() {
    const host = $("#demoQuiz");
    if (!host) return;

    $$(".demo-opt", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (host.dataset.done) return;
        host.dataset.done = "1";

        const answer = btn.getAttribute("data-answer");
        const ok = answer === "dass";

        $$(".demo-opt", host).forEach(function (b) {
          b.disabled = true;
          if (b.getAttribute("data-answer") === "dass") b.classList.add("correct");
          else if (b === btn) b.classList.add("wrong");
          else b.classList.add("dim");
        });

        const fb = $("#demoFeedback");
        if (fb) {
          fb.hidden = false;
          fb.className = "demo-feedback " + (ok ? "ok" : "bad");
          fb.innerHTML = ok
            ? "Richtig! Die Ersatzprobe funktioniert nicht → <b>dass</b>. <a class=\"link\" href=\"#/dass-das\">Mehr üben →</a>"
            : "Fast! Hier leitet <b>dass</b> einen Nebensatz ein. <a class=\"link\" href=\"#/dass-das\">Regel ansehen →</a>";
        }

        SFX.play(ok ? "correct" : "wrong");
      });
    });
  }

  function viewVideos(activeId) {
    const entries = LEARN_VIDEOS.map(function (v) {
      const target = v.id === activeId ? " is-target" : "";
      const player = v.ready
        ? '<div class="player-shell">' +
            '<video id="player-' + v.id + '" controls preload="metadata" playsinline poster="' + v.poster + '" aria-label="' + v.title + '">' +
              '<source src="' + v.src + '" type="video/mp4">' +
              "Dein Browser kann dieses Video nicht abspielen." +
            "</video>" +
          "</div>"
        : '<div class="player-shell video-soon">' +
            '<span class="vs-kicker">Folge ' + v.no + " · " + v.kicker + " · 16:9</span>" +
            "<b>" + v.title + "</b>" +
            '<span class="vs-note">Das Video wird gerade gerendert. Stimme und Szenen sind schon produziert.</span>' +
            '<span class="vs-pill">Premiere folgt</span>' +
          "</div>";

      return (
        '<article class="video-entry tone-' + v.tone + target + '" id="video-' + v.id + '">' +
          player +
          '<div class="video-entry-body">' +
            '<div class="ve-head">' +
              "<div>" +
                '<span class="ve-kicker">Folge ' + v.no + " · " + v.kicker + " · 16:9</span>" +
                "<h2>" + v.title + "</h2>" +
              "</div>" +
              '<span class="ve-time">' + (v.ready ? v.duration : "bald") + "</span>" +
            "</div>" +
            "<p>" + v.long + "</p>" +
            '<div class="ve-foot">' +
              '<div class="ve-tags">' + v.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div>" +
              '<a class="btn ghost small" href="' + v.topicHref + '">Passend üben →</a>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    return (
      '<div class="container page">' +
        '<div class="page-head">' +
          '<a class="back" href="#/">← Start</a>' +
          '<span class="eyebrow">04 · Lernvideos</span>' +
          "<h1>Lernvideos, die <span class=\"grad\">sitzen.</span></h1>" +
          "<p>Drei kurze Folgen im 16:9-Format, mit deutscher ElevenLabs-Stimme und klaren Beispielen. Zusammen über fünf Minuten – und zu jeder Folge gibt es direkt die passenden Übungen.</p>" +
          '<span class="video-flag"><span class="dot"></span> 3 Folgen · ca. 5:30 · Premiere folgt</span>' +
        "</div>" +
        '<div class="video-column">' + entries + "</div>" +
      "</div>"
    );
  }

  /* ---------------- Gedicht-Generator ---------------- */

  function initPoemGenerator() {
    const root = $("#poemGen");
    if (!root || !window.PoemGen) return;

    const output = $("#pgOutput");
    const state = { theme: "natur", scheme: "aabb", stanzas: 2, poem: null };

    function setActive(container, attr, value) {
      $$(".pg-chip", container).forEach(function (chip) {
        const on = chip.getAttribute(attr) === value;
        chip.classList.toggle("active", on);
        chip.setAttribute("aria-pressed", String(on));
      });
    }

    function paint(withSound) {
      state.poem = PoemGen.generate(state);
      if (output) {
        output.innerHTML = PoemGen.render(state.poem);
        output.classList.remove("is-new");
        void output.offsetWidth;
        output.classList.add("is-new");
      }
      updateHeader();
      if (withSound) {
        SFX.play("pop");
        setTimeout(function () { SFX.play("coin"); }, 120);
      }
    }

    const themeBox = $("#pgThemes");
    const schemeBox = $("#pgSchemes");
    const stanzaBox = $("#pgStanzas");

    if (themeBox) {
      themeBox.addEventListener("click", function (e) {
        const chip = e.target.closest(".pg-chip");
        if (!chip) return;
        state.theme = chip.getAttribute("data-theme");
        setActive(themeBox, "data-theme", state.theme);
        paint(true);
      });
    }

    if (schemeBox) {
      schemeBox.addEventListener("click", function (e) {
        const chip = e.target.closest(".pg-chip");
        if (!chip) return;
        state.scheme = chip.getAttribute("data-scheme");
        setActive(schemeBox, "data-scheme", state.scheme);
        paint(true);
      });
    }

    if (stanzaBox) {
      stanzaBox.addEventListener("click", function (e) {
        const chip = e.target.closest(".pg-chip");
        if (!chip) return;
        state.stanzas = Number(chip.getAttribute("data-stanzas")) || 2;
        setActive(stanzaBox, "data-stanzas", String(state.stanzas));
        paint(true);
      });
    }

    const generate = $("#pgGenerate");
    if (generate) {
      generate.addEventListener("click", function () {
        paint(true);
      });
    }

    const speak = $("#pgSpeak");
    if (speak) {
      speak.addEventListener("click", function () {
        if (!state.poem) return;
        SFX.play("pop");
        SFX.speak(PoemGen.toText(state.poem));
        toast("♪", "Gedicht wird vorgelesen.");
      });
    }

    const copy = $("#pgCopy");
    if (copy) {
      copy.addEventListener("click", function () {
        if (!state.poem) return;
        const text = PoemGen.toText(state.poem);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            SFX.play("coin");
            toast("✓", "Gedicht kopiert.");
          }).catch(function () {
            toast("!", "Kopieren nicht möglich.");
          });
        } else {
          toast("!", "Kopieren nicht möglich.");
        }
      });
    }

    paint(false);
  }

  /* ---------------- Router ---------------- */

  const TITLES = {
    "/": "DeutschLab – Deutsch lernen, das Spaß macht",
    "/gedichte": "Gedichte üben – DeutschLab",
    "/videos": "Lernvideos – DeutschLab",
    "/dass-das": "Das oder dass? – DeutschLab",
    "/zeiten": "Präsens & Präteritum – DeutschLab",
    "/ki": "Lumi, deine Deutsch-KI – DeutschLab",
    "/fortschritt": "Dein Fortschritt – DeutschLab",
    "/tag": "Tages-Challenge – DeutschLab"
  };

  function renderRoute() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
    const parts = raw.split("/").filter(Boolean);
    const path = parts.length ? "/" + parts[0] : "/";

    Quiz.active = false;
    closeMenu();
    SFX.stopSpeak();

    /* Quiz-Route */
    if (parts[0] === "ueben") {
      const topic = parts[1];
      const setName = parts[2] || DEFAULT_SET[topic];

      if (topic === "tag") {
        Quiz.start(dailyConfig());
        setActiveNav("");
        document.title = TITLES["/tag"];
        window.scrollTo(0, 0);
        return;
      }

      const topicSet = QSETS[topic];
      const config = topicSet && topicSet.sets[setName];

      if (!config) {
        location.hash = "#/";
        return;
      }

      Quiz.start({
        title: config.title,
        sub: config.sub,
        topic: topic,
        topicHref: BACK_LINK[topic],
        backHref: BACK_LINK[topic],
        items: config.make(),
        count: config.count
      });

      setActiveNav(topic === "dass-das" || topic === "zeiten" || topic === "gedichte" ? "/" + topic : "");
      document.title = config.title + " – DeutschLab";
      window.scrollTo(0, 0);
      return;
    }

    if (path === "/tag") {
      Quiz.start(dailyConfig());
      setActiveNav("");
      document.title = TITLES["/tag"];
      window.scrollTo(0, 0);
      return;
    }

    let html = "";
    let title = TITLES[path] || TITLES["/"];

    if (path === "/dass-das") html = viewDass();
    else if (path === "/zeiten") html = viewZeiten();
    else if (path === "/gedichte") html = viewGedichte();
    else if (path === "/videos") html = viewVideos(parts[1] || "");
    else if (path === "/ki") html = viewKi();
    else if (path === "/fortschritt") html = viewProgress();
    else html = viewHome();

    $("#app").innerHTML = html;
    setActiveNav(path);
    document.title = title;
    window.scrollTo(0, 0);

    if (path === "/") initDemo();
    if (path === "/gedichte") initPoemGenerator();
    if (path === "/videos" && parts[1]) {
      setTimeout(function () {
        const target = document.getElementById("video-" + parts[1]);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 140);
    }
    if (path === "/ki") initChat();
    if (path === "/fortschritt") {
      const reset = $("#resetProgress");
      if (reset) {
        reset.addEventListener("click", function () {
          if (!window.confirm("Wirklich allen Fortschritt löschen?")) return;
          try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
          Store.init();
          updateHeader();
          updateSoundUI();
          SFX.play("whoosh");
          toast("↺", "Fortschritt zurückgesetzt.");
          renderRoute();
        });
      }
    }
  }

  /* ---------------- Events & Start ---------------- */

  function init() {
    Store.init();
    SFX.setMuted(!Store.data.sound);
    updateSoundUI();
    updateHeader();

    const soundBtn = $("#soundToggle");
    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        Store.data.sound = !Store.data.sound;
        Store.save();
        SFX.setMuted(!Store.data.sound);
        updateSoundUI();
        if (Store.data.sound) SFX.play("coin");
        toast(Store.data.sound ? "SFX" : "AUS", Store.data.sound ? "Sound an – mit Effekten." : "Sound aus.");
      });
    }

    const menuBtn = $("#menuBtn");
    const nav = $("#mainNav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        const open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
        if (open) SFX.play("pop");
      });
    }

    if (nav) {
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) closeMenu();
      });
    }

    document.addEventListener("click", function (e) {
      const speak = e.target.closest(".speak-btn[data-poem]");
      if (speak) {
        const idx = Number(speak.getAttribute("data-poem"));
        const poem = DATA.gedichte.poems[idx];
        if (poem) {
          const orig = speak.textContent;
          speak.textContent = "… liest vor";
          SFX.play("pop");
          SFX.speak(poem.title + ". " + poem.lines);
          setTimeout(function () { speak.textContent = orig; }, 1600);
        }
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!Quiz.active) return;

      const tag = (e.target.tagName || "").toLowerCase();
      const inField = tag === "input" || tag === "textarea";

      if (e.key === "Enter") {
        if (inField) {
          if (Quiz.state && Quiz.state.answered) {
            e.preventDefault();
            Quiz.next();
          }
          return;
        }
        if (Quiz.state && Quiz.state.answered) {
          e.preventDefault();
          Quiz.next();
        }
        return;
      }

      if (!inField && /^[1-9]$/.test(e.key) && Quiz.state && !Quiz.state.answered) {
        const btns = $$(".opt");
        const i = Number(e.key) - 1;
        if (btns[i]) btns[i].click();
      }
    });

    window.addEventListener("resize", function () {
      if (confettiRaf) {
        const canvas = $("#confetti");
        if (canvas) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
      }
    });

    window.addEventListener("hashchange", renderRoute);

    if (!location.hash) location.hash = "#/";
    else renderRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
