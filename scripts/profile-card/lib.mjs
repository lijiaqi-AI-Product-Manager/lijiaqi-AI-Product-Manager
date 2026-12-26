import * as fontkit from 'fontkit';
import fs from 'node:fs';

const W = 'C:/Windows/Fonts/';
const fs_ = 'node_modules/@fontsource/';
const vf = (f, w) => { const o = fontkit.openSync(W + f); return o.getVariation({ wght: w }); };
const lazy = {
  serif: () => vf('NotoSerifSC-VF.ttf', 900),
  serifB: () => vf('NotoSerifSC-VF.ttf', 700),
  serifR: () => vf('NotoSerifSC-VF.ttf', 400),
  sans: () => vf('NotoSansSC-VF.ttf', 400),
  sansM: () => vf('NotoSansSC-VF.ttf', 500),
  sansB: () => vf('NotoSansSC-VF.ttf', 800),
  bodoni: () => fontkit.openSync(fs_ + 'libre-bodoni/files/libre-bodoni-latin-400-italic.woff2'),
  narrow: () => fontkit.openSync(fs_ + 'archivo-narrow/files/archivo-narrow-latin-700-normal.woff2'),
};
const cache = {};
const F = n => (cache[n] ??= lazy[n]());
const r = n => +n.toFixed(1);

// 文字转轮廓。anchor: start | middle | end
export function tx(str, font, size, x, y, { anchor = 'start', track = 0, fill = 'currentColor', o } = {}) {
  const f = F(font), s = size / f.unitsPerEm;
  const run = f.layout(str);
  const ws = font === 'bodoni' ? size * .14 : 0;
  let w = 0;
  run.positions.forEach((p, i) => { w += p.xAdvance * s + (i < run.positions.length - 1 ? track : 0) + (str[i] === ' ' ? ws : 0); });
  let cx = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0);
  let d = '';
  run.glyphs.forEach((g, i) => {
    for (const c of g.path.commands) {
      const a = c.args;
      const P = k => `${r(cx + a[k] * s)} ${r(y - a[k + 1] * s)}`;
      if (c.command === 'moveTo') d += 'M' + P(0);
      else if (c.command === 'lineTo') d += 'L' + P(0);
      else if (c.command === 'quadraticCurveTo') d += `Q${P(0)} ${P(2)}`;
      else if (c.command === 'bezierCurveTo') d += `C${P(0)} ${P(2)} ${P(4)}`;
      else d += 'Z';
    }
    cx += run.positions[i].xAdvance * s + track + (str[i] === ' ' ? ws : 0);
  });
  const out = { w, svg: `<path fill="${fill}"${o ? ` opacity="${o}"` : ''} d="${d}"/>` };
  out.toString = () => out.svg;
  return out;
}

// 数字轮廓，给增长脚本更新卡片上的 Star 数，star 是数字后面的“Star”
export function digits() {
  const d = {}, w = {};
  for (const c of '0123456789') { const t = tx(c, 'narrow', 100, 0, 0); d[c] = t.svg.match(/ d="([^"]+)"/)[1]; w[c] = +t.w.toFixed(1); }
  return { d, w, star: tx('Star', 'narrow', 60, 0, 0).svg.match(/ d="([^"]+)"/)[1] };
}

// 流形官网已定稿的项目标，原样取用，不改比例
const sym = JSON.parse(fs.readFileSync(new URL('./marks.json', import.meta.url), 'utf8'));
let uid = 0;
export function mark(id, x, y, size, color, dot) {
  const n = ++uid;
  const body = sym[id]
    .replace(/style="fill:var\(--dtc,#2B4FD8\)"/g, `fill="${dot}"`)
    .replace(/currentColor/g, color)
    .replace(/id="([^"]+)"/g, `id="$1_${n}"`)
    .replace(/url\(#([^)]+)\)/g, `url(#$1_${n})`);
  return `<g transform="translate(${r(x)} ${r(y)}) scale(${+(size / 120).toFixed(4)})">${body}</g>`;
}
export const svg = (w, h, title, desc, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><desc>${desc}</desc>${body}</svg>`;
