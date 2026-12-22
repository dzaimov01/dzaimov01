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
import {
  hero,
  buttons,
  headings,
  review,
  services,
  career,
  stack,
  builds,
  planned,
  plannedTag,
  sponsorTile,
} from './content.mjs';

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
    edge: 'stroke="#1f2328" stroke-opacity=".2"',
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
    edge: 'stroke="#ffffff" stroke-opacity=".22"',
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
const CLAIM = 38;

function heroText(t) {
  const s = new Sheet(W, HERO_H, t);
  s.text('s6', hero.name, 0, 30, 19, { tracking: -0.01 });
  hero.claim.forEach((line, i) => {
    if (s.width('s5', line, CLAIM, -0.034) > W - 24) throw new Error(`hero line is too wide: ${line}`);
    s.text('s5', line, -1, 102 + i * 43, CLAIM, { tracking: -0.034 });
  });
  hero.facts.forEach((line, i) => s.text('s4', line, 0, 238 + i * 22, 15, { fill: t.muted }));
  return s.render(`${hero.name}. ${hero.claim.join(' ')} ${hero.facts.join(' ')}`);
}

// ---------------------------------------------------------------- hero, the review of one workflow

// Three tests run across four steps, one row at a time; then the answer is written out.
// Every mark is drawn in its final place, so the still image is the finished review.
function heroReview(t) {
  const s = new Sheet(W, HERO_H, t);
  const X0 = 28;
  const xs = [197, 253, 309, 365]; // the steps
  const ys = [88, 118, 148]; // the tests
  const lead = 22; // the pulse starts this far left of the first step
  const span = xs[3] - xs[0] + lead;
  const failed = (ti, si) => review.fails.some(([a, b]) => a === ti && b === si);

  s.add(`<rect width="${W}" height="${HERO_H}" rx="${RADIUS}" ${t.surface}/>`);

  s.text('m4', review.corner, X0, 50, 12, { fill: t.muted });
  review.steps.forEach((label, i) => s.text('m4', label, xs[i], 50, 11, { fill: t.muted, anchor: 'middle' }));

  review.tests.forEach((label, ti) => {
    const y = ys[ti];
    s.add(`<g id="t${ti}" class="a">`);
    s.text('m4', label, X0, y + 4, 12, { fill: t.ink });
    s.add(`</g>`);
    s.add(`<path d="M${xs[0] - lead} ${y}H${xs[3]}" stroke="${t.line}" stroke-width="1.5"/>`);
    xs.forEach((x, si) => {
      s.add(`<circle cx="${x}" cy="${y}" r="2" fill="${t.line}"/>`);
      const tone = failed(ti, si) ? t.deny : t.ok;
      s.add(
        `<g id="c${ti}${si}" class="a"><circle cx="${x}" cy="${y}" r="4.5" fill="${tone}"/>` +
          (failed(ti, si)
            ? `<circle cx="${x}" cy="${y}" r="9.25" fill="none" stroke="${tone}" stroke-width="1.5"/>`
            : '') +
          `</g>`,
      );
    });
    s.add(`<circle id="q${ti}" class="a" cx="${xs[3]}" cy="${y}" r="3" fill="${t.ink}" opacity="0"/>`);
  });

  s.add(`<path d="M${X0} 174H${W - X0}" stroke="${t.line}" stroke-width="1"/>`);
  s.text('m4', review.answerLabel, X0, 199, 12, { fill: t.muted });
  review.answer.forEach((row, i) => {
    const y = 224 + i * 22;
    s.add(`<g id="v${i}" class="a">`);
    s.text('m5', row.verdict, X0, y, 13, { fill: t[row.tone] });
    s.text('m4', row.text, X0 + 72, y, 13, { fill: t.ink });
    s.add(`</g>`);
  });

  const starts = [4, 28, 52]; // when each test begins, in percent of the loop
  const RUN = 16;
  const css = [
    `.a{animation-duration:10s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.45,0,.3,1)}`,
  ];
  starts.forEach((T, ti) => {
    css.push(`#t${ti}{animation-name:t${ti}}#q${ti}{animation-name:q${ti};animation-timing-function:linear}`);
    css.push(`@keyframes t${ti}{0%,${T}%{opacity:.4}${T + 3}%,96%{opacity:1}100%{opacity:.4}}`);
    css.push(
      `@keyframes q${ti}{0%,${T}%{transform:translateX(${-span}px);opacity:0}${T + 1}%{opacity:1}${T + RUN}%{transform:translateX(0);opacity:1}${T + RUN + 2}%,100%{transform:translateX(0);opacity:0}}`,
    );
    xs.forEach((x, si) => {
      const at = r(T + (RUN * (lead + x - xs[0])) / span);
      css.push(`#c${ti}${si}{animation-name:c${ti}${si}}`);
      css.push(`@keyframes c${ti}${si}{0%,${at}%{opacity:0}${r(at + 1.5)}%,96%{opacity:1}100%{opacity:0}}`);
    });
  });
  [74, 79, 84].forEach((at, i) => {
    css.push(`#v${i}{animation-name:v${i}}`);
    css.push(`@keyframes v${i}{0%,${at}%{opacity:.25}${at + 3}%,96%{opacity:1}100%{opacity:.25}}`);
  });
  css.push(`@media (prefers-reduced-motion:reduce){.a{animation:none}}`);
  s.css = css.join('');

  return s.render(review.alt);
}

