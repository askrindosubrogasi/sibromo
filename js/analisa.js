/* SiBroMo 3.7.0 — Analisa & rekomendasi di Beranda BO dan RO.
   Data dan insight dihitung server (analisa.unit, aturan tetap); tombol Analisa AI meminta penjelasan tambahan dari Penyedia AI
   (analisa.ai, mendahulukan Claude). Dipakai oleh pages-dash.js: App.Analisa.pasang(el, aktif). */
(function () {
  'use strict';
  const A = window.App, { ic, esc, M, pct, pill, swr, modal, kosong, toast } = A;
  const STATUS = { aman: ['good', 'check', 'Sejalan'], waspada: ['warn', 'alert', 'Waspada'], perhatian: ['bad', 'alert', 'Perlu perhatian'], netral: ['info', 'info', 'Belum dinilai'] };
  const TINGKAT = { tinggi: ['bad', 'Prioritas tinggi'], sedang: ['warn', 'Perlu tindakan'], rendah: ['info', 'Catatan'], baik: ['good', 'Baik'] };
  const AREA = { recoveries: 'Recoveries', pipeline: 'Pipeline', kunjungan: 'Kunjungan', anggaran: 'Anggaran', bo: 'BO binaan' };
  const TAUTAN = { '#/jadwal/baru': 'Buat rencana kunjungan', '#/pipeline/baru': 'Tambah pipeline', '#/pipeline/overdue': 'Lihat pipeline overdue', '#/pipeline': 'Lihat pipeline', '#/realisasi': 'Isi realisasi',
    '#/recoveries': 'Input recoveries', '#/rekon': 'Monitoring rekonsiliasi', '#/anggaran': 'Buka anggaran', '#/kinerja': 'Dashboard kinerja', '#/persetujuan': 'Buka persetujuan', '#/jadwal': 'Lihat jadwal', '#/dashpipe': 'Dashboard pipeline' };
  const kali = (v) => (v === null || v === undefined ? '–' : (v >= 100 ? A.ribu(v) : String(Math.round(v * 10) / 10).replace('.', ',')) + '×');
  const kelasPct = (p, b) => (p === null || p === undefined ? '' : p >= b.aman ? 'good' : p >= b.waspada ? 'warn' : 'bad');

  function alertHtml(st, g, b, ekstra) {
    const s = STATUS[st.kode] || STATUS.netral, isi = Math.max(0, Math.min(1, (g.pct || 0) / 1.2));
    return '<div class="anl-alert ' + s[0] + '"><span class="anl-alert-ic">' + ic(s[1]) + '</span><div class="anl-alert-b"><b>' + esc(st.label) + '</b>' +
      '<span>' + (g.pct !== null ? 'Capaian <b>' + pct(g.pct) + '</b> dari target seasonal s.d. hari ini · ' + (g.gap >= 0 ? 'lebih ' + M(g.gap) : 'kurang ' + M(-g.gap)) : 'Target seasonal belum dapat dinilai') + (ekstra || '') + '</span>' +
      (g.pct !== null ? '<div class="anl-gauge" title="Garis: batas waspada ' + pct(b.waspada) + ' dan sejalan ' + pct(b.aman) + '"><i style="width:' + (isi * 100).toFixed(1) + '%"></i><em style="left:' + (b.waspada / 1.2 * 100).toFixed(1) + '%"></em><em style="left:' + (b.aman / 1.2 * 100).toFixed(1) + '%"></em></div>' : '') +
      '</div></div>';
  }
  function metrikHtml(x, b) {
    const g = x.recov.GAB, p = x.pipeline, k = x.kunjungan, an = x.anggaran;
    const kartu = (lab, big, cls, sub, foot) => '<div class="card metric"><span class="lab">' + lab + '</span><div class="big ' + (cls || '') + '">' + big + '</div><div class="sub">' + sub + '</div>' + (foot ? '<div class="foot"><span class="small muted">' + foot + '</span></div>' : '') + '</div>';
    return '<div class="grid g4 kpis anl-metrik">' +
      kartu('Recoveries vs target seasonal', g.pct === null ? '–' : pct(g.pct), kelasPct(g.pct, b), M(g.r) + ' dari ' + M(g.tHI) + ' s.d. hari ini', 'KUR ' + pct(x.recov.KUR.pct) + ' · NON KUR ' + pct(x.recov.NON.pct)) +
      kartu('Pipeline menutup kekurangan', g.kurangSea > 0 ? (p.cover === null ? '–' : pct(p.cover)) : 'Tidak kurang', g.kurangSea > 0 ? (p.cover >= 1 ? 'good' : p.cover >= 0.5 ? 'warn' : 'bad') : 'good', 'Tertimbang jatuh tempo bulan ini ' + M(p.wBulan), g.kurangSea > 0 ? 'Kekurangan s.d. akhir bulan ' + M(g.kurangSea) : p.aktif + ' pipeline aktif') +
      kartu('Kunjungan bulan ini', k.selesai + ' <span class="muted" style="font-size:15px">/ ' + k.rencana + '</span>', '', 'Kepatuhan ' + pct(k.kepatuhan) + (k.lewatBelum ? ' · ' + k.lewatBelum + ' belum direalisasi' : ''), 'Sisa rencana disetujui: ' + k.sisaRencana) +
      kartu('Efektivitas anggaran', kali(an.efek), an.efek !== null && an.bench ? (an.efek >= an.bench ? 'good' : an.efek >= an.bench * 0.5 ? 'warn' : 'bad') : '', 'Nasional ' + kali(an.bench), an.pagu ? 'Serapan ' + pct(an.serapan) + ' · waktu ' + pct(an.waktu) : 'Belum ada pagu') +
      '</div>';
  }
  function insightHtml(list, tanpaTautan) {
    if (!list || !list.length) return kosong('Belum ada temuan');
    return '<div class="anl-ins">' + list.map((i) => {
      const t = TINGKAT[i.tingkat] || TINGKAT.rendah;
      return '<div class="anl-i" data-nada="' + t[0] + '"><div class="anl-i-h">' + pill(t[1], t[0]) + '<span class="small muted">' + esc(AREA[i.area] || i.area) + '</span></div><b class="anl-i-j">' + esc(i.judul) + '</b>' +
        (i.detail ? '<p>' + esc(i.detail) + '</p>' : '') + (i.aksi && i.aksi.length ? '<ul>' + i.aksi.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') +
        (i.href && !tanpaTautan && TAUTAN[i.href] ? '<a class="lnk small bold" href="' + esc(i.href) + '">' + esc(TAUTAN[i.href]) + ' ' + ic('cr', 'sm') + '</a>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function cobHtml(produk, b) {
    if (!produk || !produk.length) return '';
    return '<details class="anl-cob"><summary>Rincian per COB / mitra bank (' + produk.length + ')</summary>' + A.tabel([
      { l: 'COB', f: (p) => '<b>' + esc(p.singkat) + '</b> <span class="small muted">' + esc(p.kat) + '</span>' },
      { l: 'Recoveries', n: 1, f: (p) => M(p.r) },
      { l: 'Pembanding', n: 1, f: (p) => (p.dasar === 'target' ? M(p.tHI) + '<div class="t-sub">target s.d. hari ini</div>' : p.dasar === 'yoy' ? M(p.pHI) + '<div class="t-sub">tahun lalu (tanpa target)</div>' : '–') },
      { l: 'Capaian', n: 1, f: (p) => (p.dasar === 'target' ? '<b class="' + kelasPct(p.pct, b) + '">' + pct(p.pct) + '</b>' : p.dasar === 'yoy' ? '<span class="' + ((p.yoy || 0) < 0 ? 'bad' : 'good') + '">' + (p.yoy >= 0 ? '+' : '') + pct(p.yoy) + '</span>' : '–') },
      { l: 'Kurang', n: 1, f: (p) => (p.kurang ? '<b class="bad">' + M(p.kurang) + '</b>' : '<span class="muted">–</span>') },
      { l: 'Pipeline tertimbang', n: 1, f: (p) => M(p.pipa.w) + '<div class="t-sub">' + p.pipa.n + ' aktif</div>' },
      { l: 'Kunjungan', n: 1, f: (p) => p.kunj.selesai + ' / ' + p.kunj.rencana }
    ], produk, { maxH: 360 }) + '</details>';
  }
  function kepalaHtml(judul, d) {
    const per = d.periode || {};
    return '<div class="anl-h"><div><h2>' + esc(judul) + '</h2><p class="small muted">' + esc(per.label || '') + ' · ' + (per.hkLewat || 0) + ' dari ' + (per.hkTotal || 0) + ' hari kerja berlalu · target seasonal s.d. hari ini = target Jan–bulan lalu + target bulan ini × hari kerja yang berlalu</p></div>' +
      '<button class="btn ' + (d.ai && d.ai.aktif ? 'pri' : '') + '" data-anl="ai">' + ic('zap', 'sm') + 'Analisa AI' + (d.ai && d.ai.aktif && d.ai.utamakan === 'Claude' ? ' · Claude' : '') + '</button></div>';
  }

  /* ---------- Analisa AI ---------- */
  async function jalankanAi(kotak, tombol, data, info, ulang) {
    A.sibuk(tombol, true);
    kotak.innerHTML = '<div class="anl-ai memuat">' + ic('zap', 'sm') + ' Menganalisa dengan AI' + (info && info.aktif && info.utamakan === 'Claude' ? ' (Claude)' : '') + '… biasanya 10–40 detik.</div>';
    try {
      const r = await A.kirim('analisa.ai', Object.assign({}, data, ulang ? { ulang: true } : {}));
      kotak.innerHTML = '<div class="anl-ai"><div class="anl-ai-h"><b>' + ic('zap', 'sm') + ' Analisa AI</b><span class="small muted">' + esc(r.penyedia || '') + (r.model ? ' · ' + esc(r.model) : '') + (r.cache ? ' · dari cache' : '') + '</span></div>' +
        (r.ringkasan ? '<p class="anl-ai-r">' + esc(r.ringkasan) + '</p>' : '') +
        (r.prioritas && r.prioritas.length ? '<ol class="anl-ai-p">' + r.prioritas.map((p) => '<li><b>' + esc(p.judul) + '</b>' + (p.alasan ? '<p>' + esc(p.alasan) + '</p>' : '') + (p.aksi && p.aksi.length ? '<ul>' + p.aksi.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') + '</li>').join('') + '</ol>' : '') +
        '<div class="grid g2">' + (r.risiko && r.risiko.length ? '<div><span class="lab small bold">Risiko</span><ul>' + r.risiko.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '') +
        (r.peluang && r.peluang.length ? '<div><span class="lab small bold">Peluang</span><ul>' + r.peluang.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '') + '</div>' +
        '<div class="anl-ai-f"><span class="small muted">Hasil AI adalah saran berdasarkan angka di atas; periksa kembali sebelum bertindak.</span><button class="btn ghost" data-anl="ai-ulang">' + ic('refresh', 'sm') + 'Analisa ulang</button></div></div>';
    } catch (e) {
      const belum = e.code === 'AI_BELUM' || e.code === 'AI_MATI';   // status AI dibaca langsung dari server (cache Beranda bisa belum tahu kunci baru)
      kotak.innerHTML = '<div class="masuk-info ' + (belum ? 'info' : 'warn') + '" style="margin:0">' + ic(belum ? 'info' : 'alert', 'sm') + '<span>' + esc(e.message) + (belum && A.boot.me.role !== 'KP' ? ' Analisa berbasis data di atas tetap berlaku.' : '') + '</span></div>';
    } finally { A.sibuk(tombol, false); }
  }

  /* ---------- BO (juga dipakai detail BO di Beranda RO) ---------- */
  function isiBO(d, opsi) {
    opsi = opsi || {};
    return alertHtml(d.status, d.recov.GAB, d.batas) + metrikHtml(d, d.batas) +
      '<h3 class="anl-sub">' + (opsi.detail ? 'Rekomendasi untuk BO' : 'Apa yang perlu dilakukan') + '</h3>' + insightHtml(d.insight, opsi.detail) + cobHtml(d.produk, d.batas);
  }
  function pasangBO(el, aktif) {
    el.innerHTML = '<section class="card anl" id="anl"><div class="anl-h"><div><h2>Analisa & rekomendasi</h2><p class="small muted">Menghitung…</p></div></div><div class="sk h"></div><div class="sk l"></div><div class="sk l"></div></section>';
    swr('analisa.unit', {}, (d) => {
      if (!aktif()) return;
      el.innerHTML = '<section class="card anl" id="anl">' + kepalaHtml('Analisa & rekomendasi', d) + isiBO(d) + '<div id="anlAi" class="mt"></div></section>';
      el.querySelector('#anl').onclick = (e) => { const t = e.target.closest('[data-anl]'); if (!t) return; jalankanAi(el.querySelector('#anlAi'), el.querySelector('[data-anl="ai"]'), {}, d.ai, t.dataset.anl === 'ai-ulang'); };
    }).catch((e) => { if (aktif()) el.innerHTML = '<section class="card anl">' + kosong('Analisa belum dapat dimuat', esc(e.message)) + '</section>'; });
  }

  /* ---------- RO ---------- */
  function boTabel(list, b) {
    if (!list.length) return kosong('Belum ada BO binaan');
    return A.tabel([
      { l: 'Status', f: (x) => pill(STATUS[x.status.kode][2], STATUS[x.status.kode][0]) },
      { l: 'BO', f: (x) => '<b>' + esc(x.nama) + '</b>' + (x.cobKurang && x.cobKurang.length ? '<div class="t-sub">kurang di ' + esc(x.cobKurang.join(', ')) + '</div>' : '') },
      { l: 'Capaian', n: 1, f: (x) => '<b class="' + kelasPct(x.pct, b) + '">' + pct(x.pct) + '</b>' },
      { l: 'Selisih s.d. hari ini', n: 1, f: (x) => (x.gap >= 0 ? '<span class="good">+' + M(x.gap) + '</span>' : '<span class="bad">' + M(x.gap) + '</span>') },
      { l: 'Pipeline menutup', n: 1, f: (x) => (x.kurangSea > 0 ? (x.cover === null ? '–' : pct(x.cover)) : '<span class="muted">tidak kurang</span>') + '<div class="t-sub">' + x.pipaAktif + ' aktif</div>' },
      { l: 'Kepatuhan', n: 1, f: (x) => pct(x.kepatuhan) + (x.lewatBelum ? '<div class="t-sub">' + x.lewatBelum + ' belum realisasi</div>' : '') },
      { l: 'Efektivitas', n: 1, f: (x) => kali(x.efek) },
      { l: 'Alasan utama → aksi', f: (x) => '<span class="anl-alasan">' + esc(x.alasan) + '</span>' + (x.aksi ? '<div class="t-sub">' + esc(x.aksi) + '</div>' : '') },
      { l: '', f: (x) => '<button class="btn ghost" data-bo="' + esc(x.unit) + '">Detail</button>' }
    ], list, { maxH: 520 });
  }
  function pasangRO(el, aktif) {
    el.innerHTML = '<section class="card anl" id="anl"><div class="anl-h"><div><h2>Analisa wilayah & status BO</h2><p class="small muted">Menghitung…</p></div></div><div class="sk h"></div><div class="sk l"></div><div class="sk l"></div></section>';
    swr('analisa.unit', {}, (d) => {
      if (!aktif()) return;
      const w = d.wilayah, h = d.hitung;
      const chips = '<div class="anl-chips">' + [['perhatian', h.perhatian], ['waspada', h.waspada], ['aman', h.aman], ['netral', h.netral]].filter((c) => c[1] || c[0] !== 'netral').map((c) => pill(c[1] + ' ' + STATUS[c[0]][2], STATUS[c[0]][0])).join('') + '</div>';
      el.innerHTML = '<section class="card anl" id="anl">' + kepalaHtml('Analisa wilayah & status BO', d) +
        alertHtml(w.status, w.recov.GAB, d.batas, ' · wilayah ' + esc(w.nama)) + chips + metrikHtml(w, d.batas) +
        '<h3 class="anl-sub">Status BO binaan</h3>' + boTabel(d.bo, d.batas) +
        '<h3 class="anl-sub">Temuan & rekomendasi wilayah</h3>' + insightHtml(w.insight) + cobHtml(w.produk, d.batas) + '<div id="anlAi" class="mt"></div></section>';
      el.querySelector('#anl').onclick = (e) => {
        const bo = e.target.closest('[data-bo]'); if (bo) { detailBO(bo.dataset.bo, d.ai); return; }
        const t = e.target.closest('[data-anl]'); if (t) jalankanAi(el.querySelector('#anlAi'), el.querySelector('[data-anl="ai"]'), {}, d.ai, t.dataset.anl === 'ai-ulang');
      };
    }).catch((e) => { if (aktif()) el.innerHTML = '<section class="card anl">' + kosong('Analisa belum dapat dimuat', esc(e.message)) + '</section>'; });
  }
  async function detailBO(bo, info) {
    const m = modal({ title: 'Analisa ' + A.unitNama(bo), size: 'wide', body: '<div class="anl"><div class="sk h"></div><div class="sk l"></div></div>', noFocus: true });
    try {
      const d = await A.get('analisa.unit', { bo }, { ttl: 60 });
      m.body.innerHTML = '<div class="anl">' + '<div class="anl-h"><p class="small muted">' + esc(d.periode.label) + ' · ' + d.periode.hkLewat + ' dari ' + d.periode.hkTotal + ' hari kerja berlalu</p><button class="btn ' + (info && info.aktif ? 'pri' : '') + '" data-anl="ai">' + ic('zap', 'sm') + 'Analisa AI BO ini</button></div>' +
        isiBO(d, { detail: true }) + '<div id="anlAiBo" class="mt"></div></div>';
      m.body.onclick = (e) => { const t = e.target.closest('[data-anl]'); if (t) jalankanAi(m.body.querySelector('#anlAiBo'), m.body.querySelector('[data-anl="ai"]'), { bo }, info, t.dataset.anl === 'ai-ulang'); };
    } catch (e) { m.body.innerHTML = kosong('Gagal memuat analisa BO', esc(e.message)); }
  }

  A.Analisa = {
    pasang(el, aktif) { const r = A.boot.me.role; if (r === 'BO') return pasangBO(el, aktif); if (r === 'RO') return pasangRO(el, aktif); el.innerHTML = ''; },
    detailBO
  };
})();
