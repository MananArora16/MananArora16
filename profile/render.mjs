// v7 generator: original red pixelated contribution-square theme,
// content/layout updated per Manan (header pixel portrait, Career,
// Tech Stack, Featured Projects, Say Hello). No stats/footer cards.
// Run: node profile/render.mjs  -> writes assets/v7/*.svg + README.md
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS, LINKEDIN } from "./icons.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Pixelated portrait: profile/avatar.jpg downscaled to 48x48 with PIL,
// contrast/saturation lifted, colour-quantised, upscaled nearest-neighbour.
// Embedded so this generator stays self-contained.
const PIXEL_B64 = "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";

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const THEMES = {
  dark: {
    bg: "#140A0B", panel: "#1D1012", border: "#2E1A1C",
    text: "#FBF3EC", muted: "#C0A29B", accent: "#E1141A", accentText: "#FF6B6E",
    empty: "#24100F", levels: ["#5A0D12", "#9A1218", "#E1141A", "#FF5A5E"],
    mono: "#FBF3EC",
  },
  light: {
    bg: "#FBF3EC", panel: "#FFF9F4", border: "#EAD3CC",
    text: "#1E0B0C", muted: "#6E514C", accent: "#E1141A", accentText: "#B80D13",
    empty: "#F1E2DD", levels: ["#F7C6BF", "#F08A80", "#E1141A", "#9A0B10"],
    mono: "#1E0B0C",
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

function header(t) {
  const H = 300;
  let s = svgOpen(H, "Manan Arora — Frontend / Full-Stack Developer, 3 years of experience");
  s += card(t, H);
  s += `<image class="b" style="--d:${d()};image-rendering:pixelated" x="48" y="42" width="212" height="212" href="data:image/png;base64,${PIXEL_B64}"/>`;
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
  s += text(320, 236, "3 years of experience", { size: 19, weight: 700, fill: t.text });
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
const sections = { header, career, stack, projects, links };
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

${pic("header", "Manan Arora — Frontend / Full-Stack Developer. React, Next.js, Vue, Nuxt, TypeScript. 3 years of experience.")}

${pic("career", "Career: Software Developer at Webreinvent Technologies since May 2025; previously Frontend Developer and intern at Save Max Real Estate. B.Tech CSE, Kurukshetra University, 8.37 CGPA. Gurugram, India.")}

${pic("stack", "Tech Stack: React, Next.js, Vue, Nuxt, TypeScript, Tailwind CSS, Redux Toolkit, Pinia, Node.js and Figma.")}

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
