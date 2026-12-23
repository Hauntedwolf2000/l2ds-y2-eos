/* The answer types: six classic ones plus twelve extras (see T below). Quiz.mount(host, q, order, opts) draws one question and returns a small API.
 * A response is always an array:
 *   mcq / mrq : the chosen option numbers
 *   dnd / match / sequence / cat : one entry per card = the box number it sits in, or -1 (still in the tray)
 * Every drag can also be done by tapping (or with the keyboard). There is no timer. */
window.Quiz = (function () {
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function board(q) { return q.type === 'dnd' || q.type === 'match' || q.type === 'sequence' || q.type === 'cat' || q.type === 'bin'; }
  /* ---------- extra answer types: one file of small renderers, each with its own interaction ----------
   * A type is { start(q), target(q), valid(q, r), grade?(q, r), draw(host, q, r, x) }.
   * x.set(r) saves and redraws; x.quiet(r) saves without redrawing (used while a slider is being dragged). */
  var T = {};
  function same2(a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }
  function sorted(a) { return a.slice().sort(function (p, q2) { return p - q2; }); }
  function on(host, sel, fn) { host.querySelectorAll(sel).forEach(function (n) { n.addEventListener('click', function (e) { fn(n, e); }); }); }
  function dis(x) { return x.locked ? ' disabled' : ''; }

  /* dropdown: pick the best answer for each row from a menu */
  T.dropdown = {
    start: function (q) { return q.rows.map(function () { return -1; }); },
    target: function (q) { return q.a.slice(); },
    valid: function (q, r) { return r.every(function (v) { return v >= 0; }); },
    draw: function (h, q, r, x) {
      h.innerHTML = '<div class="t-rows" data-hand>' + q.rows.map(function (row, i) {
        return '<div class="t-row"><div class="t-lab">' + esc(row) + '</div><span class="arrow" aria-hidden="true">→</span><select class="t-sel' + (r[i] >= 0 ? ' is-set' : '') + '" data-i="' + i + '" aria-label="' + esc(row) + '"' + dis(x) + '>' +
          '<option value="-1"' + (r[i] < 0 ? ' selected' : '') + ' disabled hidden>Choose…</option>' +
          q.options.map(function (o, k) { return '<option value="' + k + '"' + (r[i] === k ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div>';
      }).join('') + '</div>';
      h.querySelectorAll('select').forEach(function (s) { s.addEventListener('change', function () { var n = r.slice(); n[+s.dataset.i] = +s.value; x.set(n); }); });
    }
  };

  /* carousel: flip through the choices with the arrows, then choose one */
  T.carousel = {
    start: function () { return []; },
    target: function (q) { return [q.a]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      var u = x.ui, n = q.options.length; if (u.i == null) u.i = 0;
      var o = x.order[u.i], ch = r[0] === o;
      h.innerHTML = '<div class="t-car" data-hand><button type="button" class="t-nav" data-d="-1" aria-label="Previous choice">‹</button>' +
        '<div class="t-slide' + (ch ? ' is-on' : '') + '"><small>Choice ' + (u.i + 1) + ' of ' + n + '</small><p>' + esc(q.options[o]) + '</p>' +
        '<button type="button" class="t-pick" data-o="' + o + '"' + dis(x) + '>' + (ch ? '✓ Chosen' : 'Choose this one') + '</button></div>' +
        '<button type="button" class="t-nav" data-d="1" aria-label="Next choice">›</button></div>' +
        '<div class="t-dots" aria-hidden="true">' + x.order.map(function (oo, k) { return '<i class="' + (k === u.i ? 'is-cur ' : '') + (r[0] === oo ? 'is-on' : '') + '"></i>'; }).join('') + '</div>';
      on(h, '.t-nav', function (b) { u.i = (u.i + +b.dataset.d + n) % n; x.redraw(); });
      on(h, '.t-pick', function (b) { if (!x.locked) x.set([+b.dataset.o]); });
    }
  };

  /* venn: tap the part of the picture that matches the statement */
  T.venn = {
    start: function () { return []; },
    target: function (q) { return [q.a]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      function vt(cx, t) { var w = String(t).split(' '), m = Math.ceil(w.length / 2); return [w.slice(0, m).join(' '), w.slice(m).join(' ')].map(function (l, i) { return '<text x="' + cx + '" y="' + (172 + i * 36) + '">' + esc(l) + '</text>'; }).join(''); }
      function g(k, shape) { return '<g class="rg rg' + k + (r[0] === k ? ' is-on' : '') + '" data-k="' + k + '" tabindex="' + (x.locked ? -1 : 0) + '" role="button" aria-label="' + esc(q.options[k]) + '">' + shape + '</g>'; }
      h.innerHTML = '<svg class="t-venn" viewBox="0 0 800 380" data-hand><defs><clipPath id="vclip"><circle cx="300" cy="190" r="160"/></clipPath></defs>' +
        g(0, '<circle cx="300" cy="190" r="160"/>') + g(2, '<circle cx="500" cy="190" r="160"/>') + g(1, '<circle cx="500" cy="190" r="160" clip-path="url(#vclip)"/>') +
        vt(215, q.venn[0]) + vt(585, q.venn[1]) + '<text x="400" y="200" class="both">Both</text></svg>' +
        '<p class="t-say' + (r.length ? ' is-set' : '') + '">' + (r.length ? esc(q.options[r[0]]) : 'Tap a part of the picture to read its statement.') + '</p>';
      h.querySelectorAll('.rg').forEach(function (n) {
        function pick() { if (!x.locked) x.set([+n.dataset.k]); }
        n.addEventListener('click', pick); n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
    }
  };

  /* toggle: flip every statement to True or False */
  T.toggle = {
    start: function (q) { return q.statements.map(function () { return -1; }); },
    target: function (q) { return q.a.slice(); },
    valid: function (q, r) { return r.every(function (v) { return v >= 0; }); },
    draw: function (h, q, r, x) {
      h.innerHTML = '<div class="t-tg" data-hand>' + q.statements.map(function (s, i) {
        return '<div class="t-tgrow"><p>' + esc(s) + '</p><div class="t-seg" role="group" aria-label="' + esc(s) + '">' +
          '<button type="button" class="' + (r[i] === 1 ? 'is-on' : '') + '" data-i="' + i + '" data-v="1"' + dis(x) + '>True</button>' +
          '<button type="button" class="' + (r[i] === 0 ? 'is-on is-f' : '') + '" data-i="' + i + '" data-v="0"' + dis(x) + '>False</button></div></div>';
      }).join('') + '</div>';
      on(h, '.t-seg button', function (b) { var n = r.slice(); n[+b.dataset.i] = +b.dataset.v; x.set(n); });
    }
  };

  /* tiles: tap one big picture card */
  T.tiles = {
    start: function () { return []; },
    target: function (q) { return [q.a]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      h.innerHTML = '<div class="t-tiles" data-hand>' + x.order.map(function (o) {
        return '<button type="button" class="t-tile' + (r[0] === o ? ' is-on' : '') + '" data-o="' + o + '"' + dis(x) + '><span class="t-ico" aria-hidden="true">' + q.icons[o] + '</span><span>' + esc(q.options[o]) + '</span></button>';
      }).join('') + '</div>';
      on(h, '.t-tile', function (b) { x.set([+b.dataset.o]); });
    }
  };

  /* rows: tap the rows of a table that match the question */
  T.rows = {
    start: function () { return []; },
    target: function (q) { return q.a.slice(); },
    valid: function (q, r) { return r.length > 0; },
    grade: function (q, r) { return same2(sorted(r), sorted(q.a)); },
    draw: function (h, q, r, x) {
      h.innerHTML = '<table class="t-tbl" data-hand><thead><tr>' + q.head.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '<th class="t-tk"></th></tr></thead><tbody>' +
        q.rows.map(function (row, i) {
          var on_ = r.indexOf(i) >= 0;
          return '<tr class="' + (on_ ? 'is-on' : '') + '" data-i="' + i + '" tabindex="' + (x.locked ? -1 : 0) + '" role="button" aria-pressed="' + on_ + '">' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '<td class="t-tk">' + (on_ ? '✓' : '') + '</td></tr>';
        }).join('') + '</tbody></table>';
      h.querySelectorAll('tr[data-i]').forEach(function (tr) {
        function flip() { if (x.locked) return; var i = +tr.dataset.i, n = r.indexOf(i) >= 0 ? r.filter(function (v) { return v !== i; }) : r.concat(i); x.set(n); }
        tr.addEventListener('click', flip); tr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      });
    }
  };

  /* swipe: send each card to the left or the right (drag it, or use the two buttons) */
  T.swipe = {
    start: function (q) { return q.items.map(function () { return -1; }); },
    target: function (q) { return q.a.slice(); },
    valid: function (q, r) { return r.every(function (v) { return v >= 0; }); },
    draw: function (h, q, r, x) {
      var cur = x.order.filter(function (i) { return r[i] < 0; })[0], left = q.zones[1], right = q.zones[0];
      function col(z, cls) {
        return '<div class="t-sw__b t-sw__b--' + z + '"><h4>' + esc(q.zones[z]) + '</h4>' + q.items.map(function (_, i) { return r[i] === z ? '<button type="button" class="t-tag" data-i="' + i + '"' + dis(x) + ' title="Take back">' + esc(q.items[i]) + '</button>' : ''; }).join('') + '</div>';
      }
      h.innerHTML = '<div class="t-sw" data-hand>' + col(1) + '<div class="t-sw__mid">' +
        (cur != null ? '<span class="t-cnt">Card ' + (q.items.length - x.order.filter(function (i) { return r[i] < 0; }).length + 1) + ' of ' + q.items.length + '</span><div class="t-card" id="swCard">' + esc(q.items[cur]) + '</div>' +
          '<div class="t-go"><button type="button" class="l" data-z="1"' + dis(x) + '>← ' + esc(left) + '</button><button type="button" class="r" data-z="0"' + dis(x) + '>' + esc(right) + ' →</button></div>'
          : '<div class="t-card t-card--done">All cards sorted.<small>Tap a card in a box to take it back.</small></div>') + '</div>' + col(0) + '</div>';
      function send(z) { if (x.locked || cur == null) return; var n = r.slice(); n[cur] = z; x.set(n); }
      on(h, '.t-go button', function (b) { send(+b.dataset.z); });
      on(h, '.t-tag', function (b) { if (x.locked) return; var n = r.slice(); n[+b.dataset.i] = -1; x.set(n); });
      var card = h.querySelector('#swCard');
      if (card && !x.locked) {
        var d = null;
        card.addEventListener('pointerdown', function (e) { d = { x: e.clientX, id: e.pointerId }; try { card.setPointerCapture(e.pointerId); } catch (z) {} });
        card.addEventListener('pointermove', function (e) { if (!d) return; var app = document.getElementById('app'), k = app.getBoundingClientRect().width / app.offsetWidth, dx = (e.clientX - d.x) / k; card.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 18 + 'deg)'; });
        card.addEventListener('pointerup', function (e) { if (!d) return; var app = document.getElementById('app'), k = app.getBoundingClientRect().width / app.offsetWidth, dx = (e.clientX - d.x) / k; d = null; if (dx > 110) send(0); else if (dx < -110) send(1); else card.style.transform = ''; });
        card.addEventListener('pointercancel', function () { d = null; card.style.transform = ''; });
      }
    }
  };

  /* slider: slide to pick one of the labelled stops while a chart shows what each stop means */
  T.slider = {
    start: function () { return []; },
    target: function (q) { return [q.a]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      var n = q.stops.length, val = r.length ? r[0] : 0, mon = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
      function lit(v) { var L = q.lit[v]; return function (i) { return L.indexOf(i) >= 0; }; }
      h.innerHTML = '<div class="t-sl" data-hand><div class="t-bars" aria-hidden="true">' + q.data.map(function (v, i) { return '<i style="height:' + v + '%"></i>'; }).join('') + '</div>' +
        '<div class="t-mon" aria-hidden="true">' + mon.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' +
        '<input class="t-rng' + (r.length ? ' is-set' : '') + '" type="range" min="0" max="' + (n - 1) + '" step="1" value="' + val + '" aria-label="' + esc(q.say || 'Choose a stop') + '"' + dis(x) + '>' +
        '<div class="t-stops">' + q.stops.map(function (s, i) { return '<button type="button" data-v="' + i + '" class="' + (r.length && r[0] === i ? 'is-on' : '') + '"' + dis(x) + '>' + esc(s) + '</button>'; }).join('') + '</div></div>';
      var bars = h.querySelectorAll('.t-bars i'), rng = h.querySelector('.t-rng'), stops = h.querySelectorAll('.t-stops button');
      function paint(v, touched) { var f = lit(v); bars.forEach(function (b, i) { b.classList.toggle('on', touched && f(i)); }); stops.forEach(function (b, i) { b.classList.toggle('is-on', touched && i === v); }); rng.classList.toggle('is-set', touched); }
      paint(val, r.length === 1);
      function take() { if (x.locked) return; var v = +rng.value; paint(v, true); if (!(r.length === 1 && r[0] === v)) { r = [v]; x.quiet([v]); } }
      ['input', 'change', 'pointerup', 'keyup'].forEach(function (ev) { rng.addEventListener(ev, take); });
      on(h, '.t-stops button', function (b) { rng.value = b.dataset.v; take(); });
    }
  };

  /* sortspot: press Sort, then tap the mark that now sits first */
  T.sortspot = {
    start: function () { return []; },
    target: function (q) { var m = 0; q.values.forEach(function (v, i) { if (v > q.values[m]) m = i; }); return [m]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      var u = x.ui, idx = q.values.map(function (_, i) { return i; });
      if (u.sorted) idx.sort(function (a, b) { return q.values[b] - q.values[a]; });
      h.innerHTML = '<div class="t-ss" data-hand><button type="button" class="t-sort" id="tSort"' + dis(x) + '>' + (u.sorted ? '↺ Back to the original order' : '⇅ Sort high to low') + '</button>' +
        '<div class="t-list">' + idx.map(function (i, k) { return '<button type="button" class="t-mark' + (r[0] === i ? ' is-on' : '') + '" data-i="' + i + '"' + dis(x) + '>' + (u.sorted ? '<small>' + (k + 1) + '</small>' : '') + q.values[i] + '</button>'; }).join('') + '</div>' +
        '<p class="t-note">' + (u.sorted ? 'The marks are now in descending order.' : 'The marks are in the order they were written down.') + '</p></div>';
      on(h, '#tSort', function () { u.sorted = !u.sorted; x.redraw(); });
      on(h, '.t-mark', function (b) { x.set([+b.dataset.i]); });
    }
  };

  /* stepper: dial each number up or down */
  T.stepper = {
    start: function (q) { return q.steps.map(function () { return -1; }); },
    target: function (q) { return q.steps.map(function (s) { return s.a; }); },
    valid: function (q, r) { return r.every(function (v) { return v >= 0; }); },
    draw: function (h, q, r, x) {
      h.innerHTML = '<div class="t-st" data-hand><div class="t-data">' + esc(q.data) + '</div>' + q.steps.map(function (s, i) {
        return '<div class="t-str"><p><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></p><div class="t-num"><button type="button" data-i="' + i + '" data-d="-1" aria-label="Less"' + dis(x) + '>−</button><output aria-live="polite">' + (r[i] < 0 ? '?' : r[i]) + '</output><button type="button" data-i="' + i + '" data-d="1" aria-label="More"' + dis(x) + '>+</button></div></div>';
      }).join('') + '</div>';
      on(h, '.t-num button', function (b) { var i = +b.dataset.i, s = q.steps[i], n = r.slice(), v = r[i] < 0 ? (b.dataset.d === '1' ? 1 : 0) : r[i] + +b.dataset.d; n[i] = Math.max(0, Math.min(s.max || 20, v)); x.set(n); });
    }
  };

  /* panels: compare two pictures and tap the better one */
  T.panels = {
    start: function () { return []; },
    target: function (q) { return [q.a]; },
    valid: function (q, r) { return r.length === 1; },
    draw: function (h, q, r, x) {
      var mx = Math.max.apply(null, q.data.map(function (d) { return d.v; }));
      var body = [
        '<table class="t-mini"><tbody>' + q.data.map(function (d) { return '<tr><td>' + esc(d.n) + '</td><td>' + d.v + '</td></tr>'; }).join('') + '</tbody></table>',
        '<div class="t-mb">' + q.data.map(function (d) { return '<div><i style="height:' + Math.round(d.v / mx * 100) + '%"></i><span>' + esc(d.n) + '</span></div>'; }).join('') + '</div>'
      ];
      h.innerHTML = '<div class="t-pan" data-hand>' + x.order.map(function (o) {
        return '<button type="button" class="t-panel' + (r[0] === o ? ' is-on' : '') + '" data-o="' + o + '"' + dis(x) + '><span class="t-pt">' + esc(q.options[o]) + '</span>' + body[o] + '</button>';
      }).join('') + '</div>';
      on(h, '.t-panel', function (b) { x.set([+b.dataset.o]); });
    }
  };

  function start(q) { return T[q.type] ? T[q.type].start(q) : board(q) ? q.items.map(function () { return -1; }) : []; }
  function target(q) {
    if (T[q.type]) return T[q.type].target(q);
    if (q.type === 'bin') return q.items.map(function (_, i) { return q.a.indexOf(i) >= 0 ? 0 : -1; });
    if (q.type === 'mcq') return [q.a];
    if (q.type === 'mrq') return q.a.slice();
    if (q.type === 'dnd') return q.items.map(function (_, i) { return i === q.a ? 0 : -1; });
    if (q.type === 'cat') return q.a.slice();
    return q.items.map(function (_, i) { return i; });
  }
  function same(a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }
  function grade(q, r) {
    if (T[q.type]) return T[q.type].grade ? T[q.type].grade(q, r) : same(r, T[q.type].target(q));
    if (q.type === 'mcq') return r.length === 1 && r[0] === q.a;
    if (q.type === 'mrq') return same(r.slice().sort(), q.a.slice().sort());
    return same(r, target(q));
  }
  function valid(q, r) {
    if (T[q.type]) return T[q.type].valid(q, r);
    if (q.type === 'bin') return r.filter(function (z) { return z >= 0; }).length === q.a.length;
    if (q.type === 'mcq') return r.length === 1;
    if (q.type === 'mrq') return r.length === q.a.length;
    if (q.type === 'dnd') return r.some(function (z) { return z >= 0; });
    return r.every(function (z) { return z >= 0; });
  }

  function mount(host, q, order, opts) {
    var r = opts.resp ? opts.resp.slice() : start(q);
    var S = { sel: -1, locked: !!opts.locked, shown: opts.shown || null, bad: opts.bad || [], swallow: false };
    var drag = null, TP = T[q.type], ui = {};
    function xo() { return { set: function (n) { if (S.locked) return; r = n; changed(); redraw(); if (window.Sound) Sound.play('tap'); }, quiet: function (n) { r = n; changed(); }, redraw: redraw, locked: S.locked, ui: ui, order: order }; }

    function changed() { if (opts.onChange) opts.onChange(r.slice()); }
    function api() { return { get: function () { return r.slice(); }, valid: function () { return valid(q, r); }, grade: function () { return grade(q, r); } }; }

    /* ---------- single and multiple choice ---------- */
    function drawChoice() {
      var multi = q.type === 'mrq', need = multi ? q.a.length : 1;
      host.innerHTML = '<div class="opts" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="Answers">' + order.map(function (o, k) {
        var chosen = r.indexOf(o) >= 0, st = '';
        if (S.shown === 'show') st = target(q).indexOf(o) >= 0 ? ' is-ok' : (chosen ? ' is-bad' : ' is-dim');
        else if (S.shown === 'result') st = chosen ? (target(q).indexOf(o) >= 0 ? ' is-ok' : ' is-bad') : (target(q).indexOf(o) >= 0 ? ' is-ok' : ' is-dim');
        else if (S.bad.indexOf(o) >= 0) st = ' is-bad';
        var off = S.locked || S.bad.indexOf(o) >= 0;
        return '<label class="opt opt--' + (multi ? 'box' : 'dot') + (chosen ? ' is-on' : '') + st + '" style="--d:' + k + '"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="o" value="' + o + '"' + (chosen ? ' checked' : '') + (off ? ' disabled' : '') + '>' +
          '<span class="mark" aria-hidden="true"></span><span class="opt__t">' + esc(q.options[o]) + '</span>' + (st === ' is-ok' ? '<span class="sr"> Correct</span>' : '') + '</label>';
      }).join('') + '</div>' + (multi ? '<p class="need" id="need">Chosen ' + r.length + ' of ' + need + '</p>' : '');
      host.querySelectorAll('input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var v = +inp.value;
          if (!multi) r = [v];
          else if (inp.checked) { if (r.length >= need) { inp.checked = false; nudge(); return; } r.push(v); }
          else r = r.filter(function (x) { return x !== v; });
          changed(); drawChoice();
          var again = host.querySelector('input[value="' + v + '"]'); if (again && !again.disabled) again.focus({ preventScroll: true });
        });
      });
    }

    /* ---------- drag boards ---------- */
    function chip(i, where) {
      var st = '';
      if (S.shown && r[i] >= 0) st = r[i] === target(q)[i] ? ' is-ok' : ' is-bad';
      return '<button type="button" class="chip' + (S.sel === i ? ' is-sel' : '') + st + '" data-i="' + i + '"' + (S.locked ? ' disabled' : '') + ' aria-label="' + esc(q.items[i]) + (where >= 0 ? ', placed. Press to take back' : '') + '">' + esc(q.items[i]) + '</button>';
    }
    function zoneHtml(z, cls, label) {
      var inside = q.items.map(function (_, i) { return r[i] === z ? chip(i, z) : ''; }).join('');
      var ph = inside ? '' : '<span class="ph">' + (q.type === 'cat' || q.type === 'bin' ? 'Drop cards here' : q.type === 'sequence' ? '' : 'Drop here') + '</span>';
      return '<div class="zone ' + cls + (inside ? ' is-full' : '') + (S.sel >= 0 && !S.locked ? ' is-ready' : '') + '" data-z="' + z + '" tabindex="' + (S.locked ? -1 : 0) + '" role="button" aria-label="' + esc(label) + '">' + ph + inside + '</div>';
    }
    function drawBoard() {
      var zones = '';
      if (q.type === 'dnd') {
        zones = '<div class="gap">' + (q.pre ? '<span>' + esc(q.pre) + '</span>' : '') + zoneHtml(0, 'zone--gap', 'The box') + (q.post ? '<span>' + esc(q.post) + '</span>' : '') + '</div>';
      } else if (q.type === 'match') {
        zones = '<div class="rows">' + q.left.map(function (l, z) { return '<div class="mrow"><div class="mlabel">' + esc(l) + '</div><span class="arrow" aria-hidden="true">→</span>' + zoneHtml(z, 'zone--row', l) + '</div>'; }).join('') + '</div>';
      } else if (q.type === 'sequence') {
        zones = '<div class="cells">' + q.items.map(function (_, z) { return '<div class="cell"><b class="cell__n">' + (z + 1) + '</b>' + zoneHtml(z, 'zone--cell', 'Place ' + (z + 1)) + '<small>' + esc(q.slots && q.slots[z] || '') + '</small></div>'; }).join('') + '</div>';
      } else if (q.type === 'bin') {
        zones = '<div class="buckets buckets--one"><div class="bucket bucket--0"><h4>' + esc(q.zone) + '</h4>' + zoneHtml(0, 'zone--bucket', q.zone) + '</div></div>';
      } else {
        zones = '<div class="buckets">' + q.zones.map(function (n, z) { return '<div class="bucket bucket--' + z + '"><h4>' + esc(n) + '</h4>' + zoneHtml(z, 'zone--bucket', n) + '</div>'; }).join('') + '</div>';
      }
      var tray = order.map(function (i) { return r[i] < 0 ? chip(i, -1) : ''; }).join('');
      host.innerHTML = '<div class="board board--' + q.type + '">' + zones + '<div class="tray' + (tray ? '' : ' is-empty') + '" aria-label="Cards to place">' + (tray || '<span class="ph">All cards are placed</span>') + '</div></div>';
    }

    function place(i, z) {
      if (S.locked) return;
      if (q.type !== 'cat' && q.type !== 'bin') { // one card per box: the card that was there goes back, or swaps
        var j = -1; r.forEach(function (zz, k) { if (zz === z && k !== i) j = k; });
        if (j >= 0) r[j] = r[i];
      }
      r[i] = z; S.sel = -1; changed(); redraw(); if (window.Sound) Sound.play('drop');
    }
    function unplace(i) { if (S.locked) return; r[i] = -1; S.sel = -1; changed(); redraw(); if (window.Sound) Sound.play('tap'); }
    function tapChip(i) {
      if (S.locked) return;
      if (r[i] >= 0) return unplace(i);
      if (q.type === 'dnd' || q.type === 'bin') return place(i, 0);
      if (q.type === 'sequence') { var f = -1; for (var z = 0; z < q.items.length && f < 0; z++) if (r.indexOf(z) < 0) f = z; return f >= 0 ? place(i, f) : null; }
      S.sel = S.sel === i ? -1 : i; changed(); redraw(); if (window.Sound) Sound.play('tap');
    }
    function tapZone(z) { if (S.sel >= 0 && !S.locked) place(S.sel, z); }

    function redraw() {
      var keep = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.i;
      if (TP) TP.draw(host, q, r, xo()); else if (board(q)) drawBoard(); else drawChoice();
      if (keep != null) { var b = host.querySelector('.chip[data-i="' + keep + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    function nudge() { host.classList.remove('is-nudge'); void host.offsetWidth; host.classList.add('is-nudge'); }

    /* pointer drag with a small ghost; a short press without movement counts as a tap */
    function ghostMove(e) { var app = document.getElementById('app'), b = app.getBoundingClientRect(), k = b.width / app.offsetWidth; drag.ghost.style.left = (e.clientX - b.left) / k + 'px'; drag.ghost.style.top = (e.clientY - b.top) / k + 'px'; }
    function onDown(e) {
      var c = e.target.closest('.chip'); if (!c || S.locked || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { i: +c.dataset.i, x: e.clientX, y: e.clientY, on: false, el: c, id: e.pointerId };
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 10) return;
        drag.on = true; var g = drag.el.cloneNode(true); g.className = 'chip chip--ghost'; g.removeAttribute('data-i'); document.getElementById('app').appendChild(g); drag.ghost = g; drag.el.classList.add('is-lift');
        try { host.setPointerCapture(e.pointerId); } catch (x) {}
      }
      e.preventDefault(); ghostMove(e);
      var under = document.elementFromPoint(e.clientX, e.clientY), z = under && under.closest('.zone');
      host.querySelectorAll('.zone.is-over').forEach(function (n) { n.classList.remove('is-over'); });
      if (z && host.contains(z)) z.classList.add('is-over');
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.on) return; // a plain tap is handled by the click event
      d.ghost.remove(); host.querySelectorAll('.zone.is-over').forEach(function (n) { n.classList.remove('is-over'); });
      S.swallow = true; setTimeout(function () { S.swallow = false; }, 0);
      var under = document.elementFromPoint(e.clientX, e.clientY), z = under && under.closest('.zone'), t = under && under.closest('.tray');
      if (z && host.contains(z)) place(d.i, +z.dataset.z);
      else if (t && r[d.i] >= 0) unplace(d.i);
      else redraw();
    }
    function onClick(e) {
      if (S.swallow) return;
      var c = e.target.closest('.chip'), z = e.target.closest('.zone');
      if (c) tapChip(+c.dataset.i); else if (z) tapZone(+z.dataset.z);
    }
    function onKey(e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('zone')) { e.preventDefault(); tapZone(+e.target.dataset.z); }
    }

    if (board(q)) {
      host.addEventListener('pointerdown', onDown); host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerup', onUp); host.addEventListener('pointercancel', function (e) { if (drag && drag.ghost) drag.ghost.remove(); drag = null; redraw(); });
      host.addEventListener('click', onClick); host.addEventListener('keydown', onKey);
    }
    redraw();

    var out = api();
    out.lock = function () { S.locked = true; S.sel = -1; redraw(); };
    /* mode "result": the child's own answer marked right and wrong. mode "show": the correct answer put in place. */
    out.mark = function (mode) { S.locked = true; S.sel = -1; S.shown = mode; if (mode === 'show') r = target(q); redraw(); };
    out.markWrong = function (o) { if (S.bad.indexOf(o) < 0) S.bad.push(o); r = r.filter(function (x) { return x !== o; }); redraw(); };
    out.nudge = nudge;
    return out;
  }
  return { mount: mount, grade: grade, valid: valid, target: target, board: board, types: T };
})();
