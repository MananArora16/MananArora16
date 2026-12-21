// v7 generator: original red pixelated contribution-square theme,
// content/layout updated per Manan (header MA pixel monogram, Career,
// Tech Stack, Featured Projects, Say Hello). No stats/footer cards.
// Run: node profile/render.mjs  -> writes assets/v7/*.svg + README.md
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS, LINKEDIN } from "./icons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");


// "MA" monogram, interwoven like Manan's reference: thin-stroke M
// (outer stems, diagonals to a centre V) overlapped by a thin-stroke A
// (centre apex, legs crossing the M diagonals, woven over on the left
// crossing and under on the right). Strokes traced as pixel squares on
// a 44x34 grid, ~2-cell stroke. M = red shades, A = contrasting fill
// per theme. No border/background.
const MA_W = 44, MA_H = 34;
const MA_M = [[[2, 32], [2, 2]], [[2, 2], [22, 21]], [[22, 21], [42, 2]], [[42, 2], [42, 32]]];
const MA_A = [[[9, 32], [22, 3]], [[22, 3], [35, 32]]];
const MA_CROSS_L = [16.3, 15.6], MA_CROSS_R = [27.7, 15.6];

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const THEMES = {
  dark: {
    bg: "#140A0B", panel: "#1D1012", border: "#2E1A1C",
    text: "#FBF3EC", muted: "#C0A29B", accent: "#E1141A", accentText: "#FF6B6E",
    empty: "#24100F", levels: ["#5A0D12", "#9A1218", "#E1141A", "#FF5A5E"],
    mono: "#FBF3EC", aFill: "#FBF3EC",
  },
  light: {
    bg: "#FBF3EC", panel: "#FFF9F4", border: "#EAD3CC",
    text: "#1E0B0C", muted: "#6E514C", accent: "#E1141A", accentText: "#B80D13",
    empty: "#F1E2DD", levels: ["#F7C6BF", "#F08A80", "#E1141A", "#9A0B10"],
    mono: "#1E0B0C", aFill: "#1E0B0C",
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let delay = 0;
const d = () => (delay += 0.07).toFixed(2);

function svgOpen(h, label) {
  delay = 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${h}" viewBox="0 0 880 ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
.b{opacity:0;transform-box:fill-box;transform-origin:center;animation:build 14s cubic-bezier(.55,0,.25,1) infinite;animation-delay:calc(var(--d,0)*1s)}
@keyframes build{0%{opacity:0;transform:translateY(9px) scale(.97)}5%{opacity:1;transform:translateY(0) scale(1)}88%{opacity:1;transform:translateY(0) scale(1)}95%,100%{opacity:0;transform:translateY(-6px) scale(.98)}}
.t{animation:tw 3.2s ease-in-out infinite;animation-delay:calc(var(--d,0)*1s)}
@keyframes tw{0%,100%{opacity:.35}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.b,.t{animation:none;opacity:1}}
</style>`;
}

function card(t, h) {
  return `<rect x="1" y="1" width="878" height="${h - 2}" rx="18" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>`;
}

function text(x, y, str, { size = 16, weight = 400, fill, anchor = "start", ls = 0, font = SANS } = {}) {
  return `<text class="b" style="--d:${d()}" x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${esc(str)}</text>`;
}

function squares(t, x, y, n, size = 13, gap = 5, pattern = null) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const lvl = pattern ? pattern[i % pattern.length] : (i * 7 + 3) % 5;
    const fill = lvl === 0 ? t.empty : t.levels[lvl - 1];
    const tw = i % 4 === 1 ? ` class="t" style="--d:${(i * 0.35).toFixed(2)}"` : ` class="b" style="--d:${d()}"`;
    out += `<rect${tw} x="${x + i * (size + gap)}" y="${y}" width="${size}" height="${size}" rx="2.86" fill="${fill}"/>`;
  }
  return out;
}

function icon(name, x, y, size, fill) {
  if (name === "linkedin") {
    const s = size / LINKEDIN.viewBox;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="b" style="--d:${d()}"><path d="${LINKEDIN.bg}" fill="#0A66C2"/><path d="${LINKEDIN.fg}" fill="#FFFFFF"/></g></g>`;
  }
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="b" style="--d:${d()}"><path d="${ICONS[name]}" fill="${fill}"/></g></g>`;
}

const BRAND = {
  react: "#61DAFB", vuedotjs: "#4FC08D", nuxt: "#00DC82", typescript: "#3178C6",
  tailwindcss: "#06B6D4", redux: "#8B7CF6", pinia: "#E8B10C", nodedotjs: "#5FA04E",
  figma: "#F24E1E", primevue: "#41B883", mongodb: "#47A248", gmail: "#EA4335",
  javascript: "#E8C51C",
};
const brandFill = (t, name) => BRAND[name] || t.mono;

function heading(t, title, note) {
  let out = text(48, 72, title, { size: 36, weight: 800, fill: t.text, ls: 0.5 });
  if (note) out += text(832, 66, note, { size: 12.5, weight: 700, fill: t.muted, anchor: "end", ls: 2, font: MONO });
  out += squares(t, 50, 88, 7, 11, 5, [4, 3, 4, 2, 3, 1, 0]);
  return out;
}

function segDist(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const s = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + s * dx), py - (ay + s * dy));
}

function monogram(t) {
  // Same footprint as before: x48 y42, 212x212; the woven mark is wider
  // than tall, so it is centred vertically inside that square.
  d(); // keep downstream build-in delays identical to previous versions
  const pitch = 212 / MA_W, cell = 4.1;
  const oy = 42 + (212 - MA_H * pitch) / 2;
  let out = "";
  for (let y = 0; y < MA_H; y++) {
    for (let x = 0; x < MA_W; x++) {
      const px = x + 0.5, py = y + 0.5;
      let inM = Math.min(...MA_M.map(([a, b]) => segDist(px, py, a, b))) <= 0.95;
      let inA = Math.min(...MA_A.map(([a, b]) => segDist(px, py, a, b))) <= 0.95;
      // Woven crossings: A passes over M on the left, under on the right —
      // suppress the under-stroke near each crossing to leave a small gap.
      if (Math.hypot(px - MA_CROSS_L[0], py - MA_CROSS_L[1]) < 1.85) inM = false;
      if (Math.hypot(px - MA_CROSS_R[0], py - MA_CROSS_R[1]) < 1.85) inA = false;
      if (!inM && !inA) continue;
      const ch = inM && inA ? (x < 22 ? "A" : "M") : inM ? "M" : "A";
      let fill;
      if (ch === "A") fill = t.aFill;
      else if ((x + 2 * y) % 13 === 0) fill = t.levels[3];
      else if ((2 * x + y) % 17 === 0) fill = t.levels[1];
      else fill = t.accent;
      const twinkle = ch === "M" && (x + 3 * y) % 23 === 0;
      const cls = twinkle ? ` class="t" style="--d:${(0.3 + y * 0.12).toFixed(2)}"`
                          : ` class="b" style="--d:${(0.07 + y * 0.028 + Math.abs(x - 22) * 0.006).toFixed(2)}"`;
      out += `<rect${cls} x="${(48 + x * pitch).toFixed(2)}" y="${(oy + y * pitch).toFixed(2)}" width="${cell}" height="${cell}" rx="0.9" fill="${fill}"/>`;
    }
  }
  return out;
}

function header(t) {
  const H = 300;
  let s = svgOpen(H, "Manan Arora — Frontend / Full-Stack Developer. 3 years of experience building web products at scale.");
  s += card(t, H);
  s += monogram(t);
  s += squares(t, 48, 266, 12, 13, 5.09);
  s += `<text class="b" style="--d:${d()}" x="292" y="110" font-family="${SANS}" font-size="54" font-weight="800" letter-spacing="3"><tspan fill="${t.text}">MANAN</tspan><tspan fill="${t.accent}" dx="14">ARORA</tspan></text>`;
  s += text(294, 152, "Frontend / Full-Stack Developer", { size: 23, weight: 700, fill: t.text });
  const tech = [["react", "React"], ["nextdotjs", "Next.js"], ["vuedotjs", "Vue"], ["nuxt", "Nuxt"], ["typescript", "TypeScript"]];
  tech.forEach(([name, label], i) => {
    const x = 294 + i * 108;
    s += icon(name, x, 172, 24, brandFill(t, name));
    s += text(x + 32, 190, label, { size: 15, weight: 600, fill: t.muted });
  });
  s += `<rect class="b" style="--d:${d()}" x="294" y="222" width="14" height="14" rx="3" fill="${t.accent}"/>`;
  s += text(320, 236, "3 years of experience building web products at scale.", { size: 19, weight: 700, fill: t.text });
  s += squares(t, 700, 42, 7, 13, 5.5, [0, 2, 4, 3, 1, 3, 4]);
  s += squares(t, 294, 262, 30, 13, 5.17);
  s += "</svg>";
  return s;
}

function career(t) {
  const roles = [
    {
      title: "Software Developer", company: "Webreinvent Technologies", dates: "May 2025 – Present",
      lines: [
        "Building Nuxt 4 / Vue platforms on an atomic component library spanning 50+ pages,",
        "holding Lighthouse scores above 90 while cutting feature build time by 40%.",
      ],
    },
    {
      title: "Frontend Developer", company: "Save Max Real Estate", dates: "Jun 2023 – Apr 2025",
      lines: [
        "Built the React CRM behind a 100,000+ lead pipeline — role-based access,",
        "audit-logged transfers and KPI dashboards for sales leadership.",
      ],
    },
    {
      title: "Frontend Developer Intern", company: "Save Max Real Estate", dates: "Jan 2023 – Jun 2023",
      lines: [
        "Shipped high-converting landing pages and a drag-and-drop page builder",
        "that lifted lead capture by 30%.",
      ],
    },
  ];
  const top = 132, blockH = 98;
  const eduY = top + roles.length * blockH + 14;
  const H = eduY + 58;
  let s = svgOpen(H, "Career: Software Developer at Webreinvent Technologies, previously Frontend Developer at Save Max Real Estate. Gurugram, India.");
  s += card(t, H);
  s += heading(t, "Career", "GURUGRAM, INDIA");
  const lineTop = top + 8, lineBottom = eduY + 6;
  for (let y = lineTop; y <= lineBottom; y += 17) {
    s += `<rect class="b" style="--d:${d()}" x="60.5" y="${y}" width="7" height="7" rx="1.6" fill="${t.levels[1]}"/>`;
  }
  roles.forEach((r, i) => {
    const y = top + i * blockH;
    s += `<rect class="b" style="--d:${d()}" x="56" y="${y}" width="16" height="16" rx="3.5" fill="${t.accent}"/>`;
    s += `<text class="b" style="--d:${d()}" x="104" y="${y + 16}" font-family="${SANS}" font-size="20" letter-spacing="0"><tspan font-weight="800" fill="${t.text}">${esc(r.title)}</tspan><tspan font-weight="700" fill="${t.accentText}"> · ${esc(r.company)}</tspan></text>`;
    s += text(832, y + 15, r.dates, { size: 13, weight: 700, fill: t.muted, anchor: "end", font: MONO });
    r.lines.forEach((ln, j) => {
      s += text(104, y + 44 + j * 24, ln, { size: 15, fill: t.muted });
    });
  });
  s += `<rect class="b" style="--d:${d()}" x="56" y="${eduY - 2}" width="16" height="16" rx="3.5" fill="${t.levels[3]}"/>`;
  s += `<text class="b" style="--d:${d()}" x="104" y="${eduY + 14}" font-family="${SANS}" font-size="17" letter-spacing="0"><tspan font-weight="800" fill="${t.text}">Education</tspan><tspan font-weight="400" fill="${t.muted}"> · B.Tech CSE, Kurukshetra University · 8.37 CGPA</tspan></text>`;
  s += "</svg>";
  return s;
}

function stack(t) {
  const items = [
    ["react", "React"], ["nextdotjs", "Next.js"], ["vuedotjs", "Vue"], ["nuxt", "Nuxt"], ["typescript", "TypeScript"],
    ["tailwindcss", "Tailwind CSS"], ["redux", "Redux Toolkit"], ["pinia", "Pinia"], ["nodedotjs", "Node.js"], ["figma", "Figma"],
  ];
  const tileW = 144, tileH = 104, gap = 16, top = 124;
  const H = top + tileH * 2 + gap + 40;
  let s = svgOpen(H, "Tech stack: React, Next.js, Vue, Nuxt, TypeScript, Tailwind CSS, Redux Toolkit, Pinia, Node.js and Figma.");
  s += card(t, H);
  s += heading(t, "Tech Stack");
  items.forEach(([name, label], i) => {
    const x = 48 + (i % 5) * (tileW + gap);
    const y = top + Math.floor(i / 5) * (tileH + gap);
    s += `<rect class="b" style="--d:${d()}" x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="14" fill="${t.panel}" stroke="${t.border}"/>`;
    s += `<rect class="t" style="--d:${(i * 0.3).toFixed(2)}" x="${x + 12}" y="${y + 12}" width="9" height="9" rx="2" fill="${t.levels[i % 4]}"/>`;
    s += icon(name, x + tileW / 2 - 19, y + 22, 38, brandFill(t, name));
    s += text(x + tileW / 2, y + 86, label, { size: 15, weight: 700, fill: t.text, anchor: "middle" });
  });
  s += "</svg>";
  return s;
}

function projects(t) {
  const items = [
    {
      title: "Webreinvent Corporate Website", metric: "90+ Lighthouse · 50+ pages",
      lines: ["Company site on hybrid SSR/CSR, built on one", "atomic component system across 50+ pages."],
      tech: [["nuxt", "Nuxt 4"], ["vuedotjs", "Vue"], ["tailwindcss", "Tailwind"], ["primevue", "PrimeVue"]],
    },
    {
      title: "Toolstation E-Commerce", metric: "-30% JS bundle",
      lines: ["Large storefront migrated from Nuxt 2 to", "Nuxt 3/4 — Composition API, Pinia state."],
      tech: [["nuxt", "Nuxt"], ["vuedotjs", "Vue"], ["pinia", "Pinia"], ["tailwindcss", "Tailwind"]],
    },
    {
      title: "Enterprise CRM Platform", metric: "100K+ leads · +25% conversion",
      lines: ["Sales CRM with lead pipelines, role-based", "access and KPI dashboards for leadership."],
      tech: [["react", "React"], ["redux", "Redux Toolkit"], ["typescript", "TypeScript"]],
    },
    {
      title: "Landing Page Builder", metric: "+30% lead capture",
      lines: ["Drag-and-drop builder so marketing could", "ship campaign pages without a developer."],
      tech: [["react", "React"], ["nodedotjs", "Node.js"], ["mongodb", "MongoDB"], ["javascript", "JavaScript"]],
    },
  ];
  const cardW = 382, cardH = 180, gap = 20, top = 124;
  const H = top + cardH * 2 + gap + 40;
  let s = svgOpen(H, "Featured Projects: Webreinvent Corporate Website, Toolstation E-Commerce, Enterprise CRM Platform and Landing Page Builder.");
  s += card(t, H);
  s += heading(t, "Featured Projects");
  items.forEach((p, i) => {
    const x = 48 + (i % 2) * (cardW + gap);
    const y = top + Math.floor(i / 2) * (cardH + gap);
    s += `<rect class="b" style="--d:${d()}" x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="14" fill="${t.panel}" stroke="${t.border}"/>`;
    s += text(x + 24, y + 44, p.title, { size: 19.5, weight: 800, fill: t.text });
    p.lines.forEach((ln, j) => s += text(x + 24, y + 72 + j * 23, ln, { size: 14.5, fill: t.muted }));
    s += text(x + 24, y + 132, p.metric, { size: 17, weight: 800, fill: t.accentText });
    let tx = x + 24;
    p.tech.forEach(([name, label]) => {
      s += icon(name, tx, y + 146, 18, brandFill(t, name));
      s += text(tx + 24, y + 160, label, { size: 12.5, weight: 600, fill: t.muted });
      tx += 24 + label.length * 7.2 + 18;
    });
  });
  s += "</svg>";
  return s;
}

function links(t) {
  const items = [
    ["linkedin", "LinkedIn", "in/mananarora1606"],
    ["github", "GitHub", "@MananArora16"],
    ["x", "X / Twitter", "@Manan_Aroraa"],
    ["gmail", "Email", "mananarora1606@gmail.com"],
  ];
  const btnW = 184, btnH = 96, gap = 16, top = 124;
  const H = top + btnH + 40;
  let s = svgOpen(H, "Say hello: LinkedIn in/mananarora1606, GitHub @MananArora16, X @Manan_Aroraa, email mananarora1606@gmail.com.");
  s += card(t, H);
  s += heading(t, "Say Hello");
  items.forEach(([name, label, handle], i) => {
    const x = 48 + i * (btnW + gap);
    s += `<rect class="b" style="--d:${d()}" x="${x}" y="${top}" width="${btnW}" height="${btnH}" rx="14" fill="${t.panel}" stroke="${t.border}"/>`;
    s += `<rect class="t" style="--d:${(i * 0.4).toFixed(2)}" x="${x + btnW - 21}" y="${top + 12}" width="9" height="9" rx="2" fill="${t.levels[i % 4]}"/>`;
    s += icon(name, x + 18, top + 16, 30, brandFill(t, name));
    s += text(x + 18, top + 68, label, { size: 15.5, weight: 800, fill: t.text });
    s += text(x + 18, top + 86, handle, { size: handle.length > 20 ? 10.5 : 12, fill: t.muted });
  });
  s += "</svg>";
  return s;
}

mkdirSync(join(root, "assets/v7"), { recursive: true });
const sections = { "header-ma": header, career, stack, projects, links };
for (const [name, fn] of Object.entries(sections)) {
  for (const [themeName, t] of Object.entries(THEMES)) {
    writeFileSync(join(root, `assets/v7/${name}-${themeName}.svg`), fn(t) + "\n");
  }
}

const pic = (name, alt) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/v7/${name}-dark.svg">
  <img src="assets/v7/${name}-light.svg" alt="${alt}" width="880">
</picture>`;

const readme = `<div align="center">

${pic("header-ma", "Manan Arora — Frontend / Full-Stack Developer. React, Next.js, Vue, Nuxt, TypeScript. 3 years of experience building web products at scale.")}

${pic("stack", "Tech Stack: React, Next.js, Vue, Nuxt, TypeScript, Tailwind CSS, Redux Toolkit, Pinia, Node.js and Figma.")}

${pic("career", "Career: Software Developer at Webreinvent Technologies since May 2025; previously Frontend Developer and intern at Save Max Real Estate. B.Tech CSE, Kurukshetra University, 8.37 CGPA. Gurugram, India.")}

<a href="https://github.com/MananArora16?tab=repositories">
${pic("projects", "Featured Projects: Webreinvent Corporate Website, Toolstation E-Commerce, Enterprise CRM Platform and Landing Page Builder. Click to view repositories.")}
</a>

<a href="https://www.linkedin.com/in/mananarora1606">
${pic("links", "Say Hello: LinkedIn in/mananarora1606, GitHub @MananArora16, X @Manan_Aroraa, email mananarora1606@gmail.com.")}
</a>

[LinkedIn](https://www.linkedin.com/in/mananarora1606) · [GitHub](https://github.com/MananArora16) · [X](https://x.com/Manan_Aroraa) · [mananarora1606@gmail.com](mailto:mananarora1606@gmail.com) · Gurugram, India

</div>
`;
writeFileSync(join(root, "README.md"), readme);
console.log("v7 written: 10 SVGs + README");
