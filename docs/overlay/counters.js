// The counters overlay page (lib/counters-overlay.ts has the rules; the PC sends the state as Server-Sent Events).
// One row per counter: the icon (an emoji or an own picture), the name and the value. Rows are kept by counter: a new one
// slides in, a gone one slides out, a changed value jumps a little.
(function () {
  'use strict';
  // The demo's made-up counters (when none are shown now): the name per language, the icon and the start value.
  var STR = {
    en: { demo: [['💀', 'Deaths', 7], ['🐉', 'Bosses', 2], ['🤗', 'Hugs', 12]] },
    uk: { demo: [['💀', 'Смерті', 7], ['🐉', 'Боси', 2], ['🤗', 'Обійми', 12]] }
  };
  var O = window.SDOverlay; // common.js
  var box = document.getElementById('box'), els = {}, state = null, first = true;

  function makeRow(r, icons) {
    var el = document.createElement('div');
    el.className = 'row enter';
    if (icons && r.img) { var im = document.createElement('img'); im.className = 'pic'; im.alt = ''; im.src = r.img; el.appendChild(im); }
    else if (icons && r.emoji) { var em = document.createElement('span'); em.className = 'emoji'; el.appendChild(em); }
    var nm = document.createElement('span'); nm.className = 'name'; el.appendChild(nm);
    var v = document.createElement('span'); v.className = 'val'; el.appendChild(v);
    el._icon = icons ? (r.img ? 'img:' + r.img : r.emoji ? 'e' : '') : '';
    return el;
  }
  function fillRow(el, r) {
    var em = el.querySelector('.emoji'), nm = el.querySelector('.name'), v = el.querySelector('.val'), val = String(r.value);
    if (em && em.textContent !== r.emoji) em.textContent = r.emoji;
    if (nm.textContent !== r.name) nm.textContent = r.name;
    if (v.textContent !== val) {
      var bump = v.textContent !== '' && !first;
      v.textContent = val;
      if (bump) { v.classList.add('bump'); clearTimeout(v._t); v._t = setTimeout(function () { v.classList.remove('bump'); }, 260); }
    }
  }
  /** Puts the rows in order, sliding new ones in and gone ones out (a row whose kind of icon changed is made anew). */
  function render(rows, icons) {
    var keep = {}, order = [];
    rows.forEach(function (r) {
      var kind = icons ? (r.img ? 'img:' + r.img : r.emoji ? 'e' : '') : '';
      var el = els[r.id];
      if (el && el._icon !== kind) { if (el.parentNode) el.parentNode.removeChild(el); el = null; }
      if (!el) { el = els[r.id] = makeRow(r, icons); el._new = true; }
      keep[r.id] = true;
      fillRow(el, r);
      order.push(el);
    });
    Object.keys(els).forEach(function (k) {
      if (keep[k]) return;
      var el = els[k]; delete els[k];
      el.classList.add('leave');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 450);
    });
    var prev = null;
    order.forEach(function (el) {
      var want = prev ? prev.nextSibling : box.firstChild;
      while (want && want !== el && want.classList.contains('leave')) want = want.nextSibling;
      if (want !== el) box.insertBefore(el, prev ? prev.nextSibling : box.firstChild);
      prev = el;
    });
    var fresh = order.filter(function (el) { return el._new; });
    if (first) { fresh.forEach(function (el) { el._new = false; el.classList.remove('enter'); }); fresh = []; }
    if (fresh.length) {
      void box.offsetHeight; // the "enter" state is drawn first, then it slides to the full row
      requestAnimationFrame(function () { fresh.forEach(function (el) { el._new = false; el.classList.remove('enter'); }); });
    }
  }
  function clearRows() { Object.keys(els).forEach(function (k) { var el = els[k]; delete els[k]; if (el.parentNode) el.parentNode.removeChild(el); }); }

  /** The look: common.js, plus the value's own colour (0.42.137; the text's when «Різні кольори» is off). */
  function look(s) { O.applyStyle(box, s); box.style.setProperty('--val', s.valColor || s.color); }
  function show(o) {
    look(o.style);
    render(o.rows, !!o.style.icons);
    box.classList.toggle('on', !!o.visible && o.rows.length > 0);
    first = false;
  }

  // ---- demo: the counters shown now (or made-up ones), one of them counting up ----
  var demoT = null, demoStep = 0;
  /** The demo's rows: from the second frame on, one counter after the other goes up by one. */
  function demoRows(o) {
    var t = STR[o.lang] || STR.en;
    var rows = o.rows.length ? o.rows : t.demo.map(function (d, i) { return { id: 'demo' + i, name: d[1], value: d[2], emoji: d[0], img: '' }; });
    var n = rows.length, s = demoStep - 1;
    return rows.map(function (r, i) { var up = s >= i ? Math.floor((s - i) / n) + 1 : 0; return { id: r.id, name: r.name, value: r.value + up, emoji: r.emoji, img: r.img }; });
  }
  function demoFrame() { show({ visible: true, rows: demoRows(state), style: state.style }); demoStep++; }
  function setDemo(on) {
    if (on && !demoT) { clearRows(); demoStep = 0; demoFrame(); demoT = setInterval(demoFrame, 1500); }
    if (!on && demoT) { clearInterval(demoT); demoT = null; clearRows(); }
  }

  function onState(o) {
    state = o;
    setDemo(!!o.demo);
    if (o.demo) { look(o.style); return; } // the next demo frame picks up the new look and the counters
    show(o);
  }

  O.listen('counters', onState);
})();
