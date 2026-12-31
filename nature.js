(function (global) {
  const SPECS = {
    land: {
      w: 1672,
      h: 941,
      lake: {
        y0: 426,
        y1: 688,
        poly: [
          [268, 452], [310, 444], [390, 438], [520, 432], [700, 428],
          [900, 426], [1100, 428], [1280, 434], [1400, 442], [1478, 456],
          [1504, 488], [1492, 530], [1460, 575], [1410, 618], [1340, 648],
          [1240, 666], [1100, 676], [960, 680], [820, 676], [700, 666],
          [600, 652], [520, 632], [450, 604], [390, 568], [340, 530],
          [300, 496], [272, 470],
        ],
      },
      occluders: [
        [[1196,582],[1222,546],[1250,522],[1285,519],[1302,532],[1340,491],[1384,462],[1446,424],[1510,412],[1630,428],[1630,730],[1270,730],[1268,610],[1293,544],[1252,534],[1226,546]],
        [[0, 400], [290, 400], [286, 455], [250, 500], [210, 545], [0, 560]],
        [[392, 400], [655, 400], [648, 455], [620, 498], [560, 508], [500, 500], [430, 478], [400, 450]],
        [[0, 498], [250, 505], [268, 560], [240, 620], [180, 680], [0, 700]],
        [[0, 638], [420, 648], [700, 662], [980, 670], [1180, 662], [1280, 648], [1280, 941], [0, 941]],
        [[1268, 500], [1380, 530], [1480, 560], [1560, 600], [1672, 640], [1672, 941], [1240, 941], [1220, 700], [1248, 580]],
      ],
      boat: {
        hull: 'M649 497 Q675 506 716 505 L769 504 L770 502 L774 503 L855 500 Q932 500 982 483 Q983 503 970 519 Q866 537 657 548 Q640 535 649 501 Z',
        paddle: 'M815 534 Q813 528 845 513 L879 489 Q876 483 884 487 L898 479 Q905 478 901 485 L886 492 L854 516 Q828 547 815 534 Z',
        keel: [657, 548, 970, 519], cleanY: 461, patch: [640, 476, 350, 80],
        drift: 23, heave: 9,
      },
      fall: {
        top: 148,
        bot: 422,
        lip: 18,
        poly: [
          [996, 145], [1034, 142], [1074, 146], [1088, 168], [1086, 210],
          [1084, 260], [1082, 310], [1080, 350], [1088, 384], [1100, 406],
          [1108, 422], [1088, 436], [1020, 440], [956, 432], [942, 412],
          [950, 386], [962, 350], [970, 300], [978, 250], [986, 200],
          [992, 168],
        ],
        mist: { x: 1024, y: 424, rx: 78, ry: 28 },
      },
      birds: [
        {
          pivot: [1288, 176],
          neckY: 180,
          fillFrom: [1236, 146, 16, 20],
          neck: [
            [1256, 165], [1271, 155], [1287, 150], [1298, 156],
            [1304, 167], [1309, 171], [1313, 186], [1256, 186],
          ],
          head: [
            [1306, 131], [1315, 131], [1319, 133], [1321, 136], [1322, 141],
            [1322, 147], [1324, 151], [1325, 154], [1325, 158], [1323, 162],
            [1321, 166], [1317, 168], [1318, 163], [1313, 166], [1310, 167], [1309, 175], [1306, 178],
            [1294, 178], [1282, 176], [1274, 172], [1268, 168], [1264, 164],
            [1262, 160], [1264, 155], [1267, 150], [1270, 146], [1274, 142],
            [1278, 138], [1283, 135], [1289, 133], [1296, 131],
          ],
          cover: [
            [1306, 130], [1316, 130], [1320, 132], [1322, 135], [1323, 140],
            [1323, 147], [1325, 151], [1326, 154], [1326, 158], [1324, 162],
            [1322, 167], [1318, 170], [1312, 172], [1310, 176], [1306, 179],
            [1294, 179], [1281, 177], [1273, 173], [1267, 169], [1263, 164],
            [1261, 160], [1263, 155], [1266, 150], [1269, 146], [1273, 141],
            [1277, 137], [1282, 134], [1289, 132], [1296, 130],
          ],
          turn: 1,
        },
        {
          pivot: [1378, 176],
          neckY: 180,
          fillFrom: [1424, 148, 16, 16],
          neck: [
            [1366, 173], [1371, 169], [1378, 155], [1392, 151],
            [1418, 160], [1418, 186], [1364, 186],
          ],
          head: [
            [1370, 135], [1380, 136], [1388, 138], [1395, 141], [1400, 145],
            [1404, 149], [1408, 153], [1411, 157], [1413, 161], [1412, 165],
            [1408, 168], [1402, 171], [1394, 174], [1386, 177], [1376, 177],
            [1368, 175], [1365, 172], [1359, 171], [1353, 169], [1355, 175], [1352, 175], [1349, 172],
            [1347, 169], [1345, 165], [1345, 160], [1345, 155], [1346, 150],
            [1348, 145], [1351, 141], [1355, 138], [1361, 136],
          ],
          cover: [
            [1370, 134], [1380, 135], [1389, 137], [1396, 140], [1401, 144],
            [1405, 149], [1409, 153], [1412, 157], [1414, 161], [1413, 165],
            [1409, 168], [1403, 172], [1395, 175], [1386, 178], [1376, 178],
            [1367, 176], [1363, 174], [1357, 176], [1352, 175], [1348, 173],
            [1346, 170], [1344, 165], [1344, 160], [1344, 155], [1345, 150],
            [1347, 145], [1350, 140], [1354, 137], [1360, 135],
          ],
          turn: -1,
        },
      ],
      dew: {
        tip: [1333, 839],
        drop: [1331, 843],
        rx: 10.4,
        ry: 12.6,
        fill: [28, 20, 3],
        rims: [[1323, 830, 5, 7], [1335, 830, 5, 7]],
        leaf: [
          [1326, 812], [1342, 812], [1340, 822], [1337, 828], [1335, 833],
          [1334, 837], [1333, 839], [1331, 837], [1329, 833], [1328, 828],
          [1327, 822], [1326, 816],
        ],
        vein: [
          [1469, 606], [1446, 642], [1418, 678], [1385, 715], [1364, 752],
          [1348, 790], [1333, 836],
        ],
      },
    },
    port: {
      w: 941,
      h: 1672,
      lake: {
        y0: 716,
        y1: 1118,
        poly: [
          [40, 748], [120, 736], [220, 728], [360, 722], [500, 718],
          [640, 720], [760, 728], [860, 740], [920, 758], [936, 800],
          [930, 860], [910, 930], [870, 990], [800, 1036], [700, 1068],
          [560, 1088], [420, 1096], [300, 1088], [200, 1064], [120, 1028],
          [60, 980], [20, 920], [8, 850], [16, 790],
        ],
      },
      occluders: [
        [[780,894],[820,853],[850,839],[941,813],[941,1110],[580,1110],[609,1057],[658,1009],[719,976],[782,958],[815,957],[851,896],[914,869],[938,857],[863,853],[822,866]],
        [[0, 680], [200, 680], [196, 760], [150, 800], [80, 820], [0, 830]],
        [[188, 680], [430, 680], [424, 740], [390, 768], [300, 776], [220, 760], [190, 730]],
        [[0, 948], [180, 960], [250, 1000], [270, 1080], [240, 1160], [0, 1180]],
        [[0, 1168], [280, 1180], [420, 1200], [520, 1220], [520, 1672], [0, 1672]],
        [[600, 900], [720, 940], [820, 990], [900, 1040], [941, 1080], [941, 1672], [560, 1672], [540, 1200], [580, 1040]],
        [[180, 1036], [360, 1048], [560, 1060], [700, 1052], [700, 1140], [180, 1148]],
      ],
      boat: {
        hull: 'M274 818 Q303 828 355 826 L421 824 L422 822 L426 824 L523 819 L525 818 Q627 815 690 796 Q690 827 675 846 Q557 868 284 880 Q264 864 274 822 Z',
        paddle: 'M480 866 Q481 858 516 839 L562 803 Q556 795 566 800 L581 789 Q588 787 586 797 L567 806 L528 840 Q496 881 480 866 Z',
        keel: [284, 880, 675, 846], cleanY: 758, patch: [266, 785, 432, 101],
        drift: 31, heave: 13,
      },
      fall: {
        top: 447,
        bot: 718,
        lip: 20,
        poly: [
          [556, 446], [598, 441], [636, 446], [648, 468], [646, 520],
          [642, 580], [640, 630], [646, 672], [660, 702], [668, 720],
          [648, 732], [574, 736], [516, 728], [504, 708], [514, 680],
          [528, 648], [536, 600], [544, 540], [550, 490], [554, 464],
        ],
        mist: { x: 578, y: 720, rx: 86, ry: 32 },
      },
      birds: [
        {
          pivot: [678, 250],
          neckY: 256,
          fillFrom: [618, 214, 16, 20],
          neck: [
            [649, 232], [663, 222], [684, 220], [694, 231],
            [700, 236], [702, 261], [649, 261],
          ],
          head: [
            [694, 199], [704, 200], [710, 203], [714, 207], [716, 212],
            [716, 218], [716, 224], [714, 230], [712, 234], [709, 237],
            [707, 237], [709, 232], [701, 235], [700, 242], [698, 247], [695, 252], [684, 253], [672, 250],
            [664, 245], [658, 239], [655, 233], [655, 227], [657, 221],
            [660, 215], [664, 209], [670, 205], [677, 202], [685, 200],
          ],
          cover: [
            [694, 198], [705, 199], [711, 202], [715, 206], [717, 212],
            [717, 218], [717, 224], [715, 230], [713, 234], [710, 237],
            [705, 240], [701, 243], [698, 248], [695, 253], [684, 254], [671, 251],
            [663, 246], [657, 240], [654, 233], [654, 227], [656, 221],
            [659, 215], [663, 208], [669, 204], [676, 201], [685, 199],
          ],
          turn: 1,
        },
        {
          pivot: [772, 250],
          neckY: 256,
          fillFrom: [794, 210, 10, 12],
          neck: [
            [752, 244], [757, 242], [762, 228], [778, 223],
            [791, 227], [809, 236], [809, 262], [751, 262],
          ],
          head: [
            [754, 207], [765, 207], [773, 209], [780, 212], [786, 216],
            [788, 221], [793, 226], [798, 230], [803, 234], [804, 236],
            [798, 240], [790, 244], [782, 248], [774, 252], [764, 253],
            [754, 245], [750, 242], [742, 240], [743, 245], [740, 245], [737, 243], [734, 240],
            [732, 235], [732, 228], [732, 226], [733, 220], [736, 214],
            [740, 210], [746, 208],
          ],
          cover: [
            [753, 206], [765, 206], [773, 208], [781, 211], [787, 215],
            [793, 220], [799, 224], [804, 228], [807, 232], [805, 236],
            [799, 240], [791, 245], [783, 249], [774, 253], [764, 254],
            [753, 251], [747, 248], [741, 246], [736, 244], [733, 241],
            [731, 235], [731, 228], [731, 226], [732, 220], [735, 213],
            [739, 209], [745, 207],
          ],
          turn: -1,
        },
      ],
      dew: {
        tip: [661, 1322],
        drop: [661, 1330],
        rx: 10.4,
        ry: 13.6,
        fill: [29, 19, 2],
        rims: [[653, 1315, 5, 7], [664, 1315, 5, 7], [652, 1336, 20, 8]],
        leaf: [
          [656, 1302], [670, 1302], [668, 1310], [666, 1314], [664, 1318],
          [662, 1321], [661, 1322], [659, 1320], [658, 1316], [657, 1311],
          [656, 1306],
        ],
        vein: [
          [801, 1122], [769, 1161], [736, 1206], [703, 1237], [682, 1268],
          [666, 1294], [661, 1318],
        ],
      },
    },
  };

  const nature = {
    mode: 'land',
    img: null,
    cache: null,
    cacheMode: '',
    ready: false,
    heads: [],
    canoe: null,
    lakePlate: null,
    fallSpans: null,
    paths: null,
    birds: [],
    ripples: [],
    mist: [],
    foam: [],
    time: 0,
    bound: false,
  };

  function spec() { return SPECS[nature.mode] || SPECS.land; }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function smooth(t) {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function pathFrom(poly, sx, sy) {
    const p = new Path2D();
    p.moveTo(poly[0][0] * sx, poly[0][1] * sy);
    for (let i = 1; i < poly.length; i++) p.lineTo(poly[i][0] * sx, poly[i][1] * sy);
    p.closePath();
    return p;
  }

  function clipPoly(ctx, poly, sx, sy) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0] * sx, poly[0][1] * sy);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0] * sx, poly[i][1] * sy);
    ctx.closePath();
    ctx.clip();
  }

  function sceneImage() {
    return document.getElementById('scene-img');
  }

  function imageReady(img, mode) {
    if (!img || !img.complete || !img.naturalWidth) return false;
    const s = SPECS[mode];
    return img.naturalWidth === s.w && img.naturalHeight === s.h;
  }

  function bindImage() {
    const img = sceneImage();
    if (!img || nature.bound) return;
    nature.bound = true;
    img.addEventListener('load', () => {
      nature.ready = false;
      prepare(nature.mode);
    });
  }

  function extractBounds(poly, pad) {
    const xs = poly.map(p => p[0]);
    const ys = poly.map(p => p[1]);
    const x0 = Math.floor(Math.min.apply(null, xs) - pad);
    const y0 = Math.floor(Math.min.apply(null, ys) - pad);
    const x1 = Math.ceil(Math.max.apply(null, xs) + pad);
    const y1 = Math.ceil(Math.max.apply(null, ys) + pad);
    return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
  }

  function extractSprite(cache, poly, pad) {
    const {x: x0, y: y0, w, h} = extractBounds(poly, pad);
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(poly[0][0] - x0, poly[0][1] - y0);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0] - x0, poly[i][1] - y0);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(cache, -x0, -y0);
    return { canvas: c, x: x0, y: y0, w: c.width, h: c.height };
  }

  function polySpan(poly, y) {
    const xs = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        const u = (y - a[1]) / ((b[1] - a[1]) || 1);
        xs.push(a[0] + (b[0] - a[0]) * u);
      }
    }
    if (xs.length < 2) return null;
    let x0 = xs[0];
    let x1 = xs[0];
    for (let i = 1; i < xs.length; i++) {
      if (xs[i] < x0) x0 = xs[i];
      if (xs[i] > x1) x1 = xs[i];
    }
    return { x0, x1 };
  }

  function buildFallSpans(s) {
    const spans = new Array(s.h);
    for (let y = 0; y < s.h; y++) spans[y] = polySpan(s.fall.poly, y + 0.5);
    return spans;
  }

  function fadeHeadSprite(spr, neckY) {
    const c = makeCanvas(spr.w, spr.h);
    const ctx = c.getContext('2d');
    ctx.drawImage(spr.canvas, 0, 0);
    const fadeTop = Math.max(0, neckY - 13 - spr.y);
    const g = ctx.createLinearGradient(0, fadeTop, 0, spr.h);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.4, 'rgba(0,0,0,0.96)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, spr.w, spr.h);
    spr.canvas = c;
    return spr;
  }

  function birdPose(i, t) {
    const dir = spec().birds[i].turn;
    const phase = i === 0 ? 0 : Math.PI;
    const nod = Math.sin(t * (i === 0 ? 2.38 : 2.12) + phase);
    const turn = Math.sin(t * (i === 0 ? 3.42 : 3.08) + phase);
    const mix = clamp(nod * 0.86 + turn * 0.22, -1, 1);
    const peak = (i === 0 ? 18.6 : 17.8) * Math.PI / 180;
    return {
      angle: mix * peak * dir,
      dx: -Math.abs(mix) * 4.2 * dir,
      dy: mix * (i === 0 ? 3.6 : 3.3),
      phase: mix >= 0.18 ? 'nod' : mix <= -0.18 ? 'look' : 'move',
    };
  }

  function prepareBird(bird) {
    const sprite = fadeHeadSprite(extractSprite(nature.cache, bird.head, 1), bird.neckY);
    // The canopy and shoulders stay fixed. Blend both sides of the clearing
    // behind the bird once, so no cutout follows the beak when it turns.
    const {x, y, w, h} = extractBounds(bird.cover, 7);
    const back = makeCanvas(w, h);
    const ctx = back.getContext('2d');
    ctx.translate(-x, -y);
    const outline = pathFrom(bird.cover, 1, 1);
    ctx.lineJoin = 'round';
    ctx.fill(outline);
    for (let edge = 12; edge >= 3; edge--) {
      ctx.lineWidth = edge;
      ctx.globalAlpha = edge === 3 ? 1 : .12 * (13 - edge) / 2;
      ctx.stroke(outline);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(nature.cache, ...bird.fillFrom, x, y, w, h);
    const inner = makeCanvas(w, h);
    const canopy = inner.getContext('2d');
    const gapX = nature.mode === 'land' ? 1329 : 719;
    canopy.drawImage(nature.cache, gapX, y + h * .4, 11, 17, 0, 0, w, h);
    canopy.globalCompositeOperation = 'destination-in';
    const left = bird.turn === 1;
    const fade = canopy.createLinearGradient(left ? 0 : w, 0, left ? w : 0, 0);
    fade.addColorStop(.22, 'transparent');
    fade.addColorStop(.78, '#000');
    canopy.fillStyle = fade;
    canopy.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(inner, x, y);
    ctx.globalCompositeOperation = 'source-over';
    clipPoly(ctx, bird.neck, 1, 1);
    ctx.drawImage(nature.cache, 0, 0);
    sprite.back = {canvas: back, x, y, w, h};
    return sprite;
  }

  function pointOnVein(vein, u) {
    const t = clamp(u, 0, 1) * (vein.length - 1);
    const i = Math.min(vein.length - 2, Math.floor(t));
    const f = t - i;
    return [lerp(vein[i][0], vein[i + 1][0], f), lerp(vein[i][1], vein[i + 1][1], f)];
  }

  function seedActors() {
    const s = spec();
    nature.birds = s.birds.map(() => ({
      angle: 0,
      dx: 0,
      dy: 0,
      phase: 'move',
    }));
    nature.ripples = Array.from({ length: 5 }, (_, i) => spawnRipple(i * 0.4));
    nature.mist = Array.from({ length: 16 }, () => ({
      x: rand(-1, 1), y: rand(0, 1), r: rand(0.45, 1.15), a: rand(0.05, 0.12),
      vx: rand(-0.08, 0.08), vy: rand(-0.12, -0.03), life: rand(0, 1),
    }));
    nature.foam = Array.from({ length: 18 }, () => ({
      x: rand(-1, 1), y: rand(0, 1), r: rand(0.4, 1.1), a: rand(0.08, 0.2),
      vy: rand(0.15, 0.4), life: rand(0, 1),
    }));
  }

  function spawnRipple(delay) {
    const s = spec();
    const lake = s.lake;
    return {
      x: rand(lake.poly[0][0] + 80, lake.poly[6][0] - 40),
      y: rand(lake.y0 + 40, lake.y1 - 30),
      r: rand(2, 8),
      max: rand(18, 36),
      a: rand(0.08, 0.16),
      wait: delay || 0,
    };
  }

  function prepare(mode) {
    nature.mode = mode || nature.mode;
    bindImage();
    const img = sceneImage();
    if (!imageReady(img, nature.mode)) {
      nature.ready = false;
      return false;
    }
    if (nature.ready && nature.cacheMode === nature.mode && nature.img === img) return true;
    const s = spec();
    const cache = makeCanvas(s.w, s.h);
    const cctx = cache.getContext('2d');
    cctx.drawImage(img, 0, 0, s.w, s.h);
    nature.img = img;
    nature.cache = cache;
    nature.cacheMode = nature.mode;
    nature.heads = s.birds.map(prepareBird);
    prepareCanoe(cache, s.boat);
    nature.fallSpans = buildFallSpans(s);
    nature.ready = true;
    seedActors();
    return true;
  }

  function rebuildPaths(w, h) {
    const s = spec();
    const sx = w / s.w;
    const sy = h / s.h;
    nature.paths = {
      sx, sy, w, h,
      lake: pathFrom(s.lake.poly, sx, sy),
      fall: pathFrom(s.fall.poly, sx, sy),
      occluders: s.occluders.map(p => pathFrom(p, sx, sy)),
      heads: s.birds.map(b => pathFrom(b.head, sx, sy)),
      dewCover: null,
      leaf: pathFrom(s.dew.leaf, sx, sy),
    };
  }

  function drawCache(ctx, sx, sy) {
    ctx.drawImage(nature.cache, 0, 0, spec().w, spec().h, 0, 0, spec().w * sx, spec().h * sy);
  }

  function restoreOccluders(ctx) {
    const s = spec();
    const p = nature.paths;
    s.occluders.forEach(poly => {
      ctx.save();
      clipPoly(ctx, poly, p.sx, p.sy);
      drawCache(ctx, p.sx, p.sy);
      ctx.restore();
    });
  }

  function drawLake(ctx, t) {
    const s = spec();
    const p = nature.paths;
    const lake = s.lake;
    ctx.save();
    clipPoly(ctx, lake.poly, p.sx, p.sy);

    const y0 = lake.y0;
    const y1 = lake.y1;
    const step = 1;
    for (let y = y0; y < y1; y += step) {
      const ny = (y - y0) / (y1 - y0);
      const persp = 0.28 + ny * 0.92;
      const wave = (
        Math.sin(y * 0.048 + t * 2.15) * 2.35 +
        Math.sin(y * 0.021 - t * 1.35) * 3.15 +
        Math.sin(y * 0.093 + t * 2.85) * 1.15 +
        Math.sin(y * 0.011 + t * 0.75) * 1.55
      ) * persp;
      const xoff = (
        Math.sin(y * 0.051 + t * 1.7) * 0.85 +
        Math.sin(y * 0.12 - t * 2.1) * 0.35
      ) * persp;
      const srcY = clamp(y + wave, 0, s.h - 2.2);
      ctx.drawImage(
        nature.lakePlate,
        0, srcY - lake.y0, s.w, 2.2,
        xoff * p.sx, y * p.sy, s.w * p.sx, 2.15 * p.sy
      );
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 11; i++) {
      const ny = 0.12 + (i / 11) * 0.78;
      const y = lerp(y0 + 8, y1 - 10, ny);
      const persp = 0.35 + ny * 0.8;
      const flow = (t * (18 + i * 3.4) + i * 47) % (s.w * 0.72);
      const x = s.lake.poly[0][0] + 40 + flow;
      const yy = y + Math.sin(t * 1.8 + i) * 2.2 * persp;
      const rx = (16 + i * 1.4) * persp;
      const ry = (1.1 + ny * 1.3) * persp;
      const g = ctx.createRadialGradient(x * p.sx, yy * p.sy, 0, x * p.sx, yy * p.sy, rx * p.sx);
      const a = 0.07 + 0.04 * Math.sin(t * 2.2 + i * 0.7);
      g.addColorStop(0, 'rgba(236,250,255,' + a + ')');
      g.addColorStop(1, 'rgba(180,230,230,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x * p.sx, yy * p.sy, rx * p.sx, ry * p.sy, -0.04, 0, Math.PI * 2);
      ctx.fill();
    }

    nature.ripples.forEach(rp => {
      const fade = 1 - rp.r / rp.max;
      if (fade <= 0) return;
      ctx.strokeStyle = 'rgba(214,242,238,' + (rp.a * fade) + ')';
      ctx.lineWidth = Math.max(0.8, 1.1 * p.sx);
      ctx.beginPath();
      ctx.ellipse(rp.x * p.sx, rp.y * p.sy, rp.r * p.sx, rp.r * 0.34 * p.sy, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Separate the solid boat from its reflection once. The lake must not
  // contain a second, stationary canoe when the animated one drifts away.
  function prepareCanoe(image, boat) {
    const [x, y, w, h] = boat.patch;
    const {y0, y1} = spec().lake;
    const hull = new Path2D(boat.hull);
    const paddle = new Path2D(boat.paddle);
    const sprite = makeCanvas(w, h);
    const cut = sprite.getContext('2d');
    cut.translate(-x, -y);
    for (const path of [hull, paddle]) {
      cut.save();
      cut.clip(path);
      cut.drawImage(image, 0, 0);
      cut.restore();
    }
    nature.canoe = sprite;
    const plate = makeCanvas(image.width, y1 - y0 + 10);
    const water = plate.getContext('2d');
    water.translate(0, -y0);
    water.drawImage(image, 0, 0);
    // Borrow the same columns of reflected light from above the gunwale.
    // Feather the replacement vertically and keep the undisturbed lake.
    const margin = 30;
    const replacement = makeCanvas(w + 2 * margin, h + 60);
    const r = replacement.getContext('2d');
    const band = y - boat.cleanY;
    const rw = replacement.width;
    for (let row = 0; row < replacement.height; row++) {
      const offset = Math.abs(((row + 3) * .87) % (2 * band) - band);
      const shear = 6 * Math.sin(row * .23) + 2 * Math.sin(row * 1.87);
      r.drawImage(image, x - margin + shear, boat.cleanY + offset, rw, 1, 0, row, rw, 1);
      r.globalAlpha = smooth((row - h * .55) / (h * .51));
      r.drawImage(image, x - margin - shear, y + h + 22 + Math.abs(row - h) * .42, rw, 1, 0, row, rw, 1);
      r.globalAlpha = 1;
    }
    r.globalCompositeOperation = 'destination-in';
    const feather = (gradient, a, b) => {
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(a, '#000');
      gradient.addColorStop(b, '#000');
      gradient.addColorStop(1, 'transparent');
      r.fillStyle = gradient;
      r.fillRect(0, 0, rw, replacement.height);
    };
    feather(r.createLinearGradient(0, 0, rw, 0), margin / rw, 1 - margin / rw);
    feather(r.createLinearGradient(0, 0, 0, replacement.height), 12 / replacement.height, (h + 10) / replacement.height);
    water.drawImage(replacement, x - margin, y - 12);
    nature.lakePlate = plate;
  }

  function drawBoat(ctx, t) {
    const b = spec().boat;
    const [x, y] = b.patch;
    const [ax, ay, bx, by] = b.keel;
    const cx = (ax + bx) / 2, cy = (ay + by) / 2;
    const span = Math.hypot(bx - ax, by - ay);
    // Two travelling waves sampled at the stern and bow give related,
    // but not identical, pitch and vertical displacement.
    const swell = phase => b.heave * (Math.sin(t * 2.24 + phase)
      + .28 * Math.sin(t * 3.49 - 1.7 * phase + .35));
    const stern = swell(-.72), bow = swell(.72);
    const dx = b.drift * (.88 * Math.sin(t * 1.02) + .12 * Math.sin(t * 2.1));
    const dy = (stern + bow) / 2;
    const pitch = Math.atan2(bow - stern, span);
    ctx.save();
    ctx.scale(nature.paths.sx, nature.paths.sy);
    ctx.translate(cx + dx, cy + dy);
    ctx.rotate(pitch);
    ctx.save();
    const tilt = Math.atan2(by - ay, bx - ax);
    ctx.rotate(tilt);
    ctx.scale(1, .115);
    const shade = ctx.createRadialGradient(0, 14, 0, 0, 14, span * .58);
    shade.addColorStop(0, 'rgba(5,24,22,.74)');
    shade.addColorStop(.76, 'rgba(7,31,27,.42)');
    shade.addColorStop(1, 'rgba(10,25,24,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(-span, -span, 2 * span, 2 * span);
    ctx.restore();
    // Mirror the hull about its moving waterline in small wavelets.
    ctx.save();
    ctx.translate(0, -3);
    ctx.rotate(1.78 * tilt);
    ctx.scale(1, -.78);
    const h = nature.canoe.height;
    for (let r = 0; r < h; r += 2) {
      const depth = 1 - r / h;
      const shift = (3 + 7 * depth) * Math.sin(1.38 * r + 3 * t);
      ctx.globalAlpha = .66 * (1 - depth) ** 1.35;
      ctx.drawImage(nature.canoe, 0, r, nature.canoe.width, 2.4,
        x - cx + shift, y - cy + r + 1, nature.canoe.width, 2.4);
    }
    ctx.restore();
    for (const end of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const phase = (t * .66 + j / 3 + end * .08 + 1) % 1;
        ctx.strokeStyle = 'rgba(209,255,236,' + (.46 * Math.sin(Math.PI * phase)) + ')';
        ctx.lineWidth = 1.3 - .6 * phase;
        ctx.beginPath();
        ctx.ellipse(end * span * .49, end * (by - ay) * .5 + 2,
          7 + phase * 46, 1 + phase * 6, -.06, end > 0 ? -1.45 : 1.1, end > 0 ? 1.9 : 4.2);
        ctx.stroke();
      }
    }
    ctx.drawImage(nature.canoe, x - cx, y - cy);
    ctx.restore();
  }

  function fallWidth(s, y) {
    const u = clamp((y - s.fall.top) / (s.fall.bot - s.fall.top), 0, 1);
    const topW = s.w < 1000 ? 34 : 32;
    const botW = s.w < 1000 ? 62 : 58;
    return lerp(topW, botW, u * u * 0.35 + u * 0.65);
  }

  function drawFall(ctx, t) {
    const s = spec();
    const p = nature.paths;
    const fall = s.fall;
    const spans = nature.fallSpans;
    ctx.save();
    clipPoly(ctx, fall.poly, p.sx, p.sy);
    ctx.imageSmoothingEnabled = true;

    for (let sheet = 0; sheet < 7; sheet++) {
      const speed = 70 + sheet * 16;
      const y = fall.top + 8 + ((t * speed + sheet * 37) % (fall.bot - fall.top - 16));
      const span = spans[clamp(Math.round(y), 0, s.h - 1)];
      if (!span) continue;
      const hBand = 18 + sheet * 2;
      const g = ctx.createLinearGradient(0, (y - hBand) * p.sy, 0, (y + hBand) * p.sy);
      const a = 0.13 + 0.05 * Math.sin(t * 2.4 + sheet);
      g.addColorStop(0, 'rgba(210,232,240,0)');
      g.addColorStop(0.5, 'rgba(236,248,255,' + a + ')');
      g.addColorStop(1, 'rgba(180,214,226,0)');
      ctx.fillStyle = g;
      ctx.fillRect(span.x0 * p.sx, (y - hBand) * p.sy, (span.x1 - span.x0) * p.sx, hBand * 2 * p.sy);
    }

    ctx.globalCompositeOperation = 'source-over';
    for (let sheet = 0; sheet < 5; sheet++) {
      const speed = 58 + sheet * 14;
      const y = fall.top + 10 + ((t * speed + sheet * 51) % (fall.bot - fall.top - 20));
      const span = spans[clamp(Math.round(y), 0, s.h - 1)];
      if (!span) continue;
      const hBand = 14 + sheet;
      const g = ctx.createLinearGradient(0, (y - hBand) * p.sy, 0, (y + hBand) * p.sy);
      const a = 0.08 + 0.03 * Math.sin(t * 1.8 + sheet);
      g.addColorStop(0, 'rgba(18,42,48,0)');
      g.addColorStop(0.5, 'rgba(18,42,48,' + a + ')');
      g.addColorStop(1, 'rgba(18,42,48,0)');
      ctx.fillStyle = g;
      ctx.fillRect(span.x0 * p.sx, (y - hBand) * p.sy, (span.x1 - span.x0) * p.sx, hBand * 2 * p.sy);
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let layer = 0; layer < 5; layer++) {
      const n = 14 + layer * 4;
      for (let i = 0; i < n; i++) {
        const seed = i * 17.3 + layer * 9.1;
        const u = ((t * (0.62 + layer * 0.2) + i / n) % 1);
        const y = lerp(fall.top + 6, fall.bot - 6, u * u * 0.28 + u * 0.72);
        const accel = u * u;
        const span = spans[clamp(Math.round(y), 0, s.h - 1)];
        const cx = span ? (span.x0 + span.x1) * 0.5 : s.fall.mist.x;
        const half = span ? (span.x1 - span.x0) * (0.22 + layer * 0.06) : fallWidth(s, y) * 0.3;
        const x = cx + Math.sin(seed + t * 3.4 + y * 0.08) * half;
        const len = 12 + accel * 24 + layer * 4;
        const w = 1.05 + layer * 0.65 + accel * 1.3;
        const a = (0.11 + layer * 0.035) * (0.55 + 0.45 * Math.sin(t * 6 + seed));
        const g = ctx.createLinearGradient(x * p.sx, (y - len) * p.sy, x * p.sx, (y + 4) * p.sy);
        g.addColorStop(0, 'rgba(230,244,255,0)');
        g.addColorStop(0.4, 'rgba(236,248,255,' + a + ')');
        g.addColorStop(1, 'rgba(200,230,245,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = w * p.sx;
        ctx.beginPath();
        ctx.moveTo(x * p.sx, (y - len) * p.sy);
        ctx.quadraticCurveTo(
          (x + Math.sin(t * 4 + seed) * 1.6) * p.sx,
          (y - len * 0.4) * p.sy,
          (x + wobbleX(t, seed)) * p.sx,
          y * p.sy
        );
        ctx.stroke();
      }
    }

    nature.foam.forEach(f => {
      const y = fall.bot - 10 + f.y * 18;
      const x = s.fall.mist.x + f.x * s.fall.mist.rx * 0.7;
      const g = ctx.createRadialGradient(x * p.sx, y * p.sy, 0, x * p.sx, y * p.sy, f.r * 10 * p.sx);
      g.addColorStop(0, 'rgba(236,248,255,' + f.a + ')');
      g.addColorStop(1, 'rgba(220,240,245,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x * p.sx, y * p.sy, f.r * 10 * p.sx, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const mist = s.fall.mist;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    nature.mist.forEach(m => {
      const x = mist.x + m.x * mist.rx;
      const y = mist.y + m.y * mist.ry;
      const rr = m.r * 16;
      const g = ctx.createRadialGradient(x * p.sx, y * p.sy, 0, x * p.sx, y * p.sy, rr * p.sx);
      g.addColorStop(0, 'rgba(226,240,236,' + m.a + ')');
      g.addColorStop(1, 'rgba(226,240,236,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x * p.sx, y * p.sy, rr * p.sx, rr * 0.62 * p.sy, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function wobbleX(t, seed) {
    return Math.sin(t * 3.1 + seed) * 1.4;
  }

  function drawBirds(ctx) {
    const s = spec();
    const p = nature.paths;
    s.birds.forEach((bird, i) => {
      const state = nature.birds[i] || { angle: 0, dx: 0, dy: 0 };
      const spr = nature.heads[i];
      if (!spr) return;

      const back = spr.back;
      ctx.drawImage(back.canvas, back.x * p.sx, back.y * p.sy, back.w * p.sx, back.h * p.sy);

      ctx.save();
      ctx.translate(
        (bird.pivot[0] + (state.dx || 0)) * p.sx,
        (bird.pivot[1] + (state.dy || 0)) * p.sy
      );
      ctx.rotate(state.angle || 0);
      ctx.drawImage(
        spr.canvas,
        (spr.x - bird.pivot[0]) * p.sx,
        (spr.y - bird.pivot[1]) * p.sy,
        spr.w * p.sx,
        spr.h * p.sy
      );
      ctx.restore();
    });
  }

  function restoreLeafTip(ctx) {
    const p = nature.paths;
    ctx.save();
    clipPoly(ctx, spec().dew.leaf, p.sx, p.sy);
    drawCache(ctx, p.sx, p.sy);
    ctx.restore();
  }

  function coverOriginalDrop(ctx) {
    const p = nature.paths;
    const dew = spec().dew;
    const fill = dew.fill;
    const cx = dew.drop[0] * p.sx;
    const cy = dew.drop[1] * p.sy;
    const rx = (dew.rx + 2.2) * p.sx;
    const ry = (dew.ry + 2.2) * p.sy;
    const radius = Math.max(rx, ry);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / radius, ry / radius);
    const grad = ctx.createRadialGradient(0, 0, radius * 0.9, 0, 0, radius);
    const rgb = fill[0] + ',' + fill[1] + ',' + fill[2];
    grad.addColorStop(0, 'rgba(' + rgb + ',1)');
    grad.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    restoreLeafTip(ctx);
    ctx.save();
    ctx.fillStyle = 'rgb(' + fill[0] + ',' + fill[1] + ',' + fill[2] + ')';
    dew.rims.forEach(box => {
      ctx.fillRect(box[0] * p.sx, box[1] * p.sy, box[2] * p.sx, box[3] * p.sy);
    });
    ctx.restore();
    restoreLeafTip(ctx);
  }

  // The thinner the neck becomes, the more of the droplet hangs below
  // its centre. Once released the bead rounds off under surface tension.
  function waterBead(ctx, x, y, radius, height, thread, opacity) {
    const p = nature.paths;
    ctx.save();
    ctx.translate(x * p.sx, y * p.sy);
    ctx.scale(radius * p.sx, height * p.sy);
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.moveTo(0, -1 - thread);
    ctx.bezierCurveTo(.54 * (1 - thread), -1, 1, -.65, 1, .04);
    ctx.bezierCurveTo(1, .56, .6, 1, 0, 1);
    ctx.bezierCurveTo(-.6, 1, -1, .56, -1, .04);
    ctx.bezierCurveTo(-1, -.65, -.54 * (1 - thread), -1, 0, -1 - thread);
    const glass = ctx.createLinearGradient(0, -1, .26, 1);
    glass.addColorStop(0, 'rgba(231,255,235,.72)');
    glass.addColorStop(.31, 'rgba(47,78,66,.58)');
    glass.addColorStop(.56, 'rgba(10,27,36,.49)');
    glass.addColorStop(.8, 'rgba(88,170,205,.46)');
    glass.addColorStop(1, 'rgba(245,255,249,.95)');
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.lineWidth = .09;
    ctx.strokeStyle = 'rgba(245,254,220,.75)';
    ctx.stroke();
    ctx.clip();
    const rim = ctx.createRadialGradient(-.14, -.16, .28, 0, 0, 1);
    rim.addColorStop(0, 'rgba(18,42,49,0)');
    rim.addColorStop(.72, 'rgba(99,194,192,.12)');
    rim.addColorStop(.91, 'rgba(255,209,68,.42)');
    rim.addColorStop(1, 'rgba(255,255,235,.79)');
    ctx.fillStyle = rim;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.fillStyle = '#fcfff4';
    ctx.beginPath();
    ctx.ellipse(-.44, -.55, .26, .115, -.78, 0, Math.PI * 2);
    ctx.moveTo(.505, -.29);
    ctx.ellipse(.43, -.29, .075, .075, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(.18, .68, .56, .18, -.33, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDew(ctx) {
    const {dew, h} = spec();
    const t = nature.time;
    const [tipX, tipY] = dew.tip;
    const period = 1.78;
    const age = (t + .95) % period;
    const u = age / period;
    coverOriginalDrop(ctx);

    // Two rivulets are offset by one release, so one always feeds the tip.
    for (let i = 0; i < 2; i++) {
      const f = ((t + .95) / (period * 2) + i / 2 + .14) % 1;
      const [vx, vy] = pointOnVein(dew.vein, .28 * f + .72 * f * f);
      const radius = 5.8 + f * 3.2;
      const offset = (i ? 15 : -10) * Math.sin(f * Math.PI);
      waterBead(ctx, vx + offset, vy, radius, radius * 1.29, 0, smooth(f * 9));
    }

    const size = Math.sqrt(u);
    const stretch = smooth((u - .62) / .38);
    const r = dew.rx * (nature.mode === 'port' ? 1.5 : 1.22);
    const width = r * (.37 + .68 * size - .19 * stretch);
    const height = r * (.38 + .75 * size + .28 * stretch);
    const thread = stretch * .87;
    const x = tipX + Math.sin(t * 5) * 1.7;
    waterBead(ctx, x, tipY + height * (.76 + thread), width, height, thread, 1);

    // The following bead is already growing while this one is falling.
    const fallY = tipY + r * 2.30 + 31 * age + 510 * age * age;
    if (fallY < h + 30) {
      const fallX = tipX + Math.sin((t - age) * 5) * 1.7;
      const recoil = Math.exp(-age * 9) * Math.cos(age * 28);
      waterBead(ctx, fallX, fallY, r * (.93 - .07 * recoil), r * (1 + .41 * recoil), 0, 1);
      if (age > .06 && age < .47) {
        waterBead(ctx, fallX + 1, tipY + 5 + 5 * age + 430 * age * age, 2.9, 3.4, 0, .89);
      }
    }
    restoreLeafTip(ctx);
  }

  function stepBirds(dt) {
    const t = nature.time;
    nature.birds.forEach((b, i) => {
      const pose = birdPose(i, t);
      b.angle = pose.angle;
      b.dx = pose.dx;
      b.dy = pose.dy;
      b.phase = pose.phase;
    });
  }

  function stepWorld(dt) {
    nature.ripples.forEach((rp, i) => {
      if (rp.wait > 0) { rp.wait -= dt; return; }
      rp.r += dt * 14;
      if (rp.r > rp.max) nature.ripples[i] = spawnRipple(rand(0.4, 1.6));
    });
    nature.mist.forEach(m => {
      m.life += dt * 0.35;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life > 1 || m.y < -0.2) {
        m.x = rand(-1, 1);
        m.y = rand(0.4, 1.1);
        m.life = 0;
      }
    });
    nature.foam.forEach(f => {
      f.life += dt * 0.8;
      f.y += f.vy * dt;
      f.x += Math.sin(nature.time * 3 + f.r * 8) * dt * 0.15;
      if (f.life > 1) {
        f.x = rand(-1, 1);
        f.y = rand(0, 0.3);
        f.life = 0;
      }
    });
  }

  function draw(ctx, w, h, t, dt, paused) {
    if (!prepare(nature.mode)) return false;
    if (!nature.paths || nature.paths.w !== w || nature.paths.h !== h) rebuildPaths(w, h);
    if (!paused && dt > 0) {
      nature.time += dt;
      stepBirds(dt);
      stepWorld(dt);
    }
    const clock = nature.time;
    drawLake(ctx, clock);
    drawFall(ctx, clock);
    drawBoat(ctx, clock);
    restoreOccluders(ctx);
    drawBirds(ctx);
    drawDew(ctx);
    return true;
  }

  global.RainNature = {
    prepare,
    draw,
    setMode(mode) {
      if (nature.mode !== mode) {
        nature.mode = mode;
        nature.ready = false;
        nature.paths = null;
      }
      prepare(nature.mode);
    },
    resize() {
      nature.paths = null;
    },
    resetClock() {
      nature.time = 0;
    },
    destroy() {
      nature.ready = false;
      nature.cache = null;
      nature.heads = [];
      nature.canoe = nature.lakePlate = null;
      nature.fallSpans = null;
      nature.paths = null;
    },
    snapshot() {
      return {
        ready: nature.ready,
        time: nature.time,
        birds: nature.birds.map(b => ({ angle: b.angle, phase: b.phase })),
        dew: nature.time,
      };
    },
  };
})(window);
