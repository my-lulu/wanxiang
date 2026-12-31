(() => {
  'use strict';

  const SWATCH = {
    turquoise: {
      蓝系: ['#9ec9d4', '#4a9aaf', '#2B6E75'],
      蓝绿: ['#7eb8a8', '#3f8f7c', '#2f6f62'],
      浅色系: ['#e4eef0', '#c5dbe0', '#b7d0c8'],
      特色色: ['#c9bc62', '#8aaa62', '#d8c98a', '#6a9470'],
    },
    nanhong: {
      柿子红: ['#d4654a', '#b23a2f', '#8e2c24'],
      樱桃红: ['#e07068', '#c43b3b', '#a83232'],
      冰飘: ['#f4eeea', '#d4654a', '#f7f3f0', '#b23a2f'],
      锦红: ['#b83a32', '#d4784a', '#8e2a28', '#c45a48'],
    },
    beeswax: {
      白蜜: ['#f4f0e6', '#e6dfcc', '#d8d0b8'],
      白花蜜: ['#f7f2e6', '#efe4c4', '#e0d0a4'],
      鸡油黄: ['#efc24a', '#d9a024', '#c48816'],
      鹅黄: ['#f3de86', '#e8cc62', '#f6e8a4'],
      金绞蜜: ['#e0b040', '#c88820', '#f0d890', '#a86c18'],
    },
    'hetian-jade': {
      白玉: ['#f7f5ec', '#eceadf', '#e2e1d3'],
      青白玉: ['#dfe5da', '#cdd8cb', '#bccbbb'],
      青玉: ['#a3b29c', '#84977f', '#667a64'],
      碧玉: ['#5c8a4e', '#3c6a36', '#264a28'],
      翠青玉: ['#eef0e6', '#eef0e6', '#4fa86a', '#3c9458', '#eef0e6'],
      糖玉: ['#c98a4b', '#a8622e', '#7e4220'],
      墨玉: ['#5a5c5a', '#343634', '#1c1d1c'],
      黄玉: ['#ecd58a', '#d9b85a', '#c09a3a'],
    },
    jadeite: {
      绿色: ['#8fd3a6', '#2fa866', '#0b7a45'],
      紫罗兰: ['#dccbea', '#b79bd2', '#8f6fb3'],
      飘花: ['#e6f0ea', '#3fae78', '#e6f0ea', '#3c9c8c', '#e6f0ea'],
      红黄翡: ['#e6b54a', '#d27a2c', '#a8402a'],
      无色白冰: ['#f4f8f7', '#e2ebe9', '#f7faf9'],
    },
  };

  const JADE_DETAIL = {
    'hetian-jade': 'color',
    jadeite: 'texture',
  };

  const NOTES = [
    {
      gem: 'turquoise',
      title: '绿松石入门图鉴 01｜看懂瓷度、颜色和铁线',
      url: 'https://www.xiaohongshu.com/explore/6b30d0360000000006026443',
    },
    {
      gem: 'turquoise',
      title: '绿松石入门图鉴 02｜产区、损耗与行话',
      url: 'https://www.xiaohongshu.com/explore/6b30dd49000000001100c3fa',
    },
    {
      gem: 'nanhong',
      title: '南红图鉴｜先看懂再买',
      url: 'https://www.xiaohongshu.com/explore/6b32710f000000001201f86d',
    },
    {
      gem: 'beeswax',
      title: '深度讲解“蜜蜡”｜10 张图一次讲透',
      url: 'https://www.xiaohongshu.com/explore/6b3319ea000000002903fa20',
    },
  ];

  const STONE = 'M22 58 C18 38 30 18 52 16 C76 14 96 26 98 46 C100 68 86 88 62 92 C38 96 26 80 22 58 Z';

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function svgWrap(markup, cls, label) {
    const box = el('div', cls);
    box.innerHTML = markup;
    const svg = box.querySelector('svg');
    if (svg) {
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
    }
    if (label) box.setAttribute('aria-label', label);
    return box;
  }

  function svgOpen(w, h) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">';
  }

  function fan(cx, cy, count, length, start, sweep, color, width) {
    let out = '';
    const n = Math.max(2, count);
    for (let i = 0; i < n; i++) {
      const a = start + sweep * (i / (n - 1));
      const x = cx + Math.cos(a) * length;
      const y = cy + Math.sin(a) * length;
      const mx = cx + Math.cos(a) * length * 0.55 + Math.sin(a) * 1.4;
      const my = cy + Math.sin(a) * length * 0.55 - Math.cos(a) * 0.6;
      out += '<path d="M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    return out;
  }

  function stipple(n, x, y, w, h, seed, color, r0) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const px = x + ((i * 47 + seed * 13) % 1000) / 1000 * w;
      const py = y + ((i * 29 + seed * 17) % 1000) / 1000 * h;
      const r = r0 + (i % 4) * 0.18;
      const op = 0.18 + (i % 5) * 0.08;
      out += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r.toFixed(2) + '" fill="' + color + '" opacity="' + op.toFixed(2) + '"/>';
    }
    return out;
  }

  function hatch(n, x, y, w, ang, len, color, width) {
    let out = '';
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const px = x + w * t;
      const py = y + ((i * 7) % 9) - 4;
      out += '<path d="M' + px.toFixed(1) + ' ' + py.toFixed(1) + ' l' + dx.toFixed(1) + ' ' + dy.toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    return out;
  }

  // One sheet per guide: the top half is the cover, the bottom half the detail.
  function sheetMeta(cover, detail, w, h) {
    const half = (pair) => ({ alt: pair[0], caption: pair[1], w: w || 1484, h: h || 1060 });
    return { sheet: true, cover: half(cover), detail: half(detail) };
  }

  const PHOTO_META = {
    turquoise: {
      cover: {
        alt: '绿松石矿脉原石、切开的蓝色切面与成串手串',
        caption: '矿脉、切面与成串。',
        w: 2098,
        h: 749,
      },
      detail: {
        alt: '三块绿松石对照：素面、细网纹、大片褐色围岩',
        caption: '从左到右看素面、细网纹和大片褐色围岩。',
        w: 2098,
        h: 749,
      },
    },
    beeswax: {
      cover: {
        alt: '蜜蜡带皮原料、切开的切片与金黄手串',
        caption: '带皮原料、切片与手串。',
        w: 2098,
        h: 749,
      },
      detail: {
        alt: '三块蜜蜡对照：白花蜜、鸡油黄、金绞蜜',
        caption: '从左到右看白花蜜、鸡油黄与金绞蜜。',
        w: 2098,
        h: 749,
      },
    },
    nanhong: {
      cover: {
        alt: '南红手串、雕件、原石与单珠',
        caption: '南红原石、手串与雕件。图自《南红入门图鉴》。',
        w: 633,
        h: 326,
      },
      colors: {
        shizi: { alt: '柿子红南红手串，红满而透度偏低', name: '柿子红', w: 270, h: 90 },
        yingtao: { alt: '樱桃红南红手串，红色更透、高光更清楚', name: '樱桃红', w: 270, h: 90 },
        bingpiao: { alt: '冰飘南红手串，红块与白底、透明区挨在一起', name: '冰飘', w: 270, h: 90 },
        jinhong: { alt: '锦红南红手串，红里带深浅与纹理变化', name: '锦红', w: 270, h: 90 },
      },
    },
    'hetian-jade': {
      cover: {
        alt: '带黄褐皮色的和田玉原料、露出白色玉肉的切片与荷叶形玉雕',
        caption: '从带皮原料、切片到玉雕，看皮色和玉肉的关系。',
        w: 2098,
        h: 749,
      },
      detail: {
        alt: '三枚和田玉平安扣对照：白玉、青玉、碧玉',
        caption: '从左到右，对照白玉、青玉和碧玉的底色。',
        w: 2098,
        h: 749,
      },
    },
    jadeite: {
      cover: {
        alt: '开窗露出绿色的翡翠原石、带绿色纹理的切片与飘绿手镯',
        caption: '从开窗原石到切片和手镯，看看绿色落在哪里。',
        w: 2098,
        h: 749,
      },
      detail: {
        alt: '三枚翡翠蛋面对照，从左到右颗粒渐细、透光渐强',
        caption: '先看颗粒粗细，再看透光程度。比较时还要留意厚度。',
        w: 2101,
        h: 748,
      },
    },
    'amber': sheetMeta(
      ['开窗露出金黄内里的琥珀原石、透光的琥珀薄片与橙褐色水滴形挂件', '原石开窗、薄片和水滴挂件，先看光怎么透过琥珀。'],
      ['三枚琥珀蛋面对照：柠檬黄、蜜糖色、带乳白云纹的橙褐色', '从左到右，对比柠檬黄、蜜糖色和带乳白云纹的琥珀。']
    ),
    'pearl': sheetMeta(
      ['贝壳里的一颗珍珠、两颗淡粉色散珠与一串白色珍珠项链', '把散珠和整串放在一起，观察光泽与色调是否协调。'],
      ['四颗珍珠对照，从左到右为近圆、扁圆、滴形和巴洛克形', '从左到右，依次为近圆、扁圆、滴形和巴洛克珍珠。']
    ),
    'agarwood': sheetMeta(
      ['带深色油线的沉香原料、一堆细长香片与褐色沉香手串', '原料、香片和手串，能看到的木纹各不相同。'],
      ['沉香木片近看，深色油线沿着浅色木纤维延伸', '沿浅色木纤维看深色油线的走向和分布。']
    ),
    'laoshan-sandalwood': sheetMeta(
      ['带年轮的檀木横切圆片、长方形木方与浅黄褐色木珠手串', '横切面、木方与成串木珠，纹理随取材方向而变。'],
      ['外圈较浅的檀木横切面、纹理顺直的纵切面与卷曲的刨花', '横切面外圈较浅，纵切面上更容易看清纹理走向。']
    ),
    'lobular-red-sandalwood': sheetMeta(
      ['切面橙红的紫檀原料、深红色方木块与紫红色手串', '从橙红切面到紫红珠串，颜色深浅不能单独断年。'],
      ['三块带细纹的紫檀木片并排，从左到右为橙红、深红和紫红', '同一光线下对照橙红、深红与紫红，留意细纹。'],
      1482,
      1062
    ),
    'hainan-huanghuali': sheetMeta(
      ['赤棕色黄花梨木料、系绳的长方素牌与木珠手串', '从木料到素牌和手串，看纹路在不同器形上怎么走。'],
      ['两块黄花梨木面对照，左边波纹舒展，右边纹路绕着节疤转弯', '左边纹理起伏舒展，右边的纹路围绕节疤转弯。']
    ),
    'cypress': sheetMeta(
      ['灰白色扭曲的柏木根料、金黄色打磨瘤疤件与木珠手串', '柏木根料、打磨件与珠串。树种和来源要另外核实。'],
      ['左边是带沟纹和孔洞的灰白风化根料，右边是打磨后的金黄瘤花', '对照灰白风化沟纹与打磨后的瘤花，留意孔隙和裂。']
    ),
    'jiangzhenxiang': sheetMeta(
      ['弯曲的红褐色藤段、细长香片与小碟里的碎料', '藤段、香片和碎料，越细碎越要问清原料来源。'],
      ['左边藤段断口露出参差纤维，右边切片上有深浅色带', '左看断口的纤维，右看切面的深浅色带。']
    ),
    'golden-nanmu': sheetMeta(
      ['楠木原料、带波浪丝光的方木板与金褐色盖盒', '从木料到盖盒，观察丝光在不同切面上的分布。'],
      ['两块金褐色楠木板对照，一块细纹顺直，一块有波浪状明暗', '一边是顺直的细纹，一边是波浪状的明暗变化。']
    ),
    'bodhi': sheetMeta(
      ['长盘里摆着六颗褐色金刚菩提、一串带斑点的星月菩提和三颗乳白菩提根', '金刚、星月和菩提根，先把三种常见的外形认清。'],
      ['三颗菩提近看：沟脊起伏的金刚、带细点和大圆斑的星月、光洁的乳白菩提根', '左看金刚的沟脊，中间的星月有大小斑点，右边的菩提根表面光素。']
    ),
    'walnut': sheetMeta(
      ['两只纹路相近的红褐色文玩核桃并排放在长盘里，旁边有一把木柄软毛刷', '把两只核桃放在同一平面，先比肩高和肚形。'],
      ['文玩核桃的三个角度：宽肩鼓肚的正面、露出凸起合缝的侧面、纹路向中心收拢的底部', '正面看肩肚，侧面沿合缝看边，翻到底部再看脐。']
    ),
    'other-seeds': sheetMeta(
      ['长盘里横放的浅褐色素核、竖放的莲花浮雕核和一串红褐色核雕手串', '从素核、莲花浮雕到成串的核雕，留意图案怎样顺着核形展开。'],
      ['三枚素核对照：两端尖长的橄榄核、布满深沟孔洞的桃核、扁圆平滑的杏核', '从左到右，比较橄榄核的长尖、桃核的深沟和杏核的扁圆轮廓。']
    ),
    'gourd-shells': sheetMeta(
      ['带弯柄的黄色素葫芦、绘有竹枝的橙褐色葫芦，以及开窗并配镂空木盖的葫芦器', '素葫芦、竹纹葫芦与配盖器，挑选时各有看点。'],
      ['葫芦三处近看：弯曲葫芦柄与顶部相接处、收窄的腰身、切开后露出的浅色壳壁', '依次看龙头根部、腰身过渡和开口处的壳壁厚度。']
    ),
    'blended-incense': sheetMeta(
      ['青瓷小碟里的细长木片、陶碗里堆起的褐色香粉和一串深褐色合香珠', '木片、香粉和成珠并排，成品用了哪些香料还得看配方。'],
      ['三颗深褐色合香珠近看，依次可见表面颗粒、居中的圆孔和一道斜向细裂', '左看颗粒，中看孔口，右边这颗的细裂从表面向下延伸。']
    ),
    'cinnabar': sheetMeta(
      ['灰白石基上的红色晶簇、刻有牡丹的红色圆牌和一串红色圆珠手串', '矿物标本、花纹牌和红色手串，需要分别核对成分与成形方式。'],
      ['左边红色晶体的棱面泛着亮光，右边是带穿孔的红色莲花纹圆牌', '左边有晶面反光，右边花纹平整。仅凭红色深浅看不出朱砂含量。']
    ),
    'lacquer': sheetMeta(
      ['带一道红线的黑漆圆盖盒、雕满牡丹的剔红圆盒和一串红黑黄层纹漆珠', '黑漆盖盒、剔红花卉盒和层纹珠串，三种漆面各有看点。'],
      ['三块方形漆板对照：光亮的黑漆面、高低起伏的剔红牡丹、红黑黄相间的犀皮旋纹', '左看素髹的光泽，中看剔红的高低，右看犀皮纹的色层。']
    ),
    'antique-glass': sheetMeta(
      ['青绿与金黄两块琉璃色料、瓣尖泛黄的青绿莲花摆件和金黄色镂空兽纹圆挂件', '对照色料、莲花摆件和镂空挂件，观察光线怎样穿过不同厚度。'],
      ['三块琉璃近看：含细小气泡的黄色料、青绿与黄色交融的流纹、边缘透亮的雾面云纹', '从左到右看气泡、流色和雾面边缘。气泡本身不能证明年代或工艺。']
    ),
  };

  const DEFAULT_SOURCE_LEAD = '下列链接只作背景阅读，买的时候仍以手里这件和证书原文为准。';
  const SOURCE_LEADS = {
    'jade-minerals': DEFAULT_SOURCE_LEAD,
    'organic-gems': DEFAULT_SOURCE_LEAD,
    'wood-incense': '资料可以帮你了解木材与香材。具体到手里这一件，还要核对原料名称、来路和处理记录。',
    'bodhi-seeds': '资料能帮你认识果核和传统做法。挑这一件时，还要看清裂损、修补和处理记录。',
    'craft-misc': '资料能帮你分清材料和工艺。购买时，把成分、制作方式和使用限制逐项核对。',
  };

  function usesSheet(slug) {
    return !!(PHOTO_META[slug] && PHOTO_META[slug].sheet);
  }

  function hasSpecimenArt(slug) {
    return slug === 'turquoise' || slug === 'nanhong' || slug === 'beeswax';
  }

  function photoPack(slug) {
    const pack = window.GemGuidePhotos && window.GemGuidePhotos[slug];
    return pack && typeof pack === 'object' ? pack : null;
  }

  function photoUri(value) {
    return typeof value === 'string' && value.indexOf('data:image/jpeg;base64,') === 0 ? value : '';
  }

  function bindPhoto(img, fig, fallback) {
    img.addEventListener('error', () => {
      fig.classList.add('is-missing');
      if (img.parentNode) img.parentNode.removeChild(img);
      if (fallback && !fig.contains(fallback)) fig.insertBefore(fallback, fig.firstChild);
    });
  }

  function makePhotoImg(src, alt, w, h) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.width = w;
    img.height = h;
    img.decoding = 'async';
    img.draggable = false;
    return img;
  }

  function heroPhoto(slug) {
    const meta = PHOTO_META[slug] && PHOTO_META[slug].cover;
    const pack = photoPack(slug);
    const sheet = usesSheet(slug);
    const src = pack && meta ? photoUri(sheet ? pack.sheet : pack.cover) : '';
    const plain = !hasSpecimenArt(slug);
    if (!src || !meta) {
      if (plain) return null;
      return svgWrap(specimenSvg(slug), 'gs-hero-art', (meta && meta.alt) || slug);
    }
    const fig = el('figure', sheet ? 'gs-hero-photo gs-sheet gs-sheet-top' : 'gs-hero-photo');
    fig.dataset.photo = 'cover';
    const img = makePhotoImg(src, meta.alt, meta.w, meta.h);
    const fallback = plain ? null : svgWrap(specimenSvg(slug), 'gs-hero-art', meta.alt);
    bindPhoto(img, fig, fallback);
    fig.append(img, el('figcaption', '', meta.caption));
    return fig;
  }

  function detailPhoto(slug) {
    const meta = PHOTO_META[slug] && PHOTO_META[slug].detail;
    const pack = photoPack(slug);
    const sheet = usesSheet(slug);
    const src = pack && meta ? photoUri(sheet ? pack.sheet : pack.detail) : '';
    if (!src || !meta) return null;
    const fig = el('figure', sheet ? 'gs-photo gs-photo-detail gs-sheet gs-sheet-bottom' : 'gs-photo gs-photo-detail');
    fig.dataset.photo = 'detail';
    const img = makePhotoImg(src, meta.alt, meta.w, meta.h);
    bindPhoto(img, fig, null);
    fig.append(img, el('figcaption', '', meta.caption));
    return fig;
  }

  function nanhongColors() {
    const pack = photoPack('nanhong');
    const colors = pack && pack.colors;
    const meta = PHOTO_META.nanhong.colors;
    if (!colors || typeof colors !== 'object') return null;
    const keys = ['shizi', 'yingtao', 'bingpiao', 'jinhong'];
    const ready = keys.every((key) => photoUri(colors[key]));
    if (!ready) return null;
    const fig = el('figure', 'gs-photo gs-photo-colors');
    fig.dataset.photo = 'colors';
    const row = el('div', 'gs-photo-row');
    keys.forEach((key) => {
      const item = el('figure', 'gs-photo-swatch');
      item.dataset.color = key;
      const img = makePhotoImg(photoUri(colors[key]), meta[key].alt, meta[key].w, meta[key].h);
      bindPhoto(img, item, null);
      item.append(img, el('figcaption', '', meta[key].name));
      row.append(item);
    });
    fig.append(row, el('figcaption', '', '四色对照：柿子红、樱桃红、冰飘、锦红。图自《南红入门图鉴》。'));
    return fig;
  }

  function specimenSvg(slug) {
    if (slug === 'nanhong') {
      return svgOpen(185, 110) +
        '<defs><clipPath id="gs-nh"><path d="M34 78 C28 58 36 34 58 24 C84 12 124 16 148 34 C168 50 166 76 142 90 C108 106 58 102 38 88 C30 82 32 84 34 78 Z"/></clipPath></defs>' +
        '<path d="M22 84 C18 62 30 36 52 24 C78 10 128 12 156 32 C176 48 176 78 154 94 C122 112 64 108 36 92 C24 84 20 90 22 84 Z" fill="#8d6248"/>' +
        '<path d="M26 80 C30 58 44 40 66 32 C96 20 136 28 152 46 C164 62 158 82 136 90 C104 102 58 96 38 84 Z" fill="#c4a48a"/>' +
        '<g clip-path="url(#gs-nh)">' +
        '<path d="M34 78 C28 58 36 34 58 24 C84 12 124 16 148 34 C168 50 166 76 142 90 C108 106 58 102 38 88 C30 82 32 84 34 78 Z" fill="#f3d2c4"/>' +
        '<path d="M44 74 C42 58 52 40 70 34 C96 26 128 34 140 50 C150 64 142 80 118 86 C90 94 52 88 44 74 Z" fill="#e7a090"/>' +
        '<path d="M54 70 C56 56 66 46 82 44 C102 40 122 50 126 62 C130 74 114 84 96 84 C74 86 52 80 54 70 Z" fill="#c44738"/>' +
        '<path d="M66 66 C70 56 82 52 94 54 C108 56 114 64 110 72 C104 80 86 82 76 76 C66 72 62 70 66 66 Z" fill="#8e241c"/>' +
        '<path d="M78 64 C84 58 96 60 100 66 C96 72 84 72 78 66 Z" fill="#d4654a"/>' +
        '<path d="M48 48 C70 40 108 44 132 58" fill="none" stroke="#f6e4dc" stroke-width="1.1" opacity=".55"/>' +
        '<path d="M50 66 C78 74 112 70 136 58" fill="none" stroke="#7a221c" stroke-width=".7" opacity=".45"/>' +
        stipple(48, 48, 36, 90, 48, 3, '#6a2018', 0.45) +
        '</g>' +
        '<path d="M40 70 C36 60 44 48 36 40" fill="none" stroke="#6d4636" stroke-width=".8"/>' +
        '<path d="M148 40 C156 48 150 62 158 70" fill="none" stroke="#6d4636" stroke-width=".7"/>' +
        '</svg>';
    }
    if (slug === 'beeswax') {
      return svgOpen(185, 110) +
        '<path d="M18 86 C40 78 62 62 78 46 C90 34 108 30 126 36" fill="none" stroke="#6a5434" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M78 46 C74 40 70 34 72 28" fill="none" stroke="#5c4a30" stroke-width="1.1"/>' +
        '<path d="M98 38 C96 30 100 24 108 22" fill="none" stroke="#5c4a30" stroke-width="1"/>' +
        '<path d="M118 34 C122 26 132 22 140 26" fill="none" stroke="#5c4a30" stroke-width="1"/>' +
        fan(72, 28, 22, 16, -2.5, 1.15, '#3e4d28', 0.45) +
        fan(72, 28, 16, 11, -2.35, 0.95, '#6d7a3a', 0.35) +
        fan(108, 22, 24, 18, -2.2, 1.25, '#314022', 0.42) +
        fan(108, 22, 18, 12, -2.05, 1.05, '#6a7840', 0.32) +
        fan(140, 26, 20, 15, -1.7, 1.2, '#3a4a26', 0.4) +
        fan(140, 26, 14, 9, -1.55, 0.9, '#7b8646', 0.3) +
        '<path d="M126 40 C124 52 126 66 130 78 C132 86 136 90 140 92 C146 90 148 82 146 74 C144 62 140 50 136 42 C132 38 128 38 126 40 Z" fill="#e2b03a"/>' +
        '<path d="M130 46 C132 58 134 72 136 84 C138 78 140 64 140 52 C138 46 134 44 130 46 Z" fill="#f3d27a" opacity=".8"/>' +
        '<path d="M132 50 C134 62 136 74 138 84" fill="none" stroke="#a86c18" stroke-width=".6" opacity=".7"/>' +
        stipple(18, 128, 48, 16, 40, 5, '#8a5a12', 0.4) +
        '</svg>';
    }
    const nodule = 'M48 82 C30 74 18 56 26 38 C34 20 56 12 80 16 C108 10 140 20 156 38 C170 54 164 76 142 88 C112 102 68 98 48 82 Z';
    return svgOpen(185, 110) +
      '<defs><clipPath id="gs-tq"><path d="' + nodule + '"/></clipPath></defs>' +
      '<path d="M16 78 C22 58 36 50 44 62 C40 78 28 90 16 88 Z" fill="#8d6244"/>' +
      '<path d="M154 28 C170 26 180 40 174 54 C164 50 156 40 154 28 Z" fill="#a87850"/>' +
      '<path d="M14 92 C22 86 32 90 30 98 C20 102 12 98 14 92 Z" fill="#6d5344"/>' +
      '<path d="M166 78 C174 74 182 82 176 90 C166 92 162 84 166 78 Z" fill="#7a5a40"/>' +
      hatch(18, 16, 62, 28, 0.9, 14, '#6a4632', 0.4) +
      '<g clip-path="url(#gs-tq)">' +
      '<path d="' + nodule + '" fill="#1c646c"/>' +
      '<path d="M40 70 C48 46 78 28 112 30 C140 32 158 50 150 70 C136 90 78 94 52 82 C42 76 36 78 40 70 Z" fill="#2f8f8a" opacity=".85"/>' +
      '<path d="M58 48 C78 36 108 40 124 54 C112 62 80 60 64 52 Z" fill="#8fd0c8" opacity=".35"/>' +
      '<path d="M36 58 C52 70 70 78 60 88 C44 86 32 72 36 58 Z" fill="#123f44" opacity=".35"/>' +
      hatch(42, 28, 24, 130, 1.15, 22, '#0e3e44', 0.35) +
      hatch(28, 36, 34, 100, -0.7, 16, '#d7f2ee', 0.28) +
      stipple(64, 36, 24, 110, 62, 2, '#08343a', 0.45) +
      '<path d="M46 36 C62 48 70 62 66 80" fill="none" stroke="#1a2420" stroke-width=".9"/>' +
      '<path d="M70 30 C86 44 92 58 88 76" fill="none" stroke="#1a2420" stroke-width=".7"/>' +
      '<path d="M98 28 C108 46 118 52 128 70" fill="none" stroke="#241c16" stroke-width=".75"/>' +
      '<path d="M78 42 C96 50 112 48 126 58" fill="none" stroke="#241c16" stroke-width=".55"/>' +
      '</g>' +
      '<path d="' + nodule + '" fill="none" stroke="#1a4e52" stroke-width=".8"/>' +
      '</svg>';
  }

  function matrixSvg(kind) {
    const ground = '<rect width="95" height="52" fill="#d5ebe7"/>';
    if (kind === 0) {
      return svgOpen(95, 52) + ground +
        '<ellipse cx="32" cy="28" rx="26" ry="16" fill="#e7f4f1"/>' +
        '<ellipse cx="62" cy="24" rx="24" ry="15" fill="#c5dfda" opacity=".7"/>' +
        '<ellipse cx="48" cy="34" rx="18" ry="9" fill="#edf7f4" opacity=".8"/>' +
        '<ellipse cx="70" cy="36" rx="14" ry="8" fill="#b7d4ce" opacity=".45"/>' +
        '</svg>';
    }
    if (kind === 1) {
      const web = [
        'M4 8 L18 6 L24 16 L12 20 Z',
        'M18 6 L34 4 L38 16 L24 16 Z',
        'M34 4 L52 8 L48 18 L38 16 Z',
        'M52 8 L70 6 L74 18 L48 18 Z',
        'M70 6 L90 10 L86 22 L74 18 Z',
        'M12 20 L24 16 L30 28 L14 32 Z',
        'M24 16 L38 16 L42 30 L30 28 Z',
        'M38 16 L48 18 L54 32 L42 30 Z',
        'M48 18 L74 18 L70 34 L54 32 Z',
        'M74 18 L86 22 L88 36 L70 34 Z',
        'M14 32 L30 28 L34 42 L16 46 Z',
        'M30 28 L42 30 L46 44 L34 42 Z',
        'M42 30 L54 32 L58 46 L46 44 Z',
        'M54 32 L70 34 L76 48 L58 46 Z',
        'M70 34 L88 36 L90 48 L76 48 Z',
      ];
      return svgOpen(95, 52) + ground +
        web.map((d) => '<path d="' + d + '" fill="#cfe4df" stroke="#24302c" stroke-width=".7" stroke-linejoin="round"/>').join('') +
        '<path d="M24 16 L18 8 M42 30 L50 18 M58 46 L70 34" fill="none" stroke="#24302c" stroke-width=".55"/>' +
        '</svg>';
    }
    if (kind === 2) {
      return svgOpen(95, 52) + ground +
        '<path d="M6 10 C18 6 28 16 24 28 C18 40 8 36 6 24 Z" fill="#8d6244"/>' +
        '<path d="M28 18 C46 8 62 14 66 28 C70 42 48 46 34 36 C28 30 26 24 28 18 Z" fill="#c4b49a"/>' +
        '<path d="M60 8 C78 4 92 16 88 30 C82 40 66 36 62 22 C60 16 58 12 60 8 Z" fill="#6d5344"/>' +
        '<path d="M20 34 C34 30 40 40 34 48 C22 50 14 42 20 34 Z" fill="#a87850" opacity=".85"/>' +
        hatch(10, 30, 16, 28, 0.8, 10, '#6a4632', 0.45) +
        '</svg>';
    }
    return svgOpen(95, 52) + ground +
      '<path d="M8 14 C20 18 28 12 42 18" fill="none" stroke="#1c2c28" stroke-width="1.15"/>' +
      '<path d="M8 19 C20 23 28 17 42 23" fill="none" stroke="#1c2c28" stroke-width="1.05"/>' +
      '<path d="M10 16 C22 20 30 15 40 20" fill="none" stroke="#f4fbf9" stroke-width=".7"/>' +
      '<path d="M56 22 C68 16 78 24 90 18" fill="none" stroke="#1c2c28" stroke-width="1.15"/>' +
      '<path d="M56 27 C68 21 78 29 90 23" fill="none" stroke="#1c2c28" stroke-width="1.05"/>' +
      '<path d="M58 24 C70 19 78 26 88 21" fill="none" stroke="#f4fbf9" stroke-width=".7"/>' +
      '<path d="M42 20 L48 16 L46 26" fill="none" stroke="#8a3b2a" stroke-width=".8"/>' +
      '</svg>';
  }

  function cutSvg(kind) {
    let overlay = '';
    if (kind === 0) overlay = '<circle cx="60" cy="54" r="22" fill="none" stroke="#2B6E75" stroke-width="1.4"/>';
    else if (kind === 1) overlay = '<rect x="40" y="30" width="40" height="48" rx="12" fill="none" stroke="#2B6E75" stroke-width="1.4"/>';
    else overlay = '<path d="M34 40 C42 28 70 26 84 40 C92 50 86 72 70 78 C50 84 30 70 32 54 C33 46 32 44 34 40 Z" fill="none" stroke="#2B6E75" stroke-width="1.4"/>';
    return '<svg viewBox="0 0 120 100" width="120" height="100">' +
      '<path d="' + STONE + '" transform="translate(8 4)" fill="#d5e4e6" stroke="#6d7c7e" stroke-width="1.1"/>' +
      overlay +
      '</svg>';
  }

  function certSvg() {
    return '<svg viewBox="0 0 320 54" width="320" height="54">' +
      '<path d="M28 27 H292" stroke="#d8cfc2" stroke-width="1"/>' +
      '<circle cx="28" cy="27" r="11" fill="#f7f4ee" stroke="currentColor" stroke-width="1.2"/>' +
      '<circle cx="116" cy="27" r="11" fill="#f7f4ee" stroke="currentColor" stroke-width="1.2"/>' +
      '<circle cx="204" cy="27" r="11" fill="#f7f4ee" stroke="currentColor" stroke-width="1.2"/>' +
      '<circle cx="292" cy="27" r="11" fill="#f7f4ee" stroke="currentColor" stroke-width="1.2"/>' +
      '<text x="28" y="31" text-anchor="middle" font-size="10" fill="currentColor">1</text>' +
      '<text x="116" y="31" text-anchor="middle" font-size="10" fill="currentColor">2</text>' +
      '<text x="204" y="31" text-anchor="middle" font-size="10" fill="currentColor">3</text>' +
      '<text x="292" y="31" text-anchor="middle" font-size="10" fill="currentColor">4</text>' +
      '</svg>';
  }

  function swatchBar(colors) {
    const bar = el('span', 'gs-swatch');
    bar.setAttribute('aria-hidden', 'true');
    const stops = colors.map((c, i) => c + ' ' + Math.round((i / Math.max(1, colors.length - 1)) * 100) + '%').join(', ');
    bar.style.background = 'linear-gradient(90deg, ' + stops + ')';
    const note = el('span', 'gs-swatch-note', '示意色');
    const wrap = el('span', 'gs-swatch-wrap');
    wrap.append(bar, note);
    return wrap;
  }

  function layoutKind(section) {
    if (section.diagram === 'certificate') return 'order';
    if (section.id === 'jargon') return 'glossary';
    if (section.id === 'observe') return 'steps';
    if (section.id === 'stop') return 'checklist';
    return 'table';
  }

  function mount(host, subject, group) {
    const guide = window.GemGuideData && subject && window.GemGuideData[subject.slug];
    if (!host || !guide) return function () {};

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slug = subject.slug;
    let disposed = false;
    let tocOpen = false;
    let spyTick = 0;

    host.classList.add('is-gem-host');
    const back = host.querySelector('.ww-back');
    const title = host.querySelector('.ww-placeholder-title');
    const groupEl = host.querySelector('.ww-placeholder-group');
    const noteEl = host.querySelector('.ww-placeholder-note');
    if (back) {
      const name = back.querySelector('.ww-back-name');
      const groupName = group && group.name ? group.name : '分类';
      if (name) {
        name.textContent = '';
        name.append(el('span', 'gs-back-label', '文玩手记'));
        name.append(el('span', 'gs-back-group', ' / ' + groupName));
      }
      back.setAttribute('aria-label', '返回' + groupName);
    }
    if (groupEl) groupEl.hidden = true;
    if (noteEl) noteEl.hidden = true;
    if (title) title.textContent = guide.name;

    const root = el('div', 'gs-page');
    root.dataset.gem = slug;
    const sheetGuide = usesSheet(slug);
    if (sheetGuide) root.classList.add('gs-sheet-guide');
    root.tabIndex = -1;

    const top = el('header', 'gs-top');
    const tocBtn = el('button', 'gs-toc-open', '目录');
    tocBtn.type = 'button';
    tocBtn.setAttribute('aria-expanded', 'false');
    tocBtn.setAttribute('aria-controls', 'gs-toc-panel');
    const mid = el('div', 'gs-top-name', guide.name);
    const asksJump = el('button', 'gs-asks-jump', '买前四问');
    asksJump.type = 'button';
    const toTop = el('button', 'gs-totop', '↑');
    toTop.type = 'button';
    toTop.setAttribute('aria-label', '回到顶部');
    toTop.hidden = true;
    const actions = el('div', 'gs-top-actions');
    actions.append(tocBtn, asksJump, toTop);
    const progress = el('div', 'gs-progress');
    const progressBar = el('i', 'gs-progress-bar');
    progress.append(progressBar);
    top.append(mid, actions, progress);

    const toc = el('nav', 'gs-toc');
    toc.setAttribute('aria-label', '章节目录');
    const tocPanel = el('div', 'gs-toc-panel');
    tocPanel.id = 'gs-toc-panel';
    tocPanel.hidden = true;
    const tocPanelHead = el('div', 'gs-toc-panel-head');
    const tocClose = el('button', 'gs-toc-close', '关闭');
    tocClose.type = 'button';
    tocPanelHead.append(el('strong', '', '目录'), tocClose);
    const tocPanelList = el('div', 'gs-toc-panel-list');
    tocPanel.append(tocPanelHead, tocPanelList);

    const layout = el('div', 'gs-layout');
    const read = el('article', 'gs-read');

    const intro = el('section', 'gs-intro');
    intro.id = 'gs-intro';
    intro.dataset.sec = 'intro';
    const kicker = el('p', 'gs-kicker', guide.english + '  ·  ' + guide.number);
    const h1 = el('h1', 'gs-hero-title');
    h1.append(el('span', 'gs-hero-name', guide.name), sheetGuide ? el('span', 'gs-hero-suffix', '入门图鉴') : document.createTextNode('入门图鉴'));
    const introText = el('p', 'gs-intro-lead', guide.intro);
    const heroCopy = el('div', 'gs-hero-copy');
    heroCopy.append(kicker, h1, introText);
    const art = heroPhoto(slug);
    const hero = el('div', 'gs-hero');
    if (art) hero.append(heroCopy, art);
    else {
      hero.classList.add('is-bare');
      hero.append(heroCopy);
    }

    const pri = el('div', 'gs-priorities');
    guide.priorities.forEach((item, i) => {
      const btn = el('button', 'gs-priority');
      btn.type = 'button';
      btn.dataset.target = item[2];
      btn.append(
        el('span', 'gs-priority-num', pad(i + 1)),
        el('span', 'gs-priority-title', item[0]),
        el('span', 'gs-priority-text', item[1])
      );
      pri.append(btn);
    });
    intro.append(hero, pri);
    if (title) intro.append(title);
    read.append(intro);

    const tocItems = [{ id: 'intro', short: '导读', num: '00' }];

    guide.sections.forEach((section, index) => {
      const num = pad(index + 1);
      tocItems.push({ id: section.id, short: section.short, num: num });
      read.append(renderSection(section, num, slug));
    });

    const asksSec = el('section', 'gs-sec gs-asks-sec');
    asksSec.id = 'gs-asks';
    asksSec.dataset.sec = 'asks';
    const asksNum = pad(guide.sections.length + 1);
    tocItems.push({ id: 'asks', short: '四问', num: asksNum });
    asksSec.append(
      sectionHead(asksNum, '四问', '买前四问', '把这四句问清楚，再决定要不要继续看货。')
    );
    const askBox = el('div', 'gs-asks');
    const askHead = el('div', 'gs-asks-head');
    const askProg = el('span', 'gs-asks-progress', '0 / 4');
    const clearBtn = el('button', 'gs-ask-clear', '清空');
    clearBtn.type = 'button';
    askHead.append(askProg, clearBtn);
    askBox.append(askHead);
    const askKey = 'wx-gem-asks-' + slug;

    function readAsks() {
      try {
        const raw = localStorage.getItem(askKey);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    }

    function writeAsks(values) {
      try { localStorage.setItem(askKey, JSON.stringify(values)); } catch (err) { /* storage may be blocked */ }
    }

    function syncAskProgress() {
      const boxes = [...askBox.querySelectorAll('.gs-ask-box')];
      const n = boxes.filter((node) => node.checked).length;
      askProg.textContent = n + ' / ' + boxes.length;
    }

    const saved = readAsks();
    guide.asks.forEach((text, i) => {
      const lab = el('label', 'gs-ask');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.className = 'gs-ask-box';
      box.checked = !!saved[i];
      box.addEventListener('change', () => {
        writeAsks([...askBox.querySelectorAll('.gs-ask-box')].map((node) => node.checked));
        syncAskProgress();
      });
      lab.append(box, el('span', '', text));
      askBox.append(lab);
    });
    clearBtn.addEventListener('click', () => {
      askBox.querySelectorAll('.gs-ask-box').forEach((node) => { node.checked = false; });
      writeAsks(guide.asks.map(() => false));
      syncAskProgress();
    });
    asksSec.append(askBox);
    read.append(asksSec);
    syncAskProgress();

    const sourceSec = el('section', 'gs-sec gs-sources');
    sourceSec.id = 'gs-sources';
    sourceSec.dataset.sec = 'sources';
    const sourceNum = pad(guide.sections.length + 2);
    tocItems.push({ id: 'sources', short: '来源', num: sourceNum });
    const sourceLead = group && Object.prototype.hasOwnProperty.call(SOURCE_LEADS, group.slug)
      ? SOURCE_LEADS[group.slug]
      : DEFAULT_SOURCE_LEAD;
    sourceSec.append(sectionHead(sourceNum, '来源', '公开资料从哪里核对？', sourceLead));
    const sourceList = el('ul', 'gs-source-list');
    guide.sources.forEach((pair) => {
      const li = el('li');
      const a = el('a', 'gs-source-link', pair[0]);
      a.href = pair[1];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      li.append(a);
      sourceList.append(li);
    });
    sourceSec.append(sourceList, renderNotes(slug === 'amber' ? 'beeswax' : slug));
    read.append(sourceSec);

    function makeTocLink(item) {
      const btn = el('button', 'gs-toc-link');
      btn.type = 'button';
      btn.dataset.target = item.id;
      btn.append(el('span', 'gs-toc-num', item.num), el('span', 'gs-toc-name', item.short));
      return btn;
    }
    toc.append(el('p', 'gs-toc-label', '本篇目录'));
    tocItems.forEach((item) => {
      toc.append(makeTocLink(item));
      tocPanelList.append(makeTocLink(item));
    });

    const tail = el('div', 'gs-tail');
    tail.setAttribute('aria-hidden', 'true');
    read.append(tail);
    layout.append(toc, read);
    root.append(top, layout, tocPanel);
    if (back) top.insertBefore(back, mid);
    host.append(root);

    function barOffset() {
      return (top.offsetHeight || 48) + 10;
    }

    function targetNode(id) {
      return root.querySelector('#gs-' + id);
    }

    let lockedId = null;
    let lockScroll = 0;

    function sizeTail() {
      const last = targetNode('sources');
      const need = Math.max(48, root.clientHeight - barOffset() - (last ? last.offsetHeight : 180) - 28);
      tail.style.height = need + 'px';
    }

    function followToc(id) {
      const link = toc.querySelector('.gs-toc-link[data-target="' + id + '"]');
      if (!link || toc.clientHeight < 8) return;
      const topEdge = link.offsetTop;
      const bottomEdge = topEdge + link.offsetHeight;
      if (topEdge < toc.scrollTop + 8) toc.scrollTop = Math.max(0, topEdge - 16);
      else if (bottomEdge > toc.scrollTop + toc.clientHeight - 8) toc.scrollTop = bottomEdge - toc.clientHeight + 16;
    }

    function scrollToId(id) {
      sizeTail();
      const node = targetNode(id);
      if (!node) return;
      const desired = node.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - barOffset();
      const max = Math.max(0, root.scrollHeight - root.clientHeight);
      const topY = Math.max(0, Math.min(max, desired));
      if (desired > max + 1) {
        lockedId = id;
        lockScroll = topY;
      } else {
        lockedId = null;
      }
      root.scrollTo({ top: topY, behavior: reduced ? 'auto' : 'smooth' });
    }

    function setActive(id) {
      root.querySelectorAll('.gs-toc-link').forEach((btn) => {
        const on = btn.dataset.target === id;
        btn.classList.toggle('is-on', on);
        if (on) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
      followToc(id);
    }

    function updateChrome() {
      if (disposed) return;
      const max = root.scrollHeight - root.clientHeight;
      const ratio = max > 0 ? root.scrollTop / max : 0;
      progressBar.style.width = Math.round(ratio * 1000) / 10 + '%';
      toTop.hidden = root.scrollTop < 220;
      if (lockedId) {
        if (root.scrollTop < lockScroll - 16) lockedId = null;
        else {
          setActive(lockedId);
          return;
        }
      }
      const mark = barOffset() + 8;
      let current = 'intro';
      tocItems.forEach((item) => {
        const node = targetNode(item.id);
        if (!node) return;
        const y = node.getBoundingClientRect().top - root.getBoundingClientRect().top;
        if (y <= mark) current = item.id;
      });
      setActive(current);
    }

    function onScroll() {
      if (spyTick) return;
      spyTick = requestAnimationFrame(() => {
        spyTick = 0;
        updateChrome();
      });
    }

    function setToc(open) {
      tocOpen = !!open;
      tocPanel.hidden = !tocOpen;
      tocBtn.setAttribute('aria-expanded', tocOpen ? 'true' : 'false');
      root.classList.toggle('is-toc-open', tocOpen);
      if (tocOpen) tocClose.focus({ preventScroll: true });
    }

    function onJump(event) {
      const btn = event.target.closest('[data-target]');
      if (!btn || !root.contains(btn)) return;
      const id = btn.dataset.target;
      if (!id) return;
      event.preventDefault();
      const wasOpen = tocOpen;
      if (wasOpen) setToc(false);
      const run = () => {
        scrollToId(id);
        setActive(id);
      };
      if (wasOpen) requestAnimationFrame(run);
      else run();
    }

    function onKey(event) {
      if (event.key !== 'Escape') return;
      if (!tocOpen) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      setToc(false);
      tocBtn.focus({ preventScroll: true });
    }

    function onResize() {
      sizeTail();
      updateChrome();
    }

    root.addEventListener('click', onJump);
    asksJump.addEventListener('click', () => {
      scrollToId('asks');
      setActive('asks');
    });
    tocBtn.addEventListener('click', () => setToc(!tocOpen));
    tocClose.addEventListener('click', () => setToc(false));
    toTop.addEventListener('click', () => {
      root.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);

    sizeTail();
    updateChrome();
    root.dataset.ready = '1';

    return function dispose() {
      if (disposed) return;
      disposed = true;
      if (spyTick) cancelAnimationFrame(spyTick);
      spyTick = 0;
      root.removeEventListener('click', onJump);
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onResize);
      if (root.parentNode) root.parentNode.removeChild(root);
      host.classList.remove('is-gem-host');
    };
  }

  function sectionHead(num, shortName, title, lead) {
    const head = el('header', 'gs-sec-head');
    head.append(
      el('p', 'gs-sec-kicker', num + '  ·  ' + shortName),
      el('h2', 'gs-sec-title', title),
      el('p', 'gs-sec-lead', lead)
    );
    return head;
  }

  function renderSection(section, num, slug) {
    const sec = el('section', 'gs-sec');
    sec.id = 'gs-' + section.id;
    sec.dataset.sec = section.id;
    sec.append(sectionHead(num, section.short, section.title, section.lead));

    if (slug === 'turquoise' && section.id === 'matrix') {
      const photo = detailPhoto('turquoise');
      if (photo) sec.append(photo);
    } else if (slug === 'beeswax' && section.id === 'look') {
      const photo = detailPhoto('beeswax');
      if (photo) sec.append(photo);
    } else if (slug === 'nanhong' && section.id === 'color') {
      const photo = nanhongColors();
      if (photo) sec.append(photo);
    } else if ((JADE_DETAIL[slug] && section.id === JADE_DETAIL[slug]) || (usesSheet(slug) && section.id === 'look')) {
      const photo = detailPhoto(slug);
      if (photo) sec.append(photo);
    }

    const kind = layoutKind(section);
    if (section.diagram === 'cut') sec.append(renderCutFigures());
    if (section.diagram === 'certificate') {
      const order = svgWrap(certSvg(), 'gs-cert-order', '核对顺序');
      const labels = el('ol', 'gs-cert-labels');
      section.rows.forEach((row) => labels.append(el('li', '', row[0])));
      const wrap = el('div', 'gs-cert-block');
      wrap.append(order, labels);
      sec.append(wrap);
    }

    if (kind === 'glossary') sec.append(renderGlossary(section));
    else if (kind === 'steps') sec.append(renderSteps(section));
    else if (kind === 'checklist') sec.append(renderChecklist(section));
    else sec.append(renderTable(section, slug));

    if (section.tip) {
      const tip = el('p', 'gs-tip', section.tip);
      sec.append(tip);
    }
    return sec;
  }

  function renderNotes(slug) {
    const own = NOTES.filter((note) => note.gem === slug);
    const rest = NOTES.filter((note) => note.gem !== slug);
    const block = el('div', 'gs-notes');
    block.setAttribute('role', 'group');
    block.setAttribute('aria-labelledby', 'gs-notes-title');
    const title = el('h3', 'gs-notes-title', '我的小红书笔记');
    title.id = 'gs-notes-title';
    const hint = el('p', 'gs-notes-hint', own.length
      ? '个人整理的入门笔记，可作延伸阅读。'
      : '其他品类的入门笔记，感兴趣可以延伸看看。');
    const list = el('ul', 'gs-note-list');
    own.concat(rest).forEach((note) => {
      const li = el('li');
      const a = el('a', 'gs-note-link');
      a.href = note.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const arrow = el('span', 'gs-note-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      a.append(el('span', 'gs-note-text', note.title), arrow);
      li.append(a);
      list.append(li);
    });
    block.append(title, hint, list);
    return block;
  }

  function renderTable(section, slug) {
    const table = el('table', 'gs-table');
    const thead = el('thead');
    const hr = el('tr');
    section.columns.forEach((col) => hr.append(el('th', '', col)));
    thead.append(hr);
    const tbody = el('tbody');
    const palette = SWATCH[slug] || {};
    section.rows.forEach((row, i) => {
      const tr = el('tr');
      row.forEach((cell, c) => {
        const td = el('td');
        td.setAttribute('data-label', section.columns[c] || '');
        td.append(el('span', 'gs-col-label', section.columns[c] || ''));
        if (c === 0) {
          const name = el('span', 'gs-cell-name', cell);
          td.append(name);
          if (section.diagram === 'matrix') td.append(svgWrap(matrixSvg(i), 'gs-mini-fig', cell));
          if (palette[cell] && (section.diagram === 'turq-color' || section.diagram === 'red' || section.diagram === 'wax' || section.diagram === 'jade-color')) {
            td.append(swatchBar(palette[cell]));
          }
        } else {
          td.append(el('span', 'gs-cell-text', cell));
        }
        tr.append(td);
      });
      tbody.append(tr);
    });
    table.append(thead, tbody);
    return table;
  }

  function renderGlossary(section) {
    const wrap = el('div', 'gs-glossary');
    wrap.append(el('p', 'gs-colheads', section.columns.join(' · ')));
    const list = el('dl', 'gs-gloss-list');
    section.rows.forEach((row) => {
      const item = el('div', 'gs-gloss');
      item.append(
        el('dt', '', row[0]),
        el('dd', '', row[1]),
        el('dd', 'gs-gloss-ask', row[2])
      );
      list.append(item);
    });
    wrap.append(list);
    return wrap;
  }

  function renderSteps(section) {
    const wrap = el('div', 'gs-steps-wrap');
    wrap.append(el('p', 'gs-colheads', section.columns.join(' · ')));
    const list = el('ol', 'gs-steps');
    section.rows.forEach((row, i) => {
      const li = el('li', 'gs-step');
      li.append(
        el('span', 'gs-step-num', pad(i + 1)),
        el('strong', 'gs-step-title', row[0]),
        el('span', 'gs-step-text', row[1]),
        el('span', 'gs-step-bound', row[2])
      );
      list.append(li);
    });
    wrap.append(list);
    return wrap;
  }

  function renderChecklist(section) {
    const wrap = el('div', 'gs-check-wrap');
    wrap.append(el('p', 'gs-colheads', section.columns.join(' · ')));
    const list = el('ul', 'gs-check');
    section.rows.forEach((row) => {
      const li = el('li');
      li.append(el('strong', '', row[0]), el('span', '', row[1]), el('span', '', row[2]));
      list.append(li);
    });
    wrap.append(list);
    return wrap;
  }

  function renderCutFigures() {
    const wrap = el('div', 'gs-cut-figs');
    [['正圆轮廓', 0], ['桶珠轮廓', 1], ['随形轮廓', 2]].forEach((pair) => {
      const fig = el('figure', 'gs-cut-fig');
      fig.append(svgWrap(cutSvg(pair[1]), 'gs-cut-svg', pair[0]), el('figcaption', '', pair[0]));
      wrap.append(fig);
    });
    return wrap;
  }

  window.GemStudio = { mount };
})();