// ---------------------------------------------------------------- buttons

// A button is as wide as its label. The clear space to its right and below is part of the
// image, so buttons in one row keep their distance, also when the row wraps on a phone.
const BTN_H = 40;
const BTN_PAD = 16;
const BTN_GAP = 8;
const BTN_DROP = 6;
const BTN_SIZE = 15;
const HEART = 16;

function buttonWidth(kind) {
  const { label, heart: withHeart } = buttons[kind];
  const probe = new Sheet(10, 10, themes.light);
  return Math.ceil(BTN_PAD * 2 + (withHeart ? HEART + 8 : 0) + probe.width('s6', label, BTN_SIZE));
}

function button(t, kind) {
  const { label, solid, heart: withHeart } = buttons[kind];
  const w = buttonWidth(kind);
  const s = new Sheet(w + BTN_GAP, BTN_H + BTN_DROP, t);
  if (solid) s.add(`<rect width="${w}" height="${BTN_H}" rx="${RADIUS}" fill="${t.accent}"/>`);
  else {
    s.add(
      `<rect x=".5" y=".5" width="${w - 1}" height="${BTN_H - 1}" rx="${RADIUS - 0.5}" ${t.surface} ${t.edge}/>`,
    );
  }
  let x = BTN_PAD;
  if (withHeart) {
    s.add(heart(t.heart, x, (BTN_H - HEART) / 2, HEART / 18));
    x += HEART + 8;
  }
  s.text('s6', label, x, 25.5, BTN_SIZE, { fill: solid ? t.onAccent : t.ink });
  return s.render(label);
}

// 18px heart at (x, y); GitHub colours it pink on its own Sponsor button
const heart = (fill, x, y, k) =>
  `<path transform="translate(${r(x)} ${r(y)}) scale(${r(k)})" fill="${fill}" d="M9 16.2 2.1 9.3a4.1 4.1 0 0 1 5.8-5.8L9 4.6l1.1-1.1a4.1 4.1 0 0 1 5.8 5.8Z"/>`;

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

// ---------------------------------------------------------------- services: type under a rule, no box

const TEXT_COL = W - 32; // the text stops short, so two columns keep a gutter; the rule runs the full tile like a card edge

function servicesLayout() {
  const probe = new Sheet(W, 10, themes.light);
  return { lines: Math.max(...services.map((v) => probe.wrap('s4', v.text, 15, TEXT_COL).length)) };
}

function service(t, v, { lines }) {
  const H = 64 + (lines - 1) * 22 + 18;
  const s = new Sheet(W, H, t);
  s.add(`<path d="M0 .75H${W}" stroke="${t.ink}" stroke-width="1.5"/>`);
  s.text('s6', v.title, 0, 36, 19, { tracking: -0.01 });
  s.wrap('s4', v.text, 15, TEXT_COL).forEach((line, i) =>
    s.text('s4', line, 0, 64 + i * 22, 15, { fill: t.ink2 }),
  );
  return s.render(`${v.title}. ${v.text}`);
}

// ---------------------------------------------------------------- career chart and skills

// The skills tile sets the height of the pair: its longer column, plus the bottom margin.
const ITEM_PITCH = 21;
const groupHeight = (g) => 36 + (g.items.length - 1) * ITEM_PITCH; // label to last item
const GROUP_GAP = 36;
const CAREER_H =
  46 +
  Math.max(...stack.map((col) => col.reduce((sum, g) => sum + groupHeight(g), 0) + (col.length - 1) * GROUP_GAP)) +
  23;

