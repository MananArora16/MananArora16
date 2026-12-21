// Renders the v4 editorial GitHub profile assets (assets/v4/*.svg).
// Flat solid colours only: no gradients, no glow, no glass. Real brand icons
// come from profile/icons.mjs. Reads profile/config.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS, LINKEDIN } from "./icons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "profile/config.json"), "utf8"));
const outDir = join(root, "assets/v4");
mkdirSync(outDir, { recursive: true });

const W = 880;
const PAD = 44;
const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";
const SERIF = "Georgia,'Times New Roman',serif";

// Nord palette (flat solids only): Polar Night, Snow Storm, Frost, Aurora.
const THEMES = {
  light: {
    bg: "#ECEFF4", panel: "#F4F6FA", ink: "#2E3440", sub: "#4C566A",
    line: "#CBD5E4", ghost: "#AEBBD0",
    accents: { hero: "#5E81AC", summary: "#96719F", career: "#5E81AC", stack: "#4E7E7D", work: "#A85D44" },
  },
  dark: {
    bg: "#242933", panel: "#2E3440", ink: "#ECEFF4", sub: "#A9B4C6",
    line: "#434C5E", ghost: "#4C566A",
    accents: { hero: "#88C0D0", summary: "#B48EAD", career: "#88C0D0", stack: "#8FBCBB", work: "#D08770" },
  },
};

const BRAND = {
  react: ["#087EA4", "#61DAFB"], nextdotjs: ["ink", "ink"],
  vuedotjs: ["#2F9E6E", "#42B883"], nuxt: ["#00A35C", "#00DC82"],
  typescript: ["#3178C6", "#4C9BE8"], javascript: ["#C7A600", "#F7DF1E"],
  tailwindcss: ["#0899B8", "#38BDF8"], redux: ["#764ABC", "#9D7BD8"],
  pinia: ["#C79A00", "#FFD859"], nodedotjs: ["#4C8C3F", "#6FBF5A"],
  express: ["ink", "ink"], mongodb: ["#3E9142", "#5FBF63"],
  figma: ["#F24E1E", "#F24E1E"], vite: ["#646CFF", "#8B90FF"],
  git: ["#F05032", "#F05032"], githubactions: ["#2088FF", "#4CA3FF"],
  mui: ["#007FFF", "#3399FF"], primevue: ["#2F9E6E", "#41B883"],
  github: ["ink", "ink"], x: ["ink", "ink"], gmail: ["#EA4335", "#EA4335"],
  html5: ["#E34F26", "#E34F26"], css: ["#1572B6", "#4CA3D8"],
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const brand = (key, mode, t) => {
  const c = (BRAND[key] || ["ink", "ink"])[mode === "dark" ? 1 : 0];
  return c === "ink" ? t.ink : c;
};
const icon = (key, x, y, size, mode, t) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${ICONS[key]}" fill="${brand(key, mode, t)}"/></g>`;
const linkedinIcon = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size / LINKEDIN.viewBox})"><path d="${LINKEDIN.bg}" fill="#0076b2"/><path d="${LINKEDIN.fg}" fill="#fff"/></g>`;
// Small icon + mono label chips laid out left to right; returns svg string.
function iconRow(items, x, y, mode, t, size = 18) {
  let b = "", cx = x;
  for (const [key, label] of items) {
    b += icon(key, cx, y, size, mode, t);
    b += text(cx + size + 7, y + size - 4, esc(label), { size: 11, fill: t.sub, font: MONO });
    cx += size + 7 + label.length * 6.7 + 22;
  }
  return b;
}

const CSS = `
  .fade{animation:up .65s ease both}
  .rule{transform-origin:left center;animation:draw .9s ease both}
  .draw{transform-box:fill-box;transform-origin:left center;animation:draw .9s ease both}
  .drawy{transform-box:fill-box;transform-origin:center top;animation:drawy .8s ease both}
  .blink{animation:blink 1.6s steps(1) infinite}
  .pulse{animation:pulse 2s ease-in-out infinite}
  @keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes drawy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes blink{0%,55%{opacity:1}56%,100%{opacity:0}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
  @media (prefers-reduced-motion: reduce){*{animation:none !important}}
`;
const delay = (s) => ` style="animation-delay:${s}s"`;

