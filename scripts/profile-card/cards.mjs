// 生成主页下方的项目卡和经历卡：在本目录 npm install 后运行 node cards.mjs
// 每张卡有中英文，各分电脑版和紧凑版；底色固定，深浅主题通用
import fs from 'node:fs';
import { tx, mark, digits } from './lib.mjs';
const OUT = new URL('../../assets/profile/cards/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const INK = '#1F232A', BLUE = '#2B4FD8', PAPER = '#F6F7F3', MUT = '#565D67';
const growth = JSON.parse(fs.readFileSync(new URL('../../data/growth.json', import.meta.url), 'utf8')).projects;
fs.writeFileSync(new URL('digits.json', import.meta.url), JSON.stringify(digits()) + '\n');
const DG = digits();

/* ── 基础 ── */
const width = (s, f, z) => tx(s, f, z, 0, 0).w;
function wrap(s, f, z, max) { // 中文逐字、英文按词折行，标点不落行首；\n 处强制换行
  if (s.includes('\n')) return s.split('\n').flatMap(l => wrap(l, f, z, max));
  const out = []; let line = '';
  for (const t of s.match(/[A-Za-z0-9][A-Za-z0-9.,+\-–'’&%/]*|./g)) {
    if (line && width(line + t.trimEnd(), f, z) > max && !/^[，。、；：,.;:)）]$/.test(t)) { out.push(line.trimEnd()); line = t.trimStart(); } else line += t;
  }
  if (line) out.push(line.trimEnd());
  return out;
}
const para = (s, f, z, x, y, lh, max, fill, o) => wrap(s, f, z, max).map((l, i) => tx(l, f, z, x, y + i * lh, { fill, o })).join('');
function fit(s, f, z, x, y, max, fill) { while (width(s, f, z) > max) z -= .5; return tx(s, f, z, x, y, { fill }) + ''; }
// Star 数单独成组，增长脚本只改这一组
function star(repo, z, x, y, fill) {
  const n = String(growth[repo].stars.total); let ox = 0, g = '';
  for (const c of n) { g += `<path transform="translate(${ox.toFixed(1)} 0)" d="${DG.d[c]}"/>`; ox += DG.w[c]; }
  g += `<path transform="translate(${(ox + 14).toFixed(1)} 0)" d="${DG.star}"/>`;
  return `<g data-star="${repo}" fill="${fill}" transform="translate(${x} ${y}) scale(${z / 100})">${g}</g>`;
}
// pad：左右留白并进图里，网页上两张图紧挨着也有间距
function card(name, w, h, [pl, pr], gap, bg, title, body, { line, css = '' } = {}) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + pl + pr} ${h + gap}" width="${w + pl + pr}" height="${h + gap}" role="img"><title>${title[0]}</title><desc>${title[1].replace(/\n/g, '')}</desc>${css ? `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : ''}<g transform="translate(${pl} 0)"><clipPath id="c"><rect width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</g>${line ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="13.5" fill="none" stroke="${line}"/>` : ''}</g></svg>`;
  fs.writeFileSync(new URL(name + '.svg', OUT), s);
}

