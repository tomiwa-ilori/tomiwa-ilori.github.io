// Project illustrations. Each returns an inline SVG (viewBox 320 x 180) styled by
// CSS classes, so colours follow the site's light and dark themes.
// They are illustrative drawings, not real data.

const svg = (label, inner) =>
  `<svg class="viz" viewBox="0 0 320 180" role="img" aria-label="${label}">${inner}</svg>`;

// Deterministic pseudo-random numbers so drawings stay the same on every build.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

function bidTracking() {
  const r = rng(7), n = 14, x0 = 34, w = 14, gap = 5.4, base = 146;
  let bars = '';
  for (let i = 0; i < n; i++) {
    const won = 38 + r() * 46, lost = 14 + r() * 30, x = x0 + i * (w + gap);
    bars += `<rect class="f-accent" x="${x}" y="${base - won}" width="${w}" height="${won}" rx="2"/>`;
    bars += `<rect class="f-coral" x="${x}" y="${base - won - lost - 2}" width="${w}" height="${lost}" rx="2"/>`;
  }
  return svg('Illustration: daily bars of auctions won and lost', `
    <line class="s-line" x1="28" y1="146.5" x2="300" y2="146.5"/>
    ${bars}
    <rect class="f-accent" x="34" y="160" width="9" height="9" rx="2"/><text class="t-small" x="48" y="168">won</text>
    <rect class="f-coral" x="84" y="160" width="9" height="9" rx="2"/><text class="t-small" x="98" y="168">lost</text>
    <text class="t-small" x="300" y="168" text-anchor="end">by campaign · city · day</text>`);
}

function winCurve() {
  const L = 30, R = 300, T = 22, B = 140, pw = R - L, ph = B - T;
  const p = t => 0.9 / (1 + Math.exp(-(t - 0.34) / 0.09));
  const x = t => L + t * pw, y = v => T + (1 - v) * ph;
  let t0 = 0; while (p(t0) < 0.8) t0 += 0.002;
  const pts = []; for (let t = 0; t <= 1.0001; t += 0.02) pts.push(`${x(t).toFixed(1)},${y(p(t)).toFixed(1)}`);
  return svg('Illustration: win rate rising with bid, with the lowest bid that reaches the target marked', `
    <line class="s-line" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/>
    <path class="f-tint" d="M${x(0)},${B} L${pts.join(' L')} L${x(1)},${B} Z"/>
    <polyline class="s-accent thick" points="${pts.join(' ')}"/>
    <line class="s-coral dash" x1="${L}" y1="${y(0.8)}" x2="${R}" y2="${y(0.8)}"/>
    <text class="t-small t-coral" x="${L}" y="${y(0.8) - 6}">target</text>
    <line class="s-ink dot" x1="${x(t0)}" y1="${y(0.8)}" x2="${x(t0)}" y2="${B}"/>
    <circle class="f-surface s-ink" cx="${x(t0)}" cy="${y(0.8)}" r="6"/>
    <text class="t-small t-ink" x="${x(t0) + 10}" y="${B - 8}">lowest bid that wins</text>
    <text class="t-small" x="${R}" y="${B + 22}" text-anchor="end">bid →</text>
    <text class="t-small" x="${L}" y="${B + 22}">win rate ↑</text>`);
}

function clickPrediction() {
  const L = 34, B = 150, S = 118;
  const roc = t => 1 - Math.pow(1 - t, 3.2);
  const pts = []; for (let t = 0; t <= 1.0001; t += 0.04) pts.push(`${(L + t * S).toFixed(1)},${(B - roc(t) * S).toFixed(1)}`);
  const bars = [0.95, 0.72, 0.5].map((v, i) => `
    <rect class="f-line" x="190" y="${46 + i * 30}" width="104" height="12" rx="6"/>
    <rect class="${i === 2 ? 'f-mint' : 'f-accent'}" x="190" y="${46 + i * 30}" width="${104 * v}" height="12" rx="6"/>`).join('');
  return svg('Illustration: a model accuracy curve beside response-time bars getting shorter', `
    <rect class="s-line nofill" x="${L}" y="${B - S}" width="${S}" height="${S}" rx="4"/>
    <line class="s-line dash" x1="${L}" y1="${B}" x2="${L + S}" y2="${B - S}"/>
    <path class="f-tint" d="M${L},${B} L${pts.join(' L')} L${L + S},${B} Z"/>
    <polyline class="s-accent thick" points="${pts.join(' ')}"/>
    <text class="t-small" x="${L}" y="${B + 18}">model accuracy</text>
    ${bars}
    <text class="t-small" x="190" y="${B + 18}">response time</text>`);
}

