const topics = [
  { id: 'collecting', title: '文玩手记', description: '', sections: [] },
  { id: 'work', title: '职场资料库', description: '收录写得出、用得上的职场材料。', sections: ['写作框架', '汇报材料', '通用模板'] },
  { id: 'interviews', title: '面试练习室', description: '梳理真题、答题思路和面试复盘。', sections: ['常见题型', '回答结构', '复盘记录'] },
  { id: 'slides', title: 'PPT 分享', description: '整理演示模板、页面案例与排版技巧。', sections: ['模板收藏', '页面拆解', '排版技巧'] },
  { id: 'travel', title: '旅行记录', description: '记录走过的路线、沿途照片和实用攻略。', sections: ['路线规划', '中国文艺景区展示', '中国“1+N”精品自驾旅游展示', '全球风景', '预算与清单'] },
  { id: 'science', title: '知识科普', description: '从日常问题出发，弄清现象背后的原理。', sections: ['科学原理', '技术概念', '延伸阅读'] },
];

const SPOTS = {
  work: {
    land: { x: 29, y: 28, w: 25, h: 26, shape: 'round' },
    port: { x: 25, y: 30, w: 39, h: 15, shape: 'round' },
  },
  interviews: {
    land: { x: 80, y: 24, w: 18, h: 23, shape: 'ellipse' },
    port: { x: 77, y: 17, w: 31, h: 13, shape: 'ellipse' },
  },
  travel: {
    land: { x: 49, y: 55, w: 21, h: 9, shape: 'ellipse' },
    port: { x: 51, y: 50, w: 46, h: 6, shape: 'ellipse' },
  },
  slides: {
    land: { x: 13, y: 62, w: 25, h: 27, shape: 'round', hx: 22.7, hy: 62 },
    port: { x: 20, y: 68, w: 40, h: 14, shape: 'round', hx: 37, hy: 68 },
  },
  collecting: {
    land: { x: 32.2, y: 80.4, w: 20.5, h: 19.5, shape: 'ellipse' },
    port: { x: 44.2, y: 83.1, w: 32.5, h: 13.4, shape: 'ellipse' },
  },
  science: {
    land: { x: 87, y: 65, w: 20, h: 31, shape: 'ellipse', hx: 88.3, hy: 64.5 },
    port: { x: 83, y: 67, w: 33, h: 19, shape: 'ellipse', hx: 83.5, hy: 67 },
  },
};

const IMAGES = {
  land: { src: 'rainforest.png', w: 1672, h: 941 },
  port: { src: 'canopy.png', w: 941, h: 1672 },
};

const BRACELET_ASSET = { w: 1508, h: 1043 };
const BRACELET_BEADS = [
  [52, 360], [46, 420], [44, 490], [50, 560], [68, 630], [100, 690],
  [150, 730], [210, 752], [280, 768], [360, 772], [460, 768], [560, 755],
  [660, 742], [760, 735], [860, 738], [960, 752], [1060, 760], [1140, 745],
  [1200, 720], [1248, 735], [1290, 770], [1335, 805], [1360, 818],
  [1330, 790], [1288, 755], [1255, 720], [1235, 680], [1280, 640],
  [1360, 600], [1430, 560], [1475, 500], [1488, 440], [1470, 390],
  [1420, 350], [1360, 320], [1300, 295], [1240, 270], [1180, 250],
  [1120, 235], [1060, 220], [1000, 205], [940, 195], [880, 185],
  [820, 175], [760, 170], [700, 172], [640, 178], [580, 188],
  [520, 205], [460, 220], [400, 225], [340, 215], [290, 198],
  [250, 200], [210, 210], [170, 228], [130, 255], [95, 295], [70, 330],
];
const BRACELET = {
  land: {
    box: { x: 378, y: 624, w: 304, h: 220 },
    place: { x: 390, y: 634, w: 278, h: 198 },
    cover: [
      [402, 676], [430, 668], [470, 664], [520, 663], [570, 666], [615, 676],
      [648, 698], [658, 728], [652, 756], [636, 776], [604, 790], [548, 798],
      [486, 800], [436, 790], [412, 768], [400, 740], [396, 708], [398, 688],
    ],
  },
  port: {
    box: { x: 256, y: 1242, w: 300, h: 214 },
    place: { x: 268, y: 1252, w: 272, h: 190 },
    cover: [
      [274, 1300], [300, 1290], [340, 1286], [390, 1285], [440, 1288], [490, 1298],
      [528, 1320], [540, 1350], [534, 1382], [514, 1402], [472, 1414], [412, 1416],
      [352, 1406], [312, 1388], [282, 1360], [268, 1328], [270, 1310],
    ],
  },
};

