// 1. Bölüm: O Gece — sahneler. Her sahne t (saniye) alır; video için t ilerletilir.
const L = require('./lib');
const { W, H, CAST, figure, baby, rain, vignette, subtitle, frame, linGrad, radGrad, rng, n, mix } = L;

// ---------------- ortak arka planlar ----------------
function house(x, y, w, h, wall, roof, opts = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/>`;
  s += `<path d="M${x - 30},${y + 10} L${x + w / 2},${y - h * 0.35} L${x + w + 30},${y + 10} Z" fill="${roof}"/>`;
  if (opts.chimney) s += `<rect x="${x + w * 0.72}" y="${y - h * 0.3}" width="28" height="70" fill="${roof}"/>`;
  return s;
}
function windowBox(x, y, w, h, glass, frameC, opts = {}) {
  let s = `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="6" fill="${frameC}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${glass}"/>`;
  if (opts.inner) s += opts.inner;
  s += `<rect x="${x + w / 2 - 5}" y="${y}" width="10" height="${h}" fill="${frameC}"/><rect x="${x}" y="${y + h / 2 - 5}" width="${w}" height="10" fill="${frameC}"/>`;
  if (opts.curtain) {
    const c = opts.curtain;
    s += `<path d="M${x - 30},${y - 25} L${x + w * 0.28},${y - 25} Q${x + w * 0.12},${y + h * 0.5} ${x + w * 0.2},${y + h + 30} L${x - 30},${y + h + 30} Z" fill="${c}"/>`;
    s += `<path d="M${x + w + 30},${y - 25} L${x + w * 0.72},${y - 25} Q${x + w * 0.88},${y + h * 0.5} ${x + w * 0.8},${y + h + 30} L${x + w + 30},${y + h + 30} Z" fill="${c}"/>`;
    s += `<rect x="${x - 50}" y="${y - 38}" width="${w + 100}" height="14" rx="7" fill="${mix(c, '#000000', 0.35)}"/>`;
  }
  return s;
}
function nightOutsideGlass(id, x, y, w, h, t) {
  // pencereden görünen yağmurlu gece
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${linGrad('ng' + id, [[0, '#0c1630'], [1, '#2a3d66']])}"/>`
    + `<path d="M0,${h * 0.75} L${w * 0.2},${h * 0.6} L${w * 0.35},${h * 0.7} L${w * 0.6},${h * 0.55} L${w * 0.8},${h * 0.68} L${w},${h * 0.6} L${w},${h} L0,${h}Z" fill="#101a33"/>`
    + rain(11 + id, 60, t, { w, h, op: 0.5, len: [18, 36] }) + `</svg>`;
}
function roomBG(o) {
  // o: {wall, wall2, wains, floor, floorLine, t}
  let s = `<rect width="${W}" height="${H}" fill="${linGrad('wall' + o.key, [[0, o.wall], [1, o.wall2]])}"/>`;
  // duvar kağıdı deseni
  const r = rng(5);
  s += `<g opacity="${o.patOp ?? 0.08}" fill="${o.pat || '#ffffff'}">`;
  for (let y = 60; y < 640; y += 90) for (let x = (y / 90) % 2 ? 60 : 105; x < W; x += 90) s += `<path d="M${x},${y - 10} l8,10 -8,10 -8,-10Z"/>`;
  s += `</g>`;
  s += `<rect y="640" width="${W}" height="140" fill="${o.wains}"/><rect y="632" width="${W}" height="14" fill="${mix(o.wains, '#000000', 0.2)}"/>`;
  s += `<rect y="780" width="${W}" height="${H - 780}" fill="${o.floor}"/>`;
  for (let y = 800; y < H; y += 46) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${o.floorLine}" stroke-width="3"/>`;
  for (let y = 780, k = 0; y < H; y += 46, k++) for (let x = (k % 2) * 160; x < W; x += 320) s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 46}" stroke="${o.floorLine}" stroke-width="3"/>`;
  s += `<rect y="772" width="${W}" height="12" fill="${mix(o.wains, '#000000', 0.3)}"/>`;
  return s;
}
function lightPool(x, y, rx, ry, color, op, key) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${radGrad('lp' + key, [[0, color, op], [1, color, 0]])}"/>`;
}
function teddy(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-14" cy="-38" r="9" fill="#c8915e"/><circle cx="14" cy="-38" r="9" fill="#c8915e"/><circle cx="0" cy="-24" r="20" fill="#d9a56f"/><ellipse cx="0" cy="8" rx="20" ry="22" fill="#d9a56f"/><ellipse cx="0" cy="-18" rx="8" ry="6" fill="#f3d3ad"/><circle cx="-7" cy="-28" r="2.6" fill="#2a1d2e"/><circle cx="7" cy="-28" r="2.6" fill="#2a1d2e"/><circle cx="0" cy="-20" r="2.4" fill="#2a1d2e"/><path d="M-6,4 q6,6 12,0" fill="none" stroke="#b07a48" stroke-width="2"/></g>`;
}
function calligFrame(x, y, w, h) {
  // soyut, süsleme amaçlı hat panosu
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#c9a24a"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" fill="#1f3a34"/>`
    + `<path d="M${x + 35},${y + h * 0.62} C${x + 70},${y + h * 0.2} ${x + 100},${y + h * 0.9} ${x + w * 0.5},${y + h * 0.45} S${x + w - 60},${y + h * 0.3} ${x + w - 35},${y + h * 0.6}" fill="none" stroke="#e9cf7d" stroke-width="6" stroke-linecap="round"/>`
    + `<circle cx="${x + w * 0.35}" cy="${y + h * 0.3}" r="5" fill="#e9cf7d"/><circle cx="${x + w * 0.68}" cy="${y + h * 0.75}" r="5" fill="#e9cf7d"/>`;
}

