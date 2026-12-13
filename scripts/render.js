// Renders every graphic in the profile README, in a light and a dark version.
// Style: an engineering drawing sheet. Drafting paper, ink lines, one molten-orange accent.
// Usage: node scripts/render.js <folder with cloned project repos> <out dir>
// Needs: npm i playwright simple-icons   (and Chrome, or `npx playwright install chromium`)
// Fonts come from docs/fonts. Outdoor Office shots live in scripts/shots.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const si = require('simple-icons');

const [repos, out] = process.argv.slice(2).map((p) => path.resolve(p));
const root = path.join(__dirname, '..');
const R = (p) => 'file://' + path.join(repos, p);
const S = (p) => 'file://' + path.join(__dirname, 'shots', p);
const font = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'docs/fonts', f)).toString('base64')}) format("woff2")`;
const FONTS = `
@font-face{font-family:Sans;font-weight:400;src:${font('ibm-plex-sans-latin-400-normal.woff2')}}
@font-face{font-family:Sans;font-weight:600;src:${font('ibm-plex-sans-latin-600-normal.woff2')}}
@font-face{font-family:Cond;font-weight:500;src:${font('ibm-plex-sans-condensed-latin-500-normal.woff2')}}
@font-face{font-family:Mono;font-weight:400;src:${font('ibm-plex-mono-latin-400-normal.woff2')}}`;

const THEMES = {
  light: { paper: '#f5f3ee', sheet: '#fbfaf7', ink: '#16181b', muted: '#5b6168', line: '#d8d4ca', grid: '#e9e6de', melt: '#e8590c', meltInk: '#b8430a' },
  dark: { paper: '#111315', sheet: '#16191c', ink: '#e9e7e2', muted: '#9aa0a7', line: '#2b3035', grid: '#1b1f22', melt: '#ff7a1a', meltInk: '#ff8c3a' },
};

function icon(key, size, color) {
  if (key === 'csharp') return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" style="font:600 14px Sans;fill:${color}">C#</text></svg>`;
  const i = si['si' + key[0].toUpperCase() + key.slice(1)];
  if (!i) throw new Error('missing icon ' + key);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${i.path}" fill="${color}"/></svg>`;
}

// ---------- the float-zone drawing ----------
function fz(t) {
  return `
  <defs>
    <pattern id="poly" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10 L10 0 M-2 2 L2 -2 M8 12 L12 8" stroke="${t.muted}" stroke-width=".6" opacity=".55"/></pattern>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <g fill="none" stroke-width="1.4">
    <rect x="160" y="28" width="80" height="204" fill="url(#poly)" stroke="none"/>
    <path d="M160 232 V28 H240 V232" stroke="${t.ink}"/>
    <ellipse class="halo" cx="200" cy="264" rx="78" ry="34" fill="${t.melt}" opacity=".18" filter="url(#blur)"/>
    <path class="zone" fill="${t.melt}" d="M160 232 Q200 246 240 232 C238 246 225 253 222 261 V268 C226 279 240 286 250 293 Q200 283 150 293 C160 286 174 279 178 268 V261 C175 253 162 246 160 232 Z"/>
    <path stroke="${t.ink}" d="M150 293 Q200 283 250 293 V430 C250 452 214 470 204 482 V506 M150 293 V430 C150 452 186 470 196 482 V506"/>
    <path stroke="${t.muted}" stroke-width=".8" opacity=".7" d="M166 300 V424"/>
    <rect stroke="${t.ink}" x="186" y="506" width="28" height="20"/>
    <rect x="96" y="258" width="80" height="9" fill="${t.sheet}" stroke="${t.melt}" stroke-width="2"/>
    <rect x="224" y="258" width="80" height="9" fill="${t.sheet}" stroke="${t.melt}" stroke-width="2"/>
    <path class="rf" stroke="${t.melt}" stroke-dasharray="4 5" d="M304 262 H346 V196"/>
    <g stroke="${t.muted}" stroke-width=".8">
      <path d="M200 120 H120 L106 106 H12"/><path d="M346 196 V176 H392"/><path d="M232 250 L300 226 H392"/>
      <path d="M96 263 H66 L52 278 H12"/><path d="M150 380 H12"/><path d="M214 516 H392"/>
      <path d="M330 330 V420 M324 410 L330 420 L336 410"/>
    </g>
  </g>
  <g class="lbl">
    <text x="12" y="100">POLY FEED ROD</text><text x="392" y="170" text-anchor="end">RF POWER</text>
    <text x="392" y="220" text-anchor="end">MOLTEN ZONE</text><text x="12" y="272">RF COIL</text>
    <text x="12" y="374">SINGLE CRYSTAL</text><text x="392" y="510" text-anchor="end">SEED</text><text x="342" y="380">TRAVEL</text>
  </g>`;
}

