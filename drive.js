(function () {
  'use strict';

  const routes = Array.isArray(window.DRIVE_ROUTES) ? window.DRIVE_ROUTES : [];
  const listEl = document.querySelector('#route-list');
  const detailEl = document.querySelector('#folio-detail');
  const listPane = document.querySelector('#folio-list');
  const detailScroll = document.querySelector('#detail-scroll');
  const tourBtn = document.querySelector('#tour');
  const sources = document.querySelector('#sources-dialog');
  const badgesBtn = document.querySelector('#toggle-badges');
  const countEl = document.querySelector('#route-count');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let filter = '全部';
  let selectedId = null;
  let hoverId = null;
  let stopIndex = 0;
  let listScroll = 0;
  let badgesOn = true;
  let map = null;
  let allowStopScroll = false;
  let tour = { mode: 'idle', raf: 0, started: 0, pausedAt: 0, elapsed: 0 };

  document.title = '中国“1+N”精品自驾旅游展示';

  function routeById(id) {
    return routes.find(function (item) { return item && item.id === id; }) || null;
  }

  function sceneOf(index) {
    const cell = index < 6 ? index : index - 6;
    return { sheet: index < 6 ? 1 : 2, col: cell % 2, row: Math.floor(cell / 2) };
  }

  function sceneMarkup(index, extraClass) {
    const scene = sceneOf(index);
    return '<span class="scene-frame ' + (extraClass || '') + '"><span class="scene-cell"><i class="scene-sprite" data-sheet="' +
      scene.sheet + '" data-col="' + scene.col + '" data-row="' + scene.row + '"></i></span></span>';
  }

  function fitScenes(root) {
    (root || document).querySelectorAll('.scene-frame').forEach(function (frame) {
      const cell = frame.querySelector('.scene-cell');
      const sprite = frame.querySelector('.scene-sprite');
      if (!cell || !sprite) return;
      const w = frame.clientWidth;
      const h = frame.clientHeight;
      if (!w || !h) return;
      const cw = Math.max(w, h * 2.25);
      const ch = cw / 2.25;
      cell.style.width = cw + 'px';
      cell.style.height = ch + 'px';
      const col = Number(sprite.dataset.col) || 0;
      const row = Number(sprite.dataset.row) || 0;
      sprite.style.left = (-col * 100) + '%';
      sprite.style.top = (-row * 100) + '%';
      sprite.style.transformOrigin = (col * 50 + 25) + '% ' + (row * (100 / 3) + (100 / 6)) + '%';
    });
  }

  function fitVisibleScenes() {
    fitScenes(document);
    requestAnimationFrame(function () { fitScenes(document); });
  }

  function visibleCount() {
    if (filter === '全部') return routes.length;
    return routes.filter(function (route) { return route && route.group === filter; }).length;
  }

  function syncMap() {
    if (!map) return;
    map.setState({
      filter: filter,
      hoverId: hoverId,
      selectedId: selectedId,
      stopIndex: stopIndex,
      badgesOn: badgesOn
    });
  }

  function paintList() {
    const rows = listEl.querySelectorAll('.route-row');
    rows.forEach(function (row) {
      const route = routeById(row.dataset.id);
      const show = filter === '全部' || (route && route.group === filter);
      row.hidden = !show;
      row.classList.toggle('is-hot', hoverId === row.dataset.id || selectedId === row.dataset.id);
      row.classList.toggle('is-dim', !!(hoverId && hoverId !== row.dataset.id));
    });
    document.querySelectorAll('.chip').forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.group === filter));
    });
    if (countEl) countEl.textContent = visibleCount() + ' 条';
  }

  function renderList() {
    listEl.replaceChildren();
    routes.forEach(function (route, index) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'route-row';
      btn.dataset.id = route.id;
      btn.innerHTML = sceneMarkup(index) +
        '<span class="route-meta"><span class="route-name"><i class="route-code" data-group="' + route.group + '">' +
        route.code + '</i><strong></strong></span><span class="route-tag"></span></span>' +
        '<span class="route-go" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 3.5 10.8 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      btn.querySelector('strong').textContent = route.name;
      btn.querySelector('.route-tag').textContent = route.tagline;
      btn.addEventListener('click', function () { openRoute(route.id, { push: true }); });
      btn.addEventListener('pointerenter', function () { setHover(route.id); });
      btn.addEventListener('pointerleave', function () { setHover(null); });
      btn.addEventListener('focus', function () { setHover(route.id); });
      btn.addEventListener('blur', function () { setHover(null); });
      listEl.appendChild(btn);
    });
    paintList();
    fitVisibleScenes();
  }

  function renderDetail(route) {
    const index = routes.indexOf(route);
    detailScroll.innerHTML = sceneMarkup(index, 'detail-photo') +
      '<h2></h2><p class="detail-via"></p><p class="detail-summary"></p><ol class="timeline"></ol>';
    detailScroll.querySelector('h2').textContent = route.name;
    detailScroll.querySelector('.detail-via').textContent = route.via;
    detailScroll.querySelector('.detail-summary').textContent = route.summary;
    const timeline = detailScroll.querySelector('.timeline');
    (route.stops || []).forEach(function (stop, i) {
      const item = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stop-row';
      btn.dataset.index = String(i);
      btn.innerHTML = '<strong></strong><span></span>';
      btn.querySelector('strong').textContent = (i + 1) + '  ' + stop.name;
      btn.querySelector('span').textContent = stop.note || '';
      btn.addEventListener('click', function () { selectStop(i); });
      item.appendChild(btn);
      timeline.appendChild(item);
    });
    allowStopScroll = false;
    highlightStop();
    detailScroll.scrollTop = 0;
    fitVisibleScenes();
  }

  function scrollCurrentStop() {
    const row = detailScroll.querySelector('.stop-row.is-current');
    if (!row) return;
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < detailScroll.scrollTop) detailScroll.scrollTop = Math.max(0, top - 8);
    else if (bottom > detailScroll.scrollTop + detailScroll.clientHeight) {
      detailScroll.scrollTop = bottom - detailScroll.clientHeight + 8;
    }
  }

  function highlightStop() {
    detailScroll.querySelectorAll('.stop-row').forEach(function (row) {
      const on = Number(row.dataset.index) === stopIndex;
      row.classList.toggle('is-current', on);
    });
    if (allowStopScroll) scrollCurrentStop();
  }

  function setHover(id) {
    if (hoverId === id) return;
    hoverId = id;
    paintList();
    syncMap();
  }

  function stopTour(resetLabel) {
    if (tour.raf) cancelAnimationFrame(tour.raf);
    tour = { mode: 'idle', raf: 0, started: 0, pausedAt: 0, elapsed: 0 };
    if (map) map.setTourPose(null);
    if (resetLabel !== false) {
      tourBtn.textContent = '沿线漫游';
      tourBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function pathPoint(route, dist) {
    const path = route.path || [];
    if (!path.length) return { lng: 104, lat: 36, nextLng: 104, nextLat: 36 };
    let left = dist;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
      if (left <= seg) {
        const t = left / seg;
        return {
          lng: a[0] + (b[0] - a[0]) * t,
          lat: a[1] + (b[1] - a[1]) * t,
          nextLng: b[0],
          nextLat: b[1]
        };
      }
      left -= seg;
    }
    const last = path[path.length - 1];
    const prev = path[Math.max(0, path.length - 2)];
    return { lng: last[0], lat: last[1], nextLng: last[0] + (last[0] - prev[0]), nextLat: last[1] + (last[1] - prev[1]) };
  }

  function stopDistances(route) {
    const path = route.path || [];
    const acc = [0];
    for (let i = 1; i < path.length; i++) {
      acc[i] = acc[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    }
    return (route.stops || []).map(function (stop) { return acc[stop.at] || 0; });
  }

  function isClosedRoute(route) {
    const path = route && route.path;
    return !!(path && path.length > 1 && path[0][0] === path[path.length - 1][0] && path[0][1] === path[path.length - 1][1]);
  }

  function tourDuration(route) {
    const stops = (route.stops || []).length;
    const n = Math.max(1, isClosedRoute(route) ? stops : stops - 1);
    return n * 2400;
  }

  function applyTourTime(route, elapsed) {
    const dists = stopDistances(route);
    const totalStops = Math.max(1, dists.length);
    const closed = isClosedRoute(route);
    const segs = closed ? totalStops : Math.max(1, totalStops - 1);
    const dur = segs * 2400;
    const t = Math.min(elapsed, dur);
    const seg = Math.min(segs - 1, Math.floor(t / 2400));
    const local = reduceMotion ? 1 : ((t / 2400) - seg);
    const from = dists[seg] || 0;
    let to = dists[seg + 1];
    if (to == null) {
      const path = route.path;
      let total = 0;
      for (let i = 1; i < path.length; i++) total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      to = total;
    }
    const dist = from + (to - from) * local;
    const pose = pathPoint(route, dist);
    const heading = map ? map.headingAt(route.id, pose.lng, pose.lat, pose.nextLng, pose.nextLat) : 0;
    if (map) map.setTourPose({ lng: pose.lng, lat: pose.lat, heading: heading });
    let nextStop = local > 0.92 ? Math.min(totalStops - 1, seg + 1) : seg;
    if (t >= dur) nextStop = closed ? 0 : totalStops - 1;
    if (nextStop !== stopIndex) {
      stopIndex = nextStop;
      allowStopScroll = true;
      highlightStop();
      syncMap();
    }
    return t >= dur;
  }

  function tickTour(now) {
    const route = routeById(selectedId);
    if (!route || tour.mode !== 'play') return;
    tour.elapsed = now - tour.started;
    const done = applyTourTime(route, tour.elapsed);
    if (done) {
      tour.mode = 'done';
      tourBtn.textContent = '重播漫游';
      tourBtn.setAttribute('aria-pressed', 'false');
      return;
    }
    tour.raf = requestAnimationFrame(tickTour);
  }

  function startTour(replay) {
    const route = routeById(selectedId);
    if (!route) return;
    if (tour.mode === 'play' && !replay) {
      tour.mode = 'pause';
      tour.pausedAt = performance.now();
      if (tour.raf) cancelAnimationFrame(tour.raf);
      tourBtn.textContent = '继续漫游';
      tourBtn.setAttribute('aria-pressed', 'false');
      return;
    }
    if (tour.mode === 'pause' && !replay) {
      tour.mode = 'play';
      tour.started = performance.now() - tour.elapsed;
      tourBtn.textContent = '暂停漫游';
      tourBtn.setAttribute('aria-pressed', 'true');
      tour.raf = requestAnimationFrame(tickTour);
      return;
    }
    stopTour(false);
    stopIndex = 0;
    allowStopScroll = true;
    highlightStop();
    tour.mode = 'play';
    tour.started = performance.now();
    tour.elapsed = 0;
    tourBtn.textContent = '暂停漫游';
    tourBtn.setAttribute('aria-pressed', 'true');
    tour.raf = requestAnimationFrame(tickTour);
  }

  function showList() {
    selectedId = null;
    stopIndex = 0;
    hoverId = null;
    allowStopScroll = false;
    stopTour();
    detailEl.hidden = true;
    listPane.hidden = false;
    listEl.scrollTop = listScroll;
    paintList();
    fitVisibleScenes();
    syncMap();
  }

  function showRoute(id, index) {
    const route = routeById(id);
    if (!route) {
      showList();
      return;
    }
    if (!selectedId) listScroll = listEl.scrollTop;
    selectedId = id;
    stopIndex = index || 0;
    hoverId = null;
    allowStopScroll = false;
    stopTour();
    listPane.hidden = true;
    detailEl.hidden = false;
    renderDetail(route);
    paintList();
    syncMap();
  }

  function historyState() {
    try { return history.state || {}; } catch (err) { return {}; }
  }

  function writeHistory(mode, id, push, fromList) {
    const payload = mode === 'route'
      ? { driveView: 'route', id: id, filter: filter, scroll: listScroll, fromList: !!fromList }
      : { driveView: 'list', filter: filter, scroll: listScroll };
    const url = mode === 'route' ? '#' + id : location.pathname + location.search;
    try {
      if (push) history.pushState(payload, '', url);
      else history.replaceState(payload, '', url);
    } catch (err) { /* file:// may block history URLs */ }
  }

  function rememberList() {
    if (!selectedId) listScroll = listEl.scrollTop;
    writeHistory('list', null, false);
  }

  function openRoute(id, opts) {
    const push = !opts || opts.push !== false;
    const state = historyState();
    const alreadyRoute = state.driveView === 'route' || !!selectedId;
    if (!alreadyRoute) rememberList();
    showRoute(id, 0);
    if (push && !alreadyRoute) writeHistory('route', id, true, true);
    else writeHistory('route', id, false, !!(state.driveView === 'route' && state.fromList));
  }

  function backToList() {
    const state = historyState();
    try {
      if (state.driveView === 'route' && state.fromList) {
        history.back();
        return;
      }
    } catch (err) { /* fall through to replace */ }
    showList();
    writeHistory('list', null, false);
  }

  function selectStop(index) {
    if (tour.mode === 'play' || tour.mode === 'pause') stopTour();
    stopIndex = index;
    allowStopScroll = true;
    highlightStop();
    syncMap();
  }

  function hashRoute() {
    const id = (location.hash || '').replace(/^#/, '');
    return routeById(id) ? id : null;
  }

  function openSources() {
    sources.hidden = false;
    document.querySelector('#close-sources').focus();
  }

  function closeSources() {
    sources.hidden = true;
    document.querySelector('#open-sources').focus();
  }

  function applyFilter(next) {
    filter = next;
    hoverId = null;
    listEl.scrollTop = 0;
    listScroll = 0;
    paintList();
    fitVisibleScenes();
    syncMap();
    if (!selectedId) writeHistory('list', null, false);
  }

  renderList();

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyFilter(chip.dataset.group);
    });
  });

  document.querySelector('.all-routes').addEventListener('click', function () {
    backToList();
  });
  tourBtn.addEventListener('click', function () { startTour(tour.mode === 'done'); });
  document.querySelector('#zoom-in').addEventListener('click', function () { if (map) map.zoomBy(1.23); });
  document.querySelector('#zoom-out').addEventListener('click', function () { if (map) map.zoomBy(0.813); });
  document.querySelector('#reset-view').addEventListener('click', function () { if (map) map.resetView(); });
  document.querySelector('#compass').addEventListener('click', function () { if (map) map.resetView(); });
  badgesBtn.addEventListener('click', function () {
    badgesOn = !badgesOn;
    badgesBtn.setAttribute('aria-pressed', String(badgesOn));
    syncMap();
  });
  document.querySelector('#open-sources').addEventListener('click', openSources);
  document.querySelector('#close-sources').addEventListener('click', closeSources);
  sources.addEventListener('click', function (event) { if (event.target === sources) closeSources(); });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (!sources.hidden) {
      event.preventDefault();
      closeSources();
      return;
    }
    if (selectedId) {
      event.preventDefault();
      backToList();
    }
  });

  window.addEventListener('popstate', function (event) {
    const state = event.state || {};
    if (state.filter) filter = state.filter;
    if (typeof state.scroll === 'number') listScroll = state.scroll;
    hoverId = null;
    if (state.driveView === 'route' && state.id) showRoute(state.id, 0);
    else showList();
  });

  window.addEventListener('hashchange', function () {
    const state = historyState();
    const id = hashRoute();
    if (state.driveView === 'route' && state.id === id) return;
    if (state.driveView === 'list' && !id) return;
    if (id) {
      showRoute(id, 0);
      writeHistory('route', id, false, false);
      return;
    }
    showList();
    writeHistory('list', null, false);
  });

  window.addEventListener('resize', function () {
    fitVisibleScenes();
    if (map) map.resize();
  });

  const terrain = document.querySelector('#terrain');
  if (terrain && typeof window.createDriveMap === 'function') {
    map = window.createDriveMap(terrain, routes, {
      onSelectRoute: function (id) { openRoute(id, { push: true }); },
      onHoverRoute: function (id) { setHover(id); },
      onSelectStop: function (index) { selectStop(index); },
      onBackToList: backToList
    });
  }

  const initial = hashRoute();
  try {
    const existing = historyState();
    if (existing.filter) filter = existing.filter;
    if (typeof existing.scroll === 'number') listScroll = existing.scroll;
    if (initial) {
      const fromList = existing.driveView === 'route' && existing.id === initial && !!existing.fromList;
      history.replaceState({ driveView: 'route', id: initial, filter: filter, scroll: listScroll, fromList: fromList }, '', '#' + initial);
      showRoute(initial, 0);
    } else {
      history.replaceState({ driveView: 'list', filter: filter, scroll: listScroll }, '', location.pathname + location.search);
      showList();
    }
  } catch (err) {
    if (initial) showRoute(initial, 0);
    else showList();
  }
  syncMap();
})();
