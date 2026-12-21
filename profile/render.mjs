// Render Manan's GitHub profile cards (v5) as self-contained animated SVGs.
// Design system: Catppuccin (Mocha dark / Latte light), soft gradients,
// uniform card geometry — every section is one 880-wide canvas, card inset
// x=24 w=832 r=20, 12px transparent margin top/bottom (24px section gaps),
// 40px inner padding, identical heading component, identical type scale.
// Node 22+, no dependencies. Reads profile/config.json; embeds
// profile/avatar.jpg (base64, rounded clip) when present, else placeholder.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICONS, LINKEDIN } from './icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'profile/config.json'), 'utf8'));
const outDir = join(root, 'assets', 'v5');
mkdirSync(outDir, { recursive: true });

const avatarPath = join(root, 'profile', 'avatar.jpg');
const avatarB64 = existsSync(avatarPath)
  ? readFileSync(avatarPath).toString('base64')
  : null;

/* ---------- uniform geometry tokens ---------- */
const W = 880;
const CARD_X = 24;
const CARD_W = 832;
const CARD_Y = 12;
const PAD = 40;
const CX = CARD_X + PAD;          // 64
const CW = CARD_W - PAD * 2;      // 752
const RADIUS = 20;
const COL4_W = 179, COL4_GAP = 12; // 4*179 + 3*12 = 752 exactly

/* ---------- Catppuccin palettes ---------- */
const THEMES = {
  dark: {
    base: '#1E1E2E', mantle: '#181825', surface0: '#313244', surface1: '#45475A',
    text: '#CDD6F4', sub: '#A6ADC8',
    mauve: '#CBA6F7', blue: '#89B4FA', teal: '#94E2D5', peach: '#FAB387',
    pink: '#F5C2E7', green: '#A6E3A1', lavender: '#B4BEFE', yellow: '#F9E2AF',
    sky: '#89DCEB', red: '#F38BA8',
    panel: '#313244', panelOpacity: 0.45, border: '#45475A', borderOpacity: 0.55,
    washOpacity: 0.10, blobOpacity: 0.07,
  },
  light: {
    base: '#EFF1F5', mantle: '#E6E9EF', surface0: '#CCD0DA', surface1: '#BCC0CC',
    text: '#4C4F69', sub: '#6C6F85',
    mauve: '#8839EF', blue: '#1E66F5', teal: '#179299', peach: '#FE640B',
    pink: '#EA76CB', green: '#40A02B', lavender: '#7287FD', yellow: '#DF8E1D',
    sky: '#04A5E5', red: '#D20F39',
    panel: '#FFFFFF', panelOpacity: 0.65, border: '#CCD0DA', borderOpacity: 0.9,
    washOpacity: 0.10, blobOpacity: 0.08,
  },
};

const BRAND = {
  dark: {
    react: '#61DAFB', nextdotjs: '#CDD6F4', vuedotjs: '#42D392', nuxt: '#00DC82',
    typescript: '#3178C6', javascript: '#F7DF1E', tailwindcss: '#38BDF8',
    redux: '#9D7BD8', pinia: '#FFD859', primevue: '#41B883', nodedotjs: '#6FBF5A',
    express: '#CDD6F4', mongodb: '#47A248', figma: '#F24E1E', vite: '#8B93FF',
    git: '#F05032', githubactions: '#2088FF', github: '#CDD6F4', x: '#CDD6F4',
    gmail: '#EA4335',
  },
  light: {
    react: '#087EA4', nextdotjs: '#4C4F69', vuedotjs: '#2E9E6B', nuxt: '#00A86B',
    typescript: '#3178C6', javascript: '#C79A00', tailwindcss: '#0899B8',
    redux: '#764ABC', pinia: '#C79A00', primevue: '#2E9E6B', nodedotjs: '#4C8C3F',
    express: '#4C4F69', mongodb: '#3D9142', figma: '#F24E1E', vite: '#646CFF',
    git: '#F05032', githubactions: '#2088FF', github: '#4C4F69', x: '#4C4F69',
    gmail: '#EA4335',
  },
};