function careerCard(t) {
  const s = new Sheet(W, CAREER_H, t);
  const { from, to, ticks } = career.axis;
  const AXIS_Y = CAREER_H - 50;
  const ROW = Math.round((AXIS_Y - 52) / career.rows.length);
  const x = (year) => r(PAD + ((Math.min(year, to) - from) / (to - from)) * (W - PAD * 2));
  const today = new Date();
  const now = today.getFullYear() + today.getMonth() / 12;

  s.add(`<rect width="${W}" height="${CAREER_H}" rx="${RADIUS}" ${t.surface}/>`);

  // year marks: a short tick beside each bar and one on the axis, clear of the labels
  const mids = career.rows.map((_, i) => 46 + i * ROW + 15);
  for (const year of ticks) {
    const marks = mids.map((m) => `M${x(year)} ${m - 9}V${m + 9}`).join('') + `M${x(year)} ${AXIS_Y - 5}V${AXIS_Y}`;
    s.add(`<path d="${marks}" stroke="${t.line}" stroke-width="1"/>`);
  }
  s.add(`<path d="M${PAD} ${AXIS_Y}H${W - PAD}" stroke="${t.line}" stroke-width="1"/>`);
  ticks.forEach((year, i) => {
    const anchor = i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle';
    s.text('m4', String(year), x(year), AXIS_Y + 22, 11, { fill: t.muted, anchor });
  });

  career.rows.forEach((row, i) => {
    const base = 46 + i * ROW;
    const mid = mids[i];
    s.text('s5', row.role, PAD, base, 14.5, { fill: t.ink });
    s.text('m4', row.dates, W - PAD, base, 12, { fill: t.muted, anchor: 'end' });
    const x0 = x(row.from);
    const x1 = x(row.to ?? now);
    const tone = row.kind === 'accent' ? t.accent : t.ink2;
    if (row.kind === 'line') s.add(`<path d="M${x0} ${mid}H${x1}" stroke="${tone}" stroke-width="1.5"/>`);
    else s.add(`<rect x="${x0}" y="${mid - 3}" width="${r(x1 - x0)}" height="6" rx="3" fill="${tone}"/>`);
    // a role that is still running ends in a dot
    if (row.to == null) s.add(`<circle cx="${x1}" cy="${mid}" r="5" fill="${tone}"/>`);
    else if (row.kind === 'line') s.add(`<path d="M${x1} ${mid - 4}V${mid + 4}" stroke="${tone}" stroke-width="1.5"/>`);
    if (row.kind === 'line') s.add(`<path d="M${x0} ${mid - 4}V${mid + 4}" stroke="${tone}" stroke-width="1.5"/>`);
  });

  return s.render(career.alt);
}

const stackAlt = () =>
  stack
    .flat()
    .map((g) => `${g.label}: ${g.items.join(', ')}.`)
    .join(' ');

function stackCard(t) {
  const s = new Sheet(W, CAREER_H, t);
  const COL = (W - PAD * 2) / 2;
  s.add(`<rect width="${W}" height="${CAREER_H}" rx="${RADIUS}" ${t.surface}/>`);
  stack.forEach((groups, c) => {
    const x0 = PAD + c * COL;
    const room = c === stack.length - 1 ? COL : COL - 20; // the last column may run to the edge
    let y = 46;
    for (const g of groups) {
      s.text('m4', g.label, x0, y, 12, { fill: t.muted });
      s.add(`<path d="M${x0} ${y + 12}H${x0 + room}" stroke="${t.line}" stroke-width="1"/>`);
      g.items.forEach((item, i) => {
        if (s.width('s4', item, 14.5) > room) throw new Error(`skill is too wide for its column: ${item}`);
        s.text('s4', item, x0, y + 36 + i * ITEM_PITCH, 14.5, { fill: t.ink });
      });
      y += groupHeight(g) + GROUP_GAP;
    }
  });
  return s.render(stackAlt());
}

// ---------------------------------------------------------------- write

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(outDir, f));

const layout = cardLayout();
const roadmap = roadmapLayout();
const servicesFit = servicesLayout();
let bytes = 0;
let count = 0;
const write = (name, svg) => {
  fs.writeFileSync(path.join(outDir, name), svg);
  bytes += Buffer.byteLength(svg);
  count += 1;
};

for (const [mode, t] of Object.entries(themes)) {
  write(`hero-text-${mode}.svg`, heroText(t));
  write(`hero-review-${mode}.svg`, heroReview(t));
  for (const kind of Object.keys(buttons)) write(`button-${kind}-${mode}.svg`, button(t, kind));
  for (const key of Object.keys(headings)) write(`heading-${key}-${mode}.svg`, heading(t, key));
  for (const v of services) write(`service-${v.slug}-${mode}.svg`, service(t, v, servicesFit));
  write(`career-${mode}.svg`, careerCard(t));
  write(`stack-${mode}.svg`, stackCard(t));
  for (const b of builds) write(`build-${b.slug}-${mode}.svg`, card(t, b, layout));
  for (const p of planned) write(`planned-${p.slug}-${mode}.svg`, plannedCard(t, p, roadmap));
  write(`sponsor-${mode}.svg`, sponsorCard(t, roadmap));
}

// the README gives each button its drawn width
const widths = Object.keys(buttons).map((kind) => `${kind} ${buttonWidth(kind) + BTN_GAP}`);
console.log(`skills tile alt for the README: ${stackAlt()}`);
console.log(`button widths for the README: ${widths.join(', ')}`);
console.log(`${count} files, ${(bytes / 1024).toFixed(0)} KB, card text lines: ${layout.textLines}`);
