// Kare kare videoyu üretir. Kullanım:
//   node render-video.js <video-modülü> <çıktı.mp4> [işçi-sayısı] [başlangıç-sn] [bitiş-sn]
// Her işçi kendi Chromium sayfasında bir parça üretip ffmpeg'e aktarır, sonra parçalar birleştirilir.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

(async () => {
  const modPath = path.resolve(process.argv[2]);
  const out = path.resolve(process.argv[3]);
  const workers = +(process.argv[4] || 4);
  const { TL, FPS, frameAt } = require(modPath);
  const t0 = +(process.argv[5] || 0), t1 = +(process.argv[6] || TL.total);
  const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS);
  const tmp = out + '.parts'; fs.mkdirSync(tmp, { recursive: true });
  const per = Math.ceil((f1 - f0) / workers);
  const browser = await chromium.launch();
  const started = Date.now();
  let done = 0;
  const parts = [];
  await Promise.all([...Array(workers).keys()].map(async (w) => {
    const a = f0 + w * per, b = Math.min(f1, a + per); if (a >= b) return;
    const part = path.join(tmp, `part${String(w).padStart(2, '0')}.mp4`); parts[w] = part;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), part], { stdio: ['pipe', 'inherit', 'inherit'] });
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.setContent('<html><body style="margin:0;background:#000;overflow:hidden"><div id="c"></div></body></html>');
    for (let f = a; f < b; f++) {
      const svg = frameAt(f / FPS);
      await page.evaluate((s) => { document.getElementById('c').innerHTML = s; }, svg);
      const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++;
      if (done % 240 === 0) {
        const el = (Date.now() - started) / 1000;
        console.log(`${done}/${f1 - f0} kare, ${(done / el).toFixed(1)} kare/sn, kalan ~${Math.round((f1 - f0 - done) / (done / el))} sn`);
      }
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    await page.close();
  }));
  await browser.close();
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
  fs.rmSync(tmp, { recursive: true });
  console.log('bitti:', out, ((Date.now() - started) / 1000).toFixed(0), 'sn');
})();
