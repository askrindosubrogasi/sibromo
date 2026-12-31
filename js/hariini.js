/* SiBroMo 3.0 — Kinerja Hari Ini (khusus KP): panggung seperti Mode TV, isinya hanya hari ini dan menyegarkan diri tiap ± 15 detik.
   7 slide: ringkasan · penerimaan per bank & produk · entry recoveries per BO · aktivitas BO · aktivitas RO · sedang online · peringatan tanpa aktivitas.
   Aktivitas baru muncul sebagai pemberitahuan di slide mana pun. Data lama tetap tampil bila koneksi terputus. */
(function () {
  'use strict';
  const CFG = window.APP_CONFIG || {}, D = document;
  const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], p2 = (n) => String(n).padStart(2, '0');
  const des = (x, d) => { const t = x.toFixed(d); return (d ? t.replace(/\.?0+$/, '') : t).replace('.', ','); };
  /** Nominal ringkas: 1,25 M · 150 jt · 7,5 jt · 750 rb */
  const R = (n) => { const a = Math.abs(n || 0), t = a >= 999.5e6 ? des(a / 1e9, 2) + ' M' : a >= 1e6 ? des(a / 1e6, a >= 1e8 ? 0 : 1) + ' jt' : a >= 1e3 ? Math.round(a / 1e3) + ' rb' : String(Math.round(a)); return (n < 0 ? '-' : '') + t; };
  const tglP = (t) => +t.slice(8, 10) + ' ' + BLN[+t.slice(5, 7) - 1];
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = { d: null, idx: 0, paused: false, hover: false, el: 0, last: 0, slides: [], dur: 13000, maxI: -1, baru: {}, geser: 0, gagal: 0, tunda: null, henti: false };

  // ---------------- jenis aktivitas
  const IK = {
    recov: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01', jadwal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4', real: 'M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12zM9 10l2.2 2.2L15 8.5',
    pipe: 'M3 3v18h18M7 15l4-4 3 3 6-7', angg: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M16 14h.01', putus: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM8 12l3 3 5-6',
    kembali: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', lain: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', awas: 'M12 3 2 20.5h20zM12 10v4.5M12 17.5h.01', ada: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM8 12l3 3 5-6', users: 'M17 21a6 6 0 0 0-12 0M11 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21a5 5 0 0 0-4-4.9M16 3.1a4 4 0 0 1 0 7.8'
  };
  const ic = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IK[n] || IK.lain) + '"/></svg>';
  const JN = { recov: 'Entry recoveries', jadwal: 'Rencana kegiatan', real: 'Realisasi kegiatan', pipe: 'Pipeline', angg: 'Anggaran' };

  // ---------------- tema & logo (sama dengan Mode TV)
  const LOGO = { sibromo: ['assets/Logo_SiBroMo_2024.png', 'assets/Logo_SiBroMo_2024_white.png', 'SiBroMo'], askrindo: ['assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png', 'assets/Logo_Askrindo_5_Logo_Putih.png', 'ASKRINDO'] };
  function logo(el) {
    const L = LOGO[el.dataset.logo], src = L[D.documentElement.dataset.theme === 'dark' ? 1 : 0]; if (el.dataset.src === src) return; el.dataset.src = src;
    const fb = '<span style="font-family:var(--f-h);font-weight:700;font-size:18px;letter-spacing:.06em">' + L[2] + '</span>', i = new Image();
    i.style.height = (el.dataset.h || 30) + 'px'; i.style.display = 'block'; i.alt = L[2]; i.onload = () => { el.innerHTML = ''; el.appendChild(i); }; i.onerror = () => { el.innerHTML = fb; }; i.src = src; if (!el.innerHTML) el.innerHTML = fb;
  }
  const tema = (t) => { D.documentElement.dataset.theme = t; try { localStorage.setItem('sb_tema_tv', t); } catch (e) { } $$('[data-logo]').forEach(logo); };
  try { D.documentElement.dataset.theme = localStorage.getItem('sb_tema_tv') || 'dark'; } catch (e) { }

  // ---------------- data
  async function ambil() {
    if (!CFG.GAS_URL || /GANTI|XXXX/.test(CFG.GAS_URL)) throw new Error('Konfigurasi belum lengkap: isi GAS_URL di js/config.js.');
    let sesi = null; try { sesi = JSON.parse(localStorage.getItem('sb_sesi') || 'null'); } catch (e) { }     // dibaca tiap kali: masuk ulang di tab lain langsung terpakai
    const salah = (m, k) => { const e = new Error(m); e.kode = k; return e; };
    if (!sesi || !sesi.token || !(sesi.exp > Date.now())) throw salah('Sesi berakhir. Silakan masuk kembali.', 'AUTH');
    const ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(() => ctl && ctl.abort(), 40000);
    try {
      const r = await fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'hariini.data', token: sesi.token, data: {} }), signal: ctl ? ctl.signal : undefined });
      const j = await r.json();
      if (!j.success) throw salah(/tidak dikenal/.test(j.message || '') ? 'Backend belum diperbarui ke versi 3.9.6 (Deploy → Kelola deployment → Versi baru).' : j.code === 'FORBIDDEN' ? 'Layar Kinerja Hari Ini hanya untuk akun Kantor Pusat.' : (j.message || 'Data tidak dapat dimuat.'), j.code || 'ERR');
      return j.data;
    } finally { clearTimeout(tm); }
  }

  // ---------------- komponen
  const nama = (u) => (S.d.nama[u] || u), roNama = (u) => (S.d.induk[u] ? nama(S.d.induk[u]) : '');
  const head = (no, kat, judul, ket) => '<div class="s-head"><div class="no"><b>' + no + '</b>' + esc(kat) + '</div><h2>' + esc(judul) + '</h2><p>' + ket + '</p></div>';
  const katP = (k) => { const p = S.d.terima.produk.filter((x) => x.k === k)[0]; return p ? p.kat : 'NON'; };
  const namaP = (k) => { const n = S.d.prod[k] || k; return katP(k) === 'KUR' && !/^kur/i.test(n) ? 'KUR ' + n : n; };
  const chipP = (p) => p.map((x) => '<span class="hi-p ' + katP(x[0]).toLowerCase() + '">' + esc(namaP(x[0])) + (x[1] ? ' <b>' + R(x[1]) + '</b>' : '') + '</span>').join('');
  const kosong = (t, s) => '<div class="hi-kosong"><b>' + t + '</b><span>' + s + '</span></div>';
  /** Satu baris arus aktivitas. */
  function barisAk(f, polos) {
    const ro = f.r === 'RO', ik = f.j === 'putus' ? (f.a === 'K' ? 'kembali' : 'putus') : f.j, x = f.c > 1 ? f.x.replace(/^(\S+) /, '$1 ' + f.c + ' ') : f.x;
    const utk = f.bs.length && f.j !== 'recov' ? 'dari ' + f.bs.slice(0, 3).map(nama).join(', ') + (f.bs.length > 3 ? ' +' + (f.bs.length - 3) + ' BO' : '') : '';
    const st = f.pt ? '<span class="hi-st ' + f.pt.a + '">' + (f.pt.a === 'S' ? 'Disetujui' : 'Dikembalikan') + ' ' + f.pt.t.slice(0, 5) + '</span>' : (!ro && /^Mengajukan/.test(f.x)) || /^Mengirim pert/.test(f.x) ? '<span class="hi-st M">Menunggu ' + (ro ? 'KP' : 'RO') + '</span>' : '';
    const ket = [f.s ? esc(f.s) : '', utk ? esc(utk) : ''].filter(String).join(' · ');
    return '<div class="ak ' + ik + (!polos && S.baru[f.i] ? ' baru' : '') + '"><span class="jam">' + f.t.slice(0, 5) + '</span><span class="ik">' + ic(ik) + '</span><div class="isi"><div class="a"><b>' + esc(nama(f.u)) + '</b>' + (ro ? '' : '<span>' + esc(roNama(f.u)) + '</span>') + '</div><div class="b">' + esc(x) + '</div>' +
      (f.p.length || ket ? '<div class="c">' + chipP(f.p.slice(0, 4)) + (f.p.length > 4 ? '<span class="hi-p">+' + (f.p.length - 4) + ' produk</span>' : '') + (ket ? '<span class="kt">' + ket + '</span>' : '') + '</div>' : '') + '</div>' +
      '<div class="kn">' + (f.n ? '<b>' + R(f.n) + '</b>' + (f.nl ? '<span>' + f.nl + '</span>' : '') : '') + st + '</div></div>';
  }
  const arus = (l, k, s) => (l.length ? l.map((f) => barisAk(f)).join('') : kosong(k, s));

  // ---------------- 01 ringkasan
  function sRingkas(d) {
    const t = d.terima, tot = t.kur + t.non, lalu = t.lalu.kur + t.lalu.non, nE = d.entry.length, j = d.jml;
    const bk = (k) => t.produk.filter((p) => p.kat === k && p.n).length;
    const besar = (lab, n, warna, ket) => '<div class="tc hi-b" style="--w:' + warna + '"><div class="lab">' + lab + '</div><div class="big">Rp ' + R(n) + '</div><div class="sm">' + ket + '</div></div>';
    const ubin = (ik, lab, n, ket) => '<div class="tc hi-u ' + ik + '"><span class="ik">' + ic(ik) + '</span><div><div class="mid">' + n + '</div><div class="l">' + lab + '</div><div class="sm">' + ket + '</div></div></div>';
    const chipOn = (l) => l.map((x) => '<span class="hi-on">' + esc(nama(x.u)) + '</span>').join('');
    const onRO = d.peta.filter((r) => r.on), onBO = [].concat.apply([], d.peta.map((r) => r.bo)).filter((b) => b.on);
    return head('01', 'Ringkasan Hari Ini', 'Penerimaan & Aktivitas ' + HARI[tglHari(d.tgl)] + ', ' + tglP(d.tgl), 'Penerimaan bertanggal hari ini dari entry harian BO, ditambah aktivitas BO dan RO sejak pukul 00.00 WIB.' + (d.kerja ? '' : ' Hari ini bukan hari kerja' + (d.libur ? ' (' + esc(d.libur) + ')' : '') + '.')) +
      '<div class="s-body"><div class="tg hi-3">' + besar('Total diterima hari ini', tot, 'var(--gab)', 'Hari kerja sebelumnya (' + tglP(t.lalu.tgl) + '): <b>Rp ' + R(lalu) + '</b>') + besar('KUR', t.kur, 'var(--kur)', '<b>' + bk('KUR') + '</b> bank · sebelumnya <b>Rp ' + R(t.lalu.kur) + '</b>') + besar('NON KUR', t.non, 'var(--non)', '<b>' + bk('NON') + '</b> produk · sebelumnya <b>Rp ' + R(t.lalu.non) + '</b>') + '</div>' +
      '<div class="tg hi-6">' + ubin('recov', 'Entry recoveries', nE + '<small>/' + d.nBO + ' BO</small>', t.deb + ' debitur membayar') + ubin('jadwal', 'Rencana kegiatan', j.jadwal.n, 'dari ' + j.jadwal.bo + ' BO') + ubin('real', 'Realisasi kegiatan', j.real.n, j.real.rp ? 'tertagih Rp ' + R(j.real.rp) : 'dari ' + j.real.bo + ' BO') +
      ubin('pipe', 'Pipeline diajukan', j.pipe.n, j.pipe.n ? 'senilai Rp ' + R(j.pipe.rp) : 'dari 0 BO') + ubin('angg', 'Anggaran diajukan', j.angg.n, j.angg.n ? 'senilai Rp ' + R(j.angg.rp) : 'dari 0 BO') + ubin('putus', 'Keputusan RO', j.putus.S + j.putus.K, j.putus.S + ' setuju · ' + j.putus.K + ' kembali') + '</div>' +
      '<div class="hi-2"><div class="tc hi-pan"><div class="hi-ph"><b>Aktivitas terbaru</b><span>BO &amp; RO</span></div><div class="scroller">' + arus(d.feed.slice(0, 6), 'Belum ada aktivitas hari ini', 'Entry, pengajuan, dan persetujuan akan muncul di sini begitu dilakukan.') + '</div></div>' +
      '<div class="tc hi-pan"><div class="hi-ph"><b>Sedang online</b><span><b>' + d.onRO + '</b> RO · <b>' + d.onBO + '</b> BO</span></div><div class="scroller hi-onl">' + (onRO.length + onBO.length ? (onRO.length ? '<h5>Regional Office</h5><div>' + chipOn(onRO) + '</div>' : '') + (onBO.length ? '<h5>Branch Office</h5><div>' + chipOn(onBO) + '</div>' : '') : kosong('Belum ada yang online', 'BO dan RO yang membuka SiBroMo akan tampil di sini.')) + '</div></div></div></div>';
  }
  const tglHari = (t) => new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)).getDay();

  // ---------------- 02 penerimaan per bank & per produk
  function sTerima(d) {
    const t = d.terima, panel = (kat, judul, tot, w) => {
      const l = t.produk.filter((p) => p.kat === kat).sort((a, b) => b.n - a.n), mx = Math.max.apply(null, [1].concat(l.map((p) => p.n)));
      return '<div class="tc hi-pan" style="border-top:3px solid ' + w + '"><div class="hi-ph"><b>' + judul + '</b><span class="tot" style="color:' + w + '">Rp ' + R(tot) + '</span></div><div class="hi-bars">' + l.map((p, i) => '<div class="hi-bar' + (p.n ? '' : ' nol') + '" style="animation-delay:' + i * 0.05 + 's"><span class="nm"><i style="background:' + p.w + '"></i>' + esc(kat === 'KUR' ? namaP(p.k) : p.nama) + '</span><div class="tbar"><i style="width:' + Math.max(p.n > 0 ? 1.5 : 0, p.n / mx * 100) + '%;background:' + p.w + '"></i></div><b>' + (p.n ? 'Rp ' + R(p.n) : '–') + '</b><span class="kt">' + (p.n || p.bo ? p.deb + ' deb · ' + p.bo + ' BO' : 'belum ada') + '</span></div>').join('') + '</div></div>';
    };
    const tot = t.kur + t.non, m = d.mundur.length;
    return head('02', 'Penerimaan Hari Ini', 'KUR per Bank & NON KUR per Produk', 'Penerimaan bertanggal ' + tglP(d.tgl) + ' yang sudah di-entry BO sampai pukul ' + d.jam.slice(0, 5) + ' WIB, setelah koreksi.') +
      '<div class="s-body"><div class="tg tg2" style="flex:1">' + panel('KUR', 'Penerimaan KUR per bank', t.kur, 'var(--kur)') + panel('NON', 'Penerimaan NON KUR per produk', t.non, 'var(--non)') + '</div>' +
      '<div class="tc hi-tot"><b>Total hari ini</b><span class="mid" style="color:var(--gab)">Rp ' + R(tot) + '</span><span>KUR <b>' + (tot > 0 ? Math.round(t.kur / tot * 100) : 0) + '%</b></span><span>NON KUR <b>' + (tot > 0 ? 100 - Math.round(t.kur / tot * 100) : 0) + '%</b></span><span>Hari kerja sebelumnya <b>Rp ' + R(t.lalu.kur + t.lalu.non) + '</b></span>' + (m ? '<span><b>' + m + '</b> BO juga entry untuk tanggal sebelumnya</span>' : '') + '</div></div>';
  }

  // ---------------- 03 entry recoveries per BO
  function sEntry(d) {
    const sudah = {}; d.entry.forEach((e) => (sudah[e.u] = 1));
    const mundur = {}; d.mundur.forEach((m) => (mundur[m.u] = m.tgl)); const hanyaMundur = d.mundur.filter((m) => !sudah[m.u]);
    const baris = (u, i, n, chip, jam) => '<div class="hi-e"><span class="n">' + i + '</span><div class="isi"><div class="a"><b>' + esc(nama(u)) + '</b><span>' + esc(roNama(u)) + (jam ? ' · ' + jam : '') + '</span></div><div class="c">' + chip + '</div></div><b class="nom">' + n + '</b></div>';
    const ketM = (u) => (mundur[u] ? '<span class="kt">juga entry tanggal ' + mundur[u].map(tglP).join(', ') + '</span>' : '');
    const isi = d.entry.map((e, i) => baris(e.u, i + 1, e.nihil ? 'Nihil' : 'Rp ' + R(e.n), (e.nihil ? '<span class="hi-p">Tidak ada penerimaan</span>' : chipP(e.p)) + ketM(e.u), e.t)).join('') +
      hanyaMundur.map((m) => baris(m.u, '·', '–', '<span class="kt">entry untuk tanggal ' + m.tgl.map(tglP).join(', ') + '</span>', '')).join('');
    const per = d.peta.filter((r) => r.bo.length).map((r) => { const s = r.bo.filter((b) => sudah[b.u]).length; return '<div class="hi-pr"><span>' + esc(r.nama) + '</span><div class="tbar"><i style="width:' + s / r.bo.length * 100 + '%;background:' + (s === r.bo.length ? 'var(--good)' : 'var(--info)') + '"></i></div><b>' + s + '<small>/' + r.bo.length + '</small></b></div>'; }).join('');
    return head('03', 'Entry Recoveries', 'Entry Recoveries per Branch Office', 'Nominal dan rincian bank/produk tiap BO untuk tanggal ' + tglP(d.tgl) + ', diurutkan dari penerimaan terbesar.') +
      '<div class="s-body"><div class="hi-2 l"><div class="tc hi-pan"><div class="hi-ph"><b>Branch Office yang sudah entry</b><span>Rp <b>' + R(d.terima.kur + d.terima.non) + '</b></span></div><div class="scroller">' + (isi || kosong('Belum ada BO yang entry hari ini', 'Begitu BO menyimpan recoveries, nominal dan bank/produknya tampil di sini.')) + '</div></div>' +
      '<div class="tc hi-pan"><div class="hi-ph"><b>Sudah entry per wilayah</b><span><b>' + d.entry.length + '</b> dari ' + d.nBO + ' BO</span></div><div class="hi-prs">' + per + '</div></div></div></div>';
  }

  // ---------------- 04 aktivitas BO
  function sBO(d) {
    const sel = (n, k) => '<td class="' + (n ? 'ada ' + k : '') + '">' + (n || '–') + '</td>';
    const t = d.bo.map((b) => '<tr><td><b>' + esc(nama(b.u)) + '</b><span>' + esc(roNama(b.u)) + '</span></td><td class="' + (b.recov ? 'ada recov' : '') + '">' + (b.recov ? (b.rp ? R(b.rp) : 'ya') : '–') + '</td>' + ['jadwal', 'real', 'pipe', 'angg'].map((k) => sel(b[k], k)).join('') + '<td>' + b.t.slice(0, 5) + '</td></tr>').join('');
    const l = d.feed.filter((f) => f.r === 'BO'), diam = diamHariIni(d).bo.length;
    return head('04', 'Aktivitas Branch Office', 'Apa yang Dikerjakan BO Hari Ini', 'Entry recoveries, rencana dan realisasi kegiatan, pipeline, serta anggaran yang diajukan ke RO. <b>' + (d.nBO - diam) + '</b> BO sudah beraktivitas, <b>' + diam + '</b> belum.') +
      '<div class="s-body"><div class="hi-2 l"><div class="tc hi-pan"><div class="scroller">' + (t ? '<table class="ttbl hi-t"><thead><tr><th>Branch Office</th><th>Recoveries</th><th>Rencana</th><th>Realisasi</th><th>Pipeline</th><th>Anggaran</th><th>Terakhir</th></tr></thead><tbody>' + t + '</tbody></table>' : kosong('Belum ada aktivitas BO hari ini', 'Tabel terisi begitu ada BO yang entry atau mengajukan.')) + '</div></div>' +
      '<div class="tc hi-pan"><div class="hi-ph"><b>Terbaru dari BO</b><span>' + d.jam.slice(0, 5) + ' WIB</span></div><div class="scroller">' + arus(l, 'Belum ada aktivitas BO', 'Menunggu aktivitas pertama hari ini.') + '</div></div></div></div>';
  }

  // ---------------- 05 aktivitas RO
  function sRO(d) {
    const by = {}; d.ro.forEach((r) => (by[r.u] = r));
    const k = d.peta.map((p) => {
      const r = by[p.u] || { t: '', n: 0, S: 0, K: 0, k: { jadwal: 0, pipe: 0, angg: 0 }, keg: 0, lain: 0 }, q = (n, l, c) => '<div class="' + (n ? c : 'nol') + '"><b>' + n + '</b><span>' + l + '</span></div>';
      const rinci = [['jadwal', 'rencana'], ['pipe', 'pipeline'], ['angg', 'anggaran']].filter((x) => r.k[x[0]]).map((x) => r.k[x[0]] + ' ' + x[1]).join(' · ');
      return '<div class="tc hi-ro' + (r.n ? '' : ' sepi') + '"><div class="h"><i class="' + (p.on ? 'on' : '') + '"></i><b>' + esc(p.nama) + '</b><span>' + (r.t ? 'terakhir ' + r.t.slice(0, 5) : 'belum ada aktivitas') + '</span></div><div class="q">' + q(r.S, 'Disetujui', 'S') + q(r.K, 'Dikembalikan', 'K') + q(r.keg, 'Kegiatan RO', 'G') + q(r.lain, 'Lainnya', 'G') + '</div><div class="r">' + (rinci ? 'Keputusan: ' + rinci : '&nbsp;') + '</div></div>';
    }).join('');
    return head('05', 'Aktivitas Regional Office', 'Persetujuan & Kegiatan RO Hari Ini', 'Keputusan atas pengajuan BO, kegiatan RO sendiri, serta anggaran dan tanggapan rekonsiliasi (Lainnya). Titik hijau = sedang online.') +
      '<div class="s-body"><div class="hi-2 l"><div class="hi-ros' + (d.peta.length > 8 ? ' padat' : '') + '">' + k + '</div><div class="tc hi-pan"><div class="hi-ph"><b>Terbaru dari RO</b><span>' + d.jam.slice(0, 5) + ' WIB</span></div><div class="scroller">' + arus(d.feed.filter((f) => f.r === 'RO'), 'Belum ada aktivitas RO', 'Persetujuan dan kegiatan RO akan tampil di sini.') + '</div></div></div></div>';
  }

  // ---------------- 06 sedang online
  function sOnline(d) {
    const ket = (x) => (x.on ? (x.m ? x.m + ' mnt' : '') : x.masuk || '');
    const k = d.peta.map((r) => '<div class="tc hi-ol"><div class="h' + (r.on ? ' on' : '') + '"><i></i><b>' + esc(r.nama) + '</b><span>' + (r.on ? 'online' : r.masuk ? 'masuk ' + r.masuk : 'offline') + '</span></div><div class="g">' + r.bo.slice().sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || (b.akt - a.akt)).map((b) => '<span class="' + (b.on ? 'on' : b.masuk || b.akt ? 'tadi' : '') + '"><i></i><em>' + esc(nama(b.u).replace(/^BO /, '')) + '</em><small>' + ket(b) + '</small></span>').join('') + '</div><div class="f">' + r.bo.filter((b) => b.on).length + ' dari ' + r.bo.length + ' BO online</div></div>').join('');
    return head('06', 'Sedang Online', d.onRO + ' RO dan ' + d.onBO + ' BO Sedang Online', 'Online = aktif di SiBroMo dalam 6 menit terakhir. ' + (d.peta.length > 8 ? 'Nama yang lebih terang sudah masuk hari ini, tetapi sedang tidak aktif.' : 'Yang tidak online menampilkan jam masuk terakhir hari ini.')) +
      '<div class="s-body"><div class="hi-ols' + (d.peta.length > 8 ? ' padat' : '') + '">' + k + '</div></div>';
  }

  // ---------------- 07 peringatan: tanpa aktivitas sama sekali
  /** RO & BO yang hari ini belum melakukan apa pun (entry, pengajuan, realisasi, atau persetujuan). Masuk ke aplikasi saja belum dihitung. */
  function diamHariIni(d) {
    const urut = (l) => l.sort((a, b) => (a.on || a.masuk ? 1 : 0) - (b.on || b.masuk ? 1 : 0));       // yang belum masuk sama sekali lebih dulu
    return { ro: urut(d.peta.filter((r) => !r.akt)), bo: [].concat.apply([], d.peta.map((r) => r.bo.filter((b) => !b.akt))), per: d.peta.map((r) => ({ u: r.u, nama: r.nama, n: r.bo.length, l: urut(r.bo.filter((b) => !b.akt)) })).filter((r) => r.l.length) };
  }
  function sAwas(d) {
    const x = diamHariIni(d), semua = x.ro.concat(x.bo), belum = semua.filter((u) => !u.on && !u.masuk).length, sudah = semua.length - belum;
    const kls = (u) => (u.on || u.masuk ? 'msk' : 'blm'), ket = (u) => (u.on ? 'online' : u.masuk ? 'masuk ' + u.masuk : 'belum masuk');
    const ubin = (c, n, tot, lab, sm) => '<div class="tc hi-u hi-aw ' + c + (n ? '' : ' nol') + '"><span class="ik">' + ic(n ? 'awas' : 'ada') + '</span><div><div class="mid">' + n + (tot ? '<small>/' + tot + '</small>' : '') + '</div><div class="l">' + lab + '</div><div class="sm">' + sm + '</div></div></div>';
    const ro = x.ro.map((r) => '<div class="hi-aro ' + kls(r) + '"><i></i><b>' + esc(r.nama) + '</b><span>' + ket(r) + '</span></div>').join('');
    const bo = x.per.map((r) => '<div class="hi-agr"><h5>' + esc(r.nama) + '<span>' + (r.n === 1 ? '' : r.l.length === r.n ? 'semua ' : r.l.length + ' dari ') + r.n + ' BO</span></h5><div>' + r.l.map((b) => '<span class="' + kls(b) + '"><i></i><em>' + esc(nama(b.u).replace(/^BO /, '')) + '</em>' + (b.on || b.masuk ? '<small>' + (b.on ? 'online' : b.masuk) + '</small>' : '') + '</span>').join('') + '</div></div>').join('');
    const beres = (t) => '<div class="hi-kosong beres">' + ic('ada') + '<b>' + t + '</b><span>Tidak ada yang perlu diingatkan.</span></div>';
    return head('07', 'Peringatan', semua.length ? 'Belum Ada Aktivitas Sama Sekali Hari Ini' : 'Semua RO dan BO Sudah Beraktivitas Hari Ini', (d.kerja ? '' : '<b>Hari ini bukan hari kerja' + (d.libur ? ' (' + esc(d.libur) + ')' : '') + ', jadi daftar ini wajar.</b> ') + 'Belum ada entry, pengajuan, realisasi, atau persetujuan sampai pukul ' + d.jam.slice(0, 5) + ' WIB. Masuk ke aplikasi saja belum dihitung sebagai aktivitas.') +
      '<div class="s-body"><div class="tg tg4">' + ubin('a', x.ro.length, d.nRO, 'RO tanpa aktivitas', 'Regional Office') + ubin('a', x.bo.length, d.nBO, 'BO tanpa aktivitas', 'Branch Office') + ubin('blm', belum, 0, 'Belum masuk hari ini', '<i class="ttk blm"></i>BO dan RO') + ubin('msk', sudah, 0, 'Sudah masuk, belum ada aktivitas', '<i class="ttk msk"></i>BO dan RO, dengan jam masuknya') + '</div>' +
      '<div class="hi-2 aw"><div class="tc hi-pan"><div class="hi-ph"><b>Regional Office</b><span><b>' + x.ro.length + '</b> dari ' + d.nRO + '</span></div><div class="scroller">' + (ro || beres('Semua RO sudah beraktivitas')) + '</div></div>' +
      '<div class="tc hi-pan"><div class="hi-ph"><b>Branch Office</b><span><b>' + x.bo.length + '</b> dari ' + d.nBO + '</span></div><div class="scroller">' + (bo ? '<div class="hi-ags">' + bo + '</div>' : beres('Semua BO sudah beraktivitas')) + '</div></div></div></div>';
  }
  const kali = (n, per) => Math.max(1, Math.min(4, n / per));
  const susun = (d) => [
    { n: 'Ringkasan Hari Ini', f: () => sRingkas(S.d), k: () => 1.4 }, { n: 'Penerimaan per Bank & Produk', f: () => sTerima(S.d), k: () => 1.2 },
    { n: 'Entry Recoveries per BO', f: () => sEntry(S.d), k: () => kali(S.d.entry.length + S.d.mundur.length, 7) }, { n: 'Aktivitas Branch Office', f: () => sBO(S.d), k: () => kali(Math.max(S.d.bo.length, S.d.feed.length), 9) },
    { n: 'Aktivitas Regional Office', f: () => sRO(S.d), k: () => kali(S.d.feed.filter((f) => f.r === 'RO').length, 7) }, { n: 'Sedang Online', f: () => sOnline(S.d), k: () => 1.2 },
    { n: 'Peringatan: Tanpa Aktivitas', f: () => sAwas(S.d), k: () => kali(diamHariIni(S.d).bo.length, 40) }];

  // ---------------- pemutaran
  const durNow = () => { const s = S.slides[S.idx]; return S.dur * (s ? s.k() : 1); };
  function status() { const n = S.slides.length; $('#dots').innerHTML = S.slides.map((s, k) => '<button data-i="' + k + '" data-n="' + esc(s.n) + '" class="' + (k === S.idx ? 'on' : '') + '" aria-label="' + esc(s.n) + '"></button>').join(''); $('#stat').textContent = (S.idx + 1) + ' / ' + n + ' · ' + S.slides[S.idx].n; }
  function tampil(i) {
    const n = S.slides.length; if (!n) return;
    S.idx = ((i % n) + n) % n; S.el = 0;
    const body = $('#tvBody'), lama = $$('.slide', body), el = D.createElement('section'); el.className = 'slide';
    $$('.tv-msg', body).forEach((c) => c.remove());
    el.innerHTML = S.slides[S.idx].f(); body.appendChild(el);
    requestAnimationFrame(() => { el.classList.add('on'); lama.forEach((o) => { o.classList.remove('on'); setTimeout(() => o.remove(), 520); }); });
    status();
  }
  /** Data baru: isi slide yang sedang tampil diganti di tempat (tanpa animasi ulang, posisi gulir tetap). */
  function perbarui() {
    const el = $$('.slide', $('#tvBody')).pop(); if (!el) return tampil(S.idx);
    const pos = $$('.scroller', el).map((s) => s.scrollTop);
    el.classList.add('diam'); el.innerHTML = S.slides[S.idx].f(); $$('.scroller', el).forEach((s, i) => { s.scrollTop = pos[i] || 0; });
  }
  function loop(t) {
    const dt = S.last ? Math.min(1000, t - S.last) : 0; S.last = t;
    if (!S.paused && !S.hover && S.slides.length) {
      S.el += dt; const dur = durNow();
      if (S.el >= dur) tampil(S.idx + 1);
      else if (!reduce) { const k = Math.max(0, Math.min(1, (S.el - 2500) / Math.max(1500, dur - 5000))); $$('.slide.on .scroller').forEach((s) => { const x = s.scrollHeight - s.clientHeight; if (x > 4) s.scrollTop = x * k; }); }
    }
    $('#prog').style.width = Math.min(100, S.el / durNow() * 100) + '%';
    requestAnimationFrame(loop);
  }
  function jeda(v) { S.paused = v; $('#stage').classList.toggle('paused', S.paused || S.hover); $('#bPlay').innerHTML = S.paused ? '▶' : '❚❚'; }

  // ---------------- pemberitahuan aktivitas baru
  function kabari(l) {
    const box = $('#toast'), satu = (html) => { const e = D.createElement('div'); e.className = 'hi-kabar'; e.innerHTML = html; box.appendChild(e); setTimeout(() => { e.classList.add('pergi'); setTimeout(() => e.remove(), 400); }, 8000); };
    l.slice(0, 3).reverse().forEach((f) => satu(barisAk(f, true)));
    if (l.length > 3) satu('<div class="lagi">+' + (l.length - 3) + ' aktivitas baru lainnya</div>');
    while (box.children.length > 4) box.firstChild.remove();
  }

  // ---------------- muat & segarkan
  function live(st) {
    const e = $('#live'), d = S.d; e.className = 'hi-live ' + st;
    $('span', e).textContent = st === 'ok' ? 'LANGSUNG · ' + d.jam : st === 'sesi' ? 'Sesi berakhir' : d ? 'Terputus · data ' + d.jam.slice(0, 5) : 'Memuat…';
  }
  function pesan(e) {
    const masuk = e.kode === 'AUTH' || e.kode === 'MUST_CHANGE';
    $('#tvBody').innerHTML = '<div class="tv-msg"><div><b style="font-size:20px;color:var(--text)">' + (masuk ? 'Masuk kembali untuk melanjutkan' : 'Kinerja Hari Ini tidak dapat dimuat') + '</b><p>' + esc(e.message) + '</p>' + (masuk ? '<a class="tv-btn" href="index.html">Masuk ke SiBroMo</a>' : '<button class="tv-btn" onclick="location.reload()">Coba lagi</button>') + '</div></div>';
  }
  async function muat() {
    if (S.sibuk) return; S.sibuk = true; clearTimeout(S.tunda);
    try {
      const d = await ambil(), lama = S.d, tanda = (x) => JSON.stringify(Object.assign({}, x, { jam: '' }));
      const [j, m, s] = d.jam.split(':').map(Number); S.geser = new Date(+d.tgl.slice(0, 4), +d.tgl.slice(5, 7) - 1, +d.tgl.slice(8, 10), j, m, s) - Date.now();      // jam WIB dari server
      const puncak = d.feed.reduce((x, f) => Math.max(x, f.i), 0), sama = lama && lama.tgl === d.tgl && puncak >= S.maxI;
      const baru = sama ? d.feed.filter((f) => f.i > S.maxI) : [];
      S.baru = {}; baru.forEach((f) => (S.baru[f.i] = 1)); S.maxI = puncak; S.d = d; S.gagal = 0; S.dur = Math.max(5, d.durasi || 13) * 1000;
      $('#judul').textContent = HARI[tglHari(d.tgl)] + ', ' + +d.tgl.slice(8, 10) + ' ' + BULAN[+d.tgl.slice(5, 7) - 1] + ' ' + d.tgl.slice(0, 4);
      if (!S.slides.length) { S.slides = susun(d); tampil(0); } else if (tanda(lama) !== tanda(d) || !$('.slide')) perbarui();
      if (baru.length) kabari(baru);
      live('ok'); jam();
    } catch (e) {
      S.gagal++;
      const sesi = e.kode === 'AUTH' || e.kode === 'MUST_CHANGE';
      if (!S.d) { pesan(e); if (e.kode === 'FORBIDDEN') { S.henti = true; } }
      if (S.d || sesi) live(sesi ? 'sesi' : 'putus'); else { $('#live').className = 'hi-live putus'; $('#live span').textContent = 'Belum terhubung'; }
    }
    S.sibuk = false;
    if (!S.henti) S.tunda = setTimeout(muat, D.hidden ? 60000 : S.gagal ? Math.min(60000, 10000 * S.gagal) : Math.max(8, (S.d && S.d.segar) || 15) * 1000);
  }
  function jam() { const d = new Date(Date.now() + S.geser); $('#clock').innerHTML = p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' WIB'; }
  function skala() { $('#stage').style.transform = 'scale(' + Math.min(innerWidth / 1280, innerHeight / 720) + ')'; }

  D.addEventListener('DOMContentLoaded', () => {
    $$('[data-logo]').forEach(logo); skala(); addEventListener('resize', skala); jam(); setInterval(jam, 5000);
    $('#credit').textContent = 'Created by Subrogation Division PT Askrindo ' + new Date().getFullYear();
    $('#bPrev').onclick = () => tampil(S.idx - 1); $('#bNext').onclick = () => tampil(S.idx + 1); $('#bPlay').onclick = () => jeda(!S.paused);
    $('#dots').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) tampil(+b.dataset.i); };
    $('#bTema').onclick = () => tema(D.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    $('#bKeluar').onclick = () => { if (window.opener) window.close(); location.href = 'index.html#/kinerja'; };
    $('#bFull').onclick = () => { if (!D.fullscreenElement) D.documentElement.requestFullscreen && D.documentElement.requestFullscreen(); else D.exitFullscreen && D.exitFullscreen(); };
    const body = $('#tvBody'); body.addEventListener('mouseenter', () => { S.hover = true; jeda(S.paused); }); body.addEventListener('mouseleave', () => { S.hover = false; jeda(S.paused); });
    addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') tampil(S.idx + 1); else if (e.key === 'ArrowLeft') tampil(S.idx - 1); else if (e.key === ' ') { e.preventDefault(); jeda(!S.paused); } });
    D.addEventListener('visibilitychange', () => { if (!D.hidden && !S.henti) muat(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      const adaSW = !!navigator.serviceWorker.controller;      // layar TV: muat ulang otomatis saat versi baru terpasang
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (adaSW && !window.__sbMuatUlang) { window.__sbMuatUlang = 1; location.reload(); } });
      navigator.serviceWorker.register('./sw.js').then((r) => r && r.update && r.update()).catch(() => { });
    }
    muat(); requestAnimationFrame(loop);
  });
  window.__hari = S; S.muat = muat; S.tampil = tampil;
})();
