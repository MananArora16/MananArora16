// Render Manan Arora's futuristic GitHub profile cards (v2) as animated,
// self-contained SVGs. Node 22+, no dependencies.
// Reads profile/config.json + profile/data.json, writes assets/v2/*.svg
// (light + dark). GitHub strips JavaScript from READMEs, so all motion is
// CSS animation inside the SVG. Entrances play once and stay visible.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'profile/config.json'), 'utf8'));
const data = JSON.parse(readFileSync(join(root, 'profile/data.json'), 'utf8'));
const outDir = join(root, 'assets/v2');
mkdirSync(outDir, { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FONT = "'Segoe UI',system-ui,-apple-system,Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";
const W = 880;

const THEMES = {
  dark: {
    bg1: '#050816', bg2: '#0B1026', panel: 'rgba(255,255,255,0.05)', panel2: 'rgba(255,255,255,0.08)',
    border: 'rgba(148,163,255,0.20)', text: '#F4F7FF', sub: '#9AA7C7',
    cyan: '#22D3EE', violet: '#8B5CF6', mint: '#34F5C5', pink: '#F472B6',
    grid: 'rgba(148,163,255,0.07)', track: 'rgba(148,163,255,0.14)', chip: 'rgba(255,255,255,0.06)'
  },
  light: {
    bg1: '#F6F8FF', bg2: '#EAF0FF', panel: 'rgba(255,255,255,0.75)', panel2: 'rgba(255,255,255,0.95)',
    border: 'rgba(99,102,241,0.22)', text: '#0B1026', sub: '#55607A',
    cyan: '#0891B2', violet: '#7C3AED', mint: '#059669', pink: '#DB2777',
    grid: 'rgba(99,102,241,0.08)', track: 'rgba(99,102,241,0.14)', chip: 'rgba(255,255,255,0.85)'
  }
};
const ACCENTS = ['cyan', 'violet', 'mint', 'pink'];

function css() {
  return `<style>
  text{font-family:${FONT}}
  .mono{font-family:${MONO}}
  .fade{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
  .pop{transform-box:fill-box;transform-origin:center;animation:pop .7s cubic-bezier(.2,.9,.3,1.4) both}
  @keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
  .aurora{animation:drift 16s ease-in-out infinite alternate}
  .aurora2{animation:drift2 20s ease-in-out infinite alternate}
  @keyframes drift{from{transform:translate(0,0)}to{transform:translate(36px,20px)}}
  @keyframes drift2{from{transform:translate(0,0)}to{transform:translate(-30px,26px)}}
  .spin{transform-box:fill-box;transform-origin:center;animation:spin 18s linear infinite}
  .spin-rev{transform-box:fill-box;transform-origin:center;animation:spinrev 26s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes spinrev{to{transform:rotate(-360deg)}}
  .float{animation:floaty 6s ease-in-out infinite alternate}
  @keyframes floaty{from{transform:translateY(-5px)}to{transform:translateY(6px)}}
  .blink{animation:blink 1.1s steps(1) infinite}
  @keyframes blink{0%,55%{opacity:1}56%,100%{opacity:0}}
  .pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.2s ease-in-out infinite}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.75)}}
  .bar{transform-box:fill-box;transform-origin:left center;animation:grow 1.5s cubic-bezier(.2,.7,.2,1) both}
  @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .ticker{animation:tick 26s linear infinite}
  @keyframes tick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  .role{opacity:0;animation:rolecycle 9s ease-in-out infinite}
  .r1{opacity:1}
  @keyframes rolecycle{0%{opacity:0;transform:translateY(10px)}5%,30%{opacity:1;transform:translateY(0)}36%,100%{opacity:0;transform:translateY(-10px)}}
  @media (prefers-reduced-motion:reduce){
    *{animation:none !important}
    .role{opacity:0}.r1{opacity:1}
  }
</style>`;
}

function defs(t, id) {
  return `<defs>
  <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/>
  </linearGradient>
  <linearGradient id="grad${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${t.cyan}"/><stop offset=".55" stop-color="${t.violet}"/><stop offset="1" stop-color="${t.pink}"/>
  </linearGradient>
  <linearGradient id="gradMint${id}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${t.mint}"/><stop offset="1" stop-color="${t.cyan}"/>
  </linearGradient>
  <radialGradient id="orb${id}" cx=".35" cy=".3" r=".9">
    <stop offset="0" stop-color="${t.cyan}" stop-opacity=".55"/>
    <stop offset=".55" stop-color="${t.violet}" stop-opacity=".35"/>
    <stop offset="1" stop-color="${t.violet}" stop-opacity=".08"/>
  </radialGradient>
  <pattern id="grid${id}" width="44" height="44" patternUnits="userSpaceOnUse">
    <path d="M44 0H0V44" fill="none" stroke="${t.grid}" stroke-width="1"/>
  </pattern>
  <filter id="blur${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="46"/></filter>
  <clipPath id="clip${id}"><rect width="100%" height="100%" rx="24"/></clipPath>
</defs>`;
}

function shell(t, id, h, body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
${css()}
${defs(t, id)}
<g clip-path="url(#clip${id})">
  <rect width="${W}" height="${h}" fill="url(#bg${id})"/>
  <ellipse class="aurora" cx="120" cy="-30" rx="300" ry="170" fill="${t.cyan}" opacity=".20" filter="url(#blur${id})"/>
  <ellipse class="aurora2" cx="790" cy="${h + 20}" rx="320" ry="180" fill="${t.violet}" opacity=".22" filter="url(#blur${id})"/>
  <ellipse class="aurora" cx="700" cy="-60" rx="220" ry="130" fill="${t.pink}" opacity=".12" filter="url(#blur${id})"/>
  <rect width="${W}" height="${h}" fill="url(#grid${id})"/>
  ${body}
</g>
<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="23" fill="none" stroke="url(#grad${id})" stroke-opacity=".45" stroke-width="1.5"/>
</svg>
`;
}

function sectionHead(t, id, num, label, heading, sub = '') {
  return `
  <g class="fade">
    <rect x="48" y="38" width="34" height="4" rx="2" fill="url(#grad${id})"/>
    <text x="94" y="47" font-size="12.5" font-weight="700" letter-spacing="3" fill="${t.cyan}">${num} · ${esc(label)}</text>
    <text x="48" y="92" font-size="31" font-weight="800" letter-spacing="-.5" fill="${t.text}">${esc(heading)}</text>
    ${sub ? `<text x="48" y="120" font-size="16" fill="${t.sub}">${esc(sub)}</text>` : ''}
  </g>`;
}

const chipW = (s, fs = 15) => Math.round(40 + s.length * fs * 0.58);
function chip(t, x, y, s, accent, delay, fs = 15) {
  const w = chipW(s, fs);
  return `<g class="pop" style="animation-delay:${delay}s">
    <rect x="${x}" y="${y}" width="${w}" height="36" rx="18" fill="${t.chip}" stroke="${t.border}"/>
    <circle cx="${x + 19}" cy="${y + 18}" r="4.5" fill="${accent}"/>
    <text x="${x + 31}" y="${y + 23}" font-size="${fs}" font-weight="600" fill="${t.text}">${esc(s)}</text>
  </g>`;
}

/* ---------------- HERO ---------------- */
function hero(t, id) {
  const roles = config.heroRoles || ['Frontend Engineer', 'Nuxt & React Specialist', 'Performance-obsessed UI Builder'];
  const impact = config.impact || [
    ['100K+', 'leads CRM shipped'], ['-30%', 'bundle size'], ['40%', 'faster features'], ['sub-2s', 'First Contentful Paint']
  ];
  const chips = ['Panipat, India', '2+ years experience', 'Lighthouse 90+'];
  let cx = 48;
  const chipSvg = chips.map((c, i) => {
    const s = chip(t, cx, 248, c, t[ACCENTS[i % 4]], 0.55 + i * 0.12, 14.5);
    cx += chipW(c, 14.5) + 10;
    return s;
  }).join('');
  const roleSvg = roles.map((r, i) =>
    `<text class="mono role r${i + 1}" style="animation-delay:${i * 3}s" x="48" y="186" font-size="23" font-weight="600" fill="${t.cyan}">&gt; ${esc(r)}<tspan class="blink" fill="${t.mint}">_</tspan></text>`
  ).join('');
  const impactSvg = impact.map(([v, l], i) => {
    const x = 48 + i * 196;
    return `<g class="fade" style="animation-delay:${0.75 + i * 0.12}s">
      ${i ? `<line x1="${x - 18}" y1="308" x2="${x - 18}" y2="338" stroke="${t.border}"/>` : ''}
      <text x="${x}" y="326" font-size="21" font-weight="800" fill="url(#grad${id})">${esc(v)}</text>
      <text x="${x}" y="343" font-size="12" fill="${t.sub}">${esc(l)}</text>
    </g>`;
  }).join('');
  const body = `
  <g class="fade">
    <rect x="48" y="36" width="356" height="34" rx="17" fill="${t.panel}" stroke="${t.border}"/>
    <circle class="pulse" cx="70" cy="53" r="5" fill="${t.mint}"/>
    <text x="84" y="58" font-size="12.5" font-weight="700" letter-spacing="2.2" fill="${t.text}">SOFTWARE DEVELOPER @ WEBREINVENT</text>
  </g>
  <text class="fade" style="animation-delay:.12s" x="46" y="142" font-size="64" font-weight="800" letter-spacing="-1.5" fill="${t.text}">MANAN <tspan fill="url(#grad${id})">ARORA</tspan></text>
  ${roleSvg}
  <text class="fade" style="animation-delay:.35s" x="48" y="218" font-size="17" fill="${t.sub}">I build fast, SEO-optimised web products — pixel-perfect UI,</text>
  <text class="fade" style="animation-delay:.42s" x="48" y="240" font-size="17" fill="${t.sub}">atomic component systems and Core Web Vitals that stay green.</text>
  ${chipSvg}
  <g class="float">
    <circle cx="712" cy="152" r="86" fill="url(#orb${id})" stroke="${t.border}"/>
    <circle cx="712" cy="152" r="64" fill="${t.panel}" stroke="${t.border}"/>
    <text x="712" y="170" text-anchor="middle" font-size="46" font-weight="800" letter-spacing="1" fill="url(#grad${id})">MA</text>
    <text class="mono" x="712" y="196" text-anchor="middle" font-size="11" letter-spacing="3" fill="${t.sub}">EST. 2023</text>
  </g>
  <g class="spin"><circle cx="712" cy="152" r="104" fill="none" stroke="${t.cyan}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 10"/><circle cx="712" cy="48" r="6" fill="${t.cyan}"/><circle cx="816" cy="152" r="4" fill="${t.mint}"/></g>
  <g class="spin-rev"><ellipse cx="712" cy="152" rx="122" ry="46" fill="none" stroke="${t.violet}" stroke-opacity=".4" stroke-width="1.5" transform="rotate(-18 712 152)"/><circle cx="596" cy="188" r="5" fill="${t.pink}"/></g>
  <rect x="32" y="296" width="816" height="52" rx="16" fill="${t.panel}" stroke="${t.border}"/>
  ${impactSvg}`;
  return shell(t, id, 364, body, 'Manan Arora — Software Developer at Webreinvent Technologies. Frontend engineer specialising in React, Next.js, Vue and Nuxt, based in Panipat, India.');
}

/* ---------------- CAREER ---------------- */
function career(t, id) {
  const items = config.career || [
    { years: '2025 — Now', role: 'Software Developer', org: 'Webreinvent Technologies', desc: ['Nuxt 4 / Vue 3 platforms, atomic component library across 50+ pages,', 'Lighthouse 90+ and Nuxt 2 to 3/4 migrations cutting bundle size 30%.'] },
    { years: '2024 — 2025', role: 'Frontend Developer', org: 'Save Max Real Estate', desc: ['React + Redux CRM for 100,000+ leads with RBAC and analytics;', 'agent response efficiency +60%, lead conversion +25%.'] },
    { years: '2023 — 2024', role: 'Frontend Developer Intern', org: 'Save Max Real Estate', desc: ['10+ landing pages (+30% lead generation), reusable UI library,', 'page performance +45%, drag-and-drop landing page builder.'] },
    { years: 'Education', role: 'B.Tech, Computer Science', org: 'Kurukshetra University · CGPA 8.37', desc: ['President, Literary Club · Head Placement Coordinator.'] },
    { years: 'Achievement', role: 'Top 10 Team Lead', org: 'Smart India Hackathon 2023', desc: ['Led a team to a top-10 finish at India\'s national hackathon.'] }
  ];
  const top = 148, step = 72;
  const rows = items.map((it, i) => {
    const y = top + i * step;
    const accent = t[ACCENTS[i % 4]];
    return `<g class="fade" style="animation-delay:${0.15 + i * 0.14}s">
      <text class="mono" x="176" y="${y + 6}" text-anchor="end" font-size="13.5" font-weight="700" fill="${accent}">${esc(it.years)}</text>
      <circle cx="204" cy="${y}" r="7" fill="${t.bg2}" stroke="${accent}" stroke-width="3"/>
      <text x="236" y="${y + 7}" font-size="20" font-weight="750" fill="${t.text}">${esc(it.role)} <tspan font-size="16" font-weight="600" fill="${accent}">· ${esc(it.org)}</tspan></text>
      ${it.desc.map((d, j) => `<text x="236" y="${y + 31 + j * 21}" font-size="15" fill="${t.sub}">${esc(d)}</text>`).join('')}
    </g>`;
  }).join('');
  const h = top + items.length * step + 18;
  const body = `${sectionHead(t, id, '01', 'CAREER', 'The journey so far')}
  <line x1="204" y1="${top - 6}" x2="204" y2="${top + (items.length - 1) * step + 6}" stroke="url(#grad${id})" stroke-width="2.5" stroke-linecap="round" opacity=".65"/>
  ${rows}`;
  return shell(t, id, h, body, 'Career timeline: Software Developer at Webreinvent Technologies since 2025, previously Frontend Developer and Intern at Save Max Real Estate, B.Tech CSE Kurukshetra University, Top 10 Team Lead at Smart India Hackathon 2023.');
}

/* ---------------- STACK ---------------- */
function stack(t, id) {
  const groups = config.stackGroups || [
    ['Core', ['React', 'Next.js', 'Vue', 'Nuxt', 'TypeScript']],
    ['UI & State', ['Tailwind CSS', 'Redux Toolkit', 'Pinia', 'PrimeVue', 'Material UI']],
    ['Backend & APIs', ['Node.js', 'Express', 'REST APIs', 'MongoDB']],
    ['Craft', ['Performance', 'SEO', 'Accessibility', 'Figma', 'CI/CD']]
  ];
  let y = 140;
  let delay = 0.15;
  const rows = groups.map(([label, items], gi) => {
    let x = 216, rowY = y, maxY = y;
    const chips = items.map((s) => {
      const w = chipW(s);
      if (x + w > 832) { x = 216; rowY += 46; }
      const out = chip(t, x, rowY, s, t[ACCENTS[gi % 4]], delay);
      delay += 0.06;
      x += w + 10;
      maxY = Math.max(maxY, rowY);
      return out;
    }).join('');
    const labelSvg = `<text class="fade" style="animation-delay:${0.1 + gi * 0.1}s" x="48" y="${y + 24}" font-size="13" font-weight="700" letter-spacing="2" fill="${t[ACCENTS[gi % 4]]}">${esc(label.toUpperCase())}</text>`;
    y = maxY + 58;
    return labelSvg + chips;
  }).join('');
  const tickerItems = ['REACT', 'NEXT.JS', 'VUE', 'NUXT', 'TYPESCRIPT', 'TAILWIND', 'REDUX TOOLKIT', 'PINIA', 'NODE.JS', 'CORE WEB VITALS', 'SSR / SSG', 'ACCESSIBILITY'];
  const seq = tickerItems.map((s) => `${s}  •  `).join('');
  const tickerY = y + 6;
  const h = tickerY + 52;
  const body = `${sectionHead(t, id, '02', 'TECH STACK', 'Tools I ship with', 'A focused stack, chosen for speed, SEO and maintainable UI systems.')}
  ${rows}
  <rect x="32" y="${tickerY}" width="816" height="40" rx="20" fill="${t.panel}" stroke="${t.border}"/>
  <g clip-path="url(#clip${id})">
    <g class="ticker">
      <text class="mono" x="48" y="${tickerY + 26}" font-size="13.5" font-weight="700" letter-spacing="2.5" fill="${t.sub}">${esc(seq)}</text>
      <text class="mono" x="${48 + seq.length * 10.6}" y="${tickerY + 26}" font-size="13.5" font-weight="700" letter-spacing="2.5" fill="${t.sub}">${esc(seq)}</text>
    </g>
  </g>`;
  return shell(t, id, h, body, 'Tech stack: React, Next.js, Vue, Nuxt, TypeScript, Tailwind CSS, Redux Toolkit, Pinia, PrimeVue, Material UI, Node.js, Express, REST APIs, MongoDB, performance, SEO, accessibility, Figma and CI/CD.');
}

/* ---------------- PROJECTS ---------------- */
function projects(t, id) {
  const items = (config.projects || []).slice(0, 4);
  const descs = {
    'Webreinvent Corporate Website': ['Company site with hybrid SSR/CSR, atomic', 'components and centralised PrimeVue theming.'],
    'Toolstation E-Commerce': ['Large-scale storefront rebuilt on the', 'Composition API with modular Pinia stores.'],
    'Enterprise CRM Platform': ['Lead pipeline, role-based access, audit', 'trails and real-time analytics dashboards.'],
    'Landing Page Builder': ['No-code drag-and-drop builder so marketing', 'ships campaign pages without developers.']
  };
  const cards = items.map((p, i) => {
    const x = 48 + (i % 2) * 400, y = 140 + Math.floor(i / 2) * 184;
    const accent = t[ACCENTS[i % 4]];
    const desc = descs[p.name] || [p.detail];
    return `<g class="fade" style="animation-delay:${0.15 + i * 0.13}s">
      <rect x="${x}" y="${y}" width="384" height="168" rx="20" fill="${t.panel}" stroke="${t.border}"/>
      <rect x="${x}" y="${y}" width="384" height="5" rx="2.5" fill="${accent}" opacity=".85"/>
      <text class="mono" x="${x + 26}" y="${y + 42}" font-size="13" font-weight="700" letter-spacing="2" fill="${accent}">0${i + 1}</text>
      <circle cx="${x + 348}" cy="${y + 36}" r="5" fill="${accent}"/>
      <text x="${x + 26}" y="${y + 72}" font-size="20.5" font-weight="780" fill="${t.text}">${esc(p.name)}</text>
      <text class="mono" x="${x + 26}" y="${y + 96}" font-size="12.5" fill="${accent}">${esc(p.detail)}</text>
      ${desc.map((d, j) => `<text x="${x + 26}" y="${y + 116 + j * 20}" font-size="14.5" fill="${t.sub}">${esc(d)}</text>`).join('')}
      <circle cx="${x + 31}" cy="${y + 150}" r="4" fill="${accent}"/><text x="${x + 44}" y="${y + 155}" font-size="14.5" font-weight="700" fill="${t.text}">${esc(p.metric)}</text>
    </g>`;
  }).join('');
  const body = `${sectionHead(t, id, '03', 'SELECTED WORK', 'Things I have built', 'Production work across corporate sites, e-commerce and enterprise tools.')}
  ${cards}`;
  return shell(t, id, 140 + 2 * 184 + 24, body, 'Selected work: Webreinvent Corporate Website, Toolstation E-Commerce, Enterprise CRM Platform and Landing Page Builder, with their stacks and impact metrics.');
}

/* ---------------- STATS ---------------- */
function stats(t, id) {
  const s = data.stats || {};
  const tiles = [
    [s.publicRepos ?? 0, 'public repos'], [s.followers ?? 0, 'followers'],
    [s.following ?? 0, 'following'], [s.stars ?? 0, 'stars earned']
  ];
  const tileSvg = tiles.map(([v, l], i) => {
    const x = 48 + (i % 2) * 172, y = 140 + Math.floor(i / 2) * 104;
    return `<g class="fade" style="animation-delay:${0.15 + i * 0.11}s">
      <rect x="${x}" y="${y}" width="156" height="90" rx="18" fill="${t.panel}" stroke="${t.border}"/>
      <text x="${x + 22}" y="${y + 48}" font-size="36" font-weight="800" fill="url(#grad${id})">${esc(v)}</text>
      <text x="${x + 22}" y="${y + 72}" font-size="13.5" fill="${t.sub}">${esc(l)}</text>
    </g>`;
  }).join('');
  const langs = [...(data.languages || [])].sort((a, b) => b.percent - a.percent).slice(0, 4);
  const langSvg = langs.map((l, i) => {
    const y = 174 + i * 50;
    const bw = Math.max(10, Math.round(300 * (l.percent / 100)));
    return `<g class="fade" style="animation-delay:${0.25 + i * 0.12}s">
      <circle cx="452" cy="${y - 5}" r="5" fill="${t[ACCENTS[i % 4]]}"/>
      <text x="468" y="${y}" font-size="16" font-weight="650" fill="${t.text}">${esc(l.name)}</text>
      <text class="mono" x="832" y="${y}" text-anchor="end" font-size="15" font-weight="700" fill="${t[ACCENTS[i % 4]]}">${esc(l.percent)}%</text>
      <rect x="452" y="${y + 12}" width="380" height="10" rx="5" fill="${t.track}"/>
      <rect class="bar" style="animation-delay:${0.35 + i * 0.14}s" x="452" y="${y + 12}" width="${Math.round(380 * l.percent / 100)}" height="10" rx="5" fill="${t[ACCENTS[i % 4]]}"/>
    </g>`;
  }).join('');
  const body = `${sectionHead(t, id, '04', 'GITHUB', 'GitHub, in numbers', 'Real numbers from the GitHub API — refreshed by GitHub Actions.')}
  ${tileSvg}
  <line x1="412" y1="140" x2="412" y2="334" stroke="${t.border}"/>
  <text x="452" y="148" font-size="13" font-weight="700" letter-spacing="2.5" fill="${t.sub}">TOP LANGUAGES</text>
  ${langSvg}`;
  return shell(t, id, 368, body, `GitHub stats for ${config.username}: ${s.publicRepos} public repositories, ${s.followers} followers, ${s.following} following, ${s.stars} stars. Top languages: ${langs.map(l => `${l.name} ${l.percent}%`).join(', ')}.`);
}

/* ---------------- FOOTER ---------------- */
function footer(t, id) {
  const body = `
  <g class="fade">
    <text x="584" y="76" text-anchor="end" font-size="38" font-weight="800" letter-spacing="-.5" fill="${t.text}">Let’s build something</text><text x="596" y="76" font-size="38" font-weight="800" letter-spacing="-.5" fill="url(#grad${id})">fast.</text>
    <text x="440" y="108" text-anchor="middle" font-size="16.5" fill="${t.sub}">Frontend architecture · Performance · Product UI — Panipat, India</text>
    <text class="mono" x="440" y="146" text-anchor="middle" font-size="14.5" fill="${t.mint}">$ git push origin main<tspan class="blink">_</tspan> <tspan fill="${t.sub}">— everything up-to-date</tspan></text>
  </g>
  <circle class="pulse" cx="120" cy="88" r="5" fill="${t.cyan}"/>
  <circle class="pulse" cx="760" cy="88" r="5" fill="${t.pink}" style="animation-delay:.7s"/>`;
  return shell(t, id, 184, body, 'Let’s build something fast. Frontend architecture, performance and product UI, from Panipat, India.');
}

/* ---------------- SOCIAL BUTTONS ---------------- */
function socialIcon(t, kind, cx, cy) {
  const c = t.cyan;
  if (kind === 'linkedin') return `<rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" rx="5" fill="${c}"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="${t.bg1}">in</text>`;
  if (kind === 'x') return `<path d="M${cx - 9} ${cy - 10} L${cx + 9} ${cy + 10} M${cx + 9} ${cy - 10} L${cx - 9} ${cy + 10}" stroke="${t.text}" stroke-width="3.4" stroke-linecap="round"/>`;
  if (kind === 'email') return `<rect x="${cx - 12}" y="${cy - 8}" width="24" height="17" rx="3" fill="none" stroke="${t.mint}" stroke-width="2.4"/><path d="M${cx - 12} ${cy - 6} L${cx} ${cy + 3} L${cx + 12} ${cy - 6}" fill="none" stroke="${t.mint}" stroke-width="2.4" stroke-linecap="round"/>`;
  // github: simple cat-head glyph
  return `<polygon points="${cx - 11},${cy - 4} ${cx - 12},${cy - 14} ${cx - 3},${cy - 9}" fill="${t.violet}"/><polygon points="${cx + 11},${cy - 4} ${cx + 12},${cy - 14} ${cx + 3},${cy - 9}" fill="${t.violet}"/><circle cx="${cx}" cy="${cy + 1}" r="12" fill="${t.violet}"/><circle cx="${cx - 4.5}" cy="${cy}" r="1.9" fill="${t.bg1}"/><circle cx="${cx + 4.5}" cy="${cy}" r="1.9" fill="${t.bg1}"/><path d="M${cx - 4} ${cy + 6} Q${cx} ${cy + 9} ${cx + 4} ${cy + 6}" fill="none" stroke="${t.bg1}" stroke-width="1.8" stroke-linecap="round"/>`;
}
function social(t, id, kind, label, handle) {
  const w = 216, h = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}: ${esc(handle)}">
<title>${esc(label)}: ${esc(handle)}</title>
${css()}
${defs(t, id)}
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="28" fill="url(#bg${id})" stroke="url(#grad${id})" stroke-opacity=".55" stroke-width="1.5"/>
<circle cx="30" cy="28" r="19" fill="${t.panel2}" stroke="${t.border}"/>
${socialIcon(t, kind, 30, 28)}
<text x="58" y="26" font-size="15" font-weight="750" fill="${t.text}">${esc(label)}</text>
<text x="58" y="43" font-size="${handle.length > 20 ? 10.6 : 11.5}" fill="${t.sub}">${esc(handle)}</text>
</svg>
`;
}

/* ---------------- MAIN ---------------- */
const CARDS = { hero, career, stack, projects, stats, footer };
const SOCIALS = [
  ['linkedin', 'LinkedIn', 'in/mananarora1606'],
  ['github', 'GitHub', '@MananArora16'],
  ['x', 'X', '@Manan_Aroraa'],
  ['email', 'Email', 'mananarora1606@gmail.com']
];
let count = 0;
for (const [name, fn] of Object.entries(CARDS)) {
  for (const [themeName, t] of Object.entries(THEMES)) {
    const svg = fn(t, `${name}${themeName}`);
    if (!svg.startsWith('<svg') || !svg.trimEnd().endsWith('</svg>')) throw new Error(`Bad SVG: ${name}-${themeName}`);
    if (/https?:\/\//.test(svg.replace('http://www.w3.org/2000/svg', ''))) throw new Error(`External ref in ${name}-${themeName}`);
    writeFileSync(join(outDir, `${name}-${themeName}.svg`), svg);
    count++;
  }
}
for (const [kind, label, handle] of SOCIALS) {
  for (const [themeName, t] of Object.entries(THEMES)) {
    writeFileSync(join(outDir, `social-${kind}-${themeName}.svg`), social(t, `social${kind}${themeName}`, kind, label, handle));
    count++;
  }
}
console.log(`Rendered ${count} v2 SVGs into assets/v2/`);