function svg(w, h, mode, title, body) {
  const t = THEMES[mode];
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${CSS}</style>
<rect width="${w}" height="${h}" fill="${t.bg}"/>
${body}
</svg>
`;
  if (/linearGradient|radialGradient|https?:\/\//.test(out.replace('xmlns="http://www.w3.org/2000/svg"', ""))) {
    throw new Error(`External reference or gradient in ${title}`);
  }
  return out;
}
const text = (x, y, s, { size = 14, fill, weight = 400, font = SANS, ls = 0, anchor = "start", cls = "", d = null, style = "" } = {}) => {
  const styles = [style, d !== null ? `animation-delay:${d}s` : ""].filter(Boolean).join(";");
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}"${ls ? ` letter-spacing="${ls}"` : ""}${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${cls ? ` class="${cls}"` : ""}${styles ? ` style="${styles}"` : ""}>${s}</text>`;
};
const hline = (x1, x2, y, t, cls = "", d = null) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${t.line}" stroke-width="1"${cls ? ` class="${cls}"` : ""}${d !== null ? delay(d) : ""}/>`;
const ghost = (x, y, s, size, t, d = 0) =>
  `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="800" fill="none" stroke="${t.ghost}" stroke-width="1.3" letter-spacing="-2" class="fade"${delay(d)}>${s}</text>`;

