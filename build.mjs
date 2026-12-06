// Builds the site into dist/. Run: npm run build
// Content lives in content/: site.json, projects/*.md, posts/*.md
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { visualFor } from './visuals.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const C = (...p) => path.join(ROOT, 'content', ...p);
const OUT = path.join(ROOT, 'dist');
const hasResume = fs.existsSync(path.join(ROOT, 'static', 'resume.pdf'));
const site = JSON.parse(fs.readFileSync(C('site.json'), 'utf8'));

// ---------- helpers ----------
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const v = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    data[line.slice(0, i).trim()] = v === 'true' ? true : v === 'false' ? false : v;
  }
  return { data, body: m[2] };
}

function load(dir) {
  const full = C(dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter(f => f.endsWith('.md')).map(f => {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(full, f), 'utf8'));
    const slug = f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
    return { ...data, slug, html: marked.parse(body) };
  });
}

const list = s => (s ? String(s).split(',').map(x => x.trim()).filter(Boolean) : []);
const fmtDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const words = html => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const company = p => String(p.org || '').split('·')[0].trim();

const projects = load('projects').sort((a, b) => Number(a.order || 99) - Number(b.order || 99));
const posts = load('posts').filter(p => !p.draft).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const nowProjects = projects.filter(p => /aylo/i.test(p.org));
const pastProjects = projects.filter(p => !/aylo/i.test(p.org));

// ---------- hero chart (illustrative) ----------
function winChart() {
  const W = 440, H = 280, L = 48, R = 20, T = 20, B = 44;
  const pw = W - L - R, ph = H - T - B;
  const bmax = 0.05, target = 0.8, flat = 0.03;
  const p = b => 0.9 / (1 + Math.exp(-(b - 0.011) / 0.0035));
  const x = b => L + (b / bmax) * pw, y = v => T + (1 - v) * ph;
  let bstar = 0; while (p(bstar) < target) bstar += 0.0001;
  const pts = []; for (let b = 0; b <= bmax + 1e-9; b += bmax / 140) pts.push(`${x(b).toFixed(1)},${y(p(b)).toFixed(1)}`);
  const area = `M${x(0)},${y(0)} L${pts.join(' L')} L${x(bmax)},${y(0)} Z`;
  const yt = [0, 0.25, 0.5, 0.75, 1].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join('');
  const xt = [0, 0.01, 0.02, 0.03, 0.04, 0.05].map(b => `<text class="tick" x="${x(b)}" y="${H - B + 18}" text-anchor="middle">${b === 0 ? '$0' : '$' + b.toFixed(2)}</text>`).join('');
  const bs = bstar.toFixed(3);
  return `<svg class="winchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustrative curve of win rate rising with bid and levelling off past a point. The lowest bid reaching an 80% win rate is marked.">
  <rect class="flat-zone" x="${x(flat)}" y="${T}" width="${x(bmax) - x(flat)}" height="${ph}"/>
  ${yt}${xt}
  <text class="flat-label" x="${(x(flat) + x(bmax)) / 2}" y="${y(0.32)}" text-anchor="middle">past a point,</text>
  <text class="flat-label" x="${(x(flat) + x(bmax)) / 2}" y="${y(0.32) + 15}" text-anchor="middle">wins barely move</text>
  <path class="curve-area" d="${area}"/>
  <polyline class="curve" points="${pts.join(' ')}"/>
  <line class="target" x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}"/>
  <text class="target-label" x="${L + 6}" y="${y(target) - 8}">target 80%</text>
  <line class="drop" x1="${x(bstar)}" x2="${x(bstar)}" y1="${y(target)}" y2="${y(0)}"/>
  <circle class="pick" cx="${x(bstar)}" cy="${y(target)}" r="5.5"/>
  <text class="pick-label" x="${x(bstar) + 10}" y="${y(target) + 22}">bid $${bs}</text>
  <text class="axis" x="${L + pw / 2}" y="${H - 6}" text-anchor="middle">bid</text>
  <text class="axis" x="14" y="${T + ph / 2}" text-anchor="middle" transform="rotate(-90 14 ${T + ph / 2})">win rate</text>
</svg>`;
}

