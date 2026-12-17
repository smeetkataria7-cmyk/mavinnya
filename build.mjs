// Builds the static site into dist/. Run: node build.mjs
import { mkdirSync, rmSync, writeFileSync, cpSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, products, badges, edit, categories, occasions, journal, faqs } from './src/data.mjs';

const root = dirname(fileURLToPath(import.meta.url));
// BASE is the folder the site lives under, e.g. '/mavinnya' on GitHub Pages. Empty for local preview.
const BASE = (process.env.BASE || '').replace(/\/$/, '');
if (process.env.SITE_URL) site.url = process.env.SITE_URL.replace(/\/$/, '');
const out = join(root, 'dist');
const v = Date.now().toString(36); // cache-busting for css/js

/* ---------- helpers ---------- */
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = Object.fromEntries(products.map(p => [p.id, p]));
const url = p => `/pieces/${p.slug}`;
const cat = p => p.type[0] === 'Necklaces' ? 'Necklace set' : p.type[0] === 'Kadas & bangles' ? 'Kada' : p.type[0];
const wa = text => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
const dims = { 4: [1193, 895], 10: [1221, 1280] };

// Extra photos are found automatically: put them in public/img (and a ~640px copy in public/img/sm)
// named <id>-<anything>.webp, e.g. 7-2.webp, 7-on-body.webp. They show in the order of their names,
// after the main photo. <id>-closeup.webp (cut from the main photo) always goes last.
const imgFiles = readdirSync(join(root, 'public', 'img'));
const label = s => s === 'closeup' ? 'Close-up' : /^\d+$/.test(s) ? '' : s.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
function shots(p) {
  const extra = imgFiles.map(f => f.match(new RegExp(`^${p.id}-(.+)\\.webp$`))).filter(Boolean)
    .map(m => ({ key: `${p.id}-${m[1]}`, tag: label(m[1]), last: m[1] === 'closeup' }))
    .sort((a, b) => a.last - b.last || a.key.localeCompare(b.key, undefined, { numeric: true }));
  return [{ key: String(p.id), tag: '' }, ...extra];
}

function img(id, { alt = '', sizes = '(min-width: 900px) 25vw, 50vw', eager = false, cls = '' } = {}) {
  const [w, h] = dims[id] || [960, 1280];
  return `<img src="/img/sm/${id}.webp" srcset="/img/sm/${id}.webp 640w, /img/${id}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${cls ? ` class="${cls}"` : ''}>`;
}

const I = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" class="dot"/></svg>',
};

/* ---------- shared pieces ---------- */
const nav = [
  ['Shop', '/shop'], ["Ritu's Edit", '/edit'], ['Occasions', '/occasions'], ['Journal', '/journal'], ['Our Story', '/story'],
];

