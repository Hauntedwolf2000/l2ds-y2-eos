(function () {
  'use strict';
  var C = window.CONTENT, M = C.milestones, G = C.guide, B = window.UlipsuBridge;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), host = $('stageHost');

  /* ---------- fit the 1920 x 1080 stage into any window ---------- */
  function fit() { document.documentElement.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
  fit(); addEventListener('resize', fit);

  /* ---------- the five milestone badges: this level's own Codex-made pictures (Assets/img/badge1..5.webp).
     A badge that is not earned yet is shown grey by CSS. ---------- */
  var LV = window.LEVEL || {};
  function badge(n, earned, cls) {
    return '<img class="bdg' + (earned ? '' : ' is-lock') + (n >= 5 ? ' hue' + (n - 4) : '') + (cls ? ' ' + cls : '') + '" src="Assets/img/badge' + (n % 5 + 1) + '.webp" alt="' + esc(M[n].badge) + (earned ? '' : ' (not earned yet)') + '">';
  }
  var SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

  /* ---------- the running order ---------- */
  var QS = [], FLOW = [{ k: 'title', z: 0 }];
  C.opening.forEach(function (t, i) { FLOW.push({ k: 'talk', z: 0, who: 'host', clip: 'open' + (i + 1), text: t, n: i + 1, of: C.opening.length, kicker: '', title: C.ui.welcome, say: 'Tessa' }); });
  M.forEach(function (m, mi) {
    FLOW.push({ k: 'talk', z: mi, who: mi, m: mi, clip: 'intro' + (mi + 1), text: m.intro, fact: m.fact, intro: true, say: m.friend.name });
    m.q.forEach(function (q, j) { QS.push({ q: q, m: mi, j: j }); FLOW.push({ k: 'q', z: mi, m: mi, n: QS.length - 1 }); });
    FLOW.push({ k: 'badge', z: mi, m: mi });
  });
  C.finale.forEach(function (t, i) { FLOW.push({ k: 'talk', z: M.length - 1, who: 'host', clip: 'fin' + (i + 1), text: t, n: i + 1, of: C.finale.length, kicker: '', title: 'Well done!', say: 'Tessa', fin: true, last: i === C.finale.length - 1 }); });
  FLOW.push({ k: 'report', z: 4 });
  var MAX = QS.length * C.xpFirst;

  /* ---------- state (a reload starts a fresh attempt, as in the sample) ---------- */
  var S, dockMode = 'progress', waiting = false, api = null, stopVoice = null;
  function shuffled(q) {
    var n = (q.options || q.items || []).length, a, i, j, t, tries = 0;
    do {
      a = []; for (i = 0; i < n; i++) a.push(i);
      for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    } while (q.items && n > 1 && tries++ < 20 && a.every(function (v, k) { return v === k; }));
    return a;
  }
  function fresh(past) { return { pos: 0, ans: {}, ord: QS.map(function (x) { return shuffled(x.q); }), heard: {}, badges: [], submitted: false, past: past || [], startedAt: new Date().toISOString() }; }
  function A(n) { return S.ans[n] || (S.ans[n] = { resp: null, tries: 0, done: false, xp: 0, bad: [], attempts: [] }); }
  function list() { return Object.keys(S.ans).map(function (k) { return S.ans[k]; }); }
  function xp() { return list().reduce(function (t, a) { return t + a.xp; }, 0); }
  function doneCount() { return list().filter(function (a) { return a.done; }).length; }
  function firstTry() { return list().filter(function (a) { return a.xp === C.xpFirst; }).length; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function img(n, cls) {
    var host = n === 'host', f = host ? { img: 'c6', name: 'Tessa', kind: 'host robot' } : M[n].friend;
    return '<div class="face ' + (cls || '') + '"><img src="Assets/img/' + f.img + '.webp" alt="' + esc(f.name + ' the ' + f.kind) + '"></div>';
  }
  function scene(z) { return 'url(' + new URL('Assets/img/' + (LV.scene || 'zone') + (z % 5 + 1) + '.webp', document.baseURI).href + ')'; }

  /* ---------- header, guide row, steps ---------- */
  function head(s) {
    var m = s.m != null ? M[s.m] : null;
    $('titleText').textContent = m ? m.name : s.k === 'title' ? C.title : s.k === 'report' ? 'Your results' : (s.title || C.title);
    app.dataset.zone = (s.z || 0) + 1;
  }
  /* ---------- the dock: listen bar, progress, or hint ---------- */
  function hintHtml() {
    var s = FLOW[S.pos], act, tip = '';
    if (s.k === 'q') {
      var a = S.ans[s.n];
      if (a && a.done) act = 'Your answer is saved. Press Next to continue.'; else { act = G[QS[s.n].q.type].show; tip = QS[s.n].q.hint; }
    } else if (s.k === 'title') act = 'Press Start Adventure to begin.';
    else if (s.k === 'badge') act = 'Press ' + $('btnNextLabel').textContent + ' to carry on.';
    else if (s.k === 'report') act = 'Press Try again to play once more.';
    else act = 'Listen to your friend, then press ' + $('btnNextLabel').textContent + '.';
    return tip ? '<span class="hint__tip">💡 ' + esc(tip) + '</span>' : '<span class="hint__act">👆 ' + esc(act) + '</span>';
  }
  /* assessment: no feedback while answering, so nothing ever shows right or wrong */
  function fbOf() { return null; }
  function curFb() { var s = FLOW[S.pos]; return s.k === 'q' ? fbOf(S.ans[s.n], QS[s.n].q) : null; }
  var QFI = []; FLOW.forEach(function (s, i) { if (s.k === 'q') QFI[s.n] = i; });
  /* one round node per question: empty, current (ring) or done (tick). The tick only means answered, never correct. */
  function qbadge(i, got, cur, isNew) {
    return '<svg class="pb' + (got ? ' is-got' : '') + (cur ? ' is-cur' : '') + (isNew ? ' is-new' : '') + '" viewBox="0 0 40 40" aria-hidden="true"><circle class="pb__c" cx="20" cy="20" r="16"/><path class="pb__k" d="M12.5 20.5l5.5 5.5 10-11.5"/></svg>';
  }
  /* the hint's pointing hand: shows on the real screen what to do */
  function showHand() {
    var old = app.querySelector('.hand'); if (old) old.remove();
    if (dockMode !== 'hint') return;
    var s = FLOW[S.pos], k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1, ar = app.getBoundingClientRect();
    function pt(el, fx, fy) { var r = el.getBoundingClientRect(); return { x: (r.left + r.width * fx - ar.left) / k, y: (r.top + r.height * fy - ar.top) / k }; }
    var h = document.createElement('div'); h.className = 'hand'; h.textContent = '👆'; app.appendChild(h);
    function put(p) { h.style.left = (p.x - 36) + 'px'; h.style.top = (p.y - 6) + 'px'; }
    function tap() { h.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-26px) scale(.92)' }, { transform: 'translateY(0)' }], { duration: 900, iterations: Infinity, easing: 'ease-in-out' }); }
    var q = s.k === 'q' ? QS[s.n].q : null, a = q ? S.ans[s.n] : null, ready = q && !(a && a.done) && $('ans') && !$('ans').hidden;
    if (ready && Quiz.types[q.type]) { var e = document.querySelector('#ans [data-hand]') || $('ans'); put(pt(e, .5, .55)); tap(); return; }
    if (ready && (q.type === 'mcq' || q.type === 'mrq')) { var o = document.querySelector('.opts'); if (o) { put(pt(o, .1, .55)); tap(); return; } }
    if (ready) {
      var c = document.querySelector('.tray .chip'), z = document.querySelector('.board .zone');
      if (c && z) {
        var p1 = pt(c, .5, .55), p2 = pt(z, .5, .5); put(p1);
        var dx = p2.x - p1.x, dy = p2.y - p1.y;
        h.animate([{ transform: 'translate(0,0) scale(1)', opacity: 0 }, { transform: 'translate(0,0) scale(.9)', opacity: 1, offset: .15 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)', opacity: 1, offset: .75 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1)', opacity: 0 }], { duration: 2300, iterations: Infinity, easing: 'ease-in-out' });
        return;
      }
    }
    put(pt($('btnNext'), .5, .9)); tap();
  }
  /* colour the trail from the first node up to the last answered one */
  function fillTrail() {
    var p = document.querySelector(".prog"), f = p && p.querySelector(".prog__fill"); if (!f) return;
    var done = p.querySelectorAll(".pb.is-got,.pb.is-cur,.mb:not(.is-lock)"), last = null;
    done.forEach(function (n) { last = n; });
    var first = p.querySelector(".pb,.mb");
    var w = last ? last.offsetLeft + last.offsetWidth / 2 - 14 : 0;
    f.style.width = Math.max(0, w) + "px";
  }
  function drawDock() {
    showHand();
    var d = $('dock'), f = curFb();
    if (dockMode === 'fb' && !f) dockMode = 'progress';
    $('btnHint').setAttribute('aria-pressed', dockMode === 'hint' ? 'true' : 'false');
    $('btnHint').disabled = dockMode === 'listen';
    if (dockMode === 'hint') {
      d.className = 'dock dock--hint'; d.innerHTML = hintHtml();
    } else if (dockMode === 'fb') {
      d.className = 'dock dock--fb ' + (f.ok ? 'is-ok' : 'is-no'); d.innerHTML = '<span class="fb__txt">' + f.html + '</span>';
    } else {
      d.className = 'dock';
      var cur = FLOW[S.pos], items = '', got = 0;
      QS.forEach(function (Q, i) {
        var a = S.ans[i], g = !!(a && a.done && QFI[i] < S.pos); if (g) got++;
        items += qbadge(i, g, cur.k === 'q' && cur.n === i, S.pop === i);
        if (!QS[i + 1] || QS[i + 1].m !== Q.m) items += badge(Q.m, S.badges.indexOf(Q.m) >= 0, 'mb' + (S.badges.indexOf(Q.m) >= 0 && S.popM === Q.m ? ' is-new' : ''));
      });
      d.innerHTML = '<div class="prog" role="progressbar" aria-label="Badges collected" aria-valuemin="0" aria-valuemax="' + QS.length + '" aria-valuenow="' + got + '"><i class="prog__fill"></i>' + items + '</div>';
    }
    pushShell();
    fillTrail();
  }
  function setListen(p) {
    var f = $('listenFill'); if (!f) return;
    f.style.width = (p * 100).toFixed(1) + '%'; $('listenTrack').setAttribute('aria-valuenow', Math.round(p * 100));
  }
  function hideHint() { if (dockMode === 'hint') { dockMode = curFb() ? 'fb' : 'progress'; drawDock(); } }
  function calm() { var s = FLOW[S.pos], a = s.k === 'q' ? S.ans[s.n] : null; if (dockMode === 'hint' || (dockMode === 'fb' && !(a && a.done))) { dockMode = 'progress'; drawDock(); } }

  /* ---------- screens ---------- */
  function screenTitle() {
    host.innerHTML = '<div class="scr scr--scene title-scr" style="--scene:' + scene(0) + '"><div class="title-card">' +
      '<span class="pill">' + C.ui.pill + '</span><h2>' + esc(C.title) + '</h2>' +
      '<p>Visit <b>' + M.length + ' lab stations</b> and meet <b>' + M.length + ' robot pals</b>. Answer their questions and win <b>' + M.length + ' badges</b>.</p>' +
      '<ul class="zones">' + M.map(function (m, i) { return '<li>' + badge(i, true) + '<span>' + esc(m.name) + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="title-face">' + img('host') + '</div></div>';
  }
  function screenTalk(s) {
    var line = s.text + (s.fact ? ' Did you know? ' + s.fact : '');
    host.innerHTML = '<div class="scr scr--scene talk-scr" style="--scene:' + scene(s.z) + '">' + img(s.who) +
      '<div class="bubble"><span class="bubble__name">' + esc(s.say) + '</span><p class="bubble__text" id="head" tabindex="-1">' + esc(s.text) + '</p>' +
      (s.fact ? '<p class="fact"><b>Did you know?</b> ' + esc(s.fact) + '</p>' : '') +
      (s.fin ? '<div class="trophy">' + M.map(function (m, i) { return badge(i, S.badges.indexOf(i) >= 0); }).join('') + '</div>' : '') +
      (s.of > 1 ? '<span class="bubble__count">' + s.n + ' / ' + s.of + '</span>' : '') +
      '<button type="button" class="speak" id="btnSpeak" aria-label="Hear it again" title="Hear it again">' + SPK + '</button></div></div>';
    $('btnSpeak').addEventListener('click', function () { cancelVoice(); stopVoice = Sound.say(s.clip, line, {}); });
    cancelVoice(); stopVoice = Sound.say(s.clip, line, {});
  }
  function screenQ(s) {
    var Q = QS[s.n], q = Q.q, a = S.ans[s.n], done = !!(a && a.done), heard = done || S.heard[s.n], clip = 'q' + (s.n + 1);
    var spoken = q.ask + ' ' + G[q.type].say;
    host.innerHTML = '<div class="scr q-scr" style="--scene:' + scene(Q.m) + '"><div class="qtop">' + img(Q.m, 'face--sm') +
      '<div class="qbubble"><p class="qtext" id="head" tabindex="-1">' + esc(q.ask) + '</p>' + (heard ? '' : '<div class="qbar" id="listenTrack" role="progressbar" aria-label="Question voice-over" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="listenFill"></i></div>') +
      '</div></div>' +
      '<div class="play" id="play"><div class="await" id="await"' + (heard ? ' hidden' : '') + '>' + SPK + '<span>Listen to the question first.<br>The answers appear when it ends.</span></div><div id="ans"' + (heard ? '' : ' hidden') + '></div></div>' +
      '</div>';
    var shown = null;
    api = Quiz.mount($('ans'), q, S.ord[s.n], {
      resp: shown === 'show' ? Quiz.target(q) : (a && a.resp) || null, locked: done, shown: shown, bad: a ? a.bad.slice() : [],
      onChange: function (r) { A(s.n).resp = r; var an = $('ans'); if (an) an.classList.remove('is-in'); calm(); nav(); }
    });
    cancelVoice();
    if (heard) { waiting = false; dockMode = dockMode === 'listen' ? 'progress' : dockMode; return; }
    /* listen first: a bar fills while the question is read, then the answers come in */
    waiting = true; dockMode = 'listen'; drawDock();
    stopVoice = Sound.say(clip, spoken, {
      progress: setListen,
      end: function () {
        if (!$('ans') || FLOW[S.pos] !== s) return;
        S.heard[s.n] = true; waiting = false; dockMode = 'progress'; drawDock(); var lt = $('listenTrack'); if (lt) lt.classList.add('is-done');
        $('await').hidden = true; $('ans').hidden = false; $('ans').classList.add('is-in'); setTimeout(function () { var an = $('ans'); if (an) an.classList.remove('is-in'); }, 1400);
        Sound.play('in'); nav();
      }
    });
  }
  function screenBadge(s) {
    var m = M[s.m];
    host.innerHTML = '<div class="scr scr--scene badge-scr" style="--scene:' + scene(s.z) + '"><div class="badge-card"><div class="badge-big">' + badge(s.m, true) + '</div>' +
      '<div class="badge-text"><span class="pill">Badge earned</span><h2 id="head" tabindex="-1">' + esc(m.badge) + '</h2>' +
      '<div class="say">' + img(s.m, 'face--xs') + '<span>“' + esc(m.outro) + '”</span></div>' +
      '<div class="trophy">' + M.map(function (x, i) { return badge(i, S.badges.indexOf(i) >= 0, i === s.m ? 'is-cur' : ''); }).join('') + '</div></div></div></div>';
    cancelVoice(); stopVoice = Sound.say('outro' + (s.m + 1), m.outro, {});
  }
  function screenReport() {
    var pct = Math.round(xp() / MAX * 100), msg = pct >= 80 ? C.ui.top : pct >= 50 ? 'Great exploring, explorer!' : 'Keep exploring, you are getting there!';
    host.innerHTML = '<div class="scr report-scr"><div class="score-card">' + img('host') + '<h2 id="head" tabindex="-1">' + msg + '</h2><div class="score-big">' + firstTry() + '<small> / ' + QS.length + '</small></div>' +
      '<p>questions answered correctly</p></div>' +
      '<div class="rrows">' + M.map(function (m, i) {
        var qs = QS.filter(function (x) { return x.m === i; }), dots = qs.map(function (x) { var a = S.ans[QS.indexOf(x)]; return '<i class="' + (a && a.xp === C.xpFirst ? 'd1' : 'd0') + '"></i>'; }).join('');
        return '<div class="rrow">' + badge(i, S.badges.indexOf(i) >= 0) + '<div><h3>' + esc(m.name) + '</h3><small>' + qs.filter(function (x) { var a = S.ans[QS.indexOf(x)]; return a && a.xp; }).length + ' of ' + qs.length + ' correct</small></div><div class="dots">' + dots + '</div></div>';
      }).join('') + '<p class="legend">Green = correct · Empty = not correct</p></div></div>';
    cancelVoice();
  }
  function cancelVoice() { if (stopVoice) { stopVoice(); stopVoice = null; } Sound.hush(); }

  /* ---------- feed for the level's side panels (answered counts only, never right or wrong) ---------- */
  function pushShell() {
    if (!window.Shell) return;
    var s = FLOW[S.pos], cm = s.m != null ? s.m : (s.fin || s.k === 'report') ? M.length : -1;
    var per = M.map(function (m, mi) {
      var qs = QS.filter(function (x) { return x.m === mi; });
      return { name: m.name, zone: m.zone, ilm: m.ilm, badge: m.badge, total: qs.length, earned: S.badges.indexOf(mi) >= 0,
        answered: qs.filter(function (x) { var a = S.ans[QS.indexOf(x)]; return a && a.done; }).length };
    });
    var answered = doneCount();
    window.Shell.update({
      per: per, cur: cm, answered: answered, total: QS.length, pct: Math.round(answered / QS.length * 100),
      qNum: s.k === 'q' ? s.n + 1 : 0, kind: s.k, badge: badge, esc: esc,
      earned: S.badges.length
    });
  }

  /* ---------- the big button ---------- */
  function cta() {
    var s = FLOW[S.pos], a = s.k === 'q' ? S.ans[s.n] : null, done = !!(a && a.done);
    if (s.k === 'title') return { t: 'Start Adventure', on: true };
    if (s.k === 'talk') return { t: s.last ? 'Submit & See Results' : s.intro ? 'Let’s go' : 'Next', on: true };
    if (s.k === 'q') return done ? { t: 'Next', on: true } : { t: 'Submit', on: !waiting && !!api && api.valid() };
    if (s.k === 'badge') return { t: s.m < M.length - 1 ? 'Next milestone' : 'Finish', on: true };
    return { t: 'Try again', on: true };
  }
  var shown = 0, flying = 0, epoch = 0;
  function setXp(v) { shown = v; }
  function nav() {
    var c = cta(); $('btnNextLabel').textContent = c.t; $('btnNext').disabled = !c.on; $('btnBack').disabled = S.pos === 0;
    if (!flying) setXp(xp());
    fillTrail();
  }

  function render(moved) {
    var s = FLOW[S.pos]; api = null; waiting = false;
    if (dockMode === 'listen') dockMode = 'progress';
    head(s);
    (s.k === 'title' ? screenTitle : s.k === 'talk' ? screenTalk : s.k === 'q' ? screenQ : s.k === 'badge' ? screenBadge : screenReport)(s);
    drawDock(); nav();
    if (moved) { var h = $('head'); if (h) h.focus({ preventScroll: true }); }
  }
  function go(pos) {
    var prev = FLOW[S.pos], pa = prev.k === 'q' ? S.ans[prev.n] : null; S.pop = pa && pa.done && pos > S.pos ? prev.n : -1; S.pos = pos; var s = FLOW[pos], fresh = -1;
    if (dockMode === 'fb') dockMode = 'progress';
    if (s.k === 'badge' && S.badges.indexOf(s.m) < 0) { S.badges.push(s.m); fresh = s.m; S.popM = s.m; Sound.play('badge'); }
    render(true); save(s.k === 'badge' ? 'milestone' : 'step');
  }
  function save(ev) { if (B) B.saveProgress({ event: ev }); }

  function check() {
    var s = FLOW[S.pos], a = A(s.n);
    if (!api || !api.valid() || a.done) return;
    var r = api.get(), ok = api.grade();
    a.tries = 1; a.attempts.push(r); a.resp = r; a.done = true; a.xp = ok ? C.xpFirst : 0;
    Sound.play('tap'); save('answer'); go(S.pos + 1); /* assessment: save the answer and move on, no feedback */
  }
  function next() {
    Sound.start(); hideHint();
    var s = FLOW[S.pos];
    if (s.k === 'q' && !A(s.n).done) return check();
    if (s.k === 'report') return ask();
    if (s.k === 'talk' && s.last && !S.submitted) {
      S.submitted = true; S.past.push({ xp: xp(), first: firstTry(), on: new Date().toISOString() });
      go(S.pos + 1); if (B) B.complete({ event: 'submitted' }); return;
    }
    go(S.pos + 1);
  }
  function ask() {
    if (S.pos === 0) return;
    $('modal').hidden = false; $('modalNo').focus();
  }
  function restart() {
    $('modal').hidden = true; cancelVoice(); epoch++; flying = 0; S = fresh(S.past); dockMode = 'progress'; if (B) B.resetCompletion();
    render(true); save('restart');
  }

  /* ---------- wiring ---------- */
  $('btnNext').addEventListener('click', next);
  $('btnBack').addEventListener('click', function () { hideHint(); if (S.pos) go(S.pos - 1); });
  $('btnHint').addEventListener('click', function () {
    if (dockMode === 'listen') return;
    dockMode = dockMode === 'hint' ? (curFb() ? 'fb' : 'progress') : 'hint'; drawDock(); Sound.play('tap');
  });
  $('btnRestart').addEventListener('click', function () { hideHint(); ask(); });
  $('modalNo').addEventListener('click', function () { $('modal').hidden = true; $('btnRestart').focus(); });
  $('modalYes').addEventListener('click', restart);
  $('btnSound').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on ? 'true' : 'false'); Sound.set(on); if (on) Sound.play('tap');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('modal').hidden) { $('modal').hidden = true; } });

  /* ---------- start ---------- */
  S = fresh(); render(false);
  if (B) B.init({
    activityId: C.id, version: 3,
    getState: function () { return S; },
    setState: function () {},
    getSteps: function () { return FLOW.map(function (s, i) { return { index: i, id: s.k === 'q' ? 'q' + (s.n + 1) : s.k === 'badge' ? 'badge' + (s.m + 1) : s.k === 'talk' ? (s.clip) : s.k }; }); },
    getMetrics: function () {
      var s = FLOW[S.pos];
      return { pts: xp(), maxPts: MAX, xp: xp(), stepIndex: S.pos, totalSteps: FLOW.length, stepId: s.k === 'q' ? 'q' + (s.n + 1) : s.k,
        progressPercent: Math.round(doneCount() / QS.length * 100), completed: S.submitted, badges: S.badges.map(function (i) { return M[i].badge; }),
        tasks: { right_first_time: firstTry(), answered: doneCount(), total: QS.length } };
    },
    getActivityData: function () {
      return { responses: Object.keys(S.ans).map(function (k) {
        var Q = QS[k], a = S.ans[k];
        return { question: +k + 1, ilm: M[Q.m].ilm, type: Q.q.type, text: Q.q.ask, attempts: a.attempts, correct: a.xp > 0, xp: a.xp };
      }) };
    }
  });
})();
