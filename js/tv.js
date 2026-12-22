/* SiBroMo 3.0 — Mode TV Informasi: 14 slide nasional + slide unit sesuai peran + Leaderboard + Monitoring Akses.
   Putar otomatis (durasi dari Pengaturan), transisi fade 0,5 dtk, progress bar, jeda saat kursor di atas layar, kontrol ‹ ❚❚ › & keyboard,
   pembaruan data senyap tiap N menit (dilewati saat jeda, coba ulang 3× tiap 15 dtk, data lama tetap tampil bila gagal). */
(function () {
  'use strict';
  const CFG = window.APP_CONFIG || {}, Ch = window.App.Chart, D = document;
  const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const fM = (n, d) => (n === null || n === undefined ? '–' : (n / 1e9).toFixed(d === undefined ? 1 : d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
  const M = (n, d) => (n === null || n === undefined ? '–' : fM(n, d) + ' M');
  const P = (x, d) => (x === null || x === undefined || !isFinite(x) ? '–' : (x * 100).toFixed(d === undefined ? 1 : d).replace('.', ',') + '%');
  const SG = (x) => (x === null || x === undefined ? '–' : (x >= 0 ? '▲ +' : '▼ ') + (x * 100).toFixed(1).replace('.', ',') + '%');
  const SM = (n) => (n >= 0 ? '+' : '-') + fM(Math.abs(n)) + ' M';
  const warna = (x) => (x === null || x === undefined ? 'var(--text-3)' : x >= 1 ? 'var(--good)' : x >= 0.8 ? 'var(--warn)' : 'var(--bad)');
  const KC = { KUR: 'var(--kur)', NON: 'var(--non)', GAB: 'var(--gab)' }, KN = { KUR: 'KUR', NON: 'NON KUR', GAB: 'Gabungan' };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qs = new URLSearchParams(location.search);
  let sesi = null; try { sesi = JSON.parse(localStorage.getItem('sb_sesi') || 'null'); } catch (e) { }
  const pakaiSesi = !qs.get('k') && sesi && sesi.token && sesi.exp > Date.now();
  const S = { data: null, ym: qs.get('ym') || '', idx: 0, paused: false, hover: false, el: 0, last: 0, slides: [], dur: 13000, timer: null, map: null, tabT: null };

  // ---------------- tema (gelap default untuk TV)
  const tema = (t) => { D.documentElement.dataset.theme = t; try { localStorage.setItem('sb_tema_tv', t); } catch (e) { } $$('[data-logo]').forEach(logo); };
  const LOGO = { sibromo: ['assets/Logo_SiBroMo_2024.png', 'assets/Logo_SiBroMo_2024_white.png', 'SiBroMo'], askrindo: ['assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png', 'assets/Logo_Askrindo_5_Logo_Putih.png', 'ASKRINDO'] };
  function logo(el) {
    const L = LOGO[el.dataset.logo] || LOGO.askrindo, dark = D.documentElement.dataset.theme === 'dark', src = L[dark ? 1 : 0];
    if (el.dataset.src === src) return; el.dataset.src = src;
    const fb = '<span style="font-family:var(--f-h);font-weight:700;font-size:18px;letter-spacing:.06em">' + L[2] + '</span>';
    const i = new Image(); i.style.height = (el.dataset.h || 30) + 'px'; i.style.display = 'block'; i.alt = L[2];
    i.onload = () => { el.innerHTML = ''; el.appendChild(i); }; i.onerror = () => { el.innerHTML = fb; }; i.src = src; if (!el.innerHTML) el.innerHTML = fb;
  }
  let t0 = 'dark'; try { t0 = localStorage.getItem('sb_tema_tv') || 'dark'; } catch (e) { } D.documentElement.dataset.theme = t0;

  // ---------------- data
  async function ambil(ym) {
    if (!CFG.GAS_URL || /GANTI|XXXX/.test(CFG.GAS_URL)) throw new Error('Konfigurasi belum lengkap: isi GAS_URL di js/config.js.');
    const data = { ym: ym || '' };
    if (pakaiSesi) data.t = sesi.token; else { data.k = qs.get('k') || ''; if (qs.get('u')) data.u = qs.get('u'); }
    const r = await fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'tv.data', data }) });
    const j = await r.json(); if (!j.success) throw new Error(j.message || 'Gagal memuat data TV.');
    return j.data;
  }

  // ---------------- komponen slide
  const head = (no, kat, judul, ket) => '<div class="s-head"><div class="no"><b>' + no + '</b>' + esc(kat) + '</div><h2>' + esc(judul) + '</h2><p>' + esc(ket) + '</p></div>';
  const cu = (v, f) => '<span data-cu="' + (v || 0) + '" data-f="' + f + '">' + (f === 'M' ? fM(v) : f === 'P' ? P(v) : v) + '</span>';
  const bar = (x, c) => '<div class="tbar"><i style="width:' + Math.max(0, Math.min(100, (x || 0) * 100)) + '%;background:' + (c || warna(x)) + '"></i></div>';
  const yoyChip = (y) => '<span class="yoy-chip ' + (y.pct >= 0 ? 'up' : 'down') + '">' + SG(y.pct) + ' (' + SM(y.diff) + ')</span>';
  function periodeTeks(p) { return 'Jan–' + BLN[p.M - 1] + ' ' + p.y; }

  function sHighlight(d) {
    const g = d.nasional.u3.GAB, p = d.periode, card = (lab, u, tl, gapLab) => '<div class="tc" style="display:flex;align-items:center;gap:10px"><div style="flex:1"><div class="lab">' + lab + '</div><div class="big" style="margin:10px 0 6px">' + cu(u.r, 'M') + ' M</div><div class="sm">' + tl + ': <b>' + M(u.t) + '</b></div><div class="sm" style="color:' + warna(u.pct) + ';font-weight:700">● Gap: ' + SM(u.gap) + '</div></div>' + Ch.donut(u.pct, { size: 132, stroke: 13, anim: !reduce }) + '</div>';
    return head('00', 'Highlight Kinerja Subrogasi', 'Ringkasan Capaian & Pertumbuhan Nasional', 'Posisi realisasi recoveries subrogasi gabungan (KUR & NON KUR) dibandingkan target RKAP dan tahun sebelumnya.') +
      '<div class="s-body"><div class="tg tg3" style="flex:1">' + card('Full Year (YtD vs RKAP)', g.fy, 'Target RKAP') + card('Seasonal (' + periodeTeks(p) + ')', g.sea, 'Target Seasonal') + card('Month to Date (' + BLN[p.M - 1] + ' ' + p.y + ')', g.mtd, 'Target ' + BLN[p.M - 1]) + '</div>' +
      '<div class="tg tg2"><div class="tc" style="display:flex;justify-content:space-between;align-items:center"><div><div class="sm">Pertumbuhan YoY (' + periodeTeks(p) + ' vs ' + (p.y - 1) + ')</div><div class="mid" style="font-size:16px">' + p.y + ': ' + M(g.yoy.r) + ' · ' + (p.y - 1) + ': ' + M(g.yoy.p) + '</div></div>' + yoyChip(g.yoy) + '</div><div class="tc" style="display:flex;justify-content:space-between;align-items:center"><div><div class="sm">Pertumbuhan YoY (' + BLN[p.M - 1] + ' ' + p.y + ' vs ' + (p.y - 1) + ')</div><div class="mid" style="font-size:16px">' + BLN[p.M - 1] + ' ' + p.y + ': ' + M(g.yoym.r) + ' · ' + (p.y - 1) + ': ' + M(g.yoym.p) + '</div></div>' + yoyChip(g.yoym) + '</div></div>' +
      '<div class="tg tg3">' + ['KUR', 'NON', 'GAB'].map((k) => { const u = d.nasional.u3[k]; return '<div class="tc" style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px"><b style="font-size:17px"><span class="lg-dot" style="background:' + KC[k] + '"></span>' + KN[k] + '</b><span class="mid" style="color:' + KC[k] + '">' + M(u.fy.r) + ' · ' + P(u.fy.pct) + '</span></div>'; }).join('') + '</div></div>';
  }
  function sMatrix(d, u3, no, judul) {
    const p = d.periode, cell = (u, lab) => '<div class="tc" style="display:flex;gap:12px;align-items:center;padding:10px 14px"><div>' + Ch.donut(u.pct, { size: 84, stroke: 9, anim: !reduce }) + '</div><div style="flex:1;min-width:0"><div class="lab" style="font-size:10.5px">' + lab + '</div><div class="mid">' + M(u.r) + '</div><div class="sm">Target <b>' + M(u.t) + '</b> · Gap <b style="color:' + warna(u.pct) + '">' + SM(u.gap) + '</b></div></div></div>';
    return head(no, 'Pencapaian YtD · Seasonal · MtD', judul || 'Matriks Capaian per Kategori', 'Full Year (YtD vs RKAP), Seasonal (Jan–' + BLN[p.M - 1] + '), dan Month to Date ' + BULAN[p.M - 1] + ' ' + p.y + ', disertai pertumbuhan YoY.') +
      '<div class="s-body">' + ['KUR', 'GAB', 'NON'].map((k) => { const u = u3[k]; return '<div style="display:grid;grid-template-columns:150px repeat(3,1fr);gap:12px;flex:1;min-height:0"><div class="tc" style="display:flex;flex-direction:column;justify-content:center;border-left:4px solid ' + KC[k] + '"><b style="font-size:18px">' + KN[k] + '</b><div class="sm">YoY ' + '<b style="color:' + (u.yoy.pct >= 0 ? 'var(--good)' : 'var(--bad)') + '">' + SG(u.yoy.pct) + '</b></div><div class="sm">' + SM(u.yoy.diff) + '</div></div>' + cell(u.fy, 'Full Year') + cell(u.sea, 'Seasonal') + cell(u.mtd, 'MtD ' + BLN[p.M - 1]) + '</div>'; }).join('') + '</div>';
  }
  function sTren(d) {
    const p = d.periode, t = d.nasional.tren;
    return head('02', 'Tren Penerimaan Recoveries Bulanan', 'Realisasi vs Target & vs Tahun Lalu', 'Per kategori: kiri realisasi ' + p.y + ' vs target RKAP (putus-putus), kanan realisasi ' + p.y + ' vs ' + (p.y - 1) + '.') +
      '<div class="s-body">' + ['KUR', 'NON', 'GAB'].map((k) => { const R = t[k].R.map((v, i) => (i < p.M ? v : null)); return '<div style="display:grid;grid-template-columns:120px 1fr 1fr;gap:12px;flex:1;min-height:0"><div class="tc" style="display:flex;flex-direction:column;justify-content:center;border-left:4px solid ' + KC[k] + '"><b>' + KN[k] + '</b><div class="sm">YtD <b>' + M(d.nasional.u3[k].sea.r) + '</b></div></div>' +
        '<div class="tc" style="padding:6px 10px">' + Ch.garis({ labels: BLN, series: [{ name: 'Target', data: t[k].T, color: 'var(--text-3)', dash: true, dots: false }, { name: 'Realisasi', data: R, color: KC[k], width: 2.6, area: true }], h: 128, w: 520, anim: !reduce, maxLab: 12 }) + '</div>' +
        '<div class="tc" style="padding:6px 10px">' + Ch.garis({ labels: BLN, series: [{ name: String(p.y - 1), data: t[k].P, color: 'var(--info)', width: 1.6, dots: false }, { name: String(p.y), data: R, color: KC[k], width: 2.6 }], h: 128, w: 520, anim: !reduce, maxLab: 12 }) + '</div></div>'; }).join('') +
      '<div class="sm" style="display:flex;gap:18px"><span><span class="lg-dot" style="background:var(--text-3)"></span>Target RKAP</span><span><span class="lg-dot" style="background:var(--info)"></span>' + (p.y - 1) + '</span><span><span class="lg-dot" style="background:var(--gab)"></span>Realisasi ' + p.y + '</span></div></div>';
  }
  function sSeri(d, list, no, kat, judul, ket, bt) {
    const p = d.periode, tot = list.reduce((s, x) => s + x.ytd, 0), best = list.slice().filter((x) => x.yoy !== null).sort((a, b) => b.yoy - a.yoy)[0];
    return head(no, kat, judul, ket) + '<div class="s-body"><div class="tg tg3"><div class="tc"><div class="lab">Total YtD</div><div class="big" style="font-size:34px">' + cu(tot, 'M') + ' M</div></div><div class="tc"><div class="lab">Kontributor terbesar</div><div class="mid">' + esc((list.slice().sort((a, b) => b.ytd - a.ytd)[0] || {}).nama || '–') + '</div><div class="sm">' + P(tot ? (list.slice().sort((a, b) => b.ytd - a.ytd)[0] || {}).ytd / tot : null) + ' dari total</div></div><div class="tc"><div class="lab">Pertumbuhan tertinggi (YoY)</div><div class="mid">' + esc(best ? best.nama : '–') + '</div><div class="sm" style="color:var(--good);font-weight:700">' + (best ? SG(best.yoy) : '') + '</div></div></div>' +
      '<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:12px;flex:1;min-height:0"><div class="tc" style="padding:8px 10px">' + Ch.garis({ labels: BLN.slice(0, p.M), series: list.map((x) => ({ name: x.nama, endLabel: x.nama, data: x.R.slice(0, p.M), color: x.warna, width: 2.2 })), h: 330, w: 660, endLabels: true, anim: !reduce }) + '</div>' +
      '<div class="tc" style="padding:6px 12px;overflow:hidden">' + list.map((x, i) => '<div class="rk-row" style="grid-template-columns:1fr 110px 62px 72px;animation-delay:' + i * 0.06 + 's"><span><span class="lg-dot" style="background:' + x.warna + '"></span><b>' + esc(x.nama) + '</b><div class="sm" style="margin-left:16px">YtD ' + M(x.ytd) + (bt && x.pSea !== null ? ' · ' + P(x.pSea) + ' seas.' : '') + '</div></span><span>' + Ch.spark(x.R.slice(0, p.M), x.warna, 110, 28) + '</span><span style="text-align:right;font-weight:700">' + fM(x.mtd) + '</span><span style="text-align:right;font-weight:700;color:' + (x.mom === null ? 'var(--text-3)' : x.mom >= 0 ? 'var(--good)' : 'var(--bad)') + '">' + (x.mom === null ? '–' : (x.mom >= 0 ? '▲' : '▼') + Math.abs(x.mom * 100).toFixed(0) + '%') + '</span></div>').join('') + '<div class="sm" style="text-align:right;margin-top:6px">MtD (M) · MoM</div></div></div></div>';
  }
  function sRincian(d) {
    const t = d.nasional.produk, bt = d.bankTarget, row = (r, bank) => '<tr class="' + (r.sub ? 'sub' : '') + '"><td>' + esc(r.nama) + '</td><td>' + fM(r.mtd) + '</td><td>' + (bank && !bt && !r.sub ? '–' : fM(r.tSea)) + '</td><td style="color:' + warna(r.pSea) + ';font-weight:700">' + (bank && !bt && !r.sub ? '–' : P(r.pSea)) + '</td><td>' + (bank && !bt && !r.sub ? '–' : fM(r.tFy)) + '</td><td style="color:' + warna(r.pFy) + ';font-weight:700">' + (bank && !bt && !r.sub ? '–' : P(r.pFy)) + '</td></tr>';
    const tb = (rows, bank) => '<table class="ttbl"><thead><tr><th>Produk</th><th>Real. MtD</th><th>Target Seas.</th><th>% Seas.</th><th>Target FY</th><th>% FY</th></tr></thead><tbody>' + rows.map((r) => row(r, bank)).join('') + '</tbody></table>';
    const g = t.gab;
    return head('05', 'Rincian per Produk (Seasonal)', 'Realisasi MtD, Capaian Seasonal & Full Year', 'Panel KUR per bank dan NON KUR per produk' + (bt ? '' : ' — target per bank belum diunggah, kolom tampil "–"') + '. Satuan Milyar (M).') +
      '<div class="s-body"><div class="tg tg2" style="flex:1"><div class="tc" style="border-top:3px solid var(--kur)"><b>KUR</b>' + tb(t.kur, true) + '</div><div class="tc" style="border-top:3px solid var(--non)"><b>NON KUR</b>' + tb(t.non, false) + '</div></div>' +
      '<div class="tc" style="display:flex;justify-content:space-around;align-items:center"><b style="font-size:17px">Total Gabungan</b><span>MtD <b class="mid">' + M(g.mtd) + '</b></span><span>Seasonal <b class="mid" style="color:' + warna(g.pSea) + '">' + P(g.pSea) + '</b></span><span>Full Year <b class="mid" style="color:' + warna(g.pFy) + '">' + P(g.pFy) + '</b></span><span>Realisasi YtD <b class="mid">' + M(g.rYtd) + '</b></span></div></div>';
  }
  function sYoy(d, list, no, kat, judul) {
    const p = d.periode, cols = list.length > 6 ? 4 : 3;
    return head(no, kat, judul, 'Realisasi Jan–' + BLN[p.M - 1] + ' ' + p.y + ' dibandingkan periode yang sama ' + (p.y - 1) + '.') + '<div class="s-body"><div class="tg" style="grid-template-columns:repeat(' + cols + ',1fr);flex:1">' +
      list.map((x) => '<div class="tc" style="border-top:4px solid ' + x.warna + ';display:flex;flex-direction:column;justify-content:space-between"><b style="font-size:17px">' + esc(x.nama) + '</b><div><div class="sm">' + p.y + '</div><div class="mid">' + M(x.ytd) + '</div><div class="sm">' + (p.y - 1) + ': <b>' + M(x.pYtd) + '</b></div></div><div style="font-family:var(--f-h);font-weight:700;font-size:22px;color:' + (x.yoy === null ? 'var(--text-3)' : x.yoy >= 0 ? 'var(--good)' : 'var(--bad)') + '">' + SG(x.yoy) + ' <span style="font-size:14px">(' + SM(x.yoyDiff) + ')</span></div></div>').join('') + '</div></div>';
  }
  function sMtd(d) {
    const p = d.periode;
    return head('08', 'MtD per Produk', 'Target vs Realisasi Bulanan', '%capai setiap bulan untuk KUR dan 7 produk NON KUR (target putus-putus).') + '<div class="s-body"><div class="tg tg4" style="flex:1;grid-template-rows:1fr 1fr">' +
      d.nasional.mtd.map((x) => { const pc = x.T[p.M - 1] ? x.R[p.M - 1] / x.T[p.M - 1] : null; return '<div class="tc" style="padding:8px 10px;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between"><b>' + esc(x.nama) + '</b><b style="color:' + warna(pc) + '">' + P(pc) + '</b></div><div style="flex:1;min-height:0">' + Ch.garis({ labels: BLN, series: [{ name: 'T', data: x.T, color: 'var(--text-3)', dash: true, dots: false }, { name: 'R', data: x.R.map((v, i) => (i < p.M ? v : null)), color: x.kode === 'KUR' ? 'var(--kur)' : 'var(--non)', width: 2.2 }], h: 160, w: 300, padL: 34, anim: !reduce, maxLab: 6 }) + '</div><div class="sm">' + BLN[p.M - 1] + ': <b>' + M(x.R[p.M - 1]) + '</b> / ' + M(x.T[p.M - 1]) + '</div></div>'; }).join('') + '</div></div>';
  }
  /* Slide 09: tiga peringkat Regional Office (KUR, NON KUR, Gabungan), masing-masing diurutkan menurut capaian seasonal.
     Tiap baris: capaian seasonal (besar), realisasi/target seasonal, realisasi/target full year, capaian FY, YoY % dan selisih YoY. */
  /** Urutkan unit menurut capaian seasonal kategori k; unit tanpa target (capaian kosong) di bawah. */
  const urutKat = (list, k) => list.slice().sort((a, b) => {
    const x = a.u[k].sea.pct, y = b.u[k].sea.pct;
    if (x === null && y === null) return (b.u[k].sea.r || 0) - (a.u[k].sea.r || 0);
    if (x === null) return 1; if (y === null) return -1;
    return y - x || (b.u[k].sea.r || 0) - (a.u[k].sea.r || 0);
  });
  const yoyTeks = (y) => y.pct === null || y.pct === undefined ? '<span class="yy">YoY –</span>' : '<span class="yy ' + (y.pct >= 0 ? 'up' : 'down') + '">YoY ' + SG(y.pct) + ' · ' + SM(y.diff) + '</span>';
  const legenda = (p) => 'Angka besar = capaian seasonal ' + periodeTeks(p) + ' · realisasi / target dalam miliar Rp · FY = capaian terhadap target full year ' + p.y + ' · YoY = dibanding ' + periodeTeks({ M: p.M, y: p.y - 1 });
  function sRO(d) {
    const ro = d.nasional.ro, p = d.periode, padat = ro.length > 8 ? ' padat' : '';
    const urut = (k) => urutKat(ro, k), yoy = yoyTeks;
    const baris = (r, i, k, kol) => {
      const u = r.u[k];
      return '<div class="ro3-r" style="animation-delay:' + (kol * 0.12 + i * 0.05).toFixed(2) + 's">' +
        '<span class="n"' + (i < 3 && u.sea.pct !== null ? ' style="color:' + KC[k] + '"' : '') + '>#' + (i + 1) + '</span>' +
        '<div class="ki"><b class="nm">' + esc(r.nama) + '</b>' +
        '<span>Seasonal <b>' + fM(u.sea.r) + '</b> / ' + fM(u.sea.t) + '</span>' +
        '<span>Full year <b>' + fM(u.fy.r) + '</b> / ' + fM(u.fy.t) + '</span></div>' +
        '<div class="ka"><b class="pc" style="color:' + warna(u.sea.pct) + '">' + P(u.sea.pct) + '</b>' +
        '<span>FY <b>' + P(u.fy.pct) + '</b></span>' + yoy(u.yoy) + '</div></div>';
    };
    const kartu = (k, kol) => '<div class="tc ro3-k"><div class="ro3-h"><b style="color:' + KC[k] + '">Peringkat ' + KN[k] + '</b><span>Nasional <b style="color:' + warna(d.nasional.u3[k].sea.pct) + '">' + P(d.nasional.u3[k].sea.pct) + '</b></span></div>' +
      '<div class="ro3-l">' + urut(k).map((r, i) => baris(r, i, k, kol)).join('') + '</div></div>';
    return head('09', 'Pencapaian per Regional Office', 'Peringkat ' + ro.length + ' Regional Office per Kategori',
      legenda(p) + '.') +
      '<div class="s-body"><div class="ro3' + padat + '">' + ['KUR', 'NON', 'GAB'].map(kartu).join('') + '</div></div>';
  }
  function sBO1020(d) {
    return head('10', 'Pencapaian per Branch Office', '10 Terbaik & 10 Terendah', 'Berdasarkan capaian seasonal; tab berganti otomatis KUR → NON KUR → Gabungan.') + '<div class="s-body"><div style="display:flex;gap:8px" class="tabs10">' + ['GAB', 'KUR', 'NON'].map((k, i) => '<button class="tv-btn" data-tab="' + k + '" style="' + (i === 0 ? 'background:var(--orange);color:#fff;border-color:var(--orange)' : '') + '">' + KN[k] + '</button>').join('') + '</div><div class="tg tg2" style="flex:1" data-isi10></div></div>';
  }
  function isi10(el, d, k) {
    const l = d.nasional.bo.filter((b) => b.u[k].sea.t).slice().sort((a, b) => (b.u[k].sea.pct || 0) - (a.u[k].sea.pct || 0)), top = l.slice(0, 10), bot = l.slice(-10).reverse();
    const lst = (arr, jdl, base) => '<div class="tc" style="padding:8px 14px"><b>' + jdl + '</b>' + arr.map((b, i) => '<div class="rk-row" style="grid-template-columns:30px 1fr 150px 64px;padding:4px 6px;animation-delay:' + i * 0.04 + 's"><span class="n">' + (base(i)) + '</span><span><b>' + esc(b.nama) + '</b> <span class="sm">' + esc(b.roNama) + '</span></span>' + bar(b.u[k].sea.pct, KC[k]) + '<b style="text-align:right;color:' + warna(b.u[k].sea.pct) + '">' + P(b.u[k].sea.pct) + '</b></div>').join('') + '</div>';
    $('[data-isi10]', el).innerHTML = lst(top, '10 Terbaik · ' + KN[k], (i) => i + 1) + lst(bot, '10 Terendah · ' + KN[k], (i) => l.length - i);
    $$('.tabs10 button', el).forEach((b) => (b.style.cssText = b.dataset.tab === k ? 'background:var(--orange);color:#fff;border-color:var(--orange)' : ''));
  }
  /* Slide 11: peringkat lengkap BO dengan tab KUR · NON KUR · Gabungan (bawaan Gabungan), daftar bergulir otomatis. */
  const KAT_BO = ['GAB', 'KUR', 'NON'];            // urutan & gaya tab sama dengan slide 10
  function sBOFull(d) {
    return head('11', 'Peringkat Lengkap Branch Office', 'Seluruh ' + d.nasional.bo.length + ' Branch Office', legenda(d.periode) + ' · daftar bergulir otomatis.') +
      '<div class="s-body"><div class="bo11-t"><div class="bo11-tab" role="tablist">' + KAT_BO.map((k) => '<button class="tv-btn" role="tab" data-tabbo="' + k + '">' + KN[k] + '</button>').join('') + '</div><span class="bo11-nas"></span></div>' +
      '<div class="tc scroller bo11" style="padding:8px 10px"><div class="inner" data-isibo></div></div></div>';
  }
  function isiBO(el, d, k) {
    const l = urutKat(d.nasional.bo, k), u3 = d.nasional.u3[k], adaT = l.filter((b) => b.u[k].sea.t).length;
    $('[data-isibo]', el).innerHTML = l.map((b, i) => {
      const u = b.u[k];
      return '<div class="bo11-r"><span class="n"' + (i < 3 && u.sea.pct !== null ? ' style="color:' + KC[k] + '"' : '') + '>' + (i + 1) + '</span>' +
        '<div class="ki"><b class="nm">' + esc(b.nama) + '</b><span>' + esc(b.roNama) + ' · Seasonal <b>' + fM(u.sea.r) + '</b> / ' + fM(u.sea.t) + ' · Full year <b>' + fM(u.fy.r) + '</b> / ' + fM(u.fy.t) + ' M</span></div>' +
        '<div class="ka"><b class="pc" style="color:' + warna(u.sea.pct) + '">' + P(u.sea.pct) + '</b><span>FY <b>' + P(u.fy.pct) + '</b> · ' + yoyTeks(u.yoy) + '</span></div></div>';
    }).join('');
    $('.bo11-nas', el).innerHTML = 'Nasional ' + KN[k] + ' <b style="color:' + warna(u3.sea.pct) + '">' + P(u3.sea.pct) + '</b> · ' + adaT + ' BO bertarget';
    $$('[data-tabbo]', el).forEach((t) => { const on = t.dataset.tabbo === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.style.cssText = on ? 'background:var(--orange);color:#fff;border-color:var(--orange)' : ''; });
    gulir(el);
  }

  function sPeta() {
    return head('12', 'Peta Kinerja Branch Office', 'Sebaran Capaian Seasonal Branch Office', 'Ukuran gelembung = realisasi YtD, warna = capaian seasonal (hijau ≥100%, kuning 80–99%, merah <80%). Dapat diperbesar dan digeser.') + '<div class="s-body"><div class="tc" style="flex:1;padding:0;position:relative"><div class="tvmap" id="tvmap"></div><div style="position:absolute;left:12px;bottom:12px;z-index:500" class="tc sm"><span class="lg-dot" style="background:var(--good)"></span>≥ 100% <span class="lg-dot" style="background:var(--warn);margin-left:10px"></span>80–99% <span class="lg-dot" style="background:var(--bad);margin-left:10px"></span>&lt; 80% <span class="lg-dot" style="background:#94A3B8;margin-left:10px"></span>Belum ada target</div><div class="tvmap-info" id="tvmapInfo" hidden></div></div></div>';
  }
  async function petaInit(el, d) {
    const box = $('#tvmap', el); if (!box) return;
    if (!window.L) { try { await new Promise((ok, no) => { const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; D.head.appendChild(l); const s = D.createElement('script'); s.src = 'vendor/leaflet.js'; s.onload = ok; s.onerror = no; D.head.appendChild(s); }); } catch (e) { box.innerHTML = '<div class="tv-msg">Peta tidak dapat dimuat.</div>'; return; } }
    if (S.map) { S.map.remove(); S.map = null; }
    const L = window.L, map = L.map(box, { zoomControl: true, attributionControl: true }).setView([-2.3, 117.5], 5);
    // Peta dasar OpenStreetMap (tanpa API key). Atribusi wajib menurut kebijakan OSM; tema gelap memakai filter CSS di tv.css.
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    const mx = Math.max.apply(null, d.nasional.bo.map((b) => b.u.GAB.sea.r).concat([1]));
    d.nasional.bo.forEach((b) => { if (!b.lat || !b.lng) return; const pc = b.u.GAB.sea.pct, c = pc === null ? '#94A3B8' : pc >= 1 ? '#4ADE80' : pc >= 0.8 ? '#FBBF24' : '#F87171'; L.circleMarker([b.lat, b.lng], { radius: 5 + 22 * Math.sqrt(Math.max(0, b.u.GAB.sea.r) / mx), color: c, weight: 1.5, fillColor: c, fillOpacity: 0.45 }).addTo(map).bindTooltip('<b>' + esc(b.nama) + '</b><br>' + M(b.u.GAB.sea.r) + ' · ' + P(pc)); });
    // semua BO tanpa target & realisasi → beri tahu bahwa datanya belum diimpor (gelembung abu-abu)
    const ada = d.nasional.bo.some((b) => b.u.GAB.sea.pct !== null || b.u.GAB.sea.r > 0), info = $('#tvmapInfo', el);
    if (info && !ada) { info.hidden = false; info.textContent = 'Belum ada data realisasi & target untuk periode ini. Impor lewat menu Pengaturan › Impor Data.'; }
    S.map = map; setTimeout(() => map.invalidateSize(), 300);
  }
  function sTabelBO(d) {
    const ro = d.nasional.ro.slice().sort((a, b) => a.kode.localeCompare(b.kode)), bo = d.nasional.bo, c = (u) => '<td>' + fM(u.mtd.r) + '</td><td style="color:' + warna(u.mtd.pct) + '">' + P(u.mtd.pct) + '</td>';
    let rows = '';
    ro.forEach((r) => {
      rows += '<tr class="g"><td>' + esc(r.nama) + '</td>' + c(r.u.KUR) + c(r.u.NON) + c(r.u.GAB) + '<td style="color:' + warna(r.u.GAB.sea.pct) + '">' + P(r.u.GAB.sea.pct) + '</td><td>' + P(r.u.GAB.fy.pct) + '</td><td>' + SG(r.u.GAB.yoy.pct) + '</td></tr>';
      bo.filter((b) => b.ro === r.kode).forEach((b) => { rows += '<tr><td style="padding-left:20px">' + esc(b.nama) + '</td>' + c(b.u.KUR) + c(b.u.NON) + c(b.u.GAB) + '<td style="color:' + warna(b.u.GAB.sea.pct) + ';font-weight:700">' + P(b.u.GAB.sea.pct) + '</td><td>' + P(b.u.GAB.fy.pct) + '</td><td style="color:' + (b.u.GAB.yoy.pct >= 0 ? 'var(--good)' : 'var(--bad)') + '">' + SG(b.u.GAB.yoy.pct) + '</td></tr>'; });
    });
    return head('13', 'Rincian Target & Pencapaian per BO per RO', 'Tabel MtD, Seasonal, Full Year & YoY', 'MtD per kategori (realisasi M dan %capai) serta capaian seasonal, full year, dan YoY gabungan; bergulir otomatis.') + '<div class="s-body"><div class="tc scroller" style="padding:0 10px"><div class="inner"><table class="ttbl"><thead><tr><th>Unit</th><th>KUR MtD</th><th>%</th><th>NON KUR MtD</th><th>%</th><th>Gab. MtD</th><th>%</th><th>Seasonal</th><th>Full Year</th><th>YoY</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  }
  function sUnit(d, u) {
    const p = d.periode, lst = (arr) => arr.map((x) => '<div class="rk-row" style="grid-template-columns:1fr 80px 64px;padding:4px 6px;animation:none"><span><span class="lg-dot" style="background:' + x.warna + '"></span>' + esc(x.nama) + '</span><b style="text-align:right">' + fM(x.ytd) + '</b><span style="text-align:right;color:' + warna(x.pSea) + ';font-weight:700">' + (x.pSea === null ? '–' : P(x.pSea, 0)) + '</span></div>').join('');
    return head('+', 'Kinerja Unit · ' + (u.jenis === 'RO' ? 'Regional Office' : 'Branch Office'), u.nama, 'Matriks pencapaian, KUR per bank, NON KUR per produk, dan realisasi vs target ' + p.y + '.') +
      '<div class="s-body" style="display:grid;grid-template-columns:1.1fr 1fr;gap:12px"><div style="display:flex;flex-direction:column;gap:10px">' + ['KUR', 'NON', 'GAB'].map((k) => { const x = u.u3[k]; return '<div class="tc" style="display:grid;grid-template-columns:110px repeat(3,1fr);gap:8px;align-items:center;padding:8px 12px;border-left:4px solid ' + KC[k] + '"><b>' + KN[k] + '</b>' + [['FY', x.fy], ['Seasonal', x.sea], ['MtD', x.mtd]].map((y) => '<div style="display:flex;align-items:center;gap:6px">' + Ch.donut(y[1].pct, { size: 54, stroke: 6, anim: !reduce, fs: 11 }) + '<div><div class="sm">' + y[0] + '</div><b>' + M(y[1].r) + '</b></div></div>').join('') + '</div>'; }).join('') +
      '<div class="tc" style="flex:1;padding:6px 10px">' + Ch.garis({ labels: BLN, series: [{ name: 'Target', data: u.tren.T, color: 'var(--text-3)', dash: true, dots: false }, { name: String(p.y - 1), data: u.tren.P, color: 'var(--info)', width: 1.6, dots: false }, { name: String(p.y), data: u.tren.R.map((v, i) => (i < p.M ? v : null)), color: 'var(--gab)', width: 2.6, area: true }], h: 170, w: 620, anim: !reduce }) + '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><div class="tc" style="padding:8px 12px"><b>KUR per bank</b> <span class="sm">YtD (M) · % seasonal</span>' + lst(u.bank) + '</div><div class="tc" style="padding:8px 12px;flex:1"><b>NON KUR per produk</b>' + lst(u.non) + '</div></div></div>';
  }
  function sLb(d) {
    const lb = d.leaderboard;
    return head('LB', 'Leaderboard & Reward', lb.program, 'Skor ' + (lb.status === 'Berjalan' ? 'sementara' : 'final') + ' berbasis capaian, YoY, pipeline, aktivitas, disiplin, dan efisiensi anggaran.') + '<div class="s-body" style="display:grid;grid-template-columns:1.4fr 1fr;gap:12px"><div class="tc" style="padding:8px 14px"><b>10 Besar Branch Office</b>' + lb.bo.map((x, i) => '<div class="rk-row" style="grid-template-columns:40px 1fr 1fr 70px;animation-delay:' + i * 0.05 + 's"><span class="n" style="' + (i < 3 ? 'color:var(--orange)' : '') + '">#' + x.peringkat + '</span><b>' + esc(x.nama) + '</b><span class="sm">' + esc(x.ro) + '</span><b style="text-align:right;font-size:16px">' + String(x.total).replace('.', ',') + '</b></div>').join('') + '</div><div class="tc" style="padding:8px 14px"><b>Regional Office</b>' + lb.ro.map((x, i) => '<div class="rk-row" style="grid-template-columns:40px 1fr 70px;animation-delay:' + i * 0.05 + 's"><span class="n">#' + x.peringkat + '</span><b>' + esc(x.nama) + '</b><b style="text-align:right">' + String(x.total).replace('.', ',') + '</b></div>').join('') + '</div></div>';
  }
  function sAkses(d) {
    const a = d.akses, l = a.list.slice().sort((x, y) => (y.online - x.online) || String(y.last || '').localeCompare(String(x.last || '')));
    return head('MA', 'Monitoring Akses', 'Aktivitas Pengguna SiBroMo', 'Online (aktif ≤ 6 menit), terakhir login, belum pernah login, dan jumlah login.') + '<div class="s-body"><div class="tg tg3"><div class="tc"><div class="lab">Online sekarang</div><div class="big" style="color:var(--good)">' + cu(a.online, 'I') + '</div></div><div class="tc"><div class="lab">Belum pernah login</div><div class="big" style="color:var(--bad)">' + cu(a.belum, 'I') + '</div></div><div class="tc"><div class="lab">Total pengguna</div><div class="big">' + cu(a.total, 'I') + '</div></div></div>' +
      '<div class="tc scroller" style="padding:4px 14px"><div class="inner">' + l.map((u) => '<div class="rk-row" style="grid-template-columns:20px 1.4fr 1.2fr 60px 1fr 60px;animation:none"><span class="lg-dot" style="background:' + (u.online ? 'var(--good)' : u.last ? 'var(--text-3)' : 'var(--bad)') + '"></span><b>' + esc(u.nama) + '</b><span class="sm">' + esc(u.unit) + '</span><span class="sm">' + u.role + '</span><span class="sm">' + (u.last ? esc(String(u.last).slice(0, 16)) : 'belum pernah') + '</span><span style="text-align:right">' + (u.n || 0) + '×</span></div>').join('') + '</div></div></div>';
  }

  // ---------------- susun slide
  function susun(d) {
    const n = d.nasional, p = d.periode, sl = [];
    sl.push({ n: 'Highlight Kinerja Subrogasi', f: () => sHighlight(d) });
    sl.push({ n: 'Pencapaian YtD · Seasonal · MtD', f: () => sMatrix(d, n.u3, '01') });
    sl.push({ n: 'Tren Penerimaan Bulanan', f: () => sTren(d) });
    sl.push({ n: 'Kinerja KUR per Bank', f: () => sSeri(d, n.bank, '03', 'Kinerja KUR per Bank', 'Realisasi KUR per Bank ' + p.y, 'Tren bulanan per bank, sparkline, realisasi MtD, dan pertumbuhan MoM.', d.bankTarget) });
    sl.push({ n: 'Kinerja NON KUR per Produk', f: () => sSeri(d, n.non, '04', 'Kinerja NON KUR per Produk', 'Realisasi NON KUR per Produk ' + p.y, 'Tren bulanan 7 produk NON KUR, sparkline, realisasi MtD, dan MoM.', true) });
    sl.push({ n: 'Rincian per Produk (Seasonal)', f: () => sRincian(d) });
    sl.push({ n: 'YoY KUR per Bank', f: () => sYoy(d, n.bank, '06', 'YoY KUR per Bank', 'Tahun Ini vs Tahun Lalu — KUR per Bank') });
    sl.push({ n: 'YoY NON KUR per Produk', f: () => sYoy(d, n.non, '07', 'YoY NON KUR per Produk', 'Tahun Ini vs Tahun Lalu — NON KUR per Produk') });
    sl.push({ n: 'MtD per Produk', f: () => sMtd(d) });
    sl.push({ n: 'Pencapaian per Regional Office', f: () => sRO(d) });
    sl.push({ n: 'Pencapaian per Branch Office', f: () => sBO1020(d), after: (el) => { isi10(el, d, 'GAB'); const ks = ['GAB', 'KUR', 'NON']; let i = 0; clearInterval(S.tabT); S.tabT = setInterval(() => { if (S.paused || S.hover) return; i = (i + 1) % 3; isi10(el, d, ks[i]); }, Math.max(3000, S.dur / 3)); el.querySelector('.tabs10').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) isi10(el, d, b.dataset.tab); }; } });
    sl.push({ n: 'Peringkat Lengkap Branch Office', kali: d.nasional.bo.length > 20 ? 2 : 1, f: () => sBOFull(d), after: (el) => { isiBO(el, d, 'GAB'); $('.bo11-tab', el).onclick = (e) => { const t = e.target.closest('[data-tabbo]'); if (t) isiBO(el, d, t.dataset.tabbo); }; } });
    sl.push({ n: 'Peta Kinerja Branch Office', f: () => sPeta(), after: (el) => petaInit(el, d) });
    sl.push({ n: 'Rincian per BO per RO', f: () => sTabelBO(d), after: gulir });
    if (d.leaderboard) sl.push({ n: 'Leaderboard & Reward', f: () => sLb(d) });
    (d.unit || []).forEach((u) => sl.push({ n: 'Kinerja ' + u.nama, lbl: u.nama, f: () => sUnit(d, u) }));
    if (d.akses) sl.push({ n: 'Monitoring Akses', lbl: d.unitLabel, f: () => sAkses(d), after: gulir });
    return sl;
  }
  /** Durasi slide aktif: slide berdaftar panjang (peringkat lengkap BO) tampil 2× lebih lama agar sempat terbaca saat bergulir. */
  const durNow = () => S.dur * ((S.slides[S.idx] || {}).kali || 1);
  function gulir(el) {
    $$('.scroller', el).forEach((sc) => {
      const tok = (sc._gulir = (sc._gulir || 0) + 1);
      sc.scrollTop = 0;
      const diff = sc.scrollHeight - sc.clientHeight;
      if (diff <= 4 || reduce) return;
      const durasi = Math.max(3000, durNow() - 3500); let jalan = 0, last = 0;
      const step = (t) => {
        if (!sc.isConnected || sc._gulir !== tok) return;
        const dt = last ? t - last : 0; last = t;
        if (!S.paused && !S.hover) jalan += dt;
        const k = Math.max(0, Math.min(1, (jalan - 1500) / durasi));
        sc.scrollTop = Math.round(diff * k);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function hitungNaik(el) {
    if (reduce) return;
    $$('[data-cu]', el).forEach((s) => { const v = +s.dataset.cu, f = s.dataset.f, t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3), x = v * e; s.textContent = f === 'M' ? fM(x) : f === 'P' ? P(x) : Math.round(x); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  }

  // ---------------- pemutaran
  function tampil(i) {
    const n = S.slides.length; if (!n) return;
    S.idx = ((i % n) + n) % n; S.el = 0; clearInterval(S.tabT);
    const body = $('#tvBody'), old = $('.slide.on', body);
    const sl = S.slides[S.idx], el = D.createElement('section'); el.className = 'slide';
    Array.from(body.children).forEach((c) => { if (c.classList.contains('tv-msg')) c.remove(); });
    labelUnit(sl);
    el.innerHTML = sl.f(); body.appendChild(el);
    requestAnimationFrame(() => { el.classList.add('on'); if (old) { old.classList.remove('on'); setTimeout(() => { if (S.map && old.querySelector('#tvmap')) { S.map.remove(); S.map = null; } old.remove(); }, 520); } });
    hitungNaik(el); if (sl.after) setTimeout(() => sl.after(el), 30);
    $('#dots').innerHTML = S.slides.map((s, k) => '<button data-i="' + k + '" data-n="' + esc(s.n) + '" class="' + (k === S.idx ? 'on' : '') + '" aria-label="' + esc(s.n) + '"></button>').join('');
    $('#stat').textContent = (S.idx + 1) + ' / ' + n + ' · ' + sl.n;
  }
  function labelUnit(sl) { const d = S.data || {}; $('#unitLbl').textContent = (sl && sl.lbl ? sl.lbl : 'Nasional') + (d.sumber === 'sementara' ? ' · data sementara' : ''); }
  function loop(t) {
    const dt = S.last ? t - S.last : 0; S.last = t;
    if (!S.paused && !S.hover && S.slides.length) { S.el += dt; if (S.el >= durNow()) tampil(S.idx + 1); }
    $('#prog').style.width = Math.min(100, S.el / durNow() * 100) + '%';
    requestAnimationFrame(loop);
  }
  function jeda(v) { S.paused = v; $('#stage').classList.toggle('paused', S.paused || S.hover); $('#bPlay').innerHTML = S.paused ? '▶' : '❚❚'; }

  // ---------------- muat & segarkan
  async function muat(awal) {
    try {
      const d = await ambil(S.ym);
      if (!d || !d.nasional) throw new Error('Data kosong');
      S.data = d; S.ym = d.periode.ym; S.dur = Math.max(5, d.durasi || 13) * 1000;
      $('#judul').textContent = 'Pencapaian Kinerja Subrogasi s.d ' + BULAN[d.periode.M - 1] + ' ' + d.periode.y;
            $('#credit').textContent = 'Created by Subrogation Division PT Askrindo ' + new Date().getFullYear();
      pilihanPeriode(d.periode.ym);
      const posisi = S.idx; S.slides = susun(d);
      if (awal) tampil(0); else { S.idx = Math.min(posisi, S.slides.length - 1); $('#stat').textContent = (S.idx + 1) + ' / ' + S.slides.length + ' · ' + S.slides[S.idx].n; labelUnit(S.slides[S.idx]); }
      jadwalSegar(d.refreshMenit || 15);
      return true;
    } catch (e) {
      if (awal) $('#tvBody').innerHTML = '<div class="tv-msg"><div><b style="font-size:20px;color:var(--text)">Mode TV tidak dapat dimuat</b><p>' + esc(e.message) + '</p><button class="tv-btn" onclick="location.reload()">Coba lagi</button></div></div>';
      return false;
    }
  }
  let segarT = null;
  function jadwalSegar(menit) {
    clearTimeout(segarT);
    segarT = setTimeout(async function coba(n) {
      n = n || 0;
      if (S.paused) return jadwalSegar(menit);
      const ok = await muat(false);
      if (!ok && n < 3) { segarT = setTimeout(() => coba(n + 1), 15000); return; }
      jadwalSegar(menit);
    }, menit * 60000);
  }
  function pilihanPeriode(ym) {
    const sel = $('#per'), now = new Date(), opts = [];
    const d = new Date(now.getFullYear(), now.getMonth(), 1);
    for (let i = 0; i < 24; i++) { const v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); opts.push(v); d.setMonth(d.getMonth() - 1); }
    if (opts.indexOf(ym) < 0) opts.unshift(ym);
    sel.innerHTML = opts.map((v) => '<option value="' + v + '"' + (v === ym ? ' selected' : '') + '>Data s.d. ' + BLN[+v.slice(5, 7) - 1] + ' ' + v.slice(0, 4) + '</option>').join('');
  }
  function jam() { const d = new Date(); $('#clock').innerHTML = '<i></i>' + HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' WIB'; }
  function skala() { const st = $('#stage'), k = Math.min(innerWidth / 1280, innerHeight / 720); st.style.transform = 'scale(' + k + ')'; }

  D.addEventListener('DOMContentLoaded', () => {
    $$('[data-logo]').forEach(logo); skala(); addEventListener('resize', skala); jam(); setInterval(jam, 15000);
    $('#bPrev').onclick = () => tampil(S.idx - 1); $('#bNext').onclick = () => tampil(S.idx + 1); $('#bPlay').onclick = () => jeda(!S.paused);
    $('#dots').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) tampil(+b.dataset.i); };
    $('#bTema').onclick = () => { tema(D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); if (S.slides.length) tampil(S.idx); };
    $('#bKeluar').onclick = () => { if (window.opener) window.close(); location.href = 'index.html'; };
    $('#bFull').onclick = () => { if (!D.fullscreenElement) D.documentElement.requestFullscreen && D.documentElement.requestFullscreen(); else D.exitFullscreen && D.exitFullscreen(); };
    $('#per').onchange = (e) => { S.ym = e.target.value; muat(true); };
    const body = $('#tvBody'); body.addEventListener('mouseenter', () => { S.hover = true; jeda(S.paused); }); body.addEventListener('mouseleave', () => { S.hover = false; jeda(S.paused); });
    addEventListener('keydown', (e) => { if (e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') tampil(S.idx + 1); else if (e.key === 'ArrowLeft') tampil(S.idx - 1); else if (e.key === ' ') { e.preventDefault(); jeda(!S.paused); } });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      const adaSW = !!navigator.serviceWorker.controller; // layar TV: muat ulang otomatis saat versi baru terpasang
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (adaSW && !window.__sbMuatUlang) { window.__sbMuatUlang = 1; location.reload(); } });
      navigator.serviceWorker.register('./sw.js').then((r) => r && r.update && r.update()).catch(() => { });
    }
    muat(true); requestAnimationFrame(loop);
  });
  window.__tv = S;
})();