function header(path) {
  const link = ([t, h]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ''}>${t}</a>`;
  return `
<a class="skip" href="#main">Skip to content</a>
<div class="announce"><p><span>Handpicked by Ritu</span><i aria-hidden="true">◆</i><span>Free styling help on WhatsApp</span><i aria-hidden="true">◆</i><span>${esc(site.delivery)}</span></p></div>
<header class="hdr" data-hdr>
  <div class="hdr-in">
    <div class="hdr-l">
      <button class="ib only-m" data-open="menu" aria-label="Open menu">${I.menu}</button>
      <nav class="mainnav" aria-label="Main">${nav.slice(0, 4).map(link).join('')}</nav>
    </div>
    <a class="logo" href="/" aria-label="MAVINNYA home"><img src="/img/mark.png" alt="" width="294" height="253" class="logo-mark"><img src="/img/wordmark.png" alt="MAVINNYA" width="1046" height="132" class="logo-word"></a>
    <div class="hdr-r">
      <nav class="mainnav" aria-label="About">${link(nav[4])}<a href="/help"${path === '/help' ? ' aria-current="page"' : ''}>Help</a></nav>
      <button class="ib" data-search-open aria-label="Search">${I.search}</button>
      <button class="ib" data-open="saved" aria-label="Saved pieces">${I.heart}<b class="count" data-saved-count hidden>0</b></button>
      <button class="ib" data-open="bag" aria-label="Your bag">${I.bag}<b class="count" data-bag-count hidden>0</b></button>
    </div>
  </div>
  <div class="search" data-search hidden>
    <form class="search-in" action="/shop" role="search">
      ${I.search}
      <input name="q" type="search" placeholder="Search earrings, kundan, festive…" autocomplete="off" aria-label="Search pieces" data-search-input>
      <button type="button" class="ib" data-search-close aria-label="Close search">${I.close}</button>
    </form>
    <div class="search-res" data-search-res></div>
  </div>
</header>`;
}

function drawers() {
  return `
<div class="veil" data-veil hidden></div>
<aside class="drawer left" id="menu" aria-label="Menu" aria-hidden="true">
  <div class="dr-h"><img src="/img/wordmark.png" alt="MAVINNYA" class="dr-logo"><button class="ib" data-close aria-label="Close">${I.close}</button></div>
  <nav class="dr-nav">
    ${nav.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}<a href="/help">Help</a>
  </nav>
  <p class="dr-label">Shop by category</p>
  <div class="dr-chips">${categories.map(c => `<a href="/shop?type=${encodeURIComponent(c.type)}">${c.name}</a>`).join('')}</div>
  <p class="dr-label">Shop by occasion</p>
  <div class="dr-chips">${occasions.map(o => `<a href="/shop?occasion=${encodeURIComponent(o.name)}">${o.name}</a>`).join('')}</div>
  <a class="btn wa block" href="${wa('Hi Ritu, I have a question about a piece.')}" target="_blank" rel="noopener">${I.wa}Ask Ritu on WhatsApp</a>
</aside>
<aside class="drawer" id="bag" aria-label="Your bag" aria-hidden="true">
  <div class="dr-h"><h2>Your bag</h2><button class="ib" data-close aria-label="Close">${I.close}</button></div>
  <div class="dr-body" data-bag-list></div>
  <div class="dr-empty" data-bag-empty>
    <p class="serif">Your bag is empty.</p>
    <p>Pieces you add will wait here.</p>
    <a class="btn" href="/shop">Browse the collection</a>
  </div>
  <div class="dr-f" data-bag-foot hidden>
    <p class="dr-note">No payment here. Ritu confirms the price, delivery and payment with you on WhatsApp.</p>
    <a class="btn wa block" data-bag-send href="#" target="_blank" rel="noopener">${I.wa}Send order on WhatsApp</a>
  </div>
</aside>
<aside class="drawer" id="saved" aria-label="Saved pieces" aria-hidden="true">
  <div class="dr-h"><h2>Saved</h2><button class="ib" data-close aria-label="Close">${I.close}</button></div>
  <div class="dr-body" data-saved-list></div>
  <div class="dr-empty" data-saved-empty>
    <p class="serif">Nothing saved yet.</p>
    <p>Tap the heart on any piece to keep it here.</p>
    <a class="btn" href="/shop">Browse the collection</a>
  </div>
</aside>
<div class="toast" data-toast role="status" aria-live="polite"></div>
<div class="lightbox" data-lightbox hidden><button class="ib" data-lb-close aria-label="Close">${I.close}</button><button class="ib lb-nav prev" data-lb-step="-1" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><img alt=""><button class="ib lb-nav next" data-lb-step="1" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><span class="lb-count" data-lb-count></span></div>`;
}

function newsletter() {
  return `
<section class="news">
  <div class="news-in rv">
    <img src="/img/mark.png" alt="" class="news-mark" width="294" height="253">
    <p class="eyebrow light">The first look</p>
    <h2>See new pieces before anyone else.</h2>
    <p>Ritu shares new arrivals on WhatsApp first. Send one message to join the list.</p>
    <div class="btns center"><a class="btn gold" href="${wa('Hi Ritu, please add me to your new arrivals list.')}" target="_blank" rel="noopener">${I.wa}Join on WhatsApp</a></div>
  </div>
</section>`;
}

function footer() {
  const ig = site.instagram ? `<a href="${esc(site.instagram)}" target="_blank" rel="noopener" class="soc">${I.ig}Instagram</a>` : '';
  return `
<footer class="ftr">
  <div class="ftr-in">
    <div class="ftr-brand">
      <img src="/img/wordmark-light.png" alt="MAVINNYA" width="1046" height="132" class="ftr-logo">
      <p>Statement jewellery, chosen one piece at a time by Ritu.</p>
      <div class="ftr-soc"><a href="${wa('Hi Ritu!')}" target="_blank" rel="noopener" class="soc">${I.wa}WhatsApp</a>${ig}</div>
    </div>
    <div><h3>Shop</h3><a href="/shop">All jewellery</a>${categories.map(c => `<a href="/shop?type=${encodeURIComponent(c.type)}">${c.name}</a>`).join('')}<a href="/edit">Ritu's Edit</a></div>
    <div><h3>Occasions</h3>${occasions.map(o => `<a href="/shop?occasion=${encodeURIComponent(o.name)}">${o.name}</a>`).join('')}</div>
    <div><h3>MAVINNYA</h3><a href="/story">Our story</a><a href="/journal">Styling journal</a><a href="/help">Help &amp; FAQs</a><a href="/help#delivery">Delivery &amp; exchange</a><a href="/journal#care">Jewellery care</a></div>
  </div>
  <div class="ftr-base"><p>© ${new Date().getFullYear()} MAVINNYA. All rights reserved.</p><p>Prices on request · Orders confirmed on WhatsApp</p></div>
</footer>`;
}

function layout({ title, desc = site.tagline, path, body, ogImg = 7 }) {
  const full = title ? `${title} · MAVINNYA` : 'MAVINNYA · Statement jewellery, handpicked by Ritu';
  const catalog = products.map(p => ({ id: p.id, n: p.name, s: p.slug, c: cat(p), k: [...p.type, ...p.occasion, p.material, p.finish].join(' ') }));
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#4b0576">
<link rel="canonical" href="${site.url}${path === '/' ? '' : path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MAVINNYA">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${site.url}/img/${ogImg}.webp">
<link rel="icon" href="/img/mark.png">
<link rel="apple-touch-icon" href="/img/mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500&display=swap">
<link rel="stylesheet" href="/style.css?v=${v}">
<script>window.MV=${JSON.stringify({ base: BASE, wa: site.whatsapp, products: catalog })}</script>
<script src="/app.js?v=${v}" defer></script>
</head>
<body>
${header(path)}
<main id="main">
${body}
</main>
${newsletter()}
${footer()}
${drawers()}
</body>
</html>`;
}

