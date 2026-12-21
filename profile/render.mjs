// Renders the v3 editorial GitHub profile assets (assets/v3/*.svg).
// Flat solid colours only: no gradients, no glow, no glass. Real brand icons
// come from profile/icons.mjs. Reads profile/config.json + profile/data.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS, LINKEDIN } from "./icons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "profile/config.json"), "utf8"));
const data = JSON.parse(readFileSync(join(root, "profile/data.json"), "utf8"));
const outDir = join(root, "assets/v3");
mkdirSync(outDir, { recursive: true });

const W = 880;
const PAD = 44;
const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";

const THEMES = {
  light: {
    bg: "#FAFAF8", panel: "#FFFFFF", ink: "#141414", sub: "#5C5C58",
    line: "#E3E1DC", accent: "#E8442E", barTrack: "#E9E7E1",
  },
  dark: {
    bg: "#101010", panel: "#161616", ink: "#F2F0EB", sub: "#A3A099",
    line: "#2A2A28", accent: "#FF5A3C", barTrack: "#232320",
  },
};

// Brand colours per theme; "ink" resolves to the theme ink.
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

const CSS = `
  .fade{animation:up .65s ease both}
  .rule{transform-origin:left center;animation:draw .9s ease both}
  .bar{animation:grow 1s ease both}
  .blink{animation:blink 1.6s steps(1) infinite}
  @keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes blink{0%,55%{opacity:1}56%,100%{opacity:0}}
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
const text = (x, y, s, { size = 14, fill, weight = 400, font = SANS, ls = 0, anchor = "start", cls = "", d = null } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}"${ls ? ` letter-spacing="${ls}"` : ""}${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${cls ? ` class="${cls}"` : ""}${d !== null ? delay(d) : ""}>${s}</text>`;
const hline = (x1, x2, y, t, cls = "", d = null) =>
  `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${t.line}" stroke-width="1"${cls ? ` class="${cls}"` : ""}${d !== null ? delay(d) : ""}/>`;

/* ---------------- Hero ---------------- */
function hero(mode) {
  const t = THEMES[mode];
  const facts = [
    ["Currently", "Software Developer, Webreinvent"],
    ["Previously", "Save Max Real Estate"],
    ["Focus", "Performance, SEO, UI systems"],
    ["Education", "B.Tech CSE, 8.37 CGPA"],
  ];
  const metrics = [
    ["100K+", "leads CRM shipped"],
    ["90+", "Lighthouse scores"],
    ["-30%", "JS bundle size"],
    ["2+ yrs", "production experience"],
  ];
  let b = "";
  b += text(PAD, 46, "MANAN ARORA — SOFTWARE DEVELOPER", { size: 12, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0 });
  b += text(W - PAD, 46, "PANIPAT, INDIA · 2026", { size: 12, fill: t.sub, font: MONO, ls: 2, anchor: "end", cls: "fade", d: 0 });
  b += hline(PAD, W - PAD, 62, t, "rule", 0.05);
  b += `<g class="fade"${delay(0.12)}>${text(PAD - 2, 152, `Manan Arora<tspan fill="${t.accent}">.</tspan>`, { size: 70, fill: t.ink, weight: 700, ls: -2 })}</g>`;
  b += text(PAD, 190, "Frontend / Full-Stack Developer", { size: 20, fill: t.ink, weight: 600, cls: "fade", d: 0.22 });
  b += text(PAD, 216, "REACT · NEXT.JS · VUE · NUXT", { size: 12.5, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0.3 });
  b += `<rect x="${PAD}" y="238" width="10" height="10" fill="${t.accent}" class="blink"/>`;
  b += text(PAD + 20, 248, "I build fast, search-friendly web products —", { size: 14.5, fill: t.sub, cls: "fade", d: 0.38 });
  b += text(PAD + 20, 270, "component systems, migrations, dashboards.", { size: 14.5, fill: t.sub, cls: "fade", d: 0.44 });
  const fx = 568, fw = W - PAD - fx;
  b += `<line x1="532" y1="88" x2="532" y2="288" stroke="${t.line}"/>`;
  facts.forEach(([label, value], i) => {
    const y = 104 + i * 52;
    b += `<g class="fade"${delay(0.18 + i * 0.08)}>`;
    b += text(fx, y, label.toUpperCase(), { size: 10.5, fill: t.sub, font: MONO, ls: 1.6 });
    b += text(fx, y + 21, esc(value), { size: 14.5, fill: t.ink, weight: 550 });
    b += `</g>`;
    if (i < facts.length - 1) b += hline(fx, fx + fw, y + 36, t);
  });
  b += hline(PAD, W - PAD, 310, t, "rule", 0.5);
  metrics.forEach(([v, label], i) => {
    const x = PAD + i * 198;
    if (i > 0) b += `<line x1="${x - 24}" y1="326" x2="${x - 24}" y2="366" stroke="${t.line}"/>`;
    b += `<g class="fade"${delay(0.55 + i * 0.08)}>`;
    b += text(x, 346, esc(v), { size: 27, fill: t.ink, weight: 700, ls: -0.5 });
    b += text(x, 366, esc(label), { size: 12, fill: t.sub });
    b += `</g>`;
  });
  return svg(W, 392, mode, "Manan Arora — Software Developer at Webreinvent Technologies, Panipat, India. Frontend and full-stack developer working with React, Next.js, Vue and Nuxt.", b);
}

