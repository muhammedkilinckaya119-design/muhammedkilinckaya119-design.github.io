const L = require('./lib');
exports.scenes = {
  karakterler: () => {
    L.resetDefs();
    let b = `<rect width="1920" height="1080" fill="#f3ecf7"/>`;
    b += L.CAST.babacim({ x: 300, y: 900, s: 1.6 });
    b += L.CAST.annecim({ x: 700, y: 900, s: 1.6, arms: { l: [-20, -120], r: [20, -120] }, held: () => L.baby({ x: 0, y: -125, s: 0.9 }) });
    b += L.CAST.abla4({ x: 1050, y: 900, s: 1.6 });
    b += L.CAST.hoca({ x: 1450, y: 900, s: 1.6 });
    b += L.baby({ x: 1750, y: 700, s: 1.6, eyes: 'open', mouth: 'o' });
    b += L.CAST.babacim({ x: 1750, y: 1060, s: 0.7, head: { eyes: 'teary', brows: 'worried', mouth: 'wobble' } });
    return L.frame(b);
  },
};
