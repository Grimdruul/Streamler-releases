// Shared by the overlay pages (giveaway.js, chat.js): the look from the settings (lib/overlay.ts → style) and the platform
// icons. Sets window.SDOverlay.
(function () {
  'use strict';
  var PF = { twitch: ['TW', '#9146ff', '#ffffff'], youtube: ['YT', '#ff0033', '#ffffff'], kick: ['KK', '#53fc18', '#0b1a05'], tiktok: ['TT', '#111111', '#ffffff'] };
  function rgba(hex, a) {
    var n = parseInt(String(hex || '#000000').slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + (Math.max(0, Math.min(100, a)) / 100) + ')';
  }
  /** Whether a colour is light (the shadow / outline then is dark, and the TikTok icon is inverted). */
  function isLight(hex) { var n = parseInt(String(hex).slice(1), 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) > 140; }
  /** Puts the look into CSS variables of the box: --fg, --size, --weight, --font, --rowBg, --shadow, --svgShadow; background. */
  function applyStyle(box, s) {
    var r = box.style, light = isLight(s.color);
    var dark = light ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.85)', o = '0.06em';
    r.setProperty('--fg', s.color);
    r.setProperty('--size', s.size + 'px');
    r.setProperty('--weight', s.bold ? '700' : '500');
    if (s.fontUrl) { // your font: loaded from the PC under its own name
      var ff = document.getElementById('ff') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'ff' }));
      var css = "@font-face{font-family:'SD Custom';src:url('" + s.fontUrl.replace(/'/g, '%27') + "')}";
      if (ff.textContent !== css) ff.textContent = css;
    }
    r.setProperty('--font', s.fontUrl ? "'SD Custom'" : '"' + s.font + '"');
    r.setProperty('--rowBg', rgba(s.rowBg, s.rowA));
    r.background = rgba(s.bg, s.bgA);
    r.setProperty('--shadow', s.shadow === 'shadow' ? '0 0.06em 0.18em ' + dark : s.shadow === 'outline'
      ? [o + ' 0', '-' + o + ' 0', '0 ' + o, '0 -' + o, o + ' ' + o, '-' + o + ' -' + o, o + ' -' + o, '-' + o + ' ' + o].map(function (x) { return x + ' 0 ' + dark; }).join(',') : 'none');
    r.setProperty('--svgShadow', s.shadow === 'none' ? 'none' : 'drop-shadow(0 0.05em 0.1em ' + dark + ')');
    return light;
  }
  /** The platform icon (public/platforms/<id>.svg), or a coloured badge with two letters when the file is missing. */
  function icon(pf, light) {
    var img = document.createElement('img');
    img.className = 'ico'; img.alt = '';
    img.src = 'platforms/' + pf + '.svg';
    if (pf === 'tiktok' && light) img.style.filter = 'invert(1)';
    img.onerror = function () {
      var m = PF[pf] || ['?', '#666666', '#ffffff'], c = document.createElement('span');
      c.className = 'chip'; c.textContent = m[0]; c.style.background = m[1]; c.style.color = m[2];
      if (img.parentNode) img.parentNode.replaceChild(c, img);
    };
    return img;
  }
  /** Listens to the PC: the whole state on connect and on every change (the browser reconnects by itself). */
  function listen(page, onState) {
    var es = new EventSource('/overlay/events' + (page ? '?page=' + page : ''));
    es.addEventListener('state', function (e) { try { onState(JSON.parse(e.data)); } catch (err) { /* a broken message: wait for the next */ } });
  }
  window.SDOverlay = { rgba: rgba, isLight: isLight, applyStyle: applyStyle, icon: icon, listen: listen };
})();
