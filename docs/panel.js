// The live panel of the site: the real dashboard (public/app) in its demo mode, no PC behind it. It tells the page around it what
// OBS would show now (a message on every change) and takes the page's wishes (a donation, a tap for the tour).
(function () {
  'use strict';
  var KEYS = [
    ['scene', { a: 'Gameplay' }, { uk: 'Гра', en: 'Game' }],
    ['scene', { a: 'Just Chatting' }, { uk: 'Розмова', en: 'Talk' }],
    ['scene', { a: 'BRB' }, { uk: 'Перерва', en: 'Break' }],
    ['audio', { input: 'Game' }, { uk: 'Звук гри', en: 'Game sound' }],
    ['counters', { cn: 'c4', step: '1' }, { uk: 'Аварії', en: 'Crashes' }],
    ['wheel', {}, { uk: 'Спінер', en: 'Spinner' }],
    ['music', {}, { uk: 'Музика', en: 'Music' }],
    ['mono', {}, { uk: 'Збір', en: 'Jar' }],
    ['clip', {}, { uk: 'Кліп', en: 'Clip' }]
  ];
  var CN = { c1: { uk: 'Обійми', en: 'Hugs' }, c3: { uk: 'Штрафи', en: 'Fines' }, c4: { uk: 'Аварії', en: 'Crashes' }, c5: { uk: 'Поїздки', en: 'Trips' }, c7: { uk: 'Смерті', en: 'Deaths' }, c8: { uk: 'Боси', en: 'Bosses' } };
  var EMO = { smile: '🙂', car: '🚗', heart: '❤️', laugh: '😂', fire: '🔥', clap: '👏', wave: '👋', sad: '😢' };
  var WH = { uk: 'Ігри', en: 'Games' };
  var lang = /[?&]lang=en/.test(location.search) ? 'en' : 'uk', comp = null, USERS = {}, last = '';
  var json = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); };

  /** The keys, the counters' and the wheel's names in the language. */
  function names(c) {
    c.state.lang = lang;
    c.state.keys = (c.state.keys || []).map(function (k, i) { var d = KEYS[i]; return d ? { a: d[0], p: Object.assign({}, d[1]), l: d[2][lang], c: k.c } : k; });
    var d = JSON.parse(JSON.stringify(c.state.cnDemo));
    d.groups.forEach(function (g) { g.counters.forEach(function (x) { if (CN[x.id]) x.name = CN[x.id][lang]; }); });
    c.state.cnDemo = d;
    c.state.whLists = c.state.whLists.map(function (l) { return l.id === 'demo1' ? Object.assign({}, l, { name: WH[lang] }) : l; });
  }
  /** The made-up chat's times end now, as a chat of a running stream. */
  function now(c) {
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(), l = c.state.msgs.length;
    c.state.msgs = c.state.msgs.map(function (x, i) { var t = (m - Math.ceil((l - i) / 4) + 1440) % 1440; return Object.assign({}, x, { time: ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2) }); });
    c.state.clockMin = m; c.state.poolIdx = 9; // from the lines about the road on
  }
  /** What the overlays show now. */
  function picture(c) {
    var s = c.state, st = s.status || {}, W = s.wheel || {}, l = c.whCurList(), M = s.music || {};
    var msgs = s.msgs.filter(function (m) { var u = USERS[m.u], q = st[m.u] || {}; return !m.kind && u && !u.bot && !q.banned && !q.timedOut; }).slice(-7).map(function (m) {
      var u = USERS[m.u];
      return { id: String(m.id), name: u.name, color: u.dark, platform: u.platform || 'twitch', time: m.time || '',
        parts: (m.parts || []).map(function (p) { return { t: 'text', v: p.t === 'e' ? ' ' + (EMO[p.v] || '') + ' ' : p.t === 'text' ? (lang === 'uk' && p.uk) || p.v || '' : '' }; }) };
    });
    return {
      scene: s.obsScene, mic: !!s.mic, mutes: s.obsMutes || {}, msgs: msgs,
      counters: c.cnData().shown.map(function (x) { return { id: x.id, name: x.name, emoji: c.cnIcon(x), value: x.value }; }),
      wheel: { shown: !!W.shown, rot: W.rot || 0, spin: W.spin || null, list: l ? { id: l.id, name: l.name, out: (W.out || {})[l.id] || [], items: l.items } : null },
      music: M.current && !M.hidden ? { title: M.current.title, paused: !!M.current.paused, muted: !!M.muted } : null
    };
  }
  function tell() {
    var p = picture(comp), t = JSON.stringify(p);
    if (t === last) return;
    last = t; parent.postMessage({ sl: 'panel', state: p }, '*');
  }
  var clock = function () { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };

  /** A tap of the tour: a ring on the button, then a real click. */
  function tap(el) {
    if (!el) return;
    var r = el.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'tour-tap'; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px';
    document.body.appendChild(d);
    setTimeout(function () { el.click(); }, 260);
    setTimeout(function () { d.remove(); }, 900);
  }
  var byText = function (root, text) { return Array.prototype.filter.call(document.querySelectorAll(root + ' button'), function (b) { return b.textContent.trim() === text; })[0]; };
  var DO = {
    key: function (d) { tap(document.querySelectorAll('.keypad button')[d.i]); },
    onAir: function () { tap(document.querySelector('.kp-box button.sw')); },
    spin: function () { tap(byText('.keypad-wrap', window.SD_STR[lang].whSpin)); },
    back: function () { if (comp.state.wheel && comp.state.wheel.shown) comp.whAct('show', false); comp.setState({ pollPanel: null }); },
    donation: function (d) {
      USERS['mono:' + d.name] = { name: d.name, dark: '#ffd34d', light: '#8a6100', badges: [] };
      comp.addMessage({ kind: 'mono', u: 'mono:' + d.name, amount: { value: d.sum, unit: '₴' }, parts: [{ t: 'text', v: d.text }], time: clock() });
    },
    // «Озвучка» reads a message (the picture of the site, dev/site-media.ts).
    voice: function (d) {
      var u = Object.keys(USERS).filter(function (k) { return USERS[k].name === 'PixelFern'; })[0];
      comp.addMessage({ u: u, parts: [{ t: 'text', v: d.text }], time: clock() });
      comp.setState({ ttsNow: { name: 'PixelFern', kind: 'chat', waiting: 2 } });
    },
    lang: function (d) { lang = d.lang === 'en' ? 'en' : 'uk'; names(comp); comp.setState({ lang: lang }); }
  };
  addEventListener('message', function (e) {
    if (e.source !== parent || !comp || !e.data || e.data.sl !== 'do' || !DO[e.data.what]) return;
    try { DO[e.data.what](e.data); } catch (err) { console.warn('demo: ' + err.message); }
  });
  // A real tap ends the page's own tour.
  ['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function (e) { if (e.isTrusted) parent.postMessage({ sl: 'touched' }, '*'); }, true); });

  Promise.all(['i18n/en', 'i18n/uk', 'shared/settings', 'shared/texts/en', 'shared/texts/uk'].map(function (f) { return json('app/' + f + '.json'); })).then(function (l) {
    window.SD_STR = { en: l[0], uk: l[1] }; window.SD_SETTINGS = l[2]; window.SD_DEFTEXTS = { en: l[3], uk: l[4] };
    return DCLite.mount('app/Main.dc.html', document.getElementById('app'), {
      init: function (c) { comp = c; USERS = c.constructor.USERS || {}; names(c); c.state.keepAwake = false; c.state.soundsOn = false; now(c); if (innerWidth < 600) c.state.chatPct = 31; },
      afterUpdate: function () { tell(); }
    });
  }).then(function () { parent.postMessage({ sl: 'ready' }, '*'); tell(); })
    .catch(function (e) { parent.postMessage({ sl: 'failed', why: e.message }, '*'); });
})();