// ---------- header: a standalone animated SVG ----------
function header(theme) {
  const t = THEMES[theme], W = 1200, H = 520;
  const cell = (x, k, v, dot) => `<text x="${x + 16}" y="${H - 52}" class="k">${k}</text>
    ${dot ? `<circle cx="${x + 20}" cy="${H - 29}" r="4" fill="${t.melt}"/>` : ''}<text x="${x + (dot ? 32 : 16)}" y="${H - 24}" class="v">${v}</text>
    ${x > 40 ? `<path d="M${x} ${H - 76} V${H - 8}" stroke="${t.ink}"/>` : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mahmud Al-Asadi. Automation engineer who writes software.">
<style>${FONTS}
.n{font:600 64px Sans;fill:${t.ink};letter-spacing:-2px}.s{font:400 24px Sans;fill:${t.muted}}
.k,.lbl text{font:500 12.5px Cond;fill:${t.muted};letter-spacing:1px}.v{font:400 17px Sans;fill:${t.ink}}
.cap{font:400 14px Sans;fill:${t.muted}}.capb{font:500 12.5px Cond;fill:${t.ink};letter-spacing:1px}
.zone{animation:g 3.6s ease-in-out infinite}.halo{animation:h 3.6s ease-in-out infinite}.rf{animation:rf 1.2s linear infinite}
@keyframes g{50%{opacity:.78}}@keyframes h{50%{opacity:.3}}@keyframes rf{to{stroke-dashoffset:-18}}
@media (prefers-reduced-motion:reduce){.zone,.halo,.rf{animation:none}}
</style>
<defs><pattern id="gr" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${t.grid}"/></pattern></defs>
<rect width="${W}" height="${H}" fill="${t.paper}"/>
<text x="56" y="140" class="n">Mahmud Al-Asadi</text>
<rect x="56" y="162" width="56" height="4" fill="${t.melt}"/>
<text x="56" y="214" class="s">Automation engineer who writes software.</text>
<text x="56" y="250" class="s">By day, the machines that grow silicon crystals.</text>
<text x="56" y="286" class="s">The rest of the time, apps from the database to the screen.</text>
<text x="56" y="${H - 112}" class="cap"><tspan class="capb">FIG. 1 </tspan> Float-zone growth, the process I work on. The coil melts a thin band</text>
<text x="56" y="${H - 92}" class="cap">of the rod, and the silicon below it freezes as one crystal.</text>
<g transform="translate(800 22) scale(.76)"><rect width="400" height="540" fill="${t.sheet}"/><rect width="400" height="540" fill="url(#gr)"/>${fz(t)}</g>
<rect x="8" y="${H - 76}" width="${W - 16}" height="68" fill="${t.sheet}"/>
<path d="M8 ${H - 76} H${W - 8}" stroke="${t.ink}"/>
${cell(8, 'BASED IN', 'Denmark')}${cell(304, 'DAY JOB', 'Automation, float-zone silicon')}
${cell(600, 'SPEAKS', 'Danish, English')}${cell(896, 'NEWEST', 'JobHunter, December 2026', true)}
<rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="${t.ink}" stroke-width="1.5"/>
</svg>`;
}