/* ── 开源小动画，画在 150×124 的格子里 ── */
const art = {
  'job-radar': f => { // 雷达扫过，岗位亮起
    const pts = [[104, 34, .10], [120, 74, .27], [58, 92, .52], [34, 50, .77], [70, 26, .95]];
    return [`<g fill="none" stroke="${f}" stroke-width="2"><circle cx="75" cy="62" r="58" /><circle cx="75" cy="62" r="39" stroke-opacity=".55"/><circle cx="75" cy="62" r="19" stroke-opacity=".55"/></g><path class="sw" d="M75 62L75 4A58 58 0 0 1 125.200 33Z" fill="${f}" fill-opacity=".24"/><circle cx="75" cy="62" r="4.500" fill="${f}"/>`
      + pts.map(([x, y, t]) => `<circle class="bp" style="animation-delay:${(t * 5 - 5).toFixed(2)}s" cx="${x}" cy="${y}" r="6" fill="${f}"/>`).join(''),
      '.sw{transform-origin:75px 62px;animation:sw 5s linear infinite}@keyframes sw{to{transform:rotate(360deg)}}.bp{transform-box:fill-box;transform-origin:center;animation:bp 5s linear infinite}@keyframes bp{0%{transform:scale(1.35);opacity:1}30%{transform:none;opacity:1}100%{transform:scale(.8);opacity:.4}}'];
  },
  buggps: f => { // 从出错点沿原路重放，到终点打勾
    const d = 'M20 98H62V58H104V28';
    return [`<path d="${d}" fill="none" stroke="${f}" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/><path class="rt" pathLength="100" d="${d}" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<g stroke="${f}" stroke-width="3" stroke-linecap="round"><path d="M8 88L14 92M8 99H12M8 110L14 106M32 88L26 92M32 99H28M32 110L26 106"/></g><ellipse cx="20" cy="99" rx="8" ry="11" fill="${f}"/>
<circle cx="62" cy="78" r="6" fill="#4FE0A6" stroke="${f}" stroke-width="4"/><circle cx="84" cy="58" r="6" fill="#4FE0A6" stroke="${f}" stroke-width="4"/>
<circle cx="117" cy="26" r="20" fill="none" stroke="${f}" stroke-width="3"/><circle class="cf" cx="117" cy="26" r="21" fill="${f}"/><path class="ck" pathLength="100" d="M107 27L114 34L128 19" fill="none" stroke="#4FE0A6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
      '.rt,.ck{stroke-dasharray:100 200}.rt{animation:rt 5s infinite}@keyframes rt{0%,6%{stroke-dashoffset:100}55%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.ck{animation:ck 5s infinite}.cf{transform-box:fill-box;transform-origin:center;animation:cf 5s infinite cubic-bezier(.3,0,.2,1.3)}@keyframes cf{0%,50%{transform:scale(0)}58%,94%{transform:none}100%{transform:scale(0)}}@keyframes ck{0%,54%{stroke-dashoffset:100}66%,93%{stroke-dashoffset:0;opacity:1}96%,100%{stroke-dashoffset:0;opacity:0}}'];
  },
  'skill-healthcheck': f => { // 四个技能，三个有心跳，一个已经停了
    const row = (y, dead, i) => `<rect x="6" y="${y}" width="138" height="24" rx="7" fill="${f}" fill-opacity="${dead ? 0 : .12}"${dead ? ` stroke="${f}" stroke-width="2" stroke-dasharray="5 4"` : ''}/><circle cx="20" cy="${y + 12}" r="4.500" fill="${dead ? 'none' : f}" stroke="${f}" stroke-width="2"/>`
      + (dead ? `<path d="M36 ${y + 12}H132" stroke="${f}" stroke-width="2.500" stroke-linecap="round"/>` : `<path class="hb" style="animation-delay:-${i * .5}s" pathLength="100" d="M36 ${y + 12}H66L72 ${y + 5}L80 ${y + 19}L86 ${y + 12}H132" fill="none" stroke="${f}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`);
    return [row(4, 0, 0) + row(34, 0, 1) + row(64, 1, 2) + row(94, 0, 3), '.hb{stroke-dasharray:100 100;animation:hb 2.600s linear infinite}@keyframes hb{0%{stroke-dashoffset:100}60%{stroke-dashoffset:0}100%{stroke-dashoffset:-100}}'];
  },
  unremember: f => { // 只抹掉一段，其余不动，还能回滚
    const l = (y, a) => a.map(([x, w]) => `<rect x="${x}" y="${y}" width="${w}" height="11" rx="5.500" fill="${f}" fill-opacity=".5"/>`).join('');
    return [l(8, [[6, 84], [98, 44]]) + l(32, [[6, 50], [64, 78]]) + l(56, [[6, 34], [118, 26]]) + l(80, [[6, 92], [106, 36]]) + l(104, [[6, 60]])
      + `<rect x="47" y="55" width="64" height="13" rx="6.500" fill="none" stroke="${f}" stroke-width="1.600" stroke-dasharray="4 4"/><rect class="er" x="46" y="54" width="66" height="15" rx="7.500" fill="${f}"/><rect class="cu" x="109" y="50" width="4" height="23" rx="2" fill="${f}"/>`,
      '.er{transform-origin:47px 0;animation:er 6s infinite cubic-bezier(.6,0,.3,1)}@keyframes er{0%,16%{transform:none}44%,74%{transform:scaleX(0)}94%,100%{transform:none}}.cu{animation:cu 6s infinite cubic-bezier(.6,0,.3,1)}@keyframes cu{0%,16%{transform:none}44%,74%{transform:translateX(-64px)}94%,100%{transform:none}}'];
  },
};

/* ── AgentCompare：四个版本并排，逐个看过再选中一个 ── */
function windows(w, h, g) {
  const X = [0, w + g, 0, w + g], Y = [0, 0, h + g, h + g], t = (z, x, y, fill) => tx('25:00', 'narrow', z, x, y, { anchor: 'middle', fill });
  const cx = w / 2, cy = h / 2 + 6, z = h * .3;
  const inner = [
    t(z * 1.45, cx, cy + z * .5, INK) + '',
    `<circle cx="${cx}" cy="${cy}" r="${h * .33}" fill="none" stroke="#DDE3F0" stroke-width="6"/><path d="M${cx} ${cy - h * .33}A${h * .33} ${h * .33} 0 1 1 ${(cx - h * .33).toFixed(1)} ${cy}" fill="none" stroke="#1557F5" stroke-width="6" stroke-linecap="round"/>${t(z * .62, cx, cy + z * .22, INK)}`,
    `<circle cx="${cx}" cy="${cy + 2}" r="${h * .34}" fill="#E5482D"/><path d="M${cx - 9} ${cy - h * .33}Q${cx} ${cy - h * .22} ${cx + 9} ${cy - h * .33}Q${cx + 2} ${cy - h * .42} ${cx} ${cy - h * .3}Q${cx - 2} ${cy - h * .42} ${cx - 9} ${cy - h * .33}Z" fill="#2E9E5B"/>${t(z * .66, cx, cy + z * .3, '#fff')}`,
    `<rect x="14" y="${cy - h * .3}" width="${w - 28}" height="${h * .6}" rx="6" fill="${INK}"/>${t(z * .9, cx, cy + z * .1, '#F2B705')}<rect x="26" y="${cy + h * .16}" width="${w - 52}" height="4" rx="2" fill="#fff" fill-opacity=".25"/><rect x="26" y="${cy + h * .16}" width="${(w - 52) * .62}" height="4" rx="2" fill="#F2B705"/>`,
  ];
  const win = inner.map((s, i) => `<g transform="translate(${X[i]} ${Y[i]})"><rect width="${w}" height="${h}" rx="9" fill="#fff"/><circle cx="11" cy="10" r="2.500" fill="#C6CDDA"/><circle cx="19" cy="10" r="2.500" fill="#C6CDDA"/>${tx('ABCD'[i], 'narrow', 11, w - 9, 14, { anchor: 'end', fill: '#7C8698' })}${s}</g>`).join('');
  const T = i => `translate(${X[i]}px,${Y[i]}px)`;
  return [win + `<g class="pk"><rect x="-5" y="-5" width="${w + 10}" height="${h + 10}" rx="13" fill="none" stroke="#FFD84D" stroke-width="4"/><g class="ok"><circle cx="${w - 3}" cy="${h - 3}" r="13" fill="#FFD84D"/><path d="M${w - 9} ${h - 3}L${w - 5} ${h + 1.5}L${w + 3.500} ${h - 7.500}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`,
    `.pk{transform:${T(2)};animation:pk 8s infinite cubic-bezier(.5,0,.2,1)}@keyframes pk{0%,10%{transform:${T(0)}}18%,26%{transform:${T(1)}}34%,42%{transform:${T(3)}}50%,96%{transform:${T(2)}}100%{transform:${T(0)}}}.ok{transform-box:fill-box;transform-origin:center;animation:ok 8s infinite}@keyframes ok{0%,54%{transform:scale(0)}60%,94%{transform:none}98%,100%{transform:scale(0)}}`];
}

/* ── 数据 ── */
const oss = [
  { k: 'job-radar', c: '#F6E3BE', f: '#14432F', t: 'Job Radar', star: 'job_radar', z: ['一句话查校招、实习、\n社招和招聘日历', '求职搜索技能'], e: ['Search Chinese jobs and recruitment calendars in plain language', 'Job search skill'] },
  { k: 'buggps', c: '#4FE0A6', f: '#0B1B2E', t: 'BugGPS', z: ['录下浏览器里的 bug，\n改完按原场景重放', '重放验证修复'], e: ['Record a browser bug, then replay it to check the fix', 'Replay to verify'] },
  { k: 'skill-healthcheck', c: '#F4A7C0', f: '#2A1626', t: 'skill-healthcheck', z: ['文件还在、却已经失效的\nAgent 技能，一次查出来', '查失效的技能'], e: ['Find agent skills that silently stopped working', 'Find dead skills'] },
  { k: 'unremember', c: '#5B5FEF', f: '#FFFFFF', t: 'unremember', z: ['从本地 Agent 记录里\n删掉一段，可以回滚', '定向删掉一段'], e: ['Remove one thing from agent history, with rollback', 'Forget one thing'] },
];
const live = [
  { k: 'job', id: 'J23', c: '#F18A00', f: INK, u: 'job.manifolk.org', z: ['求职同行', '岗位库、网申日历、内推\n和笔面试资料', '岗位、内推、资料'], e: ['Job Companions', 'Campus jobs, deadlines, referrals and prep', 'Jobs and referrals'] },
  { k: 'bite', id: 'S2', c: '#F2B705', f: INK, u: 'bite.manifolk.org', z: ['一口零食站', '校园零食拼单和预订，\n室友一起结算', '校园零食拼单'], e: ['Snack Station', 'Shared snack orders on campus', 'Campus snacks'] },
  { k: 'xiangcun', id: 'X22', c: '#B8321F', f: '#FFFFFF', u: 'xiangcunxiaozao.com', z: ['湘村小灶', '餐厅的堂食点餐、外卖和会员', '点餐、外卖、会员'], e: ['Xiangcun Xiaozao', 'Ordering, takeaway and membership', 'Restaurant orders'] },
  { k: 'tickbox', id: 'KG', c: '#8DC21F', f: INK, u: 'tickbox.manifolk.org', z: ['课格', '146 门通识课、290 位老师，先排一遍课表', '查课排课 · 预览'], e: ['Tickbox', '146 electives, 290 teachers and a draft timetable', 'Electives · preview'], tag: ['预览版', 'Preview'] },
  { k: 'study', id: 'ST', c: '#C24FC9', f: '#FFFFFF', u: 'study.manifolk.org', z: ['学习地图', '1,509 个词条、26 个小游戏', '词条和小游戏'], e: ['Learning Map', '1,509 entries and 26 mini games', 'Entries and games'] },
  { k: 'munity', id: 'M27', c: '#3D5945', f: '#FFFFFF', u: '', z: ['MUNity', '模联代表和主席的 AI 工作台', '模联工作台 · 内测'], e: ['MUNity', 'AI workspace for Model UN delegates and chairs', 'Model UN · closed'], tag: ['内测中', 'Closed testing'] },
];
const more = [
  { k: 'memory-atlas', id: 'R35', c: '#2A2A72', z: ['记忆星图', 'AI 记忆有据可查', '团队自用'], e: ['Memory Atlas', 'Traceable AI memory', 'Team use'] },
  { k: 'airstudy', id: 'A32', c: '#2E8BE6', z: ['AirStudy', '把专注变成一趟飞行', '暂未上线'], e: ['AirStudy', 'Focus time as a flight', 'Unreleased'] },
  { k: 'qgauss', id: 'QG', c: '#000000', z: ['QGauss AI', '多模型创作工作台', '已结束'], e: ['QGauss AI', 'Multi-model workspace', 'Ended'] },
];

for (const en of [0, 1]) {
  const L = en ? '-en' : '', T = b => (en ? b.e : b.z);
  // AgentCompare 通栏
  const [d, nm] = en ? ['Write one request and compare 2–6 answers, files or live pages. Review changes before applying them.', ''] : ['写一次需求，并排看 2–6 版回答、文件或网页。可以盲选，写入前先审查改动。', '鲸挑细选'];
  {
    const [a, css] = windows(172, 98, 16), t = tx('AgentCompare', 'narrow', 46, 28, 72, { fill: '#fff' });
    card('agent-compare' + L, 820, 256, [0, 0], 12, '#1557F5', ['AgentCompare', d], t + (nm ? tx(nm, 'serifB', 21, 28 + t.w + 14, 71, { fill: '#fff' }) : '') + para(d, 'sansM', 16.5, 29, 112, 27, 344, '#fff', .92)
      + star('dsh-agent-compare', 44, 28, 226, '#FFD84D') + `<g transform="translate(436 22)">${a}</g>`, { css });
  }
  {
    const [a, css] = windows(154, 88, 16), y = 92 + wrap(d, 'sansM', 15.5, 330).length * 24;
    card('agent-compare-s' + L, 370, y + 212, [0, 0], 10, '#1557F5', ['AgentCompare', d], tx('AgentCompare', 'narrow', 33, 20, 46, { fill: '#fff' }) + '' + star('dsh-agent-compare', 27, 268, 45, '#FFD84D')
      + para(d, 'sansM', 15.5, 20, 76, 24, 330, '#fff', .92) + `<g transform="translate(23 ${y - 6})">${a}</g>`, { css });
  }
  oss.forEach((b, i) => {
    const s = i % 2, [g, css] = art[b.k](b.f), [t1, t2] = T(b);
    card(b.k + L, 404, 204, s ? [6, 0] : [0, 6], 12, b.c, [b.t, t1], fit(b.t, 'narrow', 31, 24, 52, 205, b.f) + para(t1, 'sansM', 14.5, 24, 84, 23, 192, b.f, .92)
      + (b.star ? star(b.star, 26, 24, 182, b.f) : '') + `<g transform="translate(236 40)">${g}</g>`, { css });
    card(b.k + '-s' + L, 180, 208, s ? [5, 0] : [0, 5], 10, b.c, [b.t, t1], `<g transform="translate(15 16)">${g}</g>` + fit(b.t, 'narrow', 21, 15, 170, 150, b.f)
      + (b.star ? star(b.star, 17, 15, 192, b.f) : fit(t2, 'sansM', 13, 15, 191, 152, b.f)), { css });
  });
  live.forEach((b, i) => {
    const s = i % 2, [n, t1, t2] = T(b), foot = [b.u, b.tag?.[en]].filter(Boolean).join(' · ');
    card(b.k + L, 404, 204, s ? [6, 0] : [0, 6], 12, b.c, [n, t1], mark(b.id, 208, 5, 194, '#fff', '#fff') + fit(n, 'serif', 30, 24, 54, 196, b.f) + para(t1, 'sansM', 14.5, 24, 86, 23, 196, b.f, .92) + tx(foot, 'sansM', 12.5, 24, 183, { fill: b.f, o: .85 }));
    card(b.k + '-s' + L, 180, 208, s ? [5, 0] : [0, 5], 10, b.c, [n, t1], mark(b.id, 4, -4, 150, '#fff', '#fff') + fit(n, 'serif', 21, 15, 168, 152, b.f) + fit(t2, 'sansM', 13, 15, 191, 152, b.f));
  });
  more.forEach((b, i) => {
    const [n, t1, t2] = T(b), P = [[0, 8], [4, 4], [8, 0]][i], Q = [[0, 8], [4, 4], [8, 0]][i], ln = b.c === '#000000' ? '#4A515C' : '';
    card(b.k + L, 268, 128, P, 12, b.c, [n, t1], mark(b.id, 150, 6, 116, '#fff', '#fff') + fit(n, 'serif', 20, 18, 38, 138, '#fff') + para(t1, 'sansM', 12.5, 18, 62, 19, 128, '#fff', .88) + tx(t2, 'sansM', 12, 18, 112, { fill: '#fff', o: .75 }), { line: ln });
    card(b.k + '-s' + L, 116, 150, Q, 10, b.c, [n, t1], mark(b.id, 6, 0, 100, '#fff', '#fff') + fit(n, 'serif', 16.5, 11, 118, 96, '#fff') + fit(t2, 'sansM', 12.5, 11, 137, 96, '#fff'), { line: ln });
  });
}

/* ── 经历：公司 logo 由官网成员页的原件逐像素描成矢量，GitHub 的图片域不放行内嵌位图 ── */
const LOGO = JSON.parse(fs.readFileSync(new URL('logos.json', import.meta.url), 'utf8'));
const logo = (n, x, y, h) => `<g transform="translate(${x} ${y}) scale(${(h / LOGO[n].h).toFixed(4)})">${LOGO[n].svg}</g>`;
const exp = [
  { k: 'fliggy', logo: ['alibaba', 'fliggy'], z: ['C 端 AI 产品经理实习', '2026', '用同一套题评测 6 家 OTA 的 AI 助手，再把发现写成家庭出行智能体的需求、状态机和可交互原型'], e: ['Consumer AI product intern', '2026', 'Evaluated AI assistants from six OTA platforms, then wrote the requirements and built a prototype of a family-travel agent'], n: [['6', '家 OTA', 'OTA platforms'], ['~330', '轮对话', 'chat rounds']] },
  { k: 'lenovo', logo: ['lenovo', 'baiying'], z: ['B 端 AI 产品经理实习', '已录取', '计划 2027 年 1 月开始'], e: ['Business AI product intern', 'Accepted', 'Planned to start in January 2027'], n: [] },
  { k: 'mun', z: ['模拟联合国', '', '石家庄市模联协会首任秘书长，\n做过组委、学术团队和主席团。\n2027 年担任北京大学全国中学生模联大会主席'], e: ['Model United Nations', '', 'First Secretary-General of the Shijiazhuang association. Chair at the 2027 Peking University National High School Model UN Conference'], n: [['3', '家协会秘书长', 'associations led'], ['20+', '场会议', 'conferences']] },
];
for (const en of [0, 1]) for (const b of exp) {
  const L = en ? '-en' : '', [t, tag, d] = en ? b.e : b.z, line = '#D3D7D0';
  const nums = (x, y, step, z) => b.n.map(([v, a, e], i) => tx(v, 'narrow', z, x + i * step, y, { fill: BLUE }) + '' + tx(en ? e : a, 'sansM', 12.5, x + i * step, y + 22, { fill: MUT })).join('');
  const pill = (x, y) => { if (!tag) return ''; const w = width(tag, 'sansB', 12.5) + 20; return `<rect x="${x}" y="${y - 16}" width="${w.toFixed(1)}" height="23" rx="11.500" fill="${BLUE}"/>${tx(tag, 'sansB', 12.5, x + 10, y, { fill: '#fff' })}`; };
  { // 电脑
    const x = 224, max = b.n.length ? 350 : 540, h = b.k === 'lenovo' ? 112 : 101 + 23 * Math.max(1, wrap(d, 'sansM', 14.5, max).length - 1);
    const tt = tx(t, 'serif', en ? 19 : 21, x, b.k === 'lenovo' ? 52 : 46, { fill: INK });
    card(b.k + L, 820, h, [0, 0], 12, PAPER, [t, d], (b.logo ? logo(b.logo[0], 28, h / 2 - 32, b.logo[0] === 'alibaba' ? 20 : 26) + logo(b.logo[1], 28, h / 2 + 6, 30) : tx('Model', 'bodoni', 38, 28, h / 2 - 4, { fill: BLUE }) + '' + tx('UN', 'bodoni', 38, 28, h / 2 + 34, { fill: BLUE })) + `<path d="M200 24V${h - 24}" stroke="${line}"/>`
      + tt + pill(x + tt.w + 14, b.k === 'lenovo' ? 51 : 45) + para(d, 'sansM', 14.5, x, b.k === 'lenovo' ? 82 : 75, 23, max, MUT) + nums(604, h / 2 + 4, 106, 38), { line });
  }
  { // 紧凑
    const top = b.logo ? 78 : 42, ds = wrap(d, 'sansM', 15, 330).length, y2 = top + 30 + ds * 24, h = y2 + (b.n.length ? 66 : 4);
    const tt = tx(t, 'serif', en ? 17 : 20, 20, top + 2, { fill: INK });
    card(b.k + '-s' + L, 370, h, [0, 0], 10, PAPER, [t, d], (b.logo ? logo(b.logo[0], 20, b.logo[0] === 'alibaba' ? 25 : 22, b.logo[0] === 'alibaba' ? 18 : 24) + logo(b.logo[1], 190, 20, 28) : '')
      + tt + (tt.w < 272 ? pill(20 + tt.w + 10, top + 1) : '') + para(d, 'sansM', 15, 20, top + 32, 24, 330, MUT) + nums(20, y2 + 24, 130, 32), { line });
  }
}
console.log('cards', fs.readdirSync(OUT).length);