// ---------------- SAHNE 1: Yağmurlu gece, dış çekim ----------------
function s01(t, v = {}) {
  L.resetDefs();
  let b = `<rect width="${W}" height="${H}" fill="${linGrad('sky1', [[0, '#070f24'], [0.7, '#1d2e55'], [1, '#2a3d66']])}"/>`;
  const r = rng(3);
  for (let i = 0; i < 14; i++) b += `<ellipse cx="${n(r() * W)}" cy="${n(40 + r() * 220)}" rx="${n(180 + r() * 220)}" ry="${n(40 + r() * 40)}" fill="#24365f" opacity="0.45"/>`;
  // uzakta cami silueti
  b += `<g fill="#121c38"><rect x="1430" y="600" width="270" height="200"/><path d="M1460,600 Q1565,470 1670,600Z"/><rect x="1555" y="455" width="20" height="30"/><rect x="1720" y="360" width="26" height="440"/><path d="M1716,360 L1733,280 L1750,360Z"/><rect x="1708" y="450" width="50" height="12" rx="4"/><rect x="1380" y="400" width="22" height="400"/><path d="M1376,400 L1391,330 L1406,400Z"/></g>`;
  // mahalle evleri
  const hs = [[-40, 600, 260, '#18223e', '#2a2236'], [240, 640, 220, '#1b2642', '#30243a'], [1240, 630, 200, '#1a2440', '#2c2238'], [1800, 610, 200, '#18223e', '#2a2236']];
  for (const [x, y, w, c, rf] of hs) { b += house(x, y, w, 880 - y, c, rf, { chimney: true }); b += `<rect x="${x + 50}" y="${y + 60}" width="50" height="60" fill="#0e1530"/>`; }
  // ana ev
  b += house(700, 470, 480, 410, '#33456c', '#5a2f3c', { chimney: true });
  b += `<rect x="700" y="470" width="480" height="410" fill="url(#none)"/>`;
  // ışık halesi
  b += lightPool(850, 640, 260, 220, '#ffcf6b', 0.35, 'w1');
  b += windowBox(780, 570, 150, 140, linGrad('lit', [[0, '#ffe7a3'], [1, '#ffb84d']]), '#24304f', { curtain: '#c9784c' });
  b += windowBox(1000, 570, 120, 110, '#0f1a35', '#24304f');
  b += `<rect x="1010" y="730" width="100" height="150" rx="8" fill="#3a2630"/><circle cx="1092" cy="810" r="6" fill="#c9a24a"/>`;
  b += `<rect x="990" y="720" width="140" height="14" rx="4" fill="#24304f"/>`;
  // yer
  b += `<rect y="880" width="${W}" height="${H - 880}" fill="${linGrad('gr1', [[0, '#1a2340'], [1, '#0c1226']])}"/>`;
  b += `<rect y="876" width="${W}" height="12" fill="#2a3556"/>`;
  b += `<rect x="790" y="890" width="140" height="190" fill="${linGrad('refl', [[0, '#ffcf6b', 0.35], [1, '#ffcf6b', 0]])}"/>`;
  for (const [x, y, rx] of [[420, 960, 140], [1300, 1000, 180], [880, 1030, 120]]) {
    b += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.14}" fill="#2b3a63" opacity="0.7"/>`;
    const k = (t * 1.3 + x) % 1; b += `<ellipse cx="${x + 20}" cy="${y}" rx="${n(10 + k * 40)}" ry="${n((10 + k * 40) * 0.25)}" fill="none" stroke="#8fa9d9" stroke-width="2" opacity="${n(0.6 * (1 - k))}"/>`;
  }
  // sokak lambası
  b += lightPool(330, 520, 240, 240, '#ffd98a', 0.3, 'lamp');
  b += `<rect x="322" y="520" width="14" height="370" fill="#0d1428"/><path d="M300,520 L358,520 L346,490 L312,490Z" fill="#0d1428"/><ellipse cx="329" cy="528" rx="24" ry="8" fill="#ffe7a3"/>`;
  b += `<path d="M305,528 L245,890 L415,890 L353,528Z" fill="#ffe7a3" opacity="0.07"/>`;
  b += rain(1, 420, t, { op: 0.32 });
  b += vignette(0.6);
  // başlık
  b += `<g opacity="${v.titleOp ?? 1}" font-family="DejaVu Sans, sans-serif"><text x="110" y="150" font-size="34" fill="#9fb6e0" letter-spacing="6">İYİLİK SEVEN ÇOCUKLAR</text>
    <text x="110" y="250" font-size="96" font-weight="bold" fill="#fff4d6">1. Bölüm: O Gece</text>
    <rect x="112" y="278" width="220" height="6" rx="3" fill="#ffcf6b"/></g>`;
  return frame(b, subtitle('ANLATICI', 'O gece mahallede yağmur hiç durmadı…', '#9fd0ff'));
}