function imageUnderstanding() {
  return svg('Illustration: an ad image with generated tags and a clickability score', `
    <rect class="f-tint" x="26" y="26" width="132" height="110" rx="10"/>
    <circle class="f-coral" cx="124" cy="56" r="13"/>
    <path class="f-accent" d="M26 136 L72 78 L104 114 L124 94 L158 136 Z"/>
    <rect class="s-ink nofill dash" x="20" y="20" width="144" height="122" rx="13"/>
    <text class="t-small" x="26" y="160">image URL in</text>
    <rect class="f-surface s-line" x="180" y="30" width="114" height="22" rx="11"/>
    <text class="t-small t-ink" x="192" y="45">description</text>
    <rect class="f-surface s-line" x="180" y="60" width="86" height="22" rx="11"/>
    <text class="t-small t-ink" x="192" y="75">category</text>
    <text class="t-small" x="180" y="108">clickability</text>
    <rect class="f-line" x="180" y="116" width="114" height="12" rx="6"/>
    <rect class="f-mint" x="180" y="116" width="82" height="12" rx="6"/>`);
}

function policyAgent() {
  const cx = 104, cy = 90, tools = ['rules', 'history', 'severity', 'audit log'];
  const pos = [[40, 34], [40, 146], [170, 34], [170, 146]];
  const nodes = tools.map((t, i) => {
    const [x, y] = pos[i];
    return `<line class="s-line" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>
      <rect class="f-surface s-line" x="${x - 36}" y="${y - 11}" width="72" height="22" rx="11"/>
      <text class="t-small t-ink" x="${x}" y="${y + 4}" text-anchor="middle">${t}</text>`;
  }).join('');
  const outs = [['approve', 'f-mint'], ['escalate', 'f-accent'], ['reject', 'f-coral']].map(([t, c], i) => `
      <rect class="${c}" x="232" y="${50 + i * 30}" width="72" height="22" rx="11"/>
      <text class="t-small t-on" x="268" y="${65 + i * 30}" text-anchor="middle">${t}</text>`).join('');
  return svg('Illustration: an agent calling four tools and choosing approve, escalate or reject', `
    ${nodes}
    <circle class="f-ink" cx="${cx}" cy="${cy}" r="26"/>
    <text class="t-small t-on" x="${cx}" y="${cy + 4}" text-anchor="middle">agent</text>
    <path class="s-ink nofill" d="M${cx + 26} ${cy} C 190 ${cy}, 200 ${cy}, 226 ${cy}" marker-end="url(#arr)"/>
    <defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path class="f-ink" d="M0 0 L8 4 L0 8 Z"/></marker></defs>
    ${outs}`);
}

function telecom() {
  const r = rng(3); let src = '', lines = '';
  for (let i = 0; i < 13; i++) {
    const x = 26 + (i % 2) * 22 + r() * 6, y = 18 + i * 11.5;
    lines += `<path class="s-line nofill" d="M${x + 5} ${y} C 110 ${y}, 110 90, 138 90"/>`;
    src += `<circle class="f-accent" cx="${x}" cy="${y}" r="5"/>`;
  }
  const dash = [26, 40, 22, 48, 34].map((h, i) => `<rect class="${i === 3 ? 'f-coral' : 'f-mint'}" x="${226 + i * 14}" y="${118 - h}" width="9" height="${h}" rx="2"/>`).join('');
  return svg('Illustration: thirteen sources flowing into one platform and a dashboard', `
    ${lines}${src}
    <rect class="f-ink" x="138" y="66" width="62" height="48" rx="10"/>
    <text class="t-small t-on" x="169" y="94" text-anchor="middle">platform</text>
    <line class="s-line" x1="200" y1="90" x2="216" y2="90"/>
    <rect class="f-surface s-line" x="216" y="58" width="86" height="72" rx="8"/>
    ${dash}
    <text class="t-small" x="26" y="174">13 entities</text>
    <text class="t-small" x="302" y="148" text-anchor="end">one view</text>`);
}

