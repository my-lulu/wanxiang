(function (global) {
  'use strict';

  var DB_NAME = 'wanxiang-world-passport';
  var DB_VER = 1;
  var MAGIC = [0x57, 0x58, 0x50, 0x31];
  var FORMAT = 'wanxiang-world-passport';
  var MAX_JSON = 1000000;
  var MAX_MEDIA = 4000;
  var IMAGE_MIME = Object.create(null);
  IMAGE_MIME['image/jpeg'] = 1;
  IMAGE_MIME['image/jpg'] = 1;
  IMAGE_MIME['image/png'] = 1;
  IMAGE_MIME['image/webp'] = 1;
  IMAGE_MIME['image/gif'] = 1;
  IMAGE_MIME['image/heic'] = 1;
  IMAGE_MIME['image/heif'] = 1;
  IMAGE_MIME['image/avif'] = 1;
  var VIDEO_MIME = Object.create(null);
  VIDEO_MIME['video/mp4'] = 1;
  VIDEO_MIME['video/webm'] = 1;
  VIDEO_MIME['video/ogg'] = 1;
  VIDEO_MIME['video/quicktime'] = 1;
  VIDEO_MIME['video/x-m4v'] = 1;
  VIDEO_MIME['video/m4v'] = 1;

  function $(id) { return document.getElementById(id); }

  function normMime(mime) {
    return String(mime || '').split(';')[0].trim().toLowerCase();
  }

  function isAllowedMime(mime) {
    mime = normMime(mime);
    return !!(IMAGE_MIME[mime] || VIDEO_MIME[mime]);
  }

  function isImageMime(mime) { return !!IMAGE_MIME[normMime(mime)]; }
  function isVideoMime(mime) { return !!VIDEO_MIME[normMime(mime)]; }

  function looksLikeMarkup(bytes) {
    var i = 0;
    while (i < bytes.length && (bytes[i] === 0x09 || bytes[i] === 0x0a || bytes[i] === 0x0d || bytes[i] === 0x20)) i++;
    if (i >= bytes.length) return false;
    if (bytes[i] === 0x3c) return true;
    var head = '';
    for (var n = 0; n < Math.min(bytes.length, 64); n++) head += String.fromCharCode(bytes[n]);
    head = head.toLowerCase();
    return head.indexOf('<svg') >= 0 || head.indexOf('<html') >= 0 || head.indexOf('<script') >= 0;
  }

  function brandAt(bytes, offset) {
    if (!bytes || offset + 4 > bytes.length) return '';
    return String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
  }

  function sniffFtyp(bytes) {
    if (!bytes || bytes.length < 12) return '';
    if (!(bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70)) return '';
    var brands = [brandAt(bytes, 8)];
    for (var i = 16; i + 4 <= bytes.length; i += 4) brands.push(brandAt(bytes, i));
    var lower = brands.map(function (brand) { return brand.toLowerCase().replace(/\s+$/g, ''); });
    function has(list) {
      return lower.some(function (brand) { return list.indexOf(brand) >= 0; });
    }
    if (has(['avif', 'avis'])) return 'image/avif';
    if (has(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis'])) return 'image/heic';
    if (has(['mif1', 'msf1', 'heif'])) return 'image/heif';
    if (brands[0] === 'qt  ' || has(['qt'])) return 'video/quicktime';
    if (brands[0] === 'M4V ' || brands[0] === 'M4VH' || brands[0] === 'M4VP' || has(['m4v', 'm4vh', 'm4vp'])) return 'video/x-m4v';
    if (has(['isom', 'iso2', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'dash', 'mmp4', 'mp4v'])) return 'video/mp4';
    return '';
  }

  function sniffMime(bytes) {
    if (!bytes || bytes.length < 12) return '';
    if (looksLikeMarkup(bytes)) return '';
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'video/webm';
    var ftyp = sniffFtyp(bytes);
    if (ftyp) return ftyp;
    if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return 'video/ogg';
    return '';
  }

  function formatSize(n) {
    var size = Number(n) || 0;
    if (size < 1024) return size + ' B';
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB';
    if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB';
    return (size / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }

  function isPlainId(id) {
    return typeof id === 'string' && id.length > 0 && id.length <= 80
      && id !== '__proto__' && id !== 'constructor' && id !== 'prototype';
  }

  function readHead(blob) {
    return blob.slice(0, 64).arrayBuffer().then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  function newId() {
    if (global.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function storageError(err) {
    var name = err && err.name ? err.name : '';
    var msg = err && err.message ? String(err.message) : '';
    if (name === 'QuotaExceededError' || /quota/i.test(msg)) return '本机存储空间不足，未能保存这份文件。请保留原件。';
    if (name === 'InvalidStateError' || name === 'UnknownError') return '本机存储暂时不可用，未能保存。请保留原件。';
    if (/indexedDB|IDB|storage|存储/i.test(msg) || name === 'SecurityError') return '当前浏览器无法使用本机存储，未能保存。请保留原件。';
    return msg || '保存失败，请保留原件。';
  }

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) {
        reject(new Error('当前浏览器无法使用本机存储'));
        return;
      }
      var req;
      try { req = indexedDB.open(DB_NAME, DB_VER); }
      catch (err) { reject(err); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains('visits')) db.createObjectStore('visits', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('media')) {
          var media = db.createObjectStore('media', { keyPath: 'id' });
          media.createIndex('spotId', 'spotId', { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('无法打开本机存储')); };
    });
  }

  function txDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error || new Error('存储事务失败')); };
      tx.onabort = function () { reject(tx.error || new Error('存储事务已中止')); };
    });
  }

  function reqToPromise(req) {
    return new Promise(function (resolve, reject) {
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('读取本机存储失败')); };
    });
  }

  function createWorldPassport(options) {
    var opts = options || {};
    var spots = (opts.spots || []).slice();
    var spotMap = Object.create(null);
    spots.forEach(function (spot) {
      if (spot && isPlainId(spot.id)) spotMap[spot.id] = spot;
    });
    var getSpotImgSrc = typeof opts.getSpotImgSrc === 'function' ? opts.getSpotImgSrc : function () { return ''; };
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};
    var onSelect = typeof opts.onSelect === 'function' ? opts.onSelect : function () {};

    var db = null;
    var dbError = '';
    var visits = {};
    var mediaMeta = {};
    var mediaBySpot = {};
    var currentId = null;
    var showToken = 0;
    var objectUrls = [];
    var pendingDelete = null;
    var lastFocus = null;
    var visitBusy = false;
    var addBusy = false;
    var backupBusy = false;
    var readyPromise = null;

    function rememberUrl(url) {
      objectUrls.push(url);
      return url;
    }

    function revokeAll() {
      objectUrls.forEach(function (url) {
        try { URL.revokeObjectURL(url); } catch (e) {}
      });
      objectUrls = [];
    }

    function stopMedia(root) {
      if (!root) return;
      root.querySelectorAll('video').forEach(function (video) {
        try { video.pause(); } catch (e) {}
        video.removeAttribute('src');
        try { video.load(); } catch (e2) {}
      });
    }

    function setStatus(text, isError) {
      var el = $('drawer-passport-status');
      if (!el) return;
      if (!text) {
        el.hidden = true;
        el.textContent = '';
        el.classList.remove('is-error');
        return;
      }
      el.hidden = false;
      el.textContent = text;
      el.classList.toggle('is-error', !!isError);
    }

    function albumStatus(text, isError) {
      var el = $('passport-album-status');
      if (!el) return;
      el.hidden = !text;
      el.textContent = text || '';
      el.classList.toggle('is-error', !!isError);
    }

    function visitedCount() {
      return Object.keys(visits).length;
    }

    function mediaCount(id) {
      return (mediaBySpot[id] || []).length;
    }

    function rebuildIndex() {
      mediaBySpot = {};
      Object.keys(mediaMeta).forEach(function (id) {
        var item = mediaMeta[id];
        if (!mediaBySpot[item.spotId]) mediaBySpot[item.spotId] = [];
        mediaBySpot[item.spotId].push(item);
      });
      Object.keys(mediaBySpot).forEach(function (spotId) {
        mediaBySpot[spotId].sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
      });
    }

    function updateHeader() {
      var countEl = $('passport-visited-count');
      var totalEl = $('passport-spot-total');
      var btn = $('btn-passport');
      if (countEl) countEl.textContent = String(visitedCount());
      if (totalEl) totalEl.textContent = String(spots.length);
      if (btn) {
        btn.setAttribute('aria-label', '集邮册 ' + visitedCount() + '/' + spots.length);
        btn.classList.toggle('has-progress', visitedCount() > 0);
      }
    }

    function updateVisitButton() {
      var btn = $('btn-passport-visit');
      if (!btn) return;
      var on = !!(currentId && visits[currentId]);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('is-on', on);
      btn.textContent = on ? '★ 已点亮' : '☆ 我去过';
    }

    function ensureDb() {
      if (db) return Promise.resolve(db);
      if (dbError) return Promise.reject(new Error(dbError));
      return openDb().then(function (opened) {
        db = opened;
        return db;
      }).catch(function (err) {
        dbError = storageError(err);
        throw new Error(dbError);
      });
    }

    function loadAll() {
      return ensureDb().then(function () {
        var tx = db.transaction(['visits', 'media'], 'readonly');
        var visitReq = tx.objectStore('visits').getAll();
        var mediaStore = tx.objectStore('media');
        return Promise.all([reqToPromise(visitReq), new Promise(function (resolve, reject) {
          var list = [];
          var cursorReq = mediaStore.openCursor();
          cursorReq.onsuccess = function () {
            var cursor = cursorReq.result;
            if (!cursor) { resolve(list); return; }
            var row = cursor.value || {};
            list.push({
              id: row.id,
              spotId: row.spotId,
              name: row.name,
              mime: row.mime,
              size: row.size,
              createdAt: row.createdAt
            });
            cursor.continue();
          };
          cursorReq.onerror = function () { reject(cursorReq.error || new Error('读取相册失败')); };
        })]).then(function (pair) {
          visits = Object.create(null);
          (pair[0] || []).forEach(function (row) {
            if (row && isPlainId(row.id) && Object.hasOwn(spotMap, row.id)) visits[row.id] = row;
          });
          mediaMeta = Object.create(null);
          (pair[1] || []).forEach(function (row) {
            if (row && isPlainId(row.id) && isPlainId(row.spotId) && Object.hasOwn(spotMap, row.spotId) && isAllowedMime(row.mime)) {
              mediaMeta[row.id] = row;
            }
          });
          rebuildIndex();
        });
      });
    }

    function getMediaRecord(id) {
      return ensureDb().then(function () {
        var tx = db.transaction('media', 'readonly');
        return reqToPromise(tx.objectStore('media').get(id));
      });
    }

    function putVisit(id, on) {
      return ensureDb().then(function () {
        var tx = db.transaction('visits', 'readwrite');
        var store = tx.objectStore('visits');
        if (on) store.put({ id: id, at: Date.now() });
        else store.delete(id);
        return txDone(tx).then(function () {
          if (on) visits[id] = { id: id, at: Date.now() };
          else delete visits[id];
        });
      });
    }

    function putMedia(record) {
      return ensureDb().then(function () {
        var tx = db.transaction('media', 'readwrite');
        tx.objectStore('media').put(record);
        return txDone(tx).then(function () {
          mediaMeta[record.id] = {
            id: record.id,
            spotId: record.spotId,
            name: record.name,
            mime: record.mime,
            size: record.size,
            createdAt: record.createdAt
          };
          rebuildIndex();
        });
      });
    }

    function deleteMedia(id) {
      return ensureDb().then(function () {
        var tx = db.transaction('media', 'readwrite');
        tx.objectStore('media').delete(id);
        return txDone(tx).then(function () {
          delete mediaMeta[id];
          rebuildIndex();
        });
      });
    }

    function validateFile(file) {
      if (!file) return Promise.reject(new Error('未选择文件'));
      var declared = normMime(file.type);
      var label = (file.name || '未命名') + '（' + formatSize(file.size) + '）';
      if (declared && !isAllowedMime(declared)) {
        return Promise.reject(new Error(label + ' 不是支持的图片或视频。'));
      }
      if (!file.size) {
        return Promise.reject(new Error(label + ' 是空文件，未保存。'));
      }
      return readHead(file).then(function (bytes) {
        if (looksLikeMarkup(bytes)) throw new Error(label + ' 是网页或脚本，未保存。');
        var sniffed = sniffMime(bytes);
        if (!sniffed) throw new Error(label + ' 无法识别，未保存。');
        if (declared && isImageMime(declared) !== isImageMime(sniffed)) {
          throw new Error(label + ' 类型与内容不符，未保存。');
        }
        if (declared && isVideoMime(declared) && !isVideoMime(sniffed)) {
          throw new Error(label + ' 类型与内容不符，未保存。');
        }
        return sniffed;
      });
    }

    function renderStrip(token) {
      var strip = $('drawer-passport-strip');
      if (!strip) return Promise.resolve();
      stopMedia(strip);
      revokeAll();
      strip.innerHTML = '';
      pendingDelete = null;
      var list = currentId ? (mediaBySpot[currentId] || []) : [];
      if (!list.length) {
        strip.hidden = true;
        return Promise.resolve();
      }
      strip.hidden = false;
      return Promise.all(list.map(function (meta) {
        return getMediaRecord(meta.id).then(function (row) { return { meta: meta, row: row }; });
      })).then(function (rows) {
        if (token !== showToken || currentId !== list[0].spotId) return;
        rows.forEach(function (item) {
          var meta = item.meta;
          var row = item.row;
          if (!row || !row.blob) return;
          var card = document.createElement('div');
          card.className = 'passport-thumb';
          card.setAttribute('data-media-id', meta.id);

          var preview = document.createElement('button');
          preview.type = 'button';
          preview.className = 'passport-thumb-preview';
          preview.setAttribute('aria-label', '查看 ' + (meta.name || '相册文件'));

          var url = rememberUrl(URL.createObjectURL(row.blob));
          if (isImageMime(meta.mime)) {
            var img = document.createElement('img');
            img.alt = '';
            img.src = url;
            img.addEventListener('error', function () {
              preview.textContent = '无法预览，可下载';
            });
            preview.appendChild(img);
            preview.addEventListener('click', function () { openViewer(meta, url, 'image'); });
          } else {
            var video = document.createElement('video');
            video.src = url;
            video.muted = true;
            video.playsInline = true;
            video.preload = 'metadata';
            video.setAttribute('playsinline', '');
            preview.appendChild(video);
            var play = document.createElement('span');
            play.className = 'passport-thumb-play';
            play.setAttribute('aria-hidden', 'true');
            preview.appendChild(play);
            preview.addEventListener('click', function () { openViewer(meta, url, 'video'); });
          }

          var name = document.createElement('div');
          name.className = 'passport-thumb-name';
          name.textContent = meta.name || '未命名';

          var actions = document.createElement('div');
          actions.className = 'passport-thumb-actions';

          var down = document.createElement('a');
          down.className = 'passport-mini-btn';
          down.href = url;
          down.download = meta.name || (isImageMime(meta.mime) ? 'photo' : 'video');
          down.textContent = '下载';

          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'passport-mini-btn is-danger';
          del.textContent = '删除';
          del.addEventListener('click', function () { askDelete(meta.id, card); });

          actions.appendChild(down);
          actions.appendChild(del);
          card.appendChild(preview);
          card.appendChild(name);
          card.appendChild(actions);
          strip.appendChild(card);
        });
      }).catch(function (err) {
        if (token !== showToken) return;
        setStatus(storageError(err), true);
      });
    }

    function askDelete(id, card) {
      if (pendingDelete === id && card.querySelector('.passport-thumb-confirm')) return;
      pendingDelete = id;
      var box = card.querySelector('.passport-thumb-confirm');
      if (box) box.remove();
      box = document.createElement('div');
      box.className = 'passport-thumb-confirm';
      var tip = document.createElement('p');
      tip.textContent = '只删除本机保存的副本，不会删除原件。';
      var row = document.createElement('div');
      row.className = 'passport-thumb-actions';
      var cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'passport-mini-btn';
      cancel.textContent = '取消';
      cancel.addEventListener('click', function () {
        pendingDelete = null;
        box.remove();
      });
      var ok = document.createElement('button');
      ok.type = 'button';
      ok.className = 'passport-mini-btn is-danger';
      ok.textContent = '确认删除';
      ok.addEventListener('click', function () {
        if (pendingDelete !== id) return;
        deleteMedia(id).then(function () {
          pendingDelete = null;
          setStatus('');
          onChange();
          return renderStrip(showToken);
        }).catch(function (err) {
          setStatus(storageError(err), true);
        });
      });
      row.appendChild(cancel);
      row.appendChild(ok);
      box.appendChild(tip);
      box.appendChild(row);
      card.appendChild(box);
      ok.focus();
    }

    function closeViewer() {
      var viewer = $('passport-viewer');
      if (!viewer) return;
      stopMedia(viewer);
      viewer.hidden = true;
      var body = $('passport-viewer-body');
      if (body) body.innerHTML = '';
    }

    function openViewer(meta, url, kind) {
      var viewer = $('passport-viewer');
      var body = $('passport-viewer-body');
      var title = $('passport-viewer-title');
      if (!viewer || !body) return;
      stopMedia(viewer);
      body.innerHTML = '';
      if (title) title.textContent = meta.name || '';
      if (kind === 'image') {
        var img = document.createElement('img');
        img.alt = meta.name || '';
        img.src = url;
        img.addEventListener('error', function () {
          body.innerHTML = '';
          var fail = document.createElement('p');
          fail.textContent = '这张图片无法解码，可下载原件。';
          body.appendChild(fail);
        });
        body.appendChild(img);
      } else {
        var video = document.createElement('video');
        video.src = url;
        video.controls = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.addEventListener('error', function () {
          body.innerHTML = '';
          var fail = document.createElement('p');
          fail.textContent = '这段视频无法播放，可下载原件。';
          body.appendChild(fail);
        });
        body.appendChild(video);
      }
      var down = document.createElement('a');
      down.className = 'passport-mini-btn';
      down.href = url;
      down.download = meta.name || 'original';
      down.textContent = '下载原件';
      body.appendChild(down);
      viewer.hidden = false;
      var closeBtn = $('passport-viewer-close');
      if (closeBtn) closeBtn.focus();
    }

    function stampCard(spot, extraClass) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'passport-stamp' + (extraClass ? ' ' + extraClass : '');
      btn.setAttribute('data-spot-id', spot.id);

      var frame = document.createElement('span');
      frame.className = 'passport-stamp-frame';
      var img = document.createElement('img');
      img.alt = '';
      img.src = getSpotImgSrc(spot) || '';
      img.addEventListener('error', function () { img.removeAttribute('src'); });
      frame.appendChild(img);

      var name = document.createElement('span');
      name.className = 'passport-stamp-name';
      name.textContent = spot.name;

      var country = document.createElement('span');
      country.className = 'passport-stamp-country';
      country.textContent = spot.country || '';

      var count = document.createElement('span');
      count.className = 'passport-stamp-count';
      var n = mediaCount(spot.id);
      count.textContent = n ? (n + ' 份影像') : '尚无影像';

      var mark = document.createElement('span');
      mark.className = 'passport-postmark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '★';

      btn.appendChild(frame);
      btn.appendChild(name);
      btn.appendChild(country);
      btn.appendChild(count);
      btn.appendChild(mark);
      btn.addEventListener('click', function () {
        closeAlbum();
        onSelect(spot.id);
      });
      return btn;
    }

    function renderAlbum() {
      var progress = $('passport-album-progress');
      var lit = $('passport-album-lit');
      var loose = $('passport-album-loose');
      var empty = $('passport-album-empty');
      if (progress) progress.textContent = '已点亮 ' + visitedCount() + ' / ' + spots.length;
      if (!lit || !loose || !empty) return;
      lit.innerHTML = '';
      loose.innerHTML = '';
      var litSpots = spots.filter(function (spot) { return !!visits[spot.id]; });
      var looseSpots = spots.filter(function (spot) { return !visits[spot.id] && mediaCount(spot.id) > 0; });
      litSpots.forEach(function (spot) { lit.appendChild(stampCard(spot, 'is-lit')); });
      looseSpots.forEach(function (spot) { loose.appendChild(stampCard(spot, 'is-loose')); });
      var total = litSpots.length + looseSpots.length;
      lit.classList.toggle('is-one', litSpots.length === 1);
      lit.classList.toggle('is-two', litSpots.length === 2);
      loose.classList.toggle('is-one', looseSpots.length === 1);
      loose.classList.toggle('is-two', looseSpots.length === 2);
      var dialog = $('passport-dialog');
      if (dialog) {
        dialog.dataset.stamps = String(total);
        dialog.classList.toggle('is-compact', total <= 1);
        dialog.classList.toggle('is-wide', total >= 3);
      }
      var bar = $('passport-progress-bar');
      if (bar) bar.style.width = (spots.length ? (visitedCount() / spots.length * 100) : 0) + '%';
      var looseWrap = $('passport-album-loose-wrap');
      if (looseWrap) looseWrap.hidden = looseSpots.length === 0;
      empty.hidden = !(litSpots.length === 0 && looseSpots.length === 0);
    }

    function openAlbum() {
      var dialog = $('passport-dialog');
      if (!dialog) return;
      lastFocus = document.activeElement;
      renderAlbum();
      albumStatus(dbError || '', !!dbError);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      var closeBtn = $('passport-dialog-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeAlbum() {
      var dialog = $('passport-dialog');
      if (!dialog) return;
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus(); } catch (e) {}
      }
    }

    function showSpot(id) {
      var token = ++showToken;
      currentId = id || null;
      pendingDelete = null;
      setStatus(dbError || '', !!dbError);
      updateVisitButton();
      var scroll = document.querySelector('#detail-drawer .thin-scroll');
      if (scroll) scroll.scrollTop = 0;
      closeViewer();
      return renderStrip(token);
    }

    function closeSpot() {
      showToken += 1;
      currentId = null;
      pendingDelete = null;
      closeViewer();
      var strip = $('drawer-passport-strip');
      stopMedia(strip);
      revokeAll();
      if (strip) {
        strip.innerHTML = '';
        strip.hidden = true;
      }
      setStatus('');
      updateVisitButton();
    }

    function addFiles(fileList) {
      var files = Array.prototype.slice.call(fileList || []);
      if (!currentId || !files.length || addBusy) return Promise.resolve();
      addBusy = true;
      var spotId = currentId;
      var token = showToken;
      setStatus('正在保存到本机…');
      var chain = Promise.resolve();
      var saved = 0;
      var failed = [];
      files.forEach(function (file) {
        chain = chain.then(function () {
          return validateFile(file).then(function (mime) {
            var record = {
              id: newId(),
              spotId: spotId,
              name: String(file.name || '未命名').slice(0, 180),
              mime: mime,
              size: file.size,
              createdAt: Date.now(),
              blob: file
            };
            return putMedia(record).then(function () { saved += 1; });
          }).catch(function (err) {
            failed.push(err && err.message ? err.message : storageError(err));
          });
        });
      });
      return chain.then(function () {
        if (token !== showToken || currentId !== spotId) return;
        if (failed.length) {
          setStatus((saved ? '已保存 ' + saved + ' 个。' : '未能保存。') + failed.slice(0, 3).join(' '), true);
        } else {
          setStatus('');
        }
        onChange();
        return renderStrip(token);
      }).finally(function () { addBusy = false; });
    }

    function encodeBackup() {
      return ensureDb().then(function () {
        var tx = db.transaction(['visits', 'media'], 'readonly');
        return Promise.all([
          reqToPromise(tx.objectStore('visits').getAll()),
          reqToPromise(tx.objectStore('media').getAll())
        ]);
      }).then(function (pair) {
        var visitRows = (pair[0] || []).filter(function (row) { return row && spotMap[row.id]; });
        var mediaRows = (pair[1] || []).filter(function (row) {
          return row && row.id && spotMap[row.spotId] && row.blob && isAllowedMime(row.mime);
        });
        var offset = 0;
        var parts = [];
        var media = mediaRows.map(function (row) {
          var size = row.blob.size;
          var item = {
            id: row.id,
            spotId: row.spotId,
            name: row.name || '未命名',
            mime: normMime(row.mime),
            size: size,
            offset: offset,
            length: size,
            createdAt: row.createdAt || 0
          };
          parts.push(row.blob);
          offset += size;
          return item;
        });
        var json = JSON.stringify({
          format: FORMAT,
          version: 1,
          exportedAt: Date.now(),
          visits: visitRows.map(function (row) { return { id: row.id, at: row.at || 0 }; }),
          media: media
        });
        var jsonBytes = new TextEncoder().encode(json);
        if (jsonBytes.length > MAX_JSON) throw new Error('备份清单过大，无法导出。');
        var header = new Uint8Array(10);
        header[0] = MAGIC[0]; header[1] = MAGIC[1]; header[2] = MAGIC[2]; header[3] = MAGIC[3];
        header[4] = 1; header[5] = 0;
        header[6] = jsonBytes.length & 255;
        header[7] = (jsonBytes.length >> 8) & 255;
        header[8] = (jsonBytes.length >> 16) & 255;
        header[9] = (jsonBytes.length >> 24) & 255;
        return new Blob([header, jsonBytes].concat(parts), { type: 'application/octet-stream' });
      });
    }

    function downloadBackup() {
      if (backupBusy) return Promise.resolve();
      backupBusy = true;
      albumStatus('正在导出…');
      return encodeBackup().then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'world-passport-backup.wxp';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        albumStatus('备份已导出。');
        return blob;
      }).catch(function (err) {
        albumStatus(err && err.message ? err.message : storageError(err), true);
        throw err;
      }).finally(function () { backupBusy = false; });
    }

    function readFileBytes(file, start, end) {
      if (start < 0 || end < start || end > file.size) return Promise.reject(new Error('备份文件不完整。'));
      return file.slice(start, end).arrayBuffer().then(function (buf) { return new Uint8Array(buf); });
    }

    function inspectManifest(file, header) {
      if (header.length < 10) throw new Error('备份文件不完整。');
      if (header[0] !== MAGIC[0] || header[1] !== MAGIC[1] || header[2] !== MAGIC[2] || header[3] !== MAGIC[3]) {
        throw new Error('不是本页集邮册备份。');
      }
      var version = header[4] | (header[5] << 8);
      if (version !== 1) throw new Error('备份版本不受支持。');
      var jsonLen = (header[6] | (header[7] << 8) | (header[8] << 16) | (header[9] << 24)) >>> 0;
      if (!jsonLen || jsonLen > MAX_JSON || 10 + jsonLen > file.size) throw new Error('备份清单长度无效。');
      return jsonLen;
    }

    function validateManifest(data, payloadSize) {
      if (!data || data.format !== FORMAT || data.version !== 1) throw new Error('备份清单校验失败。');
      if (!Array.isArray(data.visits) || !Array.isArray(data.media)) throw new Error('备份清单缺少记录。');
      if (data.media.length > MAX_MEDIA) throw new Error('备份中的文件过多。');
      var seen = Object.create(null);
      data.visits.forEach(function (row) {
        if (!row || !isPlainId(row.id) || !Object.hasOwn(spotMap, row.id)) throw new Error('备份含有未知景点。');
      });
      var expect = 0;
      data.media.forEach(function (row) {
        if (!row || !isPlainId(row.id) || Object.hasOwn(seen, row.id)) throw new Error('备份文件编号无效或重复。');
        seen[row.id] = 1;
        if (!isPlainId(row.spotId) || !Object.hasOwn(spotMap, row.spotId)) throw new Error('备份含有未知景点。');
        if (!isAllowedMime(row.mime)) throw new Error('备份含有不支持的文件类型。');
        if (!Number.isInteger(row.offset) || !Number.isInteger(row.length) || !Number.isInteger(row.size)) {
          throw new Error('备份片段位置无效。');
        }
        if (row.length < 1 || row.size < 1 || row.offset !== expect || row.length !== row.size) {
          throw new Error('备份片段长度无效。');
        }
        expect += row.length;
      });
      if (expect !== payloadSize) throw new Error('备份尾部与清单不一致。');
    }

    function importBackup(file) {
      if (!file || backupBusy) return Promise.reject(new Error('未选择备份文件'));
      backupBusy = true;
      albumStatus('正在导入…');
      var jsonLen = 0;
      var data = null;
      return readFileBytes(file, 0, Math.min(10, file.size)).then(function (header) {
        jsonLen = inspectManifest(file, header);
        return readFileBytes(file, 10, 10 + jsonLen);
      }).then(function (jsonBytes) {
        try { data = JSON.parse(new TextDecoder().decode(jsonBytes)); }
        catch (e) { throw new Error('备份清单无法读取。'); }
        var payloadSize = file.size - 10 - jsonLen;
        validateManifest(data, payloadSize);
        var payloadStart = 10 + jsonLen;
        var chain = Promise.resolve();
        data.media.forEach(function (row) {
          chain = chain.then(function () {
            var start = payloadStart + row.offset;
            var end = Math.min(start + 64, start + row.length);
            return readFileBytes(file, start, end).then(function (head) {
              if (head.length < 12 || looksLikeMarkup(head)) throw new Error('备份含有网页或脚本内容，已拒绝。');
              var sniffed = sniffMime(head);
              if (!sniffed) throw new Error('备份中有无法识别的图片或视频。');
              if (isImageMime(row.mime) !== isImageMime(sniffed)) throw new Error('备份文件类型与内容不符。');
              if (isVideoMime(row.mime) && !isVideoMime(sniffed)) throw new Error('备份文件类型与内容不符。');
            });
          });
        });
        return chain;
      }).then(function () {
        return ensureDb().then(function () {
          var tx = db.transaction(['visits', 'media'], 'readonly');
          return reqToPromise(tx.objectStore('media').getAllKeys()).then(function (keys) {
            var existing = Object.create(null);
            (keys || []).forEach(function (key) { if (isPlainId(key)) existing[key] = 1; });
            return existing;
          });
        });
      }).then(function (existing) {
        var payloadStart = 10 + jsonLen;
        return ensureDb().then(function () {
          var tx = db.transaction(['visits', 'media'], 'readwrite');
          var visitStore = tx.objectStore('visits');
          var mediaStore = tx.objectStore('media');
          data.visits.forEach(function (row) {
            if (!Object.hasOwn(visits, row.id)) visitStore.put({ id: row.id, at: row.at || Date.now() });
          });
          data.media.forEach(function (row) {
            if (Object.hasOwn(existing, row.id) || Object.hasOwn(mediaMeta, row.id)) return;
            var start = payloadStart + row.offset;
            mediaStore.put({
              id: row.id,
              spotId: row.spotId,
              name: String(row.name || '未命名').slice(0, 180),
              mime: normMime(row.mime),
              size: row.length,
              createdAt: row.createdAt || Date.now(),
              blob: file.slice(start, start + row.length, normMime(row.mime))
            });
          });
          return txDone(tx);
        });
      }).then(function () { return loadAll(); }).then(function () {
        updateHeader();
        renderAlbum();
        if (currentId) {
          updateVisitButton();
          renderStrip(showToken);
        }
        onChange();
        albumStatus('备份已合并到本机。');
      }).catch(function (err) {
        albumStatus(err && err.message ? err.message : storageError(err), true);
        throw err;
      }).finally(function () { backupBusy = false; });
    }

    function bindUi() {
      var visitBtn = $('btn-passport-visit');
      if (visitBtn) {
        visitBtn.addEventListener('click', function () {
          if (!currentId || visitBusy) return;
          visitBusy = true;
          var next = !visits[currentId];
          putVisit(currentId, next).then(function () {
            setStatus('');
            updateVisitButton();
            updateHeader();
            onChange();
          }).catch(function (err) {
            setStatus(storageError(err), true);
          }).finally(function () { visitBusy = false; });
        });
      }
      var addBtn = $('btn-passport-add');
      var input = $('passport-file-input');
      if (addBtn && input) {
        addBtn.addEventListener('click', function () { input.click(); });
        input.addEventListener('change', function () {
          var files = input.files;
          addFiles(files).finally(function () { input.value = ''; });
        });
      }
      var openBtn = $('btn-passport');
      if (openBtn) openBtn.addEventListener('click', openAlbum);
      var closeBtn = $('passport-dialog-close');
      if (closeBtn) closeBtn.addEventListener('click', closeAlbum);
      var dialog = $('passport-dialog');
      if (dialog) {
        dialog.addEventListener('cancel', function (e) {
          e.preventDefault();
          closeAlbum();
        });
        dialog.addEventListener('click', function (e) {
          if (e.target === dialog) closeAlbum();
        });
      }
      var exportBtn = $('passport-export');
      if (exportBtn) exportBtn.addEventListener('click', function () { if (!backupBusy) downloadBackup().catch(function () {}); });
      var importBtn = $('passport-import');
      var importInput = $('passport-import-input');
      if (importBtn && importInput) {
        importBtn.addEventListener('click', function () { importInput.click(); });
        importInput.addEventListener('change', function () {
          var file = importInput.files && importInput.files[0];
          if (backupBusy) { importInput.value = ''; return; }
          importBackup(file).catch(function () {}).finally(function () { importInput.value = ''; });
        });
      }
      var viewerClose = $('passport-viewer-close');
      if (viewerClose) viewerClose.addEventListener('click', closeViewer);
      var viewer = $('passport-viewer');
      if (viewer) {
        viewer.addEventListener('click', function (e) {
          if (e.target === viewer) closeViewer();
        });
      }
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        var view = $('passport-viewer');
        if (view && !view.hidden) {
          e.preventDefault();
          e.stopPropagation();
          closeViewer();
          return;
        }
        var dlg = $('passport-dialog');
        if (dlg && dlg.open) {
          e.preventDefault();
          closeAlbum();
        }
      }, true);
    }

    function ensureDialog() {
      if ($('passport-dialog')) return;
      var dialog = document.createElement('dialog');
      dialog.id = 'passport-dialog';
      dialog.setAttribute('aria-labelledby', 'passport-dialog-title');
      dialog.className = 'is-compact';
      dialog.dataset.stamps = '0';
      dialog.innerHTML = ''
        + '<div class="passport-dialog-panel">'
        + '<div class="passport-dialog-head">'
        + '<h2 id="passport-dialog-title">集邮册</h2>'
        + '<p id="passport-album-progress" class="passport-progress">已点亮 0 / 80</p>'
        + '<button id="passport-dialog-close" type="button" class="passport-icon-btn" aria-label="关闭集邮册">✕</button>'
        + '</div>'
        + '<div class="passport-progress-line" aria-hidden="true"><span id="passport-progress-bar"></span></div>'
        + '<p id="passport-album-status" class="passport-status" hidden></p>'
        + '<p id="passport-album-empty" class="passport-empty">打开景点详情，点「我去过」即可点亮。</p>'
        + '<div id="passport-album-lit" class="passport-stamp-grid"></div>'
        + '<div id="passport-album-loose-wrap" hidden>'
        + '<h3 class="passport-subhead">有相册未点亮</h3>'
        + '<div id="passport-album-loose" class="passport-stamp-grid"></div>'
        + '</div>'
        + '<div class="passport-dialog-foot">'
        + '<div class="passport-dialog-tools">'
        + '<button id="passport-export" type="button" class="passport-mini-btn">导出备份</button>'
        + '<button id="passport-import" type="button" class="passport-mini-btn">导入备份</button>'
        + '<input id="passport-import-input" type="file" accept=".wxp,application/octet-stream" hidden>'
        + '</div>'
        + '<p class="passport-keep">仅保存在本机当前浏览器，请保留原件。</p>'
        + '</div>'
        + '</div>';
      document.body.appendChild(dialog);

      var viewer = document.createElement('div');
      viewer.id = 'passport-viewer';
      viewer.hidden = true;
      viewer.innerHTML = ''
        + '<button id="passport-viewer-close" type="button" class="passport-icon-btn" aria-label="关闭预览">✕</button>'
        + '<p id="passport-viewer-title" class="passport-viewer-title"></p>'
        + '<div id="passport-viewer-body" class="passport-viewer-body"></div>';
      document.body.appendChild(viewer);
    }

    ensureDialog();
    bindUi();
    updateHeader();

    readyPromise = loadAll().then(function () {
      dbError = '';
      updateHeader();
      if (currentId) {
        updateVisitButton();
        return renderStrip(showToken);
      }
    }).catch(function (err) {
      dbError = storageError(err);
      updateHeader();
      setStatus(dbError, true);
    }).then(function () {
      document.body.setAttribute('data-passport-ready', '1');
      onChange();
    });

    return {
      ready: function () { return readyPromise; },
      isVisited: function (id) { return !!visits[id]; },
      hasMedia: function (id) { return mediaCount(id) > 0; },
      mediaCount: mediaCount,
      visitedCount: visitedCount,
      showSpot: showSpot,
      closeSpot: closeSpot,
      openAlbum: openAlbum,
      closeAlbum: closeAlbum,
      exportBackup: encodeBackup,
      importBackup: importBackup,
      isAlbumOpen: function () {
        var dialog = $('passport-dialog');
        return !!(dialog && dialog.open);
      },
      isViewerOpen: function () {
        var viewer = $('passport-viewer');
        return !!(viewer && !viewer.hidden);
      }
    };
  }

  global.createWorldPassport = createWorldPassport;
})(window);