// ---------------- SAHNE 2: Koridorda bekleyiş ----------------
function s02(t, v = {}) {
  L.resetDefs();
  let b = roomBG({ key: 2, wall: '#4a3a57', wall2: '#3a2c45', wains: '#3a2b33', floor: '#4b352b', floorLine: '#3d2a22', pat: '#ffd9a0', patOp: 0.06 });
  // tavan lambası ışığı
  b += lightPool(900, 360, 700, 520, '#ffcf8a', 0.28, 'ceil');
  b += `<path d="M900,0 L900,70" stroke="#2a1f2a" stroke-width="4"/><path d="M860,70 L940,70 L920,110 L880,110Z" fill="#c98f4a"/><ellipse cx="900" cy="112" rx="22" ry="7" fill="#fff0c2"/>`;
  // yatak odası kapısı (aralığından ışık)
  b += `<rect x="110" y="250" width="290" height="560" rx="6" fill="#2b1f26"/><rect x="128" y="266" width="254" height="535" fill="#6b4434"/>`;
  b += `<rect x="150" y="290" width="210" height="220" rx="6" fill="none" stroke="#5a382b" stroke-width="6"/><rect x="150" y="540" width="210" height="230" rx="6" fill="none" stroke="#5a382b" stroke-width="6"/>`;
  b += `<circle cx="350" cy="545" r="9" fill="#d8b25a"/>`;
  b += `<rect x="128" y="796" width="254" height="10" fill="#ffd68a"/><path d="M128,806 L382,806 L470,900 L60,900Z" fill="#ffd68a" opacity="0.22"/>`;
  b += `<rect x="378" y="266" width="6" height="535" fill="#ffd68a" opacity="0.9"/>`;
  // pencere
  b += windowBox(1300, 210, 340, 300, '#000', '#2c2233', { inner: nightOutsideGlass(2, 1300, 210, 340, 300, t), curtain: '#7a4b5e' });
  // saat
  const ang = (t * 6) % 360;
  b += `<circle cx="640" cy="250" r="70" fill="#d9c7a1" stroke="#5a3d2e" stroke-width="10"/><circle cx="640" cy="250" r="5" fill="#2a1d2e"/>`;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b += `<line x1="${n(640 + Math.sin(a) * 52)}" y1="${n(250 - Math.cos(a) * 52)}" x2="${n(640 + Math.sin(a) * 60)}" y2="${n(250 - Math.cos(a) * 60)}" stroke="#5a3d2e" stroke-width="4"/>`; }
  b += `<line x1="640" y1="250" x2="640" y2="205" stroke="#2a1d2e" stroke-width="6" stroke-linecap="round" transform="rotate(${-30} 640 250)"/>`;
  b += `<line x1="640" y1="250" x2="640" y2="196" stroke="#b33" stroke-width="3" stroke-linecap="round" transform="rotate(${ang} 640 250)"/>`;
  // Babacım: endişeli, ellerini dua için açmış
  if (v.cry) b += lightPool(255, 600, 420, 520, '#ffe7a3', 0.35 + 0.15 * Math.sin(t * 3), 'cry');
  b += CAST.babacim({ x: 950, y: 930, s: 1.55, tilt: v.cry ? -10 : -4 + Math.sin(t * 0.9) * 3, arms: { l: [-30, -140], r: [30, -140] }, head: v.cry ? { eyes: 'teary', brows: 'raised', mouth: 'o' } : { brows: 'worried', mouth: 'flat' } });
  // Abla: uykulu, babasının paçasını tutuyor
  b += CAST.abla4({ x: 825, y: 945, s: 1.35, tilt: v.cry ? -8 : 6, arms: { l: [-30, -40], r: [52, -56] }, head: v.cry ? { eyes: 'wide', brows: 'raised', mouth: 'o' } : { eyes: 'sleepy', brows: 'worried', mouth: 'o' } });
  b += teddy(785, 900, 1.15);
  b += vignette(0.45);
  return frame(b, subtitle('ABLA', 'Babacım, kardeşim ne zaman gelecek?', '#ffa7c4'));
}

