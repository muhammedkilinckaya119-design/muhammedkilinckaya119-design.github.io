// İyilik Seven Çocuklar — ortak çizim kütüphanesi (chibi tarzı, SVG)
// Her şey 1920x1080 sahne koordinatlarında çizilir. Karakterler yerel
// koordinatta ayakları (0,0) noktasında olacak şekilde tanımlanır.

const W = 1920, H = 1080;
const LINE = '#2a1d2e';
let CUR_SKIN = '#ffe0cc';
// Animasyon durumu: video motoru her karede doldurur. Boşsa statik çizim yapılır.
const ANIM = { t: null, speaker: null, cam: null, noSub: false };

// ---------- yardımcılar ----------
let DEFS = new Map();
function resetDefs() { DEFS = new Map(); }
function def(id, svg) { if (!DEFS.has(id)) DEFS.set(id, svg); return `url(#${id})`; }
function defsSvg() { return `<defs>${[...DEFS.values()].join('')}</defs>`; }

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const n = (v) => Math.round(v * 10) / 10;

function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
function rgbToHex(r) { return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(A.map((v, i) => v + (B[i] - v) * t)); }

function linGrad(id, stops, x2 = 0, y2 = 1) {
  return def(id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`);
}
function radGrad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return def(id, `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`);
}
function blurFilter(id, sd) { return def(id, `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`).replace('url(', 'url('); }

// ---------- yüz parçaları ----------
function irisFill(color) {
  const id = 'iris' + color.replace('#', '');
  return linGrad(id, [[0, mix(color, '#000000', 0.65)], [0.55, color], [1, mix(color, '#ffffff', 0.55)]]);
}

function eye(cx, cy, rx, ry, color, kind, side) {
  const lw = rx * 0.26;
  if (kind === 'closed') // huzurlu kapalı göz
    return `<path d="M${n(cx - rx)},${n(cy)} Q${n(cx)},${n(cy + ry * 0.65)} ${n(cx + rx)},${n(cy)}" fill="none" stroke="${LINE}" stroke-width="${n(lw)}" stroke-linecap="round"/>`
      + `<path d="M${n(cx + side * rx)},${n(cy)} l${n(side * rx * 0.3)},${n(-ry * 0.15)}" stroke="${LINE}" stroke-width="${n(lw * 0.7)}" stroke-linecap="round"/>`;
  if (kind === 'happy') // ^ ^
    return `<path d="M${n(cx - rx)},${n(cy + ry * 0.25)} Q${n(cx)},${n(cy - ry * 0.75)} ${n(cx + rx)},${n(cy + ry * 0.25)}" fill="none" stroke="${LINE}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;

  let s = '';
  const ps = kind === 'wide' ? 0.3 : 0.46;
  s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${irisFill(color)}" stroke="${LINE}" stroke-width="${n(rx * 0.12)}"/>`;
  s += `<ellipse cx="${n(cx)}" cy="${n(cy + ry * 0.12)}" rx="${n(rx * ps)}" ry="${n(ry * ps * 1.05)}" fill="#160d1c"/>`;
  s += `<circle cx="${n(cx - rx * 0.33)}" cy="${n(cy - ry * 0.36)}" r="${n(rx * 0.36)}" fill="#fff"/>`;
  s += `<circle cx="${n(cx + rx * 0.36)}" cy="${n(cy + ry * 0.42)}" r="${n(rx * 0.15)}" fill="#fff"/>`;
  if (kind === 'teary') {
    s += `<ellipse cx="${n(cx)}" cy="${n(cy + ry * 0.72)}" rx="${n(rx * 0.85)}" ry="${n(ry * 0.22)}" fill="#bfe6ff" opacity="0.75"/>`;
    s += `<circle cx="${n(cx + rx * 0.05)}" cy="${n(cy - ry * 0.05)}" r="${n(rx * 0.12)}" fill="#fff"/>`;
    const tx = cx + side * rx * 0.75, ty = cy + ry * 1.05;
    s += `<path d="M${n(tx)},${n(ty)} q${n(-rx * 0.22)},${n(ry * 0.35)} 0,${n(ry * 0.45)} q${n(rx * 0.22)},${n(-ry * 0.1)} 0,${n(-ry * 0.45)}Z" fill="#9fd8ff" stroke="#6fb6e8" stroke-width="1.5"/>`;
  }
  if (kind === 'sleepy') { // uykulu, ağır göz kapağı
    s += `<path d="M${n(cx - rx * 1.25)},${n(cy - ry * 1.3)} L${n(cx + rx * 1.25)},${n(cy - ry * 1.3)} L${n(cx + rx * 1.25)},${n(cy + ry * 0.05)} Q${n(cx)},${n(cy + ry * 0.35)} ${n(cx - rx * 1.25)},${n(cy + ry * 0.05)} Z" fill="${CUR_SKIN}"/>`;
    s += `<path d="M${n(cx - rx * 1.1)},${n(cy + ry * 0.02)} Q${n(cx)},${n(cy + ry * 0.32)} ${n(cx + rx * 1.1)},${n(cy + ry * 0.02)}" fill="none" stroke="${LINE}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  } else if (kind === 'half') { // ciddi, yarı kapalı göz kapağı
    s += `<path d="M${n(cx - rx * 1.25)},${n(cy - ry * 1.3)} L${n(cx + rx * 1.25)},${n(cy - ry * 1.3)} L${n(cx + rx * 1.25)},${n(cy - ry * 0.1)} Q${n(cx)},${n(cy - ry * 0.32)} ${n(cx - rx * 1.25)},${n(cy - ry * 0.1)} Z" fill="${CUR_SKIN}"/>`;
    s += `<path d="M${n(cx - rx * 1.12)},${n(cy - ry * 0.12)} Q${n(cx)},${n(cy - ry * 0.36)} ${n(cx + rx * 1.12)},${n(cy - ry * 0.12)}" fill="none" stroke="${LINE}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  } else {
    s += `<path d="M${n(cx - rx * 1.12)},${n(cy - ry * 0.5)} Q${n(cx)},${n(cy - ry * 1.32)} ${n(cx + rx * 1.12)},${n(cy - ry * 0.5)}" fill="none" stroke="${LINE}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
    s += `<path d="M${n(cx + side * rx * 1.05)},${n(cy - ry * 0.55)} l${n(side * rx * 0.38)},${n(-ry * 0.3)}" stroke="${LINE}" stroke-width="${n(lw * 0.75)}" stroke-linecap="round"/>`;
  }
  return s;
}

function brow(cx, cy, w, kind, side, color, thick) {
  // side: -1 sol kaş, +1 sağ kaş. "iç" uç yüzün ortasına bakan uçtur.
  const inX = cx - side * w / 2, outX = cx + side * w / 2;
  let inY = cy, outY = cy, midY = cy - w * 0.12;
  if (kind === 'worried') { inY = cy - w * 0.32; outY = cy + w * 0.05; midY = cy - w * 0.12; }
  if (kind === 'serious') { inY = cy + w * 0.2; outY = cy - w * 0.12; midY = cy - w * 0.02; }
  if (kind === 'raised') { inY = cy - w * 0.2; outY = cy - w * 0.15; midY = cy - w * 0.35; }
  return `<path d="M${n(inX)},${n(inY)} Q${n(cx)},${n(midY)} ${n(outX)},${n(outY)}" fill="none" stroke="${color}" stroke-width="${n(thick)}" stroke-linecap="round"/>`;
}

function mouth(kind, x, y, s) {
  switch (kind) {
    case 'smile': return `<path d="M${n(x - s)},${n(y)} Q${n(x)},${n(y + s * 0.9)} ${n(x + s)},${n(y)}" fill="none" stroke="${LINE}" stroke-width="${n(s * 0.28)}" stroke-linecap="round"/>`;
    case 'bigsmile': return `<path d="M${n(x - s)},${n(y)} Q${n(x)},${n(y + s * 1.6)} ${n(x + s)},${n(y)} Z" fill="#b8324a" stroke="${LINE}" stroke-width="${n(s * 0.2)}" stroke-linejoin="round"/><path d="M${n(x - s * 0.45)},${n(y + s * 0.62)} Q${n(x)},${n(y + s * 1.05)} ${n(x + s * 0.45)},${n(y + s * 0.62)} Q${n(x)},${n(y + s * 0.45)} ${n(x - s * 0.45)},${n(y + s * 0.62)}Z" fill="#ff8fa3"/>`;
    case 'open': return `<ellipse cx="${n(x)}" cy="${n(y + s * 0.3)}" rx="${n(s * 0.5)}" ry="${n(s * 0.45)}" fill="#a52c44" stroke="${LINE}" stroke-width="${n(s * 0.18)}"/>`;
    case 'flat': return `<path d="M${n(x - s * 0.55)},${n(y + s * 0.2)} L${n(x + s * 0.55)},${n(y + s * 0.2)}" stroke="${LINE}" stroke-width="${n(s * 0.26)}" stroke-linecap="round"/>`;
    case 'frown': return `<path d="M${n(x - s * 0.7)},${n(y + s * 0.45)} Q${n(x)},${n(y - s * 0.15)} ${n(x + s * 0.7)},${n(y + s * 0.45)}" fill="none" stroke="${LINE}" stroke-width="${n(s * 0.26)}" stroke-linecap="round"/>`;
    case 'o': return `<ellipse cx="${n(x)}" cy="${n(y + s * 0.3)}" rx="${n(s * 0.3)}" ry="${n(s * 0.4)}" fill="#8a2a3a"/>`;
    case 'wobble': return `<path d="M${n(x - s * 0.8)},${n(y + s * 0.2)} q${n(s * 0.27)},${n(-s * 0.3)} ${n(s * 0.53)},0 q${n(s * 0.27)},${n(s * 0.3)} ${n(s * 0.53)},0 q${n(s * 0.27)},${n(-s * 0.3)} ${n(s * 0.53)},0" fill="none" stroke="${LINE}" stroke-width="${n(s * 0.24)}" stroke-linecap="round"/>`;
    case 'cry': return `<path d="M${n(x - s * 0.8)},${n(y)} Q${n(x)},${n(y + s * 1.7)} ${n(x + s * 0.8)},${n(y)} Q${n(x)},${n(y + s * 0.3)} ${n(x - s * 0.8)},${n(y)}Z" fill="#a52c44" stroke="${LINE}" stroke-width="${n(s * 0.18)}"/>`;
    default: return '';
  }
}

// ---------- saç / başlık stilleri (baş merkezi = 0,0) ----------
const HAIR = {
  father: {
    back: () => '',
    front: (rx, ry, c) =>
      `<path d="M${-rx * 1.03},${ry * 0.05} C${-rx * 1.08},${-ry * 1.42} ${rx * 1.08},${-ry * 1.42} ${rx * 1.03},${ry * 0.05} L${rx * 0.93},${-ry * 0.28} L${rx * 0.7},${-ry * 0.5} L${rx * 0.5},${-ry * 0.34} L${rx * 0.25},${-ry * 0.58} L${rx * 0.0},${-ry * 0.4} L${-rx * 0.28},${-ry * 0.62} L${-rx * 0.52},${-ry * 0.44} L${-rx * 0.78},${-ry * 0.56} L${-rx * 0.93},${-ry * 0.25} Z" fill="${c}"/>`
      + `<path d="M${-rx * 0.4},${-ry * 0.95} Q${-rx * 0.1},${-ry * 1.08} ${rx * 0.2},${-ry * 1.0}" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="${rx * 0.09}" stroke-linecap="round"/>`
      // kısa, düzgün sakal
      + `<path d="M${-rx * 0.99},${ry * 0.02} Q${-rx * 0.94},${ry * 0.78} 0,${ry * 1.04} Q${rx * 0.94},${ry * 0.78} ${rx * 0.99},${ry * 0.02} L${rx * 0.9},${ry * 0.12} Q${rx * 0.76},${ry * 0.74} 0,${ry * 0.84} Q${-rx * 0.76},${ry * 0.74} ${-rx * 0.9},${ry * 0.12} Z" fill="${c}"/>`
      + `<path d="M${-rx * 0.2},${ry * 0.44} Q0,${ry * 0.36} ${rx * 0.2},${ry * 0.44}" fill="none" stroke="${c}" stroke-width="${ry * 0.06}" stroke-linecap="round"/>`,
  },
  hoca: {
    back: () => '',
    front: (rx, ry) =>
      // beyaz şakaklar
      `<path d="M${-rx * 1.02},${ry * 0.1} Q${-rx * 1.1},${-ry * 0.5} ${-rx * 0.82},${-ry * 0.72} L${-rx * 0.84},${-ry * 0.2} Z" fill="#e9e6df"/>`
      + `<path d="M${rx * 1.02},${ry * 0.1} Q${rx * 1.1},${-ry * 0.5} ${rx * 0.82},${-ry * 0.72} L${rx * 0.84},${-ry * 0.2} Z" fill="#e9e6df"/>`
      // takke
      + `<path d="M${-rx * 0.9},${-ry * 0.5} Q0,${-ry * 1.55} ${rx * 0.9},${-ry * 0.5} Q0,${-ry * 0.68} ${-rx * 0.9},${-ry * 0.5} Z" fill="#ffffff" stroke="#d8d2c4" stroke-width="3"/>`
      + `<path d="M${-rx * 0.6},${-ry * 0.75} Q0,${-ry * 0.9} ${rx * 0.6},${-ry * 0.75}" fill="none" stroke="#d8d2c4" stroke-width="2.5" stroke-dasharray="6 5"/>`
      // uzun beyaz sakal
      + `<path d="M${-rx * 0.97},${-ry * 0.05} Q${-rx * 1.05},${ry * 1.25} 0,${ry * 2.0} Q${rx * 1.05},${ry * 1.25} ${rx * 0.97},${-ry * 0.05} L${rx * 0.8},${ry * 0.1} Q${rx * 0.62},${ry * 0.62} 0,${ry * 0.66} Q${-rx * 0.62},${ry * 0.62} ${-rx * 0.8},${ry * 0.1} Z" fill="#f6f3ec" stroke="#d8d2c4" stroke-width="3"/>`
      + `<path d="M${-rx * 0.3},${ry * 1.0} q${rx * 0.05},${ry * 0.4} ${rx * 0.15},${ry * 0.6} M${rx * 0.25},${ry * 1.05} q${-rx * 0.03},${ry * 0.35} ${-rx * 0.12},${ry * 0.55}" fill="none" stroke="#d8d2c4" stroke-width="3" stroke-linecap="round"/>`
      // bıyık
      + `<path d="M0,${ry * 0.38} Q${-rx * 0.3},${ry * 0.33} ${-rx * 0.42},${ry * 0.55} Q${-rx * 0.2},${ry * 0.5} 0,${ry * 0.5} Q${rx * 0.2},${ry * 0.5} ${rx * 0.42},${ry * 0.55} Q${rx * 0.3},${ry * 0.33} 0,${ry * 0.38}Z" fill="#f6f3ec" stroke="#d8d2c4" stroke-width="2.5"/>`,
  },
  mother: {
    // başörtüsü: arka kısım omuzlara dökülür
    back: (rx, ry, c) =>
      `<path d="M${-rx * 1.2},${-ry * 0.1} C${-rx * 1.3},${-ry * 1.5} ${rx * 1.3},${-ry * 1.5} ${rx * 1.2},${-ry * 0.1} C${rx * 1.25},${ry * 0.9} ${rx * 1.55},${ry * 1.6} ${rx * 1.45},${ry * 2.05} L${-rx * 1.45},${ry * 2.05} C${-rx * 1.55},${ry * 1.6} ${-rx * 1.25},${ry * 0.9} ${-rx * 1.2},${-ry * 0.1} Z" fill="${mix(c, '#000000', 0.12)}"/>`,
    front: (rx, ry, c) =>
      `<path fill-rule="evenodd" d="M${-rx * 1.18},${ry * 0.05} C${-rx * 1.26},${-ry * 1.45} ${rx * 1.26},${-ry * 1.45} ${rx * 1.18},${ry * 0.05} C${rx * 1.15},${ry * 1.05} ${rx * 0.6},${ry * 1.45} 0,${ry * 1.45} C${-rx * 0.6},${ry * 1.45} ${-rx * 1.15},${ry * 1.05} ${-rx * 1.18},${ry * 0.05} Z M${-rx * 0.88},${ry * 0.15} C${-rx * 0.9},${-ry * 0.62} ${rx * 0.9},${-ry * 0.62} ${rx * 0.88},${ry * 0.15} C${rx * 0.84},${ry * 0.78} ${rx * 0.4},${ry * 0.98} 0,${ry * 0.98} C${-rx * 0.4},${ry * 0.98} ${-rx * 0.84},${ry * 0.78} ${-rx * 0.88},${ry * 0.15} Z" fill="${c}"/>`
      + `<path d="M${-rx * 0.5},${-ry * 0.98} Q0,${-ry * 1.15} ${rx * 0.5},${-ry * 0.98}" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="${rx * 0.08}" stroke-linecap="round"/>`
      + `<path d="M${-rx * 1.05},${ry * 0.6} Q${-rx * 0.8},${ry * 1.2} ${-rx * 0.2},${ry * 1.35}" fill="none" stroke="${mix(c, '#000000', 0.18)}" stroke-width="3" stroke-linecap="round"/>`,
  },
  girl: {
    back: (rx, ry, c) =>
      `<path d="M${-rx * 1.05},${ry * 0.3} C${-rx * 1.15},${-ry * 1.42} ${rx * 1.15},${-ry * 1.42} ${rx * 1.05},${ry * 0.3} Z" fill="${c}"/>`
      + [-1, 1].map(sd => `<path d="M${sd * rx * 0.95},${-ry * 0.25} C${sd * rx * 1.6},${-ry * 0.2} ${sd * rx * 1.55},${ry * 0.6} ${sd * rx * 1.25},${ry * 0.95} C${sd * rx * 1.2},${ry * 0.5} ${sd * rx * 1.05},${ry * 0.2} ${sd * rx * 0.95},${ry * 0.1} Z" fill="${c}"/>`
        + `<circle cx="${sd * rx * 1.02}" cy="${-ry * 0.18}" r="${rx * 0.16}" fill="#ff6f91"/><circle cx="${sd * rx * 1.02}" cy="${-ry * 0.18}" r="${rx * 0.07}" fill="#ffd1dc"/>`).join(''),
    front: (rx, ry, c) =>
      `<path d="M${-rx * 1.02},${ry * 0.25} C${-rx * 1.1},${-ry * 1.42} ${rx * 1.1},${-ry * 1.42} ${rx * 1.02},${ry * 0.25} L${rx * 0.9},${-ry * 0.05} L${rx * 0.78},${-ry * 0.42} L${rx * 0.55},${-ry * 0.3} L${rx * 0.4},${-ry * 0.52} L${rx * 0.15},${-ry * 0.3} L${-rx * 0.05},${-ry * 0.55} L${-rx * 0.28},${-ry * 0.3} L${-rx * 0.45},${-ry * 0.5} L${-rx * 0.68},${-ry * 0.3} L${-rx * 0.82},${-ry * 0.42} L${-rx * 0.92},${-ry * 0.05} Z" fill="${c}"/>`
      + `<path d="M${-rx * 0.45},${-ry * 0.88} Q${-rx * 0.1},${-ry * 1.02} ${rx * 0.2},${-ry * 0.95}" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="${rx * 0.08}" stroke-linecap="round"/>`,
  },
  none: { back: () => '', front: () => '' },
};

// ---------- baş ----------
function head(o) {
  const { rx, ry } = o;
  const skin = o.skin || '#ffe0cc';
  const ey = ry * (o.eyeYf ?? 0.15), ex = rx * (o.eyeXf ?? 0.42);
  const erx = rx * (o.eyeRf ?? 0.2), ery = ry * (o.eyeRyf ?? 0.28);
  const hair = HAIR[o.hair || 'none'];
  CUR_SKIN = skin;
  if (ANIM.t !== null) {
    const seed = o.seed || 0;
    const ph = (ANIM.t + seed * 0.37) % 3.9;
    if (ph < 0.13 && ['open', 'wide', 'teary', 'half', 'sleepy'].includes(o.eyes || 'open')) o = Object.assign({}, o, { eyes: 'closed' });
    if (o.who && ANIM.speaker === o.who) {
      const m = Math.sin(ANIM.t * 15 + seed) + 0.5 * Math.sin(ANIM.t * 23 + seed * 2);
      o = Object.assign({}, o, { mouth: m > 0.2 ? 'open' : (m > -0.6 ? 'o' : (o.mouth === 'frown' ? 'frown' : 'flat')) });
    }
  }
  let s = `<g>`;
  if (!o.noBack) s += hair.back(rx, ry, o.hairColor);
  s += `<ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${skin}"/>`;
  s += `<ellipse cx="0" cy="${n(ry * 0.55)}" rx="${n(rx * 0.75)}" ry="${n(ry * 0.35)}" fill="${skin}"/>`;
  // gözler
  s += eye(-ex, ey, erx, ery, o.eyeColor || '#6b4a2b', o.eyes || 'open', -1);
  s += eye(ex, ey, erx, ery, o.eyeColor || '#6b4a2b', o.eyes || 'open', 1);
  // kaşlar
  const by = ey - ery * (o.browYf ?? 1.55);
  const brows = (o.brows === 'none') ? '' : brow(-ex, by, erx * 2.0, o.brows || 'neutral', -1, o.browColor || o.hairColor || LINE, o.browThick || rx * 0.07)
    + brow(ex, by, erx * 2.0, o.brows || 'neutral', 1, o.browColor || o.hairColor || LINE, o.browThick || rx * 0.07);
  if (!o.browsOnTop) s += brows;
  // yanaklar
  if (o.blush !== false) {
    s += `<ellipse cx="${n(-rx * 0.62)}" cy="${n(ey + ery * 1.35)}" rx="${n(rx * 0.17)}" ry="${n(ry * 0.08)}" fill="#ff7fa3" opacity="${o.blushOp ?? 0.4}"/>`;
    s += `<ellipse cx="${n(rx * 0.62)}" cy="${n(ey + ery * 1.35)}" rx="${n(rx * 0.17)}" ry="${n(ry * 0.08)}" fill="#ff7fa3" opacity="${o.blushOp ?? 0.4}"/>`;
  }
  if (o.wrinkles) for (const sd of [-1, 1]) s += `<path d="M${n(sd * (ex + erx * 1.35))},${n(ey - ery * 0.1)} l${n(sd * rx * 0.08)},${n(-ry * 0.05)} M${n(sd * (ex + erx * 1.35))},${n(ey + ery * 0.25)} l${n(sd * rx * 0.08)},${n(ry * 0.04)} M${n(sd * (ex - erx * 0.7))},${n(ey + ery * 1.25)} q${n(sd * erx * 0.7)},${n(ery * 0.35)} ${n(sd * erx * 1.4)},0" fill="none" stroke="#c99b86" stroke-width="2.5" stroke-linecap="round"/>`;
  s += mouth(o.mouth || 'smile', 0, ry * (o.mouthYf ?? 0.55), rx * (o.mouthSf ?? 0.11));
  s += hair.front(rx, ry, o.hairColor);
  if (o.browsOnTop) s += brows;
  s += '</g>';
  return s;
}

// ---------- vücut oranları ----------
const PROP = {
  adult: { headY: -252, rx: 66, ry: 62, shY: -172, hipY: -62, topW: 86, botW: 104, shX: 38, legW: 28, legX: 18, armW: 22 },
  child4: { headY: -150, rx: 58, ry: 54, shY: -94, hipY: -40, topW: 54, botW: 64, shX: 24, legW: 19, legX: 12, armW: 16 },
};

// Tam karakter. o.arms = {l:[x,y], r:[x,y]} el konumları (yerel koordinat)
function figure(o) {
  const P = Object.assign({}, PROP[o.prop || 'adult'], o.propOverride || {});
  const sk = o.skin || '#ffe0cc';
  const tr = `translate(${n(o.x)},${n(o.y)}) scale(${(o.flip ? -1 : 1) * (o.s || 1)},${o.s || 1})`;
  let s = `<g transform="${tr}">`;
  const kneel = o.pose === 'kneel', ky = kneel ? 26 : 0;
  // gölge
  if (o.shadow !== false) s += `<ellipse cx="0" cy="0" rx="${P.botW * 0.75}" ry="12" fill="#000" opacity="0.18"/>`;
  if (kneel) s += `<ellipse cx="0" cy="-22" rx="${P.botW * 0.78}" ry="26" fill="${o.pants || '#3b4a6b'}"/>`;
  s += `<g transform="translate(0,${ky})">`;
  // arka saç/başörtüsü
  const hb = HAIR[o.head.hair || 'none'].back(P.rx, P.ry, o.head.hairColor);
  if (hb && o.head.hair !== 'girl') s += `<g transform="translate(0,${P.headY}) rotate(${o.tilt || 0},0,${P.ry * 0.9})">${hb}</g>`;
  // bacaklar
  const robe = o.robe;
  if (kneel) {
  } else if (!robe) {
    for (const sd of [-1, 1]) {
      s += `<rect x="${sd * P.legX - P.legW / 2}" y="${P.hipY - 6}" width="${P.legW}" height="${-P.hipY}" rx="${P.legW * 0.4}" fill="${o.pants || '#3b4a6b'}"/>`;
      s += `<ellipse cx="${sd * P.legX + sd * 3}" cy="-5" rx="${P.legW * 0.78}" ry="${P.legW * 0.42}" fill="${o.shoes || '#3a2a24'}"/>`;
    }
  } else {
    for (const sd of [-1, 1]) s += `<ellipse cx="${sd * P.legX + sd * 3}" cy="-5" rx="${P.legW * 0.78}" ry="${P.legW * 0.42}" fill="${o.shoes || '#3a2a24'}"/>`;
  }
  // gövde
  const hipY = robe && !kneel ? -8 : P.hipY;
  const botW = robe ? P.botW * 1.18 : P.botW;
  const top = o.top || '#5b7bb7';
  s += `<path d="M${-P.topW / 2 + 10},${P.shY} Q${-P.topW / 2},${P.shY} ${-P.topW / 2 - 3},${P.shY + 16} L${-botW / 2},${hipY} Q0,${hipY + 10} ${botW / 2},${hipY} L${P.topW / 2 + 3},${P.shY + 16} Q${P.topW / 2},${P.shY} ${P.topW / 2 - 10},${P.shY} Z" fill="${top}"/>`;
  if (o.topDetail) s += o.topDetail(P, hipY, botW);
  // boyun
  s += `<rect x="-11" y="${P.shY - 12}" width="22" height="18" rx="6" fill="${sk}"/>`;
  // kollar
  const arms = o.arms || {};
  const armSvg = (sd) => {
    const sh = [sd * P.shX, P.shY + 14];
    const hand = arms[sd < 0 ? 'l' : 'r'] || [sd * (P.shX + 14), hipY + (robe ? -40 : 4)];
    const mx = (sh[0] + hand[0]) / 2 + sd * 12, my = (sh[1] + hand[1]) / 2;
    let a = `<path d="M${n(sh[0])},${n(sh[1])} Q${n(mx)},${n(my)} ${n(hand[0])},${n(hand[1])}" fill="none" stroke="${o.sleeve || top}" stroke-width="${P.armW}" stroke-linecap="round"/>`;
    a += `<circle cx="${n(hand[0])}" cy="${n(hand[1])}" r="${n(P.armW * 0.6)}" fill="${sk}"/>`;
    return a;
  };
  const armsBehind = o.armsLayer === 'behindHead';
  if (!armsBehind) { /* kollar başın altında çizilir */ }
  s += armSvg(-1) + armSvg(1);
  if (o.held) s += o.held(P);
  // baş
  const seed = Math.round(o.x || 0) % 97;
  const bob = ANIM.t !== null ? Math.sin(ANIM.t * 2.1 + seed) * 2.2 : 0;
  s += `<g transform="translate(0,${n(P.headY + bob)}) rotate(${o.tilt || 0},0,${P.ry * 0.9})">`;
  if (o.head.hair === 'girl') s += HAIR.girl.back(P.rx, P.ry, o.head.hairColor);
  s += head(Object.assign({ rx: P.rx, ry: P.ry, skin: sk, who: o.who, seed }, o.head, { noBack: true, hair: o.head.hair === 'girl' ? 'girlFront' : o.head.hair }));
  s += '</g>';
  if (o.front) s += o.front(P);
  s += '</g></g>';
  return s;
}
HAIR.girlFront = { back: () => '', front: HAIR.girl.front };

// ---------- bebek (kundak) ----------
function baby(o) {
  const tr = `translate(${n(o.x)},${n(o.y)}) rotate(${o.rot || 0}) scale(${(o.flip ? -1 : 1) * (o.s || 1)},${o.s || 1})`;
  const bl = o.blanket || '#cfe3ff', bl2 = mix(bl, '#000000', 0.15);
  let s = `<g transform="${tr}">`;
  s += `<ellipse cx="14" cy="4" rx="58" ry="30" fill="${bl}" stroke="${bl2}" stroke-width="3"/>`;
  s += `<path d="M-6,-20 Q22,6 66,-6 M2,24 Q30,0 62,18" fill="none" stroke="${bl2}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<circle cx="-30" cy="-2" r="33" fill="${bl}" stroke="${bl2}" stroke-width="3"/>`;
  s += `<g transform="translate(-30,0)">` + head({
    rx: 25, ry: 24, skin: '#ffe6d6', seed: 41, who: o.who, eyes: o.eyes || 'closed', eyeColor: '#c98a2b', brows: 'none',
    mouth: o.mouth || 'smile', mouthSf: 0.09, mouthYf: 0.5, eyeRf: 0.24, eyeRyf: 0.3, eyeYf: 0.12, blushOp: 0.55, hair: 'none',
  }) + `<path d="M-6,-22 q4,-10 10,-4 q-2,-8 6,-6" fill="none" stroke="#2b1d18" stroke-width="3.5" stroke-linecap="round"/></g>`;
  s += '</g>';
  return s;
}

// ---------- sahne parçaları ----------
function rain(seed, count, t, opts = {}) {
  const r = rng(seed);
  const { x0 = 0, y0 = 0, w = W, h = H, color = '#a9c1ea', op = 0.35, len = [28, 60], speed = 1400, slant = 0.18 } = opts;
  let s = `<g stroke="${color}" stroke-linecap="round" opacity="${op}">`;
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * w, y = r() * h, l = len[0] + r() * (len[1] - len[0]);
    const yy = y0 + ((y + t * speed * (0.8 + r() * 0.4)) % h);
    s += `<line x1="${n(x + yy * slant * 0)}" y1="${n(yy)}" x2="${n(x - l * slant)}" y2="${n(yy + l)}" stroke-width="${n(1.5 + r() * 1.5)}"/>`;
  }
  return s + '</g>';
}

function vignette(strength = 0.55, color = '#000') {
  return `<rect width="${W}" height="${H}" fill="${radGrad('vig' + Math.round(strength * 100), [[0.55, color, 0], [1, color, strength]], 0.5, 0.5, 0.75)}"/>`;
}

function subtitle(speaker, text, color = '#ffd36b') {
  if (!text) return '';
  const fs = 40;
  const full = (speaker ? speaker + ': ' : '') + text;
  const w = Math.min(W - 120, full.length * fs * 0.54 + 90);
  return `<g font-family="DejaVu Sans, sans-serif" font-size="${fs}">
    <rect x="${n(W / 2 - w / 2)}" y="${H - 128}" width="${n(w)}" height="76" rx="22" fill="#0d0a14" opacity="0.62"/>
    <text x="${W / 2}" y="${H - 77}" text-anchor="middle" fill="#fff">${speaker ? `<tspan font-weight="bold" fill="${color}">${speaker}: </tspan>` : ''}<tspan>${text}</tspan></text></g>`;
}

function frame(body, sub) {
  if (ANIM.cam) { const c = ANIM.cam; body = `<g transform="translate(${W / 2},${H / 2}) scale(${c.z}) translate(${-c.x},${-c.y})">${body}</g>`; }
  if (ANIM.noSub) sub = '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defsSvg()}${body}${sub || ''}</svg>`;
}

// ---------- karakterler (seri boyunca sabit) ----------
const CAST = {
  babacim: (o) => figure(Object.assign({
    who: 'BABACIM', prop: 'adult', top: '#4f6f8f', sleeve: '#4f6f8f', pants: '#3a3f4f', shoes: '#2e2420',
    topDetail: (P) => `<path d="M-14,${P.shY} L0,${P.shY + 26} L14,${P.shY}" fill="none" stroke="#3c5a77" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="${P.shY + 48}" r="4" fill="#3c5a77"/><circle cx="0" cy="${P.shY + 75}" r="4" fill="#3c5a77"/>`,
  }, o, { head: Object.assign({ hair: 'father', hairColor: '#2b211c', eyeColor: '#7a4e2a' }, o.head || {}) })),
  annecim: (o) => figure(Object.assign({
    who: 'ANNECİM', prop: 'adult', robe: true, top: '#b78fb3', sleeve: '#b78fb3', shoes: '#5a3a46',
    topDetail: (P, hipY, botW) => `<path d="M${-botW / 2 + 8},${hipY - 30} Q0,${hipY - 18} ${botW / 2 - 8},${hipY - 30}" fill="none" stroke="#9c739a" stroke-width="4"/>`,
  }, o, { head: Object.assign({ hair: 'mother', hairColor: '#7fae95', eyeColor: '#5d7a3a', browColor: '#4a3328' }, o.head || {}) })),
  abla4: (o) => figure(Object.assign({
    who: 'ABLA', prop: 'child4', top: '#ff9fc0', sleeve: '#ff9fc0', pants: '#ff9fc0', shoes: '#ffffff',
    topDetail: (P) => `<path d="M-8,${P.shY + 20} l3,7 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1Z" fill="#fff3a6"/>`,
  }, o, { head: Object.assign({ hair: 'girl', hairColor: '#6b3f2a', eyeColor: '#8a5a2b', eyeRf: 0.25, eyeRyf: 0.33, eyeYf: 0.18, browsOnTop: true, browYf: 1.5, browThick: 3.2, browColor: '#4a2a1c' }, o.head || {}) })),
  hoca: (o) => figure(Object.assign({
    who: 'HOCA', prop: 'adult', robe: true, top: '#5d5a4f', sleeve: '#5d5a4f', shoes: '#2b2420',
    topDetail: (P, hipY) => `<path d="M-22,${P.shY + 2} L-6,${hipY} M22,${P.shY + 2} L6,${hipY}" stroke="#4a473e" stroke-width="5"/><path d="M-16,${P.shY} L0,${P.shY + 20} L16,${P.shY}" fill="#e9e3d3"/>`,
  }, o, { head: Object.assign({ hair: 'hoca', eyeColor: '#6f8796', browColor: '#d9d3c6', browThick: 9, blushOp: 0.25, eyeRf: 0.17, eyeRyf: 0.22, wrinkles: true }, o.head || {}) })),
};

module.exports = { ANIM, W, H, LINE, resetDefs, def, defsSvg, rng, n, mix, linGrad, radGrad, eye, head, figure, baby, rain, vignette, subtitle, frame, CAST, PROP };
