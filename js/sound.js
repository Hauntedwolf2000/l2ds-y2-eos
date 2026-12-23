/* Sound: effects (made in code), looping background music (kept low), and the voice-over.
 * One on/off switch. A muted voice still runs its real length, so muting is never a shortcut. */
window.Sound = (function () {
  var ctx = null, master = null, on = true;
  var BGM_VOL = 0.11, BGM_DUCK = 0.045;
  var bgm = new Audio('Assets/audio/bgm.mp3'); bgm.loop = true; bgm.volume = BGM_VOL; bgm.preload = 'auto';
  var voice = new Audio(), track = null;

  function ctxStart() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  function tone(f0, f1, at, dur, vol, type) {
    if (!ctx || !on) return;
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  var fx = {
    tap: function () { tone(420, 560, 0, 0.09, 0.10); },
    drop: function () { tone(300, 200, 0, 0.12, 0.12); },
    right: function () { tone(523, 523, 0, 0.16, 0.14, 'triangle'); tone(784, 784, 0.11, 0.28, 0.14, 'triangle'); },
    wrong: function () { tone(280, 210, 0, 0.26, 0.12); },
    in: function () { for (var i = 0; i < 3; i++) tone(500 + i * 130, 640 + i * 130, i * 0.07, 0.1, 0.06); },
    badge: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, i * 0.12, 0.5, 0.13, 'triangle'); }); }
  };

  function startMusic() {
    if (!bgm.paused) return;
    var p = bgm.play(); if (p && p.catch) p.catch(function () {});
  }
  function duck(d) { bgm.volume = d ? BGM_DUCK : BGM_VOL; }

  /* say(clip, text, hooks): hooks.progress(0..1) and hooks.end(). Returns a cancel function. */
  function say(clip, text, hooks) {
    hush();
    var t = { stop: false, timer: 0, fell: false }; track = t;
    var words = (text || '').split(/\s+/).length;
    function done() { if (t.stop) return; t.stop = true; clearInterval(t.timer); duck(false); if (hooks.end) hooks.end(); }
    function estimate() {
      if (t.fell) return; t.fell = true; var total = Math.max(2000, words * 400), t0 = Date.now();
      duck(false);
      t.timer = setInterval(function () { if (t.stop) return; var p = Math.min(1, (Date.now() - t0) / total); if (hooks.progress) hooks.progress(p); if (p >= 1) done(); }, 80);
    }
    voice.onended = done;
    voice.onerror = estimate;
    voice.ontimeupdate = function () { if (!t.stop && !t.fell && voice.duration > 0 && hooks.progress) hooks.progress(Math.min(1, voice.currentTime / voice.duration)); };
    voice.src = 'Assets/audio/' + clip + '.mp3'; voice.muted = !on;
    var p = voice.play();
    if (p && p.catch) p.catch(estimate);
    duck(true);
    return function () { if (t.stop) return; t.stop = true; clearInterval(t.timer); duck(false); };
  }
  function hush() {
    if (track) { track.stop = true; clearInterval(track.timer); track = null; }
    voice.onended = voice.onerror = voice.ontimeupdate = null;
    try { voice.pause(); } catch (e) {}
    duck(false);
  }

  return {
    start: function () { ctxStart(); if (on) startMusic(); },
    play: function (n) { ctxStart(); if (fx[n]) fx[n](); },
    say: say,
    hush: hush,
    set: function (v) {
      on = v; voice.muted = !v; if (master) master.gain.value = v ? 1 : 0;
      if (v) startMusic(); else bgm.pause();
    }
  };
})();
