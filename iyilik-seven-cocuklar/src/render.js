// Kullanım: node render.js <sahne-modülü> <çıktı-klasörü> [ölçek]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const mod = require(path.resolve(process.argv[2]));
  const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
  const scale = +(process.argv[4] || 1);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  for (const [name, fn] of Object.entries(mod.scenes)) {
    const svg = fn(0);
    await p.setContent('<html><body style="margin:0;background:#000">' + svg + '</body></html>');
    await p.screenshot({ path: path.join(out, name + '.png') });
    console.log('ok', name);
  }
  await b.close();
})();
