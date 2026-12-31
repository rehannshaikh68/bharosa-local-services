/* ============================================================
   SevaSetu — app: store, views, router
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
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>',
    scissors: '<circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/><path d="M20 4 8.6 15.4M20 20 8.6 8.6"/>'
  };
  const icon = (name) => '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.info) + '</svg>';

  /* ---------------- store ---------------- */
  const KEY = 'bharosa.demo.v7';
function migrateBrand(s) {
    const legacyDomain = KEY.slice(0, KEY.lastIndexOf('.'));
    const seededUsers = new Map(window.BHAROSA_SEED.users.map((u) => [u.id, u]));
    (Array.isArray(s.users) ? s.users : []).forEach((u) => {
      const seed = seededUsers.get(u.id);
      if (!seed) return;
      const oldEmail = seed.email.replace(/@sevasetu\.demo$/i, '@' + legacyDomain);
      if (u.email === oldEmail) u.email = seed.email;
      const oldAdminName = legacyDomain.split('.')[0].replace(/^./, (c) => c.toUpperCase()) + ' Admin';
      if (u.id === 'u-admin' && u.name === oldAdminName) u.name = seed.name;
      /* The brand used to be Servicewallah: a saved admin account still carries that name and domain. */
      if (u.id === 'u-admin') {
        if (/^admin@servicewallah\.demo$/i.test(u.email)) u.email = seed.email;
        if (u.name === 'Servicewallah Admin') u.name = seed.name;
      }
    });
    return s;
  }
  /* Earlier versions shipped three demo logins and a demo provider profile.
     A browser that saved that seed still holds them, so drop those records
     once and keep everything the person made themselves. */
  const DEMO_USER_IDS = ['u-customer', 'u-provider'];
  const DEMO_PROVIDER_IDS = ['p-demo'];
  function stripDemo(s) {
    if (!s || !Array.isArray(s.users)) return s;
    const demoUsers = new Set(DEMO_USER_IDS);
    const demoProviders = new Set(DEMO_PROVIDER_IDS);
    const hasDemo = s.users.some((u) => demoUsers.has(u.id)) ||
      (Array.isArray(s.providers) && s.providers.some((p) => demoProviders.has(p.id)));
    if (!hasDemo) return s;
    s.users = s.users.filter((u) => !demoUsers.has(u.id));
    s.providers = (Array.isArray(s.providers) ? s.providers : []).filter((p) => !demoProviders.has(p.id));
    s.bookings = (Array.isArray(s.bookings) ? s.bookings : []).filter((b) => !demoProviders.has(b.providerId) && !demoUsers.has(b.customerId));
    s.requests = (Array.isArray(s.requests) ? s.requests : []).filter((r) => !demoUsers.has(r.customerId));
    s.reviews = (Array.isArray(s.reviews) ? s.reviews : []).filter((r) => !demoProviders.has(r.providerId));
    if (s.session && demoUsers.has(s.session)) s.session = null;
    /* Write the cleaned state back so the demo records do not come back on the next load. */
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore quota */ }
    return s;
  }
  /* The categories, the rate card and the area list belong to the platform,
     not to whoever's browser this is, so a saved state always takes the
     current lists from the seed. A provider keeps its own profile. */
  function syncPlatformLists(s) {
    if (!s) return s;
    s.categories = JSON.parse(JSON.stringify(window.BHAROSA_SEED.categories));
    s.areas = JSON.parse(JSON.stringify(window.BHAROSA_SEED.areas));
    return s;
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.version === window.BHAROSA_SEED.version) return syncPlatformLists(stripDemo(migrateBrand(s)));
      }
    } catch (e) { /* fall through to seed */ }
    return JSON.parse(JSON.stringify(window.BHAROSA_SEED));
  }
  let state = loadState();
  /* Remember what this tab loaded, so the first focus does not look like
     another tab saving something and re-render under the person's finger. */
  let lastRaw = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  const save = () => {
    try {
      const raw = JSON.stringify(state);
      localStorage.setItem(KEY, raw);
      lastRaw = raw;
    } catch (e) { /* ignore quota */ }
  };
  /* Write once on load so a migrated state (demo records removed, current
     categories and rates) is what this browser keeps from now on. */
  save();
  /* Re-read what this browser has saved. A tab can sit open while another tab
     (or an earlier visit) saves a new account or booking, so the panel and the
     lists must never render an older copy than the one on disk. */
  function syncFromStorage() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return false; }
    if (!raw || raw === lastRaw) return false;
    try {
      const s = JSON.parse(raw);
      if (!s || s.version !== window.BHAROSA_SEED.version) return false;
      /* Another tab may be logged in as someone else. Take its data, but keep
         this tab's own session so the panel does not flip roles under you. */
      const mine = state.session;
      migrateBrand(s);
      stripDemo(s);
      syncPlatformLists(s);
      state = s;
      if (mine) state.session = mine;
      lastRaw = raw;
      return true;
    } catch (e) { return false; }
  }
  const provider = (id) => state.providers.find((p) => p.id === id);
  const category = (id) => state.categories.find((c) => c.id === id);
  const reviewsFor = (pid) => state.reviews.filter((r) => r.providerId === pid).sort((a, b) => new Date(b.at) - new Date(a.at));

  /* ---------------- accounts ---------------- */
  const userById = (id) => (state.users || []).find((u) => u.id === id);
  const currentUser = () => (state.session ? userById(state.session) : null);
  const roleHome = (u) => !u ? '#/login' : u.role === 'admin' ? '#/admin' : u.role === 'provider' ? '#/dashboard' : '#/bookings';
  const roleLabel = (u) => !u ? 'Log in' : u.role === 'admin' ? 'Admin panel' : u.role === 'provider' ? 'Provider desk' : 'My bookings';
  const roleIcon = (u) => !u ? 'lock' : u.role === 'admin' ? 'shieldCheck' : u.role === 'provider' ? 'hammer' : 'file';
  const STATUS = {
    pending: { label: 'Pending', cls: 'pending' },
    accepted: { label: 'Accepted', cls: 'accepted' },
    completed: { label: 'Completed', cls: 'completed' },
    rejected: { label: 'Declined', cls: 'rejected' },
    cancelled: { label: 'Cancelled', cls: 'cancelled' }
  };
  const statusBadge = (s) => {
    const m = STATUS[s] || { label: s, cls: 'open' };
    return '<span class="badge badge-' + m.cls + '">' + esc(m.label) + '</span>';
  };
  const bookingsFor = (field, id) => (state.bookings || []).filter((b) => b[field] === id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const emailOk = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || ''));

  function login(email, password) {
    const u = state.users.find((x) => x.email.toLowerCase() === String(email || '').toLowerCase().trim());
    if (!u || u.password !== password) return null;
    state.session = u.id;
    save();
    return u;
  }
  function logout() {
    state.session = null;
    save();
  }
  function register(data) {
    const email = String(data.email || '').toLowerCase().trim();
    if (state.users.some((u) => u.email.toLowerCase() === email)) return { error: 'An account with this email already exists. Log in instead.' };
    const id = 'u-' + Math.random().toString(36).slice(2, 8);
    let providerId = null;
    if (data.role === 'provider') {
      providerId = 'p-' + Math.random().toString(36).slice(2, 8);
      const cat = category(data.category) || state.categories[0];
      const area = data.area || state.areas[0];
      state.providers.push({
        id: providerId, name: data.name, category: cat.id, areas: [area],
        rate: 200, rateUnit: 'visit', rating: 0, reviewCount: 0, jobsDone: 0,
        since: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        color: '#0E5C4A', verified: { id: false, police: false, skill: false },
        bio: data.name + ' is new on SevaSetu and taking ' + cat.name.toLowerCase() + ' work in ' + area + '. ID and police checks are pending.',
        skills: [cat.name], hours: '9:00 am - 8:00 pm, all days',
        services: [{ name: cat.name + ' visit', price: 200, unit: 'per visit' }],
        isNew: true
      });
    }
    const u = {
      id, name: data.name, email, password: data.password, role: data.role,
      phone: data.phone || '', area: data.area || 'Adajan', providerId,
      joined: new Date().toISOString()
    };
    state.users.push(u);
    state.session = id;
    save();
    return { user: u };
  }
  function createBooking(data) {
    const u = currentUser();
    const p = provider(data.providerId);
    const b = {
      id: 'bk-' + Math.floor(1000 + Math.random() * 9000),
      customerId: u.id, customerName: u.name, customerPhone: u.phone || '',
      providerId: p.id, providerName: p.name,
      service: data.service, amount: Number(data.amount) || 0,
      when: data.when, address: data.address, notes: data.notes || '',
      status: 'pending', createdAt: new Date().toISOString()
    };
    state.bookings.unshift(b);
    save();
    return b;
  }
  function setBookingStatus(id, status) {
    const b = (state.bookings || []).find((x) => x.id === id);
    if (!b) return null;
    b.status = status;
    b.updatedAt = new Date().toISOString();
    save();
    return b;
  }

  function addRequest(data) {
    const req = {
      id: 'req-' + Math.random().toString(36).slice(2, 7),
      title: data.title, desc: data.desc, category: data.category, area: data.area,
      budget: Number(data.budget), when: data.when, created: new Date().toISOString(),
      status: 'open', by: (currentUser() || state.me).name, byId: (currentUser() || {}).id || null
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
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 4000);
    setTimeout(() => el.remove(), 4400);
  }
  function empty(iconName, title, text, action) {
    return '<div class="empty">' + icon(iconName) + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (action || '') + '</div>';
  }
  function verifiedBadges(p) {
    const out = [];
    if (!p.reviewCount) out.push('<span class="badge badge-new">' + icon('info') + 'New profile</span>');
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
          '<div class="rating-line mt-1">' + (p.reviewCount ? stars(p.rating, 'sm') + '<b>' + p.rating.toFixed(1) + '</b><span class="tiny muted">(' + p.reviewCount + ')</span>' : '<span class="tiny muted">No reviews yet</span>') + '</div>' +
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

  /* ---------------- rate card ---------------- */
  const visitLabel = (c) => (c.visit ? 'Visiting charge ' + money(c.visit) : (c.visitNote || 'No visiting charge'));
  const cheapestRate = (c) => (c.rates || []).reduce((min, r) => Math.min(min, r.price), Infinity);
  const fromLabel = (c) => {
    const lo = cheapestRate(c);
    return (isFinite(lo) ? 'From ' + money(lo) : 'Ask for a quote') + (c.visit ? ' · visit ' + money(c.visit) : ' · ' + (c.visitNote || 'free visit'));
  };
  function rateCardMini(c) {
    return '<div class="card card-pad">' +
      '<div class="rate-head"><h3>' + esc(c.name) + '</h3><span class="badge">' + esc(visitLabel(c)) + '</span></div>' +
      '<div class="mt-1">' + (c.rates || []).slice(0, 3).map((r) => '<div class="rate-row"><span>' + esc(r.name) + '</span><b>' + money(r.price) + '</b></div>').join('') + '</div>' +
      '<a class="inline-link mt-1" href="#/rates?cat=' + c.id + '">All ' + esc(c.name.toLowerCase()) + ' rates ' + icon('arrowRight') + '</a>' +
      '</div>';
  }
  function rateCardFull(c) {
    return '<div class="card card-pad">' +
      '<div class="rate-head"><h3>' + esc(c.name) + '</h3><span class="badge badge-verified">' + esc(visitLabel(c)) + '</span></div>' +
      '<p class="tiny muted mt-1">' + (c.visit ? 'The visiting charge is adjusted in the final bill.' : 'Nothing is charged for the visit.') + '</p>' +
      '<div class="mt-1">' + (c.rates || []).map((r) => '<div class="rate-row"><span>' + esc(r.name) + '</span><b>' + money(r.price) + '</b></div>').join('') + '</div>' +
      '<a class="btn btn-sm btn-outline mt-2" href="#/providers?cat=' + c.id + '">Providers for ' + esc(c.name) + '</a>' +
      '</div>';
  }

  /* ---------------- views ---------------- */
  function home() {
    const rated = state.providers.filter((p) => p.reviewCount > 0);
    const rank = (a, b) => b.rating * Math.log(b.reviewCount + 1) - a.rating * Math.log(a.reviewCount + 1);
    const featured = (rated.length ? rated : state.providers).slice().sort(rank).slice(0, 6);
    const hero = rated.slice().sort(rank)[0] || null;
    const heroReview = hero ? reviewsFor(hero.id)[0] : null;
    const heroCard = hero
      ? '<div class="hero-card">' +
          '<div class="hc-head">' + avatar(hero.name, hero.color, 'lg') +
            '<div style="flex:1"><div class="prov-name">' + esc(hero.name) + icon('badgeCheck') + '</div>' +
              '<div class="prov-sub">' + esc(category(hero.category).name) + ' · ' + esc(hero.areas[0]) + '</div>' +
              '<div class="rating-line mt-1">' + stars(hero.rating, 'sm') + '<b>' + hero.rating.toFixed(1) + '</b><span class="tiny muted">(' + hero.reviewCount + ' reviews)</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="mt-2">' +
            (hero.verified.id ? '<div class="hc-line">' + icon('checkCircle') + 'Government ID check done</div>' : '') +
            (hero.verified.police ? '<div class="hc-line">' + icon('checkCircle') + 'Police verification done</div>' : '') +
            '<div class="hc-line">' + icon('checkCircle') + hero.jobsDone + ' jobs completed on SevaSetu</div>' +
          '</div>' +
          (heroReview ? '<div class="hero-note">' + icon('star') + '<div><b>"' + esc(heroReview.text.slice(0, 96)) + '…"</b><div class="tiny" style="margin-top:4px;opacity:.8">' + esc(heroReview.by) + ' · ' + heroReview.rating + ' stars</div></div></div>' : '') +
        '</div>'
      : '<div class="hero-card">' +
          '<div class="hc-head"><div style="flex:1"><div class="prov-name">Nothing rated yet</div>' +
            '<div class="prov-sub">No profiles are made up here</div></div></div>' +
          '<div class="mt-2">' +
            '<div class="hc-line">' + icon('checkCircle') + 'A profile starts empty: no rating until a job is finished</div>' +
            '<div class="hc-line">' + icon('checkCircle') + 'ID, police and skill checks show one by one, only when done</div>' +
            '<div class="hc-line">' + icon('checkCircle') + 'Reviews come only from completed bookings</div>' +
          '</div>' +
          '<div class="hero-note">' + icon('info') + '<div><b>Start it yourself</b><div class="tiny" style="margin-top:4px;opacity:.8">Register as a provider, then book that profile as a customer to see the whole flow.</div></div></div>' +
        '</div>';
    const openCount = state.requests.filter((r) => r.status === 'open').length;

    return '<section class="hero"><div class="container"><div class="hero-in">' +
      '<div>' +
        '<div class="eyebrow">Local services · Surat</div>' +
        '<h1>Verified local help, <span>without the guesswork.</span></h1>' +
        '<p class="lead">Check who you are hiring before you call. A profile shows which ID and police checks are done, the rating from finished jobs and the reviews that came with them.</p>' +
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
          '<a class="btn btn-ghost" href="#/requests">' + (openCount ? openCount + ' open request' + (openCount === 1 ? '' : 's') : 'Requests') + ' ' + icon('arrowRight') + '</a></div>' +
        '<div class="trust-chips">' +
          '<div class="trust-chip">' + icon('shieldCheck') + 'ID and police checks</div>' +
          '<div class="trust-chip">' + icon('star') + 'Reviews from real jobs</div>' +
          '<div class="trust-chip">' + icon('lock') + 'Pay after the work</div>' +
        '</div>' +
        '<div class="chip-row mt-3">' + state.categories.slice(0, 5).map((c) => '<a class="chip" href="#/providers?cat=' + c.id + '">' + esc(c.name) + '</a>').join('') +
          '<a class="chip" href="#/rates">Rate card ' + icon('arrowRight') + '</a></div>' +
      '</div>' +
      '<div>' + heroCard + '</div>' +
    '</div></div></section>' +

    '<section class="section tight"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Categories</div><h2>What do you need done?</h2><p class="lead mt-1">Pick the work, see the rate, then book a provider.</p></div>' +
        '<a class="inline-link" href="#/providers">All providers ' + icon('arrowRight') + '</a></div>' +
      '<div class="cat-grid">' + state.categories.map((c) =>
        '<a class="cat" href="#/providers?cat=' + c.id + '"><span class="cat-ico">' + icon(c.icon) + '</span><b>' + esc(c.name) + '</b><span>' + esc(c.blurb) + '</span><span class="cat-price">' + esc(fromLabel(c)) + '</span></a>'
      ).join('') + '</div>' +
    '</div></section>' +

    '<section class="section tight"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">Rate card</div><h2>The rate before you book</h2><p class="lead mt-1">Visiting charge and the standard rate for the common jobs, printed up front. No hidden charges at the door.</p></div>' +
        '<a class="inline-link" href="#/rates">Full rate card ' + icon('arrowRight') + '</a></div>' +
      '<div class="rate-card-grid">' + ['ac', 'plumber', 'electrician', 'salon', 'cleaning', 'appliance'].map((id) => category(id)).filter(Boolean).map(rateCardMini).join('') + '</div>' +
    '</div></section>' +

    '<section class="section"><div class="container">' +
      '<div class="section-head"><div><div class="eyebrow">' + (rated.length ? 'Highest rated' : 'Providers') + '</div><h2>' + (rated.length ? 'Providers people call back' : 'Provider profiles') + '</h2></div>' +
        '<a class="inline-link" href="#/providers">See all ' + icon('arrowRight') + '</a></div>' +
      (featured.length ? '<div class="prov-grid">' + featured.map(providerCard).join('') + '</div>'
        : empty('users', 'No providers yet', 'The board starts empty. A provider who registers gets a profile here, and a customer can then book it.', '<a class="btn" href="#/signup">Create a provider account</a>')) +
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
          '<div class="tiny" style="color:#B9DED2">Live on SevaSetu</div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Providers</span><b>' + state.providers.length + '</b></div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Jobs completed</span><b>' + state.providers.reduce((s, p) => s + p.jobsDone, 0).toLocaleString('en-IN') + '</b></div>' +
          '<div class="row mt-1" style="justify-content:space-between"><span style="color:#D8EDE5">Open requests</span><b>' + openCount + '</b></div>' +
        '</div>' +
      '</div>' +
    '</div></section>';
  }

  function ratesView(params) {
    const only = params.cat || '';
    const list = only ? state.categories.filter((c) => c.id === only) : state.categories;
    return '<section class="section tight"><div class="container">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<span>Rate card</span></div>' +
      '<div class="section-head"><div><div class="eyebrow">No hidden charges</div><h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">Rate card</h1>' +
        '<p class="lead mt-1">Every service with its visiting charge and the standard rate for the common jobs. The provider confirms the final amount before starting, and parts are billed only with your approval.</p></div>' +
        '<a class="btn btn-outline" href="#/providers">Browse providers</a></div>' +
      '<div class="chip-row mt-2"><a class="chip' + (!only ? ' on' : '') + '" href="#/rates">All services</a>' +
        state.categories.map((c) => '<a class="chip' + (only === c.id ? ' on' : '') + '" href="#/rates?cat=' + c.id + '">' + esc(c.name) + '</a>').join('') + '</div>' +
      '<div class="rate-card-grid mt-3">' + list.map(rateCardFull).join('') + '</div>' +
      '<p class="tiny muted mt-3">Rates are indicative for Surat. Extra parts, ladder work above the first floor or shifting beyond the city are quoted before the job starts.</p>' +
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
        (state.providers.length === 0
          ? empty('users', 'No providers yet', 'Nothing is pre-filled here. A provider who registers gets a public profile, and that profile is what a customer books.', '<a class="btn" href="#/signup">Create a provider account</a>')
          : empty('search', 'No provider matches those filters', 'Try a nearby area or drop the police-verified filter. You can also post a request and let providers come to you.', '<a class="btn" href="#/request">Post a request</a>'))) +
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
            (p.reviewCount
              ? '<span class="rating-line">' + stars(p.rating) + '<b>' + p.rating.toFixed(1) + '</b><span class="tiny muted">(' + p.reviewCount + ' reviews)</span></span>'
              : '<span class="rating-line"><span class="tiny muted">No reviews yet</span></span>') +
            '<span class="tiny muted">' + p.jobsDone + ' jobs completed</span>' +
            '<span class="tiny muted">On SevaSetu since ' + esc(p.since) + '</span>' +
          '</div></div>' +
        '<div class="row wrap" style="gap:8px"><a class="btn" href="#/book/' + p.id + '">' + icon('calendar') + ' Book now</a>' +
          '<a class="btn btn-outline" href="#/request?cat=' + p.category + '">Post a request</a></div>' +
      '</div></div>' +

      '<div class="split mt-3">' +
        '<div class="row" style="display:flex;flex-direction:column;gap:16px;align-items:stretch">' +
          '<div class="card card-pad"><h3>About</h3><p class="small muted mt-1" style="line-height:1.65">' + esc(p.bio) + '</p>' +
            '<div class="divider"></div>' +
            '<div class="tiny muted strong" style="text-transform:uppercase;letter-spacing:.06em">Skills</div>' +
            '<div class="skill-chips mt-1">' + p.skills.map((s) => '<span class="skill-chip">' + esc(s) + '</span>').join('') + '</div></div>' +

          '<div class="card card-pad"><h3>Verification</h3>' +
            '<p class="tiny muted mt-1">Checks are done by SevaSetu before a badge appears. A provider cannot edit or buy them.</p>' +
            '<div class="verify-list mt-1">' +
              '<div class="verify-item"><span class="verify-ico" style="background:' + (p.verified.id ? 'var(--green-soft)' : 'var(--paper-2)') + ';color:' + (p.verified.id ? '#1E6B4A' : 'var(--ink-3)') + '">' + icon(p.verified.id ? 'check' : 'clock') + '</span><div style="flex:1"><div class="v-name">Government ID</div><div class="tiny muted">Aadhaar or PAN matched to the account name</div></div>' +
                (p.verified.id ? '<span class="badge badge-verified">Done</span>' : '<span class="badge">Pending</span>') + '</div>' +
              '<div class="verify-item"><span class="verify-ico" style="background:' + (p.verified.police ? 'var(--green-soft)' : 'var(--paper-2)') + ';color:' + (p.verified.police ? '#1E6B4A' : 'var(--ink-3)') + '">' + icon(p.verified.police ? 'check' : 'clock') + '</span><div style="flex:1"><div class="v-name">Police verification</div><div class="tiny muted">Local station character certificate, renewed every two years</div></div>' +
                (p.verified.police ? '<span class="badge badge-verified">Done</span>' : '<span class="badge">Pending</span>') + '</div>' +
              '<div class="verify-item"><span class="verify-ico" style="background:' + (p.verified.skill ? 'var(--green-soft)' : 'var(--paper-2)') + ';color:' + (p.verified.skill ? '#1E6B4A' : 'var(--ink-3)') + '">' + icon(p.verified.skill ? 'check' : 'clock') + '</span><div style="flex:1"><div class="v-name">Skill certification</div><div class="tiny muted">Trade test or ITI / NSDC certificate for this work</div></div>' +
                (p.verified.skill ? '<span class="badge badge-verified">Done</span>' : '<span class="badge">Not taken</span>') + '</div>' +
            '</div></div>' +

          '<div class="card card-pad"><h3>Services and rates</h3>' +
            '<div class="mt-1">' + p.services.map((s) => '<div class="rate-row"><span>' + esc(s.name) + '</span><b>' + money(s.price) + ' <span class="tiny muted">' + esc(s.unit) + '</span></b></div>').join('') + '</div>' +
            '<p class="tiny muted mt-2">The final amount is confirmed with the provider before work starts. Parts are billed only with your approval.</p></div>' +

          '<div class="card card-pad"><h3>' + esc(cat.name) + ' rate card</h3>' +
            '<p class="tiny muted mt-1">' + esc(visitLabel(cat)) + (cat.visit ? ', adjusted in the final bill.' : '.') + ' Standard rates for this work:</p>' +
            '<div class="mt-1">' + (cat.rates || []).map((r) => '<div class="rate-row"><span>' + esc(r.name) + '</span><b>' + money(r.price) + '</b></div>').join('') + '</div>' +
            '<a class="inline-link mt-1" href="#/rates?cat=' + cat.id + '">Full rate card ' + icon('arrowRight') + '</a></div>' +

          '<div class="card card-pad">' +
            '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:16px">' +
              '<div><h3>Reviews</h3><p class="small muted mt-1">Written by customers after a completed job.</p></div>' +
              (p.reviewCount
                ? '<div class="center"><div style="font-family:var(--display);font-size:1.9rem;font-weight:800;line-height:1">' + p.rating.toFixed(1) + '</div>' + stars(p.rating, 'sm') + '<div class="tiny muted">' + p.reviewCount + ' reviews</div></div>'
                : '<div class="center"><div class="tiny muted">No reviews yet</div></div>') +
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
            ).join('') : (all.length ? empty('star', 'No reviews with that rating', 'Try another filter.') : empty('star', 'No reviews yet', 'Reviews are written by customers after a completed booking, so a new profile starts at zero.'))) + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="sticky-side">' +
          '<div class="card card-pad">' +
            '<div class="tiny muted">Starting rate</div>' +
            '<div class="price" style="font-size:1.55rem">' + money(p.rate) + ' <small>/ ' + esc(p.rateUnit) + '</small></div>' +
            '<div class="divider"></div>' +
            '<div class="kv"><dt>Areas</dt><dd>' + esc(p.areas.join(', ')) + '</dd>' +
              '<dt>Hours</dt><dd>' + esc(p.hours) + '</dd>' +
              '<dt>Rating</dt><dd>' + (p.reviewCount ? p.rating.toFixed(1) + ' / 5' : 'No reviews yet') + '</dd>' +
              '<dt>Jobs done</dt><dd>' + p.jobsDone + '</dd></div>' +
            '<a class="btn btn-block mt-2" href="#/book/' + p.id + '">' + icon('calendar') + ' Book this provider</a>' +
            '<a class="btn btn-block btn-outline mt-1" href="#/request?cat=' + p.category + '">Post a request</a>' +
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

  /* ---------------- accounts: login and signup ---------------- */
  function authGate(title, text, links) {
    return '<section class="section tight"><div class="container narrow"><div class="card pad-lg gate">' +
      '<span class="gate-ico">' + icon('lock') + '</span>' +
      '<h2>' + esc(title) + '</h2>' +
      '<p class="small muted mt-1">' + esc(text) + '</p>' +
      '<div class="row mt-2 gate-links">' + (links || '') + '</div>' +
      '</div></div></section>';
  }

  function authError(form, msg) {
    const box = form.querySelector('#auth-error');
    if (!box) return;
    box.innerHTML = icon('info') + '<div>' + esc(msg) + '</div>';
    box.classList.remove('hide');
  }

  function goTo(target) {
    if (!target) return;
    if ((location.hash || '#/') === target) render();
    else location.hash = target;
  }

  function loginView(params) {
    const next = params.next || '';
    const q = next ? '?next=' + encodeURIComponent(next) : '';
    return '<section class="section tight"><div class="container narrow">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<span>Log in</span></div>' +
      '<form class="card pad-lg" id="login-form" data-next="' + esc(next) + '" novalidate>' +
        '<div class="eyebrow">Welcome back</div>' +
        '<h1 class="auth-h1">Log in</h1>' +
        '<p class="small muted mt-1">Customer or provider, pick one and log in. The account decides which dashboard opens.</p>' +
        '<div class="role-choice mt-3">' +
          '<label class="role-opt"><input type="radio" name="role" value="customer" checked>' +
            '<span class="role-opt-in"><b>Customer</b><span>Book a service from a provider</span></span></label>' +
          '<label class="role-opt"><input type="radio" name="role" value="provider">' +
            '<span class="role-opt-in"><b>Provider</b><span>Get bookings and accept the work</span></span></label>' +
        '</div>' +
        '<div class="field mt-3" data-field="email"><label for="l-email">Email</label>' +
          '<input class="input" id="l-email" name="email" type="email" autocomplete="username" placeholder="you@example.com">' +
          '<div class="err">Enter a valid email address.</div></div>' +
        '<div class="field" data-field="password"><label for="l-pass">Password</label>' +
          '<input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" placeholder="Your password">' +
          '<div class="err">Enter your password.</div></div>' +
        '<div class="banner banner-bad hide" id="auth-error"></div>' +
        '<button class="btn btn-lg btn-block" type="submit">Log in</button>' +
        '<p class="small muted center mt-2">New here? <a class="inline-link" href="#/signup' + q + '">Create an account</a></p>' +
      '</form></div></section>';
  }

  function signupView(params) {
    const next = params.next || '';
    return '<section class="section tight"><div class="container narrow">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<span>Create account</span></div>' +
      '<form class="card pad-lg" id="signup-form" data-next="' + esc(next) + '" novalidate>' +
        '<div class="eyebrow">New account</div>' +
        '<h1 class="auth-h1">Create your account</h1>' +
        '<p class="small muted mt-1">Customers book work. Providers accept it. The admin panel sees every booking.</p>' +
        '<div class="role-choice mt-3">' +
          '<label class="role-opt"><input type="radio" name="role" value="customer" checked>' +
            '<span class="role-opt-in"><b>Customer</b><span>Book a service from a verified provider</span></span></label>' +
          '<label class="role-opt"><input type="radio" name="role" value="provider">' +
            '<span class="role-opt-in"><b>Provider</b><span>Get bookings and accept the work</span></span></label>' +
        '</div>' +
        '<div class="grid-2 mt-2">' +
          '<div class="field" data-field="name"><label for="s-name">Full name</label>' +
            '<input class="input" id="s-name" name="name" placeholder="Your name"><div class="err">Enter your name.</div></div>' +
          '<div class="field" data-field="phone"><label for="s-phone">Phone</label>' +
            '<input class="input" id="s-phone" name="phone" placeholder="+91 ..."><div class="err">Enter a 10 digit phone number.</div></div>' +
        '</div>' +
        '<div class="field" data-field="email"><label for="s-email">Email</label>' +
          '<input class="input" id="s-email" name="email" type="email" placeholder="you@example.com"><div class="err">Enter a valid email.</div></div>' +
        '<div class="field" data-field="password"><label for="s-pass">Password</label>' +
          '<input class="input" id="s-pass" name="password" type="password" placeholder="At least 6 characters"><div class="err">Use at least 6 characters.</div></div>' +
        '<div id="provider-extra" class="hide">' +
          '<div class="grid-2">' +
            '<div class="field"><label for="s-cat">Service you offer</label><select class="select" id="s-cat" name="category">' +
              state.categories.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></div>' +
            '<div class="field"><label for="s-area">Main area</label><select class="select" id="s-area" name="area">' +
              state.areas.map((a) => '<option value="' + a + '">' + esc(a) + '</option>').join('') + '</select></div>' +
          '</div>' +
          '<div class="banner banner-teal">' + icon('info') + '<div>New provider profiles start unverified. The ID and police checks are what earn the badge.</div></div>' +
        '</div>' +
        '<div class="banner banner-bad hide" id="auth-error"></div>' +
        '<button class="btn btn-lg btn-block mt-2" type="submit">Create account</button>' +
        '<p class="small muted center mt-2">Already have an account? <a class="inline-link" href="#/login">Log in</a></p>' +
      '</form></div></section>';
  }

  /* ---------------- booking ---------------- */
  function bookingView(providerId) {
    const p = provider(providerId);
    if (!p) return '<section class="section"><div class="container">' + empty('info', 'Provider not found', 'This profile may have been removed.', '<a class="btn" href="#/providers">Browse providers</a>') + '</div></section>';
    const cat = category(p.category);
    const u = currentUser();
    const next = '#/book/' + p.id;
    if (!u) {
      return authGate('Log in to book ' + p.name, 'A booking is tied to an account, so the provider and the admin panel know who asked for the work.',
        '<a class="btn" href="#/login?next=' + encodeURIComponent(next) + '">Log in</a>' +
        '<a class="btn btn-outline" href="#/signup?next=' + encodeURIComponent(next) + '">Create account</a>');
    }
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const slots = ['09:00', '11:00', '13:00', '15:00', '17:00', '18:30', '20:00'];
    const slotLabel = (t) => new Date('2000-01-01T' + t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
    return '<section class="section tight"><div class="container">' +
      '<div class="breadcrumb"><a href="#/">Home</a>' + icon('chevronRight') + '<a href="#/provider/' + p.id + '">' + esc(p.name) + '</a>' + icon('chevronRight') + '<span>Book</span></div>' +
      '<div class="book-grid">' +
        '<form class="card pad-lg" id="booking-form" data-provider="' + p.id + '" novalidate>' +
          '<div class="eyebrow">Booking</div>' +
          '<h1 class="auth-h1">Book ' + esc(p.name) + '</h1>' +
          '<p class="small muted mt-1">Pick the service and a slot. ' + esc(p.name.split(' ')[0]) + ' accepts or declines, and the booking shows on the admin panel.</p>' +
          '<div class="field mt-3"><label for="b-service">Service</label><select class="select" id="b-service" name="service">' +
            p.services.map((s) => '<option value="' + esc(s.name) + '" data-price="' + s.price + '">' + esc(s.name) + ' - ' + money(s.price) + ' ' + esc(s.unit) + '</option>').join('') +
          '</select></div>' +
          '<div class="grid-2">' +
            '<div class="field" data-field="date"><label for="b-date">Date</label>' +
              '<input class="input" id="b-date" name="date" type="date" value="' + tomorrow + '" min="' + today + '"><div class="err">Pick today or a later date.</div></div>' +
            '<div class="field"><label for="b-slot">Time slot</label><select class="select" id="b-slot" name="slot">' +
              slots.map((t, i) => '<option value="' + t + '"' + (i === 1 ? ' selected' : '') + '>' + slotLabel(t) + '</option>').join('') +
            '</select></div>' +
          '</div>' +
          '<div class="field" data-field="address"><label for="b-address">Address</label>' +
            '<input class="input" id="b-address" name="address" value="' + esc((u.area || 'Surat') + ', Surat') + '" placeholder="Flat, building, area">' +
            '<div class="err">Add the address the provider should visit.</div></div>' +
          '<div class="field"><label for="b-notes">Anything to know? <span class="tiny muted">(optional)</span></label>' +
            '<textarea class="textarea" id="b-notes" name="notes" maxlength="400" placeholder="What is the problem, and anything the provider should bring."></textarea></div>' +
          '<div class="divider"></div>' +
          '<div class="row book-submit">' +
            '<div><div class="tiny muted">Pay after the work</div><div class="price" id="booking-price">' + money(p.services[0].price) + '</div></div>' +
            '<button class="btn btn-lg" type="submit">Confirm booking</button>' +
          '</div>' +
        '</form>' +
        '<aside class="sticky-side">' +
          '<div class="card card-pad">' +
            '<div class="row" style="gap:12px;align-items:flex-start">' + avatar(p.name, p.color, 'lg') +
              '<div><div class="strong">' + esc(p.name) + '</div>' +
                '<div class="tiny muted">' + esc(cat.name) + ' - ' + esc(p.areas.slice(0, 2).join(', ')) + '</div>' +
                '<div class="rating-line mt-1">' + (p.reviewCount ? stars(p.rating, 'sm') + '<b>' + p.rating.toFixed(1) + '</b><span class="tiny muted">(' + p.reviewCount + ')</span>' : '<span class="tiny muted">No reviews yet</span>') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="prov-tags mt-2">' + verifiedBadges(p) + '</div>' +
            '<div class="divider"></div>' +
            '<div class="tiny muted strong upper">What happens next</div>' +
            '<ol class="steps mt-1">' +
              '<li><b>You book</b><span>Booking is pending</span></li>' +
              '<li><b>' + esc(p.name.split(' ')[0]) + ' accepts</b><span>Status becomes accepted</span></li>' +
              '<li><b>Admin panel</b><span>Sees it at every step</span></li>' +
            '</ol>' +
            '<p class="tiny muted mt-2">' + icon('lock') + ' No advance payment. Pay after the work is done.</p>' +
          '</div>' +
        '</aside>' +
      '</div></div></section>';
  }

  /* ---------------- bookings lists ---------------- */
  function bookingCard(b, opts) {
    opts = opts || {};
    return '<article class="booking">' +
      '<div class="booking-top">' +
        '<div><div class="row wrap" style="gap:8px"><h4>' + esc(b.service) + '</h4>' + statusBadge(b.status) + '</div>' +
          '<div class="tiny muted mt-1">' + esc(b.id) + ' - booked ' + timeAgo(b.createdAt) + '</div></div>' +
        '<div class="price">' + money(b.amount) + '</div>' +
      '</div>' +
      '<div class="booking-meta">' +
        (opts.showProvider ? '<span>' + icon('users') + 'Provider: <a href="#/provider/' + esc(b.providerId) + '">' + esc(b.providerName) + '</a></span>' : '') +
        (opts.showCustomer ? '<span>' + icon('users') + 'Customer: ' + esc(b.customerName) + (b.customerPhone ? ' - ' + esc(b.customerPhone) : '') + '</span>' : '') +
        '<span>' + icon('calendar') + esc(fmtWhen(b.when)) + '</span>' +
        '<span>' + icon('pin') + esc(b.address) + '</span>' +
      '</div>' +
      (b.notes ? '<p class="booking-note">' + esc(b.notes) + '</p>' : '') +
      (opts.actions ? '<div class="booking-actions">' + opts.actions + '</div>' : '') +
      '</article>';
  }

  function myBookingsView(params) {
    const u = currentUser();
    if (!u) return authGate('Log in to see your bookings', 'Your bookings, their status and who accepted them live in your account.',
      '<a class="btn" href="#/login?next=' + encodeURIComponent('#/bookings') + '">Log in</a><a class="btn btn-outline" href="#/signup">Create account</a>');
    if (u.role === 'provider') return authGate('You are signed in as a provider', 'Provider accounts get the desk where incoming bookings can be accepted.', '<a class="btn" href="#/dashboard">Open provider desk</a>');
    if (u.role === 'admin') return authGate('You are signed in as admin', 'Every booking, with customer, provider and status, sits in the admin panel.', '<a class="btn" href="#/admin">Open admin panel</a>');
    const list = bookingsFor('customerId', u.id);
    const active = list.filter((b) => b.status === 'pending' || b.status === 'accepted');
    const past = list.filter((b) => b.status !== 'pending' && b.status !== 'accepted');
    const act = (b) => (b.status === 'pending' || b.status === 'accepted')
      ? '<button class="btn btn-sm btn-outline" data-book-action="cancelled" data-booking="' + b.id + '">Cancel booking</button>' : '';
    return '<section class="section tight"><div class="container">' +
      (params.booked ? '<div class="banner banner-ok mt-1" style="margin-bottom:18px">' + icon('checkCircle') + '<div><b>Booking sent.</b> It is waiting for the provider to accept, and the admin panel already lists it as pending.</div></div>' : '') +
      '<div class="section-head" style="margin-bottom:14px"><div>' +
        '<div class="eyebrow">' + esc(u.name) + ' - customer</div>' +
        '<h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">My bookings</h1>' +
        '<p class="lead mt-1">' + (active.length ? active.length + ' active booking' + (active.length === 1 ? '' : 's') + ', newest first.' : 'No active bookings right now.') + '</p></div>' +
        '<a class="btn" href="#/providers">' + icon('plus') + ' Book a service</a></div>' +
      (active.length
        ? '<div class="stack">' + active.map((b) => bookingCard(b, { showProvider: true, actions: act(b) })).join('') + '</div>'
        : empty('calendar', 'No active bookings', 'Pick a provider and book a slot. It shows up here and on the admin panel.', '<a class="btn" href="#/providers">Browse providers</a>')) +
      (past.length ? '<h2 class="mt-4" style="font-size:1.15rem">Earlier</h2><div class="stack mt-2">' + past.map((b) => bookingCard(b, { showProvider: true })).join('') + '</div>' : '') +
      '</div></section>';
  }

  /* ---------------- provider desk ---------------- */
  function providerDeskView() {
    const u = currentUser();
    if (!u) return authGate('Log in to open the provider desk', 'Bookings for your profile arrive here. Accept or decline them, then mark the work complete.',
      '<a class="btn" href="#/login?next=' + encodeURIComponent('#/dashboard') + '">Log in</a>');
    if (u.role !== 'provider') return authGate('This desk is for provider accounts', 'You are signed in as ' + u.name + ' (' + u.role + '). Log in with a provider account to see incoming bookings.',
      '<a class="btn" href="#/login?next=' + encodeURIComponent('#/dashboard') + '">Switch account</a><a class="btn btn-outline" href="#/bookings">My bookings</a>');
    const p = provider(u.providerId);
    const list = bookingsFor('providerId', u.providerId);
    const pending = list.filter((b) => b.status === 'pending');
    const accepted = list.filter((b) => b.status === 'accepted');
    const done = list.filter((b) => b.status === 'completed');
    const earned = done.reduce((s, b) => s + b.amount, 0);
    const acts = (b) => {
      if (b.status === 'pending') return '<button class="btn btn-sm" data-book-action="accepted" data-booking="' + b.id + '">' + icon('check') + ' Accept booking</button>' +
        '<button class="btn btn-sm btn-outline" data-book-action="rejected" data-booking="' + b.id + '">Decline</button>';
      if (b.status === 'accepted') return '<button class="btn btn-sm" data-book-action="completed" data-booking="' + b.id + '">' + icon('checkCircle') + ' Mark completed</button>';
      return '';
    };
    const stats = '<div class="stat-row">' +
      '<div class="stat"><span class="stat-n">' + pending.length + '</span><span class="stat-l">Waiting for you</span></div>' +
      '<div class="stat"><span class="stat-n">' + accepted.length + '</span><span class="stat-l">Accepted</span></div>' +
      '<div class="stat"><span class="stat-n">' + done.length + '</span><span class="stat-l">Completed</span></div>' +
      '<div class="stat"><span class="stat-n">' + money(earned) + '</span><span class="stat-l">Earned</span></div>' +
      '</div>';
    return '<section class="section tight"><div class="container">' +
      '<div class="section-head" style="margin-bottom:14px"><div>' +
        '<div class="eyebrow">Provider desk</div>' +
        '<h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">' + esc(p ? p.name : u.name) + '</h1>' +
        '<p class="lead mt-1">' + (pending.length ? pending.length + ' booking' + (pending.length === 1 ? '' : 's') + ' waiting for your answer.' : 'Nothing waiting right now.') + '</p></div>' +
        (p ? '<a class="btn btn-outline" href="#/provider/' + p.id + '">' + icon('users') + ' Public profile</a>' : '') +
      '</div>' +
      stats +
      '<h2 class="mt-3" style="font-size:1.15rem">Bookings for you</h2>' +
      (list.length ? '<div class="stack mt-2">' + list.map((b) => bookingCard(b, { showCustomer: true, actions: acts(b) })).join('') + '</div>'
        : empty('calendar', 'No bookings yet', 'When a customer books you from your profile, the booking lands here.', '<a class="btn" href="#/providers">See how profiles look</a>')) +
      '</div></section>';
  }

  /* ---------------- admin panel ---------------- */
  function adminView(params) {
    const u = currentUser();
    if (!u) return authGate('Log in as admin', 'The admin panel lists every booking with its customer, provider and status.',
      '<a class="btn" href="#/login?next=' + encodeURIComponent('#/admin') + '">Log in</a>');
    if (u.role !== 'admin') return authGate('Admin access only', 'You are signed in as ' + u.name + ' (' + u.role + '). Use the admin account to open this panel.',
      '<a class="btn" href="#/login?next=' + encodeURIComponent('#/admin') + '">Switch account</a><a class="btn btn-outline" href="#/bookings">My bookings</a>');
    const all = state.bookings.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const counts = { all: all.length };
    Object.keys(STATUS).forEach((k) => { counts[k] = all.filter((b) => b.status === k).length; });
    const filter = params.status && STATUS[params.status] ? params.status : '';
    const rows = filter ? all.filter((b) => b.status === filter) : all;
    const completedValue = all.filter((b) => b.status === 'completed').reduce((s, b) => s + b.amount, 0);
    const customers = state.users.filter((x) => x.role === 'customer');
    const providers = state.users.filter((x) => x.role === 'provider');
    const profiles = state.providers.map((p) => ({
      p,
      acct: state.users.find((x) => x.providerId === p.id) || null,
      jobs: (state.bookings || []).filter((b) => b.providerId === p.id)
    }));

    const chips = [['', 'All bookings', counts.all]]
      .concat(Object.keys(STATUS).map((k) => [k, STATUS[k].label, counts[k]]))
      .map(([k, label, n]) => '<a class="chip' + ((filter === k) ? ' on' : '') + '" href="#/admin' + (k ? '?status=' + k : '') + '">' + esc(label) + ' <b>' + n + '</b></a>').join('');

    const tableRows = rows.map((b) => {
      const pr = provider(b.providerId);
      const cn = pr ? category(pr.category) : null;
      return '<tr>' +
        '<td data-label="Booking"><b class="mono">' + esc(b.id) + '</b><div class="tiny muted">' + timeAgo(b.createdAt) + '</div></td>' +
        '<td data-label="Customer">' + esc(b.customerName) + '<div class="tiny muted">' + esc(b.customerPhone || '') + '</div></td>' +
        '<td data-label="Provider">' + esc(b.providerName) + '<div class="tiny muted">' + esc(cn ? cn.name : '') + '</div></td>' +
        '<td data-label="Service">' + esc(b.service) + '</td>' +
        '<td data-label="Slot">' + esc(fmtWhen(b.when)) + '</td>' +
        '<td data-label="Amount">' + money(b.amount) + '</td>' +
        '<td data-label="Status">' + statusBadge(b.status) + '</td>' +
        '</tr>';
    }).join('');

    const profileRows = profiles.map(({ p, acct, jobs }) => {
      const cat = category(p.category);
      const open = jobs.filter((b) => b.status === 'pending' || b.status === 'accepted').length;
      return '<tr>' +
        '<td data-label="Provider"><a class="inline-link" href="#/provider/' + p.id + '">' + esc(p.name) + '</a>' +
          '<div class="tiny muted">' + (p.reviewCount ? p.rating.toFixed(1) + ' stars · ' + p.reviewCount + ' reviews' : 'New profile, no reviews yet') + '</div></td>' +
        '<td data-label="Trade">' + esc(cat ? cat.name : '-') + '</td>' +
        '<td data-label="Area">' + esc((p.areas || []).join(', ')) + '</td>' +
        '<td data-label="Account">' + (acct ? esc(acct.email) : '<span class="tiny muted">No account linked</span>') + '</td>' +
        '<td data-label="Bookings">' + jobs.length + (jobs.length ? '<div class="tiny muted">' + open + ' open</div>' : '') + '</td>' +
        '<td data-label="Checks">' + (p.verified && p.verified.id && p.verified.police ? 'ID + police done' : 'Pending') + '</td>' +
        '</tr>';
    }).join('');

    const userRows = state.users.map((x) => '<tr>' +
      '<td data-label="Name">' + esc(x.name) + '</td>' +
      '<td data-label="Email">' + esc(x.email) + '</td>' +
      '<td data-label="Role"><span class="role-tag role-' + x.role + '">' + x.role + '</span></td>' +
      '<td data-label="Area">' + esc(x.area || '-') + '</td>' +
      '</tr>').join('');

    return '<section class="section tight"><div class="container">' +
      '<div class="section-head" style="margin-bottom:14px"><div>' +
        '<div class="eyebrow">Admin panel</div>' +
        '<h1 style="font-size:clamp(1.65rem,3.3vw,2.3rem)">Every booking in one place</h1>' +
        '<p class="lead mt-1">A customer books, the provider accepts, and the row below changes with them. Signed in as ' + esc(u.name) + '.</p></div>' +
        '<button class="btn btn-outline" id="admin-refresh">' + icon('refresh') + ' Refresh</button></div>' +

      '<div class="stat-row">' +
        '<div class="stat"><span class="stat-n">' + counts.all + '</span><span class="stat-l">Total bookings</span></div>' +
        '<div class="stat"><span class="stat-n">' + counts.pending + '</span><span class="stat-l">Pending</span></div>' +
        '<div class="stat"><span class="stat-n">' + counts.accepted + '</span><span class="stat-l">Accepted</span></div>' +
        '<div class="stat"><span class="stat-n">' + counts.completed + '</span><span class="stat-l">Completed</span></div>' +
        '<div class="stat"><span class="stat-n">' + money(completedValue) + '</span><span class="stat-l">Completed value</span></div>' +
      '</div>' +

      '<div class="chip-row mt-3">' + chips + '</div>' +

      '<div class="table-wrap mt-2">' +
        '<table class="table"><thead><tr><th>Booking</th><th>Customer</th><th>Provider</th><th>Service</th><th>Slot</th><th>Amount</th><th>Status</th></tr></thead>' +
        '<tbody>' + (tableRows || '<tr><td colspan="7" class="tiny muted">' + (all.length ? 'No bookings with this status.' : 'No bookings yet. When a customer books a provider, the row appears here as pending.') + '</td></tr>') + '</tbody></table>' +
      '</div>' +

      '<div class="card card-pad mt-4">' +
        '<div class="row wrap" style="justify-content:space-between;align-items:baseline;gap:6px">' +
          '<h3>Provider profiles</h3>' +
          '<span class="tiny muted">' + profiles.length + (profiles.length === 1 ? ' profile' : ' profiles') + ' · everyone a customer can book right now</span>' +
        '</div>' +
        '<div class="table-wrap mt-2"><table class="table compact"><thead><tr><th>Provider</th><th>Trade</th><th>Area</th><th>Account</th><th>Bookings</th><th>Checks</th></tr></thead><tbody>' +
          (profileRows || '<tr><td colspan="6" class="tiny muted">No provider profiles yet. Register one with the Provider role and it shows up here straight away.</td></tr>') +
        '</tbody></table></div>' +
        '<p class="tiny muted mt-2">This panel shows what this browser has saved. An account registered in another browser or on another phone cannot appear here.</p>' +
      '</div>' +

      '<div class="grid-2 mt-3">' +
        '<div class="card card-pad"><h3>Accounts</h3>' +
          '<p class="tiny muted mt-1">' + customers.length + (customers.length === 1 ? ' customer' : ' customers') + ', ' + providers.length + (providers.length === 1 ? ' provider account' : ' provider accounts') + '. Passwords are saved in this browser only and never checked on a server.</p>' +
          '<div class="table-wrap mt-2"><table class="table compact"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Area</th></tr></thead><tbody>' + userRows + '</tbody></table></div>' +
        '</div>' +
        '<div class="card card-pad"><h3>How a booking moves</h3>' +
          '<ol class="steps mt-1">' +
            '<li><b>Customer books</b><span>A row appears here as pending</span></li>' +
            '<li><b>Provider accepts or declines</b><span>The status changes for everyone</span></li>' +
            '<li><b>Provider marks it completed</b><span>Counted in completed value</span></li>' +
          '</ol>' +
          '<div class="divider"></div>' +
          '<p class="tiny muted">Demo build: accounts, requests and bookings are saved in this browser only, nothing is sent to a server. No real payments or documents are involved.</p>' +
          '<button class="btn btn-sm btn-outline mt-2" id="reset-demo-2">' + icon('refresh') + ' Clear all data</button>' +
        '</div>' +
      '</div>' +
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
    if (parts[0] === 'rates') return { view: ratesView, key: 'rates' };
    if (parts[0] === 'login') return { view: loginView, key: 'login' };
    if (parts[0] === 'signup') return { view: signupView, key: 'login' };
    if (parts[0] === 'book' && parts[1]) return { view: () => bookingView(parts[1]), key: 'bookings' };
    if (parts[0] === 'bookings') return { view: myBookingsView, key: 'bookings' };
    if (parts[0] === 'dashboard') return { view: providerDeskView, key: 'dashboard' };
    if (parts[0] === 'admin') return { view: adminView, key: 'admin' };
    return { view: home, key: 'home' };
  }

  function render() {
    syncFromStorage();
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
    const u = currentUser();
    const home = roleHome(u);
    const label = roleLabel(u);
    const roleActive = (active === 'bookings' || active === 'dashboard' || active === 'admin') ? 'active' : '';
    const nav = [
      ['#/', 'Services', 'home'],
      ['#/providers', 'Providers', 'providers'],
      ['#/rates', 'Rate card', 'rates'],
      ['#/requests', 'Requests', 'requests']
    ].map(([href, text, key]) => '<a href="' + href + '" class="' + (active === key ? 'active' : '') + '">' + text + '</a>').join('') +
      (u ? '<a href="' + home + '" class="' + roleActive + '">' + label + '</a>' : '');

    const right = (u
      ? '<a class="user-chip" href="' + home + '">' + avatar(u.name, '#0E5C4A') +
        '<span class="user-name">' + esc(u.name.split(' ')[0]) + '</span>' +
        '<span class="role-tag role-' + u.role + '">' + u.role + '</span></a>' +
        '<button class="btn btn-sm btn-ghost" id="logout-btn">Log out</button>'
      : '<a class="btn btn-sm btn-ghost" href="#/login">' + icon('lock') + ' Log in</a>') +
      '<a class="btn btn-sm" href="#/request">' + icon('plus') + ' Post a request</a>' +
      '<button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false">' + icon('menu') + '</button>';

    const drawer = '<a class="d-link" href="#/">Services</a>' +
      '<a class="d-link" href="#/providers">Providers</a>' +
      '<a class="d-link" href="#/requests">Requests</a>' +
      '<a class="d-link" href="#/rates">Rate card</a>' +
      '<a class="d-link" href="#/request">Post a request</a>' +
      '<a class="d-link" href="' + home + '">' + label + '</a>' +
      (u ? '<button class="d-link d-logout" id="logout-btn-2">Log out (' + esc(u.name) + ')</button>'
        : '<a class="d-link" href="#/login">Log in</a><a class="d-link" href="#/signup">Create account</a>');

    topbar.innerHTML = '<div class="container topbar-in">' +
      '<a class="brand" href="#/"><span class="brand-mark">' + icon('shieldCheck') + '</span><span class="brand-copy"><span class="brand-name">SevaSetu</span><span class="brand-tagline">Har kaam bharose ke saath</span></span><span class="brand-dot"></span></a>' +
      '<nav class="nav">' + nav + '</nav>' +
      '<div class="topbar-right">' + right + '</div>' +
    '</div><div id="drawer" class="drawer hide">' + drawer + '</div>';

    const btn = document.getElementById('menu-btn');
    const drawerEl = document.getElementById('drawer');
    btn.addEventListener('click', () => {
      const open = drawerEl.classList.toggle('hide') === false;
      btn.setAttribute('aria-expanded', String(open));
    });
    drawerEl.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawerEl.classList.add('hide')));
  }

  function renderFooter() {
    footer.innerHTML = '<div class="container">' +
      '<div class="footer-grid">' +
        '<div><a class="brand" href="#/"><span class="brand-mark">' + icon('shieldCheck') + '</span><span class="brand-copy"><span class="brand-name">SevaSetu</span><span class="brand-tagline">Har kaam bharose ke saath</span></span><span class="brand-dot"></span></a>' +
          '<p class="small muted mt-2" style="max-width:36ch">Verified local services in Surat. Check the rating and the badges, post the job once, pay after the work.</p>' +
          '<div class="demo-note"><b>Demo build.</b> The site starts empty. Every account, provider, request and booking is created by whoever uses it, and is saved in this browser only. No real payments or documents are involved.</div>' +
        '</div>' +
        '<div><h4>Services</h4>' + state.categories.slice(0, 5).map((c) => '<a href="#/providers?cat=' + c.id + '">' + esc(c.name) + '</a>').join('') + '</div>' +
        '<div><h4>Platform</h4><a href="#/providers">All providers</a><a href="#/rates">Rate card</a><a href="#/requests">Requests</a><a href="#/request">Post a request</a><a href="#/bookings">My bookings</a><a href="#/dashboard">Provider desk</a><a href="#/admin">Admin panel</a><a href="#/login">Log in</a><a href="#" id="reset-demo">Clear all data</a></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' SevaSetu - a demo build for local services and trust.</span><span>Surat, Gujarat</span></div>' +
    '</div>';
    const reset = document.getElementById('reset-demo');
    if (reset) reset.addEventListener('click', (e) => {
      e.preventDefault();
      state = JSON.parse(JSON.stringify(window.BHAROSA_SEED));
      save();
      render();
      toast('All data cleared. The site is back to a clean start.', { icon: 'refresh' });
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

    const action = e.target.closest('[data-book-action]');
    if (action) {
      const b = setBookingStatus(action.dataset.booking, action.dataset.bookAction);
      if (b) {
        render();
        const s = b.status;
        const msg = s === 'accepted' ? 'Booking ' + b.id + ' accepted. The admin panel now shows it as accepted.'
          : s === 'rejected' ? 'Booking ' + b.id + ' declined.'
          : s === 'completed' ? 'Booking ' + b.id + ' marked completed.'
          : 'Booking ' + b.id + ' cancelled.';
        toast(msg, { icon: (s === 'rejected' || s === 'cancelled') ? 'info' : 'checkCircle' });
      }
      return;
    }

    if (e.target.closest('#logout-btn') || e.target.closest('#logout-btn-2')) {
      logout();
      goTo('#/');
      toast('Logged out.', { icon: 'info' });
      return;
    }

    if (e.target.closest('#admin-refresh')) {
      syncFromStorage();
      render();
      toast('Showing what this browser has saved right now.', { icon: 'refresh' });
      return;
    }

    if (e.target.closest('#reset-demo-2')) {
      state = JSON.parse(JSON.stringify(window.BHAROSA_SEED));
      save();
      render();
      toast('All data cleared. The site is back to a clean start.', { icon: 'refresh' });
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

    if (form.id === 'login-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get('email') || '').trim();
      const pass = String(fd.get('password') || '');
      let ok = true;
      const mark = (name, cond) => {
        const field = form.querySelector('[data-field="' + name + '"]');
        if (field) field.classList.toggle('error', !cond);
        if (!cond) ok = false;
      };
      mark('email', emailOk(email));
      mark('password', pass.length > 0);
      if (!ok) return;
      const u = login(email, pass);
      if (!u) {
        authError(form, 'That email and password do not match an account.');
        return;
      }
      const picked = form.querySelector('input[name="role"]:checked');
      const wantRole = picked ? picked.value : 'customer';
      if (u.role !== 'admin' && u.role !== wantRole) {
        logout();
        authError(form, u.role === 'provider'
          ? 'That is a provider account. Choose Provider above, then log in again.'
          : 'That is a customer account. Choose Customer above, then log in again.');
        return;
      }
      toast('Logged in as ' + u.name + ' (' + u.role + ').', { icon: 'checkCircle' });
      goTo(form.dataset.next || roleHome(u));
      return;
    }

    if (form.id === 'signup-form') {
      e.preventDefault();
      const fd = new FormData(form);
      const role = fd.get('role') === 'provider' ? 'provider' : 'customer';
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      const password = String(fd.get('password') || '');
      let ok = true;
      const mark = (n, cond) => {
        const field = form.querySelector('[data-field="' + n + '"]');
        if (field) field.classList.toggle('error', !cond);
        if (!cond) ok = false;
      };
      mark('name', name.length >= 2);
      mark('phone', phone.replace(/[^0-9]/g, '').length >= 10);
      mark('email', emailOk(email));
      mark('password', password.length >= 6);
      if (!ok) {
        const first = form.querySelector('.field.error');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const res = register({ name, email, phone, password, role, category: fd.get('category'), area: fd.get('area') });
      if (res.error) {
        authError(form, res.error);
        return;
      }
      toast('Account created. You are logged in as ' + res.user.name + '.', { icon: 'checkCircle' });
      goTo(form.dataset.next || roleHome(res.user));
      return;
    }

    if (form.id === 'booking-form') {
      e.preventDefault();
      const p = provider(form.dataset.provider);
      if (!p) return;
      const fd = new FormData(form);
      const svc = p.services.find((s) => s.name === fd.get('service')) || p.services[0];
      const date = String(fd.get('date') || '');
      const slot = String(fd.get('slot') || '10:00');
      const address = String(fd.get('address') || '').trim();
      const notes = String(fd.get('notes') || '').trim();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const picked = date ? new Date(date + 'T00:00:00') : null;
      let ok = true;
      const mark = (n, cond) => {
        const field = form.querySelector('[data-field="' + n + '"]');
        if (field) field.classList.toggle('error', !cond);
        if (!cond) ok = false;
      };
      mark('date', !!picked && picked >= today);
      mark('address', address.length >= 8);
      if (!ok) {
        const first = form.querySelector('.field.error');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const b = createBooking({
        providerId: p.id, service: svc.name, amount: svc.price,
        when: new Date(date + 'T' + slot).toISOString(), address, notes
      });
      toast('Booking ' + b.id + ' sent to ' + p.name + '. Waiting for acceptance.', { icon: 'checkCircle' });
      goTo('#/bookings?booked=1');
    }
  });

  document.addEventListener('change', (e) => {
    const form = e.target.form;
    if (!form) return;
    if (form.id === 'signup-form' && e.target.name === 'role') {
      const extra = document.getElementById('provider-extra');
      if (extra) extra.classList.toggle('hide', e.target.value !== 'provider');
    }
    if (form.id === 'booking-form' && e.target.name === 'service') {
      const opt = e.target.options[e.target.selectedIndex];
      const priceEl = document.getElementById('booking-price');
      if (priceEl && opt && opt.dataset.price) priceEl.textContent = money(Number(opt.dataset.price));
    }
  });

  window.addEventListener('hashchange', render);
  /* Another tab saved something: pick it up and redraw. */
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === KEY) { if (syncFromStorage()) render(); }
  });
  /* Coming back to this tab or app after registering elsewhere in this browser. */
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && syncFromStorage()) render();
  });
  window.addEventListener('focus', () => {
    if (syncFromStorage()) render();
  });
  render();
})();
