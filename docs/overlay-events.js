// The overlay pages (public/overlay) on the site: the state comes from the page around them instead of the PC.
window.EventSource = function () {
  var on = {};
  this.addEventListener = function (n, f) { on[n] = f; };
  addEventListener('message', function (e) { if (e.source === parent && e.data && e.data.sl === 'overlay' && on.state) on.state({ data: JSON.stringify(e.data.state) }); });
  setTimeout(function () { parent.postMessage({ sl: 'overlay-ready' }, '*'); }, 0);
};
