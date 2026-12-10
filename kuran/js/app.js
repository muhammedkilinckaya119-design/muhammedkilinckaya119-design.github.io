/* Kur'an-ı Mecid — KaiOS 2.5 uygulaması.
 * Yalnızca ES5 kullanılır (Gecko 48 uyumluluğu için): let/const, ok fonksiyonu, şablon dizesi yok. */
var KM = window.KM || {};
window.KM = KM;

(function () {
  'use strict';

  // ------------------------------------------------------------------
  // Yardımcılar
  // ------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pad3(n) { return n < 10 ? '00' + n : (n < 100 ? '0' + n : '' + n); }

  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); });
  }

  var FOLD_MAP = {
    'â': 'a', 'á': 'a', 'à': 'a', 'ä': 'a',
    'î': 'i', 'í': 'i', 'ì': 'i', 'ı': 'i', 'ï': 'i',
    'û': 'u', 'ú': 'u', 'ù': 'u', 'ü': 'u',
    'ô': 'o', 'ö': 'o', 'ó': 'o',
    'ê': 'e', 'é': 'e', 'è': 'e',
    'ç': 'c', 'ş': 's', 'ğ': 'g', 'ā': 'a', 'ī': 'i', 'ū': 'u'
  };

  // Türkçe karakterleri ve şapkaları sadeleştirir: "Hücurât’ın" -> "hucuratin"
  function fold(s) {
    s = String(s).replace(/[\u0001\u0002]/g, '').replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase();
    if (s.normalize) {
      s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    }
    s = s.replace(/[à-ÿāıīşğū]/g, function (c) { return FOLD_MAP[c] || c; });
    return s.replace(/[’‘'`ʻʼ]/g, '');
  }

  function stripMarks(s) { return String(s).replace(/[\u0001\u0002]/g, ''); }

  var VARIANTS = {
    a: 'aâáàAÂ', i: 'iıîIİÎ', u: 'uüûUÜÛ',
    o: 'oöôOÖÔ', c: 'cçCÇ', s: 'sşSŞ', g: 'gğGĞ', e: 'eêEÊ'
  };
  var GAP = '[\\u0001\\u0002\\u2019\\u2018\'`]*';

  // Sadeleştirilmiş bir kelimeden, asıl metindeki tüm yazılışlarını bulan bir desen üretir.
  var VOWELS = 'aeiou';
  function tokenPattern(tok) {
    var parts = [];
    var L = tok.length;
    // Türkçe ses düşmesi: "sabır" -> "sabr(edin)", "akıl" -> "akl(ı)", "hüküm" -> "hükm(ü)"
    var dropAt = -1;
    if (L >= 4 && /^[a-z]+$/.test(tok) && VOWELS.indexOf(tok.charAt(L - 2)) >= 0 &&
        VOWELS.indexOf(tok.charAt(L - 1)) < 0 && VOWELS.indexOf(tok.charAt(L - 3)) < 0) {
      dropAt = L - 2;
    }
    for (var i = 0; i < L; i++) {
      var c = tok.charAt(i);
      var p = VARIANTS[c] ? '[' + VARIANTS[c] + ']' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (i === dropAt) { p = '(?:' + p + ')?'; }
      parts.push(p);
    }
    return parts.join(GAP);
  }

  // Kelime başı sınırı (Gecko 48'de lookbehind yok): eşleşen kelime 1. grupta döner
  var WB = '(?:^|[^A-Za-z0-9\\u00C0-\\u024F])';
  function wordRx(pats, flags) {
    return new RegExp(WB + '(' + pats.join('|') + ')', flags);
  }
  function matchStart(m) { return m.index + m[0].length - m[1].length; }

  function tokenize(q) {
    var out = [];
    var raw = fold(q).split(/[^a-z0-9]+/);
    for (var i = 0; i < raw.length; i++) {
      if (raw[i].length >= 2 && out.indexOf(raw[i]) < 0) { out.push(raw[i]); }
    }
    return out;
  }

  // Metni HTML'e çevirir: \u0001..\u0002 arası açıklama rengi, rx eşleşmeleri vurgulu, \n -> <br>
  function rich(text, hlRx) {
    var hl = null;
    var n = text.length;
    if (hlRx) {
      hl = [];
      hlRx.lastIndex = 0;
      var m;
      while ((m = hlRx.exec(text)) !== null) {
        if (m[0].length === 0) { hlRx.lastIndex++; continue; }
        var st = m[1] !== undefined ? matchStart(m) : m.index;
        hl.push([st, m.index + m[0].length]);
      }
    }
    var out = '';
    var ex = false;
    var curEx = false, curHl = false, open = false, buf = '';
    var hi = 0;
    function flush() {
      if (!buf) { return; }
      var cls = [];
      if (curEx) { cls.push('ex'); }
      if (curHl) {
        out += '<mark class="h' + (curEx ? ' ex' : '') + '">' + buf + '</mark>';
      } else if (cls.length) {
        out += '<span class="' + cls.join(' ') + '">' + buf + '</span>';
      } else {
        out += buf;
      }
      buf = '';
    }
    for (var i = 0; i < n; i++) {
      var c = text.charAt(i);
      if (c === '\u0001') { ex = true; continue; }
      if (c === '\u0002') { ex = false; continue; }
      var inHl = false;
      if (hl) {
        while (hi < hl.length && hl[hi][1] <= i) { hi++; }
        inHl = hi < hl.length && hl[hi][0] <= i;
      }
      if (ex !== curEx || inHl !== curHl) {
        flush();
        curEx = ex;
        curHl = inHl;
      }
      if (c === '\n') { buf += '<br>'; }
      else if (c === '&') { buf += '&amp;'; }
      else if (c === '<') { buf += '&lt;'; }
      else if (c === '>') { buf += '&gt;'; }
      else { buf += c; }
    }
    flush();
    return out;
  }

  // ------------------------------------------------------------------
  // Kalıcı ayarlar
  // ------------------------------------------------------------------
  var store = {
    get: function (k, def) {
      try {
        var v = window.localStorage.getItem('km.' + k);
        return v === null ? def : JSON.parse(v);
      } catch (e) { return def; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem('km.' + k, JSON.stringify(v)); } catch (e) { /* yer yok */ }
    }
  };

  var settings = store.get('settings', null) || {};
  if (typeof settings.fs !== 'number') { settings.fs = 1; }
  if (typeof settings.ar !== 'boolean') { settings.ar = true; }
  if (typeof settings.tf !== 'boolean') { settings.tf = true; }
  if (typeof settings.ex !== 'boolean') { settings.ex = true; }
  function saveSettings() { store.set('settings', settings); applySettings(); }
  function applySettings() {
    document.body.className = 'fs-' + settings.fs + (settings.ex ? '' : ' noex');
  }
  var FS_NAMES = ['Küçük', 'Orta', 'Büyük', 'Çok büyük'];

  // ------------------------------------------------------------------
  // Sûre verileri
  // ------------------------------------------------------------------
  KM.cache = {};
  var pending = {};

  KM.loaded = function (n, intro, rows) {
    KM.cache[n] = { intro: intro, rows: rows };
  };

  function surah(n) {
    var s = KM.SURAHS[n - 1];
    return { n: s[0], name: s[1], slug: s[2], count: s[3], place: s[4], cuz: s[5] };
  }

  function loadSurah(n, cb) {
    if (KM.cache[n]) { cb(KM.cache[n]); return; }
    if (pending[n]) { pending[n].push(cb); return; }
    pending[n] = [cb];
    var el = document.createElement('script');
    el.src = 'data/s' + pad3(n) + '.js';
    function done(ok) {
      var list = pending[n] || [];
      delete pending[n];
      if (el.parentNode) { el.parentNode.removeChild(el); }
      var data = ok ? (KM.cache[n] || null) : null;
      for (var i = 0; i < list.length; i++) { list[i](data); }
    }
    el.onload = function () { done(true); };
    el.onerror = function () { done(false); };
    document.body.appendChild(el);
  }

  // ------------------------------------------------------------------
  // Sûre adı eşleştirme ("hucurat 15", "49:15", "el-hucurat suresi 15" ...)
  // ------------------------------------------------------------------
  var ALIASES = {
    1: ['elham', 'fatihaserif'], 9: ['berae', 'beraet'], 17: ['beniisrail', 'esra'], 36: ['yasinserif'],
    40: ['gafir', 'mumin'], 41: ['hamimsecde', 'secdehamim'], 47: ['kital'], 76: ['dehr', 'hel'],
    78: ['amme'], 97: ['kader'], 94: ['elemnesrah', 'serh', 'insirah'], 111: ['leheb', 'mesed', 'tebbet'], 112: ['tevhid'],
    3: ['imran', 'aliimran'], 6: ['enam'], 7: ['araf'], 13: ['rad'], 23: ['muminun'], 87: ['ala']
  };
  var keysBySurah = null;

  function surahKeys() {
    if (keysBySurah) { return keysBySurah; }
    keysBySurah = [];
    for (var i = 0; i < KM.SURAHS.length; i++) {
      var s = KM.SURAHS[i];
      var ks = [fold(s[1]).replace(/[^a-z]/g, ''), fold(s[2]).replace(/[^a-z]/g, '')];
      var al = ALIASES[s[0]] || [];
      for (var j = 0; j < al.length; j++) { ks.push(al[j]); }
      keysBySurah.push(ks);
    }
    return keysBySurah;
  }

  function lev(a, b) {
    if (a === b) { return 0; }
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) { prev.push(j); }
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur.push(Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function scoreName(letters, key) {
    if (!letters || !key) { return 0; }
    if (letters === key) { return 100; }
    if (key.indexOf(letters) === 0) { return 80 + Math.min(letters.length, 10); }
    if (letters.indexOf(key) === 0 && key.length >= 3) { return 70; }
    if (letters.length >= 3 && key.indexOf(letters) > 0) { return 50; }
    var lim = letters.length <= 4 ? 1 : (letters.length <= 7 ? 2 : 3);
    var cut = key.substring(0, Math.max(letters.length, 1));
    var d = Math.min(lev(letters, key), lev(letters, cut) + 1);
    if (letters.length >= 3 && d <= lim) { return 40 - d * 5; }
    return 0;
  }

  // Sonuç: [{s: sûreNo, a: ayetNo|null, bad: bool}]
  function parseRef(q) {
    var f = fold(q);
    var nums = f.match(/[0-9]+/g) || [];
    var letters = f.replace(/suresinin|suresi|sureleri|sure|ayetleri|ayeti|ayet/g, ' ').replace(/[^a-z]/g, '');
    var res = [];
    var i;
    if (!letters) {
      if (!nums.length) { return res; }
      var sn = parseInt(nums[0], 10);
      if (sn >= 1 && sn <= 114) {
        var an = nums.length > 1 ? parseInt(nums[1], 10) : null;
        res.push({ s: sn, a: an, bad: an !== null && (an < 1 || an > KM.SURAHS[sn - 1][3]) });
      }
      return res;
    }
    var ayah = nums.length ? parseInt(nums[0], 10) : null;
    var keys = surahKeys();
    var alt = letters.replace(/^(el|en|es|et|er|ez|ed|ef)(?=[a-z]{3})/, '');
    var scored = [];
    for (i = 0; i < keys.length; i++) {
      var best = 0;
      for (var j = 0; j < keys[i].length; j++) {
        best = Math.max(best, scoreName(letters, keys[i][j]));
        if (alt !== letters) { best = Math.max(best, scoreName(alt, keys[i][j]) - 1); }
      }
      if (best > 0) { scored.push([best, i + 1]); }
    }
    scored.sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    for (i = 0; i < scored.length && i < 8; i++) {
      var s = scored[i][1];
      res.push({ s: s, a: ayah, bad: ayah !== null && (ayah < 1 || ayah > KM.SURAHS[s - 1][3]) });
    }
    return res;
  }

  // ------------------------------------------------------------------
  // Yer imleri, son okunan, geçmiş
  // ------------------------------------------------------------------
  function bookmarks() { return store.get('bm', []); }
  function isBookmarked(s, a) {
    var b = bookmarks();
    for (var i = 0; i < b.length; i++) { if (b[i][0] === s && b[i][1] === a) { return true; } }
    return false;
  }
  function toggleBookmark(s, a) {
    var b = bookmarks();
    for (var i = 0; i < b.length; i++) {
      if (b[i][0] === s && b[i][1] === a) { b.splice(i, 1); store.set('bm', b); return false; }
    }
    b.unshift([s, a]);
    store.set('bm', b);
    return true;
  }
  function pushHistory(s, a) {
    var h = store.get('hist', []);
    for (var i = h.length - 1; i >= 0; i--) { if (h[i][0] === s && h[i][1] === a) { h.splice(i, 1); } }
    h.unshift([s, a]);
    if (h.length > 6) { h.length = 6; }
    store.set('hist', h);
  }

  // ------------------------------------------------------------------
  // Arayüz çatısı
  // ------------------------------------------------------------------
  var stack = [];
  var cur = null;       // {view, params, state}
  var menuState = null; // açık seçenekler menüsü
  var jumpState = null; // rakamla ayete/sûreye atlama
  var toastTimer = null;

  function setHeader(title, sub) {
    $('title').textContent = title;
    $('sub').textContent = sub || '';
  }
  // Cloud Phone: sol tuş (Escape) her ekranda Menü açar, sağ tuş tarayıcı geri'dir.
  var SK = { l: '', c: '', r: '' };
  function setSoftkeys(l, c, r) {
    SK = { l: l || '', c: c || '', r: r || '' };
    $('skl').textContent = menuState ? 'Kapat' : 'Menü';
    $('skc').textContent = c || '';
    $('skr').textContent = (menuState || jumpState || stack.length || P.on) ? 'Geri' : '';
    sync();
  }
  function setProgress(frac) {
    if (frac === null || frac === undefined) {
      $('prog').className = 'off';
    } else {
      $('prog').className = '';
      $('progbar').style.width = Math.max(2, Math.round(frac * 100)) + '%';
    }
  }
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.className = '';
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () { t.className = 'hidden'; }, 1600);
  }

  function blurInput() {
    var a = document.activeElement;
    if (a && a.tagName === 'INPUT') { a.blur(); }
  }

  function show(viewName, params, state) {
    blurInput();
    closeMenu();
    closeJump();
    var view = VIEWS[viewName];
    cur = { name: viewName, view: view, params: params || {}, state: state || {} };
    setProgress(null);
    $('view').scrollTop = 0;
    view.render(cur);
  }

  function go(viewName, params) {
    if (cur) {
      if (cur.view.save) { cur.view.save(cur); }
      stack.push({ name: cur.name, params: cur.params, state: cur.state });
    }
    show(viewName, params);
  }

  function back() {
    if (cur && cur.view.leave) { cur.view.leave(cur); }
    if (!stack.length) { return false; }
    var prev = stack.pop();
    show(prev.name, prev.params, prev.state);
    return true;
  }

  function home() {
    if (cur && cur.view.leave) { cur.view.leave(cur); }
    stack = [];
    show('home', {});
  }

  // Seçili öğeyi görünür alana kaydırır
  function ensureVisible(el) {
    var v = $('view');
    if (!el) { return; }
    var top = el.offsetTop, bottom = top + el.offsetHeight;
    if (top < v.scrollTop + 2) {
      v.scrollTop = Math.max(0, top - 4);
    } else if (bottom > v.scrollTop + v.clientHeight - 2) {
      v.scrollTop = bottom - v.clientHeight + 4;
    }
  }

  // Basit odak listesi: .nav öğeleri arasında yukarı/aşağı
  function NavList(container, startIdx) {
    this.items = container.querySelectorAll('.nav');
    this.idx = Math.min(Math.max(startIdx || 0, 0), Math.max(this.items.length - 1, 0));
    this.paint();
  }
  NavList.prototype.paint = function (noScroll) {
    for (var i = 0; i < this.items.length; i++) {
      var el = this.items[i];
      var on = i === this.idx;
      if (on) { el.classList.add('sel'); } else { el.classList.remove('sel'); }
      if (el.tagName === 'DIV' && el.classList.contains('inbox')) {
        var inp = el.querySelector('input');
        if (on) { inp.focus(); } else if (document.activeElement === inp) { inp.blur(); }
      }
    }
    if (!noScroll && this.items.length) {
      var it = this.items[this.idx];
      if (this.idx === 0) { $('view').scrollTop = 0; } else { ensureVisible(it); }
    }
  };
  NavList.prototype.move = function (d) {
    if (!this.items.length) { return; }
    var n = this.idx + d;
    if (n < 0) { n = this.items.length - 1; }
    if (n >= this.items.length) { n = 0; }
    this.idx = n;
    this.paint();
  };
  NavList.prototype.current = function () { return this.items[this.idx] || null; };

  // ------------------------------------------------------------------
  // Seçenekler menüsü
  // ------------------------------------------------------------------
  function openMenu(title, items, startIdx) {
    blurInput();
    var html = '';
    for (var i = 0; i < items.length; i++) {
      html += '<div class="li nav"><div class="tx"><div class="t1">' + esc(items[i].label) + '</div></div></div>';
    }
    $('menuhd').textContent = title;
    $('menulist').innerHTML = html;
    $('menu').className = '';
    menuState = { items: items, list: null };
    menuState.list = new NavList($('menulist'), startIdx || 0);
    menuState.list.paint(true);
    menuScroll();
    setSoftkeys('', 'Seç', '');
  }
  function closeMenu() {
    if (!menuState) { return false; }
    menuState = null;
    $('menu').className = 'hidden';
    $('menulist').innerHTML = '';
    if (cur && cur.view.softkeys) { cur.view.softkeys(cur); }
    return true;
  }
  function menuKey(k) {
    var l = menuState.list;
    if (k === 'ArrowUp') { l.move(-1); menuScroll(); }
    else if (k === 'ArrowDown') { l.move(1); menuScroll(); }
    else if (k === 'Enter') {
      var it = menuState.items[l.idx];
      closeMenu();
      if (it && it.fn) { it.fn(); }
    } else if (k === 'Backspace' || k === 'SoftRight' || k === 'SoftLeft') {
      closeMenu();
    }
    return true;
  }
  function menuScroll() {
    var m = $('menu'), el = menuState.list.current();
    if (!el) { return; }
    var top = el.offsetTop - $('menulist').offsetTop + $('menuhd').offsetHeight;
    if (el.offsetTop < m.scrollTop) { m.scrollTop = el.offsetTop - 26; }
    else if (el.offsetTop + el.offsetHeight > m.scrollTop + m.clientHeight) {
      m.scrollTop = el.offsetTop + el.offsetHeight - m.clientHeight;
    }
    return top;
  }

  // ------------------------------------------------------------------
  // Rakamla atlama (ayet görünümü ve sûre listesi)
  // ------------------------------------------------------------------
  function startJump(label, digit, max, onGo) {
    if (!jumpState) {
      jumpState = { label: label, val: '', max: max, onGo: onGo, timer: null };
    }
    if (jumpState.val.length < 3) { jumpState.val += digit; }
    if (parseInt(jumpState.val, 10) > max) { jumpState.val = digit; }
    $('jump').innerHTML = esc(jumpState.label) + '<b>' + esc(jumpState.val) + '</b>';
    $('jump').className = '';
    if (jumpState.timer) { clearTimeout(jumpState.timer); }
    jumpState.timer = setTimeout(finishJump, 1300);
  }
  function finishJump() {
    if (!jumpState) { return; }
    var js = jumpState;
    closeJump();
    var n = parseInt(js.val, 10);
    if (n >= 1 && n <= js.max) { js.onGo(n); }
  }
  function closeJump() {
    if (!jumpState) { return; }
    if (jumpState.timer) { clearTimeout(jumpState.timer); }
    jumpState = null;
    $('jump').className = 'hidden';
  }

  // ------------------------------------------------------------------
  // Simgeler (özgün, basit çizimler)
  // ------------------------------------------------------------------
  var G = '#e6c46a';
  var ICONS = {
    star: '<svg viewBox="0 0 24 24"><path fill="' + G + '" d="M12 1l3.2 4.3 5.3-.8-.8 5.3L24 12l-4.3 3.2.8 5.3-5.3-.8L12 24l-3.2-4.3-5.3.8.8-5.3L0 12l4.3-3.2-.8-5.3 5.3.8z"/><circle cx="12" cy="12" r="4.2" fill="#0a2a2e"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="' + G + '" stroke-width="2.6"/><path d="M15 15l6.5 6.5" stroke="' + G + '" stroke-width="2.8" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linejoin="round" d="M12 6C9.5 4 6 3.6 2.5 4.2v14.5C6 18.2 9.5 18.6 12 20.5c2.5-1.9 6-2.3 9.5-1.8V4.2C18 3.6 14.5 4 12 6zM12 6v14.5"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path stroke="' + G + '" stroke-width="2.2" stroke-linecap="round" d="M3 5h13M3 10h9M3 15h7"/><circle cx="16.5" cy="15.5" r="4" fill="none" stroke="' + G + '" stroke-width="2.2"/><path d="M19.5 18.5l3 3" stroke="' + G + '" stroke-width="2.4" stroke-linecap="round"/></svg>',
    resume: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="' + G + '" stroke-width="2.2"/><path fill="' + G + '" d="M10 7.5l6 4.5-6 4.5z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24"><path fill="none" stroke="' + G + '" stroke-width="2.3" stroke-linejoin="round" d="M6 2.5h12v19l-6-4.5-6 4.5z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.4" fill="none" stroke="' + G + '" stroke-width="2.2"/><path fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    page: '<svg viewBox="0 0 24 24"><path fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linejoin="round" d="M5 2.5h10l4 4v15H5z"/><path stroke="' + G + '" stroke-width="2" stroke-linecap="round" d="M8.5 10h7M8.5 13.5h7M8.5 17h4.5"/></svg>',
    juz: '<svg viewBox="0 0 24 24"><path fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linejoin="round" d="M4 4h6v16H4zM10 4h5v16h-5zM15.5 5.5l4.6-1.3 3 15.4-4.6 1.2z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round" d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="13" width="5" height="8" rx="1.5" fill="' + G + '"/><rect x="16.5" y="13" width="5" height="8" rx="1.5" fill="' + G + '"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="' + G + '" stroke-width="2.2"/><path stroke="' + G + '" stroke-width="2.6" stroke-linecap="round" d="M12 11v6M12 7v.1"/></svg>'
  };

  // Ana sayfa kartı: hilal, yıldızlar ve cami silüeti
  var SKY = '<svg class="sky" viewBox="0 0 228 104" preserveAspectRatio="xMaxYMax slice">' +
    '<circle cx="200" cy="22" r="11" fill="#e6c46a"/><circle cx="205" cy="18" r="10" fill="#114448"/>' +
    '<circle cx="176" cy="12" r="1.1" fill="#f3e3b0"/><circle cx="214" cy="44" r="1" fill="#f3e3b0"/>' +
    '<circle cx="160" cy="30" r="0.9" fill="#f3e3b0"/><circle cx="188" cy="46" r="0.8" fill="#f3e3b0"/>' +
    '<g fill="#05181a" opacity="0.85">' +
    '<rect x="150" y="84" width="78" height="20"/>' +
    '<path d="M164 86c0-13 8-21 25-23 17 2 25 10 25 23z"/>' +
    '<rect x="188.2" y="54" width="1.6" height="10"/><circle cx="189" cy="53" r="1.6"/>' +
    '<path d="M153 88c0-6 4-9 9-10 5 1 9 4 9 10z"/><path d="M207 88c0-6 4-9 9-10 5 1 9 4 9 10z"/>' +
    '<rect x="144" y="50" width="5" height="54"/><path d="M143 51l3.5-12 3.5 12z"/><rect x="142.5" y="62" width="8" height="2"/>' +
    '</g></svg>';

  // ------------------------------------------------------------------
  // Günün ayeti
  // ------------------------------------------------------------------
  function verseOfDay() {
    var d = new Date();
    var day = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
    var g = (day * 7919) % 6236;
    for (var i = 0; i < KM.SURAHS.length; i++) {
      if (g < KM.SURAHS[i][3]) { return { s: i + 1, a: g + 1 }; }
      g -= KM.SURAHS[i][3];
    }
    return { s: 1, a: 1 };
  }

  function snippet(text, len) {
    var t = stripMarks(text).replace(/\s+/g, ' ');
    return t.length > len ? t.substring(0, len - 1) + '…' : t;
  }

  // ------------------------------------------------------------------
  // Ekranlar
  // ------------------------------------------------------------------
  var VIEWS = {};

  function menuItem(icon, t1, t2, act) {
    return '<div class="mi nav" data-act="' + act + '"><span class="ic">' + ICONS[icon] + '</span>' +
      '<div class="tx"><div class="t1">' + esc(t1) + '</div>' + (t2 ? '<div class="t2">' + esc(t2) + '</div>' : '') + '</div></div>';
  }

  function refName(s, a) { return surah(s).name + ' ' + s + ':' + a; }

  // ------------------------------------------------------------------
  // Mushaf sayfaları ve cüzler (KM.PAGES / KM.JUZ: js/pages.js)
  // ------------------------------------------------------------------
  function ayKey(s, a) { return s * 1000 + a; }
  function pageStart(p) { return [KM.PAGES[(p - 1) * 2], KM.PAGES[(p - 1) * 2 + 1]]; }
  function prevAyah(s, a) {
    if (a > 1) { return [s, a - 1]; }
    if (s > 1) { return [s - 1, KM.SURAHS[s - 2][3]]; }
    return null;
  }
  function nextAyah(s, a) {
    if (a < KM.SURAHS[s - 1][3]) { return [s, a + 1]; }
    if (s < 114) { return [s + 1, 1]; }
    return null;
  }
  function pageEnd(p) { return p >= 604 ? [114, 6] : prevAyah(pageStart(p + 1)[0], pageStart(p + 1)[1]); }
  function pageOf(s, a) {
    var k = ayKey(s, a), lo = 1, hi = 604;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      var st = pageStart(mid);
      if (ayKey(st[0], st[1]) <= k) { lo = mid; } else { hi = mid - 1; }
    }
    return lo;
  }
  function juzOfPage(p) {
    var st = pageStart(p), k = ayKey(st[0], st[1]), j = 1;
    for (var i = 1; i < 30; i++) {
      if (ayKey(KM.JUZ[i * 2], KM.JUZ[i * 2 + 1]) <= k) { j = i + 1; }
    }
    return j;
  }
  function pageAyahs(p) {
    var st = pageStart(p), en = pageEnd(p), out = [], cur2 = st;
    while (cur2) {
      out.push(cur2);
      if (cur2[0] === en[0] && cur2[1] === en[1]) { break; }
      cur2 = nextAyah(cur2[0], cur2[1]);
    }
    return out;
  }

  // ------------------------------------------------------------------
  // Sesli okuma (everyayah.com ayet ayet MP3)
  // ------------------------------------------------------------------
  var RECITERS = [
    ['Alafasy_64kbps', 'Mişârî Râşid el-Afâsî'],
    ['Husary_64kbps', 'Mahmûd Halîl el-Husarî'],
    ['Abdul_Basit_Murattal_64kbps', 'Abdülbâsıt Abdüssamed'],
    ['Minshawy_Murattal_128kbps', 'Muhammed Sıddîk el-Minşâvî'],
    ['MaherAlMuaiqly128kbps', 'Mâhir el-Muaykılî'],
    ['Abdurrahmaan_As-Sudais_64kbps', 'Abdurrahman es-Südeys'],
    ['Ghamadi_40kbps', 'Saad el-Gâmidî'],
    ['Hudhaify_64kbps', 'Ali el-Huzeyfî'],
    ['Muhammad_Ayyoub_64kbps', 'Muhammed Eyyûb']
  ];
  var REPS = [1, 2, 3, 5, 10];
  if (typeof settings.rc !== 'number' || !RECITERS[settings.rc]) { settings.rc = 0; }
  if (typeof settings.rp !== 'number') { settings.rp = 0; }
  if (typeof settings.ct !== 'boolean') { settings.ct = true; }
  if (typeof settings.pm !== 'boolean') { settings.pm = true; }
  var AUDIO_BASE = 'https://everyayah.com/data/';

  function audUrl(s, a) { return AUDIO_BASE + RECITERS[settings.rc][0] + '/' + pad3(s) + pad3(a) + '.mp3'; }
  function recName() { return RECITERS[settings.rc][1]; }

  // P: oynatıcı durumu
  var P = { on: false, paused: false, loading: false, mode: '', s: 0, a: 0, end: null, left: 0, bism: false, tries: 0 };
  var MODE_NAMES = { ayah: 'Ayet', page: 'Sayfa', surah: 'Sûre' };
  var audioEl = null, preEl = null;

  function audio() {
    if (audioEl) { return audioEl; }
    audioEl = document.createElement('audio');
    audioEl.preload = 'auto';
    audioEl.addEventListener('ended', onEnded);
    audioEl.addEventListener('playing', function () { P.loading = false; P.tries = 0; paintPlayer(); });
    audioEl.addEventListener('waiting', function () { if (P.on) { P.loading = true; paintPlayer(); } });
    audioEl.addEventListener('error', onAudioError);
    document.body.appendChild(audioEl);
    preEl = document.createElement('audio');
    preEl.preload = 'auto';
    preEl.muted = true;
    document.body.appendChild(preEl);
    return audioEl;
  }

  function startAudio(src) {
    var el = audio();
    el.src = src;
    P.loading = true;
    var pr;
    try { pr = el.play(); } catch (e) { pr = null; }
    if (pr && pr['catch']) {
      pr['catch'](function (err) {
        if (err && err.name === 'NotAllowedError') { P.paused = true; P.loading = false; paintPlayer(); toast('Başlatmak için orta tuşa basın'); }
      });
    }
    paintPlayer();
  }

  function needBism(s, a) { return a === 1 && s !== 1 && s !== 9 && P.mode !== 'ayah'; }

  function playCurrent() {
    P.paused = false;
    if (P.bism) { startAudio(audUrl(1, 1)); }
    else { startAudio(audUrl(P.s, P.a)); }
    prefetch();
  }

  function prefetch() {
    if (!preEl) { return; }
    var n = P.bism ? [P.s, P.a] : (atEnd() ? null : nextAyah(P.s, P.a));
    if (n) { preEl.src = audUrl(n[0], n[1]); try { preEl.load(); } catch (e) { /* önemsiz */ } }
  }

  function atEnd() { return P.end && P.s === P.end[0] && P.a === P.end[1]; }

  // mode: 'ayah' | 'page' | 'surah'
  function playFrom(mode, s, a) {
    P.on = true;
    P.mode = mode;
    P.s = s; P.a = a;
    P.left = REPS[settings.rp] - 1;
    P.tries = 0;
    if (mode === 'ayah') { P.end = [s, a]; }
    else if (mode === 'page') { P.end = pageEnd(pageOf(s, a)); }
    else { P.end = [s, KM.SURAHS[s - 1][3]]; }
    P.bism = needBism(s, a);
    playCurrent();
    notifyPlay(null);
  }

  function stopAudio() {
    if (!P.on) { return; }
    P.on = false; P.paused = false; P.loading = false;
    if (audioEl) { try { audioEl.pause(); } catch (e) { /* */ } audioEl.removeAttribute('src'); try { audioEl.load(); } catch (e2) { /* */ } }
    paintPlayer();
    notifyPlay(null);
  }

  function togglePause() {
    if (!P.on) { return; }
    var el = audio();
    if (P.paused) {
      P.paused = false;
      var pr;
      try { pr = el.play(); } catch (e) { pr = null; }
      if (pr && pr['catch']) { pr['catch'](function () { /* */ }); }
    } else {
      P.paused = true;
      try { el.pause(); } catch (e3) { /* */ }
    }
    paintPlayer();
    if (cur && cur.view.softkeys) { cur.view.softkeys(cur); }
  }

  function onEnded() {
    if (!P.on) { return; }
    if (P.bism) { P.bism = false; playCurrent(); return; }
    if (P.left > 0) { P.left--; playCurrent(); return; }
    var old = [P.s, P.a];
    if (atEnd()) {
      if (settings.ct && P.mode !== 'ayah' && !(P.s === 114 && P.a === 6)) {
        var n0 = nextAyah(P.s, P.a);
        P.end = P.mode === 'page' ? pageEnd(pageOf(n0[0], n0[1])) : [n0[0], KM.SURAHS[n0[0] - 1][3]];
      } else {
        stopAudio();
        toast(P.mode === 'page' ? 'Sayfa bitti' : (P.mode === 'surah' ? 'Sûre bitti' : 'Ayet bitti'));
        return;
      }
    }
    var n = nextAyah(P.s, P.a);
    if (!n) { stopAudio(); return; }
    P.s = n[0]; P.a = n[1];
    P.left = REPS[settings.rp] - 1;
    P.bism = needBism(P.s, P.a);
    playCurrent();
    notifyPlay(old);
  }

  function onAudioError() {
    if (!P.on || !audioEl || !audioEl.getAttribute('src')) { return; }
    if (P.tries < 1) {
      P.tries++;
      setTimeout(function () { if (P.on) { playCurrent(); } }, 1200);
      return;
    }
    stopAudio();
    toast('Ses açılamadı. İnternet bağlantısını kontrol edin.');
  }

  function paintPlayer() {
    var b = $('pbar');
    if (!b) { return; }
    if (!P.on) { b.className = 'hidden'; return; }
    b.className = P.paused ? 'paused' : (P.loading ? 'loading' : '');
    var st = P.paused ? '❚❚' : (P.loading ? '…' : '▶');
    var what = P.bism ? 'Besmele · ' + surah(P.s).name : surah(P.s).name + ' ' + P.a;
    $('pbst').textContent = st;
    $('pbtx').textContent = what;
    $('pbmd').textContent = MODE_NAMES[P.mode] + (REPS[settings.rp] > 1 ? ' ×' + REPS[settings.rp] : '');
  }

  function notifyPlay(old) {
    paintPlayer();
    if (cur && cur.view.onPlay) { cur.view.onPlay(cur, old); }
    if (cur && cur.view.softkeys && !menuState) { cur.view.softkeys(cur); }
  }

  function isPlayingAt(s, a) { return P.on && P.s === s && P.a === a; }

  // Dinleme seçenekleri (ayet ve sayfa ekranlarının menüsüne eklenir)
  function audioMenuItems(s, a, afterChange) {
    var items = [];
    if (P.on) {
      items.push({ label: P.paused ? '▶ Devam et' : '❚❚ Duraklat', fn: togglePause });
      items.push({ label: '■ Sesi durdur', fn: stopAudio });
    }
    items.push({ label: '♪ Bu ayeti dinle', fn: function () { playFrom('ayah', s, a); } });
    items.push({ label: '♪ Sayfayı dinle (s. ' + pageOf(s, a) + ')', fn: function () { var st = pageStart(pageOf(s, a)); playFrom('page', st[0], st[1]); } });
    items.push({ label: '♪ Sayfayı bu ayetten dinle', fn: function () { playFrom('page', s, a); } });
    items.push({ label: '♪ Sûreyi bu ayetten dinle', fn: function () { playFrom('surah', s, a); } });
    if (a > 1) { items.push({ label: '♪ Sûreyi baştan dinle', fn: function () { playFrom('surah', s, 1); } }); }
    items.push({ label: 'Kâri: ' + recName(), fn: function () { pickReciter(afterChange); } });
    items.push({ label: 'Ayet tekrarı: ' + REPS[settings.rp] + ' kez', fn: function () { settings.rp = (settings.rp + 1) % REPS.length; saveSettings(); paintPlayer(); toast('Her ayet ' + REPS[settings.rp] + ' kez okunacak'); } });
    return items;
  }

  function pickReciter(after) {
    var items = [];
    for (var i = 0; i < RECITERS.length; i++) {
      (function (i) {
        items.push({ label: (i === settings.rc ? '● ' : '○ ') + RECITERS[i][1], fn: function () {
          settings.rc = i; saveSettings();
          toast('Kâri: ' + RECITERS[i][1]);
          if (P.on) { playCurrent(); }
          if (after) { after(); }
        } });
      })(i);
    }
    openMenu('Kâri seçin', items, settings.rc);
  }

  // ---------- Sayfa görünümü (mushaf sayfası, sesli okuma ile) ----------
  VIEWS.page = {
    render: function (c) {
      var p = c.params.p;
      store.set('page', p);
      setHeader('Sayfa ' + p, 'Cüz ' + juzOfPage(p));
      setProgress(p / 604);
      $('view').innerHTML = '<div class="empty">Yükleniyor…</div>';
      this.softkeys(c);
      var list = pageAyahs(p), need = [], i;
      for (i = 0; i < list.length; i++) { if (need.indexOf(list[i][0]) < 0) { need.push(list[i][0]); } }
      var self = this, token = {}, k = 0;
      c.token = token;
      c.ayahs = list;
      function next() {
        if (cur !== c || c.token !== token) { return; }
        if (k >= need.length) { self.draw(c); return; }
        loadSurah(need[k], function (d) {
          if (!d) { if (cur === c) { $('view').innerHTML = '<div class="empty">Sûre dosyası açılamadı.</div>'; } return; }
          k++;
          next();
        });
      }
      next();
    },
    draw: function (c) {
      var list = c.ayahs, html = '<div class="page">', sel = 0, i;
      for (i = 0; i < list.length; i++) {
        var s = list[i][0], a = list[i][1], row = KM.cache[s].rows[a - 1];
        if (a === 1) {
          var su = surah(s);
          html += '<div class="shd">' + esc(su.n + '. ' + su.name + ' Sûresi') + '<small>' + esc(su.place + ' · ' + su.count + ' ayet') + '</small></div>';
          if (s !== 1 && s !== 9) { html += '<div class="bsm">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>'; }
        }
        html += '<div class="pa nav' + (isPlayingAt(s, a) ? ' play' : '') + '" id="pa' + i + '">' +
          '<div class="ar">' + esc(row[0]) + ' <span class="an">﴿' + arNum(a) + '﴾</span></div>' +
          (settings.pm ? '<div class="pm"><span class="no">' + a + '</span>' + rich(row[1], null) + '</div>' : '') + '</div>';
        if (c.params.s === s && c.params.a === a) { sel = i; }
      }
      html += '<div class="endnote">◀ önceki sayfa · sonraki sayfa ▶</div></div>';
      $('view').innerHTML = html;
      if (c.state.idx !== undefined) { sel = c.state.idx; c.state.idx = undefined; }
      c.list = new NavList($('view'), sel);
      if (c.state.scroll) { $('view').scrollTop = c.state.scroll; c.state.scroll = 0; }
      this.softkeys(c);
    },
    selAyah: function (c) {
      var i = c.list ? c.list.idx : 0;
      return c.ayahs[i] || c.ayahs[0];
    },
    softkeys: function (c) {
      var lbl = P.on ? (P.paused ? 'Devam' : 'Duraklat') : 'Dinle';
      setSoftkeys('Menü', lbl, '');
    },
    save: function (c) { if (c.list) { c.state.idx = c.list.idx; } c.state.scroll = $('view').scrollTop; },
    gotoPage: function (c, p, s, a) {
      if (p < 1 || p > 604) { toast(p < 1 ? "Kur'an'ın başı" : "Kur'an'ın sonu"); return; }
      c.params = { p: p, s: s, a: a };
      c.state = {};
      $('view').scrollTop = 0;
      this.render(c);
    },
    onPlay: function (c, old) {
      if (!c.list || !c.ayahs) { return; }
      var i, found = -1;
      for (i = 0; i < c.ayahs.length; i++) {
        var el = $('pa' + i);
        var on = isPlayingAt(c.ayahs[i][0], c.ayahs[i][1]);
        if (el) { if (on) { el.classList.add('play'); found = i; } else { el.classList.remove('play'); } }
      }
      if (!P.on || !old) { return; }
      // Okuma takip: önceki çalan ayet bu sayfadaysa seçimi ilerlet
      var wasHere = false;
      for (i = 0; i < c.ayahs.length; i++) { if (c.ayahs[i][0] === old[0] && c.ayahs[i][1] === old[1]) { wasHere = true; } }
      if (!wasHere) { return; }
      if (found >= 0) { c.list.idx = found; c.list.paint(); }
      else { var np = pageOf(P.s, P.a); this.gotoPage(c, np, P.s, P.a); }
    },
    menu: function (c) {
      var self = this, sa = this.selAyah(c);
      var items = audioMenuItems(sa[0], sa[1], function () {});
      items.push({ label: 'Ayeti aç (meal + tefsir)', fn: function () { go('verse', { s: sa[0], a: sa[1] }); } });
      items.push({ label: 'Sayfa no gir', fn: function () { toast('Sayfa numarasını tuşlayın (1-604)'); } });
      items.push({ label: settings.pm ? 'Meali gizle' : 'Meali göster', fn: function () { settings.pm = !settings.pm; saveSettings(); self.save(c); self.draw(c); } });
      items.push({ label: 'Ana sayfa', fn: function () { home(); } });
      openMenu('Sayfa ' + c.params.p, items);
    },
    key: function (c, k) {
      var v = $('view');
      if (!c.list) { return k === 'ArrowLeft' || k === 'ArrowRight'; }
      var el = c.list.current();
      var step = Math.max(40, Math.round(v.clientHeight * 0.45));
      if (k === 'ArrowDown') {
        if (el && el.offsetTop + el.offsetHeight > v.scrollTop + v.clientHeight + 2) { v.scrollTop += step; }
        else if (c.list.idx < c.list.items.length - 1) { c.list.move(1); }
        else { v.scrollTop += step; }
        return true;
      }
      if (k === 'ArrowUp') {
        if (el && el.offsetTop < v.scrollTop - 2) { v.scrollTop -= step; }
        else if (c.list.idx > 0) { c.list.move(-1); var e2 = c.list.current(); if (e2.offsetHeight > v.clientHeight) { v.scrollTop = e2.offsetTop + e2.offsetHeight - v.clientHeight; } }
        else { v.scrollTop = 0; }
        return true;
      }
      if (k === 'ArrowRight') { this.gotoPage(c, c.params.p + 1); return true; }
      if (k === 'ArrowLeft') { this.gotoPage(c, c.params.p - 1); return true; }
      if (k === 'Enter') {
        var sa = this.selAyah(c);
        if (P.on) { togglePause(); } else { playFrom('page', sa[0], sa[1]); }
        this.softkeys(c);
        return true;
      }
      if (k === 'SoftLeft' || k === 'SoftRight') { this.menu(c); return true; }
      if (/^[0-9]$/.test(k)) {
        var self = this;
        startJump('Sayfa no', k, 604, function (n) { self.gotoPage(c, n); });
        return true;
      }
      return false;
    }
  };

  // ---------- Cüz listesi ----------
  VIEWS.juz = {
    render: function (c) {
      setHeader('Cüzler', '30');
      var html = '';
      for (var j = 1; j <= 30; j++) {
        var s = KM.JUZ[(j - 1) * 2], a = KM.JUZ[(j - 1) * 2 + 1];
        html += '<div class="li nav"><span class="badge"><i></i><i class="r"></i><b>' + j + '</b></span>' +
          '<div class="tx"><div class="t1">' + j + '. Cüz</div><div class="t2">' + esc(surah(s).name + ' ' + a + ' · sayfa ' + pageOf(s, a)) + '</div></div></div>';
      }
      $('view').innerHTML = html;
      c.list = new NavList($('view'), c.state.idx || 0);
      this.softkeys(c);
    },
    softkeys: function () { setSoftkeys('Menü', 'Aç', ''); },
    save: function (c) { c.state.idx = c.list.idx; },
    key: function (c, k) {
      if (k === 'ArrowUp') { c.list.move(-1); return true; }
      if (k === 'ArrowDown') { c.list.move(1); return true; }
      if (k === 'Enter') {
        var j = c.list.idx + 1, s = KM.JUZ[(j - 1) * 2], a = KM.JUZ[(j - 1) * 2 + 1];
        go('page', { p: pageOf(s, a), s: s, a: a });
        return true;
      }
      if (/^[0-9]$/.test(k)) {
        startJump('Cüz no', k, 30, function (n) { c.list.idx = n - 1; c.list.paint(); });
        return true;
      }
      return false;
    }
  };

  // ---------- Ana sayfa ----------
  VIEWS.home = {
    render: function (c) {
      setHeader("Kur'an-ı Mecid", '');
      var vod = verseOfDay();
      c.vod = vod;
      var last = store.get('last', null);
      var bm = bookmarks();
      var html = '<div class="hero nav" data-act="vod">' + SKY +
        '<div class="ht"><div class="lbl">GÜNÜN AYETİ</div><div class="ref">' + esc(refName(vod.s, vod.a)) + '</div>' +
        '<div class="snip" id="vodsnip">…</div></div></div>';
      html += menuItem('search', 'Ayet Ara', 'Örn: hucurat 15', 'find');
      if (P.on) { html += menuItem('play', 'Çalıyor: ' + surah(P.s).name + ' ' + P.a, recName(), 'playing'); }
      html += menuItem('book', 'Sûreler', '114 sûre · 6236 ayet', 'list');
      html += menuItem('page', 'Sayfa Sayfa Oku', 'Mushaf · 604 sayfa · sesli', 'page');
      html += menuItem('juz', 'Cüzler', '30 cüz', 'juz');
      html += menuItem('text', 'Kelime Ara', 'Meal ve tefsirde ara', 'search');
      if (last) { html += menuItem('resume', 'Kaldığım Yer', refName(last[0], last[1]), 'last'); }
      html += menuItem('bookmark', 'Yer İmleri', bm.length ? bm.length + ' ayet' : 'Henüz yok', 'bm');
      html += menuItem('gear', 'Ayarlar', 'Yazı boyutu, görünüm', 'set');
      html += menuItem('info', 'Hakkında', '', 'about');
      $('view').innerHTML = html;
      c.list = new NavList($('view'), c.state.idx === undefined ? 1 : c.state.idx);
      if (c.state.scroll) { $('view').scrollTop = c.state.scroll; }
      this.softkeys(c);
      loadSurah(vod.s, function (d) {
        var el = $('vodsnip');
        if (el && d) { el.textContent = snippet(d.rows[vod.a - 1][1], 110); }
      });
    },
    softkeys: function () { setSoftkeys('Ara', 'Seç', ''); },
    save: function (c) { c.state.idx = c.list.idx; c.state.scroll = $('view').scrollTop; },
    onPlay: function (c, old) { if (!old) { this.save(c); this.render(c); } },
    key: function (c, k) {
      if (k === 'ArrowUp') { c.list.move(-1); return true; }
      if (k === 'ArrowDown') { c.list.move(1); return true; }
      if (k === 'SoftLeft') { go('find', {}); return true; }
      if (k === 'Enter') {
        var act = c.list.current().getAttribute('data-act');
        if (act === 'vod') { go('verse', { s: c.vod.s, a: c.vod.a }); }
        else if (act === 'find') { go('find', {}); }
        else if (act === 'list') { go('list', {}); }
        else if (act === 'page') { var lp = store.get('page', 0); if (!lp) { var la = store.get('last', null); lp = la ? pageOf(la[0], la[1]) : 1; } go('page', { p: lp }); }
        else if (act === 'juz') { go('juz', {}); }
        else if (act === 'playing') { if (P.on) { go('verse', { s: P.s, a: P.a }); } }
        else if (act === 'search') { go('search', {}); }
        else if (act === 'last') { var l = store.get('last', null); if (l) { go('verse', { s: l[0], a: l[1] }); } }
        else if (act === 'bm') { go('bm', {}); }
        else if (act === 'set') { go('set', {}); }
        else if (act === 'about') { go('about', {}); }
        return true;
      }
      return false;
    }
  };

  // ---------- Ayet ara ----------
  VIEWS.find = {
    render: function (c) {
      setHeader('Ayet Ara', '');
      var html = '<div class="inbox nav"><input id="q" type="text" placeholder="hucurat 15" autocomplete="off"></div>' +
        '<div class="hint">Sûre adı ve ayet no yazın: <b>hucurat 15</b>, <b>49 15</b> veya <b>49:15</b></div>' +
        '<div id="res"></div>';
      $('view').innerHTML = html;
      var inp = $('q');
      inp.value = c.state.q || '';
      var self = this;
      inp.addEventListener('input', function () { c.state.q = inp.value; self.update(c, 0); });
      // Cloud Phone: yazı ekranı onaylanınca 'change' gelir; ilk sonuca geç
      inp.addEventListener('change', function () { if (cur !== c) { return; } c.state.q = inp.value; self.update(c, c.results && c.results.length ? 1 : 0); });
      this.update(c, c.state.idx || 0);
      this.softkeys(c);
    },
    update: function (c, idx) {
      var q = $('q').value;
      var html = '';
      var i, r, s;
      c.results = [];
      if (q.replace(/\s/g, '')) {
        var res = parseRef(q);
        if (!res.length) {
          html = '<div class="empty">Eşleşen sûre bulunamadı.<br>Örnek: <b>bakara 255</b></div>';
        }
        for (i = 0; i < res.length; i++) {
          r = res[i];
          s = surah(r.s);
          var t1, t2;
          if (r.a === null) {
            t1 = s.name + ' Sûresi';
            t2 = s.place + ' · ' + s.count + ' ayet · baştan oku';
          } else if (r.bad) {
            t1 = s.name + ' ' + r.a;
            t2 = 'Bu sûre ' + s.count + ' ayettir — sûre başını aç';
          } else {
            t1 = s.name + ' ' + r.a + '. ayet';
            t2 = s.n + ':' + r.a + ' · ' + s.place;
          }
          c.results.push({ s: r.s, a: (r.a === null || r.bad) ? 1 : r.a });
          html += '<div class="li nav' + (r.bad ? ' dis' : '') + '"><span class="badge"><i></i><i class="r"></i><b>' + s.n + '</b></span>' +
            '<div class="tx"><div class="t1">' + esc(t1) + '</div><div class="t2">' + esc(t2) + '</div></div></div>';
        }
      } else {
        var h = store.get('hist', []);
        if (h.length) {
          html += '<div class="sec">Son bakılanlar</div>';
          for (i = 0; i < h.length; i++) {
            s = surah(h[i][0]);
            c.results.push({ s: h[i][0], a: h[i][1] });
            html += '<div class="li nav"><span class="badge"><i></i><i class="r"></i><b>' + s.n + '</b></span>' +
              '<div class="tx"><div class="t1">' + esc(s.name + ' ' + h[i][1] + '. ayet') + '</div><div class="t2">' + s.n + ':' + h[i][1] + '</div></div></div>';
          }
        }
      }
      $('res').innerHTML = html;
      c.list = new NavList($('view'), idx || 0);
      this.softkeys(c);
    },
    softkeys: function (c) {
      var onInput = !c.list || c.list.idx === 0;
      setSoftkeys(onInput ? 'Temizle' : '', c.results && c.results.length ? 'Aç' : '', 'Ana sayfa');
    },
    save: function (c) { c.state.q = $('q') ? $('q').value : ''; c.state.idx = c.list ? c.list.idx : 0; },
    open: function (c, i) {
      var r = c.results[i];
      if (!r) { return; }
      go('verse', { s: r.s, a: r.a });
    },
    key: function (c, k) {
      if (k === 'ArrowDown') { c.list.move(1); this.softkeys(c); return true; }
      if (k === 'ArrowUp') { c.list.move(-1); this.softkeys(c); return true; }
      if (k === 'Enter') {
        if (c.list.idx === 0) { return 'native'; }
        this.open(c, c.list.idx - 1);
        return true;
      }
      if (k === 'SoftLeft') {
        $('q').value = ''; c.state.q = '';
        this.update(c, 0);
        return true;
      }
      if (k === 'SoftRight') { home(); return true; }
      if (k === 'Backspace') {
        if (c.list.idx === 0 && $('q').value !== '') { return 'native'; }
        back();
        return true;
      }
      if (c.list.idx === 0) { return 'native'; }
      return false;
    }
  };

  // ---------- Sûre listesi ----------
  VIEWS.list = {
    render: function (c) {
      setHeader('Sûreler', '114');
      var html = '';
      for (var i = 0; i < KM.SURAHS.length; i++) {
        var s = KM.SURAHS[i];
        html += '<div class="li nav"><span class="badge"><i></i><i class="r"></i><b>' + s[0] + '</b></span>' +
          '<div class="tx"><div class="t1">' + esc(s[1]) + '</div><div class="t2">' + esc(s[4] + ' · ' + s[3] + ' ayet · ' + s[5] + '. cüz') + '</div></div></div>';
      }
      $('view').innerHTML = html;
      c.list = new NavList($('view'), c.state.idx || 0);
      this.softkeys(c);
    },
    softkeys: function () { setSoftkeys('Ara', 'Aç', 'Ana sayfa'); },
    save: function (c) { c.state.idx = c.list.idx; },
    key: function (c, k) {
      if (k === 'ArrowUp') { c.list.move(-1); return true; }
      if (k === 'ArrowDown') { c.list.move(1); return true; }
      if (k === 'ArrowLeft') { c.list.idx = Math.max(0, c.list.idx - 10); c.list.paint(); return true; }
      if (k === 'ArrowRight') { c.list.idx = Math.min(113, c.list.idx + 10); c.list.paint(); return true; }
      if (k === 'Enter') { go('verse', { s: c.list.idx + 1, a: 1 }); return true; }
      if (k === 'SoftLeft') { go('find', {}); return true; }
      if (k === 'SoftRight') { home(); return true; }
      if (/^[0-9]$/.test(k)) {
        startJump('Sûre no', k, 114, function (n) { c.list.idx = n - 1; c.list.paint(); });
        return true;
      }
      return false;
    }
  };

  // ---------- Ayet görünümü ----------
  VIEWS.verse = {
    render: function (c) {
      var p = c.params;
      var s = surah(p.s);
      setHeader(s.n + '. ' + s.name, p.a + '/' + s.count + ' · s.' + pageOf(p.s, p.a));
      setProgress(p.a / s.count);
      this.softkeys(c);
      $('view').innerHTML = '<div class="empty">Yükleniyor…</div>';
      var self = this;
      var token = {};
      c.token = token;
      loadSurah(p.s, function (d) {
        if (cur !== c || c.token !== token) { return; }
        if (!d) { $('view').innerHTML = '<div class="empty">Sûre dosyası açılamadı.</div>'; return; }
        self.draw(c, d);
      });
    },
    draw: function (c, d) {
      var p = c.params;
      var s = surah(p.s);
      var row = d.rows[p.a - 1];
      var hlRx = null;
      if (p.q) {
        var toks = tokenize(p.q), pats = [];
        for (var i = 0; i < toks.length; i++) { pats.push(tokenPattern(toks[i])); }
        if (pats.length) { hlRx = wordRx(pats, 'gi'); }
      }
      var html = '<div class="verse">';
      if (p.a === 1 && d.intro) {
        html += '<div class="intro"><span class="cap">SÛRE GİRİŞİ</span>' + rich(d.intro, null) + '</div>';
      }
      if (settings.ar) {
        html += '<div class="arcard' + (isPlayingAt(p.s, p.a) ? ' play' : '') + '" id="arc"><div class="ar">' + esc(row[0]) + ' <span class="an">﴿' + arNum(p.a) + '﴾</span></div></div>';
      } else {
        html += '<div class="orn">✦ ✦ ✦</div>';
      }
      html += '<div class="meal"><span class="no">' + p.a + '</span>' + rich(row[1], hlRx) + '</div>';
      if (settings.tf && row[2]) {
        for (var j = 0; j < row[2].length; j++) {
          html += '<div class="tef"><span class="cap">TEFSİR</span>' + rich(row[2][j], hlRx) + '</div>';
        }
      } else if (!settings.tf && row[2]) {
        html += '<div class="endnote">Bu ayetin tefsir notu var (Ayarlar’dan açın)</div>';
      }
      var nx = p.a < s.count ? (s.name + ' ' + (p.a + 1)) : (p.s < 114 ? surah(p.s + 1).name + ' 1' : '');
      html += '<div class="endnote">◀ önceki · sonraki ▶' + (nx ? '<br>' + esc(nx) : '') + '</div>';
      html += '</div>';
      $('view').innerHTML = html;
      $('view').scrollTop = c.state.scroll || 0;
      c.state.scroll = 0;
      store.set('last', [p.s, p.a]);
      pushHistory(p.s, p.a);
    },
    softkeys: function (c) {
      setSoftkeys('Menü', P.on ? (P.paused ? 'Devam' : 'Duraklat') : 'Dinle', '');
    },
    onPlay: function (c, old) {
      var el = $('arc');
      if (el) { if (isPlayingAt(c.params.s, c.params.a)) { el.classList.add('play'); } else { el.classList.remove('play'); } }
      // Okuma takip: kullanıcı çalan ayetteyse sonraki ayete birlikte geç
      if (P.on && old && c.params.s === old[0] && c.params.a === old[1]) { this.goto(c, P.s, P.a); }
    },
    save: function (c) { c.state.scroll = $('view').scrollTop; },
    goto: function (c, s, a) {
      c.params = { s: s, a: a, q: c.params.q };
      c.state.scroll = 0;
      $('view').scrollTop = 0;
      this.render(c);
    },
    step: function (c, d) {
      var p = c.params;
      var s = surah(p.s);
      if (d > 0) {
        if (p.a < s.count) { this.goto(c, p.s, p.a + 1); }
        else if (p.s < 114) { this.goto(c, p.s + 1, 1); }
        else { toast("Kur'an'ın sonu"); }
      } else {
        if (p.a > 1) { this.goto(c, p.s, p.a - 1); }
        else if (p.s > 1) { this.goto(c, p.s - 1, KM.SURAHS[p.s - 2][3]); }
        else { toast("Kur'an'ın başı"); }
      }
    },
    menu: function (c) {
      var self = this;
      var p = c.params;
      var items = audioMenuItems(p.s, p.a, function () {});
      items.push({ label: 'Sayfa görünümü (s. ' + pageOf(p.s, p.a) + ')', fn: function () { go('page', { p: pageOf(p.s, p.a), s: p.s, a: p.a }); } });
      openMenu(refName(p.s, p.a), items.concat([
        { label: 'Ayet ara', fn: function () { go('find', {}); } },
        { label: 'Sûre listesi', fn: function () { go('list', { }); } },
        { label: 'Ayet no gir (tuşlarla)', fn: function () { toast('Ayet numarasını tuşlayın'); } },
        { label: isBookmarked(p.s, p.a) ? 'Yer iminden kaldır' : 'Yer imine ekle', fn: function () { self.bookmark(c); } },
        { label: 'Sûre başına git', fn: function () { self.goto(c, p.s, 1); } },
        { label: 'Yazı boyutu: ' + FS_NAMES[settings.fs], fn: function () { settings.fs = (settings.fs + 1) % 4; saveSettings(); self.render(c); } },
        { label: settings.ar ? 'Arapça metni gizle' : 'Arapça metni göster', fn: function () { settings.ar = !settings.ar; saveSettings(); self.render(c); } },
        { label: settings.tf ? 'Tefsir notlarını gizle' : 'Tefsir notlarını göster', fn: function () { settings.tf = !settings.tf; saveSettings(); self.render(c); } },
        { label: 'Ana sayfa', fn: function () { home(); } }
      ]));
    },
    bookmark: function (c) {
      var on = toggleBookmark(c.params.s, c.params.a);
      toast(on ? 'Yer imlerine eklendi' : 'Yer iminden kaldırıldı');
      this.softkeys(c);
    },
    key: function (c, k) {
      var v = $('view');
      var step = Math.max(40, Math.round(v.clientHeight * 0.45));
      if (k === 'ArrowDown') { v.scrollTop += step; return true; }
      if (k === 'ArrowUp') { v.scrollTop -= step; return true; }
      if (k === 'ArrowRight') { this.step(c, 1); return true; }
      if (k === 'ArrowLeft') { this.step(c, -1); return true; }
      if (k === 'Enter') {
        if (P.on) { togglePause(); } else { playFrom('ayah', c.params.s, c.params.a); }
        this.softkeys(c);
        return true;
      }
      if (k === 'SoftLeft' || k === 'SoftRight') { this.menu(c); return true; }
      if (/^[0-9]$/.test(k)) {
        var self = this, s = c.params.s;
        startJump('Ayet no (' + surah(s).name + ')', k, surah(s).count, function (n) { self.goto(c, s, n); });
        return true;
      }
      return false;
    }
  };

  // ---------- Kelime ara ----------
  VIEWS.search = {
    render: function (c) {
      setHeader('Kelime Ara', '');
      $('view').innerHTML = '<div class="inbox nav"><input id="q" type="text" placeholder="örn: sabır" autocomplete="off"></div>' +
        '<div class="hint">Meal ve tefsir notlarında arar. Birden çok kelime yazarsanız hepsini içeren ayetler gelir.</div>' +
        '<div id="sstat"></div><div id="res"></div>';
      var inp = $('q');
      inp.value = c.state.q || '';
      c.results = c.state.results || [];
      c.list = new NavList($('view'), 0);
      var selfS = this;
      inp.addEventListener('change', function () { if (cur === c && inp.value.replace(/\s/g, '')) { blurInput(); selfS.run(c); } });
      if (c.results.length && c.state.done) {
        this.drawResults(c, c.state.idx || 0);
        this.status(c, c.state.statusText || '');
      }
      this.softkeys(c);
    },
    softkeys: function (c) {
      var onInput = c.list.idx === 0;
      setSoftkeys(onInput ? 'Temizle' : '', onInput ? 'Ara' : 'Aç', 'Ana sayfa');
    },
    status: function (c, txt, frac) {
      c.state.statusText = txt;
      var h = '<div class="status">' + esc(txt) + '</div>';
      if (frac !== undefined && frac < 1) { h += '<div class="loadbar"><div style="width:' + Math.round(frac * 100) + '%"></div></div>'; }
      $('sstat').innerHTML = h;
    },
    save: function (c) {
      c.state.q = $('q') ? $('q').value : '';
      c.state.idx = c.list.idx;
      c.state.results = c.results;
    },
    leave: function (c) { c.abort = true; },
    run: function (c) {
      var q = $('q').value;
      var toks = tokenize(q);
      if (!toks.length) { toast('En az 2 harfli bir kelime yazın'); return; }
      c.abort = false;
      c.results = [];
      c.state.done = false;
      $('res').innerHTML = '';
      c.list = new NavList($('view'), 0);
      var rxs = [], pats = [];
      for (var i = 0; i < toks.length; i++) {
        var pt = tokenPattern(toks[i]);
        pats.push(pt);
        rxs.push(wordRx([pt], 'i'));
      }
      var hl = wordRx(pats, 'gi');
      var first = wordRx(pats, 'i');
      var LIMIT = 300;
      var self = this;
      var n = 1;
      var token = {};
      c.token = token;
      self.status(c, 'Aranıyor…', 0);
      function nextSurah() {
        if (c.abort || cur !== c || c.token !== token) { return; }
        if (n > 114 || c.results.length >= LIMIT) { finish(); return; }
        loadSurah(n, function (d) {
          if (c.abort || cur !== c || c.token !== token) { return; }
          if (d) {
            for (var a = 0; a < d.rows.length && c.results.length < LIMIT; a++) {
              var row = d.rows[a];
              var meal = row[1], notes = row[2] ? row[2].join('\n') : '';
              var all = meal + '\n' + notes;
              var ok = true;
              for (var t = 0; t < rxs.length; t++) { if (!rxs[t].test(all)) { ok = false; break; } }
              if (ok) {
                var inMeal = first.test(meal);
                c.results.push({ s: n, a: a + 1, src: inMeal ? 'Meal' : 'Tefsir', snip: self.snip(inMeal ? meal : notes, first) });
              }
            }
          }
          if (n % 6 === 0 || n === 114) {
            self.status(c, 'Aranıyor… ' + n + '/114 sûre · ' + c.results.length + ' sonuç', n / 114);
          }
          n++;
          setTimeout(nextSurah, 0);
        });
      }
      function finish() {
        c.state.done = true;
        var txt = c.results.length ? (c.results.length >= LIMIT ? 'İlk ' + LIMIT + ' sonuç gösteriliyor' : c.results.length + ' ayet bulundu') : 'Sonuç bulunamadı';
        self.status(c, txt);
        c.hlSource = pats.join('|');
        self.drawResults(c, c.results.length ? 1 : 0);
        if (c.results.length) { $('view').scrollTop = 0; }
      }
      c.hlSource = pats.join('|');
      c.hl = hl;
      nextSurah();
    },
    snip: function (text, rx) {
      var t = stripMarks(text).replace(/\s+/g, ' ');
      var m = rx.exec(t);
      var start = m ? Math.max(0, matchStart(m) - 30) : 0;
      var s = t.substring(start, start + 110);
      return (start > 0 ? '…' : '') + s + (start + 110 < t.length ? '…' : '');
    },
    drawResults: function (c, idx) {
      var src = c.hlSource || c.state.hlSource;
      var hl = src ? wordRx([src], 'gi') : null;
      c.state.hlSource = c.hlSource || c.state.hlSource;
      var html = '';
      for (var i = 0; i < c.results.length; i++) {
        var r = c.results[i];
        html += '<div class="li nav"><span class="badge"><i></i><i class="r"></i><b>' + r.s + '</b></span><div class="tx">' +
          '<div class="t1">' + esc(surah(r.s).name + ' ' + r.a) + '</div>' +
          '<div class="t2">' + esc(r.s + ':' + r.a + ' · ' + r.src) + '</div>' +
          '<div class="t3">' + rich(r.snip, hl) + '</div></div></div>';
      }
      $('res').innerHTML = html;
      c.list = new NavList($('view'), idx || 0);
      this.softkeys(c);
    },
    key: function (c, k) {
      if (k === 'ArrowDown') { c.list.move(1); this.softkeys(c); return true; }
      if (k === 'ArrowUp') { c.list.move(-1); this.softkeys(c); return true; }
      if (k === 'Enter') {
        if (c.list.idx === 0) { return 'native'; }
        var r = c.results[c.list.idx - 1];
        if (r) { go('verse', { s: r.s, a: r.a, q: $('q').value }); }
        return true;
      }
      if (k === 'SoftLeft') {
        if (c.list.idx === 0) {
          c.abort = true;
          $('q').value = ''; c.results = []; c.state.done = false;
          $('res').innerHTML = ''; $('sstat').innerHTML = '';
          c.list = new NavList($('view'), 0);
        }
        return true;
      }
      if (k === 'SoftRight') { c.abort = true; home(); return true; }
      if (k === 'Backspace') {
        if (c.list.idx === 0 && $('q').value !== '') { return 'native'; }
        c.abort = true;
        back();
        return true;
      }
      if (c.list.idx === 0) { return 'native'; }
      return false;
    }
  };

  // ---------- Yer imleri ----------
  VIEWS.bm = {
    render: function (c) {
      var b = bookmarks();
      setHeader('Yer İmleri', b.length ? String(b.length) : '');
      if (!b.length) {
        $('view').innerHTML = '<div class="empty">Henüz yer imi yok.<br>Ayet okurken Menü → “Yer imine ekle” ile ekleyebilirsiniz.</div>';
        c.list = new NavList($('view'), 0);
        this.softkeys(c);
        return;
      }
      var html = '';
      for (var i = 0; i < b.length; i++) {
        var s = surah(b[i][0]);
        html += '<div class="li nav"><span class="badge"><i></i><i class="r"></i><b>' + s.n + '</b></span><div class="tx">' +
          '<div class="t1">' + esc(s.name + ' ' + b[i][1] + '. ayet') + '</div><div class="t3" id="bms' + i + '">…</div></div></div>';
      }
      $('view').innerHTML = html;
      c.list = new NavList($('view'), Math.min(c.state.idx || 0, b.length - 1));
      this.softkeys(c);
      // Önizleme metinleri
      var k = 0;
      function fill() {
        if (k >= b.length || cur !== c) { return; }
        var idx = k, ref = b[k];
        loadSurah(ref[0], function (d) {
          var el = $('bms' + idx);
          if (el && d && d.rows[ref[1] - 1]) { el.textContent = snippet(d.rows[ref[1] - 1][1], 80); }
          k++;
          setTimeout(fill, 0);
        });
      }
      fill();
    },
    softkeys: function () {
      var has = bookmarks().length > 0;
      setSoftkeys(has ? 'Sil' : '', has ? 'Aç' : '', 'Ana sayfa');
    },
    save: function (c) { c.state.idx = c.list.idx; },
    key: function (c, k) {
      var b = bookmarks();
      if (k === 'ArrowUp') { c.list.move(-1); return true; }
      if (k === 'ArrowDown') { c.list.move(1); return true; }
      if (k === 'Enter' && b.length) { var r = b[c.list.idx]; go('verse', { s: r[0], a: r[1] }); return true; }
      if (k === 'SoftLeft' && b.length) {
        var x = b[c.list.idx];
        toggleBookmark(x[0], x[1]);
        toast('Silindi: ' + refName(x[0], x[1]));
        c.state.idx = Math.max(0, c.list.idx - (c.list.idx >= b.length - 1 ? 1 : 0));
        this.render(c);
        return true;
      }
      if (k === 'SoftRight') { home(); return true; }
      return false;
    }
  };

  // ---------- Ayarlar ----------
  VIEWS.set = {
    rows: function () {
      return [
        ['Yazı boyutu', FS_NAMES[settings.fs]],
        ['Arapça metin', settings.ar ? 'Göster' : 'Gizle'],
        ['Tefsir notları', settings.tf ? 'Göster' : 'Gizle'],
        ['Meal açıklamaları', settings.ex ? 'Renkli' : 'Düz'],
        ['Kâri', recName()],
        ['Ayet tekrarı', REPS[settings.rp] + ' kez'],
        ['Sayfa/sûre bitince', settings.ct ? 'Devam et' : 'Dur'],
        ['Sayfada meal', settings.pm ? 'Göster' : 'Gizle'],
        ['Geçmişi temizle', ''],
        ['Yer imlerini temizle', '']
      ];
    },
    render: function (c) {
      setHeader('Ayarlar', '');
      var rows = this.rows();
      var html = '';
      for (var i = 0; i < rows.length; i++) {
        html += '<div class="li nav set"><div class="tx"><div class="t1">' + esc(rows[i][0]) + '</div></div>' +
          (rows[i][1] ? '<span class="val">' + esc(rows[i][1]) + '</span>' : '') + '</div>';
      }
      html += '<div class="verse"><div class="sec">Önizleme</div><div class="meal"><span class="no">1</span>O Rahmân ve O Rahîm <span class="ex">(olan)</span> Allâh’ın ismiyle!</div></div>';
      $('view').innerHTML = html;
      c.list = new NavList($('view'), c.state.idx || 0);
      this.softkeys(c);
    },
    softkeys: function () { setSoftkeys('', 'Değiştir', 'Ana sayfa'); },
    save: function (c) { c.state.idx = c.list.idx; },
    change: function (c, dir) {
      var i = c.list.idx;
      if (i === 0) { settings.fs = (settings.fs + (dir < 0 ? 3 : 1)) % 4; }
      else if (i === 1) { settings.ar = !settings.ar; }
      else if (i === 2) { settings.tf = !settings.tf; }
      else if (i === 3) { settings.ex = !settings.ex; }
      else if (i === 4) {
        if (dir === 0) { var selfR = this; pickReciter(function () { selfR.render(c); }); return; }
        settings.rc = (settings.rc + (dir < 0 ? RECITERS.length - 1 : 1)) % RECITERS.length;
      }
      else if (i === 5) { settings.rp = (settings.rp + (dir < 0 ? REPS.length - 1 : 1)) % REPS.length; paintPlayer(); }
      else if (i === 6) { settings.ct = !settings.ct; }
      else if (i === 7) { settings.pm = !settings.pm; }
      else if (i === 8) { store.set('hist', []); store.set('last', null); store.set('page', 0); toast('Geçmiş temizlendi'); }
      else if (i === 9) {
        var self = this;
        openMenu('Yer imleri silinsin mi?', [
          { label: 'Evet, hepsini sil', fn: function () { store.set('bm', []); toast('Yer imleri silindi'); self.render(c); } },
          { label: 'Vazgeç', fn: function () {} }
        ]);
        return;
      }
      saveSettings();
      c.state.idx = i;
      this.render(c);
    },
    key: function (c, k) {
      if (k === 'ArrowUp') { c.list.move(-1); return true; }
      if (k === 'ArrowDown') { c.list.move(1); return true; }
      if (k === 'Enter') { this.change(c, this.rows()[c.list.idx][0] === 'Kâri' ? 0 : 1); return true; }
      if (k === 'ArrowRight') { this.change(c, 1); return true; }
      if (k === 'ArrowLeft') { this.change(c, -1); return true; }
      if (k === 'SoftRight') { home(); return true; }
      return false;
    }
  };

  // ---------- Hakkında ----------
  VIEWS.about = {
    render: function (c) {
      setHeader('Hakkında', '');
      $('view').innerHTML = '<div class="about"><h2>Kur’an-ı Mecid</h2>' +
        '<p>114 sûre, 6236 ayet: Arapça metin, Türkçe meal ve tefsir notları. Ayet, sayfa ve sûre dinleme.</p>' +
        '<p><b>Kaynak:</b> kuranimecid.com — Müeddid Mahmut Efendi Vakfı tarafından hazırlanan meal ve tefsir. Kişisel kullanım içindir.</p>' +
        '<p><b>Tuşlar</b><br>Sol tuş: Menü (dinleme seçenekleri)<br>Orta tuş: dinle / duraklat<br>◀ ▶ önceki / sonraki ayet (sayfada: sayfa)<br>▲ ▼ metni kaydır<br>Rakamlar: ayet / sayfa no ile atla<br>Sağ tuş: geri</p>' +
        '<p><b>Sesler:</b> everyayah.com ayet ayet kayıtları (internet gerekir). <b>Sayfa düzeni:</b> Medine mushafı, Tanzil (tanzil.net) verisi.</p>' +
        '<p><b>Arapça yazı tipi:</b> Scheherazade New (SIL, OFL lisansı).</p>' +
        '<p>Cloud Phone sürümü 1.1.0</p></div>';
      c.list = new NavList($('view'), 0);
      this.softkeys(c);
    },
    softkeys: function () { setSoftkeys('', '', 'Ana sayfa'); },
    key: function (c, k) {
      var v = $('view');
      if (k === 'ArrowDown') { v.scrollTop += 60; return true; }
      if (k === 'ArrowUp') { v.scrollTop -= 60; return true; }
      if (k === 'SoftRight') { home(); return true; }
      return false;
    }
  };

  // ------------------------------------------------------------------
  // Tuş yönetimi
  // ------------------------------------------------------------------
  var KEY_ALIAS = { F1: 'SoftLeft', F2: 'SoftRight', Accept: 'Enter', BrowserBack: 'Backspace', Left: 'ArrowLeft', Right: 'ArrowRight', Up: 'ArrowUp', Down: 'ArrowDown' };

  // Sol tuş menüsü: ekranın kendi menüsü yoksa ortak menü
  function lskMenu() {
    if (!cur) { return; }
    if (cur.view.menu) { cur.view.menu(cur); return; }
    var items = [], LBL = { Ara: 'Ayet ara', Temizle: 'Yazıyı temizle', Sil: 'Yer imini sil' };
    if (SK.l) { items.push({ label: LBL[SK.l] || SK.l, fn: function () { cur.view.key(cur, 'SoftLeft'); } }); }
    if (P.on) {
      items.push({ label: P.paused ? '▶ Devam et' : '❚❚ Duraklat', fn: togglePause });
      items.push({ label: '■ Sesi durdur', fn: stopAudio });
      items.push({ label: 'Çalan ayete git', fn: function () { go('verse', { s: P.s, a: P.a }); } });
    }
    if (cur.name !== 'find' && SK.l !== 'Ara') { items.push({ label: 'Ayet ara', fn: function () { go('find', {}); } }); }
    if (cur.name !== 'home') { items.push({ label: 'Ana sayfa', fn: function () { home(); } }); }
    if (items.length) { openMenu('Menü', items); }
  }

  // Sağ tuş (tarayıcı geri) ve Backspace
  function doBack() {
    if (menuState) { closeMenu(); return true; }
    if (jumpState) { closeJump(); return true; }
    if (cur && cur.view.leave) { /* back() çağırır */ }
    if (back()) { return true; }
    if (P.on) { stopAudio(); toast('Ses durduruldu'); return true; }
    return false;
  }

  // Geçmiş kaydı: uygulama içinde geri gidilecek yer varken bir kayıt tutulur
  var NAV = { armed: false, skip: 0 };
  function atRoot() { return !menuState && !jumpState && !stack.length && !P.on; }
  function arm() { if (NAV.armed) { return; } try { history.pushState({ km: 1 }, ''); NAV.armed = true; } catch (e) { /* */ } }
  function disarm() { if (!NAV.armed) { return; } NAV.armed = false; NAV.skip++; try { history.back(); } catch (e) { NAV.skip--; } }
  function sync() { if (!cur) { return; } if (atRoot()) { disarm(); } else { arm(); } }
  window.addEventListener('popstate', function () {
    if (NAV.skip) { NAV.skip--; return; }
    NAV.armed = false;
    doBack();
    sync();
  });

  function onKey(e) {
    var k = KEY_ALIAS[e.key] || e.key;
    if (k === 'Escape' || k === 'SoftLeft') {
      e.preventDefault();
      blurInput();
      if (menuState) { closeMenu(); } else if (jumpState) { closeJump(); lskMenu(); } else { lskMenu(); }
      sync();
      return;
    }
    if (k === 'SoftRight') { e.preventDefault(); doBack(); sync(); return; }
    if (menuState) { menuKey(k); e.preventDefault(); sync(); return; }
    if (jumpState) {
      if (/^[0-9]$/.test(k)) { /* aşağıda işlenir */ }
      else if (k === 'Enter') { finishJump(); e.preventDefault(); return; }
      else if (k === 'Backspace') {
        jumpState.val = jumpState.val.slice(0, -1);
        if (!jumpState.val) { closeJump(); } else { $('jump').innerHTML = esc(jumpState.label) + '<b>' + esc(jumpState.val) + '</b>'; }
        e.preventDefault();
        return;
      } else { closeJump(); }
    }
    if (!cur) { return; }
    var r = cur.view.key(cur, k);
    if (r === 'native') { return; }
    if (r) { e.preventDefault(); sync(); return; }
    if (k === 'Backspace') {
      if (doBack()) { e.preventDefault(); }
    }
    sync();
  }

  KM.start = function () {
    applySettings();
    $('logo').innerHTML = ICONS.star;
    audio();
    document.addEventListener('keydown', onKey);
    show('home', {});
  };

  // Testler için dışa açılan iç fonksiyonlar
  KM._t = { fold: fold, parseRef: parseRef, tokenize: tokenize, tokenPattern: tokenPattern, rich: rich, go: go, cur: function () { return cur; },
    pageOf: pageOf, pageStart: pageStart, pageEnd: pageEnd, pageAyahs: pageAyahs, juzOfPage: juzOfPage, P: P, audUrl: audUrl, playFrom: playFrom,
    stopAudio: stopAudio, onEnded: onEnded, audio: function () { return audioEl; }, stack: function () { return stack.length; }, NAV: NAV, settings: settings };
})();