const home = document.querySelector('#home');
const detail = document.querySelector('#detail');
const world = document.querySelector('#world');
const fill = document.querySelector('#fill');
const sceneImg = document.querySelector('#scene-img');
const fx = document.querySelector('#fx');
const spotsEl = document.querySelector('#spots');
const hint = document.querySelector('#hint');
const motionBtn = document.querySelector('#motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(pointer: fine)');

let explicitChoice = false;
let paused = reducedMotion.matches;
let mode = 'land';
let layout = null;
let hintTimer = 0;
let hintIndex = 0;
function storeGet(key) {
  try { return sessionStorage.getItem(key); } catch (err) { return null; }
}
function storeSet(key, value) {
  try { sessionStorage.setItem(key, value); } catch (err) { /* file:// may block storage */ }
}
function restoreMotionChoice() {
  const saved = storeGet('wx-motion');
  if (saved === 'paused' || saved === 'playing') {
    explicitChoice = true;
    paused = saved === 'paused';
  }
}

function liveTopics() {
  return topics.filter(topic => topic.enabled !== false && SPOTS[topic.id]);
}

function topicById(id) {
  return liveTopics().find(topic => topic.id === id) || null;
}

function hrefOf(topic) {
  return topic.href ?? ('?topic=' + topic.id);
}

function collectingApi() {
  return window.Wenwan || null;
}

function collectingRoute() {
  const api = collectingApi();
  return api ? api.routeFromLocation() : null;
}

function isCollectingHash(hash) {
  const api = collectingApi();
  return !!(api && (api.parse(hash) || String(hash || '').indexOf('#collecting') === 0));
}

function writeHistory(method, state, url) {
  try {
    if (url == null) history[method](state, '');
    else history[method](state, '', url);
  } catch (err) {
    try { history[method](state, ''); } catch (ignore) { /* file:// may block history URLs */ }
    if (typeof url === 'string' && url.charAt(0) === '#') {
      try { location.hash = url.slice(1); } catch (ignore) { /* file:// may block hash writes */ }
    }
  }
}

function currentCollectingDepth() {
  const depth = history.state && Number(history.state.collectingDepth);
  return depth > 0 ? depth : 1;
}

function collectingState(depth) {
  return {
    focus: 'collecting',
    fromForest: !!(history.state && history.state.fromForest),
    collectingDepth: depth > 0 ? depth : 1,
  };
}

function collectingLevel(route) {
  if (!route || route.level === 'catalog') return 1;
  if (route.level === 'group' || route.level === 'album') return 2;
  return 3;
}

let albumMemory = null;

function replaceAlbumState(slug, view) {
  const api = collectingApi();
  if (!api || !active || active.id !== 'collecting') return;
  const route = api.routeFromLocation();
  if (route.level !== 'album') return;
  const next = api.parse('#collecting/gallery/' + slug);
  const url = view && view.keepHash ? api.href(route) : api.href(next);
  albumMemory = { subject: next.subject, filter: view.filter, scroll: view.scroll };
  const state = Object.assign({}, history.state, { albumView: albumMemory });
  try {
    history.replaceState(state, '', url);
  } catch (err) {
    if (location.hash !== url) {
      try { location.replace(url); } catch (ignore) { /* file:// may block hash writes */ }
    }
  }
  collectingPrevRoute = api.parse(url);
  collectingSyncKey = collectingAddressKey();
  document.title = albumTitle(next);
}

// Give a directly opened album a catalog entry behind it, so browser back also lands on the catalog.
function settleAlbumHistory(url) {
  const state = history.state;
  try {
    if (!(state && state.focus === 'collecting')) {
      history.replaceState({focus: 'collecting', fromForest: false, collectingDepth: 1}, '', '#collecting');
      history.pushState(Object.assign({}, state, {
        focus: 'collecting', fromForest: false, collectingDepth: 2, fromCatalog: true,
      }), '', url);
    } else if (location.hash !== url) {
      history.replaceState(state, '', url);
    }
  } catch (err) { /* file:// may block history writes */ }
}

function albumTitle(route) {
  const api = collectingApi();
  const group = api && api.groups.find(item => item.slug === route.group);
  const subject = group && group.subjects.find(item => item.slug === route.subject);
  return (subject ? subject.name + ' · ' : '') + '文玩图赏 · 万象轨道';
}