// ---------------- yatak odası (sahne 3 ve 8) ----------------
function bedroom(night, t, key) {
  let b = roomBG(night
    ? { key, wall: '#1c2440', wall2: '#141a30', wains: '#1a1f33', floor: '#1e1e2c', floorLine: '#171724', pat: '#9fb6e0', patOp: 0.04 }
    : { key, wall: '#d9b48f', wall2: '#b98f6c', wains: '#8a5f45', floor: '#6b4a36', floorLine: '#5a3d2c', pat: '#fff2d6', patOp: 0.12 });
  // pencere
  const inner = night
    ? `<svg x="150" y="200" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="#0f1c3d"/><circle cx="200" cy="80" r="42" fill="#fff6d8"/><circle cx="218" cy="70" r="38" fill="#0f1c3d"/>${[[40, 50], [90, 130], [250, 200], [60, 230], [150, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}</svg>`
    : nightOutsideGlass(3, 150, 200, 300, 300, t);
  b += windowBox(150, 200, 300, 300, '#000', night ? '#232a44' : '#6b4434', { inner, curtain: night ? '#2d3554' : '#a65f5f' });
  if (night) b += `<path d="M150,200 L450,200 L980,1080 L420,1080Z" fill="#b9cdf5" opacity="0.08"/>`;
  // karyola
  b += `<path d="M1000,700 L1000,470 Q1000,420 1050,420 L1550,420 Q1600,420 1600,470 L1600,700Z" fill="${night ? '#3a2c30' : '#8a5a3c'}"/>`;
  b += `<path d="M1040,700 L1040,490 Q1040,460 1070,460 L1530,460 Q1560,460 1560,490 L1560,700Z" fill="${night ? '#4a3a3e' : '#a06c48'}"/>`;
  b += `<ellipse cx="1300" cy="610" rx="190" ry="55" fill="${night ? '#c9cbe0' : '#fdf7ee'}"/>`;
  // komodin + lamba
  b += `<rect x="1640" y="600" width="170" height="200" rx="10" fill="${night ? '#2c2230' : '#7a4e35'}"/><rect x="1660" y="680" width="130" height="8" fill="${night ? '#1d1620' : '#5a3826'}"/>`;
  b += `<rect x="1718" y="520" width="14" height="80" fill="#6b5a4a"/><path d="M1670,520 L1780,520 L1755,450 L1695,450Z" fill="${night ? '#5a5060' : '#f4d6a0'}"/>`;
  if (!night) b += lightPool(1725, 500, 420, 360, '#ffd68a', 0.45, 'bl' + key);
  return b;
}
function bedFront(night) {
  let b = `<path d="M970,760 Q1300,700 1630,760 L1640,900 L960,900Z" fill="${night ? '#3c4670' : '#e7a3a8'}"/>`;
  b += `<path d="M990,800 Q1300,750 1610,800" fill="none" stroke="${night ? '#4c5784' : '#f3c1c4'}" stroke-width="10"/>`;
  b += `<path d="M1000,860 Q1300,820 1600,860" fill="none" stroke="${night ? '#4c5784' : '#f3c1c4'}" stroke-width="6" stroke-dasharray="14 12"/>`;
  b += `<rect x="960" y="890" width="680" height="40" rx="10" fill="${night ? '#2c2028' : '#6b4434'}"/><rect x="975" y="930" width="30" height="60" fill="${night ? '#2c2028' : '#6b4434'}"/><rect x="1595" y="930" width="30" height="60" fill="${night ? '#2c2028' : '#6b4434'}"/>`;
  return b;
}

// ---------------- SAHNE 3: Doğum, "Adı Yusuf olsun" ----------------
function s03(t, v = {}) {
  L.resetDefs();
  let b = bedroom(false, t, 3);
  b += CAST.annecim({ x: 1300, y: 930, s: 1.45, shadow: false, tilt: -5, arms: { l: [-30, -128], r: [34, -130] }, head: { eyes: 'happy', brows: 'worried', mouth: 'smile' },
    held: () => baby({ x: 2, y: -150, s: 1.0, rot: -8 }) });
  b += bedFront(false);
  b += CAST.babacim({ x: 830, y: 960, s: 1.5, tilt: 6, arms: { l: [-24, -150], r: [26, -150] }, head: { eyes: 'teary', brows: 'worried', mouth: 'smile' } });
  b += CAST.abla4({ x: 560, y: 975, s: 1.3, tilt: 8, arms: { l: [-36, -70], r: [30, -60] }, head: { eyes: 'wide', brows: 'raised', mouth: 'o' } });
  b += teddy(520, 920, 1.0);
  // sıcak parıltılar
  const r = rng(9);
  for (let i = 0; i < 18; i++) { const x = 1100 + r() * 400, y = 380 + r() * 260 - (t * 20 % 40); b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + r() * 4)}" fill="#fff3c4" opacity="${n(0.4 + r() * 0.5)}"/>`; }
  b += vignette(0.4, '#2a140a');
  return frame(b, subtitle('BABACIM', 'Adı Yusuf olsun. Yusuf Peygamber gibi…', '#9fe0c0'));
}

