// Draws the SVG tiles for the profile README into ../assets, in a light and a dark variant.
//
// GitHub shows README images through <img>, where an SVG cannot load a web font. So every
// letter is drawn as an outline: each glyph is defined once per file and placed with <use>.
// fontkit lays the text out, so the fonts' own kerning is kept.
// Fonts: Instrument Sans and DM Mono (SIL Open Font License 1.1), read from @fontsource.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import { hero, buttons, headings, trace, builds, planned, plannedTag, sponsorTile } from './content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '..', 'assets');

const load = (pkg, file) =>
  fontkit.openSync(path.join(here, 'node_modules', '@fontsource', pkg, 'files', file));

const fonts = {
  s4: load('instrument-sans', 'instrument-sans-latin-400-normal.woff'),
  s5: load('instrument-sans', 'instrument-sans-latin-500-normal.woff'),
  s6: load('instrument-sans', 'instrument-sans-latin-600-normal.woff'),
  m4: load('dm-mono', 'dm-mono-latin-400-normal.woff'),
  m5: load('dm-mono', 'dm-mono-latin-500-normal.woff'),
};

// The tile is 416 wide: two sit side by side in GitHub's 846px column and one fills a phone.
const W = 416;
const RADIUS = 6; // GitHub's own box radius

// `surface` is a see-through tint, not a colour: GitHub has several dark themes (dark, dimmed,
// high contrast) with different page colours, and one tint stays a step lighter on all of them.
const themes = {
  light: {
    surface: 'fill="#1f2328" fill-opacity=".055"',
    ink: '#111111',
    ink2: '#3b3e44',
    muted: '#5c5f66',
    line: '#cfd2d7',
    accent: '#1a4be0',
    accentText: '#1a4be0',
    onAccent: '#ffffff',
    ok: '#1a7f37',
    deny: '#cf222e',
    warn: '#9a6700',
    heart: '#bf3989',
  },
  dark: {
    surface: 'fill="#ffffff" fill-opacity=".05"',
    ink: '#f0f3f6',
    ink2: '#c4cbd3',
    muted: '#9198a1',
    line: '#343c47',
    accent: '#2f5cf2',
    accentText: '#7ea2ff',
    onAccent: '#ffffff',
    ok: '#3fb950',
    deny: '#f85149',
    warn: '#d29922',
    heart: '#db61a2',
  },
};

const r = (n) => +n.toFixed(2);
const CMD = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };
// glyph outlines stay in font units (1000 to the em), rounded to whole units
const pathData = (glyphPath) =>
  glyphPath.commands.map((c) => CMD[c.command] + c.args.map((n) => Math.round(n)).join(' ')).join('');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

class Sheet {
  constructor(w, h, t) {
    this.w = w;
    this.h = h;
    this.t = t;
    this.glyphs = new Map();
    this.body = [];
    this.css = '';
  }

  glyphId(fk, g) {
    const id = `${fk}${g.id}`;
    if (!this.glyphs.has(id)) this.glyphs.set(id, pathData(g.path));
    return id;
  }

  // fontkit shapes the line, so kerning from the font's GPOS table is applied
  width(fk, str, size, tracking = 0) {
    const f = fonts[fk];
    const run = f.layout(str);
    const advance = run.positions.reduce((sum, p) => sum + p.xAdvance, 0);
    return (advance / f.unitsPerEm + tracking * Math.max(0, run.glyphs.length - 1)) * size;
  }