const SANS = "-apple-system,'Segoe UI',Inter,Roboto,'Helvetica Neue',Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono','Cascadia Code',Consolas,monospace";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function icon(slug, x, y, size, themeName) {
  const d = ICONS[slug];
  if (!d) throw new Error(`missing icon: ${slug}`);
  const s = size / 24;
  return `<path d="${d}" fill="${BRAND[themeName][slug] || THEMES[themeName].text}" transform="translate(${x} ${y}) scale(${s.toFixed(4)})"/>`;
}

function linkedinIcon(x, y, size) {
  const s = size / LINKEDIN.viewBox;
  return `<g transform="translate(${x} ${y}) scale(${s.toFixed(4)})"><path d="${LINKEDIN.bg}" fill="#0A66C2"/><path d="${LINKEDIN.fg}" fill="#FFFFFF"/></g>`;
}

const STYLE = `<style>
  .fade{animation:fadeUp .7s ease both}
  .blob{animation:drift 14s ease-in-out infinite alternate}
  .floaty{animation:floaty 7s ease-in-out infinite alternate}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes drift{from{transform:translate(0,0)}to{transform:translate(26px,14px)}}
  @keyframes floaty{from{transform:translateY(0)}to{transform:translateY(-5px)}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>`;

const fade = (delay) => `class="fade" style="animation-delay:${delay}s"`;

function card(themeName, height, inner, accentA, accentB) {
  const t = THEMES[themeName];
  const canvasH = height + CARD_Y * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${canvasH}" viewBox="0 0 ${W} ${canvasH}" role="img" font-family="${SANS}">
<defs>
  <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${t.mauve}"/><stop offset="0.55" stop-color="${t.blue}"/><stop offset="1" stop-color="${t.teal}"/>
  </linearGradient>
  <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${accentA}"/><stop offset="1" stop-color="${accentB}"/>
  </linearGradient>
  <clipPath id="cardClip"><rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="${height}" rx="${RADIUS}"/></clipPath>
</defs>
${STYLE}
<g clip-path="url(#cardClip)">
  <rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="${height}" fill="${t.base}"/>
  <rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="${height}" fill="url(#wash)" opacity="${t.washOpacity}"/>
  <circle class="blob" cx="${CARD_X + 90}" cy="${CARD_Y - 30}" r="190" fill="${t.mauve}" opacity="${t.blobOpacity}"/>
  <circle class="blob" cx="${CARD_X + CARD_W - 70}" cy="${CARD_Y + height + 40}" r="210" fill="${t.teal}" opacity="${t.blobOpacity}"/>
  <rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="3" fill="url(#accentGrad)"/>
  ${inner}
</g>
<rect x="${CARD_X}" y="${CARD_Y}" width="${CARD_W}" height="${height}" rx="${RADIUS}" fill="none" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>
</svg>
`;
}

/* Identical heading: kicker 66, title 106, divider 126, content 150. */
function heading(t, kicker, title, note, accent) {
  return `<g ${fade(0)}>
  <text x="${CX}" y="66" font-family="${MONO}" font-size="11.5" letter-spacing="2.5" fill="${accent}">${esc(kicker)}</text>
  <text x="${CX}" y="106" font-size="30" font-weight="700" letter-spacing="-0.5" fill="${t.text}">${esc(title)}</text>
  <text x="${CX + CW}" y="106" text-anchor="end" font-family="${MONO}" font-size="11.5" letter-spacing="1.5" fill="${t.sub}">${esc(note)}</text>
  <line x1="${CX}" y1="126" x2="${CX + CW}" y2="126" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>
  <rect x="${CX}" y="125" width="56" height="2.5" rx="1.25" fill="${accent}"/>
</g>`;
}
const CONTENT_Y = 150;

function panel(t, x, y, w, h, r = 16) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${t.panel}" fill-opacity="${t.panelOpacity}" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>`;
}