// ---------------- gündüz salon (sahne 4 ve 5) ----------------
function livingRoom(t, key) {
  let b = roomBG({ key, wall: '#fbefd9', wall2: '#efd9b8', wains: '#c99b6b', floor: '#a8754e', floorLine: '#8f6240', pat: '#c99b6b', patOp: 0.18 });
  // pencere + güneş
  const sky = `<svg x="420" y="170" width="380" height="300" viewBox="0 0 380 300"><rect width="380" height="300" fill="${linGrad('dsky' + key, [[0, '#8fd0ff'], [1, '#d9f0ff']])}"/><circle cx="300" cy="70" r="40" fill="#fff6c2"/><ellipse cx="90" cy="90" rx="70" ry="22" fill="#fff"/><path d="M0,240 Q90,200 190,235 T380,225 L380,300 L0,300Z" fill="#8cc785"/></svg>`;
  b += windowBox(420, 170, 380, 300, '#000', '#f6f1e6', { inner: sky, curtain: '#d98b6a' });
  // hat panosu
  b += calligFrame(1020, 200, 260, 150);
  // sedir
  b += `<rect x="260" y="610" width="860" height="70" rx="20" fill="#9c3b3b"/><rect x="250" y="670" width="880" height="110" rx="14" fill="#b84a4a"/>`;
  for (let i = 0; i < 5; i++) b += `<rect x="${290 + i * 165}" y="560" width="140" height="110" rx="24" fill="${['#e3a33c', '#3c7a8f', '#e3a33c', '#3c7a8f', '#e3a33c'][i]}"/><path d="M${300 + i * 165},615 l60,-35 60,35 -60,35Z" fill="#fff" opacity="0.25"/>`;
  // halı
  b += `<path d="M180,860 L1740,860 L1860,1080 L60,1080Z" fill="#a32e3a"/><path d="M230,880 L1690,880 L1790,1060 L130,1060Z" fill="none" stroke="#e7b552" stroke-width="10"/>`;
  b += `<path d="M960,900 l120,70 -120,70 -120,-70Z" fill="#e7b552" opacity="0.8"/><path d="M960,930 l70,40 -70,40 -70,-40Z" fill="#1f3a5f"/>`;
  // kapı
  b += `<rect x="1490" y="240" width="300" height="545" fill="#5a3a2a"/>`;
  b += `<svg x="1510" y="258" width="260" height="527" viewBox="0 0 260 527"><rect width="260" height="527" fill="${linGrad('out' + key, [[0, '#bfe6ff'], [1, '#f2fbff']])}"/><circle cx="60" cy="380" r="70" fill="#7cbf6e"/><circle cx="220" cy="400" r="60" fill="#6aae5d"/><rect y="440" width="260" height="87" fill="#d8cdb8"/></svg>`;
  b += `<path d="M1510,258 L1440,290 L1440,800 L1510,785Z" fill="#7a5038"/><circle cx="1456" cy="540" r="8" fill="#d8b25a"/>`;
  b += `<path d="M1510,785 L1770,785 L1880,1000 L1420,1000Z" fill="#fff6d0" opacity="0.18"/>`;
  return b;
}

// ---------------- SAHNE 4: Hoca kapıda ----------------
function s04(t, v = {}) {
  L.resetDefs();
  let b = livingRoom(t, 4);
  b += CAST.annecim({ x: 560, y: 900, s: 1.35, arms: { l: [-30, -128], r: [34, -130] }, head: { eyes: 'open', mouth: 'smile' },
    held: () => baby({ x: 2, y: -140, s: 0.95, rot: -8 }) });
  b += CAST.abla4({ x: 330, y: 915, s: 1.25, arms: { l: [-36, -45], r: [34, -45] }, head: { eyes: 'open', brows: 'raised', mouth: 'smile' } });
  b += CAST.hoca({ x: 1640, y: 930, s: 1.45, arms: { l: [-58, -80], r: [18, -140] }, head: { eyes: 'happy', mouth: 'smile' }, front: () => `<circle cx="18" cy="-140" r="13" fill="#ffe0cc"/>` });
  b += CAST.babacim({ x: 1180, y: 935, s: 1.5, tilt: 10, arms: { l: [8, -150], r: [52, -75] }, head: { eyes: 'happy', mouth: 'bigsmile' } });
  b += lightPool(800, 450, 600, 500, '#fff3c4', 0.25, 'sun4');
  return frame(b, subtitle('HOCA', 'Hayırlı olsun evladım. Getir bakalım şu yavruyu.', '#ffe08a'));
}

