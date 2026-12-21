// v6 — Banner / About / Tech Stack / Projects. Fully animated SVG cards, light + dark.
// Photo: profile/avatar.jpg embedded base64 if present, else placeholder.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICONS, LINKEDIN } from './icons.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'profile/config.json'), 'utf8'));
const avatarPath = join(root, 'profile/avatar.jpg');
const avatar = existsSync(avatarPath)
  ? `data:image/jpeg;base64,${readFileSync(avatarPath).toString('base64')}` : null;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const THEMES = {
  dark: {
    bg: '#0D1021', card: '#151A33', panel: '#1B2142', panel2: '#20264A',
    text: '#F2F4FF', sub: '#A7AEC9', faint: '#7C84A6', line: '#2A3054',
    violet: '#8B7CF6', blue: '#5EA8FF', teal: '#3ED6C5', peach: '#FFB38A', pink: '#FF8FB5',
    blobOp: .38, tile: '#1E2447', btn: '#1E2447',
  },
  light: {
    bg: '#F5F6FF', card: '#FFFFFF', panel: '#F0F1FF', panel2: '#E7E9FF',
    text: '#191D33', sub: '#4A5070', faint: '#7A80A0', line: '#DDDFF2',
    violet: '#6D55E8', blue: '#2F7DE1', teal: '#0E9B8A', peach: '#E07B39', pink: '#D94F86',
    blobOp: .34, tile: '#F0F1FF', btn: '#F0F1FF',
  },
};
const BRAND = {
  react: '#61DAFB', nextdotjs: null, vuedotjs: '#42B883', nuxt: '#00DC82',
  typescript: '#3178C6', javascript: '#E8C917', tailwindcss: '#38BDF8', redux: '#9B7EDE',
  pinia: '#FFD859', primevue: '#41B883', nodedotjs: '#6FBF5A', express: null,
  mongodb: '#47A248', figma: '#F24E1E', vite: '#8B7CF6', git: '#F05032',
  githubactions: '#4C9AFF', github: null, x: null, gmail: '#EA4335',
};
const FONT = `-apple-system,'Segoe UI',Inter,Roboto,'Helvetica Neue',Arial,sans-serif`;
const MONO = `ui-monospace,'SF Mono','Cascadia Code',Consolas,monospace`;

function icon(name, x, y, size, t, color) {
  if (name === 'linkedin') {
    const s = size / 128;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${LINKEDIN.bg}" fill="#0A66C2"/><path d="${LINKEDIN.fg}" fill="#fff"/></g>`;
  }
  const fill = color || BRAND[name] || t.text;
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${ICONS[name]}" fill="${fill}"/></g>`;
}

function defs(t, id, h) {
  return `<defs>
  <linearGradient id="grad${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${t.violet}"/><stop offset=".5" stop-color="${t.blue}"/><stop offset="1" stop-color="${t.teal}"/>
    <animate attributeName="x1" values="0;.25;0" dur="9s" repeatCount="indefinite"/>
    <animate attributeName="x2" values="1;.75;1" dur="9s" repeatCount="indefinite"/>
  </linearGradient>
  <linearGradient id="wash${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${t.violet}" stop-opacity=".18"/>
    <stop offset=".55" stop-color="${t.blue}" stop-opacity=".14"/>
    <stop offset="1" stop-color="${t.teal}" stop-opacity=".14"/>
  </linearGradient>
  <radialGradient id="blobV${id}"><stop offset="0" stop-color="${t.violet}" stop-opacity="${t.blobOp}"/><stop offset="1" stop-color="${t.violet}" stop-opacity="0"/></radialGradient>
  <radialGradient id="blobT${id}"><stop offset="0" stop-color="${t.teal}" stop-opacity="${t.blobOp * .8}"/><stop offset="1" stop-color="${t.teal}" stop-opacity="0"/></radialGradient>
  <radialGradient id="blobP${id}"><stop offset="0" stop-color="${t.peach}" stop-opacity="${t.blobOp * .55}"/><stop offset="1" stop-color="${t.peach}" stop-opacity="0"/></radialGradient>
  <clipPath id="card${id}"><rect x="24" y="12" width="832" height="${h - 24}" rx="24"/></clipPath>
  </defs>`;
}

