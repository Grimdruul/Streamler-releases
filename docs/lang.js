// The language of a page with text only (privacy.html): from the address, else what was chosen on the site, else the browser's.
(function () {
  'use strict';
  var root = document.documentElement, all = document.querySelectorAll('[data-lang]'), kept = '';
  try { kept = localStorage.getItem('sl-lang') || ''; } catch (e) { /* no storage */ }
  function set(l, keep) {
    root.lang = l; root.dataset.l = l;
    all.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    if (keep) try { localStorage.setItem('sl-lang', l); } catch (e) { /* no storage */ }
  }
  all.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.lang, true); }); });
  var asked = (/[?&]lang=(uk|en)/.exec(location.search) || [])[1];
  set(asked || (kept === 'uk' || kept === 'en' ? kept : /^(uk|ru|be)/i.test(navigator.language || '') ? 'uk' : 'en'));
})();