function card(p, { badge = true, sizes } = {}) {
  const b = badge && badges[p.id];
  return `<article class="card rv" data-name="${esc(p.name)}" data-type="${esc(p.type.join('|'))}" data-occasion="${esc(p.occasion.join('|'))}" data-range="${esc(p.range)}" data-material="${esc(p.material)}" data-finish="${esc(p.finish)}" data-keys="${esc([p.name, ...p.type, ...p.occasion, p.material, p.finish].join(' ').toLowerCase())}">
  <div class="card-media">
    <a href="${url(p)}" class="arch" tabindex="-1" aria-hidden="true">${img(p.id, { alt: '', sizes })}${shots(p)[1] ? img(shots(p)[1].key, { alt: '', sizes, cls: 'alt' }) : ''}</a>
    ${b ? `<span class="badge">${esc(b)}</span>` : ''}
    <button class="save" data-save="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="false">${I.heart}</button>
    <button class="quick" data-add="${p.id}">${I.plus}Add to bag</button>
  </div>
  <div class="card-txt">
    <h3><a href="${url(p)}">${esc(p.name)}</a></h3>
    <p>${esc(cat(p))} · ${esc(p.material)}</p>
    <p class="price">Price on request</p>
  </div>
</article>`;
}

const head = (eyebrow, title, link) => `<div class="sec-h rv"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${link ? `<a class="tlink" href="${link[1]}">${link[0]}${I.arrow}</a>` : ''}</div>`;

const steps = `
<ol class="steps">
  <li class="rv"><span>i</span><h3>Choose your pieces</h3><p>Browse the collection and add what you love to your bag. No account needed.</p></li>
  <li class="rv"><span>ii</span><h3>Send them to Ritu</h3><p>One tap sends your bag to Ritu on WhatsApp. Ask anything: size, styling, more photos.</p></li>
  <li class="rv"><span>iii</span><h3>Confirm and receive</h3><p>Ritu confirms the price, delivery and payment with you personally, then your pieces are on their way.</p></li>
</ol>`;

/* ---------- pages ---------- */
const pages = {};