function css(t) {
  return `<style>
  text{font-family:${FONT};fill:${t.text}}
  .mono{font-family:${MONO}}
  .fu{animation:fu .9s cubic-bezier(.22,.8,.3,1) both}
  @keyframes fu{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
  .drift1{animation:drift1 14s ease-in-out infinite alternate}
  .drift2{animation:drift2 17s ease-in-out infinite alternate}
  @keyframes drift1{from{transform:translate(0,0)}to{transform:translate(46px,26px)}}
  @keyframes drift2{from{transform:translate(0,0)}to{transform:translate(-52px,-20px)}}
  .pulse{animation:pulse 2.2s ease-in-out infinite}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
  .caret{animation:pulse 1.1s steps(1) infinite}
  .role{opacity:0;animation:role 12s ease-in-out infinite}
  .role0{opacity:1}
  @keyframes role{0%{opacity:0;transform:translateY(8px)}3%{opacity:1;transform:translateY(0)}22%{opacity:1}26%,100%{opacity:0;transform:translateY(-8px)}}
  .zoom{transform-box:fill-box;transform-origin:50% 38%;animation:zoom 13s ease-in-out infinite alternate}
  @keyframes zoom{from{transform:scale(1)}to{transform:scale(1.07)}}
  .float{animation:float 5.5s ease-in-out infinite alternate}
  @keyframes float{from{transform:translateY(0)}to{transform:translateY(-5px)}}
  .bar{transform-box:fill-box;transform-origin:left center;animation:bar 1.1s cubic-bezier(.22,.8,.3,1) both}
  @keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .shine{animation:shine 5.5s ease-in-out 1.2s both}
  @keyframes shine{from{transform:translateX(-260px) skewX(-18deg);opacity:0}25%{opacity:.14}to{transform:translateX(980px) skewX(-18deg);opacity:0}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}.role{opacity:0}.role0{opacity:1}}
  </style>`;
}