function albumOptions(route, previous) {
  let view = history.state && history.state.albumView;
  if (!view && previous && previous.level === 'subject') view = albumMemory;
  if (!view || view.subject !== route.subject) view = null;
  return {
    filter: view ? view.filter : '',
    scroll: view ? view.scroll : 0,
    onChange: replaceAlbumState,
  };
}

function modifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

let collectingPrevRoute = null;
let collectingSyncKey = '';

function collectingAddressKey() {
  return location.pathname + location.search + location.hash + '|' + JSON.stringify(history.state || null);
}

function pickMode(vw, vh) {
  return vw >= vh ? 'land' : 'port';
}

function spotOf(id) {
  return SPOTS[id][mode];
}

function hintPoint(id) {
  const spot = spotOf(id);
  return { x: spot.hx ?? spot.x, y: spot.hy ?? spot.y };
}

function centersVisible(scale, img, vw, vh, spots, pad) {
  const dw = img.w * scale;
  const dh = img.h * scale;
  const ox = (vw - dw) / 2;
  const oy = (vh - dh) / 2;
  return spots.every(spot => {
    const cx = ox + (spot.x / 100) * dw;
    const cy = oy + (spot.y / 100) * dh;
    const hx = ox + ((spot.hx ?? spot.x) / 100) * dw;
    const hy = oy + ((spot.hy ?? spot.y) / 100) * dh;
    return cx >= pad && cx <= vw - pad && cy >= pad && cy <= vh - pad
      && hx >= pad && hx <= vw - pad && hy >= pad && hy <= vh - pad;
  });
}

function fitLayout(vw, vh) {
  const img = IMAGES[mode];
  const spots = liveTopics().map(topic => spotOf(topic.id));
  const cover = Math.max(vw / img.w, vh / img.h);
  const contain = Math.min(vw / img.w, vh / img.h);
  const pad = Math.max(22, Math.min(44, vw * 0.035, vh * 0.035));
  let scale = cover;
  if (spots.length && !centersVisible(cover, img, vw, vh, spots, pad)) {
    if (!centersVisible(contain, img, vw, vh, spots, pad)) scale = contain;
    else {
      let lo = contain;
      let hi = cover;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (centersVisible(mid, img, vw, vh, spots, pad)) lo = mid;
        else hi = mid;
      }
      scale = lo;
    }
  }
  let dw = img.w * scale;
  let dh = img.h * scale;
  const slackX = vw - dw;
  const slackY = vh - dh;
  if (slackX >= 0 && slackX / vw <= 0.1) dw = vw + 8;
  if (slackY >= 0 && slackY / vh <= 0.1) dh = vh + 8;
  // Leave room for a complete nod above the branch and the falling bead
  // below the leaf on shorter landscape screens.
  const maxHeight = vh * (mode === 'land' ? 1.085 : 1.225);
  if (dh > maxHeight) {
    dh = maxHeight;
    dw = Math.min(dw, dh * img.w / img.h * 1.14);
  }
  const oy = mode === 'land' && dh >= vh ? Math.min(0, vh - dh + 4) : (vh - dh) / 2;
  return {
    img, scale, dw, dh,
    ox: (vw - dw) / 2,
    oy,
  };
}

function placeHotspots() {
  const minHit = 44;
  [...spotsEl.children].forEach(link => {
    const spot = spotOf(link.dataset.topic);
    const w = Math.max(spot.w / 100 * layout.dw, minHit);
    const h = Math.max(spot.h / 100 * layout.dh, minHit);
    link.style.left = spot.x + '%';
    link.style.top = spot.y + '%';
    link.style.width = w + 'px';
    link.style.height = h + 'px';
    link.classList.toggle('round', spot.shape === 'round');
  });
  placeHint();
}

function placeHint() {
  const list = liveTopics();
  if (!list.length || active) { hint.hidden = true; return; }
  const topic = list[hintIndex % list.length];
  const pt = hintPoint(topic.id);
  hint.hidden = false;
  hint.style.left = pt.x + '%';
  hint.style.top = pt.y + '%';
}

// Both views share the same image, animation clock and hit coordinates.
const zoomOut = detail.querySelector('.zoom-out');
const zooms = { travel: 2.35, science: 2.05, collecting: 2.22, work: 1.9, interviews: 2.2, slides: 1.9 };
let active = null;
let previousLink = null;
let closeTimer = 0;
let frame = 0;
let pointer = { x: 0, y: 0 };

