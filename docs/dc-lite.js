/*
 * dc-lite — a small runtime that runs a .dc.html component (the format of the design mockup)
 * as a normal web page: {{holes}}, <sc-if>, <sc-for>, on* events, ref callbacks, setState,
 * componentDidMount / componentDidUpdate / componentWillUnmount.
 * Keyed by template position, so elements keep their identity (scroll, focus, animations).
 */
(function (global) {
  'use strict';

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var EVENT_MAP = { doubleclick: 'dblclick' };
  var nextId = 1;

  // ---------- template compilation ----------
  function parseParts(str) {
    var parts = [], last = 0, m;
    HOLE.lastIndex = 0;
    while ((m = HOLE.exec(str))) {
      if (m.index > last) parts.push(str.slice(last, m.index));
      parts.push({ e: m[1] });
      last = m.index + m[0].length;
    }
    if (last < str.length) parts.push(str.slice(last));
    return parts;
  }
  function hasHole(parts) { return parts.some(function (p) { return typeof p === 'object'; }); }

  function compileNodes(nodes) {
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var c = compile(nodes[i]);
      if (c) out.push(c);
    }
    return out;
  }
  function compile(n) {
    if (n.nodeType === 3) {
      var t = n.nodeValue;
      if (!t.trim() && /\n/.test(t)) return null; // formatting whitespace between tags
      return { k: 't', id: nextId++, parts: parseParts(t) };
    }
    if (n.nodeType !== 1) return null;
    var tag = n.localName;
    if (tag === 'sc-if') return { k: 'if', id: nextId++, e: exprOf(n.getAttribute('value')), kids: compileNodes(n.childNodes) };
    // key="id": rows are matched by item.id instead of position, so adding or removing a row at the top
    // does not rewrite every other row (images, GIF canvases and focus stay with their row).
    if (tag === 'sc-for') return { k: 'for', id: nextId++, e: exprOf(n.getAttribute('list')), as: n.getAttribute('as') || 'item', key: n.getAttribute('key') || '', kids: compileNodes(n.childNodes) };
    var d = { k: 'e', id: nextId++, tag: tag, ns: n.namespaceURI, attrs: [], events: [], ref: null, kids: compileNodes(n.childNodes) };
    for (var i = 0; i < n.attributes.length; i++) {
      var a = n.attributes[i], name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      var parts = parseParts(a.value);
      if (name === 'ref') { d.ref = exprOf(a.value); continue; }
      var evName = name.indexOf('data-dc-on') === 0 ? name.slice(10) : name.length > 2 && name.indexOf('on') === 0 ? name.slice(2) : '';
      if (evName && parts.length === 1 && typeof parts[0] === 'object') {
        var ev = evName.toLowerCase();
        d.events.push({ type: EVENT_MAP[ev] || ev, e: parts[0].e });
        continue;
      }
      d.attrs.push({ name: name, ns: a.namespaceURI, parts: parts, dyn: hasHole(parts) });
    }
    return d;
  }
  function exprOf(v) { var m = /\{\{\s*([^}]+?)\s*\}\}/.exec(v || ''); return m ? m[1] : (v || ''); }

  // ---------- evaluation ----------
  function lookup(expr, scope) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    var path = expr.split('.'), v;
    var head = path[0];
    for (var s = scope; s; s = s.parent) {
      if (s.vars && Object.prototype.hasOwnProperty.call(s.vars, head)) { v = s.vars[head]; break; }
    }
    for (var i = 1; i < path.length && v != null; i++) v = v[path[i]];
    return v;
  }
  function interp(parts, scope) {
    if (parts.length === 1 && typeof parts[0] === 'object') return lookup(parts[0].e, scope);
    var s = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (typeof p === 'string') s += p;
      else { var v = lookup(p.e, scope); if (v != null && v !== false) s += v; }
    }
    return s;
  }

  // ---------- render to virtual nodes ----------
  function render(descs, scope, keyPrefix, out) {
    for (var i = 0; i < descs.length; i++) {
      var d = descs[i];
      if (d.k === 'if') {
        if (lookup(d.e, scope)) render(d.kids, scope, keyPrefix, out);
      } else if (d.k === 'for') {
        var list = lookup(d.e, scope) || [];
        for (var j = 0; j < list.length; j++) {
          var vars = {}; vars[d.as] = list[j];
          var kv = d.key && list[j] != null ? list[j][d.key] : null;
          render(d.kids, { vars: vars, parent: scope }, keyPrefix + d.id + ':' + (kv != null ? '#' + kv : j) + '/', out);
        }
      } else if (d.k === 't') {
        var tv = interp(d.parts, scope);
        out.push({ t: true, key: keyPrefix + d.id, text: tv == null || tv === false ? '' : String(tv) });
      } else {
        var v = { key: keyPrefix + d.id, d: d, attrs: {}, events: {}, ref: d.ref ? lookup(d.ref, scope) : null, kids: [] };
        for (var a = 0; a < d.attrs.length; a++) {
          var at = d.attrs[a];
          v.attrs[at.name] = at.dyn ? interp(at.parts, scope) : at.parts.join('');
        }
        for (var e = 0; e < d.events.length; e++) v.events[d.events[e].type] = lookup(d.events[e].e, scope);
        render(d.kids, scope, keyPrefix, v.kids);
        out.push(v);
      }
    }
    return out;
  }

  // ---------- DOM patching ----------
  function setAttr(el, name, val, tag) {
    var prev = el.__a ? el.__a[name] : undefined;
    if (el.__a && prev === val && name in el.__a) return;
    (el.__a || (el.__a = {}))[name] = val;
    var isForm = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (isForm && name === 'value') { var s = val == null ? '' : String(val); if (el.value !== s) el.value = s; return; }
    if (isForm && name === 'checked') { el.checked = !!val && val !== 'false'; return; }
    if (typeof val === 'boolean' && name.indexOf('aria-') !== 0 && name.indexOf('data-') !== 0) {
      if (val) el.setAttribute(name, ''); else el.removeAttribute(name);
      return;
    }
    if (val == null) { el.removeAttribute(name); return; }
    el.setAttribute(name, String(val));
  }
  function create(v) {
    if (v.t) { var tn = document.createTextNode(v.text); tn.__k = v.key; return tn; }
    var el = v.d.ns && v.d.ns !== 'http://www.w3.org/1999/xhtml' ? document.createElementNS(v.d.ns, v.d.tag) : document.createElement(v.d.tag);
    el.__k = v.key;
    patchEl(el, v);
    if (typeof v.ref === 'function') { el.__ref = v.ref; v.ref(el); }
    return el;
  }
  function patchEl(el, v) {
    var tag = v.d.tag;
    for (var name in v.attrs) setAttr(el, name, v.attrs[name], tag);
    if (el.__a) for (var old in el.__a) if (!(old in v.attrs)) { el.removeAttribute(old); delete el.__a[old]; }
    var h = el.__h || (el.__h = {});
    for (var type in v.events) {
      if (!(type in h)) {
        (function (t) { el.addEventListener(t, function (ev) { var f = el.__h[t]; if (typeof f === 'function') f(ev); }); })(type);
      }
      h[type] = v.events[type];
    }
    if (tag === 'textarea') { patchChildren(el, []); if (!('value' in v.attrs) && v.kids.length) { var tx = v.kids.map(function (k) { return k.text || ''; }).join(''); setAttr(el, 'value', tx, tag); } return; }
    patchChildren(el, v.kids);
  }
  function dispose(node) {
    if (node.nodeType !== 1) return;
    if (node.__ref) { try { node.__ref(null); } catch (e) { /* ignore */ } }
    for (var c = node.firstChild; c; c = c.nextSibling) dispose(c);
  }
  function patchChildren(parent, kids) {
    var existing = {}, c, n, nx;
    // Nodes not created by us (e.g. el.textContent = ... from component code) are dropped; the template wins.
    for (c = parent.firstChild; c; c = nx) { nx = c.nextSibling; if (c.__k) existing[c.__k] = c; else if (c.nodeType === 1 || c.nodeType === 3) parent.removeChild(c); }
    var want = [], stale = [];
    for (var i = 0; i < kids.length; i++) {
      var v = kids[i], el = existing[v.key];
      if (el) {
        delete existing[v.key];
        if (v.t) { if (el.nodeType !== 3) { stale.push(el); el = null; } else if (el.nodeValue !== v.text) el.nodeValue = v.text; }
        else if (el.nodeType !== 1 || el.localName !== v.d.tag) { stale.push(el); el = null; }
        else {
          patchEl(el, v);
          if (typeof v.ref === 'function' && el.__ref !== v.ref) { el.__ref = v.ref; v.ref(el); }
        }
      }
      want.push(el || create(v));
    }
    for (var k in existing) stale.push(existing[k]);
    for (var x = 0; x < stale.length; x++) { n = stale[x]; dispose(n); if (n.parentNode === parent) parent.removeChild(n); }
    var cur = parent.firstChild;
    for (var j = 0; j < want.length; j++) {
      if (cur === want[j]) { cur = cur.nextSibling; continue; }
      parent.insertBefore(want[j], cur);
    }
  }

  // ---------- component host ----------
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (update, cb) {
    var q = this.__q || (this.__q = []);
    q.push({ u: update, cb: cb });
    if (!this.__scheduled && this.__host) {
      this.__scheduled = true;
      var self = this;
      Promise.resolve().then(function () { self.__host.flush(); });
    }
  };

  function Host(root, tmpl, Comp, props, hooks) {
    this.root = root; this.tmpl = tmpl; this.hooks = hooks || {};
    this.c = new Comp(props || {});
    this.c.__host = this;
    if (this.hooks.init) this.hooks.init(this.c);
    // Apply setState calls made in the constructor synchronously.
    if (this.c.__q && this.c.__q.length) this.applyQueue();
    this.paint();
    if (this.c.componentDidMount) this.c.componentDidMount();
  }
  Host.prototype.applyQueue = function () {
    var c = this.c, q = c.__q || [], cbs = [];
    c.__q = [];
    for (var i = 0; i < q.length; i++) {
      var u = q[i].u;
      var patch = typeof u === 'function' ? u.call(c, c.state, c.props) : u;
      if (patch) c.state = Object.assign({}, c.state, patch);
      if (q[i].cb) cbs.push(q[i].cb);
    }
    return cbs;
  };
  Host.prototype.paint = function () {
    var vals = this.c.renderVals ? this.c.renderVals() : {};
    var vnodes = render(this.tmpl, { vars: vals, parent: null }, '', []);
    patchChildren(this.root, vnodes);
  };
  Host.prototype.flush = function () {
    var c = this.c;
    c.__scheduled = false;
    if (!c.__q || !c.__q.length) return;
    var prev = c.state;
    var cbs = this.applyQueue();
    if (c.state === prev) return;
    try { this.paint(); } catch (e) { console.error('[dc-lite] render failed', e); }
    if (this.hooks.afterUpdate) this.hooks.afterUpdate(c, prev);
    if (c.componentDidUpdate) c.componentDidUpdate(c.props, prev);
    cbs.forEach(function (f) { f(); });
  };

  /** Load a .dc.html file and mount it into `root`. hooks: { init(component), afterUpdate(component, prevState), helmet(node) → node or null } */
  function mount(url, root, hooks) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { // revalidated with ETag: a cheap 304 when unchanged
      if (!r.ok) throw new Error('Cannot load ' + url + ' (' + r.status + ')');
      return r.text();
    }).then(function (html) {
      // onClick="{{x}}" is a hook for this runtime, not an inline handler: renamed before parsing, so the browser does not
      // report every one as blocked by the Content-Security-Policy (no 'unsafe-inline').
      var doc = new DOMParser().parseFromString(html.replace(/(\s)on([a-zA-Z]+)="/g, '$1data-dc-on$2="'), 'text/html');
      var xdc = doc.querySelector('x-dc');
      var helmet = xdc.querySelector('helmet');
      if (helmet) {
        Array.prototype.slice.call(helmet.childNodes).forEach(function (n) {
          if (n.nodeType !== 1) return;
          var node = document.importNode(n, true);
          if (hooks && hooks.helmet) node = hooks.helmet(node);
          if (node) document.head.appendChild(node);
        });
        helmet.remove();
      }
      var tmpl = compileNodes(xdc.childNodes);
      var script = doc.querySelector('script[data-dc-script]');
      var props = {};
      try { props = JSON.parse(script.getAttribute('data-props') || '{}'); } catch (e) { /* none */ }
      // The class comes from <name>.logic.js (built with the page by dev/build-ui.ts), loaded as a normal script: the page
      // needs no 'unsafe-eval'. Its hash must match the script inside the page (both built from the same parts).
      return loadLogic(url).then(function (entry) {
        if (!entry || entry.hash !== fnv(script.textContent)) throw new Error(logicUrl(url) + ' is not built from the same parts as ' + url + ': run  node dev/build-ui.ts');
        var Comp = entry.make(DCLogic);
        var host = new Host(root, tmpl, Comp, props, hooks);
        global.DCLite.host = host; // handy for diagnostics in the browser console
        return host;
      });
    });
  }

  /** FNV-1a (32 bit) over the UTF-16 code units, as hex (the same as fnv() in dev/build-ui.ts). */
  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function logicUrl(url) { return url.replace(/\.dc\.html(\?.*)?$/, '.logic.js'); }
  /** Loads <name>.logic.js once with a <script> tag; it registers itself in window.DC_LOGIC['<name>.dc.html']. */
  function loadLogic(url) {
    var key = url.replace(/\?.*$/, '').split('/').pop();
    return new Promise(function (ok, fail) {
      var el = document.createElement('script');
      el.src = logicUrl(url);
      el.onload = function () { ok((global.DC_LOGIC || {})[key]); };
      el.onerror = function () { fail(new Error('Cannot load ' + el.src)); };
      document.head.appendChild(el);
    });
  }

  global.DCLite = { mount: mount, DCLogic: DCLogic };
})(window);
