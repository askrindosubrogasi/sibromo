/* SiBroMo 3.0 — inti frontend: API (SWR cache + dedupe + batch), sesi, router SPA, tata letak per peran, komponen UI, format angka.
   Semua permintaan ke Apps Script: POST text/plain (bebas preflight CORS). Token sesi dikirim di body, bukan URL. */
(function () {
  'use strict';
  const W = window, D = document;
  const CFG = W.APP_CONFIG || {};
  const VERSI = '3.9.9';
  // Versi backend minimum yang dibutuhkan frontend ini (lihat CATATAN-PEMBARUAN.md)
  const BACKEND_MIN = '3.9.8';
  const versiKurang = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
  let peringatanVersi = false;

  // ================= Ikon (SVG garis 24px)
  const IC = {
    rekon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 14l2 2 4-4', lifebuoy: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3', reply: 'M9 17l-5-5 5-5M4 12h11a5 5 0 0 1 5 5v2',
    masuk: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3', eyeoff: 'M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.1-5.9M9.9 4.2A9.6 9.6 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20',
    compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z',
    calp: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5', calx: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M10 13.5l4 4M14 13.5l-4 4', board: 'M4 4h16v16H4zM9.5 4v11M14.5 4v7',
    alarm: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M3 5.5 6 3M21 5.5 18 3', hourglass: 'M6 2h12M6 22h12M7 2v3l5 6 5-6V2M7 22v-3l5-6 5 6v3', undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', zap: 'M13 2 4 14h7l-1 8 9-12h-7z',
    approve: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM8 12l3 3 5-6', cal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4', pipe: 'M6 2h9l5 5v15H6zM14 2v6h6M9 18v-3M12 18v-6M15 18v-4',
    pin: 'M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M9 21h6M10 17h4v4h-4z',
    tv: 'M3 5h18v12H3zM8 21h8M12 17v4', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    up: 'M12 16V4M7 9l5-5 5 5M4 20h16', down: 'M12 4v12M7 11l5 5 5-5M4 20h16', bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    menu: 'M4 6h16M4 12h16M4 18h16', x: 'M18 6 6 18M6 6l12 12', cl: 'M15 18l-6-6 6-6', cr: 'M9 18l6-6-6-6', cd: 'M6 9l6 6 6-6', plus: 'M12 5v14M5 12h14', plusc: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v8M8 12h8',
    out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', users: 'M17 21a6 6 0 0 0-12 0M11 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21a5 5 0 0 0-4-4.9M16 3.1a4 4 0 0 1 0 7.8',
    wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M16 14h.01', msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
    filter: 'M3 4h18l-7 8.5V19l-4 2v-8.5z', refresh: 'M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    alert: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01', eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    image: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21', gps: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', play: 'M6 4l14 8-14 8z', pause: 'M7 4h3v16H7zM14 4h3v16h-3z', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', trend: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6', db: 'M12 8c5 0 9-1.3 9-3s-4-3-9-3-9 1.3-9 3 4 3 9 3zM21 12c0 1.7-4 3-9 3s-9-1.3-9-3M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5',
    send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z', link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7', copy: 'M9 9h13v13H9zM5 15H2V2h13v3',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', check: 'M20 6 9 17l-5-5', doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5', bank: 'M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', sidebar: 'M3 3h18v18H3zM9 3v18', lipat: 'M11 17l-5-5 5-5M18 17l-5-5 5-5', money: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
    building: 'M4 22V3h11v19M15 9h5v13M8 7h3M8 11h3M8 15h3M18 13h.01M18 17h.01M2 22h20', star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z', sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    chart: 'M3 3v18h18M7 15l4-4 3 3 6-7', more: 'M5 12h.01M12 12h.01M19 12h.01', globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20'
  };
  function ic(n, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IC[n] || IC.info) + '"/></svg>'; }

  // ================= Utilitas & format
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
  const num = (v) => { if (v === '' || v === null || v === undefined) return 0; const n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d,.\-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const ribu = (n) => Math.round(num(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const rp = (n) => (num(n) < 0 ? '-Rp ' : 'Rp ') + ribu(Math.abs(num(n)));
  /** 125000000 → "Seratus dua puluh lima juta rupiah" */
  function terbilang(n) {
    const S = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    const t = (x) => (x < 12 ? S[x] : x < 20 ? t(x - 10) + ' belas' : x < 100 ? t(Math.floor(x / 10)) + ' puluh ' + t(x % 10) : x < 200 ? 'seratus ' + t(x - 100) : x < 1000 ? t(Math.floor(x / 100)) + ' ratus ' + t(x % 100)
      : x < 2000 ? 'seribu ' + t(x - 1000) : x < 1e6 ? t(Math.floor(x / 1000)) + ' ribu ' + t(x % 1000) : x < 1e9 ? t(Math.floor(x / 1e6)) + ' juta ' + t(x % 1e6) : x < 1e12 ? t(Math.floor(x / 1e9)) + ' miliar ' + t(x % 1e9) : t(Math.floor(x / 1e12)) + ' triliun ' + t(x % 1e12));
    const x = Math.floor(Math.abs(num(n))), r = x === 0 ? 'nol' : t(x).replace(/\s+/g, ' ').trim();
    return (num(n) < 0 ? 'Minus ' + r : r.charAt(0).toUpperCase() + r.slice(1)) + ' rupiah';
  }
  const M = (n, d) => (n === null || n === undefined || n === '' ? '–' : (num(n) / 1e9).toFixed(d === undefined ? 1 : d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' M');
  // Rupiah ringkas: < 1 M ditampilkan dalam juta (jt), ≥ 1 M dalam milyar (M)
  const rpPendek = (n) => { const v = num(n), a = Math.abs(v); if (!v) return 'Rp 0'; return (v < 0 ? '-' : '') + (a >= 1e9 ? (a / 1e9).toFixed(2).replace('.', ',') + ' M' : a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : 1).replace('.', ',') + ' jt' : 'Rp ' + ribu(a)); };
  const Mn = (n, d) => (n === null || n === undefined ? '–' : (num(n) / 1e9).toFixed(d === undefined ? 1 : d).replace('.', ','));
  const pct = (x, d) => (x === null || x === undefined || !isFinite(x) ? '–' : (x * 100).toFixed(d === undefined ? 1 : d).replace('.', ',') + '%');
  const signPct = (x) => (x === null || x === undefined ? '–' : (x >= 0 ? '▲ +' : '▼ ') + (x * 100).toFixed(1).replace('.', ',') + '%');
  const signM = (n) => (n === null || n === undefined ? '' : (n >= 0 ? '+' : '-') + (Math.abs(n) / 1e9).toFixed(1).replace('.', ',') + ' M');
  const kelas = (x) => (x === null || x === undefined ? '' : x >= 1 ? 'good' : x >= 0.8 ? 'warn' : 'bad');
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const pd = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
  const ds = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => ds(new Date());
  const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
  const tgl = (s, panjang) => { const d = pd(s); if (!d) return '–'; return (panjang === false ? '' : HARI[d.getDay()] + ', ') + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); };
  const tglS = (s) => { const d = pd(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] : '–'; };
  const waktu = (s) => (s ? tgl(String(s).slice(0, 10), false) + ' · ' + String(s).slice(11, 16) : '–');
  const ymNow = () => today().slice(0, 7);
  const ymLabel = (ym) => BULAN[+ym.slice(5, 7) - 1] + ' ' + ym.slice(0, 4);
  const debounce = (fn, ms) => { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; };
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };

  // ================= Tema
  function temaAwal() { const t = store.get('sb_tema', null) || (W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); D.documentElement.dataset.theme = t; return t; }
  function setTema(t) { D.documentElement.dataset.theme = t; store.set('sb_tema', t); $$('[data-logo]').forEach(logoSwap); W.dispatchEvent(new Event('sb-tema')); }
  // Logo resmi: [tema terang, tema gelap]. 'mark' = simbol SiBroMo untuk sidebar ringkas.
  const LOGO = { sibromo: ['assets/Logo_SiBroMo_2024.png', 'assets/Logo_SiBroMo_2024_white.png'], mark: ['assets/Logo_SiBroMo_mark.png', 'assets/Logo_SiBroMo_mark_white.png'], askrindo: ['assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png', 'assets/Logo_Askrindo_5_Logo_Putih.png'] };
  function logoHtml(kind, h, cls) { return '<span class="lg' + (cls ? ' ' + cls : '') + '" data-logo="' + kind + '" data-h="' + (h || 32) + '"></span>'; }
  function logoSwap(el) {
    const k = el.dataset.logo, dark = D.documentElement.dataset.theme === 'dark', src = LOGO[k][dark ? 1 : 0], h = el.dataset.h || 32;
    if (el.dataset.src === src) return; el.dataset.src = src;
    const fb = k === 'sibromo' ? '<span class="wordmark"><span class="mk">S</span><span class="wm-text">SiBroMo</span></span>' : k === 'mark' ? '<span class="wordmark"><span class="mk">S</span></span>' : '<span class="wordmark ask">ASKRINDO</span>';
    const img = new Image(); img.className = 'logo-img'; img.style.height = h + 'px'; img.alt = k === 'askrindo' ? 'Askrindo Insurance' : 'SiBroMo — subrogasi mobile';
    img.onload = () => { el.innerHTML = ''; el.appendChild(img); }; img.onerror = () => { el.innerHTML = fb; }; img.src = src;
    if (!el.innerHTML) el.innerHTML = fb;
  }

  // ================= Sesi
  const Sesi = {
    get token() { return (store.get('sb_sesi', {}) || {}).token || ''; },
    get me() { return (store.get('sb_sesi', {}) || {}).me || null; },
    simpan(token, exp, me) { store.set('sb_sesi', { token, exp, me }); },
    hapus() { store.del('sb_sesi'); Cache.hapusSemua(); },
    valid() { const s = store.get('sb_sesi', {}) || {}; return s.token && s.exp > Date.now(); }
  };

  // ================= API: fetch POST text/plain, SWR cache, dedupe, batch, epoch tulis
  class ApiError extends Error { constructor(m, code, fields) { super(m); this.code = code; this.fields = fields; } }
  let online = true;
  function urlOk() { return CFG.GAS_URL && !/GANTI|XXXX/.test(CFG.GAS_URL); }
  const jeda = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const LAMA = /realisasi\.foto|impor\.|dok\.simpan|laporan\.|datauji\.|lb\.tetapkan|sistem\.rekap|libur\.sinkron|ai\.|analisa\.ai|tur\.tanya/;
  /** opt: baca (boleh diulang otomatis bila jaringan putus), sesudah (daftar baca di eksekusi yang sama), lengkap (kembalikan seluruh respons). */
  async function kirim(action, data, opt) {
    opt = opt || {};
    if (!urlOk()) throw new ApiError('Konfigurasi belum lengkap: isi GAS_URL di js/config.js.', 'CONFIG');
    const isi = Object.assign({}, data || {});
    if (opt.sesudah && opt.sesudah.length) isi._sesudah = opt.sesudah;
    let j;
    for (let coba = 0; ; coba++) {
      const ctrl = W.AbortController ? new AbortController() : null, batas = setTimeout(() => ctrl && ctrl.abort(), LAMA.test(action) ? 300000 : 45000);
      let res;
      try {
        res = await fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: Sesi.token, data: isi }), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined });
      } catch (e) {
        clearTimeout(batas);
        if (opt.baca && coba < 2) { await jeda(600 * (coba + 1)); continue; }          // hanya BACA yang diulang; TULIS tidak pernah diulang diam-diam
        setSync('off'); throw new ApiError(e && e.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.', 'NET');
      }
      try { j = await res.json(); } catch (e) { clearTimeout(batas); setSync('off'); throw new ApiError('Server membalas tidak valid. Pastikan deployment Web App diakses "Siapa saja".', 'BAD'); }
      clearTimeout(batas);
      if (!j.success && j.code === 'BUSY' && coba < 2) { await jeda(800 * (coba + 1)); continue; }   // kunci server penuh: belum ada yang tertulis, aman diulang
      break;
    }
    setSync('ok');
    // backend belum dideploy ulang sebagai "Versi baru" → beri tahu KP sekali per sesi
    if (j.v && versiKurang(j.v, BACKEND_MIN) && !peringatanVersi && Sesi.me) { peringatanVersi = true; console.warn('Backend v' + j.v + ' < ' + BACKEND_MIN); if (Sesi.me.role === 'KP') setTimeout(() => toast('Server masih versi ' + j.v + ', aplikasi butuh ' + BACKEND_MIN + '. Di Apps Script: Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy.', 'bad', 15000), 800); }
    if (!j.success) {
      if (j.code === 'AUTH') { Sesi.hapus(); tampilLogin('Sesi berakhir. Silakan masuk kembali.'); }
      if (j.code === 'MUST_CHANGE') gantiSandiWajib();
      throw new ApiError(j.message || 'Gagal', j.code, j.fields);
    }
    if (j.nq) drainLatar();
    return opt.lengkap ? j : j.data;
  }
  const Cache = {
    mem: {}, epoch: 0,
    k(a, d) { return a + '|' + JSON.stringify(d || {}); },
    lsKey(k) { const me = Sesi.me; return 'sbc_' + (me ? me.username : '-') + '_' + k; },
    get(k) { if (this.mem[k]) return this.mem[k]; const v = store.get(this.lsKey(k), null); if (v) this.mem[k] = v; return v; },
    put(k, v, simpanLokal, sd) { const e = { v, t: Date.now(), ep: this.epoch }; if (sd) e.sd = 1; this.mem[k] = e; if (simpanLokal) { store.set(this.lsKey(k), e); this.idx(k); } },
    idx(k) { const ix = store.get('sbc_idx', []); if (ix.indexOf(this.lsKey(k)) < 0) { ix.push(this.lsKey(k)); while (ix.length > 80) store.del(ix.shift()); store.set('sbc_idx', ix); } },
    hapusSemua() { this.mem = {}; store.get('sbc_idx', []).forEach((k) => store.del(k)); store.set('sbc_idx', []); }
  };
  const inflight = {};
  let antrean = [], jadwalBatch = null;
  const BATCHABLE = /^(beranda|analisa\.unit|jadwal\.list|jadwal\.get|pipeline\.list|pipeline\.get|approval\.list|notif\.list|anggaran\.list|anggaran\.pusat|pengeluaranKP\.list|feedback\.list|realisasi\.list|recov\.get|dok\.list|pagu\.list|user\.list|kinerja\.dashboard|pipeline\.dashboard|lb\.get|prognosa|config\.get|master\.list|libur\.list|datauji\.status|tur\.data|rekon\.list|rekon\.get|tutupbuku\.status|lb\.setelan)$/;
  function antreBatch(action, data) {
    return new Promise((resolve, reject) => {
      antrean.push({ action, data, resolve, reject });
      if (!jadwalBatch) jadwalBatch = setTimeout(async () => {
        const semua = antrean; antrean = []; jadwalBatch = null;
        for (let i = 0; i < semua.length; i += 10) {              // server menerima maks. 10 aksi per batch
          const list = semua.slice(i, i + 10);
          if (list.length === 1) { kirim(list[0].action, list[0].data, { baca: true }).then(list[0].resolve, list[0].reject); continue; }
          kirim('batch', { calls: list.map((x) => ({ action: x.action, data: x.data })) }, { baca: true })
            .then((out) => out.forEach((r, k) => (r && r.success ? list[k].resolve(r.data) : list[k].reject(new ApiError((r && r.message) || 'Gagal', r && r.code)))), (e) => list.forEach((x) => x.reject(e)));
        }
      }, 0);
    });
  }
  /** Baca data: kembalikan cache bila segar (< ttl detik, epoch sama), selain itu ambil dari server (permintaan kembar menumpang). */
  function get(action, data, opt) {
    opt = opt || {};
    if (!opt.latar) rekam(action, data);
    const k = Cache.k(action, data), c = Cache.get(k), ttl = (opt.ttl === undefined ? 20 : opt.ttl) * 1000;
    if (c && c.ep === Cache.epoch) {
      if (!opt.fresh && Date.now() - c.t < ttl) return Promise.resolve(c.v);
      if (opt.fresh && c.sd && Date.now() - c.t < 8000) { c.sd = 0; return Promise.resolve(c.v); }   // baru saja dibaca bersama penyimpanan (_sesudah)
    }
    if (inflight[k]) return inflight[k];
    const ep = Cache.epoch;
    const p = (BATCHABLE.test(action) && !opt.solo ? antreBatch(action, data) : kirim(action, data, { baca: true })).then((v) => { if (!(opt.latar && ep !== Cache.epoch)) Cache.put(k, v, opt.lokal !== false); return v; });
    inflight[k] = p; p.then(() => delete inflight[k], () => delete inflight[k]);
    return p;
  }
  /** SWR: render cache segera (bila ada), lalu render data terbaru. */
  function swr(action, data, render, opt) {
    const k = Cache.k(action, data), c = Cache.get(k), basi = c && c.ep !== Cache.epoch, pg0 = $('#page .pg');
    // basi (dari sebelum penyimpanan) atau filter baru tanpa cache saat halaman sudah berisi: isi lama meredup → tanggapan langsung terlihat
    const pg = basi || (!c && pg0 && !pg0.querySelector('.sk')) ? pg0 : null;
    if (c) { try { render(c.v, true); } catch (e) { console.error(e); } }
    if (pg) pg.classList.add('memuat-ulang');                  // data lama dari sebelum penyimpanan: tampil meredup sampai data baru tiba
    const selesai = () => { if (pg) pg.classList.remove('memuat-ulang'); };
    return get(action, data, Object.assign({ ttl: c && c.ep === Cache.epoch ? 30 : 0 }, opt || {})).then((v) => { selesai(); if (!c || JSON.stringify(c.v) !== JSON.stringify(v)) render(v, false); return v; })
      .catch((e) => { selesai(); if (!c) throw e; toast(e.message, 'bad'); });
  }
  /** Tulis data: 1 perjalanan jaringan. Data halaman yang akan ditampilkan sesudahnya ikut dibaca di eksekusi yang sama (_sesudah)
   *  lalu langsung mengisi cache; cache lain ditandai basi (epoch). opt.ke = halaman tujuan setelah simpan (bila berpindah halaman). */
  async function act(action, data, opt) {
    opt = opt || {};
    const keys = opt.sesudah === false ? [] : (opt.ke ? kunciHalaman(opt.ke) : ((App._rekam && App._rekam.keys) || []).slice(-4));
    const j = await kirim(action, data, { lengkap: true, sesudah: keys });
    Cache.epoch++;
    segarkanMenuLatar();
    (j.sesudah || []).forEach((r, i) => { const q = keys[i]; if (r && r.success && q) Cache.put(Cache.k(q[0], q[1]), r.data, true, true); });
    return j.data;
  }
  // ---- Rekam data yang diminta tiap halaman → dipakai untuk prefetch & _sesudah (kunci persis sama dengan yang dipakai halaman)
  function rekam(action, data) {
    const r = App._rekam; if (!r || r.hal !== App.page || !BATCHABLE.test(action)) return;
    const q = [action, data || {}], s = JSON.stringify(q);
    r.keys = r.keys.filter((x) => JSON.stringify(x) !== s).concat([q]).slice(-4);
    if (!r.detail && Date.now() - r.t0 < 2500 && Sesi.me) {        // permintaan awal halaman daftar (bukan detail/modal) disimpan per pengguna
      const k = 'sbk_' + Sesi.me.username, o = store.get(k, {}), lama = o[r.hal] && o[r.hal].t === r.t0 ? o[r.hal].k : [];
      o[r.hal] = { t: r.t0, k: lama.filter((x) => JSON.stringify(x) !== s).concat([q]).slice(-3) };
      store.set(k, o);
    }
  }
  /** Kunci data halaman: rekaman kunjungan terakhir, atau bawaan halaman (A.pages[x].muat) bila belum pernah dibuka. */
  function kunciHalaman(hal, username) {
    const u = username || (Sesi.me && Sesi.me.username), o = u ? store.get('sbk_' + u, {}) : {};
    if (o[hal] && o[hal].k && o[hal].k.length) return o[hal].k.map((q) => [q[0], q[1]]);
    const pg = App.pages[hal];
    try { return pg && pg.muat && App.boot ? pg.muat() : []; } catch (e) { return []; }
  }
  /** Ambil lebih dulu data halaman (latar, tergabung 1 batch). */
  function prefetch(halList) {
    const daftar = []; halList.forEach((h) => kunciHalaman(h).forEach((q) => { const c = Cache.get(Cache.k(q[0], q[1])); if (!(c && c.ep === Cache.epoch && Date.now() - c.t < 60000)) daftar.push(q); }));
    const lihat = {};
    daftar.filter((q) => { const k = JSON.stringify(q); if (lihat[k]) return false; lihat[k] = 1; return true; }).slice(0, 20).forEach((q) => get(q[0], q[1], { latar: true, ttl: 60 }).catch(() => { }));
  }
  /** Setelah menyimpan, cache menu lain ditandai basi (epoch). Agar menu itu tetap terbuka seketika, data 6 menu teratas
   *  diambil ulang di latar sekali setelah rentetan penyimpanan selesai (jeda ±1,2 dtk, 1 batch). */
  let segarT = null;
  function segarkanMenuLatar() {
    clearTimeout(segarT);
    segarT = setTimeout(() => saatIdle(() => { if (!Sesi.valid() || !App.boot) return; prefetch(menuPeran().map((m) => m[0]).filter((h) => h !== App.page && !/^(tv|tur)$/.test(h)).slice(0, 6)); }, 800), 1200);
  }
  /** Ambil lebih dulu kunci data tertentu saat senggang (mis. bulan sebelumnya / kategori lain di dasbor). */
  function pratinjau(keys) {
    saatIdle(() => keys.forEach((q) => { const c = Cache.get(Cache.k(q[0], q[1])); if (!(c && c.ep === Cache.epoch && Date.now() - c.t < 60000)) get(q[0], q[1], { latar: true, ttl: 60 }).catch(() => { }); }));
  }
  /* ---- Detail instan: daftar pemetaan elemen → [aksi, data]. Diambil lebih dulu saat kursor/jari menyentuh baris,
     dan untuk beberapa baris teratas saat perangkat senggang, sehingga jendela detail terbuka tanpa menunggu server. */
  const DETAIL = [];
  function daftarDetail(sel, kunci) { DETAIL.push({ sel, kunci }); }
  function ambilDetail(q) {
    if (!q || !Sesi.valid()) return;
    const c = Cache.get(Cache.k(q[0], q[1]));
    if (!(c && c.ep === Cache.epoch && Date.now() - c.t < 30000)) get(q[0], q[1], { latar: true, ttl: 30 }).catch(() => { });
  }
  function detailSenggang(root, maks) {
    setTimeout(() => saatIdle(() => {
      if (!root || !root.isConnected) return;
      const qs = [];
      DETAIL.forEach((d) => $$(d.sel, root).slice(0, maks || 6).forEach((t) => { const q = d.kunci(t); if (q) qs.push(q); }));
      qs.slice(0, 10).forEach(ambilDetail);
    }), 700);
  }
  const saatIdle = (fn, ms) => (W.requestIdleCallback ? W.requestIdleCallback(fn, { timeout: ms || 2500 }) : setTimeout(fn, 900));
  /** Bangunkan mesin GAS & isi cache server selagi pengguna mengetik (ping GET tanpa CORS, maks. 1×/4 menit). */
  function hangatkan() {
    if (!urlOk()) return;
    try { const t = +sessionStorage.getItem('sb_hangat') || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem('sb_hangat', String(Date.now())); fetch(CFG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(() => { }); } catch (e) { }
  }
  let drainT = null;
  function drainLatar() { clearTimeout(drainT); drainT = setTimeout(() => { kirim('notif.drain', {}).catch(() => { }); }, 600); }

  // ================= Pemuat pustaka (lazy)
  const _lib = {};
  function muatJs(src) { return _lib[src] || (_lib[src] = new Promise((ok, no) => { const s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete _lib[src]; no(new Error('Gagal memuat ' + src)); }; D.head.appendChild(s); })); }
  function muatCss(href) { if ($('link[href="' + href + '"]')) return; const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = href; D.head.appendChild(l); }
  const Lib = {
    aiSetup: () => (W.AiSetup ? Promise.resolve(W.AiSetup) : muatJs('js/ai-setup.js').then(() => W.AiSetup)),
    xlsx: () => (W.XLSX ? Promise.resolve(W.XLSX) : muatJs('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js').catch(() => muatJs('vendor/xlsx.full.min.js')).then(() => W.XLSX)),
    pdf: () => (W.jspdf && W.jspdf.jsPDF.API.autoTable ? Promise.resolve(W.jspdf) : muatJs('vendor/jspdf.umd.min.js').then(() => muatJs('vendor/jspdf.plugin.autotable.min.js')).then(() => W.jspdf)),
    leaflet: () => { muatCss('vendor/leaflet.css'); return W.L ? Promise.resolve(W.L) : muatJs('vendor/leaflet.js').then(() => { W.L.Icon.Default.imagePath = 'vendor/images/'; return W.L; }); },
    pptx: () => (W.PptxGenJS ? Promise.resolve(W.PptxGenJS) : muatJs('vendor/pptxgen.bundle.js').then(() => W.PptxGenJS)),
    lapBulanan: () => (W.LaporanBulanan ? Promise.resolve(W.LaporanBulanan) : muatJs('js/laporan-bulanan.js').then(() => W.LaporanBulanan)),
    exifr: () => (W.exifr ? Promise.resolve(W.exifr) : muatJs('vendor/exifr.lite.umd.js').then(() => W.exifr))
  };

  // ================= UI dasar
  function toast(msg, tipe, ms) {
    let box = $('.toasts'); if (!box) { box = D.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); D.body.appendChild(box); }
    const t = D.createElement('div'); t.className = 'toast ' + (tipe || ''); t.innerHTML = (tipe === 'good' ? ic('check', 'sm') : tipe === 'bad' ? ic('alert', 'sm') : ic('info', 'sm')) + '<span>' + esc(msg) + '</span>';
    box.appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, ms || (tipe === 'bad' ? 5200 : 2800));
  }
  function modal(o) {
    const ov = D.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h2></h2><button class="icon-btn" data-x aria-label="Tutup">' + ic('x') + '</button></div><div class="modal-b"></div>' + (o.foot === false ? '' : '<div class="modal-f"></div>') + '</div>';
    $('h2', ov).textContent = o.title || '';
    const b = $('.modal-b', ov); if (typeof o.body === 'string') b.innerHTML = o.body; else if (o.body) b.appendChild(o.body);
    const f = $('.modal-f', ov); if (f) { if (typeof o.foot === 'string') f.innerHTML = o.foot; else if (o.foot) f.appendChild(o.foot); else f.innerHTML = '<button class="btn" data-x>Tutup</button>'; }
    const close = () => { ov.remove(); D.removeEventListener('keydown', esck); if (o.onClose) o.onClose(); };
    const esck = (e) => { if (e.key === 'Escape') close(); };
    ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('[data-x]')) close(); });
    D.addEventListener('keydown', esck); D.body.appendChild(ov);
    const first = $('input,select,textarea', b); if (first && !o.noFocus && W.innerWidth > 767) setTimeout(() => first.focus(), 50);
    return { el: ov, body: b, foot: f, close };
  }
  function konfirmasi(judul, pesan, ok, bahaya) {
    return new Promise((res) => {
      const m = modal({ title: judul, size: 'narrow', body: '<p style="margin:0">' + pesan + '</p>', foot: '<button class="btn" data-x>Batal</button><button class="btn ' + (bahaya ? 'danger' : 'pri') + '" data-ok>' + esc(ok || 'Ya, lanjutkan') + '</button>', onClose: () => res(false) });
      $('[data-ok]', m.el).onclick = () => { m.el.remove(); res(true); };
    });
  }
  /** Minta teks (mis. alasan/catatan). wajib = tidak boleh kosong. */
  function mintaTeks(judul, label, wajib, okLabel, extraHtml) {
    return new Promise((res) => {
      const m = modal({ title: judul, size: 'narrow', body: (extraHtml || '') + '<div class="fld"><label>' + esc(label) + (wajib ? ' <span class="req">*</span>' : '') + '</label><textarea class="inp" rows="3"></textarea><div class="msg"></div></div>', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>' + esc(okLabel || 'Simpan') + '</button>', onClose: () => res(null) });
      $('[data-ok]', m.el).onclick = () => { const v = $('textarea', m.el).value.trim(); if (wajib && !v) { $('.fld', m.el).classList.add('err'); $('.msg', m.el).textContent = label + ' wajib diisi.'; return; } const extra = {}; $$('[data-ex]', m.el).forEach((x) => (extra[x.dataset.ex] = x.value)); m.el.remove(); res(extraHtml ? { teks: v, extra } : v); };
    });
  }
  function sibuk(btn, on) { if (!btn) return; btn.classList.toggle('loading', on); btn.disabled = on; }
  const skel = (n) => '<div class="card pad">' + Array.from({ length: n || 4 }, (_, i) => '<div class="sk l" style="width:' + (90 - i * 12) + '%"></div>').join('') + '</div>';
  const kosong = (judul, ket, aksi) => '<div class="empty">' + ic('list') + '<b>' + esc(judul) + '</b><div>' + (ket || '') + '</div>' + (aksi ? '<div class="mt">' + aksi + '</div>' : '') + '</div>';
  const pill = (t, k) => '<span class="pill ' + (k || '') + '">' + esc(t) + '</span>';
  const stPill = (s) => '<span class="pill st-' + String(s || '').replace(/\s+/g, '') + '">' + esc(s) + '</span>';
  const katPill = (kode) => { const p = prod(kode); const k = p ? (String(p.Kategori).indexOf('NON') === 0 ? 'non' : 'kur') : (/^KUR/.test(kode) ? 'kur' : 'non'); return pill(p ? p.Nama_Produk : kode, k); };
  function prod(k) { return ((App.boot && App.boot.produk) || []).filter((p) => p.Produk_Code === k)[0] || null; }
  function unitNama(k) { const u = ((App.boot && App.boot.units) || []).filter((x) => x.Kode_Unit === k)[0]; return u ? (u.Nama_Singkat || u.Nama_Unit) : k; }

  // ================= Form builder
  /** fields: [{k,label,type,req,opts:[[v,l]],help,full,min,max,step,ph,rows,readonly,when,section}] */
  function buatForm(fields, nilai, opt) {
    opt = opt || {};
    const el = D.createElement('div'); el.className = 'fgrid'; const v = Object.assign({}, nilai || {});
    const render = () => {
      const tetap = {}; fields.forEach((f) => { if (f.tetap) tetap[f.k] = $('[data-custom="' + f.k + '"]', el); });   // tetap: elemen custom (mis. peta) dipakai ulang, tidak dimuat lagi
      el.innerHTML = fields.map((f) => {
        if (f.when && !f.when(v)) return '';
        if (f.section) return '<div class="fsec">' + (f.icon ? ic(f.icon, 'sm') : '') + esc(f.section) + '</div>';
        const id = 'f_' + f.k.replace(/\W/g, '_'), val = v[f.k] === undefined || v[f.k] === null ? '' : v[f.k], req = typeof f.req === 'function' ? f.req(v) : f.req;
        let inp;
        if (f.type === 'select') inp = '<select class="inp" id="' + id + '" data-k="' + f.k + '"' + (f.readonly ? ' disabled' : '') + '><option value="">' + esc(f.ph || 'Pilih…') + '</option>' + (typeof f.opts === 'function' ? f.opts(v) : f.opts || []).map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
        else if (f.type === 'textarea') inp = '<textarea class="inp" id="' + id + '" data-k="' + f.k + '" rows="' + (f.rows || 3) + '" placeholder="' + esc(f.ph || '') + '"' + (f.readonly ? ' readonly' : '') + '>' + esc(val) + '</textarea>';
        else if (f.type === 'opts') inp = '<div class="opts" data-opts="' + f.k + '">' + (typeof f.opts === 'function' ? f.opts(v) : f.opts).map((o) => '<button type="button" data-v="' + esc(o[0]) + '" class="' + (String(o[0]) === String(val) ? 'on' : '') + '">' + esc(o[1]) + '</button>').join('') + '</div>';
        else if (f.type === 'multi') { const pil = String(val).split(/\s*,\s*/).filter(String); inp = '<div class="opts multi" data-multi="' + f.k + '" role="group" aria-label="' + esc(f.label) + '">' + (typeof f.opts === 'function' ? f.opts(v) : f.opts).map((o) => '<button type="button" role="checkbox" aria-checked="' + (pil.indexOf(String(o[0])) > -1) + '" data-v="' + esc(o[0]) + '" class="' + (pil.indexOf(String(o[0])) > -1 ? 'on' : '') + '">' + ic('check', 'sm') + esc(o[1]) + '</button>').join('') + '</div>'; }
        else if (f.type === 'money') inp = '<input class="inp num" inputmode="numeric" id="' + id + '" data-k="' + f.k + '" data-money value="' + (val === '' ? '' : (num(val) < 0 ? '-' : '') + ribu(Math.abs(num(val)))) + '" placeholder="' + esc(f.ph || 'Rp 0') + '"' + (f.readonly ? ' readonly' : '') + '>';
        else if (f.type === 'custom') inp = '<div data-custom="' + f.k + '"></div>';
        else if (f.type === 'check') return '<div class="fld ' + (f.full ? 'full' : '') + '" data-f="' + f.k + '"><label class="chk"><input type="checkbox" data-k="' + f.k + '"' + (val ? ' checked' : '') + '> ' + esc(f.label) + '</label><div class="msg"></div></div>';
        else inp = '<input class="inp' + (f.type === 'number' ? ' num' : '') + '" id="' + id + '" data-k="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(val) + '"' + (f.min !== undefined ? ' min="' + f.min + '"' : '') + (f.max !== undefined ? ' max="' + f.max + '"' : '') + (f.step ? ' step="' + f.step + '"' : '') + ' placeholder="' + esc(f.ph || '') + '"' + (f.readonly ? ' readonly' : '') + (f.type === 'number' ? ' inputmode="decimal"' : '') + ' autocomplete="off">';
        return '<div class="fld ' + (f.full ? 'full' : '') + '" data-f="' + f.k + '"><label for="' + id + '">' + esc(f.label) + (req ? ' <span class="req">*</span>' : '') + '</label>' + inp + (f.help ? '<div class="help">' + f.help + '</div>' : '') + '<div class="msg"></div></div>';
      }).join('');
      fields.forEach((f) => { if (f.type === 'custom' && (!f.when || f.when(v))) { const box = $('[data-custom="' + f.k + '"]', el); if (box && tetap[f.k]) box.replaceWith(tetap[f.k]); else if (box && f.render) f.render(box, v, api); } });
    };
    // Gambar ulang bila ada field bersyarat (when). opt.picu = hanya field ini yang memicu; fokus dikembalikan agar tab/ketik tidak terputus.
    const ulang = (k) => {
      if (!fields.some((x) => x.when) || (opt.picu && opt.picu.indexOf(k) < 0)) return false;
      const a = D.activeElement, fokus = opt.picu && a && el.contains(a) ? a.dataset.k : '';
      render();
      if (fokus) { const i = $('[data-k="' + fokus + '"]', el); if (i) i.focus({ preventScroll: true }); }
      return true;
    };
    const segarkanWajib = () => fields.forEach((f) => { if (typeof f.req !== 'function') return; const lb = $('[data-f="' + f.k + '"] > label', el); if (!lb) return; const r = !!f.req(v), ada = $('.req', lb); if (r && !ada) lb.insertAdjacentHTML('beforeend', ' <span class="req">*</span>'); else if (!r && ada) ada.remove(); });
    const api = {
      el, v,
      get(k) { return v[k]; },
      set(k, x, rerender) { v[k] = x; if (rerender) { render(); } else { const i = $('[data-k="' + k + '"]', el); if (i) { if (i.dataset.money !== undefined) i.value = x === '' || x === null || x === undefined ? '' : ribu(x); else if (i.type === 'checkbox') i.checked = !!x; else i.value = x; } } },
      values() { return Object.assign({}, v); },
      errors(map) { $$('.fld', el).forEach((f) => { f.classList.remove('err'); const m = $('.msg', f); if (m) m.textContent = ''; }); let first = null; Object.keys(map || {}).forEach((k) => { const f = $('[data-f="' + k + '"]', el); if (f) { f.classList.add('err'); $('.msg', f).textContent = map[k]; first = first || f; } }); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      validate() {
        const e = {};
        fields.forEach((f) => { if (!f.k || f.section || (f.when && !f.when(v))) return; const req = typeof f.req === 'function' ? f.req(v) : f.req; const x = v[f.k]; if (req && (x === '' || x === undefined || x === null || (f.type === 'money' && !num(x) && f.positif))) e[f.k] = f.label + ' wajib diisi.'; if (f.check) { const m = f.check(x, v); if (m) e[f.k] = m; } });
        api.errors(e); return !Object.keys(e).length;
      },
      render
    };
    el.addEventListener('input', (e) => {
      const i = e.target.closest('[data-k]'); if (!i) return;
      if (i.dataset.money !== undefined) { const neg = /^-/.test(i.value.trim()); const raw = i.value.replace(/[^\d]/g, ''); v[i.dataset.k] = raw ? (neg ? -1 : 1) * Number(raw) : ''; const pos = i.value.length - i.selectionStart; i.value = raw ? (neg ? '-' : '') + ribu(raw) : (neg ? '-' : ''); try { i.setSelectionRange(i.value.length - pos, i.value.length - pos); } catch (x) { } }
      else v[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value;
      const f = fields.filter((x) => x.k === i.dataset.k)[0];
      const fe = i.closest('.fld'); if (fe) { fe.classList.remove('err'); const m = $('.msg', fe); if (m) m.textContent = ''; }
      if (f && f.onChange) f.onChange(v[i.dataset.k], v, api);
      if (e.type === 'change' || i.tagName === 'SELECT' || i.type === 'checkbox') ulang(i.dataset.k);
    });
    el.addEventListener('change', (e) => { const i = e.target.closest('select[data-k],input[type=checkbox][data-k],input[type=date][data-k]'); if (!i) return; v[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; const f = fields.filter((x) => x.k === i.dataset.k)[0]; if (f && f.onChange) f.onChange(v[i.dataset.k], v, api); ulang(i.dataset.k); });
    el.addEventListener('click', (e) => {
      const m = e.target.closest('[data-multi] button'); if (!m) return;
      const k = m.parentNode.dataset.multi, on = !m.classList.contains('on'); m.classList.toggle('on', on); m.setAttribute('aria-checked', String(on));
      v[k] = $$('button.on', m.parentNode).map((x) => x.dataset.v).join(', ');
      const fe = m.closest('.fld'); if (fe) { fe.classList.remove('err'); const ms = $('.msg', fe); if (ms) ms.textContent = ''; }
      const f = fields.filter((x) => x.k === k)[0]; if (f && f.onChange) f.onChange(v[k], v, api);
      if (!ulang(k)) segarkanWajib();
    });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-opts] button'); if (!b) return; const k = b.parentNode.dataset.opts; v[k] = b.dataset.v; $$('button', b.parentNode).forEach((x) => x.classList.toggle('on', x === b)); const f = fields.filter((x) => x.k === k)[0]; if (f && f.onChange) f.onChange(v[k], v, api); if (!ulang(k)) segarkanWajib(); });
    render();
    return api;
  }

  // ================= Tabel (otomatis menjadi kartu di HP)
  /** cols: [{k,l,n(angka),f(row)=>html,cls}] */
  function tabel(cols, rows, opt) {
    opt = opt || {};
    if (!rows || !rows.length) return kosong(opt.kosong || 'Belum ada data', opt.kosongKet || '', opt.kosongAksi);
    return '<div class="tbl-wrap"' + (opt.maxH ? ' style="max-height:' + opt.maxH + 'px"' : '') + '><table class="tbl ' + (opt.cards === false ? '' : 'cards') + (opt.kelas ? ' ' + opt.kelas : '') + '"><thead><tr>' + cols.map((c) => '<th class="' + (c.n ? 'n' : '') + '">' + esc(c.l) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r, i) => '<tr class="' + (opt.klik ? 'click ' : '') + (r._cls || '') + '"' + (opt.klik ? ' data-i="' + i + '"' : '') + (opt.idBaris ? ' data-id="' + esc(opt.idBaris(r)) + '"' : '') + '>' + cols.map((c) => '<td class="' + (c.n ? 'n ' : '') + (c.cls || '') + '" data-l="' + esc(c.l) + '">' + (c.f ? c.f(r, i) : esc(r[c.k])) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  function pager(total, hal, per, onGo) {
    const n = Math.max(1, Math.ceil(total / per)); const id = 'pg' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => { const p = D.getElementById(id); if (!p) return; p.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) onGo(+b.dataset.p); }); });
    return '<div class="pager" id="' + id + '"><span>' + total + ' data · halaman ' + hal + ' dari ' + n + '</span><span class="row"><button class="btn sm" data-p="' + Math.max(1, hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + '>' + ic('cl', 'sm') + '</button><button class="btn sm" data-p="' + Math.min(n, hal + 1) + '"' + (hal >= n ? ' disabled' : '') + '>' + ic('cr', 'sm') + '</button></span></div>';
  }

  // ================= Berkas: baca sebagai base64, unduh
  const keB64 = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(file); });
  function unduhBlob(blob, nama) { const a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  async function bukaBerkas(fileId, simpan) {
    toast('Mengambil berkas…');
    try {
      const f = await get('berkas.ambil', { fileId }, { ttl: 600, lokal: false, solo: true });
      const bin = atob(f.b64), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const blob = new Blob([arr], { type: f.mime });
      if (simpan || !/pdf|image/.test(f.mime)) return unduhBlob(blob, f.nama);
      const url = URL.createObjectURL(blob);
      if (/image/.test(f.mime)) modal({ title: f.nama, size: 'wide', body: '<img src="' + url + '" style="max-width:100%;border-radius:10px;display:block;margin:auto">', foot: '<button class="btn" data-x>Tutup</button>' });
      else { const w = W.open(url, '_blank'); if (!w) unduhBlob(blob, f.nama); }
    } catch (e) { toast(e.message, 'bad'); }
  }
  /** Pilih & unggah PDF (≤ 5 MB) → { fileId, nama }; banyak = true → array hasil (boleh pilih beberapa berkas sekaligus); ekstra = data tambahan, mis. { unit } */
  function pilihPdf(jenis, maksMB, banyak, ekstra) {
    return new Promise((ok) => {
      const i = D.createElement('input'); i.type = 'file'; i.accept = 'application/pdf,.pdf'; i.multiple = !!banyak;
      i.onchange = async () => {
        const files = Array.from(i.files || []), hasil = [];
        for (const f of files) {
          if (f.size > (maksMB || 5) * 1048576) { toast(f.name + ': ukuran melebihi ' + (maksMB || 5) + ' MB.', 'bad'); continue; }
          if (!/pdf$/i.test(f.name) && f.type !== 'application/pdf') { toast(f.name + ': berkas harus PDF.', 'bad'); continue; }
          toast('Mengunggah ' + f.name + '…');
          try { const r = await kirim('berkas.unggah', Object.assign({ jenis, b64: await keB64(f), nama: f.name }, ekstra || {})); hasil.push({ fileId: r.fileId, nama: f.name }); } catch (e) { toast(f.name + ': ' + e.message, 'bad'); }
        }
        if (hasil.length) toast(hasil.length > 1 ? hasil.length + ' PDF terunggah.' : 'PDF terunggah.', 'good');
        ok(banyak ? hasil : hasil[0] || null);
      };
      i.click();
    });
  }

  // ================= Status sinkron & heartbeat
  let syncAt = null;
  function setSync(st) {
    online = st !== 'off';
    const el = $('#sync'); if (!el) return;
    if (st === 'ok') syncAt = new Date();
    el.className = 'sync ' + (st === 'off' ? 'off' : '');
    el.innerHTML = '<i></i><span>' + (st === 'off' ? 'Offline' : 'Tersinkron ' + (syncAt ? String(syncAt.getHours()).padStart(2, '0') + ':' + String(syncAt.getMinutes()).padStart(2, '0') : '') + ' (WIB)') + '</span>';
  }
  let hbT = null;
  function heartbeat() {
    clearTimeout(hbT);
    hbT = setTimeout(async () => {
      if (D.visibilityState === 'visible' && Sesi.valid()) { try { const r = await kirim('hb', {}); if (r && r.badge) setBadge(r.badge); } catch (e) { } }
      heartbeat();
    }, 180000);
  }
  D.addEventListener('visibilitychange', () => { if (D.visibilityState === 'visible' && Sesi.valid() && App.boot) { kirim('hb', {}).then((r) => r && r.badge && setBadge(r.badge)).catch(() => { }); } });

  // ================= Menu per peran
  const MENU = {
    KP: [['beranda', 'Beranda', 'home'], ['kinerja', 'Dashboard Kinerja', 'zap'], ['dashpipe', 'Dashboard Pipeline & Produktivitas', 'chart'], ['persetujuan', 'Persetujuan', 'approve', 'approval'],
      ['jadwal', 'Jadwal Kegiatan', 'cal'], ['realisasi', 'Realisasi Kegiatan', 'pin'], ['rekon', 'Monitoring Rekonsiliasi', 'rekon', 'rekon'], ['pipeline', 'Pipeline Recoveries', 'pipe', 'overdue'], ['anggaran', 'Anggaran', 'wallet'], ['prognosa', 'Prognosa Recoveries', 'trend'], ['leaderboard', 'Leaderboard & Reward', 'trophy'],
      ['feedback', 'Catatan & Feedback', 'msg', 'feedback'], ['laporan', 'Laporan & Unduh', 'down'], ['dokumen', 'Dokumen & SOP', 'book'], ['tur', 'Tur Panduan', 'compass'],
      ['admin', 'Kelola User & Master', 'users'], ['pengaturan', 'Pengaturan', 'gear']],
    RO: [['beranda', 'Beranda', 'home'], ['kinerja', 'Dashboard Kinerja', 'zap'], ['dashpipe', 'Dashboard Pipeline & Produktivitas', 'chart'], ['persetujuan', 'Persetujuan', 'approve', 'approval'],
      ['jadwal', 'Jadwal Kegiatan', 'cal'], ['realisasi', 'Realisasi Kegiatan', 'pin'], ['rekon', 'Monitoring Rekonsiliasi', 'rekon', 'rekon'], ['pipeline', 'Pipeline Recoveries', 'pipe', 'overdue'], ['anggaran', 'Anggaran', 'wallet'], ['leaderboard', 'Leaderboard', 'trophy'], ['feedback', 'Catatan & Feedback', 'msg', 'feedback'],
      ['laporan', 'Laporan & Unduh', 'down'], ['dokumen', 'Dokumen & SOP', 'book'], ['tur', 'Tur Panduan', 'compass'], ['tv', 'Mode TV', 'tv']],
    BO: [['beranda', 'Beranda', 'home'], ['kinerja', 'Dashboard Kinerja', 'zap'], ['recoveries', 'Input Recoveries Harian', 'money'], ['jadwal', 'Jadwal Kegiatan', 'cal', 'kembali'], ['realisasi', 'Realisasi Kegiatan', 'pin'], ['rekon', 'Monitoring Rekonsiliasi', 'rekon', 'rekon'],
      ['pipeline', 'Pipeline Recoveries', 'pipe', 'overdue'], ['anggaran', 'Anggaran', 'wallet'], ['leaderboard', 'Leaderboard', 'trophy'], ['feedback', 'Catatan & Feedback', 'msg', 'feedback'], ['laporan', 'Laporan & Unduh', 'down'],
      ['dokumen', 'Dokumen & SOP', 'book'], ['tur', 'Tur Panduan', 'compass'], ['tv', 'Mode TV', 'tv']]
  };
  const BNAV = [['beranda', 'Beranda', 'home'], ['jadwal', 'Jadwal', 'cal'], ['+', 'Input', 'plusc'], ['pipeline', 'Pipeline', 'pipe'], ['lainnya', 'Lainnya', 'more']];

  // ================= App
  const App = W.App = { boot: null, page: null, pages: {}, params: {}, VERSI };
  function menuPeran() { const me = Sesi.me; if (!me) return []; return MENU[me.role].filter((m) => m[0] !== 'leaderboard' || (App.boot && App.boot.lb && App.boot.lb.menu)); }
  function setBadge(b) {
    if (!b) return; App.badge = b;
    $$('[data-badge]').forEach((el) => { const k = el.dataset.badge, n = b[k] || 0; el.textContent = n > 99 ? '99+' : n; el.hidden = !n; });
    const bell = $('#bellDot'); const tot = (b.approval || 0) + (b.feedback || 0) + (b.kembali || 0) + (Sesi.me && Sesi.me.role !== 'RO' ? b.overdue || 0 : 0);
    if (bell) { bell.textContent = tot > 99 ? '99+' : tot; bell.hidden = !tot; }
  }
  function inisial(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase(); }
  // ================= Menu samping yang bisa dilipat jadi kolom ikon (rail) — 3.9.9
  // Laptop ≥ 1280 px : terbuka ↔ terlipat, isi halaman ikut melebar, pilihan diingat (sb_mini).
  // Tablet 768–1279 px: terlipat; dibuka menimpa isi, menutup sendiri setelah menu dipilih.
  // HP < 768 px      : tersembunyi; dibuka menimpa isi. Tombol « melipatnya jadi kolom ikon yang menetap di kiri (diingat, sb_rel), ditekan lagi = disembunyikan.
  const Menu = {
    timpa: false, RAIL_MIN: 360,
    layar() { return W.innerWidth < 768 ? 'hp' : W.innerWidth < 1280 ? 'tab' : 'pc'; },
    rel() { return this.layar() === 'hp' && W.innerWidth >= this.RAIL_MIN && !!store.get('sb_rel', false); },
    terbuka() { return this.layar() === 'pc' ? !store.get('sb_mini', false) : this.timpa; },
    kelas() { const l = this.layar(), b = this.terbuka(); return { lipat: !b, drawer: l === 'hp' && b, full: l === 'tab' && b, rel: this.rel() }; },
    terap() {
      const app = $('#app'); if (!app) return; const k = this.kelas(), l = this.layar(), b = !k.lipat; Object.keys(k).forEach((c) => app.classList.toggle(c, k[c]));
      const t = $('.header [data-act="sidebar"]'), z = $('.sb-lipat'), nama = b ? 'Lipat menu' : 'Buka menu'; t.setAttribute('aria-expanded', b); t.setAttribute('aria-label', nama); t.title = nama;
      const nz = l !== 'hp' ? nama : b && !k.rel && W.innerWidth >= this.RAIL_MIN ? 'Lipat jadi kolom ikon' : b ? 'Lipat menu' : 'Sembunyikan menu'; z.setAttribute('aria-label', nz); z.dataset.tip = nz; z.title = b ? nz : ''; z.classList.toggle('balik', !b && l !== 'hp'); this.tip(null);
    },
    set(b) { if (this.layar() === 'pc') store.set('sb_mini', !b); else this.timpa = b; this.terap(); },
    alih() { this.set(!this.terbuka()); },
    lipat() { if (this.layar() !== 'hp') return this.alih(); if (this.timpa) { this.timpa = false; store.set('sb_rel', true); } else store.set('sb_rel', false); this.terap(); },
    tutup() { if (this.timpa) { this.timpa = false; this.terap(); } },
    /** Nama menu di samping ikon saat terlipat. ms = tampil sebentar (layar sentuh). */
    tip(el, ms) {
      clearTimeout(this._t); if (this._tip) { this._tip.remove(); this._tip = null; }
      if (!el || !el.dataset.tip || !$('#app.lipat')) return; const q = el.getBoundingClientRect(), n = D.createElement('div'); n.className = 'sb-tip'; n.setAttribute('aria-hidden', 'true'); n.textContent = el.dataset.tip; n.style.left = (q.right + 12) + 'px'; n.style.top = (q.top + q.height / 2) + 'px'; D.body.appendChild(n); this._tip = n; if (ms) this._t = setTimeout(() => this.tip(null), ms);
    },
    /** Menu yang sedang aktif selalu terlihat di daftar (menggulir daftar menunya saja, bukan halaman). */
    tampak() { const n = $('.sb-nav'), a = n && $('.nav-a.on', n); if (!a) return; const y = a.offsetTop - n.offsetTop, z = 26; if (y - z < n.scrollTop) n.scrollTop = y - z; else if (y + a.offsetHeight + z > n.scrollTop + n.clientHeight) n.scrollTop = y + a.offsetHeight + z - n.clientHeight; },
    pasang() {
      const sb = $('#sidebar'), HOVER = W.matchMedia('(hover: hover)').matches, sasaran = (e) => e.target.closest && e.target.closest('[data-tip]'); let sx = 0, sy = 0;
      if (HOVER) { sb.addEventListener('pointerover', (e) => this.tip(sasaran(e))); sb.addEventListener('pointerleave', () => this.tip(null)); }
      sb.addEventListener('focusin', (e) => { const t = sasaran(e); if (t && t.matches(':focus-visible')) this.tip(t); }); sb.addEventListener('focusout', () => this.tip(null)); $('.sb-nav', sb).addEventListener('scroll', () => this.tip(null), { passive: true });
      // HP: geser ke kiri = tutup/sembunyikan, geser kolom ikon ke kanan = buka
      sb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      sb.addEventListener('touchend', (e) => { if (this.layar() !== 'hp') return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = Math.abs(t.clientY - sy); if (Math.abs(dx) < 45 || Math.abs(dx) < 2 * dy) return; if (dx > 0) this.set(true); else if (this.timpa) this.tutup(); else this.lipat(); }, { passive: true });
      sb.addEventListener('transitionend', (e) => { if (e.target === sb && e.propertyName === 'width') this.tampak(); });
      // setelah lebar isi selesai berubah: peta & elemen yang mengukur diri menyesuaikan
      $('.main').addEventListener('transitionend', (e) => { if (e.target === e.currentTarget && e.propertyName === 'margin-left') W.dispatchEvent(new Event('resize')); });
      this.terap();
    }
  };
  ['(max-width: 767px)', '(max-width: 1279px)', '(max-width: ' + (Menu.RAIL_MIN - 1) + 'px)'].forEach((q) => { const m = W.matchMedia(q), f = () => { Menu.timpa = false; Menu.terap(); }; if (m.addEventListener) m.addEventListener('change', f); });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && Menu.timpa && !$('.overlay') && !$('.tur-akar')) { Menu.tutup(); const t = $('.header [data-act="sidebar"]'); if (t) t.focus(); } });
  function renderShell() {
    const me = Sesi.me, root = $('#root');
    const lbl = me.role === 'KP' ? 'Kantor Pusat · KP-Nasional' : me.role === 'RO' ? 'Regional Office · ' + me.unit : 'Branch Office · ' + me.unit;
    const scope = me.role === 'KP' ? 'Kantor Pusat — Nasional' : me.unitNama + ' · ' + me.unit;
    Menu.timpa = false; const km = Menu.kelas();
    root.innerHTML = '<div class="app' + Object.keys(km).filter((c) => km[c]).map((c) => ' ' + c).join('') + (me.role !== 'BO' ? ' nobnav' : '') + '" id="app">' +
      '<aside class="sidebar" id="sidebar"><div class="sb-top">' + logoHtml('sibromo', 40, 'lg-full') + logoHtml('mark', 32, 'lg-mark') + '<span class="chip-ver">3.0</span></div>' +
      '<div class="sb-lip"><div><div class="sb-unit"><div class="k"><i></i>' + esc(lbl) + '</div><div class="v">' + esc(me.unitNama) + '</div></div>' +
      '<div class="sb-sec">' + (me.role === 'KP' ? 'Executive Command' : me.role === 'RO' ? 'Regional Command' : 'Menu Utama') + '</div></div></div><nav class="sb-nav" id="nav" aria-label="Menu">' +
      menuPeran().map((m) => '<a class="nav-a" href="#/' + m[0] + '" data-nav="' + m[0] + '" data-tip="' + esc(m[1]) + '">' + ic(m[2]) + '<span class="lbl">' + esc(m[1]) + '</span>' + (m[3] ? '<span class="badge" data-badge="' + m[3] + '" hidden></span>' : '') + '</a>').join('') +
      '</nav><div class="sb-bot"><a class="nav-a sb-out" data-act="keluar" data-tip="Keluar Sistem">' + ic('out') + '<span class="lbl">Keluar Sistem</span></a><div class="sb-foot"><div class="sb-mk">' + logoHtml('askrindo', 28) + '<span class="t">WIB · v' + VERSI + '</span></div><button class="sb-lipat" type="button" data-act="lipat" aria-controls="sidebar">' + ic('lipat') + '</button></div></div></aside>' +
      '<div class="main"><header class="header"><button class="icon-btn" data-act="sidebar" aria-controls="sidebar" aria-label="Buka menu">' + ic('menu') + '</button>' + logoHtml('sibromo', 28, 'hdr-logo') +
      '<span class="scope-chip"><i></i>' + esc(scope) + '</span><div class="gsearch" id="gs">' + ic('search', 'sm') + '<input id="gsq" placeholder="Cari debitur, No. CL, No. pipeline" autocomplete="off"><div class="res" id="gsr" hidden></div></div>' +
      '<span class="hdr-sp"></span><button class="icon-btn gs-btn" data-act="cari" aria-label="Cari">' + ic('search') + '</button><span class="sync" id="sync"><i></i><span>Menyambung…</span></span>' +
      '<button class="icon-btn" data-act="tema" aria-label="Mode gelap/terang" id="btnTema">' + ic(D.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon') + '</button>' +
      '<div style="position:relative"><button class="icon-btn" data-act="bell" aria-label="Notifikasi">' + ic('bell') + '<span class="dot" id="bellDot" hidden></span></button><div class="bell-panel" id="bellPanel" hidden></div></div>' +
      '<div class="user-box" data-act="akun"><span class="avatar">' + esc(inisial(me.nama)) + '</span><span class="t"><b>' + esc(me.nama) + '</b><span>' + esc(me.role === 'KP' ? 'Divisi Subrogasi KP' : 'PIC ' + me.role + ' · ' + me.unit) + '</span></span>' + ic('cd', 'sm') + '</div></header>' +
      '<main class="content" id="page" tabindex="-1"></main></div>' +
      '<nav class="bnav" id="bnav">' + BNAV.map((b) => '<a href="' + (b[0] === '+' || b[0] === 'lainnya' ? '#' : '#/' + b[0]) + '" data-bn="' + b[0] + '" class="' + (b[0] === '+' ? 'plus' : '') + '">' + ic(b[2]) + '<span>' + b[1] + '</span></a>').join('') + '</nav></div>';
    $$('[data-logo]').forEach(logoSwap); Menu.pasang();
    $('.gs-btn').style.display = W.innerWidth < 1280 ? '' : 'none';
    setSync(syncAt ? 'ok' : 'busy');
    if (App.badge) setBadge(App.badge);
  }
  // klik global
  D.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); const app = $('#app');
    if (app && Menu.timpa && !e.target.closest('#sidebar') && !e.target.closest('.tur-akar') && !(a && a.dataset.act === 'sidebar')) Menu.tutup();
    const bp = $('#bellPanel'); if (bp && !bp.hidden && !e.target.closest('#bellPanel') && !(a && a.dataset.act === 'bell')) bp.hidden = true;
    if (!e.target.closest('#gs')) { const r = $('#gsr'); if (r) r.hidden = true; }
    const bn = e.target.closest('[data-bn]');
    if (bn && (bn.dataset.bn === '+' || bn.dataset.bn === 'lainnya')) { e.preventDefault(); if (bn.dataset.bn === '+') inputCepat(); else Menu.set(true); return; }
    const nv = e.target.closest('.nav-a[href]'); if (nv) { if (Menu.timpa) Menu.tutup(); else if (Menu.rel()) Menu.tip(nv, 1100); }      // HP: kolom ikon tanpa kursor → nama menu tampil sebentar
    if (!a) return;
    const k = a.dataset.act;
    if (k === 'sidebar') Menu.alih();
    else if (k === 'lipat') Menu.lipat();
    else if (k === 'tema') { setTema(D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); a.innerHTML = ic(D.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'); }
    else if (k === 'keluar') keluar();
    else if (k === 'bell') bukaBell();
    else if (k === 'akun') menuAkun();
    else if (k === 'cari') { const g = $('#gs'); g.classList.toggle('open'); if (g.classList.contains('open')) $('#gsq').focus(); }
  });
  D.addEventListener('input', debounce((e) => { if (e.target.id !== 'gsq') return; cariGlobal(e.target.value); }, 300));
  async function cariGlobal(q) {
    const r = $('#gsr'); if (!r) return;
    if (q.trim().length < 2) { r.hidden = true; return; }
    r.hidden = false; r.innerHTML = '<div class="small muted" style="padding:12px">Mencari…</div>';
    try {
      const list = await get('cari', { q: q.trim() }, { ttl: 30, lokal: false, solo: true });
      r.innerHTML = list.length ? list.map((x) => '<a href="#/' + x.jenis + '/' + encodeURIComponent(x.id) + '"><b>' + esc(x.judul) + '</b> ' + pill(x.jenis === 'pipeline' ? 'Pipeline' : 'Jadwal', x.jenis === 'pipeline' ? 'non' : 'navy') + '<div class="small muted">' + esc(x.sub) + ' · ' + esc(x.unit) + '</div></a>').join('') : '<div class="small muted" style="padding:12px">Tidak ditemukan.</div>';
    } catch (e) { r.innerHTML = '<div class="small bad" style="padding:12px">' + esc(e.message) + '</div>'; }
  }
  const PIC_POP = { hariH: ['cal', 'bg-orange'], h1: ['clock', 'bg-info'], kembali: ['alert', 'bg-bad'], overdue: ['alert', 'bg-bad'], approval: ['approve', 'bg-orange'], tertunda: ['clock', 'bg-orange'], feedback: ['msg', 'bg-navy'], reward: ['trophy', 'bg-good'] };
  function popItems(items) {
    return '<div class="pop-list">' + items.map((p) => '<div class="pop-item" data-go="' + esc(p.ke || '') + '"><span class="ic ' + ((PIC_POP[p.jenis] || [])[1] || '') + '">' + ic((PIC_POP[p.jenis] || ['info'])[0], 'sm') + '</span><div><b>' + esc(p.judul) + '</b><div class="small muted">' + esc(p.ket || '') + '</div></div></div>').join('') + '</div>';
  }
  async function bukaBell() {
    const bp = $('#bellPanel'); bp.hidden = !bp.hidden; if (bp.hidden) return;
    const tampil = (r) => { setBadge(r.badge); bp.innerHTML = '<div class="row between" style="margin-bottom:10px"><b>Notifikasi</b><span class="small muted">' + r.items.length + ' item</span></div>' + (r.items.length ? popItems(r.items) : '<div class="empty" style="padding:20px">Tidak ada notifikasi baru.</div>'); };
    bp.onclick = (e) => { const it = e.target.closest('[data-go]'); if (it && it.dataset.go) { bp.hidden = true; location.hash = '#/' + it.dataset.go; } };
    // isi lonceng sudah diambil lebih dulu saat senggang → tampil seketika; data > 15 dtk disegarkan diam-diam
    const c = Cache.get(Cache.k('notif.list', {}));
    if (c && c.ep === Cache.epoch) {
      tampil(c.v);
      if (Date.now() - c.t > 15000) get('notif.list', {}, { ttl: 0 }).then((r) => { if (!bp.hidden && JSON.stringify(r) !== JSON.stringify(c.v)) tampil(r); }).catch(() => { });
      return;
    }
    bp.innerHTML = '<div class="sk l"></div><div class="sk l"></div>';
    try { tampil(await get('notif.list', {}, { ttl: 15 })); } catch (e) { bp.innerHTML = '<div class="bad small">' + esc(e.message) + '</div>'; }
  }
  // ================= Kartu pengingat awal masuk ("Mulai bekerja")
  const PGN_IKON = { rencana: 'calp', perubahan: 'calx', pipeline: 'board', overdue: 'alarm', tanpa: 'calx', tertunda: 'hourglass', anggaran: 'wallet', recov: 'money',
    hariini: 'pin', besok: 'cal', belum: 'clock', kembali: 'undo', menunggu: 'hourglass', feedback: 'msg' };
  // warna & ilustrasi 3D (assets/pengingat/<kunci>.webp) tiap kartu; setiap peran melihat 8 warna berbeda
  const PGN_WARNA = { hariini: 'jingga', rencana: 'jingga', belum: 'mawar', tertunda: 'mawar', recov: 'kuning', overdue: 'merah', menunggu: 'biru', pipeline: 'biru', besok: 'langit', perubahan: 'langit', kembali: 'persik', anggaran: 'toska', feedback: 'ungu', tanpa: 'ungu' };
  function sapaanJam() { const h = new Date().getHours(); return h >= 4 && h < 11 ? 'Selamat Pagi' : h >= 11 && h < 15 ? 'Selamat Siang' : h >= 15 && h < 18 ? 'Selamat Sore' : 'Selamat Malam'; }
  const kunciLewati = () => 'sb_pgn_skip_' + ((Sesi.me || {}).username || '');
  function popupLogin(p, paksa) {
    if (!p || !p.kartu) return;
    const me = Sesi.me, hari = (App.boot && App.boot.today) || today();
    if (!paksa && (sessionStorage.getItem('sb_pop') || store.get(kunciLewati(), '') === hari)) return;
    sessionStorage.setItem('sb_pop', '1');
    const tglTeks = new Date(p.tanggal + 'T12:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    const sub = [p.peran, tglTeks, p.total ? p.total.toLocaleString('id-ID') + ' hal perlu perhatian' : 'Tidak ada yang mendesak'].join(' · ');
    const kartu = p.kartu.map((k, i) => '<button type="button" class="pgn-k w-' + (PGN_WARNA[k.k] || 'biru') + (k.n ? '' : ' nol') + '" data-go="' + esc(k.ke) + '" style="--i:' + i + '">' +
      '<span class="top"><span class="ik">' + ic(PGN_IKON[k.k] || 'info') + '</span><span class="tag">' + esc(k.tag) + '</span></span>' +
      '<span class="n" data-n="' + k.n + '">' + k.n.toLocaleString('id-ID') + '</span><span class="lab">' + esc(k.lab) + '</span>' +
      '<span class="lnk">' + esc(k.aksi) + ' ' + ic('cr', 'sm') + '</span>' + (PGN_WARNA[k.k] ? '<img class="il" src="./assets/pengingat/' + k.k + '.webp" alt="" width="132" height="132" decoding="async">' : '') + '</button>').join('');
    const sorot = (p.sorot || []).length ? '<div class="pgn-sorot"><div class="h">' + (me.role === 'BO' ? 'Agenda terdekat' : 'Sorotan') + '</div>' + p.sorot.map((x) => '<button type="button" class="it ' + esc(x.jenis) + '" data-go="' + esc(x.ke) + '"><span class="ik">' + ic(x.jenis === 'reward' ? 'trophy' : 'pin', 'sm') + '</span><span class="tx"><b>' + esc(x.judul) + '</b><span>' + esc(x.ket) + '</span></span>' + ic('cr', 'sm') + '</button>').join('') + '</div>' : '';
    const ov = D.createElement('div'); ov.className = 'overlay pgn-ov';
    ov.innerHTML = '<div class="modal pgn" role="dialog" aria-modal="true" aria-labelledby="pgnJ"><div class="pgn-h"><div class="tx"><h2 id="pgnJ"></h2><p></p></div><img class="kota" src="./assets/pengingat/kota.webp" alt="" width="480" height="144" decoding="async"><button class="icon-btn" data-x aria-label="Tutup">' + ic('x') + '</button></div>' +
      '<div class="pgn-b"><div class="pgn-grid">' + kartu + '</div>' + sorot + '</div>' +
      '<div class="pgn-f"><label class="chk small"><input type="checkbox" id="pgnSkip"> Jangan tampilkan lagi hari ini</label><button class="btn navy lg mulai" data-x><svg class="mn" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2A.8.8 0 0 0 3 1.8z"/></svg>Mulai bekerja</button></div></div>';
    $('#pgnJ', ov).textContent = sapaanJam() + ', ' + me.nama + ' 👋'; $('.pgn-h p', ov).textContent = sub;
    const diam = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const tutup = () => { if ($('#pgnSkip', ov).checked) store.set(kunciLewati(), hari); ov.remove(); D.removeEventListener('keydown', esck); };
    const esck = (e) => { if (e.key === 'Escape') tutup(); };
    ov.addEventListener('click', (e) => {
      if (e.target === ov || e.target.closest('[data-x]')) return tutup();
      const g = e.target.closest('[data-go]'); if (!g) return;
      const ke = g.dataset.go, buka = () => { tutup(); if (ke === '#tanpa' || ke === '#recov') return daftarUnitPgn(p, ke.slice(1)); location.hash = '#/' + ke; };
      if (ov.dataset.pergi) return; ov.dataset.pergi = 1;                         // cegah klik ganda selama animasi tekan
      if (diam || !g.classList.contains('pgn-k')) return buka();
      const r = g.getBoundingClientRect(); g.style.setProperty('--x', (e.clientX ? e.clientX - r.left : r.width / 2) + 'px'); g.style.setProperty('--y', (e.clientY ? e.clientY - r.top : r.height / 2) + 'px');
      g.classList.add('tekan'); setTimeout(buka, 200);
    });
    $$('img', ov).forEach((im) => im.addEventListener('error', () => im.remove()));      // berkas gambar belum terunggah → kartu tetap utuh
    D.addEventListener('keydown', esck); D.body.appendChild(ov);
    setTimeout(() => { const b = $('.mulai', ov); if (b && W.innerWidth > 767) b.focus(); }, 60);
    // angka naik cepat (dimatikan bila pengguna memilih gerak dikurangi)
    if (!diam) $$('.pgn-k .n', ov).forEach((el) => {
      const n = +el.dataset.n; if (n < 2) return; const t0 = performance.now(), d = 650;
      const f = (t) => { const k = Math.min(1, (t - t0) / d), v = Math.round(n * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString('id-ID'); if (k < 1 && el.isConnected) requestAnimationFrame(f); };
      el.textContent = '0'; requestAnimationFrame(f);
    });
  }
  function daftarUnitPgn(p, jenis) {
    const d = p.daftar || {}, l = d[jenis] || [];
    const judul = jenis === 'tanpa' ? 'BO tanpa rencana disetujui minggu ini' : Sesi.me.role === 'BO' ? 'Hari kerja belum input recoveries' : 'BO belum input recoveries ' + (d.hkAkhir ? tgl(d.hkAkhir, false) : '');
    const isi = l.length ? '<div class="items">' + l.map((u) => typeof u === 'string' ? '<a class="item" href="#/recoveries"><div class="body"><b>' + esc(tgl(u, false)) + '</b></div></a>' : '<div class="item"><div class="body"><b>' + esc(u.nama) + '</b> <span class="muted small">' + esc(u.kode) + '</span></div></div>').join('') + '</div>' : kosong(jenis === 'tanpa' ? 'Semua BO sudah memiliki rencana' : 'Semua BO sudah input');
    const m = modal({ title: judul, body: isi, foot: '<button class="btn" data-kembali>' + ic('cl', 'sm') + 'Kembali ke ringkasan</button><button class="btn" data-x>Tutup</button>' });
    $('[data-kembali]', m.el).onclick = () => { m.close(); popupLogin(p, true); };
    m.body.onclick = (e) => { if (e.target.closest('a')) m.close(); };
  }
  async function bukaPengingat() {
    try { const p = await get('pengingat', {}, { ttl: 30 }); popupLogin(p, true); } catch (e) { toast(e.message, 'bad'); }
  }
  function menuAkun() {
    const me = Sesi.me;
    const m = modal({ title: 'Akun', size: 'narrow', body: '<div class="row"><span class="avatar">' + esc(inisial(me.nama)) + '</span><div><b>' + esc(me.nama) + '</b><div class="small muted">' + esc(me.username + ' · ' + me.role + ' · ' + me.unitNama) + '</div></div></div><div class="stack mt"><button class="btn block" data-a="pengingat">' + ic('bell', 'sm') + 'Pengingat hari ini</button><button class="btn block" data-a="tur">' + ic('compass', 'sm') + 'Tur Panduan</button><button class="btn block" data-a="sandi">' + ic('lock', 'sm') + 'Ganti kata sandi</button><button class="btn block" data-a="tema">' + ic('moon', 'sm') + 'Mode gelap/terang</button><button class="btn block danger" data-a="keluar">' + ic('out', 'sm') + 'Keluar Sistem</button></div>', foot: false });
    m.body.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; m.close(); if (b.dataset.a === 'pengingat') bukaPengingat(); else if (b.dataset.a === 'tur') location.hash = '#/tur'; else if (b.dataset.a === 'sandi') gantiSandi(false); else if (b.dataset.a === 'tema') setTema(D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); else keluar(); };
  }
  function inputCepat() {
    const m = modal({ title: 'Input cepat', size: 'narrow', body: '<div class="stack">' + [['recoveries', 'money', 'Input Recoveries Harian'], ['jadwal/baru', 'cal', 'Buat Rencana Kunjungan'], ['realisasi', 'pin', 'Isi Realisasi Kegiatan'], ['pipeline/baru', 'pipe', 'Pipeline Baru'], ['anggaran', 'wallet', 'Ajukan Anggaran']].map((x) => '<a class="btn block lg" style="justify-content:flex-start" href="#/' + x[0] + '">' + ic(x[1]) + x[2] + '</a>').join('') + '</div>', foot: false });
    m.body.onclick = (e) => { if (e.target.closest('a')) m.close(); };
  }
  async function keluar() { if (!(await konfirmasi('Keluar Sistem', 'Akhiri sesi di perangkat ini?', 'Keluar', true))) return; kirim('auth.keluar', {}).catch(() => { }); Sesi.hapus(); sessionStorage.removeItem('sb_pop'); tampilLogin(); }

  // ================= Login & ganti sandi
  function tampilLogin(pesan) {
    App.boot = null; clearTimeout(hbT);
    const RUTE = [['cal', 'Jadwal & approval berjenjang', 'BO mengajukan, RO menyetujui, KP memantau & menjadi approver pengganti.'],
      ['camera', 'Bukti foto tervalidasi EXIF', 'Tanggal foto wajib sama dengan tanggal kunjungan aktual.'],
      ['chart', 'Dashboard produktivitas', 'Target vs pipeline vs realisasi per RO, BO, dan PIC.']];
    const hak = '© ' + new Date().getFullYear() + ' PT Asuransi Kredit Indonesia (Askrindo), Divisi Subrogasi';
    const info = (k, t) => '<div class="masuk-info ' + k + '">' + ic('alert', 'sm') + '<span>' + esc(t) + '</span></div>';
    const unLama = store.get('sb_lu', '');
    $('#root').innerHTML = '<div class="masuk">' +
      '<section class="masuk-brand" aria-label="Tentang SiBroMo"><img class="masuk-ask" src="' + LOGO.askrindo[1] + '" alt="Askrindo Insurance" onerror="this.outerHTML=\'<b class=masuk-ask-teks>ASKRINDO</b>\'">' +
      '<div class="masuk-isi"><h1>Kelola kunjungan, pipeline&nbsp;&amp; recoveries subrogasi dalam satu alur.</h1>' +
      '<p>Rencana kunjungan yang jelas, setiap kunjungan bertarget recoveries, dan pipeline macet terdeteksi lebih awal, dari lapangan hingga Kantor Pusat.</p>' +
      '<ol class="masuk-rute">' + RUTE.map((r) => '<li><span class="masuk-titik">' + ic(r[0]) + '</span><div><b>' + esc(r[1]) + '</b><span>' + esc(r[2]) + '</span></div></li>').join('') + '</ol></div>' +
      '<small class="masuk-hak">' + hak + '</small></section>' +
      '<section class="masuk-panel"><form id="fLogin" class="masuk-form" autocomplete="on" novalidate>' +
      '<div class="login-logos">' + logoHtml('sibromo', 56) + '</div>' +
      '<h2>Masuk ke SiBroMo</h2><p class="masuk-sub">Gunakan akun yang diberikan Divisi Subrogasi Kantor Pusat.</p>' +
      (pesan ? info('warn', pesan) : '') + (!urlOk() ? info('bad', 'Konfigurasi belum lengkap: isi GAS_URL di js/config.js.') : '') +
      '<div class="masuk-fld"><label for="lu">Username</label><div class="masuk-inp">' + ic('user') + '<input id="lu" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="mis. bo.ro0101" value="' + esc(unLama) + '" required></div></div>' +
      '<div class="masuk-fld"><label for="lp">Password</label><div class="masuk-inp">' + ic('lock') + '<input id="lp" name="password" type="password" autocomplete="current-password" placeholder="Password Anda" required>' +
      '<button type="button" class="masuk-mata" id="lmata" aria-label="Tampilkan password" aria-pressed="false">' + ic('eye') + '</button></div>' +
      '<div class="masuk-caps" id="lcaps" hidden>' + ic('alert', 'sm') + 'Caps Lock aktif</div></div>' +
      '<div class="masuk-galat" id="lmsg" role="alert"></div>' +
      '<button class="masuk-btn" id="lbtn">' + ic('masuk') + '<span>Masuk</span></button>' +
      '<button type="button" class="masuk-lupa" id="llupaB" aria-expanded="false" aria-controls="llupa">Lupa password?</button>' +
      '<p class="masuk-lupa-isi" id="llupa" hidden>Hubungi Divisi Subrogasi Kantor Pusat untuk dibuatkan password sementara. Password lama tidak bisa dilihat kembali, jadi Anda akan diminta membuat password baru saat masuk.</p>' +
      '<div class="masuk-kaki"><button type="button" class="masuk-tema" id="ltema"></button><span>Versi ' + VERSI + '</span></div>' +
      '<small class="masuk-hak2">' + hak + '</small></form></section></div>';
    const temaLbl = () => { const g = D.documentElement.dataset.theme === 'dark'; $('#ltema').innerHTML = ic(g ? 'sun' : 'moon', 'sm') + (g ? 'Mode terang' : 'Mode gelap'); };
    temaLbl();
    $('#ltema').onclick = () => { setTema(D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); temaLbl(); };
    $('#lmata').onclick = (e) => {
      const i = $('#lp'), b = e.currentTarget, lihat = i.type === 'password';
      i.type = lihat ? 'text' : 'password'; b.innerHTML = ic(lihat ? 'eyeoff' : 'eye'); b.setAttribute('aria-pressed', String(lihat));
      b.setAttribute('aria-label', lihat ? 'Sembunyikan password' : 'Tampilkan password'); i.focus();
    };
    const caps = (e) => { if (e.getModifierState) $('#lcaps').hidden = !e.getModifierState('CapsLock'); };
    $('#lp').addEventListener('keydown', caps); $('#lp').addEventListener('keyup', caps); $('#lp').addEventListener('blur', () => { $('#lcaps').hidden = true; });
    $('#llupaB').onclick = (e) => { const p = $('#llupa'), buka = p.hidden; p.hidden = !buka; e.currentTarget.setAttribute('aria-expanded', String(buka)); };
    $$('[data-logo]').forEach(logoSwap);
    $('#fLogin').onsubmit = async (e) => {
      e.preventDefault(); const b = $('#lbtn'); $('#lmsg').textContent = '';
      if (!$('#lu').value.trim()) { $('#lmsg').textContent = 'Isi username Anda.'; $('#lu').focus(); return; }
      if (!$('#lp').value) { $('#lmsg').textContent = 'Isi password Anda.'; $('#lp').focus(); return; }
      sibuk(b, true);
      try {
        const u = $('#lu').value.trim(), kbr = kunciHalaman('beranda', u.toLowerCase()).slice(0, 2);
        const kb = [['boot', {}]].concat(kbr.length ? kbr : [['beranda', {}]]);   // login + boot + data beranda dalam 1 panggilan
        const j = await kirim('auth.login', { username: u, password: $('#lp').value }, { lengkap: true, sesudah: kb }), r = j.data;
        Cache.hapusSemua(); Sesi.simpan(r.token, r.exp, r.me); store.set('sb_lu', r.me.username);
        if (r.wajibGanti) return gantiSandi(true);
        const hs = j.sesudah || [];
        if (hs[0] && hs[0].success) { store.set('sbb_' + r.me.username, hs[0].data); App._bootSegar = Date.now(); }
        if (hs[0] && hs[0].success) App.boot = hs[0].data;
        hs.slice(1).forEach((x, i) => {
          let q = kb[i + 1]; if (!(x && x.success && q)) return;
          // pertama kali di perangkat ini: beranda {} = filter bawaan KP/RO → simpan dengan kunci yang dipakai halaman
          if (q[0] === 'beranda' && !Object.keys(q[1]).length && r.me.role !== 'BO' && App.boot && store.get('st_beranda', null) === null) q = App.pages.beranda.muat()[0];
          Cache.put(Cache.k(q[0], q[1]), x.data, true);
        });
        mulaiApp();
      } catch (er) { $('#lmsg').textContent = String(er.message || '').replace(/Nama pengguna/g, 'Username').replace(/nama pengguna/g, 'username').replace(/Kata sandi/g, 'Password').replace(/kata sandi/g, 'password'); sibuk(b, false); }
    };
    setTimeout(() => { const f = unLama ? $('#lp') : $('#lu'); if (f && !/^(INPUT|BUTTON)$/.test((D.activeElement || {}).tagName)) f.focus(); }, 50);   // jangan merebut kursor bila pengguna sudah mulai mengisi
    hangatkan();
  }
  function gantiSandiWajib() { if (!$('.modal [data-gs]')) gantiSandi(true); }
  function gantiSandi(wajib) {
    const m = modal({ title: wajib ? 'Ganti kata sandi (wajib)' : 'Ganti kata sandi', size: 'narrow', body: (wajib ? '<p class="muted" style="margin-top:0">Ini login pertama Anda. Buat kata sandi baru minimal 8 karakter berisi huruf dan angka.</p>' : '') +
      '<div class="stack" data-gs><div class="fld"><label>Kata sandi saat ini</label><input class="inp" type="password" id="gs1" autocomplete="current-password"></div><div class="fld"><label>Kata sandi baru</label><input class="inp" type="password" id="gs2" autocomplete="new-password"></div><div class="fld"><label>Ulangi kata sandi baru</label><input class="inp" type="password" id="gs3" autocomplete="new-password"></div><div class="msg bad small" id="gsm"></div></div>',
      foot: (wajib ? '<button class="btn" data-keluar>Keluar</button>' : '<button class="btn" data-x>Batal</button>') + '<button class="btn pri" data-ok>Simpan</button>' });
    const kel = $('[data-keluar]', m.el); if (kel) kel.onclick = () => { m.close(); Sesi.hapus(); tampilLogin(); };
    if (wajib) m.el.addEventListener('click', (e) => { if (e.target === m.el) e.stopImmediatePropagation(); }, true);
    $('[data-ok]', m.el).onclick = async (e) => {
      const a = $('#gs1').value, b = $('#gs2').value, c = $('#gs3').value;
      if (b !== c) { $('#gsm').textContent = 'Ulangi kata sandi baru tidak sama.'; return; }
      sibuk(e.target, true);
      try { const r = await kirim('auth.ganti', { lama: a, baru: b }); const s = store.get('sb_sesi', {}); s.me.wajibGanti = false; Sesi.simpan(r.token, r.exp, s.me); m.el.remove(); toast('Kata sandi berhasil diganti.', 'good'); if (wajib) mulaiApp(); }
      catch (er) { $('#gsm').textContent = er.message; sibuk(e.target, false); }
    };
  }

  // ================= Router
  function parseHash() { const h = location.hash.replace(/^#\/?/, ''); const p = h.split('/').map(decodeURIComponent); return { name: p[0] || 'beranda', args: p.slice(1) }; }
  async function route() {
    if (!App.boot) return;
    const r = parseHash();
    if (r.name === 'tv') { W.open('tv.html', '_blank'); history.replaceState(null, '', '#/' + (App.page || 'beranda')); return; }
    if (/^berkas=/.test(location.hash.replace('#', ''))) { bukaBerkas(location.hash.split('=')[1]); history.replaceState(null, '', '#/beranda'); return; }
    if (r.name === 'impor') { r.name = 'pengaturan'; r.args = ['impor']; history.replaceState(null, '', '#/pengaturan/impor'); }   // alamat lama (sebelum 3.9.4) tetap berlaku
    let pg = App.pages[r.name];
    const izin = menuPeran().map((m) => m[0]).concat(['akun']);
    if (!pg || (izin.indexOf(r.name) < 0 && !pg.bebas)) { pg = App.pages.beranda; r.name = 'beranda'; r.args = []; }
    App.page = r.name; App.args = r.args;
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === r.name || (r.name === 'realisasi' && a.dataset.nav === 'realisasi'))); Menu.tampak();
    $$('[data-bn]').forEach((a) => a.classList.toggle('on', a.dataset.bn === r.name));
    const host = $('#page'); host.innerHTML = '';
    const el = D.createElement('div'); el.className = 'pg'; host.appendChild(el); // wadah baru per halaman: pendengar event lama ikut terbuang
    const tok = (App._rt = Symbol());
    App._rekam = { hal: r.name, detail: r.args.length > 0, t0: Date.now(), keys: [] };
    try { await pg.render(el, r.args, () => App._rt === tok); if (App._rt === tok && App.setelahRender) { try { App.setelahRender(r.name, el); } catch (x) { } } }
    catch (e) { console.error(e); if (App._rt === tok) el.innerHTML = '<div class="card pad">' + kosong('Halaman gagal dimuat', esc(e.message), '<button class="btn" onclick="location.reload()">' + ic('refresh', 'sm') + 'Muat ulang</button>') + '</div>'; }
    D.title = (pg.judul || 'SiBroMo') + ' · SiBroMo 3.0';
    W.scrollTo(0, 0);
  }
  W.addEventListener('hashchange', route);

  // ================= Mulai
  async function mulaiApp() {
    const me = Sesi.me;
    if (!me) return tampilLogin();
    const cached = store.get('sbb_' + me.username, null);
    if (cached) { App.boot = cached; }
    renderShell();
    if (App.boot) { setBadge(App.boot.badge); route(); }
    else $('#page').innerHTML = skel(6);
    if (cached && App._bootSegar && Date.now() - App._bootSegar < 30000) { App._bootSegar = 0; setelahBoot(cached, me); return; }   // boot baru saja ikut login
    hangatkan();
    try {
      const b = await kirim('boot', {}, { baca: true });
      const awal = !App.boot;
      App.boot = b; store.set('sbb_' + me.username, b);
      const s = store.get('sb_sesi', {}); s.me = b.me; store.set('sb_sesi', s);
      const menuBerubah = !cached || JSON.stringify(cached.lb) !== JSON.stringify(b.lb);
      if (menuBerubah) renderShell();
      setBadge(b.badge);
      if (awal || menuBerubah) route();
      setelahBoot(b, me);
    } catch (e) { if (e.code !== 'AUTH') { toast(e.message, 'bad'); if (!App.boot) $('#page').innerHTML = '<div class="card pad">' + kosong('Tidak dapat memuat aplikasi', esc(e.message), '<button class="btn" onclick="location.reload()">Coba lagi</button>') + '</div>'; } }
  }
  function setelahBoot(b, me) {
    popupLogin(b.pengingat);
    heartbeat();
    // ambil lebih dulu data menu teratas peran ini saat perangkat senggang (1 batch), agar menu pertama kali dibuka langsung tampil
    // gelombang 1: 6 menu teratas + isi lonceng; gelombang 2: sisa menu peran ini → setiap menu terbuka tanpa menunggu server
    const hal = menuPeran().map((m) => m[0]).filter((h) => h !== App.page && !/^(tv|tur)$/.test(h));
    setTimeout(() => saatIdle(() => { prefetch(hal.slice(0, 6)); ambilDetail(['notif.list', {}]); }), 1200);
    setTimeout(() => saatIdle(() => prefetch(hal.slice(6))), 4500);
  }
  // ambil lebih dulu saat kursor/jari mendekati menu (100–300 ms sebelum klik)
  const niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach((ev) => D.addEventListener(ev, (e) => {
    if (!e.target.closest || !App.boot) return;
    for (const d of DETAIL) { const t = e.target.closest(d.sel); if (t) { ambilDetail(d.kunci(t)); return; } }
    const a = e.target.closest('a[href^="#/"]'); if (!a) return;
    const h = a.getAttribute('href').slice(2).split(/[?/]/)[0];
    if (!App.pages[h] || h === App.page || Date.now() - (niat[h] || 0) < 30000) return;
    niat[h] = Date.now(); prefetch([h]);
  }, { passive: true }));
  function mulai() {
    temaAwal();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      // versi frontend baru terpasang (service worker baru aktif) → muat ulang sekali agar langsung memakai berkas terbaru
      const adaSW = !!navigator.serviceWorker.controller, t0 = Date.now();
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!adaSW || W.__sbMuatUlang) return; W.__sbMuatUlang = 1;
        if (Date.now() - t0 < 20000 && !$('.overlay')) location.reload(); else toast('Versi baru SiBroMo tersedia. Muat ulang halaman (Ctrl+Shift+R) atau buka ulang aplikasi.', 'info', 12000);
      });
      navigator.serviceWorker.register('./sw.js').then((r) => r && r.update && r.update()).catch(() => { });
    }
    if (Sesi.valid() && Sesi.me) mulaiApp(); else tampilLogin();
    W.addEventListener('resize', debounce(() => { const b = $('.gs-btn'); if (b) b.style.display = W.innerWidth < 1280 ? '' : 'none'; }, 200));
  }

  // ================= Ekspor ke global
  Object.assign(App, { Menu, ic, esc, $, $$, num, ribu, rp, rpPendek, M, Mn, pct, signPct, signM, kelas, BLN, BULAN, HARI, pd, ds, today, addD, tgl, tglS, waktu, ymNow, ymLabel, debounce, store,
    terbilang, get, swr, act, kirim, ApiError, Cache, Lib, prefetch, pratinjau, daftarDetail, detailSenggang, kunciHalaman, menuPeranList: () => menuPeran(), menuPeranIds: () => menuPeran().map((m) => m[0]), toast, modal, konfirmasi, mintaTeks, sibuk, skel, kosong, pill, stPill, katPill, prod, unitNama, buatForm, tabel, pager, keB64, unduhBlob, bukaBerkas, pilihPdf,
    logoHtml, logoSwap, setTema, setBadge, Sesi, route, mulai, inisial });
  D.addEventListener('DOMContentLoaded', () => setTimeout(mulai, 0));
})();