// ---------------- SAHNE 5: Ezan ----------------
function s05(t, v = {}) {
  L.resetDefs();
  let b = livingRoom(t, 5);
  // pencereden ışık huzmeleri
  b += `<g opacity="${n(0.5 + 0.1 * Math.sin(t * 2))}"><path d="M430,180 L800,180 L1260,1080 L620,1080Z" fill="${linGrad('beam', [[0, '#fff3b0', 0.55], [1, '#fff3b0', 0]])}"/></g>`;
  b += CAST.babacim({ x: 470, y: 930, s: 1.4, arms: { l: [-30, -140], r: [30, -140] }, head: { eyes: 'closed', mouth: 'smile' } });
  b += CAST.annecim({ x: 1380, y: 930, s: 1.4, arms: { l: [-14, -150], r: [14, -150] }, head: { eyes: 'happy', mouth: 'smile' } });
  b += CAST.abla4({ x: 1590, y: 945, s: 1.2, tilt: -6, arms: { l: [-22, -75], r: [22, -75] }, head: { eyes: 'wide', mouth: 'o' } });
  b += lightPool(960, 520, 360, 360, '#fff3c4', 0.55, 'halo5');
  b += CAST.hoca({ x: 940, y: 950, s: 1.65, tilt: 12, arms: { l: [40, -150], r: [110, -190] }, head: { eyes: 'closed', mouth: 'open' },
    front: () => baby({ x: 112, y: -208, s: 0.85, rot: -28 }) + `<circle cx="40" cy="-150" r="13" fill="#ffe0cc"/><circle cx="128" cy="-178" r="13" fill="#ffe0cc"/>` });
  // ezanın yumuşak ses dalgaları
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.8 + i / 3) % 1);
    b += `<path d="M${n(1090 + k * 60)},${n(470 - k * 50)} q${n(18 + k * 20)},${n(20 + k * 25)} 0,${n(45 + k * 50)}" fill="none" stroke="#e7b552" stroke-width="5" stroke-linecap="round" opacity="${n(0.9 * (1 - k))}"/>`;
  }
  const r = rng(21);
  for (let i = 0; i < 26; i++) { const x = 600 + r() * 700, y = 200 + r() * 600 - (t * 30 + r() * 100) % 120; b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + r() * 4)}" fill="#fff8d6" opacity="${n(0.4 + r() * 0.5)}"/>`; }
  return frame(b, subtitle('ANLATICI', 'Sağ kulağına ezanı, sol kulağına kameti okudu.', '#9fd0ff'));
}

// ---------------- SAHNE 6: Kehanet (yakın çekim) ----------------
function s06(t, v = {}) {
  L.resetDefs();
  let b = `<rect width="${W}" height="${H}" fill="${linGrad('dark6', [[0, '#1d1630'], [1, '#0d0a18']])}"/>`;
  b += lightPool(960, 420, 700, 560, '#e7c27a', 0.28, 'spot6');
  // âlim (altın) / zâlim (kızıl) ikiliği
  b += `<rect width="${W}" height="${H}" fill="${linGrad('dual', [[0, '#ffcf6b', 0.22], [0.5, '#000000', 0], [1, '#9b1d3a', 0.3]], 1, 0)}"/>`;
  b += CAST.hoca({ x: 960, y: 1200, s: 2.9, shadow: false, tilt: 4, arms: { l: [-34, -128], r: [36, -132] }, head: { eyes: 'half', brows: 'serious', mouth: 'flat' },
    front: () => `<circle cx="0" cy="-138" r="70" fill="${radGrad('bglow', [[0, '#fff3c4', 0.8], [1, '#fff3c4', 0]])}"/>` + baby({ x: 10, y: -128, s: 1.15, rot: -6, eyes: 'open', mouth: 'smile' }) + `<circle cx="-50" cy="-112" r="13" fill="#ffe0cc"/><circle cx="60" cy="-108" r="13" fill="#ffe0cc"/>` });
  b += `<rect width="${W}" height="${H}" fill="${linGrad('dual2', [[0, '#ffcf6b', 0.12], [0.45, '#000000', 0], [1, '#9b1d3a', 0.22]], 1, 0)}"/>`;
  b += vignette(0.85);
  return frame(b, subtitle('HOCA', 'Bu çocuk… ya çok âlim olacak… ya da çok zâlim.', '#ffe08a'));
}

