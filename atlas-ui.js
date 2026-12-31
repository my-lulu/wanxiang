(function () {
  const folioBody = document.querySelector('#folio-body');
  const searchInput = document.querySelector('#atlas-search');
  const searchClear = document.querySelector('#search-clear');
  const searchHits = document.querySelector('#search-hits');
  const statsEl = document.querySelector('#atlas-stats');
  const helpDialog = document.querySelector('#help-dialog');
  const tools = document.querySelector('#tools');
  const backHome = document.querySelector('#back-home');

  const regions = window.ATLAS_REGIONS && typeof window.ATLAS_REGIONS === 'object' ? window.ATLAS_REGIONS : {};
  const provinceNames = Object.keys(regions);
  const ranked = provinceNames
    .map(name => ({ name, spots: Array.isArray(regions[name]) ? regions[name] : [], count: Array.isArray(regions[name]) ? regions[name].length : 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh'));
  const totalSpots = ranked.reduce((sum, item) => sum + item.count, 0);
  const allSpots = ranked.flatMap(item => item.spots.map(spot => ({ province: item.name, spot })));
  // The atlas may render a subset while the directory always keeps the full catalog.
  const mapRegions = { ...regions };
  const atlas = document.querySelector('.atlas');
  let previousProvince = null;
  let previousPlace = null;
  // Full extent of the southern archipelagos, outside the initial camera frame.
  function drawIslands(model) {
    if (!model?.maritime?.length) return;
    const inset = document.createElement('figure');
    inset.className = 'islands';
    inset.innerHTML = '<canvas width="232" height="306" aria-hidden="true"></canvas><figcaption>南海诸岛</figcaption>';
    const ctx = inset.querySelector('canvas').getContext('2d');
    if (!ctx) return;
    ctx.scale(2,2);
    const x = lng => (lng-105)*6;
    const y = lat => (25-lat)*6.62;
    ctx.strokeStyle = '#466858';
    ctx.lineWidth = .48;
    for (const f of model.features) {
      for (const path of f.rims) {
        if (path.every(p => p[2] < 12)) continue;
        ctx.beginPath();
        for (const p of path) ctx.lineTo(x(104+p[0]/.9),y(36-p[2]/1.1));
        ctx.closePath();
        ctx.fillStyle = '#749467';
        ctx.fill();
        ctx.stroke();
        if (path[0][2]>20) ctx.fillRect(x(104+path[0][0]/.9)-.45,y(36-path[0][2]/1.1)-.45,1,1);
      }
    }
    ctx.strokeStyle = '#875333';
    ctx.lineWidth = .97;
    for (const ring of model.maritime) {
      ctx.beginPath();
      for (const p of ring) ctx.lineTo(x(p[0]),y(p[1]));
      ctx.stroke();
    }
    atlas.appendChild(inset);
  }

  let map = null;
  let view = 'nation';
  let province = null;
  let spot = null;
  let filter = '全部';
  let rotateOn = false;
  let labelsOn = true;
  let helpOpen = false;

  statsEl.textContent = ranked.length
    ? ranked.length + ' 个省级地区 · ' + totalSpots + ' 处景区'
    : '名录尚未载入，列表仍可操作';

  function callMap(method, ...args) {
    if (!map || typeof map[method] !== 'function') return;
    try { map[method](...args); } catch (err) { console.error('无法更新地形', err); }
  }

  function focusMap() {
    if (previousProvince) mapRegions[previousProvince] = regions[previousProvince];
    if (province) mapRegions[province] = filteredSpots();
    previousProvince = province;
    if (view === 'nation') callMap('focus', null, null);
    else if (view === 'province') callMap('focus', province, null);
    else callMap('focus', province, spot);
  }

  function provinceOf(item) {
    if (!item) return null;
    for (const name of provinceNames) {
      if ((regions[name] || []).some(entry => entry.id === item.id)) return name;
    }
    const prefix = String(item.id || '').split('-')[0];
    return regions[prefix] ? prefix : null;
  }

  function spotsOf(name) {
    return Array.isArray(regions[name]) ? regions[name] : [];
  }

  function filteredSpots() {
    const list = spotsOf(province);
    if (filter === '全部') return list;
    if (filter === '仅看免费') return list.filter(item => item.free);
    return list.filter(item => item.type === filter);
  }

  function typesOf(name) {
    const list = spotsOf(name);
    const types = [];
    list.forEach(item => {
      if (item.type && !types.includes(item.type)) types.push(item.type);
    });
    const pills = ['全部'];
    if (list.some(item => item.free)) pills.push('仅看免费');
    return pills.concat(types);
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function setView(next, nextProvince, nextSpot) {
    if (searchInput.value) clearSearch();
    if (view === 'spot') previousPlace = spot.id;
    view = next;
    atlas.dataset.view = view;
    province = nextProvince || null;
    spot = nextSpot || null;
    document.title = [spot?.name || province, '中国 5A 景区'].filter(Boolean).join(' · ');
    if (view !== 'province') filter = view === 'spot' ? filter : '全部';
    render();
    focusMap();
  }

  function showNation() {
    filter = '全部';
    setView('nation', null, null);
  }

  function showProvince(name) {
    if (!name) return;
    if (!regions[name]) {
      statsEl.textContent = name + ' · 本版名录暂未收录';
      clearTimeout(statsEl._restore);
      statsEl._restore = setTimeout(() => {
        statsEl.textContent = ranked.length + ' 个省级地区 · ' + totalSpots + ' 处景区';
      }, 2100);
      return;
    }
    if (name !== province) filter = '全部';
    setView('province', name, null);
  }

  function showSpot(item, name) {
    const home = name || provinceOf(item);
    if (!home || !item) return;
    const matchesFilter = filter === '全部'
      || (filter === '仅看免费' && item.free)
      || item.type === filter;
    if (province !== home || !matchesFilter) filter = '全部';
    setView('spot', home, item);
  }

  function renderNation() {
    const max = ranked[0] ? ranked[0].count : 1;
    const rows = ranked.map((item, index) => {
      const width = max ? Math.max(8, Math.round(item.count / max * 100)) : 0;
      return '<button class="rank" type="button" data-province="' + escapeHtml(item.name) + '">'
        + '<b>' + (index + 1) + '</b>'
        + '<span class="meta"><span class="name"><span>' + escapeHtml(item.name) + '</span><span class="count">' + item.count + ' 处</span></span>'
        + '<span class="bar"><i style="width:' + width + '%"></i></span></span></button>';
    }).join('');
    folioBody.innerHTML = '<div class="folio-head"><div><h2>各省名录</h2><p>按景区数量排列</p></div></div>'
      + '<div class="scroll" id="rank-scroll">' + (rows || '<p class="empty">暂无省级名录</p>') + '</div>'
      + (ranked.length > 8 ? '<p class="scroll-hint">点选省名或地图查看景区</p>' : '');
    folioBody.querySelectorAll('[data-province]').forEach(btn => {
      btn.addEventListener('click', () => showProvince(btn.dataset.province));
    });
  }

  function renderProvince() {
    const list = filteredSpots();
    const pills = typesOf(province);
    const chips = pills.map(name => '<button class="chip" type="button" data-filter="' + escapeHtml(name) + '" aria-pressed="' + (name === filter) + '">' + escapeHtml(name) + '</button>').join('');
    const options = pills.map(name => '<option value="' + escapeHtml(name) + '"' + (name === filter ? ' selected' : '') + '>' + escapeHtml(name) + '</option>').join('');
    const rows = list.map(item => '<button class="spot" type="button" data-spot="' + escapeHtml(item.id) + '">'
      + '<strong>' + escapeHtml(item.name) + '</strong>'
      + '<span class="sub">' + escapeHtml(item.city) + ' · ' + escapeHtml(item.type) + '</span></button>').join('');
    folioBody.innerHTML = '<div class="folio-head"><div><h2>' + escapeHtml(province) + '</h2><p>' + (filter === '全部' ? '' : list.length + ' / ') + spotsOf(province).length + ' 处景区</p></div>'
      + '<button class="text-btn" type="button" id="to-nation">← 全国</button></div>'
      + '<div class="filters" role="toolbar" aria-label="类型筛选">' + chips + '</div>'
      + '<select class="filter-select" id="filter-select" aria-label="类型筛选">' + options + '</select>'
      + '<div class="scroll">' + (rows || '<p class="empty">这一类暂无景区</p>') + '</div>';
    folioBody.querySelector('#to-nation').addEventListener('click', showNation);
    folioBody.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => { filter = btn.dataset.filter; renderProvince(); focusMap(); });
    });
    const select = folioBody.querySelector('#filter-select');
    select.addEventListener('change', () => { filter = select.value; renderProvince(); focusMap(); });
    folioBody.querySelectorAll('[data-spot]').forEach(btn => {
      if (btn.dataset.spot === previousPlace) {
        btn.classList.add('recent');
        btn.scrollIntoView({block:'nearest'});
      }
      btn.addEventListener('click', () => {
        const found = spotsOf(province).find(item => item.id === btn.dataset.spot);
        if (found) showSpot(found, province);
      });
    });
  }

  function extrasOf(id) {
    const bag = window.ATLAS_GUIDE;
    if (!bag || typeof bag !== 'object' || !id) return {};
    const extras = bag[id];
    return extras && typeof extras === 'object' ? extras : {};
  }

  function textOf(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function httpsUrl(value) {
    const raw = textOf(value);
    if (!/^https:\/\//i.test(raw)) return '';
    try {
      const parsed = new URL(raw);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (err) {
      return '';
    }
  }

  function guideHtml(current) {
    const extras = extrasOf(current.id);
    const focus = textOf(extras.focus);
    const detail = textOf(extras.detail);
    const desc = textOf(current.desc);
    const poem = extras.poem && typeof extras.poem === 'object' ? extras.poem : null;
    const poemLine = poem ? textOf(poem.line) : '';
    const poemBy = poem ? textOf(poem.by) : '';
    const sourceUrl = httpsUrl(extras.url);
    const sourceLabel = textOf(extras.source) || '资料来源';
    const complete = !!(focus && detail);
    let html = '';
    if (focus) html += '<p class="guide-focus">' + escapeHtml(focus) + '</p>';
    if (!complete && desc) html += '<p class="guide-desc' + (focus ? '' : ' is-lead') + '">' + escapeHtml(desc) + '</p>';
    if (detail) {
      html += '<h3 class="guide-kicker">看懂这里</h3>'
        + '<p class="guide-detail">' + escapeHtml(detail) + '</p>';
    }
    if (poemLine) {
      html += '<blockquote class="guide-poem"><p>' + escapeHtml(poemLine) + '</p>'
        + (poemBy ? '<cite>' + escapeHtml(poemBy) + '</cite>' : '')
        + '</blockquote>';
    }
    if (sourceUrl) {
      html += '<p class="guide-source"><a href="' + escapeHtml(sourceUrl) + '" target="_blank" rel="noreferrer">'
        + escapeHtml(sourceLabel) + '</a></p>';
    }
    return html;
  }

  function renderSpot() {
    const list = filteredSpots();
    const index = Math.max(0, list.findIndex(item => item.id === spot.id));
    const current = list[index] || spot;
    spot = current;
    const no = n => String(n).padStart(2,'0');
    folioBody.innerHTML = '<div class="folio-head place-nav">'
      + '<button class="text-btn" type="button" id="to-province">← ' + escapeHtml(province) + '景区</button>'
      + '<span class="place-no">' + no(index+1) + ' / ' + no(list.length) + '</span></div>'
      + '<article class="card">'
      + '<h2>' + escapeHtml(current.name) + '</h2>'
      + '<p class="sub">' + escapeHtml(current.city) + ' · ' + escapeHtml(current.type) + (current.free ? ' · 免首道门票' : '') + '</p>'
      + guideHtml(current)
      + (current.price ? '<p class="price">参考票价　' + escapeHtml(current.price) + '<small>实际票价以景区公布为准</small></p>' : '')
      + '</article>'
      + '<div class="pager">'
      + '<button type="button" id="prev-spot"' + (list.length < 2 ? ' disabled' : '') + '>← 上一处</button>'
      + '<button type="button" id="next-spot"' + (list.length < 2 ? ' disabled' : '') + '>下一处 →</button>'
      + '</div>'
      + '<button class="back-list" type="button" id="back-list">全国地图</button>';
    const card = folioBody.querySelector('.card');
    if (card) card.scrollTop = 0;
    const back = () => setView('province', province, null);
    folioBody.querySelector('#to-province').addEventListener('click', back);
    folioBody.querySelector('#back-list').addEventListener('click', showNation);
    folioBody.querySelector('#prev-spot').addEventListener('click', () => stepSpot(-1));
    folioBody.querySelector('#next-spot').addEventListener('click', () => stepSpot(1));
  }

  function stepSpot(delta) {
    const list = filteredSpots();
    if (!list.length) return;
    const index = list.findIndex(item => item.id === spot.id);
    const next = list[(index + delta + list.length) % list.length];
    showSpot(next, province);
  }

  function render() {
    if (view === 'spot') renderSpot();
    else if (view === 'province') renderProvince();
    else renderNation();
  }

  function clearSearch() {
    searchInput.value = '';
    searchClear.hidden = true;
    searchHits.hidden = true;
    searchHits.replaceChildren();
  }

  function renderSearch() {
    const q = searchInput.value.trim().toLowerCase();
    searchClear.hidden = !q;
    if (!q) {
      searchHits.hidden = true;
      searchHits.replaceChildren();
      return;
    }
    const hits = [];
    ranked.forEach(item => {
      if (item.name.toLowerCase().includes(q)) {
        hits.push({ kind: 'province', province: item.name, title: item.name, sub: item.count + ' 家' });
      }
    });
    const spotHits = [];
    allSpots.forEach(item => {
      const extras = extrasOf(item.spot.id);
      const name = String(item.spot.name || '');
      const hay = [item.province, item.spot.city, name, item.spot.type, extras.focus].join(' ').toLowerCase();
      if (hay.includes(q)) {
        const lower = name.toLowerCase();
        const rank = lower === q ? 0 : lower.startsWith(q) ? 1 : lower.includes(q) ? 2 : 3;
        spotHits.push({
          kind: 'spot',
          province: item.province,
          spot: item.spot,
          title: item.spot.name,
          sub: item.province + ' · ' + item.spot.city,
          rank: rank,
        });
      }
    });
    spotHits.sort((a, b) => a.rank - b.rank || String(a.title).localeCompare(String(b.title), 'zh'));
    hits.push.apply(hits, spotHits);
    const shown = hits;
    if (!shown.length) {
      searchHits.innerHTML = '<p class="empty">没有找到匹配结果</p><button class="text-btn" type="button" id="empty-clear" style="display:block;margin:0 auto 10px;">清除搜索</button>';
      searchHits.querySelector('#empty-clear').addEventListener('click', () => {
        clearSearch();
        searchInput.focus();
      });
    } else {
      searchHits.innerHTML = shown.map((item, index) => '<button class="hit" type="button" data-hit="' + index + '"><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.sub) + '</span></button>').join('');
      searchHits.querySelectorAll('[data-hit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = shown[Number(btn.dataset.hit)];
          clearSearch();
          if (item.kind === 'province') showProvince(item.province);
          else showSpot(item.spot, item.province);
        });
      });
    }
    searchHits.hidden = false;
  }

  function openHelp() {
    helpOpen = true;
    helpDialog.hidden = false;
    document.querySelector('#close-help').focus();
  }

  function closeHelp() {
    helpOpen = false;
    helpDialog.hidden = true;
    document.querySelector('#open-help').focus();
  }

  function goHome(event) {
    let fromTravel = false;
    try { fromTravel = sessionStorage.getItem('wx-atlas-from-travel') === '1'; } catch (err) { fromTravel = false; }
    if (fromTravel && history.length > 1) {
      event.preventDefault();
      try { sessionStorage.removeItem('wx-atlas-from-travel'); } catch (err) { /* ignore */ }
      history.back();
    }
  }

  function stepBack() {
    if (helpOpen) { closeHelp(); return; }
    if (searchInput.value.trim()) { clearSearch(); return; }
    if (view === 'spot') { setView('province', province, null); return; }
    if (view === 'province') { showNation(); return; }
  }

  searchInput.addEventListener('input', renderSearch);
  searchInput.addEventListener('keydown', event => {
    if (event.isComposing || searchHits.hidden) return;
    if (event.key === 'Enter') searchHits.querySelector('.hit')?.click();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      searchHits.querySelector('.hit')?.focus();
    }
  });
  document.querySelector('#compass').addEventListener('click', () => {
    if (rotateOn) document.querySelector('#toggle-rotate').click();
    callMap('resetView');
  });
  searchClear.addEventListener('click', () => { clearSearch(); searchInput.focus(); });
  document.querySelector('#zoom-in').addEventListener('click', () => callMap('zoomBy', 1.23));
  document.querySelector('#zoom-out').addEventListener('click', () => callMap('zoomBy', 0.813));
  document.querySelector('#reset-view').addEventListener('click', () => document.querySelector('#compass').click());
  document.querySelector('#toggle-rotate').addEventListener('click', event => {
    rotateOn = !rotateOn;
    event.currentTarget.setAttribute('aria-pressed', String(rotateOn));
    callMap('setRotate', rotateOn);
  });
  document.querySelector('#toggle-labels').addEventListener('click', event => {
    labelsOn = !labelsOn;
    event.currentTarget.setAttribute('aria-pressed', String(labelsOn));
    callMap('setLabels', labelsOn);
  });
  document.querySelector('#open-help').addEventListener('click', openHelp);
  document.querySelector('#close-help').addEventListener('click', closeHelp);
  helpDialog.addEventListener('click', event => { if (event.target === helpDialog) closeHelp(); });
  document.querySelector('#tools-fold').addEventListener('click', event => {
    const folded = tools.classList.toggle('folded');
    event.currentTarget.setAttribute('aria-expanded', String(!folded));
    event.currentTarget.setAttribute('aria-label', folded ? '展开工具条' : '折叠工具条');
  });
  backHome.addEventListener('click', goHome);
  document.addEventListener('keydown', event => {
    if (view === 'spot' && !helpOpen && event.target !== searchInput && !event.metaKey && !event.altKey) {
      if (event.key === 'ArrowRight') stepSpot(1);
      if (event.key === 'ArrowLeft') stepSpot(-1);
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      stepBack();
    }
  });

  atlas.dataset.view = view;
  document.title = '中国 5A 景区';
  drawIslands(window.ATLAS_MODEL);
  render();

  const terrain = document.querySelector('#terrain');
  if (terrain && typeof window.createRelief === 'function') {
    try {
      map = window.createRelief(terrain, mapRegions, {
        onRegion(name) { showProvince(name); },
        onPlace(item) { showSpot(item); },
        onNation: showNation,
      });
      callMap('setRotate', rotateOn);
      callMap('setLabels', labelsOn);
      focusMap();
    } catch (err) {
      console.error('地图初始化失败',err);
      map = null;
    }
  }
})();