/* ---------------- HERO ---------------- */
function hero(themeName) {
  const t = THEMES[themeName];
  const leftW = 456;
  const photoX = CX + leftW + 32;
  const photoW = 264, photoH = 300, photoY = CARD_Y + PAD;

  const tech = [
    ['react', 'React'], ['nextdotjs', 'Next.js'], ['vuedotjs', 'Vue'],
    ['nuxt', 'Nuxt'], ['typescript', 'TypeScript'], ['tailwindcss', 'Tailwind'],
  ];
  const tileW = 66, tileGap = 12;
  const techTiles = tech.map(([slug, label], i) => {
    const x = CX + i * (tileW + tileGap);
    return `<g ${fade(0.35 + i * 0.06)}>
      ${panel(t, x, 268, tileW, 84, 14)}
      ${icon(slug, x + (tileW - 28) / 2, 282, 28, themeName)}
      <text x="${x + tileW / 2}" y="332" text-anchor="middle" font-size="10.5" fill="${t.sub}">${label}</text>
    </g>`;
  }).join('\n');

  const photo = avatarB64
    ? `<defs><clipPath id="photoClip"><rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" rx="20"/></clipPath></defs>
       <g class="floaty"><image href="data:image/jpeg;base64,${avatarB64}" x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" preserveAspectRatio="xMidYMid slice" clip-path="url(#photoClip)"/>
       <rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" rx="20" fill="none" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/></g>`
    : `<g class="floaty">
       <rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" rx="20" fill="url(#wash)" opacity="0.28"/>
       <rect x="${photoX}" y="${photoY}" width="${photoW}" height="${photoH}" rx="20" fill="none" stroke="${t.lavender}" stroke-width="1.5" stroke-dasharray="6 6" stroke-opacity="0.7"/>
       <circle cx="${photoX + photoW / 2}" cy="${photoY + 108}" r="42" fill="${t.surface1}" fill-opacity="0.55"/>
       <path d="M ${photoX + photoW / 2 - 64} ${photoY + 216} a 64 52 0 0 1 128 0 Z" fill="${t.surface1}" fill-opacity="0.55"/>
       <text x="${photoX + photoW / 2}" y="${photoY + 252}" text-anchor="middle" font-size="15" font-weight="600" fill="${t.text}">Your photo</text>
       <text x="${photoX + photoW / 2}" y="${photoY + 274}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${t.sub}">profile/avatar.jpg</text>
     </g>`;

  const metrics = [
    ['100K+', 'leads CRM shipped', t.mauve],
    ['90+', 'Lighthouse scores', t.teal],
    ['-30%', 'JS bundle size', t.peach],
    ['3 yrs', 'of experience', t.green],
  ];
  const metricW = 176, metricGap = 16;
  const metricRow = metrics.map(([v, l, c], i) => {
    const x = CX + i * (metricW + metricGap);
    return `<g ${fade(0.55 + i * 0.07)}>
      <text x="${x}" y="424" font-size="26" font-weight="700" fill="${c}">${v}</text>
      <text x="${x}" y="446" font-size="12.5" fill="${t.sub}">${l}</text>
    </g>`;
  }).join('\n');

  const socials = [
    ['linkedin', 'LinkedIn', 'in/mananarora1606'],
    ['github', 'GitHub', '@MananArora16'],
    ['x', 'X', '@Manan_Aroraa'],
    ['gmail', 'Email', 'mananarora1606@gmail.com'],
  ];
  const connectY = 470, connectH = 80;
  const connectRow = socials.map(([slug, label, handle], i) => {
    const x = CX + i * (COL4_W + COL4_GAP);
    const iconSvg = slug === 'linkedin'
      ? linkedinIcon(x + (COL4_W - 24) / 2, connectY + 10, 24)
      : icon(slug, x + (COL4_W - 24) / 2, connectY + 10, 24, themeName);
    return `<g ${fade(0.7 + i * 0.07)}>
      ${panel(t, x, connectY, COL4_W, connectH, 14)}
      ${iconSvg}
      <text x="${x + COL4_W / 2}" y="${connectY + 54}" text-anchor="middle" font-size="14.5" font-weight="600" fill="${t.text}">${label}</text>
      <text x="${x + COL4_W / 2}" y="${connectY + 72}" text-anchor="middle" font-size="11" fill="${t.sub}">${handle}</text>
    </g>`;
  }).join('\n');

  const inner = `
  <g ${fade(0)}><text x="${CX}" y="78" font-family="${MONO}" font-size="11.5" letter-spacing="2.5" fill="${t.mauve}">HELLO, I'M</text></g>
  <g ${fade(0.08)}><text x="${CX}" y="132" font-size="54" font-weight="800" letter-spacing="-1"><tspan fill="${t.text}">Manan </tspan><tspan fill="url(#accentGrad)">Arora</tspan></text></g>
  <g ${fade(0.16)}><text x="${CX}" y="166" font-size="19" font-weight="600" fill="${t.text}">Software Developer <tspan fill="${t.sub}">· Full-Stack Developer</tspan></text></g>
  <g ${fade(0.24)} font-size="15.5" fill="${t.sub}">
    <text x="${CX}" y="196">3 years building fast, search-friendly web</text>
    <text x="${CX}" y="220">products in React, Next.js, Vue and Nuxt —</text>
    <text x="${CX}" y="244">currently at Webreinvent Technologies, Gurugram.</text>
  </g>
  ${techTiles}
  ${photo}
  <line x1="${CX}" y1="376" x2="${CX + CW}" y2="376" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>
  ${metricRow}
  ${connectRow}`;
  return card(themeName, 578, inner, t.mauve, t.teal);
}

