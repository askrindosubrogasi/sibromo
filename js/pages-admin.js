/* SiBroMo 3.0 — Leaderboard & Reward, Catatan & Feedback, Dokumen & SOP, Laporan & Unduh (Excel/PDF), Impor Data, Pengaturan, Kelola User & Master. */
(function () {
  'use strict';
  const A = window.App, { ic, esc, $, $$, num, rp, M, Mn, pct, tgl, today, pill, swr, get, act, toast, modal, kosong, skel, tabel, buatForm } = A;
  const KAT = { JUARA_UMUM_BO: 'Juara Umum BO', JUARA_UMUM_RO: 'Juara Umum RO', MOST_IMPROVED_BO: 'Most Improved BO', PIPELINE_CHAMPION_BO: 'Pipeline Champion BO' };
  const WK = { CAPAIAN: 'var(--navy)', YOY: 'var(--kur)', PIPELINE: 'var(--non)', AKTIVITAS: 'var(--orange)', DISIPLIN: 'var(--good)', EFISIENSI: 'var(--gab)', APPROVAL: 'var(--info)' };
  const errForm = (f, e) => { if (e.fields) f.errors(e.fields); toast(e.message, 'bad'); };

  // =========================================================== PDF berkop & laporan eksekutif
  async function gambar(src) { try { const r = await fetch(src); if (!r.ok) return null; const b = await r.blob(); return await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }); } catch (e) { return null; } }
  // ukuran asli gambar agar logo kop tidak gepeng
  function ukuran(d) { return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth / Math.max(1, i.naturalHeight)); i.onerror = () => ok(3); i.src = d; }); }
  A.pdfBaru = async function (judul, sub, landscape) {
    const J = await A.Lib.pdf(), doc = new J.jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' }), W = doc.internal.pageSize.getWidth();
    const l1 = await gambar('assets/Logo_SiBroMo_2024.png'), l2 = await gambar('assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png');
    const H = 12, r1 = l1 ? await ukuran(l1) : 0, r2 = l2 ? await ukuran(l2) : 0;
    if (l1) doc.addImage(l1, 'PNG', 14, 10, H * r1, H); else { doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor(13, 44, 81); doc.text('SiBroMo 3.0', 14, 18); }
    if (l2) doc.addImage(l2, 'PNG', W - 14 - H * r2, 10, H * r2, H); else { doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(13, 44, 81); doc.text('ASKRINDO', W - 14, 18, { align: 'right' }); }
    doc.setDrawColor(239, 127, 38); doc.setLineWidth(0.8); doc.line(14, 25, W - 14, 25);
    doc.setTextColor(16, 24, 40); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(judul, 14, 33);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(71, 83, 107); doc.text((sub ? sub + ' · ' : '') + 'Dibuat ' + new Date().toLocaleString('id-ID') + ' oleh ' + A.boot.me.nama, 14, 39);
    doc.yAwal = 44; doc.setTextColor(16, 24, 40);
    const pg = doc.internal.getNumberOfPages; doc.__footer = () => { const n = pg(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(120); doc.text('SiBroMo 3.0 · Divisi Subrogasi PT Askrindo · halaman ' + i + '/' + n, W / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' }); } };
    const save = doc.save.bind(doc); doc.save = (n) => { doc.__footer(); save(n); };
    return doc;
  };
  A.laporanEksekutif = async function (btn) {
    A.sibuk(btn, true);
    try {
      const ym = A.ymNow(), [kin, ber, dp] = await Promise.all([get('kinerja.dashboard', { ym }, { solo: true }), get('beranda', { mode: 'bulan' }), get('pipeline.dashboard', {}, { solo: true }).catch(() => null)]);
      const doc = await A.pdfBaru('Laporan Eksekutif Subrogasi — ' + A.ymLabel(ym), A.boot.me.role === 'KP' ? 'Nasional' : A.boot.me.unitNama), u = kin.ringkas;
      doc.autoTable({ startY: doc.yAwal, head: [['Sudut pandang', 'Realisasi', 'Target', '% Capai', 'Gap']], body: [['Full Year', M(u.fy.r), M(u.fy.t), pct(u.fy.pct), A.signM(u.fy.gap)], ['Seasonal', M(u.sea.r), M(u.sea.t), pct(u.sea.pct), A.signM(u.sea.gap)], ['Month to Date', M(u.mtd.r), M(u.mtd.t), pct(u.mtd.pct), A.signM(u.mtd.gap)], ['YoY s.d. bulan ini', M(u.yoy.r), 'LY ' + M(u.yoy.p), A.signPct(u.yoy.pct), A.signM(u.yoy.diff)]], theme: 'grid', headStyles: { fillColor: [13, 44, 81] }, styles: { fontSize: 9 } });
      const k = kin.komposisi;
      doc.autoTable({ startY: doc.lastAutoTable.finalY + 5, head: [['Kategori', 'Realisasi YtD', '% Seasonal', '% Full Year', 'YoY']], body: [['KUR', k.KUR], ['NON KUR', k.NON], ['Gabungan', k.GAB]].map((x) => [x[0], M(x[1].sea.r), pct(x[1].sea.pct), pct(x[1].fy.pct), A.signPct(x[1].yoy.pct)]), theme: 'grid', headStyles: { fillColor: [239, 127, 38] }, styles: { fontSize: 9 } });
      const kt = ber.kartu;
      doc.autoTable({ startY: doc.lastAutoTable.finalY + 5, head: [['Antrean & operasional', 'Jumlah']], body: [['Rencana kunjungan menunggu approval', kt.rencanaMenunggu], ['Perubahan jadwal / pembatalan', kt.perubahan], ['Pipeline menunggu approval', kt.pipelineMenunggu], ['Pipeline overdue', kt.pipelineOverdue], ['BO tanpa rencana disetujui minggu ini', kt.boTanpaRencana], ['Approval tertunda > 2 hari kerja', kt.tertunda], ['Kepatuhan rencana periode', pct(ber.ringkas.kepatuhan)], ['Pipeline aktif / weighted', M(ber.ringkas.pipelineNilai) + ' / ' + M(ber.ringkas.pipelineWeighted)]], theme: 'striped', headStyles: { fillColor: [13, 44, 81] }, styles: { fontSize: 9 } });
      if (kin.ro.length > 1) doc.autoTable({ startY: doc.lastAutoTable.finalY + 5, head: [['Regional Office', '% Seasonal Gab.', '% Full Year', 'Realisasi YtD']], body: kin.ro.slice().sort((a, b) => (b.u.GAB.sea.pct || 0) - (a.u.GAB.sea.pct || 0)).map((r) => [r.nama, pct(r.u.GAB.sea.pct), pct(r.u.GAB.fy.pct), M(r.u.GAB.sea.r)]), theme: 'grid', headStyles: { fillColor: [55, 58, 90] }, styles: { fontSize: 8.5 } });
      doc.setFontSize(8); doc.setTextColor(100); doc.text('Sumber angka bulan ' + A.ymLabel(ym) + ': ' + (kin.sumber === 'resmi' ? 'resmi Divisi Akuntansi' : 'sementara dari input harian BO') + '.', 14, doc.lastAutoTable.finalY + 6);
      doc.save('Laporan_Eksekutif_' + ym + '.pdf');
    } catch (e) { toast(e.message, 'bad'); } finally { A.sibuk(btn, false); }
  };

  // =========================================================== LAPORAN & UNDUH
  A.pages.laporan = {
    judul: 'Laporan & Unduh',
    async render(el) {
      const st = { jenis: 'kunjungan', dari: today().slice(0, 8) + '01', sampai: today(), ro: '', bo: '', produk: '', status: '' };
      const J = [['kunjungan', 'Laporan Kunjungan', 'cal', 'Rencana, status, realisasi, hasil penagihan, tautan foto, koordinat'], ['pipeline', 'Laporan Pipeline', 'pipe', 'Field a–s, realisasi, sisa, umur, penanda tindak lanjut'], ['kinerja', 'Laporan Kinerja Subrogasi', 'zap', 'Target, realisasi, capaian YtD/Seasonal/MtD/YoY per unit & produk'], ['anggaran', 'Laporan Anggaran', 'wallet', 'Pagu, pengajuan, approval, realisasi, serapan, memorandum']];
      el.innerHTML = '<div class="page-h"><div><h1>Laporan & Unduh</h1><p>Excel (.xlsx) dan PDF berkop SiBroMo + Askrindo — isi sesuai cakupan data peran Anda</p></div><div class="acts"><button class="btn" data-a="eks">' + ic('doc', 'sm') + 'Laporan Eksekutif (PDF)</button></div></div>' +
        '<div class="card lbn" id="lapbln"><div class="card-b">' + skel(3) + '</div></div>' +
        '<div class="grid g4 kpis mt" id="jen">' + J.map((j) => '<div class="card kpi" data-j="' + j[0] + '" style="min-height:150px"><div class="top"><span class="ic bg-navy">' + ic(j[2]) + '</span></div><b style="font-size:15px">' + j[1] + '</b><div class="lab">' + j[3] + '</div></div>').join('') + '</div>' +
        '<div class="card mt"><div class="filters"><div class="fld"><label>Dari</label><input class="inp" type="date" id="dari" value="' + st.dari + '"></div><div class="fld"><label>Sampai</label><input class="inp" type="date" id="sampai" value="' + st.sampai + '"></div>' + A.filterUnitHtml(st) + '<div class="fld"><label>Status</label><input class="inp" id="status" placeholder="opsional, mis. Completed"></div></div><div class="savebar" style="position:static"><button class="btn" data-a="lihat">' + ic('eye', 'sm') + 'Pratinjau</button><button class="btn" data-a="pdf">' + ic('doc', 'sm') + 'Unduh PDF</button><button class="btn pri" data-a="xls">' + ic('down', 'sm') + 'Unduh Excel</button></div></div><div class="card mt" id="prev"></div>';
      const pilihJ = () => $$('[data-j]', el).forEach((c) => (c.style.borderColor = c.dataset.j === st.jenis ? 'var(--orange)' : ''));
      pilihJ(); A.ikatFilter(el, st, () => { });
      // 3.9.8: Laporan Kinerja Subrogasi Bulanan (PPT/PDF), kode dimuat saat halaman ini dibuka
      const kb = $('#lapbln', el); A.Lib.lapBulanan().then((L) => { if (kb.isConnected) L.pasang(kb); }).catch((e) => { kb.innerHTML = '<div class="card-b">' + kosong('Laporan bulanan belum bisa dimuat', esc(e.message)) + '</div>'; });
      const ambil = async () => { st.dari = $('#dari', el).value; st.sampai = $('#sampai', el).value; st.status = $('#status', el).value.trim(); return get('laporan.data', Object.assign({}, st), { ttl: 30, solo: true }); };
      const fmtV = (c, v) => (v === '' || v === null || v === undefined ? '' : c.tipe === 'n' ? A.ribu(v) : c.tipe === 'p' ? pct(v) : c.tipe === 'd' ? tgl(v, false) : String(v));
      el.onclick = async (e) => {
        const j = e.target.closest('[data-j]'); if (j) { st.jenis = j.dataset.j; pilihJ(); return; }
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'eks') return A.laporanEksekutif(b);
        A.sibuk(b, true);
        try {
          const d = await ambil();
          if (b.dataset.a === 'lihat') $('#prev', el).innerHTML = '<div class="card-h"><div><h3>' + esc(d.judul) + '</h3><p>' + esc(d.cakupan) + ' · ' + tgl(d.dari, false) + ' – ' + tgl(d.sampai, false) + ' · ' + d.rows.length + ' baris</p></div></div>' + tabel(d.kolom.slice(0, 9).map((c) => ({ l: c.label, n: c.tipe === 'n' || c.tipe === 'p', f: (r) => esc(fmtV(c, r[c.k])) })), d.rows.slice(0, 100), { maxH: 520 });
          if (b.dataset.a === 'xls') {
            const X = await A.Lib.xlsx(), wb = X.utils.book_new();
            const aoa = [[d.judul], ['Cakupan: ' + d.cakupan + ' · Periode ' + d.dari + ' s.d. ' + d.sampai + ' · Dibuat ' + d.dibuat + ' oleh ' + d.oleh], [], d.kolom.map((c) => c.label)].concat(d.rows.map((r) => d.kolom.map((c) => (c.k === 'foto' && r.foto ? r.foto.split(' ').map((id) => location.origin + location.pathname + '#berkas=' + id).join(' ') : r[c.k]))));
            const ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = d.kolom.map((c) => ({ wch: Math.max(10, Math.min(40, c.label.length + 4)) }));
            X.utils.book_append_sheet(wb, ws, 'Laporan');
            if (d.pagu) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.pagu.map((p) => ({ BO: p.nama, Pagu: p.pagu, Pengajuan: p.pengajuan, Realisasi: p.realisasi, Serapan: p.serapan }))), 'Serapan');
            if (d.keluarKP && d.keluarKP.length) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.keluarKP), 'Pengeluaran KP');
            if (d.pusat) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.pusat), 'Anggaran Pusat');
            X.writeFile(wb, d.judul.replace(/\W+/g, '_') + '_' + d.dari + '_' + d.sampai + '.xlsx');
          }
          if (b.dataset.a === 'pdf') {
            const doc = await A.pdfBaru(d.judul, d.cakupan + ' · ' + tgl(d.dari, false) + ' – ' + tgl(d.sampai, false), true);
            const kol = d.kolom.filter((c) => !/foto|koordinat|pdf/i.test(c.k)).slice(0, 14);
            doc.autoTable({ startY: doc.yAwal, head: [kol.map((c) => c.label)], body: d.rows.map((r) => kol.map((c) => fmtV(c, r[c.k]))), theme: 'striped', headStyles: { fillColor: [13, 44, 81], fontSize: 7 }, styles: { fontSize: 6.5, cellPadding: 1.2 } });
            if (d.ringkasan) doc.text(Object.keys(d.ringkasan).map((k) => k + ': ' + (Math.abs(d.ringkasan[k]) > 1e5 ? M(d.ringkasan[k]) : d.ringkasan[k])).join(' · '), 14, doc.lastAutoTable.finalY + 7);
            doc.save(d.judul.replace(/\W+/g, '_') + '_' + d.dari + '.pdf');
          }
        } catch (er) { toast(er.message, 'bad'); } finally { A.sibuk(b, false); }
      };
    }
  };

  // =========================================================== CATATAN & FEEDBACK
  A.kirimCatatan = function (o) {
    o = o || {}; const me = A.boot.me;
    const m = modal({ title: 'Kirim Catatan', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>' + ic('send', 'sm') + 'Kirim</button>' });
    const bos = (A.boot.units || []).filter((u) => u.Level === 'BO' && me.units.indexOf(u.Kode_Unit) > -1), ros = (A.boot.units || []).filter((u) => u.Level === 'RO');
    const pics = A.boot.pics || [];
    const f = buatForm([{ k: 'sasaranJenis', label: 'Penerima', type: 'select', req: 1, full: 1, opts: (me.role === 'KP' ? [['SEMUA', 'Seluruh PIC'], ['RO', 'Satu RO (RO + BO binaan)']] : [['RO', 'Semua BO binaan']]).concat([['BO', 'Satu BO'], ['PIC', 'Satu PIC']]) },
      { k: 'ro', label: 'Regional Office', type: 'select', full: 1, when: (v) => v.sasaranJenis === 'RO' && me.role === 'KP', req: 1, opts: ros.map((u) => [u.Kode_Unit, u.Nama_Singkat || u.Nama_Unit]) },
      { k: 'bo', label: 'Branch Office', type: 'select', full: 1, when: (v) => v.sasaranJenis === 'BO', req: 1, opts: bos.map((u) => [u.Kode_Unit, u.Nama_Singkat || u.Nama_Unit]) },
      { k: 'pic', label: 'PIC', type: 'select', full: 1, when: (v) => v.sasaranJenis === 'PIC', req: 1, opts: pics.map((p) => [p.username, p.nama + ' · ' + A.unitNama(p.unit)]) },
      { k: 'judul', label: 'Judul', req: 1, full: 1 }, { k: 'pesan', label: 'Pesan', type: 'textarea', req: 1, full: 1, rows: 4 }],
    { sasaranJenis: o.pic ? 'PIC' : o.unit ? 'BO' : me.role === 'KP' ? 'SEMUA' : 'RO', bo: o.unit, pic: o.pic, judul: o.judul || '' });
    m.body.appendChild(f.el);
    if (o.refJenis) m.body.insertAdjacentHTML('afterbegin', '<div class="pill info" style="margin-bottom:10px">Tertaut: ' + esc(o.refJenis + ' ' + o.refId) + '</div>');
    $('[data-ok]', m.el).onclick = async (e) => {
      if (!f.validate()) return; const v = f.values();
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try { await act('feedback.kirim', { sasaranJenis: v.sasaranJenis, sasaranKode: v.sasaranJenis === 'RO' ? (me.role === 'KP' ? v.ro : me.unit) : v.sasaranJenis === 'BO' ? v.bo : v.sasaranJenis === 'PIC' ? v.pic : '', judul: v.judul, pesan: v.pesan, refJenis: o.refJenis || '', refId: o.refId || '' }); m.close(); toast('Catatan terkirim.', 'good'); if (A.page === 'feedback') A.route(); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); }
    };
  };
  A.pages.feedback = {
    judul: 'Catatan & Feedback',
    async render(el, args, aktif) {
      const me = A.boot.me;
      el.innerHTML = '<div class="page-h"><div><h1>Catatan & Feedback</h1><p>' + (me.role === 'BO' ? 'Baca dan balas catatan dari RO/KP' : 'Kirim catatan evaluasi; dapat ditautkan ke jadwal, pipeline, atau anggaran') + '</p></div><div class="acts">' + (me.role !== 'BO' ? '<button class="btn pri" data-a="baru">' + ic('plus', 'sm') + 'Catatan Baru</button>' : '') + '</div></div><div class="grid g-1-2"><div class="card" id="list">' + skel(5) + '</div><div class="card" id="thread"><div class="card-b">' + kosong('Pilih catatan', 'Percakapan akan tampil di sini.') + '</div></div></div>';
      let sel = args[0] || '';
      el.onclick = async (e) => {
        if (e.target.closest('[data-a="baru"]')) return A.kirimCatatan();
        const t = e.target.closest('[data-t]'); if (t) { sel = t.dataset.t; buka(sel); }
        const ref = e.target.closest('[data-ref]'); if (ref) { const [j, id] = ref.dataset.ref.split('|'); if (j === 'jadwal') A.detailJadwal(id); else if (j === 'pipeline') location.hash = '#/pipeline/' + id; else location.hash = '#/anggaran'; }
      };
      const tulisList = (l) => { $('#list', el).innerHTML = '<div class="card-h"><h3>Percakapan</h3><span class="small muted">' + l.length + '</span></div>' + (l.length ? l.map((t) => '<div class="pop-item" style="border:0;border-bottom:1px solid var(--border);border-radius:0;' + (t.id === sel ? 'background:var(--surface-2)' : '') + '" data-t="' + esc(t.id) + '"><span class="avatar" style="width:34px;height:34px;font-size:12px">' + esc(A.inisial(t.dari)) + '</span><div style="flex:1;min-width:0"><div class="row between"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(t.judul) + '</b>' + (t.belum ? '<span class="badge">' + t.belum + '</span>' : '') + '</div><div class="small muted">' + esc(t.dari) + ' → ' + esc(t.sasaran) + ' · ' + A.waktu(t.terakhir) + '</div><div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(t.cuplikan) + '</div></div></div>').join('') : '<div class="card-b">' + kosong('Belum ada catatan') + '</div>'); };
      const buka = async (id) => {
        $('#thread', el).innerHTML = '<div class="card-b">' + skel(4) + '</div>';
        try {
          const l = await get('feedback.list', { id }, { fresh: true }), t = l.filter((x) => x.id === id)[0]; if (!t) return;
          tulisList(l);
          $('#thread', el).innerHTML = '<div class="card-h"><div><h3>' + esc(t.judul) + '</h3><p>' + esc(t.sasaran) + '</p></div>' + (t.refJenis ? '<button class="btn sm" data-ref="' + esc(t.refJenis + '|' + t.refId) + '">' + ic('link', 'sm') + esc(t.refJenis + ' ' + t.refId) + '</button>' : '') + '</div><div class="card-b stack" style="max-height:52vh;overflow:auto">' + t.pesan.map((p) => '<div style="align-self:' + (p.saya ? 'flex-end' : 'flex-start') + ';max-width:85%;background:' + (p.saya ? 'var(--navy)' : 'var(--surface-2)') + ';color:' + (p.saya ? '#fff' : 'inherit') + ';border-radius:12px;padding:10px 14px"><div class="small" style="opacity:.8">' + esc(p.dari) + ' · ' + A.waktu(p.waktu) + '</div><div style="white-space:pre-wrap">' + esc(p.pesan) + '</div></div>').join('') + '</div><div class="card-b" style="border-top:1px solid var(--border)"><div class="row" style="flex-wrap:nowrap"><textarea class="inp" id="balas" rows="2" placeholder="Tulis balasan…"></textarea><button class="btn pri" id="kirim">' + ic('send', 'sm') + '</button></div></div>';
          $('#kirim', el).onclick = async (e) => { const v = $('#balas', el).value.trim(); if (!v) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await act('feedback.kirim', { threadId: id, pesan: v }); buka(id); } catch (er) { toast(er.message, 'bad'); A.sibuk(e.tombol, false); } };
          if (t.belum) act('feedback.baca', { threadId: id }).then(() => { const b = Object.assign({}, A.badge || {}); b.feedback = Math.max(0, (b.feedback || 0) - t.belum); A.setBadge(b); }).catch(() => { });
        } catch (er) { $('#thread', el).innerHTML = '<div class="card-b">' + kosong('Gagal memuat', esc(er.message)) + '</div>'; }
      };
      swr('feedback.list', {}, (l) => { if (!aktif()) return; tulisList(l); if (sel) buka(sel); }).catch((e) => { if (aktif()) $('#list', el).innerHTML = kosong('Gagal memuat', esc(e.message)); });
    }
  };

  // =========================================================== DOKUMEN & SOP
  A.pages.dokumen = {
    judul: 'Dokumen & SOP',
    async render(el, args, aktif) {
      const kp = A.boot.me.role === 'KP', st = { q: '', semua: false };
      el.innerHTML = '<div class="page-h"><div><h1>Dokumen & SOP</h1><p>SOP dan dokumen subrogasi yang berlaku. Versi lama disimpan berstatus Nonaktif.</p></div><div class="acts">' + (kp ? '<label class="chk"><input type="checkbox" id="semua"> Tampilkan nonaktif</label><button class="btn pri" data-a="unggah">' + ic('up', 'sm') + 'Unggah Dokumen</button>' : '') + '</div></div><div class="card"><div class="filters"><div class="fld" style="flex:1"><label>Cari</label><input class="inp" id="q" placeholder="Judul, nomor, kategori"></div></div><div id="isi">' + skel(5) + '</div></div>';
      const muat = () => swr('dok.list', { q: st.q, semua: st.semua }, (l) => {
        if (!aktif()) return;
        $('#isi', el).innerHTML = tabel([{ l: 'Dokumen', f: (d) => '<span class="t-main">' + esc(d.Judul) + '</span><div class="t-sub">' + esc(d.Nomor) + ' · versi ' + esc(d.Versi) + '</div>' }, { l: 'Kategori', f: (d) => pill(d.Kategori, 'navy') }, { l: 'Terbit', f: (d) => tgl(d.Tanggal_Terbit, false) }, { l: 'Status', f: (d) => pill(d.Status, d.Status === 'Aktif' ? 'good' : '') },
          { l: '', f: (d) => '<button class="btn sm pri" data-f="' + esc(d.File_ID) + '">' + ic('down', 'sm') + 'Unduh</button>' + (kp ? ' <button class="btn sm" data-st="' + esc(d.ID) + '" data-v="' + (d.Status === 'Aktif' ? 'Nonaktif' : 'Aktif') + '">' + (d.Status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' : '') }], l, { kosong: 'Belum ada dokumen' });
      });
      $('#q', el).oninput = A.debounce((e) => { st.q = e.target.value; muat(); }, 300);
      const sm = $('#semua', el); if (sm) sm.onchange = (e) => { st.semua = e.target.checked; muat(); };
      el.onclick = async (e) => {
        const f = e.target.closest('[data-f]'); if (f) return A.bukaBerkas(f.dataset.f, true);
        const s = e.target.closest('[data-st]'); if (s) { try { await act('dok.status', { id: s.dataset.st, status: s.dataset.v }); toast('Status diperbarui.', 'good'); muat(); } catch (er) { toast(er.message, 'bad'); } return; }
        if (e.target.closest('[data-a="unggah"]')) {
          let file = null;
          const m = modal({ title: 'Unggah Dokumen / SOP', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Unggah</button>' });
          const fm = buatForm([{ k: 'Judul', label: 'Judul', req: 1, full: 1 }, { k: 'Kategori', label: 'Kategori', req: 1, ph: 'SOP / Pedoman / Formulir' }, { k: 'Nomor', label: 'Nomor dokumen', req: 1, help: 'Nomor sama → versi lama otomatis Nonaktif.' }, { k: 'Versi', label: 'Versi', req: 1 }, { k: 'Tanggal_Terbit', label: 'Tanggal terbit', type: 'date', req: 1 },
            { k: 'berkas', label: 'Berkas (PDF/DOCX/XLSX, maks. 15 MB)', type: 'custom', full: 1, render: (box) => { box.innerHTML = '<label class="drop">' + ic('up') + '<span>Pilih berkas</span><input type="file" hidden accept=".pdf,.docx,.xlsx"></label>'; $('input', box).onchange = (ev) => { file = ev.target.files[0]; $('span', box).textContent = file ? file.name + ' (' + (file.size / 1048576).toFixed(1) + ' MB)' : 'Pilih berkas'; }; } }], { Tanggal_Terbit: today() });
          m.body.appendChild(fm.el);
          $('[data-ok]', m.el).onclick = async (ev) => {
            if (!fm.validate()) return; if (!file) return fm.errors({ berkas: 'Pilih berkas.' }); if (file.size > 15 * 1048576) return fm.errors({ berkas: 'Melebihi 15 MB.' });
            A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true);
            try { await act('dok.simpan', Object.assign(fm.values(), { b64: await A.keB64(file), nama: file.name })); m.close(); toast('Dokumen diunggah.', 'good'); muat(); } catch (er) { errForm(fm, er); A.sibuk(ev.tombol, false); }
          };
        }
      };
      muat();
    }
  };

  // =========================================================== LEADERBOARD & REWARD
  A.pages.leaderboard = {
    judul: 'Leaderboard & Reward',
    async render(el, args, aktif) {
      const me = A.boot.me, kp = me.role === 'KP', st = { program: args[0] || '', level: me.role === 'RO' ? 'RO' : 'BO', kat: '' };
      el.innerHTML = skel(8);
      // tombol setelan pada tampilan kosong/galat (tampilan penuh memasang handler sendiri di tulis())
      const ikatSetelan = () => { el.onclick = (e) => { if (e.target.closest('[data-a="setelan"]')) setelanLb(muat); }; };
      const muat = () => swr('lb.get', { program: st.program, level: st.level }, (d) => { if (aktif()) tulis(d); }).catch((e) => { if (aktif()) { el.innerHTML = '<div class="card pad">' + kosong('Leaderboard tidak tersedia', esc(e.message), kp ? '<button class="btn pri" data-a="setelan">Atur Program</button>' : '') + '</div>'; ikatSetelan(); } });
      const kompBar = (sk, komp) => '<div class="minibars" style="width:220px;height:12px">' + komp.map((k) => '<i title="' + esc(k.Nama) + ': ' + (sk[k.Kode] === null ? '–' : sk[k.Kode]) + '" style="flex:' + k.Bobot + ';background:linear-gradient(to right,' + (WK[k.Kode] || 'var(--navy)') + ' ' + Math.max(0, Math.min(100, sk[k.Kode] || 0)) + '%,var(--surface-3) 0)"></i>').join('') + '</div>';
      function tulis(d) {
        if (!d.program) { el.innerHTML = '<div class="page-h"><div><h1>Leaderboard & Reward</h1></div>' + (kp ? '<button class="btn pri" data-a="setelan">' + ic('sliders', 'sm') + 'Pengaturan Bobot & Program</button>' : '') + '</div><div class="card pad">' + kosong('Belum ada program reward', kp ? 'Buat program (mis. Subrogasi Award Triwulan I 2027) di Pengaturan Bobot & Program.' : '') + '</div>'; ikatSetelan(); return; }
        const p = d.program, rows = d.rows || [], flow = ['Draft', 'Berjalan', 'Difinalisasi', 'Diumumkan', 'Selesai'], idx = flow.indexOf(p.Status);
        const rowsK = st.kat ? rows.filter((r) => (r.label || []).some((l) => l.indexOf(st.kat) === 0)) : rows;
        const top = rows.slice(0, 3), lblHadiah = (r) => (r.label || []).map((l) => { const [k, n] = l.split('#'); const h = (d.hadiah || []).filter((x) => x.Kategori === k && +x.Peringkat === +n)[0]; return KAT[k] + (n > 1 ? ' ' + 'I'.repeat(Math.min(3, +n)) : ' I') + (h && h.Nominal ? ' · ' + rp(h.Nominal) : ''); });
        const pod = (r, i) => !r ? '<div></div>' : '<div class="card pod' + (i === 0 ? ' first' : '') + '">' + (i === 0 ? '<span class="crown">PERINGKAT #1 ' + (kp || d.tampilan.mode === 'PENUH' ? 'NASIONAL' : '') + '</span>' : '') + '<div class="row" style="align-items:flex-start"><span class="rk">' + (i + 1) + '</span><div style="flex:1"><b style="font-size:17px">' + esc(r.nama) + '</b><div class="small muted">' + esc(r.roNama ? r.roNama + ' · ' + r.ro : r.kode) + '</div></div>' + pill(r.layak ? 'Memenuhi Syarat' : 'Belum memenuhi syarat', r.layak ? 'good' : 'warn') + '</div><div class="small muted mt">SKOR TOTAL</div><div class="score">' + String(r.total).replace('.', ',') + '</div>' + (lblHadiah(r).length ? '<div class="mt">' + lblHadiah(r).map((l) => pill('🏆 ' + l, i === 0 ? 'orange' : 'info')).join(' ') + '</div>' : '') + '</div>';
        el.innerHTML = '<div class="page-h"><div><h1>Leaderboard & Reward</h1><div class="row mt-s">' + pill(p.Nama + ' · ' + p.Status + (['Berjalan', 'Draft'].indexOf(p.Status) > -1 ? ' (Sementara)' : ''), p.Status === 'Berjalan' ? 'info' : 'navy') + (d.beku ? pill('Skor dibekukan', 'good') : '') + '</div><p>Pemeringkatan otomatis RO & BO berbasis persentase capaian, pertumbuhan YoY, pipeline, aktivitas, disiplin, dan efisiensi anggaran.</p></div><div class="acts">' +
          (kp ? '<button class="btn" data-a="xls">' + ic('down', 'sm') + 'Unduh Excel/PDF</button><button class="btn" data-a="setelan">' + ic('sliders', 'sm') + 'Pengaturan Bobot & Program</button>' + (flow[idx + 1] ? '<button class="btn pri" data-a="lanjut" data-s="' + flow[idx + 1] + '">' + ic('check', 'sm') + ({ Berjalan: 'Mulai Program', Difinalisasi: 'Finalisasi Skor', Diumumkan: 'Umumkan Pemenang', Selesai: 'Tandai Selesai' })[flow[idx + 1]] + '</button>' : '') : '') + '</div></div>' +
          (d.posisi ? '<div class="card pad" style="border-color:var(--orange)"><div class="row between"><div><div class="small muted">POSISI ANDA</div><div class="row"><span class="score" style="font-family:var(--f-h);font-size:36px;font-weight:700">#' + d.posisi.peringkat + '</span><span class="muted">dari ' + d.posisi.dari + ' · skor <b>' + String(d.posisi.total).replace('.', ',') + '</b></span></div></div><div class="small">' + (d.posisi.selisih ? 'Selisih ke peringkat di atas: <b>' + String(d.posisi.selisih).replace('.', ',') + '</b> poin<br>' : '') + (d.posisi.lemah ? 'Komponen paling lemah: <b>' + esc(d.posisi.lemah.nama) + ' (' + d.posisi.lemah.v + ')</b> — fokus perbaikan di sini.' : '') + (d.posisi.layak ? '' : '<br><span class="warn">Belum memenuhi syarat: ' + esc(d.posisi.alasan) + '</span>') + '</div></div></div>' : '') +
          '<div class="card mt"><div class="filters" style="align-items:center"><div class="seg navy" id="lvl"><button data-l="BO" class="' + (st.level === 'BO' ? 'on' : '') + '">Branch Office (BO)</button><button data-l="RO" class="' + (st.level === 'RO' ? 'on' : '') + '">Regional Office (RO)</button></div><span class="hdr-sp"></span><div class="fld"><label>Periode penilaian</label><select class="inp" id="prog">' + d.programs.map((x) => '<option value="' + esc(x.id) + '"' + (x.id === p.ID_Program ? ' selected' : '') + '>' + esc(x.nama) + ' (' + x.status + ')</option>').join('') + '</select></div></div>' +
          (kp ? '<div class="filters" style="padding-top:0"><div class="opts" id="kat"><button data-k="" class="' + (!st.kat ? 'on' : '') + '">Semua Peringkat</button>' + Object.keys(KAT).filter((k) => k.slice(-2) === st.level).map((k) => '<button data-k="' + k + '" class="' + (st.kat === k ? 'on' : '') + '">' + KAT[k] + '</button>').join('') + '</div></div>' : '') + '</div>' +
          (rows.length >= 3 && (kp || d.tampilan.mode === 'PENUH' || d.tampilan.mode === 'TOPN') ? '<div class="podium mt">' + pod(top[1], 1) + pod(top[0], 0) + pod(top[2], 2) + '</div>' : '') +
          '<div class="card mt"><div class="card-h"><div><h3>Tabel Peringkat ' + (st.level === 'BO' ? 'Branch Office' : 'Regional Office') + '</h3><p>Rincian bobot: ' + d.komponen.map((k) => esc(k.Nama) + ' (' + k.Bobot + '%)').join(', ') + '</p></div><div class="legend">' + d.komponen.map((k) => '<span><i class="dotc" style="background:' + (WK[k.Kode] || 'var(--navy)') + '"></i>' + esc(k.Nama.split(' ')[0]) + ' ' + k.Bobot + '%</span>').join('') + '</div></div>' +
          tabel([{ l: 'Peringkat', f: (r) => '<b style="font-size:15px">#' + r.peringkat + '</b> ' + (r.gerak ? '<span class="' + (r.gerak > 0 ? 'good' : 'bad') + ' small">' + (r.gerak > 0 ? '▲' : '▼') + Math.abs(r.gerak) + '</span>' : '<span class="muted small">—</span>') }, { l: 'Unit', f: (r) => '<span class="t-main">' + esc(r.nama) + '</span><div class="t-sub">' + esc(r.roNama ? r.roNama + ' · ' + r.ro : r.kode) + '</div>' },
            { l: 'Skor Total', n: 1, f: (r) => '<b style="font-size:16px">' + String(r.total).replace('.', ',') + '</b>' }].concat(rows[0] && rows[0].sk ? [{ l: 'Rincian Komponen', f: (r) => kompBar(r.sk, d.komponen) + '<div class="t-sub">' + d.komponen.map((k) => k.Kode.slice(0, 3) + ' ' + (r.sk[k.Kode] === null ? '–' : r.sk[k.Kode])).join(' · ') + '</div>' }] : [])
            .concat([{ l: 'Status Kelayakan', f: (r) => pill(r.layak ? 'Memenuhi Syarat' : 'Belum: ' + r.alasan, r.layak ? 'good' : 'warn') + (r.catatan ? '<div class="t-sub">' + esc(r.catatan) + '</div>' : '') }, { l: 'Kategori / Hadiah', f: (r) => lblHadiah(r).map((l) => '<div class="small bold t-orange">' + esc(l) + '</div>').join('') || '<span class="muted">—</span>' }]), rowsK, { kosong: 'Belum ada data' }) + '</div>' +
          (kp ? '<div class="card mt pad"><div class="row between" style="align-items:flex-start"><div><div class="small muted">ALUR STATUS PROGRAM</div><div class="flow mt-s">' + flow.map((s, i) => '<span class="s ' + (i < idx ? 'done' : i === idx ? 'cur' : '') + '">' + s + '</span>' + (i < flow.length - 1 ? ic('cr', 'sm') : '')).join('') + '</div></div><div style="text-align:right"><div class="small muted">TOTAL ANGGARAN REWARD</div><div style="font-family:var(--f-h);font-size:26px;font-weight:700">' + rp(p.Anggaran) + '</div><div class="small">Teralokasi: <b class="good">' + rp(d.anggaranTeralokasi) + '</b></div></div></div>' +
            (d.penerima && d.penerima.length ? '<h3 class="mt">Penerima</h3>' + tabel([{ l: 'Kategori', f: (w) => KAT[w.Kategori] + ' #' + w.Peringkat }, { l: 'Unit', f: (w) => esc(A.unitNama(w.Kode_Unit)) + (w.Alasan_Ganti ? '<div class="t-sub">Diganti: ' + esc(w.Alasan_Ganti) + '</div>' : '') }, { l: 'Hadiah', f: (w) => esc(w.Hadiah) + (w.Nominal ? ' · ' + rp(w.Nominal) : '') }, { l: 'Penyerahan', f: (w) => pill(w.Status_Penyerahan, w.Status_Penyerahan === 'Diserahkan' ? 'good' : 'warn') },
              { l: '', f: (w) => '<button class="btn sm" data-ganti="' + esc(w.ID) + '">Ganti</button> <button class="btn sm" data-serah="' + esc(w.ID) + '">' + (w.Status_Penyerahan === 'Diserahkan' ? 'Bukti' : 'Tandai Diserahkan') + '</button>' }], d.penerima, { cards: false }) : '') + '</div>' : '');
        $('#lvl', el).onclick = (e) => { const b = e.target.closest('[data-l]'); if (!b) return; st.level = b.dataset.l; st.kat = ''; muat(); };
        $('#prog', el).onchange = (e) => { st.program = e.target.value; muat(); };
        const kt = $('#kat', el); if (kt) kt.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; st.kat = b.dataset.k; tulis(d); };
        el.onclick = async (e) => {
          const b = e.target.closest('[data-a]'), g = e.target.closest('[data-ganti]'), s = e.target.closest('[data-serah]');
          if (g) { const r = await A.mintaTeks('Ganti penerima', 'Alasan penggantian (tercatat di AUDIT_LOG)', true, 'Ganti', '<div class="fld" style="margin-bottom:12px"><label>Unit pengganti</label><select class="inp" data-ex="unit">' + (A.boot.units || []).filter((u) => u.Level !== 'KP').map((u) => '<option value="' + u.Kode_Unit + '">' + esc(u.Nama_Singkat || u.Nama_Unit) + '</option>').join('') + '</select></div>'); if (!r) return; try { await act('lb.tetapkan', { id: g.dataset.ganti, unitBaru: r.extra.unit, alasan: r.teks }); toast('Penerima diganti.', 'good'); muat(); } catch (er) { toast(er.message, 'bad'); } return; }
          if (s) { const up = await A.konfirmasi('Status penyerahan', 'Tandai hadiah sudah diserahkan? Anda dapat melampirkan bukti PDF setelah ini.', 'Tandai Diserahkan'); if (!up) return; try { await act('lb.penyerahan', { id: s.dataset.serah, status: 'Diserahkan' }); toast('Status penyerahan diperbarui.', 'good'); muat(); } catch (er) { toast(er.message, 'bad'); } return; }
          if (!b) return;
          if (b.dataset.a === 'setelan') return setelanLb(muat);
          if (b.dataset.a === 'lanjut') { const sx = b.dataset.s; if (!(await A.konfirmasi('Ubah status program', 'Lanjutkan program ke status <b>' + sx + '</b>?' + (sx === 'Difinalisasi' ? ' Skor akan dibekukan dan penerima ditetapkan otomatis dari peringkat.' : sx === 'Diumumkan' ? ' Pemenang menerima pop-up dan WhatsApp.' : ''), sx))) return; A.sibuk(b, true); try { await act('lb.statusProgram', { id: p.ID_Program, status: sx }); toast('Program ' + sx + '.', 'good'); muat(); } catch (er) { toast(er.message, 'bad'); A.sibuk(b, false); } }
          if (b.dataset.a === 'xls') { const X = await A.Lib.xlsx(), wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rows.map((r) => Object.assign({ Peringkat: r.peringkat, Unit: r.nama, Kode: r.kode, Skor: r.total, Layak: r.layak ? 'YA' : 'TIDAK', Alasan: r.alasan }, r.sk || {}))), 'Leaderboard ' + st.level); if (d.penerima && d.penerima.length) X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.penerima), 'Penerima'); X.writeFile(wb, 'Leaderboard_' + p.ID_Program + '.xlsx');
            const doc = await A.pdfBaru('Leaderboard ' + p.Nama, st.level + ' · status ' + p.Status, true); doc.autoTable({ startY: doc.yAwal, head: [['#', 'Unit', 'Skor'].concat(d.komponen.map((k) => k.Nama)).concat(['Kelayakan'])], body: rows.map((r) => [r.peringkat, r.nama, r.total].concat(d.komponen.map((k) => (r.sk && r.sk[k.Kode] !== null ? r.sk[k.Kode] : '–'))).concat([r.layak ? 'Memenuhi' : r.alasan])), headStyles: { fillColor: [13, 44, 81], fontSize: 7 }, styles: { fontSize: 7 } }); doc.save('Leaderboard_' + p.ID_Program + '.pdf'); }
        };
      }
      muat();
    }
  };
  async function setelanLb(done) {
    const m = modal({ title: 'Pengaturan Bobot & Program Reward', size: 'wide', body: skel(8), foot: '<button class="btn" data-x>Tutup</button>' });
    let d; try { d = await get('lb.setelan', {}, { fresh: true }); } catch (e) { m.body.innerHTML = kosong('Gagal', esc(e.message)); return; }
    const s = d.setting, sel = (k, opts) => '<select class="inp" data-set="' + k + '">' + opts.map((o) => '<option value="' + o[0] + '"' + (String(s[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    const yt = [['YA', 'Tampil'], ['TIDAK', 'Tidak']], md = [['SEMBUNYI', 'Sembunyikan'], ['SENDIRI', 'Hanya posisi sendiri'], ['TOPN', 'Top N + posisi sendiri'], ['PENUH', 'Peringkat penuh']];
    m.body.innerHTML = '<div class="tabs" id="lt"><button data-t="bobot" class="on">1. Komponen & Bobot</button><button data-t="syarat">2. Batas & Syarat</button><button data-t="program">3–4. Program & Hadiah</button><button data-t="tampil">5. Tampilan RO/BO</button></div><div id="lp" class="mt"></div>';
    const panel = {
      bobot: () => '<div class="grid g2">' + ['BO', 'RO'].map((L) => '<div class="card pad"><div class="row between"><h3>Komponen ' + L + '</h3><b data-tot="' + L + '"></b></div>' + d.komponen.filter((k) => k.Level === L).map((k) => '<div class="row mt-s" style="flex-wrap:nowrap"><label class="chk" style="flex:1"><input type="checkbox" data-akt="' + L + '|' + k.Kode + '"' + (String(k.Aktif).toUpperCase() !== 'TIDAK' ? ' checked' : '') + '> ' + esc(k.Nama) + '</label><input class="inp num" style="width:90px" data-bobot="' + L + '|' + k.Kode + '" value="' + k.Bobot + '"><span>%</span></div><div class="small muted" style="margin-left:26px">' + esc(k.Keterangan) + '</div>').join('') + '</div>').join('') + '</div><div class="row mt" style="justify-content:flex-end"><button class="btn pri" data-sv="bobot">Simpan Bobot</button></div>',
      syarat: () => '<div class="fgrid">' + [['BATAS_CAPAIAN', 'Batas capaian (%) — di atas ini tidak menambah skor'], ['SYARAT_CAPAIAN', 'Syarat capaian seasonal minimal (%)'], ['SYARAT_KEGIATAN_BO', 'BO: minimal kegiatan Completed per bulan'], ['SYARAT_DISIPLIN_BO', 'BO: minimal skor Disiplin'], ['SYARAT_APPROVAL_RO', 'RO: minimal skor Kecepatan Approval'], ['MOST_IMPROVED_MIN', 'Most Improved: skor periode ini minimal']].map((x) => '<div class="fld"><label>' + x[1] + '</label><input class="inp num" data-set="' + x[0] + '" value="' + esc(s[x[0]]) + '"></div>').join('') + '</div><div class="row mt" style="justify-content:flex-end"><button class="btn pri" data-sv="set">Simpan</button></div>',
      tampil: () => '<div class="grid g2">' + ['RO', 'BO'].map((L) => '<div class="card pad"><h3>Tampilan untuk ' + L + '</h3><div class="stack mt-s"><div class="fld"><label>Leaderboard</label>' + sel('TAMPIL_' + L, md) + '</div><div class="fld"><label>Nilai N (Top N)</label><input class="inp num" data-set="N_' + L + '" value="' + esc(s['N_' + L]) + '"></div><div class="fld"><label>Rincian skor per komponen</label>' + sel('RINCIAN_' + L, yt) + '</div><div class="fld"><label>Hadiah</label>' + sel('HADIAH_' + L, yt) + '</div><div class="fld"><label>Slide Leaderboard di Mode TV</label>' + sel('TV_' + L, [['YA', 'Aktif'], ['TIDAK', 'Tidak']]) + '</div></div></div>').join('') + '</div><div class="fld mt"><label>Slide Leaderboard di Mode TV nasional (tautan TV & KP)</label>' + sel('TV_KP', [['YA', 'Aktif'], ['TIDAK', 'Tidak']]) + '</div><div class="row mt" style="justify-content:flex-end"><button class="btn pri" data-sv="set">Simpan Tampilan</button></div>',
      program: () => '<div class="row between"><h3>Program reward</h3><button class="btn pri sm" data-prog="">' + ic('plus', 'sm') + 'Program Baru</button></div>' + tabel([{ l: 'Program', f: (p) => '<b>' + esc(p.Nama) + '</b><div class="t-sub">' + esc(p.Jenis_Periode) + ' · ' + tgl(p.Tgl_Mulai, false) + ' – ' + tgl(p.Tgl_Selesai, false) + '</div>' }, { l: 'Peserta', k: 'Peserta' }, { l: 'Anggaran', n: 1, f: (p) => rp(p.Anggaran) }, { l: 'Status', f: (p) => pill(p.Status, 'navy') }, { l: '', f: (p) => (['Draft', 'Berjalan'].indexOf(p.Status) > -1 ? '<button class="btn sm" data-prog="' + esc(p.ID_Program) + '">Ubah</button>' : '') }], d.program, { kosong: 'Belum ada program', cards: false })
    };
    const tot = () => ['BO', 'RO'].forEach((L) => { let t = 0; $$('[data-bobot^="' + L + '|"]', m.body).forEach((i) => { if ($('[data-akt="' + i.dataset.bobot + '"]', m.body).checked) t += num(i.value); }); const e = $('[data-tot="' + L + '"]', m.body); if (e) { e.textContent = 'Total ' + t + '%'; e.className = t === 100 ? 'good' : 'bad'; } });
    const show = (t) => { $('#lp', m.body).innerHTML = panel[t](); $$('#lt button', m.body).forEach((b) => b.classList.toggle('on', b.dataset.t === t)); tot(); };
    m.body.oninput = tot; m.body.onchange = tot;
    m.body.onclick = async (e) => {
      const t = e.target.closest('#lt [data-t]'); if (t) return show(t.dataset.t);
      const pg = e.target.closest('[data-prog]'); if (pg) return formProgram(d, pg.dataset.prog, () => { m.close(); done(); });
      const sv = e.target.closest('[data-sv]'); if (!sv) return;
      const body = {};
      if (sv.dataset.sv === 'bobot') body.komponen = $$('[data-bobot]', m.body).map((i) => { const [L, K] = i.dataset.bobot.split('|'); return { Level: L, Kode: K, Bobot: num(i.value), Aktif: $('[data-akt="' + i.dataset.bobot + '"]', m.body).checked ? 'YA' : 'TIDAK' }; });
      else { body.setting = {}; $$('[data-set]', m.body).forEach((i) => (body.setting[i.dataset.set] = i.value)); }
      A.sibuk(sv, true); try { await act('lb.simpanSetelan', body); toast('Tersimpan.', 'good'); done(); } catch (er) { toast(er.message, 'bad'); } finally { A.sibuk(sv, false); }
    };
    show('bobot');
  }
  function formProgram(d, id, done) {
    const p = d.program.filter((x) => x.ID_Program === id)[0] || {}, hd = d.hadiah.filter((h) => h.ID_Program === id);
    const m = modal({ title: id ? 'Ubah Program Reward' : 'Program Reward Baru', size: 'wide', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan Program</button>' });
    const f = buatForm([{ k: 'Nama', label: 'Nama program', req: 1, full: 1, ph: 'Subrogasi Award Triwulan I 2027' }, { k: 'Jenis_Periode', label: 'Jenis periode', type: 'select', req: 1, opts: [['Bulanan', 'Bulanan'], ['Triwulanan', 'Triwulanan'], ['Semester', 'Semester'], ['Tahunan', 'Tahunan']] }, { k: 'Peserta', label: 'Peserta', type: 'select', req: 1, opts: [['BO', 'BO'], ['RO', 'RO'], ['Keduanya', 'BO dan RO']] },
      { k: 'Tgl_Mulai', label: 'Tanggal mulai', type: 'date', req: 1 }, { k: 'Tgl_Selesai', label: 'Tanggal selesai', type: 'date', req: 1 }, { k: 'Anggaran', label: 'Total anggaran reward (Rp)', type: 'money', req: 1 }, { k: 'Boleh_Multi', label: 'Satu unit boleh menang > 1 kategori', type: 'select', opts: [['YA', 'Ya'], ['TIDAK', 'Tidak']] }],
    Object.assign({ Jenis_Periode: 'Triwulanan', Peserta: 'Keduanya', Boleh_Multi: 'YA' }, p));
    m.body.appendChild(f.el);
    const aktif = JSON.parse(p.Kategori_Aktif || '["JUARA_UMUM_BO","JUARA_UMUM_RO","MOST_IMPROVED_BO","PIPELINE_CHAMPION_BO"]');
    const def = { JUARA_UMUM_BO: 3, JUARA_UMUM_RO: 1, MOST_IMPROVED_BO: 1, PIPELINE_CHAMPION_BO: 1 };
    m.body.insertAdjacentHTML('beforeend', '<h3 class="mt">Kategori & besaran hadiah</h3><p class="small muted">Total nominal tidak boleh melebihi anggaran program.</p><div class="stack" id="hd">' + Object.keys(KAT).map((k) => '<div class="card pad"><label class="chk"><input type="checkbox" data-kat="' + k + '"' + (aktif.indexOf(k) > -1 ? ' checked' : '') + '> <b>' + KAT[k] + '</b></label>' +
      Array.from({ length: Math.max(def[k], hd.filter((h) => h.Kategori === k).length) }, (_, i) => { const h = hd.filter((x) => x.Kategori === k && +x.Peringkat === i + 1)[0] || {}; return '<div class="row mt-s" data-h="' + k + '|' + (i + 1) + '"><span style="width:70px">Peringkat ' + (i + 1) + '</span><select class="inp" style="width:150px" data-hj>' + ['Uang Tunai', 'Barang', 'Sertifikat/Piagam', 'Lainnya'].map((j) => '<option' + (h.Jenis_Hadiah === j ? ' selected' : '') + '>' + j + '</option>').join('') + '</select><input class="inp num" style="width:160px" placeholder="Nominal" data-hn value="' + (h.Nominal ? A.ribu(h.Nominal) : '') + '"><input class="inp" style="flex:1;min-width:140px" placeholder="Deskripsi" data-hd value="' + esc(h.Deskripsi || '') + '"></div>'; }).join('') + '</div>').join('') + '</div><div class="row mt between"><b id="hdTot"></b><span class="msg bad small" id="hdMsg"></span></div>');
    const hitung = () => { let t = 0; $$('[data-h]', m.body).forEach((r) => { if ($('[data-kat="' + r.dataset.h.split('|')[0] + '"]', m.body).checked) t += num($('[data-hn]', r).value); }); $('#hdTot', m.body).textContent = 'Total hadiah ' + rp(t) + ' dari anggaran ' + rp(f.get('Anggaran')); $('#hdTot', m.body).className = t > num(f.get('Anggaran')) ? 'bad' : 'good'; };
    m.body.addEventListener('input', (e) => { if (e.target.matches('[data-hn]')) { const r = e.target.value.replace(/[^\d]/g, ''); e.target.value = r ? A.ribu(r) : ''; } hitung(); }); hitung();
    $('[data-ok]', m.el).onclick = async (e) => {
      if (!f.validate()) return;
      const kat = $$('[data-kat]', m.body).filter((c) => c.checked).map((c) => c.dataset.kat);
      const hadiah = $$('[data-h]', m.body).filter((r) => kat.indexOf(r.dataset.h.split('|')[0]) > -1 && (num($('[data-hn]', r).value) || $('[data-hd]', r).value)).map((r) => ({ Kategori: r.dataset.h.split('|')[0], Peringkat: +r.dataset.h.split('|')[1], Jenis_Hadiah: $('[data-hj]', r).value, Nominal: num($('[data-hn]', r).value), Deskripsi: $('[data-hd]', r).value }));
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try { await act('lb.simpanProgram', { program: Object.assign(f.values(), { ID_Program: id, Kategori_Aktif: kat }), hadiah }); toast('Program tersimpan.', 'good'); m.close(); done(); } catch (er) { if (er.fields && er.fields.hadiah) $('#hdMsg', m.body).textContent = er.fields.hadiah; errForm(f, er); A.sibuk(e.tombol, false); }
    };
  }

  // =========================================================== IMPOR DATA (KP)
  const JENIS = [['REAL_GAB', 'Realisasi (format Fact_Realisasi)', 'Pembanding YoY & dasar prognosa; juga realisasi resmi bulanan Divisi Akuntansi'], ['REAL_KUR_BANK', 'Realisasi KUR per bank (format Fact_KUR_Bank)', 'YoY per bank & komposisi KUR; juga realisasi resmi KUR per bank'], ['TARGET', 'Target RKAP (format Fact_Target)', 'Target per unit × produk × bulan'], ['TARGET_KUR_BANK', 'Target KUR per bank', 'Template_Upload_Target_KUR_per_Bank (format lebar Jan–Des) atau format panjang']];
  const BLN_KOL = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, agustus: 8, aug: 8, sep: 9, september: 9, okt: 10, oktober: 10, oct: 10, nov: 11, november: 11, des: 12, desember: 12, dec: 12 };
  const normH = (h) => String(h || '').trim().toLowerCase().replace(/[\s.]+/g, '_');
  /** Baca baris sheet → [unit, produk, tahun, bulan, nilai, nomorBaris] (format panjang atau lebar). */
  function bacaBaris(X, wb, jenis, tahunDef) {
    const pref = { REAL_GAB: 'fact_realisasi', REAL_KUR_BANK: 'fact_kur_bank', TARGET: 'fact_target', TARGET_KUR_BANK: 'target' }[jenis];
    const nm = wb.SheetNames.filter((n) => normH(n).indexOf(pref) > -1)[0] || wb.SheetNames[0];
    const aoa = X.utils.sheet_to_json(wb.Sheets[nm], { header: 1, raw: true, defval: '' });
    let hi = aoa.findIndex((r) => r.some((c) => /^(bo_code|kode_unit|kode_bo|unit|kode_cabang)$/.test(normH(c))));
    if (hi < 0) throw new Error('Kolom kode unit (BO_Code / Kode_Unit) tidak ditemukan di sheet "' + nm + '".');
    const H = aoa[hi].map(normH), ix = (re) => H.findIndex((h) => re.test(h));
    const iU = ix(/^(bo_code|kode_unit|kode_bo|unit|kode_cabang)$/), iP = ix(/^(produk_code|kode_produk|produk|bank|product_code)$/), iT = ix(/^tahun$/), iB = ix(/^bulan$/), iTB = ix(/^tahunbulan$/), iV = ix(/(realisasi_rupiah|target_rupiah|nilai|realisasi|target|rupiah)$/);
    const kolBulan = H.map((h, i) => [BLN_KOL[h.replace(/_\d{4}$/, '')] || (/^(bulan_)?(\d{1,2})$/.test(h) && +h.match(/(\d{1,2})$/)[1] <= 12 ? +h.match(/(\d{1,2})$/)[1] : 0), i]).filter((x) => x[0] && x[1] !== iB);
    const out = [];
    const bankMap = { bri: 'KUR_BRI', bni: 'KUR_BNI', mandiri: 'KUR_MANDIRI', bpd: 'KUR_BPD', swasta: 'KUR_SWASTA', btn: 'KUR_BTN' };
    for (let r = hi + 1; r < aoa.length; r++) {
      const row = aoa[r]; if (!row.join('')) continue;
      const unit = String(row[iU] || '').trim(); if (!unit || /^total/i.test(unit)) continue;
      let prod = iP > -1 ? String(row[iP]).trim() : ''; const pl = prod.toLowerCase().replace(/^kur[\s_-]*(bank\s*)?/, '');
      if (/BANK/.test(jenis) && bankMap[pl]) prod = bankMap[pl];
      if (kolBulan.length >= 6 && iV < 0) { const th = iT > -1 ? +row[iT] || tahunDef : tahunDef; kolBulan.forEach((k) => { if (row[k[1]] !== '' && row[k[1]] !== null) out.push([unit, prod, th, k[0], row[k[1]], r + 1]); }); }
      else { let th = iT > -1 ? +row[iT] : 0, bl = iB > -1 ? +row[iB] : 0; if ((!th || !bl) && iTB > -1) { const s = String(row[iTB]).replace(/\D/g, ''); th = th || +s.slice(0, 4); bl = bl || +s.slice(4, 6); } out.push([unit, prod, th || tahunDef, bl, row[iV], r + 1]); }
    }
    return { sheet: nm, rows: out };
  }
  A.pages.impor = {
    judul: 'Impor Data',
    async render(el) {
      const st = { jenis: 'REAL_GAB', tahun: A.boot.tahunOperasional || new Date().getFullYear() };
      el.innerHTML = '<div class="page-h"><div><h2>Impor Data</h2><p>Unggah .xlsx: dibaca di browser, dikirim bertahap per 2.000 baris, divalidasi server, lalu pratinjau. Data jenis + periode yang sama diganti seluruhnya — aman diulang tanpa data ganda.</p></div><div class="acts"><button class="btn" data-a="tpl">' + ic('down', 'sm') + 'Template Target KUR per Bank</button></div></div>' +
        '<div class="card tb-card"><div class="tb-kepala"><div><h3>Status data kinerja per bulan &amp; tutup buku</h3><p class="small muted">Bulan bertanda <b>Data resmi</b> sudah memakai laporan Divisi Akuntansi: input harian BO bulan itu tidak lagi dihitung di kinerja. Pilih bulan untuk membandingkan input BO dengan data resmi, lalu tutup buku agar input BO bulan itu terkunci.</p></div>' +
        '<select class="inp" id="tbTh" aria-label="Tahun">' + [0, -1, 1].map((x) => { const y = (A.boot.tahunOperasional || new Date().getFullYear()) + x; return y; }).sort().map((y) => '<option' + (y === new Date().getFullYear() ? ' selected' : '') + '>' + y + '</option>').join('') + '</select></div><div class="tb-grid" id="tbGrid">' + skel(2) + '</div></div>' +
        '<div class="grid g4 kpis" id="jen">' + JENIS.map((j) => '<div class="card kpi" data-j="' + j[0] + '" style="min-height:140px"><div class="top"><span class="ic bg-navy">' + ic(/TARGET/.test(j[0]) ? 'target' : 'db') + '</span></div><b>' + esc(j[1]) + '</b><div class="lab small">' + esc(j[2]) + '</div></div>').join('') + '</div>' +
        '<div class="card mt pad"><div class="row" style="align-items:flex-end"><div class="fld"><label>Tahun default (bila file tidak berkolom Tahun)</label><input class="inp num" id="th" value="' + st.tahun + '" style="width:120px"></div><label class="drop" style="flex:1">' + ic('up') + '<span id="fnm">Pilih berkas .xlsx</span><input type="file" id="fin" accept=".xlsx,.xls" hidden></label></div><div class="small muted mt-s">Kode lama Kolom produk boleh berisi kode (LC_SKBDN) atau nama (NON KUR - LC/SKBDN); SC_CB dibaca sebagai SB_CB. Baris bermasalah ditampilkan dan tidak disimpan.</div><div id="prog" class="mt"></div></div><div id="hasil" class="mt"></div>';
      const pilih = () => $$('[data-j]', el).forEach((c) => (c.style.borderColor = c.dataset.j === st.jenis ? 'var(--orange)' : ''));
      pilih();
      const muatTB = () => A.swr('tutupbuku.status', { tahun: +$('#tbTh', el).value }, (d) => { if ($('#tbGrid', el)) gambarTB(d); }).catch((er) => { const g = $('#tbGrid', el); if (g) g.innerHTML = kosong('Status bulan tidak dapat dimuat', esc(er.message)); });
      const gambarTB = (d) => {
        $('#tbGrid', el).innerHTML = d.bulan.map((b) => {
          const k = b.tutup ? 'tutup' : b.resmi ? 'resmi' : b.depan ? 'depan' : b.totalHarian ? 'sementara' : 'kosong';
          const lab = { tutup: ic('lock', 'sm') + 'Tutup buku', resmi: ic('check', 'sm') + 'Data resmi', sementara: ic('clock', 'sm') + (b.berjalan ? 'Bulan berjalan' : 'Sementara (input BO)'), depan: 'Belum dimulai', kosong: 'Belum ada data' }[k];
          return '<button type="button" class="tb-bln ' + k + '" data-p="' + b.periode + '"' + (b.depan ? ' disabled' : '') + '><span class="tb-nm">' + A.BULAN[b.bulan - 1] + '</span><span class="tb-st">' + lab + '</span>' +
            '<span class="tb-v">' + (b.resmi ? 'Resmi <b>' + A.rpPendek(b.totalResmi) + '</b>' : '') + (b.totalHarian ? '<span>Input BO ' + A.rpPendek(b.totalHarian) + '</span>' : '') + '</span></button>';
        }).join('');
      };
      $('#tbTh', el).onchange = muatTB;
      $('#tbGrid', el).onclick = (e) => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) bukaBulan(b.dataset.p); };
      const bukaBulan = async (p) => {
        const m = A.modal({ title: A.ymLabel(p), size: 'wide', body: skel(5), foot: false });
        let d, s; try { [d, s] = await Promise.all([A.get('tutupbuku.banding', { periode: p }, { fresh: true, solo: true }), A.get('tutupbuku.status', { tahun: +p.slice(0, 4) }, { fresh: true })]); } catch (er) { m.body.innerHTML = kosong('Tidak dapat dibuka', esc(er.message)); return; }
        const b = s.bulan[+p.slice(5, 7) - 1], sel = d.total.resmi - d.total.harian, nama = A.ymLabel(p), tb = d.tutupBuku;
        const tahap = (ok, judul, ket) => '<li class="' + (ok ? 'ok' : '') + '"><span>' + ic(ok ? 'check' : 'clock', 'sm') + '</span><div><b>' + judul + '</b><div class="small muted">' + ket + '</div></div></li>';
        m.body.innerHTML = '<ol class="tb-alur">' +
          tahap(b.totalHarian > 0, 'Input harian BO (sementara)', b.totalHarian ? A.rp(b.totalHarian) + ' dari BO selama ' + nama : 'Tidak ada input harian') +
          tahap(b.resmi, 'Laporan resmi Divisi Akuntansi diimpor', b.resmi ? A.rp(b.totalResmi) + (b.diimporPada ? ' · diimpor ' + esc(A.waktu(b.diimporPada)) : '') + ' · kinerja ' + nama + ' memakai angka ini' : 'Belum diimpor: unggah berkas jenis <b>Realisasi</b> di bawah') +
          tahap(b.tutup, 'Tutup buku', b.tutup ? 'Ditutup ' + esc(A.waktu(b.ditutupPada)) + ' oleh ' + esc(b.ditutupOleh) + ' · input & koreksi harian BO terkunci' : b.bisaTutup ? 'Siap ditutup' : b.berjalan ? 'Bulan berjalan belum dapat ditutup' : 'Menunggu data resmi') + '</ol>' +
          (d.rows.length ? '<div class="grid g3 kpis mt"><div class="card metric"><span class="lab">Input harian BO</span><div class="big">' + A.rpPendek(d.total.harian) + '</div></div><div class="card metric"><span class="lab">Data resmi</span><div class="big">' + A.rpPendek(d.total.resmi) + '</div></div>' +
            '<div class="card metric"><span class="lab">Selisih (resmi − input)</span><div class="big ' + (sel ? (sel > 0 ? 'good' : 'bad') : '') + '">' + (sel > 0 ? '+' : '') + A.rpPendek(sel) + '</div><div class="sub">Akurasi input ' + (d.total.resmi ? A.pct(d.total.harian / d.total.resmi) : '–') + '</div></div></div>' +
            '<div class="row between mt"><h3 style="margin:0">Perbandingan per unit</h3><button class="btn sm" data-tb="xls">' + ic('down', 'sm') + 'Unduh Excel</button></div>' +
            A.tabel([{ l: 'Unit', f: (r) => '<div><span class="t-main">' + esc(r.nama) + '</span><div class="t-sub">' + esc(r.ro || r.level) + '</div></div>' }, { l: 'Input harian BO', n: 1, f: (r) => A.rp(r.harian) }, { l: 'Data resmi', n: 1, f: (r) => (b.resmi ? A.rp(r.resmi) : '–') },
              { l: 'Selisih', n: 1, f: (r) => (b.resmi ? '<b class="' + (r.selisih > 0 ? 'good' : r.selisih < 0 ? 'bad' : '') + '">' + (r.selisih > 0 ? '+' : '') + A.rp(r.selisih) + '</b>' : '–') }, { l: 'Akurasi', n: 1, f: (r) => (r.akurasi === null ? '–' : String(r.akurasi).replace('.', ',') + '%') }], d.rows, { maxH: 380 })
            : kosong('Belum ada data bulan ini', 'Tidak ada input harian maupun data resmi untuk ' + nama + '.')) +
          '<div class="tb-aksi mt">' + (b.tutup ? '<p class="small muted" style="margin:0">Data input BO tidak dihapus: tetap menjadi riwayat dan dasar nilai ketepatan input H+1 di Leaderboard, tetapi tidak dihitung di angka kinerja.</p><button class="btn" data-tb="buka">' + ic('undo', 'sm') + 'Buka kembali</button>'
            : b.bisaTutup ? '<p class="small muted" style="margin:0">Setelah tutup buku, BO tidak dapat lagi menambah atau mengoreksi input harian ' + nama + '. Data resmi tetap dapat diimpor ulang bila Divisi Akuntansi merevisi laporan.</p><button class="btn pri" data-tb="tutup">' + ic('lock', 'sm') + 'Tutup buku ' + nama + '</button>'
              : '<p class="small muted" style="margin:0">' + (b.resmi ? '' : 'Tutup buku tersedia setelah laporan resmi ' + nama + ' diimpor. ') + 'Selama belum ditutup, kinerja ' + nama + ' memakai ' + (b.resmi ? 'data resmi' : 'input harian BO (sementara)') + '.</p>') + '</div>';
        m.body.addEventListener('click', async (e) => {
          const x = e.target.closest('[data-tb]'); if (!x) return;
          if (x.dataset.tb === 'xls') { const X = await A.Lib.xlsx(), wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.json_to_sheet(d.rows.map((r) => ({ Unit: r.nama, Kode: r.unit, RO: r.ro, 'Input Harian BO': r.harian, 'Data Resmi': r.resmi, Selisih: r.selisih, 'Akurasi (%)': r.akurasi }))), 'Perbandingan'); X.writeFile(wb, 'Perbandingan_Input_vs_Resmi_' + p + '.xlsx'); return; }
          if (x.dataset.tb === 'tutup') {
            if (!(await A.konfirmasi('Tutup buku ' + nama + '?', 'Kinerja ' + nama + ' memakai data resmi ' + A.rp(d.total.resmi) + '. Input dan koreksi harian BO bulan ini akan <b>dikunci</b> (data lama tetap tersimpan, tidak dihapus).', 'Tutup buku'))) return;
            A.sibuk(x, true);
            try { await A.act('tutupbuku.tutup', { periode: p }); toast(nama + ' ditutup.', 'good'); m.close(); muatTB(); } catch (er) { toast(er.message, 'bad', 6000); A.sibuk(x, false); }
          }
          if (x.dataset.tb === 'buka') {
            const alasan = await A.mintaTeks('Buka kembali ' + nama, 'Alasan membuka kembali (BO dapat lagi mengoreksi input harian bulan ini)', true); if (!alasan) return;
            A.sibuk(x, true);
            try { await A.act('tutupbuku.buka', { periode: p, alasan }); toast(nama + ' dibuka kembali.', 'good'); m.close(); muatTB(); } catch (er) { toast(er.message, 'bad', 6000); A.sibuk(x, false); }
          }
        });
      };
      muatTB();
      el.onclick = async (e) => {
        const j = e.target.closest('[data-j]'); if (j) { st.jenis = j.dataset.j; pilih(); return; }
        if (e.target.closest('[data-a="tpl"]')) { const X = await A.Lib.xlsx(), bos = (A.boot.units || []).filter((u) => u.Level === 'BO'), banks = (A.boot.produk || []).filter((p) => /^KUR_/.test(p.Produk_Code)); const aoa = [['BO_Code', 'Nama_BO', 'Produk_Code', 'Tahun'].concat(A.BLN)]; bos.forEach((u) => banks.forEach((b) => aoa.push([u.Kode_Unit, u.Nama_Singkat || u.Nama_Unit, b.Produk_Code, +$('#th', el).value].concat(Array(12).fill(''))))); const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(aoa), 'Target_KUR_per_Bank'); X.writeFile(wb, 'Template_Upload_Target_KUR_per_Bank_' + $('#th', el).value + '.xlsx'); }
      };
      $('#fin', el).onchange = async (e) => {
        const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        $('#fnm', el).textContent = file.name; const pr = $('#prog', el), hs = $('#hasil', el); hs.innerHTML = '';
        try {
          pr.innerHTML = '<div class="small">Membaca berkas…</div>';
          const X = await A.Lib.xlsx(), wb = X.read(await file.arrayBuffer(), { type: 'array' });
          const r = bacaBaris(X, wb, st.jenis, +$('#th', el).value || st.tahun);
          if (!r.rows.length) throw new Error('Tidak ada baris data di sheet "' + r.sheet + '".');
          const job = 'imp' + Date.now().toString(36), parts = [];
          for (let i = 0; i < r.rows.length; i += 2000) parts.push(r.rows.slice(i, i + 2000));
          for (let i = 0; i < parts.length; i++) { pr.innerHTML = '<div class="small">Mengirim potongan ' + (i + 1) + ' dari ' + parts.length + ' (' + r.rows.length + ' baris dari sheet "' + esc(r.sheet) + '")…</div>' + A.Chart.hbar((i + 1) / parts.length, 'var(--orange)'); await A.kirim('impor.potong', { job, jenis: st.jenis, bagian: i, rows: parts[i] }); }
          pr.innerHTML = '<div class="small">Validasi server…</div>';
          const pv = await A.kirim('impor.pratinjau', { job, jenis: st.jenis, bagian: parts.length });
          pr.innerHTML = '';
          hs.innerHTML = '<div class="card"><div class="card-h"><div><h3>Pratinjau: ' + esc(pv.label) + '</h3><p>' + pv.barisSumber + ' baris sumber · ' + pv.barisValid + ' valid · diringkas menjadi ' + pv.barisRingkas + ' baris bulanan unit-produk</p></div>' + (pv.bermasalah ? pill(pv.bermasalah + ' baris bermasalah', 'bad') : pill('Semua baris valid', 'good')) + '</div><div class="card-b grid g2"><div>' +
            tabel([{ l: 'Periode', k: 'periode' }, { l: 'Total (M)', n: 1, f: (x) => Mn(x.total, 2) }, { l: 'Total (Rp)', n: 1, f: (x) => A.ribu(x.total) }], pv.perBulan, { cards: false, maxH: 360 }) + (Object.keys(pv.konversi).length ? '<p class="small">Konversi kode: ' + Object.keys(pv.konversi).map((k) => esc(k) + ' (' + pv.konversi[k] + ')').join(', ') + '</p>' : '') + '</div><div>' +
            (pv.masalah.length ? tabel([{ l: 'Baris', k: 'baris' }, { l: 'Isi', k: 'isi' }, { l: 'Masalah', f: (x) => '<span class="bad">' + esc(x.alasan) + '</span>' }], pv.masalah, { cards: false, maxH: 360 }) : kosong('Tidak ada baris bermasalah')) + '</div></div>' +
            '<div class="savebar" style="position:static"><span class="small muted" style="margin-right:auto">Menyimpan akan mengganti data jenis ini untuk periode yang sama.</span><button class="btn pri" id="simpanImp"' + (pv.siapSimpan ? '' : ' disabled') + '>' + ic('check', 'sm') + 'Simpan ' + pv.barisRingkas + ' baris</button></div></div>';
          $('#simpanImp', el).onclick = async (ev) => { A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true); try { const s = await A.act('impor.simpan', { job }); toast(s.disimpan + ' baris tersimpan' + (s.diganti ? ', ' + s.diganti + ' baris lama diganti' : '') + '.', 'good', 5000); muatTB(); hs.innerHTML = '<div class="card pad">' + kosong('Impor selesai', s.disimpan + ' baris tersimpan. Dashboard & Mode TV memakai data baru.') + '</div>'; } catch (er) { toast(er.message, 'bad'); A.sibuk(ev.tombol, false); } };
        } catch (er) { pr.innerHTML = '<div class="bad">' + esc(er.message) + '</div>'; }
      };
    }
  };

  // ----- Sandi sementara: tampil sekali + unduh Excel (dipakai Kelola User & Data Uji). Berkas Excel dibuat di browser dari respons reset (sandi tidak pernah disimpan di Sheets/Drive).
  async function xlsSandi(list, l) {
      l = l || []; const X = await A.Lib.xlsx(), n = new Date(), p2 = (v) => ('0' + v).slice(-2);
      const isi = list.map((x) => Object.assign({}, l.filter((u) => u.username === x.username)[0] || {}, x))
        .sort((a, b) => ((a.ro || '') + (a.unit || '') + a.username).localeCompare((b.ro || '') + (b.unit || '') + b.username));
      const situs = location.origin + location.pathname.replace(/index\.html$/, '');
      const aoa = [['Daftar Akun & Kata Sandi Sementara — SiBroMo 3.0'],
        ['Dibuat ' + tgl(today()) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes()) + ' WIB oleh ' + (A.boot.me.nama || '') + '. RAHASIA: bagikan ke masing-masing pengguna secara pribadi, lalu hapus berkas ini.'],
        ['Alamat aplikasi: ' + situs + ' — pengguna wajib mengganti kata sandi saat masuk pertama.'], [],
        ['No', 'Username', 'Kata Sandi Sementara', 'Nama', 'Peran', 'Kode Unit', 'Nama Unit', 'Kode RO', 'No. WhatsApp', 'Pengiriman']];
      isi.forEach((x, i) => aoa.push([i + 1, x.username, x.sandiSementara, x.nama || '', x.role || '', x.unit || '', x.unitNama || '', x.ro || '',
        x.noWa || (typeof x.wa === 'string' ? x.wa : ''), x.wa === true ? 'WA diantrekan' : 'Manual']));
      const ws = X.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [5, 20, 22, 30, 7, 11, 34, 9, 16, 15].map((w) => ({ wch: w }));
      ws['!autofilter'] = { ref: 'A5:J' + aoa.length };
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Sandi Sementara');
      X.writeFile(wb, 'Sandi_Sementara_SiBroMo_' + n.getFullYear() + p2(n.getMonth() + 1) + p2(n.getDate()) + '_' + p2(n.getHours()) + p2(n.getMinutes()) + '.xlsx');
      toast('Berkas Excel diunduh (' + isi.length + ' akun).', 'good');
  }
  function tampilSandiM(list, unduhLangsung, l, onClose) {
      const m = modal({ title: 'Kata sandi sementara', size: 'wide', onClose,
        body: '<p class="warn small" style="margin-top:0">Hanya tampil sekali. Unduh Excel sekarang bila ingin membagikannya lewat berkas; setelah jendela ini ditutup, sandi tidak bisa ditampilkan lagi. Pengguna wajib menggantinya saat masuk.</p>' +
          tabel([{ l: 'Pengguna', f: (x) => esc(x.nama || x.username) + '<div class="t-sub">' + esc(x.username) + '</div>' }, { l: 'Unit', f: (x) => esc(x.unitNama || x.unit || '') },
            { l: 'Sandi sementara', f: (x) => '<code style="font-size:15px">' + esc(x.sandiSementara) + '</code>' }, { l: 'WA', f: (x) => (x.wa === true ? pill('diantrekan', 'good') : pill('manual', 'warn')) }], list, { cards: false, maxH: 420 }),
        foot: '<button class="btn" data-x>Tutup</button><button class="btn pri" data-xls>' + ic('down', 'sm') + 'Unduh Excel</button>' });
      $('[data-xls]', m.el).onclick = () => xlsSandi(list, l).catch((er) => toast('Gagal membuat Excel: ' + er.message, 'bad'));
      if (unduhLangsung) xlsSandi(list, l).catch((er) => toast('Unduh otomatis gagal, tekan Unduh Excel: ' + er.message, 'warn'));
      return m;
  }

  // =========================================================== PENGATURAN (KP)
  A.pages.pengaturan = {
    judul: 'Pengaturan',
    async render(el, args, aktif) {
      el.innerHTML = '<div class="page-h"><div><h1>Pengaturan</h1><p>Impor data & tutup buku, mata anggaran & pagu, probabilitas, bobot produktivitas, ambang GPS, jam reminder, Mode TV, analisa Beranda, koneksi WhatsApp, hari libur, Penyedia AI</p></div><div class="acts"><a class="btn" href="#/admin">' + ic('users', 'sm') + 'Kelola User & Master</a></div></div><div class="card"><div class="tabs" id="tb"><button data-t="umum" class="on">Umum</button><button data-t="impor">Impor Data</button><button data-t="anggaran">Anggaran</button><button data-t="wa">Koneksi WhatsApp</button><button data-t="libur">Hari Libur</button><button data-t="tv">Mode TV</button><button data-t="sistem">Sistem</button><button data-t="uji">Data Uji</button><button data-t="ai">Penyedia AI</button></div><div class="card-b" id="isi">' + skel(6) + '</div></div><div id="isiImpor" class="mt" hidden></div>';
      let C0 = null;
      const tab = async (t) => {
        $$('#tb button', el).forEach((b) => b.classList.toggle('on', b.dataset.t === t));
        const box = $('#isi', el), luar = $('#isiImpor', el); box.hidden = t === 'impor'; luar.hidden = t !== 'impor'; luar.innerHTML = ''; box.innerHTML = t === 'impor' ? '' : skel(5); box.onclick = box.onchange = null;
        if (t === 'impor') { const w = document.createElement('div'); luar.appendChild(w); return A.pages.impor.render(w); }   // kartu impor tampil di bawah deretan tab
        if (t === 'anggaran') return A.aturAnggaran(box, args[0] === 'anggaran' ? args[1] : '');
        try { if (!C0) C0 = await get('config.get', {}, { ttl: 30 }); } catch (e) { box.innerHTML = kosong('Gagal', esc(e.message)); return; }
        const v = {}; C0.config.forEach((c) => (v[c.kunci] = c.nilai));
        if (t === 'umum') {
          const f = buatForm([{ section: 'Probabilitas pipeline (0–1)' }, { k: 'PROB_P1', label: 'P1', type: 'number', step: '0.01', req: 1 }, { k: 'PROB_P2', label: 'P2', type: 'number', step: '0.01', req: 1 }, { k: 'PROB_P3', label: 'P3', type: 'number', step: '0.01', req: 1 },
            { section: 'Bobot skor produktivitas PIC (total 100%)' }, { k: 'BOBOT_KEPATUHAN', label: 'Kepatuhan rencana (%)', type: 'number', req: 1 }, { k: 'BOBOT_CAKUPAN', label: 'Cakupan target (%)', type: 'number', req: 1 }, { k: 'BOBOT_PIPELINE', label: 'Rasio realisasi pipeline (%)', type: 'number', req: 1 }, { k: 'BOBOT_CAPAIAN', label: 'Capaian recoveries vs target unit (%)', type: 'number', req: 1 },
            { section: 'Lapangan & pengingat' }, { k: 'AMBANG_GPS_M', label: 'Ambang jarak GPS (meter)', type: 'number', req: 1 }, { k: 'TOLERANSI_FOTO_HARI', label: 'Toleransi tanggal foto (hari)', type: 'number', req: 1 }, { k: 'JAM_REMINDER_H1', label: 'Jam reminder H-1 (WIB)', type: 'time', req: 1 }, { k: 'JAM_REMINDER_H', label: 'Jam reminder Hari H (WIB)', type: 'time', req: 1 }, { k: 'JAM_PIPELINE', label: 'Jam notifikasi pipeline jatuh tempo', type: 'time', req: 1 }, { k: 'BATAS_EDIT_HARIAN', label: 'Batas ubah input harian (hari)', type: 'number', req: 1 },
            { section: 'Mode TV & approval' }, { k: 'DURASI_SLIDE_DETIK', label: 'Durasi slide TV (detik)', type: 'number', req: 1 }, { k: 'REFRESH_TV_MENIT', label: 'Pembaruan data TV (menit)', type: 'number', req: 1 }, { k: 'APPROVAL_PENGGANTI', label: 'Approval pengganti KP (> 2 hari kerja)', type: 'select', req: 1, opts: [['TIDAK', 'Nonaktif'], ['YA', 'Aktif']] },
            { section: 'Kecepatan server' }, { k: 'HANGATKAN_SERVER', label: 'Pemicu berkala server', type: 'select', req: 1, opts: [['Aktif', 'Tiap 1 menit — disarankan'], ['Nonaktif', 'Tiap 15 menit — hemat kuota']], help: 'Mengirim sisa antrean WhatsApp dan menyiapkan ulang cache server setelah data berubah, agar halaman yang dibuka berikutnya tetap cepat. Memakai ±10–15 menit waktu pemicu per hari dari kuota Google.' },
            { section: 'Analisa Beranda BO/RO' }, { k: 'ANALISA_BATAS_AMAN', label: 'Batas sejalan / aman (%)', type: 'number', req: 1, help: 'Capaian recoveries terhadap target seasonal s.d. hari ini yang dianggap sejalan. Bawaan 100%.' }, { k: 'ANALISA_BATAS_WASPADA', label: 'Batas waspada (%)', type: 'number', req: 1, help: 'Di antara batas ini dan batas aman = waspada; di bawahnya = perlu perhatian. Bawaan 90%.' },
            { k: 'ANALISA_AI', label: 'Analisa AI di Beranda', type: 'select', req: 1, opts: [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], help: 'Tombol Analisa AI di Beranda BO/RO. Butuh minimal satu Penyedia AI berkunci (tab Penyedia AI). Hanya angka ringkasan yang dikirim, tanpa nama debitur.' }, { k: 'ANALISA_AI_UTAMAKAN', label: 'Penyedia untuk Analisa AI', type: 'select', req: 1, opts: [['Claude', 'Utamakan Anthropic Claude'], ['Urutan', 'Ikuti urutan Penyedia AI']] }], Object.assign({ HANGATKAN_SERVER: 'Aktif', ANALISA_BATAS_AMAN: '100', ANALISA_BATAS_WASPADA: '90', ANALISA_AI: 'Aktif', ANALISA_AI_UTAMAKAN: 'Claude' }, v));
          box.innerHTML = ''; box.appendChild(f.el); box.insertAdjacentHTML('beforeend', '<div class="row mt" style="justify-content:flex-end"><button class="btn pri" id="sv">Simpan Pengaturan</button></div>');
          $('#sv', box).onclick = async (e) => { if (!f.validate()) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const vals = f.values(); await act('config.simpan', { nilai: vals }); C0 = null; Object.assign(A.boot.cfg, vals); toast('Pengaturan tersimpan.', 'good'); } catch (er) { errForm(f, er); } finally { A.sibuk(e.tombol, false); } };
        }
        if (t === 'wa') {
          box.innerHTML = '<div class="grid g2"><div><h3>Token & nomor pengirim Fonnte</h3><p class="small muted">Token disimpan langsung ke Script Properties dan tidak ditampilkan lagi. Selama token kosong, reminder berjalan lewat pop-up dan WhatsApp ditunda.</p><div class="stack mt"><div class="fld"><label>Token Fonnte</label><input class="inp" type="password" id="tok" autocomplete="off" placeholder="' + esc(C0.fonnte.ada ? C0.fonnte.samar + ' (tersimpan)' : 'Belum diisi') + '"></div><div class="fld"><label>Nomor pengirim (informasi)</label><input class="inp" id="nps" value="' + esc(v.NOMOR_PENGIRIM_WA || '') + '" placeholder="08xxxxxxxxxx"></div><div class="row"><button class="btn pri" id="svTok">Simpan</button>' + (C0.fonnte.ada ? '<button class="btn danger" id="delTok">Hapus token</button>' : '') + '</div></div></div>' +
            '<div><h3>Kirim pesan uji</h3><p class="small muted">Pastikan koneksi berjalan sebelum go-live.</p><div class="row mt"><input class="inp" id="noUji" placeholder="Nomor tujuan uji (08…)" style="flex:1"><button class="btn" id="uji">' + ic('send', 'sm') + 'Kirim Pesan Uji</button></div><div class="box mt"><b>Status:</b> ' + (C0.fonnte.ada ? pill('Token terisi', 'good') : pill('Belum diisi — WhatsApp ditunda', 'warn')) + '</div></div></div>';
          $('#svTok', box).onclick = async (e) => { A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const tk = $('#tok', box).value.trim(); if (tk) await act('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: tk }); await act('config.simpan', { nilai: { NOMOR_PENGIRIM_WA: $('#nps', box).value.trim() } }); $('#tok', box).value = ''; C0 = null; toast('Tersimpan di Script Properties.', 'good'); tab('wa'); } catch (er) { toast(er.message, 'bad'); A.sibuk(e.tombol, false); } };
          const del = $('#delTok', box); if (del) del.onclick = async () => { if (!(await A.konfirmasi('Hapus token', 'WhatsApp akan ditunda hingga token diisi lagi.', 'Hapus', true))) return; await act('rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: '__HAPUS__' }); C0 = null; tab('wa'); };
          $('#uji', box).onclick = async (e) => { A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await A.kirim('wa.uji', { nomor: $('#noUji', box).value }); toast('Pesan uji terkirim.', 'good'); } catch (er) { toast(er.message, 'bad'); } finally { A.sibuk(e.tombol, false); } };
        }
        if (t === 'libur') {
          const th = { v: A.boot.tahunOperasional || new Date().getFullYear() };
          const muatL = async () => {
            const l = await get('libur.list', { tahun: th.v }, { fresh: true });
            box.innerHTML = '<div class="row between"><div class="row"><select class="inp" id="thL" style="width:120px">' + [th.v - 1, th.v, th.v + 1].map((y) => '<option' + (y === th.v ? ' selected' : '') + '>' + y + '</option>').join('') + '</select><button class="btn pri" id="sink">' + ic('refresh', 'sm') + 'Sinkron Hari Libur</button></div><div class="row"><input class="inp" type="date" id="tglM"><input class="inp" id="ketM" placeholder="Keterangan (mis. libur khusus perusahaan)"><button class="btn" id="tambah">' + ic('plus', 'sm') + 'Tambah</button></div></div><p class="small muted">Hari kerja = Senin–Jumat dikurangi tanggal libur aktif. Dipakai untuk batas approval 2 hari kerja, disiplin H+1, dan laju harian prognosa.</p>' +
              tabel([{ l: 'Tanggal', f: (r) => tgl(r.Tanggal) }, { l: 'Keterangan', k: 'Keterangan' }, { l: 'Jenis', f: (r) => pill(r.Jenis, r.Jenis === 'Peringatan' ? '' : r.Jenis === 'Cuti Bersama' ? 'info' : 'bad') }, { l: 'Sumber', k: 'Sumber' }, { l: 'Aktif', f: (r) => '<label class="switch"><input type="checkbox" data-lt="' + r.Tanggal + '"' + (r.Aktif === 'YA' ? ' checked' : '') + '><span></span></label>' + (r.Sumber === 'Manual' ? ' <button class="btn sm danger" data-del="' + r.Tanggal + '">Hapus</button>' : '') }], l, { kosong: 'Belum ada data libur — klik Sinkron Hari Libur.', cards: false, maxH: 520 });
            $('#thL', box).onchange = (e) => { th.v = +e.target.value; muatL(); };
            $('#sink', box).onclick = async (e) => { A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const r = await act('libur.sinkron', { tahun: th.v }); toast(r.jumlah + ' tanggal disinkronkan (' + r.aktif + ' aktif). Periksa daftarnya.', 'good', 5000); muatL(); } catch (er) { toast(er.message, 'bad'); A.sibuk(e.tombol, false); } };
            $('#tambah', box).onclick = async () => { const t2 = $('#tglM', box).value; if (!t2) return toast('Pilih tanggal.', 'bad'); try { await act('libur.simpan', { tanggal: t2, keterangan: $('#ketM', box).value }); muatL(); } catch (er) { toast(er.message, 'bad'); } };
            box.onchange = async (e) => { const c = e.target.closest('[data-lt]'); if (!c) return; try { await act('libur.simpan', { tanggal: c.dataset.lt, aktif: c.checked }); toast('Diperbarui.', 'good'); } catch (er) { toast(er.message, 'bad'); } };
            box.onclick = async (e) => { const d = e.target.closest('[data-del]'); if (!d) return; try { await act('libur.simpan', { tanggal: d.dataset.del, hapus: true }); muatL(); } catch (er) { toast(er.message, 'bad'); } };
          };
          muatL().catch((e) => (box.innerHTML = kosong('Gagal', esc(e.message))));
        }
        if (t === 'tv') {
          const base = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/') + 'tv.html';
          box.innerHTML = '<h3>Tautan Mode TV baca-saja</h3><p class="small muted">Pasang di layar TV kantor tanpa login. Tautan memakai kunci di Script Properties; buat kunci baru kapan saja untuk menonaktifkan tautan lama.</p><div class="box">Kunci saat ini: <b>' + esc(C0.tvKunciSamar || '—') + '</b></div><div class="row mt"><button class="btn pri" id="kunci">' + ic('refresh', 'sm') + 'Buat Kunci & Tautan Baru</button></div><div id="tl" class="mt"></div><p class="small muted mt">Tambahkan <code>&u=RO01</code> pada tautan untuk menambahkan slide unit RO tertentu.</p>';
          $('#kunci', box).onclick = async (e) => { e.tombol = e.currentTarget; if (!(await A.konfirmasi('Kunci baru', 'Tautan TV lama akan berhenti berfungsi.', 'Buat kunci baru', true))) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const r = await act('tv.kunci', {}); const url = base + '?k=' + r.kunci; $('#tl', box).innerHTML = '<div class="fld"><label>Salin tautan ini sekarang (kunci tidak ditampilkan utuh lagi)</label><div class="row" style="flex-wrap:nowrap"><input class="inp" readonly value="' + esc(url) + '" id="tvurl"><button class="btn" id="cp">' + ic('copy', 'sm') + 'Salin</button></div></div>'; $('#cp', box).onclick = () => { navigator.clipboard.writeText(url).then(() => toast('Tersalin.', 'good'), () => { $('#tvurl', box).select(); }); }; C0 = null; } catch (er) { toast(er.message, 'bad'); } finally { A.sibuk(e.tombol, false); } };
        }
        if (t === 'sistem') {
          box.innerHTML = '<div class="grid g2"><div class="card pad"><h3>Rekap malam manual</h3><p class="small muted">Biasanya berjalan otomatis pukul 01.00 WIB: agregat harian, penanda tindak lanjut pipeline, leaderboard.</p><button class="btn" id="rekap">' + ic('refresh', 'sm') + 'Jalankan Sekarang</button></div><div class="card pad"><h3>Versi</h3><p class="small">Frontend v' + A.VERSI + ' · backend v' + esc(A.boot.versi) + '</p><p class="small muted">Pembaruan backend: Deploy → Kelola deployment → Edit → Versi baru (URL tetap).</p><button class="btn" id="cache">Bersihkan cache perangkat ini</button></div></div>';
          $('#rekap', box).onclick = async (e) => { A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await A.kirim('sistem.rekap', {}); toast('Rekap selesai.', 'good'); } catch (er) { toast(er.message, 'bad'); } finally { A.sibuk(e.tombol, false); } };
          $('#cache', box).onclick = () => { A.Cache.hapusSemua(); toast('Cache perangkat dibersihkan.', 'good'); };
        }
        if (t === 'ai') {
          box.innerHTML = '<p class="small muted" style="margin-top:0">Penyedia AI dipakai oleh <b>Asisten Tur Panduan</b> (menu Tur Panduan → Tanya Asisten) dan <b>Analisa AI di Beranda BO/RO</b>. Isi kunci API minimal satu penyedia, pilih model, lalu tekan <b>Uji</b>. Kunci disimpan di Script Properties dan hanya tampil tersamar. Penyedia teratas dicoba lebih dulu; bila gagal atau kuota habis, otomatis pindah ke berikutnya. Analisa Beranda mendahulukan <b>Anthropic Claude</b> bila setelan <i>Penyedia analisa</i> = Claude.</p>' +
            '<div class="masuk-info info" style="margin:0 0 12px"><span>' + ic('info', 'sm') + '</span><span><b>Kunci Claude API</b> dibuat di Claude Console (platform.claude.com → Settings → API keys), bukan dari langganan Claude Pro. Pemakaian API ditagih terpisah per token; paket Max, Ultra, dan Team mendapat kredit API bulanan. Saat membuat kunci, pilih <b>Workspace</b> agar kunci langsung bisa dipakai.</span></div><div id="panelAi"></div>';
          const segarAi = A.debounce(() => { A.kirim('boot', {}, { baca: true }).then((b) => { A.boot.ai = b.ai; A.store.set('sbb_' + A.boot.me.username, Object.assign({}, A.boot, { ai: b.ai })); }).catch(() => { }); }, 800);
          A.Lib.aiSetup().then((AiSetup) => {
            if (!$('#panelAi', box)) return;
            AiSetup.pasang($('#panelAi', box), {
              api: async (aksi, data) => { try { return await A.kirim(aksi, data, { lengkap: true }); } catch (er) { return { success: false, message: er.message }; } },
              toast: (m, j) => toast(m, j === 'ok' ? 'good' : j === 'bad' ? 'bad' : 'info'),
              konfirmasi: (html, op) => A.konfirmasi((op && op.judul) || 'Konfirmasi', html, (op && op.ok) || 'Ya', !!(op && op.bahaya)),
              saatBerubah: segarAi
            });
          }).catch((er) => { box.innerHTML = kosong('Gagal memuat modul Penyedia AI', esc(er.message)); });
        }
        if (t === 'uji') {
          const LBL = [['JADWAL_KUNJUNGAN', 'Jadwal kegiatan'], ['REALISASI_KUNJUNGAN', 'Realisasi kunjungan'], ['PIPELINE', 'Pipeline'], ['ANGGARAN', 'Pengajuan anggaran'], ['RECOVERIES_HARIAN', 'Input recoveries harian'],
            ['TARGET_KINERJA', 'Target (baris)'], ['REALISASI_BULANAN', 'Realisasi bulanan (baris)'], ['FEEDBACK', 'Catatan & feedback'], ['NOTIFIKASI_LOG', 'Notifikasi akun uji']];
          const muatUji = async () => {
            box.innerHTML = skel(4);
            let d; try { d = await get('datauji.status', {}, { fresh: true }); } catch (e) { box.innerHTML = kosong('Gagal memuat', esc(e.message)); return; }
            const ada = d.total > 0;
            box.innerHTML = '<p class="small muted" style="margin-top:0">Data uji ditempatkan di <b>6 unit khusus berkode UJI</b> (2 RO + 4 BO) dengan <b>6 akun berawalan uji.</b> Unit & akun sebenarnya tidak disentuh, RO/BO uji hanya melihat unit uji, dan akun uji tidak memiliki nomor WhatsApp sehingga tidak ada pesan ke PIC asli. Tanggal data mengikuti hari ini (jadwal lampau, hari ini, mendatang; pipeline; anggaran; input harian bulan berjalan; target & realisasi). Selama data uji ada, angka nasional di dasbor KP ikut menghitung unit uji.</p>' +
              '<div class="grid g2 mt"><div class="card pad"><h3>Status</h3>' + (ada ? '<div class="kv mt">' + LBL.filter((x) => d.jumlah[x[0]]).map((x) => '<div><div class="k">' + x[1] + '</div><div class="v">' + A.ribu(d.jumlah[x[0]]) + '</div></div>').join('') + '<div><div class="k">Foto/berkas Drive</div><div class="v">' + d.berkas + '</div></div></div>' : '<p class="small muted">Belum ada data uji.</p>') +
              '<div class="row mt" style="flex-wrap:wrap;gap:8px"><button class="btn pri" id="ujiBuat">' + ic('plus', 'sm') + (ada ? 'Buat Ulang Data Uji' : 'Buat Data Uji') + '</button>' + (ada ? '<button class="btn danger" id="ujiHapus">' + ic('trash', 'sm') + 'Hapus Semua Data Uji</button>' : '') + '</div></div>' +
              '<div class="card pad"><h3>Akun uji</h3>' + (d.akun.length ? tabel([{ l: 'Akun', f: (u) => '<span class="t-main">' + esc(u.username) + '</span><div class="t-sub">' + esc(u.nama || '') + '</div>' }, { l: 'Unit', f: (u) => pill(u.role, u.role === 'RO' ? 'info' : 'kur') + ' ' + esc(u.unitNama || u.unit) }, { l: 'Login', f: (u) => (u.last ? A.waktu(u.last) : '<span class="muted">belum</span>') }], d.akun, { cards: false }) +
                '<p class="small muted mt-s">Lupa sandinya? Buat sandi baru di Kelola User & Master → Pengguna → Daftar Sandi Sementara (Excel), cari "uji.".</p>' : '<p class="small muted">Belum ada akun uji.</p>') + '</div></div>' +
              '<p class="warn small mt">Sebelum go-live: tekan <b>Hapus Semua Data Uji</b>. Yang dihapus: unit & akun uji, semua data milik unit/akun uji (termasuk yang dibuat saat mencoba aplikasi), notifikasi & catatan terkait, foto/PDF uji di Drive (dipindah ke Sampah). Data sebenarnya tidak ikut terhapus; AUDIT_LOG tetap disimpan sebagai jejak.</p>';
            const bb = $('#ujiBuat', box), bh = $('#ujiHapus', box);
            bb.onclick = async () => {
              if (!(await A.konfirmasi(ada ? 'Buat ulang data uji' : 'Buat data uji', (ada ? 'Data uji yang ada sekarang (termasuk yang dibuat saat mencoba) dihapus lalu dibuat baru, dan <b>sandi akun uji diganti</b>. ' : '') + 'Proses ini memakan waktu ±1 menit. Lanjutkan?', ada ? 'Buat Ulang' : 'Buat'))) return;
              A.sibuk(bb, true); toast('Membuat data uji… mohon tunggu ±1 menit.');
              try { const r = await A.kirim('datauji.buat', {}); toast('Data uji ' + (r.diulang ? 'dibuat ulang' : 'dibuat') + ': ' + (r.jumlah.JADWAL_KUNJUNGAN || 0) + ' jadwal, ' + (r.jumlah.PIPELINE || 0) + ' pipeline, ' + r.akun.length + ' akun.', 'good'); A.Cache.hapusSemua(); tampilSandiM(r.akun, true, [], () => location.reload()); }
              catch (er) { toast(er.message, 'bad'); A.sibuk(bb, false); }
            };
            if (bh) bh.onclick = async () => {
              const v = await A.mintaTeks('Hapus semua data uji', 'Ketik HAPUS untuk mengonfirmasi', true, 'Hapus Permanen', '<p class="small" style="margin-top:0">Menghapus ' + d.akun.length + ' akun uji, ' + d.unit.length + ' unit uji, dan semua datanya. Tindakan ini tidak dapat dibatalkan (berkas Drive masuk Sampah).</p>');
              if (v === null || v === undefined) return;
              const ketik = typeof v === 'object' ? v.teks : v;
              if (String(ketik).trim().toUpperCase() !== 'HAPUS') { toast('Konfirmasi tidak sesuai. Ketik HAPUS.', 'warn'); return; }
              A.sibuk(bh, true); toast('Menghapus data uji… mohon tunggu.');
              try { const r = await A.kirim('datauji.hapus', { konfirmasi: 'HAPUS' }); toast(r && r.total ? 'Data uji dihapus: ' + r.akun.length + ' akun, ' + r.unit.length + ' unit, ' + r.total + ' baris, ' + r.berkas + ' berkas.' : 'Tidak ada data uji.', 'good'); A.Cache.hapusSemua(); setTimeout(() => location.reload(), 1500); }
              catch (er) { toast(er.message, 'bad'); A.sibuk(bh, false); }
            };
          };
          muatUji();
        }
      };
      $('#tb', el).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; history.replaceState(null, '', '#/pengaturan' + (b.dataset.t === 'umum' ? '' : '/' + b.dataset.t)); tab(b.dataset.t); };
      tab(args[0] && $('#tb [data-t="' + String(args[0]).replace(/[^a-z]/g, '') + '"]', el) ? args[0] : 'umum');
      const on = $('#tb .on', el); if (on && on.dataset.t !== 'umum') { const tb = $('#tb', el); tb.scrollLeft = on.offsetLeft - tb.offsetLeft - 24; }
    }
  };

  // =========================================================== KELOLA USER & MASTER (KP)
  const MASTER = [['MASTER_UNIT', 'Unit (KP/RO/BO)'], ['MASTER_PRODUK', 'Produk'], ['MASTER_TUJUAN_KUNJUNGAN', 'Tujuan kunjungan'], ['MASTER_MITRA_BANK', 'Mitra bank'], ['MASTER_DASAR_BUKTI', 'Dasar bukti'], ['MASTER_PRIORITAS', 'Dasar prioritas']];
  A.pages.admin = {
    judul: 'Kelola User & Master',
    async render(el, args, aktif) {
      el.innerHTML = '<div class="page-h"><div><h1>Kelola User & Master</h1><p>Pengguna (73 akun awal), unit, produk, dan daftar pilihan</p></div></div><div class="card"><div class="tabs" id="tb"><button data-t="user" class="on">Pengguna</button>' + MASTER.map((m) => '<button data-t="' + m[0] + '">' + m[1] + '</button>').join('') + '</div><div id="isi">' + skel(6) + '</div></div>';
      const tab = (t) => { $$('#tb button', el).forEach((b) => b.classList.toggle('on', b.dataset.t === t)); (t === 'user' ? tabUser : tabMaster)($('#isi', el), t); };
      $('#tb', el).onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) tab(b.dataset.t); };
      tab('user');
    }
  };
  function tabUser(box) {
    const st = { q: '', role: '' };
    const muat = () => get('user.list', {}, { ttl: 30 }).then((l) => {
      const rows = l.filter((u) => (!st.role || u.role === st.role) && (!st.q || (u.username + ' ' + u.nama + ' ' + u.unitNama).toLowerCase().indexOf(st.q.toLowerCase()) > -1));
      $('#ul', box).innerHTML = '<div class="small muted" style="padding:8px 16px">' + rows.length + ' pengguna · ' + l.filter((u) => u.online).length + ' online · ' + l.filter((u) => !u.last).length + ' belum pernah login</div>' + tabel([{ l: 'Pengguna', f: (u) => '<span class="t-main">' + esc(u.nama) + '</span><div class="t-sub">' + esc(u.username) + '</div>' }, { l: 'Peran / Unit', f: (u) => pill(u.role, u.role === 'KP' ? 'navy' : u.role === 'RO' ? 'info' : 'kur') + ' ' + esc(u.unitNama || u.unit) }, { l: 'WhatsApp', k: 'wa' },
        { l: 'Status', f: (u) => pill(u.status, String(u.status).toLowerCase() === 'aktif' ? 'good' : 'bad') + (u.online ? ' ' + pill('online', 'good') : '') + (u.wajibGanti ? ' ' + pill('wajib ganti sandi', 'warn') : '') }, { l: 'Terakhir login', f: (u) => (u.last ? A.waktu(u.last) + ' · ' + u.nLogin + '×' : '<span class="muted">belum pernah</span>') },
        { l: '', f: (u) => '<button class="btn sm" data-ed="' + esc(u.username) + '">Ubah</button> <button class="btn sm" data-rs="' + esc(u.username) + '">Reset sandi</button>' }], rows, { maxH: 600 });
      box._l = l;
    }).catch((e) => ($('#ul', box).innerHTML = kosong('Gagal', esc(e.message))));
    box.innerHTML = '<div class="filters"><div class="fld" style="flex:1"><label>Cari</label><input class="inp" id="uq"></div><div class="fld"><label>Peran</label><select class="inp" id="ur"><option value="">Semua</option><option>KP</option><option>RO</option><option>BO</option></select></div><button class="btn" id="sandiXls">' + ic('lock', 'sm') + 'Daftar Sandi Sementara (Excel)</button><button class="btn" id="kirimAwal">' + ic('send', 'sm') + 'Kirim Sandi Awal via WA</button><button class="btn pri" id="tambah">' + ic('plus', 'sm') + 'Tambah Pengguna</button></div><div id="ul">' + skel(6) + '</div>';
    $('#uq', box).oninput = A.debounce((e) => { st.q = e.target.value; muat(); }, 300);
    $('#ur', box).onchange = (e) => { st.role = e.target.value; muat(); };
    const tampilSandi = (list, unduhLangsung) => tampilSandiM(list, unduhLangsung, box._l || []);
    // Pilih pengguna → reset massal → Excel. Sandi lama tidak bisa dibaca ulang (hanya hash), jadi daftar ini = sandi sementara BARU.
    const pilihSandi = () => {
      const semua = (box._l || []).filter((u) => u.username !== A.boot.me.username), aktif = (u) => String(u.status).toLowerCase() === 'aktif';
      const pil = {}; semua.forEach((u) => (pil[u.username] = aktif(u) && !u.last));
      const st2 = { role: '', q: '' };
      const m = modal({ title: 'Daftar Sandi Sementara (Excel)', size: 'wide', noFocus: true,
        body: '<p class="warn small" style="margin-top:0">Kata sandi yang sudah ada <b>tidak bisa dibaca ulang</b> (aplikasi hanya menyimpan sandi teracak). Membuat daftar ini akan <b>mengganti</b> kata sandi pengguna yang dicentang dengan sandi sementara baru; sandi lama mereka, termasuk yang tercatat di log setup, tidak berlaku lagi dan sesi yang sedang masuk diakhiri.</p>' +
          '<div class="filters" style="margin:10px 0"><div class="fld" style="flex:1"><label>Cari</label><input class="inp" id="pq"></div><div class="fld"><label>Peran</label><select class="inp" id="pr"><option value="">Semua</option><option>KP</option><option>RO</option><option>BO</option></select></div></div>' +
          '<div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><span class="small muted">Centang cepat:</span><button class="btn sm" data-p="belum">Belum pernah login</button><button class="btn sm" data-p="wajib">Masih wajib ganti sandi</button><button class="btn sm" data-p="tampil">Semua yang tampil</button><button class="btn sm" data-p="kosong">Kosongkan</button></div>' +
          '<div id="pl"></div><label class="row small mt-s" style="gap:8px;justify-content:flex-start"><input type="checkbox" id="pwa"> Kirim juga lewat WhatsApp (bila token Fonnte & No. WA terisi)</label>',
        foot: '<span class="small muted" id="pn" style="margin-right:auto"></span><button class="btn" data-x>Batal</button><button class="btn pri" data-ok>' + ic('lock', 'sm') + 'Buat Sandi & Unduh Excel</button>' });
      const tampil = () => semua.filter((u) => (!st2.role || u.role === st2.role) && (!st2.q || (u.username + ' ' + u.nama + ' ' + (u.unitNama || '') + ' ' + u.unit).toLowerCase().indexOf(st2.q.toLowerCase()) > -1));
      const hitung = () => { const n = Object.keys(pil).filter((k) => pil[k]).length; $('#pn', m.el).textContent = n + ' pengguna dicentang'; $('[data-ok]', m.el).disabled = !n; };
      const gambar = () => {
        $('#pl', m.el).innerHTML = tabel([{ l: '', f: (u) => '<input type="checkbox" data-u="' + esc(u.username) + '"' + (pil[u.username] ? ' checked' : '') + ' aria-label="Pilih ' + esc(u.username) + '">' },
          { l: 'Pengguna', f: (u) => '<span class="t-main">' + esc(u.nama) + '</span><div class="t-sub">' + esc(u.username) + '</div>' },
          { l: 'Peran / Unit', f: (u) => pill(u.role, u.role === 'KP' ? 'navy' : u.role === 'RO' ? 'info' : 'kur') + ' ' + esc(u.unitNama || u.unit) },
          { l: 'Status', f: (u) => (aktif(u) ? '' : pill(u.status, 'bad') + ' ') + (u.last ? '<span class="small">login ' + A.waktu(u.last) + '</span>' : pill('belum pernah login', 'warn')) }], tampil(), { cards: false, maxH: 380 });
        hitung();
      };
      $('#pq', m.el).oninput = A.debounce((e) => { st2.q = e.target.value; gambar(); }, 250);
      $('#pr', m.el).onchange = (e) => { st2.role = e.target.value; gambar(); };
      m.el.addEventListener('change', (e) => { const c = e.target.closest('[data-u]'); if (c) { pil[c.dataset.u] = c.checked; hitung(); } });
      m.el.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-p]');
        if (b) {
          const mode = b.dataset.p;
          if (mode === 'kosong') Object.keys(pil).forEach((k) => (pil[k] = false));
          else tampil().forEach((u) => (pil[u.username] = mode === 'tampil' ? true : mode === 'belum' ? aktif(u) && !u.last : aktif(u) && !!u.wajibGanti));
          gambar(); return;
        }
        if (!e.target.closest('[data-ok]')) return;
        const daftar = Object.keys(pil).filter((k) => pil[k]), sudah = semua.filter((u) => pil[u.username] && u.last).length;
        if (!(await A.konfirmasi('Buat kata sandi sementara', 'Ganti kata sandi <b>' + daftar.length + ' pengguna</b> dengan sandi sementara baru' + (sudah ? ', termasuk <b>' + sudah + '</b> pengguna yang sudah pernah login (sandi mereka saat ini tidak berlaku lagi)' : '') + '? Berkas Excel langsung diunduh.', 'Buat & Unduh', !!sudah))) return;
        const ok = $('[data-ok]', m.el); ok.disabled = true; ok.textContent = 'Memproses…';
        try { const r = await act('user.reset', { daftar, kirimWa: $('#pwa', m.el).checked }); m.close(); tampilSandi(r, true); muat(); }
        catch (er) { toast(er.message, 'bad'); ok.disabled = false; ok.innerHTML = ic('lock', 'sm') + 'Buat Sandi & Unduh Excel'; }
      });
      gambar();
    };
    box.onclick = async (e) => {
      const ed = e.target.closest('[data-ed]'), rs = e.target.closest('[data-rs]');
      if (e.target.closest('#tambah') || ed) formUser(ed ? box._l.filter((u) => u.username === ed.dataset.ed)[0] : null, (r) => { muat(); if (r && r.sandiSementara) tampilSandi([{ username: r.username, sandiSementara: r.sandiSementara, wa: true }]); });
      if (rs) { if (!(await A.konfirmasi('Reset kata sandi', 'Buat kata sandi sementara baru untuk <b>' + esc(rs.dataset.rs) + '</b>? Sesi lamanya akan diakhiri dan sandi dikirim via WhatsApp bila aktif.', 'Reset'))) return; try { const r = await act('user.reset', { username: rs.dataset.rs }); tampilSandi(r); muat(); } catch (er) { toast(er.message, 'bad'); } }
      if (e.target.closest('#sandiXls')) { if (!box._l) { toast('Daftar pengguna masih dimuat.', 'warn'); return; } pilihSandi(); return; }
      if (e.target.closest('#kirimAwal')) { if (!(await A.konfirmasi('Kirim sandi awal', 'Reset & kirim kata sandi sementara ke SEMUA pengguna aktif yang belum pernah login? Sandi juga ditampilkan sekali di layar ini.', 'Kirim'))) return; try { const r = await act('user.reset', { semuaBelumLogin: true }); tampilSandi(r); muat(); } catch (er) { toast(er.message, 'bad'); } }
    };
    muat();
  }
  function formUser(u, done) {
    const m = modal({ title: u ? 'Ubah Pengguna' : 'Tambah Pengguna', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>' });
    const units = A.boot.units || [];
    const f = buatForm([{ k: 'username', label: 'Username', req: 1, readonly: !!u, help: 'huruf kecil, angka, titik' }, { k: 'nama', label: 'Nama', req: 1 }, { k: 'role', label: 'Peran', type: 'select', req: 1, opts: [['KP', 'KP — Divisi Subrogasi'], ['RO', 'PIC RO'], ['BO', 'PIC BO']] },
      { k: 'unit', label: 'Unit', type: 'select', req: 1, opts: (v) => units.filter((x) => !v.role || x.Level === v.role).map((x) => [x.Kode_Unit, x.Kode_Unit + ' · ' + (x.Nama_Singkat || x.Nama_Unit)]) },
      { k: 'wa', label: 'No. WhatsApp', ph: '08xxxxxxxxxx' }, { k: 'email', label: 'Email', type: 'email' }, { k: 'jabatan', label: 'Jabatan' }, { k: 'status', label: 'Status', type: 'select', req: 1, opts: [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']] }],
    u ? Object.assign({}, u) : { status: 'Aktif', role: 'BO' });
    f.el.addEventListener('change', (e) => { if (e.target.dataset.k === 'role') f.render(); });
    m.body.appendChild(f.el);
    $('[data-ok]', m.el).onclick = async (e) => { if (!f.validate()) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const r = await act('user.simpan', Object.assign(f.values(), { baru: !u })); m.close(); toast(u ? 'Pengguna diperbarui.' : 'Pengguna ditambahkan.', 'good'); done(r); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); } };
  }
  async function tabMaster(box, t) {
    box.innerHTML = skel(5);
    let d; try { d = await get('master.list', { tabel: t }, { fresh: true }); } catch (e) { box.innerHTML = kosong('Gagal', esc(e.message)); return; }
    const kol = d.kolom.filter((k) => k && !/Diperbarui|Dibuat/.test(k));
    box.innerHTML = '<div class="filters"><span class="small muted" style="flex:1">' + d.rows.length + ' baris · kunci: ' + esc(d.kunci) + (t === 'MASTER_UNIT' ? ' · Koordinat kantor dipakai untuk peta Mode TV' : '') + '</span><button class="btn pri" data-new>' + ic('plus', 'sm') + 'Tambah</button></div>' +
      tabel(kol.slice(0, 7).map((k) => ({ l: k.replace(/_/g, ' '), f: (r) => esc(r[k]) })).concat([{ l: '', f: (r, i) => '<button class="btn sm" data-i2="' + i + '">Ubah</button>' }]), d.rows, { maxH: 600, cards: true });
    box.onclick = (e) => {
      const b = e.target.closest('[data-i2]'), n = e.target.closest('[data-new]'); if (!b && !n) return;
      const row = b ? d.rows[+b.dataset.i2] : {}, m = modal({ title: (b ? 'Ubah ' : 'Tambah ') + t.replace('MASTER_', '').replace(/_/g, ' ').toLowerCase(), body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>' });
      const f = buatForm(kol.map((k) => ({ k, label: k.replace(/_/g, ' '), req: k === d.kunci, type: /^(Level)$/.test(k) ? 'select' : /^(Status)$/.test(k) ? 'select' : 'text', opts: k === 'Level' ? [['KP', 'KP'], ['RO', 'RO'], ['BO', 'BO']] : [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']] })), row);
      m.body.appendChild(f.el);
      $('[data-ok]', m.el).onclick = async (ev) => { if (!f.validate()) return; A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true); try { await act('master.simpan', { tabel: t, row: f.values(), kunciLama: b ? row[d.kunci] : '' }); m.close(); toast('Tersimpan. Pengguna lain melihat perubahan saat memuat ulang.', 'good'); tabMaster(box, t); } catch (er) { errForm(f, er); A.sibuk(ev.tombol, false); } };
    };
  }

  // kunci data halaman (sama persis dengan yang diminta saat dibuka) → diambil lebih dulu saat senggang agar menu langsung tampil
  A.pages.feedback.muat = () => [['feedback.list', {}]];
  A.pages.dokumen.muat = () => [['dok.list', { q: '', semua: false }]];
  A.pages.leaderboard.muat = () => [['lb.get', { program: '', level: A.boot.me.role === 'RO' ? 'RO' : 'BO' }]];
  A.pages.pengaturan.muat = () => [['config.get', {}], ['tutupbuku.status', { tahun: new Date().getFullYear() }]];
  A.pages.admin.muat = () => [['user.list', {}]];
})();
