const { chromium } = require('playwright-core');
const fs = require('fs');
const EXE = process.env.HOME + '/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const TODAY = '2026-12-14';
const ME = 'Demo traktorists';
const ob = (n, adrese, lat, lng, seq, st, pz) => ({ anorm: 'a' + n, adrese, aktivs: 1, brigade: ME, seq, lat, lng, piezime: pz || '', piekluve: n === 1 ? 'Vārti ar kodu' : '', dati: JSON.stringify({ stundas: st }), vaditajs: 'Demo vadītājs', vaditajs_tel: '00000000', grupa: 'Demo objekti' });
function freshState() {
  const objects = [ob(1, 'Ozolu iela 12', 56.9500, 24.1000, 1, 1.5, ''), ob(2, 'Bērzu iela 5', 56.9531, 24.1052, 2, 1, ''), ob(3, 'Priežu aleja 27', 56.9560, 24.1120, 3, 2, ''), ob(4, 'Liepu gatve 3', 57.0100, 24.2200, 4, 1, '')];
  const visits = objects.map((o, i) => ({ id: 'v' + (i + 1), izs: 'c1', brigade: ME, seq: i + 1, adrese: o.adrese, anorm: o.anorm, statuss: 'plan', sakums: '', laiks: '', dati: JSON.stringify({ veidi: ['Stāvvieta, brauktuve'] }), izpilditajs: '', foto: '', datums: TODAY, avots: 'izsaukums' }));
  return { ok: true, today: TODAY, me: { name: ME, role: 'izpilditajs' }, cfg: { interval: 1, snowCm: 3, auto: true, photoReq: true }, own: {}, claims: [], wx: {}, groups: [], checklist: [], threadN: {}, last: [],
    calls: [{ id: 'c1', datums: TODAY, statuss: 'aktivs', veids: 'tirisana', avots: 'prognoze', cm: 6, apstiprinaja: '' }], visits, objects };
}
function hav(a, b) { const r = Math.PI / 180, dA = (b.lat - a.lat) * r, dO = (b.lng - a.lng) * r, h = Math.sin(dA / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dO / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); }
const hm = () => new Date().toTimeString().slice(0, 5);
async function setup(browser, st, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: opt.dsf || 2, isMobile: true, hasTouch: true, locale: 'lv-LV' });
  await ctx.addInitScript(() => { try { localStorage.setItem('shd_pin', '0000'); localStorage.setItem('shx_sniegs_tour_izpilditajs', '1'); localStorage.setItem('sh_lang', 'lv'); } catch (e) {} });
  const state = { st, offline: false, calls: [] };
  await ctx.route('**/*', async (route) => {
    const u = route.request().url();
    if (u.startsWith('http://localhost:8765/')) return route.continue();
    if (u.startsWith('https://vaitkevix.cloud/sh/ui/')) { const f = __dirname + '/site/ui/' + u.split('/ui/')[1].split('?')[0]; return route.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.css') ? 'text/css' : 'application/javascript' }); }
    if (u.startsWith('https://fonts.googleapis.com/')) { const LX = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF', LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'; const css = [500, 600, 700, 800].map(w => `@font-face{font-family:Manrope;font-weight:${w};src:url(http://localhost:8765/ui/manrope-latin-${w}-normal.woff2) format('woff2');unicode-range:${LA}}@font-face{font-family:Manrope;font-weight:${w};src:url(http://localhost:8765/ui/manrope-latin-ext-${w}-normal.woff2) format('woff2');unicode-range:${LX}}`).join(''); return route.fulfill({ body: css, contentType: 'text/css' }); }
    if (u === 'https://vaitkevix.cloud/sh/api/sniegs') {
      if (state.offline) return route.abort('failed');
      const b = JSON.parse(route.request().postData() || '{}'); state.calls.push(b.action);
      const S = state.st, v = S.visits.find(x => x.id === b.id), json = (o) => route.fulfill({ body: JSON.stringify(Object.assign({ ok: true }, o)), contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } });
      switch (b.action) {
        case 'boot': return json(S);
        case 'go': { const d = JSON.parse(v.dati || '{}'); d.brauc = hm(); v.dati = JSON.stringify(d); return json({}); }
        case 'start': v.sakums = hm(); return json({});
        case 'done': v.statuss = 'done'; v.laiks = hm(); v.izpilditajs = ME; v.foto = 'x1'; return json({});
        case 'cant': v.statuss = 'cant'; v.iemesls = b.iemesls; v.laiks = hm(); v.izpilditajs = ME; return json({});
        case 'legs': { const legs = {}; (b.seqs || []).forEach(q => { for (let i = 0; i < q.length - 1; i++) { const A = S.objects.find(o => o.anorm === q[i]), B = S.objects.find(o => o.anorm === q[i + 1]); if (A && B) { const km = Math.round(hav(A, B) * 13) / 10; legs[q[i] + '|' + q[i + 1]] = { km, min: Math.round(km / 40 * 60) }; } } }); return json({ legs }); }
        case 'thread': return json({ thread: [] });
        default: return json({});
      }
    }
    if (u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    return route.fulfill({ status: 200, body: '', contentType: u.endsWith('.js') ? 'application/javascript' : 'text/plain' });
  });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto('http://localhost:8765/index.html'); await page.waitForSelector('#view .u-card, #view .u-note', { timeout: 8000 }); await page.waitForTimeout(700);
  return { ctx, page, state, errs };
}
module.exports = { chromium, EXE, freshState, setup, ME, TODAY };
