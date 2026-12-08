// Renders every static graphic in the profile README, in a dark and a light version.
// Usage: node scripts/render.js <folder with cloned project repos> <out dir>
// Needs: npm i playwright simple-icons   (and Chrome, or `npx playwright install chromium`)
// Project screenshots come from each repo's own docs folder; Outdoor Office shots
// come from its demo build (cd web && npm ci && npx vite build --mode demo) via shots/.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const si = require('simple-icons');
const sharp = (() => { try { return require('sharp'); } catch { return null; } })();

const [repos, out] = process.argv.slice(2).map((p) => path.resolve(p));
const shots = path.join(__dirname, 'shots');
const file = (p) => 'file://' + p;
const R = (p) => file(path.join(repos, p));
const S = (p) => file(path.join(shots, p));

const THEMES = {
  dark: { card: '#11161F', card2: '#0B0E14', line: '#222B38', ink: '#E6EDF3', muted: '#8B98A9', chip: '#1A212C' },
  light: { card: '#FFFFFF', card2: '#F6F8FA', line: '#D8DEE4', ink: '#1F2328', muted: '#59636E', chip: '#EEF1F4' },
};
const AMBER = '#F5A524', VIOLET = '#9D8CFF';

// ---------- icons ----------
function lum(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function icon(key, size, theme) {
  if (key === 'csharp') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" style="font:800 14px Inter;fill:${VIOLET}">C#</text></svg>`;
  }
  const i = si['si' + key[0].toUpperCase() + key.slice(1)];
  if (!i) throw new Error('missing icon ' + key);
  let fill = '#' + i.hex;
  if (theme === 'dark' && lum(fill) < 0.1) fill = '#C9D1D9';
  if (theme === 'light' && lum(fill) > 0.6) fill = '#8A6D00';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><title>${i.title}</title><path d="${i.path}" fill="${fill}"/></svg>`;
}

// ---------- content ----------
const projects = [
  { id: 'codequest', wide: true, accent: '#D9A74A', kind: 'Learning platform · .NET 10',
    title: 'CodeQuest', tag: 'A programming academy built as an RPG. Learners write real Python and C#, run it in a sandbox, and fight bosses that quiz them.',
    icons: ['csharp', 'dotnet', 'blazor', 'sqlite', 'python'], chips: ['36 lessons', 'Sandboxed runner'],
    media: `<img class="shot" style="width:640px;left:20px;top:36px" src="${R('CodeQuest/docs/images/dashboard.webp')}">
            <img class="shot" style="width:210px;left:470px;top:150px;border-radius:20px" src="${R('CodeQuest/docs/images/mobile-lesson.webp')}">` },
  { id: 'api-architect', accent: VIOLET, kind: 'Developer tool · ASP.NET Core + React',
    title: 'API Architect', tag: 'Import, test and design APIs, then generate C# from them.',
    icons: ['dotnet', 'react', 'typescript', 'postgresql', 'docker'], chips: ['OpenAPI', 'Codegen'],
    media: `<img class="shot" style="width:470px;left:28px;top:26px" src="${R('API-Architect/docs/images/send-request.png')}">
            <img class="shot" style="width:420px;left:150px;top:96px" src="${R('API-Architect/docs/images/api-designer.png')}">` },
  { id: 'overlo4d', accent: '#F05138', kind: 'iOS app · Swift',
    title: 'Overlo4d', tag: 'Gym, food and sleep tracking with widgets and Apple Health.',
    icons: ['swift', 'apple', 'cloudflareworkers'], chips: ['370+ tests', 'Live Activity'],
    media: phones(['Overlo4d/docs/images/screen-workout.png', 'Overlo4d/docs/images/screen-home.png', 'Overlo4d/docs/images/screen-progress.png'], R) },
  { id: 'bastiontd', accent: '#6BCB77', kind: 'iOS game · SpriteKit',
    title: 'Bastion TD', tag: 'Pixel-art tower defense where every sprite and sound is made in code.',
    icons: ['swift', 'apple'], chips: ['13 heroes', 'Balance sim in CI'],
    media: `<img class="shot px" style="width:560px;left:20px;top:28px" src="${R('BastionTD/docs/screenshots/05-landscape.png')}">` },
  { id: 'outdooroffice', accent: '#7B5BB5', kind: 'Community web app · React + Firebase',
    title: 'Outdoor Office', tag: 'Events, check-ins and reminders for an outdoor training community.',
    icons: ['react', 'typescript', 'firebase', 'vite'], chips: ['PWA', 'Push', 'Danish UI'],
    media: phones(['oo-events.png', 'oo-feed.png', 'oo-me.png'], S) },
];
function phones(list, at) {
  return list.map((p, i) => {
    const mid = i === 1;
    return `<img class="shot phone" style="width:${mid ? 168 : 150}px;left:${[70, 216, 382][i]}px;top:${mid ? 30 : 62}px;z-index:${mid ? 2 : 1}" src="${at(p)}">`;
  }).join('');
}

const oss = [
  { id: 'bigwigs', name: 'BigWigs', what: 'Boss-encounter addon', n: 4, icon: 'lua', line: 'Searchable sound pickers, aligned stats table, dropdown fixes' },
  { id: 'wowanalyzer', name: 'WoWAnalyzer', what: 'Combat-log analysis site', n: 2, icon: 'typescript', line: 'Warcraft Logs DPS stat and a Brewmaster guide upgrade' },
  { id: 'arcui', name: 'ArcUI', what: 'UI addon', n: 1, icon: 'lua', line: 'Castbar optimizations and per-zone resource colors' },
];

const areas = [
  ['Back ends & APIs', 'EF Core, auth, OpenAPI', ['dotnet', 'postgresql', 'sqlite']],
  ['Front ends', 'React, Blazor, design systems', ['react', 'typescript', 'blazor']],
  ['Native iOS', 'SwiftUI, SpriteKit, widgets', ['swift', 'apple']],
  ['Developer tooling', 'Codegen, sandboxes, CI', ['githubactions', 'docker', 'git']],
  ['Industrial automation', 'TwinCAT, OPC UA, drives', ['python', 'fastapi']],
  ['Cloud & serverless', 'Firebase, Workers, push', ['firebase', 'cloudflareworkers']],
];

const tiers = [
  { label: 'Shipped in public projects', color: AMBER, items: [['csharp', 'C#'], ['dotnet', '.NET'], ['blazor', 'Blazor'], ['typescript', 'TypeScript'], ['react', 'React'], ['swift', 'Swift'], ['postgresql', 'PostgreSQL'], ['sqlite', 'SQLite'], ['firebase', 'Firebase'], ['tailwindcss', 'Tailwind'], ['vite', 'Vite'], ['docker', 'Docker'], ['githubactions', 'Actions'], ['lua', 'Lua']] },
  { label: 'Day job', color: VIOLET, items: [['python', 'Python'], ['fastapi', 'FastAPI'], ['react', 'React'], ['git', 'Git']], chips: ['Beckhoff TwinCAT', 'OPC UA', 'Servo drives'] },
  { label: 'Exploring', color: '#8B98A9', items: [['cloudflareworkers', 'Workers'], ['modelcontextprotocol', 'MCP']] },
];

const langs = JSON.parse(fs.readFileSync(path.join(__dirname, 'languages.json'), 'utf8'));

const stats = [
  ['5', 'apps in public repos', 'github'],
  ['7', 'pull requests merged upstream', 'git'],
  ['590+', 'automated tests', 'githubactions'],
  ['3', 'platforms: web, iOS, PLC', 'apple'],
];

// ---------- page ----------
function page(theme) {
  const t = THEMES[theme];
  const chip = (c) => `<span class="chip">${c}</span>`;
  const card = (p) => `
  <div class="card ${p.wide ? 'wide' : 'half'}" id="${p.id}" style="--a:${p.accent}">
    <div class="media">${p.media}</div>
    <div class="body">
      <div class="kind">${p.kind}</div>
      <div class="title">${p.title}</div>
      <div class="tag">${p.tag}</div>
      <div class="foot"><div class="icons">${p.icons.map((k) => icon(k, p.wide ? 28 : 24, theme)).join('')}</div><div class="chips">${p.chips.map(chip).join('')}</div></div>
    </div>
  </div>`;
  const total = langs.rows.reduce((a, r) => a + r[1], 0);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}
  body{background:transparent;font-family:Inter,sans-serif;color:${t.ink};padding:20px;-webkit-font-smoothing:antialiased}
  .box{background:${t.card};border:1px solid ${t.line};border-radius:20px;overflow:hidden;position:relative}
  .card{background:${t.card};border:1px solid ${t.line};border-radius:20px;overflow:hidden;position:relative;margin-bottom:20px}
  .card .media{position:relative;overflow:hidden;background:
     radial-gradient(120% 90% at 70% 0%, color-mix(in srgb,var(--a) 34%,transparent), transparent 70%),
     linear-gradient(${t.card2},${t.card2})}
  .card .media::after{content:"";position:absolute;inset:0;background-image:linear-gradient(${t.line} 1px,transparent 1px),linear-gradient(90deg,${t.line} 1px,transparent 1px);background-size:24px 24px;opacity:.45;z-index:0}
  .shot{position:absolute;border-radius:10px;box-shadow:0 18px 40px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08);z-index:1}
  .phone{border-radius:22px;box-shadow:0 18px 40px rgba(0,0,0,.45),0 0 0 5px #0c0c0e}
  .px{image-rendering:pixelated}
  .half{width:600px;height:540px}.half .media{height:300px}
  .half .body{padding:22px 28px 24px}
  .wide{width:1000px;height:440px;display:flex;flex-direction:row-reverse}
  .wide .media{flex:0 0 640px;height:100%}.wide .body{padding:44px 36px;display:flex;flex-direction:column}
  .kind{font:600 15px Inter;color:var(--a)}
  .title{font:800 34px/1.1 'Inter Display',Inter;letter-spacing:-.5px;margin:6px 0 8px}
  .wide .title{font-size:46px;margin:10px 0 12px}
  .tag{font:400 19px/1.4 Inter;color:${t.muted};min-height:54px}
  .wide .tag{font-size:20px;flex:1}
  .foot{display:flex;justify-content:space-between;align-items:center;margin-top:16px;gap:10px}
  .wide .foot{flex-direction:column;align-items:flex-start;gap:16px}
  .icons{display:flex;gap:12px;align-items:center}
  .chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
  .chip{font:600 13px Inter;padding:6px 11px;border-radius:99px;background:${t.chip};color:${t.ink};white-space:nowrap}
  /* stats */
  #stats{width:1000px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
  .stat{padding:22px 22px 20px;border-radius:18px;background:${t.card};border:1px solid ${t.line};position:relative;overflow:hidden}
  .stat::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:${AMBER}}
  .stat .n{font:800 46px/1 'Inter Display',Inter;letter-spacing:-1px}
  .stat .l{font:500 15px/1.3 Inter;color:${t.muted};margin-top:8px}
  .stat .i{position:absolute;right:18px;top:18px;opacity:.9}
  /* oss */
  .oss{width:320px;height:200px;padding:22px;background:${t.card};border:1px solid ${t.line};border-radius:18px;display:flex;flex-direction:column}
  .oss .top{display:flex;align-items:center;gap:12px}
  .oss .logo{width:44px;height:44px;border-radius:12px;background:${t.chip};display:grid;place-items:center}
  .oss .nm{font:800 22px 'Inter Display',Inter}.oss .wh{font:500 13px Inter;color:${t.muted}}
  .oss .cnt{font:700 15px Inter;color:${AMBER};margin:18px 0 6px;display:flex;align-items:center;gap:8px}
  .oss .ln{font:400 15px/1.4 Inter;color:${t.muted}}
  /* areas */
  #areas{width:1000px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
  .area{padding:22px;border-radius:18px;background:${t.card};border:1px solid ${t.line}}
  .area .ic{display:flex;gap:10px;margin-bottom:16px;height:28px;align-items:center}
  .area .h{font:700 19px Inter}.area .s{font:400 15px Inter;color:${t.muted};margin-top:4px}
  /* stack */
  #stack{width:1000px;padding:28px 32px 8px}
  .tier{margin-bottom:22px}.tier .lab{font:700 15px Inter;display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .dot{width:10px;height:10px;border-radius:50%}
  .tiles{display:flex;flex-wrap:wrap;gap:10px}
  .tile{width:76px;height:76px;border-radius:14px;background:${t.card2};border:1px solid ${t.line};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;font:500 11px Inter;color:${t.muted}}
  .pill{height:40px;align-self:center;padding:0 16px;border-radius:99px;border:1.5px solid ${VIOLET};font:600 14px Inter;display:flex;align-items:center}
  .bar{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:2px;margin:6px 0 16px}
  .legend{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 0;font:500 15px Inter;padding-bottom:22px}
  .legend span{display:flex;align-items:center;gap:8px}
  .langhead{display:flex;justify-content:space-between;font:700 15px Inter;border-top:1px solid ${t.line};padding-top:22px}
  .langhead small{font:400 13px Inter;color:${t.muted}}
  /* footer */
  #footer{width:1000px;height:120px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6px;position:relative}
  #footer .t{font:700 22px 'Inter Display',Inter}#footer .s{font:400 15px Inter;color:${t.muted}}
  #footer svg.c{position:absolute;inset:0}
  </style></head><body>
  ${projects.map(card).join('')}
  <div id="stats">${stats.map(([n, l, k]) => `<div class="stat"><div class="i">${icon(k, 22, theme)}</div><div class="n">${n}</div><div class="l">${l}</div></div>`).join('')}</div><br>
  ${oss.map((o) => `<div class="oss" id="oss-${o.id}"><div class="top"><div class="logo">${icon(o.icon, 24, theme)}</div><div><div class="nm">${o.name}</div><div class="wh">${o.what}</div></div></div>
    <div class="cnt">● ${o.n} merged pull request${o.n > 1 ? 's' : ''}</div><div class="ln">${o.line}</div></div><br>`).join('')}
  <div id="areas">${areas.map(([h, s, ic]) => `<div class="area"><div class="ic">${ic.map((k) => icon(k, 26, theme)).join('')}</div><div class="h">${h}</div><div class="s">${s}</div></div>`).join('')}</div><br>
  <div class="box" id="stack">
    ${tiers.map((tr) => `<div class="tier"><div class="lab"><span class="dot" style="background:${tr.color}"></span>${tr.label}</div><div class="tiles">
      ${tr.items.map(([k, n]) => `<div class="tile">${icon(k, 28, theme)}${n}</div>`).join('')}${(tr.chips || []).map((c) => `<span class="pill">${c}</span>`).join('')}</div></div>`).join('')}
    <div class="langhead">Code by language <small>${langs.stamp}</small></div>
    <div class="bar">${langs.rows.map(([, n, c]) => `<i style="flex:${n};background:${c}"></i>`).join('')}</div>
    <div class="legend">${langs.rows.map(([nm, n, c]) => `<span><i class="dot" style="background:${c}"></i>${nm} ${(100 * n / total).toFixed(1)}%</span>`).join('')}</div>
  </div><br>
  <div id="footer"><svg class="c" width="1000" height="120"><path d="M0 60 H250 L270 40 H310" fill="none" stroke="${AMBER}" stroke-opacity=".5" stroke-width="1.5"/><path d="M1000 60 H750 L730 80 H690" fill="none" stroke="${AMBER}" stroke-opacity=".5" stroke-width="1.5"/><circle cx="310" cy="40" r="4" fill="none" stroke="${AMBER}"/><circle cx="690" cy="80" r="4" fill="none" stroke="${AMBER}"/></svg>
    <div class="t">Thanks for stopping by</div><div class="s">Denmark · English and Danish</div></div>
  </body></html>`;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const ids = [...projects.map((p) => p.id), 'stats', ...oss.map((o) => 'oss-' + o.id), 'areas', 'stack', 'footer'];
  for (const theme of Object.keys(THEMES)) {
    const tmp = path.join(require('os').tmpdir(), `profile-${theme}.html`);
    fs.writeFileSync(tmp, page(theme));
    const pg = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
    await pg.goto(file(tmp)); await pg.waitForTimeout(800);
    for (const id of ids) {
      const png = path.join(out, `${id}-${theme}.png`);
      await pg.locator('#' + id).screenshot({ path: png, omitBackground: true });
    }
    await pg.close();
  }
  await b.close();
  console.log('rendered', ids.length * 2, 'images');
})();