// ---------- cards ----------
const stack = (l) => `<div class="stack">${l.map((x) => `<span>${x}</span>`).join('<i>/</i>')}</div>`;
function half(id, label, title, text, st, media) {
  return `<div class="card half" id="${id}"><div class="media">${media}</div>
    <div class="body"><div class="label">${label}</div><div class="t">${title} <b>↗</b></div><p>${text}</p>${stack(st)}</div></div>`;
}
function phones(srcs) {
  const n = srcs.length, w = 150, gap = 22, x0 = (600 - (n * w + (n - 1) * gap)) / 2;
  return srcs.map((s, i) => `<img class="shot phone" src="${s}" style="width:${w}px;left:${x0 + i * (w + gap)}px;top:${i % 2 ? 22 : 44}px">`).join('');
}
const cards = {
  codequest: () => `<div class="card lead" id="codequest">
    <div class="media"><img class="shot" src="${R('CodeQuest/docs/images/dashboard.webp')}" style="width:600px;left:22px;top:22px"></div>
    <div class="body"><div class="label">Learning platform</div><div class="t">CodeQuest <b>↗</b></div>
      <p>A programming academy dressed up as an RPG. You clear lessons, write real Python and C# in the browser, and fight bosses that quiz you.</p>
      <p class="note">Every run of learner code gets its own process, with limits on time, CPU, memory and output.</p>
      ${stack(['.NET 10', 'Blazor', 'EF Core', 'SQLite', 'Roslyn'])}</div></div>`,
  jobhunter: () => `<div class="card spec" id="jobhunter">
    <div class="body"><div class="label">Web app · newest</div><div class="t">JobHunter <b>↗</b></div>
      <p>My own job search assistant for the Danish market. It collects ads, scores each one against my real CV, and helps write applications in Danish that don't sound like a template.</p>
      <p>It never sends anything on its own.</p>
      ${stack(['Next.js 16', 'TypeScript', 'PostgreSQL', 'Prisma', 'Claude API'])}</div>
    <dl><dt>Sources</dt><dd>Jobindex RSS feeds. Indeed is assisted: you import what you like.</dd>
      <dt>Manners</dt><dd>Reads robots.txt before every request and backs off when a site says no.</dd>
      <dt>Writing</dt><dd>A plan, a Danish draft, then a review that strips claims the CV can't back up.</dd>
      <dt>Tracking</dt><dd>From new lead to offer, with notes, reminders and a timeline.</dd></dl></div>`,
  sandsynlighedsregning: () => `<div class="card nums" id="sandsynlighedsregning">
    <div class="label">Desktop app · Python</div><div class="t">Sandsynlighedsregning <b>↗</b></div>
    <div class="figs"><div><b>720</b><span>past exam questions</span></div><div><b>20</b><span>exam sittings, 2003 to 2025</span></div>
      <div><b>689</b><span>with the official answer</span></div><div><b class="hot">0</b><span>network connections allowed</span></div></div>
    <div class="cols"><p>An offline study app for DTU's probability course, 02405. Paste a question and it finds the match in the old exams, with the official answer and the worked-solution page it came from.</p>
      <div><p>It isn't a chatbot: if no official answer exists, it says so. The Windows installer bundles everything, OCR included.</p>${stack(['Python', 'FastAPI', 'PyMuPDF', 'React', 'Tauri'])}</div></div></div>`,
  overlo4d: () => half('overlo4d', 'iPhone app', 'Overlo4d', 'Gym, food and sleep in one tracker, with widgets and Apple Health. 370+ tests on the core logic.',
    ['Swift', 'SwiftUI', 'WidgetKit', 'HealthKit'], phones(['workout', 'home', 'progress'].map((n) => R(`Overlo4d/docs/images/screen-${n}.png`)))),
  'api-architect': () => half('api-architect', 'Developer tool', 'API-Architect', 'Import an OpenAPI spec, send requests to localhost, design an API and download it as a .NET project.',
    ['ASP.NET Core', 'React', 'TypeScript', 'PostgreSQL'], `<img class="shot" src="${R('API-Architect/docs/images/api-designer.png')}" style="width:520px;left:40px;top:28px">`),
  bastiontd: () => half('bastiontd', 'iPhone game', 'BastionTD', 'Pixel-art tower defense where every sprite, the font and all the sound are made in code.',
    ['Swift', 'SpriteKit'], `<img class="shot px" src="${R('BastionTD/docs/screenshots/05-landscape.png')}" style="width:540px;left:30px;top:32px">`),
  outdooroffice: () => half('outdooroffice', 'Community web app', 'outdooroffice', 'Events, check-ins, waitlists and push reminders for an outdoor training community.',
    ['React', 'TypeScript', 'Firebase'], phones(['events', 'feed'].map((n) => S(`oo-${n}.png`)))),
};

const stats = [['7', 'apps in public repos'], ['7', 'pull requests merged upstream'], ['840+', 'automated tests'], ['4', 'platforms: web, iOS, desktop, PLC']];

const oss = [
  { id: 'bigwigs', name: 'BigWigs', what: 'Boss-encounter addon · Lua', n: 4, prs: ['Search box for the sound pickers', 'Uncapped unfiltered sound list', 'Aligned boss statistics table', 'Fix for empty search results'] },
  { id: 'wowanalyzer', name: 'WoWAnalyzer', what: 'Combat-log analysis · TypeScript', n: 2, prs: ['Brewmaster personal-best comparison', 'DPS stat backed by Warcraft Logs'] },
  { id: 'arcui', name: 'ArcUI', what: 'UI addon · Lua', n: 1, prs: ['Castbar optimizations and per-zone resource colors'] },
];

