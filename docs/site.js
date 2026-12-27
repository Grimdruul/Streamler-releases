// The site's page: the language, the live panel (panel.html) and the picture «What viewers see», which follows the panel's state;
// the real overlay pages draw the chat, the counters, the spinner and the donation alert in it. The tour presses the keys itself
// until the visitor does.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement, panel = $('panel'), stage = $('stage'), world = $('world'), lang = 'uk', S = null, ready = false;
  var OV = ['chat', 'counters', 'wheel', 'alerts'], ovOk = {};
  var post = function (f, m) { if (f.contentWindow) f.contentWindow.postMessage(m, '*'); };
  var press = function (what, d) { post(panel, Object.assign({ sl: 'do', what: what }, d || {})); };

  // ---- the language ----
  function setLang(l, keep) {
    lang = l; root.dataset.l = l; root.lang = l;
    document.title = l === 'uk' ? 'Streamler — пульт етеру' : 'Streamler — stream control';
    all('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    all('[data-shot]').forEach(function (i) { i.src = 'media/' + i.dataset.shot + '-' + l + '.webp'; });
    var h = $('hero'); h.poster = 'media/hero-' + l + '.webp'; h.src = 'media/hero-' + l + '.mp4';
    if (still) h.controls = true; else { var p = h.play(); if (p && p.catch) p.catch(function () { h.controls = true; }); }
    if (ready) press('lang', { lang: l });
    if (keep) try { localStorage.setItem('sl-lang', l); } catch (e) { /* not kept */ }
  }
  var asked = (/[?&]lang=(uk|en)/.exec(location.search) || [])[1], kept = null;
  try { kept = localStorage.getItem('sl-lang'); } catch (e) { /* none */ }
  all('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });

  // ---- sizes: the panel and the picture are drawn at their own size and scaled ----
  function fit() {
    var box = $('fit'), w = box.clientWidth, phone = w < 560, pw = phone ? 470 : 1080, ph = phone ? 1140 : 700, k = w / pw;
    panel.style.width = pw + 'px'; panel.style.height = ph + 'px'; panel.style.transform = 'scale(' + k + ')'; box.style.height = ph * k + 'px';
    var small = stage.clientWidth < 520; stage.classList.toggle('small', small);
    world.style.transform = 'scale(' + stage.clientWidth / (small ? 1100 : 1600) + ')';
  }
  new ResizeObserver(fit).observe($('fit')); new ResizeObserver(fit).observe(stage);

  // ---- the overlays ----
  var LOOK = { bg: '#000000', bgA: 0, rowBg: '#000000', rowA: 50, color: '#ffffff', size: 27, bold: true, font: 'Inter', shadow: 'shadow', icons: false };
  var hue = function (id, i) { var h = 0; for (var k = 0; k < id.length; k++) h = (h * 31 + id.charCodeAt(k)) % 360; return Math.round((h + i * 137.508) % 360); }; // as whHue of the dashboard
  var alertNow = null, alertT = null, seq = 0;
  function overlay(n) {
    if (!ovOk[n] || !S) return;
    var o;
    if (n === 'chat') o = { visible: S.scene !== 'BRB', demo: false, style: Object.assign({}, LOOK, { time: false, nickLine: false, top: false, edge: true, edgeSize: 25, max: 7, fadeSec: 0 }), msgs: S.msgs, fadeInMs: 0 };
    if (n === 'counters') o = { visible: S.scene === 'Gameplay', demo: false, lang: lang, rows: S.counters, style: Object.assign({}, LOOK, { size: 32, valColor: '#ffd34d' }) };
    if (n === 'alerts') o = { visible: !!alertNow, look: Object.assign({}, LOOK, { size: 50, rowBg: '#ffd34d', rowA: 100, bg: '#120d2b', bgA: 70 }), alert: alertNow };
    if (n === 'wheel') {
      var W = S.wheel, l = W.list, sp = W.spin;
      o = { visible: W.shown, demo: false, lang: lang, rot: W.rot, last: null, style: { color: '#ffffff', font: 'Inter', bg: '#000000', bgA: 0, confetti: true, sounds: false, vol: 0 },
        list: l && { id: l.id, name: l.name, items: l.items.map(function (x, i) { return { id: x.id, text: x.text, w: x.pct || 1, hue: hue(l.id, i), out: l.out.indexOf(x.id) >= 0 }; }) },
        spin: sp && { from: sp.from, to: sp.to, durationMs: sp.durationMs, itemId: sp.itemId, startedAt: sp.startLocal, agoMs: Date.now() - sp.startLocal } };
    }
    post($('ov-' + n), { sl: 'overlay', state: o });
  }
  function draw(was) {
    all('.scene').forEach(function (e) { e.classList.toggle('on', e.dataset.scene === S.scene); });
    all('#scenes li').forEach(function (e) { e.classList.toggle('on', e.dataset.scene === S.scene); });
    var off = { mic: !S.mic, game: !!S.mutes.Game, music: !S.music || S.music.muted || S.music.paused };
    all('.mix').forEach(function (e) { e.classList.toggle('off', off[e.dataset.mix]); });
    $('now').classList.toggle('off', !S.music || S.scene === 'BRB'); if (S.music) $('now').textContent = (S.music.paused ? '❚❚ ' : '♪ ') + S.music.title;
    ['chat', 'counters', 'wheel'].forEach(overlay);
    if (was) say(was);
  }

  // ---- the line under the picture ----
  var T = {
    uk: { start: 'Натисніть «Розмова» або «Спінер» на планшеті.', scene: 'OBS перемкнув сцену: ', Gameplay: 'Гра', 'Just Chatting': 'Розмова', BRB: 'Перерва', micOn: 'Мікрофон увімкнено, вас чути.', micOff: 'Мікрофон вимкнено.', gameOff: 'Звук гри вимкнено.', gameOn: 'Звук гри знову є.', cn: 'на етері: ', donation: 'Донат: алерт на етері й рядок у чаті.', wheelOn: 'Спінер на етері. Тепер «Крутити».', wheelOff: 'Спінер прибрано з етеру.', spin: 'Крутиться…', pause: 'Музика на паузі.', next: 'Грає: ' },
    en: { start: 'Press “Talk” or “Spinner” on the tablet.', scene: 'OBS switched the scene: ', Gameplay: 'Game', 'Just Chatting': 'Talk', BRB: 'Break', micOn: 'The mic is on, you are heard.', micOff: 'The mic is off.', gameOff: 'The game sound is muted.', gameOn: 'The game sound is back.', cn: 'on stream: ', donation: 'A donation: an alert on stream and a line in the chat.', wheelOn: 'The spinner is on stream. Now press “Spin”.', wheelOff: 'The spinner is off the stream.', spin: 'Spinning…', pause: 'The music is paused.', next: 'Playing: ' }
  };
  var tell = function (s) { $('tell').textContent = s; };
  function say(w) {
    var t = T[lang], cn = S.counters.filter(function (c) { return w.counters.some(function (x) { return x.id === c.id && x.value !== c.value; }); })[0];
    if (w.scene !== S.scene) tell(t.scene + (t[S.scene] || S.scene) + '.');
    else if (w.mic !== S.mic) tell(S.mic ? t.micOn : t.micOff);
    else if (!!w.mutes.Game !== !!S.mutes.Game) tell(S.mutes.Game ? t.gameOff : t.gameOn);
    else if (cn) tell('«' + cn.name + '» ' + t.cn + cn.value + '.');
    else if (w.wheel.shown !== S.wheel.shown) tell(S.wheel.shown ? t.wheelOn : t.wheelOff);
    else if (!w.wheel.spin && S.wheel.spin) tell(t.spin);
    else if (S.music && w.music && w.music.title !== S.music.title) tell(t.next + S.music.title);
    else if (S.music && w.music && !w.music.paused && S.music.paused) tell(t.pause);
  }

  // ---- a donation ----
  var GIFTS = { uk: [['MapleByte', 250, 'На каву стрімеру! ☕'], ['Ghoti', 100, 'Дякую за етер!'], ['TurboToast', 500, 'На нові шини 🚗']], en: [['MapleByte', 250, 'Coffee for the streamer! ☕'], ['Ghoti', 100, 'Thanks for the stream!'], ['TurboToast', 500, 'For new tyres 🚗']] }, gi = 0;
  function donation() {
    var g = GIFTS[lang][gi++ % 3];
    press('donation', { name: g[0], sum: g[1], text: g[2] });
    alertNow = { seq: ++seq, kind: 'mono', title: g[0], amount: g[1] + ' ₴', sub: g[2], anim: true };
    overlay('alerts'); tell(T[lang].donation);
    clearTimeout(alertT); alertT = setTimeout(function () { alertNow = null; overlay('alerts'); }, 6500);
  }

  // ---- what a button or the tour does: steps [seconds to wait after, action] ----
  var key = function (i) { return function () { press('key', { i: i }); }; };
  var DO = {
    donation: [[7, donation]],
    scene: [[3.5, function () { press('key', { i: S && S.scene === 'Just Chatting' ? 0 : 1 }); }]],
    mute: [[3.5, key(3)]],
    counter: [[1.4, key(4)], [2.6, key(4)]],
    wheel: [[1.3, key(5)], [1.6, function () { if (!S.wheel.shown) press('onAir'); }], [10.5, function () { press('spin'); }], [1.5, function () { press('back'); }]]
  };
  var TOUR = DO.scene.concat(DO.donation, DO.scene, DO.counter, [[4, key(9)]], DO.mute, DO.wheel, DO.mute, [[3.5, key(2)], [3.5, key(0)], [2.5, key(9)]], DO.donation);
  var runT = null, tour = false;
  function run(steps, i, loop) {
    if (i >= steps.length) { if (!loop) return; i = 0; }
    if (!ready || !S) { runT = setTimeout(function () { run(steps, i, loop); }, 300); return; }
    steps[i][1](); runT = setTimeout(function () { run(steps, i + 1, loop); }, steps[i][0] * 1000);
  }
  function setTour(on) {
    clearTimeout(runT); if (tour && !on || on) press('back');
    tour = on; $('tour').setAttribute('aria-pressed', String(on));
    if (on) run(TOUR, 0, true);
  }
  $('tour').addEventListener('click', function () { touched = true; setTour(!tour); if (!tour) tell(T[lang].start); });
  all('[data-do]').forEach(function (b) { b.addEventListener('click', function () { touched = true; setTour(false); run(DO[b.dataset.do], 0, false); }); });
  var touched = still || /[?&]film/.test(location.search);
  if (/[?&]film/.test(location.search)) root.classList.add('film-only');

  addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.sl) return;
    if (e.source === panel.contentWindow) {
      if (d.sl === 'panel') { var w = S; S = d.state; draw(w); }
      if (d.sl === 'ready') { ready = true; press('lang', { lang: lang }); tell(T[lang].start); }
      if (d.sl === 'touched') { touched = true; if (tour) { clearTimeout(runT); tour = false; $('tour').setAttribute('aria-pressed', 'false'); } else clearTimeout(runT); }
      return;
    }
    if (d.sl === 'overlay-ready') OV.forEach(function (n) { if (e.source === $('ov-' + n).contentWindow) { ovOk[n] = true; overlay(n); } });
  });

  // The panel loads when the demo is near; the tour starts when it is on the screen.
  var seen = false;
  function load() { if (seen) return; seen = true; panel.src = 'panel.html?lang=' + lang; OV.forEach(function (n) { $('ov-' + n).src = 'overlay/' + n + '.html'; }); }
  var on = false;
  new IntersectionObserver(function (l) { if (l[0].isIntersecting) load(); }, { rootMargin: '600px' }).observe(stage);
  new IntersectionObserver(function (l) {
    on = l[0].isIntersecting;
    if (on && !touched && !tour) setTour(true);
    if (!on && tour) { setTour(false); }
  }, { threshold: .35 }).observe(stage);

  // The game (game.js) and the sound levels.
  var lev = { mic: 0, game: 0, music: 0 }, draw1 = window.RoadwayGame($('game'));
  draw1(0);
  if (!still) (function f(t) { if (on && S && S.scene === 'Gameplay') draw1(t || 0); requestAnimationFrame(f); })();
  setInterval(function () {
    if (!on || !S) return;
    var talk = Math.sin(Date.now() / 900) > -.45;
    lev.mic = !S.mic ? 0 : talk ? .35 + Math.random() * .45 : .05; lev.game = S.mutes.Game || S.scene === 'BRB' ? 0 : .3 + Math.random() * .3; lev.music = !S.music || S.music.muted || S.music.paused ? 0 : .22 + Math.random() * .22;
    all('.mix').forEach(function (e) { e.querySelector('.bar span').style.clipPath = 'inset(0 ' + (100 - lev[e.dataset.mix] * 100) + '% 0 0)'; });
    stage.classList.toggle('live-mic', !!S.mic); stage.classList.toggle('speaks', S.mic && talk);
  }, 120);

  setLang(asked || (kept === 'uk' || kept === 'en' ? kept : /^(uk|ru|be)/i.test(navigator.language || '') ? 'uk' : 'en'));
  fit();
})();