/* ---------------- SUMMARY ---------------- */
function summary(themeName) {
  const t = THEMES[themeName];
  const accent = t.mauve;
  const lines = [
    [['Software developer with ', null], ['3 years', t.mauve, 1], [' of experience', null]],
    [['building production web applications with ', null], ['React,', t.blue, 1]],
    [['Next.js, Vue and Nuxt', t.blue, 1], ['. I specialise in the part', null]],
    [['users actually feel — ', null], ['performance, SEO', t.teal, 1], [' and', null]],
    [['component systems', t.teal, 1], [' that scale.', null]],
    [],
    [['At ', null], ['Webreinvent', t.lavender, 1], [' I build Nuxt 4 platforms on an', null]],
    [['atomic component library used across ', null], ['50+ pages', t.peach, 1], [';', null]],
    [['before that, at ', null], ['Save Max', t.lavender, 1], [', I built a React CRM', null]],
    [['running a ', null], ['100,000+ lead', t.green, 1], [' pipeline.', null]],
  ];
  const body = lines.map((parts, i) => {
    if (!parts.length) return '';
    const tspans = parts.map(([txt, c, b]) =>
      `<tspan${c ? ` fill="${c}"` : ''}${b ? ' font-weight="700"' : ''}>${esc(txt)}</tspan>`).join('');
    return `<text x="${CX}" y="${CONTENT_Y + 16 + i * 26}" font-size="16" fill="${t.text}">${tspans}</text>`;
  }).join('\n');

  const facts = [
    ['LOCATION', 'Gurugram, India'],
    ['CURRENT ROLE', 'Software Developer, Webreinvent'],
    ['EXPERIENCE', '3 years'],
    ['FOCUS', 'Performance · SEO · UI systems'],
    ['EDUCATION', 'B.Tech CSE · 8.37 CGPA'],
  ];
  const factX = CX + 472 + 32;
  const factW = 248, rowH = 52;
  const factRows = facts.map(([k, v], i) => {
    const y = CONTENT_Y + i * rowH;
    return `<g ${fade(0.15 + i * 0.07)}>
      <text x="${factX}" y="${y + 14}" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.sub}">${k}</text>
      <text x="${factX}" y="${y + 38}" font-size="15" font-weight="600" fill="${t.text}">${esc(v)}</text>
      ${i < facts.length - 1 ? `<line x1="${factX}" y1="${y + rowH}" x2="${factX + factW}" y2="${y + rowH}" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>` : ''}
    </g>`;
  }).join('\n');

  const inner = `${heading(t, 'ABOUT', 'Professional Summary', 'THE SHORT VERSION', accent)}
  <g ${fade(0.1)}>${body}</g>
  <line x1="${CX + 488}" y1="${CONTENT_Y}" x2="${CX + 488}" y2="${CONTENT_Y + 260}" stroke="${t.border}" stroke-opacity="${t.borderOpacity}"/>
  ${factRows}`;
  return card(themeName, 438, inner, t.mauve, t.pink);
}

