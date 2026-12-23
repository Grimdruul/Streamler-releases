// The wheel overlay page (lib/wheel.ts has the rules; the PC sends the state as Server-Sent Events): the sectors of the
// values still in this round, the pointer on top with the value it points at written above it, the spin (smooth stop,
// a click for every sector passing the pointer), then a fanfare with confetti. The sounds are made here (Web Audio), so
// they stay in step with the wheel; OBS plays them to you and to the stream.
(function () {
  'use strict';
  var O = window.SDOverlay; // common.js
  var box = document.getElementById('box'), cv = document.getElementById('wheel'), fx = document.getElementById('fx');
  var ctx = cv.getContext('2d'), fxc = fx.getContext('2d');
  var state = null, shown = null, spin = null, rot = 0, hold = 0, pending = null, lastIdx = -1, label = '', winId = '';
  var DEMO_ITEMS = ['Game01', 'roadway.exe', 'GOTY Game', 'Indie Gem', 'Backlog Game', 'Boss Rush', 'Retro Night', 'Chat picks'];

  // ---- sounds ----
  var ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function vol() { return shown && shown.style.sounds ? (shown.style.vol || 0) / 100 : 0; }
  function tone(freq, start, dur, type, gain) {
    var a = audio(); if (!a || !vol()) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * vol()), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(start, dur, gain, hp) {
    var a = audio(); if (!a || !vol()) return;
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + start;
    src.buffer = b; f.type = 'highpass'; f.frequency.value = hp || 1000; g.gain.value = gain * vol();
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
  }
  var tick = function () { noise(0, 0.03, 0.6, 2500); tone(1800, 0, 0.03, 'square', 0.08); };
  function fanfare() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.35, 'triangle', 0.35); }); tone(1047, 0.44, 0.7, 'sine', 0.25); }
  function pop() { noise(0, 0.25, 1, 300); tone(160, 0, 0.18, 'sine', 0.5); }

  // ---- geometry ----
  function size() {
    var w = box.clientWidth, h = box.clientHeight, dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    if (fx.width !== Math.round(w * dpr) || fx.height !== Math.round(h * dpr)) { fx.width = Math.round(w * dpr); fx.height = Math.round(h * dpr); }
    var top = Math.max(60, h * 0.13), r = Math.max(10, Math.min(w, h - top) / 2 - 12);
    return { w: w, h: h, dpr: dpr, cx: w / 2, cy: top + (h - top) / 2, r: r, top: top };
  }
  /** The values on the wheel now: [{id, text, hue, a0, a1}] in degrees from the pointer (clockwise). */
  function sectors(src) {
    var items = (src && src.list ? src.list.items : []).filter(function (it) { return !it.out; });
    var total = items.reduce(function (a, it) { return a + it.w; }, 0) || 1, a = 0;
    return items.map(function (it) { var s = a; a += it.w / total * 360; return { id: it.id, text: it.text, hue: it.hue, a0: s, a1: a }; });
  }
  function under(secs, r) { var p = ((360 - r) % 360 + 360) % 360; for (var i = 0; i < secs.length; i++) if (p >= secs[i].a0 && p < secs[i].a1) return i; return secs.length - 1; }
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };

  function draw() {
    var g = size(), src = shown, secs = sectors(src), st = src ? src.style : { color: '#ffffff', font: 'Segoe UI' };
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    ctx.clearRect(0, 0, g.w, g.h);
    if (!secs.length) return;
    var font = st.fontUrl ? "'SD Custom'" : '"' + st.font + '"';
    ctx.save(); ctx.translate(g.cx, g.cy);
    // shadow ring
    ctx.beginPath(); ctx.arc(0, 0, g.r + 6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    secs.forEach(function (s, i) {
      var a0 = (s.a0 + rot - 90) * Math.PI / 180, a1 = (s.a1 + rot - 90) * Math.PI / 180;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, g.r, a0, a1); ctx.closePath();
      var win = winId && s.id === winId && hold > Date.now();
      ctx.fillStyle = 'hsl(' + s.hue + ', 72%, ' + (win ? 62 : 50) + '%)'; ctx.fill();
      ctx.lineWidth = Math.max(1, g.r / 160); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
      // the text along the radius, smaller in narrow sectors, none when too small to read
      var span = (s.a1 - s.a0) * Math.PI / 180, mid = (a0 + a1) / 2;
      var fs = Math.min(g.r * 0.11, 2 * g.r * 0.62 * Math.sin(Math.min(span, Math.PI) / 2) * 0.62);
      ctx.save(); ctx.rotate(mid); ctx.font = '700 ' + fs + 'px ' + font + ', sans-serif';
      var maxW = g.r * 0.72, txt = s.text, w = ctx.measureText(txt).width;
      if (w > maxW) { fs = fs * maxW / w; ctx.font = '700 ' + fs + 'px ' + font + ', sans-serif'; }
      if (fs >= 9) {
        // On the left half the text is turned over, so that it never stands upside down.
        var left = Math.cos(mid) < 0;
        if (left) ctx.rotate(Math.PI);
        ctx.textAlign = left ? 'left' : 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = fs * 0.25;
        ctx.fillText(txt, left ? -g.r * 0.9 : g.r * 0.9, 0);
      }
      ctx.restore();
    });
    // hub
    ctx.beginPath(); ctx.arc(0, 0, g.r * 0.09, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = g.r * 0.02; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
    ctx.restore();
    // pointer
    var pw = g.r * 0.09;
    ctx.beginPath(); ctx.moveTo(g.cx - pw, g.cy - g.r - pw * 1.1); ctx.lineTo(g.cx + pw, g.cy - g.r - pw * 1.1); ctx.lineTo(g.cx, g.cy - g.r + pw * 0.9); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke();
    // the value under the pointer, above it
    var i = under(secs, rot); label = secs[i] ? secs[i].text : '';
    var lf = Math.min(g.top * 0.5, g.w * 0.07);
    ctx.font = '800 ' + lf + 'px ' + font + ', sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var lw = ctx.measureText(label).width; if (lw > g.w * 0.94) { lf = lf * g.w * 0.94 / lw; ctx.font = '800 ' + lf + 'px ' + font + ', sans-serif'; }
    ctx.fillStyle = st.color; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = lf * 0.2;
    ctx.fillText(label, g.cx, g.cy - g.r - pw * 1.1 - lf * 0.75); ctx.shadowBlur = 0;
    return { secs: secs, i: i };
  }

  // ---- confetti ----
  var bits = [];
  function confetti() {
    var g = size(), cols = ['#ff4757', '#ffa502', '#2ed573', '#1e90ff', '#ff6b81', '#eccc68', '#a29bfe'];
    for (var k = 0; k < 2; k++) for (var i = 0; i < 90; i++) {
      var left = k === 0, ang = (left ? -60 : -120) + (Math.random() * 40 - 20);
      var sp = g.h * (0.012 + Math.random() * 0.014);
      bits.push({ x: left ? g.w * 0.08 : g.w * 0.92, y: g.h * 0.95, vx: Math.cos(ang * Math.PI / 180) * sp, vy: Math.sin(ang * Math.PI / 180) * sp, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, s: 5 + Math.random() * 7, c: cols[i % cols.length], life: 1 });
    }
  }
  function drawFx() {
    var g = size();
    fxc.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); fxc.clearRect(0, 0, g.w, g.h);
    bits = bits.filter(function (b) { return b.life > 0 && b.y < g.h + 20; });
    bits.forEach(function (b) {
      b.x += b.vx; b.y += b.vy; b.vy += g.h * 0.00045; b.vx *= 0.995; b.r += b.vr; b.life -= 0.004;
      fxc.save(); fxc.translate(b.x, b.y); fxc.rotate(b.r); fxc.globalAlpha = Math.max(0, Math.min(1, b.life * 2)); fxc.fillStyle = b.c; fxc.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); fxc.restore();
    });
  }

  // ---- the loop ----
  function frame() {
    var now = Date.now();
    if (spin) {
      var t = Math.min(1, (now - spin.start) / spin.durationMs);
      rot = spin.from + (spin.to - spin.from) * ease(t);
      var d = draw();
      if (d && d.i !== lastIdx) { if (lastIdx !== -1) tick(); lastIdx = d.i; }
      if (t >= 1) { // stopped: fanfare, confetti, the winner lit for a moment, then the new state
        winId = spin.itemId; spin = null; hold = now + 3200;
        if (shown && shown.visible) { fanfare(); if (shown.style.confetti) { setTimeout(pop, 0); confetti(); } }
      }
    } else {
      if (pending && hold <= now) { apply(pending); pending = null; }
      draw();
    }
    if (bits.length) drawFx(); else { var g = size(); fxc.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); fxc.clearRect(0, 0, g.w, g.h); }
    requestAnimationFrame(frame);
  }

  function apply(o) {
    shown = o;
    if (o.style) { box.style.background = O.rgba(o.style.bg, o.style.bgA); if (o.style.fontUrl) O.applyStyle(document.createElement('div'), { color: '#ffffff', size: 16, bold: true, font: o.style.font, fontUrl: o.style.fontUrl, rowBg: '#000000', rowA: 0, bg: '#000000', bgA: 0, shadow: 'none' }); }
    box.classList.toggle('on', !!o.visible);
    if (o.spin && (!spin || spin.startedAt !== o.spin.startedAt)) {
      spin = { from: o.spin.from, to: o.spin.to, durationMs: o.spin.durationMs, itemId: o.spin.itemId, startedAt: o.spin.startedAt, start: Date.now() - o.spin.agoMs };
      lastIdx = -1; winId = '';
      if (o.spin.agoMs >= o.spin.durationMs) { rot = o.spin.to; spin = null; }
    } else if (!o.spin && !spin) rot = o.rot || 0;
  }

  function onState(o) {
    state = o;
    setDemo(!!o.demo);
    if (o.demo) { if (shown) { shown.style = o.style; shown.visible = true; box.style.background = O.rgba(o.style.bg, o.style.bgA); } return; }
    // During the spin and the moment after it, keep the wheel as it was (the winner is still on it); then take the new state.
    if (spin || hold > Date.now()) { pending = o; if (o.style && shown) { shown.style = o.style; } if (!o.visible) { apply(o); pending = null; } return; }
    apply(o);
  }

  // ---- demo: a made-up list, a spin every 8 s ----
  var demoT = null, demoOut = [];
  function demoState(sp) {
    var items = DEMO_ITEMS.map(function (t, i) { return { id: 'd' + i, text: t, w: 1, hue: Math.round((40 + i * 137.508) % 360), out: demoOut.indexOf('d' + i) >= 0 }; });
    return { visible: true, demo: true, lang: state.lang, list: { id: 'demo', name: 'Demo', items: items }, rot: rot % 360, spin: sp || null, last: null, style: state.style };
  }
  function demoSpin() {
    if (spin || hold > Date.now()) return;
    var rem = DEMO_ITEMS.map(function (_, i) { return 'd' + i; }).filter(function (id) { return demoOut.indexOf(id) < 0; });
    if (rem.length < 2) { demoOut = []; apply(demoState()); return; }
    var secs = sectors(demoState()), k = Math.floor(Math.random() * secs.length), s = secs[k];
    var point = s.a0 + (s.a1 - s.a0) * (0.15 + 0.7 * Math.random()), want = ((360 - point) % 360 + 360) % 360, base = ((rot % 360) + 360) % 360;
    var dur = 4000 + Math.random() * 2000, to = rot + (3 + Math.round(dur / 1000)) * 360 + (((want - base) % 360) + 360) % 360;
    apply(demoState({ from: rot, to: to, durationMs: Math.round(dur), itemId: s.id, startedAt: Date.now(), agoMs: 0 }));
    demoOut.push(s.id);
    pending = demoState();
  }
  function setDemo(on) {
    if (on && !demoT) { demoOut = []; apply(demoState()); demoT = setInterval(demoSpin, 8000); setTimeout(demoSpin, 800); }
    if (!on && demoT) { clearInterval(demoT); demoT = null; spin = null; hold = 0; pending = null; bits = []; }
  }

  requestAnimationFrame(frame);
  O.listen('wheel', onState);
})();
