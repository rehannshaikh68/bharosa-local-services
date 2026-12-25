/* ============================================================
   Bharosa — app: store, views, router
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  const fmtDate = (iso, opts) => new Date(iso).toLocaleDateString('en-IN', opts || { day: 'numeric', month: 'short' });
  function dayDiff(iso) {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    return Math.round((a - b) / 86400000);
  }
  function fmtWhen(iso) {
    if (!iso) return 'Flexible';
    const d = dayDiff(iso);
    if (d === 0) return 'Today, ' + fmtTime(iso);
    if (d === 1) return 'Tomorrow, ' + fmtTime(iso);
    if (d === -1) return 'Yesterday, ' + fmtTime(iso);
    return fmtDate(iso, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + fmtTime(iso);
  }
  function timeAgo(iso) {
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? ' hour ago' : ' hours ago');
    const days = Math.round(hrs / 24);
    return days + (days === 1 ? ' day ago' : ' days ago');
  }
  function shade(hex, amt) {
    const h = hex.replace('#', '');
    const num = parseInt(h, 16);
    let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
    r = Math.min(255, Math.max(0, Math.round(r + amt * 255)));
    g = Math.min(255, Math.max(0, Math.round(g + amt * 255)));
    b = Math.min(255, Math.max(0, Math.round(b + amt * 255)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------------- icons ---------------- */
  const P = {
    bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5Z"/>',
    drop: '<path d="M12 2.7c3.3 3.6 6 6.7 6 10.1a6 6 0 0 1-12 0c0-3.4 2.7-6.5 6-10.1Z"/>',
    snow: '<path d="M12 2v20M4.2 7l15.6 10M19.8 7 4.2 17"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',
    hammer: '<path d="M14.5 3.5 20 9l-2.5 2.5-2-2-7 7-3-3 7-7-2-2L14.5 3.5Z"/><path d="M5 21l4-4"/>',
    brush: '<path d="M4 20c0-2 1-3 3-3s3 1 3 3-1 2-3 2-3 0-3-2Z"/><path d="M9 16 20 5l-2-2L7 14"/>',
    washer: '<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="14" r="4"/><path d="M8 7h.01M11 7h.01"/>',
    bug: '<path d="M8 6a4 4 0 0 1 8 0"/><rect x="7" y="6" width="10" height="12" rx="5"/><path d="M3 10h4M17 10h4M3 15h4M17 15h4"/>',
    box: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    shieldCheck: '<path d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9.5-4.8-1.2-8-5-8-9.5V6l8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-4.5"/>',
    badgeCheck: '<path d="m12 2.5 2.4 1.8 3-.2.9 2.9 2.4 1.8-1.2 2.8 1.2 2.8-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9L3.3 15l1.2-2.8L3.3 9.4l2.4-1.8.9-2.9 3 .2L12 2.5Z"/><path d="m8.8 12 2.2 2.2 4.2-4.2"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.3-4.3"/>',
    arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6M18 20a6.6 6.6 0 0 0-2-4.7"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    file: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4Z"/><path d="M14 3v4h4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>'
  };
  const icon = (name) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.info) + '</svg>';

  /* ---------------- store ---------------- */
  const KEY = 'bharosa.demo.v5';
  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.version === window.BHAROSA_SEED.version) return s;
      }
    } catch (e) { /* fall through to seed */ }
    return JSON.parse(JSON.stringify(window.BHAROSA_SEED));
  }
  let state = loadState();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore quota */ } };
  const provider = (id) => state.providers.find((p) => p.id === id);
  const category = (id) => state.categories.find((c) => c.id === id);
  const reviewsFor = (pid) => state.reviews.filter((r) => r.providerId === pid).sort((a, b) => new Date(b.at) - new Date(a.at));

  function addRequest(data) {
    const req = {
      id: 'req-' + Math.random().toString(36).slice(2, 7),
      title: data.title, desc: data.desc, category: data.category, area: data.area,
      budget: Number(data.budget), when: data.when, created: new Date().toISOString(),
      status: 'open', by: state.me.name
    };
    state.requests.unshift(req);
    save();
    return req;
  }

  /* ---------------- ui bits ---------------- */
  const stars = (rating, size) => {
    const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
    return '<span class="stars' + (size ? ' ' + size : '') + '" aria-label="' + rating.toFixed(1) + ' out of 5"><span class="stars-fill" style="width:' + pct + '%">★★★★★</span>★★★★★</span>';
  };
  const avatar = (name, color, size) => {
    const c = color || '#0E5C4A';
    return '<span class="avatar' + (size ? ' ' + size : '') + '" style="background:linear-gradient(135deg,' + c + ',' + shade(c, -0.16) + ')" aria-hidden="true">' + esc(initials(name)) + '</span>';
  };
  function toast(msg, opts) {
    const root = document.getElementById('toasts');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon((opts && opts.icon) || 'checkCircle') + '<div>' + msg + '</div>';
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 4000);
    setTimeout(() => el.remove(), 4400);
  }
  function empty(iconName, title, text, action) {
    return '<div class="empty">' + icon(iconName) + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (action || '') + '</div>';
  }
  function verifiedBadges(p) {
    const out = [];
    if (p.verified.id && p.verified.police) out.push('<span class="badge badge-verified">' + icon('shieldCheck') + 'Verified</span>');
    else if (p.verified.id) out.push('<span class="badge badge-new">' + icon('badgeCheck') + 'ID checked</span>');
    if (p.rating >= 4.8 && p.reviewCount >= 50) out.push('<span class="badge badge-gold">' + icon('star') + 'Top rated</span>');
    if (p.verified.skill) out.push('<span class="badge badge-verified">' + icon('badgeCheck') + 'Skill tested</span>');
    return out.join('');
  }

  /* ---------------- components ---------------- */
  function providerCard(p) {
    const cat = category(p.category);
    return '<article class="prov">' +
      '<div class="prov-top">' + avatar(p.name, p.color, 'lg') +
        '<div class="prov-id">' +
          '<div class="prov-name"><a href="#/provider/' + p.id + '">' + esc(p.name) + '</a>' + (p.verified.id && p.verified.police ? icon('badgeCheck') : '') + '</div>' +
          '<div class="prov-sub">' + esc(cat.name) + ' · ' + esc(p.areas.slice(0, 2).join(', ')) + '</div>' +
          '<div class="rating-line mt-1">' + stars(p.rating, 'sm') + '<b>' + p.rating.toFixed(1) + '</b><span class="tiny muted">(' + p.reviewCount + ')</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="prov-tags">' + verifiedBadges(p) + '</div>' +
      '<div class="prov-foot"><div class="price">' + money(p.rate) + ' <small>/ ' + esc(p.rateUnit) + '</small></div>' +
      '<a class="btn btn-sm btn-outline" href="#/provider/' + p.id + '">View profile</a></div>' +
      '</article>';
  }

  function requestCard(r) {
    const cat = category(r.category);
    return '<div class="req"><div class="req-main">' +
      '<div class="row wrap" style="gap:8px"><h4>' + esc(r.title) + '</h4>' +
      '<span class="badge badge-' + r.status + '">' + (r.status === 'open' ? 'Open' : 'Completed') + '</span></div>' +
      '<p class="req-desc">' + esc(r.desc) + '</p>' +
      '<div class="req-meta">' +
        '<span>' + icon(cat.icon) + esc(cat.name) + '</span>' +
        '<span>' + icon('pin') + esc(r.area) + '</span>' +
        '<span>' + icon('wallet') + money(r.budget) + '</span>' +
        '<span>' + icon('calendar') + esc(fmtWhen(r.when)) + '</span>' +
        '<span>' + icon('clock') + timeAgo(r.created) + '</span>' +
      '</div></div>' +
      '<a class="btn btn-sm btn-outline" href="#/providers?cat=' + r.category + '&area=' + encodeURIComponent(r.area) + '">See providers</a>' +
      '</div>';
  }

  /* ---------------- views ---------------- */
  function home() {
    const featured = state.providers.slice().sort((a, b) => b.rating * Math.log(b.reviewCount + 1) - a.rating * Math.log(a.reviewCount + 1)).slice(0, 6);
    const hero = state.providers[0];
    const heroReview = reviewsFor(hero.id)[0];
    const openCount = state.requests.filter((r) => r.status === 'open').length;

    return '<section class="hero"><div class="container"><div class="hero-in">' +
      '<div>' +
        '<div class="eyebrow">Local services · Surat</div>' +
        '<h1>Verified local help, <span>without the guesswork.</span></h1>' +
        '<p class="lead">Check who you are hiring before you call. Every provider here has an ID check, a rating from real customers and a record of the work they have finished.</p>' +
        '<form class="searchbar" id="hero-search" role="search">' +
          '<div class="field-inline">' + icon('search') +
            '<select name="cat" aria-label="Service"><option value="">Any service</option>' +
              state.categories.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') +
            '</select></div>' +
          '<div class="sep"></div>' +
          '<div class="field-inline">' + icon('pin') +
            '<select name="area" aria-label="Area"><option value="">Any area</option>' +
              state.areas.map((a) => '<option value="' + a + '">' + esc(a) + '</option>').join('') +
            '</select></div>' +
          '<button class="btn" type="submit">Find providers</button>' +
        '</form>' +
        '<div class="hero-cta"><a class="btn btn-outline" href="#/request">' + icon('plus') + ' Post a request</a>' +
          '<a class="btn btn-ghost" href="#/requests">' + openCount + ' open requests ' + icon('arrowRight') + '</a></div>' +
        '<div class="trust-chips">' +
          '<div class="trust-chip">' + icon('shieldCheck') + 'ID and police checks</div>' +
          '<div class="trust-chip">' + icon('star') + 'Reviews from real jobs</div>' +
          '<div class="trust-chip">' + icon('lock') + 'Pay after the work</div>' +
        '</div>' +
      '</div>' +
      '<div>' +
        '<div class="hero-card">' +
          '<div class="hc-head">' + avatar(hero.name, hero.color, 'lg') +
            '<div style="flex:1"><div class="prov-name">' + esc(hero.name) + icon('badgeCheck') + '</div>' +
              '<div class="prov-sub">Electrician · Adajan</div>' +
              '<div class="rating-line mt-1">' + stars(hero.rating, 'sm') + '<b>' + hero.rating.toFixed(1) + '</b><span class="tiny muted">(' + hero.reviewCount + ' reviews)</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="mt-2">' +
            '<div class="hc-line">' + icon('checkCircle') + 'Government ID and police check done</div>' +
            '<div class="hc-line">' + icon('checkCircle') + 'Skill test passed for electrical work</div>' +
            '<div class="hc-line">' + icon('checkCircle') + hero.jobsDone + ' jobs completed on Bharosa</div>' +
          '</div>' +
          (heroReview ? '<div class="hero-note">' + icon('star') + '<div><b>"' + esc(heroReview.text.slice(0, 96)) + '…"</b><div class="tiny" style="margin-top:4px;opacity:.8">' + esc(heroReview.by) + ' · ' + heroReview.rating + ' stars</div></div></div>' : '') +
        '</div>' +
      '</div>' +
    '</div></div></section>' +

    '<section class="section tight"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Browse</div><h2>Local services in Surat</h2></div>' +
        '<a class="inline-link" href="#/providers">All providers ' + icon('arrowRight') + '</a></div>' +
      '<div class="cat-grid">' + state.categories.map((c) =>
        '<a class="cat" href="#/providers?cat=' + c.id + '"><span class="cat-ico">' + icon(c.icon) + '</span><b>' + esc(c.name) + '</b><span>' + esc(c.blurb) + '</span></a>'
      ).join('') + '</div>' +
    '</div></section>' +

    '<section class="section"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Highest rated</div><h2>Providers people call back</h2></div>' +
        '<a class="inline-link" href="#/providers">See all ' + icon('arrowRight') + '</a></div>' +
      '<div class="prov-grid">' + featured.map(providerCard).join('') + '</div>' +
    '</div></section>' +

    '<section class="section tight"><div class="container">' +
      '<div class="grid cols-3">' +
        '<div class="card card-pad"><div class="cat-ico" style="margin-bottom:12px">' + icon('search') + '</div>' +
          '<h3>1. Check before you call</h3><p class="small muted mt-1">Open a profile and see the rating, the reviews with names, and exactly which checks are done. Nothing is hidden behind a paywall.</p></div>' +
        '<div class="card card-pad"><div class="cat-ico" style="margin-bottom:12px">' + icon('file') + '</div>' +
          '<h3>2. Post the job once</h3><p class="small muted mt-1">Describe the work, your area and a budget. Providers who do that work in your area see it in the requests list.</p></div>' +
        '<div class="card card-pad"><div class="cat-ico" style="margin-bottom:12px">' + icon('lock') + '</div>' +
          '<h3>3. Pay after the work</h3><p class="small muted mt-1">No advance, no bargaining at the door. The price is agreed before the visit and paid when the work is done.</p></div>' +
      '</div>' +
    '</div></section>' +

    '<section class="section tight"><div class="container">' +
      '<div class="card pad-lg cta-band">' +
        '<div><div class="eyebrow" style="color:#9FD8C4">For providers</div>' +
          '<h2 style="color:#fff">Get work from your own area.</h2>' +
          '<p class="mt-1" style="color:#D8EDE5;max-width:50ch">See the requests posted near you, quote what you want and keep the full amount. Verification is free and a good review raises your rank for the next customer.</p>' +
          '<div class="row mt-2" style="gap:10px;flex-wrap:wrap"><a class="btn btn-outline" style="background:#fff;color:var(--teal-2);border-color:#fff" href="#/requests">See open requests</a></div>' +
        '</div>' +
        '<div class="cta-note">' +
          '<div class="tiny" style="color:#B9DED2">Live on Bharosa</div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Providers</span><b>' + state.providers.length + '</b></div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Jobs completed</span><b>' + state.providers.reduce((s, p) => s + p.jobsDone, 0).toLocaleString('en-IN') + '</b></div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Open requests</span><b>' + openCount + '</b></div>' +
        '</div>' +
      '</div>' +
    '</div></section>';
  }

  function providersView(params) {
    const q = (params.q || '').toLowerCase().trim();
    const cat = params.cat || '';
    const area = params.area || '';
    const verifiedOnly = params.verified === '1';
    let list = state.providers.slice();
    if (cat) list = list.filter((p) => p.category === cat);
    if (area) list = list.filter((p) => p.areas.includes(area));
    if (verifiedOnly) list = list.filter((p) => p.verified.id && p.verified.police);
    if (q) list = list.filter((p) => (p.name + ' ' + category(p.category).name + ' ' + p.skills.join(' ') + ' ' + p.bio).toLowerCase().includes(q));
    list.sort((a, b) => b.rating * Math.log(b.reviewCount + 1) - a.rating * Math.log(a.reviewCount + 1));
    const catObj = cat ? category(cat) : null;

    return '<section class="section tight"><div class="container">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<span>' + esc(catObj ? catObj.name : 'All providers') + '</span></div>' +
      '<div class="section-head" style="margin-bottom:16px"><div>' +
        '<h1 style="font-size:clamp(1.65rem,3.3vw,2.4rem)">' + esc(catObj ? catObj.name + ' in Surat' : 'All providers') + '</h1>' +
        '<p class="lead mt-1">' + list.length + ' provider' + (list.length === 1 ? '' : 's') + (area ? ' serving ' + esc(area) : '') + ', sorted by rating and reviews.</p></div>' +
        '<a class="btn btn-outline" href="#/request">' + icon('plus') + ' Post a request</a></div>' +

      '<form class="filters" id="providers-filters" data-verified="' + (verifiedOnly ? '1' : '') + '">' +
        '<div class="grow"><input class="input" name="q" value="' + esc(params.q || '') + '" placeholder="Search name, skill or problem" aria-label="Search providers"></div>' +
        '<div class="select-wrap"><select name="cat" aria-label="Service"><option value="">All services</option>' +
          state.categories.map((c) => '<option value="' + c.id + '"' + (cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select>' + icon('chevronDown') + '</div>' +
        '<div class="select-wrap"><select name="area" aria-label="Area"><option value="">All areas</option>' +
          state.areas.map((a) => '<option value="' + a + '"' + (area === a ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select>' + icon('chevronDown') + '</div>' +
        '<button class="chip' + (verifiedOnly ? ' on' : '') + '" type="button" id="verified-toggle">' + icon('shieldCheck') + 'Police verified</button>' +
        '<button class="btn btn-sm" type="submit">Apply</button>' +
      '</form>' +

      (list.length ? '<div class="prov-grid">' + list.map(providerCard).join('') + '</div>' :
        empty('search', 'No provider matches those filters', 'Try a nearby area or drop the police-verified filter. You can also post a request and let providers come to you.', '<a class="btn" href="#/request">Post a request</a>')) +
      '</div></section>';
  }

  function providerView(id, params) {
    const p = provider(id);
    if (!p) return '<section class="section"><div class="container">' + empty('info', 'Provider not found', 'This profile may have been removed.', '<a class="btn" href="#/providers">Browse providers</a>') + '</div></section>';
    const cat = category(p.category);
    const all = reviewsFor(p.id);
    const starFilter = Number(params.stars || 0);
    const shown = starFilter ? all.filter((r) => r.rating === starFilter) : all;
    const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: all.filter((r) => r.rating === s).length }));
    const maxN = Math.max(1, ...dist.map((d) => d.n));
    const similar = state.providers.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 2);

    return '<section class="section tight"><div class="container">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<a href="#/providers?cat=' + p.category + '">' + esc(cat.name) + '</a>' + icon('chevronRight') + '<span>' + esc(p.name) + '</span></div>' +

      '<div class="card pad-lg"><div class="profile-head">' + avatar(p.name, p.color, 'xl') +
        '<div><div class="profile-name"><h1>' + esc(p.name) + '</h1>' + verifiedBadges(p) + '</div>' +
          '<div class="small muted mt-1">' + esc(cat.name) + ' · ' + esc(p.areas.join(', ')) + '</div>' +
          '<div class="row wrap mt-1" style="gap:14px">' +
            '<span class="rating-line">' + stars(p.rating) + '<b>' + p.rating.toFixed(1) + '</b><span class="tiny muted">(' + p.reviewCount + ' reviews)</span></span>' +
            '<span class="tiny muted">' + p.jobsDone + ' jobs completed</span>' +
            '<span class="tiny muted">On Bharosa since ' + esc(p.since) + '</span>' +
          '</div></div>' +
        '<a class="btn" href="#/request?cat=' + p.category + '">Post a request</a>' +
      '</div></div>' +

      '<div class="split mt-3">' +
        '<div class="row" style="display:flex;flex-direction:column;gap:16px;align-items:stretch">' +
          '<div class="card card-pad"><h3>About</h3><p class="small muted mt-1" style="line-height:1.65">' + esc(p.bio) + '</p>' +
            '<div class="divider"></div>' +
            '<div class="tiny muted strong" style="text-transform:uppercase;letter-spacing:.06em">Skills</div>' +
            '<div class="skill-chips mt-1">' + p.skills.map((s) => '<span class="skill-chip">' + esc(s) + '</span>').join('') + '</div></div>' +

          '<div class="card card-pad"><h3>Verification</h3>' +
            '<p class="tiny muted mt-1">Checks are done by Bharosa before a badge appears. A provider cannot edit or buy them.</p>' +
            '<div class="verify-list mt-1">' +
              '<div class="verify-item"><span class="verify-ico">' + icon('check') + '</span><div style="flex:1"><div class="v-name">Government ID</div><div class="tiny muted">Aadhaar or PAN matched to the account name</div></div><span class="badge badge-verified">Done</span></div>' +
              '<div class="verify-item"><span class="verify-ico" style="background:' + (p.verified.police ? 'var(--green-soft)' : 'var(--paper-2)') + ';color:' + (p.verified.police ? '#1E6B4A' : 'var(--ink-3)') + '">' + icon(p.verified.police ? 'check' : 'clock') + '</span><div style="flex:1"><div class="v-name">Police verification</div><div class="tiny muted">Local station character certificate, renewed every two years</div></div>' +
                (p.verified.police ? '<span class="badge badge-verified">Done</span>' : '<span class="badge">Pending</span>') + '</div>' +
              '<div class="verify-item"><span class="verify-ico" style="background:' + (p.verified.skill ? 'var(--green-soft)' : 'var(--paper-2)') + ';color:' + (p.verified.skill ? '#1E6B4A' : 'var(--ink-3)') + '">' + icon(p.verified.skill ? 'check' : 'clock') + '</span><div style="flex:1"><div class="v-name">Skill certification</div><div class="tiny muted">Trade test or ITI / NSDC certificate for this work</div></div>' +
                (p.verified.skill ? '<span class="badge badge-verified">Done</span>' : '<span class="badge">Not taken</span>') + '</div>' +
            '</div></div>' +

          '<div class="card card-pad"><h3>Services and rates</h3>' +
            '<div class="mt-1">' + p.services.map((s) => '<div class="rate-row"><span>' + esc(s.name) + '</span><b>' + money(s.price) + ' <span class="tiny muted">' + esc(s.unit) + '</span></b></div>').join('') + '</div>' +
            '<p class="tiny muted mt-2">The final amount is confirmed with the provider before work starts. Parts are billed only with your approval.</p></div>' +

          '<div class="card card-pad">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:16px">' +
              '<div><h3>Reviews</h3><p class="small muted mt-1">Written by customers after a completed job.</p></div>' +
              '<div class="center"><div style="font-family:var(--display);font-size:1.9rem;font-weight:800;line-height:1">' + p.rating.toFixed(1) + '</div>' + stars(p.rating, 'sm') + '<div class="tiny muted">' + p.reviewCount + ' reviews</div></div>' +
            '</div>' +
            '<div class="dist mt-2">' + dist.map((d) => '<div class="dist-row"><span>' + d.s + ' ★</span><div class="dist-bar"><span style="width:' + Math.round((d.n / maxN) * 100) + '%"></span></div><span>' + d.n + '</span></div>').join('') + '</div>' +
            '<div class="chip-row mt-2">' +
              '<a class="chip' + (!starFilter ? ' on' : '') + '" href="#/provider/' + p.id + '">All</a>' +
              [5, 4, 3].map((s) => '<a class="chip' + (starFilter === s ? ' on' : '') + '" href="#/provider/' + p.id + '?stars=' + s + '">' + s + ' star' + (s > 1 ? 's' : '') + '</a>').join('') +
            '</div>' +
            '<div class="mt-2">' + (shown.length ? shown.map((r) =>
              '<div class="review"><div class="review-head">' + avatar(r.by, '#7C8783') +
                '<div style="flex:1"><div class="row" style="gap:8px"><b style="font-size:.9rem">' + esc(r.by) + '</b><span class="badge badge-verified">' + icon('badgeCheck') + 'Completed job</span></div>' +
                '<div class="row" style="gap:8px">' + stars(r.rating, 'sm') + '<span class="tiny muted">' + timeAgo(r.at) + '</span></div></div></div>' +
                '<div class="review-body">' + esc(r.text) + '</div>' +
                '<div class="review-tags">' + r.tags.map((t) => '<span class="skill-chip">' + esc(t) + '</span>').join('') + '</div></div>'
            ).join('') : empty('star', 'No reviews with that rating', 'Try another filter.')) + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="sticky-side">' +
          '<div class="card card-pad">' +
            '<div class="tiny muted">Starting rate</div>' +
            '<div class="price" style="font-size:1.55rem">' + money(p.rate) + ' <small>/ ' + esc(p.rateUnit) + '</small></div>' +
            '<div class="divider"></div>' +
            '<div class="kv"><dt>Areas</dt><dd>' + esc(p.areas.join(', ')) + '</dd>' +
              '<dt>Hours</dt><dd>' + esc(p.hours) + '</dd>' +
              '<dt>Rating</dt><dd>' + p.rating.toFixed(1) + ' / 5</dd>' +
              '<dt>Jobs done</dt><dd>' + p.jobsDone + '</dd></div>' +
            '<a class="btn btn-block mt-2" href="#/request?cat=' + p.category + '">Post a request</a>' +
            '<p class="tiny muted mt-2 center">' + icon('lock') + ' No advance. Pay after the work is done.</p>' +
          '</div>' +
          (similar.length ? '<div class="card card-pad"><h4>Also in ' + esc(cat.name) + '</h4><div class="row" style="display:flex;flex-direction:column;gap:10px;align-items:stretch;margin-top:6px">' +
            similar.map((x) => '<a href="#/provider/' + x.id + '" style="display:flex;gap:10px;align-items:center;color:inherit;text-decoration:none">' + avatar(x.name, x.color) +
              '<div style="flex:1"><div class="strong small">' + esc(x.name) + '</div><div class="tiny muted">' + x.rating.toFixed(1) + ' ★ · ' + money(x.rate) + '</div></div>' + icon('chevronRight') + '</a>').join('') +
            '</div></div>' : '') +
        '</div>' +
      '</div>' +
      '</div></section>';
  }

  function requestView(params) {
    const preCat = params.cat || '';
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    return '<section class="section tight"><div class="container narrow">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<span>Post a request</span></div>' +
      '<h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">Post a request</h1>' +
      '<p class="lead mt-1">Describe the work once. Providers who do it in your area see the request in their list and can reach you.</p>' +
      '<form id="request-form" class="card pad-lg mt-2" novalidate>' +
        '<div class="field" data-field="title"><label for="r-title">What needs doing?</label>' +
          '<input class="input" id="r-title" name="title" maxlength="90" placeholder="e.g. Two ceiling fans stopped working after a power cut" required>' +
          '<div class="err">Write a short title, at least 8 characters.</div></div>' +
        '<div class="field" data-field="desc"><label for="r-desc">Details</label>' +
          '<textarea class="textarea" id="r-desc" name="desc" maxlength="600" placeholder="What is happening, since when, and anything the provider should bring." required></textarea>' +
          '<div class="err">Add at least 20 characters so providers can judge the job.</div></div>' +
        '<div class="grid-2">' +
          '<div class="field"><label for="r-cat">Service</label><select class="select" id="r-cat" name="category">' +
            state.categories.map((c) => '<option value="' + c.id + '"' + (preCat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>' +
          '<div class="field"><label for="r-area">Area</label><select class="select" id="r-area" name="area">' +
            state.areas.map((a) => '<option value="' + a + '"' + (a === state.me.area ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div class="field" data-field="budget"><label for="r-budget">Budget (₹)</label>' +
            '<input class="input" id="r-budget" name="budget" type="number" min="100" step="50" value="600">' +
            '<div class="help">A guide for providers, not a fixed price.</div>' +
            '<div class="err">Enter a budget of at least ₹100.</div></div>' +
          '<div class="field"><label for="r-date">Preferred date</label><input class="input" id="r-date" name="date" type="date" value="' + tomorrow + '"></div>' +
        '</div>' +
        '<div class="field"><label for="r-time">Time slot</label><select class="select" id="r-time" name="time">' +
          ['08:00', '10:00', '12:00', '15:00', '17:00', '18:30', '20:00'].map((t, i) => '<option value="' + t + '"' + (i === 1 ? ' selected' : '') + '>' + new Date('2000-01-01T' + t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase() + '</option>').join('') +
          '<option value="">Flexible</option></select></div>' +
        '<div class="divider"></div>' +
        '<div class="row" style="justify-content:space-between;gap:12px;flex-wrap:wrap">' +
          '<span class="tiny muted">' + icon('lock') + ' Your number is shared only with the provider you choose.</span>' +
          '<button class="btn btn-lg" type="submit">Post request</button>' +
        '</div>' +
      '</form>' +
      '</div></section>';
  }

  function requestsView(params) {
    const list = state.requests.slice().sort((a, b) => new Date(b.created) - new Date(a.created));
    const open = list.filter((r) => r.status === 'open');
    const done = list.filter((r) => r.status === 'completed');
    return '<section class="section tight"><div class="container">' +
      (params.posted ? '<div class="banner banner-ok mt-1" style="margin-bottom:18px">' + icon('checkCircle') + '<div><b>Your request is live.</b> Providers who do this work in ' + esc(params.area || 'your area') + ' can see it now.</div></div>' : '') +
      '<div class="section-head" style="margin-bottom:14px"><div>' +
        '<h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">Requests</h1>' +
        '<p class="lead mt-1">Every job posted in Surat, newest first. ' + open.length + ' open right now.</p></div>' +
        '<a class="btn" href="#/request">' + icon('plus') + ' Post a request</a></div>' +

      '<div class="stack" style="display:flex;flex-direction:column;gap:12px">' + open.map(requestCard).join('') + '</div>' +
      (open.length ? '' : empty('file', 'No open requests', 'Post one and it shows up here.', '<a class="btn" href="#/request">Post a request</a>')) +

      (done.length ? '<h2 class="mt-4" style="font-size:1.15rem">Recently completed</h2><div class="mt-2" style="display:flex;flex-direction:column;gap:12px">' + done.map(requestCard).join('') + '</div>' : '') +
      '</div></section>';
  }

  /* ---------------- router ---------------- */
  const main = document.getElementById('main');
  const topbar = document.getElementById('topbar');
  const footer = document.getElementById('footer');

  function parseHash() {
    const raw = (location.hash || '#/').replace(/^#/, '');
    const [path, query] = raw.split('?');
    const params = {};
    if (query) new URLSearchParams(query).forEach((v, k) => { params[k] = v; });
    return { path: path || '/', params };
  }

  function route(path) {
    const parts = path.split('/').filter(Boolean);
    if (!parts.length) return { view: home, key: 'home' };
    if (parts[0] === 'providers') return { view: providersView, key: 'providers' };
    if (parts[0] === 'provider' && parts[1]) return { view: (p) => providerView(parts[1], p), key: 'providers' };
    if (parts[0] === 'request') return { view: requestView, key: 'request' };
    if (parts[0] === 'requests') return { view: requestsView, key: 'requests' };
    return { view: home, key: 'home' };
  }

  function render() {
    const { path, params } = parseHash();
    const r = route(path);
    main.innerHTML = r.view(params);
    renderHeader(r.key);
    renderFooter();
    window.scrollTo(0, 0);
    const f = document.getElementById('providers-filters');
    if (f) f.dataset.verified = params.verified === '1' ? '1' : '';
  }

  function renderHeader(active) {
    topbar.innerHTML = '<div class="container topbar-in">' +
      '<a class="brand" href="#/"><span class="brand-mark">' + icon('shieldCheck') + '</span><span>Bharosa</span><span class="brand-dot"></span></a>' +
      '<nav class="nav">' +
        '<a href="#/" class="' + (active === 'home' ? 'active' : '') + '">Services</a>' +
        '<a href="#/providers" class="' + (active === 'providers' ? 'active' : '') + '">Providers</a>' +
        '<a href="#/requests" class="' + (active === 'requests' ? 'active' : '') + '">Requests</a>' +
      '</nav>' +
      '<div class="topbar-right">' +
        '<a class="btn btn-sm" href="#/request">' + icon('plus') + ' Post a request</a>' +
        '<button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false">' + icon('menu') + '</button>' +
      '</div>' +
    '</div><div id="drawer" class="drawer hide">' +
      '<a class="d-link" href="#/">Services</a><a class="d-link" href="#/providers">Providers</a><a class="d-link" href="#/requests">Requests</a><a class="d-link" href="#/request">Post a request</a>' +
    '</div>';
    const btn = document.getElementById('menu-btn');
    const drawer = document.getElementById('drawer');
    btn.addEventListener('click', () => {
      const open = drawer.classList.toggle('hide') === false;
      btn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.classList.add('hide')));
  }

  function renderFooter() {
    footer.innerHTML = '<div class="container">' +
      '<div class="footer-grid">' +
        '<div><a class="brand" href="#/"><span class="brand-mark">' + icon('shieldCheck') + '</span><span>Bharosa</span><span class="brand-dot"></span></a>' +
          '<p class="small muted mt-2" style="max-width:36ch">Verified local services in Surat. Check the rating and the badges, post the job once, pay after the work.</p>' +
          '<div class="demo-note"><b>Demo build.</b> Data is seeded and your own posts are saved in this browser only. No real payments or documents are involved.</div>' +
        '</div>' +
        '<div><h4>Services</h4>' + state.categories.slice(0, 5).map((c) => '<a href="#/providers?cat=' + c.id + '">' + esc(c.name) + '</a>').join('') + '</div>' +
        '<div><h4>Platform</h4><a href="#/providers">All providers</a><a href="#/requests">Requests</a><a href="#/request">Post a request</a><a href="#" id="reset-demo">Reset demo data</a></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' Bharosa — a demo build for local services and trust.</span><span>Surat, Gujarat</span></div>' +
    '</div>';
    const reset = document.getElementById('reset-demo');
    if (reset) reset.addEventListener('click', (e) => {
      e.preventDefault();
      state = JSON.parse(JSON.stringify(window.BHAROSA_SEED));
      save();
      render();
      toast('Demo data reset to the original seed.', { icon: 'refresh' });
    });
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('#verified-toggle')) {
      const form = document.getElementById('providers-filters');
      const btn = e.target.closest('#verified-toggle');
      const on = form.dataset.verified === '1';
      form.dataset.verified = on ? '' : '1';
      btn.classList.toggle('on', !on);
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.id === 'hero-search') {
      e.preventDefault();
      const fd = new FormData(form);
      const q = [];
      if (fd.get('cat')) q.push('cat=' + encodeURIComponent(fd.get('cat')));
      if (fd.get('area')) q.push('area=' + encodeURIComponent(fd.get('area')));
      location.hash = '#/providers' + (q.length ? '?' + q.join('&') : '');
    }
    if (form.id === 'providers-filters') {
      e.preventDefault();
      const fd = new FormData(form);
      const q = [];
      ['q', 'cat', 'area'].forEach((k) => { if (fd.get(k)) q.push(k + '=' + encodeURIComponent(fd.get(k))); });
      if (form.dataset.verified === '1') q.push('verified=1');
      location.hash = '#/providers' + (q.length ? '?' + q.join('&') : '');
    }
    if (form.id === 'request-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const title = (fd.get('title') || '').trim();
      const desc = (fd.get('desc') || '').trim();
      const budget = Number(fd.get('budget'));
      let ok = true;
      const mark = (name, cond) => {
        const field = form.querySelector('[data-field="' + name + '"]');
        if (field) field.classList.toggle('error', !cond);
        if (!cond) ok = false;
      };
      mark('title', title.length >= 8);
      mark('desc', desc.length >= 20);
      mark('budget', budget >= 100);
      if (!ok) {
        const first = form.querySelector('.field.error');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const date = fd.get('date');
      const time = fd.get('time');
      const when = date ? new Date(date + 'T' + (time || '10:00')).toISOString() : null;
      const req = addRequest({ title, desc, category: fd.get('category'), area: fd.get('area'), budget, when });
      toast('Request posted. Providers in ' + req.area + ' can see it now.', { icon: 'checkCircle' });
      location.hash = '#/requests?posted=1&area=' + encodeURIComponent(req.area);
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
