// «roadway.exe», the made-up game on the site's stream: a night road by the sea, 320×180 pixels scaled up without smoothing, so the
// game is pixel art and the overlays over it stay sharp. window.RoadwayGame(canvas) gives draw(ms).
(function () {
  'use strict';
  var W = 320, H = 180, HZ = 84;
  var SKY = ['#120d2b', '#1a1140', '#2a1656', '#451d6b', '#6e2776', '#a13a78', '#d6586f', '#f58a63'];
  /** The convertible from behind with its driver, 78×67: three pictures, the hair in the wind differs. */
  function car(frame) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 78; c.height = 67; g.translate(0, 5);
    var r = function (col, x, y, w, h) { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); };
    var both = function (col, x, y, w, h) { r(col, x, y, w, h); r(col, 78 - x - w, y, w, h); };
    var INK = '#17102e', i;
    // the windscreen's frame and the mirrors
    r('#8f86b5', 13, 23, 52, 1); both('#8f86b5', 12, 24, 1, 10); r('rgba(160,140,255,.16)', 13, 24, 52, 10);
    g.translate(0, -5);
    // the hair: under the helmet and out on the wind to the right
    r('#b8481c', 29, 21, 20, 5); r('#d9622b', 30, 22, 18, 3); r('#ff8b45', 32, 22, 3, 2); r('#ff8b45', 41, 23, 4, 1);
    var W3 = [[0, 0, 1, 1, 0, 0, 1, 1, 2, 2], [0, 1, 1, 0, 0, 1, 1, 0, 0, 1], [0, 0, 0, 1, 1, 1, 0, 0, 1, 1]][frame];
    for (i = 0; i < 10; i++) { r('#d9622b', 48 + i, 20 + W3[i], 1, i < 6 ? 3 : 2); r('#ff8b45', 48 + i, 20 + W3[i]); if (i < 8) r('#b8481c', 47 + i, 24 + W3[(i + 3) % 10], 1, i < 5 ? 2 : 1); }
    // the jacket: a violet bomber, gold bands on the arms, the brand's tablet on the back
    r(INK, 24, 26, 30, 1); r('#38236f', 21, 27, 36, 19); both('#2a1a57', 18, 29, 5, 17); both('#4a3190', 24, 27, 5, 2); r('#241549', 32, 25, 14, 2); r('#ffd34d', 32, 27, 14, 1);
    both('#ffd34d', 18, 33, 4, 1); both('#ffd34d', 18, 35, 4, 1); both(INK, 23, 31, 1, 15);
    r('#ffffff', 34, 30, 10, 10); r('#4a32c8', 35, 31, 8, 8); r('#ffffff', 36, 32, 2, 2); r('#ffffff', 40, 32, 2, 2); r('#ffffff', 36, 36, 2, 2); r('#ff4d5e', 40, 36, 2, 2);
    // the helmet with small ears
    both(INK, 28, 2, 6, 5); both('#efeaff', 29, 3, 4, 4); both('#ff5fd2', 30, 4, 2, 3);
    r(INK, 31, 5, 16, 1); r(INK, 28, 6, 22, 16); r(INK, 27, 9, 24, 11);
    r('#efeaff', 31, 6, 16, 1); r('#efeaff', 29, 7, 20, 14); r('#efeaff', 28, 9, 22, 10); r('#ffffff', 32, 7, 6, 2); r('#ffffff', 30, 9, 3, 4);
    r('#c4bbe6', 46, 9, 4, 10); r('#c4bbe6', 29, 19, 20, 2); r('#ffd34d', 28, 14, 22, 2); r('#5a3fe0', 28, 16, 22, 1);
    g.translate(0, 5);
    // the car
    both('#241c36', 6, 31, 10, 4); r('#241c36', 14, 35, 50, 5); both('#5b4d86', 24, 35, 7, 2); // the seats
    r('#7a62ff', 5, 38, 68, 2); r('#5a3fe0', 3, 40, 72, 11); r('#9a86ff', 4, 40, 70, 1); r('#6b51ec', 3, 42, 72, 2); r('#3b27a8', 3, 49, 72, 3); r('#b9a8ff', 8, 38, 20, 1);
    both(INK, 5, 43, 17, 6); both('#8a1433', 6, 44, 15, 4); both('#ff3d5c', 7, 44, 13, 3); both('#ff9aa8', 8, 45, 4, 1);
    r(INK, 28, 43, 22, 7); r('#efeaff', 29, 44, 20, 5); for (i = 0; i < 7; i++) r('#4a32c8', 31 + i * 2 + (i > 3 ? 2 : 0), 45, 1, 3);
    r('#c9c3dc', 2, 51, 74, 2); r('#ffffff', 6, 51, 24, 1); r('#241c36', 5, 53, 68, 3); both('#6d6590', 24, 54, 4, 2);
    both('#0d0a16', 6, 53, 13, 8); both('#2b2542', 8, 58, 9, 1);
    return c;
  }

  window.RoadwayGame = function (cv) {
    var g = cv.getContext('2d');
    var px = function (c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    // What never changes: the sky, the sun in the sea, the far shore.
    var back = document.createElement('canvas'); back.width = W; back.height = H;
    (function () {
      var b = back.getContext('2d'), r = function (c, x, y, w, h) { b.fillStyle = c; b.fillRect(x, y, w, h); }, i, x, y;
      for (i = 0; i < 8; i++) { var y0 = Math.round(Math.pow(i / 8, .8) * HZ), y1 = Math.round(Math.pow((i + 1) / 8, .8) * HZ); r(SKY[i], 0, y0, W, y1 - y0); if (i) for (x = i % 2; x < W; x += 2) r(SKY[i - 1], x, y0, 1, 1); }
      for (i = 0; i < 46; i++) { x = Math.floor(Math.abs(Math.sin(i * 12.99) * 43758.5) % W); y = Math.floor(Math.abs(Math.sin(i * 78.23) * 12543.7) % 40); r(i % 5 ? '#8b7bd0' : '#ffffff', x, y, 1, 1); }
      for (y = -23; y <= 0; y++) { var w = Math.round(Math.sqrt(24 * 24 - y * y)); if (y > -14 && ((y + 40) % 5 === 0 || (y > -6 && y % 2 === 0))) continue; r(y < -14 ? '#fff0a8' : y < -7 ? '#ffd34d' : '#ff9d5c', 204 - w, HZ + y, w * 2, 1); }
      r('#2a1656', 0, HZ, W, H - HZ); // the sea
      for (y = HZ; y < H; y += 2) for (i = 0; i < 5; i++) { w = 4 + (y - HZ) / 3; x = 204 + ((i * 37 + y * 13) % 60 - 30) * (1 + (y - HZ) / 60); r(i % 2 ? '#a13a78' : '#6e2776', Math.round(x), y, Math.round(w), 1); }
      // the lighthouse on its cape
      for (x = 0; x < 92; x++) { var h = Math.round(9 - x / 11 + Math.sin(x / 5) * 1.5); if (h > 0) r('#1a1033', W - x, HZ - h, 1, h + 1); }
      r('#e9e2ff', 283, HZ - 32, 6, 24); r('#ff5f7a', 283, HZ - 26, 6, 4); r('#ff5f7a', 283, HZ - 16, 6, 4); r('#1a1033', 281, HZ - 33, 10, 2); r('#ffe9a8', 284, HZ - 38, 4, 5); r('#1a1033', 283, HZ - 40, 6, 2);
    })();
    // The road's middle and half width at a line, with a slow bend.
    var cars = [car(0), car(1), car(2)], bend = 0, mid = function (k) { return 150 + bend * Math.pow(1 - k, 2) * 46; }, half = function (k) { return 5 + 150 * k; };
    var palm = function (x, y, s, f) {
      var h = 34 * s, i; for (i = 0; i < h; i++) px('#120b24', x + f * Math.sin(i / h * 1.4) * 5 * s, y - i, Math.max(1, 2.4 * s), 1);
      var tx = x + f * 5 * s, ty = y - h;
      for (i = 0; i < 6; i++) { var a = -2.9 + i * .52; for (var j = 0; j < 13 * s; j++) px(i % 2 ? '#1d5b52' : '#123f42', tx + Math.cos(a) * j, ty + Math.sin(a) * j * .6 + j * j * .035 / s, Math.max(1, 2 * s), Math.max(1, 1.6 * s)); }
    };
    var lamp = function (x, y, s, f) {
      var h = 46 * s; px('#0f0a1e', x, y - h, Math.max(1, 1.6 * s), h); px('#0f0a1e', f > 0 ? x : x - 9 * s, y - h, 10 * s, Math.max(1, 1.4 * s));
      px('#ff8be0', f > 0 ? x + 5 * s : x - 9 * s, y - h + 1, 5 * s, Math.max(1, 2 * s));
    };
    return function (ms) {
      var t = ms / 1000, y, k, i; bend = Math.sin(t / 5.5);
      g.drawImage(back, 0, 0);
      if (Math.floor(t * 1.4) % 2) { px('#fff6cf', 283, HZ - 38, 6, 5); px('#ffe9a8', 262, HZ - 36, 20, 1); }
      for (y = HZ; y < H; y++) {
        k = (y - HZ + .5) / (H - HZ);
        var m = mid(k), w = half(k), z = 1 / (k + .035), s = Math.floor(z * 1.7 + t * 9), on = ((s % 2) + 2) % 2;
        px(on ? '#251543' : '#2d1a50', 0, y, m - w, 1); // the shore on the left
        px(on ? '#e9e2ff' : '#ff4f86', m - w * 1.07, y, w * 2.14, 1); // the kerb
        px(on ? '#2b2542' : '#302a49', m - w, y, w * 2, 1);
        px('#6f5fa8', m - w * .94, y, Math.max(1, w * .025), 1); px('#6f5fa8', m + w * .92, y, Math.max(1, w * .025), 1);
        if (((Math.floor(z * .9 + t * 4.8) % 2) + 2) % 2) px('#ffd34d', m - Math.max(.5, w * .018), y, Math.max(1, w * .036), 1);
      }
      for (i = 7; i >= 0; i--) { // palms and lamps, far ones first
        var p = (i + 1 - (t * .62) % 1) / 8, q = .035 + Math.pow(1 - p, 3.2) * 1.15; if (q > 1.12) continue;
        var n = Math.floor(t * .62) + i, yy = HZ + q * (H - HZ), mm = mid(Math.min(1, q)), ww = half(q);
        if (n % 2) palm(mm - ww * 1.32, yy, q * 2.1 + .12, 1); else lamp(mm - ww * 1.14, yy, q * 1.9 + .1, 1);
        if (n % 3 === 0) lamp(mm + ww * 1.14, yy, q * 1.9 + .1, -1);
      }
      // the car
      var cx = Math.round(152 + bend * -8), cy = 99 + (Math.sin(t * 17) > .55 ? 1 : 0);
      px('rgba(8,5,18,.5)', cx + 1, 163, 76, 3); g.drawImage(cars[Math.floor(t * 8) % 3], cx, cy);
    };
  };
})();