function setCamera() {
  frame = 0;
  const {dw, dh, ox, oy} = layout;
  const vw = innerWidth, vh = innerHeight;
  let zoom = 1;
  let x = ox + pointer.x, y = oy + pointer.y;
  if (active) {
    const spot = spotOf(active.id);
    const left = spot.x < 40;
    const top = spot.y < 42;
    detail.dataset.side = left ? 'right' : 'left';
    detail.dataset.vertical = top ? 'bottom' : 'top';
    const portrait = mode === 'port';
    const widthLimit = vw * (portrait ? .89 : .60) / (dw * spot.w / 100);
    zoom = Math.max(vw / dw, vh / dh, Math.min(zooms[active.id], Math.max(1.55, widthLimit)));
    const targetX = portrait ? .50 : left ? .32 : .68;
    const targetY = portrait ? (top ? .32 : .65) : .50;
    x = Math.max(vw - dw * zoom, Math.min(0, targetX * vw - spot.x * dw * zoom / 100));
    const anchorY = active.id === 'science' ? (portrait ? 1322 : 839) / layout.img.h : spot.y / 100;
    const screenY = active.id === 'science' ? .82 : targetY;
    y = Math.max(vh - dh * zoom, Math.min(0, screenY * vh - anchorY * dh * zoom));
  }
  world.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + zoom + ')';
}

function layoutHome() {
  mode = pickMode(innerWidth, innerHeight);
  layout = fitLayout(innerWidth, innerHeight);
  world.style.width = layout.dw + 'px';
  world.style.height = layout.dh + 'px';
  if (sceneImg.getAttribute('src') !== layout.img.src) {
    sceneImg.src = layout.img.src;
    fill.style.backgroundImage = 'url(' + layout.img.src + ')';
  }
  placeHotspots();
  layoutBracelet(mode);
  setCamera();
}

const braceletEl = document.createElement('canvas');
braceletEl.id = 'bracelet';
braceletEl.setAttribute('aria-hidden', 'true');
fx.after(braceletEl);
const braceletImg = new Image();
let braceletReady = false;
let braceletDrawn = '';

function braceletPath(points) {
  const path = new Path2D();
  path.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) path.lineTo(points[i][0], points[i][1]);
  path.closePath();
  return path;
}

function mapBraceletBeads(place) {
  return BRACELET_BEADS.map(([ax, ay]) => [
    place.x + ax / BRACELET_ASSET.w * place.w,
    place.y + ay / BRACELET_ASSET.h * place.h,
  ]);
}

function fadeBraceletEdges(ctx, spec, box, pixelScale) {
  const fade = 4.5 * pixelScale;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const left = Math.max(0, (spec.place.x - box.x) * pixelScale);
  const top = Math.max(0, (spec.place.y - box.y) * pixelScale);
  const right = Math.min(w, (spec.place.x + spec.place.w - box.x) * pixelScale);
  const bottom = Math.min(h, (spec.place.y + spec.place.h - box.y) * pixelScale);
  ctx.globalCompositeOperation = 'destination-in';
  const edges = [
    [left, 0, left + fade, 0],
    [right, 0, right - fade, 0],
    [0, top, 0, top + fade],
    [0, bottom, 0, bottom - fade],
  ];
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const gradient = ctx.createLinearGradient(edge[0], edge[1], edge[2], edge[3]);
    gradient.addColorStop(0, 'rgba(255,255,255,0)');
    gradient.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalCompositeOperation = 'source-over';
}

const BRACELET_SHARP = [
  [28, 407], [24, 482], [38, 530], [67, 570], [128, 610], [188, 644],
  [234, 673], [274, 678], [316, 702], [381, 697], [420, 721], [472, 714],
  [516, 692], [583, 693], [618, 732], [650, 744], [695, 725], [720, 699],
  [785, 707], [829, 727], [872, 716], [907, 691], [960, 688], [986, 687],
  [1032, 716], [1090, 726], [1133, 726], [1198, 779], [1266, 814], [1328, 819],
  [1318, 776], [1250, 735], [1224, 679], [1246, 631], [1324, 624], [1418, 566],
  [1467, 502], [1480, 447], [1470, 390],
  [1420, 350], [1360, 320], [1300, 295], [1240, 270], [1180, 250],
  [1120, 235], [1060, 220], [1000, 205], [940, 195], [880, 185],
  [820, 175], [760, 170], [700, 172], [640, 178], [580, 188],
  [520, 205], [460, 220], [400, 225], [340, 215], [290, 198],
  [250, 200], [210, 210], [170, 228], [130, 255], [95, 295], [70, 330],
];

function mapBraceletSharp(place) {
  return BRACELET_SHARP.map(([ax, ay]) => [
    place.x + ax / BRACELET_ASSET.w * place.w,
    place.y + ay / BRACELET_ASSET.h * place.h,
  ]);
}

