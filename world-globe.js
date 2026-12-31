(function (global) {
  'use strict';

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;
  var HOME_LNG = 42;
  var HOME_LAT = 22;
  var MIN_SCALE = 1;
  var MAX_SCALE = 4.8;
  var ZOOM_STEP = 1.5;
  var DETAIL_SCALE = 4.55;
  var LABELS = [
    { name: '北美洲', lng: -100, lat: 46 },
    { name: '南美洲', lng: -60, lat: -14 },
    { name: '欧洲', lng: 16, lat: 52 },
    { name: '非洲', lng: 20, lat: 4 },
    { name: '亚洲', lng: 90, lat: 42 },
    { name: '大洋洲', lng: 134, lat: -24 }
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrapLng(lng) {
    var x = (lng + 180) % 360;
    if (x < 0) x += 360;
    return x - 180;
  }
  function shortestLng(from, to) {
    var d = wrapLng(to) - wrapLng(from);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }
  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function hypot(x, y) { return Math.sqrt(x * x + y * y); }

  function projectPoint(lat, lng, lat0, lng0) {
    var phi = lat * DEG;
    var lam = (lng - lng0) * DEG;
    var phi0 = lat0 * DEG;
    var cosPhi = Math.cos(phi);
    var x = cosPhi * Math.sin(lam);
    var y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * cosPhi * Math.cos(lam);
    var z = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * cosPhi * Math.cos(lam);
    return { x: x, y: y, z: z };
  }

  function unprojectPoint(x, y, lat0, lng0) {
    var rho = hypot(x, y);
    if (rho > 1) return null;
    if (rho < 1e-6) return { lat: lat0, lng: wrapLng(lng0) };
    var z = Math.sqrt(Math.max(0, 1 - rho * rho));
    var phi0 = lat0 * DEG;
    var lat = Math.asin(clamp(z * Math.sin(phi0) + y * rho * Math.cos(phi0) / rho, -1, 1)) * RAD;
    var lng = lng0 + Math.atan2(x * rho, rho * z * Math.cos(phi0) - y * rho * Math.sin(phi0)) * RAD;
    return { lat: lat, lng: wrapLng(lng) };
  }

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      var msg = gl.getShaderInfoLog(sh) || 'shader';
      gl.deleteShader(sh);
      throw new Error(msg);
    }
    return sh;
  }

  var VERT = [
    'attribute vec2 aPos;',
    'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform vec2 uCenter;',
    'uniform float uRadius;',
    'uniform float uLng;',
    'uniform float uLat;',
    'uniform sampler2D uTex;',
    'uniform float uLayer;',
    'void main(){',
    '  vec2 pix = vec2(gl_FragCoord.x, gl_FragCoord.y);',
    '  vec2 p = (pix - uCenter) / uRadius;',
    '  float rho = length(p);',
    '  vec3 space = vec3(0.027, 0.055, 0.094);',
    '  if (rho > 1.085) { gl_FragColor = vec4(space, 0.0); return; }',
    '  float glow = smoothstep(0.86, 0.992, rho) * (1.0 - smoothstep(0.992, 1.085, rho));',
    '  vec3 atmos = vec3(0.45, 0.70, 0.98);',
    '  if (rho > 1.0) {',
    '    gl_FragColor = vec4(mix(space, atmos, glow * 0.85), glow * 0.72);',
    '    return;',
    '  }',
    '  float z = sqrt(max(0.0, 1.0 - rho * rho));',
    '  float lat;',
    '  float lng;',
    '  if (rho < 0.0008) { lat = uLat; lng = uLng; }',
    '  else {',
    '    lat = asin(clamp(z * sin(uLat) + p.y * rho * cos(uLat) / rho, -1.0, 1.0));',
    '    lng = uLng + atan(p.x * rho, rho * z * cos(uLat) - p.y * rho * sin(uLat));',
    '  }',
    '  float u = fract((lng / 3.141592653589793 + 1.0) * 0.5);',
    '  float v = lat / 3.141592653589793 + 0.5;',
    '  vec3 col = texture2D(uTex, vec2(u, v)).rgb;',
    '  float limb = 0.62 + 0.38 * z;',
    '  if (uLayer < 0.5) {',
    '    col *= limb;',
    '    col += vec3(0.04, 0.08, 0.14) * pow(1.0 - z, 2.2);',
    '  } else if (uLayer < 1.5) {',
    '    col = pow(col, vec3(0.92));',
    '    col *= 0.55 + 0.55 * z;',
    '    col += vec3(0.02, 0.03, 0.06) * (1.0 - z);',
    '  } else {',
    '    col *= 0.78 + 0.22 * z;',
    '  }',
    '  float rim = smoothstep(0.78, 1.0, rho);',
    '  col = mix(col, atmos, rim * 0.28);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function createWorldGlobe(root, options) {
    if (!root) throw new Error('globe root missing');
    var opts = options || {};
    var spots = (opts.spots || []).slice();
    var land = opts.land || null;
    var onSpot = typeof opts.onSpot === 'function' ? opts.onSpot : function () {};
    var onReset = typeof opts.onReset === 'function' ? opts.onReset : function () {};
    var onBlank = typeof opts.onBlank === 'function' ? opts.onBlank : function () {};
    var onRotateChange = typeof opts.onRotateChange === 'function' ? opts.onRotateChange : function () {};
    var onDetailZoom = typeof opts.onDetailZoom === 'function' ? opts.onDetailZoom : function () {};
    var isVisited = typeof opts.isVisited === 'function' ? opts.isVisited : function () { return false; };
    var dayImg = opts.dayImage || document.getElementById('globe-tex-day');
    var nightImg = opts.nightImage || document.getElementById('globe-tex-night');

    var stage = document.createElement('div');
    stage.id = 'globe-stage';
    stage.setAttribute('role', 'application');
    stage.setAttribute('aria-label', '可旋转地球');
    stage.tabIndex = 0;
    var stars = document.createElement('div');
    stars.id = 'globe-stars';
    var canvas = document.createElement('canvas');
    canvas.id = 'globe-canvas';
    var pinsEl = document.createElement('div');
    pinsEl.id = 'globe-pins';
    var tip = document.createElement('div');
    tip.className = 'globe-tip';
    var credit = document.createElement('div');
    credit.id = 'globe-credit';
    credit.textContent = 'NASA Earth Observatory';
    stage.appendChild(stars);
    stage.appendChild(canvas);
    var regionLabels = LABELS.map(function (label) {
      var node = document.createElement('span');
      node.className = 'globe-region';
      node.textContent = label.name;
      node.hidden = true;
      stage.appendChild(node);
      return node;
    });
    stage.appendChild(pinsEl);
    stage.appendChild(tip);
    stage.appendChild(credit);
    root.appendChild(stage);

    var view = {
      lng: HOME_LNG,
      lat: HOME_LAT,
      scale: 1,
      layer: 'satellite',
      rotating: false,
      focused: false,
      activeId: null
    };
    var dprCap = 2;
    var renderer = 'canvas2d';
    var gl = null;
    var prog = null;
    var buf = null;
    var uniforms = {};
    var textures = { satellite: null, dark: null, topo: null };
    var images = { satellite: null, dark: null, topo: null };
    var imageData = { satellite: null, dark: null, topo: null };
    var humanCanvas = null;
    var raf = 0;
    var anim = null;
    var inertia = null;
    var dirty = true;
    var moving = false;
    var destroyed = false;
    var pointers = new Map();
    var drag = null;
    var pinch = null;
    var lastPinSig = '';
    var nearList = null;
    var pinNodes = {};
    var lastTick = 0;
    var lastRotating = null;
    var zoomGoal = null;
    var zoomAnchor = null;
    var ignoreClick = false;
    var detailLock = false;
    var pinchArmed = false;
    var tipLocked = false;
    var cssW = 1;
    var cssH = 1;
    var layout = { cx: 0, cy: 0, radius: 80, availTop: 0, availH: 100 };

    function markDirty() { dirty = true; schedule(); }

    function schedule() {
      if (destroyed || raf) return;
      raf = requestAnimationFrame(tick);
    }

    function setData() {
      root.setAttribute('data-globe-ready', images.satellite ? '1' : '0');
      root.setAttribute('data-globe-lng', view.lng.toFixed(3));
      root.setAttribute('data-globe-lat', view.lat.toFixed(3));
      root.setAttribute('data-globe-scale', view.scale.toFixed(3));
      root.setAttribute('data-globe-layer', view.layer);
      root.setAttribute('data-globe-rotating', view.rotating ? '1' : '0');
      root.setAttribute('data-globe-animating', anim || inertia || moving ? '1' : '0');
      root.setAttribute('data-globe-focused', view.focused ? '1' : '0');
      root.setAttribute('data-globe-spots', String(spots.length));
      root.setAttribute('data-globe-renderer', renderer);
      if (lastRotating !== view.rotating) {
        lastRotating = view.rotating;
        onRotateChange(view.rotating);
      }
    }

    function availableBox() {
      var rect = root.getBoundingClientRect();
      var headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 88;
      var filmH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--film-h')) || 42;
      var narrow = rect.width < 640;
      var top = headerH + (narrow ? 46 : 8);
      var bottom = filmH + (narrow ? 20 : 10);
      var side = narrow ? 8 : 58;
      var h = Math.max(120, rect.height - top - bottom);
      var w = Math.max(120, rect.width - side * 2);
      return { top: top, height: h, width: w, cx: rect.width / 2, cy: top + h / 2, narrow: narrow, screenW: rect.width };
    }

    function computeLayout() {
      var box = availableBox();
      var diameter = box.narrow
        ? Math.min(box.screenW * 0.88, box.height * 0.94)
        : Math.min(box.width, box.height) * 0.90;
      layout.cx = box.cx;
      layout.cy = box.cy;
      layout.baseRadius = diameter / 2;
      layout.radius = layout.baseRadius * view.scale;
      layout.availTop = box.top;
      layout.availH = box.height;
    }

    function resizeCanvas() {
      var rect = root.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      var dpr = Math.min(global.devicePixelRatio || 1, dprCap);
      var bw = Math.max(1, Math.round(cssW * dpr));
      var bh = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      if (gl) gl.viewport(0, 0, bw, bh);
      computeLayout();
      markDirty();
    }

    function makeHumanTexture() {
      var w = 2048;
      var h = 1024;
      var c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#1b3348';
      ctx.fillRect(0, 0, w, h);
      function xy(lng, lat) {
        return [(lng + 180) / 360 * w, (90 - lat) / 180 * h];
      }
      if (land && land.features) {
        ctx.beginPath();
        land.features.forEach(function (feat) {
          var g = feat && feat.geometry;
          if (!g) return;
          var polys = g.type === 'Polygon' ? [g.coordinates] : (g.type === 'MultiPolygon' ? g.coordinates : []);
          polys.forEach(function (poly) {
            poly.forEach(function (ring) {
              ring.forEach(function (pt, i) {
                var p = xy(pt[0], pt[1]);
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
              });
              ctx.closePath();
            });
          });
        });
        var landColors = ctx.createLinearGradient(0, 0, 0, h);
        landColors.addColorStop(0, '#b5bbab');
        landColors.addColorStop(0.25, '#4f7266');
        landColors.addColorStop(0.37, '#958762');
        landColors.addColorStop(0.50, '#476d5c');
        landColors.addColorStop(0.66, '#908059');
        landColors.addColorStop(1, '#b5bbab');
        ctx.fillStyle = landColors;
        ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(214, 196, 150, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.save();
        ctx.clip('evenodd');
        ctx.globalAlpha = 0.33;
        if (dayImg.naturalWidth) ctx.drawImage(dayImg, 0, 0, w, h);
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(229, 193, 88, 0.22)';
      ctx.lineWidth = 1;
      for (var lng = -180; lng <= 180; lng += 30) {
        var x = (lng + 180) / 360 * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (var lat = -60; lat <= 60; lat += 30) {
        var y = (90 - lat) / 180 * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      humanCanvas = c;
      return c;
    }

    function downscaleImage(img, maxSide) {
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      var scale = Math.min(1, maxSide / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * scale));
      c.height = Math.max(1, Math.round(h * scale));
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c;
    }

    function uploadTexture(source) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return tex;
    }

    function cacheImageData(key, source) {
      var c = source;
      if (source instanceof HTMLImageElement || (source && source.tagName === 'CANVAS' && source.width > 2048)) {
        c = downscaleImage(source, 2048);
      }
      images[key] = c;
      var ctx = c.getContext('2d');
      imageData[key] = ctx.getImageData(0, 0, c.width, c.height);
    }

    function initWebGL() {
      try {
        gl = canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true, premultipliedAlpha: false })
          || canvas.getContext('experimental-webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
        if (!gl) return false;
        var vs = compile(gl, gl.VERTEX_SHADER, VERT);
        var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
        prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
        gl.useProgram(prog);
        buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, 'aPos');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ['uRes', 'uCenter', 'uRadius', 'uLng', 'uLat', 'uTex', 'uLayer'].forEach(function (name) {
          uniforms[name] = gl.getUniformLocation(prog, name);
        });
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        renderer = 'webgl';
        return true;
      } catch (err) {
        gl = null;
        renderer = 'canvas2d';
        return false;
      }
    }

    function prepareSources() {
      var maxTex = 4096;
      if (gl) maxTex = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096);
      var daySrc = dayImg && (dayImg.naturalWidth || dayImg.width) ? downscaleImage(dayImg, gl ? maxTex : 2048) : null;
      var nightSrc = nightImg && (nightImg.naturalWidth || nightImg.width) ? downscaleImage(nightImg, gl ? maxTex : 2048) : null;
      var humanSrc = makeHumanTexture();
      if (!daySrc || !nightSrc) return false;
      cacheImageData('satellite', daySrc);
      cacheImageData('dark', nightSrc);
      cacheImageData('topo', humanSrc);
      if (gl) {
        try {
          textures.satellite = uploadTexture(daySrc);
          textures.dark = uploadTexture(nightSrc);
          textures.topo = uploadTexture(humanSrc);
        } catch (err) {
          textures.satellite = null;
          textures.dark = null;
          textures.topo = null;
          gl = null;
          renderer = 'canvas2d';
        }
      }
      return true;
    }

    function layerIndex() {
      if (view.layer === 'dark') return 1;
      if (view.layer === 'topo') return 2;
      return 0;
    }

    function drawWebGL() {
      var dpr = canvas.width / cssW;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.027, 0.055, 0.094, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
      gl.uniform2f(uniforms.uCenter, layout.cx * dpr, (cssH - layout.cy) * dpr);
      gl.uniform1f(uniforms.uRadius, layout.radius * dpr);
      gl.uniform1f(uniforms.uLng, view.lng * DEG);
      gl.uniform1f(uniforms.uLat, view.lat * DEG);
      gl.uniform1f(uniforms.uLayer, layerIndex());
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[view.layer] || textures.satellite);
      gl.uniform1i(uniforms.uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function sampleBilinear(data, w, h, u, v) {
      var x = u * (w - 1);
      var y = (1 - v) * (h - 1);
      var x0 = Math.floor(x);
      var y0 = Math.floor(y);
      var x1 = Math.min(w - 1, x0 + 1);
      var y1 = Math.min(h - 1, y0 + 1);
      var tx = x - x0;
      var ty = y - y0;
      function pix(px, py) {
        var i = (py * w + px) * 4;
        return [data[i], data[i + 1], data[i + 2]];
      }
      var a = pix(x0, y0);
      var b = pix(x1, y0);
      var c = pix(x0, y1);
      var d = pix(x1, y1);
      return [
        a[0] * (1 - tx) * (1 - ty) + b[0] * tx * (1 - ty) + c[0] * (1 - tx) * ty + d[0] * tx * ty,
        a[1] * (1 - tx) * (1 - ty) + b[1] * tx * (1 - ty) + c[1] * (1 - tx) * ty + d[1] * tx * ty,
        a[2] * (1 - tx) * (1 - ty) + b[2] * tx * (1 - ty) + c[2] * (1 - tx) * ty + d[2] * tx * ty
      ];
    }

    function drawCanvas2D() {
      var ctx = canvas.getContext('2d');
      var dpr = canvas.width / cssW;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var pack = imageData[view.layer] || imageData.satellite;
      if (!pack) return;
      var data = pack.data;
      var tw = pack.width;
      var th = pack.height;
      var step = moving || view.rotating ? 2 : 1;
      var r = layout.radius * dpr;
      var cx = layout.cx * dpr;
      var cy = layout.cy * dpr;
      var bw = canvas.width;
      var bh = canvas.height;
      var img = ctx.createImageData(bw, bh);
      var out = img.data;
      var pad = Math.ceil(10 * dpr);
      var minX = Math.max(0, Math.floor(cx - r - pad));
      var maxX = Math.min(bw - 1, Math.ceil(cx + r + pad));
      var minY = Math.max(0, Math.floor(cy - r - pad));
      var maxY = Math.min(bh - 1, Math.ceil(cy + r + pad));
      var pixStep = Math.max(1, Math.round(step * dpr));
      for (var y = minY; y <= maxY; y += pixStep) {
        for (var x = minX; x <= maxX; x += pixStep) {
          var px = (x + 0.5 - cx) / r;
          var py = (cy - (y + 0.5)) / r;
          var rho = hypot(px, py);
          if (rho > 1.08) continue;
          var rr = 0;
          var gg = 0;
          var bb = 0;
          var aa = 0;
          if (rho > 1) {
            var glow = (1.08 - rho) / 0.08;
            rr = 90 * glow;
            gg = 150 * glow;
            bb = 220 * glow;
            aa = 180 * glow;
          } else {
            var geo = unprojectPoint(px, py, view.lat, view.lng);
            var u = (geo.lng + 180) / 360;
            var v = (geo.lat + 90) / 180;
            var col = sampleBilinear(data, tw, th, u, v);
            var z = Math.sqrt(Math.max(0, 1 - rho * rho));
            var limb = view.layer === 'topo' ? (0.78 + 0.22 * z) : (0.62 + 0.38 * z);
            var rim = rho > 0.78 ? (rho - 0.78) / 0.22 : 0;
            rr = col[0] * limb * (1 - rim * 0.28) + 115 * rim * 0.28;
            gg = col[1] * limb * (1 - rim * 0.28) + 178 * rim * 0.28;
            bb = col[2] * limb * (1 - rim * 0.28) + 250 * rim * 0.28;
            aa = 255;
          }
          for (var oy = 0; oy < pixStep && y + oy < bh; oy++) {
            for (var ox = 0; ox < pixStep && x + ox < bw; ox++) {
              var j = ((y + oy) * bw + (x + ox)) * 4;
              out[j] = rr; out[j + 1] = gg; out[j + 2] = bb; out[j + 3] = aa;
            }
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function hideNearList() {
      if (nearList && nearList.parentNode) nearList.parentNode.removeChild(nearList);
      nearList = null;
    }

    function isMarkerTarget(node) {
      return !!(node && node.closest && (node.closest('.globe-pin') || node.closest('.globe-cluster') || node.closest('.globe-near-list')));
    }

    function showTip(text, x, y) {
      if (!text || tipLocked || drag || pinch || view.rotating || anim || zoomGoal != null) {
        tip.classList.remove('is-on');
        return;
      }
      tip.textContent = text;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
      tip.classList.add('is-on');
    }

    function clusterSpots() {
      var visible = [];
      spots.forEach(function (spot) {
        var p = projectPoint(spot.lat, spot.lng, view.lat, view.lng);
        if (p.z <= 0.04) return;
        visible.push({
          spot: spot,
          x: layout.cx + p.x * layout.radius,
          y: layout.cy - p.y * layout.radius,
          z: p.z
        });
      });
      var thresh = view.scale >= 3.4 ? 9 : (view.scale >= 2.35 ? 13 : (view.scale >= 1.55 ? 18 : 28));
      var used = {};
      var groups = [];
      visible.sort(function (a, b) { return b.z - a.z; });
      visible.forEach(function (item, i) {
        if (used[i]) return;
        var group = [item];
        used[i] = true;
        for (var j = i + 1; j < visible.length; j++) {
          if (used[j]) continue;
          if (hypot(item.x - visible[j].x, item.y - visible[j].y) <= thresh) {
            used[j] = true;
            group.push(visible[j]);
          }
        }
        var sx = 0;
        var sy = 0;
        group.forEach(function (g) { sx += g.x; sy += g.y; });
        groups.push({
          items: group,
          x: sx / group.length,
          y: sy / group.length
        });
      });
      return groups;
    }

    function isGold(spot) {
      return spot.honors && (spot.honors.indexOf('世界七大奇迹') >= 0 || spot.honors.indexOf('世界之最') >= 0);
    }

    function groupKey(group) {
      if (group.items.length === 1) return 'p:' + group.items[0].spot.id;
      return 'c:' + group.items.map(function (it) { return it.spot.id; }).sort().join('+');
    }

    function placeMarker(btn, x, y) {
      btn.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      btn.style.zIndex = String(20 + Math.round(y));
    }

    function renderPins() {
      var groups = clusterSpots();
      regionLabels.forEach(function (node, i) {
        if (view.layer !== 'topo') { node.hidden = true; return; }
        var p = projectPoint(LABELS[i].lat, LABELS[i].lng, view.lat, view.lng);
        var x = layout.cx + layout.radius * p.x, y = layout.cy - layout.radius * p.y;
        var clear = p.z > 0.35 && [0, -26, 26, -48, 48].some(function (dy) {
          if (hypot(x - layout.cx, y + dy - layout.cy) > layout.radius - 14) return false;
          if (groups.some(function (g) { return Math.abs(g.x - x) < 39 && Math.abs(g.y - y - dy) < 24; })) return false;
          node.style.transform = 'translate3d(' + x + 'px,' + (y + dy) + 'px,0) translate(-50%,-50%)';
          return true;
        });
        node.hidden = !clear;
      });
      var seen = {};
      groups.forEach(function (group) {
        var key = groupKey(group);
        seen[key] = true;
        var btn = pinNodes[key];
        if (group.items.length === 1) {
          var spot = group.items[0].spot;
          if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.innerHTML = '<span class="globe-pin-dot"></span><span class="globe-pin-star" aria-hidden="true">★</span>';
            btn.addEventListener('pointerenter', function () {
              var live = btn._group;
              if (live) showTip(live.items[0].spot.name, live.x, live.y);
            });
            btn.addEventListener('pointerleave', function () { showTip(''); });
            btn.addEventListener('click', function (e) {
              e.preventDefault();
              e.stopPropagation();
              if (ignoreClick && e.detail !== 0) return;
              hideNearList();
              if (btn._group && btn._group.items[0]) onSpot(btn._group.items[0].spot.id);
            });
            pinsEl.appendChild(btn);
            pinNodes[key] = btn;
          }
          var visited = !!isVisited(spot.id);
          btn.className = 'globe-pin' + (isGold(spot) ? ' is-gold' : '') + (view.activeId === spot.id ? ' is-active' : '') + (visited ? ' is-visited' : '');
          btn.setAttribute('data-spot-id', spot.id);
          btn.setAttribute('aria-label', visited ? spot.name + '，已点亮' : spot.name);
        } else {
          if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'globe-cluster';
            btn.innerHTML = '<span class="globe-cluster-dot"></span>';
            btn.addEventListener('click', function (e) {
              e.preventDefault();
              e.stopPropagation();
              if (ignoreClick && e.detail !== 0) return;
              if (btn._group) openCluster(btn._group);
            });
            pinsEl.appendChild(btn);
            pinNodes[key] = btn;
          }
          var clusterVisited = group.items.some(function (it) { return !!isVisited(it.spot.id); });
          btn.className = 'globe-cluster' + (clusterVisited ? ' has-visited' : '');
          btn.setAttribute('data-count', String(group.items.length));
          btn.setAttribute('aria-label', group.items.length + ' 处景点' + (clusterVisited ? '，含已点亮' : ''));
          var dot = btn.querySelector('.globe-cluster-dot');
          if (dot && dot.textContent !== String(group.items.length)) dot.textContent = String(group.items.length);
          var star = btn.querySelector('.globe-cluster-star');
          if (clusterVisited) {
            if (!star) {
              star = document.createElement('span');
              star.className = 'globe-cluster-star';
              star.setAttribute('aria-hidden', 'true');
              star.textContent = '★';
              btn.appendChild(star);
            }
          } else if (star && star.parentNode) {
            star.parentNode.removeChild(star);
          }
        }
        btn._group = group;
        btn.hidden = false;
        placeMarker(btn, group.x, group.y);
      });
      Object.keys(pinNodes).forEach(function (key) {
        if (seen[key]) return;
        var node = pinNodes[key];
        if (node && node.parentNode) node.parentNode.removeChild(node);
        delete pinNodes[key];
      });
      lastPinSig = groups.map(groupKey).join('|');
      setData();
    }

    function centroidOf(items) {
      var lat = 0;
      var lngX = 0;
      var lngY = 0;
      items.forEach(function (it) {
        lat += it.spot.lat;
        lngX += Math.cos(it.spot.lng * DEG);
        lngY += Math.sin(it.spot.lng * DEG);
      });
      return { lat: lat / items.length, lng: Math.atan2(lngY, lngX) * RAD };
    }

    function openCluster(group) {
      hideNearList();
      var c = centroidOf(group.items);
      var tight = group.items.every(function (it) {
        return hypot(it.x - group.x, it.y - group.y) < 10;
      });
      if (view.scale >= MAX_SCALE - 0.02 || (tight && view.scale >= 2.4)) {
        nearList = document.createElement('div');
        nearList.className = 'globe-near-list';
        var listW = 168;
        var listH = Math.min(220, 12 + group.items.length * 32);
        var left = clamp(group.x + 14, 8, Math.max(8, cssW - listW - 8));
        nearList.style.maxHeight = Math.min(220, layout.availH) + 'px';
        var top = clamp(group.y + 14, layout.availTop, Math.max(layout.availTop, layout.availTop + layout.availH - listH));
        nearList.style.left = left + 'px';
        nearList.style.top = top + 'px';
        group.items.forEach(function (it) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = it.spot.name;
          b.addEventListener('click', function (ev) {
            ev.stopPropagation();
            hideNearList();
            onSpot(it.spot.id);
          });
          nearList.appendChild(b);
        });
        root.appendChild(nearList);
        return;
      }
      view.focused = true;
      animateTo({ lng: c.lng, lat: c.lat, scale: Math.min(MAX_SCALE, Math.max(view.scale * ZOOM_STEP, 1.7)) }, 640);
    }

    function findSpot(id) {
      if (!id) return null;
      for (var i = 0; i < spots.length; i++) if (spots[i].id === id) return spots[i];
      return null;
    }

    function geoAtPoint(pt) {
      if (!pt || !layout.radius) return null;
      return unprojectPoint((pt.x - layout.cx) / layout.radius, (layout.cy - pt.y) / layout.radius, view.lat, view.lng);
    }

    function keepAnchor(anchor) {
      if (!anchor || !anchor.geo) return;
      for (var i = 0; i < 4; i++) {
        var p = projectPoint(anchor.geo.lat, anchor.geo.lng, view.lat, view.lng);
        if (p.z <= 0.02) break;
        var sx = layout.cx + p.x * layout.radius;
        var sy = layout.cy - p.y * layout.radius;
        var dx = anchor.x - sx;
        var dy = sy - anchor.y;
        if (hypot(dx, dy) < 0.6) break;
        var sens = 90 / Math.max(80, layout.radius);
        view.lng = wrapLng(view.lng - dx * sens);
        view.lat = clamp(view.lat + dy * sens, -78, 78);
      }
    }

    function preferredDetailFocus(geo) {
      var active = findSpot(view.activeId);
      if (active) return { lat: active.lat, lng: active.lng, spotId: active.id };
      if (geo && isFinite(geo.lat) && isFinite(geo.lng)) return { lat: geo.lat, lng: geo.lng, spotId: null };
      return { lat: view.lat, lng: view.lng, spotId: view.activeId || null };
    }

    function requestDetailZoom(geo, source) {
      if (detailLock || destroyed) return false;
      detailLock = true;
      ignoreClick = true;
      pinchArmed = false;
      stopMotion();
      view.scale = Math.min(MAX_SCALE, Math.max(view.scale, DETAIL_SCALE));
      view.focused = true;
      view.rotating = false;
      var focus = preferredDetailFocus(geo);
      if (focus.spotId) {
        view.lat = clamp(focus.lat, -78, 78);
        view.lng = wrapLng(focus.lng);
      } else if (geo) {
        view.lat = clamp(geo.lat, -78, 78);
        view.lng = wrapLng(geo.lng);
      }
      setData();
      markDirty();
      onDetailZoom({
        lat: focus.lat,
        lng: focus.lng,
        scale: view.scale,
        source: source || 'zoom',
        spotId: focus.spotId,
        viewLat: view.lat,
        viewLng: view.lng
      });
      setTimeout(function () { detailLock = false; }, 800);
      return true;
    }

    function atDetailLimit() {
      return view.scale >= DETAIL_SCALE || (zoomGoal != null && zoomGoal >= DETAIL_SCALE);
    }

    function draw() {
      if (!images.satellite) return;
      layout.radius = layout.baseRadius * view.scale;
      if (gl && textures.satellite) drawWebGL();
      else drawCanvas2D();
      renderPins();
      dirty = false;
    }

    function tick(now) {
      raf = 0;
      if (destroyed) return;
      var dt = lastTick ? Math.min(48, Math.max(8, now - lastTick)) : 16;
      lastTick = now;
      var keep = false;
      if (anim) {
        var t = clamp((now - anim.start) / anim.dur, 0, 1);
        var k = easeInOut(t);
        view.lng = wrapLng(anim.fromLng + anim.dLng * k);
        view.lat = anim.fromLat + (anim.toLat - anim.fromLat) * k;
        view.scale = anim.fromScale + (anim.toScale - anim.fromScale) * k;
        dirty = true;
        if (t >= 1) {
          anim = null;
          moving = false;
        } else keep = true;
      } else if (inertia) {
        var step = dt / 16;
        view.lng = wrapLng(view.lng + inertia.vlng * step);
        view.lat = clamp(view.lat + inertia.vlat * step, -78, 78);
        var decay = Math.pow(0.92, step);
        inertia.vlng *= decay;
        inertia.vlat *= decay;
        dirty = true;
        if (Math.abs(inertia.vlng) < 0.02 && Math.abs(inertia.vlat) < 0.02) {
          inertia = null;
          moving = false;
        } else keep = true;
      }
      if (zoomGoal != null && !anim) {
        var diff = zoomGoal - view.scale;
        if (Math.abs(diff) < 0.004) {
          view.scale = zoomGoal;
          zoomGoal = null;
          if (zoomAnchor) keepAnchor(zoomAnchor);
          zoomAnchor = null;
          if (!inertia) moving = false;
        } else {
          view.scale += diff * (1 - Math.pow(0.72, dt / 16));
          if (zoomAnchor) keepAnchor(zoomAnchor);
          moving = true;
          keep = true;
        }
        view.focused = view.scale > 1.04;
        dirty = true;
      }
      if (view.rotating && !drag && !anim) {
        view.lng = wrapLng(view.lng + 7.2 * (dt / 1000));
        dirty = true;
        keep = true;
      }
      if (view.rotating || anim || inertia || zoomGoal != null || drag || pinch) showTip('');
      if (dirty) draw();
      else setData();
      if (keep) schedule();
      else {
        lastTick = 0;
        if (!drag && !pinch && pointers.size === 0) tipLocked = false;
      }
    }

    function stopMotion() {
      anim = null;
      inertia = null;
      zoomGoal = null;
      zoomAnchor = null;
      if (!drag && !pinch) moving = false;
    }

    function animateTo(target, dur) {
      hideNearList();
      stopMotion();
      moving = true;
      var toLng = target.lng == null ? view.lng : target.lng;
      anim = {
        start: performance.now(),
        dur: dur || 680,
        fromLng: view.lng,
        dLng: shortestLng(view.lng, toLng),
        fromLat: view.lat,
        toLat: clamp(target.lat == null ? view.lat : target.lat, -78, 78),
        fromScale: view.scale,
        toScale: clamp(target.scale == null ? view.scale : target.scale, MIN_SCALE, MAX_SCALE)
      };
      lastPinSig = '';
      setData();
      schedule();
    }

    function localPoint(ev) {
      var rect = stage.getBoundingClientRect();
      return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    }

    function hitGlobe(pt) {
      var x = (pt.x - layout.cx) / layout.radius;
      var y = (layout.cy - pt.y) / layout.radius;
      return hypot(x, y) <= 1.02;
    }

    function addRipple(pt) {
      var el = document.createElement('div');
      el.className = 'globe-ripple';
      el.style.left = pt.x + 'px';
      el.style.top = pt.y + 'px';
      stage.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 560);
    }

    function onPointerDown(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.target && ev.target.closest && ev.target.closest('.globe-near-list')) return;
      // Only suppress the browser click belonging to this drag or pinch.
      // Captured drags often end without a click on the original pin.
      if (pointers.size === 0) ignoreClick = false;
      tipLocked = true;
      showTip('');
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      hideNearList();
      stopMotion();
      if (view.rotating) view.rotating = false;
      setData();
      if (pointers.size >= 2) {
        try { stage.setPointerCapture(ev.pointerId); } catch (err) {}
        var pts = Array.from(pointers.values());
        pinch = {
          dist: hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          scale: view.scale,
          zoomedIn: false
        };
        pinchArmed = false;
        drag = null;
        moving = true;
        ignoreClick = true;
        stage.classList.add('is-dragging');
        return;
      }
      var fromMarker = isMarkerTarget(ev.target);
      if (!fromMarker) {
        try { stage.setPointerCapture(ev.pointerId); } catch (err2) {}
      }
      var pt = localPoint(ev);
      drag = {
        id: ev.pointerId,
        x: ev.clientX,
        y: ev.clientY,
        lng: view.lng,
        lat: view.lat,
        moved: false,
        fromMarker: fromMarker,
        lastX: ev.clientX,
        lastY: ev.clientY,
        lastT: performance.now(),
        vlng: 0,
        vlat: 0,
        start: pt
      };
    }

    function onPointerMove(ev) {
      if (!pointers.has(ev.pointerId) && !(drag && drag.id === ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (!pinch && pointers.size >= 2) {
        try { stage.setPointerCapture(ev.pointerId); } catch (err) {}
        var startPts = Array.from(pointers.values());
        pinch = {
          dist: hypot(startPts[0].x - startPts[1].x, startPts[0].y - startPts[1].y),
          scale: view.scale,
          zoomedIn: false
        };
        pinchArmed = false;
        drag = null;
        moving = true;
        ignoreClick = true;
        showTip('');
      }
      if (pinch && pointers.size >= 2) {
        var pts = Array.from(pointers.values());
        var dist = hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch.dist > 8) {
          var nextScale = pinch.scale * (dist / pinch.dist);
          view.scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
          pinch.zoomedIn = nextScale > pinch.scale * 1.04;
          pinchArmed = pinch.zoomedIn && (nextScale >= DETAIL_SCALE || view.scale >= DETAIL_SCALE);
          view.focused = view.scale > 1.04;
          moving = true;
          lastPinSig = '';
          markDirty();
        }
        return;
      }
      if (!drag || drag.id !== ev.pointerId) return;
      var dx = ev.clientX - drag.x;
      var dy = ev.clientY - drag.y;
      if (!drag.moved && hypot(dx, dy) > 6) {
        drag.moved = true;
        moving = true;
        ignoreClick = true;
        showTip('');
        if (drag.fromMarker) {
          try { stage.setPointerCapture(ev.pointerId); } catch (err3) {}
        }
        stage.classList.add('is-dragging');
      }
      if (!drag.moved) return;
      var sens = 90 / Math.max(80, layout.radius);
      view.lng = wrapLng(drag.lng - dx * sens);
      view.lat = clamp(drag.lat + dy * sens, -78, 78);
      var now = performance.now();
      var dt = Math.max(8, now - drag.lastT);
      drag.vlng = clamp(-(ev.clientX - drag.lastX) * sens * (16 / dt), -4.2, 4.2);
      drag.vlat = clamp((ev.clientY - drag.lastY) * sens * (16 / dt), -3.2, 3.2);
      drag.lastX = ev.clientX;
      drag.lastY = ev.clientY;
      drag.lastT = now;
      lastPinSig = '';
      markDirty();
    }

    function finishPointer(ev, cancelled) {
      if (pointers.has(ev.pointerId)) pointers.delete(ev.pointerId);
      var pinchEnded = false;
      var pinchShouldDetail = false;
      if (pointers.size < 2 && pinch) {
        pinchEnded = true;
        pinchShouldDetail = !cancelled && pinchArmed && pinch.zoomedIn && view.scale >= DETAIL_SCALE - 0.02;
        pinch = null;
        pinchArmed = false;
      }
      if (drag && drag.id === ev.pointerId) {
        var wasDrag = drag.moved || hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 6;
        var dragWasMarker = !!drag.fromMarker;
        var start = drag.start;
        var paused = performance.now() - drag.lastT > 85;
        var vlng = paused ? 0 : drag.vlng;
        var vlat = paused ? 0 : drag.vlat;
        drag = null;
        if (pointers.size === 0) tipLocked = false;
        stage.classList.remove('is-dragging');
        if (cancelled) {
          moving = false;
          if (pointers.size === 0) tipLocked = false;
          markDirty();
          return;
        }
        if (wasDrag) {
          inertia = { vlng: clamp(vlng, -4.2, 4.2), vlat: clamp(vlat, -3.2, 3.2) };
          moving = true;
          ignoreClick = true;
          setData();
          schedule();
          return;
        }
        moving = false;
        if (dragWasMarker || isMarkerTarget(ev.target)) {
          setData();
          return;
        }
        var pt = start;
        if (hitGlobe(pt)) {
          addRipple(pt);
          var geo = unprojectPoint((pt.x - layout.cx) / layout.radius, (layout.cy - pt.y) / layout.radius, view.lat, view.lng);
          onBlank(geo, pt);
        } else {
          onBlank(null, pt);
        }
      }
      if (pointers.size === 0) {
        stage.classList.remove('is-dragging');
        if (!inertia && !anim && zoomGoal == null) moving = false;
        tipLocked = false;
        markDirty();
        if (pinchEnded && pinchShouldDetail) {
          ignoreClick = true;
          requestDetailZoom(null, 'pinch');
        }
      }
    }

    function onWheel(ev) {
      ev.preventDefault();
      hideNearList();
      var base = zoomGoal == null ? view.scale : zoomGoal;
      anim = null;
      inertia = null;
      if (view.rotating) view.rotating = false;
      tipLocked = true;
      showTip('');
      var dy = ev.deltaY;
      if (ev.deltaMode === 1) dy *= 16;
      else if (ev.deltaMode === 2) dy *= Math.max(240, cssH);
      var factor = Math.exp(clamp(-dy / 280, -0.28, 0.28));
      var pt = localPoint(ev);
      var geo = hitGlobe(pt) ? geoAtPoint(pt) : null;
      if (factor > 1 && atDetailLimit() && base >= DETAIL_SCALE - 0.01) {
        requestDetailZoom(geo, 'wheel');
        return;
      }
      zoomGoal = clamp(base * factor, MIN_SCALE, MAX_SCALE);
      zoomAnchor = geo ? { geo: geo, x: pt.x, y: pt.y } : null;
      view.focused = zoomGoal > 1.04;
      moving = true;
      lastPinSig = '';
      setData();
      markDirty();
    }

    function applyZoom(factor) {
      var next = view.scale * factor;
      if (factor > 1 && view.scale >= DETAIL_SCALE - 0.02) {
        requestDetailZoom(null, 'button');
        return;
      }
      stopMotion();
      view.focused = next > 1.04;
      animateTo({ scale: clamp(next, MIN_SCALE, MAX_SCALE) }, 320);
    }

    function onKey(ev) {
      var step = 8;
      if (ev.key === 'ArrowLeft') { view.lng = wrapLng(view.lng - step); view.rotating = false; setData(); markDirty(); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') { view.lng = wrapLng(view.lng + step); view.rotating = false; setData(); markDirty(); ev.preventDefault(); }
      else if (ev.key === 'ArrowUp') { view.lat = clamp(view.lat + step, -78, 78); markDirty(); ev.preventDefault(); }
      else if (ev.key === 'ArrowDown') { view.lat = clamp(view.lat - step, -78, 78); markDirty(); ev.preventDefault(); }
      else if (ev.key === '+' || ev.key === '=') { applyZoom(ZOOM_STEP); ev.preventDefault(); }
      else if (ev.key === '-' || ev.key === '_') { applyZoom(1 / ZOOM_STEP); ev.preventDefault(); }
    }

    function waitImage(img) {
      return new Promise(function (resolve) {
        if (!img) return resolve(false);
        function done(ok) { resolve(!!ok); }
        function afterLoad() {
          if (typeof img.decode === 'function') {
            img.decode().then(function () { done(img.naturalWidth || img.width); }).catch(function () {
              done(img.naturalWidth || img.width);
            });
          } else done(img.naturalWidth || img.width);
        }
        if (img.complete && (img.naturalWidth || img.width)) return afterLoad();
        img.addEventListener('load', afterLoad, { once: true });
        img.addEventListener('error', function () { done(false); }, { once: true });
      });
    }

    function boot() {
      Promise.all([waitImage(dayImg), waitImage(nightImg)]).then(function (ok) {
        if (destroyed) return;
        if (!ok[0] || !ok[1]) {
          renderer = 'canvas2d';
        }
        if (!initWebGL()) renderer = 'canvas2d';
        if (!prepareSources()) {
          renderer = 'canvas2d';
          if (dayImg && (dayImg.naturalWidth || dayImg.width)) cacheImageData('satellite', downscaleImage(dayImg, 2048));
          if (nightImg && (nightImg.naturalWidth || nightImg.width)) cacheImageData('dark', downscaleImage(nightImg, 2048));
          if (!images.satellite) {
            var fallback = document.createElement('canvas');
            fallback.width = 64; fallback.height = 32;
            var fctx = fallback.getContext('2d');
            fctx.fillStyle = '#1d4e89';
            fctx.fillRect(0, 0, 64, 32);
            cacheImageData('satellite', fallback);
          }
          if (!images.dark) cacheImageData('dark', images.satellite);
          cacheImageData('topo', makeHumanTexture());
        }
        resizeCanvas();
        setData();
        markDirty();
      });
    }

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', function (ev) { finishPointer(ev, false); });
    stage.addEventListener('pointercancel', function (ev) { finishPointer(ev, true); });
    stage.addEventListener('lostpointercapture', function (ev) {
      if (pointers.has(ev.pointerId)) finishPointer(ev, true);
    });
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('keydown', onKey);
    stage.addEventListener('pointerleave', function () { showTip(''); });

    var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { resizeCanvas(); }) : null;
    if (ro) ro.observe(root);
    global.addEventListener('resize', resizeCanvas);

    boot();

    return {
      setSpots: function (list) {
        spots = (list || []).slice();
        lastPinSig = '';
        markDirty();
      },
      setLayer: function (layer) {
        if (layer !== 'satellite' && layer !== 'dark' && layer !== 'topo') return;
        view.layer = layer;
        markDirty();
      },
      setActiveId: function (id) {
        view.activeId = id || null;
        lastPinSig = '';
        markDirty();
      },
      locate: function (lat, lng, options2) {
        var o = options2 || {};
        view.focused = true;
        view.rotating = false;
        animateTo({ lat: lat, lng: lng, scale: o.scale == null ? Math.max(view.scale, 1.7) : o.scale }, o.duration || 760);
      },
      focusPoint: function (lat, lng) {
        view.focused = true;
        view.rotating = false;
        animateTo({ lat: lat, lng: lng, scale: Math.min(MAX_SCALE, Math.max(view.scale, 1) * 1.38) }, 700);
      },
      reset: function () {
        view.focused = false;
        view.rotating = false;
        animateTo({ lat: HOME_LAT, lng: HOME_LNG, scale: 1 }, 780);
        onReset();
      },
      overview: function () {
        view.focused = false;
        animateTo({ lat: HOME_LAT, lng: HOME_LNG, scale: 1 }, 780);
      },
      setAutoRotate: function (on) {
        view.rotating = !!on;
        if (view.rotating) {
          stopMotion();
          schedule();
        }
        setData();
      },
      isAutoRotate: function () { return view.rotating; },
      zoomBy: function (factor) {
        applyZoom(factor);
      },
      pause: function () {
        view.rotating = false;
        stopMotion();
        moving = false;
        setData();
      },
      resize: resizeCanvas,
      isAnimating: function () { return !!(anim || inertia || moving); },
      isFocused: function () { return view.focused || view.scale > 1.04; },
      getView: function () {
        return { lng: view.lng, lat: view.lat, scale: view.scale, layer: view.layer, rotating: view.rotating, focused: view.focused };
      },
      show: function () {
        detailLock = false;
        pinchArmed = false;
        stage.classList.remove('is-hidden');
        resizeCanvas();
      },
      hide: function () {
        stage.classList.add('is-hidden');
        view.rotating = false;
        stopMotion();
        setData();
      },
      destroy: function () {
        destroyed = true;
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        global.removeEventListener('resize', resizeCanvas);
        if (stage.parentNode) stage.parentNode.removeChild(stage);
      }
    };
  }

  global.createWorldGlobe = createWorldGlobe;
})(window);
