const M = require('./mock.js'); const fs = require('fs');
const OUT = process.env.HOME + '/sh-deploy/sniegs/apmacibas/png/';
const meta = {};
async function shot(page, name, hl = []) {
  await page.waitForTimeout(500);
  const rects = [];
  for (const h of hl) { const el = page.locator(h.sel).first(); const bb = await el.boundingBox(); if (!bb) { console.log('NO RECT', name, h.sel); continue; } rects.push({ key: h.key || '', kind: h.kind, label: h.label || '', pad: h.pad == null ? 6 : h.pad, x: bb.x, y: bb.y, w: bb.width, h: bb.height }); }
  await page.screenshot({ path: OUT + name + '.png' }); meta[name] = rects;
}
const wait = (p, ms) => p.waitForTimeout(ms);
(async () => {
  const b = await M.chromium.launch({ executablePath: M.EXE });
  // foto: izdomāta «notīrīta stāvvieta»
  { const c = await b.newContext({ viewport: { width: 1200, height: 900 } }); const p = await c.newPage();
    await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><rect width="1200" height="900" fill="#cfd8dc"/><rect y="0" width="1200" height="260" fill="#e8eef0"/><rect y="260" width="1200" height="640" fill="#5d666b"/><g fill="#fff" opacity=".9"><path d="M0 230q120-70 260-20t280-10 300 10 360-30v90H0z"/></g><g stroke="#fff" stroke-width="10" fill="none"><path d="M120 420v300M420 420v300M720 420v300M1020 420v300"/></g><rect x="150" y="470" width="240" height="160" rx="30" fill="#3d6ea8"/><rect x="750" y="470" width="240" height="160" rx="30" fill="#b34a4a"/><g fill="#fff"><ellipse cx="200" cy="820" rx="190" ry="40"/><ellipse cx="980" cy="830" rx="210" ry="45"/></g></svg></body>`);
    await p.screenshot({ path: __dirname + '/foto.jpg', type: 'jpeg', quality: 80 }); await c.close(); }

  // ---- 1. nav izsaukuma
  { const st = M.freshState(); st.calls = []; st.visits = [];
    const { ctx, page, errs } = await M.setup(b, st); await shot(page, 'nocall', [{ sel: '#view .u-note', kind: 'no', label: '' }]); console.log('nocall', errs); await ctx.close(); }

  // ---- 2. galvenā plūsma
  const st = M.freshState();
  const { ctx, page, state, errs } = await M.setup(b, st);
  await shot(page, 'mine_hero', [{ sel: '.mnn', kind: 'go', pad: 4 }]);
  await page.evaluate((me) => go({ k: 'route', rt: me, call: 'c1' }), M.ME); await wait(page, 900);
  await shot(page, 'route', [{ sel: '.u-sub', kind: 'info', key: 'hours', pad: 4 }, { sel: '.trb', kind: 'info', key: 'trb', pad: 3 }, { sel: '.trb.tl', kind: 'warn', key: 'trl', pad: 3 }]);
  await page.evaluate(() => { S.scr = null; S.stk = []; draw(); scrollTo(0, 0); }); await wait(page, 500);
  await shot(page, 'go', [{ sel: '#mnGo', kind: 'go', pad: 5 }]);
  await page.click('#mnGo'); await wait(page, 3800);
  await shot(page, 'start', [{ sel: '#mnGo', kind: 'go', pad: 5 }]);
  await page.click('#mnGo'); await wait(page, 1500);
  await shot(page, 'chips', [{ sel: '.rt-act', kind: 'go', pad: 4 }]);
  await page.evaluate(() => scrollTo(0, 9999)); await wait(page, 400);
  await shot(page, 'photo', [{ sel: '#phCam', kind: 'go', pad: 4 }]);
  await page.locator('input[type=file][capture]').first().setInputFiles(__dirname + '/foto.jpg'); await wait(page, 1200);
  await page.evaluate(() => scrollTo(0, 9999)); await wait(page, 400);
  await shot(page, 'photo2', [{ sel: '#vDone', kind: 'go', pad: 5 }, { sel: '#vNo', kind: 'no', pad: 5 }]);
  await page.click('#vDone'); await wait(page, 4200);
  await shot(page, 'next', [{ sel: '#nxYes', kind: 'go', pad: 5 }]);
  await page.click('#nxNo'); await wait(page, 800);
  await page.evaluate(() => { S.scr = null; S.stk = []; draw(); scrollTo(0, 0); }); await wait(page, 600);
  await shot(page, 'after', [{ sel: '.mnx', kind: 'go', pad: 3 }]);
  console.log('main', errs, state.calls.join(','));
  await ctx.close();

  // ---- 3. nevar notīrīt
  { const { ctx, page, errs } = await M.setup(b, M.freshState());
    await page.click('#mnGo'); await wait(page, 3800); await page.click('#mnGo'); await wait(page, 1500);
    await page.click('#vNo'); await wait(page, 900);
    await page.click('#cw [data-w]:nth-child(2)'); await page.fill('#cT', 'Vārti ir aizslēgti'); await wait(page, 400);
    await shot(page, 'cant', [{ sel: '#cw', kind: 'go', pad: 6 }, { sel: '#cGo', kind: 'go', pad: 5 }]);
    console.log('cant', errs); await ctx.close(); }

  // ---- 4. bezsaiste
  { const { ctx, page, state, errs } = await M.setup(b, M.freshState());
    state.offline = true;
    await page.click('#mnGo'); await wait(page, 3800); await page.click('#mnGo'); await wait(page, 1500);
    await page.locator('input[type=file][capture]').first().setInputFiles(__dirname + '/foto.jpg'); await wait(page, 1200);
    await page.click('#vDone'); await wait(page, 2500);
    await page.click('#nxNo'); await wait(page, 800);
    await page.evaluate(() => { S.scr = null; S.stk = []; S.qn = S.qn; draw(); offBar(); scrollTo(0, 0); }); await wait(page, 800);
    await shot(page, 'offline', [{ sel: '#offBar', kind: 'warnbox', pad: 3 }]);
    console.log('offline', errs, await page.evaluate(() => S.qn)); await ctx.close(); }
  fs.writeFileSync(__dirname + '/meta.json', JSON.stringify(meta, null, 1));
  await b.close();
})();