pages['index'] = layout({
  path: '/',
  desc: 'Statement necklace sets, earrings and kadas, each one handpicked by Ritu. Ask for styling help and order on WhatsApp.',
  body: `
<section class="hero">
  <div class="hero-in">
    <div class="hero-txt">
      <p class="eyebrow light">The new collection</p>
      <h1>Jewellery, chosen <em>one piece</em> at a time.</h1>
      <p class="lede">Statement sets, chandbalis and kadas, each one picked by Ritu for its craft, its colour and the way it feels to wear.</p>
      <div class="btns">
        <a class="btn gold" href="/shop">Shop the collection</a>
        <a class="btn ghost-l" href="${wa('Hi Ritu, could you help me choose a piece?')}" target="_blank" rel="noopener">${I.wa}Ask Ritu</a>
      </div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <a href="${url(byId[7])}" class="arch a1">${img(7, { eager: true, sizes: '(min-width: 900px) 30vw, 60vw' })}</a>
      <a href="${url(byId[6])}" class="arch a2">${img(6, { sizes: '(min-width: 900px) 16vw, 32vw' })}</a>
      <a href="${url(byId[8])}" class="arch a3">${img(8, { sizes: '(min-width: 900px) 16vw, 32vw' })}</a>
      <span class="ring r1"></span><span class="ring r2"></span>
    </div>
  </div>
  <a class="hero-tag" href="${url(byId[7])}"><span>Featured</span>Turquoise Fan Set${I.arrow}</a>
</section>

<div class="marquee" aria-label="Collection highlights"><div class="mq">${Array(2).fill(['Kundan', 'Polki', 'Chandbalis', 'Statement sets', 'Kadas', 'Festive', 'Wedding guest', 'Handpicked by Ritu'].map(t => `<span>${t}</span><i>◆</i>`).join('')).join('')}</div></div>

<section class="sec">
  ${head('Shop by category', 'Find your piece')}
  <div class="cats">
    ${categories.map(c => {
      const n = products.filter(p => p.type.includes(c.type)).length;
      return `<a class="cat rv" href="/shop?type=${encodeURIComponent(c.type)}"><div class="arch">${img(c.img, { alt: '', sizes: '(min-width: 900px) 30vw, 80vw' })}</div><h3>${c.name}</h3><p>${n} ${n === 1 ? 'piece' : 'pieces'}${I.arrow}</p></a>`;
    }).join('')}
  </div>
</section>

<section class="sec tint">
  ${head("Ritu's Edit", 'This month’s picks', ['See the full edit', '/edit'])}
  <div class="grid4">${[10, 3, 8, 4].map(id => card(byId[id])).join('')}</div>
</section>

<section class="feature">
  <div class="feature-img rv"><div class="arch">${img(5, { alt: 'Jewel Garden Set on a display bust', sizes: '(min-width: 900px) 40vw, 90vw' })}</div></div>
  <div class="feature-txt rv">
    <p class="eyebrow light">Piece of the month</p>
    <h2>Jewel Garden Set</h2>
    <p class="lede">${esc(byId[5].blurb)}</p>
    <blockquote>${esc(byId[5].why)}</blockquote>
    <dl class="specs light"><div><dt>Includes</dt><dd>${byId[5].includes}</dd></div><div><dt>Material</dt><dd>${byId[5].material}</dd></div><div><dt>Wear it for</dt><dd>${byId[5].occasion.join(', ')}</dd></div></dl>
    <div class="btns"><a class="btn gold" href="${url(byId[5])}">View the piece</a><button class="btn ghost-l" data-add="5">${I.plus}Add to bag</button></div>
  </div>
</section>

<section class="sec">
  ${head('Shop by occasion', 'Dressed for the day', ['All occasions', '/occasions'])}
  <div class="occ">
    ${occasions.map(o => `<a class="occ-t rv" href="/shop?occasion=${encodeURIComponent(o.name)}">${img(o.img, { alt: '', sizes: '(min-width: 900px) 33vw, 70vw' })}<div><h3>${o.name}</h3><p>${o.line}</p></div></a>`).join('')}
  </div>
</section>

<section class="sec tint">
  ${head('How ordering works', 'A real person, not a checkout')}
  ${steps}
</section>

<section class="ritu">
  <div class="ritu-art rv"><img src="/img/mark.png" alt="" width="294" height="253"><p>Chosen,<br>not collected.</p></div>
  <div class="ritu-txt rv">
    <p class="eyebrow">Meet Ritu</p>
    <h2>Every piece here has passed through one pair of hands.</h2>
    <p>MAVINNYA isn’t an endless catalogue. It’s a short, considered collection that Ritu builds one piece at a time, looking for craft that holds up close, colour that photographs beautifully, and jewellery that feels as good at the end of the night as it did at the start.</p>
    <p>And when you aren’t sure, she’s a message away.</p>
    <div class="btns"><a class="btn" href="/story">Read our story</a><a class="btn ghost" href="${wa('Hi Ritu!')}" target="_blank" rel="noopener">${I.wa}Say hello</a></div>
  </div>
</section>

<section class="sec">
  ${head('Styling journal', 'Notes on wearing it well', ['Read the journal', '/journal'])}
  <div class="jgrid">
    ${journal.slice(0, 3).map(j => `<a class="jcard rv" href="/journal#${j.slug}"><div class="jimg">${img(j.img, { alt: '', sizes: '(min-width: 900px) 33vw, 90vw' })}</div><p class="eyebrow">${j.kicker}</p><h3>${j.title}</h3><p>${j.intro}</p></a>`).join('')}
  </div>
</section>`,
});

