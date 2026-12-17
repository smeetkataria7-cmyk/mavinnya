/* MAVINNYA — site behaviour. No dependencies. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const MV = window.MV || { products: [], wa: '' };
  const P = Object.fromEntries(MV.products.map(p => [p.id, p]));
  const B = MV.base || '';
  const origin = location.origin + B;
  const waLink = t => `https://wa.me/${MV.wa}?text=${encodeURIComponent(t)}`;
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast ---------- */
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 3200);
  }
  toastEl.addEventListener('click', e => { if (e.target.closest('[data-open]')) toastEl.classList.remove('on'); });

  /* ---------- drawers ---------- */
  const veil = $('[data-veil]');
  let lastFocus = null;
  function openDrawer(id) {
    const d = document.getElementById(id);
    if (!d) return;
    lastFocus = document.activeElement;
    $$('.drawer.open').forEach(x => close(x, false));
    veil.hidden = false;
    requestAnimationFrame(() => veil.classList.add('on'));
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    setTimeout(() => ($('[data-close]', d) || d).focus(), 50);
  }
  function close(d, restore = true) {
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    if (!$('.drawer.open') && !$('.filters.open')) {
      veil.classList.remove('on');
      setTimeout(() => { if (!veil.classList.contains('on')) veil.hidden = true; }, 350);
      document.body.classList.remove('lock');
    }
    if (restore && lastFocus) lastFocus.focus();
  }
  function closeAll() {
    $$('.drawer.open').forEach(d => close(d));
    closeFilters();
    closeSearch();
    closeLightbox();
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openDrawer(o.dataset.open); return; }
    if (e.target.closest('[data-close]')) { const d = e.target.closest('.drawer'); if (d) close(d); }
  });
  veil.addEventListener('click', closeAll);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  /* ---------- header shadow ---------- */
  const hdr = $('[data-hdr]');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- bag ---------- */
  let bag = store.get('mv-bag', []).filter(x => P[x.id]);
  const bagCount = $('[data-bag-count]');
  function line(p, extra) {
    return `<div class="line"><a href="${B}/pieces/${p.s}" tabindex="-1"><img src="${B}/img/sm/${p.id}.webp" alt=""></a><div><a href="${B}/pieces/${p.s}">${p.n}</a><small>${p.c} · Price on request</small>${extra}</div>`;
  }
  function renderBag() {
    const n = bag.reduce((a, x) => a + x.q, 0);
    bagCount.textContent = n;
    bagCount.hidden = n === 0;
    $('[data-bag-list]').innerHTML = bag.map((x, i) => line(P[x.id],
      `<div class="qty"><button data-q="-1" data-i="${i}" aria-label="One fewer">−</button><span>${x.q}</span><button data-q="1" data-i="${i}" aria-label="One more">+</button></div></div><button class="rm" data-rm="${i}">Remove</button></div>`)).join('');
    $('[data-bag-empty]').hidden = n > 0;
    $('[data-bag-foot]').hidden = n === 0;
    const msg = ['Hi Ritu, I’d like to order:', '', ...bag.map(x => `• ${P[x.id].n}${x.q > 1 ? ` × ${x.q}` : ''} (${origin}/pieces/${P[x.id].s})`), '', 'Could you confirm the price and delivery?'].join('\n');
    $('[data-bag-send]').href = waLink(msg);
    store.set('mv-bag', bag);
  }
  function addToBag(id, btn) {
    const f = bag.find(x => x.id === id);
    f ? f.q++ : bag.push({ id, q: 1 });
    renderBag();
    bagCount.classList.remove('pop'); void bagCount.offsetWidth; bagCount.classList.add('pop');
    toast(`<span>${P[id].n} added to your bag</span><button data-open="bag">View bag</button>`);
    if (btn && !btn.classList.contains('quick')) {
      const t = btn.innerHTML;
      btn.innerHTML = 'Added ✓';
      setTimeout(() => (btn.innerHTML = t), 1400);
    }
  }
  $('[data-bag-list]').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = bag[+q.dataset.i]; it.q += +q.dataset.q; if (it.q < 1) bag.splice(+q.dataset.i, 1); renderBag(); }
    if (rm) { bag.splice(+rm.dataset.rm, 1); renderBag(); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) { e.preventDefault(); addToBag(+a.dataset.add, a); }
  });
  renderBag();

  /* ---------- saved ---------- */
  let saved = store.get('mv-saved', []).filter(id => P[id]);
  const savedCount = $('[data-saved-count]');
  function renderSaved() {
    savedCount.textContent = saved.length;
    savedCount.hidden = !saved.length;
    $$('[data-save]').forEach(b => b.setAttribute('aria-pressed', saved.includes(+b.dataset.save)));
    $('[data-saved-list]').innerHTML = saved.map(id => line(P[id], `<button class="mv" data-add="${id}">Add to bag</button></div><button class="rm" data-unsave="${id}">Remove</button></div>`)).join('');
    $('[data-saved-empty]').hidden = saved.length > 0;
    store.set('mv-saved', saved);
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'), u = e.target.closest('[data-unsave]');
    if (s) {
      e.preventDefault();
      const id = +s.dataset.save;
      const on = saved.includes(id);
      saved = on ? saved.filter(x => x !== id) : [...saved, id];
      renderSaved();
      s.classList.remove('beat'); void s.offsetWidth; s.classList.add('beat');
      if (!on) toast(`<span>Saved ${P[id].n}</span><button data-open="saved">View saved</button>`);
    }
    if (u) { saved = saved.filter(x => x !== +u.dataset.unsave); renderSaved(); }
  });
  renderSaved();

  /* ---------- search ---------- */
  const sBox = $('[data-search]'), sIn = $('[data-search-input]'), sRes = $('[data-search-res]');
  function openSearch() { sBox.hidden = false; sIn.focus(); runSearch(); }
  function closeSearch() { if (sBox) sBox.hidden = true; }
  function runSearch() {
    const q = sIn.value.trim().toLowerCase();
    const hits = q ? MV.products.filter(p => (p.n + ' ' + p.k).toLowerCase().includes(q)) : MV.products.slice(0, 4);
    sRes.innerHTML = (q ? '' : '<p class="eyebrow">Popular pieces</p>') + hits.slice(0, 6).map(p => `<a href="${B}/pieces/${p.s}"><img src="${B}/img/sm/${p.id}.webp" alt=""><span><b>${p.n}</b><small>${p.c}</small></span></a>`).join('') +
      (q ? (hits.length ? `<a class="all" href="${B}/shop?q=${encodeURIComponent(q)}">See all results</a>` : `<p>Nothing found for “${q.replace(/</g, '&lt;')}”. Try “earrings”, “kundan” or “festive”.</p>`) : '');
  }
  $('[data-search-open]').addEventListener('click', () => (sBox.hidden ? openSearch() : closeSearch()));
  $('[data-search-close]').addEventListener('click', closeSearch);
  sIn.addEventListener('input', runSearch);
  document.addEventListener('click', e => { if (!sBox.hidden && !e.target.closest('[data-search], [data-search-open]')) closeSearch(); });

  /* ---------- reveal on scroll ---------- */
  const rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach((el, i) => {
      const sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('rv')) : [];
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 4) * 90}ms`;
      io.observe(el);
    });
  } else rv.forEach(el => el.classList.add('in'));

  /* ---------- product gallery, zoom + lightbox ---------- */
  const lb = $('[data-lightbox]');
  const zooms = $$('[data-zoom]');
  let lbI = 0;
  function closeLightbox() { if (lb && !lb.hidden) { lb.hidden = true; document.body.classList.remove('lock'); } }
  function showLightbox(i) {
    lbI = (i + zooms.length) % zooms.length;
    const z = zooms[lbI], li = $('img', lb);
    li.src = z.dataset.full;
    li.alt = $('img', z).alt;
    $('[data-lb-count]', lb).textContent = zooms.length > 1 ? `${lbI + 1} / ${zooms.length}` : '';
    $$('.lb-nav', lb).forEach(b => (b.hidden = zooms.length < 2));
    if (lb.hidden) { lb.hidden = false; document.body.classList.add('lock'); }
  }
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  zooms.forEach((z, i) => {
    const im = $('img', z);
    if (fine) {
      z.addEventListener('mouseenter', () => z.classList.add('on'));
      z.addEventListener('mouseleave', () => { z.classList.remove('on'); im.style.transformOrigin = ''; });
      z.addEventListener('mousemove', e => { const r = z.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; });
    }
    z.addEventListener('click', () => showLightbox(i));
  });
  if (lb) {
    lb.addEventListener('click', e => {
      const s = e.target.closest('[data-lb-step]');
      if (s) { showLightbox(lbI + +s.dataset.lbStep); return; }
      if (e.target === lb || e.target.closest('[data-lb-close]')) closeLightbox();
    });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'ArrowRight') showLightbox(lbI + 1);
      if (e.key === 'ArrowLeft') showLightbox(lbI - 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(d) > 50) showLightbox(lbI + (d < 0 ? 1 : -1));
    });
  }
  const track = $('[data-gal-track]');
  if (track) {
    const thumbs = $$('[data-gal-go]'), count = $('[data-gal-count]');
    const n = track.children.length;
    let cur = 0;
    const mark = i => {
      cur = i;
      thumbs.forEach((t, k) => t.toggleAttribute('aria-current', k === i));
      if (count) count.textContent = `${i + 1} / ${n}`;
    };
    track.addEventListener('scroll', () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== cur) mark(i);
    }, { passive: true });
    thumbs.forEach((t, i) => t.addEventListener('click', () => {
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      mark(i);
    }));
  }

  /* ---------- sticky buy bar (mobile product page) ---------- */
  const sticky = $('[data-sticky]'), mainBtn = $('.pdp-btns [data-add]');
  if (sticky && mainBtn) {
    const check = () => sticky.classList.toggle('on', mainBtn.getBoundingClientRect().bottom < 70);
    addEventListener('scroll', check, { passive: true });
    check();
  }

  /* ---------- shop filters ---------- */
  const filters = $('#filters');
  function openFilters() { filters.classList.add('open'); veil.hidden = false; requestAnimationFrame(() => veil.classList.add('on')); document.body.classList.add('lock'); }
  function closeFilters() {
    if (!filters || !filters.classList.contains('open')) return;
    filters.classList.remove('open');
    if (!$('.drawer.open')) { veil.classList.remove('on'); setTimeout(() => (veil.hidden = true), 350); document.body.classList.remove('lock'); }
  }
  const grid = $('[data-grid]');
  if (!grid) return;
  const keys = ['type', 'occasion', 'range', 'material', 'finish'];
  const qs = new URLSearchParams(location.search);
  const state = { q: (qs.get('q') || '').trim() };
  keys.forEach(k => (state[k] = qs.getAll(k).flatMap(v => v.split(',')).filter(Boolean)));
  const cards = $$('.card', grid), original = cards.slice();
  const chips = $$('.chip[data-k]');
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

  function draw() {
    let n = 0;
    cards.forEach(c => {
      const ok = keys.every(k => !state[k].length || state[k].some(v => (c.dataset[k] || '').split('|').includes(v))) &&
        (!state.q || c.dataset.keys.includes(state.q.toLowerCase()));
      c.hidden = !ok;
      if (ok) { n++; c.classList.add('in'); }
    });
    chips.forEach(b => b.setAttribute('aria-pressed', state[b.dataset.k].includes(b.dataset.v)));
    const active = keys.flatMap(k => state[k].map(v => [k, v]));
    if (state.q) active.unshift(['q', state.q]);
    $('[data-active]').innerHTML = active.map(([k, v]) => `<button data-rm-k="${k}" data-rm-v="${v.replace(/"/g, '&quot;')}">${k === 'q' ? `“${v.replace(/</g, '&lt;')}”` : v}${X}</button>`).join('');
    $('[data-count]').textContent = `${n} ${n === 1 ? 'piece' : 'pieces'}`;
    $('[data-none]').hidden = n > 0;
    $$('[data-clear]').forEach(b => (b.hidden = !active.length && b.closest('.toolbar') !== null));
    const fn = $('[data-filter-n]');
    if (fn) { fn.textContent = active.length; fn.hidden = !active.length; }
    const t = state.q ? `Results for “${state.q}”` : [...state.type, ...state.occasion].join(' · ') || 'All jewellery';
    $('[data-shop-title]').textContent = t;
    const u = new URLSearchParams();
    if (state.q) u.set('q', state.q);
    keys.forEach(k => state[k].length && u.set(k, state[k].join(',')));
    history.replaceState(null, '', location.pathname + (u.toString() ? `?${u}` : ''));
  }
  chips.forEach(b => b.addEventListener('click', () => {
    const a = state[b.dataset.k], v = b.dataset.v, i = a.indexOf(v);
    i > -1 ? a.splice(i, 1) : a.push(v);
    draw();
  }));
  $('[data-active]').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { rmK: k, rmV: v } = b.dataset;
    if (k === 'q') state.q = ''; else state[k] = state[k].filter(x => x !== v);
    draw();
  });
  $$('[data-clear]').forEach(b => b.addEventListener('click', () => { keys.forEach(k => (state[k] = [])); state.q = ''; draw(); }));
  $('[data-sort]').addEventListener('change', e => {
    const v = e.target.value;
    const order = v === 'az' ? original.slice().sort((a, b) => a.dataset.name.localeCompare(b.dataset.name))
      : v === 'new' ? original.slice().reverse() : original;
    order.forEach(c => grid.appendChild(c));
  });
  $$('[data-filters-open]').forEach(b => b.addEventListener('click', openFilters));
  $$('[data-filters-close]').forEach(b => b.addEventListener('click', closeFilters));
  draw();
})();