function drawBracelet(nextMode) {
  const spec = BRACELET[nextMode];
  const box = spec.box;
  const place = spec.place;
  const pixelScale = Math.max(4, braceletImg.naturalWidth / place.w);
  const assetPx = pixelScale * place.w / BRACELET_ASSET.w;
  braceletEl.width = Math.max(1, Math.round(box.w * pixelScale));
  braceletEl.height = Math.max(1, Math.round(box.h * pixelScale));
  const ctx = braceletEl.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, braceletEl.width, braceletEl.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const low = document.createElement('canvas');
  low.width = Math.max(1, Math.round(place.w));
  low.height = Math.max(1, Math.round(place.h));
  const lowCtx = low.getContext('2d');
  lowCtx.imageSmoothingEnabled = true;
  lowCtx.imageSmoothingQuality = 'high';
  lowCtx.drawImage(braceletImg, 0, 0, low.width, low.height);
  ctx.setTransform(pixelScale, 0, 0, pixelScale, -box.x * pixelScale, -box.y * pixelScale);
  ctx.drawImage(low, place.x, place.y, place.w, place.h);

  const sharp = document.createElement('canvas');
  sharp.width = braceletEl.width;
  sharp.height = braceletEl.height;
  const hi = sharp.getContext('2d');
  hi.imageSmoothingEnabled = true;
  hi.imageSmoothingQuality = 'high';
  hi.setTransform(pixelScale, 0, 0, pixelScale, -box.x * pixelScale, -box.y * pixelScale);
  hi.drawImage(braceletImg, place.x, place.y, place.w, place.h);

  const sharpMask = document.createElement('canvas');
  sharpMask.width = braceletEl.width;
  sharpMask.height = braceletEl.height;
  const sm = sharpMask.getContext('2d');
  sm.setTransform(pixelScale, 0, 0, pixelScale, -box.x * pixelScale, -box.y * pixelScale);
  sm.fillStyle = '#fff';
  sm.fill(braceletPath(mapBraceletSharp(place)));

  const sharpSoft = document.createElement('canvas');
  sharpSoft.width = braceletEl.width;
  sharpSoft.height = braceletEl.height;
  const ss = sharpSoft.getContext('2d');
  ss.shadowColor = '#fff';
  ss.shadowBlur = 14 * assetPx;
  ss.drawImage(sharpMask, 0, 0);
  ss.shadowBlur = 0;
  ss.drawImage(sharpMask, 0, 0);
  ss.globalCompositeOperation = 'destination-in';
  const top = Math.max(0, (place.y - box.y) * pixelScale);
  const topFade = ss.createLinearGradient(0, top, 0, top + 8 * pixelScale);
  topFade.addColorStop(0, 'rgba(255,255,255,0)');
  topFade.addColorStop(1, 'rgba(255,255,255,1)');
  ss.fillStyle = topFade;
  ss.fillRect(0, 0, sharpSoft.width, sharpSoft.height);

  hi.setTransform(1, 0, 0, 1, 0, 0);
  hi.globalCompositeOperation = 'destination-in';
  hi.drawImage(sharpSoft, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(sharp, 0, 0);

  const mask = document.createElement('canvas');
  mask.width = braceletEl.width;
  mask.height = braceletEl.height;
  const m = mask.getContext('2d');
  m.setTransform(pixelScale, 0, 0, pixelScale, -box.x * pixelScale, -box.y * pixelScale);
  m.fillStyle = '#fff';
  m.fill(braceletPath(mapBraceletBeads(place)));
  m.fill(braceletPath(spec.cover));

  const soft = document.createElement('canvas');
  soft.width = braceletEl.width;
  soft.height = braceletEl.height;
  const s = soft.getContext('2d');
  s.shadowColor = '#fff';
  s.shadowBlur = 4.8 * pixelScale;
  s.drawImage(mask, 0, 0);
  s.shadowBlur = 0;
  s.drawImage(mask, 0, 0);
  fadeBraceletEdges(s, spec, box, pixelScale);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(soft, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  braceletDrawn = nextMode;
}

function layoutBracelet(nextMode) {
  const img = IMAGES[nextMode];
  const box = BRACELET[nextMode].box;
  braceletEl.style.left = box.x / img.w * 100 + '%';
  braceletEl.style.top = box.y / img.h * 100 + '%';
  braceletEl.style.width = box.w / img.w * 100 + '%';
  braceletEl.style.height = box.h / img.h * 100 + '%';
  if (!braceletReady) {
    braceletEl.hidden = true;
    return;
  }
  braceletEl.hidden = false;
  if (braceletDrawn !== nextMode) drawBracelet(nextMode);
}

braceletImg.addEventListener('load', () => {
  braceletReady = true;
  layoutBracelet(mode);
});
braceletImg.src = 'turquoise-108.png';

function syncMotion() {
  document.documentElement.toggleAttribute('data-paused', paused);
  motionBtn.setAttribute('aria-pressed', String(paused));
  motionBtn.setAttribute('aria-label', paused ? '播放动效' : '暂停动效');
  RainScene.setPaused(paused);
  clearInterval(hintTimer);
  if (!paused && !active && !document.hidden) {
    hintTimer = setInterval(() => { hintIndex++; placeHint(); }, 2600);
  }
  if (paused) resetPan();
}

function focusTopic(topic, animate = true) {
  clearTimeout(closeTimer);
  const stayCollecting = !!(active && topic && active.id === 'collecting' && topic.id === 'collecting' && detail.classList.contains('visible'));
  active = topic;
  const open = !!topic;
  const duration = stayCollecting ? 0 : (animate && !paused ? open ? 820 : 640 : 0);
  if (!stayCollecting) {
    world.style.transitionDuration = duration + 'ms';
    pointer.x = pointer.y = 0;
    RainScene.setParallax(0, 0);
    setCamera();
  }
  document.title = open ? topic.title + ' · 万象轨道' : '万象轨道';
  spotsEl.inert = open;
  spotsEl.hidden = open;
  home.classList.toggle('focused', open);
  detail.inert = !open;
  detail.classList.toggle('is-travel', !!(topic && topic.id === 'travel'));
  if (open) {
    const api = collectingApi();
    if (topic.id === 'collecting' && api) {
      const route = api.routeFromLocation();
      const previous = stayCollecting ? collectingPrevRoute : null;
      const isAlbum = route.level === 'album';
      if (isAlbum) settleAlbumHistory(api.href(route));
      api.render(detail, route, isAlbum ? albumOptions(route, previous) : undefined);
      if (isAlbum) document.title = albumTitle(route);
      if (route.level === 'subject') {
        const group = api.groups.find(item => item.slug === route.group);
        const subject = group && group.subjects.find(item => item.slug === route.subject);
        document.title = (subject ? subject.name : '文玩手记') + ' · 文玩手记 · 万象轨道';
      }
      const caption = detail.querySelector('.caption');
      const goingBack = previous && collectingLevel(route) < collectingLevel(previous);
      if (caption && !goingBack) caption.scrollTop = 0;
      detail.hidden = false;
      detail.style.setProperty('--delay', duration * .42 + 'ms');
      void detail.offsetWidth;
      detail.classList.add('visible');
      const initialOpen = !stayCollecting && animate === false;
      if (isAlbum && window.WenwanGallery && window.WenwanGallery.reveal) window.WenwanGallery.reveal();
      if (initialOpen && isAlbum && detail.querySelector('.wg-page')) {
        detail.querySelector('.wg-page').focus({preventScroll: true});
      } else if (initialOpen) {
        if (caption) {
          caption.tabIndex = -1;
          caption.focus({preventScroll: true});
        }
      } else {
        const focusEl = api.focusFor(detail, route, previous);
        (focusEl || zoomOut).focus({preventScroll: true});
        if (goingBack && focusEl) focusEl.scrollIntoView({block: 'nearest', inline: 'nearest'});
      }
      collectingPrevRoute = route;
    } else {
      api?.reset(detail);
      detail.querySelector('h1').hidden = false;
      detail.querySelector('p').hidden = false;
      detail.querySelector('h2').hidden = false;
      detail.querySelector('ul').hidden = false;
      detail.querySelector('h1').textContent = topic.title;
      detail.querySelector('p').textContent = topic.description;
      detail.querySelector('h2').textContent = topic.id === 'travel' ? '旅行目录' : topic.id === 'collecting' ? '五类文玩' : '计划收录';
      detail.querySelector('ul').replaceChildren(...topic.sections.map((title, index) => {
        const item = document.createElement('li');
        if (topic.id === 'travel' && index === 1) {
          item.className = 'atlas-row';
          const link = document.createElement('a');
          link.className = 'atlas-entry';
          link.href = './atlas.html';
          link.innerHTML = '<svg class="atlas-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="6.2" width="17.6" height="12.2" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 7.4 12 13.1 20 7.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><span>中国文艺景区展示</span><svg class="atlas-go" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8h9.2M8.8 4.4 12.6 8 8.8 11.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          link.addEventListener('click', event => {
            event.stopPropagation();
            try { sessionStorage.setItem('wx-atlas-from-travel', '1'); } catch (err) { /* file:// may block storage */ }
          });
          item.append(link);
        } else if (topic.id === 'travel' && index === 2) {
          item.className = 'drive-row';
          const link = document.createElement('a');
          link.className = 'drive-entry';
          link.href = './drive.html';
          link.innerHTML = '<svg class="drive-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.1" cy="16.6" r="2.05" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="15.8" cy="7.2" r="2.05" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6.8 15.2c1.8-1.2 2.5-3.6 4.5-4.8 1.5-.9 2.6-.3 4.1-1.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>中国“1+N”精品自驾旅游展示</span><svg class="drive-go" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8h9.2M8.8 4.4 12.6 8 8.8 11.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          link.addEventListener('click', event => {
            event.stopPropagation();
          });
          item.append(link);
        } else if (topic.id === 'travel' && index === 3) {
          item.className = 'world-row';
          const link = document.createElement('a');
          link.className = 'world-entry';
          link.href = './world.html';
          link.innerHTML = '<svg class="world-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 3.9c2.3 2.2 3.5 5 3.5 8.1s-1.2 5.9-3.5 8.1M12 3.9C9.7 6.1 8.5 8.9 8.5 12s1.2 5.9 3.5 8.1M4.2 12h15.6M5.6 8.1h12.8M5.6 15.9h12.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>全球风景</span><svg class="world-go" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8h9.2M8.8 4.4 12.6 8 8.8 11.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          link.addEventListener('click', event => {
            event.stopPropagation();
          });
          item.append(link);
        } else {
          item.textContent = title;
        }
        return item;
      }));
    }
    if (!(topic.id === 'collecting' && api)) {
      detail.hidden = false;
      detail.style.setProperty('--delay', duration * .42 + 'ms');
      void detail.offsetWidth;
      detail.classList.add('visible');
      zoomOut.focus({preventScroll: true});
    }
  } else {
    detail.classList.remove('visible');
    previousLink?.focus({preventScroll: true});
    const finishClose = () => {
      detail.hidden = true;
      collectingApi()?.reset(detail);
      collectingPrevRoute = null;
    };
    if (duration) closeTimer = setTimeout(finishClose, 210);
    else finishClose();
  }
  collectingSyncKey = collectingAddressKey();
  placeHint();
  syncMotion();
}

