(function (root) {
  'use strict';

  var PI = Math.PI;
  var TAU = PI * 2;
  var SIN38 = Math.sin(38 * PI / 180);
  var COS38 = Math.cos(38 * PI / 180);

  // Light from left (-X), front (+Z), above (+Y). Camera sits on +Z looking down 38°.
  var SUNX = -0.52, SUNY = 0.78, SUNZ = 0.35;
  (function () {
    var L = Math.sqrt(SUNX * SUNX + SUNY * SUNY + SUNZ * SUNZ);
    SUNX /= L; SUNY /= L; SUNZ /= L;
  })();
  var VIEWX = 0, VIEWY = SIN38, VIEWZ = COS38;
  var HX = SUNX + VIEWX, HY = SUNY + VIEWY, HZ = SUNZ + VIEWZ;
  (function () {
    var L = Math.sqrt(HX * HX + HY * HY + HZ * HZ);
    HX /= L; HY /= L; HZ /= L;
  })();

  var IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  var RING = Object.create(null);

  function unitRing(n) {
    var cached = RING[n];
    if (cached) return cached;
    var arr = new Float64Array(n * 2);
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU;
      arr[i * 2] = Math.sin(a);
      arr[i * 2 + 1] = Math.cos(a);
    }
    RING[n] = arr;
    return arr;
  }

  function hash32(str) {
    var h = 2166136261;
    var s = String(str == null ? '0' : str);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function finite3(x, y, z) {
    return isFinite(x) && isFinite(y) && isFinite(z);
  }

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  function segs(n, fallback) {
    n = n == null ? fallback : n | 0;
    return n < 3 ? 3 : n;
  }

  root.atlasStudio = function atlasStudio(entry, level) {
    var THREE = root.THREE;
    var hero = level !== 'pin';
    var seed = hash32(entry && (entry.id != null ? entry.id : entry.name));
    var palette = Object.create(null);
    var positions = [];
    var colors = [];
    var stack = [IDENT.slice()];
    var M = stack[0];
    var finished = null;

    var sx = 0, sy = 0, sz = 0;
    var ax = 0, ay = 0, az = 0;
    var bx = 0, by = 0, bz = 0;
    var cx = 0, cy = 0, cz = 0;

    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function tintOf(col) {
      if (col == null) col = 0xc8c0b0;
      var hit = palette[col];
      if (hit) return hit;
      var c = new THREE.Color(col);
      if (c.convertSRGBToLinear) c.convertSRGBToLinear();
      hit = [c.r, c.g, c.b];
      palette[col] = hit;
      return hit;
    }

    function xform(x, y, z) {
      sx = M[0] * x + M[1] * y + M[2] * z + M[3];
      sy = M[4] * x + M[5] * y + M[6] * z + M[7];
      sz = M[8] * x + M[9] * y + M[10] * z + M[11];
    }

    function xformN(nx, ny, nz) {
      ax = M[0] * nx + M[1] * ny + M[2] * nz;
      ay = M[4] * nx + M[5] * ny + M[6] * nz;
      az = M[8] * nx + M[9] * ny + M[10] * nz;
      var L = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
      ax /= L; ay /= L; az /= L;
    }

    function shade(nx, ny, nz, tint, tone) {
      var nd = nx * SUNX + ny * SUNY + nz * SUNZ;
      var wrap = nd >= 0 ? nd : -nd * 0.38;
      var hemi = ny >= 0 ? ny : -ny * 0.25;
      var ndh = nx * HX + ny * HY + nz * HZ;
      if (ndh < 0) ndh = -ndh * 0.35;
      var spec = ndh * ndh;
      spec = spec * spec * spec * 0.16;
      var light = (0.62 + 0.34 * wrap + 0.08 * hemi + spec) * (tone == null ? 1 : tone);
      if (light < 0.58) light = 0.58;
      if (light > 1.16) light = 1.16;
      var r = tint[0] * light;
      var g = tint[1] * light;
      var b = tint[2] * light;
      // Keep warm whites clean: lift near-white highlights slightly toward warm paper.
      if (tint[0] > 0.72 && tint[1] > 0.68 && tint[2] > 0.58 && light > 0.92) {
        r = mix(r, Math.min(1.08, r * 1.03 + 0.02), 0.35);
        g = mix(g, Math.min(1.06, g * 1.015 + 0.012), 0.28);
        b = mix(b, b * 0.985, 0.22);
      }
      return [r, g, b];
    }

    function pushV(x, y, z, rgb) {
      positions.push(x, y, z);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }

    function emitWorld(x0, y0, z0, x1, y1, z1, x2, y2, z2, col, tone) {
      if (!finite3(x0, y0, z0) || !finite3(x1, y1, z1) || !finite3(x2, y2, z2)) return;
      var e1x = x1 - x0, e1y = y1 - y0, e1z = z1 - z0;
      var e2x = x2 - x0, e2y = y2 - y0, e2z = z2 - z0;
      var nx = e1y * e2z - e1z * e2y;
      var ny = e1z * e2x - e1x * e2z;
      var nz = e1x * e2y - e1y * e2x;
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (!(nl > 1e-12)) return;
      nx /= nl; ny /= nl; nz /= nl;
      var rgb = shade(nx, ny, nz, tintOf(col), tone);
      pushV(x0, y0, z0, rgb);
      pushV(x1, y1, z1, rgb);
      pushV(x2, y2, z2, rgb);
    }

    function emitSmooth(p0, n0, p1, n1, p2, n2, col, tone) {
      if (!finite3(p0[0], p0[1], p0[2]) || !finite3(p1[0], p1[1], p1[2]) || !finite3(p2[0], p2[1], p2[2])) return;
      var tint = tintOf(col);
      pushV(p0[0], p0[1], p0[2], shade(n0[0], n0[1], n0[2], tint, tone));
      pushV(p1[0], p1[1], p1[2], shade(n1[0], n1[1], n1[2], tint, tone));
      pushV(p2[0], p2[1], p2[2], shade(n2[0], n2[1], n2[2], tint, tone));
    }

    function tri(a, b, c, col) {
      xform(a[0], a[1], a[2]);
      var x0 = sx, y0 = sy, z0 = sz;
      xform(b[0], b[1], b[2]);
      var x1 = sx, y1 = sy, z1 = sz;
      xform(c[0], c[1], c[2]);
      emitWorld(x0, y0, z0, x1, y1, z1, sx, sy, sz, col);
    }

    function quad(a, b, c, d, col) {
      tri(a, b, c, col);
      tri(a, c, d, col);
    }

    function rotZY(px, py, pz, rotY, rotZ, out) {
      var x = px, y = py, z = pz;
      if (rotZ) {
        var cz0 = Math.cos(rotZ), sz0 = Math.sin(rotZ);
        var xz = x * cz0 - y * sz0;
        y = x * sz0 + y * cz0;
        x = xz;
      }
      if (rotY) {
        var cy0 = Math.cos(rotY), sy0 = Math.sin(rotY);
        var xy = x * cy0 + z * sy0;
        z = -x * sy0 + z * cy0;
        x = xy;
      }
      out[0] = x; out[1] = y; out[2] = z;
    }

    function box(x, y, z, w, h, d, col, rotY, rotZ) {
      rotY = rotY || 0;
      rotZ = rotZ || 0;
      var hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
      var p = [
        [-hw, -hh, -hd], [hw, -hh, -hd], [hw, hh, -hd], [-hw, hh, -hd],
        [-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]
      ];
      var wp = new Array(8);
      var tmp = [0, 0, 0];
      for (var i = 0; i < 8; i++) {
        rotZY(p[i][0], p[i][1], p[i][2], rotY, rotZ, tmp);
        xform(tmp[0] + x, tmp[1] + y, tmp[2] + z);
        wp[i] = [sx, sy, sz];
      }
      function face(i0, i1, i2, i3, tone) {
        emitWorld(wp[i0][0], wp[i0][1], wp[i0][2], wp[i1][0], wp[i1][1], wp[i1][2], wp[i2][0], wp[i2][1], wp[i2][2], col, tone);
        emitWorld(wp[i0][0], wp[i0][1], wp[i0][2], wp[i2][0], wp[i2][1], wp[i2][2], wp[i3][0], wp[i3][1], wp[i3][2], col, tone);
      }
      face(4, 5, 6, 7, 1.04);
      face(1, 0, 3, 2, 0.90);
      face(5, 1, 2, 6, 0.96);
      face(0, 4, 7, 3, 0.93);
      face(3, 7, 6, 2, 1.08);
      face(0, 1, 5, 4, 0.78);
    }

    function cyl(x, y, z, rb, rt, h, col, n, depthRatio, yaw) {
      n = segs(n, 20);
      depthRatio = depthRatio == null ? 1 : depthRatio;
      yaw = yaw || 0;
      rb = rb || 0;
      rt = rt || 0;
      var ring = unitRing(n);
      var cyw = Math.cos(yaw), syw = Math.sin(yaw);
      var y0 = y - h * 0.5, y1 = y + h * 0.5;
      var bot = new Array(n), top = new Array(n);
      var i, u, v, xr, zr, wx, wz;
      for (i = 0; i < n; i++) {
        u = ring[i * 2];
        v = ring[i * 2 + 1];
        xr = u * rb; zr = v * rb * depthRatio;
        wx = xr * cyw + zr * syw;
        wz = -xr * syw + zr * cyw;
        xform(x + wx, y0, z + wz);
        bot[i] = [sx, sy, sz];
        xr = u * rt; zr = v * rt * depthRatio;
        wx = xr * cyw + zr * syw;
        wz = -xr * syw + zr * cyw;
        xform(x + wx, y1, z + wz);
        top[i] = [sx, sy, sz];
      }
      xform(x, y0, z);
      var bc = [sx, sy, sz];
      xform(x, y1, z);
      var tc = [sx, sy, sz];
      for (i = 0; i < n; i++) {
        var j = (i + 1) % n;
        var tone = 0.92 + 0.10 * Math.cos((i + 0.5) / n * TAU - 0.7);
        if (rb > 1e-8 || rt > 1e-8) {
          emitWorld(bot[i][0], bot[i][1], bot[i][2], bot[j][0], bot[j][1], bot[j][2], top[j][0], top[j][1], top[j][2], col, tone);
          emitWorld(bot[i][0], bot[i][1], bot[i][2], top[j][0], top[j][1], top[j][2], top[i][0], top[i][1], top[i][2], col, tone);
        }
        if (rt > 1e-8) emitWorld(tc[0], tc[1], tc[2], top[i][0], top[i][1], top[i][2], top[j][0], top[j][1], top[j][2], col, 1.06);
        if (rb > 1e-8) emitWorld(bc[0], bc[1], bc[2], bot[j][0], bot[j][1], bot[j][2], bot[i][0], bot[i][1], bot[i][2], col, 0.80);
      }
    }

    function orb(x, y, z, rx, ry, rz, col, n) {
      n = segs(n, 10);
      var m = Math.max(3, Math.round(n * (hero ? 0.62 : 0.48)));
      rx = rx || 1e-4; ry = ry || 1e-4; rz = rz || 1e-4;
      var verts = [];
      var norms = [];
      var ia, ib, t, p, st, ct, sp, cp, px, py, pz, nx, ny, nz, nl;
      for (ib = 0; ib <= m; ib++) {
        t = ib / m;
        p = t * PI;
        sp = Math.sin(p); cp = Math.cos(p);
        for (ia = 0; ia <= n; ia++) {
          var a = ia / n * TAU;
          st = Math.sin(a); ct = Math.cos(a);
          px = rx * sp * st;
          py = ry * cp;
          pz = rz * sp * ct;
          nx = px / (rx * rx);
          ny = py / (ry * ry);
          nz = pz / (rz * rz);
          nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;
          xform(x + px, y + py, z + pz);
          verts.push([sx, sy, sz]);
          xformN(nx, ny, nz);
          norms.push([ax, ay, az]);
        }
      }
      var stride = n + 1;
      for (ib = 0; ib < m; ib++) {
        for (ia = 0; ia < n; ia++) {
          var i00 = ib * stride + ia;
          var i10 = i00 + 1;
          var i01 = i00 + stride;
          var i11 = i01 + 1;
          if (ib === 0) {
            emitSmooth(verts[i00], norms[i00], verts[i01], norms[i01], verts[i11], norms[i11], col);
          } else if (ib === m - 1) {
            emitSmooth(verts[i00], norms[i00], verts[i01], norms[i01], verts[i10], norms[i10], col);
          } else {
            emitSmooth(verts[i00], norms[i00], verts[i01], norms[i01], verts[i10], norms[i10], col);
            emitSmooth(verts[i10], norms[i10], verts[i01], norms[i01], verts[i11], norms[i11], col);
          }
        }
      }
    }

    function basisFrom(dx, dy, dz) {
      var L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      dx /= L; dy /= L; dz /= L;
      var ux, uy, uz, vx, vy, vz;
      if (Math.abs(dy) < 0.92) {
        ux = dz; uy = 0; uz = -dx;
      } else {
        ux = 1; uy = 0; uz = 0;
      }
      var ul = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
      ux /= ul; uy /= ul; uz /= ul;
      vx = dy * uz - dz * uy;
      vy = dz * ux - dx * uz;
      vz = dx * uy - dy * ux;
      return [dx, dy, dz, ux, uy, uz, vx, vy, vz, L];
    }

    function rod(a, b, r, col, n, rt) {
      n = segs(n, 7);
      if (rt == null) rt = r;
      var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      var B = basisFrom(dx, dy, dz);
      if (B[9] < 1e-6) return;
      var ring = unitRing(n);
      var bot = new Array(n), top = new Array(n);
      var i, u, v, px, py, pz;
      for (i = 0; i < n; i++) {
        u = ring[i * 2];
        v = ring[i * 2 + 1];
        px = a[0] + (B[3] * u + B[6] * v) * r;
        py = a[1] + (B[4] * u + B[7] * v) * r;
        pz = a[2] + (B[5] * u + B[8] * v) * r;
        xform(px, py, pz);
        bot[i] = [sx, sy, sz];
        px = b[0] + (B[3] * u + B[6] * v) * rt;
        py = b[1] + (B[4] * u + B[7] * v) * rt;
        pz = b[2] + (B[5] * u + B[8] * v) * rt;
        xform(px, py, pz);
        top[i] = [sx, sy, sz];
      }
      xform(a[0], a[1], a[2]);
      var ac = [sx, sy, sz];
      xform(b[0], b[1], b[2]);
      var bcpt = [sx, sy, sz];
      for (i = 0; i < n; i++) {
        var j = (i + 1) % n;
        var tone = 0.93 + 0.09 * Math.cos(i / n * TAU);
        emitWorld(bot[i][0], bot[i][1], bot[i][2], bot[j][0], bot[j][1], bot[j][2], top[j][0], top[j][1], top[j][2], col, tone);
        emitWorld(bot[i][0], bot[i][1], bot[i][2], top[j][0], top[j][1], top[j][2], top[i][0], top[i][1], top[i][2], col, tone);
        if (r > 1e-8) emitWorld(ac[0], ac[1], ac[2], bot[j][0], bot[j][1], bot[j][2], bot[i][0], bot[i][1], bot[i][2], col, 0.84);
        if (rt > 1e-8) emitWorld(bcpt[0], bcpt[1], bcpt[2], top[i][0], top[i][1], top[i][2], top[j][0], top[j][1], top[j][2], col, 1.04);
      }
    }

    function line(points, r, col, n) {
      if (!points || points.length < 2) return;
      n = segs(n, 6);
      for (var i = 0; i < points.length - 1; i++) rod(points[i], points[i + 1], r, col, n, r);
      if (hero && points.length > 2) {
        for (i = 1; i < points.length - 1; i++) {
          orb(points[i][0], points[i][1], points[i][2], r, r, r, col, Math.max(6, n));
        }
      }
    }

    function polyArea(pts) {
      var a = 0;
      for (var i = 0, n = pts.length; i < n; i++) {
        var p = pts[i], q = pts[(i + 1) % n];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return a * 0.5;
    }

    function cleanPoly(points2D) {
      var pts = [];
      if (!points2D) return pts;
      for (var i = 0; i < points2D.length; i++) {
        var p = points2D[i];
        if (!p) continue;
        var x = p[0], z = p[1];
        if (!isFinite(x) || !isFinite(z)) continue;
        if (pts.length && Math.abs(pts[pts.length - 1][0] - x) < 1e-9 && Math.abs(pts[pts.length - 1][1] - z) < 1e-9) continue;
        pts.push([x, z]);
      }
      if (pts.length > 2) {
        var a = pts[0], b = pts[pts.length - 1];
        if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) pts.pop();
      }
      return pts;
    }

    function slab(points2D, y, h, col) {
      var pts = cleanPoly(points2D);
      if (pts.length < 3) return;
      h = h || 0;
      var yTop = y;
      var yBot = y - h;
      var contour = [];
      var i;
      for (i = 0; i < pts.length; i++) contour.push(new THREE.Vector2(pts[i][0], pts[i][1]));
      var faces = [];
      try {
        faces = THREE.ShapeUtils.triangulateShape(contour, []) || [];
      } catch (err) {
        faces = [];
      }
      if (!faces.length) {
        for (i = 1; i < pts.length - 1; i++) faces.push([0, i, i + 1]);
      }
      var top = [], bot = [];
      for (i = 0; i < pts.length; i++) {
        xform(pts[i][0], yTop, pts[i][1]);
        top.push([sx, sy, sz]);
        xform(pts[i][0], yBot, pts[i][1]);
        bot.push([sx, sy, sz]);
      }
      var ccw = polyArea(pts) > 0;
      for (i = 0; i < faces.length; i++) {
        var f = faces[i];
        var a = f[0], b = f[1], c = f[2];
        if (a == null || b == null || c == null) continue;
        emitWorld(top[a][0], top[a][1], top[a][2], top[b][0], top[b][1], top[b][2], top[c][0], top[c][1], top[c][2], col, 1.06);
        emitWorld(bot[a][0], bot[a][1], bot[a][2], bot[c][0], bot[c][1], bot[c][2], bot[b][0], bot[b][1], bot[b][2], col, 0.76);
      }
      for (i = 0; i < pts.length; i++) {
        var j = (i + 1) % pts.length;
        var t0 = top[i], t1 = top[j], b0 = bot[i], b1 = bot[j];
        if (ccw) {
          emitWorld(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2], t1[0], t1[1], t1[2], col, 0.86);
          emitWorld(b0[0], b0[1], b0[2], t1[0], t1[1], t1[2], t0[0], t0[1], t0[2], col, 0.86);
        } else {
          emitWorld(b0[0], b0[1], b0[2], t0[0], t0[1], t0[2], t1[0], t1[1], t1[2], col, 0.86);
          emitWorld(b0[0], b0[1], b0[2], t1[0], t1[1], t1[2], b1[0], b1[1], b1[2], col, 0.86);
        }
      }
    }

    function diskXZ(x, z, y, r, col, n) {
      n = segs(n, hero ? 12 : 8);
      var ring = unitRing(n);
      xform(x, y, z);
      var c0 = [sx, sy, sz];
      var prev = null, first = null, i, px, pz;
      for (i = 0; i <= n; i++) {
        var k = i % n;
        px = x + ring[k * 2] * r;
        pz = z + ring[k * 2 + 1] * r;
        xform(px, y, pz);
        var cur = [sx, sy, sz];
        if (i === 0) first = cur;
        if (prev) emitWorld(c0[0], c0[1], c0[2], prev[0], prev[1], prev[2], cur[0], cur[1], cur[2], col, 1.04);
        prev = cur;
      }
    }

    function path(points2D, width, y, col) {
      var pts = cleanPoly(points2D);
      if (!pts.length) return;
      var r = Math.abs(width) * 0.5;
      if (!(r > 1e-8)) return;
      var n = hero ? 12 : 8;
      var i;
      for (i = 0; i < pts.length; i++) diskXZ(pts[i][0], pts[i][1], y, r, col, n);
      for (i = 0; i < pts.length - 1; i++) {
        var x0 = pts[i][0], z0 = pts[i][1];
        var x1 = pts[i + 1][0], z1 = pts[i + 1][1];
        var dx = x1 - x0, dz = z1 - z0;
        var L = Math.sqrt(dx * dx + dz * dz);
        if (L < 1e-8) continue;
        var nx = -dz / L * r, nz = dx / L * r;
        quad(
          [x0 + nx, y, z0 + nz],
          [x1 + nx, y, z1 + nz],
          [x1 - nx, y, z1 - nz],
          [x0 - nx, y, z0 - nz],
          col
        );
      }
    }

    function mul34(A, B, out) {
      out[0] = A[0] * B[0] + A[1] * B[4] + A[2] * B[8];
      out[1] = A[0] * B[1] + A[1] * B[5] + A[2] * B[9];
      out[2] = A[0] * B[2] + A[1] * B[6] + A[2] * B[10];
      out[3] = A[0] * B[3] + A[1] * B[7] + A[2] * B[11] + A[3];
      out[4] = A[4] * B[0] + A[5] * B[4] + A[6] * B[8];
      out[5] = A[4] * B[1] + A[5] * B[5] + A[6] * B[9];
      out[6] = A[4] * B[2] + A[5] * B[6] + A[6] * B[10];
      out[7] = A[4] * B[3] + A[5] * B[7] + A[6] * B[11] + A[7];
      out[8] = A[8] * B[0] + A[9] * B[4] + A[10] * B[8];
      out[9] = A[8] * B[1] + A[9] * B[5] + A[10] * B[9];
      out[10] = A[8] * B[2] + A[9] * B[6] + A[10] * B[10];
      out[11] = A[8] * B[3] + A[9] * B[7] + A[10] * B[11] + A[11];
    }

    function at(x, y, z, scale, yaw, fn) {
      scale = scale == null ? 1 : scale;
      yaw = yaw || 0;
      var c = Math.cos(yaw), s = Math.sin(yaw);
      var local = [
        scale * c, 0, scale * s, x,
        0, scale, 0, y,
        -scale * s, 0, scale * c, z
      ];
      var next = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      mul34(M, local, next);
      stack.push(next);
      M = next;
      try {
        if (typeof fn === 'function') fn();
      } finally {
        stack.pop();
        M = stack[stack.length - 1];
      }
    }

    function shadeMix(col, k) {
      var c = new THREE.Color(col == null ? 0xc8c0b0 : col);
      c.r = clamp(c.r * k, 0, 1);
      c.g = clamp(c.g * k, 0, 1);
      c.b = clamp(c.b * k, 0, 1);
      return c.getHex();
    }

    function tree(x, y, z, h, kind, color) {
      kind = kind || 'pine';
      h = h || 0.4;
      var bark = 0x6a4630;
      var barkDark = 0x4d3222;
      var canopy;
      var nTrunk = hero ? 7 : 5;
      if (kind === 'pine') {
        canopy = color ? color : 0x2f6a45;
        var tw = h * 0.035;
        cyl(x, y + h * 0.22, z, tw, tw * 0.72, h * 0.44, bark, nTrunk);
        var layers = hero ? 4 : 3;
        for (var i = 0; i < layers; i++) {
          var t = i / (layers - 1 || 1);
          var yy = y + h * (0.34 + t * 0.42);
          var rr = h * (0.28 - t * 0.14);
          var hh = h * (0.34 - t * 0.04);
          var cc = color ? color : shadeMix(canopy, 0.86 + t * 0.28);
          cyl(x, yy, z, rr, h * 0.012, hh, cc, hero ? 8 : 6);
        }
        if (hero) {
          rod([x, y + h * 0.38, z], [x + h * 0.12, y + h * 0.46, z + h * 0.04], tw * 0.45, barkDark, 5, tw * 0.2);
          rod([x, y + h * 0.50, z], [x - h * 0.10, y + h * 0.58, z - h * 0.03], tw * 0.4, barkDark, 5, tw * 0.18);
        }
      } else if (kind === 'willow') {
        canopy = color ? color : 0x7ea34a;
        cyl(x, y + h * 0.28, z, h * 0.04, h * 0.028, h * 0.56, bark, nTrunk);
        orb(x, y + h * 0.70, z, h * 0.26, h * 0.16, h * 0.24, canopy, hero ? 9 : 6);
        orb(x + h * 0.08, y + h * 0.64, z - h * 0.04, h * 0.16, h * 0.12, h * 0.15, color ? color : 0x93b456, hero ? 8 : 6);
        var strands = hero ? 9 : 5;
        for (i = 0; i < strands; i++) {
          var ang = i / strands * TAU + 0.3;
          var rad = h * (0.16 + (i % 3) * 0.03);
          var x1 = x + Math.sin(ang) * rad;
          var z1 = z + Math.cos(ang) * rad;
          line([
            [x + Math.sin(ang) * h * 0.06, y + h * 0.68, z + Math.cos(ang) * h * 0.06],
            [x1, y + h * 0.46, z1],
            [x1 + Math.sin(ang) * h * 0.03, y + h * 0.22, z1 + Math.cos(ang) * h * 0.03]
          ], h * 0.012, color ? color : shadeMix(canopy, 0.9 + (i % 2) * 0.12), hero ? 5 : 4);
        }
      } else if (kind === 'palm') {
        canopy = color ? color : 0x3f8a45;
        cyl(x, y + h * 0.40, z, h * 0.035, h * 0.022, h * 0.80, 0x8a6238, nTrunk, 1, 0.2);
        if (hero) {
          for (i = 0; i < 4; i++) {
            cyl(x, y + h * (0.16 + i * 0.16), z, h * 0.038, h * 0.034, h * 0.03, 0x6e4a2c, 6);
          }
        }
        var fronds = hero ? 7 : 5;
        for (i = 0; i < fronds; i++) {
          ang = i / fronds * TAU + 0.15;
          var reach = h * 0.34;
          var tipx = x + Math.sin(ang) * reach;
          var tipz = z + Math.cos(ang) * reach;
          var midy = y + h * 0.86;
          orb(x + Math.sin(ang) * reach * 0.45, midy, z + Math.cos(ang) * reach * 0.45, h * 0.07, h * 0.025, h * 0.16, color ? color : shadeMix(canopy, 0.9 + (i % 3) * 0.08), hero ? 7 : 5);
          rod([x, y + h * 0.80, z], [tipx, y + h * 0.74, tipz], h * 0.01, 0x6d8a38, 4, h * 0.004);
        }
        orb(x, y + h * 0.82, z, h * 0.07, h * 0.05, h * 0.07, color ? color : 0x2f6d38, hero ? 7 : 5);
      } else if (kind === 'pink') {
        canopy = color ? color : 0xe7a0b4;
        cyl(x, y + h * 0.26, z, h * 0.038, h * 0.024, h * 0.52, bark, nTrunk);
        if (hero) {
          rod([x, y + h * 0.40, z], [x + h * 0.12, y + h * 0.58, z + h * 0.02], h * 0.016, barkDark, 5, h * 0.008);
          rod([x, y + h * 0.44, z], [x - h * 0.11, y + h * 0.60, z - h * 0.03], h * 0.015, barkDark, 5, h * 0.008);
        }
        orb(x, y + h * 0.70, z, h * 0.24, h * 0.20, h * 0.22, canopy, hero ? 9 : 6);
        orb(x + h * 0.12, y + h * 0.64, z + h * 0.04, h * 0.14, h * 0.12, h * 0.13, color ? color : 0xf0b7c6, hero ? 8 : 6);
        orb(x - h * 0.11, y + h * 0.66, z - h * 0.05, h * 0.13, h * 0.12, h * 0.14, color ? color : 0xd989a4, hero ? 8 : 6);
        if (hero) {
          orb(x + h * 0.04, y + h * 0.80, z - h * 0.06, h * 0.10, h * 0.08, h * 0.09, color ? color : 0xf6c9d4, 7);
        }
      } else if (kind === 'gold') {
        canopy = color ? color : 0xd4a43a;
        cyl(x, y + h * 0.30, z, h * 0.042, h * 0.026, h * 0.60, 0x7a5532, nTrunk);
        if (hero) {
          rod([x, y + h * 0.42, z], [x + h * 0.14, y + h * 0.62, z + h * 0.05], h * 0.018, barkDark, 5, h * 0.008);
          rod([x, y + h * 0.48, z], [x - h * 0.13, y + h * 0.66, z - h * 0.04], h * 0.016, barkDark, 5, h * 0.008);
          rod([x, y + h * 0.52, z], [x + h * 0.02, y + h * 0.70, z - h * 0.12], h * 0.014, barkDark, 5, h * 0.007);
        }
        orb(x, y + h * 0.74, z, h * 0.22, h * 0.18, h * 0.20, canopy, hero ? 9 : 6);
        orb(x + h * 0.13, y + h * 0.68, z + h * 0.03, h * 0.13, h * 0.12, h * 0.12, color ? color : 0xe0b84a, hero ? 8 : 6);
        orb(x - h * 0.12, y + h * 0.70, z - h * 0.04, h * 0.14, h * 0.13, h * 0.13, color ? color : 0xc4922e, hero ? 8 : 6);
        orb(x + h * 0.02, y + h * 0.84, z - h * 0.02, h * 0.11, h * 0.10, h * 0.10, color ? color : 0xe8c45c, hero ? 7 : 5);
      } else {
        canopy = color ? color : 0x4f8a3c;
        cyl(x, y + h * 0.24, z, h * 0.04, h * 0.026, h * 0.48, bark, nTrunk);
        if (hero) {
          rod([x, y + h * 0.36, z], [x + h * 0.11, y + h * 0.52, z + h * 0.03], h * 0.016, barkDark, 5, h * 0.008);
          rod([x, y + h * 0.40, z], [x - h * 0.10, y + h * 0.54, z - h * 0.04], h * 0.015, barkDark, 5, h * 0.008);
        }
        orb(x, y + h * 0.68, z, h * 0.26, h * 0.22, h * 0.24, canopy, hero ? 9 : 6);
        orb(x + h * 0.13, y + h * 0.62, z + h * 0.05, h * 0.16, h * 0.14, h * 0.15, color ? color : 0x6aa34a, hero ? 8 : 6);
        orb(x - h * 0.12, y + h * 0.64, z - h * 0.04, h * 0.15, h * 0.14, h * 0.16, color ? color : 0x3f7a34, hero ? 8 : 6);
        if (hero) orb(x + h * 0.02, y + h * 0.80, z - h * 0.03, h * 0.12, h * 0.10, h * 0.11, color ? color : 0x7cb356, 7);
      }
    }

    function rockPebble(x, y, z, rx, h, rz, col) {
      var local = hash32(seed + ':p:' + x.toFixed(4) + ':' + z.toFixed(4) + ':' + h.toFixed(4));
      function jr() {
        local = (Math.imul(local, 1664525) + 1013904223) >>> 0;
        return local / 4294967296;
      }
      var pts = [];
      var rings = hero ? 3 : 2;
      var n = hero ? 7 : 5;
      var iy, ia, yy, rad, ang, jx, jz;
      pts.push([0, 1, 0]);
      for (iy = 1; iy <= rings; iy++) {
        yy = 1 - iy / (rings + 0.15);
        rad = Math.sin(iy / (rings + 0.4) * PI) * (0.78 + jr() * 0.18);
        for (ia = 0; ia < n; ia++) {
          ang = ia / n * TAU + jr() * 0.18;
          jx = Math.sin(ang) * rad * (0.82 + jr() * 0.28);
          jz = Math.cos(ang) * rad * (0.82 + jr() * 0.28);
          pts.push([jx, yy + (jr() - 0.5) * 0.08, jz]);
        }
      }
      pts.push([0, 0, 0]);
      var minY = 1e9, maxY = -1e9;
      for (iy = 0; iy < pts.length; iy++) {
        if (pts[iy][1] < minY) minY = pts[iy][1];
        if (pts[iy][1] > maxY) maxY = pts[iy][1];
      }
      var span = maxY - minY || 1;
      var world = [];
      for (iy = 0; iy < pts.length; iy++) {
        var py = y + (pts[iy][1] - minY) / span * h;
        xform(x + pts[iy][0] * rx, py, z + pts[iy][2] * rz);
        world.push([sx, sy, sz]);
      }
      function face(i0, i1, i2, tone) {
        emitWorld(world[i0][0], world[i0][1], world[i0][2], world[i1][0], world[i1][1], world[i1][2], world[i2][0], world[i2][1], world[i2][2], col, tone);
      }
      var top = 0, bot = world.length - 1;
      for (ia = 0; ia < n; ia++) {
        face(top, 1 + ia, 1 + (ia + 1) % n, 1.05);
      }
      for (iy = 0; iy < rings - 1; iy++) {
        for (ia = 0; ia < n; ia++) {
          var r0 = 1 + iy * n + ia;
          var r1 = 1 + iy * n + (ia + 1) % n;
          var r2 = 1 + (iy + 1) * n + ia;
          var r3 = 1 + (iy + 1) * n + (ia + 1) % n;
          var tone = 0.88 + (ia % 3) * 0.06;
          face(r0, r2, r1, tone);
          face(r1, r2, r3, tone * 0.96);
        }
      }
      var last = 1 + (rings - 1) * n;
      for (ia = 0; ia < n; ia++) {
        face(bot, last + (ia + 1) % n, last + ia, 0.78);
      }
    }

    function rock(x, y, z, rx, h, rz, col) {
      col = col == null ? 0x8d8478 : col;
      rx = rx || 0.08;
      rz = rz || rx;
      h = h || 0.08;
      if (rx <= 0.11 && rz <= 0.11 && h <= 0.11) {
        rockPebble(x, y, z, rx, h, rz, col);
        return;
      }
      var local = hash32(seed + ':' + x.toFixed(4) + ':' + z.toFixed(4) + ':' + h.toFixed(4));
      function jr() {
        local = (Math.imul(local, 1664525) + 1013904223) >>> 0;
        return local / 4294967296;
      }
      var n = hero ? 8 : 6;
      var layers = hero ? 5 : 4;
      var topR = 0.36 + jr() * 0.19;
      var rads = hero
        ? [0.96, 0.90, 0.72 + jr() * 0.12, 0.52 + jr() * 0.12, topR]
        : [0.96, 0.90, 0.64 + jr() * 0.10, topR];
      var yfs = hero ? [0, 0.24, 0.50, 0.74, 0.90] : [0, 0.30, 0.62, 0.88];
      var ox = 0, oz = 0;
      var ringsPts = [];
      var li, ia, ang, jag, rr, yy, ring;
      for (li = 0; li < layers; li++) {
        if (li >= 2) {
          ox += (jr() - 0.46) * 0.12;
          oz += (jr() - 0.54) * 0.12;
        }
        ring = [];
        for (ia = 0; ia < n; ia++) {
          ang = ia / n * TAU + (li ? (jr() - 0.5) * 0.16 : 0);
          jag = 0.88 + jr() * 0.18;
          if (ia % 3 === 0) jag += 0.07;
          if (ia % 4 === 1) jag -= 0.11;
          rr = rads[li] * jag;
          yy = li === 0 ? 0 : yfs[li] + (jr() - 0.5) * 0.035;
          ring.push([ox + Math.sin(ang) * rr, yy, oz + Math.cos(ang) * rr]);
        }
        ringsPts.push(ring);
      }
      var peak = [ox + (jr() - 0.5) * 0.10, 1, oz + (jr() - 0.5) * 0.10];
      var worldRings = [];
      var worldPeak;
      var baseC;
      xform(x, y, z);
      baseC = [sx, sy, sz];
      for (li = 0; li < layers; li++) {
        ring = [];
        for (ia = 0; ia < n; ia++) {
          xform(x + ringsPts[li][ia][0] * rx, y + ringsPts[li][ia][1] * h, z + ringsPts[li][ia][2] * rz);
          ring.push([sx, sy, sz]);
        }
        worldRings.push(ring);
      }
      xform(x + peak[0] * rx, y + peak[1] * h, z + peak[2] * rz);
      worldPeak = [sx, sy, sz];
      function faceW(a, b, c, tone) {
        emitWorld(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], col, tone);
      }
      for (ia = 0; ia < n; ia++) {
        faceW(baseC, worldRings[0][(ia + 1) % n], worldRings[0][ia], 0.76);
      }
      for (li = 0; li < layers - 1; li++) {
        for (ia = 0; ia < n; ia++) {
          var a0 = worldRings[li][ia];
          var a1 = worldRings[li][(ia + 1) % n];
          var b0 = worldRings[li + 1][ia];
          var b1 = worldRings[li + 1][(ia + 1) % n];
          var tone = 0.86 + (ia % 3) * 0.07;
          if (ia % 4 === 1) tone *= 0.90;
          faceW(a0, b0, a1, tone);
          faceW(a1, b0, b1, tone * 0.95);
        }
      }
      var last = worldRings[layers - 1];
      for (ia = 0; ia < n; ia++) {
        faceW(worldPeak, last[ia], last[(ia + 1) % n], 1.06);
      }
    }

    function roof(x, y, z, w, d, h, col, trim) {
      col = col == null ? 0xc9a24a : col;
      trim = trim == null ? 0xe6c56a : trim;
      w = Math.abs(w); d = Math.abs(d); h = Math.abs(h);
      if (w < 1e-6 || d < 1e-6 || h < 1e-6) return;
      var hw = w * 0.5, hd = d * 0.5;
      var ridgeHalf = Math.max(w * 0.08, hw - d * 0.40);
      if (ridgeHalf > hw * 0.92) ridgeHalf = hw * 0.92;
      var lift = h * 0.12;
      var segsT = hero ? 7 : 3;
      var segsS = hero ? 12 : 6;
      var tileN = hero ? Math.max(6, Math.round(w / Math.max(h, 1e-4) * 3.2)) : 0;
      var ridgeY = y + h;

      function eaveLift(px, pz) {
        var ax = Math.abs(px) / hw;
        var az = Math.abs(pz) / hd;
        return lift * Math.pow(ax, 3.2) * Math.pow(az, 3.2);
      }

      function slopeY(t, eaveBase) {
        var ease = Math.pow(1 - t, 1.58);
        return eaveBase + (ridgeY - eaveBase) * ease;
      }

      function tileBump(s, t) {
        if (!hero || tileN < 2) return 0;
        var wave = Math.sin((s * 0.5 + 0.5) * tileN * PI);
        return h * 0.016 * wave * wave * t;
      }

      function put(px, py, pz) {
        xform(px, py, pz);
        return [sx, sy, sz];
      }

      function gridPatch(evalFn, flip) {
        var grid = [];
        var it, is, p;
        for (it = 0; it <= segsT; it++) {
          var row = [];
          var t = it / segsT;
          for (is = 0; is <= segsS; is++) {
            var s = -1 + 2 * is / segsS;
            p = evalFn(s, t);
            row.push(put(p[0], p[1], p[2]));
          }
          grid.push(row);
        }
        for (it = 0; it < segsT; it++) {
          for (is = 0; is < segsS; is++) {
            var a = grid[it][is], b = grid[it][is + 1], c = grid[it + 1][is + 1], d0 = grid[it + 1][is];
            var tone = 0.94 + ((is + it) % 2) * 0.08;
            if (!flip) {
              emitWorld(a[0], a[1], a[2], d0[0], d0[1], d0[2], c[0], c[1], c[2], col, tone);
              emitWorld(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2], col, tone);
            } else {
              emitWorld(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], col, tone);
              emitWorld(a[0], a[1], a[2], c[0], c[1], c[2], d0[0], d0[1], d0[2], col, tone);
            }
          }
        }
        return grid;
      }

      function frontEval(sign) {
        return function (s, t) {
          var xRidge = s * ridgeHalf;
          var xEave = s * hw;
          var px = x + mix(xRidge, xEave, t);
          var pz = z + sign * hd * t;
          var eaveBase = y + eaveLift(xEave, sign * hd);
          var py = slopeY(t, eaveBase) + tileBump(s, t);
          return [px, py, pz];
        };
      }

      function sideEval(sign) {
        return function (s, t) {
          var zEave = s * hd;
          var px = x + sign * mix(ridgeHalf, hw, t);
          var pz = z + zEave * t;
          var eaveBase = y + eaveLift(sign * hw, zEave);
          var py = slopeY(t, eaveBase) + tileBump(s, t) * 0.85;
          return [px, py, pz];
        };
      }

      gridPatch(frontEval(1), false);
      gridPatch(frontEval(-1), true);
      gridPatch(sideEval(1), true);
      gridPatch(sideEval(-1), false);

      var rr = Math.max(h * 0.038, Math.min(w, d) * 0.018);
      rod([x - ridgeHalf, ridgeY + rr * 0.35, z], [x + ridgeHalf, ridgeY + rr * 0.35, z], rr, trim, hero ? 7 : 5, rr);
      box(x - ridgeHalf, ridgeY + rr * 0.9, z, rr * 1.6, rr * 2.1, rr * 1.5, trim);
      box(x + ridgeHalf, ridgeY + rr * 0.9, z, rr * 1.6, rr * 2.1, rr * 1.5, trim);
      if (hero) {
        cyl(x - ridgeHalf, ridgeY + rr * 2.15, z, rr * 0.55, rr * 0.12, rr * 1.3, trim, 6);
        cyl(x + ridgeHalf, ridgeY + rr * 2.15, z, rr * 0.55, rr * 0.12, rr * 1.3, trim, 6);
      }

      function hip(sx0, sz0, sx1, sz1) {
        var pts = [];
        var steps = hero ? 6 : 3;
        for (var i = 0; i <= steps; i++) {
          var t = i / steps;
          var px = mix(sx0, sx1, t);
          var pz = mix(sz0, sz1, t);
          var eaveBase = y + eaveLift(sx1 - x, sz1 - z);
          var py = slopeY(t, eaveBase) + rr * 0.45;
          pts.push([px, py, pz]);
        }
        line(pts, rr * 0.72, trim, hero ? 5 : 4);
      }
      hip(x - ridgeHalf, z, x - hw, z + hd);
      hip(x - ridgeHalf, z, x - hw, z - hd);
      hip(x + ridgeHalf, z, x + hw, z + hd);
      hip(x + ridgeHalf, z, x + hw, z - hd);

      var eaveR = rr * 0.55;
      var corners = [
        [x - hw, y + eaveLift(-hw, hd), z + hd],
        [x + hw, y + eaveLift(hw, hd), z + hd],
        [x + hw, y + eaveLift(hw, -hd), z - hd],
        [x - hw, y + eaveLift(-hw, -hd), z - hd]
      ];
      for (var i = 0; i < 4; i++) {
        var a = corners[i], b = corners[(i + 1) % 4];
        var mid = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 - lift * 0.15, (a[2] + b[2]) * 0.5];
        line([a, mid, b], eaveR, trim, hero ? 5 : 4);
        if (hero) {
          orb(a[0], a[1] + eaveR * 0.4, a[2], eaveR * 1.3, eaveR * 1.1, eaveR * 1.3, trim, 6);
        }
      }
    }

    function gableRoof(x, y, z, w, d, h, col, trim) {
      var hw = w * 0.5, hd = d * 0.5;
      var ridgeY = y + h;
      var over = Math.min(w, d) * 0.02;
      var a = [x - hw, y, z + hd];
      var b = [x + hw, y, z + hd];
      var c = [x + hw, y, z - hd];
      var d0 = [x - hw, y, z - hd];
      var r0 = [x - hw + over, ridgeY, z];
      var r1 = [x + hw - over, ridgeY, z];
      quad(a, b, r1, r0, col);
      quad(c, d0, r0, r1, col);
      tri(d0, a, r0, shadeMix(col, 0.92));
      tri(b, c, r1, shadeMix(col, 0.92));
      rod(r0, r1, Math.max(h * 0.04, 0.004), trim, hero ? 6 : 4);
      if (hero) {
        var tiles = 6;
        for (var i = 0; i <= tiles; i++) {
          var t = i / tiles;
          var zz = mix(z + hd, z, t);
          var yy = mix(y, ridgeY, t);
          rod([x - hw, yy, zz], [x + hw, yy, zz], h * 0.012, shadeMix(col, i % 2 ? 1.06 : 0.94), 4);
          zz = mix(z - hd, z, t);
          rod([x - hw, yy, zz], [x + hw, yy, zz], h * 0.012, shadeMix(col, i % 2 ? 1.06 : 0.94), 4);
        }
      }
    }

    function flatRoof(x, y, z, w, d, h, col, trim) {
      slab([[x - w * 0.5, z - d * 0.5], [x + w * 0.5, z - d * 0.5], [x + w * 0.5, z + d * 0.5], [x - w * 0.5, z + d * 0.5]], y + h, h, col);
      box(x, y + h * 0.55, z + d * 0.5, w, h * 0.42, d * 0.06, trim);
      box(x, y + h * 0.55, z - d * 0.5, w, h * 0.42, d * 0.06, trim);
      box(x + w * 0.5, y + h * 0.55, z, w * 0.06, h * 0.42, d, trim);
      box(x - w * 0.5, y + h * 0.55, z, w * 0.06, h * 0.42, d, trim);
    }

    function building(x, y, z, w, h, d, style, roofColor) {
      style = style || 'red';
      w = Math.abs(w); h = Math.abs(h); d = Math.abs(d);
      if (w < 1e-6 || h < 1e-6 || d < 1e-6) return;

      var pal = {
        red: { wall: 0xb4332a, wall2: 0x8e241e, column: 0x9c241c, trim: 0xe0b14a, roof: 0xd4a017, base: 0xd9c7a2, base2: 0xc4b08a, door: 0x6a1c16, win: 0x2a3d42, frame: 0xe6c56a },
        white: { wall: 0xf3efe4, wall2: 0xe4ddd0, column: 0x6b4a32, trim: 0x5c5348, roof: 0x5d666e, base: 0xcfc6b6, base2: 0xb7ad9c, door: 0x5a3b28, win: 0x3d4c52, frame: 0x6b4a32 },
        teal: { wall: 0xc9b48a, wall2: 0xb79f74, column: 0xa32622, trim: 0xd7b15a, roof: 0x2f7f78, base: 0xd5c6a6, base2: 0xbfae8c, door: 0x7a241c, win: 0x234247, frame: 0xc9a24a },
        wood: { wall: 0x6a4630, wall2: 0x543624, column: 0x4a2e1e, trim: 0x8a6844, roof: 0x4a4038, base: 0x8a7358, base2: 0x6f5a44, door: 0x3a2418, win: 0x2b3336, frame: 0x8a6844 },
        tibet: { wall: 0xf4f0e6, wall2: 0xe7e0d2, column: 0x8a2a22, trim: 0xb4332a, roof: 0xefe8d8, base: 0xd8cfc0, base2: 0xc2b7a6, door: 0x8a2a22, win: 0x3a2a24, frame: 0xb4332a },
        brick: { wall: 0xb56a4e, wall2: 0x9a5640, column: 0x8d8478, trim: 0xd9cbb6, roof: 0x6a5348, base: 0x9a9186, base2: 0x7f776c, door: 0x4a3024, win: 0x314047, frame: 0xe8dfd0 }
      };
      var P = pal[style] || pal.red;
      var roofCol = roofColor ? roofColor : P.roof;
      var platH = h * 0.10;
      var roofH = style === 'tibet' ? h * 0.10 : h * 0.32;
      var wallH = h - platH - roofH;
      if (wallH < h * 0.28) {
        wallH = h * 0.28;
        roofH = h - platH - wallH;
      }
      var wallW = w * (style === 'tibet' ? 0.86 : 0.76);
      var wallD = d * (style === 'tibet' ? 0.84 : 0.70);
      var yWall = y + platH;
      var yRoof = yWall + wallH;

      box(x, y + platH * 0.38, z, w * 0.90, platH * 0.76, d * 0.88, P.base2);
      box(x, y + platH * 0.82, z, w * 0.84, platH * 0.36, d * 0.82, P.base);
      if (hero) {
        box(x, y + platH * 0.18, z + d * 0.40, w * 0.28, platH * 0.36, d * 0.10, P.base);
      }

      box(x, yWall + wallH * 0.5, z, wallW, wallH, wallD, P.wall);
      if (hero) {
        box(x, yWall + wallH * 0.08, z, wallW * 1.01, wallH * 0.10, wallD * 1.01, P.wall2);
      }

      var front = z + wallD * 0.5;
      var doorW = wallW * 0.18;
      var doorH = wallH * 0.62;
      box(x, yWall + doorH * 0.5, front + wallD * 0.012, doorW, doorH, wallD * 0.03, P.door);
      if (hero) {
        box(x, yWall + doorH * 0.5, front + wallD * 0.02, doorW * 1.18, doorH * 1.06, wallD * 0.018, P.frame);
        box(x, yWall + doorH * 0.5, front + wallD * 0.028, doorW, doorH, wallD * 0.02, P.door);
        box(x + doorW * 0.22, yWall + doorH * 0.48, front + wallD * 0.04, doorW * 0.08, doorW * 0.08, wallD * 0.02, P.trim);
      }

      var winW = wallW * 0.14;
      var winH = wallH * 0.28;
      var winY = yWall + wallH * 0.58;
      var winOff = wallW * 0.28;
      function windowAt(wx, wz, ww, hh, face) {
        if (face === 'z') {
          var zSign = wz >= z ? 1 : -1;
          box(wx, winY, wz, ww, hh, wallD * 0.025, P.win);
          if (hero) {
            box(wx, winY, wz + zSign * wallD * 0.01, ww * 1.16, hh * 1.14, wallD * 0.012, P.frame);
            box(wx, winY, wz + zSign * wallD * 0.016, ww, hh, wallD * 0.012, P.win);
            box(wx, winY, wz + zSign * wallD * 0.02, ww * 0.06, hh, wallD * 0.01, P.frame);
            box(wx, winY, wz + zSign * wallD * 0.02, ww, hh * 0.06, wallD * 0.01, P.frame);
          }
        } else {
          box(wx, winY, wz, wallW * 0.025, hh, ww, P.win);
          if (hero) box(wx + (wx > x ? wallW * 0.01 : -wallW * 0.01), winY, wz, wallW * 0.012, hh * 1.12, ww * 1.12, P.frame);
        }
      }
      windowAt(x - winOff, front + wallD * 0.01, winW, winH, 'z');
      windowAt(x + winOff, front + wallD * 0.01, winW, winH, 'z');
      if (hero) {
        windowAt(x - wallW * 0.5 - wallW * 0.01, z, winW, winH, 'x');
        windowAt(x + wallW * 0.5 + wallW * 0.01, z, winW, winH, 'x');
        windowAt(x - winOff, z - wallD * 0.5 - wallD * 0.01, winW, winH, 'z');
        windowAt(x + winOff, z - wallD * 0.5 - wallD * 0.01, winW, winH, 'z');
      }

      if (style === 'red' || style === 'teal' || style === 'wood') {
        var cols = hero ? 4 : 2;
        var cr = Math.max(wallW * 0.028, w * 0.012);
        for (var i = 0; i < cols; i++) {
          var t = cols === 1 ? 0.5 : i / (cols - 1);
          var cx0 = x + mix(-wallW * 0.46, wallW * 0.46, t);
          cyl(cx0, yWall + wallH * 0.5, front + cr * 0.2, cr, cr * 0.92, wallH, P.column, hero ? 8 : 6);
        }
      }

      if (hero && style !== 'tibet' && style !== 'brick') {
        var dg = Math.min(wallW, wallH) * 0.06;
        var nDg = 5;
        for (i = 0; i < nDg; i++) {
          var dx = x + mix(-wallW * 0.42, wallW * 0.42, i / (nDg - 1));
          box(dx, yRoof - dg * 0.2, front + dg * 0.4, dg * 1.3, dg * 0.45, dg * 1.1, P.trim);
          box(dx, yRoof - dg * 0.7, front + dg * 0.15, dg * 0.9, dg * 0.4, dg * 0.8, P.column);
        }
      }

      if (style === 'tibet') {
        box(x, yWall + wallH - wallH * 0.06, z, wallW * 1.04, wallH * 0.10, wallD * 1.04, P.trim);
        if (hero) {
          box(x, yWall + wallH * 0.78, front + wallD * 0.02, wallW * 0.92, wallH * 0.08, wallD * 0.04, P.trim);
        }
        flatRoof(x, yRoof, z, w, d, roofH, roofCol, P.trim);
      } else if (style === 'brick') {
        gableRoof(x, yRoof, z, w, d, roofH, roofCol, P.trim);
      } else {
        roof(x, yRoof, z, w, d, roofH, roofCol, P.trim);
      }
    }

    function sanitizeBounds(geo) {
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      var bb = geo.boundingBox;
      var bs = geo.boundingSphere;
      if (!bb || !isFinite(bb.min.x) || !isFinite(bb.min.y) || !isFinite(bb.min.z) ||
          !isFinite(bb.max.x) || !isFinite(bb.max.y) || !isFinite(bb.max.z)) {
        geo.boundingBox = new THREE.Box3(
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 0, 0)
        );
      }
      if (!bs || !isFinite(bs.radius) || !isFinite(bs.center.x) || !isFinite(bs.center.y) || !isFinite(bs.center.z)) {
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 0);
      }
    }

    // Pin models stay untextured. For a close-up, bake just the cast shadow
    // on land and water, so it follows the relief even when the viewer turns it.
    function groundLight(geo) {
      const size = 160, u = 1 / 2.16, v = 1 / 1.84;
      const p = geo.attributes.position.array;
      const uv = new Float32Array(p.length / 3 * 2);
      const mask = new Uint8Array(size * size);
      const blur = new Uint8Array(mask.length);
      const x = [0, 0, 0], z = [0, 0, 0];
      for (let i = 0; i < p.length; i += 9) {
        const upper = Math.max(p[i+1], p[i+4], p[i+7]);
        const lower = Math.min(p[i+1], p[i+4], p[i+7]);
        if (upper <= .044) {
          // Non-receiving faces sample an unshaded white texel at (0, 0).
          if (lower >= -.002 && upper - lower < .012) {
            for (let j = i; j < i + 9; j += 3) {
              const k = j / 3 * 2;
              uv[k] = .5 + u * p[j];
              uv[k+1] = .5 + v * p[j+2];
            }
          }
          continue;
        }
        for (let k = 0; k < 3; k++) {
          const j = i + k * 3;
          x[k] = (.5 + u * (p[j] + .34*p[j+1])) * size - .5;
          z[k] = (.5 + v * (p[j+2] - .22*p[j+1])) * size - .5;
        }
        const start = Math.max(0, Math.ceil(Math.min(z[0], z[1], z[2])));
        const end = Math.min(size, Math.ceil(Math.max(z[0], z[1], z[2])));
        for (let row = start; row < end; row++) {
          let a = size, b = -1;
          for (let k = 0; k < 3; k++) {
            const next = (k+1) % 3;
            if ((z[k] > row) === (z[next] > row)) continue;
            const px = x[k] + (x[next] - x[k]) * (row - z[k]) / (z[next] - z[k]);
            a = Math.min(a, px);
            b = Math.max(b, px);
          }
          if (b >= 0 && a < size) {
            const offset = row * size;
            mask.fill(255, offset + Math.max(0, Math.round(a)), offset + Math.min(size, Math.round(b)+1));
          }
        }
      }
      for (let round = 0; round < 3; round++) {
        for (let i = 2; i < mask.length-2; i++) {
          if (i % size < 2 || i % size >= size-2) continue;
          blur[i] = (mask[i-2]+mask[i-1]+mask[i]+mask[i+1]+mask[i+2])/5;
        }
        for (let i = 2*size; i < mask.length-2*size; i++) {
          mask[i] = (blur[i-2*size]+blur[i-size]+blur[i]+blur[i+size]+blur[i+2*size])/5;
        }
      }
      const data = new Uint8Array(mask.length * 4);
      for (let i = 0; i < mask.length; i++) {
        const shade = i === 0 ? 0 : mask[i] / 255;
        data[4*i] = 255 - 112 * shade;
        data[4*i+1] = 255 - 98 * shade;
        data[4*i+2] = 255 - 83 * shade;
        data[4*i+3] = 255;
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
      tex.magFilter = tex.minFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      return tex;
    }

    function buildGroup() {
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      sanitizeBounds(geo);
      var mat = new THREE.MeshBasicMaterial({
        vertexColors: true, side: THREE.DoubleSide, map: hero ? groundLight(geo) : null
      });
      var mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      var group = new THREE.Group();
      group.add(mesh);
      group.updateMatrixWorld(true);
      return group;
    }

    function finish() {
      if (!finished) finished = buildGroup();
      return finished.clone();
    }

    return {
      tri: tri,
      quad: quad,
      box: box,
      cyl: cyl,
      orb: orb,
      rod: rod,
      line: line,
      slab: slab,
      path: path,
      at: at,
      rand: rand,
      hero: hero,
      id: entry && entry.id != null ? String(entry.id) : '',
      finish: finish,
      tree: tree,
      rock: rock,
      roof: roof,
      building: building
    };
  };
})(typeof window !== 'undefined' ? window : this);