/* shop */
const facet = (k, label, values) => `
<fieldset class="facet"><legend>${label}</legend><div class="chips">
  ${values.map(([val, n]) => `<button type="button" class="chip" data-k="${k}" data-v="${esc(val)}" aria-pressed="false">${esc(val)}<small>${n}</small></button>`).join('')}
</div></fieldset>`;
const counts = (fn, order) => {
  const m = new Map();
  products.forEach(p => [].concat(fn(p)).forEach(x => m.set(x, (m.get(x) || 0) + 1)));
  return (order || [...m.keys()]).filter(x => m.has(x)).map(x => [x, m.get(x)]);
};

pages['shop'] = layout({
  title: 'Shop all jewellery', path: '/shop',
  desc: 'Necklace sets, earrings and kadas, handpicked by Ritu. Filter by occasion, material and budget.',
  body: `
<section class="page-h">
  <p class="eyebrow">The collection</p>
  <h1 data-shop-title>All jewellery</h1>
  <p class="lede">Every piece handpicked by Ritu. Prices on request, confirmed with you on WhatsApp.</p>
</section>
<div class="shop">
  <aside class="filters" id="filters" aria-label="Filters">
    <div class="dr-h only-m"><h2>Filter</h2><button class="ib" data-filters-close aria-label="Close filters">${I.close}</button></div>
    ${facet('type', 'Category', counts(p => p.type, ['Necklaces', 'Earrings', 'Kadas & bangles', 'Curated sets']))}
    ${facet('occasion', 'Occasion', counts(p => p.occasion, occasions.map(o => o.name)))}
    ${facet('range', 'Budget', counts(p => p.range, ['Under ₹25k', '₹25k–35k', 'Above ₹35k']))}
    ${facet('material', 'Material', counts(p => p.material, ['Kundan', 'Polki', 'Pearl', 'Stone']))}
    ${facet('finish', 'Finish', counts(p => p.finish, ['Gold-tone', 'Silver-tone', 'Antique']))}
    <div class="filters-f only-m"><button class="btn block" data-filters-close>Show pieces</button></div>
  </aside>
  <div class="shop-main">
    <div class="toolbar">
      <button class="btn small ghost only-m" data-filters-open>Filter<b data-filter-n hidden></b></button>
      <p data-count>${products.length} pieces</p>
      <button class="tlink" data-clear hidden>Clear all</button>
      <label class="sort"><span>Sort</span><select data-sort><option value="">Ritu’s order</option><option value="az">Name, A to Z</option><option value="new">Newest first</option></select></label>
    </div>
    <div class="active" data-active></div>
    <div class="grid3" data-grid>${products.map(p => card(p, { sizes: '(min-width: 1100px) 26vw, (min-width: 700px) 33vw, 50vw' })).join('')}</div>
    <div class="none" data-none hidden>
      <p class="serif">Nothing matches those filters yet.</p>
      <p>Try removing one, or ask Ritu. She may have something that isn’t online yet.</p>
      <div class="btns center"><button class="btn" data-clear>Clear filters</button><a class="btn ghost" href="${wa('Hi Ritu, I’m looking for something specific.')}" target="_blank" rel="noopener">${I.wa}Ask Ritu</a></div>
    </div>
  </div>
</div>`,
});

