/* =========================================================
   SFX – alle Sounds werden live mit der Web Audio API
   erzeugt. Keine Dateien, keine Downloads, 100 % kostenlos.
   ========================================================= */

window.SFX = (function () {
  let ctx = null;
  let master = null;
  let muted = false;
  let lastWhoosh = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return true;
  }

  function unlock() {
    ensure();
  }

  function tone(freq, dur, opts) {
    if (muted || !ensure()) return;
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.glideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.glideTo), t0 + dur);
    }
    const peak = opts.gain == null ? 0.18 : opts.gain;
    const attack = opts.attack == null ? 0.008 : opts.attack;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, opts) {
    if (muted || !ensure()) return;
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filter || "bandpass";
    filter.frequency.setValueAtTime(opts.freq || 900, t0);
    if (opts.freqTo) filter.frequency.exponentialRampToValueAtTime(opts.freqTo, t0 + dur);
    filter.Q.value = opts.q || 1;

    const g = ctx.createGain();
    const peak = opts.gain == null ? 0.14 : opts.gain;
    g.gain.setValueAtTime(peak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  const library = {
    click: function () {
      tone(760, 0.045, { type: "triangle", gain: 0.055 });
    },
    tap: function () {
      tone(420, 0.06, { type: "sine", gain: 0.08, glideTo: 300 });
    },
    correct: function () {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        tone(f, 0.2, { type: "triangle", gain: 0.14, delay: i * 0.065 });
      });
      noise(0.18, { freq: 3200, freqTo: 7000, gain: 0.035, delay: 0.12 });
    },
    wrong: function () {
      tone(196, 0.32, { type: "sawtooth", gain: 0.1, glideTo: 110 });
      tone(146.83, 0.34, { type: "square", gain: 0.05, glideTo: 82, delay: 0.04 });
    },
    coin: function () {
      tone(987.77, 0.09, { type: "square", gain: 0.06 });
      tone(1318.5, 0.22, { type: "square", gain: 0.06, delay: 0.07 });
    },
    pop: function () {
      tone(500, 0.09, { type: "sine", gain: 0.12, glideTo: 1000 });
    },
    whoosh: function () {
      const now = Date.now();
      if (now - lastWhoosh < 120) return;
      lastWhoosh = now;
      noise(0.32, { freq: 300, freqTo: 2600, gain: 0.07, q: 0.7 });
    },
    level: function () {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      seq.forEach(function (f, i) {
        tone(f, 0.3, { type: "triangle", gain: 0.13, delay: i * 0.085 });
      });
      noise(0.5, { freq: 5000, freqTo: 9000, gain: 0.03, delay: 0.1 });
    },
    finish: function () {
      const seq = [392, 523.25, 659.25, 783.99, 1046.5];
      seq.forEach(function (f, i) {
        tone(f, 0.42, { type: "sine", gain: 0.12, delay: i * 0.1 });
      });
    }
  };

  function play(name) {
    if (muted) return;
    const fn = library[name];
    if (fn) {
      try { fn(); } catch (e) { /* Audio nicht verfügbar */ }
    }
  }

  /* Rhythmus: Array aus 0 (unbetont) und 1 (betont) */
  function playRhythm(pattern, bpm) {
    if (muted || !ensure()) return 0;
    const beat = 60 / (bpm || 108);
    const start = ctx.currentTime + 0.05;
    let count = 0;

    pattern.forEach(function (stress, i) {
      if (stress === "|") return;
      const t = start + i * beat;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const isOn = stress === 1;

      osc.type = isOn ? "triangle" : "sine";
      osc.frequency.setValueAtTime(isOn ? 880 : 420, t);
      if (isOn) osc.frequency.exponentialRampToValueAtTime(660, t + 0.1);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(isOn ? 0.22 : 0.07, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (isOn ? 0.16 : 0.09));

      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.2);
      count++;
    });

    return pattern.length * beat * 1000;
  }

  /* Deutsche Sprachausgabe (Browser-Stimme, kostenlos)
     Nur Stimmen, die direkt auf dem Gerät laufen (localService). Online-Stimmen –
     etwa „Google Deutsch“ in Chrome – würden den Text an einen Server schicken.
     Gibt es keine deutsche Gerätestimme, bleibt das Vorlesen stumm. */
  function localGermanVoice() {
    const de = window.speechSynthesis.getVoices().filter(function (v) { return /^de(-|_)/i.test(v.lang) && v.localService; });
    return de.find(function (v) { return /anna|petra|markus|hedda|katja|stefan|google/i.test(v.name); }) || de[0] || null;
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const go = function () {
        const voice = localGermanVoice();
        if (!voice) return false;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "de-DE";
        u.rate = 0.94;
        u.pitch = 1;
        u.voice = voice;
        window.speechSynthesis.speak(u);
        return true;
      };
      if (window.speechSynthesis.getVoices().length) return go();
      // Manche Browser laden die Stimmen erst nach – dann einmal darauf warten
      window.speechSynthesis.addEventListener("voiceschanged", function once() {
        window.speechSynthesis.removeEventListener("voiceschanged", once);
        go();
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); // vorladen
  } catch (e) {} }

  function stopSpeak() {
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function setMuted(v) {
    muted = !!v;
    if (!muted) ensure();
  }
  function isMuted() { return muted; }

  /* Erste Nutzer-Interaktion schaltet den AudioContext frei */
  ["pointerdown", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, unlock, { once: true, passive: true });
  });

  return {
    play: play,
    playRhythm: playRhythm,
    speak: speak,
    stopSpeak: stopSpeak,
    setMuted: setMuted,
    isMuted: isMuted,
    unlock: unlock
  };
})();