// ---------------- SAHNE 7: Hoca giderken fısıldar ----------------
function s07(t, v = {}) {
  L.resetDefs();
  let b = `<rect width="${W}" height="${H}" fill="${linGrad('sky7', [[0, '#a9d8f5'], [1, '#e8f5fb']])}"/>`;
  b += `<circle cx="1650" cy="160" r="70" fill="#fff4c2" opacity="0.9"/>`;
  for (const [x, y, s] of [[300, 140, 1], [900, 90, 1.3], [1350, 200, 0.9]]) b += `<g transform="translate(${x},${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="0" rx="90" ry="28"/><ellipse cx="40" cy="-18" rx="50" ry="30"/><ellipse cx="-40" cy="-10" rx="40" ry="22"/></g>`;
  // uzak cami
  b += `<g fill="#b9c9d6"><rect x="1430" y="560" width="270" height="180"/><path d="M1460,560 Q1565,430 1670,560Z"/><rect x="1720" y="320" width="26" height="420"/><path d="M1716,320 L1733,240 L1750,320Z"/></g>`;
  // ev cephesi (yakın)
  b += `<rect x="0" y="230" width="900" height="560" fill="#e9d6b8"/><path d="M-40,240 L450,40 L940,240Z" fill="#b5524a"/>`;
  b += windowBox(110, 330, 200, 180, '#9fd3f0', '#f6f1e6', { curtain: '#d98b6a' });
  b += `<rect x="520" y="420" width="220" height="370" fill="#5a3a2a"/><rect x="535" y="435" width="190" height="355" fill="#2e1f18"/>`;
  b += `<path d="M535,435 L470,460 L470,800 L535,790Z" fill="#7a5038"/>`;
  b += `<rect x="500" y="785" width="260" height="20" fill="#c9b79c"/>`;
  // saksılar
  b += `<path d="M380,730 L460,730 L450,790 L390,790Z" fill="#c26a3a"/><circle cx="400" cy="715" r="28" fill="#5fae5a"/><circle cx="440" cy="710" r="30" fill="#6fbf66"/><circle cx="420" cy="690" r="10" fill="#ff7f9f"/>`;
  // sokak ve su birikintileri
  b += `<rect y="790" width="${W}" height="${H - 790}" fill="#cbbfa8"/><rect y="790" width="${W}" height="20" fill="#b3a68d"/>`;
  b += `<ellipse cx="1000" cy="960" rx="260" ry="40" fill="#a8d6f0" opacity="0.7"/><ellipse cx="1500" cy="880" rx="140" ry="22" fill="#a8d6f0" opacity="0.6"/>`;
  b += `<ellipse cx="960" cy="955" rx="70" ry="8" fill="#fff" opacity="0.5"/>`;
  b += CAST.hoca({ x: 1180, y: 940, s: 1.55, tilt: -8, arms: { l: [-58, -70], r: [24, -205] }, head: { eyes: 'half', brows: 'worried', mouth: 'flat' }, front: () => `<circle cx="14" cy="-196" r="14" fill="#ffe0cc"/>` });
  // birikintideki yansıma
  b += `<g opacity="0.25" transform="translate(0,1900) scale(1,-1)">${CAST.hoca({ x: 1180, y: 940, s: 1.55, shadow: false, tilt: -8, arms: { l: [-58, -70], r: [24, -205] }, head: { eyes: 'half', brows: 'worried', mouth: 'flat' } })}</g>`;
  b += `<rect y="1030" width="${W}" height="50" fill="#cbbfa8"/>`;
  b += vignette(0.3);
  return frame(b, subtitle('HOCA (fısıltıyla)', 'Hocam haklıymış… Demek vakti geldi.', '#ffe08a'));
}

