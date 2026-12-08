// Generates the SVG assets for the profile README.
// Usage: node build-assets.js <outDir>
const fs = require('fs');
const path = require('path');
const si = require('simple-icons') // npm i simple-icons;

const out = process.argv[2];
const C = {
  bg: '#0B0E14', panel: '#11161F', border: '#1E2632', text: '#E6EDF3',
  muted: '#8B98A9', dim: '#4A5566', amber: '#F5A524', violet: '#9D8CFF',
};
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'SFMono-Regular', Consolas, Menlo, 'Liberation Mono', monospace";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const write = (name, svg) => fs.writeFileSync(path.join(out, name), svg.trim() + '\n');

// ---------- Header banner with a typed tagline ----------
function banner() {
  const W = 1200, H = 320;
  const phrases = [
    'C# and .NET on the back end',
    'React and TypeScript in the browser',
    'Swift on the iPhone',
    'PLCs and OPC UA on the plant floor',
  ];
  const fs_ = 22, cw = fs_ * 0.6, x0 = 92, y0 = 214;
  const cycle = phrases.length * 4; // seconds
  const typed = phrases.map((p, i) => {
    const w = Math.ceil(p.length * cw) + 4;
    const t = (s) => +((i * 4 + s) / cycle).toFixed(4);
    // window: type 0→1.4s, hold to 3.2s, erase to 3.7s
    const kt = [0, t(0), t(1.4), t(3.2), t(3.7), 1].filter((v, j, a) => j === 0 || v > a[j - 1]);
    const vals = kt.map((k) => (k === t(1.4) || k === t(3.2) ? w : 0));
    const xs = vals.map((v) => x0 + v);
    return `
    <clipPath id="c${i}"><rect x="${x0}" y="${y0 - 26}" height="36" width="0">
      <animate attributeName="width" dur="${cycle}s" repeatCount="indefinite" values="${vals.join(';')}" keyTimes="${kt.join(';')}"/>
    </rect></clipPath>
    <text x="${x0}" y="${y0}" clip-path="url(#c${i})" class="type">${esc(p)}</text>
    <rect y="${y0 - 19}" width="11" height="24" fill="${C.amber}" class="cursor" x="${x0}">
      <animate attributeName="x" dur="${cycle}s" repeatCount="indefinite" values="${xs.join(';')}" keyTimes="${kt.join(';')}"/>
      <animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" calcMode="discrete" values="${kt.map((k) => (k >= t(0) && k < t(3.7) ? 1 : 0)).join(';')}" keyTimes="${kt.join(';')}"/>
    </rect>`;
  }).join('');

  // circuit traces on the right: a nod to the electrical engineering side
  const traces = [
    'M760 40 H900 L940 80 H1120',
    'M820 120 H960 L1000 160 H1160',
    'M700 280 H880 L920 240 H1060 L1090 210 H1180',
    'M980 20 V60 L1010 90 V130',
    'M1080 300 V250 L1110 220 H1170',
  ];
  const nodes = [[1120, 80], [1160, 160], [1180, 210], [1010, 130], [1170, 220], [760, 40], [820, 120], [700, 280]];
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Mahmud Al-Asadi</title>
  <desc id="d">Software developer and automation engineer. C#, .NET, React, TypeScript, Swift.</desc>
  <defs>
    <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${C.bg}"/><stop offset="0.55" stop-color="${C.bg}" stop-opacity="0.2"/><stop offset="1" stop-color="${C.bg}" stop-opacity="0"/></linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.2" r="0.6"><stop offset="0" stop-color="${C.violet}" stop-opacity="0.18"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${C.border}" stroke-width="1"/></pattern>
    <style>
      .name{font:700 52px ${SANS};fill:${C.text};letter-spacing:-0.5px}
      .role{font:500 19px ${SANS};fill:${C.muted};letter-spacing:0.3px}
      .prompt{font:500 ${fs_}px ${MONO};fill:${C.amber}}
      .type{font:500 ${fs_}px ${MONO};fill:${C.text}}
      .trace{fill:none;stroke:${C.amber};stroke-width:1.5;stroke-opacity:0.35}
      .pulse{fill:none;stroke:${C.amber};stroke-width:2;stroke-linecap:round;stroke-dasharray:28 600}
      @media (prefers-reduced-motion: reduce){ .pulse, .cursor { display:none } }
    </style>
  </defs>
  <rect width="${W}" height="${H}" rx="16" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" rx="16" fill="url(#grid)" opacity="0.55"/>
  <rect width="${W}" height="${H}" rx="16" fill="url(#glow)"/>
  ${traces.map((d) => `<path class="trace" d="${d}"/>`).join('\n  ')}
  ${traces.slice(0, 3).map((d, i) => `<path class="pulse" d="${d}"><animate attributeName="stroke-dashoffset" from="628" to="0" dur="${5 + i * 1.5}s" begin="${i}s" repeatCount="indefinite"/></path>`).join('\n  ')}
  ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.bg}" stroke="${C.amber}" stroke-opacity="0.6" stroke-width="1.5"/>`).join('\n  ')}
  <rect width="${W}" height="${H}" rx="16" fill="url(#fade)"/>
  <rect x="64" y="70" width="4" height="148" rx="2" fill="${C.amber}"/>
  <text x="92" y="112" class="name">Mahmud Al-Asadi</text>
  <text x="94" y="150" class="role">SOFTWARE DEVELOPER  ·  AUTOMATION ENGINEER  ·  DENMARK</text>
  <text x="${x0 - 2}" y="${y0}" class="prompt" text-anchor="end">›</text>
  ${typed}
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${C.border}"/>
</svg>`;
}

// ---------- Tech stack, grouped by how well it's evidenced ----------
function lum(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function icon(key) {
  if (key === 'csharp') return { title: 'C#', text: 'C#', hex: '9D8CFF' };
  const i = si['si' + key[0].toUpperCase() + key.slice(1)];
  if (!i) throw new Error('missing icon ' + key);
  return i;
}
function stack() {
  const tiers = [
    { label: 'SHIPPED IN PUBLIC PROJECTS', note: 'see the repos below', color: C.amber, items: [
      ['csharp', 'C#'], ['dotnet', '.NET'], ['blazor', 'Blazor'], ['typescript', 'TypeScript'], ['react', 'React'],
      ['swift', 'Swift'], ['postgresql', 'PostgreSQL'], ['sqlite', 'SQLite'], ['firebase', 'Firebase'],
      ['tailwindcss', 'Tailwind'], ['vite', 'Vite'], ['docker', 'Docker'], ['githubactions', 'Actions'], ['lua', 'Lua'] ] },
    { label: 'DAY JOB', note: 'industrial automation, mostly private code', color: C.violet, items: [
      ['python', 'Python'], ['fastapi', 'FastAPI'], ['react', 'React'], ['git', 'Git'] ], chips: ['Beckhoff TwinCAT', 'OPC UA', 'Servo drives'] },
    { label: 'EXPLORING', note: 'newest additions, used in Overlo4d', color: C.muted, items: [
      ['cloudflareworkers', 'Workers'], ['modelcontextprotocol', 'MCP'] ] },
  ];
  const W = 900, padX = 32, tile = 64, gap = 14, cell = tile + gap;
  let y = 36, body = '';
  for (const t of tiers) {
    body += `<circle cx="${padX + 5}" cy="${y - 5}" r="5" fill="${t.color}"/>
    <text x="${padX + 20}" y="${y}" class="lbl">${t.label}</text>
    <text x="${padX + 20 + t.label.length * 8.6 + 14}" y="${y}" class="note">${esc(t.note)}</text>`;
    y += 18;
    let x = padX;
    for (const [k, name] of t.items) {
      if (x + tile > W - padX) { x = padX; y += tile + 14; }
      const ic = icon(k);
      let fill = '#' + ic.hex;
      if (lum(fill) < 0.1) fill = '#C9D1D9';
      const glyph = ic.path
        ? `<path transform="translate(${x + 20} ${y + 12}) scale(1)" d="${ic.path}" fill="${fill}"/>`
        : `<text x="${x + tile / 2}" y="${y + 33}" text-anchor="middle" style="font:800 22px ${SANS};fill:${fill}">${ic.text}</text>`;
      body += `<g><title>${esc(name)}</title><rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="12" fill="${C.panel}" stroke="${C.border}"/>${glyph}
      <text x="${x + tile / 2}" y="${y + 55}" text-anchor="middle" class="cap">${esc(name)}</text></g>`;
      x += cell;
    }
    for (const c of t.chips || []) {
      const w = Math.ceil(c.length * 8.2) + 28;
      if (x + w > W - padX) { x = padX; y += tile + 14; }
      body += `<rect x="${x}" y="${y + 16}" width="${w}" height="32" rx="16" fill="none" stroke="${t.color}" stroke-opacity="0.55"/>
      <text x="${x + w / 2}" y="${y + 37}" text-anchor="middle" class="chip">${esc(c)}</text>`;
      x += w + 10;
    }
    y += tile + 40;
  }
  const H = y - 12;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack grouped into shipped in public projects, day job, and exploring">
  <style>
    .lbl{font:700 13px ${SANS};fill:${C.text};letter-spacing:1.4px}
    .note{font:400 13px ${SANS};fill:${C.muted}}
    .cap{font:500 10px ${SANS};fill:${C.muted}}
    .chip{font:500 13px ${SANS};fill:${C.text}}
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="${C.bg}" stroke="${C.border}"/>
  ${body}
</svg>`;
}

