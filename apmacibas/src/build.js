/* Apmācības slaidu ģenerators. © VAITKEVIX */
const fs = require('fs'), path = require('path');
const DIR = process.env.HOME + '/sh-deploy/sniegs/apmacibas/';
const meta = JSON.parse(fs.readFileSync(DIR + 'meta.json', 'utf8'));
const COL = { go: ['#17a34a', '#0f6b5c'], no: ['#dc2f2f', '#b91c1c'], warn: ['#e7a600', '#9a6b00'], info: ['#2b7bd6', '#1f5fae'] };
function snowSvg() {
  const f = n => +n.toFixed(2); let d = '';
  for (let k = 0; k < 6; k++) {
    const a = (k * 60 - 90) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const P = (r, off) => { const b = a + off; return [f(12 + r * Math.cos(b)), f(12 + r * Math.sin(b))]; };
    const e = P(10, 0), m = P(6.4, 0), L = [f(m[0] + 3 * Math.cos(a + Math.PI - .75 + Math.PI * 0)), 0];
    d += `M12 12L${e[0]} ${e[1]}`;
    [-1, 1].forEach(sg => { const t = a + sg * 0.62; d += `M${m[0]} ${m[1]}L${f(m[0] + 3.2 * Math.cos(t))} ${f(m[1] + 3.2 * Math.sin(t))}`; });
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
}
const ICON = {
  check: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/></svg>',
  snow: snowSvg(),
  share: '<svg viewBox="0 0 24 24" width="84" height="84" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="84" height="84" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  tractor: '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17V9h9l2 4h5v4"/><path d="M7 9V5h4v4"/><circle cx="7" cy="17.5" r="2.6"/><circle cx="17" cy="17.5" r="2.6"/><path d="M1 12h2M1 15h2"/></svg>'
};
const TOTAL = 15;
const pill = (kind, text, icon) => `<span class="pill" style="background:${COL[kind][1]}">${icon || ''}${text}</span>`;
/* telefons: scale s, ekrāna platums W; rings = [{r, kind, text}] */
function phone(name, o) {
  const W = o.W || 440, s = W / 390, H = Math.round(844 * s), fx = o.x, fy = o.y, pad = 14, top = 40, bot = 22;
  const rects = meta[name] || [];
  let rings = '', tags = [];
  (o.rings || []).forEach(rg => {
    const r = rg.key ? rects.find(z => z.key === rg.key) : rects[rg.i || 0]; if (!r) throw new Error('nav rect ' + name + ' ' + JSON.stringify(rg));
    const p = r.pad + (rg.grow || 0), x = (r.x - p) * s, y = (r.y - p) * s, w = (r.w + 2 * p) * s, h = (r.h + 2 * p) * s, c = COL[rg.kind][0];
    rings += `<i class="ring" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-color:${c};box-shadow:0 0 0 5px ${c}55,0 0 28px ${c}88"></i>`;
    tags.push({ kind: rg.kind, text: rg.text, cx: fx + pad + x, cy: fy + top + y + h / 2, rx: fx + pad + x, above: rg.above, ax: fx + pad + x + w / 2, ay: fy + top + y });
  });
  const html = `<div class="phone" style="left:${fx}px;top:${fy}px;width:${W + 2 * pad}px;height:${H + top + bot}px"><b class="isl"></b><div class="scr" style="left:${pad}px;top:${top}px;width:${W}px;height:${H}px"><img src="png/${name}.png" style="width:${W}px;height:${H}px">${rings}</div></div>`;
  return { html, tags, bottom: fy + H + top + bot };
}
/* kreisās slejas uzraksti ar bultām; ja nesakrīt ar gredzenu — izlīdzina */
function sideTags(tags, colL, colR) {
  const t = tags.filter(z => !z.above).sort((a, b) => a.cy - b.cy); let last = -1e9, out = '', arrows = '';
  t.forEach(z => { let cy = Math.max(z.cy, last + 120); last = cy; const icon = z.kind === 'no' ? ICON.x : z.kind === 'go' ? ICON.check : ICON.info;
    out += `<div class="tg" style="left:${colL}px;top:${cy - 48}px;width:${colR - colL}px">${pill(z.kind, z.text, icon)}</div>`;
    const x1 = colR - 6, x2 = z.rx - 12, c = COL[z.kind][0];
    const ang = Math.atan2(z.cy - cy, x2 - x1), L = 30, hx = x2 - 10 * Math.cos(ang), hy = z.cy - 10 * Math.sin(ang);
    const p1 = [hx - L * Math.cos(ang - .5), hy - L * Math.sin(ang - .5)], p2 = [hx - L * Math.cos(ang + .5), hy - L * Math.sin(ang + .5)];
    arrows += `<path d="M${x1} ${cy} L${hx} ${hy}" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M${p1[0]} ${p1[1]} L${hx} ${hy} L${p2[0]} ${p2[1]}" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; });
  return out + `<svg class="arr" width="1080" height="1920" viewBox="0 0 1080 1920">${arrows}</svg>`;
}
const card = (k, label, text) => `<div class="cd ${k}"><span class="cl">${k === 'go' ? ICON.check : ICON.x}${label}</span><p>${text}</p></div>`;
function slide(n, title, body, cards, ct) {
  n = S.length + 1;
  return `<section class="slide"><div class="hd"><small>${n} / ${TOTAL} · SNIEGA TĪRĪŠANA</small><h1>${title}</h1></div>${body}${cards ? `<div class="cards" style="top:${ct || 1300}px">${cards}</div>` : ''}<div class="ft">© VAITKEVIX · Visas digitālās tiesības pieder VAITKEVIX</div></section>`;
}
const S = [];
function phoneSlide(n, title, name, rings, go, no, kadL, noL) {
  const p = phone(name, { x: 592, y: 320, W: 400, rings });
  S.push(slide(n, title, p.html + sideTags(p.tags, 60, 540), (go ? card('go', kadL || 'KAD SPIEST', go) : '') + (no ? card('no', noL || 'NESPIEDIET', no) : ''), p.bottom + 28));
}
/* 1 */
S.push(`<section class="slide title"><div class="tcirc"><div class="snow">${ICON.snow}</div></div><h1>Sniega tīrīšana</h1><h2>Apmācība traktoristam un operatoram</h2><div class="tl"><p>Viss tālrunī.</p><p>Soli pa solim.</p><p>Spiediet tikai zaļās pogas.</p></div><div class="ft">© VAITKEVIX · Visas digitālās tiesības pieder VAITKEVIX</div></section>`);
/* 2 */
S.push(slide(2, 'Kā atvērt lietotni', `<div class="rows">
 <div class="row"><b class="rn">1</b><div class="rt"><h3>Atveriet portālu</h3><div class="bar">vaitkevix.cloud/sh</div></div></div>
 <div class="row"><b class="rn">2</b><div class="rt"><h3>Ievadiet savu PIN</h3><div class="dots"><i></i><i></i><i></i><i></i></div><p class="sm">PIN jums iedod vadītājs</p></div></div>
 <div class="row"><b class="rn">3</b><div class="rt"><h3>Spiediet «Sniega tīrīšana»</h3><div class="tile"><span class="ti">${ICON.tractor}</span><b>Sniega tīrīšana</b></div></div></div>
 <div class="row"><b class="rn">4</b><div class="rt"><h3>Pievienojiet sākuma ekrānam</h3><div class="two"><div><span class="ic">${ICON.share}</span><p><b>iPhone:</b> Dalīties, tad «Pievienot sākuma ekrānam»</p></div><div><span class="ic">${ICON.dots}</span><p><b>Android:</b> trīs punkti, tad «Pievienot sākuma ekrānam»</p></div></div></div></div>
</div>`, ''));
/* 3 */
phoneSlide(3, 'Nav izsaukuma — nekas nav jādara', 'nocall', [{ i: 0, kind: 'info', text: 'ŠEIT RAKSTĪTS' }],
  'Ja ekrānā rakstīts «Šobrīd nav jābrauc», brauciens vēl nav vajadzīgs. Varat aizvērt lietotni.', 'Neko nespiediet un nebrauciet. Gaidiet, kamēr vadītājs izsauc.', 'KAD ES TO REDZU', 'NEDARIET');
/* 4 */
phoneSlide(4, 'Ir izsaukums — redziet savu maršrutu', 'route', [{ key: 'hours', kind: 'info', text: 'STUNDAS', grow: 2 }, { key: 'trb', kind: 'info', text: 'PĀRBRAUCIENS' }],
  'Kad vadītājs izsauc tīrīšanu, maršruts parādās pats. Objekti ir tādā secībā, kā jābrauc.', 'Nemainiet objektu secību. To ir saliecis vadītājs.', 'KAD ES TO REDZU', 'NEDARIET');
/* 5 */
phoneSlide(5, 'Nākamais objekts un ceļš', 'mine_hero', [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO' }],
  'Kad nezināt, kā tikt līdz objektam. Spiediet Waze vai Google — atvērsies navigācija ar adresi.', 'Nespiediet melno pogu apakšā, kamēr vēl neesat izbraucis.');
/* 6 */
phoneSlide(6, 'Izbraucat — spiediet «Braucu uz objektu»', 'go', [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO' }],
  'Tieši tad, kad izbraucat uz nākamo objektu. Vadītājs redz, ka esat ceļā.', 'Nespiediet iepriekš, kamēr vēl stāvat. Nespiediet arī objektā.');
/* 7 */
phoneSlide(7, 'Garš pārbrauciens — dzeltens lodziņš', 'route', [{ key: 'trl', kind: 'warn', text: 'AR TREILERI' }],
  'No 1,5 km rakstīts «ar treileri». Bobkatu uzceļ uz treilera un pārved. Līdz 1,5 km bobkats brauc pats.', 'Nebrauciet ar bobkatu pašam tālāk par 1,5 km, ja lodziņš ir dzeltens.', 'KAD ES TO REDZU', 'NEDARIET');
/* 8 */
phoneSlide(8, 'Ieradāties — spiediet «Sāku tīrīt»', 'start', [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO' }],
  'Kad esat objektā un sākat darbu. Lietotne atceras sākuma laiku.', 'Nespiediet, kamēr neesat objektā un vēl nesākat tīrīt.');
/* 9a */
phoneSlide('9a', 'Notīrījāt — nofotografējiet', 'photo', [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO' }],
  'Kad objekts ir tīrs. Spiediet kameras lauku un nofotografējiet notīrīto vietu — redzamu kopumā.', 'Nefotografējiet pirms tīrīšanas. Vajadzīga bilde PĒC darba.');
/* 9b */
phoneSlide('9b', 'Bilde ir — spiediet «Pabeidzu tīrīt»', 'photo2', [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO' }, { i: 1, kind: 'no', text: 'NESPIEDIET' }],
  'Kad ekrānā redzama jūsu bilde un viss ir notīrīts.', 'Nespiediet «Nevar notīrīt», ja objektu esat notīrījis.');
/* 10: divi telefoni */
{ const a = phone('next', { W: 350, x: 60, y: 320, rings: [{ i: 0, kind: 'go', text: 'SPIEDIET ŠO', above: 1 }] }), b = phone('after', { W: 350, x: 642, y: 320, rings: [] });
  const tg = a.tags[0];
  const cap = (x, t) => `<div class="cap" style="left:${x}px;top:${a.bottom + 22}px;width:420px">${t}</div>`;
  const tag = `<div class="tg" style="left:${tg.ax - 190}px;top:${tg.ay - 118}px;width:380px;text-align:center">${pill('go', 'SPIEDIET ŠO', ICON.check)}</div>`;
  const mid = `<svg class="arr" width="1080" height="1920" viewBox="0 0 1080 1920"><path d="M452 ${a.bottom / 2 + 80} h124" stroke="#0f6b5c" stroke-width="10" stroke-linecap="round"/><path d="M570 ${a.bottom / 2 + 54} l26 26 l-26 26" stroke="#0f6b5c" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  S.push(slide(10, 'Pabeigts — nākamais objekts parādās pats', a.html + b.html + tag + mid + cap(60, '1. «Notīrīts»') + cap(600, '2. Nākamais objekts'),
    card('go', 'KAD SPIEST', 'Kad izbraucat uz nākamo objektu — «Jā, braukt». Ja vēl nebraucat — «Nē».') + card('no', 'NESPIEDIET', 'Nespiediet «Jā, braukt», kamēr vēl stāvat objektā.'), a.bottom + 120)); }
/* 11 */
phoneSlide(11, 'Nevar notīrīt — pasakiet iemeslu', 'cant', [{ i: 0, kind: 'go', text: 'IZVĒLIETIES' }, { i: 1, kind: 'go', text: 'NOSŪTIET' }],
  'Ja objektā nevar piekļūt vai nevar tīrīt (aizstāvēts, aizslēgts, tehnika). Vadītājs to redzēs.', 'Nespiediet «Nevar notīrīt», ja varat notīrīt. Nesūtiet bez iemesla.');
/* 12 */
phoneSlide(12, 'Komentārs, bojājums, zvans vadītājam', 'chips', [{ i: 0, kind: 'info', text: 'PĒC VAJADZĪBAS' }],
  'Rakstiet komentāru, ja vadītājam kaut kas jāzina. «Pamanīju bojājumu» — ja redzat bojātu. «Zvanīt» — ja vajag palīdzību.', 'Šīs pogas objektu nepabeidz. Pabeidz tikai «Pabeidzu tīrīt» vai «Nevar notīrīt».', 'KAD SPIEST', 'SVARĪGI');
/* 13 */
phoneSlide(13, 'Nav interneta — nekas nepazūd', 'offline', [{ i: 0, kind: 'warn', text: 'GAIDA INTERNETU' }],
  'Spiediet pogas kā parasti. Atzīmes un bildes paliek tālrunī un aizsūtās pašas, kad internets atgriežas.', 'Nespiediet vienu pogu vairākas reizes. Pietiek ar vienu reizi.', 'KAD ES TO REDZU', 'NEDARIET');
/* 14 */
S.push(slide(14, 'Spiediet — nespiediet', `<div class="sum">
 <div class="sg"><h3>${ICON.check} SPIEDIET</h3><ul>
  <li><b>«Braucu uz objektu»</b> — kad izbraucat</li>
  <li><b>«Sāku tīrīt»</b> — kad esat objektā</li>
  <li><b>«Pabeidzu tīrīt»</b> — kad ir bilde</li>
  <li><b>«Nevar notīrīt»</b> — tikai ja tiešām nevar</li></ul></div>
 <div class="sn"><h3>${ICON.x} NESPIEDIET</h3><ul>
  <li>Nemainiet maršruta secību</li>
  <li>Nespiediet «Sāku tīrīt», kamēr neesat objektā</li>
  <li>Nespiediet «Pabeidzu», kamēr nav bildes</li>
  <li>Nespiediet «Nevar notīrīt», ja varat notīrīt</li></ul></div>
 <p class="ask">Neskaidrs? Pajautājiet vadītājam.</p></div>`, ''));
const css = `
${[600,700,800].map(w=>`@font-face{font-family:Manrope;font-weight:${w};src:url(fonts/manrope-latin-ext-${w}-normal.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:Manrope;font-weight:${w};src:url(fonts/manrope-latin-${w}-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}`).join('')}
@page{size:1080px 1920px;margin:0}
*{box-sizing:border-box;margin:0}
html,body{background:#f4f7f5;font-family:Manrope,system-ui,sans-serif;color:#17201c;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.slide{position:relative;width:1080px;height:1920px;overflow:hidden;background:#f4f7f5;page-break-after:always;break-after:page}
.hd{position:absolute;left:60px;right:60px;top:56px}
.hd small{display:block;font-size:30px;font-weight:700;color:#5c6762;letter-spacing:.06em}
.hd h1{font-size:68px;line-height:1.08;font-weight:800;letter-spacing:-.02em;margin-top:14px}
.phone{position:absolute;background:#17201c;border-radius:76px;box-shadow:0 24px 60px #17201c33}
.phone .isl{position:absolute;left:50%;top:12px;width:120px;height:16px;margin-left:-60px;border-radius:9px;background:#2d3833}
.scr{position:absolute;overflow:hidden;border-radius:0 0 58px 58px;background:#f1f4f2}
.scr img{display:block}
.ring{position:absolute;border:9px solid;border-radius:26px}
.pill{display:inline-flex;align-items:center;gap:10px;color:#fff;font-weight:800;font-size:42px;line-height:1;padding:20px 28px 20px 20px;border-radius:999px;white-space:nowrap}
.pill svg{flex:none}
.tg{position:absolute;display:flex;align-items:center;z-index:3}
.arr{position:absolute;left:0;top:0;pointer-events:none;z-index:2}
.cards{position:absolute;left:60px;right:60px;top:1372px;display:flex;flex-direction:column;gap:22px}
.cd{border-radius:36px;padding:24px 34px 26px;background:#fff;border:6px solid}
.cd.go{border-color:#17a34a;background:#eaf7ef}.cd.no{border-color:#dc2f2f;background:#fdeeee}
.cl{display:flex;align-items:center;gap:12px;font-size:36px;font-weight:800;letter-spacing:.05em}
.cd.go .cl{color:#0f6b5c}.cd.no .cl{color:#b91c1c}
.cd p{font-size:44px;line-height:1.22;font-weight:600;margin-top:8px}
.cap{position:absolute;font-size:36px;font-weight:700;text-align:center;line-height:1.2}
.ft{position:absolute;left:0;right:0;bottom:28px;text-align:center;font-size:30px;font-weight:700;color:#5c6762}
.title{background:linear-gradient(180deg,#e5f3ee 0%,#f4f7f5 60%);text-align:center}
.tcirc{position:absolute;left:290px;top:200px;width:500px;height:500px;border-radius:50%;background:#0f6b5c;display:grid;place-items:center;box-shadow:0 30px 80px #0f6b5c55}
.snow{width:300px;height:300px;color:#fff}
.title h1{position:absolute;left:40px;right:40px;top:820px;font-size:120px;font-weight:800;letter-spacing:-.03em;line-height:1}
.title h2{position:absolute;left:80px;right:80px;top:960px;font-size:60px;font-weight:700;color:#0f6b5c;line-height:1.15}
.tl{position:absolute;left:100px;right:100px;top:1240px;display:flex;flex-direction:column;gap:22px}
.tl p{font-size:54px;font-weight:700;background:#fff;border-radius:999px;padding:22px 30px}
.rows{position:absolute;left:60px;right:60px;top:240px;display:flex;flex-direction:column;gap:44px}
.row{display:flex;gap:30px;background:#fff;border-radius:40px;padding:44px 40px;align-items:flex-start}
.rn{flex:none;width:96px;height:96px;border-radius:50%;background:#0f6b5c;color:#fff;font-size:56px;display:grid;place-items:center;font-weight:800}
.rt{flex:1;min-width:0}.rt h3{font-size:52px;font-weight:800;line-height:1.1;margin-bottom:20px}
.bar{background:#eef2ef;border-radius:999px;padding:20px 32px;font-size:50px;font-weight:700;color:#17201c}
.dots{display:flex;gap:26px}.dots i{width:70px;height:70px;border-radius:50%;background:#17201c}
.sm{font-size:44px;margin-top:16px;color:#5c6762;font-weight:600}
.tile{display:flex;align-items:center;gap:28px;background:#d8e6f2;border-radius:32px;padding:22px 28px}
.tile .ti{width:100px;height:100px;border-radius:26px;background:#e2ddf2;display:grid;place-items:center;color:#17201c;padding:14px}
.tile b{font-size:50px;font-weight:800}
.two{display:flex;gap:26px}.two>div{flex:1;background:#eef2ef;border-radius:28px;padding:22px 24px}.two p{font-size:44px;line-height:1.2;font-weight:600;margin-top:10px}.ic{color:#0f6b5c;display:block}
.sum{position:absolute;left:60px;right:60px;top:240px}
.sg,.sn{border-radius:40px;padding:34px 40px 30px;border:7px solid;margin-bottom:28px}
.sg{background:#eaf7ef;border-color:#17a34a}.sn{background:#fdeeee;border-color:#dc2f2f}
.sg h3,.sn h3{display:flex;align-items:center;gap:14px;font-size:60px;font-weight:800;margin-bottom:12px}
.sg h3{color:#0f6b5c}.sn h3{color:#b91c1c}
.sum ul{list-style:none;padding:0}.sum li{font-size:46px;line-height:1.2;padding:14px 0;font-weight:600;border-top:3px solid #17201c14}
.ask{font-size:50px;font-weight:800;text-align:center;margin-top:36px;color:#0f6b5c}
`;
fs.writeFileSync(DIR + 'apmacibas.html', `<!doctype html><html lang="lv"><head><meta charset="utf-8"><title>Sniega tīrīšana — apmācība traktoristam</title><style>${css}</style></head><body>${S.join('\n')}</body></html>`);
console.log('slaidi', S.length);