// ---------- layout ----------
function layout({ title, description, depth = 0, body, active = '', canonical = '' }) {
  const r = depth ? '../'.repeat(depth) : '';
  const nav = [
    ['Work', `${r}index.html#work`, 'projects'],
    ['Experience', `${r}index.html#experience`, 'experience'],
    ['Writing', `${r}blog/index.html`, 'blog'],
  ].concat(hasResume ? [['Resume', `${r}resume.pdf`, 'resume']] : [])
    .map(([t, h, k]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const fullTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.title}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || site.description)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#F3F4F8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B0F1E" media="(prefers-color-scheme: dark)">
${canonical !== null ? `<link rel="canonical" href="${site.url}/${canonical}">` : ''}
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${r}assets/style.css">
${posts.length ? `<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}" href="${r}blog/feed.xml">` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-inner">
    <a class="brand" href="${r}index.html"><span class="mark" aria-hidden="true">II</span><span>${esc(site.name)}</span></a>
    <nav aria-label="Main">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot">
  <div class="wrap foot-inner">
    <p class="foot-name">${esc(site.name)} <span class="muted">· ${esc(site.title)} · ${esc(site.location)}</span></p>
    <ul class="foot-links">
      <li><a href="mailto:${esc(site.contact.email)}">Email</a></li>
      <li><a href="${esc(site.contact.linkedin)}">LinkedIn</a></li>
      <li><a href="${esc(site.contact.medium)}">Medium</a></li>
      ${hasResume ? `<li><a href="${r}resume.pdf">Resume</a></li>` : ''}
    </ul>
  </div>
</footer>
</body>
</html>
`;
}

const chips = (arr, cls = 'chips') => `<ul class="${cls}">${arr.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
const arrow = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function card(p, r, featured = false) {
  return `
  <li class="card${featured ? ' card-featured' : ''}">
    <a href="${r}projects/${p.slug}.html">
      <div class="card-art">${visualFor(p.slug)}</div>
      <div class="card-body">
        <p class="card-meta">${esc(company(p))} · ${esc(p.period)}${p.status ? ` · <span class="status">${esc(p.status)}</span>` : ''}</p>
        <h3 class="card-title">${esc(p.title)}</h3>
        <p class="card-tag">${esc(p.tagline || p.summary)}</p>
        ${chips(list(p.stack).slice(0, 3), 'chips small')}
        <span class="card-go">Read case study ${arrow}</span>
      </div>
    </a>
  </li>`;
}

function postCards(r, items) {
  return items.map(p => `
    <li class="post-card">
      <a href="${r}blog/${p.slug}.html">
        <time datetime="${p.date}">${fmtDate(p.date)}</time>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <span class="card-go">Read ${arrow}</span>
      </a>
    </li>`).join('');
}

// ---------- pages ----------
function home() {
  const s = site;
  const [first, ...restNow] = nowProjects;
  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="eyebrow"><span class="pulse" aria-hidden="true"></span>${esc(s.title)} · ${esc(s.location)}</p>
      <h1>${esc(s.name)}</h1>
      <p class="lede">${esc(s.intro)}</p>
      <div class="actions">
        <a class="btn" href="#work">See my work ${arrow}</a>
        ${hasResume ? '<a class="btn ghost" href="resume.pdf">Download resume</a>' : `<a class="btn ghost" href="${esc(s.contact.linkedin)}">View LinkedIn</a>`}
      </div>
    </div>
    <figure class="hero-fig">
      ${winChart()}
      <figcaption><strong>What I'm working on:</strong> the lowest bid that still wins a target share of auctions. Illustrative.</figcaption>
    </figure>
  </div>
</section>

<section class="band" aria-label="Highlights">
  <div class="wrap band-grid">
    ${s.figures.map(f => `<div class="stat"><span class="stat-v">${esc(f.value)}</span><span class="stat-l">${esc(f.label)}</span></div>`).join('')}
  </div>
</section>

<section class="wrap section" id="work">
  <header class="sec-head">
    <p class="eyebrow">Selected work</p>
    <h2>Things I've built</h2>
  </header>
  <h3 class="group-label"><span>Now</span> Aylo · Ads Intelligence</h3>
  <ul class="cards">
    ${first ? card(first, '', true) : ''}
    ${restNow.map(p => card(p, '')).join('')}
  </ul>
  <h3 class="group-label"><span>Before</span> Public sector, startups and threat intelligence</h3>
  <ul class="cards">${pastProjects.map(p => card(p, '')).join('')}</ul>
</section>

<section class="wrap section" id="about">
  <div class="about-grid">
    <header class="sec-head">
      <p class="eyebrow">About</p>
      <h2>The short version</h2>
    </header>
    <div class="prose">${s.about.map(p => `<p>${esc(p)}</p>`).join('')}</div>
  </div>
</section>

<section class="wrap section" id="experience">
  <header class="sec-head">
    <p class="eyebrow">Experience</p>
    <h2>Where I've worked</h2>
  </header>
  <ol class="timeline">
    ${s.experience.map((e, i) => `
    <li${i === 0 ? ' class="current"' : ''}>
      <span class="node" aria-hidden="true"></span>
      <details${i === 0 ? ' open' : ''}>
        <summary>
          <span class="when">${esc(e.start)} – ${esc(e.end)}</span>
          <span class="role">${esc(e.role)}</span>
          <span class="org">${esc(e.org)}${e.team ? ` · ${esc(e.team)}` : ''}</span>
        </summary>
        <p>${esc(e.summary)}</p>
      </details>
    </li>`).join('')}
  </ol>

  <div class="facts">
    ${(s.leadership || []).length ? `<div class="fact">
      <h3>Mentorship</h3>
      ${s.leadership.map(e => `<p><strong>${esc(e.role)}</strong>, ${esc(e.org)} <span class="muted">(${esc(e.start)} – ${esc(e.end)})</span></p>`).join('')}
    </div>` : ''}
    <div class="fact">
      <h3>Education</h3>
      ${s.education.map(e => `<p><strong>${esc(e.name)}</strong>, ${esc(e.school)}${e.note ? ` <span class="muted">(${esc(e.note)})</span>` : ''}</p>`).join('')}
    </div>
    <div class="fact">
      <h3>Certifications</h3>
      ${chips(s.certifications, 'chips small')}
    </div>
  </div>

  <div class="toolbox">
    <h3>Toolbox</h3>
    <dl>${Object.entries(s.skills).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${chips(list(v.replace(/\(([^)]*)\)/g, (m, g) => '(' + g.replace(/,/g, ' ·') + ')')), 'chips small')}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="wrap section" id="writing">
  <header class="sec-head row-head">
    <div><p class="eyebrow">Writing</p><h2>Notes from the work</h2></div>
    <a class="more" href="blog/index.html">All posts ${arrow}</a>
  </header>
  ${posts.length ? `<ul class="post-cards">${postCards('', posts.slice(0, 2))}</ul>` : ''}
</section>

<section class="wrap section" id="contact">
  <div class="cta">
    <p class="eyebrow">Get in touch</p>
    <h2>Building a data team, or a hard data problem?</h2>
    <p>I'm open to data and AI leadership roles where strategy and engineering meet.</p>
    <a class="cta-email" href="mailto:${esc(s.contact.email)}">${esc(s.contact.email)}</a>
  </div>
</section>`;
  return layout({ body, canonical: '' });
}

function projectPage(p, i) {
  const prev = projects[i - 1], next = projects[i + 1];
  const body = `
<article class="case">
  <div class="wrap case-head">
    <p class="crumb"><a href="../index.html#work">${arrow} All work</a></p>
    <p class="eyebrow">${esc(p.org)} · ${esc(p.period)}</p>
    <h1>${esc(p.title)}</h1>
    <p class="lede">${esc(p.tagline || p.summary)}</p>
  </div>
  <div class="wrap">
    <div class="case-art">${visualFor(p.slug)}</div>
    <dl class="glance">
      <div><dt>Company</dt><dd>${esc(company(p))}</dd></div>
      <div><dt>When</dt><dd>${esc(p.period)}</dd></div>
      ${p.status ? `<div><dt>Status</dt><dd>${esc(p.status)}</dd></div>` : ''}
      <div class="wide"><dt>Stack</dt><dd>${chips(list(p.stack), 'chips small')}</dd></div>
    </dl>
  </div>
  <div class="wrap narrow">
    <div class="prose">${p.html}</div>
  </div>
  <nav class="wrap pager" aria-label="More projects">
    ${prev ? `<a href="${prev.slug}.html"><span class="eyebrow">Previous</span><span>${esc(prev.title)}</span></a>` : '<span></span>'}
    ${next ? `<a class="next" href="${next.slug}.html"><span class="eyebrow">Next</span><span>${esc(next.title)}</span></a>` : ''}
  </nav>
</article>`;
  return layout({ title: p.title, description: p.summary, depth: 1, body, active: 'projects', canonical: `projects/${p.slug}.html` });
}

function blogIndex() {
  const body = `
<section class="wrap section first">
  <header class="sec-head">
    <p class="eyebrow">Writing</p>
    <h1>Notes from the work</h1>
    <p class="lede">Design decisions, mistakes, and what I'd do again.</p>
  </header>
  ${posts.length ? `<ul class="post-cards">${postCards('../', posts)}</ul>` : '<p>No posts yet.</p>'}
  <p class="more-line">Older writing is on <a href="${esc(site.contact.medium)}">Medium</a>.</p>
</section>`;
  return layout({ title: 'Writing', description: 'Posts by Israel Ilori on data engineering, machine learning and AI systems.', depth: 1, body, active: 'blog', canonical: 'blog/' });
}

function postPage(p) {
  const mins = Math.max(1, Math.round(words(p.html) / 220));
  const body = `
<article class="case">
  <div class="wrap narrow case-head">
    <p class="crumb"><a href="index.html">${arrow} All posts</a></p>
    <p class="eyebrow"><time datetime="${p.date}">${fmtDate(p.date)}</time> · ${mins} min read</p>
    <h1>${esc(p.title)}</h1>
    <p class="lede">${esc(p.summary)}</p>
    ${list(p.tags).length ? chips(list(p.tags), 'chips small') : ''}
  </div>
  <div class="wrap narrow"><div class="prose">${p.html}</div></div>
</article>`;
  return layout({ title: p.title, description: p.summary, depth: 1, body, active: 'blog', canonical: `blog/${p.slug}.html` });
}

function feed() {
  const items = posts.map(p => `<item><title>${esc(p.title)}</title><link>${site.url}/blog/${p.slug}.html</link><guid>${site.url}/blog/${p.slug}.html</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.name)}</title><link>${site.url}</link><description>${esc(site.description)}</description>${items}</channel></rss>`;
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
write('index.html', home());
projects.forEach((p, i) => write(`projects/${p.slug}.html`, projectPage(p, i)));
write('blog/index.html', blogIndex());
posts.forEach(p => write(`blog/${p.slug}.html`, postPage(p)));
write('blog/feed.xml', feed());
write('404.html', layout({ title: 'Page not found', canonical: null, body: `<section class="wrap section first"><h1>Page not found</h1><p class="lede">That page doesn't exist. <a href="/">Go to the home page</a>.</p></section>` }));
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });
const urls = ['', 'blog/', ...projects.map(p => `projects/${p.slug}.html`), ...posts.map(p => `blog/${p.slug}.html`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}/${u}</loc></url>`).join('')}</urlset>`);
console.log(`Built ${projects.length} projects and ${posts.length} posts into dist/`);