// ---------------- SAHNE 8: Babacım gece duada ----------------
function s08(t, v = {}) {
  L.resetDefs();
  let b = bedroom(true, t, 8);
  // uyuyan Annecim (yatakta, başı yastıkta)
  b += `<g transform="translate(1250,640) rotate(-72)">${L.head({ rx: 66, ry: 62, skin: '#f3d2bf', hair: 'mother', hairColor: '#6e9a84', eyes: 'closed', eyeColor: '#5d7a3a', browColor: '#4a3328', mouth: 'smile', blushOp: 0.25 })}</g>`;
  b += bedFront(true);
  // beşik + uyuyan Yusuf (parmaklıkların arkasında)
  b += `<rect x="1650" y="740" width="250" height="180" rx="14" fill="#a8835c"/>`;
  b += baby({ x: 1785, y: 800, s: 0.9, rot: 0, blanket: '#b9cdf5' });
  b += `<rect x="1650" y="818" width="250" height="16" rx="8" fill="#e0bf96"/>`;
  for (let x = 1672; x < 1890; x += 28) b += `<line x1="${x}" y1="834" x2="${x}" y2="915" stroke="#e0bf96" stroke-width="7"/>`;
  b += `<rect x="1650" y="905" width="250" height="16" rx="8" fill="#e0bf96"/>`;
  b += `<rect x="1650" y="915" width="16" height="70" fill="#b88d60"/><rect x="1884" y="915" width="16" height="70" fill="#b88d60"/>`;
  // seccade
  b += `<path d="M420,1040 L840,1040 L800,830 L460,830Z" fill="#8b2232"/><path d="M450,1025 L810,1025 L778,845 L482,845Z" fill="none" stroke="#e7b552" stroke-width="6"/>`;
  b += `<path d="M560,870 Q630,800 700,870 L700,920 L560,920Z" fill="#5e1622" stroke="#e7b552" stroke-width="4"/>`;
  // ay ışığı Babacım'ın üstüne
  b += lightPool(630, 650, 340, 360, '#cfe0ff', 0.25, 'moon8');
  b += CAST.babacim({ x: 630, y: 1000, s: 1.55, pose: 'kneel', top: '#e9e6dc', sleeve: '#e9e6dc', pants: '#d8d4c8', arms: { l: [-44, -128], r: [44, -128] }, head: { eyes: 'closed', brows: 'worried', mouth: 'flat' },
    topDetail: () => '' });
  b += `<rect width="${W}" height="${H}" fill="#0a1230" opacity="0.25"/>`;
  b += vignette(0.65, '#050818');
  return frame(b, subtitle('ANLATICI', '“Ya Rabbi… oğlumu zalimlerden eyleme.”', '#9fd0ff'));
}


// ---------------- SAHNE 5b: Hoca ailesine nasihat ediyor ----------------
function s05b(t, v = {}) {
  L.resetDefs();
  let b = livingRoom(t, 55);
  b += CAST.abla4({ x: 300, y: 930, s: 1.25, arms: { l: [-36, -45], r: [34, -45] }, head: { eyes: 'open', brows: 'worried', mouth: 'flat' } });
  b += CAST.annecim({ x: 560, y: 920, s: 1.4, arms: { l: [-30, -128], r: [34, -130] }, head: { eyes: v.calm ? 'open' : 'teary', brows: 'worried', mouth: v.calm ? 'smile' : 'frown' },
    held: () => baby({ x: 2, y: -140, s: 0.95, rot: -8 }) });
  b += CAST.babacim({ x: 880, y: 935, s: 1.5, tilt: 4, arms: { l: [-40, -70], r: [50, -75] }, head: { eyes: 'open', brows: 'worried', mouth: 'flat' } });
  b += CAST.hoca({ x: 1300, y: 935, s: 1.55, tilt: -4, arms: { l: [-40, -150], r: [58, -80] }, head: { eyes: v.calm ? 'open' : 'half', brows: v.calm ? 'neutral' : 'serious', mouth: 'smile' },
    front: () => `<circle cx="-40" cy="-150" r="13" fill="#ffe0cc"/>` });
  b += vignette(0.25, '#2a140a');
  return frame(b, '');
}

// ---------------- KAPANIŞ ----------------
function sEnd(t, v = {}) {
  L.resetDefs();
  let b = `<rect width="${W}" height="${H}" fill="${linGrad('endbg', [[0, '#1a1430'], [1, '#07060f']])}"/>`;
  b += lightPool(960, 430, 700, 380, '#ffcf6b', 0.18 + 0.05 * Math.sin(t * 2), 'end');
  const r = rng(77);
  for (let i = 0; i < 60; i++) { const x = r() * W, y = (r() * H - t * (10 + r() * 30) + H) % H; b += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1 + r() * 3)}" fill="#fff3c4" opacity="${n(0.2 + r() * 0.6)}"/>`; }
  b += `<g font-family="DejaVu Sans, sans-serif" text-anchor="middle">
    <text x="960" y="380" font-size="104" font-weight="bold" fill="#fff4d6" letter-spacing="4">İYİLİK SEVEN ÇOCUKLAR</text>
    <text x="960" y="470" font-size="58" fill="#ffcf6b" font-style="italic">Gizemli Yetenekler</text>
    <rect x="760" y="510" width="400" height="5" rx="2.5" fill="#ffcf6b" opacity="0.7"/>
    <text x="960" y="640" font-size="44" fill="#d6cfe8">Sonraki bölüm: <tspan font-weight="bold" fill="#fff">2. Bölüm — Ablacım</tspan></text>
    <text x="960" y="760" font-size="38" fill="#9fb6e0">Abone olmayı ve beğenmeyi unutmayın</text></g>`;
  return frame(b, '');
}

exports.scenes = { 'sahne01-yagmurlu-gece': s01, 'sahne02-bekleyis': s02, 'sahne03-adi-yusuf': s03, 'sahne04-hoca-kapida': s04, 'sahne05-ezan': s05, 'sahne06-kehanet': s06, 'sahne07-hocanin-fisiltisi': s07, 'sahne08-gece-duasi': s08 };
exports.extra = { s05b, sEnd };
