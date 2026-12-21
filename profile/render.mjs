import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'profile/config.json'), 'utf8'));
const data = JSON.parse(readFileSync(join(root, 'profile/data.json'), 'utf8'));

const THEMES = {
  light: { card:'#FBF3EC', border:'#EAD3CC', text:'#1E0B0C', secondary:'#7A5E5A', squares:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'], panel:'#FFF9F4' },
  dark:  { card:'#140A0B', border:'#2E1A1C', text:'#FBF3EC', secondary:'#A98F8B', squares:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'], panel:'#1D1012' }
};
const W = 880;
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const d = n => ` style="--d:${n.toFixed(2)}"`;
const rect = (x,y,w,h,fill,r=4,delay=null,extra='') => `<rect${delay===null?'':` class="b"${d(delay)}`} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const sq = (x,y,size,fill,delay=0) => rect(x,y,size,size,fill,Math.max(2,size*0.22),delay);
function text(x,y,str,{size=16,weight=400,fill,anchor='start',family='sans',delay=0,spacing=0}={}) {
  const ff = family==='mono' ? "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" : "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
  return `<text class="b"${d(delay)} x="${x}" y="${y}" font-family="${ff}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(str)}</text>`;
}
function wrap(theme,height,body,label){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
.b{opacity:0;transform-box:fill-box;transform-origin:center;animation:build 12s cubic-bezier(.55,0,.25,1) infinite;animation-delay:calc(var(--d,0)*1s)}
@keyframes build{0%{opacity:0;transform:translateY(9px) scale(.96)}6%{opacity:1;transform:translateY(0) scale(1)}86%{opacity:1;transform:translateY(0) scale(1)}94%,100%{opacity:0;transform:translateY(-6px) scale(.98)}}
@media (prefers-reduced-motion:reduce){.b{animation:none;opacity:1}}
</style>
<rect x="1" y="1" width="${W-2}" height="${height-2}" rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>
${body}
</svg>
`;
}
function heading(theme,kicker,title,delay=0){
  return text(48,42,kicker,{size:12,weight:700,fill:theme.squares[3],family:'mono',delay,spacing:2.5})
       + text(48,78,title,{size:30,weight:800,fill:theme.text,delay:delay+0.08});
}
function decoRow(theme,x,y,n,delay=0,size=11,gap=4){
  let s=''; for(let i=0;i<n;i++) s+=sq(x+i*(size+gap),y,size,theme.squares[(i*2+1)%5],delay+i*0.05); return s;
}

/* 1 Header */
function header(t){
  const M=['10001','11011','10101','10001','10001','10001','10001'];
  const A=['01110','10001','10001','11111','10001','10001','10001'];
  let s=rect(40,36,224,188,t.panel,14,0,`stroke="${t.border}"`);
  // faint contribution grid behind monogram
  for(let r=0;r<9;r++) for(let c=0;c<11;c++) s+=sq(58+c*18,54+r*18,13,t.squares[0],0.02*(r+c));
  const draw=(pat,ox)=>{ let o=''; pat.forEach((row,r)=>[...row].forEach((ch,c)=>{ if(ch==='1') o+=sq(ox+c*18,72+r*18,14,t.squares[2+(r+c)%3],0.15+0.045*(r*2+c)); })); return o; };
  s+=draw(M,58)+draw(A,58+6*18);
  s+=text(152,214,'MA · pixel portrait',{size:11,fill:t.secondary,anchor:'middle',family:'mono',delay:0.7});
  // name letters building one by one
  const name=config.name.toUpperCase(); let x=302;
  [...name].forEach((ch,i)=>{ if(ch!==' '){ s+=text(x,104,ch,{size:52,weight:800,fill:i<5?t.text:t.squares[3],delay:0.25+i*0.09}); x+=ch==='I'?20:37; } else x+=20; });
  s+=text(304,142,config.role,{size:22,weight:700,fill:t.text,delay:1.15});
  s+=text(304,170,'React · Next.js · Vue · Nuxt',{size:16,fill:t.secondary,delay:1.3});
  s+=text(304,194,'Fast, SEO-optimised web products · Lighthouse 90+', {size:16,fill:t.secondary,delay:1.42});
  s+=decoRow(t,304,212,18,1.55);
  s+=text(832,42,'01 / HELLO',{size:12,weight:700,fill:t.squares[3],anchor:'end',family:'mono',delay:0.1,spacing:2});
  return wrap(t,260,s,`${config.name} — ${config.role}`);
}

/* 2 About as git log */
function about(t){
  let s=heading(t,'02 / ABOUT','git log --author="Manan"');
  s+=rect(71,104,3,168,t.squares[1],2,0.2);
  const hashes=['a1b2c3d','e4f5a6b','c7d8e9f','0a1b2c3','d4e5f6a','b7c8d9e','f0a1b2c'];
  config.about.forEach((line,i)=>{
    const y=122+i*24;
    s+=`<circle class="b"${d(0.3+i*0.16)} cx="72" cy="${y-5}" r="6" fill="${t.squares[3]}" stroke="${t.card}" stroke-width="2"/>`;
    s+=text(96,y,hashes[i],{size:13,fill:t.squares[3],family:'mono',delay:0.34+i*0.16});
    s+=text(176,y,line,{size:15.5,fill:t.text,delay:0.38+i*0.16});
  });
  return wrap(t,304,s,'About Manan Arora, shown as a git log');
}

/* 3 Stack */
function stack(t){
  let s=heading(t,'03 / STACK',"What's in the box");
  config.stack.forEach((name,i)=>{
    const col=i%5,row=Math.floor(i/5),x=48+col*160,y=104+row*72;
    s+=rect(x,y,148,58,t.panel,12,0.25+i*0.1,`stroke="${t.border}"`);
    for(let r=0;r<3;r++) for(let c=0;c<3;c++) if((r+c+i)%3!==0) s+=sq(x+14+c*11,y+14+r*11,8,t.squares[1+((r+c+i)%4)],0.35+i*0.1+0.03*(r+c));
    s+=text(x+92,y+36,name,{size:name.length>11?14.5:16,weight:700,fill:t.text,anchor:'middle',delay:0.45+i*0.1});
  });
  return wrap(t,272,s,'Tech stack: '+config.stack.join(', '));
}

/* 4 Projects */
function projects(t){
  let s=heading(t,'04 / SELECTED WORK','Featured projects');
  config.projects.forEach((p,i)=>{
    const col=i%2,row=Math.floor(i/2),x=48+col*400,y=102+row*108;
    s+=rect(x,y,384,94,t.panel,14,0.25+i*0.18,`stroke="${t.border}"`);
    s+=decoRow(t,x+18,y+16,3,0.4+i*0.18,10,4);
    s+=text(x+18,y+52,p.name,{size:19,weight:800,fill:t.text,delay:0.5+i*0.18});
    s+=text(x+18,y+72,p.detail,{size:13.5,fill:t.secondary,delay:0.58+i*0.18});
    s+=text(x+366,y+30,p.metric,{size:12,weight:700,fill:t.squares[3],anchor:'end',delay:0.66+i*0.18});
  });
  return wrap(t,332,s,'Featured projects by Manan Arora');
}

/* 5 Stats towers */
function stats(t){
  let s=heading(t,'05 / GITHUB STATS','Built from real numbers');
  s+=text(832,42,'auto-updates daily',{size:12,fill:t.secondary,anchor:'end',family:'mono',delay:0.15});
  const items=[['Public repos',data.stats.publicRepos],['Followers',data.stats.followers],['Following',data.stats.following],['Stars earned',data.stats.stars],['Issues authored',data.stats.issuesAuthored]];
  const baseline=238;
  items.forEach(([label,value],i)=>{
    const cx=128+i*156, blocks=value===0?1:Math.min(4,Math.max(2,Math.round(Math.sqrt(value)*1.8)));
    for(let b=0;b<blocks;b++){
      const fill=value===0?t.squares[0]:t.squares[1+(b%4)];
      s+=sq(cx-15,baseline-(b+1)*30,30,fill,0.35+i*0.14+b*0.09);
    }
    s+=text(cx,baseline-blocks*30-14,String(value),{size:26,weight:800,fill:t.text,anchor:'middle',delay:0.8+i*0.14});
    s+=text(cx,baseline+28,label,{size:13.5,fill:t.secondary,anchor:'middle',delay:0.9+i*0.14});
  });
  s+=rect(48,baseline+2,784,2,t.border,1,0.3);
  return wrap(t,292,s,'GitHub stats for MananArora16');
}

/* 6 Languages — 100 squares */
function languages(t){
  let s=heading(t,'06 / TOP LANGUAGES','100 squares · 1 square = 1%');
  const langs=[...data.languages].sort((a,b)=>b.percent-a.percent);
  const shades=[4,3,2,1,0];
  const cells=[]; langs.forEach((l,i)=>{ for(let n=0;n<Math.round(l.percent);n++) cells.push(shades[Math.min(i,4)]); });
  while(cells.length<100) cells.push(0); cells.length=100;
  cells.forEach((shade,i)=>{
    const col=i%25,row=Math.floor(i/25);
    s+=sq(68+col*30,104+row*30,24,t.squares[shade],0.2+i*0.012);
  });
  let x=68;
  langs.forEach((l,i)=>{
    s+=sq(x,242,14,t.squares[shades[Math.min(i,4)]],1.5+i*0.12);
    const label=`${l.name} ${l.percent}%`;
    s+=text(x+22,254,label,{size:14.5,weight:600,fill:t.text,delay:1.55+i*0.12});
    x+=34+label.length*8.6;
  });
  return wrap(t,284,s,'Top languages: '+langs.map(l=>`${l.name} ${l.percent}%`).join(', '));
}

/* 7 Contributions */
function contributions(t){
  const c=data.contributions||{};
  let s=heading(t,'07 / CONTRIBUTIONS','A year of squares');
  let levels=[];
  if(Array.isArray(c.weeks)&&c.weeks.length){
    levels=c.weeks.flatMap(w=>(w.days||w).map(day=>typeof day==='number'?day:(day.level??0)));
  } else {
    let seed=1606; const rnd=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; };
    for(let i=0;i<52*7;i++){ const r=rnd(); levels.push(r<0.42?0:r<0.62?1:r<0.8?2:r<0.93?3:4); }
  }
  levels=levels.slice(0,52*7); while(levels.length<52*7) levels.push(0);
  const streakLen=c.longestStreak||0;
  const streakStart=Number.isInteger(c.longestStreakStartIndex)?c.longestStreakStartIndex:210;
  levels.forEach((level,i)=>{
    const col=Math.floor(i/7),row=i%7,inStreak=streakLen>0&&i>=streakStart&&i<streakStart+streakLen;
    const fill=inStreak?t.squares[4]:t.squares[Math.max(0,Math.min(4,level))];
    s+=rect(76+col*14,106+row*14,11,11,fill,2.5,0.15+col*0.025,inStreak?`stroke="${t.text}" stroke-width="1"`:'');
  });
  const total=c.total==null?'—':c.total;
  s+=text(76,238,`Total contributions: ${total}`,{size:15,weight:700,fill:t.text,delay:1.6});
  s+=text(420,238,`Longest streak: ${streakLen} days`,{size:15,weight:700,fill:t.squares[3],delay:1.72});
  if(c.sample) s+=text(832,262,'sample data — updates daily via Actions',{size:12.5,fill:t.secondary,anchor:'end',family:'mono',delay:1.85});
  else s+=text(832,262,'updates daily via Actions',{size:12.5,fill:t.secondary,anchor:'end',family:'mono',delay:1.85});
  return wrap(t,286,s,'Contribution graph'+(c.sample?' (sample data, updates daily)':''));
}

/* 8 Links */
function links(t){
  let s=heading(t,'08 / LINKS','Say hello');
  config.links.forEach((l,i)=>{
    const x=48+i*200;
    s+=rect(x,104,184,64,t.panel,14,0.25+i*0.16,`stroke="${t.border}"`);
    s+=decoRow(t,x+16,116,3,0.4+i*0.16,9,3);
    s+=text(x+16,144,l.label,{size:15,weight:800,fill:t.text,delay:0.5+i*0.16});
    s+=text(x+16,161,l.value,{size:l.value.length>20?11:12,fill:t.secondary,delay:0.58+i*0.16});
  });
  return wrap(t,196,s,'Links: LinkedIn, GitHub, X and email');
}

/* 9 Footer */
function footer(t){
  let s=text(48,46,'09 / FOOTER',{size:12,weight:700,fill:t.squares[3],family:'mono',delay:0.05,spacing:2.5});
  s+=text(48,84,'$ git push origin main',{size:22,weight:700,fill:t.text,family:'mono',delay:0.2});
  for(let i=0;i<28;i++) s+=sq(48+i*20,104,15,t.squares[1+(i%4)],0.5+i*0.055);
  s+=text(48,156,'Everything up-to-date ✓',{size:16,weight:700,fill:t.squares[3],family:'mono',delay:2.15});
  s+=text(832,156,'Manan Arora · Panipat, India',{size:13,fill:t.secondary,anchor:'end',delay:2.3});
  return wrap(t,184,s,'git push origin main — Everything up-to-date');
}

const cards=[
  ['card-1-header',header],['card-2-about',about],['card-3-stack',stack],
  ['card-4-projects',projects],['card-5-stats',stats],['card-6-languages',languages],
  ['card-7-contributions',contributions],['card-8-links',links],['card-9-footer',footer]
];
mkdirSync(join(root,'assets'),{recursive:true});
let count=0;
for(const [name,fn] of cards){
  for(const [mode,theme] of Object.entries(THEMES)){
    const svg=fn(theme);
    if(!svg.startsWith('<svg')||!svg.trimEnd().endsWith('</svg>')) throw new Error(`Invalid SVG structure: ${name}-${mode}`);
    if(/<script|href="http|url\(http/.test(svg)) throw new Error(`External reference in ${name}-${mode}`);
    writeFileSync(join(root,'assets',`${name}-${mode}.svg`),svg);
    count++;
  }
}
console.log(`Rendered ${count} SVG cards to assets/`);