/* product pages */
for (const p of products) {
  const related = products.filter(x => x.id !== p.id).map(x => [x, x.occasion.filter(o => p.occasion.includes(o)).length + (x.type[0] !== p.type[0] ? 0.5 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([x]) => x);
  const ask = wa(`Hi Ritu, I’m interested in the ${p.name}. ${site.url}${url(p)}`);
  pages[`pieces/${p.slug}`] = layout({
    title: p.name, path: url(p), ogImg: p.id,
    desc: `${p.blurb} Handpicked by Ritu. Price on request.`,
    body: `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/shop">Shop</a><span>/</span><a href="/shop?type=${encodeURIComponent(p.type[0])}">${esc(p.type[0])}</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
<section class="pdp">
  <div class="pdp-media">
    <div class="gal" data-gal>
      <div class="gal-track" data-gal-track>${shots(p).map((s, i) => `<div class="gal-slide zoom" data-zoom data-full="/img/${s.key}.webp">${img(s.key, { alt: s.tag ? `${p.name}, ${s.tag.toLowerCase()}` : p.name, eager: i === 0, sizes: '(min-width: 900px) 50vw, 100vw' })}${s.tag ? `<span class="gal-tag">${esc(s.tag)}</span>` : ''}</div>`).join('')}</div>
      <span class="zoom-hint">Hover to zoom · tap to enlarge</span>
      ${shots(p).length > 1 ? `<span class="gal-count" data-gal-count>1 / ${shots(p).length}</span>` : ''}
    </div>
    ${shots(p).length > 1 ? `<div class="gal-thumbs">${shots(p).map((s, i) => `<button data-gal-go="${i}" aria-label="Photo ${i + 1}${s.tag ? `: ${s.tag.toLowerCase()}` : ''}"${i === 0 ? ' aria-current="true"' : ''}><img src="/img/sm/${s.key}.webp" alt="" loading="lazy" width="96" height="128"></button>`).join('')}</div>` : ''}
  </div>
  <div class="pdp-txt">
    <p class="eyebrow">${esc(p.tier)} · ${esc(cat(p))}</p>
    <h1>${esc(p.name)}</h1>
    <p class="pdp-price">Price on request <span>Ritu confirms on WhatsApp</span></p>
    <p class="lede">${esc(p.blurb)}</p>
    <div class="pdp-btns">
      <button class="btn block" data-add="${p.id}">${I.plus}Add to bag</button>
      <button class="btn ghost sq" data-save="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="false">${I.heart}</button>
    </div>
    <a class="btn wa block" href="${ask}" target="_blank" rel="noopener">${I.wa}Ask Ritu about this piece</a>
    <ul class="perks"><li>${esc(site.delivery)}</li><li>${esc(site.exchange)}</li><li>Styling help, free</li></ul>
    <div class="why"><p class="eyebrow">Why it’s in the edit</p><p class="serif">${esc(p.why)}</p></div>
    <dl class="specs">
      <div><dt>Includes</dt><dd>${esc(p.includes)}</dd></div>
      <div><dt>Material</dt><dd>${esc(p.material)}</dd></div>
      <div><dt>Finish</dt><dd>${esc(p.finish)}</dd></div>
      <div><dt>Wear it for</dt><dd>${p.occasion.map(o => `<a href="/shop?occasion=${encodeURIComponent(o)}">${esc(o)}</a>`).join(', ')}</dd></div>
    </dl>
    <details class="acc"><summary>Delivery &amp; exchange</summary><p>${esc(site.delivery)}. ${esc(site.exchange)}. Ritu confirms delivery to your pin code, the price and how to pay before anything is sent.</p></details>
    <details class="acc"><summary>Caring for this piece</summary><p>Put it on last and take it off first. Keep it away from water, perfume and lotions, wipe it with a soft dry cloth after wearing, and store it in its own pouch. <a href="/journal#care">More care tips</a></p></details>
  </div>
</section>
<section class="sec">
  ${head('Complete the look', 'Wear it with')}
  <div class="grid4">${related.map(x => card(x, { badge: false })).join('')}</div>
</section>
<div class="sticky-buy" data-sticky><div><b>${esc(p.name)}</b><span>Price on request</span></div><button class="btn small" data-add="${p.id}">Add to bag</button></div>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: `${site.url}/img/${p.id}.webp`, description: p.blurb, brand: { '@type': 'Brand', name: 'MAVINNYA' }, material: p.material, category: p.type[0] })}</script>`,
  });
}

/* edit */
pages['edit'] = layout({
  title: "Ritu's Edit", path: '/edit',
  desc: 'A short selection of pieces, each with a note on why it made the cut.',
  body: `
<section class="page-h big">
  <img src="/img/mark.png" alt="" width="294" height="253" class="page-mark">
  <p class="eyebrow">Ritu’s Edit</p>
  <h1>Nine pieces, and why each one made the cut.</h1>
  <p class="lede">Not everything makes it in. These are the pieces Ritu would wear herself, with a note on how to wear them.</p>
</section>
${edit.map((g, i) => `
<section class="sec${i % 2 ? ' tint' : ''}">
  ${head(`0${i + 1}`, g.title)}
  <p class="sec-note rv">${g.note}</p>
  <div class="edit-grid">${g.ids.map(id => {
    const p = byId[id];
    return `<article class="edit-c rv">${card(p, { badge: false, sizes: '(min-width: 900px) 30vw, 90vw' })}<blockquote>${esc(p.why)}</blockquote></article>`;
  }).join('')}</div>
</section>`).join('')}`,
});

/* occasions */
pages['occasions'] = layout({
  title: 'Shop by occasion', path: '/occasions',
  desc: 'Jewellery for festive days, weddings, evenings, work and everyday, handpicked by Ritu.',
  body: `
<section class="page-h">
  <p class="eyebrow">Shop by occasion</p>
  <h1>What are you dressing for?</h1>
  <p class="lede">Start with the day, and we’ll show you the pieces Ritu would reach for.</p>
</section>
<section class="sec pt0">
  <div class="occ big">
    ${occasions.map(o => {
      const n = products.filter(p => p.occasion.includes(o.name)).length;
      return `<a class="occ-t rv" href="/shop?occasion=${encodeURIComponent(o.name)}">${img(o.img, { alt: '', sizes: '(min-width: 900px) 33vw, 90vw' })}<div><h3>${o.name}</h3><p>${o.line}</p><span class="tlink light">${n} ${n === 1 ? 'piece' : 'pieces'}${I.arrow}</span></div></a>`;
    }).join('')}
  </div>
</section>
<section class="cta-band">
  <div class="rv"><h2>Something specific in mind?</h2><p>Send Ritu a photo of your outfit and she’ll suggest what goes with it.</p><a class="btn gold" href="${wa('Hi Ritu, could you suggest jewellery for this outfit?')}" target="_blank" rel="noopener">${I.wa}Send Ritu your outfit</a></div>
</section>`,
});

/* journal */
pages['journal'] = layout({
  title: 'Styling journal', path: '/journal',
  desc: 'How to wear statement jewellery: wedding guest guides, gifting, styling one piece three ways, and care.',
  body: `
<section class="page-h">
  <p class="eyebrow">Styling journal</p>
  <h1>Notes on wearing it well.</h1>
  <p class="lede">Short, practical guides from the MAVINNYA collection.</p>
  <nav class="jnav">${journal.map(j => `<a href="#${j.slug}">${j.title}</a>`).join('')}</nav>
</section>
${journal.map((j, i) => `
<article class="story${i % 2 ? ' flip' : ''}" id="${j.slug}">
  <div class="story-img rv"><div class="arch">${img(j.img, { alt: '', sizes: '(min-width: 900px) 40vw, 90vw' })}</div></div>
  <div class="story-txt rv">
    <p class="eyebrow">${j.kicker}</p>
    <h2>${j.title}</h2>
    <p class="lede">${j.intro}</p>
    <ol class="tips">${j.body.map(([h, t]) => `<li><h3>${h}</h3><p>${t}</p></li>`).join('')}</ol>
    <div class="minis"><p class="eyebrow">Pieces in this story</p><div>${j.pieces.map(id => `<a href="${url(byId[id])}">${img(id, { alt: '', sizes: '80px' })}<span>${byId[id].name}</span></a>`).join('')}</div></div>
  </div>
</article>`).join('')}`,
});

/* story */
pages['story'] = layout({
  title: 'Our story', path: '/story',
  desc: 'MAVINNYA is a short, considered collection of statement jewellery, chosen one piece at a time by Ritu.',
  body: `
<section class="story-hero">
  <div class="rv">
    <img src="/img/mark.png" alt="" width="294" height="253">
    <p class="eyebrow light">Our story</p>
    <h1>Chosen, not collected.</h1>
    <p class="lede">MAVINNYA began with a simple idea: that buying jewellery should feel like asking a friend with very good taste.</p>
  </div>
</section>
<section class="ritu">
  <div class="ritu-art photo rv"><div class="arch">${img(2, { alt: '', sizes: '(min-width: 900px) 40vw, 90vw' })}</div></div>
  <div class="ritu-txt rv">
    <p class="eyebrow">Meet Ritu</p>
    <h2>The eye behind every piece.</h2>
    <p>Ritu chooses every piece on MAVINNYA herself, one at a time. She looks for craft that holds up close, stones with real colour, and jewellery that’s comfortable enough to wear through a long celebration.</p>
    <p>She’s also the person you talk to when you order. Ask her what goes with your outfit, for another photo, or for an honest opinion. You’ll get one.</p>
  </div>
</section>
<section class="sec tint">
  ${head('Our promise', 'What you can count on')}
  <div class="promises">
    <div class="rv"><span>◆</span><h3>Chosen, not collected</h3><p>A short collection, picked piece by piece. If it isn’t something Ritu would wear, it isn’t here.</p></div>
    <div class="rv"><span>◆</span><h3>Honest about every piece</h3><p>Ask about size, weight, finish or how a piece sits, and you’ll get a straight answer before you buy.</p></div>
    <div class="rv"><span>◆</span><h3>Always a message away</h3><p>Styling help on WhatsApp is free, whether or not you buy anything.</p></div>
  </div>
</section>
<section class="sec">
  ${head('How ordering works', 'Simple, and personal')}
  ${steps}
</section>`,
});

/* help */
pages['help'] = layout({
  title: 'Help & FAQs', path: '/help',
  desc: 'How ordering works, delivery and exchange, jewellery care and answers to common questions.',
  body: `
<section class="page-h">
  <p class="eyebrow">Help</p>
  <h1>How can we help?</h1>
  <p class="lede">Most questions are fastest on WhatsApp. Ritu replies personally.</p>
</section>
<section class="help">
  <div class="ask rv" id="ask">
    <span class="ask-ic">${I.wa}</span>
    <h2>Ask Ritu</h2>
    <p>Not sure what to wear it with, or which piece to pick? Send a message or a photo of your outfit.</p>
    <a class="btn wa" href="${wa('Hi Ritu, I have a question.')}" target="_blank" rel="noopener">${I.wa}Chat on WhatsApp</a>
    ${site.email ? `<p class="small">Or email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>` : ''}
  </div>
  <div class="help-main">
    <section id="ordering" class="rv"><h2>Ordering</h2>${steps}</section>
    <section id="delivery" class="rv"><h2>Delivery &amp; exchange</h2>
      <dl class="specs"><div><dt>Delivery</dt><dd>${esc(site.delivery)}. Ritu confirms timing for your pin code when you order.</dd></div><div><dt>Exchange</dt><dd>${esc(site.exchange)}. Message Ritu on WhatsApp to arrange it.</dd></div><div><dt>Payment</dt><dd>Agreed with Ritu on WhatsApp when she confirms your order.</dd></div></dl>
    </section>
    <section id="faq" class="rv"><h2>Questions</h2>${faqs.map(([q, a]) => `<details class="acc"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
    <section id="care" class="rv"><h2>Jewellery care</h2><p>Put jewellery on last and take it off first. Keep it away from water, perfume and lotions, and store each piece in its own pouch. <a href="/journal#care">Read the full care guide</a>.</p></section>
  </div>
</section>`,
});

pages['404'] = layout({
  title: 'Page not found', path: '/404',
  body: `<section class="page-h big"><img src="/img/mark.png" alt="" width="294" height="253" class="page-mark"><p class="eyebrow">Page not found</p><h1>This piece has moved on.</h1><p class="lede">The page you were looking for isn’t here. The rest of the collection is.</p><div class="btns center"><a class="btn" href="/shop">Shop the collection</a><a class="btn ghost" href="/">Go home</a></div></section>`,
});

/* ---------- write ---------- */
function withBase(html) {
  if (!BASE) return html;
  return html
    .replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}/`)
    .replace(/srcset="([^"]+)"/g, (m, v) => `srcset="${v.replace(/(^|, )\//g, `$1${BASE}/`)}"`);
}
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'public'), out, { recursive: true });
for (const [name, html] of Object.entries(pages)) {
  const file = join(out, `${name}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, withBase(html));
}
const sitemap = ['/', '/shop', '/edit', '/occasions', '/journal', '/story', '/help', ...products.map(url)];
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemap.map(u => `<url><loc>${site.url}${u === '/' ? '/' : u}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${Object.keys(pages).length} pages into dist/`);
