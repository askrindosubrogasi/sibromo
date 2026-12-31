/* SiBroMo 3.0 — halaman Beranda, Dashboard Kinerja, Dashboard Pipeline & Produktivitas, Persetujuan, Prognosa. */
(function () {
  'use strict';
  const A = window.App, C = A.Chart, { ic, esc, $, $$, M, Mn, pct, rp, signPct, signM, kelas, tgl, today, ymNow, ymLabel, pill, stPill, katPill, swr, get, act, toast, modal, kosong, skel, tabel } = A;

  // ---------- Filter unit/produk bersama
  function opsiRO() { return (A.boot.units || []).filter((u) => u.Level === 'RO'); }
  function opsiBO(ro) { return (A.boot.units || []).filter((u) => u.Level === 'BO' && (!ro || u.Kode_RO_Induk === ro) && A.boot.me.units.indexOf(u.Kode_Unit) > -1); }
  function filterUnitHtml(st, o) {
    o = o || {}; const me = A.boot.me; let h = '';
    if (me.role === 'KP') h += '<div class="fld"><label>Regional Office (RO)</label><select class="inp" data-flt="ro"><option value="">Semua Regional</option>' + opsiRO().map((u) => '<option value="' + u.Kode_Unit + '"' + (st.ro === u.Kode_Unit ? ' selected' : '') + '>' + esc(u.Kode_Unit === 'RO00' ? 'Main Branch Office' : u.Nama_Singkat || u.Nama_Unit) + '</option>').join('') + '</select></div>';
    if (me.role !== 'BO') h += '<div class="fld"><label>Branch Office (BO)</label><select class="inp" data-flt="bo"><option value="">Semua Cabang</option>' + opsiBO(st.ro).map((u) => '<option value="' + u.Kode_Unit + '"' + (st.bo === u.Kode_Unit ? ' selected' : '') + '>' + esc(u.Nama_Singkat || u.Nama_Unit) + '</option>').join('') + '</select></div>';
    if (o.produk !== false) h += '<div class="fld"><label>Produk</label><select class="inp" data-flt="produk"><option value="">Semua Produk</option><option value="KUR"' + (st.produk === 'KUR' ? ' selected' : '') + '>KUR</option><option value="NON KUR"' + (st.produk === 'NON KUR' ? ' selected' : '') + '>NON KUR</option>' +
      (A.boot.produk || []).filter((p) => p.Produk_Code !== 'KUR').map((p) => '<option value="' + p.Produk_Code + '"' + (st.produk === p.Produk_Code ? ' selected' : '') + '>' + esc(p.Nama_Produk) + '</option>').join('') + '</select></div>';
    return h;
  }
  function ikatFilter(root, st, onChange) {
    $$('[data-flt]', root).forEach((s) => s.addEventListener('change', () => { st[s.dataset.flt] = s.value; if (s.dataset.flt === 'ro') st.bo = ''; onChange(); }));
  }
  function bulanOpsi(nilai, jumlah) {
    const out = [], d = new Date(); d.setDate(1);
    for (let i = 0; i < (jumlah || 24); i++) { const ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); out.push('<option value="' + ym + '"' + (ym === nilai ? ' selected' : '') + '>' + ymLabel(ym) + '</option>'); d.setMonth(d.getMonth() - 1); }
    const op = A.boot.tahunOperasional; if (op && !out.some((o) => o.indexOf(op + '-12') > -1)) for (let m = 12; m >= 1; m--) { const ym = op + '-' + String(m).padStart(2, '0'); out.unshift('<option value="' + ym + '"' + (ym === nilai ? ' selected' : '') + '>' + ymLabel(ym) + '</option>'); }
    return out.join('');
  }
  A.filterUnitHtml = filterUnitHtml; A.ikatFilter = ikatFilter; A.bulanOpsi = bulanOpsi; A.opsiBO = opsiBO;

  // =========================================================== BERANDA
  function sapaan() { const h = new Date().getHours(); return h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam'; }
  A.pages.beranda = {
    judul: 'Beranda',
    async render(el, args, aktif) {
      if (A.boot.me.role === 'BO') return berandaBO(el, aktif);
      const me = A.boot.me, st = A.store.get('st_beranda', { mode: 'bulan', periode: '', ro: '', bo: '', produk: '' });
      const tulis = () => {
        el.innerHTML = '<section class="banner" id="bnr"><span class="chip"><i></i>' + (me.role === 'KP' ? 'KP Command Center · Nasional' : 'RO Command Center · ' + esc(me.unitNama)) + ' · Periode ' + esc(ymLabel(ymNow())) + '</span>' +
          '<h1>' + sapaan() + ', ' + esc(me.nama) + '</h1><p id="bnrTxt">Memuat ringkasan antrean…</p><div class="row"><button class="btn glass" data-a="eksekutif">' + ic('down', 'sm') + 'Unduh Laporan Eksekutif</button><a class="btn pri" href="#/persetujuan" id="btnPers">' + ic('approve', 'sm') + 'Buka Persetujuan</a></div></section>' +
          '<div class="grid g6 kpis mt" id="kartu">' + Array.from({ length: 6 }, () => '<div class="card kpi"><div class="sk h"></div><div class="sk l"></div><div class="sk l"></div></div>').join('') + '</div>' +
          (me.role === 'RO' ? '<div id="anlWrap" class="mt"></div>' : '') +
          '<div class="card mt"><div class="filters"><div class="seg" id="mode">' + [['minggu', 'Minggu'], ['bulan', 'Bulan'], ['tahun', 'Tahun']].map((m) => '<button data-m="' + m[0] + '" class="' + (st.mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>').join('') + '</div>' +
          '<div class="fld"><label>Periode</label><input class="inp" id="per" type="' + (st.mode === 'minggu' ? 'date' : st.mode === 'bulan' ? 'month' : 'number') + '" value="' + esc(st.periode || (st.mode === 'tahun' ? today().slice(0, 4) : st.mode === 'bulan' ? ymNow() : today())) + '"></div>' +
          filterUnitHtml(st) + '<button class="btn ghost" data-a="reset">' + ic('refresh', 'sm') + 'Reset</button></div></div><div class="grid g3 mt" id="ring">' + skel(3) + skel(3) + skel(3) + '</div>';
        $('#mode', el).onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b) return; st.mode = b.dataset.m; st.periode = ''; A.store.set('st_beranda', st); tulis(); };
        $('#per', el).onchange = (e) => { st.periode = e.target.value; A.store.set('st_beranda', st); muat(); };
        ikatFilter(el, st, () => { A.store.set('st_beranda', st); tulis(); });
        el.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'reset') { A.store.del('st_beranda'); A.route(); } if (b.dataset.a === 'eksekutif') A.laporanEksekutif && A.laporanEksekutif(b); if (b.dataset.a === 'tanpa') bukaTanpa(); };
        if (me.role === 'RO' && A.Analisa) A.Analisa.pasang($('#anlWrap', el), aktif);
        muat();
      };
      let dataTerakhir = null;
      const bukaTanpa = () => { const l = (dataTerakhir && dataTerakhir.kartu.boTanpaRencanaList) || []; modal({ title: 'BO tanpa rencana disetujui minggu ini', body: l.length ? '<div class="items">' + l.map((u) => '<div class="item"><div class="body"><b>' + esc(u.nama) + '</b> <span class="muted small">' + esc(u.kode) + '</span></div></div>').join('') + '</div>' : kosong('Semua BO sudah memiliki rencana') }); };
      const muat = () => swr('beranda', { mode: st.mode, periode: st.periode, ro: st.ro, bo: st.bo, produk: st.produk }, (d) => {
        if (!aktif()) return; dataTerakhir = d;
        const k = d.kartu, sc = me.role === 'KP' && !st.ro && !st.bo ? 'secara nasional' : 'dalam cakupan Anda';
        $('#bnrTxt', el).innerHTML = 'Ada <b>' + k.totalMenunggu + ' pengajuan</b> menunggu persetujuan ' + sc + ' dan <b>' + k.pipelineOverdue + ' pipeline overdue</b>.';
        $('#btnPers', el).innerHTML = ic('approve', 'sm') + 'Buka Persetujuan (' + k.totalMenunggu + ')';
        const card = (ikon, warna, tag, tagCls, val, lab, link, href, act) => '<div class="card kpi" ' + (act ? 'data-a="' + act + '"' : 'onclick="location.hash=\'' + href + '\'"') + '><div class="top"><span class="ic ' + warna + '">' + ic(ikon) + '</span>' + pill(tag, tagCls) + '</div><div class="val ' + warna.replace('bg-', 't-') + '">' + val + '</div><div class="lab">' + lab + '</div><span class="lnk ' + warna.replace('bg-', 't-') + '">' + link + ' ' + ic('cr', 'sm') + '</span></div>';
        $('#kartu', el).innerHTML = card('cal', 'bg-orange', 'Approval', 'orange', k.rencanaMenunggu, 'Rencana kunjungan menunggu', 'Buka antrean', '#/persetujuan') +
          card('cal', 'bg-info', 'Perubahan', 'info', k.perubahan, 'Perubahan jadwal / pembatalan', 'Buka antrean', '#/persetujuan') +
          card('pipe', 'bg-navy', 'Pipeline', 'navy', k.pipelineMenunggu, 'Pipeline menunggu approval', 'Buka antrean', '#/persetujuan') +
          card('clock', 'bg-bad', 'Overdue', 'bad', k.pipelineOverdue, 'Pipeline overdue ' + (me.role === 'KP' ? 'nasional' : 'BO binaan'), 'Lihat daftar', '#/pipeline/overdue') +
          card('doc', 'bg-info', 'Minggu ini', 'info', k.boTanpaRencana, 'BO tanpa rencana disetujui', 'Lihat BO', '', 'tanpa') +
          card('clock', 'bg-orange', '> 2 hari kerja', 'orange', k.tertunda, 'Approval tertunda' + (me.role === 'KP' ? ' (kandidat pengganti)' : ''), me.role === 'KP' ? 'Approval pengganti' : 'Buka antrean', '#/persetujuan');
        const r = d.ringkas, kin = d.kinerja;
        $('#ring', el).innerHTML = '<div class="card metric"><div class="row between"><span class="lab">Kinerja recoveries periode</span>' + (kin && kin.sementara && kin.sementara.length ? pill('Sementara', 'warn') : '') + '</div>' +
          (kin ? '<div class="row" style="gap:16px;margin-top:8px">' + C.donut(kin.pct, { size: 96, stroke: 10 }) + '<div><div class="big">' + M(kin.r) + '</div><div class="sub">Target ' + M(kin.t) + ' · Gap <b class="' + kelas(kin.pct) + '">' + signM(kin.r - kin.t) + '</b></div></div></div>' : '<div class="sub">Belum ada data kinerja.</div>') +
          '<div class="foot"><span class="small muted">' + tgl(r.rentang.dari, false) + ' – ' + tgl(r.rentang.sampai, false) + '</span><a href="#/kinerja" class="small bold">Dashboard ' + ic('cr', 'sm') + '</a></div></div>' +
          '<div class="card metric"><span class="lab">Kegiatan kunjungan</span><div class="big">' + r.completed + ' <span class="muted" style="font-size:16px">/ ' + r.rencana + ' rencana</span></div><div class="sub">Kepatuhan rencana <b class="' + kelas(r.kepatuhan) + '">' + pct(r.kepatuhan) + '</b> · target kegiatan ' + M(r.targetKegiatan) + '</div>' + C.hbar(r.kepatuhan) + '<div class="foot"><span class="small muted">Completed ÷ Approved yang lewat</span><a href="#/jadwal" class="small bold">Jadwal ' + ic('cr', 'sm') + '</a></div></div>' +
          '<div class="card metric"><span class="lab">Pipeline aktif</span><div class="big">' + M(r.pipelineNilai) + '</div><div class="sub">Weighted pipeline <b>' + M(r.pipelineWeighted) + '</b></div>' + C.hbar(r.pipelineNilai ? r.pipelineWeighted / r.pipelineNilai : 0, 'var(--non)') + '<div class="foot"><span class="small muted">Probabilitas P1/P2/P3</span><a href="#/dashpipe" class="small bold">Dashboard ' + ic('cr', 'sm') + '</a></div></div>';
      }).catch((e) => { if (aktif()) $('#kartu', el).innerHTML = '<div class="card pad" style="grid-column:1/-1">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      tulis();
    }
  };
  async function berandaBO(el, aktif) {
    const me = A.boot.me;
    el.innerHTML = '<section class="banner"><span class="chip"><i></i>' + esc(me.unitNama) + ' · ' + esc(me.unit) + '</span><h1>' + sapaan() + ', ' + esc(me.nama) + '</h1><p id="bnrTxt">Memuat kegiatan Anda…</p><div class="row"><a class="btn pri" href="#/recoveries">' + ic('money', 'sm') + 'Input Recoveries</a><a class="btn glass" href="#/jadwal/baru">' + ic('plus', 'sm') + 'Buat Rencana</a></div></section><div id="isi" class="mt">' + skel(5) + '</div><div id="anlWrap" class="mt"></div><div id="isi2"></div>';
    if (A.Analisa) A.Analisa.pasang($('#anlWrap', el), aktif);                 // 3.7.0: analisa & rekomendasi (dimuat terpisah, tidak menahan beranda)
    swr('beranda', {}, (d) => {
      if (!aktif()) return;
      $('#bnrTxt', el).innerHTML = '<b>' + d.hariIni.length + ' kegiatan</b> hari ini, <b>' + d.besok.length + '</b> besok' + (d.belumRealisasi ? ' · <b>' + d.belumRealisasi + '</b> jadwal lewat belum direalisasi' : '') + '.';
      const keg = (l, kosongT) => l.length ? '<div class="items">' + l.map((j) => '<div class="item"><div class="body"><div class="tags">' + stPill(j.Status_Jadwal) + katPill(j.Produk_Code) + '</div><div class="ttl">' + esc(j.Nama_Debitur) + (j.Nomor_CL ? ' <span class="cl">' + esc(j.Nomor_CL) + '</span>' : '') + '</div><div class="meta"><span>' + ic('clock', 'sm') + ' ' + esc(j.Jam_Kunjungan || '–') + '</span><span>Tujuan: <b>' + esc(j.Tujuan) + '</b></span>' + (j.Target_Recoveries ? '<span>Target <b>' + rp(j.Target_Recoveries) + '</b></span>' : '') + '<span>' + ic('pin', 'sm') + ' ' + esc(j.Alamat_Kunjungan) + '</span></div></div>' +
        (j.Status_Jadwal === 'Approved' ? '<div class="side"><a class="btn pri" href="#/realisasi/' + encodeURIComponent(j.ID_Jadwal) + '">Isi Realisasi ' + ic('cr', 'sm') + '</a></div>' : '') + '</div>').join('') + '</div>' : '<div class="card pad">' + kosong(kosongT, '', '<a class="btn" href="#/jadwal/baru">' + ic('plus', 'sm') + 'Buat rencana</a>') + '</div>';
      const rv = d.recovHariIni;
      $('#isi', el).innerHTML = '<div class="grid g4 kpis">' +
        '<div class="card kpi" onclick="location.hash=\'#/recoveries\'"><div class="top"><span class="ic ' + (rv.sudah ? 'bg-good' : 'bg-orange') + '">' + ic('money') + '</span>' + pill(rv.sudah ? 'Sudah diinput' : 'Belum diinput', rv.sudah ? 'good' : 'orange') + '</div><div class="val ' + (rv.sudah ? 't-good' : 't-orange') + '">' + (rv.nihil ? 'Nihil' : A.rpPendek(rv.total)) + '</div><div class="lab">Recoveries hari ini</div><span class="lnk">Input harian ' + ic('cr', 'sm') + '</span></div>' +
        '<div class="card kpi" onclick="location.hash=\'#/jadwal\'"><div class="top"><span class="ic bg-info">' + ic('cal') + '</span>' + pill('Minggu ini', 'info') + '</div><div class="val t-info">' + d.pekanIni + '</div><div class="lab">Kegiatan minggu ini · ' + d.menunggu + ' menunggu RO</div><span class="lnk t-info">Jadwal ' + ic('cr', 'sm') + '</span></div>' +
        '<div class="card kpi" onclick="location.hash=\'#/pipeline/overdue\'"><div class="top"><span class="ic bg-bad">' + ic('clock') + '</span>' + pill('Jatuh tempo', 'bad') + '</div><div class="val t-bad">' + d.pipelineJatuhTempo.length + '</div><div class="lab">Pipeline perlu tindak lanjut (≤ 7 hari)</div><span class="lnk t-bad">Lihat daftar ' + ic('cr', 'sm') + '</span></div>' +
        '<div class="card kpi" onclick="location.hash=\'#/feedback\'"><div class="top"><span class="ic bg-navy">' + ic('msg') + '</span>' + pill('Catatan', 'navy') + '</div><div class="val t-navy">' + d.feedbackBaru + '</div><div class="lab">Feedback baru dari RO/KP</div><span class="lnk t-navy">Baca ' + ic('cr', 'sm') + '</span></div></div>';
      $('#isi2', el).innerHTML = '<div class="grid g2 mt"><div class="stack"><h2>Kegiatan hari ini</h2>' + keg(d.hariIni, 'Tidak ada kegiatan disetujui untuk hari ini') + '<h2>Besok</h2>' + keg(d.besok, 'Belum ada kegiatan besok') + '</div>' +
        '<div class="stack"><h2>Pipeline jatuh tempo</h2>' + (d.pipelineJatuhTempo.length ? '<div class="items">' + d.pipelineJatuhTempo.map((p) => '<a class="item" style="color:inherit;text-decoration:none" href="#/pipeline/' + encodeURIComponent(p.Nomor_Pipeline) + '"><div class="body"><div class="tags">' + pill(p.Prioritas, p.Prioritas.toLowerCase()) + stPill(p.Status_Pipeline) + (p.Perlu_Tindak_Lanjut === 'YA' ? pill('Perlu tindak lanjut', 'bad') : '') + '</div><div class="ttl">' + esc(p.Nama_Debitur) + ' <span class="cl">' + esc(p.Nomor_Pipeline) + '</span></div><div class="meta"><span>Target TL <b>' + tgl(p.Target_Tindak_Lanjut) + '</b></span><span>Sisa <b>' + rp(p.Sisa) + '</b></span></div></div></a>').join('') + '</div>' : '<div class="card pad">' + kosong('Tidak ada pipeline jatuh tempo') + '</div>') +
        '<div class="card metric"><span class="lab">Pipeline aktif BO</span><div class="big">' + M(d.pipeline.nilai) + '</div><div class="sub">' + d.pipeline.aktif + ' pipeline · weighted ' + M(d.pipeline.weighted) + '</div></div></div></div>';
    }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
  }

  // =========================================================== DASHBOARD KINERJA
  A.pages.kinerja = {
    judul: 'Dashboard Kinerja',
    async render(el, args, aktif) {
      const me = A.boot.me, st = A.store.get('st_kinerja', { ym: ymNow(), ro: '', bo: '', kategori: 'GAB' }), tabAktif = { v: 'produk' };
      el.innerHTML = '<div class="page-h' + (me.role === 'KP' ? ' aksi3' : '') + '"><div><div class="row"><h1>Dashboard Kinerja Subrogasi</h1><span id="sumber"></span></div><p>Realisasi recoveries resmi & input harian BO (terpisah dari Dashboard Pipeline)</p></div><div class="acts"><button class="btn" data-a="xls">' + ic('down', 'sm') + 'Unduh Excel</button><a class="btn pri" href="tv.html" target="_blank" rel="noopener">' + ic('tv', 'sm') + 'Mode TV</a>' + (me.role === 'KP' ? '<a class="btn navy hi-tombol" href="hariini.html" target="_blank" rel="noopener" title="Penerimaan, aktivitas, dan siapa yang online hari ini"><i class="titik-live"></i>Kinerja Hari Ini</a>' : '') + '</div></div>' +
        '<div class="card"><div class="filters"><div class="fld"><label>Periode (Bulan)</label><select class="inp" id="ym">' + bulanOpsi(st.ym) + '</select></div>' + filterUnitHtml(st, { produk: false }) +
        '<div class="fld"><label>Kategori Produk</label><div class="seg navy" id="kat">' + [['GAB', 'Semua'], ['KUR', 'KUR'], ['NON', 'NON KUR']].map((k) => '<button data-k="' + k[0] + '" class="' + (st.kategori === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</div></div><button class="btn ghost" data-a="reset">' + ic('refresh', 'sm') + 'Reset</button></div></div>' +
        '<div class="grid g3 mt" id="m3">' + skel(5) + skel(5) + skel(5) + '</div><div class="grid g-1-2 mt"><div class="card" id="komp">' + skel(4) + '</div><div class="card" id="harian">' + skel(4) + '</div></div>' +
        '<div class="card mt" id="trenB">' + skel(3) + '</div><div class="card mt"><div class="tabs" id="tabs"><button data-t="produk" class="on">Rincian per Produk</button>' + (me.role !== 'BO' ? '<button data-t="ro">Per Regional Office (RO)</button><button data-t="bo">Per Branch Office (BO)</button>' : '') + '<span class="hdr-sp"></span><span class="small muted" style="align-self:center;white-space:nowrap">Satuan: Milyar Rupiah (M)</span></div><div id="tbl">' + skel(6) + '</div></div>';
      let D0 = null;
      const simpan = () => A.store.set('st_kinerja', st);
      $('#ym', el).onchange = (e) => { st.ym = e.target.value; simpan(); muat(); };
      $('#kat', el).onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; st.kategori = b.dataset.k; $$('#kat button', el).forEach((x) => x.classList.toggle('on', x === b)); simpan(); muat(); };
      ikatFilter(el, st, () => { simpan(); A.route(); });
      $('#tabs', el).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; tabAktif.v = b.dataset.t; $$('#tabs [data-t]', el).forEach((x) => x.classList.toggle('on', x === b)); if (D0) tulisTabel(D0); };
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'reset') { A.store.del('st_kinerja'); A.route(); } if (b.dataset.a === 'xls' && D0) eksporKinerja(D0); if (b.dataset.a === 'det') { tabAktif.v = 'produk'; $('#tbl', el).scrollIntoView({ behavior: 'smooth' }); } });
      const kartu = (judul, sub, ikon, u, pctKey, lbT, foot) => '<div class="card metric"><div class="row between" style="align-items:flex-start"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><span class="ic bg-navy" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center;flex:none">' + ic(ikon) + '</span><div><b style="font-size:15px">' + judul + '</b><div class="small muted">' + sub + '</div></div></div>' + pill(pct(u.pct), kelas(u.pct) || '') + '</div>' +
        '<div class="big" style="font-size:32px">' + M(u.r) + ' <span class="small muted" style="font-family:var(--f)">' + lbT[0] + '</span></div><div class="kv mt-s"><div><div class="k">' + lbT[1] + '</div><div class="v">' + M(u.t) + '</div></div><div><div class="k">Gap</div><div class="v ' + (u.gap >= 0 ? 'good' : 'bad') + '">' + signM(u.gap) + '</div></div></div><div class="foot">' + foot + '<button class="btn ghost sm" data-a="det">Detail ' + ic('cr', 'sm') + '</button></div></div>';
      const yoyPill = (y) => pill(signPct(y.pct) + ' (' + signM(y.diff) + ') YoY', y.pct === null ? '' : y.pct >= 0 ? 'good' : 'bad');
      function tulisTabel(d) {
        const fmtP = (x) => '<span class="' + kelas(x) + ' bold">' + pct(x) + '</span>', fmtY = (x) => (x === null ? '–' : '<span class="' + (x >= 0 ? 'good' : 'bad') + '">' + (x >= 0 ? '+' : '') + (x * 100).toFixed(1).replace('.', ',') + '%</span>');
        if (tabAktif.v === 'produk') {
          // Semua bank KUR dan semua produk NON KUR selalu tampil (juga saat angkanya masih 0), dikelompokkan A. KUR / B. NON KUR.
          const adaT = (r) => d.bankTarget || !/^KUR_/.test(r.kode), g = (fn) => (r) => (r.grp ? '' : fn(r));
          const baris = [{ grp: 1, kode: 'GRP_KUR', nama: 'A. KUR', _cls: 'grp kur' }];
          d.produk.forEach((r) => { baris.push(Object.assign({ _cls: r.total ? 'tot' : r.sub ? 'sub' : '' }, r)); if (r.kode === 'SUB_KUR') baris.push({ grp: 1, kode: 'GRP_NON', nama: 'B. NON KUR', _cls: 'grp non' }); });
          $('#tbl', el).innerHTML = tabel([{ l: 'Produk / Bank', f: (r) => (r.grp ? '<b>' + esc(r.nama) + '</b>' : '<span class="' + (r.sub || r.total ? 'bold' : 'ind') + '">' + esc(r.nama) + '</span>') },
            { l: 'Realisasi MtD', n: 1, f: g((r) => Mn(r.u.mtd.r)) }, { l: 'Target MtD', n: 1, f: g((r) => (adaT(r) ? Mn(r.u.mtd.t) : '–')) },
            { l: '% MtD', n: 1, f: g((r) => (adaT(r) ? fmtP(r.u.mtd.pct) : '–')) }, { l: 'Realisasi YtD', n: 1, f: g((r) => Mn(r.u.sea.r)) }, { l: 'Target Seasonal', n: 1, f: g((r) => (adaT(r) ? Mn(r.u.sea.t) : '–')) },
            { l: '% Seasonal', n: 1, f: g((r) => (adaT(r) ? fmtP(r.u.sea.pct) : '–')) }, { l: '% Full Year', n: 1, f: g((r) => (adaT(r) ? fmtP(r.u.fy.pct) : '–')) }, { l: 'YoY (%)', n: 1, f: g((r) => fmtY(r.u.yoy.pct)) }],
          baris);
        } else {
          const list = tabAktif.v === 'ro' ? d.ro : d.bo;
          $('#tbl', el).innerHTML = tabel([{ l: tabAktif.v === 'ro' ? 'Regional Office' : 'Branch Office', f: (r) => '<span class="t-main">' + esc(r.nama) + '</span><div class="t-sub">' + esc(r.kode) + '</div>' },
            { l: 'Real. MtD', n: 1, f: (r) => Mn(r.u.GAB.mtd.r) }, { l: '% MtD', n: 1, f: (r) => fmtP(r.u.GAB.mtd.pct) }, { l: 'Real. YtD', n: 1, f: (r) => Mn(r.u.GAB.sea.r) }, { l: 'KUR Seas.', n: 1, f: (r) => fmtP(r.u.KUR.sea.pct) },
            { l: 'NON KUR Seas.', n: 1, f: (r) => fmtP(r.u.NON.sea.pct) }, { l: 'Gab. Seasonal', n: 1, f: (r) => fmtP(r.u.GAB.sea.pct) }, { l: '% Full Year', n: 1, f: (r) => fmtP(r.u.GAB.fy.pct) }, { l: 'YoY', n: 1, f: (r) => fmtY(r.u.GAB.yoy.pct) }],
          list.slice().sort((a, b) => (b.u.GAB.sea.pct || 0) - (a.u.GAB.sea.pct || 0)), { maxH: 560 });
        }
      }
      // ambil lebih dulu pilihan yang paling mungkin diklik berikutnya: kategori lain & bulan sebelumnya (1 batch saat senggang)
      const tetangga = () => {
        const p = st.ym.split('-'), dl = new Date(+p[0], +p[1] - 2, 1), ymL = dl.getFullYear() + '-' + String(dl.getMonth() + 1).padStart(2, '0');
        return ['GAB', 'KUR', 'NON'].filter((k) => k !== st.kategori).map((k) => ['kinerja.dashboard', { ym: st.ym, ro: st.ro, bo: st.bo, kategori: k }])
          .concat([['kinerja.dashboard', { ym: ymL, ro: st.ro, bo: st.bo, kategori: st.kategori }]]);
      };
      const muat = () => swr('kinerja.dashboard', { ym: st.ym, ro: st.ro, bo: st.bo, kategori: st.kategori }, (d) => {
        if (!aktif()) return; D0 = d; A.pratinjau(tetangga()); const u = d.ringkas, bl = A.BLN[d.periode.M - 1] + ' ' + d.periode.y;
        $('#sumber', el).innerHTML = d.sumber === 'resmi' ? pill(bl + ': Data Resmi (Divisi Akuntansi)', 'good') : d.sumber === 'sementara' ? pill(bl + ': Data Sementara (Input Harian)', 'orange') : pill(bl + ': belum ada data', '');
        $('#m3', el).innerHTML = kartu('Full Year (YtD vs RKAP)', 'Januari – Desember ' + d.periode.y, 'bank', u.fy, 'fy', ['Realisasi YtD', 'Target RKAP'], yoyPill(u.yoy)) +
          kartu('Seasonal (Jan–' + A.BLN[d.periode.M - 1] + ')', 'Pencapaian pola musiman', 'trend', u.sea, 'sea', ['Realisasi YtD', 'Target Seasonal'], yoyPill(u.yoy)) +
          kartu('Month to Date (' + bl + ')', d.sumber === 'sementara' ? 'Sumber: input harian BO' : 'Bulan ' + bl, 'cal', u.mtd, 'mtd', ['Realisasi MtD', 'Target ' + A.BLN[d.periode.M - 1]], yoyPill(u.yoym));
        const k = d.komposisi, bar = (nm, cls, w, x) => '<div style="margin:16px 0"><div class="row between"><span class="row"><i class="dotc" style="background:var(--' + cls + ')"></i><b>' + nm + '</b></span><span class="row"><b class="num">' + M(x.sea.r) + '</b>' + pill(pct(x.sea.pct), cls) + '</span></div><div class="bar-h mt-s"><i style="width:' + Math.min(100, (x.sea.pct || 0) * 100) + '%;background:var(--' + cls + ')"></i></div></div>';
        $('#komp', el).innerHTML = '<div class="card-h"><div><h3>Komposisi Kategori</h3><p>KUR vs NON KUR vs Gabungan (YtD, capaian seasonal)</p></div>' + pill('Milyar Rp', 'navy') + '</div><div class="card-b">' + bar('KUR', 'kur', 0, k.KUR) + bar('NON KUR', 'non', 0, k.NON) + bar('Gabungan', 'gab', 0, k.GAB) + '</div>';
        const hr = d.harian.filter((h) => h.kerja || h.kur || h.non), pick = (h) => (st.kategori === 'KUR' ? h.kur : st.kategori === 'NON' ? h.non : h.kur + h.non);
        $('#harian', el).innerHTML = '<div class="card-h"><div><h3>Tren Penerimaan Harian (' + ymLabel(d.periode.ym) + ')</h3><p>Sumber: RECOVERIES_HARIAN · ' + d.hariKerja + ' hari kerja</p></div><div class="legend"><span><i class="dotc" style="background:var(--navy)"></i>Realisasi harian</span><span><i class="dotc" style="background:var(--orange)"></i>Target pace (' + Mn(d.pace) + ' M/hr)</span></div></div><div class="card-b">' +
          (hr.length ? C.batang({ bars: hr.map((h, i) => ({ v: pick(h), color: i === hr.length - 1 && h.t === today() ? 'var(--orange)' : h.kerja ? 'var(--navy)' : 'var(--text-3)', label: +h.t.slice(8) + ' ' + A.BLN[+h.t.slice(5, 7) - 1], top: hr.length <= 12 ? Mn(pick(h)) : undefined })), target: d.pace, h: 230 }) : kosong('Belum ada input harian untuk bulan ini')) + '</div>';
        const kt = st.kategori, tr = d.tren[kt], lab = A.BLN.slice();
        $('#trenB', el).innerHTML = '<div class="card-h"><div><h3>Tren Recoveries Bulanan ' + d.periode.y + ' — ' + (kt === 'GAB' ? 'Gabungan' : kt === 'KUR' ? 'KUR' : 'NON KUR') + '</h3><p>Realisasi vs target RKAP vs tahun lalu (M)</p></div><div class="legend"><span><i class="dotc" style="background:var(--' + (kt === 'KUR' ? 'kur' : kt === 'NON' ? 'non' : 'gab') + ')"></i>Realisasi ' + d.periode.y + '</span><span><i class="dotc" style="background:var(--text-3)"></i>Target (putus-putus)</span><span><i class="dotc" style="background:var(--info)"></i>' + (d.periode.y - 1) + '</span></div></div><div class="card-b">' +
          C.garis({ labels: lab, series: [{ name: 'Target', data: tr.T, color: 'var(--text-3)', dash: true, dots: false }, { name: String(d.periode.y - 1), data: tr.P, color: 'var(--info)', width: 1.8 }, { name: String(d.periode.y), data: tr.R.map((v, i) => (i < d.periode.M ? v : null)), color: 'var(--' + (kt === 'KUR' ? 'kur' : kt === 'NON' ? 'non' : 'gab') + ')', width: 3, area: true }], h: 260, w: 1100 }) + '</div>';
        tulisTabel(d);
      }).catch((e) => { if (aktif()) $('#m3', el).innerHTML = '<div class="card pad" style="grid-column:1/-1">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      muat();
    }
  };
  async function eksporKinerja(d) {
    const X = await A.Lib.xlsx(), wb = X.utils.book_new();
    const r1 = [['Produk', 'Realisasi MtD', 'Target MtD', '% MtD', 'Realisasi YtD', 'Target Seasonal', '% Seasonal', 'Target FY', '% FY', 'YoY %']].concat(d.produk.map((r) => [r.nama, r.u.mtd.r, r.u.mtd.t, r.u.mtd.pct, r.u.sea.r, r.u.sea.t, r.u.sea.pct, r.u.fy.t, r.u.fy.pct, r.u.yoy.pct]));
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(r1), 'Per Produk');
    const sub = (l) => [['Unit', 'Kode', 'Real MtD', '% MtD', 'Real YtD', '% Seasonal KUR', '% Seasonal NON KUR', '% Seasonal Gab', '% FY', 'YoY']].concat(l.map((r) => [r.nama, r.kode, r.u.GAB.mtd.r, r.u.GAB.mtd.pct, r.u.GAB.sea.r, r.u.KUR.sea.pct, r.u.NON.sea.pct, r.u.GAB.sea.pct, r.u.GAB.fy.pct, r.u.GAB.yoy.pct]));
    if (d.ro.length) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(sub(d.ro)), 'Per RO');
    if (d.bo.length) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(sub(d.bo)), 'Per BO');
    X.writeFile(wb, 'Kinerja_Subrogasi_' + d.periode.ym + '.xlsx');
  }

  // =========================================================== DASHBOARD PIPELINE & PRODUKTIVITAS
  A.pages.dashpipe = {
    judul: 'Dashboard Pipeline & Produktivitas',
    async render(el, args, aktif) {
      const st = A.store.get('st_dp', { ym: ymNow(), ro: '', bo: '', produk: '' }), tab = { v: 'pic' };
      el.innerHTML = '<div class="page-h"><div><h1>Dashboard Pipeline & Produktivitas</h1><p>Nilai & weighted pipeline, realisasi, tindak lanjut, dan skor produktivitas PIC (terpisah dari kinerja subrogasi)</p></div><div class="acts"><a class="btn" href="#/laporan">' + ic('down', 'sm') + 'Laporan Pipeline</a></div></div>' +
        '<div class="card"><div class="filters"><div class="fld"><label>Periode jatuh tempo</label><select class="inp" id="ym">' + bulanOpsi(st.ym) + '</select></div>' + filterUnitHtml(st) + '</div></div><div id="isi" class="mt">' + skel(8) + '</div>';
      $('#ym', el).onchange = (e) => { st.ym = e.target.value; A.store.set('st_dp', st); muat(); };
      ikatFilter(el, st, () => { A.store.set('st_dp', st); A.route(); });
      const rg = () => { const a = st.ym + '-01', d = A.pd(a); d.setMonth(d.getMonth() + 1); d.setDate(0); return { dari: a, sampai: A.ds(d) }; };
      const WARNA = { Open: 'var(--text-3)', 'On Progress': 'var(--info)', 'Partial Realized': 'var(--warn)', Realized: 'var(--good)', Failed: 'var(--bad)', Deferred: 'var(--non)' };
      const muat = () => swr('pipeline.dashboard', Object.assign(rg(), { ro: st.ro, bo: st.bo, produk: st.produk }), (d) => {
        if (!aktif()) return;
        const t = d.total, r = d.rasio, stack = (g) => { const tot = Object.keys(g.status).reduce((s, k) => s + g.status[k], 0) || 1; return '<div class="stackbar">' + Object.keys(WARNA).map((k) => (g.status[k] ? '<i title="' + k + ' ' + M(g.status[k]) + '" style="width:' + (g.status[k] / tot * 100) + '%;background:' + WARNA[k] + '"></i>' : '')).join('') + '</div>'; };
        const mini = (s) => '<div class="minibars">' + [['kepatuhan', 'var(--navy)'], ['cakupan', 'var(--kur)'], ['pipeline', 'var(--non)'], ['keberhasilan', 'var(--orange)']].map((x) => '<i title="' + x[0] + ' ' + pct(s[x[0]]) + '" style="flex:1;background:linear-gradient(to top,' + x[1] + ' ' + Math.round(Math.min(1, s[x[0]] || 0) * 100) + '%,var(--surface-3) 0)"></i>').join('') + '</div>';
        const prodT = (list, label) => tabel([{ l: label, f: (x) => '<span class="t-main">' + esc(x.nama) + '</span>' + (x.unitNama ? '<div class="t-sub">' + esc(x.unitNama) + '</div>' : '') }, { l: 'Kepatuhan', n: 1, f: (x) => pct(x.s.kepatuhan) }, { l: 'Cakupan target', n: 1, f: (x) => pct(x.s.cakupan) },
          { l: 'Rasio pipeline', n: 1, f: (x) => pct(x.s.pipeline) }, { l: 'Keberhasilan', n: 1, f: (x) => pct(x.s.keberhasilan) }, { l: 'Capaian recoveries', n: 1, f: (x) => '<span class="' + kelas(x.capaian) + '">' + pct(x.capaian) + '</span>' }, { l: 'Komponen', f: (x) => mini(x.s) }, { l: 'Skor', n: 1, f: (x) => '<b style="font-size:15px">' + x.skor + '</b>' }], list, { maxH: 520 });
        $('#isi', el).innerHTML = '<div class="grid g4 kpis">' +
          '<div class="card metric"><span class="lab">Pipeline aktif</span><div class="big">' + M(t.aktifNilai) + '</div><div class="sub">Weighted <b>' + M(t.aktifWeighted) + '</b> · ' + t.n + ' pipeline</div></div>' +
          '<div class="card metric"><span class="lab">Rasio realisasi (jatuh tempo ' + ymLabel(st.ym) + ')</span><div class="big ' + kelas(r.pipeline) + '">' + pct(r.pipeline) + '</div><div class="sub">' + M(r.plReal) + ' dari ' + M(r.plJatuh) + '</div></div>' +
          '<div class="card metric"><span class="lab">Perlu tindak lanjut</span><div class="big bad">' + t.overdueN + '</div><div class="sub">Sisa nilai ' + M(t.overdueNilai) + '</div></div>' +
          '<div class="card metric"><span class="lab">Kegiatan ' + ymLabel(st.ym) + '</span><div class="big">' + pct(r.kepatuhan) + '</div><div class="sub">Kepatuhan · keberhasilan <b>' + pct(r.keberhasilan) + '</b> · cakupan target <b>' + pct(r.cakupan) + '</b></div></div></div>' +
          '<div class="grid g2 mt"><div class="card"><div class="card-h"><div><h3>Komposisi status pipeline per ' + (st.bo ? 'PIC' : st.ro || A.boot.me.role === 'RO' ? 'BO' : 'RO') + '</h3><p>Nilai pipeline menurut status</p></div><div class="legend">' + Object.keys(WARNA).map((k) => '<span><i class="dotc" style="background:' + WARNA[k] + '"></i>' + k + '</span>').join('') + '</div></div><div class="card-b stack" style="gap:12px">' +
          ((st.bo ? d.perPICpipe : st.ro || A.boot.me.role === 'RO' ? d.perBOpipe : d.perROpipe).slice(0, 14).map((g) => '<div><div class="row between small"><b>' + esc(g.nama || g.kunci) + '</b><span class="num">' + M(g.nilai) + ' · W ' + M(g.weighted) + '</span></div>' + stack(g) + '</div>').join('') || kosong('Belum ada pipeline')) + '</div></div>' +
          '<div class="card"><div class="card-h"><h3>Prioritas & produk</h3></div><div class="card-b">' + tabel([{ l: 'Prioritas', f: (x) => pill(x.kunci, String(x.kunci).toLowerCase()) }, { l: 'Jumlah', n: 1, k: 'n' }, { l: 'Nilai', n: 1, f: (x) => M(x.nilai) }, { l: 'Weighted', n: 1, f: (x) => M(x.weighted) }, { l: 'Realisasi', n: 1, f: (x) => M(x.realisasi) }], d.perPrioritas.sort((a, b) => a.kunci.localeCompare(b.kunci)), { cards: false }) +
          '<div class="mt">' + tabel([{ l: 'Produk', f: (x) => katPill(x.kunci) }, { l: 'Nilai', n: 1, f: (x) => M(x.nilai) }, { l: 'Weighted', n: 1, f: (x) => M(x.weighted) }], d.perProduk.slice(0, 8), { cards: false }) + '</div></div></div></div>' +
          '<div class="card mt"><div class="card-h"><div><h3>Pipeline perlu tindak lanjut</h3><p>Ditandai otomatis setiap malam bila target tanggal terlewati</p></div></div>' + tabel([{ l: 'Pipeline', f: (x) => '<span class="t-main">' + esc(x.debitur) + '</span><div class="t-sub">' + esc(x.nomor) + ' · ' + esc(x.unit) + '</div>' }, { l: 'PIC', k: 'pic' }, { l: 'Prioritas', f: (x) => pill(x.prioritas, x.prioritas.toLowerCase()) }, { l: 'Target TL', f: (x) => tgl(x.targetTL, false) }, { l: 'Sisa', n: 1, f: (x) => M(x.sisa, 2) }, { l: 'Umur (hari)', n: 1, f: (x) => '<b class="bad">' + x.umur + '</b>' }], d.overdue.slice(0, 50), { klik: true, kosong: 'Tidak ada pipeline overdue' }) + '</div>' +
          '<div class="card mt"><div class="card-h"><div><h3>Skor Produktivitas</h3><p>' + d.bobot.kep + '% kepatuhan rencana + ' + d.bobot.cak + '% cakupan target + ' + d.bobot.pip + '% rasio realisasi pipeline + ' + d.bobot.cap + '% capaian recoveries vs target unit</p></div></div><div class="tabs" id="ptab"><button data-t="pic" class="on">Per PIC BO</button><button data-t="bo">Per BO</button><button data-t="ro">Per RO</button></div><div id="ptbl"></div></div>';
        const tp = () => { $('#ptbl', el).innerHTML = tab.v === 'pic' ? prodT(d.pic, 'PIC BO') : tab.v === 'bo' ? prodT(d.bo, 'Branch Office') : prodT(d.ro, 'Regional Office'); };
        $('#ptab', el).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; tab.v = b.dataset.t; $$('#ptab button', el).forEach((x) => x.classList.toggle('on', x === b)); tp(); };
        tp();
        $$('tr[data-i]', el).forEach((tr) => (tr.onclick = () => { location.hash = '#/pipeline/' + encodeURIComponent(d.overdue[+tr.dataset.i].nomor); }));
      }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      muat();
    }
  };

  // =========================================================== PERSETUJUAN
  A.pages.persetujuan = {
    judul: 'Persetujuan',
    async render(el, args, aktif) {
      const me = A.boot.me, a0 = args[0] || '', st = { jenis: ['jadwal', 'pipeline', 'anggaran'].indexOf(a0) > -1 ? a0 : '', bo: '', tertunda: a0 === 'tertunda' }, pilih = new Set();
      const satuan = (i) => i.perluKlas || i.tahap === 'revisiRO';      // perlu isian sendiri → tidak ikut setujui massal
      let data = null;
      el.innerHTML = '<div class="page-h"><div><div class="row"><h1>' + (me.role === 'KP' ? 'Persetujuan KP' : 'Persetujuan RO') + '</h1><span id="nMenunggu"></span></div><p>' + (me.role === 'KP' ? 'Putuskan anggaran RO serta pertanggungjawaban BO & RO, lalu pilih mata anggarannya. Pengajuan BO lainnya diputuskan RO; approval pengganti hanya untuk yang tertunda > 2 hari kerja dan bila diaktifkan di Pengaturan.' : 'Tinjau dan putuskan pengajuan rencana kunjungan, pipeline, dan anggaran dari BO binaan. Pertanggungjawaban BO yang Anda setujui diteruskan ke KP.') + '</p></div><div class="acts"><button class="btn pri" id="btnMassal" disabled>' + ic('check', 'sm') + 'Setujui Terpilih (0)</button></div></div>' +
        '<div class="card"><div class="filters" style="align-items:center"><div class="seg navy" id="jen"></div><span class="hdr-sp"></span><select class="inp" id="fbo" style="width:auto"><option value="">Semua BO' + (me.role === 'RO' ? ' Binaan' : '') + '</option>' + opsiBO('').map((u) => '<option value="' + u.Kode_Unit + '">' + esc(u.Nama_Singkat || u.Nama_Unit) + '</option>').join('') + '</select><button class="btn" id="ftt">' + ic('clock', 'sm') + '<span>Tertunda > 2 Hari Kerja</span></button></div></div><div class="items mt" id="list">' + skel(4) + '</div>';
      const tulis = () => {
        const d = data; if (!d) return;
        const h = d.hitung;
        $('#nMenunggu', el).innerHTML = pill(h.semua + ' Menunggu', 'orange');
        $('#jen', el).innerHTML = [['', 'Semua', h.semua], ['jadwal', 'Jadwal Kegiatan', h.jadwal], ['pipeline', 'Pipeline Recoveries', h.pipeline], ['anggaran', 'Anggaran', h.anggaran]].map((j) => '<button data-j="' + j[0] + '" class="' + (st.jenis === j[0] ? 'on' : '') + '">' + j[1] + ' (' + j[2] + ')</button>').join('');
        $('#ftt span', el).textContent = 'Tertunda > 2 Hari Kerja (' + h.tertunda + ')'; $('#ftt', el).className = 'btn ' + (st.tertunda ? 'pri' : '');
        let items = d.items.filter((i) => (!st.jenis || i.jenis === st.jenis) && (!st.bo || i.unit === st.bo) && (!st.tertunda || i.tertunda));
        $('#list', el).innerHTML = items.length ? items.map((i) => {
          const tag = i.jenis === 'jadwal' ? pill('Jadwal Kegiatan · ' + i.sub, 'navy') : i.jenis === 'pipeline' ? pill('Pipeline Recoveries · ' + i.sub, 'non') : pill('Anggaran ' + (i.milikRO ? 'RO' : 'BO') + ' · ' + i.sub, 'gab') + (i.penyetuju === 'KP' && me.role === 'KP' ? pill('Persetujuan KP', 'orange') : '') + (i.tahap === 'revisiRO' ? pill('Dikembalikan KP', 'warn') : '');
          let det = '';
          if (i.jenis === 'jadwal') det = '<div class="meta"><span>Tujuan: <b>' + esc(i.tujuan) + '</b></span>' + (i.target ? '<span>Target: <b class="big">' + rp(i.target) + '</b></span>' : '') + '<span>' + ic('cal', 'sm') + ' Jadwal: <b>' + tgl(i.tanggal) + (i.jam ? ' · ' + esc(i.jam) : '') + '</b></span><span>PIC: <b>' + esc(i.pic) + '</b></span></div>' + (i.sub === 'Rescheduled' ? '<div class="meta"><span>Dari ' + tgl(i.tanggalLama) + '. Alasan: <b>"' + esc(i.alasan) + '"</b></span></div>' : '');
          else if (i.jenis === 'pipeline') det = '<div class="meta"><span>Nilai Pipeline: <b class="big">' + rp(i.nilai) + '</b></span><span>Weighted ' + rp(i.weighted) + '</span><span>' + ic('cal', 'sm') + ' Target: <b>' + tgl(i.target, false) + '</b></span><span>PIC: <b>' + esc(i.pic) + '</b></span></div><div class="meta"><span>Strategi: ' + esc(i.strategi) + '</span></div>';
          else {
            const aju = i.tahap === 'pengajuan', lebih = !aju && i.nominal > i.pengajuan;
            det = '<div class="meta"><span>' + (aju ? 'Nominal' : 'Realisasi') + ': <b class="big">' + rp(i.nominal) + '</b></span>' + (aju ? '<span>Sisa Pagu: <b class="' + (i.sisaPagu < i.nominal ? 'bad' : 'good') + '">' + rp(i.sisaPagu) + '</b></span>' : '<span>Pengajuan: <b class="' + (lebih ? 'bad' : '') + '">' + rp(i.pengajuan) + '</b></span>') + (i.tglKegiatan ? '<span>Kegiatan ' + tgl(i.tglKegiatan, false) + '</span>' : '') + (i.memo ? '<span>Memo <b>' + esc(i.memo) + '</b></span>' : '') + '</div>' +
              (i.catatanKP ? '<div class="ag-cat"><b>Catatan KP:</b> ' + esc(i.catatanKP) + '</div>' : '') + (i.catatanRO ? '<div class="ag-cat"><b>Catatan RO:</b> ' + esc(i.catatanRO) + '</div>' : '');
          }
          return '<div class="item' + (pilih.has(i.jenis + '|' + i.id) ? ' sel' : '') + '" data-id="' + esc(i.jenis + '|' + i.id) + '">' + (i.bisaPutus && !satuan(i) ? '<label class="chk"><input type="checkbox" data-pilih' + (pilih.has(i.jenis + '|' + i.id) ? ' checked' : '') + '></label>' : '') +
            '<div class="body"><div class="tags">' + tag + (i.tertunda && i.penyetuju !== 'KP' ? pill('⚠ Tertunda > 2 hari', 'orange') : '') + (i.produk ? katPill(i.produk) : '') + (i.prioritas ? pill('Prioritas ' + i.prioritas, i.prioritas.toLowerCase()) : '') + (i.pdf ? '<button class="pill info" data-pdf="' + esc(i.pdf) + '" style="border:0;cursor:pointer">' + ic('doc', 'sm') + (i.jenis !== 'anggaran' ? 'Lampiran PDF' : i.tahap === 'pengajuan' ? 'Memo pengajuan' : 'Memo pertanggungjawaban') + '</button>' : '') + (i.pdfAju ? '<button class="pill info" data-pdf="' + esc(i.pdfAju) + '" style="border:0;cursor:pointer">' + ic('doc', 'sm') + 'Memo pengajuan</button>' : '') + '</div>' +
            '<div class="ttl">' + esc(i.unitNama) + ' · ' + esc(i.judul) + (i.cl ? ' <span class="cl">(' + esc(i.cl) + ')</span>' : '') + (i.jenis === 'pipeline' ? ' <span class="cl">' + esc(i.id) + '</span>' : '') + '</div>' + det + '<div class="meta small"><span>Diajukan ' + tgl(i.diajukan, false) + ' · ' + i.umurHK + ' hari kerja</span></div></div>' +
            '<div class="side">' + (i.bisaPutus ? '<button class="btn danger" data-k="kembali">' + (i.tahap === 'revisiRO' ? 'Kembalikan ke BO' : 'Kembalikan') + '</button><button class="btn navy" data-k="' + (i.tahap === 'revisiRO' ? 'revisi' : 'setuju') + '">' + (i.tahap === 'revisiRO' ? 'Revisi & kirim ke KP' : i.perluKlas ? 'Setujui & klasifikasi' : 'Setujui') + '</button>' : pill(me.role === 'KP' ? 'Menunggu RO' : '-', '')) + '</div></div>';
        }).join('') : '<div class="card pad">' + kosong('Tidak ada pengajuan menunggu', 'Semua pengajuan sudah diputuskan.') + '</div>';
        $('#btnMassal', el).disabled = !pilih.size; $('#btnMassal', el).innerHTML = ic('check', 'sm') + 'Setujui Terpilih (' + pilih.size + ')';
      };
      /* Optimistis: pengajuan langsung hilang dari daftar saat diklik (tanpa menunggu server); bila server menolak
         atau koneksi gagal, pengajuan itu dikembalikan ke daftar di posisi semula beserta pesan galatnya. */
      const kunciItem = (i) => i.jenis + '|' + i.id;
      const putus = async (items, kep, btn) => {
        let catatan = '', klasifikasi = null;
        const x = items.length === 1 ? data.items.filter((i) => kunciItem(i) === items[0])[0] : null;
        if (kep === 'revisi') { if (await A.revisiAnggaranRO(x)) muat(true); return; }                        // RO merevisi LPJ BO yang dikembalikan KP
        if (kep === 'kembali') { const ke = x && x.tahap === 'lpjKP' && !x.milikRO ? 'RO' : x && x.milikRO ? 'RO pengaju' : 'BO'; catatan = await A.mintaTeks('Kembalikan ' + (x && x.jenis === 'anggaran' && x.tahap !== 'pengajuan' ? 'pertanggungjawaban' : 'pengajuan'), 'Catatan untuk ' + ke, true, 'Kembalikan'); if (catatan === null) return; }
        else if (x && x.perluKlas) { const h = await A.klasifikasiAnggaran({ tahun: x.tahun, unitNama: x.unitNama, judul: x.judul, nominal: x.nominal, pdf: x.pdf, memo: x.memo, tombol: 'Setujui & perbarui saldo' }); if (!h) return; klasifikasi = h.klasifikasi; catatan = h.catatan; }
        const set = new Set(items), semula = data.items.slice(), kata = kep === 'setuju' ? 'disetujui' : 'dikembalikan';
        data.items = data.items.filter((i) => !set.has(kunciItem(i))); data.hitung = hit(data.items); items.forEach((k) => pilih.delete(k)); tulis();
        toast(items.length + ' pengajuan ' + kata + ' · menyimpan…', '', 1600);
        try {
          const r = await act('approval.putus', { items: items.map((k) => Object.assign({ jenis: k.split('|')[0], id: k.slice(k.indexOf('|') + 1) }, klasifikasi ? { klasifikasi } : {})), keputusan: kep, catatan });
          const gagal = (i) => set.has(kunciItem(i)) && r.gagal.some((g) => g.indexOf(i.id) === 0);
          if (r.gagal.length) { const ada = new Set(data.items.map(kunciItem)); data.items = semula.filter((i) => ada.has(kunciItem(i)) || gagal(i)); data.hitung = hit(data.items); if (aktif()) tulis(); }
          toast(r.ok + ' pengajuan ' + kata + (r.gagal.length ? ' · ' + r.gagal.length + ' gagal' : '') + '.', r.gagal.length ? 'bad' : 'good');
          if (r.gagal.length) toast(r.gagal.join('; '), 'bad', 7000);
        } catch (e) {
          const ada = new Set(data.items.map(kunciItem)); data.items = semula.filter((i) => ada.has(kunciItem(i)) || set.has(kunciItem(i))); data.hitung = hit(data.items);
          if (aktif()) tulis(); toast(e.message + ' Pengajuan dikembalikan ke daftar.', 'bad', 7000);
        }
      };
      const hit = (items) => { const h = { semua: items.length, jadwal: 0, pipeline: 0, anggaran: 0, tertunda: 0 }; items.forEach((i) => { h[i.jenis]++; if (i.tertunda) h.tertunda++; }); return h; };
      el.addEventListener('click', (e) => {
        const j = e.target.closest('[data-j]'); if (j) { st.jenis = j.dataset.j; tulis(); return; }
        if (e.target.closest('#ftt')) { st.tertunda = !st.tertunda; tulis(); return; }
        const pdfb = e.target.closest('[data-pdf]'); if (pdfb) { A.bukaBerkas(pdfb.dataset.pdf); return; }
        const it = e.target.closest('.item'); if (!it) return;
        const k = e.target.closest('[data-k]'); if (k) { putus([it.dataset.id], k.dataset.k, k); return; }
        const cb = e.target.closest('[data-pilih]'); if (cb) { cb.checked ? pilih.add(it.dataset.id) : pilih.delete(it.dataset.id); it.classList.toggle('sel', cb.checked); $('#btnMassal', el).disabled = !pilih.size; $('#btnMassal', el).innerHTML = ic('check', 'sm') + 'Setujui Terpilih (' + pilih.size + ')'; }
      });
      $('#btnMassal', el).onclick = (e) => putus(Array.from(pilih), 'setuju', e.currentTarget);
      $('#fbo', el).onchange = (e) => { st.bo = e.target.value; tulis(); };
      const muat = (segar) => swr('approval.list', {}, (d) => { if (!aktif()) return; data = d; tulis(); }, segar ? { fresh: true } : null).catch((e) => { if (aktif()) $('#list', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      muat();
    }
  };

  // =========================================================== PROGNOSA
  A.pages.prognosa = {
    judul: 'Prognosa Recoveries',
    async render(el, args, aktif) {
      const st = A.store.get('st_prog', { horizon: 'minggu', ro: '', bo: '', produk: '', pipeline: true });
      el.innerHTML = '<div class="page-h"><div><h1>Prognosa Recoveries</h1><p>Proyeksi penerimaan berbasis rata-rata tertimbang 6 bulan, faktor musiman, dan laju harian</p></div><div class="acts"><button class="btn" data-a="pdf">' + ic('doc', 'sm') + 'Unduh PDF Evaluasi</button><button class="btn pri" data-a="xls">' + ic('down', 'sm') + 'Unduh Excel</button></div></div>' +
        '<div class="card"><div class="filters" style="flex-direction:column;align-items:stretch"><div class="seg navy" id="hz" style="align-self:flex-start">' + [['minggu', 'Per Minggu (Bulan Berjalan)'], ['bulan', 'Bulan Berikutnya'], ['tahun', 'Setahun Penuh']].map((h) => '<button data-h="' + h[0] + '" class="' + (st.horizon === h[0] ? 'on' : '') + '">' + h[1] + '</button>').join('') + '</div><div class="row" style="align-items:flex-end">' + filterUnitHtml(st) + '</div><label class="row"><span class="switch"><input type="checkbox" id="pip"' + (st.pipeline ? ' checked' : '') + '><span></span></span>Sertakan weighted pipeline jatuh tempo</label></div></div><div id="isi" class="mt">' + skel(8) + '</div>';
      let D0 = null;
      $('#hz', el).onclick = (e) => { const b = e.target.closest('[data-h]'); if (!b) return; st.horizon = b.dataset.h; $$('#hz button', el).forEach((x) => x.classList.toggle('on', x === b)); A.store.set('st_prog', st); muat(); };
      $('#pip', el).onchange = (e) => { st.pipeline = e.target.checked; A.store.set('st_prog', st); muat(); };
      ikatFilter(el, st, () => { A.store.set('st_prog', st); A.route(); });
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || !D0) return; if (b.dataset.a === 'xls') eksporProg(D0); if (b.dataset.a === 'pdf') pdfProg(D0, b); });
      $('#isi', el).addEventListener('click', (e) => { const k = e.target.closest('[data-pk]'); if (k && D0) bukaProd(k.dataset.pk, D0); });
      tipGrafik($('#isi', el));
      const muat = () => { $('#isi', el).innerHTML = skel(8); swr('prognosa', { horizon: st.horizon, ro: st.ro, bo: st.bo, produk: st.produk, pipeline: st.pipeline }, (d) => { if (!aktif()) return; D0 = d; tulis(d); }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; }); };
      function tulis(d) {
        const t = d.total, hz = d.horizon;
        const kartu = '<div class="grid g4 kpis"><div class="card metric"><div class="row between"><span class="ic bg-navy" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + ic('trend') + '</span>' + pill(pct(t.pct) + ' Proyeksi', kelas(t.pct)) + '</div><div class="lab mt-s">Prognosa ' + esc(t.label) + '</div><div class="big">' + M(t.prognosa) + '</div><div class="foot"><span class="small">Target: <b>' + M(t.target) + '</b></span><span class="small ' + (t.gap >= 0 ? 'good' : 'bad') + '">Gap: ' + signM(t.gap) + '</span></div></div>' +
          '<div class="card metric"><div class="row between"><span class="ic bg-info" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + ic('sliders') + '</span>' + pill('Interval Kepercayaan', 'navy') + '</div><div class="lab mt-s">Rentang Optimis – Pesimis</div><div class="big" style="font-size:24px">' + Mn(t.pes) + ' – ' + M(t.opt) + '</div><div class="foot"><span class="small muted">± 1 simpangan baku galat 6 bulan (' + M(d.sd) + ')</span></div></div>' +
          '<div class="card metric"><div class="row between"><span class="ic bg-good" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + ic('money') + '</span>' + pill(hz === 'tahun' ? 'YtD' : hz === 'bulan' ? 'Dasar' : d.hkLewat + ' / ' + d.hkBulan + ' hari kerja', 'good') + '</div><div class="lab mt-s">' + (hz === 'bulan' ? 'Dasar rata-rata tertimbang × faktor ' + String(t.faktor).replace('.', ',') : hz === 'tahun' ? 'Realisasi s.d. hari ini' : 'Realisasi s.d. hari ini') + '</div><div class="big">' + M(hz === 'bulan' ? t.dasar : hz === 'tahun' ? t.ytd : t.aktual) + '</div><div class="foot"><span class="small muted">Laju aktual: <b>' + M(d.laju, 2) + ' / hari kerja</b></span></div></div>' +
          '<div class="card metric"><div class="row between"><span class="ic bg-orange" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + ic('clock') + '</span>' + pill(t.perluHarian <= d.laju ? 'Status: Aman' : 'Perlu percepatan', t.perluHarian <= d.laju ? 'good' : 'warn') + '</div><div class="lab mt-s">Laju harian dibutuhkan</div><div class="big">' + M(t.perluHarian, 2) + ' <span class="small muted">/ hari kerja</span></div><div class="foot"><span class="small muted">' + (hz === 'tahun' ? t.sisaHK + ' hari kerja tersisa' : hz === 'bulan' ? t.hk + ' hari kerja bulan depan' : d.sisaHK + ' hari kerja tersisa') + '</span></div></div></div>';
        const { grafik, tbl } = rincianProg(d);
        $('#isi', el).innerHTML = kartu + '<div class="grid g-1-2 mt"><div class="card"><div class="card-h"><div><h3>Grafik Proyeksi</h3><p>Dalam Milyar Rupiah</p></div><div class="legend"><span><i class="dotc" style="background:var(--pg-a)"></i>Aktual</span><span><i class="dotc" style="background:var(--orange)"></i>Prognosa</span><span><i class="dotc" style="background:var(--non)"></i>Weighted pipeline</span></div></div><div class="card-b">' + grafik + '<p class="small muted">Rentang optimis–pesimis: ' + M(t.pes) + ' – ' + M(t.opt) + ' (±1 SD).</p></div></div>' +
          '<div class="card"><div class="card-h"><div><h3>Rincian ' + (hz === 'minggu' ? 'per Minggu (Bulan Berjalan)' : hz === 'bulan' ? 'Dasar Rata-rata Tertimbang' : 'per Bulan') + '</h3></div>' + (hz === 'minggu' ? pill(d.hkBulan + ' Hari Kerja Efektif', 'navy') : '') + '</div>' + tbl + '</div></div>' +
          grupProd(d) +
          '<div class="card mt pad"><div class="row" style="align-items:flex-start"><span class="ic bg-navy" style="width:40px;height:40px;border-radius:10px;display:grid;place-items:center">' + ic('info') + '</span><div style="flex:1"><h2>Metodologi Perhitungan Prognosa</h2><p class="muted small" style="margin:4px 0 12px">Parameter standar Divisi Subrogasi Kantor Pusat untuk proyeksi penerimaan recoveries.</p><div class="grid pg-met">' +
          [['1. Rata-rata tertimbang 6 bulan', 'Bobot 6 untuk bulan terbaru hingga 1 untuk bulan terlama.'], ['2. Faktor musiman', 'Realisasi bulan yang sama tahun lalu ÷ rata-rata bulanan tahun lalu (saat ini ' + String(d.faktor).replace('.', ',') + ').'], ['3. Laju harian × sisa hari kerja', 'Bulan berjalan: realisasi s.d. hari ini + laju harian × sisa hari kerja; dibagi per minggu menurut hari kerja.'], ['4. Rentang ±1 simpangan baku', 'Optimis/pesimis dari simpangan baku selisih prognosa vs aktual 6 bulan terakhir; opsional + weighted pipeline jatuh tempo.']].concat(d.produk && d.produk.length ? [['5. Per bank & per CoB', 'Metode yang sama dihitung untuk tiap bank dan CoB, lalu disesuaikan proporsional agar jumlahnya sama dengan prognosa total. Karena itu angkanya bisa sedikit berbeda dari hasil saringan satu produk.']] : [])
            .map((m) => '<div class="box" style="margin:0"><b>' + m[0] + '</b><div class="small muted mt-s">' + m[1] + '</div></div>').join('') + '</div></div></div></div>';
      }
      muat();
    }
  };
  // keterangan nilai saat batang grafik kecil disorot (tetikus)
  function tipGrafik(root) {
    let tip = null; const buang = () => { if (tip) { tip.remove(); tip = null; } };
    root.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-tip]'); buang(); if (!t) return;
      const q = t.getBoundingClientRect(), p = t.dataset.tip.split('|'); tip = document.createElement('div'); tip.className = 'agp-tip'; tip.setAttribute('role', 'tooltip'); tip.innerHTML = '<b>' + esc(p[0]) + '</b>' + p.slice(1).map((x) => '<div>' + esc(x) + '</div>').join('') + (p.length < 2 ? '<div>Belum ada nilai</div>' : ''); document.body.appendChild(tip);
      tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, q.left + q.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = (q.top - tip.offsetHeight - 6 < 8 ? q.bottom + 6 : q.top - tip.offsetHeight - 6) + 'px';
    });
    root.addEventListener('mouseleave', buang); root.addEventListener('click', buang); window.addEventListener('scroll', buang, { passive: true }); window.addEventListener('hashchange', buang);
  }
  // Grafik & tabel rincian satu seri (total, atau satu produk di jendela rincian)
  function rincianProg(d) {
    const t = d.total, hz = d.horizon;
    let grafik = '', tbl = '';
    if (hz === 'minggu') {
      grafik = C.batang({ bars: d.rows.map((r) => ({ label: r.label, stack: [{ v: Math.max(0, Math.min(r.aktual, r.prognosa)), color: 'var(--pg-a)' }, { v: Math.max(0, r.prognosa - r.aktual), color: 'var(--orange)' }, { v: r.pipeline, color: 'var(--non)' }], top: Mn(r.prognosa + r.pipeline) })), target: d.rows.length ? d.rows.reduce((s, r) => s + r.target, 0) / d.rows.length : 0, targetLabel: 'Target proporsional', h: 260, w: d.lebar });
      tbl = tabel([{ l: 'Minggu', f: (r) => '<b>' + r.label + (r.dari ? ': ' + A.tglS(r.dari) + '–' + A.tglS(r.sampai) : '') + '</b><div>' + pill(r.jenis, r.jenis === 'Aktual' ? 'navy' : r.jenis === 'Prognosa' ? 'orange' : 'info') + '</div>' }, { l: 'Hari Kerja', n: 1, k: 'hk' }, { l: 'Realisasi / Prognosa (M)', n: 1, f: (r) => '<b class="' + (r.jenis === 'Prognosa' ? 't-orange' : '') + '">' + Mn(r.prognosa) + ' M</b>' }, { l: 'Weighted Pipeline (M)', n: 1, f: (r) => Mn(r.pipeline) + ' M' }, { l: 'Target Proporsional (M)', n: 1, f: (r) => Mn(r.target) + ' M' }, { l: '% Capai', n: 1, f: (r) => '<span class="' + kelas(r.target ? (r.prognosa + r.pipeline) / r.target : null) + '">' + pct(r.target ? (r.prognosa + r.pipeline) / r.target : null) + '</span>' }],
        d.rows.concat([{ _cls: 'sub', label: 'Total', dari: '', sampai: '', jenis: t.label, hk: d.hkBulan, prognosa: t.prognosa - t.pipeline, pipeline: t.pipeline, target: t.target }]));
    } else if (hz === 'bulan') {
      grafik = C.batang({ bars: d.rows.map((r) => ({ label: r.label, v: r.aktual, color: r.jenis === 'Berjalan' ? 'var(--orange)' : 'var(--pg-a)', top: Mn(r.aktual) })).concat([{ label: t.label + ' (P)', stack: [{ v: t.prognosa - t.pipeline, color: 'var(--orange)' }, { v: t.pipeline, color: 'var(--non)' }], top: Mn(t.prognosa) }]), target: t.target, targetLabel: 'Target ' + t.label, h: 260, w: d.lebar });
      tbl = tabel([{ l: 'Bulan', k: 'label' }, { l: 'Bobot', n: 1, k: 'bobot' }, { l: 'Realisasi (M)', n: 1, f: (r) => Mn(r.aktual) }, { l: 'Keterangan', f: (r) => pill(r.jenis, r.jenis === 'Berjalan' ? 'orange' : 'navy') }], d.rows);
    } else {
      grafik = C.garis({ labels: d.rows.map((r) => r.label), series: [{ name: 'Target', data: d.rows.map((r) => r.target), color: 'var(--text-3)', dash: true, dots: false }, { name: 'Prognosa', data: d.rows.map((r) => r.prognosa), color: 'var(--orange)', width: 2.4 }, { name: 'Aktual', data: d.rows.map((r) => (r.jenis === 'Prognosa' ? null : r.aktual)), color: 'var(--pg-a)', width: 3, area: true }], h: 260, w: d.lebar });
      tbl = tabel([{ l: 'Bulan', k: 'label' }, { l: 'Jenis', f: (r) => pill(r.jenis, r.jenis === 'Aktual' ? 'navy' : r.jenis === 'Prognosa' ? 'orange' : 'info') }, { l: 'Aktual (M)', n: 1, f: (r) => Mn(r.aktual) }, { l: 'Prognosa (M)', n: 1, f: (r) => Mn(r.prognosa) }, { l: 'Target (M)', n: 1, f: (r) => Mn(r.target) }, { l: '% Capai', n: 1, f: (r) => '<span class="' + kelas(r.target ? r.prognosa / r.target : null) + '">' + pct(r.target ? r.prognosa / r.target : null) + '</span>' }],
        d.rows.concat([{ _cls: 'sub', label: 'Total ' + t.label, jenis: 'Prognosa', aktual: t.ytd, prognosa: t.prognosa, target: t.target }]));
    }
    return { grafik, tbl };
  }

  // ---- Proyeksi per produk: KUR per bank & NON KUR per CoB (3.9.4)
  const namaProd = (n) => String(n || '').replace(/^(NON\s+)?KUR\s*[-–]\s*/i, '').replace(/^KUR tanpa/, 'Tanpa');
  const blnP = (l) => String(l).split(' ')[0].slice(0, 3);
  const signR = (n) => (Math.round(n) === 0 ? 'Rp 0' : (n > 0 ? '+' : '-') + A.rpPendek(Math.abs(n)));
  const adaIsi = (r) => !!(r.prognosa || r.target || r.pipeline || r.aktual || r.a.some((v) => v));
  /** Kolom grafik kecil satu produk; warna & arti sama dengan Grafik Proyeksi total. */
  function kolomProd(r, d) {
    if (d.horizon === 'bulan') {
      return d.rows.map((w, i) => ({ l: blnP(w.label), ket: w.label, a: w.jenis === 'Berjalan' ? 0 : r.a[i], p: w.jenis === 'Berjalan' ? r.a[i] : 0, w: 0, t: 0, jalan: w.jenis === 'Berjalan' }))
        .concat([{ l: blnP(d.total.label) + ' (P)', ket: d.total.label + ' (prognosa)', a: 0, p: r.prognosa - r.pipeline, w: r.pipeline, t: r.target }]);
    }
    return d.rows.map((w, i) => { const a = Math.max(0, Math.min(r.a[i], r.p[i])); return { l: d.horizon === 'minggu' ? 'Mg ' + (i + 1) : w.label, ket: d.horizon === 'minggu' ? w.label + ' · ' + A.tglS(w.dari) + '–' + A.tglS(w.sampai) : w.label, a, p: Math.max(0, r.p[i] - a), w: r.w[i], t: r.t[i] }; });
  }
  function grafikKecil(r, d) {
    const kol = kolomProd(r, d), W = 256, H = 136, atas = 20, bwh = 20, mx = Math.max.apply(null, kol.map((k) => Math.max(k.a + k.p + k.w, k.t)).concat([1])), Y = (v) => H - bwh - v / mx * (H - atas - bwh), bw = W / kol.length, w = Math.min(24, bw * 0.62);
    const sat = mx >= 1e9 ? 1e9 : 1e6, n = kol.length > 8, tulis = (v) => (v ? (v / sat).toFixed(sat === 1e9 ? (mx >= 1e10 ? 1 : 2) : v / sat >= 10 ? 0 : 1).replace('.', ',') : '0');
    let g = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="' + esc('Proyeksi ' + namaProd(r.nama) + ': ' + kol.map((k) => k.ket + ' ' + A.rpPendek(k.a + k.p + k.w)).join('; ')) + '"><line class="grid-l" x1="0" x2="' + W + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/>';
    kol.forEach((k, i) => {
      const x = bw * i + (bw - w) / 2, seg = [[k.a, 'var(--pg-a)'], [k.p, 'var(--orange)'], [k.w, 'var(--non)']].filter((q) => q[0] > 0); let dasar = 0;
      seg.forEach((q, z) => { const y1 = Y(dasar), y0 = Y(dasar + q[0]), akhir = z === seg.length - 1, h = Math.max(1, y1 - y0 - (z ? 2 : 0)), rd = akhir ? Math.min(4, h / 2) : 0, yb = y1 - (z ? 2 : 0), yt = yb - h; g += '<path d="M' + x + ' ' + yb + 'V' + (yt + rd) + 'Q' + x + ' ' + yt + ' ' + (x + rd) + ' ' + yt + 'H' + (x + w - rd) + 'Q' + (x + w) + ' ' + yt + ' ' + (x + w) + ' ' + (yt + rd) + 'V' + yb + 'Z" fill="' + q[1] + '"/>'; dasar += q[0]; });
      if (k.t) ['pg-th', 'pg-t'].forEach((c) => { g += '<line x1="' + (x - 3) + '" x2="' + (x + w + 3) + '" y1="' + Y(k.t) + '" y2="' + Y(k.t) + '" class="' + c + '"/>'; });
      if (!n) g += '<text x="' + (x + w / 2) + '" y="' + (Math.min(Y(dasar), k.t && Math.abs(Y(k.t) - Y(dasar)) < 14 ? Y(k.t) : 999) - 5) + '" text-anchor="middle" class="pg-v">' + tulis(dasar) + '</text>';
      g += '<text x="' + (x + w / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + esc(n ? k.l.slice(0, 1) : k.l) + '</text>';
      g += '<rect x="' + bw * i + '" y="0" width="' + bw + '" height="' + H + '" fill="transparent" data-tip="' + esc([k.ket].concat(k.a ? ['Aktual ' + A.rpPendek(k.a)] : [], k.p ? [(k.jalan ? 'Realisasi berjalan ' : 'Prognosa ') + A.rpPendek(k.p)] : [], k.w ? ['Weighted pipeline ' + A.rpPendek(k.w)] : [], k.t ? ['Target ' + A.rpPendek(k.t)] : []).join('|')) + '"/>';
    });
    return { svg: g + '</svg>', sat: sat === 1e9 ? 'milyar' : 'juta' };
  }
  function kartuProd(r, d) {
    const g = grafikKecil(r, d);
    return '<button type="button" class="pg-k" data-pk="' + esc(r.kode) + '" aria-label="Buka rincian proyeksi ' + esc(namaProd(r.nama)) + '"><span class="pg-kh"><b>' + esc(namaProd(r.nama)) + '</b>' + (r.target ? pill(pct(r.pct), kelas(r.pct)) : '') + '</span><span class="pg-n">' + A.rpPendek(r.prognosa) + '<small>grafik: Rp ' + g.sat + '</small></span>' + g.svg +
      '<span class="pg-kf">' + (r.target ? '<span>Target <b>' + A.rpPendek(r.target) + '</b></span><span class="' + (r.gap >= 0 ? 'good' : 'bad') + '">' + signR(r.gap) + '</span>' : '<span>Target belum diisi</span>') + '</span></button>';
  }
  const jumProd = (l) => { const j = (k) => l.reduce((x, r) => x + (r[k] || 0), 0), o = { prognosa: j('prognosa'), target: j('target'), pipeline: j('pipeline'), aktual: j('aktual') }; o.gap = o.prognosa - o.target; o.pct = o.target ? o.prognosa / o.target : null; return o; };
  function tabelProd(l, d, judul) {
    const hz = d.horizon, m2 = (v) => Mn(v, 2);
    return tabel([{ l: judul, f: (r) => (r._cls ? esc(r.nama) : '<b>' + esc(namaProd(r.nama)) + '</b>') }]
      .concat(hz === 'bulan' ? [{ l: 'Dasar tertimbang (M)', n: 1, f: (r) => m2(r.aktual) }, { l: 'Faktor musiman', n: 1, f: (r) => (r._cls ? '' : r.faktor.toFixed(2).replace('.', ',')) }] : [{ l: 'Realisasi s.d. hari ini (M)', n: 1, f: (r) => m2(r.aktual) }],
        [{ l: 'Weighted pipeline (M)', n: 1, f: (r) => m2(r.pipeline) }, { l: 'Prognosa (M)', n: 1, f: (r) => '<b class="t-orange">' + m2(r.prognosa) + '</b>' }, { l: 'Rentang (M)', n: 1, f: (r) => (r._cls ? '' : m2(r.pes) + ' – ' + m2(r.opt)) }, { l: 'Target (M)', n: 1, f: (r) => (r.target ? m2(r.target) : '–') }, { l: 'Gap (M)', n: 1, f: (r) => (r.target ? '<span class="' + (r.gap >= 0 ? 'good' : 'bad') + '">' + (r.gap >= 0 ? '+' : '') + m2(r.gap) + '</span>' : '–') }, { l: '% Capai', n: 1, f: (r) => '<span class="' + kelas(r.pct) + '">' + pct(r.pct) + '</span>' }]),
      l.concat([Object.assign({ _cls: 'sub', nama: 'Total ' + l[0].kat }, jumProd(l))]), { cards: false, kelas: 'pg-tb' });
  }
  const GRUP = [['KUR', 'Proyeksi KUR per Bank', 'Bank', 'bank'], ['NON KUR', 'Proyeksi NON KUR per CoB', 'CoB', 'CoB']];
  function grupProd(d) {
    if (!d.produk || !d.produk.length) return '';
    const leg = '<div class="legend"><span><i class="dotc" style="background:var(--pg-a)"></i>Aktual</span><span><i class="dotc" style="background:var(--orange)"></i>Prognosa' + (d.horizon === 'bulan' ? ' / bulan berjalan' : '') + '</span>' + (d.horizon === 'tahun' ? '' : '<span><i class="dotc" style="background:var(--non)"></i>Weighted pipeline</span>') + '<span><i class="pg-lt"></i>Target</span></div>';
    return GRUP.map(([kat, judul, kol, sat]) => {
      const semua = d.produk.filter((r) => r.kat === kat), l = semua.filter(adaIsi), nihil = semua.filter((r) => !adaIsi(r)); if (!semua.length) return '';
      const t = jumProd(l);
      return '<section class="card mt pg-grup" data-grup="' + kat + '"><div class="card-h"><div><h3>' + judul + '</h3><p>' + esc(d.total.label) + ' · ' + l.length + ' ' + sat + ' · tekan kartu untuk grafik besar dan rinciannya</p></div><div class="pg-jum"><span>Prognosa ' + kat + ' <b>' + A.rpPendek(t.prognosa) + '</b></span>' + (t.target ? '<span>Target <b>' + A.rpPendek(t.target) + '</b></span>' + pill(pct(t.pct), kelas(t.pct)) : '') + '</div></div><div class="card-b">' +
        (l.length ? leg + '<div class="pg-kartu">' + l.map((r) => kartuProd(r, d)).join('') + '</div>' + tabelProd(l, d, kol) : kosong('Belum ada data ' + kat, '')) +
        (nihil.length && l.length ? '<p class="small muted pg-nihil">Belum ada data: ' + nihil.map((r) => esc(namaProd(r.nama))).join(', ') + '.</p>' : '') + '</div></section>';
    }).join('');
  }
  function bukaProd(kode, d) {
    const r = (d.produk || []).find((x) => x.kode === kode); if (!r) return;
    const hz = d.horizon, x = { horizon: hz, hkBulan: d.hkBulan, lebar: innerWidth < 768 ? 500 : undefined, rows: d.rows.map((w, i) => Object.assign({}, w, { aktual: r.a[i], prognosa: r.p[i], pipeline: r.w[i], target: r.t[i] })), total: Object.assign({}, r, { label: hz === 'bulan' ? String(d.total.label).replace(/^(\S{3})\S*/, '$1') : d.total.label, ytd: r.aktual }) }, b = rincianProg(x);
    const kv = (k, v) => '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>';
    modal({ title: 'Proyeksi ' + (r.kat === 'KUR' ? 'KUR ' : '') + namaProd(r.nama) + ' · ' + d.total.label, size: 'wide',
      body: '<div class="kv pg-kv">' + kv('Prognosa', M(r.prognosa, 2)) + kv('Target', r.target ? M(r.target, 2) : 'Belum diisi') + kv('Gap', r.target ? '<span class="' + (r.gap >= 0 ? 'good' : 'bad') + '">' + (r.gap >= 0 ? '+' : '') + M(r.gap, 2) + '</span>' : '–') + kv('Rentang pesimis – optimis', Mn(r.pes, 2) + ' – ' + M(r.opt, 2)) + (hz === 'bulan' ? kv('Dasar × faktor musiman', M(r.dasar, 2) + ' × ' + String(r.faktor.toFixed(2)).replace('.', ',')) : kv('Realisasi s.d. hari ini', M(r.aktual, 2))) + kv('Weighted pipeline', M(r.pipeline, 2)) + '</div>' + b.grafik + '<div class="mt">' + b.tbl + '</div>' });
  }
  async function eksporProg(d) {
    const X = await A.Lib.xlsx(), wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.rows), 'Rincian');
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet([d.total]), 'Total');
    if (d.produk && d.produk.length) {
      const hz = d.horizon, lab = d.rows.map((w) => (hz === 'minggu' ? w.label + ' (' + A.tglS(w.dari) + '–' + A.tglS(w.sampai) + ')' : w.label)), angka = (r) => ({ Kategori: r.kat, Produk: namaProd(r.nama), [hz === 'bulan' ? 'Dasar tertimbang' : 'Realisasi s.d. hari ini']: r.aktual, 'Weighted pipeline': r.pipeline, Prognosa: r.prognosa, Pesimis: r.pes, Optimis: r.opt, Target: r.target, Gap: r.gap, '% Capai': r.pct });
      const per = []; GRUP.forEach(([kat]) => { const l = d.produk.filter((r) => r.kat === kat); if (!l.length) return; l.forEach((r) => per.push(angka(r))); const t = jumProd(l); per.push(angka(Object.assign({ kat, nama: 'TOTAL ' + kat, pes: null, opt: null }, t))); });
      X.utils.book_append_sheet(wb, X.utils.json_to_sheet(per), 'Per Bank & CoB');
      const rinci = []; d.produk.forEach((r) => lab.forEach((l, i) => rinci.push(Object.assign({ Kategori: r.kat, Produk: namaProd(r.nama), Periode: l, Aktual: r.a[i] }, hz === 'bulan' ? {} : { Prognosa: r.p[i], 'Weighted pipeline': r.w[i], Target: r.t[i] }))));
      X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rinci), 'Per Produk per Periode');
    }
    X.writeFile(wb, 'Prognosa_' + d.horizon + '_' + today() + '.xlsx');
  }
  async function pdfProg(d, btn) {
    A.sibuk(btn, true);
    try {
      const doc = await A.pdfBaru('Prognosa Recoveries — ' + d.total.label, 'Horizon: ' + ({ minggu: 'per minggu bulan berjalan', bulan: 'bulan berikutnya', tahun: 'setahun penuh' })[d.horizon]);
      const t = d.total;
      doc.autoTable({ startY: doc.yAwal, head: [['Ukuran', 'Nilai']], body: [['Prognosa', M(t.prognosa)], ['Target', M(t.target)], ['Gap', signM(t.gap)], ['% Capaian proyeksi', pct(t.pct)], ['Rentang (pesimis–optimis)', M(t.pes) + ' – ' + M(t.opt)], ['Weighted pipeline', M(t.pipeline)], ['Laju harian dibutuhkan', M(t.perluHarian, 2)], ['Laju harian aktual', M(d.laju, 2)]], theme: 'grid', headStyles: { fillColor: [13, 44, 81] }, styles: { fontSize: 9 } });
      doc.autoTable({ startY: doc.lastAutoTable.finalY + 8, head: [Object.keys(d.rows[0] || {})], body: d.rows.map((r) => Object.values(r).map((v) => (typeof v === 'number' && Math.abs(v) > 1e5 ? M(v) : v))), theme: 'striped', headStyles: { fillColor: [13, 44, 81] }, styles: { fontSize: 8 } });
      if (d.produk && d.produk.length) {
        const isi = []; GRUP.forEach(([kat]) => { const l = d.produk.filter((r) => r.kat === kat && adaIsi(r)); if (!l.length) return; const brs = (r, n) => [n, M(r.aktual, 2), M(r.pipeline, 2), M(r.prognosa, 2), r.target ? M(r.target, 2) : '–', r.target ? signR(r.gap) : '–', pct(r.pct)]; l.forEach((r) => isi.push(brs(r, (kat === 'KUR' ? 'KUR ' : '') + namaProd(r.nama)))); isi.push(brs(jumProd(l), 'Total ' + kat).map((v) => ({ content: v, styles: { fontStyle: 'bold', fillColor: [234, 240, 248] } }))); });
        doc.autoTable({ startY: doc.lastAutoTable.finalY + 8, head: [['Bank / CoB', d.horizon === 'bulan' ? 'Dasar tertimbang' : 'Realisasi', 'Weighted pipeline', 'Prognosa', 'Target', 'Gap', '% Capai']], body: isi, theme: 'grid', headStyles: { fillColor: [13, 44, 81] }, styles: { fontSize: 8 } });
      }
      let yM = doc.lastAutoTable.finalY + 10; if (yM > doc.internal.pageSize.getHeight() - 24) { doc.addPage(); yM = 20; }   // jangan menimpa kaki halaman
      doc.setFontSize(9); doc.text('Metode: rata-rata tertimbang 6 bulan (bobot 6..1) × faktor musiman; bulan berjalan = realisasi + laju harian × sisa hari kerja; rentang ±1 SD galat 6 bulan.', 14, yM, { maxWidth: 180 });
      doc.save('Prognosa_' + d.horizon + '_' + today() + '.pdf');
    } catch (e) { toast(e.message, 'bad'); } finally { A.sibuk(btn, false); }
  }

  // ---- Data awal tiap halaman (kunci sama persis dengan yang diminta render) → prefetch menu & baca-sesudah-simpan
  A.pages.beranda.muat = () => { if (A.boot.me.role === 'BO') return [['beranda', {}], ['analisa.unit', {}]]; const st = A.store.get('st_beranda', { mode: 'bulan', periode: '', ro: '', bo: '', produk: '' }); return [['beranda', { mode: st.mode, periode: st.periode, ro: st.ro, bo: st.bo, produk: st.produk }]].concat(A.boot.me.role === 'RO' ? [['analisa.unit', {}]] : []); };
  A.pages.kinerja.muat = () => { const st = A.store.get('st_kinerja', { ym: A.ymNow(), ro: '', bo: '', kategori: 'GAB' }); return [['kinerja.dashboard', { ym: st.ym, ro: st.ro, bo: st.bo, kategori: st.kategori }]]; };
  A.pages.persetujuan.muat = () => [['approval.list', {}]];
  A.pages.dashpipe.muat = () => {
    const st = A.store.get('st_dp', { ym: ymNow(), ro: '', bo: '', produk: '' }), a = st.ym + '-01', d = A.pd(a); d.setMonth(d.getMonth() + 1); d.setDate(0);
    return [['pipeline.dashboard', Object.assign({ dari: a, sampai: A.ds(d) }, { ro: st.ro, bo: st.bo, produk: st.produk })]];
  };
  A.pages.prognosa.muat = () => { const st = A.store.get('st_prog', { horizon: 'minggu', ro: '', bo: '', produk: '', pipeline: true }); return [['prognosa', { horizon: st.horizon, ro: st.ro, bo: st.bo, produk: st.produk, pipeline: st.pipeline }]]; };
})();