function threat() {
  const r = rng(11), N = 22, pts = [];
  for (let i = 0; i < N; i++) pts.push([30 + r() * 260, 24 + r() * 132]);
  let edges = '';
  pts.forEach((a, i) => pts.forEach((b, j) => {
    if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 62) edges += `<line class="s-line" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
  }));
  const flagged = new Set([3, 9, 15]);
  const nodes = pts.map((p, i) => flagged.has(i)
    ? `<circle class="s-coral nofill" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="11"/><circle class="f-coral" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5.5"/>`
    : `<circle class="f-accent" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>`).join('');
  return svg('Illustration: a network of content with a few items flagged as threats', edges + nodes);
}

function docSimilarity() {
  const doc = (x, y, cls) => `<g transform="translate(${x} ${y})"><rect class="${cls}" width="34" height="42" rx="4"/>
    <line class="s-on" x1="7" y1="12" x2="27" y2="12"/><line class="s-on" x1="7" y1="20" x2="27" y2="20"/><line class="s-on" x1="7" y1="28" x2="20" y2="28"/></g>`;
  const left = [[30, 14], [30, 64], [30, 114]], right = [[236, 24], [236, 94]];
  return svg('Illustration: a query document matched to the most similar documents', `
    <path class="s-accent thick nofill" d="M64 85 C 150 85, 150 45, 236 45"/>
    <path class="s-line nofill" d="M64 85 C 150 85, 150 115, 236 115"/>
    ${left.map(([x, y], i) => doc(x, y, i === 1 ? 'f-accent' : 'f-tint')).join('')}
    ${right.map(([x, y], i) => doc(x, y, i === 0 ? 'f-mint' : 'f-tint')).join('')}
    <text class="t-small t-ink" x="150" y="54" text-anchor="middle">0.92 match</text>
    <text class="t-small" x="150" y="128" text-anchor="middle">0.41</text>
    <text class="t-small" x="30" y="172">query</text>
    <text class="t-small" x="236" y="152">best results</text>`);
}

function smartBasket() {
  return svg('Illustration: a shopping basket with a clip-on display showing a running total', `
    <path class="s-ink nofill thick" d="M86 72 C 86 30, 190 30, 190 72"/>
    <path class="f-tint s-ink" d="M62 72 L214 72 L196 150 L80 150 Z"/>
    <line class="s-line" x1="100" y1="84" x2="106" y2="140"/><line class="s-line" x1="138" y1="84" x2="138" y2="140"/><line class="s-line" x1="176" y1="84" x2="170" y2="140"/>
    <rect class="f-ink" x="214" y="56" width="84" height="46" rx="9"/>
    <rect class="f-surface" x="220" y="62" width="72" height="34" rx="5"/>
    <text class="t-mono t-ink" x="256" y="84" text-anchor="middle">$42.80</text>
    <text class="t-small" x="256" y="122" text-anchor="middle">running total</text>
    <path class="s-coral nofill" d="M24 44 q 8 -8 16 0 q 8 8 16 0"/><text class="t-small t-coral" x="24" y="64">RFID</text>`);
}

function firmex() {
  const srcs = ['Salesforce', 'Pardot', 'Jira'];
  const src = srcs.map((t, i) => `<rect class="f-surface s-line" x="14" y="${30 + i * 44}" width="74" height="26" rx="13"/><text class="t-small t-ink" x="51" y="${47 + i * 44}" text-anchor="middle">${t}</text>
    <path class="s-line nofill" d="M88 ${43 + i * 44} C 104 ${43 + i * 44}, 104 90, 116 90"/>`).join('');
  let dag = '';
  const nodes = [[128, 70], [128, 110], [158, 56], [158, 90], [158, 124], [188, 76], [188, 106]];
  const edges = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6]];
  edges.forEach(([a, b]) => { dag += `<line class="s-line" x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"/>`; });
  dag += nodes.map(([x, y], i) => `<circle class="${i === 3 ? 'f-coral' : 'f-accent'}" cx="${x}" cy="${y}" r="6"/>`).join('');
  return svg('Illustration: business sources flowing through an Airflow pipeline, encryption and a warehouse into a forecast', `
    ${src}
    <rect class="s-line nofill dash" x="114" y="40" width="88" height="100" rx="12"/>
    ${dag}
    <text class="t-small" x="158" y="156" text-anchor="middle">70+ DAGs</text>
    <line class="s-line" x1="202" y1="90" x2="216" y2="90"/>
    <rect class="f-ink" x="216" y="72" width="36" height="36" rx="8"/>
    <path class="s-on nofill" d="M228 88 v-4 a6 6 0 0 1 12 0 v4"/><rect class="f-surface" x="226" y="88" width="16" height="12" rx="2"/>
    <text class="t-small" x="234" y="124" text-anchor="middle">encrypt</text>
    <line class="s-line" x1="252" y1="90" x2="262" y2="90"/>
    <rect class="f-surface s-line" x="262" y="46" width="48" height="88" rx="8"/>
    <polyline class="s-accent thick" points="270,116 280,104 290,108 302,80"/>
    <path class="s-coral nofill dash" d="M302 80 L 306 70"/>
    <text class="t-small" x="286" y="152" text-anchor="middle">forecast</text>`);
}

