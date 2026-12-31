(function (root) {
  'use strict';

  var PI = Math.PI;
  var TAU = PI * 2;
  var RX = 1;
  var RZ = 0.81;
  var THICK = 0.13;

  var HERO_MAX = 6;
  var PIN_MAX = 64;
  var heroCache = new Map();
  var pinCache = new Map();

  var sharedShadow = null;

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  function hexMix(a, b, t) {
    var ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
    var br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
    var r = Math.round(mix(ar, br, t));
    var g = Math.round(mix(ag, bg, t));
    var bl = Math.round(mix(ab, bb, t));
    return (r << 16) | (g << 8) | bl;
  }

  function inEllipse(x, z, shrink) {
    var k = shrink == null ? 0.94 : shrink;
    var rx = RX * k;
    var rz = RZ * k;
    return (x * x) / (rx * rx) + (z * z) / (rz * rz) <= 1;
  }

  function clampEllipse(x, z, shrink) {
    var k = shrink == null ? 0.94 : shrink;
    var rx = RX * k;
    var rz = RZ * k;
    var u = (x * x) / (rx * rx) + (z * z) / (rz * rz);
    if (u <= 1 || u < 1e-12) return [x, z];
    var s = 1 / Math.sqrt(u);
    return [x * s, z * s];
  }

  function ellipsePts(rx, rz, n, pred) {
    var pts = [];
    var i, a, x, z;
    for (i = 0; i < n; i++) {
      a = i / n * TAU;
      x = Math.sin(a) * rx;
      z = Math.cos(a) * rz;
      if (!pred || pred(x, z)) pts.push([x, z]);
    }
    return pts;
  }

  function capPoly(rx, rz, n, zCut, keepFront) {
    var pts = [];
    var i, a, a0;
    a0 = Math.acos(clamp(zCut / rz, -1, 1));
    if (keepFront) {
      for (i = 0; i <= n; i++) {
        a = mix(-a0, a0, i / n);
        pts.push([Math.sin(a) * rx, Math.cos(a) * rz]);
      }
    } else {
      for (i = 0; i <= n; i++) {
        a = mix(a0, TAU - a0, i / n);
        pts.push([Math.sin(a) * rx, Math.cos(a) * rz]);
      }
    }
    return pts;
  }

  function clipPath(points) {
    var out = [];
    var i, p;
    for (i = 0; i < points.length; i++) {
      p = clampEllipse(points[i][0], points[i][1], 0.90);
      out.push(p);
    }
    return out;
  }

  function nearCenter(x, z) {
    return (x * x) / (0.34 * 0.34) + (z * z) / (0.26 * 0.26) < 1;
  }

  function segs(s, heroN, pinN) {
    return s.hero ? heroN : pinN;
  }

  function tuft(s, x, z, h, col) {
    if (!inEllipse(x, z, 0.90)) return;
    s.line([
      [x, 0.002, z],
      [x + h * 0.18, h, z + h * 0.08],
      [x - h * 0.12, h * 0.72, z - h * 0.06]
    ], h * 0.08, col, s.hero ? 4 : 3);
  }

  function pebble(s, x, z, r, col) {
    if (!inEllipse(x, z, 0.90)) return;
    s.rock(x, 0.001, z, r, r * 0.55, r * 0.82, col);
  }

  function moss(s, x, z, r, col) {
    if (!inEllipse(x, z, 0.90)) return;
    s.orb(x, 0.008, z, r, r * 0.28, r * 0.86, col, s.hero ? 7 : 5);
  }

  function softBlot(s, x, z, rx, rz, col) {
    if (!inEllipse(x, z, 0.88)) return;
    s.orb(x, 0.003, z, rx, 0.004, rz, col, s.hero ? 8 : 6);
  }

  function scatterEdge(s, count, fn) {
    var i, a, rad, x, z, tries;
    for (i = 0; i < count; i++) {
      for (tries = 0; tries < 8; tries++) {
        a = s.rand() * TAU;
        rad = 0.52 + s.rand() * 0.40;
        x = Math.sin(a) * RX * rad;
        z = Math.cos(a) * RZ * rad;
        if (!inEllipse(x, z, 0.90) || nearCenter(x, z)) continue;
        fn(x, z, i);
        break;
      }
    }
  }

  function edgeTree(s, x, z, h, kind, col) {
    if (!inEllipse(x, z, 0.86)) return;
    if (nearCenter(x, z)) return;
    s.tree(x, 0, z, h, kind, col);
  }

  function drawChassis(s) {
    var n = segs(s, 48, 28);
    var enamelDeep = 0x102824;
    var enamelMid = 0x1a433c;
    var gold = 0xc4a05a;
    var goldLite = 0xd8b56a;
    var copper = 0xb88848;

    s.cyl(0, -0.0895, 0, RX, RX, 0.091, enamelDeep, n, RZ / RX);
    s.cyl(0, -0.106, 0, 1.005, 1.005, 0.012, gold, n, RZ / RX);
    s.cyl(0, -0.0296, 0, 0.99, 0.99, 0.0272, enamelMid, n, RZ / RX);
    s.cyl(0, -0.0116, 0, 0.96, 0.96, 0.0072, copper, n, RZ / RX);
    s.cyl(0, -0.0058, 0, 0.935, 0.935, 0.0032, goldLite, n, RZ / RX);
  }

  function topDisk(s, col, shrink) {
    var k = shrink == null ? 0.92 : Math.min(shrink, 0.92);
    s.cyl(0, 0.0002, 0, RX * k, RX * k, 0.0016, col, segs(s, 44, 26), RZ / RX);
  }

  function waterPoly(s, pts, y, deep, mid, lite) {
    if (!pts || pts.length < 3) return;
    s.slab(pts, y, 0.008, deep);
    var inner = [];
    var i, p, c;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      c = clampEllipse(p[0] * 0.82, p[1] * 0.82, 0.86);
      inner.push(c);
    }
    if (inner.length >= 3) s.slab(inner, y + 0.0046, 0.005, mid);
    var core = [];
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      core.push(clampEllipse(p[0] * 0.48, p[1] * 0.48, 0.70));
    }
    if (core.length >= 3) s.slab(core, y + 0.0088, 0.004, lite);
  }

  function waterMarks(s, y, pal, count) {
    var i, a, rad, x, z, w;
    for (i = 0; i < count; i++) {
      a = s.rand() * TAU;
      rad = 0.12 + s.rand() * 0.62;
      x = Math.sin(a) * RX * rad * 0.86;
      z = Math.cos(a) * RZ * rad * 0.86;
      if (!inEllipse(x, z, 0.84)) continue;
      w = 0.04 + s.rand() * 0.08;
      s.orb(x, y + 0.004, z, w, 0.003, w * 0.42, i % 3 ? pal.ripple : pal.lite, s.hero ? 7 : 5);
      if (s.hero && i % 4 === 0) {
        s.orb(x + 0.03, y + 0.006, z - 0.02, 0.012, 0.004, 0.010, pal.spark, 5);
      }
    }
    var stones = s.hero ? 7 : 4;
    for (i = 0; i < stones; i++) {
      a = (i + 0.3) / stones * TAU + 0.4;
      rad = 0.62 + (i % 3) * 0.08;
      x = Math.sin(a) * RX * rad;
      z = Math.cos(a) * RZ * rad;
      pebble(s, x, z, 0.028 + (i % 3) * 0.008, pal.stone);
    }
  }

  function riverRibbon(s, halfW, y, col, wander, steps) {
    var left = [];
    var right = [];
    var i, t, z, x, x2, dx, dz, L, nx, nz, pL, pR;
    var z0 = -RZ * 0.96;
    var z1 = RZ * 0.96;
    for (i = 0; i <= steps; i++) {
      t = i / steps;
      z = mix(z0, z1, t);
      x = wander(z, t);
      x2 = wander(z + 0.012, t);
      dx = x2 - x;
      dz = 0.012;
      L = Math.sqrt(dx * dx + dz * dz) || 1;
      nx = -dz / L * halfW;
      nz = dx / L * halfW;
      pL = clampEllipse(x + nx, z + nz, 0.93);
      pR = clampEllipse(x - nx, z - nz, 0.93);
      left.push(pL);
      right.push(pR);
    }
    s.slab(left.concat(right.reverse()), y, 0.007, col);
  }

  function bankScatter(s, wander, halfW, kind) {
    var i, z, x, side, px, pz, n;
    n = s.hero ? 14 : 8;
    for (i = 0; i < n; i++) {
      z = mix(-0.68, 0.68, (i + 0.5) / n);
      x = wander(z, (z + 0.68) / 1.36);
      side = i % 2 ? 1 : -1;
      px = x + side * (halfW + 0.10 + (i % 3) * 0.03);
      pz = z + (s.rand() - 0.5) * 0.04;
      if (!inEllipse(px, pz, 0.88) || nearCenter(px, pz) && Math.abs(pz) < 0.12) continue;
      if (kind === 'canal') {
        s.box(px, 0.008, pz, 0.10, 0.012, 0.08, i % 2 ? 0xb7b0a2 : 0xa39c90);
      } else if (kind === 'reed') {
        tuft(s, px, pz, 0.07 + (i % 3) * 0.015, 0x6a8a3a);
      } else {
        if (i % 3 === 0) pebble(s, px, pz, 0.03, 0x8a8474);
        else if (i % 3 === 1) tuft(s, px, pz, 0.055, 0x5d8a3c);
        else moss(s, px, pz, 0.04, 0x4d7a38);
      }
    }
  }

  function grassDress(s, pal) {
    var n = s.hero ? 26 : 14;
    scatterEdge(s, n, function (x, z, i) {
      if (i % 5 === 0) pebble(s, x, z, 0.020 + (i % 3) * 0.007, pal.stone);
      else if (i % 5 === 1) moss(s, x, z, 0.032 + (i % 2) * 0.008, pal.moss);
      else if (i % 5 === 2) {
        s.orb(x, 0.018, z, 0.038, 0.022, 0.034, i % 2 ? pal.grass : pal.grass2, s.hero ? 7 : 5);
      } else tuft(s, x, z, 0.038 + (i % 3) * 0.012, i % 2 ? pal.grass : pal.grass2);
      if (s.hero && i % 4 === 0) softBlot(s, x * 0.90, z * 0.90, 0.065, 0.046, pal.shade);
    });
    if (s.hero) {
      scatterEdge(s, 8, function (x, z, i) {
        pebble(s, x * 0.96, z * 0.96, 0.014 + (i % 3) * 0.004, hexMix(pal.stone, pal.shade, 0.25));
      });
    }
  }

  function drawTheme(s, theme) {
    var pal, i, a, x, z, n, wander;
    theme = theme || 'grass';

    if (theme === 'court') {
      topDisk(s, 0xb7b1a4);
      n = s.hero ? 9 : 6;
      for (i = 0; i < n; i++) {
        a = i / n * TAU + 0.2;
        x = Math.sin(a) * 0.62;
        z = Math.cos(a) * 0.48;
        if (!nearCenter(x, z)) s.box(x, 0.006, z, 0.16, 0.008, 0.12, i % 2 ? 0xc4beb0 : 0xaaa396, a);
      }
      scatterEdge(s, s.hero ? 10 : 6, function (x, z, i) {
        if (i % 2) pebble(s, x, z, 0.02, 0x8d877c);
        else moss(s, x, z, 0.03, 0x5a7a40);
      });
      edgeTree(s, -0.72, -0.28, 0.26, 'pine', 0x2c5a38);
      edgeTree(s, 0.70, -0.32, 0.24, 'pine', 0x335e3c);
      edgeTree(s, -0.58, -0.52, 0.22, '', 0x3d6a34);
      edgeTree(s, 0.56, -0.50, 0.20, '', 0x456e38);
      return;
    }

    if (theme === 'city') {
      topDisk(s, 0x9a958c);
      s.path(clipPath([[-0.72, -0.10], [-0.20, -0.04], [0.18, 0.02], [0.70, 0.08]]), 0.16, 0.008, 0xb0aaa0);
      s.path(clipPath([[-0.08, -0.58], [-0.02, -0.10], [0.04, 0.22], [0.10, 0.56]]), 0.12, 0.008, 0xa8a296);
      scatterEdge(s, s.hero ? 12 : 7, function (x, z, i) {
        if (i % 3 === 0) moss(s, x, z, 0.045, 0x4f7d3c);
        else if (i % 3 === 1) s.orb(x, 0.03, z, 0.05, 0.028, 0.045, 0x5d8a42, 6);
        else pebble(s, x, z, 0.02, 0x7d786e);
      });
      edgeTree(s, -0.74, 0.18, 0.22, '', 0x4a7a38);
      edgeTree(s, 0.72, -0.16, 0.20, '', 0x3f7034);
      return;
    }

    if (theme === 'garden') {
      topDisk(s, 0x6ea34c);
      s.path(clipPath([[-0.62, 0.42], [-0.28, 0.18], [0.10, 0.08], [0.46, -0.22], [0.62, -0.46]]), 0.09, 0.007, 0xc2b49a);
      s.path(clipPath([[0.58, 0.40], [0.22, 0.22], [-0.16, 0.30], [-0.50, 0.48]]), 0.07, 0.007, 0xb8aa90);
      grassDress(s, { grass: 0x5d9440, grass2: 0x7eae52, moss: 0x4a7a36, stone: 0x8a8474, shade: 0x4a6e34 });
      edgeTree(s, -0.70, -0.36, 0.24, 'willow', 0x7ea34a);
      edgeTree(s, 0.68, -0.40, 0.22, 'pink', 0xe7a0b4);
      return;
    }

    if (theme === 'grass' || theme === 'steppe') {
      pal = theme === 'steppe'
        ? { ground: 0x8aaa52, grass: 0x7a9a46, grass2: 0xa0b85c, moss: 0x6a8a3c, stone: 0x9a9070, shade: 0x6a7e3c }
        : { ground: 0x6eaa4a, grass: 0x5d9440, grass2: 0x86b85a, moss: 0x4a7a36, stone: 0x8a8474, shade: 0x4a6e34 };
      topDisk(s, pal.ground);
      grassDress(s, pal);
      if (theme === 'steppe') {
        scatterEdge(s, s.hero ? 10 : 6, function (x, z, i) {
          s.orb(x, 0.02, z, 0.018, 0.016, 0.018, i % 2 ? 0xd8c45a : 0xc86a78, 5);
        });
      }
      return;
    }

    if (theme === 'pine' || theme === 'forest') {
      topDisk(s, 0x3f6a38);
      grassDress(s, { grass: 0x3a6234, grass2: 0x4d7340, moss: 0x2f5230, stone: 0x6e6a58, shade: 0x2a4a2c });
      var pines = [
        [-0.78, -0.18], [-0.70, -0.42], [-0.52, -0.58], [-0.28, -0.64],
        [0.30, -0.64], [0.54, -0.56], [0.72, -0.40], [0.80, -0.16],
        [-0.82, 0.08], [0.82, 0.06], [-0.74, 0.28], [0.74, 0.26]
      ];
      n = s.hero ? pines.length : 8;
      for (i = 0; i < n; i++) {
        edgeTree(s, pines[i][0], pines[i][1], 0.22 + (i % 3) * 0.04, 'pine', i % 2 ? 0x2a5a38 : 0x245234);
      }
      return;
    }

    if (theme === 'autumn') {
      topDisk(s, 0xc48a3a);
      scatterEdge(s, s.hero ? 16 : 9, function (x, z, i) {
        var leaf = i % 3 === 0 ? 0xd45a28 : i % 3 === 1 ? 0xe0a03a : 0xc43a28;
        s.orb(x, 0.012, z, 0.04, 0.01, 0.03, leaf, 6);
        if (i % 2) tuft(s, x, z, 0.035, 0xa87830);
      });
      edgeTree(s, -0.70, -0.34, 0.26, 'gold', 0xd4a43a);
      edgeTree(s, 0.68, -0.38, 0.24, 'gold', 0xc45a28);
      edgeTree(s, -0.52, -0.56, 0.22, 'gold', 0xe0a03a);
      return;
    }

    if (theme === 'sand') {
      topDisk(s, 0xd8be86);
      n = s.hero ? 12 : 7;
      for (i = 0; i < n; i++) {
        a = s.rand() * TAU;
        x = Math.sin(a) * (0.28 + s.rand() * 0.48);
        z = Math.cos(a) * (0.22 + s.rand() * 0.38);
        if (!inEllipse(x, z, 0.86) || nearCenter(x, z)) continue;
        s.orb(x, 0.006, z, 0.08 + s.rand() * 0.06, 0.008, 0.05 + s.rand() * 0.04, i % 2 ? 0xc8aa70 : 0xe4cc96, s.hero ? 8 : 6);
      }
      scatterEdge(s, s.hero ? 10 : 6, function (x, z, i) {
        pebble(s, x, z, 0.018 + (i % 3) * 0.005, 0xb89a68);
        if (s.hero && i % 2 === 0) softBlot(s, x * 0.92, z * 0.92, 0.05, 0.035, 0xc4a86e);
      });
      return;
    }

    if (theme === 'red') {
      topDisk(s, 0xb85a3a);
      scatterEdge(s, s.hero ? 14 : 8, function (x, z, i) {
        if (i % 2) pebble(s, x, z, 0.03, i % 4 ? 0x9a4630 : 0xc46a48);
        else softBlot(s, x, z, 0.06, 0.04, 0x8a3a28);
      });
      return;
    }

    if (theme === 'rock') {
      topDisk(s, 0xb8a878);
      scatterEdge(s, s.hero ? 16 : 9, function (x, z, i) {
        pebble(s, x, z, 0.026 + (i % 3) * 0.008, i % 2 ? 0xa09068 : 0xc4b48a);
        if (s.hero && i % 3 === 0) softBlot(s, x, z, 0.05, 0.035, 0x8a7a58);
      });
      return;
    }

    if (theme === 'cliff') {
      topDisk(s, 0x6a7a52);
      s.rock(-0.62, 0, -0.18, 0.22, 0.16, 0.28, 0x7a7468);
      s.rock(0.64, 0, -0.22, 0.20, 0.14, 0.26, 0x6e6a60);
      s.rock(-0.48, 0, -0.52, 0.18, 0.12, 0.16, 0x8a8274);
      grassDress(s, { grass: 0x4d7a3c, grass2: 0x628a48, moss: 0x3d6434, stone: 0x7a7468, shade: 0x3a5430 });
      edgeTree(s, -0.72, 0.22, 0.22, 'pine', 0x2f5a38);
      edgeTree(s, 0.70, 0.18, 0.20, 'pine', 0x345e3a);
      return;
    }

    if (theme === 'snow') {
      topDisk(s, 0xe8eef2);
      scatterEdge(s, s.hero ? 12 : 7, function (x, z, i) {
        s.orb(x, 0.01, z, 0.05, 0.012, 0.04, i % 2 ? 0xf4f7fa : 0xd5dee6, 6);
        if (i % 3 === 0) pebble(s, x, z, 0.018, 0xb8c0c6);
      });
      return;
    }

    if (theme === 'cave') {
      topDisk(s, 0x6a645c);
      scatterEdge(s, s.hero ? 14 : 8, function (x, z, i) {
        pebble(s, x, z, 0.028, i % 2 ? 0x5a554e : 0x7a746c);
        if (i % 3 === 0) s.cyl(x, 0.03, z, 0.012, 0.004, 0.06, 0x8a8478, 5);
      });
      return;
    }

    if (theme === 'lake' || theme === 'sea' || theme === 'marsh') {
      pal = theme === 'sea'
        ? { ground: 0xc2b48a, deep: 0x163e68, mid: 0x1f5a86, lite: 0x2f78a0, ripple: 0x7eb4cc, spark: 0xd8eef6, stone: 0x6a7068 }
        : theme === 'marsh'
          ? { ground: 0x6a8a48, deep: 0x2a6a62, mid: 0x3a8478, lite: 0x5aa090, ripple: 0x8ec4b4, spark: 0xd4eee4, stone: 0x6e6a58 }
          : { ground: 0x7a9a58, deep: 0x1f6e78, mid: 0x2d8a90, lite: 0x4eaaa8, ripple: 0x9ad4cc, spark: 0xe4f6f2, stone: 0x7a7468 };
      topDisk(s, pal.ground);
      waterPoly(s, ellipsePts(RX * 0.78, RZ * 0.74, segs(s, 36, 22)), 0.006, pal.deep, pal.mid, pal.lite);
      waterMarks(s, 0.008, pal, s.hero ? 16 : 8);
      if (theme === 'marsh') {
        scatterEdge(s, s.hero ? 14 : 8, function (x, z, i) {
          tuft(s, x, z, 0.08 + (i % 3) * 0.02, 0x6a8a38);
        });
      } else {
        scatterEdge(s, s.hero ? 8 : 5, function (x, z, i) {
          if (i % 2) pebble(s, x, z, 0.024, pal.stone);
          else moss(s, x, z, 0.03, 0x4d7a3c);
        });
      }
      return;
    }

    if (theme === 'shore') {
      topDisk(s, 0x6eaa4a);
      waterPoly(s, capPoly(RX * 0.88, RZ * 0.86, segs(s, 28, 18), 0.18, true), 0.006, 0x1f6a78, 0x2d8890, 0x4eaaa4);
      s.slab([[-0.62, 0.16], [0.62, 0.16], [0.70, 0.22], [-0.70, 0.22]], 0.007, 0.004, 0xc8b48a);
      waterMarks(s, 0.008, { ripple: 0x9ad4cc, lite: 0x4eaaa4, spark: 0xe4f6f2, stone: 0x7a7468 }, s.hero ? 10 : 6);
      scatterEdge(s, s.hero ? 10 : 6, function (x, z, i) {
        if (z > 0.16) return;
        if (i % 2) tuft(s, x, z, 0.05, 0x5d9440);
        else moss(s, x, z, 0.03, 0x4a7a36);
      });
      return;
    }

    if (theme === 'beach') {
      topDisk(s, 0x1a4a72);
      waterPoly(s, ellipsePts(RX * 0.88, RZ * 0.86, segs(s, 36, 22)), 0.005, 0x163e68, 0x1f5a86, 0x2f78a0);
      var sand = [];
      n = segs(s, 28, 18);
      for (i = 0; i <= n; i++) {
        a = mix(-0.15, PI + 0.15, i / n);
        sand.push(clampEllipse(Math.sin(a) * 0.86, Math.cos(a) * 0.70, 0.93));
      }
      for (i = n; i >= 0; i--) {
        a = mix(-0.15, PI + 0.15, i / n);
        sand.push(clampEllipse(Math.sin(a) * 0.58, Math.cos(a) * 0.46, 0.80));
      }
      s.slab(sand, 0.008, 0.006, 0xe0cc96);
      waterMarks(s, 0.007, { ripple: 0x7eb4cc, lite: 0x2f78a0, spark: 0xd8eef6, stone: 0x8a8474 }, s.hero ? 10 : 6);
      edgeTree(s, -0.62, -0.42, 0.28, 'palm', 0x3f8a45);
      edgeTree(s, 0.58, -0.46, 0.26, 'palm', 0x3a8040);
      edgeTree(s, -0.28, -0.60, 0.24, 'palm', 0x468c48);
      return;
    }

    if (theme === 'river' || theme === 'canal') {
      topDisk(s, theme === 'canal' ? 0x8a9a62 : 0x6eaa4a);
      wander = theme === 'canal'
        ? function () { return 0; }
        : function (z) { return 0.10 * Math.sin(z * 3.4) + 0.04 * Math.sin(z * 7.1); };
      var half = theme === 'canal' ? 0.21 : 0.175;
      riverRibbon(s, half + 0.03, 0.005, 0x1d6270, wander, segs(s, 22, 14));
      riverRibbon(s, half, 0.0092, 0x2d8890, wander, segs(s, 22, 14));
      riverRibbon(s, half * 0.45, 0.0134, 0x4eaaa4, wander, segs(s, 18, 12));
      bankScatter(s, wander, half, theme === 'canal' ? 'canal' : 'grass');
      if (theme === 'canal') {
        s.path(clipPath([[-0.42, -0.62], [-0.42, 0.62]]), 0.10, 0.008, 0xb4aea2);
        s.path(clipPath([[0.42, -0.62], [0.42, 0.62]]), 0.10, 0.008, 0xb4aea2);
      } else {
        edgeTree(s, -0.70, -0.30, 0.22, '', 0x4a7a38);
        edgeTree(s, 0.68, 0.26, 0.20, 'willow', 0x7ea34a);
      }
      return;
    }

    if (theme === 'pool') {
      topDisk(s, 0x3a6234);
      waterPoly(s, capPoly(RX * 0.86, RZ * 0.84, segs(s, 28, 18), 0.00, true), 0.006, 0x1f8a86, 0x2eaaa4, 0x5ec8be);
      waterMarks(s, 0.008, { ripple: 0xa8e0d6, lite: 0x5ec8be, spark: 0xe8faf6, stone: 0x7a7468 }, s.hero ? 12 : 7);
      var woods = [
        [-0.74, -0.22], [-0.62, -0.42], [-0.40, -0.58], [-0.16, -0.64],
        [0.18, -0.64], [0.42, -0.56], [0.64, -0.40], [0.76, -0.20],
        [-0.78, -0.04], [0.78, -0.06]
      ];
      n = s.hero ? woods.length : 7;
      for (i = 0; i < n; i++) {
        edgeTree(s, woods[i][0], woods[i][1], 0.22 + (i % 3) * 0.035, 'pine', 0x245234);
      }
      return;
    }

    topDisk(s, 0x6eaa4a);
    grassDress(s, { grass: 0x5d9440, grass2: 0x86b85a, moss: 0x4a7a36, stone: 0x8a8474, shade: 0x4a6e34 });
  }

  function heightMesh(s, w, d, nx, nz, heightFn, colorFn) {
    var grid = [];
    var ix, iz, x, z, y, row, u, v, fade, edge, ef, rx, rz, rr;
    var hw = w * 0.5;
    var hd = d * 0.5;
    for (iz = 0; iz <= nz; iz++) {
      row = [];
      for (ix = 0; ix <= nx; ix++) {
        u = ix / nx;
        v = iz / nz;
        x = (u - 0.5) * w;
        z = (v - 0.5) * d;
        y = heightFn(x, z, u, v);
        if (y < 0) y = 0;
        rx = hw > 1e-6 ? x / hw : 0;
        rz = hd > 1e-6 ? z / hd : 0;
        rr = Math.sqrt(rx * rx + rz * rz);
        fade = rr >= 1.02 ? 0 : rr > 0.64 ? (1.02 - rr) / 0.38 : 1;
        fade = fade * fade * (3 - 2 * fade);
        edge = Math.min(u, 1 - u, v, 1 - v);
        ef = clamp(edge / 0.18, 0, 1);
        ef = ef * ef * (3 - 2 * ef);
        y *= Math.min(fade, ef);
        if (!inEllipse(x, z, 0.90)) y = 0;
        row.push([x, y, z]);
      }
      grid.push(row);
    }
    for (iz = 0; iz < nz; iz++) {
      for (ix = 0; ix < nx; ix++) {
        var a = grid[iz][ix];
        var b = grid[iz][ix + 1];
        var c = grid[iz + 1][ix + 1];
        var d0 = grid[iz + 1][ix];
        var col = colorFn((a[1] + c[1]) * 0.5, (a[0] + c[0]) * 0.5, (a[2] + c[2]) * 0.5);
        s.quad(a, d0, c, b, col);
      }
    }
    function wall(p, q, col) {
      if (p[1] < 0.003 && q[1] < 0.003) return;
      s.quad([p[0], 0, p[2]], [q[0], 0, q[2]], [q[0], q[1], q[2]], [p[0], p[1], p[2]], col);
    }
    var sideCol = colorFn(0.05, 0, 0);
    for (ix = 0; ix < nx; ix++) {
      wall(grid[0][ix + 1], grid[0][ix], sideCol);
      wall(grid[nz][ix], grid[nz][ix + 1], sideCol);
    }
    for (iz = 0; iz < nz; iz++) {
      wall(grid[iz][0], grid[iz + 1][0], sideCol);
      wall(grid[iz + 1][nx], grid[iz][nx], sideCol);
    }
    var rim = [];
    for (ix = 0; ix <= nx; ix++) rim.push([grid[0][ix][0], grid[0][ix][2]]);
    for (iz = 1; iz <= nz; iz++) rim.push([grid[iz][nx][0], grid[iz][nx][2]]);
    for (ix = nx - 1; ix >= 0; ix--) rim.push([grid[nz][ix][0], grid[nz][ix][2]]);
    for (iz = nz - 1; iz >= 1; iz--) rim.push([grid[iz][0][0], grid[iz][0][2]]);
    if (rim.length >= 3) s.slab(rim, 0.0012, 0.002, sideCol);
  }

  function bush(s, x, y, z, r, col) {
    s.orb(x, y + r * 0.7, z, r, r * 0.72, r * 0.9, col, s.hero ? 7 : 5);
  }

  function landPieces(s) {
    var H = !!s.hero;
    var nx = H ? 14 : 8;
    var nz = H ? 10 : 6;

    function backZ() {
      return mix(-0.44, 0.09, s.rand());
    }

    function ridge() {
      var n = H ? 8 : 5;
      var i, x, z, h, w, d, col;
      s.rock(0.02, 0, -0.22, 0.70, 0.16, 0.28, 0x4a6840);
      for (i = 0; i < n; i++) {
        x = mix(-0.64, 0.64, (i + 0.45) / n) + (s.rand() - 0.5) * 0.07;
        z = backZ();
        h = 0.26 + s.rand() * 0.46;
        w = 0.13 + s.rand() * 0.12;
        d = 0.11 + s.rand() * 0.09;
        col = hexMix(0x3f6a38, 0x6a7a52, s.rand() * 0.7);
        s.rock(x, 0, z, w, h * 0.62, d, hexMix(col, 0x5a6450, 0.2));
        s.rock(x + (s.rand() - 0.5) * 0.05, h * 0.38, z - 0.02, w * 0.72, h * 0.58, d * 0.72, col);
        bush(s, x, h * 0.52, Math.min(0.08, z + 0.05), 0.065 + s.rand() * 0.03, i % 2 ? 0x3d6a34 : 0x4a7340);
        if (H) {
          pebble(s, x + 0.08, z + 0.04, 0.028, 0x7a7468);
          if (i % 2 === 0) s.tree(x - 0.06, h * 0.22, Math.min(0.08, z + 0.06), 0.16 + s.rand() * 0.08, 'pine', 0x2a5434);
        }
      }
      bush(s, -0.22, 0.18, -0.18, 0.08, 0x355e30);
      bush(s, 0.28, 0.16, -0.12, 0.07, 0x456e38);
    }

    function needles() {
      var peaks = [
        [-0.46, -0.10, 0.15, 0.92],
        [-0.16, 0.04, 0.12, 1.02],
        [0.14, -0.06, 0.14, 1.10],
        [0.44, 0.06, 0.11, 0.84],
        [-0.02, -0.20, 0.10, 0.72]
      ];
      var i, p, h, lean;
      s.rock(0, 0, -0.02, 0.72, 0.14, 0.36, 0x6a665c);
      peaks = peaks.slice(0, H ? peaks.length : 4);
      for (i = 0; i < peaks.length; i++) {
        p = peaks[i];
        h = p[3] * (0.92 + s.rand() * 0.16);
        lean = (s.rand() - 0.5) * 0.04;
        s.rock(p[0], 0, p[1], p[2] * 1.15, h * 0.42, p[2] * 0.95, 0x7a7468);
        s.rock(p[0] + lean, h * 0.28, p[1] - 0.02, p[2] * 0.78, h * 0.48, p[2] * 0.70, 0x8a8274);
        s.rock(p[0] + lean * 1.4, h * 0.62, p[1], p[2] * 0.48, h * 0.36, p[2] * 0.42, 0x9a9080);
        s.rock(p[0] + 0.04, h * 0.86, p[1] + 0.02, p[2] * 0.28, h * 0.18, p[2] * 0.24, 0xb0a494);
        s.tree(p[0] + 0.05, h * 0.78, p[1] + 0.03, 0.18 + s.rand() * 0.08, 'pine', 0x2a5434);
        bush(s, p[0] - 0.06, 0.04, p[1] + 0.08, 0.055, 0x3d6a38);
        if (H) pebble(s, p[0] + 0.08, p[1] + 0.08, 0.03, 0x6e6a60);
      }
    }

    function marblepeak() {
      var cols = [
        [-0.28, -0.06, 0.11, 1.10],
        [-0.08, 0.08, 0.09, 0.98],
        [0.12, -0.04, 0.12, 1.14],
        [0.32, 0.06, 0.08, 0.90],
        [0.02, -0.16, 0.07, 0.82]
      ];
      var i, c, h;
      s.rock(0, 0, 0, 0.62, 0.12, 0.38, 0xc8c0b0);
      for (i = 0; i < cols.length; i++) {
        c = cols[i];
        h = c[3] * (0.94 + s.rand() * 0.1);
        s.rock(c[0], 0, c[1], c[2] * 1.2, h * 0.38, c[2], 0xd8d0c2);
        s.rock(c[0] + 0.02, h * 0.28, c[1] - 0.01, c[2] * 0.92, h * 0.46, c[2] * 0.82, i % 2 ? 0xf0ebe2 : 0xe4ddd2);
        s.rock(c[0], h * 0.62, c[1], c[2] * 0.62, h * 0.34, c[2] * 0.55, 0xf4efe6);
        bush(s, c[0] + 0.06, 0.02, c[1] + 0.06, 0.05, 0x3d6a38);
        if (H) s.rock(c[0], h * 0.88, c[1], c[2] * 0.42, 0.10, c[2] * 0.36, 0xf6f1e8);
      }
    }

    function mesa() {
      s.rock(0, 0, 0, 0.78, 0.22, 0.48, 0x8a5a3a);
      heightMesh(s, 1.50, 0.92, nx, nz, function (x, z, u, v) {
        var ax = Math.abs(x) / 0.72;
        var az = Math.abs(z) / 0.44;
        var rim = Math.max(ax, az);
        if (rim > 1.02) return 0.02;
        if (rim > 0.78) return mix(0.18, 0.67, (1.02 - rim) / 0.24);
        return 0.67 - 0.02 * Math.sin(x * 6) * Math.cos(z * 5);
      }, function (y, x, z) {
        if (y > 0.60) return 0xc4a06a;
        if (y > 0.34) return 0xa86a42;
        return 0x8a4e32;
      });
      s.slab([[-0.42, -0.22], [0.46, -0.20], [0.40, 0.24], [-0.38, 0.22]], 0.672, 0.02, 0xd2b07a);
      if (H) {
        s.rock(-0.58, 0, 0.18, 0.12, 0.20, 0.10, 0x7a4a30);
        tuft(s, 0.22, 0.10, 0.04, 0x6a7a3a);
      }
    }

    function layers() {
      var i, y, w, d, ox, oz;
      for (i = 0; i < 9; i++) {
        y = 0.05 + i * 0.105;
        w = 0.70 - i * 0.018 + (i % 2) * 0.03;
        d = 0.42 - i * 0.012;
        ox = ((i % 3) - 1) * 0.025;
        oz = ((i % 2) - 0.5) * 0.03;
        s.box(ox, y, oz, w, 0.09, d, i % 2 ? 0x9a9488 : 0x8a8478, i * 0.04);
        if (H) s.box(ox, y + 0.04, oz, w * 0.92, 0.012, d * 0.92, 0xb0aa9c, i * 0.04);
      }
      s.rock(0.22, 0, 0.16, 0.12, 0.10, 0.10, 0x7a7468);
    }

    function stacked() {
      s.rock(-0.16, 0, 0.04, 0.28, 0.22, 0.24, 0x7e786c);
      s.rock(0.18, 0, -0.06, 0.26, 0.20, 0.22, 0x8a8478);
      s.rock(0.02, 0.16, 0.02, 0.24, 0.26, 0.20, 0x746e64);
      s.rock(-0.08, 0.36, -0.04, 0.18, 0.22, 0.16, 0x918a7c);
      s.rock(0.10, 0.52, 0.04, 0.14, 0.20, 0.13, 0x868074);
      s.rock(-0.28, 0, -0.16, 0.12, 0.10, 0.11, 0x6e685e);
      s.rock(0.30, 0, 0.14, 0.11, 0.09, 0.10, 0x7a7468);
      if (H) moss(s, -0.10, 0.08, 0.05, 0x4a6a38);
    }

    function rocks() {
      s.rock(-0.42, 0, 0.08, 0.22, 0.16, 0.18, 0x5a5854);
      s.rock(-0.12, 0, -0.10, 0.26, 0.20, 0.20, 0x4e4c4a);
      s.rock(0.22, 0, 0.06, 0.24, 0.18, 0.22, 0x62605a);
      s.rock(0.50, 0, -0.08, 0.18, 0.14, 0.16, 0x56544e);
      s.rock(0.04, 0, 0.22, 0.16, 0.10, 0.14, 0x6a6860);
      s.orb(-0.20, 0.02, 0.18, 0.16, 0.02, 0.10, 0x2a6a78, 8);
      s.orb(0.28, 0.02, -0.20, 0.14, 0.018, 0.09, 0x245e6c, 8);
      if (H) {
        s.orb(-0.08, 0.03, 0.02, 0.03, 0.01, 0.02, 0xd8eef0, 5);
        moss(s, 0.18, 0.10, 0.04, 0x3d6a40);
      }
    }

    function stripe() {
      var bands = [0xc45a38, 0xd4a04a, 0x6a8a4a, 0xc46a58, 0x8a5a78, 0xd8c070, 0x4a6a88];
      var i, y;
      heightMesh(s, 1.52, 0.92, nx, nz, function (x, z) {
        var fold = 0.42 + 0.28 * Math.sin(x * 3.6 + z * 1.4) + 0.16 * Math.cos(z * 5.2);
        var wall = 0.22 + 0.55 * Math.exp(-Math.pow(z * 1.8, 2));
        return Math.max(0.04, fold * wall + 0.18);
      }, function (y) {
        var k = clamp(Math.floor(y / 0.12), 0, bands.length - 1);
        return bands[k];
      });
      for (i = 0; i < (H ? 6 : 4); i++) {
        y = 0.16 + i * 0.12;
        s.box(0, y, 0.02, 1.28 - i * 0.04, 0.035, 0.18, bands[i % bands.length], 0.08);
      }
    }

    function basalt() {
      var i, x, z, h, n = H ? 18 : 12;
      s.rock(0, 0, 0, 0.72, 0.10, 0.40, 0x2a2a2c);
      for (i = 0; i < n; i++) {
        x = ((i % 6) - 2.5) * 0.20 + ((i / 6) | 0) * 0.04;
        z = (((i / 6) | 0) - 1) * 0.22;
        h = 0.42 + ((i * 7) % 5) * 0.12;
        s.cyl(x, h * 0.5, z, 0.07, 0.065, h, i % 2 ? 0x2c2e32 : 0x232428, 6, 0.92, i * 0.2);
        if (H) s.cyl(x, h + 0.01, z, 0.068, 0.068, 0.02, 0x3a3c40, 6);
      }
    }

    function dunes() {
      var i, k, a, x, z, n, ridges;
      ridges = H ? 5 : 3;
      for (k = 0; k < ridges; k++) {
        n = H ? 14 : 8;
        for (i = 0; i <= n; i++) {
          a = mix(PI * 0.18, PI * 0.82, i / n);
          x = Math.cos(a) * (0.52 - k * 0.06) + (k - 2) * 0.04;
          z = -0.34 + k * 0.07 + Math.sin(a) * 0.10;
          s.orb(x, 0.04 + k * 0.012, z, 0.10, 0.05 + (1 - Math.abs(i / n - 0.5)) * 0.08, 0.07, k % 2 ? 0xe0c48a : 0xd4b06a, H ? 7 : 5);
        }
        s.rock(-0.18 + k * 0.08, 0, -0.30 + k * 0.05, 0.22, 0.16 + k * 0.03, 0.12, 0xc8a868);
      }
      s.rock(0.08, 0, -0.38, 0.34, 0.22, 0.16, 0xd8be86);
      s.rock(-0.28, 0, -0.32, 0.26, 0.18, 0.14, 0xc4a05a);
      if (H) {
        pebble(s, -0.42, -0.18, 0.03, 0xb8924a);
        pebble(s, 0.38, -0.16, 0.028, 0xc4a06a);
        s.orb(0.02, 0.02, -0.22, 0.16, 0.02, 0.08, 0xe8d09a, 7);
      }
    }

    function volcano() {
      heightMesh(s, 1.48, 1.00, H ? 16 : 10, H ? 14 : 8, function (x, z) {
        var r = Math.sqrt(x * x + z * z * 1.15);
        var cone = Math.max(0, 1.02 - r * 1.15);
        var crater = r < 0.22 ? -0.28 * (1 - r / 0.22) : 0;
        var rough = 0.03 * Math.sin(x * 9) * Math.cos(z * 8);
        return Math.max(0.02, cone + crater + rough);
      }, function (y, x, z) {
        var r = Math.sqrt(x * x + z * z);
        if (r < 0.18) return 0x3a2218;
        if (y > 0.72) return 0x3a3330;
        if (y > 0.38) return 0x2c2826;
        return 0x3a342e;
      });
      s.cyl(0, 0.78, 0, 0.16, 0.20, 0.06, 0x4a2a1c, H ? 12 : 8);
      s.cyl(0, 0.70, 0, 0.12, 0.10, 0.10, 0x2a1810, H ? 10 : 7);
    }

    function crater() {
      heightMesh(s, 1.56, 1.00, H ? 16 : 10, H ? 12 : 8, function (x, z) {
        var r = Math.sqrt(x * x / 0.62 + z * z / 0.40);
        if (r < 0.42) return 0.10;
        if (r < 0.78) return 0.10 + (r - 0.42) * 1.55;
        return Math.max(0.04, 0.66 - (r - 0.78) * 0.9);
      }, function (y, x, z) {
        var r = Math.sqrt(x * x + z * z);
        if (r < 0.28) return 0x2a7a86;
        if (y > 0.48) return 0x6a5a48;
        return 0x5a4e40;
      });
      s.cyl(0, 0.12, 0, 0.30, 0.30, 0.03, 0x2f8a92, H ? 16 : 10, 0.78);
      s.cyl(0, 0.13, 0, 0.18, 0.18, 0.02, 0x4eaaa8, H ? 12 : 8, 0.78);
      if (H) s.orb(0.06, 0.15, -0.04, 0.03, 0.008, 0.02, 0xd8f0ee, 5);
    }

    function gorge() {
      var id = s.id || '';
      var form = 'gray';
      if (id === '重庆-1') form = 'wushan';
      else if (id === '重庆-8') form = 'ayihe';
      else if (id === '重庆-4') form = 'heishan';
      else if (id === '重庆-11') form = 'wuling';
      else if (id === '河北-4') form = 'yesanpo';
      var pal = {
        gray: { rock: 0x5a5854, rock2: 0x454340, top: 0x6e6c66, band: 0x7a7872, water: [0x1d6270, 0x2d8890, 0x4eaaa4], pine: 0x2a4a30, h0: 0.64, h1: 1.02, river: 0.15, wallX: 0.45, foot: 0.25, steep: true },
        wushan: { rock: 0x3a5846, rock2: 0x2c4638, top: 0x4e6e54, band: 0x5a7a58, water: [0x176878, 0x278892, 0x4aada6], pine: 0x214c30, h0: 0.90, h1: 1.20, river: 0.16, wallX: 0.46, foot: 0.26, steep: true },
        ayihe: { rock: 0x5a6a48, rock2: 0x4a5a3c, top: 0x6e7e54, band: 0x7e8c58, water: [0x1f6e70, 0x2f8a86, 0x52aaa0], pine: 0x2f5a34, h0: 0.34, h1: 0.52, river: 0.17, wallX: 0.44, foot: 0.24, steep: false },
        heishan: { rock: 0x343632, rock2: 0x262824, top: 0x454842, band: 0x52564e, water: [0x143c46, 0x1d585e, 0x2c7674], pine: 0x22362a, h0: 0.72, h1: 0.98, river: 0.10, wallX: 0.37, foot: 0.22, steep: true },
        wuling: { rock: 0x4a5850, rock2: 0x3a4840, top: 0x5c6c5a, band: 0x6c7c64, water: [0x185e6c, 0x287e86, 0x44a098], pine: 0x2a4a34, h0: 0.56, h1: 0.84, river: 0.16, wallX: 0.45, foot: 0.25, steep: true },
        yesanpo: { rock: 0x7a6a52, rock2: 0x685844, top: 0x8c7c60, band: 0x9c8c6a, water: [0x286860, 0x388876, 0x58a88e], pine: 0x3a5a34, h0: 0.46, h1: 0.70, river: 0.18, wallX: 0.48, foot: 0.26, steep: false }
      }[form];
      var nWall = H ? (form === 'wushan' || form === 'heishan' ? 7 : 6) : 5;
      var i, side, z, h, x, wander, pineN, k;
      function wallHeight(zz, sd) {
        var t = (zz + 0.42) / 0.76;
        var wave = pal.steep
          ? 0.18 * Math.sin(t * PI * 2.2 + sd) + 0.10 * Math.sin(t * PI * 4.4)
          : 0.08 * Math.sin(t * PI * 1.6 + sd * 0.4);
        return clamp(mix(pal.h0, pal.h1, 0.35 + 0.65 * (1 - t) * 0.55 + wave), pal.h0 * 0.82, pal.h1);
      }
      function wallBlock(sd, zz, hh) {
        x = sd * pal.wallX + .055*Math.sin(7*zz + sd) + (s.rand()-.5)*.07;
        hh *= (.77 + .32*s.rand()) * (zz > .15 ? 1 - (zz-.15)*1.6 : 1);
        s.rock(x, 0, zz, pal.foot, hh * 0.46, 0.13, pal.rock2);
        s.rock(x + sd * 0.03, hh * 0.28, zz - 0.01, pal.foot * 0.86, hh * (pal.steep ? 0.52 : 0.40), 0.12, pal.rock);
        s.rock(x - sd * 0.02, hh * (pal.steep ? 0.62 : 0.52), zz, pal.foot * (pal.steep ? 0.52 : 0.68), hh * (pal.steep ? 0.40 : 0.28), 0.10, pal.top);
        bush(s, x, hh * 0.78, zz + 0.02, 0.045, pal.pine);
        pineN = H ? 3 : 1;
        for (k = 0; k < pineN; k++) {
          s.tree(x + sd * (0.02 + k * 0.03), hh * (0.62 + k * 0.06), zz + (k - 1) * 0.03, 0.10 + (k % 2) * 0.03, 'pine', pal.pine);
        }
      }
      for (side = -1; side <= 1; side += 2) {
        for (i = 0; i < nWall; i++) {
          z = mix(-0.40, 0.36, nWall === 1 ? 0.5 : i / (nWall - 1));
          h = wallHeight(z, side);
          wallBlock(side, z, h);
        }
      }
      var phase = s.rand() * TAU;
      wander = function (zz) {
        return (form === 'heishan' ? 0.02 : 0.04) * Math.sin(zz * 3.6 + phase);
      };
      function canyonRiver(halfW, y, col) {
        var left = [];
        var right = [];
        var steps = segs(s, 18, 10);
        var ii, t, zz, xx, pL, pR;
        for (ii = 0; ii <= steps; ii++) {
          t = ii / steps;
          zz = mix(-0.40, 0.40, t);
          xx = wander(zz);
          pL = clampEllipse(xx + halfW, zz, 0.88);
          pR = clampEllipse(xx - halfW, zz, 0.88);
          left.push(pL);
          right.push(pR);
        }
        s.slab(left.concat(right.reverse()), y, 0.006, col);
      }
      canyonRiver(pal.river, 0.008, pal.water[0]);
      canyonRiver(pal.river * 0.70, 0.012, pal.water[1]);
      canyonRiver(pal.river * 0.36, 0.016, pal.water[2]);
      if (H) {
        for (i = 0; i < 8; i++) {
          z = mix(-0.32, 0.32, (i + 0.4) / 8);
          s.orb(wander(z) + ((i % 2) ? 0.03 : -0.03), 0.022, z, 0.018, 0.008, 0.014, 0xe8f6f6, 5);
        }
      }
      if (form === 'wushan') {
        s.box(0.01, 0.022, 0.16, 0.11, 0.018, 0.038, 0x6a4a30);
        s.box(0.01, 0.036, 0.16, 0.04, 0.016, 0.03, 0xc4a06a);
      } else if (form === 'ayihe') {
        s.box(-0.02, 0.018, 0.20, 0.13, 0.012, 0.048, 0xc4a06a);
        s.box(-0.02, 0.028, 0.20, 0.11, 0.008, 0.036, 0xd8b87a);
        bush(s, -0.30, 0.02, 0.18, 0.05, 0x3d6a34);
        bush(s, 0.28, 0.02, 0.14, 0.045, 0x456e38);
      } else if (form === 'heishan') {
        s.box(-pal.wallX + 0.08, 0.46, 0.02, 0.035, 0.018, 0.42, 0x6a4a30);
        s.box(-pal.wallX + 0.08, 0.30, -0.16, 0.012, 0.32, 0.012, 0x5a3e28);
        s.box(-pal.wallX + 0.08, 0.30, 0.18, 0.012, 0.32, 0.012, 0x5a3e28);
      } else if (form === 'wuling') {
        s.box(0, 0.40, 0.00, pal.wallX * 2 - 0.08, 0.028, 0.055, 0x6a5a48);
        s.box(-pal.wallX + 0.06, 0.22, 0.00, 0.03, 0.40, 0.03, 0x5a4a38);
        s.box(pal.wallX - 0.06, 0.22, 0.00, 0.03, 0.40, 0.03, 0x5a4a38);
      } else if (form === 'yesanpo') {
        s.path([[-0.22, 0.28], [-0.08, 0.18], [0.06, 0.26], [0.20, 0.16]], 0.04, 0.01, 0xb8a888);
      }
    }

    // Weathered limestone and sandstone. Keep a single fractured outline
    // across the bedding planes, even where the cap overhangs a narrow base.
    function redcliffs() {
      const id = s.id;
      const taihang = id === '山西-9', desert = id === '新疆-13';
      const base = taihang ? 0x786b5d : desert ? 0xb95639 : 0xad563f;
      const moss = taihang ? 0x597744 : 0x406a37;
      function bluff(cx, cz, rx, rz, h, top, lean, canopy) {
        const n = H ? 16 : 9, contour = [];
        const phase = s.rand()*TAU;
        for (let k=0; k<n; k++) {
          const a = k * TAU/n;
          const r = .91 + .14*s.rand();
          const edge = t => Math.sign(t) * Math.pow(Math.abs(t),.68);
          contour.push([edge(Math.sin(a))*r, edge(Math.cos(a))*r, .93+.052*Math.sin(3*a+phase)+.045*s.rand()]);
        }
        const layers = [[0,1.04],[.22,.96],[.52, .98],[.565,.955],[.86,1.02],[.96,.93],[1,.75]];
        const colors = [0, .15, .42, .03,.21,.35];
        let prev;
        for (let j=0; j<layers.length; j++) {
          const t = layers[j][0], w = layers[j][1]*mix(1,top,t);
          const ring = contour.map(p => [cx+lean*t+rx*w*p[0], h*t*p[2], cz+rz*w*p[1]]);
          for (let k=0; k<n; k++) {
            const l = (k+1)%n;
            if (j) {
              let tint = hexMix(base, 0xf3c68e, colors[j-1]+(k%3)*.038);
              if (j === layers.length-1 && canopy) tint = moss;
              s.quad(prev[k],prev[l],ring[l],ring[k],tint);
            } else s.tri(ring[l],ring[k],[cx,0,cz],base);
          }
          prev = ring;
        }
        for (let k=0; k<n; k++) s.tri(prev[k],prev[(k+1)%n],[cx+lean,h,cz],canopy?moss:0xd29663);
        if (canopy) {
          for (let k=0; k<(H?7:3); k++) {
            const a = k*2.4, d = k ? .48 : 0;
            const x = cx+lean+top*rx*d*Math.sin(a), z = cz+top*rz*d*Math.cos(a);
            const r = Math.min(rx*top*.45,.055+.05*s.rand());
            bush(s,x,h*.96-r*.4,z,r,k%2?0x58833b:0x325e37);
          }
        }
      }
      const creek = (points, width) => {
        s.path(points,width,.018,0x236c72);
        s.path(points,width*.74,.020,0x359489);
        s.path(points,width*.36,.023,0x55b8a9);
      };
      if (id === '福建-1') {
        // Jade Maiden Peak and the bends of the Nine-Bend Stream.
        creek([[-.58,-.32],[-.16,-.32],[.04,-.08],[-.20,.18],[.14,.39],[.39,.45]],.3);
        bluff(.38,-.08,.205,.225,1.03,.69,-.06,true);
        bluff(.56,-.22,.13,.16,.74,.74,-.01,true);
        bluff(-.37,-.088,.32,.22,.54,.78,-.03,true);
        bluff(-.45,.23,.16,.145,.29,.94,.06,true);
      } else if (id === '福建-3') {
        // Recess above the water on the left, isolated islets on the right.
        bluff(-.40,-.15,.31,.24,.82,1.13,.035,true);
        bluff(.13,-.27,.27,.23,.59,.85,.015,true);
        bluff(.49,.035,.19,.21,.78,.73,-.04,true);
        bluff(.23,.27,.11,.10,.21,.85,.02,true);
      } else if (taihang) {
        creek([[-.13,-.42],[.07,-.20],[-.05,.02],[.08,.24],[.01,.53]],.265);
        for (let i=0; i<4; i++) {
          bluff(-.39-.10*Math.sin(i*2),-.328+.20*i,.205,.16,[.94,1.05,.61,.74][i],.96,.014,true);
          bluff(.387+.083*Math.cos(i*2),-.34+.194*i,.2,.17,[.78,.92,1.14,.48][i],.92,.04,true);
        }
      } else if (id === '江西-6' || id === '甘肃-5') {
        bluff(.06,-.215,.59,.22,.82,1.01,.01,id==='江西-6');
        bluff(-.48,-.17,.20,.24,.55,.95,.08,true);
        creek([[-.61,.14],[-.25,.27],[.23,.19],[.63,.06]],.26);
        if (id === '江西-6') for(let i=0;i<6;i++)
          s.orb(-.33+.126*i,.35+.09*Math.sin(i*3),-.014,.046,.028,.043,0x492e27,7);
      } else if (desert || id === '湖南-7') {
        for (let i=0;i<6;i++) {
          const h = .38+.38*Math.sin((i+.55)*.53)+.09*Math.cos(i*5);
          bluff(-.48+.187*i,.04+.13*Math.sin(i*2),.123,.185,h,desert ? .31 : .83,.04,!desert);
        }
      } else if (id === '甘肃-1' || id === '甘肃-7') {
        bluff(-.29,-.045,.36,.3,.78,.62,.02,true);
        bluff(.24,-.16,.24,.26,1.04,.85,.08,true);
        bluff(.46,.06,.22,.22,.46,.69,.05,true);
      } else {
        creek([[.04,-.38],[-.10,-.14],[.01,.10],[-.13,.32],[.016,.52]],.275);
        bluff(-.43,-.17,.30,.31,.82,.95,-.01,true);
        bluff(.41,-.21,.26,.28,.92,.96,.05,true);
        bluff(.46,.21,.24,.21,id === '河南-5' ? .62 : .35,.79,.01,true);
        bluff(-.47,.27,.22,.145,.32,.93,-.01,true);
      }
    }

    function fallRibbon(x0, y0, z0, x1, y1, z1, halfW, col) {
      var steps = H ? 8 : 5;
      var i, t, x, y, z, nx, nz, L;
      for (i = 0; i < steps; i++) {
        t = (i + 0.5) / steps;
        x = mix(x0, x1, t) + 0.03 * Math.sin(t * 6.2);
        y = mix(y0, y1, t);
        z = mix(z0, z1, t);
        L = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)) || 1;
        nx = -(z1 - z0) / L * halfW;
        nz = (x1 - x0) / L * halfW;
        s.quad(
          [x - nx, y + 0.05, z - nz],
          [x + nx, y + 0.05, z + nz],
          [x + nx * 0.92, y - 0.05, z + nz * 0.92 + 0.02],
          [x - nx * 0.92, y - 0.05, z - nz * 0.92 + 0.02],
          col
        );
      }
    }

    function splash(x, y, z) {
      s.orb(x, y, z, 0.16, 0.03, 0.12, 0x3a8a92, H ? 10 : 7);
      s.orb(x, y + 0.02, z, 0.10, 0.02, 0.08, 0x5eaaa8, H ? 8 : 6);
      if (!H) return;
      s.orb(x - 0.06, y + 0.05, z + 0.02, 0.025, 0.03, 0.02, 0xe8f4f6, 5);
      s.orb(x + 0.05, y + 0.06, z - 0.01, 0.02, 0.028, 0.018, 0xf4fafc, 5);
      s.orb(x + 0.01, y + 0.08, z + 0.04, 0.016, 0.022, 0.014, 0xd8eef2, 5);
    }

    function falls() {
      s.rock(-0.08, 0, -0.22, 0.42, 0.78, 0.28, 0x5a6450);
      s.rock(-0.36, 0, -0.10, 0.22, 0.52, 0.18, 0x4e5a48);
      s.rock(0.28, 0, -0.16, 0.24, 0.58, 0.18, 0x54604c);
      s.rock(0.08, 0.42, -0.28, 0.22, 0.28, 0.16, 0x6a7a58);
      s.rock(-0.22, 0.18, -0.30, 0.16, 0.22, 0.12, 0x4a5840);
      fallRibbon(0.02, 0.78, -0.08, 0.04, 0.10, 0.16, 0.07, 0xd8eef2);
      fallRibbon(0.00, 0.70, -0.04, 0.03, 0.12, 0.18, 0.045, 0xf2f8fa);
      splash(0.04, 0.05, 0.24);
      s.rock(-0.18, 0, 0.18, 0.08, 0.07, 0.07, 0x6a6458);
      s.rock(0.20, 0, 0.16, 0.07, 0.06, 0.06, 0x5e5a50);
      s.tree(-0.48, 0.04, 0.08, 0.26, 'pine', 0x2a5434);
      s.tree(0.46, 0.04, 0.10, 0.24, '', 0x3d6a34);
      bush(s, -0.30, 0.28, -0.08, 0.07, 0x3d6a38);
      if (H) pebble(s, 0.12, 0.28, 0.03, 0x7a7468);
    }

    function lipfalls() {
      var i, z, y, w;
      s.rock(0, 0, -0.18, 0.62, 0.22, 0.28, 0x2c2e32);
      for (i = 0; i < 4; i++) {
        y = 0.10 + i * 0.11;
        z = -0.26 + i * 0.12;
        w = 0.58 - i * 0.04;
        s.rock(0, y * 0.2, z, w, 0.12, 0.12, i % 2 ? 0x2c2e32 : 0x34363a);
        fallRibbon(0, y + 0.10, z + 0.04, 0.02, y - 0.02, z + 0.12, w * 0.72, 0xc8e4ea);
      }
      splash(0, 0.04, 0.32);
      s.rock(-0.62, 0, -0.10, 0.14, 0.18, 0.16, 0x2a2c2e);
      s.rock(0.64, 0, -0.08, 0.13, 0.16, 0.15, 0x26282a);
    }

    function watercave() {
      s.rock(0, 0, -0.08, 0.78, 0.72, 0.42, 0x5a564e);
      s.rock(-0.42, 0, 0.10, 0.28, 0.48, 0.24, 0x4e4a44);
      s.rock(0.44, 0, 0.08, 0.26, 0.46, 0.22, 0x545048);
      s.orb(0, 0.22, 0.28, 0.22, 0.20, 0.10, 0x1a1814, H ? 10 : 7);
      s.slab([[-0.16, 0.10], [0.16, 0.10], [0.18, 0.42], [-0.18, 0.42]], 0.03, 0.015, 0x1f5a62);
      s.cyl(-0.10, 0.16, 0.06, 0.03, 0.012, 0.28, 0x8a8478, 5);
      s.cyl(0.12, 0.12, 0.02, 0.025, 0.01, 0.22, 0x7a746c, 5);
      s.cyl(0.02, 0.28, -0.10, 0.02, 0.03, 0.18, 0x9a9488, 5);
      if (H) s.cyl(-0.04, 0.34, -0.04, 0.018, 0.008, 0.16, 0x8a8478, 5);
    }

    function icecave() {
      s.rock(0, 0, -0.06, 0.76, 0.70, 0.42, 0xb8d4e4);
      s.rock(-0.40, 0, 0.08, 0.26, 0.46, 0.22, 0xa8c8dc);
      s.rock(0.42, 0, 0.06, 0.24, 0.44, 0.22, 0xc4dce8);
      s.orb(0, 0.22, 0.28, 0.22, 0.20, 0.10, 0x6a90a8, H ? 10 : 7);
      s.cyl(-0.12, 0.28, 0.04, 0.035, 0.01, 0.42, 0xe8f4fa, 6);
      s.cyl(0.10, 0.24, 0.00, 0.03, 0.008, 0.36, 0xd8eef6, 6);
      s.cyl(0.00, 0.46, -0.08, 0.02, 0.028, 0.22, 0xf2f8fc, 5);
      s.slab([[-0.18, 0.08], [0.18, 0.08], [0.16, 0.40], [-0.16, 0.40]], 0.025, 0.012, 0x8ec4d8);
      if (H) s.cyl(0.16, 0.20, 0.10, 0.02, 0.006, 0.28, 0xe4f2f8, 5);
    }

    function reeds() {
      var i, x, z, h;
      var n = H ? 16 : 10;
      for (i = 0; i < n; i++) {
        x = ((i % 5) - 2) * 0.12 + (i % 2) * 0.03;
        z = (((i / 5) | 0) - 1) * 0.10;
        h = 0.28 + (i % 4) * 0.05;
        s.line([[x, 0, z], [x + 0.02, h * 0.6, z + 0.01], [x - 0.01, h, z]], 0.008, i % 2 ? 0x6a8a38 : 0x7a9a42, 4);
        s.orb(x - 0.01, h + 0.02, z, 0.012, 0.03, 0.012, 0xc4b06a, 5);
      }
      s.orb(0, 0.01, 0, 0.28, 0.012, 0.16, 0x4a7a40, 8);
    }

    function lotus() {
      var i, x, z;
      var n = H ? 9 : 6;
      s.orb(0, 0.01, 0, 0.46, 0.012, 0.28, 0x2a7a78, 10);
      for (i = 0; i < n; i++) {
        x = Math.sin(i * 1.7) * 0.32;
        z = Math.cos(i * 1.3) * 0.20;
        s.orb(x, 0.02, z, 0.10, 0.012, 0.09, i % 2 ? 0x3d8a48 : 0x4e9a52, 8);
        if (i % 2 === 0) {
          s.cyl(x + 0.04, 0.05, z - 0.02, 0.012, 0.012, 0.06, 0x6a8a38, 5);
          s.orb(x + 0.04, 0.09, z - 0.02, 0.035, 0.02, 0.035, 0xe8a0b4, 6);
        }
      }
    }

    function flowers() {
      var i, x, z, col;
      var cols = [0xd45a6a, 0xe0c04a, 0xd878a0, 0xf0e8d0, 0xc45a38];
      s.orb(0, 0.02, 0, 0.40, 0.03, 0.24, 0x4d7a38, 8);
      var n = H ? 18 : 10;
      for (i = 0; i < n; i++) {
        x = Math.sin(i * 2.1) * 0.34;
        z = Math.cos(i * 1.6) * 0.20;
        col = cols[i % cols.length];
        s.cyl(x, 0.05, z, 0.006, 0.005, 0.08, 0x4a7a34, 4);
        s.orb(x, 0.10, z, 0.028, 0.018, 0.028, col, 5);
      }
    }

    function snowPyramid(cx, cz, rx, rz, h, body, snowCol) {
      var n = H ? 8 : 6;
      var i, a, a2, p0, p1, s0, s1, line, line2;
      var peak = [cx + rx * 0.04, h, cz - rz * 0.06];
      var base = [];
      var snow = [];
      for (i = 0; i < n; i++) {
        a = i / n * TAU;
        base.push([
          cx + Math.sin(a) * rx * (0.92 + 0.08 * Math.sin(a * 3)),
          0,
          cz + Math.cos(a) * rz * (0.90 + 0.10 * Math.cos(a * 2))
        ]);
        line = 0.42 + 0.10 * Math.sin(a * 3.2 + cx * 4) + 0.06 * Math.cos(a * 5.1);
        snow.push([
          mix(base[i][0], peak[0], line),
          mix(0, peak[1], line),
          mix(base[i][2], peak[2], line)
        ]);
      }
      for (i = 0; i < n; i++) {
        p0 = base[i];
        p1 = base[(i + 1) % n];
        s0 = snow[i];
        s1 = snow[(i + 1) % n];
        s.quad(p0, p1, s1, s0, i % 2 ? body : hexMix(body, 0x3a4a58, 0.18));
        s.tri(s0, s1, peak, i % 2 ? snowCol : hexMix(snowCol, 0xffffff, 0.16));
        s.tri([cx, 0, cz], p1, p0, hexMix(body, 0x2a3438, 0.2));
      }
    }

    function snowpeak() {
      if (s.id === '四川-2') {
        // The scene already places four individual summits west to east.
        snowPyramid(0,0,.346,.295,1.08,0x63727e,0xf4f7fc);
        s.tree(.09,.005,.23,.16,'pine',0x265440);
        return;
      }
      snowPyramid(-0.18, -0.16, 0.46, 0.34, 0.95, 0x5a6a78, 0xe8eef2);
      snowPyramid(0.28, -0.20, 0.34, 0.26, 0.72, 0x4e5e6c, 0xf2f6f8);
      snowPyramid(0.02, -0.28, 0.28, 0.20, 0.58, 0x627484, 0xdce6ec);
      s.tree(-0.52, 0.02, 0.08, 0.22, 'pine', 0x2a4a34);
      s.tree(0.50, 0.02, 0.10, 0.20, 'pine', 0x2f5238);
      s.tree(-0.34, 0.02, -0.02, 0.18, 'pine', 0x245034);
      s.tree(0.18, 0.02, -0.04, 0.16, 'pine', 0x2a4a34);
      if (H) {
        s.tree(-0.08, 0.02, 0.06, 0.14, 'pine', 0x2f5238);
        s.tree(0.40, 0.02, -0.02, 0.15, 'pine', 0x245034);
        pebble(s, 0.22, 0.22, 0.03, 0xb8c0c6);
      }
    }

    function glacier() {
      snowpeak();
      s.rock(0.02, 0.08, 0.02, 0.16, 0.10, 0.28, 0xd8eef4);
      s.rock(0.00, 0.04, 0.18, 0.18, 0.08, 0.16, 0xc8e4ee);
      s.orb(0.02, 0.04, 0.28, 0.16, 0.025, 0.10, 0xb8d8e4, H ? 8 : 6);
      if (H) s.orb(0.06, 0.06, 0.22, 0.04, 0.012, 0.03, 0xe8f4fa, 5);
    }

    function karst() {
      var peaks = [
        [-0.52, -0.10, 0.15, 0.70],
        [-0.24, 0.08, 0.13, 0.88],
        [0.04, -0.08, 0.17, 1.04],
        [0.32, 0.06, 0.12, 0.82],
        [0.54, -0.12, 0.11, 0.64],
        [-0.06, -0.24, 0.10, 0.58],
        [0.18, 0.20, 0.09, 0.52]
      ];
      var i, p, h;
      s.orb(0, 0.018, 0.16, 0.68, 0.025, 0.22, 0x2f7a72, 10);
      s.orb(0.02, 0.024, 0.16, 0.46, 0.016, 0.14, 0x3a9090, 8);
      peaks = peaks.slice(0, H ? peaks.length : 5);
      for (i = 0; i < peaks.length; i++) {
        p = peaks[i];
        h = p[3] * (0.9 + s.rand() * 0.18);
        s.rock(p[0], 0, p[1], p[2] * 1.25, h * 0.28, p[2] * 1.05, 0x3d6a38);
        s.rock(p[0], h * 0.16, p[1], p[2] * 0.95, h * 0.42, p[2] * 0.82, 0x5a704c);
        s.rock(p[0] + 0.02, h * 0.46, p[1] - 0.01, p[2] * 0.62, h * 0.36, p[2] * 0.55, 0x6a7a58);
        s.rock(p[0], h * 0.74, p[1], p[2] * 0.32, h * 0.28, p[2] * 0.28, 0x7a8a62);
        bush(s, p[0], 0.02, p[1] + 0.06, 0.07, 0x3d6a38);
        bush(s, p[0] + 0.05, h * 0.22, p[1] + 0.03, 0.05, 0x456e38);
      }
    }

    function spire() {
      s.rock(0, 0, 0, 0.26, 0.14, 0.22, 0x6e685c);
      s.rock(-0.04, 0.10, -0.02, 0.16, 0.42, 0.14, 0x7a7468);
      s.rock(0.03, 0.42, 0.01, 0.12, 0.38, 0.11, 0x8a8274);
      s.rock(-0.02, 0.72, -0.01, 0.09, 0.28, 0.08, 0x9a9080);
      s.rock(0.04, 0.92, 0.02, 0.07, 0.16, 0.06, 0xb0a494);
      s.rock(-0.22, 0, 0.10, 0.12, 0.16, 0.10, 0x6e685e);
      s.rock(0.20, 0, -0.08, 0.11, 0.14, 0.10, 0x746e64);
      s.tree(0.02, 0.86, 0.02, 0.20, 'pine', 0x2a5434);
      bush(s, -0.16, 0.08, 0.12, 0.06, 0x3d6a34);
      if (H) pebble(s, 0.12, 0.12, 0.03, 0x7a7468);
    }

    function scallopPool(x, z, rx, rz, y, water) {
      var pts = [];
      var i, a, n = H ? 12 : 8;
      for (i = 0; i < n; i++) {
        a = i / n * TAU;
        pts.push([
          x + Math.sin(a) * rx * (0.86 + 0.14 * Math.sin(a * 3)),
          z + Math.cos(a) * rz * (0.90 + 0.10 * Math.cos(a * 2))
        ]);
      }
      s.slab(pts, y, 0.018, 0xe8d8a8);
      var inner = [];
      for (i = 0; i < pts.length; i++) {
        inner.push([x + (pts[i][0] - x) * 0.72, z + (pts[i][1] - z) * 0.72]);
      }
      s.slab(inner, y + 0.012, 0.008, water);
      s.slab(inner.map(function (p) {
        return [x + (p[0] - x) * 0.55, z + (p[1] - z) * 0.55];
      }), y + 0.018, 0.005, hexMix(water, 0xffffff, 0.22));
    }

    function pools() {
      var spots = [
        [-0.42, 0.22, 0.16, 0.10, 0.03, 0x2f9aaa],
        [-0.18, 0.28, 0.14, 0.09, 0.05, 0x3aada8],
        [0.08, 0.20, 0.15, 0.10, 0.04, 0x2a8a9a],
        [0.32, 0.26, 0.13, 0.09, 0.06, 0x48b8b0],
        [-0.34, 0.04, 0.14, 0.09, 0.10, 0x349eaa],
        [-0.08, 0.08, 0.16, 0.10, 0.12, 0x3eb0a8],
        [0.20, 0.02, 0.14, 0.09, 0.11, 0x2c92a0],
        [0.42, 0.08, 0.12, 0.08, 0.13, 0x46b4ac],
        [-0.22, -0.14, 0.13, 0.09, 0.18, 0x2a8898],
        [0.04, -0.10, 0.15, 0.10, 0.20, 0x3aa8a4],
        [0.28, -0.16, 0.12, 0.08, 0.19, 0x44b4ae],
        [-0.06, -0.28, 0.14, 0.09, 0.26, 0x318e9c],
        [0.18, -0.30, 0.11, 0.08, 0.25, 0x3eaaa6]
      ];
      var i, p, n = H ? spots.length : 8;
      s.rock(0, 0, -0.04, 0.62, 0.10, 0.40, 0xd8c48a);
      for (i = 0; i < n; i++) {
        p = spots[i];
        scallopPool(p[0] + (s.rand() - 0.5) * 0.03, p[1], p[2], p[3], p[4], p[5]);
      }
      if (H) {
        pebble(s, -0.50, 0.18, 0.03, 0xc4b07a);
        bush(s, 0.48, 0.02, -0.22, 0.05, 0x6a8a40);
      }
    }

    function lakeisles() {
      var i, x, z, r;
      s.orb(0, 0.02, 0, 0.78, 0.02, 0.46, 0x2a7a86, 12);
      s.orb(0, 0.03, 0, 0.50, 0.015, 0.30, 0x3a9098, 10);
      var n = H ? 11 : 7;
      for (i = 0; i < n; i++) {
        x = Math.sin(i * 1.9) * 0.52;
        z = Math.cos(i * 1.4) * 0.30;
        r = 0.08 + (i % 3) * 0.025;
        s.orb(x, 0.04, z, r, 0.03, r * 0.8, 0x4d8a42, 7);
        if (i % 2 === 0) s.tree(x, 0.05, z, 0.16, 'pine', 0x2f5a38);
      }
    }

    function foresthill() {
      var n = H ? 6 : 4;
      var i, x, z, h, w;
      s.rock(-0.06, 0, -0.22, 0.52, 0.18, 0.26, 0x3a6234);
      for (i = 0; i < n; i++) {
        x = mix(-0.52, 0.52, (i + 0.4) / n) + (s.rand() - 0.5) * 0.06;
        z = backZ();
        h = 0.28 + s.rand() * 0.34;
        w = 0.16 + s.rand() * 0.10;
        s.rock(x, 0, z, w, h * 0.7, w * 0.78, 0x3f6a38);
        s.orb(x, h * 0.62, z, w * 0.85, h * 0.28, w * 0.72, i % 2 ? 0x3a6234 : 0x4a7040, H ? 8 : 6);
        s.tree(x + 0.04, h * 0.42, Math.min(0.08, z + 0.05), 0.20 + s.rand() * 0.08, 'pine', i % 2 ? 0x245234 : 0x2c5a38);
        if (H) bush(s, x - 0.08, h * 0.28, z + 0.04, 0.06, 0x355e30);
      }
    }

    function bench() {
      var i, y, z, w, xoff, pts, k, a;
      for (i = 0; i < 6; i++) {
        y = 0.035 + i * 0.09;
        z = 0.30 - i * 0.09;
        w = 0.62 - i * 0.03;
        xoff = 0.08 * Math.sin(i * 0.9);
        s.rock(xoff, y * 0.3, z, w, 0.08, 0.12, i % 2 ? 0x5a8a3a : 0x4e7a34);
        pts = [];
        for (k = 0; k <= 10; k++) {
          a = mix(-1.1, 1.1, k / 10);
          pts.push([xoff + Math.sin(a) * w * 0.78, z + Math.cos(a) * 0.07 - 0.02]);
        }
        s.slab(pts.concat(pts.slice().reverse().map(function (p) {
          return [p[0] * 0.92, p[1] + 0.05];
        })), y + 0.05, 0.012, i % 2 ? 0x4a9aaa : 0x3d8a78);
      }
      if (H) {
        tuft(s, -0.42, 0.22, 0.05, 0x6a9a42);
        pebble(s, 0.40, -0.18, 0.03, 0x7a8a48);
      }
    }

    function bend() {
      var pts = [];
      var i, a, x, z;
      s.rock(-0.46, 0, -0.08, 0.28, 0.22, 0.30, 0xc4a05a);
      s.rock(0.48, 0, -0.04, 0.26, 0.20, 0.28, 0xb8924a);
      s.rock(-0.18, 0, -0.34, 0.34, 0.18, 0.16, 0xd4b06a);
      s.rock(0.22, 0, -0.32, 0.30, 0.16, 0.15, 0xc4a86a);
      s.rock(-0.52, 0, 0.22, 0.18, 0.12, 0.16, 0xb88848);
      s.rock(0.50, 0, 0.20, 0.16, 0.11, 0.15, 0xc49a52);
      for (i = 0; i <= 20; i++) {
        a = mix(PI * 0.12, PI * 1.18, i / 20);
        x = Math.cos(a) * 0.40;
        z = Math.sin(a) * 0.26 - 0.02;
        pts.push([x, z]);
      }
      s.path(pts, 0.20, 0.010, 0x1f6e78);
      s.path(pts, 0.14, 0.014, 0x2d8890);
      s.path(pts, 0.07, 0.018, 0x4eaaa4);
      if (H) {
        pebble(s, -0.28, 0.18, 0.03, 0xc4a05a);
        tuft(s, 0.30, 0.22, 0.045, 0x8a9a42);
      }
    }

    function loops() {
      var pts = [];
      var i, t, x, z;
      s.rock(-0.48, 0, -0.22, 0.22, 0.10, 0.16, 0x7a9a46);
      s.rock(0.46, 0, 0.20, 0.20, 0.09, 0.15, 0x6a8a3c);
      s.rock(-0.10, 0, -0.30, 0.28, 0.08, 0.12, 0x86a850);
      for (i = 0; i <= 32; i++) {
        t = i / 32;
        x = mix(-0.68, 0.68, t);
        z = 0.20 * Math.sin(t * TAU * 2.2) + 0.07 * Math.sin(t * TAU * 4.4);
        pts.push([x, z]);
      }
      s.path(pts, 0.16, 0.010, 0x1f6e78);
      s.path(pts, 0.11, 0.014, 0x3a8a92);
      s.path(pts, 0.06, 0.018, 0x5eaaa8);
      tuft(s, -0.40, 0.28, 0.05, 0x7a9a46);
      tuft(s, 0.36, -0.26, 0.05, 0x6a8a3c);
      if (H) pebble(s, 0.12, 0.22, 0.025, 0x8a8474);
    }

    function jiuzhai() {
      var poolsJ = [
        [-0.28, 0.18, 0.18, 0.11, 0x1f8a92],
        [0.02, 0.22, 0.16, 0.10, 0x2aa0a4],
        [0.28, 0.14, 0.14, 0.09, 0x248e9a],
        [-0.16, 0.00, 0.17, 0.10, 0x1a7e8c],
        [0.14, -0.02, 0.15, 0.09, 0x2c9aa0],
        [-0.04, -0.18, 0.16, 0.10, 0x218894]
      ];
      var i, p;
      s.rock(-0.08, 0, -0.36, 0.42, 0.46, 0.16, 0xd5dee4);
      s.rock(0.22, 0, -0.34, 0.28, 0.38, 0.14, 0xe8eef2);
      s.rock(-0.32, 0, -0.32, 0.22, 0.32, 0.12, 0xc8d4dc);
      s.rock(-0.06, 0.34, -0.38, 0.22, 0.16, 0.10, 0xf2f6f8);
      for (i = 0; i < poolsJ.length; i++) {
        p = poolsJ[i];
        scallopPool(p[0], p[1], p[2], p[3], 0.02 + i * 0.012, p[4]);
      }
      fallRibbon(0.00, 0.22, -0.22, 0.02, 0.06, -0.08, 0.10, 0xd8eef2);
      splash(0.02, 0.04, -0.04);
      s.tree(-0.52, 0.02, -0.08, 0.36, 'pine', 0x245234);
      s.tree(0.50, 0.02, -0.10, 0.34, 'pine', 0x2a5a38);
      s.tree(-0.40, 0.02, 0.16, 0.28, 'gold', 0xd4a43a);
      s.tree(0.38, 0.02, 0.18, 0.26, 'gold', 0xc45a28);
      s.rod([-0.10, 0.03, 0.16], [0.12, 0.035, 0.08], 0.012, 0x6a4a30, H ? 6 : 4, 0.008);
      s.rod([0.08, 0.03, 0.20], [0.22, 0.032, 0.10], 0.010, 0x5a3e28, H ? 5 : 4, 0.006);
      if (H) {
        s.tree(-0.22, 0.04, -0.22, 0.18, 'pine', 0x2f5a38);
        bush(s, 0.30, 0.02, 0.02, 0.05, 0xc45a28);
      }
    }

    function pond() {
      s.orb(0, 0.015, 0, 0.60, 0.02, 0.38, 0x3a8a78, 12);
      s.orb(0, 0.025, 0, 0.42, 0.015, 0.26, 0x4eaaa0, 10);
      s.orb(-0.18, 0.03, 0.08, 0.10, 0.012, 0.08, 0x3d8a48, 7);
      s.orb(0.16, 0.03, -0.06, 0.09, 0.012, 0.07, 0x4a9450, 7);
      s.rock(-0.48, 0, 0.12, 0.08, 0.06, 0.07, 0x8a8478);
      s.rock(0.46, 0, -0.10, 0.07, 0.05, 0.06, 0x7a7468);
      tuft(s, 0.40, 0.16, 0.06, 0x5d8a3c);
      if (H) s.orb(0.04, 0.04, 0.02, 0.02, 0.006, 0.016, 0xe4f6f2, 5);
    }

    function cedar() {
      s.cyl(0, 0.28, 0, 0.055, 0.038, 0.56, 0x5a3a28, H ? 8 : 6);
      s.cyl(0.02, 0.18, 0.01, 0.07, 0.05, 0.16, 0x4a3020, H ? 7 : 5);
      s.rod([0, 0.42, 0], [0.16, 0.58, 0.04], 0.016, 0x4a3020, 5, 0.008);
      s.rod([0, 0.50, 0], [-0.14, 0.66, -0.03], 0.014, 0x4a3020, 5, 0.007);
      s.orb(0, 0.78, 0, 0.22, 0.16, 0.20, 0x2a4a32, H ? 9 : 6);
      s.orb(0.10, 0.70, 0.04, 0.14, 0.11, 0.13, 0x345838, H ? 8 : 6);
      s.orb(-0.11, 0.72, -0.03, 0.13, 0.11, 0.12, 0x243e2c, H ? 8 : 6);
      s.orb(0.02, 0.90, -0.02, 0.12, 0.10, 0.11, 0x3a6240, H ? 7 : 5);
      s.rock(0.08, 0, 0.06, 0.06, 0.04, 0.05, 0x6e685c);
    }

    function pine() {
      s.cyl(0, 0.26, 0, 0.04, 0.028, 0.52, 0x8a3a28, H ? 7 : 5);
      s.tree(0, 0.08, 0, 0.92, 'pine', 0x2f6a45);
      s.rod([0, 0.40, 0], [0.14, 0.52, 0.03], 0.012, 0x6a3020, 4, 0.006);
      s.rock(-0.06, 0, 0.04, 0.05, 0.035, 0.04, 0x7a7468);
    }

    function poplar() {
      s.cyl(0, 0.38, 0, 0.032, 0.02, 0.76, 0xc8b070, H ? 7 : 5);
      s.orb(0, 0.78, 0, 0.12, 0.28, 0.11, 0xd4a43a, H ? 8 : 6);
      s.orb(0.05, 0.70, 0.02, 0.09, 0.18, 0.08, 0xe0b84a, H ? 7 : 5);
      s.orb(-0.04, 0.86, -0.02, 0.08, 0.16, 0.07, 0xc4922e, H ? 7 : 5);
      s.rod([0, 0.52, 0], [0.10, 0.68, 0.02], 0.01, 0x8a6840, 4, 0.005);
    }

    function drytree() {
      s.cyl(0, 0.30, 0, 0.04, 0.022, 0.60, 0x6a5a48, H ? 7 : 5);
      s.rod([0, 0.42, 0], [0.22, 0.70, 0.04], 0.016, 0x5a4a3a, 5, 0.006);
      s.rod([0, 0.48, 0], [-0.20, 0.74, -0.05], 0.014, 0x5a4a3a, 5, 0.005);
      s.rod([0, 0.56, 0], [0.06, 0.88, -0.10], 0.012, 0x4a3c30, 4, 0.004);
      s.rod([0.12, 0.62, 0.02], [0.26, 0.78, 0.10], 0.008, 0x4a3c30, 4, 0.003);
      s.rod([-0.10, 0.64, -0.02], [-0.24, 0.80, -0.12], 0.008, 0x4a3c30, 4, 0.003);
      s.rock(0.05, 0, 0.04, 0.05, 0.03, 0.04, 0x7a7468);
    }

    return {
      ridge: ridge,
      needles: needles,
      marblepeak: marblepeak,
      mesa: mesa,
      layers: layers,
      stacked: stacked,
      rocks: rocks,
      stripe: stripe,
      basalt: basalt,
      dunes: dunes,
      volcano: volcano,
      crater: crater,
      gorge: gorge,
      redcliffs: redcliffs,
      falls: falls,
      lipfalls: lipfalls,
      watercave: watercave,
      icecave: icecave,
      reeds: reeds,
      lotus: lotus,
      flowers: flowers,
      snowpeak: snowpeak,
      glacier: glacier,
      karst: karst,
      spire: spire,
      pools: pools,
      lakeisles: lakeisles,
      foresthill: foresthill,
      bench: bench,
      bend: bend,
      loops: loops,
      jiuzhai: jiuzhai,
      pond: pond,
      cedar: cedar,
      pine: pine,
      poplar: poplar,
      drytree: drytree
    };
  }

  function parseScene(text) {
    var tokens = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return null;
    var theme = tokens[0];
    var parts = [];
    var i, bits, name;
    function num(arr, idx, fallback) {
      if (arr[idx] == null || arr[idx] === '') return fallback;
      var v = Number(arr[idx]);
      return isFinite(v) ? v : fallback;
    }
    for (i = 1; i < tokens.length; i++) {
      bits = tokens[i].split(',');
      name = bits[0];
      if (!name) continue;
      parts.push({
        name: name,
        x: num(bits, 1, 0),
        z: num(bits, 2, 0),
        scale: num(bits, 3, 100),
        yaw: num(bits, 4, 0),
        y: num(bits, 5, 0)
      });
    }
    return { theme: theme, parts: parts };
  }

  function ensureShadow() {
    var THREE = root.THREE;
    if (sharedShadow || !THREE) return sharedShadow;
    var geo = new THREE.CircleGeometry(1, 36);
    geo.userData.shared = true;
    var mats = [
      new THREE.MeshBasicMaterial({ color: 0x1a1810, transparent: true, opacity: 0.04, depthWrite: false, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x1c1a12, transparent: true, opacity: 0.065, depthWrite: false, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x1a1810, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x16140e, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide })
    ];
    var i;
    for (i = 0; i < mats.length; i++) mats[i].userData.shared = true;
    sharedShadow = { geo: geo, mats: mats };
    return sharedShadow;
  }

  function addContactShadow(group) {
    var THREE = root.THREE;
    var pack = ensureShadow();
    if (!THREE || !pack) return;
    var specs = [
      { sx: 1.16, sz: 0.96, y: -0.136, mi: 0 },
      { sx: 1.06, sz: 0.86, y: -0.134, mi: 1 },
      { sx: 0.92, sz: 0.74, y: -0.132, mi: 2 },
      { sx: 0.72, sz: 0.56, y: -0.131, mi: 3 }
    ];
    var i, mesh;
    for (i = 0; i < specs.length; i++) {
      mesh = new THREE.Mesh(pack.geo, pack.mats[specs[i].mi]);
      mesh.rotation.x = -PI / 2;
      mesh.scale.set(specs[i].sx, specs[i].sz, 1);
      mesh.position.y = specs[i].y;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      group.add(mesh);
    }
  }

  function disposeMaterial(mat) {
    if (!mat || (mat.userData && mat.userData.shared)) return;
    if (mat.map && mat.map.isDataTexture) mat.map.dispose();
    if (typeof mat.dispose === 'function') mat.dispose();
  }

  function disposeScenic(group) {
    if (!group) return;
    group.traverse(function (obj) {
      if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.shared)) {
        if (typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
      }
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial);
        else disposeMaterial(obj.material);
      }
    });
  }

  function cacheOf(level) {
    return level === 'pin' ? pinCache : heroCache;
  }

  function cacheMax(level) {
    return level === 'pin' ? PIN_MAX : HERO_MAX;
  }

  function cacheGet(level, key) {
    var map = cacheOf(level);
    if (!map.has(key)) return null;
    var val = map.get(key);
    map.delete(key);
    map.set(key, val);
    return val;
  }

  function cacheSet(level, key, group) {
    var map = cacheOf(level);
    var max = cacheMax(level);
    if (map.has(key)) {
      disposeScenic(map.get(key));
      map.delete(key);
    }
    map.set(key, group);
    while (map.size > max) {
      var oldest = map.keys().next().value;
      var old = map.get(oldest);
      map.delete(oldest);
      disposeScenic(old);
    }
  }

  function buildScenic(entry, level, scene) {
    var s = root.atlasStudio(entry, level);
    drawChassis(s);
    drawTheme(s, scene.theme);
    var parts = typeof root.atlasPieces === 'function' ? (root.atlasPieces(s) || {}) : {};
    var natural = landPieces(s);
    var i, item, fn;
    for (i = 0; i < scene.parts.length; i++) {
      item = scene.parts[i];
      fn = parts[item.name] || natural[item.name];
      if (typeof fn !== 'function') throw Error(entry.id, item.name);
      s.at(item.x / 100, item.y / 100, item.z / 100, item.scale / 100, item.yaw * PI / 180, fn);
    }
    var g = s.finish();
    addContactShadow(g);
    g.rotation.y = -0.22;
    g.userData.scenicId = entry.id;
    return g;
  }

  function makeScenicModel(entry, level) {
    level = level === 'pin' ? 'pin' : 'hero';
    if (!entry || entry.id == null) return null;
    var scenes = root.ATLAS_SCENES;
    if (!scenes || scenes[entry.id] == null) return null;
    var scene = parseScene(scenes[entry.id]);
    if (!scene) return null;
    var key = String(entry.id) + '|' + level;
    var cached = cacheGet(level, key);
    if (cached) {
      var hit = cached.clone();
      hit.userData.scenicId = entry.id;
      return hit;
    }
    var built = buildScenic(entry, level, scene);
    cacheSet(level, key, built);
    var out = built.clone();
    out.userData.scenicId = entry.id;
    return out;
  }

  root.landPieces = landPieces;
  root.makeScenicModel = makeScenicModel;
})(typeof window !== 'undefined' ? window : this);