function fromAddress() {
  if (isCollectingHash(location.hash)) return topicById('collecting');
  if (history.state && Object.prototype.hasOwnProperty.call(history.state, 'focus')) {
    return history.state.focus ? topicById(history.state.focus) : null;
  }
  const id = new URLSearchParams(location.search).get('topic') || '';
  return topicById(id);
}

function closeTopic() {
  if (!active) return;
  if (history.state?.fromForest) {
    const depth = active.id === 'collecting' ? currentCollectingDepth() : 1;
    if (depth > 1) history.go(-depth);
    else history.back();
  } else {
    // A bookmark has no preceding forest history entry.
    writeHistory('replaceState', {focus: ''}, location.pathname);
    if (location.hash) {
      try { history.replaceState({focus: ''}, '', location.pathname + location.search); }
      catch (err) {
        try { location.hash = ''; } catch (ignore) { /* file:// may block hash writes */ }
      }
    }
    focusTopic(null);
  }
}

function goCollecting(hash, replace, extra, keepDepth) {
  const api = collectingApi();
  if (!api) return;
  const route = api.parse(hash) || api.parse('#collecting');
  const depth = keepDepth ? currentCollectingDepth() : replace ? 1 : currentCollectingDepth() + 1;
  const state = extra ? Object.assign(collectingState(depth), extra) : collectingState(depth);
  writeHistory(replace ? 'replaceState' : 'pushState', state, api.href(route));
  collectingSyncKey = collectingAddressKey();
  focusTopic(topicById('collecting'));
}