// ---------- Languages across public projects (measured, not estimated) ----------
function languages(data, stamp) {
  const W = 900, H = 168, x0 = 32, bw = W - 64;
  const total = data.reduce((a, [, n]) => a + n, 0);
  let x = x0, bars = '', legend = '', lx = x0;
  data.forEach(([name, n, color], i) => {
    const w = (n / total) * bw;
    bars += `<rect x="${x.toFixed(1)}" y="60" width="${Math.max(w - 2, 1).toFixed(1)}" height="14" fill="${color}"${i === 0 ? ' rx="0"' : ''}/>`;
    x += w;
    const label = `${name} ${(100 * n / total).toFixed(1)}%`;
    const row = i < 3 ? 0 : 1, col = i % 3;
    const lx2 = x0 + col * 280, ly = 108 + row * 30;
    legend += `<circle cx="${lx2 + 5}" cy="${ly - 5}" r="5" fill="${color}"/><text x="${lx2 + 16}" y="${ly}" class="lg">${esc(label)}</text>`;
  });
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of code by language across public projects">
  <style>
    .h{font:700 13px ${SANS};fill:${C.text};letter-spacing:1.4px}
    .s{font:400 13px ${SANS};fill:${C.muted}}
    .lg{font:500 14px ${SANS};fill:${C.text}}
  </style>
  <defs><clipPath id="r"><rect x="${x0}" y="60" width="${bw}" height="14" rx="7"/></clipPath></defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="${C.bg}" stroke="${C.border}"/>
  <text x="${x0}" y="38" class="h">CODE BY LANGUAGE</text>
  <text x="${W - x0}" y="38" class="s" text-anchor="end">${esc(stamp)}</text>
  <g clip-path="url(#r)">${bars}</g>
  ${legend}
</svg>`;
}

const light = {
  [C.bg]: '#FFFFFF', [C.border]: '#E3E8EE', [C.text]: '#1F2328', [C.muted]: '#59636E', [C.amber]: '#D98C00',
};
const header = banner();
write('header.svg', header);
write('header-light.svg', Object.entries(light).reduce((s, [a, b]) => s.split(a).join(b), header));
console.log('ok');
