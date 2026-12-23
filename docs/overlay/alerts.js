// The alerts on stream (lib/alerts.ts: the PC keeps the queue and says when each one shows and hides): a donation (name, sum,
// comment, a picture or the built-in jar animation) or a reward (its text, the viewer's text, a picture or a video). A video
// loops for the alert's time; it is muted when the alert has a sound of its own.
(function () {
  'use strict';
  var O = window.SDOverlay; // common.js
  var $ = function (id) { return document.getElementById(id); };
  var box = $('box'), seq = 0;
  function picture(a) {
    var pic = $('pic'); pic.textContent = ''; pic.classList.toggle('big', a.kind === 'reward');
    if (a.media && a.media.video) {
      var v = document.createElement('video');
      v.src = a.media.url; v.autoplay = true; v.loop = true; v.playsInline = true; v.muted = !!a.media.muted;
      pic.appendChild(v);
      var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play(); }); // a browser that blocks sound: picture at least
    } else if (a.media) {
      var img = document.createElement('img'); img.alt = ''; img.src = a.media.url + (a.media.url.indexOf('?') < 0 ? '?' : '&') + 's=' + a.seq; // a GIF starts over
      pic.appendChild(img);
    } else if (a.anim) pic.appendChild($('anim').content.cloneNode(true));
  }
  function show(st) {
    if (st.look) { O.applyStyle(box, st.look); box.style.setProperty('--accent', O.rgba(st.look.rowBg, Math.max(60, st.look.rowA))); }
    var a = st.alert;
    if (!st.visible || !a) {
      box.classList.remove('on');
      var v = $('pic').querySelector('video'); if (v) setTimeout(function () { if (!box.classList.contains('on')) { v.pause(); v.removeAttribute('src'); v.load(); } }, 450);
      return;
    }
    if (a.seq === seq) return;
    seq = a.seq;
    picture(a);
    $('who').textContent = a.title;
    $('amount').textContent = a.amount || '';
    $('comment').textContent = a.sub || '';
    box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
  }
  O.listen('alerts', show);
})();
