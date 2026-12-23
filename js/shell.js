/* Shell: fills the side panels of whichever level template is open (L1, L2 or L3).
 * A panel opts in with data-sh="…" attributes, so the three templates share this one file and each
 * simply includes the widgets it wants. It only ever shows how much has been ANSWERED, never whether
 * an answer was right: this is an assessment and gives no feedback while answering. */
window.Shell = (function () {
  var LV = window.LEVEL || {};
  function all(k) { return document.querySelectorAll('[data-sh="' + k + '"]'); }
  function text(k, v) { all(k).forEach(function (n) { n.textContent = v; }); }
  function html(k, v) { all(k).forEach(function (n) { n.innerHTML = v; }); }

  function update(d) {
    var cm = d.cur, per = d.per, now = per[cm], next = per[cm < 0 ? 0 : cm + 1];  /* next is undefined after the last milestone */
    text('pct', d.pct + '%');
    text('answered', d.answered);
    text('total', d.total);
    text('of', d.answered + ' of ' + d.total);
    text('earned', d.earned);
    text('earned-of', d.earned + ' / ' + per.length);
    text('ms-done', per.filter(function (p) { return p.earned; }).length + ' / ' + per.length);
    all('bar').forEach(function (n) { n.style.width = d.pct + '%'; });
    all('ring').forEach(function (n) { n.style.setProperty('--p', d.pct * 3.6 + 'deg'); n.style.setProperty('--pct', d.pct); });

    /* where the learner is now */
    var where = cm < 0 ? 'Get ready' : cm >= per.length ? 'All done' : now.name;
    text('where', where);
    text('where-zone', cm < 0 ? 'Meet your lab team' : cm >= per.length ? 'Challenge complete' : now.zone);
    text('step', d.kind === 'q' ? 'Question ' + d.qNum + ' of ' + d.total : d.kind === 'badge' ? 'Badge earned' : d.kind === 'report' ? 'Your results' : d.kind === 'title' ? 'Ready to start' : 'Listen to your friend');
    text('qnum', d.qNum ? d.qNum : '–');

    /* what comes next */
    var done = !next;
    text('next', done ? 'Your results' : next.name);
    text('next-meta', done ? 'Challenge finished' : next.total + ' questions · ' + next.zone);
    text('next-ilm', done ? '' : next.ilm);
    text('next-min', done ? '' : '~ ' + Math.max(2, next.total * 2) + ' min');

    /* achievements: the five badges, grey until earned */
    html('ach', per.map(function (p, i) {
      return '<figure class="' + (p.earned ? 'is-got' : 'is-lock') + '">' + d.badge(i, p.earned) + '<figcaption>' + d.esc(p.badge.replace(' Badge', '')) + '</figcaption></figure>';
    }).join(''));

    /* milestone list */
    html('ms', per.map(function (p, i) {
      var st = p.earned ? 'is-done' : i === cm ? 'is-cur' : 'is-todo';
      return '<li class="' + st + '"><span class="n">' + (p.earned ? '✓' : i + 1) + '</span><span><b>' + d.esc(p.name) + '</b><small>' + d.esc(p.zone) + '</small></span><em>' + p.answered + '/' + p.total + '</em></li>';
    }).join(''));

    /* segmented donut: one arc per milestone, filled by how much of it is answered (L3) */
    all('donut').forEach(function (n) {
      var tot = d.total, a = 0, stops = [], cols = LV.segColors || ['#35e0f0', '#4d8dff', '#a47cff', '#ffb347', '#ff5fa2', '#ff8a2b'];
      per.forEach(function (p, i) {
        var w = p.total / tot * 360, fill = w * (p.answered / p.total);
        stops.push(cols[i] + ' ' + a + 'deg ' + (a + fill) + 'deg');
        stops.push('rgba(255,255,255,.10) ' + (a + fill) + 'deg ' + (a + w - 3) + 'deg');
        stops.push('transparent ' + (a + w - 3) + 'deg ' + (a + w) + 'deg');
        a += w;
      });
      n.style.background = 'conic-gradient(' + stops.join(',') + ')';
    });
    html('legend', per.map(function (p, i) {
      var cols = LV.segColors || ['#35e0f0', '#4d8dff', '#a47cff', '#ffb347', '#ff5fa2', '#ff8a2b'];
      return '<li><i style="background:' + cols[i] + '"></i><span>' + d.esc(p.name) + '</span><em>' + p.answered + '/' + p.total + '</em></li>';
    }).join(''));
  }
  /* any button with data-pop="id" toggles that panel; an outside click or Esc closes it */
  function pops() {
    var open = null;
    function back(p, on) { var b = document.getElementById(p.id + 'Back'); if (b) b.hidden = !on; }
    function close() { if (!open) return; open.panel.hidden = true; back(open.panel, false); open.btn.setAttribute('aria-expanded', 'false'); open = null; }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pop]');
      if (b) {
        var p = document.getElementById(b.getAttribute('data-pop')), was = open && open.panel === p; close();
        if (p && !was) { p.hidden = false; back(p, true); b.setAttribute('aria-expanded', 'true'); open = { panel: p, btn: b }; }
        return;
      }
      if (open && !open.panel.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  pops();
  return { update: update };
})();