function goCollectingParent() {
  const api = collectingApi();
  if (!api || !active || active.id !== 'collecting') return;
  const route = api.routeFromLocation();
  const parent = api.parent(route);
  if (!parent) {
    closeTopic();
    return;
  }
  // A guide opened from the album has the album behind it, so its own back control goes to the group in place.
  if (route.level === 'subject' && history.state && history.state.fromAlbum) {
    goCollecting(api.href(parent), true, null, true);
    return;
  }
  if (route.level === 'album' && !(history.state && history.state.fromCatalog)) {
    goCollecting(api.href(parent), true, null, currentCollectingDepth() > 1);
    return;
  }
  if (currentCollectingDepth() > 1 && history.state && history.state.focus === 'collecting') {
    history.back();
    return;
  }
  goCollecting(api.href(parent), true);
}

function pan(x, y) {
  pointer.x = x * 8;
  pointer.y = y * 6;
  RainScene.setParallax(x, y);
  if (!frame) frame = requestAnimationFrame(setCamera);
}
function resetPan() { pan(0, 0); }

for (const topic of liveTopics()) {
  const link = document.createElement('a');
  link.className = 'hotspot';
  link.dataset.topic = topic.id;
  link.href = hrefOf(topic);
  link.setAttribute('aria-label', topic.title);
  link.innerHTML = '<span class="reticle" aria-hidden="true"></span>';
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    previousLink = link;
    if (topic.id === 'collecting') {
      writeHistory('pushState', {focus: 'collecting', fromForest: true, collectingDepth: 1}, '#collecting');
    } else {
      history.pushState({focus: topic.id, fromForest: true}, '');
    }
    focusTopic(topic);
  });
  spotsEl.append(link);
}

