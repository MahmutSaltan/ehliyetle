// Kapakları assets/img/blog içine kaydeder. Kullanım (repo kökünde): node araclar/kapak/uret.cjs [yazı-adı ...]
// Playwright ve ImageMagick ister.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const kok = path.resolve(__dirname, '../..'), cikti = path.join(kok, 'assets/img/blog'), istenen = process.argv.slice(2);
const tur = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, c) => { const f = path.join(kok, path.normalize(decodeURI(q.url.split('?')[0]))); fs.readFile(f, (e, v) => { c.writeHead(e ? 404 : 200, { 'content-type': tur[path.extname(f)] || 'application/octet-stream' }); c.end(v); }); }).listen(0, '127.0.0.1');
  await new Promise((r) => s.once('listening', r));
  const t = await chromium.launch(), p = await t.newPage({ viewport: { width: 1200, height: 700 }, deviceScaleFactor: 2 });
  await p.goto(`http://127.0.0.1:${s.address().port}/araclar/kapak/kapaklar.html`); await p.waitForSelector('body[data-hazir]');
  for (const e of await p.$$('svg.k')) {
    const ad = await e.getAttribute('id'); if (istenen.length && !istenen.includes(ad)) continue;
    const png = path.join(require('os').tmpdir(), `kapak-${ad}.png`), yaz = (en, ...a) => execFileSync('convert', [png, '-resize', `${en}x`, '-strip', ...a]);
    await e.screenshot({ path: png });
    if (ad !== 'blog') for (const en of [2000, 1200, 800]) yaz(en, '-quality', '84', '-define', 'webp:method=6', '-define', 'webp:use-sharp-yuv=1', path.join(cikti, `${ad}-${en}.webp`));
    yaz(1200, '-quality', '86', '-sampling-factor', '4:4:4', path.join(cikti, `${ad}.jpg`)); fs.unlinkSync(png);
  }
  await t.close(); s.close();
})();
