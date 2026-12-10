const M = require('./mock.js'); const fs = require('fs'); const D = process.env.HOME + '/sh-deploy/sniegs/';
(async () => {
  const b = await M.chromium.launch({ executablePath: M.EXE }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + D + 'apmacibas/apmacibas.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const bad = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('.slide').forEach((s, i) => {
      const sr = s.getBoundingClientRect();
      s.querySelectorAll('.cards,.cd,.hd h1,.pill,.cap,.row,.sum,li,p,h3').forEach(e => {
        const r = e.getBoundingClientRect();
        if (r.right > sr.right + 1 || r.bottom > sr.top + 1860 || r.left < sr.left - 1) out.push([i + 1, e.className || e.tagName, Math.round(r.bottom - sr.top), Math.round(r.right - sr.left)]);
      });
    });
    return out;
  });
  console.log('parplude', JSON.stringify(bad), errs);
  await p.pdf({ path: D + 'apmacibas-traktoristam.pdf', width: '1080px', height: '1920px', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  const els = await p.$$('.slide'); fs.mkdirSync(__dirname + '/prev', { recursive: true });
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: __dirname + '/prev/s' + String(i + 1).padStart(2, '0') + '.png' });
  await b.close();
})();
