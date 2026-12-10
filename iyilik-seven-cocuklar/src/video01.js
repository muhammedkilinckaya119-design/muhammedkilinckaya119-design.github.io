// 1. Bölüm video zaman çizelgesi ve kare üretici.
// Ses kayıtları gelince her replik için `dur` değeri kaydın süresiyle değiştirilir.
const L = require('./lib');
const B = require('./bolum01');
const S = {
  s01: B.scenes['sahne01-yagmurlu-gece'], s02: B.scenes['sahne02-bekleyis'], s03: B.scenes['sahne03-adi-yusuf'],
  s04: B.scenes['sahne04-hoca-kapida'], s05: B.scenes['sahne05-ezan'], s06: B.scenes['sahne06-kehanet'],
  s07: B.scenes['sahne07-hocanin-fisiltisi'], s08: B.scenes['sahne08-gece-duasi'], s05b: B.extra.s05b, sEnd: B.extra.sEnd,
};
const FPS = 24, W = 1920, H = 1080;
const COLORS = { ANLATICI: '#9fd0ff', ABLA: '#ffa7c4', BABACIM: '#9fe0c0', 'ANNECİM': '#d9b3ff', HOCA: '#ffe08a' };

// [konuşan, metin, ek ayarlar]
const SHOTS = [
  { id: 's01', scene: 's01', pre: 4.5, post: 1.2, music: 'night', amb: 'rainOut', fadeIn: 1.5,
    cam: [[960, 540, 1], [860, 640, 1.4]], titleFade: true, cues: [['thunder', 0.8]],
    lines: [['ANLATICI', 'Bazı geceler sıradandır. Bazıları ise bir ömrün başlangıcıdır.'],
      ['ANLATICI', 'O gece mahallede yağmur hiç durmadı.'],
      ['ANLATICI', 'Küçük bir evin penceresinde tek bir ışık yanıyordu.']] },
  { id: 's02', scene: 's02', pre: 1.2, post: 0.6, music: 'night', amb: 'rainIn', fadeOut: false,
    cam: [[960, 540, 1], [880, 600, 1.22]], cues: [['clock', 0]],
    lines: [['ANLATICI', 'Evin babası kapının önünde bir aşağı bir yukarı yürüyor, dudaklarından dualar dökülüyordu.'],
      ['ANLATICI', 'Dört yaşındaki kızı ise babasının paçasını tutmuş, uykulu gözlerle soruyordu.'],
      ['ABLA', 'Babacım, kardeşim ne zaman gelecek?'],
      ['BABACIM', 'Az kaldı kızım. Allah\'ın izniyle az kaldı.']] },
  { id: 's02b', scene: 's02', v: { cry: true }, pre: 3.2, post: 1.0, music: 'hope', amb: 'rainIn', fadeIn: false,
    cam: [[880, 600, 1.22], [640, 560, 1.12]], cues: [['cry', 0.2]], soundCaption: [0.2, 3.0, '[ Bebek ağlaması ]'],
    lines: [['ANLATICI', 'Ve o ses geldi. Bir bebeğin ilk ağlayışı…'],
      ['ANLATICI', 'Bütün evi dolduran, bütün yorgunluğu silen bir ses.']] },
  { id: 's03', scene: 's03', pre: 1.0, post: 1.2, music: 'warm', amb: 'rainSoft',
    cam: [[960, 540, 1], [1020, 580, 1.15]],
    lines: [['ANNECİM', 'Bak… Oğlumuz.'],
      ['BABACIM', 'Elhamdülillah… Ya Rabbi, sana hamd olsun.'],
      ['ABLA', 'Ne kadar küçük… Adı ne olacak?'],
      ['BABACIM', 'Adı Yusuf olsun. Yusuf Peygamber gibi…'],
      ['BABACIM', 'Kuyuya atılsa da ümidini kesmeyen, zindana düşse de dürüstlüğünü bozmayan biri olsun.'],
      ['ANNECİM', 'Yusuf… Güzel isim. Allah adıyla yaşatsın.']] },
  { id: 's04', scene: 's04', pre: 1.5, post: 0.8, music: 'morning', amb: 'birds', cues: [['door', 0.3]],
    cam: [[960, 540, 1], [1330, 560, 1.3]],
    lines: [['ANLATICI', 'Ertesi sabah mahallenin hocası geldi.'],
      ['ANLATICI', 'Ak sakallı, ağır başlı, az konuşan bir adamdı.'],
      ['HOCA', 'Hayırlı olsun evladım. Getir bakalım şu yavruyu.']] },
  { id: 's05', scene: 's05', pre: 1.0, post: 1.0, music: 'holy', amb: 'birdsSoft',
    cam: [[960, 540, 1], [990, 500, 1.35]],
    lines: [['ANLATICI', 'Hoca bebeği kucağına aldı.'],
      ['ANLATICI', 'Sağ kulağına ezanı, sol kulağına kameti okudu.'],
      ['HOCA', '', { dur: 9, caption: '[ Ezan okunur — buraya gerçek ezan kaydı eklenecek ]', ezan: true }],
      ['HOCA', 'Senin adın Yusuf… Senin adın Yusuf… Senin adın Yusuf.', { label: 'HOCA (fısıltıyla)' }]] },
  { id: 's06', scene: 's06', pre: 1.2, post: 2.8, music: 'prophecy', amb: 'none', musicStopAtEnd: true,
    cam: [[960, 540, 1], [960, 600, 1.22]], cues: [['heart', 0]],
    lines: [['ANLATICI', 'Hoca bebeği geri vermeden önce onun yüzüne uzun uzun baktı.'],
      ['ANLATICI', 'Sonra kaşları çatıldı.'],
      ['BABACIM', 'Hocam? Bir şey mi var?'],
      ['HOCA', 'Bu çocuk… çok farklı.'],
      ['BABACIM', 'Nasıl yani?'],
      ['HOCA', 'Böyle çocukların ortası olmaz evladım.'],
      ['HOCA', 'Ya çok âlim olur… ya da çok zâlim.', { dur: 5, hit: true }]] },
  { id: 's05b', scene: 's05b', pre: 0.8, post: 1.0, music: 'warm', amb: 'birdsSoft',
    cam: [[960, 540, 1], [900, 560, 1.12]],
    lines: [['ANNECİM', 'Hocam, Allah korusun…'],
      ['HOCA', 'Korkma kızım. Hangisi olacağını Allah\'tan sonra siz belirleyeceksiniz.', { v: { calm: true } }],
      ['HOCA', 'Ona merhameti öğretin. Adaleti öğretin.', { v: { calm: true } }],
      ['HOCA', 'Ve iyiliği… Hele iyiliği hiç bırakmasın.', { v: { calm: true } }]] },
  { id: 's07', scene: 's07', pre: 1.2, post: 1.5, music: 'mystery', amb: 'birdsSoft',
    cam: [[960, 540, 1], [1160, 600, 1.5]],
    lines: [['ANLATICI', 'Hoca kapıdan çıkarken kendi kendine mırıldandı.'],
      ['ANLATICI', 'Kimse duymadı. Ama biz duyduk.'],
      ['HOCA', 'Hocam haklıymış… Demek vakti geldi.', { label: 'HOCA (fısıltıyla)' }]] },
  { id: 's08', scene: 's08', pre: 1.5, post: 2.5, music: 'night2', amb: 'nightIn',
    cam: [[960, 540, 1], [1320, 742, 1.6]],
    lines: [['ANLATICI', 'O gece Babacım uzun süre seccadesinden kalkmadı.'],
      ['ANLATICI', 'Yalnızca tek bir şey diledi:'],
      ['BABACIM', 'Ya Rabbi… oğlumu zalimlerden eyleme.', { label: 'BABACIM (duada)', dur: 4 }],
      ['ANLATICI', 'Ve henüz hiçbiri bilmiyordu…'],
      ['ANLATICI', 'Bu duanın kabul olması için Yusuf\'un nelerden geçmesi gerekecekti.']] },
  { id: 'end', scene: 'sEnd', pre: 8, post: 0, music: 'end', amb: 'none', fadeIn: 1.2, fadeOutLen: 1.5, lines: [] },
];