  wrap(fk, str, size, maxW, tracking = 0) {
    const lines = [];
    let cur = '';
    for (const word of str.split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      if (!cur || this.width(fk, next, size, tracking) <= maxW) cur = next;
      else {
        lines.push(cur);
        cur = word;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Returns the drawn width. `anchor` works like text-anchor.
  text(fk, str, x, y, size, { fill = this.t.ink, tracking = 0, anchor = 'start', attrs = '' } = {}) {
    const f = fonts[fk];
    const upm = f.unitsPerEm;
    const scale = size / upm;
    const run = f.layout(str);
    const uses = [];
    let pen = 0;
    run.glyphs.forEach((g, i) => {
      const p = run.positions[i];
      if (g.path.commands.length) {
        const dy = p.yOffset ? ` y="${Math.round(p.yOffset)}"` : '';
        uses.push(`<use href="#${this.glyphId(fk, g)}" x="${Math.round(pen + p.xOffset)}"${dy}/>`);
      }
      pen += p.xAdvance + tracking * upm;
    });
    const w = (pen - tracking * upm) * scale;
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const k = +scale.toFixed(5);
    // font outlines run y-up, the page y-down
    this.body.push(
      `<g transform="translate(${r(x0)} ${r(y)}) scale(${k} ${-k})" fill="${fill}"${attrs ? ` ${attrs}` : ''}>${uses.join('')}</g>`,
    );
    return w;
  }

  add(markup) {
    this.body.push(markup);
  }

  render(label) {
    const defs = [...this.glyphs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('');
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(label)}">` +
      (this.css ? `<style>${this.css}</style>` : '') +
      (defs ? `<defs>${defs}</defs>` : '') +
      this.body.join('') +
      `</svg>\n`
    );
  }
}

// ---------------------------------------------------------------- hero, text half

const HERO_H = 288;

function heroText(t) {
  const s = new Sheet(W, HERO_H, t);
  s.text('s6', hero.name, 0, 30, 19, { tracking: -0.01 });
  hero.claim.forEach((line, i) => s.text('s5', line, -1, 104 + i * 44, 41, { tracking: -0.036 }));
  hero.facts.forEach((line, i) => s.text('s4', line, 0, 236 + i * 22, 15, { fill: t.muted }));
  return s.render(`${hero.name}. ${hero.claim.join(' ')}. ${hero.facts.join(' ')}`);
}

// ---------------------------------------------------------------- hero, request trace

function heroTrace(t) {
  const s = new Sheet(W, HERO_H, t);
  const LINE_Y = 88;
  const DROP_Y = 148;
  const xs = [46, 116, 174, 232, 290, 362]; // client, four checks, upstream
  const [client, , jwt, rate, , upstream] = xs;
  const tone = { ok: t.ok, deny: t.deny, warn: t.warn };

  s.add(`<rect width="${W}" height="${HERO_H}" rx="${RADIUS}" ${t.surface}/>`);

  trace.nodes.forEach((label, i) => s.text('m4', label, xs[i], 50, 12, { fill: t.muted, anchor: 'middle' }));

  // the request line and the two refusals that leave it
  const stops = [client + 6, ...xs.slice(1, 5).flatMap((x) => [x - 12, x + 12]), upstream - 9];
  let wire = '';
  for (let i = 0; i < stops.length; i += 2) wire += `M${stops[i]} ${LINE_Y}H${stops[i + 1]}`;
  s.add(`<path d="${wire}" stroke="${t.line}" stroke-width="1.5"/>`);
  for (const x of [jwt, rate]) {
    s.add(`<path d="M${x} ${LINE_Y + 20}V${DROP_Y}" stroke="${t.line}" stroke-width="1.5" stroke-dasharray="2 4"/>`);
  }

  s.add(`<circle cx="${client}" cy="${LINE_Y}" r="6" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>`);
  xs.slice(1, 5).forEach((x, i) => {
    const final = x === jwt ? t.deny : x === rate ? t.warn : t.ink2;
    s.add(
      `<rect id="g${i + 1}" class="a" x="${x - 12}" y="${LINE_Y - 20}" width="24" height="40" rx="4" fill="none" stroke="${final}" stroke-width="1.5"/>`,
    );
  });
  s.add(
    `<rect id="up" class="a" x="${upstream - 9}" y="${LINE_Y - 9}" width="18" height="18" rx="3" fill="none" stroke="${t.ok}" stroke-width="1.5"/>`,
  );

  // three requests, each drawn where it ends up; the animation walks it there
  s.add(`<circle id="p1" class="a" cx="${upstream}" cy="${LINE_Y}" r="4.5" fill="${t.ok}"/>`);
  s.add(`<circle id="p2" class="a" cx="${jwt}" cy="${DROP_Y}" r="4.5" fill="${t.deny}"/>`);
  s.add(`<circle id="p3" class="a" cx="${rate}" cy="${DROP_Y}" r="4.5" fill="${t.warn}"/>`);

  // the audit log
  s.add(`<path d="M28 170H${W - 28}" stroke="${t.line}" stroke-width="1"/>`);
  s.text('m4', trace.logLabel, 28, 196, 12, { fill: t.muted });
  trace.log.forEach((row, i) => {
    const y = 222 + i * 22;
    s.add(`<g id="l${i + 1}" class="a">`);
    s.text('m5', row.status, 28, y, 13, { fill: tone[row.tone] });
    s.text('m4', row.request, 68, y, 13, { fill: t.ink });
    s.text('m4', row.by, W - 28, y, 13, { fill: t.muted, anchor: 'end' });
    s.add(`</g>`);
  });

  const dx = (x) => client - x; // start offset from the resting place
  const dy = LINE_Y - DROP_Y;
  s.css = [
    `.a{animation-duration:10s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.45,0,.3,1)}`,
    `#p1{animation-name:p1}#p2{animation-name:p2}#p3{animation-name:p3}`,
    `#l1{animation-name:l1}#l2{animation-name:l2}#l3{animation-name:l3}`,
    `#g2{animation-name:g2}#g3{animation-name:g3}#up{animation-name:up}`,
    `@keyframes p1{0%{transform:translate(${dx(upstream)}px,0);opacity:0;fill:${t.ink}}2%{opacity:1}24%{transform:translate(0,0);fill:${t.ink}}27%,96%{transform:translate(0,0);opacity:1;fill:${t.ok}}100%{transform:translate(0,0);opacity:0;fill:${t.ok}}}`,
    `@keyframes p2{0%,29%{transform:translate(${dx(jwt)}px,${dy}px);opacity:0;fill:${t.ink}}31%{opacity:1}43%{transform:translate(0,${dy}px);fill:${t.ink}}46%{transform:translate(0,${dy}px);fill:${t.deny}}53%,96%{transform:translate(0,0);opacity:1;fill:${t.deny}}100%{transform:translate(0,0);opacity:0;fill:${t.deny}}}`,
    `@keyframes p3{0%,57%{transform:translate(${dx(rate)}px,${dy}px);opacity:0;fill:${t.ink}}59%{opacity:1}73%{transform:translate(0,${dy}px);fill:${t.ink}}76%{transform:translate(0,${dy}px);fill:${t.warn}}83%,96%{transform:translate(0,0);opacity:1;fill:${t.warn}}100%{transform:translate(0,0);opacity:0;fill:${t.warn}}}`,
    `@keyframes l1{0%,24%{opacity:.25}27%,96%{opacity:1}100%{opacity:.25}}`,
    `@keyframes l2{0%,50%{opacity:.25}53%,96%{opacity:1}100%{opacity:.25}}`,
    `@keyframes l3{0%,80%{opacity:.25}83%,96%{opacity:1}100%{opacity:.25}}`,
    `@keyframes g2{0%,43%{stroke:${t.ink2}}46%,96%{stroke:${t.deny}}100%{stroke:${t.ink2}}}`,
    `@keyframes g3{0%,73%{stroke:${t.ink2}}76%,96%{stroke:${t.warn}}100%{stroke:${t.ink2}}}`,
    `@keyframes up{0%,24%{stroke:${t.ink2}}27%,96%{stroke:${t.ok}}100%{stroke:${t.ink2}}}`,
    `@media (prefers-reduced-motion:reduce){.a{animation:none}}`,
  ].join('');

  return s.render(
    'Three API requests cross four checks: one reaches the upstream service with 200, one is refused at the JWT check with 403, one at the rate limit with 429. Each is written to the audit log.',
  );
}

// ---------------------------------------------------------------- buttons

const BTN_H = 64;

// The main action is solid; every other action is outlined.
function button(t, kind) {
  const s = new Sheet(W, BTN_H, t);
  const label = buttons[kind];
  const solid = kind === 'book';
  const fg = solid ? t.onAccent : t.ink;
  if (solid) s.add(`<rect width="${W}" height="${BTN_H}" rx="${RADIUS}" fill="${t.accent}"/>`);
  else {
    s.add(
      `<rect x=".75" y=".75" width="${W - 1.5}" height="${BTN_H - 1.5}" rx="${RADIUS - 0.75}" fill="none" stroke="${t.ink}" stroke-width="1.5"/>`,
    );
  }
  if (kind === 'sponsor') {
    const tw = s.width('s5', label, 18);
    const x0 = (W - (18 + 10 + tw)) / 2;
    s.add(heart(t.heart, x0, 22.5, 1));
    s.text('s5', label, x0 + 28, 38.5, 18, { fill: fg });
  } else {
    s.text('s5', label, W / 2, 38.5, 18, { fill: fg, anchor: 'middle' });
  }
  return s.render(label);
}

// 18px heart at (x, y); GitHub colours it pink on its own Sponsor button
const heart = (fill, x, y, k) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${k})" fill="${fill}" d="M9 16.2 2.1 9.3a4.1 4.1 0 0 1 5.8-5.8L9 4.6l1.1-1.1a4.1 4.1 0 0 1 5.8 5.8Z"/>`;

// ---------------------------------------------------------------- section headings

function heading(t, key) {
  const s = new Sheet(W, 40, t);
  s.text('s5', headings[key], -1, 30, 28, { tracking: -0.025 });
  return s.render(headings[key]);
}

// ---------------------------------------------------------------- build cards

const PAD = 24;
const GLYPH = 56;
const TEXT_W = W - PAD * 2;
const TITLE_W = TEXT_W - GLYPH - 16;

// Small still diagrams, one per build, drawn in a 56px box at (x, y).
const glyphs = {
  // one request line through one gate
  gateway: (t, x, y) =>
    `<path d="M${x + 2} ${y + 28}H${x + 21}M${x + 39} ${y + 28}H${x + 54}" stroke="${t.line}" stroke-width="1.5"/>` +
    `<rect x="${x + 21}" y="${y + 6}" width="18" height="44" rx="4" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<circle cx="${x + 8}" cy="${y + 28}" r="4.5" fill="${t.accentText}"/>`,
  // api, app, domain, infra
  layers: (t, x, y) =>
    [0, 1, 2, 3]
      .map(
        (i) =>
          `<rect x="${x + 6}" y="${y + 5 + i * 12.5}" width="44" height="8.5" rx="2.5" fill="${i === 0 ? t.accentText : 'none'}" stroke="${i === 0 ? t.accentText : t.ink2}" stroke-width="1.5"/>`,
      )
      .join(''),
  // the scanner's score out of 100
  score: (t, x, y, s) => {
    const c = 2 * Math.PI * 22;
    const ring =
      `<circle cx="${x + 28}" cy="${y + 28}" r="22" fill="none" stroke="${t.line}" stroke-width="3"/>` +
      `<circle cx="${x + 28}" cy="${y + 28}" r="22" fill="none" stroke="${t.accentText}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${r(c * 0.82)} ${r(c)}" transform="rotate(-90 ${x + 28} ${y + 28})"/>`;
    s.add(ring);
    s.text('m5', '82', x + 28, y + 33.5, 16, { fill: t.ink, anchor: 'middle' });
    return '';
  },
  // findings, highest risk first
  ranked: (t, x, y) =>
    [44, 31, 21, 12]
      .map(
        (w, i) =>
          `<rect x="${x + 6}" y="${y + 6 + i * 12}" width="${w}" height="7" rx="2" fill="${i === 0 ? t.accentText : t.ink2}" opacity="${i === 0 ? 1 : 0.55}"/>`,
      )
      .join(''),
  // rows of a table with one role chip
  table: (t, x, y) =>
    `<rect x="${x + 5}" y="${y + 7}" width="46" height="42" rx="4" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<path d="M${x + 5} ${y + 21}H${x + 51}M${x + 5} ${y + 35}H${x + 51}M${x + 21} ${y + 21}V${y + 49}" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<rect x="${x + 11}" y="${y + 12}" width="16" height="5" rx="2.5" fill="${t.accentText}"/>`,
  // two services, three events between them
  events: (t, x, y) =>
    `<rect x="${x + 2}" y="${y + 15}" width="15" height="26" rx="3.5" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<rect x="${x + 39}" y="${y + 15}" width="15" height="26" rx="3.5" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<circle cx="${x + 22.5}" cy="${y + 28}" r="2" fill="${t.ink2}"/><circle cx="${x + 28}" cy="${y + 28}" r="2.75" fill="${t.accentText}"/><circle cx="${x + 33.5}" cy="${y + 28}" r="2" fill="${t.ink2}"/>`,
  // three tenants, one database
  tenants: (t, x, y) =>
    `<path d="M${x + 2} ${y + 10}H${x + 14}L${x + 26} ${y + 28}M${x + 2} ${y + 46}H${x + 14}L${x + 26} ${y + 28}" fill="none" stroke="${t.ink2}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M${x + 2} ${y + 28}H${x + 30}" stroke="${t.accentText}" stroke-width="1.5"/>` +
    `<path d="M${x + 32} ${y + 15}v26c0 2.8 4.9 5 11 5s11-2.2 11-5V15" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>` +
    `<ellipse cx="${x + 43}" cy="${y + 15}" rx="11" ry="5" fill="none" stroke="${t.ink2}" stroke-width="1.5"/>`,
  // the rest of the repositories
  grid: (t, x, y) =>
    [0, 1, 2]
      .flatMap((row) =>
        [0, 1, 2].map(
          (col) =>
            `<rect x="${x + 7 + col * 15}" y="${y + 7 + row * 15}" width="11" height="11" rx="2.5" fill="${row === 0 && col === 0 ? t.accentText : 'none'}" stroke="${row === 0 && col === 0 ? t.accentText : t.ink2}" stroke-width="1.5"/>`,
        ),
      )
      .join(''),
};

function cardLayout() {
  const probe = new Sheet(W, 10, themes.light);
  const lines = builds.map((b) => probe.wrap('s4', b.text, 15, TEXT_W).length);
  const titles = builds.map((b) => probe.wrap('s6', b.title, 19, TITLE_W, -0.01).length);
  if (Math.max(...titles) > 2) throw new Error('a card title needs more than two lines');
  return { textLines: Math.max(...lines) };
}

function card(t, b, layout) {
  const textTop = PAD + GLYPH + 30;
  const H = textTop + (layout.textLines - 1) * 22 + 22 + 14 + PAD;
  const s = new Sheet(W, H, t);
  s.add(`<rect width="${W}" height="${H}" rx="${RADIUS}" ${t.surface}/>`);

  const drawn = glyphs[b.glyph](t, W - PAD - GLYPH, PAD, s);
  if (drawn) s.add(drawn);

  const title = s.wrap('s6', b.title, 19, TITLE_W, -0.01);
  // one line sits on the glyph's middle; two lines fill its height
  const firstBase = title.length === 1 ? PAD + 35 : PAD + 23;
  title.forEach((line, i) => s.text('s6', line, PAD, firstBase + i * 24, 19, { tracking: -0.01 }));

  s.wrap('s4', b.text, 15, TEXT_W).forEach((line, i) =>
    s.text('s4', line, PAD, textTop + i * 22, 15, { fill: t.ink2 }),
  );

  let x = PAD;
  for (const tag of b.tags) {
    x += s.text('s5', tag, x, H - PAD - 1, 13, { fill: t.muted }) + 18;
  }
  return s.render(`${b.title}. ${b.text}`);
}

// ---------------------------------------------------------------- roadmap: planned projects and the sponsor tile

function roadmapLayout() {
  const probe = new Sheet(W, 10, themes.light);
  const lines = [...planned, sponsorTile].map((p) => probe.wrap('s4', p.text, 15, TEXT_W).length);
  return { H: PAD + 22 + 30 + (Math.max(...lines) - 1) * 22 + 20 + 16 + PAD };
}

// Not built yet, so no filled ground: a dashed outline.
function plannedCard(t, p, { H }) {
  const s = new Sheet(W, H, t);
  s.add(
    `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${RADIUS - 0.75}" fill="none" stroke="${t.muted}" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="5 5"/>`,
  );
  s.text('s6', p.title, PAD, PAD + 20, 19, { tracking: -0.01 });
  s.wrap('s4', p.text, 15, TEXT_W).forEach((line, i) =>
    s.text('s4', line, PAD, PAD + 52 + i * 22, 15, { fill: t.ink2 }),
  );
  s.text('s5', plannedTag, PAD, H - PAD - 1, 13, { fill: t.muted });
  return s.render(`${plannedTag}: ${p.title}. ${p.text}`);
}

// The fourth tile of the roadmap is the action itself.
function sponsorCard(t, { H }) {
  const s = new Sheet(W, H, t);
  s.add(`<rect width="${W}" height="${H}" rx="${RADIUS}" fill="${t.accent}"/>`);
  s.add(heart(t.onAccent, PAD, PAD + 3, 1.12));
  s.text('s6', sponsorTile.title, PAD + 30, PAD + 20, 19, { fill: t.onAccent, tracking: -0.01 });
  s.wrap('s4', sponsorTile.text, 15, TEXT_W).forEach((line, i) =>
    s.text('s4', line, PAD, PAD + 52 + i * 22, 15, { fill: t.onAccent }),
  );
  return s.render(`${sponsorTile.title}. ${sponsorTile.text}`);
}

// ---------------------------------------------------------------- write

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(outDir, f));

const layout = cardLayout();
const roadmap = roadmapLayout();
let bytes = 0;
let count = 0;
const write = (name, svg) => {
  fs.writeFileSync(path.join(outDir, name), svg);
  bytes += Buffer.byteLength(svg);
  count += 1;
};

for (const [mode, t] of Object.entries(themes)) {
  write(`hero-text-${mode}.svg`, heroText(t));
  write(`hero-trace-${mode}.svg`, heroTrace(t));
  for (const kind of Object.keys(buttons)) write(`button-${kind}-${mode}.svg`, button(t, kind));
  for (const key of Object.keys(headings)) write(`heading-${key}-${mode}.svg`, heading(t, key));
  for (const b of builds) write(`build-${b.slug}-${mode}.svg`, card(t, b, layout));
  for (const p of planned) write(`planned-${p.slug}-${mode}.svg`, plannedCard(t, p, roadmap));
  write(`sponsor-${mode}.svg`, sponsorCard(t, roadmap));
}

console.log(`${count} files, ${(bytes / 1024).toFixed(0)} KB, card text lines: ${layout.textLines}`);
