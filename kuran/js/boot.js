/* Uygulamayı başlatır (satır içi betik kullanılmaz: KaiOS CSP kuralları). */
(function () {
  'use strict';
  if (!window.KM || !window.KM.SURAHS) {
    document.getElementById('view').innerHTML = '<div class="empty">Veri dosyası yüklenemedi.</div>';
    return;
  }
  window.KM.start();
})();