function shell(t, id, h, inner, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${h}" viewBox="0 0 880 ${h}" role="img" aria-label="${esc(title)}">
${defs(t, id, h)}
${css(t)}
<g clip-path="url(#card${id})">
<rect x="24" y="12" width="832" height="${h - 24}" rx="24" fill="${t.card}"/>
<rect x="24" y="12" width="832" height="${h - 24}" rx="24" fill="url(#wash${id})"/>
<circle class="drift1" cx="150" cy="30" r="240" fill="url(#blobV${id})"/>
<circle class="drift2" cx="790" cy="${h - 40}" r="260" fill="url(#blobT${id})"/>
<circle class="drift1" cx="470" cy="${h + 30}" r="200" fill="url(#blobP${id})"/>
${inner}
<rect class="shine" x="0" y="0" width="150" height="${h}" fill="#fff" opacity="0"/>
</g>
<rect x="24.5" y="12.5" width="831" height="${h - 25}" rx="24" fill="none" stroke="${t.line}"/>
<g clip-path="url(#card${id})"><rect x="24" y="12" width="832" height="4" fill="url(#grad${id})"/></g>
</svg>`;
}

function heading(t, kicker, title, note, accent) {
  return `<g class="fu">
  <text x="68" y="74" font-size="11.5" letter-spacing="3.2" font-weight="700" fill="${accent}" class="mono">${kicker}</text>
  <text x="812" y="74" font-size="11.5" letter-spacing="2" text-anchor="end" fill="${t.faint}" class="mono">${note}</text>
  <text x="68" y="112" font-size="32" font-weight="800" letter-spacing="-.5">${title}</text>
  <rect x="68" y="128" width="744" height="1.5" fill="${t.line}"/>
  <rect class="bar" x="68" y="127" width="72" height="3.5" rx="1.75" fill="${accent}" style="animation-delay:.25s"/>
  </g>`;
}

const SOCIALS = [
  ['linkedin', 'LinkedIn', 'in/mananarora1606'],
  ['github', 'GitHub', '@MananArora16'],
  ['x', 'X', '@Manan_Aroraa'],
  ['gmail', 'Email', 'mananarora1606@gmail.com'],
];

function banner(t, mode) {
  const id = 'B' + mode;
  const roles = ['Full-Stack Developer', 'React &amp; Next.js Specialist', 'Vue &amp; Nuxt Engineer', 'Performance-Obsessed UI Builder'];
  const techs = [['react', 'React'], ['nextdotjs', 'Next.js'], ['vuedotjs', 'Vue'], ['nuxt', 'Nuxt'], ['typescript', 'TypeScript'], ['tailwindcss', 'Tailwind']];
  const metrics = [['100K+', 'leads CRM shipped', t.violet], ['90+', 'Lighthouse scores', t.teal], ['-30%', 'JS bundle size', t.peach], ['50+', 'pages, one system', t.blue]];
  const photo = avatar
    ? `<clipPath id="photo${id}"><path d="M532 12 H832 a24 24 0 0 1 24 24 V372 H532 Z"/></clipPath>
       <defs>
         <linearGradient id="fade${id}" x1="0" x2="1"><stop offset="0" stop-color="${t.card}"/><stop offset="1" stop-color="${t.card}" stop-opacity="0"/></linearGradient>
         <linearGradient id="fadeB${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.card}" stop-opacity="0"/><stop offset="1" stop-color="${t.card}"/></linearGradient>
       </defs>
       <g clip-path="url(#photo${id})">
         <image class="zoom" href="${avatar}" x="532" y="12" width="324" height="360" preserveAspectRatio="xMidYMid slice"/>
         <rect x="532" y="12" width="150" height="360" fill="url(#fade${id})"/>
         <rect x="532" y="292" width="324" height="80" fill="url(#fadeB${id})"/>
       </g>`
    : `<g><rect x="556" y="36" width="276" height="312" rx="20" fill="${t.panel}" stroke="${t.line}" stroke-dasharray="6 6"/>
       <circle cx="694" cy="150" r="44" fill="${t.panel2}"/><path d="M612 300 a82 62 0 0 1 164 0 Z" fill="${t.panel2}"/>
       <text x="694" y="330" text-anchor="middle" font-size="14" fill="${t.sub}">Your photo</text></g>`;

  const techTiles = techs.map(([n, label], i) => {
    const x = 68 + i * 74;
    return `<g class="fu float" style="animation-delay:${.55 + i * .09}s,${i * .35}s">
      <rect x="${x}" y="316" width="64" height="56" rx="14" fill="${t.tile}" stroke="${t.line}"/>
      ${icon(n, x + 19, 326, 26, t)}
      <text x="${x + 32}" y="364" text-anchor="middle" font-size="9.5" fill="${t.sub}">${label}</text></g>`;
  }).join('');

  const metricCells = metrics.map(([v, l, c], i) => {
    const x = 68 + i * 189;
    return `<g class="fu" style="animation-delay:${.8 + i * .1}s">
      ${i ? `<line x1="${x - 24}" y1="404" x2="${x - 24}" y2="448" stroke="${t.line}"/>` : ''}
      <text x="${x}" y="428" font-size="27" font-weight="800" fill="${c}">${v}</text>
      <text x="${x}" y="450" font-size="12.5" fill="${t.sub}">${l}</text></g>`;
  }).join('');

  const socialBtns = SOCIALS.map(([n, label, handle], i) => {
    const x = 68 + i * 189;
    return `<g class="fu" style="animation-delay:${1 + i * .1}s">
      <rect x="${x}" y="472" width="177" height="56" rx="14" fill="${t.btn}" stroke="${t.line}"/>
      ${icon(n, x + 16, 488, 24, t)}
      <text x="${x + 52}" y="496" font-size="14" font-weight="700">${label}</text>
      <text x="${x + 52}" y="514" font-size="${handle.length > 22 ? 8.7 : 10.5}" fill="${t.sub}">${handle}</text></g>`;
  }).join('');

  const inner = `${photo}
  <g class="fu"><rect x="68" y="48" width="322" height="30" rx="15" fill="${t.panel}" stroke="${t.line}"/>
    <circle class="pulse" cx="88" cy="63" r="4.5" fill="${t.teal}"/>
    <text x="102" y="67.5" font-size="11" letter-spacing="1.8" font-weight="700" fill="${t.sub}" class="mono">SOFTWARE DEVELOPER @ WEBREINVENT</text></g>
  <text class="fu" x="68" y="122" font-size="19" fill="${t.sub}" style="animation-delay:.1s">Hi, I&#8217;m</text>
  <text class="fu" x="66" y="176" font-size="58" font-weight="800" letter-spacing="-1.2" style="animation-delay:.18s">Manan <tspan fill="url(#grad${id})">Arora</tspan></text>
  <g class="fu" style="animation-delay:.3s">
    ${roles.map((r, i) => `<text class="role role${i}" x="68" y="212" font-size="21" font-weight="700" fill="${t.blue}" style="animation-delay:${i * 3}s">${r}</text>`).join('')}
    <rect class="caret" x="318" y="194" width="3" height="22" fill="${t.teal}"/>
  </g>
  <g class="fu" font-size="15.5" fill="${t.sub}" style="animation-delay:.42s">
    <text x="68" y="246">I build fast, search-friendly web products that</text>
    <text x="68" y="269">scale — component systems, migrations and</text>
    <text x="68" y="292">dashboards used by real teams every day.</text>
  </g>
  ${techTiles}
  <line x1="68" y1="390" x2="812" y2="390" stroke="${t.line}"/>
  ${metricCells}
  ${socialBtns}`;
  return shell(t, id, 564, inner, 'Manan Arora — Software Developer and Full-Stack Developer, 3 years, Gurugram');
}

function about(t, mode) {
  const id = 'A' + mode;
  const paras = [
    ['I&#8217;m a software developer with <tspan font-weight="700" fill="' + t.violet + '">3 years</tspan> of experience building',
     'production web applications in <tspan font-weight="700" fill="' + t.blue + '">React, Next.js, Vue and Nuxt</tspan>.',
     'My work sits where users feel it most — rendering speed,',
     'bundle size, SEO, and component systems that stay',
     'consistent across dozens of pages.'],
    ['At <tspan font-weight="700">Webreinvent</tspan> I build Nuxt 4 platforms on an atomic',
     'library spanning <tspan font-weight="700" fill="' + t.peach + '">50+ pages</tspan>, cutting feature build time by',
     '40% while holding Lighthouse scores above 90. Before',
     'that, at <tspan font-weight="700">Save Max</tspan>, I built the React CRM behind a',
     '<tspan font-weight="700" fill="' + t.teal + '">100,000+ lead</tspan> pipeline — role-based access, audit-logged',
     'transfers and dashboards sales leadership actually used.'],
  ];
  let y = 176;
  const paraSvg = paras.map((lines, pi) => {
    const s = lines.map((l, i) => `<text class="fu" x="68" y="${y + i * 26}" font-size="15.5" fill="${t.sub}" style="animation-delay:${.2 + pi * .25 + i * .07}s">${l}</text>`).join('');
    y += lines.length * 26 + 26;
    return s;
  }).join('');
  const facts = [
    ['CURRENTLY', 'Software Developer, Webreinvent', t.violet],
    ['PREVIOUSLY', 'Frontend Developer, Save Max', t.blue],
    ['EDUCATION', 'B.Tech CSE · 8.37 CGPA', t.teal],
    ['RECOGNITION', 'Top 10 Team Lead, SIH 2023', t.peach],
  ];
  const rail = facts.map(([k, v, c], i) => {
    const fy = 168 + i * 62;
    return `<g class="fu" style="animation-delay:${.35 + i * .12}s">
      <rect class="bar" x="548" y="${fy}" width="4" height="42" rx="2" fill="${c}" style="animation-delay:${.4 + i * .12}s"/>
      <text x="568" y="${fy + 14}" font-size="10.5" letter-spacing="2.2" font-weight="700" fill="${t.faint}" class="mono">${k}</text>
      <text x="568" y="${fy + 38}" font-size="14.5" font-weight="650">${v}</text></g>`;
  }).join('');
  const inner = `${heading(t, 'ABOUT', 'About Me', 'GURUGRAM, INDIA · 3 YEARS', t.violet)}
  ${paraSvg}
  <line x1="524" y1="160" x2="524" y2="440" stroke="${t.line}"/>
  ${rail}`;
  return shell(t, id, 512, inner, 'About Manan Arora');
}

const STACK = [
  ['Frontend', [['react', 'React', 'CRM, dashboards'], ['nextdotjs', 'Next.js', 'SSR, SEO'], ['vuedotjs', 'Vue', 'Composition API'], ['nuxt', 'Nuxt', 'SSR, migrations']]],
  ['UI & State', [['tailwindcss', 'Tailwind CSS', 'Utility-first UI'], ['redux', 'Redux Toolkit', 'State at scale'], ['pinia', 'Pinia', 'Vue state'], ['primevue', 'PrimeVue', 'Component library']]],
  ['Language & Backend', [['typescript', 'TypeScript', 'Typed components'], ['javascript', 'JavaScript', 'ES6+, async data'], ['nodedotjs', 'Node.js', 'APIs, tooling'], ['express', 'Express', 'REST services']]],
  ['Tooling', [['figma', 'Figma', 'Design handoff'], ['vite', 'Vite', 'Build tooling'], ['git', 'Git', 'Version control'], ['githubactions', 'GitHub Actions', 'CI/CD pipelines']]],
];
function stack(t, mode) {
  const id = 'S' + mode;
  let y = 162;
  const groups = STACK.map(([label, items], gi) => {
    const accent = [t.blue, t.violet, t.peach, t.teal][gi];
    const tiles = items.map(([n, name, note], i) => {
      const x = 68 + i * 189;
      return `<g class="fu float" style="animation-delay:${.2 + gi * .14 + i * .07}s,${(gi * 4 + i) * .28}s">
        <rect x="${x}" y="${y + 22}" width="177" height="82" rx="16" fill="${t.tile}" stroke="${t.line}"/>
        ${icon(n, x + 18, y + 38, 28, t)}
        <text x="${x + 18}" y="${y + 86}" font-size="15" font-weight="700">${name}</text>
        <text x="${x + 18}" y="${y + 100}" font-size="11.5" fill="${t.sub}">${note}</text></g>`;
    }).join('');
    const g = `<g class="fu" style="animation-delay:${.15 + gi * .14}s">
      <circle cx="73" cy="${y + 4}" r="4" fill="${accent}"/>
      <text x="88" y="${y + 8}" font-size="11.5" letter-spacing="2.4" font-weight="700" fill="${t.sub}" class="mono">${esc(label.toUpperCase())}</text></g>${tiles}`;
    y += 22 + 82 + 24;
    return g;
  }).join('');
  const inner = `${heading(t, 'TECHNOLOGY', 'Tech Stack', '16 TOOLS · USED IN PRODUCTION', t.teal)}${groups}`;
  return shell(t, id, y + 36, inner, 'Tech stack');
}

const PROJECTS = [
  ['Webreinvent Corporate Website', 'WEB PLATFORM · WEBREINVENT', ['Company site on hybrid SSR/CSR, built on one', 'atomic component system across 50+ pages.'], '90+ Lighthouse', 'sub-2s FCP · feature builds 40% faster', [['nuxt', 'Nuxt 4'], ['vuedotjs', 'Vue'], ['tailwindcss', 'Tailwind'], ['primevue', 'PrimeVue']]],
  ['Toolstation E-Commerce', 'E-COMMERCE · MIGRATION', ['Large storefront migrated from Nuxt 2 to', 'Nuxt 3/4 — Composition API, Pinia state.'], '-30% JS bundle', 'CLS under 0.1 · faster time to interactive', [['nuxt', 'Nuxt'], ['vuedotjs', 'Vue'], ['pinia', 'Pinia'], ['tailwindcss', 'Tailwind']]],
  ['Enterprise CRM Platform', 'INTERNAL TOOL · SAVE MAX', ['Sales CRM with lead pipelines, role-based', 'access and KPI dashboards for leadership.'], '100K+ leads', '+60% agent response · +25% conversion', [['react', 'React'], ['redux', 'Redux Toolkit'], ['typescript', 'TypeScript']]],
  ['Landing Page Builder', 'MARKETING TOOL · SAVE MAX', ['Drag-and-drop builder so marketing could', 'ship campaign pages without a developer.'], '+30% lead capture', '15+ campaign pages · A/B testing hooks', [['react', 'React'], ['nodedotjs', 'Node.js'], ['mongodb', 'MongoDB'], ['javascript', 'JavaScript']]],
];
function projects(t, mode) {
  const id = 'P' + mode;
  const accents = [t.violet, t.blue, t.teal, t.peach];
  const cards = PROJECTS.map(([title, kicker, desc, metric, proof, icons], i) => {
    const x = 68 + (i % 2) * 380, y = 156 + Math.floor(i / 2) * 256;
    const a = accents[i];
    let ix = x + 24;
    const iconRow = icons.map(([n, label]) => {
      const s = `${icon(n, ix, y + 196, 18, t)}<text x="${ix + 24}" y="${y + 210}" font-size="11.5" fill="${t.sub}">${label}</text>`;
      ix += 30 + label.length * 7 + 12;
      return s;
    }).join('');
    return `<g class="fu" style="animation-delay:${.2 + i * .14}s">
      <rect x="${x}" y="${y}" width="364" height="240" rx="18" fill="${t.tile}" stroke="${t.line}"/>
      <rect class="bar" x="${x}" y="${y}" width="364" height="5" rx="2.5" fill="${a}" style="animation-delay:${.3 + i * .14}s"/>
      <text x="${x + 24}" y="${y + 42}" font-size="10.5" letter-spacing="2" font-weight="700" fill="${a}" class="mono">${kicker}</text>
      <text x="${x + 24}" y="${y + 72}" font-size="20" font-weight="800">${title}</text>
      ${desc.map((d, di) => `<text x="${x + 24}" y="${y + 100 + di * 22}" font-size="13.5" fill="${t.sub}">${d}</text>`).join('')}
      <text x="${x + 24}" y="${y + 162}" font-size="26" font-weight="800" fill="${a}">${metric}</text>
      <text x="${x + 24}" y="${y + 182}" font-size="12" fill="${t.faint}">${proof}</text>
      ${iconRow}</g>`;
  }).join('');
  const inner = `${heading(t, 'SELECTED WORK', 'Projects', '4 PROJECTS · REAL OUTCOMES', t.peach)}${cards}`;
  return shell(t, id, 156 + 512 + 44, inner, 'Selected projects');
}

mkdirSync(join(root, 'assets/v6'), { recursive: true });
const sections = [['banner', banner], ['about', about], ['stack', stack], ['projects', projects]];
for (const mode of ['dark', 'light']) {
  for (const [name, fn] of sections) {
    writeFileSync(join(root, `assets/v6/${name}-${mode}.svg`), fn(THEMES[mode], mode));
  }
}
console.log('v6 rendered:', sections.length * 2, 'SVGs, avatar embedded:', !!avatar, '| config:', config.name, config.location);