/* ---------------- Social buttons ---------------- */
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

/* ---------------- Stack ---------------- */
function stack(mode) {
  const t = THEMES[mode];
  const groups = config.stackV3;
  const cols = 4, gap = 12;
  const tileW = (W - PAD * 2 - gap * (cols - 1)) / cols;
  const tileH = 92, groupHead = 30, groupGap = 26;
  const H = 40 + groups.length * (groupHead + tileH + groupGap) - groupGap + 36;
  let b = "";
  groups.forEach(([label, tiles], gi) => {
    const gy = 40 + gi * (groupHead + tileH + groupGap);
    b += text(PAD, gy + 14, `02.${gi + 1}`, { size: 12, fill: t.accent, font: MONO, weight: 700, cls: "fade", d: gi * 0.1 });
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

/* ---------------- Stats ---------------- */
function stats(mode) {
  const t = THEMES[mode];
  const s = data.stats;
  const langIcon = { JavaScript: "javascript", TypeScript: "typescript", HTML: "html5", CSS: "css" };
  let b = "";
  b += text(PAD, 46, "GITHUB — @MANANARORA16", { size: 12, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0 });
  b += text(W - PAD, 46, "PUBLIC DATA", { size: 12, fill: t.sub, font: MONO, ls: 2, anchor: "end", cls: "fade", d: 0 });
  b += hline(PAD, W - PAD, 62, t, "rule", 0.05);
  const rows = [["Public repositories", s.publicRepos], ["Followers", s.followers], ["Following", s.following]];
  rows.forEach(([label, v], i) => {
    const y = 112 + i * 56;
    b += `<g class="fade"${delay(0.12 + i * 0.08)}>`;
    b += text(PAD, y, label, { size: 15, fill: t.sub });
    b += text(344, y + 2, String(v), { size: 26, fill: t.ink, weight: 700, font: MONO, anchor: "end" });
    b += `</g>`;
    if (i < rows.length - 1) b += hline(PAD, 344, y + 24, t);
  });
  b += `<line x1="384" y1="88" x2="384" y2="252" stroke="${t.line}"/>`;
  const lx = 424, lw = W - PAD - lx;
  b += text(lx, 96, "TOP LANGUAGES", { size: 11, fill: t.sub, font: MONO, ls: 2, cls: "fade", d: 0.15 });
  const shades = [t.accent, t.ink, t.ink, t.ink];
  const opac = [1, 0.72, 0.48, 0.3];
  data.languages.slice(0, 4).forEach((lang, i) => {
    const y = 122 + i * 42;
    const key = langIcon[lang.name];
    b += `<g class="fade"${delay(0.2 + i * 0.08)}>`;
    if (key) b += icon(key, lx, y - 15, 19, mode, t);
    b += text(lx + 30, y, esc(lang.name), { size: 14.5, fill: t.ink, weight: 600 });
    b += text(lx + lw, y, `${lang.percent}%`, { size: 13, fill: t.sub, font: MONO, anchor: "end" });
    b += `<rect x="${lx + 30}" y="${y + 9}" width="${lw - 30}" height="5" fill="${t.barTrack}"/>`;
    b += `<rect x="${lx + 30}" y="${y + 9}" width="${((lw - 30) * lang.percent) / 100}" height="5" fill="${shades[i]}" fill-opacity="${opac[i]}" class="bar" style="animation-delay:${0.3 + i * 0.1}s;transform-origin:${lx + 30}px center"/>`;
    b += `</g>`;
  });
  b += text(PAD, 284, "Language share across public repositories.", { size: 12, fill: t.sub, cls: "fade", d: 0.6 });
  return svg(W, 308, mode, `GitHub: ${s.publicRepos} public repositories, ${s.followers} followers, ${s.following} following. Top languages: ${data.languages.map((l) => `${l.name} ${l.percent}%`).join(", ")}.`, b);
}

/* ---------------- Write all ---------------- */
const files = {};
for (const mode of ["light", "dark"]) {
  files[`hero-${mode}.svg`] = hero(mode);
  files[`stack-${mode}.svg`] = stack(mode);
  files[`stats-${mode}.svg`] = stats(mode);
  for (const kind of ["linkedin", "github", "x", "email"]) {
    files[`social-${kind}-${mode}.svg`] = social(mode, kind);
  }
}
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(outDir, name), content);
}
console.log(`Wrote ${Object.keys(files).length} v3 assets to assets/v3/`);