function speakerScout() {
  const r = rng(5); let cloud = '';
  for (let i = 0; i < 26; i++) { const x = 118 + r() * 70, y = 40 + r() * 100; cloud += `<circle class="${i % 9 === 0 ? 'f-coral' : 'f-accent'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 9 === 0 ? 5 : 3.2}" opacity="${i % 9 === 0 ? 1 : 0.55}"/>`; }
  const rows = [['Speaker A', 0.92, 'f-mint'], ['Speaker B', 0.78, 'f-accent'], ['Speaker C', 0.61, 'f-accent']];
  const list = rows.map(([n, v, c], i) => `<text class="t-small t-ink" x="236" y="${58 + i * 34}">${n}</text>
    <rect class="f-line" x="236" y="${64 + i * 34}" width="68" height="7" rx="3.5"/><rect class="${c}" x="236" y="${64 + i * 34}" width="${68 * v}" height="7" rx="3.5"/>`).join('');
  return svg('Illustration: an organizer question, a vector search over speaker bios, and a ranked speaker shortlist', `
    <rect class="f-surface s-line" x="14" y="68" width="88" height="44" rx="10"/>
    <text class="t-small t-ink" x="58" y="86" text-anchor="middle">"AI speaker</text>
    <text class="t-small t-ink" x="58" y="100" text-anchor="middle">for founders"</text>
    <line class="s-line" x1="102" y1="90" x2="114" y2="90"/>
    <ellipse class="f-tint" cx="153" cy="90" rx="44" ry="58"/>
    ${cloud}
    <text class="t-small" x="153" y="166" text-anchor="middle">FAISS search</text>
    <line class="s-line" x1="197" y1="90" x2="210" y2="90"/>
    <circle class="f-ink" cx="216" cy="90" r="0"/>
    <rect class="f-surface s-line" x="224" y="34" width="88" height="112" rx="10"/>
    ${list}
    <text class="t-small" x="268" y="166" text-anchor="middle">shortlist</text>`);
}

const VISUALS = {
  'firmex-data-engineering': firmex,
  'speaker-scout': speakerScout,
  'bid-tracking': bidTracking,
  'bid-recommendation': winCurve,
  'click-prediction': clickPrediction,
  'image-understanding': imageUnderstanding,
  'policy-review-agent': policyAgent,
  'telecom-spend-platform': telecom,
  'threat-detection': threat,
  'document-similarity': docSimilarity,
  'smartbasket': smartBasket,
};

export const visualFor = slug => (VISUALS[slug] ? VISUALS[slug]() : winCurve());
