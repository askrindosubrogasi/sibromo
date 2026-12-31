/* Service worker SiBroMo 3.0: aset statis dari cache (buka instan & tahan sinyal lemah), permintaan ke Apps Script selalu ke jaringan.
   Naikkan VERSI setiap kali frontend diperbarui agar cache lama dibersihkan. */
const VERSI = 'sibromo-v3.9.8-1';
const INTI = ['./', './index.html', './tv.html', './hariini.html', './css/style.css', './css/tv.css', './css/hariini.css', './js/config.js', './js/core.js', './js/charts.js', './js/pages-dash.js', './js/analisa.js', './js/pages-ops.js', './js/pages-anggaran.js', './js/pages-rekon.js', './assets/fonts/PlusJakartaSans-latin.woff2', './assets/fonts/PlusJakartaSans-latin-ext.woff2', './assets/fonts/JetBrainsMono-500.woff2', './js/pages-admin.js', './js/tur.js', './js/ai-setup.js', './js/tv.js', './js/hariini.js', './js/laporan-bulanan.js',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-48.png', './icons/favicon-32.png', './icons/favicon.ico',
  './assets/Logo_SiBroMo_2024.png', './assets/Logo_SiBroMo_2024_white.png', './assets/Logo_SiBroMo_mark.png', './assets/Logo_SiBroMo_mark_white.png',
  './assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png', './assets/Logo_Askrindo_5_Logo_Putih.png'];
// ilustrasi kartu pengingat: disimpan bila ada, tidak menggagalkan pemasangan bila belum terunggah
const HIAS = ['hariini', 'belum', 'recov', 'overdue', 'menunggu', 'besok', 'kembali', 'feedback', 'rencana', 'perubahan', 'pipeline', 'tanpa', 'tertunda', 'anggaran', 'kota'].map((n) => './assets/pengingat/' + n + '.webp');
const LAZY = /\/vendor\/|fonts\.(googleapis|gstatic)\.com|cdn\.sheetjs\.com/;

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSI).then((c) => c.addAll(INTI).then(() => Promise.all(HIAS.map((u) => c.add(u).catch(() => { }))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || /script\.google(usercontent)?\.com|nominatim/.test(url.hostname) || url.pathname.endsWith('/js/config.js')) return; // API & config selalu jaringan
  if (url.origin === location.origin && (req.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname)) && !/\/vendor\//.test(url.pathname)) {
    // stale-while-revalidate untuk berkas aplikasi
    e.respondWith(caches.open(VERSI).then((c) => c.match(req, { ignoreSearch: req.mode === 'navigate' }).then((hit) => {
      const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  if (url.origin === location.origin || LAZY.test(req.url)) {
    e.respondWith(caches.open(VERSI).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
  }
});