/* ---------------- CAREER ---------------- */
function career(themeName) {
  const t = THEMES[themeName];
  const accent = t.blue;
  const roles = config.careerV4;
  const tileGrads = [[t.mauve, t.blue], [t.blue, t.teal], [t.teal, t.green]];
  const panelH = 124, gap = 16;

  const panels = roles.map((r, i) => {
    const y = CONTENT_Y + i * (panelH + gap);
    const [g1, g2] = tileGrads[i % tileGrads.length];
    const dateText = r.when2 === 'INTERNSHIP' ? `${r.when} · INTERNSHIP` : `${r.when.replace(' —', '')} — ${r.when2}`;
    const pillW = Math.round(dateText.length * 7.4) + 28;
    const pillX = CX + CW - 24 - pillW;
    let ix = CX + 104;
    const iconRow = r.icons.map(([slug, label]) => {
      const s = `${icon(slug, ix, y + 94, 16, themeName)}<text x="${ix + 22}" y="${y + 107}" font-size="12.5" fill="${t.sub}">${esc(label)}</text>`;
      ix += 16 + 6 + label.length * 6.8 + 20;
      return s;
    }).join('\n');
    return `<g ${fade(0.1 + i * 0.1)}>
      ${panel(t, CX, y, CW, panelH)}
      <defs><linearGradient id="tile${i}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/>
      </linearGradient></defs>
      <rect x="${CX + 24}" y="${y + 24}" width="56" height="56" rx="14" fill="url(#tile${i})"/>
      <text x="${CX + 52}" y="${y + 61}" text-anchor="middle" font-size="24" font-weight="800" fill="#FFFFFF">${esc(r.org[0])}</text>
      <text x="${CX + 104}" y="${y + 40}" font-size="19" font-weight="700" fill="${t.text}">${esc(r.role)} <tspan fill="${accent}">· ${esc(r.org.replace(' Technologies','').replace(' Real Estate',''))}</tspan></text>
      <rect x="${pillX}" y="${y + 20}" width="${pillW}" height="26" rx="13" fill="${t.surface0}" fill-opacity="0.7"/>
      <text x="${pillX + pillW / 2}" y="${y + 37}" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${t.sub}">${esc(dateText)}</text>
      <text x="${CX + 104}" y="${y + 62}" font-size="14.5" fill="${t.sub}">${esc(r.proof[0])}</text>
      <text x="${CX + 104}" y="${y + 82}" font-size="14.5" fill="${t.sub}">${esc(r.proof[1] || '')}</text>
      ${iconRow}
    </g>`;
  }).join('\n');

  const footY = CONTENT_Y + 3 * panelH + 2 * gap + 24;
  const inner = `${heading(t, 'EXPERIENCE', 'Career', '2023 — PRESENT · 3 ROLES', accent)}
  ${panels}
  <g ${fade(0.45)}>
    <text x="${CX}" y="${footY + 14}" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.sub}">EDUCATION</text>
    <text x="${CX}" y="${footY + 38}" font-size="15" font-weight="600" fill="${t.text}">B.Tech CSE, Kurukshetra University · CGPA 8.37</text>
    <text x="${CX + 392}" y="${footY + 14}" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.sub}">RECOGNITION</text>
    <text x="${CX + 392}" y="${footY + 38}" font-size="15" font-weight="600" fill="${t.text}">Top 10 Team Lead, Smart India Hackathon 2023</text>
  </g>`;
  return card(themeName, 644, inner, t.blue, t.teal);
}

/* ---------------- STACK ---------------- */
function stack(themeName) {
  const t = THEMES[themeName];
  const accent = t.teal;
  const groupAccents = [t.blue, t.mauve, t.peach, t.green];
  const labelH = 24, tileH = 88, groupGap = 24;

  const groups = config.stackV3.map(([name, items], gi) => {
    const gy = CONTENT_Y + gi * (labelH + tileH + groupGap);
    const tiles = items.map(([slug, label, note], i) => {
      const x = CX + i * (COL4_W + COL4_GAP);
      const y = gy + labelH;
      return `<g ${fade(0.1 + gi * 0.08 + i * 0.05)}>
        ${panel(t, x, y, COL4_W, tileH, 14)}
        ${icon(slug, x + 16, y + 16, 28, themeName)}
        <text x="${x + 16}" y="${y + 64}" font-size="15.5" font-weight="600" fill="${t.text}">${esc(label)}</text>
        <text x="${x + 16}" y="${y + 81}" font-size="12" fill="${t.sub}">${esc(note)}</text>
      </g>`;
    }).join('\n');
    return `<g ${fade(0.05 + gi * 0.08)}>
      <circle cx="${CX + 5}" cy="${gy + 8}" r="5" fill="${groupAccents[gi]}"/>
      <text x="${CX + 20}" y="${gy + 13}" font-family="${MONO}" font-size="11.5" letter-spacing="2" fill="${t.sub}">${esc(name.toUpperCase())}</text>
    </g>${tiles}`;
  }).join('\n');

  const inner = `${heading(t, 'TECHNOLOGY', 'Tech Stack', '16 TOOLS · USED IN PRODUCTION', accent)}
  ${groups}`;
  return card(themeName, 698, inner, t.teal, t.green);
}

