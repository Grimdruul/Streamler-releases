// The chat overlay page (lib/chat-overlay.ts has the rules; the PC sends the latest messages as Server-Sent Events).
// Messages are kept by id: a new one slides in, a deleted one (or one past "Messages on screen")
// folds away; in silence the oldest one goes slowly, one at a time ("Remove one by one after silence"). The first state after the page loads (OBS loads it each time the overlay is shown) appears without sliding.
(function () {
  'use strict';
  var O = window.SDOverlay; // common.js
  var frame = document.getElementById('frame'), box = document.getElementById('box'), list = document.getElementById('list');
  var els = {}, state = null, light = true, first = true;
  var shown = [], fadeT = null; // the ids on screen, oldest first; the clock of "Remove one by one after silence"

  function makeMsg(m) {
    var el = document.createElement('div'), line = !!state.style.nickLine;
    el.className = 'msg enter' + (line ? ' nick-line' : '');
    // «Нік окремим рядком»: the time, the icon and the name in a head line, the text in its own block below (no colon).
    var head = line ? document.createElement('div') : el, body = line ? document.createElement('div') : el;
    if (line) { head.className = 'head'; body.className = 'body'; el.appendChild(head); el.appendChild(body); }
    if (state.style.time) { var t = document.createElement('span'); t.className = 'time'; t.textContent = m.time; head.appendChild(t); }
    if (state.style.icons) head.appendChild(O.icon(m.platform, light));
    var n = document.createElement('span'); n.className = 'nick'; n.textContent = m.name; if (m.color) n.style.color = m.color;
    head.appendChild(n);
    if (!line) el.appendChild(document.createTextNode(': '));
    (m.parts || []).forEach(function (p) {
      if (p.t === 'text') body.appendChild(document.createTextNode(p.v));
      else if (p.t === 'img') { var i = document.createElement('img'); i.className = 'emote'; i.src = p.src; i.alt = p.v; i.title = p.v; body.appendChild(i); }
      else if (p.t === 'gif') { var g = document.createElement('img'); g.className = 'gif'; g.src = p.src; g.alt = p.v || 'GIF'; body.appendChild(g); }
    });
    return el;
  }
  function drop(id, slow) {
    var el = els[id]; if (!el) return;
    delete els[id];
    if (slow) el.classList.add('slow');
    el.style.maxHeight = el.scrollHeight + 'px'; // from its height down to nothing
    void el.offsetHeight;
    el.classList.add('leave');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, slow ? 900 : 400);
  }
  /** In ms the oldest message goes, then the next one every fadeSec (each new state sets this clock again). */
  function fadeNext(ms) {
    clearTimeout(fadeT); fadeT = null;
    if (!(state.style.fadeSec > 0) || !shown.length) return;
    fadeT = setTimeout(function () {
      var id = shown.shift(); drop(id, true);
      demoMsgs = demoMsgs.filter(function (m) { return m.id !== id; });
      fadeNext(state.style.fadeSec * 1000);
    }, Math.max(0, ms));
  }

  /** Puts the messages in order (oldest first; with "Newest on top" newest first), sliding new ones in. */
  function render(msgs) {
    var s = state.style, keep = {}, order = [], fresh = [];
    var sig = [s.time, s.icons, s.nickLine].join(); // a change of these rebuilds the rows
    if (list._sig !== sig) { Object.keys(els).forEach(function (id) { var el = els[id]; delete els[id]; if (el.parentNode) el.parentNode.removeChild(el); }); list._sig = sig; }
    msgs.forEach(function (m) {
      keep[m.id] = true;
      var el = els[m.id];
      if (!el) { el = els[m.id] = makeMsg(m); fresh.push(el); }
      order.push(el);
    });
    Object.keys(els).forEach(function (id) { if (!keep[id]) drop(id); });
    shown = msgs.map(function (m) { return m.id; });
    if (s.top) order.reverse();
    var prev = null;
    order.forEach(function (el) {
      var want = prev ? prev.nextSibling : list.firstChild;
      while (want && want !== el && want.classList.contains('leave')) want = want.nextSibling;
      if (want !== el) list.insertBefore(el, prev ? prev.nextSibling : list.firstChild);
      prev = el;
    });
    if (first) fresh.forEach(function (el) { el.classList.remove('enter'); });
    else if (fresh.length) { void list.offsetHeight; requestAnimationFrame(function () { fresh.forEach(function (el) { el.classList.remove('enter'); }); }); }
  }

  function layout(s) {
    light = O.applyStyle(box, s);
    box.classList.toggle('top', !!s.top);
    frame.classList.toggle('top', !!s.top);
    frame.classList.toggle('edge', !!s.edge);
    frame.style.setProperty('--edge', (s.edgeSize || 20) + '%');
  }
  function show(o) {
    layout(o.style);
    render(o.msgs);
    fadeNext(o.fadeInMs);
    box.classList.toggle('on', !!o.visible);
    first = false;
  }

  // ---- demo: made-up messages with emotes and a GIF, one every 1.6 s; with "Remove one by one after silence" (up to
  // 30 s) a silence after every 7, long enough for three of them to go ----
  var EMO = function (id, name) { return { t: 'img', v: name, src: 'https://static-cdn.jtvnw.net/emoticons/v2/' + id + '/default/dark/2.0' }; };
  var GIF = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="135" viewBox="0 0 240 135"><rect width="240" height="135" rx="10" fill="#2b2140"/><circle cx="60" cy="68" r="22" fill="#5a3fe0"><animate attributeName="cx" values="60;180;60" dur="2s" repeatCount="indefinite"/></circle><text x="120" y="122" fill="#fff" font-family="Arial" font-size="18" text-anchor="middle">GIF</text></svg>');
  var DEMO = [
    { name: 'PixelPanda', color: '#ff7f50', platform: 'twitch', parts: [{ t: 'text', v: 'Hi chat! ' }, EMO(30259, 'HeyGuys')] },
    { name: 'NightOwl_77', color: '#1e90ff', platform: 'youtube', parts: [{ t: 'text', v: 'Що за гра сьогодні?' }] },
    { name: 'GamerGrl', color: '#ff69b4', platform: 'twitch', parts: [EMO(25, 'Kappa'), { t: 'text', v: ' nice one 😂' }] },
    { name: 'Skyline_5', color: '#9acd32', platform: 'kick', parts: [{ t: 'text', v: 'Привіт усім 👋' }] },
    { name: 'TurboTaco', color: '#daa520', platform: 'twitch', parts: [{ t: 'gif', v: 'GIF', src: GIF }] },
    { name: 'LunaLight', color: '#8a2be2', platform: 'tiktok', parts: [{ t: 'text', v: 'Цей момент був топ ' }, EMO(64138, 'SeemsGood')] },
    { name: 'Mr_Beans', color: '#00ced1', platform: 'twitch', parts: [{ t: 'text', v: 'GG ' }, EMO(41, 'Kreygasm'), EMO(41, 'Kreygasm')] }
  ];
  var demoT = null, demoN = 0, demoMsgs = [], demoQuiet = 0, demoFade = 0;
  function demoFrame() {
    var fade = state.style.fadeSec;
    if (fade !== demoFade) { demoFade = fade; demoQuiet = 0; }
    if (Date.now() < demoQuiet) return;
    var d = DEMO[demoN % DEMO.length], now = new Date(), h = now.getHours(), mm = (now.getMinutes() < 10 ? '0' : '') + now.getMinutes();
    demoMsgs.push({ id: 'demo' + demoN, user: 'demo:' + d.name, platform: state.style.allPf ? d.platform : 'twitch', name: d.name, color: d.color, parts: d.parts, time: (h < 10 ? '0' : '') + h + ':' + mm });
    demoN++;
    if (fade > 0 && fade <= 30 && demoN % DEMO.length === 0) demoQuiet = Date.now() + (fade * 3 + 1) * 1000;
    demoMsgs = demoMsgs.slice(-state.style.max);
    show({ visible: true, style: state.style, msgs: demoMsgs, fadeInMs: fade * 1000 });
  }
  function setDemo(on) {
    if (on && !demoT) { demoN = 0; demoMsgs = []; demoQuiet = 0; for (var i = 0; i < 4; i++) demoFrame(); demoT = setInterval(demoFrame, 1600); }
    if (!on && demoT) { clearInterval(demoT); demoT = null; demoMsgs = []; shown = []; clearTimeout(fadeT); Object.keys(els).forEach(function (id) { var el = els[id]; delete els[id]; if (el.parentNode) el.parentNode.removeChild(el); }); }
  }

  function onState(o) {
    state = o;
    setDemo(!!o.demo);
    if (o.demo) { layout(o.style); return; } // the next demo frame picks up the rest
    show(o);
  }
  O.listen('chat', onState);
})();