detail.addEventListener('click', event => {
  if (event.target.closest('.atlas-entry, .drive-entry, .world-entry')) return;
  const albumEntry = event.target.closest('.wg-entry');
  if (albumEntry) {
    if (modifiedClick(event)) return;
    event.preventDefault();
    event.stopPropagation();
    albumMemory = null;
    goCollecting(albumEntry.getAttribute('href'), false, {fromCatalog: true});
    return;
  }
  if (event.target.closest('.wg-page')) {
    const albumBack = event.target.closest('.wg-back');
    const albumGuide = event.target.closest('.wg-guide');
    if ((albumBack || albumGuide) && !modifiedClick(event)) {
      event.preventDefault();
      event.stopPropagation();
      if (albumBack) goCollectingParent();
      else {
        if (window.WenwanGallery && window.WenwanGallery.save) window.WenwanGallery.save();
        goCollecting(albumGuide.getAttribute('href'), false, {fromAlbum: true});
      }
    }
    return;
  }
  if (active?.id === 'collecting' && detail.classList.contains('is-album')) return;
  const back = event.target.closest('.ww-back');
  if (back) {
    if (modifiedClick(event)) return;
    event.preventDefault();
    event.stopPropagation();
    goCollectingParent();
    return;
  }
  const jump = event.target.closest('.ww-group, .ww-subject');
  if (jump) {
    if (modifiedClick(event)) return;
    event.preventDefault();
    event.stopPropagation();
    const api = collectingApi();
    const route = api && api.parse(jump.getAttribute('href'));
    if (route) goCollecting(api.href(route), false);
    return;
  }
  if (active?.id === 'collecting' && event.target.closest('.caption')) return;
  closeTopic();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (active?.id === 'collecting') {
    const route = collectingRoute();
    if (route && route.level === 'album') {
      if (event.defaultPrevented) return;
      const gallery = window.WenwanGallery;
      if (gallery && gallery.escape && gallery.escape()) {
        event.preventDefault();
        return;
      }
    }
    if (route && route.level !== 'catalog') {
      goCollectingParent();
      return;
    }
  }
  closeTopic();
});
function syncFromAddress() {
  const key = collectingAddressKey();
  if (key === collectingSyncKey) return;
  collectingSyncKey = key;
  focusTopic(fromAddress());
}
addEventListener('popstate', syncFromAddress);
addEventListener('hashchange', syncFromAddress);
motionBtn.addEventListener('click', () => {
  explicitChoice = true;
  paused = !paused;
  storeSet('wx-motion', paused ? 'paused' : 'playing');
  syncMotion();
});
reducedMotion.addEventListener('change', event => {
  if (!explicitChoice) { paused = event.matches; syncMotion(); }
});
home.addEventListener('pointermove', event => {
  if (active || paused || !finePointer.matches || event.pointerType === 'touch') return;
  pan(event.clientX / innerWidth - .5, event.clientY / innerHeight - .5);
});
home.addEventListener('pointerleave', resetPan);
document.addEventListener('visibilitychange', () => {
  RainScene.setHidden(document.hidden);
  syncMotion();
});
addEventListener('resize', () => {
  world.style.transitionDuration = '0ms';
  layoutHome();
  RainScene.setMode(mode);
});
sceneImg.addEventListener('load', () => {
  RainScene.resize();
  layoutBracelet(mode);
});
restoreMotionChoice();
world.style.transitionDuration = '0ms';
layoutHome();
RainScene.mount(fx, mode);
focusTopic(fromAddress(), false);