function lineDur(text) { return Math.max(2.4, text.length / 13 + 1.1); }

// zaman çizelgesini hesapla
function build() {
  let t = 0; const out = [];
  for (const sh of SHOTS) {
    const s = Object.assign({}, sh, { start: t, lines: [] });
    let lt = sh.pre;
    for (const [who, text, ex = {}] of sh.lines) {
      const dur = ex.dur || lineDur(text);
      s.lines.push(Object.assign({ who, text, start: lt, end: lt + dur }, ex));
      lt += dur + 0.45;
    }
    s.dur = lt + sh.post; t += s.dur; out.push(s);
  }
  return { shots: out, total: t };
}
const TL = build();

const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
function clampCam(x, y, z) {
  const hx = W / (2 * z), hy = H / (2 * z);
  return { x: Math.min(Math.max(x, hx), W - hx), y: Math.min(Math.max(y, hy), H - hy), z };
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function wrap(text, max) {
  const words = text.split(' '); const lines = ['']; for (const w of words) { if ((lines[lines.length - 1] + ' ' + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }
  return lines;
}
function subtitleSvg(label, color, text, op, italic) {
  const fs = 40, lines = wrap((label ? label + ': ' : '') + text, 62);
  const w = Math.min(W - 100, Math.max(...lines.map(l => l.length)) * fs * 0.54 + 90), h = 30 + lines.length * 52;
  let s = `<g opacity="${op.toFixed(3)}" font-family="DejaVu Sans, sans-serif" font-size="${fs}"${italic ? ' font-style="italic"' : ''}><rect x="${(W - w) / 2}" y="${H - 52 - h}" width="${w}" height="${h}" rx="22" fill="#0d0a14" opacity="0.62"/>`;
  lines.forEach((ln, i) => {
    const y = H - 52 - h + 15 + 40 + i * 52;
    let inner = esc(ln);
    if (i === 0 && label && ln.startsWith(label + ':')) inner = `<tspan font-weight="bold" fill="${color}">${esc(label)}:</tspan>${esc(ln.slice(label.length + 1))}`;
    s += `<text x="${W / 2}" y="${y}" text-anchor="middle" fill="${italic ? '#d9d2ea' : '#fff'}">${inner}</text>`;
  });
  return s + '</g>';
}

function frameAt(T) {
  const sh = TL.shots.find(s => T >= s.start && T < s.start + s.dur) || TL.shots[TL.shots.length - 1];
  const lt = T - sh.start;
  const line = sh.lines.find(l => lt >= l.start && lt < l.end);
  // kamera
  if (sh.cam) {
    const k = ease(Math.min(1, lt / sh.dur)); const [a, b] = sh.cam;
    L.ANIM.cam = clampCam(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  } else L.ANIM.cam = null;
  L.ANIM.t = T; L.ANIM.noSub = true;
  L.ANIM.speaker = line && (line.text || line.ezan) ? line.who : null;
  if (line && line.ezan) L.ANIM.speaker = Math.sin(T * 1.3) > -0.3 ? 'HOCA' : null;
  const v = Object.assign({}, sh.v || {}, (line && line.v) || {});
  // son geçerli satırın varyantını koru (satır aralarında ifade sıçramasın)
  const prev = [...sh.lines].reverse().find(l => lt >= l.start); if (prev && prev.v) Object.assign(v, prev.v);
  if (sh.titleFade) v.titleOp = lt < 0.8 ? 0 : lt < 2 ? (lt - 0.8) / 1.2 : lt < 7 ? 1 : Math.max(0, 1 - (lt - 7) / 1.5);
  let svg = S[sh.scene](lt, v);
  let over = '';
  if (line && line.text) {
    const op = Math.min(1, (lt - line.start) / 0.15, (line.end - lt) / 0.15);
    over += subtitleSvg(line.label || line.who, COLORS[line.who] || '#fff', line.text, Math.max(0, op), false);
  } else if (line && line.caption) {
    const op = Math.min(1, (lt - line.start) / 0.4, (line.end - lt) / 0.4);
    over += subtitleSvg('', '', line.caption, Math.max(0, op), true);
  }
  if (sh.soundCaption && lt >= sh.soundCaption[0] && lt < sh.soundCaption[1]) over += subtitleSvg('', '', sh.soundCaption[2], 1, true);
  // siyaha geçiş
  const fi = sh.fadeIn === false ? 0 : (sh.fadeIn || 0.6), fo = sh.fadeOut === false ? 0 : (sh.fadeOutLen || 0.6);
  let black = 0;
  if (fi && lt < fi) black = 1 - lt / fi;
  if (fo && lt > sh.dur - fo) black = Math.max(black, (lt - (sh.dur - fo)) / fo);
  const nextNoFade = TL.shots[TL.shots.indexOf(sh) + 1]?.fadeIn === false;
  if (nextNoFade && fo && lt > sh.dur - fo) black = 0;
  if (black > 0) over += `<rect width="${W}" height="${H}" fill="#000" opacity="${Math.min(1, black).toFixed(3)}"/>`;
  const i = svg.lastIndexOf('</svg>');
  return svg.slice(0, i) + over + '</svg>';
}

module.exports = { TL, FPS, frameAt };

if (require.main === module) {
  // zaman çizelgesini JSON olarak yaz (ses üretimi ve ses kaydı listesi için)
  const out = { fps: FPS, total: TL.total, shots: TL.shots.map(s => ({ id: s.id, start: s.start, dur: s.dur, music: s.music, amb: s.amb, cues: s.cues || [], musicStopAtEnd: !!s.musicStopAtEnd,
    lines: s.lines.map(l => ({ who: l.who, text: l.text, start: s.start + l.start, end: s.start + l.end, ezan: !!l.ezan, hit: !!l.hit })) })) };
  require('fs').writeFileSync(process.argv[2] || 'timeline01.json', JSON.stringify(out, null, 1));
  console.log('toplam süre:', TL.total.toFixed(1), 's');
}
