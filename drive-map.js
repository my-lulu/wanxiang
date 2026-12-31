(function () {
  'use strict';

  const LNG0 = 104;
  const LAT0 = 36;
  const SX = 0.90;
  const SZ = 1.10;
  const UV_LNG0 = 72;
  const UV_LAT0 = 16;
  const UV_LNG = 65;
  const UV_LAT = 39;
  const WALL_BOTTOM = -1.25;
  const PITCH = 58 * Math.PI / 180;
  const FILL = 0.92;
  const ROUTE_FILL = 0.82;
  const CLICK_PX = 7;
  const GROUP_COLOR = { '三环': '#e24b38', '四横': '#1f5fd0', '五纵': '#6a2f9a' };
  const CAR_SVG = '<svg viewBox="0 0 68 40" aria-hidden="true"><ellipse cx="34" cy="33.5" rx="22" ry="3.6" fill="#1b3d3640"/><rect x="9" y="11" width="46" height="16" rx="5" fill="#f0c43a" stroke="#c9961d" stroke-width="1"/><rect x="20" y="13.2" width="15" height="8.4" rx="1.6" fill="#d7eef2"/><rect x="37.2" y="13.2" width="11.4" height="8.4" rx="1.6" fill="#d7eef2"/><path d="M54.5 15.2 63.5 19 54.5 22.8Z" fill="#e2b12a"/><circle cx="20" cy="28.2" r="5.1" fill="#2b2b2b"/><circle cx="47.5" cy="28.2" r="5.1" fill="#2b2b2b"/><circle cx="20" cy="28.2" r="2.1" fill="#d8d2c4"/><circle cx="47.5" cy="28.2" r="2.1" fill="#d8d2c4"/></svg>';

  let cachedNationBounds = null;
  let cachedNationPoints = null;

  function lngLatToXZ(lng, lat) {
    return { x: (lng - LNG0) * SX, z: (LAT0 - lat) * SZ };
  }

  function xzToLngLat(x, z) {
    return { lng: x / SX + LNG0, lat: LAT0 - z / SZ };
  }

  function uvFromXZ(x, z) {
    const geo = xzToLngLat(x, z);
    return [(geo.lng - UV_LNG0) / UV_LNG, (geo.lat - UV_LAT0) / UV_LAT];
  }

  function latFromZ(z) {
    return LAT0 - z / SZ;
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function decodeBytes(b64) {
    if (!b64 || typeof b64 !== 'string') return new Uint8Array(0);
    const raw = b64.indexOf(',') >= 0 ? b64.slice(b64.indexOf(',') + 1) : b64;
    const bin = atob(raw);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function decodeF32LE(b64) {
    const bytes = decodeBytes(b64);
    const n = Math.floor(bytes.length / 4);
    const out = new Float32Array(n);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < n; i++) out[i] = view.getFloat32(i * 4, true);
    return out;
  }

  function decodeU32LE(b64) {
    const bytes = decodeBytes(b64);
    const n = Math.floor(bytes.length / 4);
    const out = new Uint32Array(n);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < n; i++) out[i] = view.getUint32(i * 4, true);
    return out;
  }

  function hasModel() {
    return !!(window.ATLAS_MODEL && Array.isArray(window.ATLAS_MODEL.features) && window.ATLAS_MODEL.features.length);
  }

  function webglOK() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (err) {
      return false;
    }
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function overlaps(a, b) {
    return !(a.r < b.l || a.l > b.r || a.b < b.t || a.t > b.b);
  }

  function rimIsTiny(rim) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let south = true;
    (rim || []).forEach(function (p) {
      if (!p) return;
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
      minZ = Math.min(minZ, p[2]);
      maxZ = Math.max(maxZ, p[2]);
      if (latFromZ(p[2]) >= 17.5) south = false;
    });
    const w = isFinite(minX) ? maxX - minX : 0;
    const d = isFinite(minZ) ? maxZ - minZ : 0;
    if (w < 0.18 && d < 0.18) return true;
    return south && w < 0.55 && d < 0.55;
  }

  function drawIslands(host, model) {
    if (!host || !model || !model.maritime || !model.maritime.length) return null;
    const old = host.querySelector('.islands');
    if (old) old.remove();
    const inset = document.createElement('figure');
    inset.className = 'islands';
    inset.innerHTML = '<canvas width="232" height="306" aria-hidden="true"></canvas><figcaption>南海诸岛</figcaption>';
    const ctx = inset.querySelector('canvas').getContext('2d');
    if (!ctx) return null;
    ctx.scale(2, 2);
    const x = function (lng) { return (lng - 105) * 6; };
    const y = function (lat) { return (25 - lat) * 6.62; };
    ctx.strokeStyle = '#466858';
    ctx.lineWidth = 0.48;
    (model.features || []).forEach(function (f) {
      (f.rims || []).forEach(function (path) {
        if (!path || path.every(function (p) { return p[2] < 12; })) return;
        ctx.beginPath();
        path.forEach(function (p) {
          ctx.lineTo(x(104 + p[0] / 0.9), y(36 - p[2] / 1.1));
        });
        ctx.closePath();
        ctx.fillStyle = '#749467';
        ctx.fill();
        ctx.stroke();
      });
    });
    ctx.strokeStyle = '#875333';
    ctx.lineWidth = 0.97;
    model.maritime.forEach(function (ring) {
      ctx.beginPath();
      ring.forEach(function (p) { ctx.lineTo(x(p[0]), y(p[1])); });
      ctx.stroke();
    });
    host.appendChild(inset);
    return inset;
  }

  function occupyNode(node, root, occupied) {
    if (!node || getComputedStyle(node).display === 'none') return;
    const r = node.getBoundingClientRect();
    if (r.right < root.left || r.left > root.right || r.bottom < root.top || r.top > root.bottom) return;
    occupied.push({
      l: r.left - root.left - 4,
      t: r.top - root.top - 4,
      r: r.right - root.left + 4,
      b: r.bottom - root.top + 4
    });
  }

  function usableBox(el) {
    const rect = el.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    let top = 10;
    let bottom = h - 10;
    let left = 10;
    let right = w - 10;
    const mast = document.querySelector('.mast');
    const tools = document.querySelector('#tools');
    const compass = document.querySelector('.compass');
    const sources = document.querySelector('#open-sources');
    if (mast) {
      const m = mast.getBoundingClientRect();
      if (m.bottom > rect.top && m.top < rect.bottom) top = Math.max(top, m.bottom - rect.top + 8);
    }
    if (tools) {
      const t = tools.getBoundingClientRect();
      if (t.top < rect.bottom && t.bottom > rect.top) bottom = Math.min(bottom, t.top - rect.top - 8);
    }
    if (compass) {
      const c = compass.getBoundingClientRect();
      if (c.bottom > rect.top && c.top < rect.top + 90 && c.left < rect.right && c.right > rect.left) {
        top = Math.max(top, Math.min(c.bottom - rect.top + 6, top + 8));
      }
    }
    if (sources) {
      const s = sources.getBoundingClientRect();
      if (s.top < rect.bottom && s.bottom > rect.top && s.left > rect.left + w * 0.45) {
        bottom = Math.min(bottom, Math.max(s.top - rect.top - 6, bottom - 8));
      }
    }
    if (bottom - top < 80) { top = 8; bottom = h - 8; }
    if (right - left < 80) { left = 8; right = w - 8; }
    return {
      left: left, top: top, right: right, bottom: bottom,
      width: right - left, height: bottom - top,
      cx: (left + right) / 2, cy: (top + bottom) / 2,
      w: w, h: h
    };
  }

  function nationBounds() {
    if (cachedNationBounds) return cachedNationBounds;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    ((window.ATLAS_MODEL && window.ATLAS_MODEL.features) || []).forEach(function (feat) {
      (feat.rims || []).forEach(function (rim) {
        (rim || []).forEach(function (p) {
          if (!p || latFromZ(p[2]) < 17.5) return;
          minX = Math.min(minX, p[0]);
          maxX = Math.max(maxX, p[0]);
          minZ = Math.min(minZ, p[2]);
          maxZ = Math.max(maxZ, p[2]);
        });
      });
    });
    if (!isFinite(minX)) {
      minX = -28.8; maxX = 29.7; minZ = -20.9; maxZ = 22;
    }
    cachedNationBounds = { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
    return cachedNationBounds;
  }

  function nationPoints() {
    if (cachedNationPoints) return cachedNationPoints;
    const pts = [];
    ((window.ATLAS_MODEL && window.ATLAS_MODEL.features) || []).forEach(function (feat) {
      (feat.rims || []).forEach(function (rim) {
        const tiny = rimIsTiny(rim);
        (rim || []).forEach(function (p) {
          if (!p || latFromZ(p[2]) < 17.5) return;
          pts.push({ x: p[0], y: p[1] || 0, z: p[2] });
          pts.push({ x: p[0], y: tiny ? (p[1] || 0) - 0.03 : WALL_BOTTOM, z: p[2] });
        });
      });
    });
    cachedNationPoints = pts;
    return cachedNationPoints;
  }

  function routeById(routes, id) {
    for (let i = 0; i < routes.length; i++) if (routes[i] && routes[i].id === id) return routes[i];
    return null;
  }

  function visibleRoutes(routes, state) {
    return routes.filter(function (route) {
      if (!route) return false;
      if (state.selectedId) return route.id === state.selectedId;
      if (state.filter && state.filter !== '全部') return route.group === state.filter;
      return true;
    });
  }

  function distToSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-9;
    let t = ((px - ax) * dx + (py - ay) * dy) / len2;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function createEngine(el, routes, hooks, mode) {
    const host = el.closest('.drive') || document.body;
    drawIslands(host, window.ATLAS_MODEL);
    const stage = document.createElement('div');
    stage.className = mode === 'webgl' ? 'drive-stage' : 'drive-fallback';
    const overlay = document.createElement('div');
    overlay.className = 'drive-overlay';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'drive-svg');
    svg.setAttribute('aria-hidden', 'true');
    const wait = document.createElement('div');
    wait.className = 'drive-wait';
    wait.textContent = '地图载入中';
    el.appendChild(stage);
    el.appendChild(svg);
    el.appendChild(overlay);
    el.appendChild(wait);

    const state = {
      filter: '全部',
      hoverId: null,
      selectedId: null,
      stopIndex: 0,
      badgesOn: true
    };
    const pathCache = {};
    const routeNodes = {};
    let badges = [];
    let leaders = [];
    let stopPins = [];
    let stopNames = [];
    let tourCar = null;
    let tourPose = null;
    let userZoom = 1;
    let panX = 0;
    let panY = 0;
    let tween = null;
    let raf = 0;
    let dirty = true;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let pinch = 0;
    let clickOk = false;
    let downClientX = 0;
    let downClientY = 0;
    const pointers = new Map();
    let built = mode !== 'webgl';
    let pathsReady = false;
    let overlayKey = '';
    let lastViewW = 0;
    let lastViewH = 0;
    let heightIndex = null;

    let renderer = null;
    let scene = null;
    let camera = null;
    let mapRoot = null;
    let pickMeshes = [];
    let topTexture = null;
    let shadowPlane = null;
    const target = { x: 0.45, y: 0.35, z: 0.55 };
    let baseZoom = 1;
    const canvas2d = mode === 'webgl' ? null : document.createElement('canvas');
    const ctx2d = canvas2d ? canvas2d.getContext('2d') : null;
    let textureImg = null;
    let shadowImg = null;

    if (mode === 'webgl') {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
      stage.appendChild(renderer.domElement);
      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -240, 420);
      scene.add(new THREE.HemisphereLight(0xf4efe4, 0x6a7d72, 0.92));
      const sun = new THREE.DirectionalLight(0xfff6e8, 0.78);
      sun.position.set(-22, 30, -16);
      scene.add(sun);
      mapRoot = new THREE.Group();
      scene.add(mapRoot);
    } else if (canvas2d) {
      stage.appendChild(canvas2d);
    }

    function requestDraw() {
      dirty = true;
      if (raf) return;
      raf = requestAnimationFrame(loop);
    }

    function loop(now) {
      raf = 0;
      if (tween) stepTween(now);
      if (dirty) {
        dirty = false;
        renderFrame();
      }
      if (tween) requestDraw();
    }

    function applyCamera() {
      if (!camera) return;
      const dist = 110;
      camera.position.set(target.x, target.y + dist * Math.sin(PITCH), target.z + dist * Math.cos(PITCH));
      camera.up.set(0, 1, 0);
      camera.lookAt(target.x, target.y, target.z);
      camera.zoom = baseZoom * userZoom;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }

    function projectWorld(x, y, z) {
      if (camera) {
        const v = new THREE.Vector3(x, y, z).project(camera);
        return {
          x: (v.x * 0.5 + 0.5) * el.clientWidth + panX,
          y: (-v.y * 0.5 + 0.5) * el.clientHeight + panY
        };
      }
      const proj = fallbackProjector();
      return proj.toScreen(x, z);
    }

    function fallbackProjector() {
      const box = usableBox(el);
      const b = state.selectedId ? routeBounds(state.selectedId) : nationBounds();
      const spanX = Math.max(0.4, b.maxX - b.minX);
      const spanZ = Math.max(0.4, b.maxZ - b.minZ);
      const fill = state.selectedId ? ROUTE_FILL : FILL;
      const scale = Math.min(box.width * fill / spanX, box.height * fill / spanZ) * userZoom;
      const cx = (b.minX + b.maxX) / 2;
      const cz = (b.minZ + b.maxZ) / 2;
      return {
        scale: scale,
        toScreen: function (x, z) {
          return { x: box.cx + (x - cx) * scale + panX, y: box.cy + (z - cz) * scale + panY };
        }
      };
    }

    function routeBounds(id) {
      const pts = pathCache[id] || [];
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      pts.forEach(function (p) {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.z);
        maxZ = Math.max(maxZ, p.z);
      });
      if (!isFinite(minX)) return nationBounds();
      const padX = Math.max(0.55, (maxX - minX) * 0.22);
      const padZ = Math.max(0.55, (maxZ - minZ) * 0.22);
      return { minX: minX - padX, maxX: maxX + padX, minZ: minZ - padZ, maxZ: maxZ + padZ };
    }

    function screenBounds(points) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      points.forEach(function (p) {
        const s = projectWorld(p.x, p.y, p.z);
        minX = Math.min(minX, s.x);
        maxX = Math.max(maxX, s.x);
        minY = Math.min(minY, s.y);
        maxY = Math.max(maxY, s.y);
      });
      return { w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY), cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    }

    function panByPixels(dxPx, dyPx) {
      if (camera) {
        const box = usableBox(el);
        const worldW = (camera.right - camera.left) / camera.zoom;
        const worldH = (camera.top - camera.bottom) / camera.zoom;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
        const pan = new THREE.Vector3()
          .addScaledVector(right, -dxPx * worldW / box.w)
          .addScaledVector(up, dyPx * worldH / box.h);
        camera.position.add(pan);
        target.x += pan.x;
        target.y += pan.y;
        target.z += pan.z;
        camera.lookAt(target.x, target.y, target.z);
        camera.updateMatrixWorld();
      } else {
        panX += dxPx;
        panY += dyPx;
      }
    }

    function fitPoints(points) {
      if (!points.length) return;
      const fill = state.selectedId ? ROUTE_FILL : FILL;
      if (camera) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
        points.forEach(function (p) {
          minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
          minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
          minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
        });
        target.x = (minX + maxX) / 2;
        target.y = (minY + maxY) / 2;
        target.z = (minZ + maxZ) / 2;
        userZoom = 1;
        panX = 0;
        panY = 0;
        applyCamera();
        const box = usableBox(el);
        for (let i = 0; i < 3; i++) {
          applyCamera();
          const sb = screenBounds(points);
          baseZoom *= Math.min((box.width * fill) / sb.w, (box.height * fill) / sb.h);
          applyCamera();
          const sb2 = screenBounds(points);
          panByPixels(box.cx - sb2.cx, box.cy - sb2.cy);
        }
      } else {
        userZoom = 1;
        panX = 0;
        panY = 0;
      }
    }

    function currentFitPoints() {
      if (state.selectedId && pathCache[state.selectedId] && pathCache[state.selectedId].length) {
        return pathCache[state.selectedId].map(function (p) {
          return { x: p.x, y: p.y, z: p.z };
        });
      }
      return nationPoints();
    }

    function captureView() {
      return {
        tx: target.x, ty: target.y, tz: target.z,
        zoom: userZoom, base: baseZoom, panX: panX, panY: panY
      };
    }

    function applyView(view) {
      target.x = view.tx; target.y = view.ty; target.z = view.tz;
      userZoom = view.zoom; baseZoom = view.base; panX = view.panX; panY = view.panY;
      applyCamera();
    }

    function clearTween() {
      tween = null;
    }

    function startTween(to) {
      if (!built || !pathsReady) return;
      if (reducedMotion()) {
        applyView(to);
        tween = null;
        requestDraw();
        return;
      }
      tween = { from: captureView(), to: to, start: performance.now(), dur: 420 };
      requestDraw();
    }

    function stepTween(now) {
      if (!tween) return;
      const t = clamp((now - tween.start) / tween.dur, 0, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      applyView({
        tx: tween.from.tx + (tween.to.tx - tween.from.tx) * e,
        ty: tween.from.ty + (tween.to.ty - tween.from.ty) * e,
        tz: tween.from.tz + (tween.to.tz - tween.from.tz) * e,
        zoom: tween.from.zoom + (tween.to.zoom - tween.from.zoom) * e,
        base: tween.from.base + (tween.to.base - tween.from.base) * e,
        panX: tween.from.panX + (tween.to.panX - tween.from.panX) * e,
        panY: tween.from.panY + (tween.to.panY - tween.from.panY) * e
      });
      if (t >= 1) tween = null;
    }

    function fitCurrent(animate) {
      if (!built || !pathsReady) return;
      if (!animate) clearTween();
      const before = captureView();
      fitPoints(currentFitPoints());
      const after = captureView();
      if (animate) {
        applyView(before);
        startTween(after);
      } else {
        requestDraw();
      }
    }

    function buildHeightIndex() {
      heightIndex = null;
      if (!pickMeshes.length) return;
      const b = nationBounds();
      const step = 0.16;
      const cols = Math.max(2, Math.ceil((b.maxX - b.minX) / step) + 1);
      const rows = Math.max(2, Math.ceil((b.maxZ - b.minZ) / step) + 1);
      const data = new Float32Array(cols * rows);
      const weight = new Float32Array(cols * rows);
      pickMeshes.forEach(function (mesh) {
        const pos = mesh.geometry && mesh.geometry.getAttribute('position');
        if (!pos) return;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          const c = clamp(Math.round((x - b.minX) / step), 0, cols - 1);
          const r = clamp(Math.round((z - b.minZ) / step), 0, rows - 1);
          const idx = r * cols + c;
          data[idx] += y;
          weight[idx] += 1;
        }
      });
      for (let i = 0; i < data.length; i++) data[i] = weight[i] ? data[i] / weight[i] : 0;
      for (let pass = 0; pass < 6; pass++) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            if (weight[idx]) continue;
            let sum = 0;
            let n = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const rr = r + dr;
                const cc = c + dc;
                if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
                const j = rr * cols + cc;
                if (!weight[j] && pass === 0) continue;
                if (!data[j] && !weight[j]) continue;
                sum += data[j];
                n += 1;
              }
            }
            if (n) {
              data[idx] = sum / n;
              weight[idx] = 0.5;
            }
          }
        }
      }
      for (let i = 0; i < data.length; i++) if (!weight[i]) data[i] = 0.18;
      heightIndex = { minX: b.minX, minZ: b.minZ, step: step, cols: cols, rows: rows, data: data };
    }

    function sampleHeight(x, z) {
      if (!heightIndex) return 0.18;
      const g = heightIndex;
      const fx = (x - g.minX) / g.step;
      const fz = (z - g.minZ) / g.step;
      const c0 = clamp(Math.floor(fx), 0, g.cols - 1);
      const r0 = clamp(Math.floor(fz), 0, g.rows - 1);
      const c1 = Math.min(g.cols - 1, c0 + 1);
      const r1 = Math.min(g.rows - 1, r0 + 1);
      const tx = clamp(fx - c0, 0, 1);
      const tz = clamp(fz - r0, 0, 1);
      const v00 = g.data[r0 * g.cols + c0];
      const v10 = g.data[r0 * g.cols + c1];
      const v01 = g.data[r1 * g.cols + c0];
      const v11 = g.data[r1 * g.cols + c1];
      return (v00 * (1 - tx) + v10 * tx) * (1 - tz) + (v01 * (1 - tx) + v11 * tx) * tz;
    }

    function smoothPathY(pts) {
      if (!pts || pts.length < 3) return;
      const ys = pts.map(function (p) { return p.y; });
      const next = ys.slice();
      const thresh = 0.38;
      for (let i = 0; i < ys.length; i++) {
        let sum = ys[i];
        let n = 1;
        for (let k = 1; k <= 2; k++) {
          const a = i - k;
          const b = i + k;
          if (a >= 0 && Math.abs(ys[a] - ys[i]) <= thresh) { sum += ys[a]; n += 1; }
          if (b < ys.length && Math.abs(ys[b] - ys[i]) <= thresh) { sum += ys[b]; n += 1; }
        }
        next[i] = sum / n;
      }
      for (let i = 0; i < pts.length; i++) pts[i].y = next[i];
    }

    function cachePaths() {
      routes.forEach(function (route) {
        const pts = (route.path || []).map(function (pt) {
          const xz = lngLatToXZ(pt[0], pt[1]);
          return { lng: pt[0], lat: pt[1], x: xz.x, y: sampleHeight(xz.x, xz.z) + 0.06, z: xz.z };
        });
        smoothPathY(pts);
        pathCache[route.id] = pts;
      });
      pathsReady = true;
    }

    function poseOnRoute(routeId, lng, lat) {
      const pts = pathCache[routeId] || [];
      if (!pts.length) {
        const xz = lngLatToXZ(lng, lat);
        return { x: xz.x, y: sampleHeight(xz.x, xz.z) + 0.1, z: xz.z };
      }
      let best = 1;
      let bestD = Infinity;
      let bestT = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.lng - a.lng;
        const dy = b.lat - a.lat;
        const len2 = dx * dx + dy * dy || 1e-12;
        let t = ((lng - a.lng) * dx + (lat - a.lat) * dy) / len2;
        t = clamp(t, 0, 1);
        const d = Math.hypot(lng - (a.lng + dx * t), lat - (a.lat + dy * t));
        if (d < bestD) {
          bestD = d;
          best = i;
          bestT = t;
        }
      }
      const a = pts[Math.max(0, best - 1)];
      const b = pts[best] || a;
      return {
        x: a.x + (b.x - a.x) * bestT,
        y: a.y + (b.y - a.y) * bestT,
        z: a.z + (b.z - a.z) * bestT
      };
    }

    function makeTopGeometry(vertices, indices) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      const uvs = new Float32Array((vertices.length / 3) * 2);
      for (let i = 0, v = 0; i < vertices.length; i += 3, v += 2) {
        const uv = uvFromXZ(vertices[i], vertices[i + 2]);
        uvs[v] = uv[0];
        uvs[v + 1] = uv[1];
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(new THREE.BufferAttribute(indices, 1));
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      return geo;
    }

    function wallColor(t) {
      if (t < 0.045) return [0.16, 0.32, 0.28];
      if (t < 0.07) return [0.77, 0.64, 0.38];
      if (t < 0.26) return [0.69, 0.52, 0.32];
      if (t < 0.30) return [0.52, 0.38, 0.22];
      if (t < 0.68) return [0.48, 0.32, 0.21];
      if (t < 0.73) return [0.36, 0.24, 0.15];
      return [0.29, 0.19, 0.13];
    }

    function makeWalls(rims) {
      const positions = [];
      const colors = [];
      const bands = [0, 0.04, 0.068, 0.24, 0.29, 0.66, 0.72, 1];
      function pushVert(x, y, z, t) {
        const col = wallColor(t);
        positions.push(x, y, z);
        colors.push(col[0], col[1], col[2]);
      }
      (rims || []).forEach(function (rim) {
        if (!rim || rim.length < 2) return;
        const last = rim.length - 1;
        const closed = rim[0][0] === rim[last][0] && rim[0][2] === rim[last][2];
        const count = closed ? last : rim.length;
        for (let i = 0; i < count; i++) {
          const a = rim[i];
          const b = rim[(i + 1) % rim.length];
          if (!a || !b) continue;
          const aBot = rimIsTiny(rim) ? a[1] - 0.03 : WALL_BOTTOM;
          const bBot = rimIsTiny(rim) ? b[1] - 0.03 : WALL_BOTTOM;
          for (let s = 0; s < bands.length - 1; s++) {
            const t0 = bands[s];
            const t1 = bands[s + 1];
            pushVert(a[0], a[1] + (aBot - a[1]) * t0, a[2], t0);
            pushVert(b[0], b[1] + (bBot - b[1]) * t0, b[2], t0);
            pushVert(b[0], b[1] + (bBot - b[1]) * t1, b[2], t1);
            pushVert(a[0], a[1] + (aBot - a[1]) * t0, a[2], t0);
            pushVert(b[0], b[1] + (bBot - b[1]) * t1, b[2], t1);
            pushVert(a[0], a[1] + (aBot - a[1]) * t1, a[2], t1);
          }
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      return geo;
    }

    function makeRimLines(rims) {
      const group = new THREE.Group();
      (rims || []).forEach(function (rim) {
        if (!rim || rim.length < 2) return;
        const pts = rim.map(function (p) { return new THREE.Vector3(p[0], p[1] + 0.018, p[2]); });
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        group.add(new THREE.LineLoop(geo, new THREE.LineBasicMaterial({
          color: 0xf4efe2, transparent: true, opacity: 0.9
        })));
      });
      return group;
    }

    function loadTexture(url, onDone) {
      if (!url) { onDone(null); return; }
      new THREE.TextureLoader().load(url, function (tex) {
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 4);
        tex.flipY = true;
        tex.needsUpdate = true;
        onDone(tex);
      }, undefined, function () { onDone(null); });
    }

    function finishBuild(model) {
      if (built) return;
      clearTween();
      if (model.shadow) {
        loadTexture(model.shadow, function (shadowTex) {
          if (!shadowTex) return;
          shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(58.5, 42.9),
            new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
          );
          shadowPlane.rotation.x = -Math.PI / 2;
          shadowPlane.position.set(0.45, -1.6, 0.55);
          shadowPlane.renderOrder = -2;
          scene.add(shadowPlane);
          requestDraw();
        });
      }
      (model.features || []).forEach(function (feat) {
        if (!feat || !feat.name) return;
        let vertices;
        let indices;
        try {
          vertices = decodeF32LE(feat.vertices);
          indices = decodeU32LE(feat.indices);
        } catch (err) {
          return;
        }
        if (vertices.length < 9 || indices.length < 3) return;
        const group = new THREE.Group();
        const top = new THREE.Mesh(makeTopGeometry(vertices, indices), new THREE.MeshBasicMaterial({
          map: topTexture, color: topTexture ? 0xffffff : 0x7d9a78, side: THREE.DoubleSide
        }));
        top.userData.province = feat.name;
        group.add(top);
        group.add(new THREE.Mesh(makeWalls(feat.rims), new THREE.MeshLambertMaterial({
          vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
        })));
        group.add(makeRimLines(feat.rims));
        mapRoot.add(group);
        pickMeshes.push(top);
      });
      built = true;
      wait.hidden = true;
      buildHeightIndex();
      cachePaths();
      resize();
      clearTween();
      fitCurrent(false);
    }

    function buildScene() {
      if (built || !hasModel() || mode !== 'webgl') return;
      const model = window.ATLAS_MODEL;
      loadTexture(model.texture, function (tex) {
        topTexture = tex;
        finishBuild(model);
      });
    }

    function smallScreen() {
      return el.clientWidth < 560 || el.clientHeight < 480;
    }

    function lineWidths() {
      return smallScreen()
        ? { halo: 4.1, line: 2.05, hit: 16 }
        : { halo: 5.6, line: 3, hit: 14 };
    }

    function ensureRouteNodes() {
      const widths = lineWidths();
      routes.forEach(function (route) {
        if (routeNodes[route.id]) {
          routeNodes[route.id].halo.setAttribute('stroke-width', String(widths.halo));
          routeNodes[route.id].line.setAttribute('stroke-width', String(widths.line));
          routeNodes[route.id].hit.setAttribute('stroke-width', String(widths.hit));
          return;
        }
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        halo.setAttribute('fill', 'none');
        halo.setAttribute('stroke', '#f7f1e4');
        halo.setAttribute('stroke-width', String(widths.halo));
        halo.setAttribute('stroke-linecap', 'round');
        halo.setAttribute('stroke-linejoin', 'round');
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', GROUP_COLOR[route.group] || '#1d4a45');
        line.setAttribute('stroke-width', String(widths.line));
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');
        hit.setAttribute('class', 'route-hit');
        hit.setAttribute('fill', 'none');
        hit.setAttribute('stroke', 'transparent');
        hit.setAttribute('stroke-width', String(widths.hit));
        hit.setAttribute('data-id', route.id);
        hit.addEventListener('pointerenter', function () {
          if (hooks.onHoverRoute) hooks.onHoverRoute(route.id);
        });
        hit.addEventListener('pointerleave', function () {
          if (hooks.onHoverRoute) hooks.onHoverRoute(null);
        });
        hit.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (hooks.onSelectRoute) hooks.onSelectRoute(route.id);
        });
        svg.appendChild(halo);
        svg.appendChild(line);
        svg.appendChild(hit);
        routeNodes[route.id] = { halo: halo, line: line, hit: hit };
      });
    }

    function pathD(id) {
      const pts = pathCache[id] || [];
      if (!pts.length) return '';
      return pts.map(function (p, i) {
        const s = projectWorld(p.x, p.y, p.z);
        return (i ? 'L' : 'M') + s.x.toFixed(1) + ' ' + s.y.toFixed(1);
      }).join(' ');
    }

    function overlaySignature() {
      return [state.filter || '全部', state.selectedId || '', state.badgesOn ? '1' : '0', smallScreen() ? 's' : 'l'].join('|');
    }

    function clearOverlayBits() {
      overlay.replaceChildren();
      badges = [];
      leaders = [];
      stopPins = [];
      stopNames = [];
      tourCar = null;
    }

    function addBadge(route, x, y) {
      const leader = document.createElement('i');
      leader.className = 'badge-leader';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'route-badge';
      btn.dataset.id = route.id;
      btn.dataset.group = route.group;
      btn.textContent = route.code;
      btn.setAttribute('aria-label', route.code + ' ' + route.name);
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (hooks.onSelectRoute) hooks.onSelectRoute(route.id);
      });
      btn.addEventListener('pointerenter', function () {
        if (hooks.onHoverRoute) hooks.onHoverRoute(route.id);
      });
      btn.addEventListener('pointerleave', function () {
        if (hooks.onHoverRoute) hooks.onHoverRoute(null);
      });
      overlay.appendChild(leader);
      overlay.appendChild(btn);
      badges.push({ el: btn, leader: leader, route: route, ax: x, ay: y });
      leaders.push(leader);
    }

    function badgeAllowSet() {
      const shown = visibleRoutes(routes, state);
      const allow = {};
      if (!smallScreen() || (state.filter && state.filter !== '全部')) {
        shown.forEach(function (route) { allow[route.id] = true; });
        return allow;
      }
      const groups = { '三环': [], '四横': [], '五纵': [] };
      shown.forEach(function (route) {
        if (groups[route.group]) groups[route.group].push(route);
      });
      Object.keys(groups).forEach(function (group) {
        const list = groups[group];
        if (list[0]) allow[list[0].id] = true;
        if (list.length > 1) allow[list[list.length - 1].id] = true;
      });
      return allow;
    }

    function placeBadges() {
      const box = usableBox(el);
      const occupied = [];
      const root = el.getBoundingClientRect();
      occupyNode(document.querySelector('#tools'), root, occupied);
      occupyNode(document.querySelector('.islands'), root, occupied);
      occupyNode(document.querySelector('.compass'), root, occupied);
      occupyNode(document.querySelector('#open-sources'), root, occupied);
      const offsets = smallScreen()
        ? [[0, -18], [0, 18], [22, 0], [-22, 0], [18, -16], [-18, -16]]
        : [[0, -20], [0, 20], [26, -8], [-26, -8], [26, 12], [-26, 12], [0, -34], [34, 0], [-34, 0]];
      const allow = badgeAllowSet();
      badges.forEach(function (item) {
        const pts = pathCache[item.route.id] || [];
        const at = pts[item.route.labelAt] || pts[0];
        if (at) {
          const s = projectWorld(at.x, at.y, at.z);
          item.ax = s.x;
          item.ay = s.y;
        }
        const hot = state.hoverId === item.route.id || state.selectedId === item.route.id;
        item.el.classList.toggle('is-hot', hot);
        if (!state.badgesOn || (!hot && !allow[item.route.id])) {
          item.el.hidden = true;
          item.leader.hidden = true;
          return;
        }
        let placed = null;
        for (let i = 0; i < offsets.length; i++) {
          const x = item.ax + offsets[i][0];
          const y = item.ay + offsets[i][1];
          const w = Math.max(30, item.route.code.length * 12);
          const rect = { l: x - w / 2, t: y - 10, r: x + w / 2, b: y + 10 };
          if (rect.l < box.left || rect.r > box.right || rect.t < box.top || rect.b > box.bottom) continue;
          if (occupied.some(function (o) { return overlaps(rect, o); })) continue;
          placed = { x: x, y: y, rect: rect };
          break;
        }
        if (!placed) {
          item.el.hidden = true;
          item.leader.hidden = true;
          return;
        }
        item.el.hidden = false;
        item.leader.hidden = false;
        item.el.style.left = placed.x + 'px';
        item.el.style.top = placed.y + 'px';
        const dx = placed.x - item.ax;
        const dy = placed.y - item.ay;
        const len = Math.hypot(dx, dy);
        item.leader.style.left = item.ax + 'px';
        item.leader.style.top = item.ay + 'px';
        item.leader.style.width = len + 'px';
        item.leader.style.opacity = hot ? '1' : '0.82';
        item.leader.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
        occupied.push(placed.rect);
      });
    }

    function buildStops(route) {
      const pts = pathCache[route.id] || [];
      (route.stops || []).forEach(function (stop, index) {
        const p = pts[stop.at] || pts[0];
        if (!p) return;
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'stop-pin';
        pin.dataset.index = String(index);
        pin.setAttribute('aria-label', (index + 1) + ' ' + stop.name);
        pin.innerHTML = '<b>' + (index + 1) + '</b>';
        pin.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (hooks.onSelectStop) hooks.onSelectStop(index);
        });
        overlay.appendChild(pin);
        stopPins.push({ el: pin, index: index, at: stop.at });
        const name = document.createElement('span');
        name.className = 'stop-name';
        name.textContent = stop.name;
        name.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (hooks.onSelectStop) hooks.onSelectStop(index);
        });
        overlay.appendChild(name);
        stopNames.push({ el: name, index: index, at: stop.at, x: 0, y: 0 });
      });
    }

    function placeStops(route) {
      const box = usableBox(el);
      const occupied = [];
      const root = el.getBoundingClientRect();
      occupyNode(document.querySelector('#tools'), root, occupied);
      occupyNode(document.querySelector('.islands'), root, occupied);
      occupyNode(document.querySelector('.compass'), root, occupied);
      occupyNode(document.querySelector('#open-sources'), root, occupied);
      const pts = pathCache[route.id] || [];
      stopPins.forEach(function (item) {
        const p = pts[item.at] || pts[0];
        if (!p) return;
        const s = projectWorld(p.x, p.y, p.z);
        item.el.classList.toggle('is-current', item.index === state.stopIndex);
        item.el.style.left = s.x + 'px';
        item.el.style.top = s.y + 'px';
        occupied.push({ l: s.x - 12, t: s.y - 12, r: s.x + 12, b: s.y + 12 });
        const name = stopNames[item.index];
        if (name) {
          name.x = s.x;
          name.y = s.y;
        }
      });
      const ordered = stopNames.slice().sort(function (a, b) {
        const ac = a.index === state.stopIndex ? 0 : 1;
        const bc = b.index === state.stopIndex ? 0 : 1;
        return ac - bc;
      });
      ordered.forEach(function (item) {
        const force = item.index === state.stopIndex;
        const candidates = [[0, -18], [0, 20], [30, -8], [-30, -8], [0, -32], [22, 16], [-22, 16]];
        let placed = null;
        for (let i = 0; i < candidates.length; i++) {
          const x = item.x + candidates[i][0];
          const y = item.y + candidates[i][1];
          const w = Math.max(36, item.el.textContent.length * 12);
          const rect = { l: x - w / 2, t: y - 16, r: x + w / 2, b: y + 2 };
          if (rect.l < box.left || rect.r > box.right || rect.t < box.top || rect.b > box.bottom) {
            if (!force) continue;
          }
          if (occupied.some(function (o) { return overlaps(rect, o); })) {
            if (!force) continue;
          }
          placed = { x: x, y: y, rect: rect };
          break;
        }
        if (!placed && force) placed = { x: item.x, y: item.y - 18, rect: { l: item.x - 20, t: item.y - 30, r: item.x + 20, b: item.y } };
        if (!placed) {
          item.el.hidden = true;
          return;
        }
        item.el.hidden = false;
        item.el.classList.toggle('is-current', force);
        item.el.style.left = placed.x + 'px';
        item.el.style.top = placed.y + 'px';
        occupied.push(placed.rect);
      });
    }

    function ensureCar() {
      if (tourCar) return tourCar;
      tourCar = document.createElement('div');
      tourCar.className = 'tour-car';
      tourCar.innerHTML = CAR_SVG;
      overlay.appendChild(tourCar);
      return tourCar;
    }

    function rebuildOverlay() {
      clearOverlayBits();
      if (!state.selectedId) {
        visibleRoutes(routes, state).forEach(function (route) {
          const pts = pathCache[route.id] || [];
          const at = pts[route.labelAt] || pts[0];
          if (!at) return;
          const s = projectWorld(at.x, at.y, at.z);
          addBadge(route, s.x, s.y);
        });
      } else {
        const route = routeById(routes, state.selectedId);
        if (route) buildStops(route);
      }
    }

    function paintRouteStyles() {
      const shown = visibleRoutes(routes, state);
      routes.forEach(function (route) {
        const node = routeNodes[route.id];
        if (!node) return;
        const on = shown.indexOf(route) >= 0;
        const d = on ? pathD(route.id) : '';
        node.halo.setAttribute('d', d);
        node.line.setAttribute('d', d);
        node.hit.setAttribute('d', d);
        const fade = state.hoverId && state.hoverId !== route.id && !state.selectedId;
        const op = !on ? '0' : (fade ? '0.16' : '1');
        node.halo.setAttribute('opacity', op);
        node.line.setAttribute('opacity', op);
        node.hit.style.pointerEvents = (on && !state.selectedId) ? 'stroke' : 'none';
        node.line.setAttribute('filter', on ? 'drop-shadow(0 1px 1.5px rgba(27,61,54,.28))' : 'none');
      });
    }

    function layoutOverlay() {
      ensureRouteNodes();
      paintRouteStyles();
      const key = overlaySignature();
      if (key !== overlayKey) {
        overlayKey = key;
        rebuildOverlay();
      }
      if (!state.selectedId) placeBadges();
      else {
        const route = routeById(routes, state.selectedId);
        if (route) placeStops(route);
      }
      if (tourPose) {
        const pose = poseOnRoute(state.selectedId, tourPose.lng, tourPose.lat);
        const s = projectWorld(pose.x, pose.y + 0.04, pose.z);
        const car = ensureCar();
        car.style.left = s.x + 'px';
        car.style.top = s.y + 'px';
        car.style.transform = 'translate(-50%, -50%) rotate(' + (tourPose.heading || 0) + 'rad)';
      } else if (tourCar) {
        tourCar.remove();
        tourCar = null;
      }
    }

    function drawFallback() {
      if (!ctx2d) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      if (canvas2d.width !== Math.round(w * dpr) || canvas2d.height !== Math.round(h * dpr)) {
        canvas2d.width = Math.round(w * dpr);
        canvas2d.height = Math.round(h * dpr);
        canvas2d.style.width = w + 'px';
        canvas2d.style.height = h + 'px';
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);
      if (!hasModel()) return;
      const proj = fallbackProjector();
      const model = window.ATLAS_MODEL;
      if (shadowImg) {
        const a = proj.toScreen(-28.8, -20.9);
        const b = proj.toScreen(29.7, 22);
        ctx2d.globalAlpha = 0.5;
        ctx2d.drawImage(shadowImg, a.x + 4, a.y + 7, b.x - a.x, b.y - a.y);
        ctx2d.globalAlpha = 1;
      }
      (model.features || []).forEach(function (feat) {
        (feat.rims || []).forEach(function (rim) {
          if (!rim || rim.length < 3) return;
          ctx2d.beginPath();
          rim.forEach(function (p, idx) {
            const s = proj.toScreen(p[0], p[2]);
            if (idx === 0) ctx2d.moveTo(s.x + 2, s.y + 4);
            else ctx2d.lineTo(s.x + 2, s.y + 4);
          });
          ctx2d.closePath();
          ctx2d.fillStyle = '#3d4a3a66';
          ctx2d.fill();
          ctx2d.beginPath();
          rim.forEach(function (p, idx) {
            const s = proj.toScreen(p[0], p[2]);
            if (idx === 0) ctx2d.moveTo(s.x, s.y);
            else ctx2d.lineTo(s.x, s.y);
          });
          ctx2d.closePath();
          ctx2d.save();
          ctx2d.clip();
          if (textureImg) {
            const a = proj.toScreen(-28.8, -20.9);
            const b = proj.toScreen(29.7, 22);
            ctx2d.drawImage(textureImg, a.x, a.y, b.x - a.x, b.y - a.y);
          } else {
            ctx2d.fillStyle = '#7d9a78';
            ctx2d.fill();
          }
          ctx2d.restore();
          ctx2d.beginPath();
          rim.forEach(function (p, idx) {
            const s = proj.toScreen(p[0], p[2]);
            if (idx === 0) ctx2d.moveTo(s.x, s.y);
            else ctx2d.lineTo(s.x, s.y);
          });
          ctx2d.closePath();
          ctx2d.strokeStyle = '#f3ead6';
          ctx2d.lineWidth = 1;
          ctx2d.stroke();
        });
      });
    }

    function renderFrame() {
      if (mode === 'webgl') {
        if (!built) return;
        applyCamera();
        renderer.render(scene, camera);
      } else {
        drawFallback();
      }
      layoutOverlay();
    }

    function resize() {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      if (renderer && camera) {
        renderer.setSize(w, h, false);
        const aspect = w / h;
        const frustum = 48;
        camera.left = -frustum * aspect / 2;
        camera.right = frustum * aspect / 2;
        camera.top = frustum / 2;
        camera.bottom = -frustum / 2;
        camera.updateProjectionMatrix();
      }
      requestDraw();
    }

    function onViewportChange() {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      const changed = w !== lastViewW || h !== lastViewH;
      lastViewW = w;
      lastViewH = h;
      resize();
      if (changed && built && pathsReady) {
        overlayKey = '';
        clearTween();
        fitCurrent(false);
      }
    }

    function localPoint(event) {
      const r = el.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    }

    function pickRoute(sx, sy) {
      const shown = visibleRoutes(routes, state);
      let best = null;
      let bestD = 14;
      shown.forEach(function (route) {
        const pts = pathCache[route.id] || [];
        for (let i = 1; i < pts.length; i++) {
          const a = projectWorld(pts[i - 1].x, pts[i - 1].y, pts[i - 1].z);
          const b = projectWorld(pts[i].x, pts[i].y, pts[i].z);
          const d = distToSeg(sx, sy, a.x, a.y, b.x, b.y);
          if (d < bestD) { bestD = d; best = route.id; }
        }
      });
      return best;
    }

    function bindPointer(node) {
      node.addEventListener('pointerdown', function (event) {
        const first = pointers.size === 0;
        node.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, localPoint(event));
        if (first) {
          moved = false;
          clickOk = !(event.pointerType === 'mouse' && event.button !== 0);
          downClientX = event.clientX;
          downClientY = event.clientY;
          lastX = event.clientX;
          lastY = event.clientY;
        } else {
          clickOk = false;
          moved = true;
        }
        if (pointers.size >= 2) {
          clickOk = false;
          moved = true;
          const pts = Array.from(pointers.values());
          pinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      });
      node.addEventListener('pointermove', function (event) {
        if (!pointers.has(event.pointerId)) {
          const p = localPoint(event);
          const id = pickRoute(p.x, p.y);
          if (hooks.onHoverRoute) hooks.onHoverRoute(id);
          return;
        }
        pointers.set(event.pointerId, localPoint(event));
        if (Math.hypot(event.clientX - downClientX, event.clientY - downClientY) > CLICK_PX) {
          clickOk = false;
        }
        if (pointers.size === 2) {
          const pts = Array.from(pointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pinch > 0) userZoom = clamp(userZoom * (dist / pinch), 0.45, 8);
          pinch = dist;
          moved = true;
          clickOk = false;
          requestDraw();
          return;
        }
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (moved || Math.hypot(dx, dy) > CLICK_PX) {
          moved = true;
          clickOk = false;
          panByPixels(dx, dy);
          lastX = event.clientX;
          lastY = event.clientY;
          requestDraw();
        }
      });
      function endPointer(event) {
        if (!pointers.has(event.pointerId)) return;
        const p = localPoint(event);
        pointers.delete(event.pointerId);
        if (pointers.size < 2) pinch = 0;
        if (event.type === 'pointercancel') clickOk = false;
        if (event.pointerType === 'mouse' && event.type === 'pointerup' && event.button !== 0) clickOk = false;
        if (Math.hypot(event.clientX - downClientX, event.clientY - downClientY) > CLICK_PX) clickOk = false;
        if (clickOk && !moved && pointers.size === 0 && event.type !== 'pointercancel') {
          clickOk = false;
          if (state.selectedId) {
            if (hooks.onBackToList) hooks.onBackToList();
          } else {
            const id = pickRoute(p.x, p.y);
            if (id && hooks.onSelectRoute) hooks.onSelectRoute(id);
          }
        }
        if (pointers.size === 0) {
          clickOk = false;
          moved = false;
        }
        requestDraw();
      }
      node.addEventListener('pointerup', endPointer);
      node.addEventListener('pointercancel', endPointer);
      node.addEventListener('wheel', function (event) {
        event.preventDefault();
        if (pointers.size > 0) {
          clickOk = false;
          moved = true;
        }
        userZoom = clamp(userZoom * (event.deltaY < 0 ? 1.08 : 0.92), 0.45, 8);
        requestDraw();
      }, { passive: false });
    }

    const hitNode = mode === 'webgl' ? renderer.domElement : canvas2d;
    if (hitNode) bindPointer(hitNode);

    function loadFallbackImages() {
      if (!hasModel()) {
        cachePaths();
        wait.hidden = true;
        fitCurrent(false);
        return;
      }
      const model = window.ATLAS_MODEL;
      if (model.texture) {
        textureImg = new Image();
        textureImg.onload = requestDraw;
        textureImg.src = model.texture;
      }
      if (model.shadow) {
        shadowImg = new Image();
        shadowImg.onload = requestDraw;
        shadowImg.src = model.shadow;
      }
      cachePaths();
      wait.hidden = true;
      clearTween();
      fitCurrent(false);
    }

    function keepStopVisible() {
      if (!state.selectedId) return;
      const route = routeById(routes, state.selectedId);
      const pts = pathCache[state.selectedId] || [];
      const stop = route && route.stops && route.stops[state.stopIndex];
      const p = stop ? pts[stop.at] : null;
      if (!p) return;
      const s = projectWorld(p.x, p.y, p.z);
      const box = usableBox(el);
      const m = 36;
      let dx = 0;
      let dy = 0;
      if (s.x < box.left + m) dx = box.left + m - s.x;
      if (s.x > box.right - m) dx = box.right - m - s.x;
      if (s.y < box.top + m) dy = box.top + m - s.y;
      if (s.y > box.bottom - m) dy = box.bottom - m - s.y;
      if (dx || dy) panByPixels(dx, dy);
    }

    window.addEventListener('resize', onViewportChange);
    if (window.ResizeObserver) new ResizeObserver(onViewportChange).observe(el);

    if (mode === 'webgl') {
      if (hasModel()) buildScene();
    } else {
      loadFallbackImages();
    }
    lastViewW = Math.max(1, el.clientWidth);
    lastViewH = Math.max(1, el.clientHeight);
    resize();

    return {
      setState: function (next) {
        const prevSelected = state.selectedId;
        const prevFilter = state.filter;
        const prevBadges = state.badgesOn;
        if (next.filter != null) state.filter = next.filter;
        if (next.hoverId !== undefined) state.hoverId = next.hoverId;
        if (next.selectedId !== undefined) state.selectedId = next.selectedId;
        if (next.stopIndex != null) state.stopIndex = next.stopIndex;
        if (next.badgesOn != null) state.badgesOn = !!next.badgesOn;
        if (state.filter !== prevFilter || state.badgesOn !== prevBadges || state.selectedId !== prevSelected) {
          overlayKey = '';
        }
        if (state.selectedId !== prevSelected) {
          if (built && pathsReady) fitCurrent(true);
        } else if (next.stopIndex != null) {
          keepStopVisible();
        }
        requestDraw();
      },
      zoomBy: function (factor) {
        userZoom = clamp(userZoom * (factor || 1), 0.45, 8);
        requestDraw();
      },
      resetView: function () {
        fitCurrent(true);
      },
      setTourPose: function (pose) {
        tourPose = pose || null;
        requestDraw();
      },
      headingAt: function (routeId, lng, lat, lng2, lat2) {
        const a = poseOnRoute(routeId, lng, lat);
        const b = poseOnRoute(routeId, lng2, lat2);
        const sa = projectWorld(a.x, a.y, a.z);
        const sb = projectWorld(b.x, b.y, b.z);
        return Math.atan2(sb.y - sa.y, sb.x - sa.x);
      },
      resize: onViewportChange
    };
  }

  window.createDriveMap = function (el, routes, hooks) {
    const list = Array.isArray(routes) ? routes : [];
    const cb = hooks || {};
    if (!el) {
      return {
        setState: function () {},
        zoomBy: function () {},
        resetView: function () {},
        setTourPose: function () {},
        headingAt: function () { return 0; },
        resize: function () {}
      };
    }
    el.style.overflow = 'hidden';
    el.style.touchAction = 'none';
    el.replaceChildren();
    if (window.THREE && webglOK()) {
      try {
        return createEngine(el, list, cb, 'webgl');
      } catch (err) {
        el.replaceChildren();
      }
    }
    return createEngine(el, list, cb, 'canvas');
  };
})();
