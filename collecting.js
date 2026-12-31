(() => {
  const GROUPS = [
    {
      slug: 'jade-minerals',
      name: '玉石矿物类',
      subjects: [
        { slug: 'turquoise', name: '绿松石', sheet: 1, col: 0, row: 0 },
        { slug: 'nanhong', name: '南红', sheet: 1, col: 1, row: 0 },
        { slug: 'hetian-jade', name: '和田玉', sheet: 1, col: 2, row: 0 },
        { slug: 'jadeite', name: '翡翠', sheet: 1, col: 3, row: 0 },
      ],
    },
    {
      slug: 'organic-gems',
      name: '有机宝石类',
      subjects: [
        { slug: 'beeswax', name: '蜜蜡', sheet: 1, col: 0, row: 1 },
        { slug: 'amber', name: '琥珀', sheet: 1, col: 1, row: 1 },
        { slug: 'pearl', name: '珍珠', sheet: 1, col: 2, row: 1 },
      ],
    },
    {
      slug: 'wood-incense',
      name: '木质香道类',
      subjects: [
        { slug: 'agarwood', name: '沉香', sheet: 1, col: 3, row: 1 },
        { slug: 'laoshan-sandalwood', name: '老山檀', sheet: 2, col: 0, row: 0 },
        { slug: 'lobular-red-sandalwood', name: '小叶紫檀', sheet: 2, col: 1, row: 0 },
        { slug: 'hainan-huanghuali', name: '海南黄花梨', sheet: 2, col: 2, row: 0 },
        { slug: 'cypress', name: '崖柏', sheet: 2, col: 0, row: 1 },
        { slug: 'jiangzhenxiang', name: '降真香', sheet: 2, col: 1, row: 1 },
        { slug: 'golden-nanmu', name: '金丝楠木', sheet: 2, col: 2, row: 1 },
      ],
    },
    {
      slug: 'bodhi-seeds',
      name: '菩提果核类',
      subjects: [
        { slug: 'bodhi', name: '菩提类', sheet: 3, col: 0, row: 0 },
        { slug: 'walnut', name: '核桃类', sheet: 3, col: 1, row: 0 },
        { slug: 'other-seeds', name: '其他果核', sheet: 3, col: 2, row: 0 },
        { slug: 'gourd-shells', name: '瓜果壳类', sheet: 3, col: 3, row: 0 },
      ],
    },
    {
      slug: 'craft-misc',
      name: '工艺杂项类',
      subjects: [
        { slug: 'blended-incense', name: '合香珠', sheet: 3, col: 0, row: 1 },
        { slug: 'cinnabar', name: '朱砂', sheet: 3, col: 1, row: 1 },
        { slug: 'lacquer', name: '大漆', sheet: 3, col: 2, row: 1 },
        { slug: 'antique-glass', name: '古法琉璃', sheet: 3, col: 3, row: 1 },
      ],
    },
  ];

  const SHEETS = {
    1: { cols: 4, rows: 2 },
    2: { cols: 3, rows: 2 },
    3: { cols: 4, rows: 2 },
  };

  const groupBySlug = new Map(GROUPS.map(group => [group.slug, group]));
  const subjectIndex = new Map();
  const subjectBySlug = new Map();
  GROUPS.forEach(group => {
    group.subjects.forEach(subject => {
      subjectIndex.set(group.slug + '/' + subject.slug, { group, subject });
      subjectBySlug.set(subject.slug, { group, subject });
    });
  });

  const ALBUM_HASH = '#collecting/gallery';
  const ALBUM_DEFAULT = 'turquoise';

  let studioDispose = null;
  let albumMounted = false;

  function albumApi() {
    const api = window.WenwanGallery;
    return api && typeof api.mount === 'function' ? api : null;
  }

  function disposeAlbum(detail) {
    const api = albumApi();
    if (albumMounted && api && typeof api.dispose === 'function') {
      try { api.dispose(); } catch (err) { /* album teardown must not block navigation */ }
    }
    albumMounted = false;
    if (detail) detail.classList.remove('is-album');
  }

  function hasGuide(group, subject) {
    const guides = window.GemGuideData;
    if (!guides || !subjectIndex.has(group.slug + '/' + subject.slug)) return false;
    if (!Object.prototype.hasOwnProperty.call(guides, subject.slug)) return false;
    const guide = guides[subject.slug];
    return !!(guide && typeof guide === 'object' && guide.name
      && Array.isArray(guide.priorities) && Array.isArray(guide.sections) && guide.sections.length
      && Array.isArray(guide.asks) && Array.isArray(guide.sources));
  }

  function disposeStudio(detail) {
    if (typeof studioDispose === 'function') {
      try { studioDispose(); } catch (err) { /* studio teardown must not block navigation */ }
    }
    studioDispose = null;
    if (detail) detail.classList.remove('is-gem-studio');
  }

  function mountStudio(detail, placeholder, group, subject) {
    disposeStudio(detail);
    if (!hasGuide(group, subject)) return;
    const api = window.GemStudio;
    if (!api || typeof api.mount !== 'function') return;
    detail.classList.add('is-gem-studio');
    const dispose = api.mount(placeholder, subject, group);
    studioDispose = typeof dispose === 'function' ? dispose : null;
  }

  function catalogRoute() {
    return { level: 'catalog', group: null, subject: null, hash: '#collecting' };
  }

  function groupRoute(group) {
    return { level: 'group', group: group.slug, subject: null, hash: '#collecting/' + group.slug };
  }

  function subjectRoute(group, subject) {
    return {
      level: 'subject',
      group: group.slug,
      subject: subject.slug,
      hash: '#collecting/' + group.slug + '/' + subject.slug,
    };
  }

  function albumRoute(slug) {
    const found = subjectBySlug.get(slug);
    const { group, subject } = found || subjectBySlug.get(ALBUM_DEFAULT);
    return {
      level: 'album',
      group: group.slug,
      subject: subject.slug,
      hash: found ? ALBUM_HASH + '/' + subject.slug : ALBUM_HASH,
    };
  }

  function parse(hash) {
    const raw = String(hash || '');
    if (!raw || raw === '#') return null;
    const path = raw.charAt(0) === '#' ? raw.slice(1) : raw;
    if (path !== 'collecting' && path.indexOf('collecting/') !== 0) return null;
    const parts = path.split('/').filter(Boolean);
    if (parts[0] !== 'collecting') return catalogRoute();
    if (parts.length === 1) return catalogRoute();
    if (parts[1] === 'gallery') return albumRoute(parts.length === 3 ? parts[2] : null);
    const group = groupBySlug.get(parts[1]);
    if (!group) return catalogRoute();
    if (parts.length === 2) return groupRoute(group);
    const found = subjectIndex.get(group.slug + '/' + parts[2]);
    if (!found || parts.length > 3) return groupRoute(group);
    return subjectRoute(found.group, found.subject);
  }

  function routeFromLocation(loc) {
    const locationLike = loc || location;
    const parsed = parse(locationLike.hash);
    if (parsed) return parsed;
    const hash = String(locationLike.hash || '');
    if (hash.indexOf('#collecting') === 0) return catalogRoute();
    return catalogRoute();
  }

  function href(route) {
    if (!route || route.level === 'catalog') return '#collecting';
    if (route.level === 'group') return '#collecting/' + route.group;
    if (route.level === 'album') {
      if (route.hash === ALBUM_HASH && route.subject === ALBUM_DEFAULT) return ALBUM_HASH;
      return albumRoute(route.subject).hash;
    }
    return '#collecting/' + route.group + '/' + route.subject;
  }

  function parent(route) {
    if (!route || route.level === 'catalog') return null;
    if (route.level === 'album') return catalogRoute();
    if (route.level === 'subject') {
      const group = groupBySlug.get(route.group);
      return group ? groupRoute(group) : catalogRoute();
    }
    return catalogRoute();
  }

  function applyThumb(el, subject) {
    const sheet = SHEETS[subject.sheet];
    el.className = 'ww-thumb';
    el.setAttribute('aria-hidden', 'true');
    el.dataset.sheet = String(subject.sheet);
    el.dataset.col = String(subject.col);
    el.dataset.row = String(subject.row);
    el.style.setProperty('--ww-col', String(subject.col));
    el.style.setProperty('--ww-row', String(subject.row));
    el.style.setProperty('--ww-cols', String(sheet.cols));
    el.style.setProperty('--ww-rows', String(sheet.rows));
  }

  function captionOf(detail) {
    return detail.querySelector('.caption');
  }

  function ensureChrome(detail) {
    const caption = captionOf(detail);
    let gallery = caption.querySelector('.ww-gallery');
    if (!gallery) {
      gallery = document.createElement('div');
      gallery.className = 'ww-gallery';
      gallery.hidden = true;
      caption.append(gallery);
    }
    let placeholder = caption.querySelector('.ww-placeholder');
    if (!placeholder) {
      placeholder = document.createElement('div');
      placeholder.className = 'ww-placeholder';
      placeholder.hidden = true;
      caption.append(placeholder);
    }
    return { caption, gallery, placeholder };
  }

  function fillCatalog(detail) {
    const caption = captionOf(detail);
    const list = caption.querySelector('ul');
    list.replaceChildren(...GROUPS.map(group => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'ww-group';
      link.href = '#collecting/' + group.slug;
      const thumb = document.createElement('span');
      applyThumb(thumb, group.subjects[0]);
      const name = document.createElement('span');
      name.className = 'ww-group-name';
      name.textContent = group.name;
      const count = document.createElement('span');
      count.className = 'ww-count';
      count.innerHTML = '<b>' + group.subjects.length + '</b><i>项</i>';
      const arrow = document.createElement('span');
      arrow.className = 'ww-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      link.append(thumb, name, count, arrow);
      item.append(link);
      return item;
    }));
    list.after(createAlbumEntry());
  }

  function createAlbumEntry() {
    const part = (className, text) => {
      const node = document.createElement('span');
      node.className = className;
      if (text) node.textContent = text;
      return node;
    };
    const link = document.createElement('a');
    link.className = 'wg-entry';
    link.setAttribute('href', ALBUM_HASH);
    link.setAttribute('aria-label', '文玩图赏，22 品，138 幅');
    const stack = part('wg-entry-stack');
    stack.setAttribute('aria-hidden', 'true');
    const api = albumApi();
    [['turquoise', 4], ['lacquer', 1], ['antique-glass', 0]].forEach(([slug, index]) => {
      const thumb = part('wg-entry-thumb');
      if (api && typeof api.paint === 'function') api.paint(thumb, slug, index);
      stack.append(thumb);
    });
    const copy = part('wg-entry-copy');
    copy.append(part('wg-entry-title', '文玩图赏'), part('wg-entry-meta', '22 品 · 138 幅'));
    const arrow = part('wg-entry-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(stack, copy, arrow);
    return link;
  }

  function clearAlbumEntry(caption) {
    caption.querySelectorAll('.wg-entry').forEach(node => node.remove());
  }

  function fillGallery(gallery, group) {
    const back = document.createElement('a');
    back.className = 'ww-back';
    back.href = '#collecting';
    back.setAttribute('aria-label', '返回五类文玩');
    back.innerHTML = '<span class="ww-back-arrow" aria-hidden="true"></span><span class="ww-back-name"></span>';
    back.querySelector('.ww-back-name').textContent = group.name;
    const grid = document.createElement('div');
    grid.className = 'ww-grid';
    grid.dataset.count = String(group.subjects.length);
    group.subjects.forEach(subject => {
      const link = document.createElement('a');
      link.className = 'ww-subject';
      link.href = '#collecting/' + group.slug + '/' + subject.slug;
      const thumb = document.createElement('span');
      applyThumb(thumb, subject);
      const name = document.createElement('span');
      name.className = 'ww-name';
      name.textContent = subject.name;
      link.append(thumb, name);
      grid.append(link);
    });
    gallery.replaceChildren(back, grid);
  }

  function fillPlaceholder(placeholder, group, subject) {
    const back = document.createElement('a');
    back.className = 'ww-back';
    back.href = '#collecting/' + group.slug;
    back.innerHTML = '<span class="ww-back-arrow" aria-hidden="true"></span><span class="ww-back-name">返回</span>';
    const title = document.createElement('h2');
    title.className = 'ww-placeholder-title';
    title.textContent = subject.name;
    const category = document.createElement('p');
    category.className = 'ww-placeholder-group';
    category.textContent = group.name;
    const note = document.createElement('p');
    note.className = 'ww-placeholder-note';
    note.textContent = '待收录';
    placeholder.replaceChildren(back, title, category, note);
  }

  function render(detail, route, options) {
    const resolved = route && route.level ? route : catalogRoute();
    disposeStudio(detail);
    disposeAlbum(detail);
    const { caption, gallery, placeholder } = ensureChrome(detail);
    clearAlbumEntry(caption);
    const title = caption.querySelector('h1');
    const desc = caption.querySelector('p');
    const plan = caption.querySelector('h2');
    const list = caption.querySelector('ul');
    detail.classList.add('is-collecting');
    detail.classList.toggle('is-gallery', resolved.level === 'group');
    detail.classList.toggle('is-subject', resolved.level === 'subject');
    title.textContent = '文玩手记';
    if (resolved.level === 'catalog') {
      title.hidden = false;
      desc.hidden = true;
      desc.textContent = '';
      plan.hidden = false;
      plan.textContent = '五类文玩';
      list.hidden = false;
      gallery.hidden = true;
      placeholder.hidden = true;
      gallery.replaceChildren();
      placeholder.replaceChildren();
      fillCatalog(detail);
      return resolved;
    }
    if (resolved.level === 'group') {
      const group = groupBySlug.get(resolved.group);
      title.hidden = false;
      desc.hidden = true;
      plan.hidden = true;
      list.hidden = true;
      list.replaceChildren();
      placeholder.hidden = true;
      placeholder.replaceChildren();
      gallery.hidden = false;
      fillGallery(gallery, group);
      return resolved;
    }
    if (resolved.level === 'album') {
      const api = albumApi();
      if (!api) return render(detail, catalogRoute());
      const album = parse(href(resolved));
      title.hidden = true;
      desc.hidden = true;
      plan.hidden = true;
      list.hidden = true;
      list.replaceChildren();
      gallery.hidden = true;
      gallery.replaceChildren();
      placeholder.hidden = true;
      placeholder.replaceChildren();
      detail.classList.add('is-album');
      albumMounted = true;
      api.mount(detail, Object.assign({}, options, {
        groups: GROUPS,
        subject: album.subject,
        albumHref: slug => albumRoute(slug).hash,
        guideHref: slug => {
          const target = subjectBySlug.get(slug);
          return target ? subjectRoute(target.group, target.subject).hash : '#collecting';
        },
      }));
      return album;
    }
    const found = subjectIndex.get(resolved.group + '/' + resolved.subject);
    if (!found) return render(detail, catalogRoute());
    title.hidden = true;
    desc.hidden = true;
    plan.hidden = true;
    list.hidden = true;
    list.replaceChildren();
    gallery.hidden = true;
    gallery.replaceChildren();
    placeholder.hidden = false;
    fillPlaceholder(placeholder, found.group, found.subject);
    mountStudio(detail, placeholder, found.group, found.subject);
    return resolved;
  }

  function reset(detail) {
    if (!detail) return;
    disposeStudio(detail);
    disposeAlbum(detail);
    detail.classList.remove('is-collecting', 'is-gallery', 'is-subject');
    const caption = captionOf(detail);
    if (!caption) return;
    clearAlbumEntry(caption);
    caption.querySelectorAll('.ww-gallery, .ww-placeholder').forEach(node => node.remove());
    const title = caption.querySelector('h1');
    const desc = caption.querySelector('p');
    const plan = caption.querySelector('h2');
    const list = caption.querySelector('ul');
    if (title) title.hidden = false;
    if (desc) desc.hidden = false;
    if (plan) plan.hidden = false;
    if (list) {
      list.hidden = false;
      list.replaceChildren();
    }
  }

  function focusFor(detail, route, previous) {
    if (route && route.level === 'album') {
      if (previous && previous.level === 'subject') {
        return detail.querySelector('.wg-guide') || detail.querySelector('.wg-back');
      }
      return detail.querySelector('.wg-title') || detail.querySelector('.wg-back');
    }
    if (previous && previous.level === 'album' && (!route || route.level === 'catalog')) {
      return detail.querySelector('.wg-entry') || detail.querySelector('.ww-group');
    }
    if (previous && previous.level === 'group' && (!route || route.level === 'catalog') && previous.group) {
      return detail.querySelector('.ww-group[href="#collecting/' + previous.group + '"]')
        || detail.querySelector('.ww-group');
    }
    if (previous && previous.level === 'subject' && route && route.level === 'group' && previous.subject) {
      return detail.querySelector('.ww-subject[href="#collecting/' + previous.group + '/' + previous.subject + '"]')
        || detail.querySelector('.ww-back');
    }
    if (!route || route.level === 'catalog') return detail.querySelector('.ww-group');
    return detail.querySelector('.ww-back');
  }

  window.Wenwan = {
    groups: GROUPS,
    sheets: SHEETS,
    parse,
    routeFromLocation,
    href,
    parent,
    render,
    reset,
    focusFor,
    applyThumb,
  };
})();
