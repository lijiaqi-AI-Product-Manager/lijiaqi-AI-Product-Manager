// 生成主页成员证和项目方标：在本目录 npm install 后运行 node build.mjs
// 需要 Windows 自带的 Noto Serif SC 与 Noto Sans SC；文字会转成轮廓，页面不加载字体
import fs from 'node:fs';
import { tx, mark, svg } from './lib.mjs';
const OUT = new URL('../../assets/profile/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const put = (n, s) => fs.writeFileSync(new URL(n, OUT), s);
const INK = '#1F232A', BLUE = '#2B4FD8';

const tiles = { flow: ['master', '#FFFFFF', '流形团队'], job: ['J23', '#F18A00', '求职同行'], bite: ['S2', '#F2B705', '一口零食站'], xiangcun: ['X22', '#B8321F', '湘村小灶'], tickbox: ['KG', '#8DC21F', '课格'], study: ['ST', '#C24FC9', '学习地图'], munity: ['M27', '#3D5945', 'MUNity'] };
for (const [k, [id, c, n]] of Object.entries(tiles)) {
  const own = k === 'flow';
  put(`tile-${k}.svg`, svg(120, 120, n, `${n}的项目标`, `<rect x="1" y="1" width="118" height="118" rx="20" fill="${c}"${own ? ' stroke="#D0D7DE" stroke-width="2"' : ''}/>` + mark(id, 0, 0, 120, own ? INK : '#fff', own ? BLUE : '#fff')));
}

// 成员证：牌面与 manifolk.org 成员页正面一致，挂绳按阻尼摆动
function badge(cx, top, k, uid) { // 内容与官网成员证正面一致
  const w = 338, h = 611, g = [];
  for (let i = 0; i <= 12; i++) { const p = 37 + i * 22; g.push(`M${p} 98V362M37 ${98 + i * 22}H301`); }
  const cols = ['#FFFFFF', '#F18A00', '#8DC21F', '#C24FC9', '#1F232A', '#B8321F', '#3D5945', '#2A2A72', '#2E8BE6', '#000000', '#D6246E', '#1E7A4C', '#F2B705', '#400000'];
  const rows = [['学校', '厦门大学'], ['方向', '产品 · AI · 社群 · 校园经济'], ['负责', '全部十二个项目 · 三个业务部']];
  return `<g transform="translate(${cx - w * k / 2} ${top}) scale(${k})">
<rect width="${w}" height="${h}" rx="16" fill="#FBFCF8"/><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="15.5" fill="none" stroke="#1F232A" stroke-opacity=".12"/>
<rect x="154" y="22" width="30" height="9" rx="4.5" fill="#1F232A" fill-opacity=".32"/>
${mark('master', 24, 47, 24, INK, BLUE)}${tx('流形团队', 'serifB', 13.5, 57, 64, { fill: INK })}${tx('Manifolk', 'bodoni', 13, 118, 64, { fill: '#5E646D' })}${tx('成员证', 'sans', 12, 312, 64, { fill: '#5E646D', anchor: 'end', track: 2.2 })}
<rect x="24" y="85" width="290" height="290" fill="#fff" stroke="#D5D9D2"/><path d="${g.join('')}" stroke="#E6E9E4" stroke-width=".8"/>
<circle cx="87.700" cy="153" r="22" fill="${BLUE}"/><path transform="translate(37 98) scale(2.2)" d="M41 45Q75 57 109 38Q98 74 106 109Q70 96 33 105Q47 75 41 45Z" fill="${INK}"/>
${tx('李佳奇', 'serif', 36, 24, 423, { fill: INK, track: 2 })}${tx('Li Jiaqi · Gauss', 'bodoni', 17, 25, 448, { fill: '#3A3F47' })}
${tx('团队创始人、负责人', 'sansB', 13.5, 24, 477, { fill: BLUE, track: .6 })}${tx('NO.001', 'narrow', 14, 314, 477, { fill: BLUE, anchor: 'end', track: .8 })}
<path d="M24 495H314" stroke="#D5D9D2"/>
${rows.map(([a, b], i) => tx(a, 'sans', 12.5, 24, 517 + i * 23, { fill: '#5E646D' }) + '' + tx(b, 'sans', 12.5, 68, 517 + i * 23, { fill: INK })).join('')}
${cols.map((c, i) => `<rect x="${24 + i * 20.9}" y="582" width="17" height="7" fill="${c}"${i ? '' : ' stroke="#C9CEC7" stroke-width=".8"'}/>`).join('')}
</g>`;
}
function strap(cx, y0, y1, w) { // 织带挂绳
  const n = Math.floor((y1 - y0) / 62); let t = '';
  for (let i = 0; i < n; i++) t += `<g transform="translate(${cx + 3.4} ${y0 + 12 + i * 62}) rotate(90)">${tx('MANIFOLK', 'narrow', 9.5, 0, 0, { fill: '#fff', track: 1.2 })}</g>`;
  return `<path d="M${cx + w / 2} ${y0}L${cx + w / 2 + 5} ${y1 - 10}L${cx + w / 2 - 3} ${y1}Z" fill="#1B3699"/><rect x="${cx - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${BLUE}"/><path d="M${cx - w / 2 + 1.5} ${y0}V${y1}M${cx + w / 2 - 1.5} ${y0}V${y1}" stroke="#fff" stroke-opacity=".35" stroke-width=".7" stroke-dasharray="2.4 1.8"/>${t}`;
}
function swing() { let s = ''; const P = 2.7, T = 13; for (let i = 0; i <= 104; i++) { const t = i / 104 * T; const a = 4.6 * Math.exp(-.34 * t) * Math.sin(2 * Math.PI * t / P) * (1 - Math.pow(i / 104, 6)); s += `${(i / 1.04).toFixed(2)}%{transform:rotate(${a.toFixed(3)}deg)}`; } return `@keyframes sw{${s}}`; }
function flow(w, h, c, m) { // 官网同一组流线的画法：两端展开、中间收拢
  let p = ''; const N = m ? 18 : 26;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) - .5, a = u * h * .62, y = h * (m ? .5 : .66); p += `M-10 ${(y + a * .9).toFixed(1)}C${w * .28} ${(y + a * .5).toFixed(1)} ${w * .34} ${(y - a * .35).toFixed(1)} ${w * .5} ${(y - a * .3).toFixed(1)}S${w * .8} ${(y - a * 1.1 - 30).toFixed(1)} ${w + 10} ${(y - a * 1.5 - 46).toFixed(1)}`; }
  const st = m ? [[0, 0], [.2, .8], [.8, .8], [1, 0]] : [[0, 0], [.5, 0], [.66, 1], [.9, 1], [1, 0]];
  return `<defs><linearGradient id="fg">${st.map(([o, a]) => `<stop offset="${o}" stop-color="#fff" stop-opacity="${a}"/>`).join('')}</linearGradient><mask id="fm"><rect width="${w}" height="${h}" fill="url(#fg)"/></mask></defs><path mask="url(#fm)" d="${p}" fill="none" stroke="${c}" stroke-width=".7" stroke-opacity=".5"/>`;
}
function banner(mobile, dark, en) {
  const w = mobile ? 360 : 812, h = mobile ? 716 : 580, k = mobile ? .74 : .72;
  const cx = mobile ? 180 : 640, top = mobile ? 226 : 92, ink = dark ? '#F0F3F6' : INK, mut = dark ? '#A3ADB8' : '#4B525B', bl = dark ? '#7E9BFF' : BLUE;
  const x = mobile ? 16 : 4, L = (s, y) => tx(s, 'serifR', mobile ? 14.5 : 19, x, y, { fill: mut }) + '';
  let copy;
  if (en) {
    const z = tx('李佳奇', 'serif', mobile ? 21 : 33, x, mobile ? 100 : 262, { fill: bl });
    copy = tx('Li Jiaqi', 'bodoni', mobile ? 58 : 104, x - 2, mobile ? 64 : 200, { fill: ink }) + '' + z + tx('· Gauss', 'bodoni', mobile ? 24 : 38, x + z.w + (mobile ? 8 : 12), mobile ? 100 : 262, { fill: bl })
      + (mobile ? L('AI product manager, founder of Manifolk', 132)
        : tx('AI product manager', 'serifB', 24, x, 322, { fill: ink }) + L('I study at Xiamen University, and build products', 362) + L('and write code outside class. I founded Manifolk', 394) + L('and lead its twelve projects', 426));
  } else {
    copy = tx('李佳奇', 'serif', mobile ? 58 : 104, x - (mobile ? 2 : 4), mobile ? 64 : 208, { fill: ink }) + '' + tx('Li Jiaqi · Gauss', 'bodoni', mobile ? 24 : 38, x, mobile ? 100 : 264, { fill: bl })
      + (mobile ? L('AI 产品经理，流形团队创始人、负责人', 132)
        : tx('AI 产品经理', 'serifB', 24, x, 322, { fill: ink }) + L('我是李佳奇，大家叫我高斯', 362) + L('在厦门大学读本科，课外自己做产品、写代码', 394) + L('流形团队的十二个项目都由我负责', 426));
  }
  const strapTop = mobile ? 150 : -40, hole = top + 26 * k;
  return svg(w, h, en ? 'Li Jiaqi · Gauss, Manifolk member card' : '李佳奇 Li Jiaqi · Gauss 的流形团队成员证', en ? 'A lanyard card swings gently; it matches the card on manifolk.org' : '挂绳工牌轻轻摆动，牌面内容与 manifolk.org 成员页一致',
    `<style>${swing()}.b{transform-origin:${cx}px ${strapTop}px;animation:sw 13s linear infinite}@media (prefers-reduced-motion:reduce){.b{animation:none}}</style>
<defs><filter id="sh" x="-30%" y="-10%" width="160%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#0B1430" flood-opacity="${dark ? .6 : .2}"/></filter></defs>
${flow(w, h, bl, mobile)}${copy}
<g class="b"><g filter="url(#sh)">${badge(cx, top, k)}</g>${strap(cx, strapTop, hole + 4, 17)}<rect x="${cx - 9.5}" y="${hole - 7}" width="19" height="9" rx="2" fill="#1B3699"/></g>${mobile ? `<circle cx="${cx}" cy="${strapTop + 3}" r="6" fill="${dark ? '#D5DAE0' : INK}"/>` : ''}`);
}
for (const en of [0, 1]) for (const m of [0, 1]) for (const d of [0, 1]) put(`card${en ? '-en' : ''}${m ? '-mobile' : ''}-${d ? 'dark' : 'light'}.svg`, banner(m, d, en));