const tools = [
  ['Most days', [['csharp', 'C#'], ['dotnet', '.NET'], ['typescript', 'TypeScript'], ['react', 'React'], ['nextdotjs', 'Next.js'], ['blazor', 'Blazor']]],
  ['Also shipped', [['python', 'Python'], ['fastapi', 'FastAPI'], ['swift', 'Swift'], ['tauri', 'Tauri'], ['lua', 'Lua'], ['firebase', 'Firebase']]],
  ['Data', [['postgresql', 'PostgreSQL'], ['sqlite', 'SQLite'], ['prisma', 'Prisma']]],
  ['Shipping', [['docker', 'Docker'], ['githubactions', 'GitHub Actions'], ['git', 'Git']]],
  ['At work', [], ['Beckhoff TwinCAT', 'OPC UA', 'Servo drives']],
  ['Learning', [], ['Security, in depth']],
];
const langs = JSON.parse(fs.readFileSync(path.join(__dirname, 'languages.json'), 'utf8'));
// language bar: accent for the largest share, then ink tints
const langColor = (t, i) => [t.melt, t.ink, t.muted, '#8a8f96', '#b5b0a6', t.line][i] || t.line;

function page(theme) {
  const t = THEMES[theme];
  const total = langs.rows.reduce((a, r) => a + r[1], 0);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{background:transparent;font:400 18px/1.5 Sans;color:${t.ink};padding:20px;-webkit-font-smoothing:antialiased}
  .label,dt{font:500 13px/1.2 Cond;letter-spacing:.08em;text-transform:uppercase;color:${t.muted}}
  .t{font:600 34px/1.1 Sans;letter-spacing:-.6px;margin:8px 0 12px}.t b{font-size:20px;color:${t.meltInk};vertical-align:8px;font-weight:600}
  p{color:${t.ink};margin:0 0 12px}
  .stack{font:400 14px Mono;color:${t.muted};display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px}.stack i{font-style:normal;color:${t.line}}
  .card{background:${t.sheet};border:2px solid ${t.ink};margin-bottom:20px;position:relative;overflow:hidden}
  .media{position:relative;overflow:hidden;background-color:${t.paper};background-image:linear-gradient(${t.grid} 1px,transparent 1px),linear-gradient(90deg,${t.grid} 1px,transparent 1px);background-size:20px 20px}
  .shot{position:absolute;border:1px solid ${t.line}}.phone{border:4px solid ${t.ink};border-radius:18px}.px{image-rendering:pixelated}
  .lead{width:1000px;height:430px;display:grid;grid-template-columns:644px 1fr}.lead .media{border-right:2px solid ${t.ink}}
  .lead .body{padding:34px 30px}.lead p{font-size:17px}
  .note{font-size:15.5px!important;color:${t.muted}!important;border-left:2px solid ${t.melt};padding-left:12px}
  .spec{width:1000px;display:grid;grid-template-columns:1fr 1fr}.spec .body{padding:34px 32px;border-right:2px solid ${t.ink}}
  .spec dl{padding:22px 32px;display:grid;grid-template-columns:110px 1fr;align-content:center}
  .spec dt,.spec dd{padding:13px 0;border-top:1px solid ${t.line}}.spec dt:first-of-type,.spec dt:first-of-type+dd{border-top:0}
  .spec dd{margin:0;font-size:16px;line-height:1.4}
  .nums{width:1000px;padding:32px}
  .figs{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid ${t.ink};border-bottom:2px solid ${t.ink};margin:6px 0 20px}
  .figs div{padding:16px 16px 14px}.figs div:first-child{padding-left:0}.figs div+div{border-left:1px solid ${t.line}}
  .figs b{display:block;font:600 54px/1 Sans;letter-spacing:-1.5px}.figs b.hot{color:${t.meltInk}}.figs span{font-size:15px;color:${t.muted}}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:36px}.cols p{font-size:17px}
  .half{width:600px;height:515px}.half .media{height:290px;border-bottom:2px solid ${t.ink}}.half .body{padding:24px 28px}
  #stats{width:1000px;display:grid;grid-template-columns:repeat(4,1fr);background:${t.sheet};border:2px solid ${t.ink}}
  #stats div{padding:18px 20px 16px}#stats div+div{border-left:2px solid ${t.ink}}
  #stats b{display:block;font:600 46px/1 Sans;letter-spacing:-1.2px;margin-bottom:10px}
  .oss{width:320px;height:300px;padding:22px;background:${t.sheet};border:2px solid ${t.ink}}
  .oss .nm{font:600 24px Sans;letter-spacing:-.4px}.oss .wh{font-size:14px;color:${t.muted};margin-bottom:12px}
  .oss .cnt{font:500 13px Cond;letter-spacing:.08em;text-transform:uppercase;color:${t.meltInk};margin-bottom:6px}
  .oss li{list-style:none;font-size:15px;line-height:1.35;padding:7px 0;border-top:1px dashed ${t.line}}
  #tools{width:1000px;background:${t.sheet};border:2px solid ${t.ink};padding:10px 32px 28px}
  .row{display:grid;grid-template-columns:150px 1fr;align-items:center;padding:14px 0;border-bottom:1px solid ${t.line}}
  .items{display:flex;flex-wrap:wrap;gap:10px 22px}.it{display:flex;align-items:center;gap:8px;font-size:16px}
  .chip{font-size:15px;padding:3px 12px;border:1px solid ${t.ink}}
  .lh{display:flex;justify-content:space-between;margin:24px 0 10px}.lh small{font-size:13px;color:${t.muted}}
  .bar{display:flex;height:12px;gap:2px}.legend{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:12px;font-size:15px}
  .legend span{display:flex;align-items:center;gap:7px}.sw{width:10px;height:10px;display:inline-block}
  #footer{width:1000px;display:grid;grid-template-columns:1.4fr 1fr 1fr;border:2px solid ${t.ink};background:${t.sheet}}
  #footer div{padding:14px 18px}#footer div+div{border-left:2px solid ${t.ink}}#footer b{display:block;font:400 17px Sans;margin-top:3px}
  </style></head><body>
  ${Object.values(cards).map((f) => f()).join('')}
  <div id="stats">${stats.map(([n, l]) => `<div><b>${n}</b><span class="label">${l}</span></div>`).join('')}</div><br>
  ${oss.map((o) => `<div class="oss" id="oss-${o.id}"><div class="nm">${o.name} <span style="color:${t.meltInk};font-size:16px;vertical-align:5px">↗</span></div><div class="wh">${o.what}</div>
    <div class="cnt">${o.n} merged pull request${o.n > 1 ? 's' : ''}</div><ul style="padding:0">${o.prs.map((p) => `<li>${p}</li>`).join('')}</ul></div><br>`).join('')}
  <div id="tools">${tools.map(([k, ic, chips]) => `<div class="row"><span class="label">${k}</span><div class="items">
      ${ic.map(([i, n]) => `<span class="it">${['csharp', 'dotnet'].includes(i) ? '' : icon(i, 20, t.ink)}${n}</span>`).join('')}${(chips || []).map((c) => `<span class="chip">${c}</span>`).join('')}</div></div>`).join('')}
    <div class="lh"><span class="label" style="color:${t.ink}">Code by language</span><small>${langs.stamp}</small></div>
    <div class="bar">${langs.rows.map(([, n], i) => `<i style="flex:${n};background:${langColor(t, i)}"></i>`).join('')}</div>
    <div class="legend">${langs.rows.map(([nm, n], i) => `<span><i class="sw" style="background:${langColor(t, i)}"></i>${nm} ${(100 * n / total).toFixed(1)}%</span>`).join('')}</div>
  </div><br>
  <div id="footer"><div><span class="label">Drawn by</span><b>Mahmud Al-Asadi</b></div><div><span class="label">Rev.</span><b>December 2026</b></div><div><span class="label">Note</span><b>Thanks for stopping by</b></div></div>
  </body></html>`;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {});
  const ids = [...Object.keys(cards), 'stats', ...oss.map((o) => 'oss-' + o.id), 'tools', 'footer'];
  for (const theme of Object.keys(THEMES)) {
    fs.writeFileSync(path.join(root, 'assets', `header-${theme}.svg`), header(theme));
    const tmp = path.join(require('os').tmpdir(), `profile-${theme}.html`);
    fs.writeFileSync(tmp, page(theme));
    const pg = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
    await pg.goto('file://' + tmp); await pg.waitForTimeout(800);
    for (const id of ids) {
      // show one graphic at a time, at a whole-pixel position, so no edge gets clipped
      await pg.evaluate((keep) => { for (const el of document.body.children) el.style.display = el.id === keep ? '' : 'none'; }, id);
      await pg.locator('#' + id).screenshot({ path: path.join(out, `${id}-${theme}.png`), omitBackground: true });
    }
    await pg.close();
  }
  await b.close();
  console.log('rendered', ids.length * 2, 'images + 2 headers');
})();