/* ---------------- Hero / personal card ---------------- */
function hero(mode) {
  const t = THEMES[mode];
  const A = t.accents.hero;
  const metrics = [
    ["100K+", "leads CRM shipped"],
    ["90+", "Lighthouse scores"],
    ["-30%", "JS bundle size"],
    ["2+ yrs", "production experience"],
  ];
  let b = "";
  // Masthead strip
  b += text(PAD, 42, "MANAN ARORA — SOFTWARE DEVELOPER", { size: 12, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0 });
  b += text(W - PAD, 42, "PANIPAT, INDIA · IST", { size: 12, fill: t.sub, font: MONO, ls: 2, anchor: "end", cls: "fade", d: 0 });
  b += `<rect x="${PAD}" y="56" width="${W - PAD * 2}" height="2" fill="${t.ink}" class="draw"${delay(0.05)}/>`;
  b += `<rect x="${PAD}" y="56" width="120" height="2" fill="${A}" class="draw"${delay(0.35)}/>`;
  // Left: name / role / statement / index
  b += `<g class="fade"${delay(0.12)}>${text(PAD - 2, 146, `Manan Arora<tspan fill="${A}">.</tspan>`, { size: 66, fill: t.ink, weight: 750, ls: -2 })}</g>`;
  b += text(PAD, 184, "Frontend / Full-Stack Developer", { size: 20, fill: t.ink, weight: 600, cls: "fade", d: 0.22 });
  b += text(PAD, 210, "REACT · NEXT.JS · VUE · NUXT", { size: 12.5, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0.3 });
  b += `<rect x="${PAD}" y="232" width="10" height="10" fill="${A}" class="blink"/>`;
  b += text(PAD + 20, 242, "I build fast, search-friendly web products —", { size: 14.5, fill: t.sub, cls: "fade", d: 0.38 });
  b += text(PAD + 20, 264, "component systems, migrations, dashboards.", { size: 14.5, fill: t.sub, cls: "fade", d: 0.44 });
  const index = [["01", "Career"], ["02", "Stack"], ["03", "Selected work"]];
  let ix = PAD;
  index.forEach(([n, label], i) => {
    b += `<g class="fade"${delay(0.52 + i * 0.08)}>`;
    b += text(ix, 308, n, { size: 12, fill: A, font: MONO, weight: 700 });
    b += text(ix + 26, 308, label.toUpperCase(), { size: 11.5, fill: t.ink, font: MONO, ls: 1.4 });
    b += `</g>`;
    ix += 26 + label.length * 8.6 + 30;
  });
  // Right: personal card
  const cx = 544, cw = W - PAD - cx, cy = 76, ch = 272;
  b += `<g class="fade"${delay(0.2)}>`;
  b += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="3" fill="${t.panel}" stroke="${t.line}"/>`;
  b += `<rect x="${cx}" y="${cy}" width="${cw}" height="4" fill="${A}"/>`;
  b += `<rect x="${cx + 18}" y="${cy + 20}" width="46" height="46" fill="${t.ink}"/>`;
  b += text(cx + 41, cy + 50, "MA", { size: 19, fill: t.bg, weight: 800, anchor: "middle", ls: 0.5 });
  b += text(cx + 78, cy + 40, "Manan Arora", { size: 16.5, fill: t.ink, weight: 700 });
  b += text(cx + 78, cy + 60, "Software Developer", { size: 12.5, fill: t.sub });
  b += hline(cx + 18, cx + cw - 18, cy + 82, t);
  const rows = [
    ["NOW", ["Software Developer at", "Webreinvent — Nuxt 4 platforms."]],
    ["BEFORE", ["CRM at Save Max — 100K+", "lead sales pipeline."]],
    ["FOCUS", ["Performance, SEO,", "component systems."]],
  ];
  let ry = cy + 104;
  rows.forEach(([label, lines]) => {
    b += text(cx + 18, ry, label, { size: 10.5, fill: A, font: MONO, ls: 1.8, weight: 700 });
    lines.forEach((line, li) => {
      b += text(cx + 82, ry + li * 17, esc(line), { size: 12.8, fill: t.ink, weight: li === 0 ? 550 : 400 });
    });
    ry += lines.length * 17 + 15;
  });
  b += hline(cx + 18, cx + cw - 18, cy + ch - 34, t);
  b += text(cx + 18, cy + ch - 13, "29.39° N, 76.96° E", { size: 11, fill: t.sub, font: MONO });
  b += `<circle cx="${cx + cw - 124}" cy="${cy + ch - 17}" r="4" fill="${A}" class="pulse"/>`;
  b += text(cx + cw - 18, cy + ch - 13, "WEBREINVENT", { size: 11, fill: t.ink, font: MONO, ls: 1.4, anchor: "end", weight: 600 });
  b += `</g>`;
  // Metrics row
  b += hline(PAD, W - PAD, 372, t, "rule", 0.55);
  metrics.forEach(([v, label], i) => {
    const x = PAD + i * 198;
    if (i > 0) b += `<line x1="${x - 24}" y1="388" x2="${x - 24}" y2="428" stroke="${t.line}"/>`;
    b += `<g class="fade"${delay(0.6 + i * 0.08)}>`;
    b += text(x, 408, esc(v), { size: 27, fill: t.ink, weight: 700, ls: -0.5 });
    b += text(x, 428, esc(label), { size: 12, fill: t.sub });
    b += `</g>`;
  });
  return svg(W, 456, mode, "Manan Arora — Software Developer at Webreinvent Technologies, Panipat, India. Frontend and full-stack developer: React, Next.js, Vue, Nuxt. Now building Nuxt 4 enterprise platforms; before, a CRM at Save Max running 100K+ leads. 90+ Lighthouse, JS bundle down 30%, 2+ years in production.", b);
}

/* ---------------- Section heading bands ---------------- */
function head(mode, numeral, kicker, title, note, accentKey) {
  const t = THEMES[mode];
  const A = t.accents[accentKey];
  let b = "";
  b += ghost(PAD - 4, 94, numeral, 86, t, 0);
  b += text(158, 40, esc(kicker), { size: 11.5, fill: A, font: MONO, ls: 2.4, weight: 700, cls: "fade", d: 0.08 });
  b += text(156, 82, esc(title), { size: 38, fill: t.ink, weight: 750, ls: -1, cls: "fade", d: 0.14 });
  b += `<rect x="${W - PAD - 10}" y="28" width="10" height="10" fill="${A}" class="fade"${delay(0.2)}/>`;
  b += text(W - PAD - 22, 38, esc(note), { size: 11.5, fill: t.sub, font: MONO, ls: 1.6, anchor: "end", cls: "fade", d: 0.2 });
  b += `<rect x="${PAD}" y="106" width="${W - PAD * 2}" height="2" fill="${t.ink}" class="draw"${delay(0.1)}/>`;
  b += `<rect x="${PAD}" y="106" width="120" height="2" fill="${A}" class="draw"${delay(0.45)}/>`;
  return svg(W, 122, mode, `${title} — ${note.toLowerCase()}`, b);
}

/* ---------------- Professional summary ---------------- */
function summary(mode) {
  const t = THEMES[mode];
  const A = t.accents.summary;
  const s = config.summaryV4;
  let b = "";
  s.statement.forEach((line, i) => {
    b += text(PAD, 62 + i * 40, esc(line), { size: 31, fill: t.ink, font: SERIF, style: "font-style:italic", cls: "fade", d: 0.05 + i * 0.1 });
  });
  b += text(PAD, 142, esc(s.accent), { size: 31, fill: A, font: SERIF, style: "font-style:italic", cls: "fade", d: 0.28 });
  s.body.forEach((line, i) => {
    b += text(PAD, 192 + i * 24, esc(line), { size: 14.5, fill: t.sub, cls: "fade", d: 0.38 + i * 0.06 });
  });
  b += `<line x1="500" y1="28" x2="500" y2="288" stroke="${t.line}"/>`;
  const rx = 532, rw = W - PAD - rx;
  s.principles.forEach(([title, proof], i) => {
    const y = 48 + i * 88;
    b += `<g class="fade"${delay(0.2 + i * 0.12)}>`;
    b += `<rect x="${rx}" y="${y - 12}" width="9" height="9" fill="${A}"/>`;
    b += text(rx + 20, y, `P.0${i + 1}`, { size: 11.5, fill: A, font: MONO, weight: 700 });
    b += text(rx + 66, y, esc(title), { size: 16.5, fill: t.ink, weight: 700 });
    // wrap proof to ~42 chars per line
    const words = proof.split(" ");
    const lines = [""];
    for (const w of words) {
      const cur = lines[lines.length - 1];
      if ((cur + " " + w).trim().length <= 42 || !cur) lines[lines.length - 1] = (cur + " " + w).trim();
      else lines.push(w);
    }
    lines.filter(Boolean).forEach((line, li) => {
      b += text(rx + 20, y + 24 + li * 20, esc(line), { size: 13, fill: t.sub });
    });
    b += `</g>`;
    if (i < s.principles.length - 1) b += hline(rx, rx + rw, y + 62, t);
  });
  return svg(W, 316, mode, "Professional summary: I build interfaces that stay fast after launch — measured, not guessed. Two years shipping production web apps in React, Next.js, Vue and Nuxt. Principles: performance is a feature (Lighthouse 90+, sub-2s FCP); systems over pages (atomic library, 50+ pages, 40% faster builds); ship, measure, improve (migrations at -30% bundle, CRM conversion up 25%).", b);
}

/* ---------------- Career timeline ---------------- */
function career(mode) {
  const t = THEMES[mode];
  const A = t.accents.career;
  const roles = config.careerV4;
  const rowH = 118, top = 36;
  const H = top + roles.length * rowH + 78;
  let b = "";
  const spineX = 176;
  b += `<rect x="${spineX}" y="${top + 6}" width="2" height="${roles.length * rowH - 18}" fill="${t.line}" class="drawy"${delay(0.1)}/>`;
  roles.forEach((r, i) => {
    const y = top + i * rowH;
    b += `<g class="fade"${delay(0.12 + i * 0.14)}>`;
    b += text(spineX - 22, y + 22, esc(r.when), { size: 11.5, fill: t.ink, font: MONO, ls: 0.6, anchor: "end", weight: 650 });
    b += text(spineX - 22, y + 42, esc(r.when2), { size: 11.5, fill: t.sub, font: MONO, ls: 0.6, anchor: "end" });
    b += `<rect x="${spineX - 5}" y="${y + 8}" width="12" height="12" fill="${i === 0 ? A : t.bg}" stroke="${i === 0 ? A : t.sub}" stroke-width="2"/>`;
    const cx = spineX + 34;
    b += text(cx, y + 24, `${esc(r.role)}<tspan fill="${t.sub}" font-weight="400"> — </tspan><tspan fill="${A}">${esc(r.org)}</tspan>`, { size: 20, fill: t.ink, weight: 700, ls: -0.3 });
    r.proof.forEach((line, li) => {
      b += text(cx, y + 50 + li * 21, esc(line), { size: 13.5, fill: t.sub });
    });
    b += iconRow(r.icons, cx, y + 82, mode, t, 17);
    b += `</g>`;
    if (i < roles.length - 1) b += hline(cx, W - PAD, y + rowH - 6, t);
  });
  const ey = top + roles.length * rowH + 22;
  b += hline(PAD, W - PAD, ey - 18, t, "rule", 0.55);
  b += `<g class="fade"${delay(0.62)}>`;
  b += text(PAD, ey + 12, "EDUCATION", { size: 10.5, fill: A, font: MONO, ls: 1.8, weight: 700 });
  b += text(PAD, ey + 36, "B.Tech CSE, Kurukshetra University · CGPA 8.37", { size: 14, fill: t.ink, weight: 550 });
  b += text(478, ey + 12, "RECOGNITION", { size: 10.5, fill: A, font: MONO, ls: 1.8, weight: 700 });
  b += text(478, ey + 36, "Top 10 Team Lead, Smart India Hackathon 2023", { size: 14, fill: t.ink, weight: 550 });
  b += `</g>`;
  return svg(W, H, mode, "Career: May 2025 to present, Software Developer at Webreinvent Technologies — Nuxt 4 platforms, atomic component library across 50+ pages, feature build time down 40%, Lighthouse 90+. April 2024 to April 2025, Frontend Developer at Save Max Real Estate — React CRM for 100,000+ leads, agent response up 60%, conversion up 25%. 2023 to 2024, Frontend Developer Intern at Save Max — 10+ landing pages, lead generation up 30%. B.Tech CSE, Kurukshetra University, CGPA 8.37. Top 10 Team Lead, Smart India Hackathon 2023.", b);
}

/* ---------------- Selected work: case index ---------------- */
function work(mode) {
  const t = THEMES[mode];
  const A = t.accents.work;
  const cases = config.workV4;
  const rowH = 140, top = 14;
  const H = top + cases.length * rowH + 10;
  let b = "";
  cases.forEach((c, i) => {
    const y = top + i * rowH;
    b += `<g class="fade"${delay(0.08 + i * 0.13)}>`;
    b += `<rect x="${PAD}" y="${y + 16}" width="3" height="104" fill="${A}" class="drawy"${delay(0.15 + i * 0.13)}/>`;
    b += ghost(PAD + 18, y + 92, c.n, 72, t, 0.08 + i * 0.13);
    const cx = PAD + 128;
    b += text(cx, y + 42, esc(c.title), { size: 25, fill: t.ink, weight: 720, ls: -0.5 });
    b += text(W - PAD, y + 34, esc(c.meta), { size: 11, fill: t.sub, font: MONO, ls: 1.4, anchor: "end" });
    b += text(cx, y + 68, esc(c.desc), { size: 14, fill: t.sub });
    b += text(cx, y + 100, esc(c.metric), { size: 17, fill: A, weight: 750 });
    const metricW = c.metric.length * 9.4;
    b += text(cx + metricW + 16, y + 100, esc(c.proof), { size: 13, fill: t.sub });
    b += iconRow(c.icons, cx, y + 112, mode, t, 17);
    b += `</g>`;
    if (i < cases.length - 1) b += hline(PAD, W - PAD, y + rowH - 2, t);
  });
  return svg(W, H, mode, "Selected work: 01 Webreinvent Corporate Website — 90+ Lighthouse, sub-2s FCP, 50+ pages on one component system (Nuxt 4, Vue, Tailwind, PrimeVue). 02 Toolstation E-Commerce — Nuxt 2 to 3/4 migration, JS bundle down 30%, CLS under 0.1 (Nuxt, Vue, Pinia, Tailwind). 03 Enterprise CRM Platform — 100K+ leads, agent response up 60%, conversion up 25% (React, Redux Toolkit, TypeScript). 04 Landing Page Builder — lead capture up 30%, 15+ campaign pages (React, Node.js, MongoDB, JavaScript).", b);
}

/* ---------------- Social buttons (v3 design) ---------------- */
function social(mode, kind) {
  const t = THEMES[mode];
  const defs = {
    linkedin: { label: "LinkedIn", handle: "in/mananarora1606" },
    github: { label: "GitHub", handle: "@MananArora16", icon: "github" },
    x: { label: "X", handle: "@Manan_Aroraa", icon: "x" },
    email: { label: "Email", handle: "mananarora1606@gmail.com", icon: "gmail" },
  };
  const d = defs[kind];
  let b = `<rect x="0.5" y="0.5" width="203" height="53" rx="3" fill="${t.panel}" stroke="${t.line}"/>`;
  b += kind === "linkedin" ? linkedinIcon(15, 14, 26) : icon(d.icon, 16, 15, 24, mode, t);
  b += text(54, 25, d.label, { size: 14.5, fill: t.ink, weight: 650 });
  b += text(54, 43, esc(d.handle), { size: kind === "email" ? 9.8 : 11.5, fill: t.sub, font: MONO });
  return svg(204, 54, mode, `${d.label}: ${d.handle}`, b);
}

/* ---------------- Stack (v3 design) ---------------- */
function stack(mode) {
  const t = THEMES[mode];
  const A = t.accents.stack;
  const groups = config.stackV3;
  const cols = 4, gap = 12;
  const tileW = (W - PAD * 2 - gap * (cols - 1)) / cols;
  const tileH = 92, groupHead = 30, groupGap = 26;
  const H = 40 + groups.length * (groupHead + tileH + groupGap) - groupGap + 36;
  let b = "";
  groups.forEach(([label, tiles], gi) => {
    const gy = 40 + gi * (groupHead + tileH + groupGap);
    b += text(PAD, gy + 14, `02.${gi + 1}`, { size: 12, fill: A, font: MONO, weight: 700, cls: "fade", d: gi * 0.1 });
    b += text(PAD + 48, gy + 14, esc(label.toUpperCase()), { size: 12, fill: t.ink, font: MONO, ls: 2, weight: 600, cls: "fade", d: gi * 0.1 });
    b += hline(PAD + 48 + label.length * 9.5 + 16, W - PAD, gy + 10, t, "rule", gi * 0.1);
    tiles.forEach(([key, name, note], ti) => {
      const x = PAD + ti * (tileW + gap), y = gy + groupHead;
      b += `<g class="fade"${delay(0.08 + gi * 0.1 + ti * 0.05)}>`;
      b += `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="3" fill="${t.panel}" stroke="${t.line}"/>`;
      b += icon(key, x + 16, y + 13, 30, mode, t);
      b += text(x + 16, y + 64, esc(name), { size: 14.5, fill: t.ink, weight: 650 });
      b += text(x + 16, y + 81, esc(note), { size: 11.5, fill: t.sub });
      b += `</g>`;
    });
  });
  return svg(W, H, mode, "Tech stack: React, Next.js, Vue, Nuxt, Tailwind CSS, Redux Toolkit, Pinia, PrimeVue, TypeScript, JavaScript, Node.js, Express, Figma, Vite, Git and GitHub Actions.", b);
}

/* ---------------- Write all ---------------- */
const files = {};
for (const mode of ["light", "dark"]) {
  files[`hero-${mode}.svg`] = hero(mode);
  files[`head-summary-${mode}.svg`] = head(mode, "00", "WHO I AM", "Professional summary", "THE SHORT VERSION", "summary");
  files[`summary-${mode}.svg`] = summary(mode);
  files[`head-career-${mode}.svg`] = head(mode, "01", "EXPERIENCE", "Career", "2023 — PRESENT · 3 ROLES", "career");
  files[`career-${mode}.svg`] = career(mode);
  files[`head-stack-${mode}.svg`] = head(mode, "02", "TECHNOLOGY", "Stack", "16 TOOLS · USED IN PRODUCTION", "stack");
  files[`stack-${mode}.svg`] = stack(mode);
  files[`head-work-${mode}.svg`] = head(mode, "03", "SELECTED WORK", "Case index", "4 CASES · REAL OUTCOMES", "work");
  files[`work-${mode}.svg`] = work(mode);
  for (const kind of ["linkedin", "github", "x", "email"]) {
    files[`social-${kind}-${mode}.svg`] = social(mode, kind);
  }
}
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(outDir, name), content);
}
console.log(`Wrote ${Object.keys(files).length} v4 assets to assets/v4/`);
