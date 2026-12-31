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
  const PITCH0 = 58 * Math.PI / 180;
  const PITCH_SPOT = 38 * Math.PI / 180;
  const FILL = 0.92;
  const CLICK_PX = 7;
  const PIN_GAP = 22;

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

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

  function spotsOf(regions, name) {
    return regions && Array.isArray(regions[name]) ? regions[name] : null;
  }

  function webglOK() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (err) {
      return false;
    }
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
    const tools = document.querySelector('.tools');
    if (mast) {
      const m = mast.getBoundingClientRect();
      if (m.bottom > rect.top && m.top < rect.bottom) {
        top = Math.max(top, m.bottom - rect.top + 8);
      }
    }
    if (tools) {
      const t = tools.getBoundingClientRect();
      if (t.top < rect.bottom && t.bottom > rect.top) {
        bottom = Math.min(bottom, t.top - rect.top - 8);
      }
    }
    if (bottom - top < 80) {
      top = 8;
      bottom = h - 8;
    }
    if (right - left < 80) {
      left = 8;
      right = w - 8;
    }
    return {
      left: left,
      top: top,
      right: right,
      bottom: bottom,
      width: right - left,
      height: bottom - top,
      cx: (left + right) / 2,
      cy: (top + bottom) / 2,
      w: w,
      h: h
    };
  }

  function makeLandmark(kind, entry, level) {
    if (entry && typeof window.makeScenicModel === 'function') {
      try {
        const scenic = window.makeScenicModel(entry, level);
        if (scenic && scenic.isObject3D) return scenic;
        console.error('景区模型生成失败', entry && entry.id, level);
      } catch (err) {
        console.error('景区模型生成失败', err);
      }
      return null;
    }
    if (typeof window.makeAtlasLandmark !== 'function') return null;
    try {
      const group = window.makeAtlasLandmark(kind || 'hall');
      return group && group.isObject3D ? group : null;
    } catch (err) {
      return null;
    }
  }

  function rimSpan(rim) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    (rim || []).forEach(function (p) {
      if (!p) return;
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
      minZ = Math.min(minZ, p[2]);
      maxZ = Math.max(maxZ, p[2]);
    });
    return {
      w: isFinite(minX) ? maxX - minX : 0,
      d: isFinite(minZ) ? maxZ - minZ : 0
    };
  }

  function rimIsTiny(rim) {
    const span = rimSpan(rim);
    if (span.w < 0.18 && span.d < 0.18) return true;
    let south = true;
    (rim || []).forEach(function (p) {
      if (p && latFromZ(p[2]) >= 17.5) south = false;
    });
    return south && span.w < 0.55 && span.d < 0.55;
  }

  function overlaps(a, b) {
    return !(a.r < b.l || a.l > b.r || a.b < b.t || a.t > b.b);
  }

  function createFallback(el, regions, hooks) {
    document.querySelector('#toggle-rotate').hidden = true;
    const stage = document.createElement('div');
    stage.className = 'atlas-fallback';
    const canvas = document.createElement('canvas');
    const overlay = document.createElement('div');
    overlay.className = 'atlas-overlay';
    const wait = document.createElement('div');
    wait.className = 'atlas-wait';
    wait.textContent = '地图载入中';
    stage.appendChild(canvas);
    stage.appendChild(overlay);
    stage.appendChild(wait);
    el.appendChild(stage);

    const ctx = canvas.getContext('2d');
    let textureImg = null;
    let shadowImg = null;
    let labelsOn = true;
    let view = 'nation';
    let province = null;
    let spot = null;
    let userZoom = 1;
    let panX = 0;
    let panY = 0;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let pinch = 0;
    const pointers = new Map();
    let raf = 0;
    let dirty = true;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
      draw();
    }

    function nationBounds() {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      const features = (window.ATLAS_MODEL && window.ATLAS_MODEL.features) || [];
      features.forEach(function (feat) {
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
      return { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
    }

    function provinceBounds(name) {
      const feat = findFeature(name);
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      if (feat) {
        (feat.rims || []).forEach(function (rim) {
          (rim || []).forEach(function (p) {
            if (!p || latFromZ(p[2]) < 17.5) return;
            minX = Math.min(minX, p[0]);
            maxX = Math.max(maxX, p[0]);
            minZ = Math.min(minZ, p[2]);
            maxZ = Math.max(maxZ, p[2]);
          });
        });
      }
      if (!isFinite(minX)) return nationBounds();
      return { minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ };
    }

    function findFeature(name) {
      const features = (window.ATLAS_MODEL && window.ATLAS_MODEL.features) || [];
      for (let i = 0; i < features.length; i++) {
        if (features[i] && features[i].name === name) return features[i];
      }
      return null;
    }

    function currentBounds() {
      if (view === 'nation' || !province) return nationBounds();
      if (view === 'spot' && spot) {
        const xz = lngLatToXZ(spot.lng, spot.lat);
        const b = provinceBounds(province);
        const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ);
        const reach = Math.max(0.1, Math.min(span * 0.14, 1.55));
        return { minX: xz.x - reach, maxX: xz.x + reach, minZ: xz.z - reach, maxZ: xz.z + reach };
      }
      return provinceBounds(province);
    }

    function projector() {
      const box = usableBox(el);
      const b = currentBounds();
      const spanX = Math.max(0.4, b.maxX - b.minX);
      const spanZ = Math.max(0.4, b.maxZ - b.minZ);
      const scale = Math.min(box.width * FILL / spanX, box.height * FILL / spanZ) * userZoom;
      const cx = (b.minX + b.maxX) / 2;
      const cz = (b.minZ + b.maxZ) / 2;
      const lift = view === 'nation' ? box.height * 0.03 : 0;
      return {
        box: box,
        scale: scale,
        toScreen: function (x, z) {
          return {
            x: box.cx + (x - cx) * scale + panX,
            y: box.cy - lift + (z - cz) * scale + panY
          };
        },
        toWorld: function (sx, sy) {
          return {
            x: cx + (sx - box.cx - panX) / scale,
            z: cz + (sy - box.cy + lift - panY) / scale
          };
        }
      };
    }

    function pointInRim(x, z, rim) {
      let inside = false;
      for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) {
        const xi = rim[i][0], zi = rim[i][2];
        const xj = rim[j][0], zj = rim[j][2];
        const hit = ((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-9) + xi);
        if (hit) inside = !inside;
      }
      return inside;
    }

    function pickProvince(sx, sy) {
      const proj = projector();
      const world = proj.toWorld(sx, sy);
      const features = (window.ATLAS_MODEL && window.ATLAS_MODEL.features) || [];
      for (let i = features.length - 1; i >= 0; i--) {
        const feat = features[i];
        if (province && feat.name !== province) continue;
        const rims = feat.rims || [];
        for (let r = 0; r < rims.length; r++) {
          if (rims[r] && rims[r].length > 2 && pointInRim(world.x, world.z, rims[r])) return feat.name;
        }
      }
      return null;
    }

    function addMark(name, x, y, count) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atlas-mark';
      btn.style.left = x + 'px';
      btn.style.top = y + 'px';
      btn.setAttribute('aria-label', count != null ? name + ' ' + count : name);
      btn.innerHTML = '<i></i><span></span>';
      btn.querySelector('span').textContent = name;
      if (count != null) {
        const num = document.createElement('b');
        num.textContent = String(count);
        btn.appendChild(num);
      }
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (hooks.onRegion) hooks.onRegion(name);
      });
      overlay.appendChild(btn);
    }

    function addPin(item, x, y, hero) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atlas-pin' + (hero ? ' is-focus' : '');
      btn.style.left = x + 'px';
      btn.style.top = y + 'px';
      btn.setAttribute('aria-label', item.name || '景区');
      btn.title = item.name || '';
      btn.innerHTML = '<i class="head"></i>';
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (view === 'spot' && province && hooks.onRegion) hooks.onRegion(province);
        else if (hooks.onPlace) hooks.onPlace(item);
      });
      overlay.appendChild(btn);
      if (labelsOn) {
        const tag = document.createElement('button');
        tag.type = 'button';
        tag.className = 'atlas-spot-tag' + (hero ? ' is-hero' : '');
        tag.style.left = x + 'px';
        tag.style.top = y + 'px';
        tag.textContent = item.name || '';
        tag.title = item.name || '';
        tag.setAttribute('aria-label', item.name || '景区');
        tag.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (view === 'spot' && province && hooks.onRegion) hooks.onRegion(province);
          else if (hooks.onPlace) hooks.onPlace(item);
        });
        overlay.appendChild(tag);
      }
    }

    function draw() {
      if (!ctx) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      ctx.clearRect(0, 0, w, h);
      if (!hasModel()) {
        wait.hidden = false;
        overlay.replaceChildren();
        return;
      }
      wait.hidden = true;
      const proj = projector();
      const model = window.ATLAS_MODEL;
      if (shadowImg && view === 'nation') {
        const a = proj.toScreen(-28.8, -20.9);
        const b = proj.toScreen(29.7, 22);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(shadowImg, a.x, a.y, b.x - a.x, b.y - a.y);
        ctx.globalAlpha = 1;
      }
      const features = model.features || [];
      features.forEach(function (feat) {
        if (province && feat.name !== province) return;
        (feat.rims || []).forEach(function (rim) {
          if (!rim || rim.length < 3) return;
          ctx.beginPath();
          rim.forEach(function (p, idx) {
            const s = proj.toScreen(p[0], p[2]);
            if (idx === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
          });
          ctx.closePath();
          ctx.save();
          ctx.clip();
          if (textureImg) {
            const a = proj.toScreen(-28.8, -20.9);
            const b = proj.toScreen(29.7, 22);
            ctx.drawImage(textureImg, a.x, a.y, b.x - a.x, b.y - a.y);
          } else {
            ctx.fillStyle = '#7d9a78';
            ctx.fill();
          }
          ctx.restore();
          ctx.beginPath();
          rim.forEach(function (p, idx) {
            const s = proj.toScreen(p[0], p[2]);
            if (idx === 0) ctx.moveTo(s.x, s.y);
            else ctx.lineTo(s.x, s.y);
          });
          ctx.closePath();
          ctx.strokeStyle = feat.name === province ? '#c4a46a' : '#f3ead6';
          ctx.lineWidth = feat.name === province ? 1.8 : 1;
          ctx.stroke();
        });
      });

      overlay.replaceChildren();
      if (labelsOn && view === 'nation') {
        features.forEach(function (feat) {
          const list = spotsOf(regions, feat.name);
          const c = feat.center || [];
          const xz = lngLatToXZ(c[0] || 104, c[1] || 36);
          const s = proj.toScreen(xz.x, xz.z);
          if (list) addMark(feat.name, s.x, s.y, list.length);
        });
        const boxes = [];
        for (const mark of overlay.querySelectorAll('.atlas-mark')) {
          const r = mark.getBoundingClientRect();
          const rect = {l:r.left-2,t:r.top-2,r:r.right+2,b:r.bottom+2};
          if (boxes.some(b => overlaps(rect,b))) mark.hidden = true;
          else boxes.push(rect);
        }
      }
      if (view === 'province' && province) {
        const list = spotsOf(regions, province) || [];
        list.forEach(function (item) {
          const xz = lngLatToXZ(item.lng, item.lat);
          const s = proj.toScreen(xz.x, xz.z);
          addPin(item, s.x, s.y, false);
        });
      }
      if (view === 'spot' && spot) {
        const xz = lngLatToXZ(spot.lng, spot.lat);
        const s = proj.toScreen(xz.x, xz.z);
        addPin(spot, s.x, s.y, true);
      }
      dirty = false;
    }

    function requestDraw() {
      dirty = true;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        if (dirty) draw();
      });
    }

    function loadImages() {
      if (!hasModel()) return;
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
      requestDraw();
    }

    function localPoint(event) {
      const r = el.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    }

    canvas.addEventListener('pointerdown', function (event) {
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, localPoint(event));
      moved = false;
      lastX = event.clientX;
      lastY = event.clientY;
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, localPoint(event));
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch > 0) userZoom = clamp(userZoom * (dist / pinch), 0.45, 8);
        pinch = dist;
        moved = true;
        requestDraw();
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (Math.hypot(dx, dy) > CLICK_PX) moved = true;
      if (moved) {
        panX += dx;
        panY += dy;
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
      if (!moved && pointers.size === 0) {
        if (view === 'spot' && province) {
          if (hooks.onRegion) hooks.onRegion(province);
          return;
        }
        if (view === 'province' && province) {
          const list = spotsOf(regions, province) || [];
          const proj = projector();
          let best = null;
          let bestD = 16;
          list.forEach(function (item) {
            const xz = lngLatToXZ(item.lng, item.lat);
            const s = proj.toScreen(xz.x, xz.z);
            const d = Math.hypot(s.x - p.x, s.y - p.y);
            if (d < bestD) { bestD = d; best = item; }
          });
          if (best && hooks.onPlace) { hooks.onPlace(best); return; }
        }
        const name = pickProvince(p.x, p.y);
        if (name && hooks.onRegion) hooks.onRegion(name);
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', function (event) {
      event.preventDefault();
      userZoom = clamp(userZoom * (event.deltaY < 0 ? 1.08 : 0.92), 0.45, 8);
      requestDraw();
    }, { passive: false });

    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(el);
    if (hasModel()) loadImages();
    else wait.hidden = false;
    resize();

    return {
      focus: function (shortName, spotOrNull) {
        province = shortName || null;
        spot = spotOrNull || null;
        view = spot ? 'spot' : (province ? 'province' : 'nation');
        userZoom = 1;
        panX = 0;
        panY = 0;
        requestDraw();
      },
      zoomBy: function (factor) {
        userZoom = clamp(userZoom * (factor || 1), 0.45, 8);
        requestDraw();
      },
      resetView: function () {
        userZoom = 1;
        panX = 0;
        panY = 0;
        requestDraw();
      },
      setRotate: function () {},
      setLabels: function (on) {
        labelsOn = !!on;
        requestDraw();
      }
    };
  }

  function createWebGL(el, regions, hooks) {
    const THREE = window.THREE;
    const stage = document.createElement('div');
    stage.className = 'atlas-stage';
    const overlay = document.createElement('div');
    overlay.className = 'atlas-overlay';
    const wait = document.createElement('div');
    wait.className = 'atlas-wait';
    wait.textContent = '地图载入中';
    el.appendChild(stage);
    el.appendChild(overlay);
    el.appendChild(wait);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      stage.remove();
      overlay.remove();
      wait.remove();
      return createFallback(el, regions, hooks);
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const heroScene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -240, 420);
    const hemi = new THREE.HemisphereLight(0xf4efe4, 0x6a7d72, 0.92);
    const sun = new THREE.DirectionalLight(0xfff6e8, 0.78);
    sun.position.set(-22, 30, -16);
    scene.add(hemi);
    scene.add(sun);

    const mapRoot = new THREE.Group();
    const landmarkRoot = new THREE.Group();
    scene.add(mapRoot);
    scene.add(landmarkRoot);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pickMeshes = [];
    const provinces = {};
    const nationMarks = [];
    const spotPins = [];
    const nationLandmarks = [];
    let provinceLandmarks = [];
    let heroModel = null;
    let heroWorldScale = 1;
    let shadowPlane = null;

    let topTexture = null;
    let built = false;
    let building = false;
    let labelsOn = true;
    let rotateOn = false;
    let view = 'nation';
    let province = null;
    let spot = null;
    let heightScale = 1;
    let userZoom = 1;
    let baseZoom = 1;
    let azimuth = 0;
    let pitch = PITCH0;
    const target = new THREE.Vector3(0.45, 0.35, 0.55);
    let tween = null;
    let running = false;
    let needsDraw = true;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let pinch = 0;
    const pointers = new Map();
    let nationSpan = 40;

    function requestDraw() {
      needsDraw = true;
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    function defaultPitch() {
      return view === 'spot' ? PITCH_SPOT : PITCH0;
    }

    function resizeRenderer() {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      const aspect = w / h;
      const frustum = 48;
      camera.left = -frustum * aspect / 2;
      camera.right = frustum * aspect / 2;
      camera.top = frustum / 2;
      camera.bottom = -frustum / 2;
      camera.updateProjectionMatrix();
      const keepZoom = userZoom;
      fitCamera(false);
      userZoom = keepZoom;
      applyCamera();
      if (view === 'spot') {
        fitHeroScale(true);
        alignHeroInView();
      }
      requestDraw();
    }

    function applyCamera() {
      const dist = 110;
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      camera.position.set(
        target.x + dist * cp * Math.sin(azimuth),
        target.y + dist * sp,
        target.z + dist * cp * Math.cos(azimuth)
      );
      camera.up.set(0, 1, 0);
      camera.lookAt(target);
      camera.zoom = baseZoom * userZoom;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }

    function wallBottomY(rim, topY) {
      return rimIsTiny(rim) ? topY - 0.03 : WALL_BOTTOM;
    }

    function collectBoundPoints(feature, skipSouth) {
      const pts = [];
      const rims = (feature && feature.rims) || [];
      rims.forEach(function (rim) {
        const tiny = rimIsTiny(rim);
        (rim || []).forEach(function (p) {
          if (!p) return;
          if (skipSouth && latFromZ(p[2]) < 17.5) return;
          const topY = (p[1] || 0) * heightScale;
          const botY = (tiny ? (p[1] || 0) - 0.03 : WALL_BOTTOM) * heightScale;
          pts.push(new THREE.Vector3(p[0], topY, p[2]));
          pts.push(new THREE.Vector3(p[0], botY, p[2]));
        });
      });
      if (!pts.length && feature && feature.center) {
        const xz = lngLatToXZ(feature.center[0], feature.center[1]);
        pts.push(new THREE.Vector3(xz.x, (feature.center[2] || 0) * heightScale, xz.z));
      }
      return pts;
    }

    function nationPoints() {
      const pts = [];
      Object.keys(provinces).forEach(function (name) {
        collectBoundPoints(provinces[name].feature, true).forEach(function (p) { pts.push(p); });
      });
      return pts;
    }

    function projectToScreen(vec) {
      const v = vec.clone().project(camera);
      const w = el.clientWidth;
      const h = el.clientHeight;
      return {
        x: (v.x * 0.5 + 0.5) * w,
        y: (-v.y * 0.5 + 0.5) * h,
        z: v.z
      };
    }

    function screenBounds(points) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      points.forEach(function (p) {
        const s = projectToScreen(p);
        minX = Math.min(minX, s.x);
        maxX = Math.max(maxX, s.x);
        minY = Math.min(minY, s.y);
        maxY = Math.max(maxY, s.y);
      });
      return {
        minX: minX, maxX: maxX, minY: minY, maxY: maxY,
        w: Math.max(1, maxX - minX),
        h: Math.max(1, maxY - minY),
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2
      };
    }

    function panByPixels(dxPx, dyPx) {
      const box = usableBox(el);
      const worldW = (camera.right - camera.left) / camera.zoom;
      const worldH = (camera.top - camera.bottom) / camera.zoom;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      const pan = new THREE.Vector3()
        .addScaledVector(right, -dxPx * worldW / box.w)
        .addScaledVector(up, dyPx * worldH / box.h);
      camera.position.add(pan);
      target.add(pan);
      camera.lookAt(target);
      camera.updateMatrixWorld();
    }

    function fitPoints(points, liftPx) {
      if (!points.length) return;
      const box3 = new THREE.Box3();
      points.forEach(function (p) { box3.expandByPoint(p); });
      target.copy(box3.getCenter(new THREE.Vector3()));
      userZoom = 1;
      applyCamera();
      const box = usableBox(el);
      for (let i = 0; i < 3; i++) {
        applyCamera();
        const sb = screenBounds(points);
        const zoomFactor = Math.min((box.width * FILL) / sb.w, (box.height * FILL) / sb.h);
        baseZoom *= zoomFactor;
        applyCamera();
        const sb2 = screenBounds(points);
        panByPixels(box.cx - sb2.cx, box.cy - (liftPx || 0) - sb2.cy);
      }
      requestDraw();
    }

    function fitSpotCamera() {
      const span = province ? provinceSpan(province) : 8;
      heightScale = clamp(span * 0.025, 0.08, 0.57);
      mapRoot.scale.set(1, heightScale, 1);
      const groundY = sampleHeight(spot.lng, spot.lat, spot.y) * heightScale + 0.18 * heightScale;
      const xz = lngLatToXZ(spot.lng, spot.lat);
      const ground = new THREE.Vector3(xz.x, groundY, xz.z);
      pitch = PITCH_SPOT;
      userZoom = 1;
      const box = usableBox(el);
      const reach = Math.max(0.1, Math.min(span * 0.165, 1.55));
      baseZoom = Math.min(
        (camera.right - camera.left) * (box.width / box.w) / (reach * 2.35),
        (camera.top - camera.bottom) * (box.height / box.h) / (reach * 2)
      );
      target.copy(ground);
      // Fit against the destination height, including when the transition
      // begins high above the map in the national view.
      syncLandmarkHeights();
      applyCamera();
      fitHeroScale(true);
      alignHeroInView();
      requestDraw();
    }

    function heroChassisRing() {
      const pts = [];
      const v = new THREE.Vector3();
      heroModel.updateMatrixWorld(true);
      for (let i = 0; i < 32; i++) {
        const t = i / 32 * Math.PI * 2;
        v.set(Math.cos(t) * 1.005, -0.135, Math.sin(t) * 0.814);
        v.applyMatrix4(heroModel.matrixWorld);
        pts.push(v.clone());
      }
      return pts;
    }

    function heroScreenExtents(box) {
      // The camera is orthographic. Project directly into screen space once,
      // without allocating a Vector3 or measuring layout for every vertex.
      heroModel.updateMatrixWorld(true);
      const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const m = new THREE.Matrix4();
      let lo = Infinity, hi = -Infinity, left = Infinity, right = -Infinity;
      heroModel.traverse(function (obj) {
        if (!obj.isMesh || !obj.geometry) return;
        if (obj.geometry.userData && obj.geometry.userData.shared) return;
        const pos = obj.geometry.getAttribute('position');
        if (!pos) return;
        const a = m.multiplyMatrices(vp, obj.matrixWorld).elements;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const sx = a[0]*x + a[4]*y + a[8]*z + a[12];
          const sy = a[1]*x + a[5]*y + a[9]*z + a[13];
          left = Math.min(left, sx);
          right = Math.max(right, sx);
          lo = Math.min(lo, sy);
          hi = Math.max(hi, sy);
        }
      });
      return {cx: (2 + left + right) * box.w / 4,
        top: (1 - hi) * box.h / 2, bottom: (1 - lo) * box.h / 2};
    }

    function heroChassisMaxY() {
      const ring = heroChassisRing();
      let maxY = -Infinity;
      let sumX = 0;
      for (let i = 0; i < ring.length; i++) {
        const s = projectToScreen(ring[i]);
        if (s.y > maxY) maxY = s.y;
        sumX += s.x;
      }
      return { maxY: maxY, cx: sumX / ring.length };
    }

    function alignHeroInView() {
      if (!heroModel || view !== 'spot') return;
      const box = usableBox(el);
      const captionSpace = box.width < 580 ? 53 : 55;
      let sb = heroScreenExtents(box);
      if (!Number.isFinite(sb.cx)) return;
      const height = sb.bottom - sb.top;
      if (userZoom === 1 && height > box.height - captionSpace - 18) {
        heroWorldScale *= Math.max(0.2, (box.height - captionSpace - 18) / height);
        heroModel.scale.setScalar(heroWorldScale);
        sb = heroScreenExtents(box);
      }
      const bottom = Math.max(sb.bottom, heroChassisMaxY().maxY) + captionSpace;
      panByPixels(box.cx - sb.cx, box.cy - (sb.top + bottom) / 2);
      applyCamera();
    }

    function fitCamera() {
      if (!built) return;
      if (view === 'nation') {
        heightScale = 1;
        mapRoot.scale.set(1, 1, 1);
        fitPoints(nationPoints(), usableBox(el).height * 0.035);
      } else if (view === 'province' && province && provinces[province]) {
        const span = provinceSpan(province);
        heightScale = clamp(span * 0.025, 0.08, 0.57);
        mapRoot.scale.set(1, heightScale, 1);
        const pts = collectBoundPoints(provinces[province].feature, true).map(function (p) {
          return new THREE.Vector3(p.x, p.y + 0.18 * heightScale, p.z);
        });
        fitPoints(pts, 0);
      } else if (view === 'spot' && spot) {
        fitSpotCamera();
      }
    }

    function provinceSpan(name) {
      const feat = provinces[name] && provinces[name].feature;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      ((feat && feat.rims) || []).forEach(function (rim) {
        (rim || []).forEach(function (p) {
          if (!p || latFromZ(p[2]) < 17.5) return;
          minX = Math.min(minX, p[0]);
          maxX = Math.max(maxX, p[0]);
          minZ = Math.min(minZ, p[2]);
          maxZ = Math.max(maxZ, p[2]);
        });
      });
      if (!isFinite(minX)) return 6;
      return Math.max(maxX - minX, maxZ - minZ);
    }

    function sampleHeight(lng, lat, given) {
      if (typeof given === 'number' && isFinite(given)) return given;
      const xz = lngLatToXZ(lng, lat);
      const origin = new THREE.Vector3(xz.x, 12, xz.z);
      raycaster.set(origin, new THREE.Vector3(0, -1, 0));
      const hits = raycaster.intersectObjects(pickMeshes, false);
      if (hits.length) {
        const name = hits[0].object.userData.province;
        const lift = provinces[name] ? provinces[name].group.position.y : 0;
        return hits[0].point.y / (heightScale || 1) - lift;
      }
      return 0.2;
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
          const aBot = wallBottomY(rim, a[1]);
          const bBot = wallBottomY(rim, b[1]);
          for (let s = 0; s < bands.length - 1; s++) {
            const t0 = bands[s];
            const t1 = bands[s + 1];
            const ay0 = a[1] + (aBot - a[1]) * t0;
            const ay1 = a[1] + (aBot - a[1]) * t1;
            const by0 = b[1] + (bBot - b[1]) * t0;
            const by1 = b[1] + (bBot - b[1]) * t1;
            pushVert(a[0], ay0, a[2], t0);
            pushVert(b[0], by0, b[2], t0);
            pushVert(b[0], by1, b[2], t1);
            pushVert(a[0], ay0, a[2], t0);
            pushVert(b[0], by1, b[2], t1);
            pushVert(a[0], ay1, a[2], t1);
          }
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      return geo;
    }

    function makeRimLines(rims, color) {
      const group = new THREE.Group();
      (rims || []).forEach(function (rim) {
        if (!rim || rim.length < 2) return;
        const pts = rim.map(function (p) {
          return new THREE.Vector3(p[0], p[1] + 0.018, p[2]);
        });
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.LineLoop(geo, new THREE.LineBasicMaterial({
          color: color,
          transparent: true,
          opacity: 0.92,
          depthTest: true
        }));
        group.add(line);
      });
      return group;
    }

    function makeGoldRibbon(rims) {
      const positions = [];
      (rims || []).forEach(function (rim) {
        if (!rim || rim.length < 2) return;
        const last = rim.length - 1;
        const closed = rim[0][0] === rim[last][0] && rim[0][2] === rim[last][2];
        const count = closed ? last : rim.length;
        for (let i = 0; i < count; i++) {
          const a = rim[i];
          const b = rim[(i + 1) % rim.length];
          const dx = b[0] - a[0];
          const dz = b[2] - a[2];
          const len = Math.hypot(dx, dz) || 1;
          const ox = -dz / len * 0.028;
          const oz = dx / len * 0.028;
          const ay = a[1] + 0.02;
          const by = b[1] + 0.02;
          positions.push(
            a[0] - ox, ay, a[2] - oz,
            a[0] + ox, ay, a[2] + oz,
            b[0] + ox, by, b[2] + oz,
            a[0] - ox, ay, a[2] - oz,
            b[0] + ox, by, b[2] + oz,
            b[0] - ox, by, b[2] - oz
          );
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        color: 0xe6d3a0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      }));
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

    function buildScene() {
      if (built || building || !hasModel()) return;
      building = true;
      const model = window.ATLAS_MODEL;
      loadTexture(model.texture, function (tex) {
        topTexture = tex;
        finishBuild(model);
      });
    }

    function finishBuild(model) {
      if (built) return;
      if (model.shadow) {
        loadTexture(model.shadow, function (shadowTex) {
          if (!shadowTex) return;
          shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(58.5, 42.9),
            new THREE.MeshBasicMaterial({
              map: shadowTex,
              transparent: true,
              depthWrite: false,
              side: THREE.DoubleSide
            })
          );
          shadowPlane.rotation.x = -Math.PI / 2;
          shadowPlane.position.set(0.45, -1.6, 0.55);
          shadowPlane.renderOrder = -2;
          shadowPlane.visible = view === 'nation';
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
        group.name = feat.name;
        const topMat = new THREE.MeshBasicMaterial({
          map: topTexture,
          color: topTexture ? 0xffffff : 0x7d9a78,
          side: THREE.DoubleSide
        });
        const top = new THREE.Mesh(makeTopGeometry(vertices, indices), topMat);
        top.userData.province = feat.name;
        const wall = new THREE.Mesh(makeWalls(feat.rims), new THREE.MeshLambertMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1
        }));
        const lines = makeRimLines(feat.rims, 0xf4efe2);
        const ribbon = makeGoldRibbon(feat.rims);
        group.add(top);
        group.add(wall);
        group.add(lines);
        group.add(ribbon);
        mapRoot.add(group);
        pickMeshes.push(top);
        provinces[feat.name] = {
          feature: feat,
          group: group,
          top: top,
          topMat: topMat,
          wall: wall,
          lines: lines,
          ribbon: ribbon
        };
      });

      const npts = nationPoints();
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      npts.forEach(function (p) {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.z);
        maxZ = Math.max(maxZ, p.z);
      });
      nationSpan = isFinite(minX) ? Math.max(maxX - minX, maxZ - minZ) : 40;

      placeNationLandmarks(model.landmarks || []);
      built = true;
      wait.hidden = true;
      applyLayer();
      resizeRenderer();
    }

    function findSpotById(id) {
      if (!id) return null;
      const names = Object.keys(regions || {});
      for (let i = 0; i < names.length; i++) {
        const list = spotsOf(regions, names[i]);
        if (!list) continue;
        for (let j = 0; j < list.length; j++) {
          if (list[j] && list[j].id === id) return list[j];
        }
      }
      return null;
    }

    function placeNationLandmarks(list) {
      nationLandmarks.forEach(function (item) {
        landmarkRoot.remove(item.group);
      });
      nationLandmarks.length = 0;
      (list || []).forEach(function (item) {
        if (!item) return;
        const entry = findSpotById(item.id);
        const group = entry ? makeLandmark(item.kind, entry, 'pin') : makeLandmark(item.kind);
        if (!group) return;
        const xz = lngLatToXZ(item.lng, item.lat);
        const y = typeof item.y === 'number' ? item.y : sampleHeight(item.lng, item.lat);
        group.position.set(xz.x, y, xz.z);
        group.scale.setScalar(item.scale || 1);
        group.userData.region = item.region;
        landmarkRoot.add(group);
        nationLandmarks.push({ group: group, region: item.region, y: y, scale: item.scale || 1 });
      });
    }

    function detachLandmark(group) {
      if (!group) return;
      landmarkRoot.remove(group);
      heroScene.remove(group);
    }

    function clearProvinceLandmarks() {
      provinceLandmarks.forEach(function (item) {
        detachLandmark(item.group);
      });
      provinceLandmarks = [];
      if (heroModel) {
        detachLandmark(heroModel);
        heroModel = null;
      }
    }

    function groundY(lng, lat, given) {
      const lift = view !== 'nation' ? 0.18 * heightScale : 0;
      return sampleHeight(lng, lat, given) * heightScale + lift;
    }

    function applyLayer() {
      Object.keys(provinces).forEach(function (name) {
        const item = provinces[name];
        const selected = !province || name === province;
        item.group.visible = selected;
        item.group.position.y = province && name === province ? 0.18 : 0;
        item.topMat.transparent = false;
        item.topMat.opacity = 1;
        item.topMat.depthWrite = true;
        item.wall.material.transparent = false;
        item.wall.material.opacity = 1;
        item.ribbon.visible = view === 'nation';
        item.lines.children.forEach(function (line) {
          line.material.color.set(province && name === province ? 0xd4b06a : 0xf4efe2);
          line.material.opacity = 0.92;
          line.material.transparent = true;
        });
      });
      if (shadowPlane) shadowPlane.visible = view === 'nation';

      nationLandmarks.forEach(function (item) {
        item.group.visible = view === 'nation';
        item.group.position.y = item.y * heightScale;
        item.group.scale.setScalar(item.scale);
      });

      clearProvinceLandmarks();
      if (view !== 'nation' && province) {
        const list = spotsOf(regions, province) || [];
        list.forEach(function (entry) {
          const focused = spot && spot.id === entry.id;
          if (view === 'spot' && !focused) return;
          const group = makeLandmark(entry.kind || 'hall', entry, view === 'spot' ? 'hero' : 'pin');
          if (!group) return;
          const xz = lngLatToXZ(entry.lng, entry.lat);
          const y = groundY(entry.lng, entry.lat, entry.y);
          group.position.set(xz.x, y + (view === 'spot' ? 0.08 * heightScale : 0), xz.z);
          group.visible = true;
          group.scale.setScalar(view === 'spot' ? heroWorldScale : 0.2);
          if (view === 'spot' && focused) heroScene.add(group);
          else landmarkRoot.add(group);
          provinceLandmarks.push({ group: group, spot: entry, baseY: sampleHeight(entry.lng, entry.lat, entry.y) });
          if (focused) heroModel = group;
        });
      }
      rebuildOverlay();
      requestDraw();
    }

    function syncLandmarkHeights() {
      const lift = view !== 'nation' ? 0.18 * heightScale : 0;
      nationLandmarks.forEach(function (item) {
        item.group.position.y = item.y * heightScale;
      });
      provinceLandmarks.forEach(function (item) {
        const extra = view === 'spot' && heroModel === item.group ? 0.08 * heightScale : 0;
        item.group.position.y = item.baseY * heightScale + lift + extra;
      });
    }

    function rebuildOverlay() {
      overlay.replaceChildren();
      nationMarks.length = 0;
      spotPins.length = 0;
      if (!built) return;

      if (view === 'nation') {
        Object.keys(provinces).forEach(function (name) {
          const feat = provinces[name].feature;
          const list = spotsOf(regions, name);
          const btn = document.createElement('button');
          const leader = document.createElement('i');
          leader.className = 'atlas-leader region-leader';
          leader.hidden = true;
          overlay.appendChild(leader);
          btn.type = 'button';
          btn.className = 'atlas-mark';
          btn.title = list ? name + ' · ' + list.length + ' 处景区' : name;
          btn.setAttribute('aria-label', list ? name + ' ' + list.length : name);
          btn.innerHTML = '<i></i><span></span>';
          btn.querySelector('span').textContent = name;
          if (list) {
            const num = document.createElement('b');
            num.textContent = String(list.length);
            btn.appendChild(num);
          }
          btn.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (hooks.onRegion) hooks.onRegion(name);
          });
          overlay.appendChild(btn);
          nationMarks.push({
            el: btn,
            leader,
            name: name,
            center: feat.center || [104, 36, 0.2],
            count: list ? list.length : 0,
            hasList: !!list
          });
        });
      }

      if (view === 'province' && province) {
        const list = spotsOf(regions, province) || [];
        list.forEach(function (entry) {
          const pin = document.createElement('button');
          pin.type = 'button';
          pin.className = 'atlas-pin';
          pin.setAttribute('aria-label', entry.name || '景区');
          pin.title = entry.name || '';
          pin.innerHTML = '<i class="head"></i>';
          pin.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (hooks.onPlace) hooks.onPlace(entry);
          });
          overlay.appendChild(pin);

          const tag = document.createElement('button');
          tag.type = 'button';
          tag.className = 'atlas-spot-tag';
          tag.textContent = entry.name || '';
          tag.title = entry.name || '';
          tag.setAttribute('aria-label', entry.name || '景区');
          tag.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (hooks.onPlace) hooks.onPlace(entry);
          });
          overlay.appendChild(tag);

          const leader = document.createElement('i');
          leader.className = 'atlas-leader';
          overlay.appendChild(leader);
          spotPins.push({ pin: pin, tag: tag, leader: leader, spot: entry, focused: false });
        });
      }

      if (view === 'spot' && spot) {
        const tag = document.createElement('button');
        tag.type = 'button';
        tag.className = 'atlas-spot-tag is-hero';
        tag.textContent = spot.name || '';
        tag.title = spot.name || '';
        tag.style.boxShadow = '0 8px 18px rgba(20,43,35,0.16), 0 1px 0 rgba(255,255,255,0.72) inset, 0 -3px 6px rgba(90,70,40,0.14) inset';
        tag.setAttribute('aria-label', spot.name || '景区');
        tag.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (province && hooks.onRegion) hooks.onRegion(province);
        });
        overlay.appendChild(tag);
        spotPins.push({ pin: null, tag: tag, leader: null, spot: spot, focused: true });
      }
      layoutOverlay();
    }

    function labelTries(name) {
      const base = [
        [0, 0], [0, -16], [0, 16], [18, 0], [-18, 0],
        [16, -14], [-16, -14], [16, 14], [-16, 14],
        [0, -28], [0, 28], [30, 0], [-30, 0],
        [24, -20], [-24, -20], [24, 20], [-24, 20],
        [0, -40], [36, -12], [-36, 12], [20, -32], [-20, 32]
      ];
      if (name === '香港') return [[55,28],[50,8],[12,47],[-20,50]];
      if (name === '澳门') return [[-12,24],[-44,16],[-28,38]];
      if (name === '福建') return [[25,-22],[36,-16],[50,-22],[42,-28],[56,-10]].concat(base);
      if (name === '江苏') return [[26,-14],[27,-22],[46,-15],[43,0]].concat(base);
      if (name === '安徽') return [[-10,0],[-5,3],[-12,-4],[11,-16]].concat(base);
      if (name === '北京') {
        return [[0, -18], [0, -32], [-22, -18], [22, -18], [0, 16]].concat(base).concat([
          [42, -24], [-42, -24], [42, 24], [-42, 24],
          [0, -52], [48, 0], [-48, 0], [28, -44], [-28, 44]
        ]);
      }
      if (name === '天津' || name === '河北' || name === '上海' || name === '江苏') {
        return base.concat([
          [42, -24], [-42, -24], [42, 24], [-42, 24],
          [0, -52], [48, 0], [-48, 0], [28, -44], [-28, 44]
        ]);
      }
      if (name === '浙江') return [[18, 14], [24, -16], [-20, 18], [0, 22]].concat(base);
      if (name === '湖北') return [[-18, 16], [20, 14], [0, 22], [-24, -12]].concat(base);
      if (name === '云南') return [[-20, 18], [18, 16], [0, 24], [-26, -10]].concat(base);
      return base;
    }

    function layoutOverlay() {
      if (!built) return;
      applyCamera();
      const box = usableBox(el);
      const placed = [];

      if (view === 'nation' && labelsOn) {
        const dense = box.width < 580 && userZoom < 1.5;
        nationLandmarks.forEach(function (item) {
          if (!item.group.visible) return;
          const s = projectToScreen(item.group.position);
          const r = clamp(box.width/68, 4, 17);
          placed.push({ l:s.x-r, r:s.x+r, t:s.y-1.35*r, b:s.y+.53*r });
        });
        const ranked = nationMarks.slice().sort(function (a, b) {
          return b.count - a.count || a.name.localeCompare(b.name, 'zh');
        });
        // Distant labels on small screens should never obscure a neighbouring province.
        let labels = 0;
        const limit = dense ? Math.max(4, Math.floor(box.width / 47)) : Infinity;
        if (dense) {
          const anchors = ['新疆','西藏','四川','黑龙江','江苏','广东','北京','内蒙古','湖北','陕西'];
          const priority = m => anchors.includes(m.name) ? anchors.indexOf(m.name) : 99;
          ranked.sort((a,b) => priority(a)-priority(b));
        }
        ranked.forEach(function (mark) {
          const c = mark.center;
          const xz = lngLatToXZ(c[0], c[1]);
          const y = ((c[2] || 0.2) * heightScale) + 0.08;
          const scr = projectToScreen(new THREE.Vector3(xz.x, y, xz.z));
          mark.el.hidden = scr.z < -1 || scr.z > 1;
          mark.el.classList.remove('is-dot');
          const w = dense ? 32 + mark.name.length*11 : Math.max(46, 25 + mark.name.length * 12 + (mark.hasList ? 17 : 0));
          const h = 22;
          const tries = dense ? [[0,0],[0,12],[0,-12],[-10,0],[10,0],[12,-12],[9,-15],[0,-23],[0,23],[-24,8],[-15,18]] : labelTries(mark.name);
          let placedOk = false;
          mark.leader.hidden = true;
          for (let i = 0; i < tries.length && labels < limit; i++) {
            const nx = scr.x + tries[i][0];
            const ny = scr.y + tries[i][1];
            const cand = { l: nx - w / 2, r: nx + w / 2, t: ny - h / 2, b: ny + h / 2 };
            if (cand.l < 4 || cand.r > box.w - 4 || cand.t < box.top - 4 || cand.b > box.bottom + 4) continue;
            if (placed.some(function (p) { return overlaps(cand, p); })) continue;
            mark.el.style.left = nx + 'px';
            mark.el.style.top = ny + 'px';
            const dx = nx-scr.x, dy = ny-scr.y;
            if (Math.abs(dy)>19 || Math.abs(dx)>36) {
              Object.assign(mark.leader.style, {
                left:scr.x+'px', top:scr.y+'px', width:Math.hypot(dx,dy)+'px',
                transform:'rotate('+Math.atan2(dy,dx)+'rad)'
              });
              mark.leader.hidden = false;
            }
            placed.push(cand);
            labels++;
            placedOk = true;
            break;
          }
          if (!placedOk) {
            const dot = { l: scr.x - 6, r: scr.x + 6, t: scr.y - 6, b: scr.y + 6 };
            mark.el.hidden = !mark.hasList || placed.slice(nationLandmarks.length).some(r => overlaps(dot,r));
            mark.el.classList.add('is-dot');
            mark.el.style.left = scr.x + 'px';
            mark.el.style.top = scr.y + 'px';
            if (!mark.el.hidden) placed.push(dot);
          }
          if (!labelsOn) mark.el.hidden = true;
        });
      } else {
        nationMarks.forEach(function (mark) { mark.el.hidden = true; });
      }

      if (view === 'province') {
        const origins = [];
        spotPins.forEach(function (item) {
          const y = groundY(item.spot.lng, item.spot.lat, item.spot.y);
          const xz = lngLatToXZ(item.spot.lng, item.spot.lat);
          item.origin = projectToScreen(new THREE.Vector3(xz.x, y, xz.z));
          origins.push(item);
        });
        const placedPins = [];
        origins.forEach(function (item) {
          const off = item.origin.z < -1 || item.origin.z > 1;
          let px = item.origin.x;
          let py = item.origin.y;
          const rings = [0, 23, 33, 44, 52, 66];
          let found = false;
          for (let r = 0; r < rings.length && !found; r++) {
            const rad = rings[r];
            const steps = rad === 0 ? 1 : 8;
            for (let s = 0; s < steps; s++) {
              const ang = (Math.PI * 2 * s) / steps - Math.PI / 2;
              const nx = item.origin.x + Math.cos(ang) * rad;
              const ny = item.origin.y + Math.sin(ang) * rad;
              if (nx<11 || nx>box.w-11 || ny<box.top+17 || ny>box.bottom-4) continue;
              const clear = placedPins.every(function (p) {
                return Math.hypot(p.x - nx, p.y - ny) >= PIN_GAP;
              });
              if (!clear) continue;
              px = nx;
              py = ny;
              found = true;
              break;
            }
          }
          item.scr = { x: px, y: py, z: item.origin.z };
          placedPins.push({ x: px, y: py });
          item.pin.hidden = off;
          item.pin.style.left = px + 'px';
          item.pin.style.top = py + 'px';
          const shifted = Math.hypot(px - item.origin.x, py - item.origin.y) > 3;
          if (item.leader) {
            if (shifted && !off) {
              const dx = px - item.origin.x;
              const dy = py - item.origin.y;
              item.leader.hidden = false;
              item.leader.style.left = item.origin.x + 'px';
              item.leader.style.top = item.origin.y + 'px';
              item.leader.style.width = Math.hypot(dx, dy) + 'px';
              item.leader.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
            } else {
              item.leader.hidden = true;
            }
          }
        });

        const pinRects = placedPins.map(function (p) {
          return { l: p.x - 10, r: p.x + 10, t: p.y - 18, b: p.y + 4 };
        });
        const tagRects = [];
        spotPins.forEach(function (item, index) {
          if (!labelsOn) {
            item.tag.hidden = true;
            return;
          }
          const name = item.spot.name || '';
          const tw = Math.min(154, Math.max(36, name.length * 12 + 16));
          const th = 21;
          const candidates = [
            [item.scr.x, item.scr.y + 16],
            [item.scr.x, item.scr.y + 28],
            [item.scr.x - 18, item.scr.y + 16],
            [item.scr.x + 18, item.scr.y + 16]
          ];
          let shown = false;
          for (let i = 0; i < candidates.length; i++) {
            const nx = candidates[i][0];
            const ny = candidates[i][1] - 4;
            const rect = { l: nx - tw / 2, r: nx + tw / 2, t: ny, b: ny + th };
            const hitPin = pinRects.some(function (p, pi) {
              return pi !== index && overlaps(rect, p);
            });
            const hitTag = tagRects.some(function (p) { return overlaps(rect, p); });
            if (hitPin || hitTag) continue;
            if (rect.l < 4 || rect.r > box.w - 4 || rect.b > box.bottom + 8) continue;
            item.tag.hidden = false;
            item.tag.style.left = nx + 'px';
            item.tag.style.top = ny + 'px';
            tagRects.push(rect);
            shown = true;
            break;
          }
          if (!shown) item.tag.hidden = true;
        });
      }

      if (view === 'spot' && spotPins[0]) {
        const item = spotPins[0];
        let tagX;
        let tagTop;
        if (heroModel) {
          const chassis = heroChassisMaxY();
          tagX = chassis.cx;
          tagTop = chassis.maxY + 23;
        } else {
          const y = groundY(spot.lng, spot.lat, spot.y);
          const xz = lngLatToXZ(spot.lng, spot.lat);
          const base = projectToScreen(new THREE.Vector3(xz.x, y, xz.z));
          tagX = base.x;
          tagTop = base.y + 23;
        }
        const tagH = item.tag.offsetHeight || 32;
        item.tag.hidden = !labelsOn;
        item.tag.style.left = clamp(tagX, 28, box.w - 28) + 'px';
        item.tag.style.top = clamp(tagTop, box.top + 8, box.bottom - tagH - 8) + 'px';
      }
    }

    function screenSizeOf(group, worldH, worldW) {
      const base = group.position.clone();
      const top = base.clone();
      top.y += worldH;
      const side = base.clone();
      side.x += worldW;
      const a = projectToScreen(base);
      const b = projectToScreen(top);
      const c = projectToScreen(side);
      return {
        h: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        w: Math.hypot(c.x - a.x, c.y - a.y) || 1
      };
    }

    function fitHeroScale(force) {
      if (!heroModel || view !== 'spot') return;
      if (!force && heroWorldScale) {
        heroModel.scale.setScalar(heroWorldScale);
        return;
      }
      const keep = userZoom;
      userZoom = 1;
      applyCamera();
      heroModel.scale.setScalar(1);
      heroModel.updateMatrixWorld(true);
      const size = screenSizeOf(heroModel, 1.6, 1.9);
      const box = usableBox(el);
      const mobile = el.clientWidth < 600 || box.width < 580;
      const wantW = box.width * (mobile ? 0.65 : 0.46);
      const wantH = box.height * (mobile ? 0.58 : 0.46);
      let scale = Math.min(wantH / size.h, wantW / size.w, (box.height * 0.62) / size.h);
      scale = Math.max(0.005, scale);
      heroWorldScale = scale;
      heroModel.scale.setScalar(heroWorldScale);
      userZoom = keep;
      applyCamera();
    }

    function updateProvinceLandmarks() {
      if (view !== 'province') return;
      applyCamera();
      const screens = [];
      provinceLandmarks.forEach(function (item) {
        screens.push(projectToScreen(item.group.position));
      });
      const screenPxPerWorld = el.clientHeight * camera.zoom / (camera.top - camera.bottom);
      const rotating = rotateOn && !dragging && !tween;
      provinceLandmarks.forEach(function (item, index) {
        let nearest = Infinity;
        screens.forEach(function (other, oi) {
          if (oi === index) return;
          nearest = Math.min(nearest, Math.hypot(other.x - screens[index].x, other.y - screens[index].y));
        });
        const show = nearest > 42;
        item.group.visible = show;
        if (!show) return;
        if (rotating && item.holdScale) {
          item.group.scale.setScalar(item.holdScale);
          return;
        }
        const want = Math.min(nearest * 0.78, el.clientWidth < 600 ? 32 : 42);
        const scale = want / (Math.max(0.001, screenPxPerWorld) * 1.95);
        item.holdScale = scale;
        item.group.scale.setScalar(scale);
      });
    }

    function startTween(next) {
      tween = {
        t0: performance.now(),
        dur: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 780,
        from: {
          tx: target.x, ty: target.y, tz: target.z,
          zoom: userZoom,
          base: baseZoom,
          azimuth: azimuth,
          pitch: pitch,
          height: heightScale
        },
        to: next
      };
      requestDraw();
    }

    function stepTween(now) {
      if (!tween) return false;
      const t = clamp((now - tween.t0) / tween.dur, 0, 1);
      const k = easeInOutCubic(t);
      target.set(
        tween.from.tx + (tween.to.tx - tween.from.tx) * k,
        tween.from.ty + (tween.to.ty - tween.from.ty) * k,
        tween.from.tz + (tween.to.tz - tween.from.tz) * k
      );
      userZoom = tween.from.zoom + (tween.to.zoom - tween.from.zoom) * k;
      baseZoom = tween.from.base + (tween.to.base - tween.from.base) * k;
      azimuth = tween.from.azimuth + (tween.to.azimuth - tween.from.azimuth) * k;
      pitch = tween.from.pitch + (tween.to.pitch - tween.from.pitch) * k;
      heightScale = tween.from.height + (tween.to.height - tween.from.height) * k;
      mapRoot.scale.set(1, heightScale, 1);
      syncLandmarkHeights();
      if (t >= 1) {
        tween = null;
        fitCamera(false);
        applyLayer();
        return false;
      }
      return true;
    }

    function captureFitTarget() {
      const saved = {
        target: target.clone(),
        azimuth: azimuth,
        pitch: pitch,
        userZoom: userZoom,
        baseZoom: baseZoom,
        heightScale: heightScale
      };
      azimuth = 0;
      pitch = defaultPitch();
      userZoom = 1;
      fitCamera(false);
      const next = {
        tx: target.x, ty: target.y, tz: target.z,
        zoom: 1,
        base: baseZoom,
        azimuth: 0,
        pitch: defaultPitch(),
        height: heightScale
      };
      target.copy(saved.target);
      azimuth = saved.azimuth;
      pitch = saved.pitch;
      userZoom = saved.userZoom;
      baseZoom = saved.baseZoom;
      heightScale = saved.heightScale;
      mapRoot.scale.set(1, heightScale, 1);
      applyCamera();
      return next;
    }

    function loop(now) {
      let keep = false;
      if (tween) keep = stepTween(now) || keep;
      if (rotateOn && !dragging && !tween) {
        azimuth += 0.0018;
        keep = true;
        needsDraw = true;
      }
      if (needsDraw || keep) {
        applyCamera();
        syncLandmarkHeights();
        if (view === 'spot' && heroModel) heroModel.scale.setScalar(heroWorldScale);
        if (view === 'province') updateProvinceLandmarks();
        const arrow = document.getElementById('north-pointer');
        if (arrow) arrow.style.transform = 'rotate(' + Math.atan2(Math.sin(azimuth),Math.sin(pitch)*Math.cos(azimuth)) + 'rad)';
        renderer.render(scene, camera);
        if (view === 'spot' && heroModel) {
          const prevClear = renderer.autoClear;
          renderer.autoClear = false;
          renderer.clearDepth();
          renderer.render(heroScene, camera);
          renderer.autoClear = prevClear;
        }
        layoutOverlay();
        needsDraw = false;
      }
      if (keep || tween || (rotateOn && !dragging)) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    function localPoint(event) {
      const r = el.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    }

    function pickAt(sx, sy) {
      const w = el.clientWidth;
      const h = el.clientHeight;
      pointerNdc.set((sx / w) * 2 - 1, -(sy / h) * 2 + 1);
      raycaster.setFromCamera(pointerNdc, camera);
      if (view === 'nation') {
        const hits = raycaster.intersectObjects(nationLandmarks.map(n => n.group), true);
        for (const hit of hits) {
          const name = hit.object.parent.userData.region;
          if (name && regions[name]) return name;
        }
      }
      const hits = raycaster.intersectObjects(pickMeshes, false);
      for (let i = 0; i < hits.length; i++) {
        const name = hits[i].object.userData.province;
        if (!name) continue;
        if (province && name !== province) continue;
        return name;
      }
      return null;
    }

    function hitHero(sx, sy) {
      if (!heroModel || view !== 'spot') return false;
      const w = el.clientWidth;
      const h = el.clientHeight;
      pointerNdc.set((sx / w) * 2 - 1, -(sy / h) * 2 + 1);
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObject(heroModel, true).length > 0;
    }

    function nearestSpot(sx, sy) {
      if (view !== 'province' || !province) return null;
      let best = null;
      let bestD = 18;
      spotPins.forEach(function (item) {
        if (!item.scr) return;
        const d = Math.hypot(item.scr.x - sx, item.scr.y - sy);
        if (d < bestD) { bestD = d; best = item.spot; }
      });
      return best;
    }

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', function (event) {
      canvas.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, localPoint(event));
      dragging = true;
      moved = false;
      lastX = event.clientX;
      lastY = event.clientY;
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
      requestDraw();
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, localPoint(event));
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch > 0) userZoom = clamp(userZoom * (dist / pinch), 0.4, 7);
        pinch = dist;
        moved = true;
        requestDraw();
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (moved || Math.hypot(dx, dy) > CLICK_PX) {
        moved = true;
        azimuth -= dx * 0.005;
        pitch = clamp(pitch + dy * 0.004, 0.42, 1.32);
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
      if (event.type !== 'pointercancel' && !moved && pointers.size === 0) {
        if (view === 'spot' && province) {
          if (hitHero(p.x, p.y) || pickAt(p.x, p.y)) {
            if (hooks.onRegion) hooks.onRegion(province);
          }
        } else {
          const hitSpot = nearestSpot(p.x, p.y);
          if (hitSpot && hooks.onPlace) hooks.onPlace(hitSpot);
          else {
            const name = pickAt(p.x, p.y);
            if (view === 'nation' && name && hooks.onRegion) hooks.onRegion(name);
            if (view === 'province' && !name && hooks.onNation) hooks.onNation();
          }
        }
      }
      dragging = pointers.size > 0;
      requestDraw();
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', function (event) {
      event.preventDefault();
      userZoom = clamp(userZoom * (event.deltaY < 0 ? 1.08 : 0.92), 0.4, 7);
      requestDraw();
    }, { passive: false });

    function onResize() {
      resizeRenderer();
    }
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(el);

    if (hasModel()) buildScene();
    else wait.hidden = false;
    resizeRenderer();

    return {
      focus: function (shortName, spotOrNull) {
        const nextView = spotOrNull ? 'spot' : (shortName ? 'province' : 'nation');
        const changed = nextView !== view || shortName !== province || (spotOrNull && spot && spotOrNull.id !== spot.id) || (!!spotOrNull !== !!spot);
        province = shortName || null;
        spot = spotOrNull || null;
        view = nextView;
        if (!built) return;
        applyLayer();
        if (changed) startTween(captureFitTarget());
        else {
          fitCamera(false);
          requestDraw();
        }
      },
      zoomBy: function (factor) {
        userZoom = clamp(userZoom * (factor || 1), 0.4, 7);
        requestDraw();
      },
      resetView: function () {
        if (!built) return;
        azimuth = 0;
        pitch = defaultPitch();
        userZoom = 1;
        fitCamera(false);
        requestDraw();
      },
      setRotate: function (on) {
        rotateOn = !!on;
        requestDraw();
      },
      setLabels: function (on) {
        labelsOn = !!on;
        rebuildOverlay();
        requestDraw();
      }
    };
  }

  window.createRelief = function (el, regions, options) {
    if (!el) return {
      focus: function () {},
      zoomBy: function () {},
      resetView: function () {},
      setRotate: function () {},
      setLabels: function () {}
    };
    const hooks = options || {};
    const data = regions && typeof regions === 'object' ? regions : {};
    el.style.overflow = 'hidden';
    el.style.touchAction = 'none';
    el.replaceChildren();
    if (window.THREE && webglOK()) return createWebGL(el, data, hooks);
    return createFallback(el, data, hooks);
  };
})();