/* ---------------- SELECTED WORK ---------------- */
function work(themeName) {
  const t = THEMES[themeName];
  const accent = t.peach;
  const grads = [[t.mauve, t.blue], [t.blue, t.teal], [t.teal, t.green], [t.peach, t.pink]];
  const cardW = 368, cardH = 228, gap = 16;

  const cards = config.workV4.map((p, i) => {
    const x = CX + (i % 2) * (cardW + gap);
    const y = CONTENT_Y + Math.floor(i / 2) * (cardH + gap);
    const [g1, g2] = grads[i];
    const words = p.desc.split(' '); const descLines = [''];
    for (const w of words) {
      const cur = descLines[descLines.length - 1];
      if ((cur + ' ' + w).trim().length > 44) descLines.push(w); else descLines[descLines.length - 1] = (cur + ' ' + w).trim();
    }
    const descSvg = descLines.slice(0, 2).map((l, li) =>
      `<text x="${x + 24}" y="${y + 100 + li * 20}" font-size="14" fill="${t.sub}">${esc(l)}</text>`).join('');
    let ix = x + 24;
    const iconRow = p.icons.map(([slug, label]) => {
      const s = `${icon(slug, ix, y + 186, 18, themeName)}<text x="${ix + 24}" y="${y + 200}" font-size="12.5" fill="${t.sub}">${esc(label)}</text>`;
      ix += 18 + 6 + label.length * 6.8 + 18;
      return s;
    }).join('\n');
    return `<g ${fade(0.1 + i * 0.1)}>
      ${panel(t, x, y, cardW, cardH)}
      <defs><linearGradient id="proj${i}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/>
      </linearGradient></defs>
      <path d="M ${x} ${y + 16} a 16 16 0 0 1 16 -16 h ${cardW - 32} a 16 16 0 0 1 16 16 v 2 h -${cardW} Z" fill="url(#proj${i})"/>
      <text x="${x + 24}" y="${y + 46}" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${g1}">${esc(p.meta)}</text>
      <text x="${x + 24}" y="${y + 76}" font-size="20" font-weight="700" fill="${t.text}">${esc(p.title)}</text>
      ${descSvg}
      <text x="${x + 24}" y="${y + 154}" font-size="24" font-weight="800" fill="${g1}">${esc(p.metric)}</text>
      <text x="${x + 24}" y="${y + 174}" font-size="12.5" fill="${t.sub}">${esc(p.proof)}</text>
      ${iconRow}
    </g>`;
  }).join('\n');

  const inner = `${heading(t, 'SELECTED WORK', 'Selected Work', '4 PROJECTS · REAL OUTCOMES', accent)}
  ${cards}`;
  return card(themeName, 650, inner, t.peach, t.pink);
}

/* ---------------- write assets ---------------- */
const SECTIONS = { hero, summary, career, stack, work };
for (const [name, fn] of Object.entries(SECTIONS)) {
  for (const themeName of ['light', 'dark']) {
    const svg = fn(themeName);
    if (/Panipat|2\+ years|Two years|Case index/.test(svg)) {
      throw new Error(`stale content in ${name}-${themeName}`);
    }
    writeFileSync(join(outDir, `${name}-${themeName}.svg`), svg);
    console.log(`assets/v5/${name}-${themeName}.svg  ${svg.length} bytes`);
  }
}
console.log(avatarB64 ? 'avatar.jpg embedded' : 'no profile/avatar.jpg — placeholder drawn');
