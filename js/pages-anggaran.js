/* SiBroMo 3.0 — Anggaran (3.9.0): pengajuan & pertanggungjawaban BO/RO sesuai alur persetujuan, klasifikasi mata anggaran oleh KP,
   dasbor Informasi Anggaran Pusat, dan pengaturan mata anggaran + pagu (dipakai menu Pengaturan). */
(function () {
  'use strict';
  const A = window.App, { ic, esc, $, $$, num, rp, pct, tgl, tglS, today, addD, pill, swr, get, act, toast, modal, kosong, skel, tabel, buatForm } = A;
  const isBO = () => A.boot.me.role === 'BO', isRO = () => A.boot.me.role === 'RO', isKP = () => A.boot.me.role === 'KP';
  const MATA_UNIT = 'Biaya Penagihan Subrogasi', COB = ['KUR', 'NON KUR'], kls = (cob) => (cob === 'KUR' ? 'kur' : 'non');
  const errForm = (f, er) => { if (er.fields) f.errors(er.fields); toast(er.message, 'bad'); };
  const tahunOpsi = (y) => { const k = +today().slice(0, 4); return [k + 1, k, k - 1].map((t) => '<option' + (t === y ? ' selected' : '') + '>' + t + '</option>').join(''); };
  const thAwal = () => +today().slice(0, 4);
  const STATUS = [['Diajukan', 'Diajukan'], ['Disetujui', 'Disetujui'], ['Ditolak', 'Dikembalikan'], ['Dipertanggungjawabkan', 'Pertanggungjawaban'], ['Menunggu KP', 'Menunggu KP'], ['Revisi RO', 'Revisi RO'], ['Perlu Revisi', 'Perlu revisi'], ['Diterima', 'Selesai']];
  const NADA = { Diajukan: '', Disetujui: 'good', Ditolak: 'warn', Dipertanggungjawabkan: 'info', 'Menunggu KP': 'info', 'Revisi RO': 'warn', 'Perlu Revisi': 'warn', Diterima: 'navy' };
  const labelSt = (s) => (STATUS.filter((x) => x[0] === s)[0] || [s, s])[1];
  const klasTeks = (k) => k.cob + ' › ' + k.mata + ' › ' + k.sub;
  /** Keterangan di bawah status: siapa yang harus bertindak sekarang. */
  function ketSt(a) {
    const ke = a.milikRO ? 'KP' : 'RO', saya = a.milikRO ? 'RO' : 'BO';
    if (a.Status === 'Diajukan') return 'Menunggu persetujuan ' + ke;
    if (a.Status === 'Ditolak') return ke + ': ' + (a.Catatan_RO || 'perlu direvisi');
    if (a.Status === 'Disetujui') return 'Pakai anggaran, lalu ' + saya + ' kirim pertanggungjawaban';
    if (a.Status === 'Dipertanggungjawabkan') return 'Menunggu persetujuan ' + ke;
    if (a.Status === 'Menunggu KP') return 'Disetujui RO, menunggu KP';
    if (a.Status === 'Revisi RO') return 'KP: ' + (a.Catatan_KP || 'perlu direvisi RO');
    if (a.Status === 'Perlu Revisi') return (a.milikRO ? 'KP: ' + (a.Catatan_KP || a.Catatan_RO || '') : 'RO: ' + (a.Catatan_RO || '')) || 'Perlu direvisi';
    return (a.klas || []).length ? a.klas.map(klasTeks).join('; ') : 'Menunggu klasifikasi KP';
  }

  // =========================================================== HALAMAN ANGGARAN
  A.pages.anggaran = {
    judul: 'Anggaran',
    render(el, args, aktif) { return !isKP() || args[0] === 'unit' ? halUnit(el, aktif) : args[0] === 'kp' ? halKeluarKP(el, aktif) : halPusat(el, aktif); }
  };
  A.pages.anggaran.muat = () => (isKP() ? [['anggaran.pusat', { tahun: thAwal() }]] : [['anggaran.list', { tahun: thAwal(), ro: '', bo: '', status: '' }]]);
  const tabKP = (on) => (isKP() ? '<div class="seg navy agp-tab" role="tablist">' + [['', 'Anggaran Pusat'], ['kp', 'Pengeluaran KP'], ['unit', 'Anggaran BO & RO']].map((x) => '<button data-hal="' + x[0] + '" class="' + (on === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' : '');
  const pindahTab = (e) => { const b = e.target.closest('[data-hal]'); if (!b) return false; location.hash = '#/anggaran' + (b.dataset.hal ? '/' + b.dataset.hal : ''); return true; };

  // ---------- BO, RO, dan tab "Anggaran BO & RO" milik KP
  function halUnit(el, aktif) {
    const me = A.boot.me, st = { tahun: thAwal(), ro: '', bo: '', status: '' }, bisaAju = !isKP(), milik = (a) => bisaAju && a.Kode_Unit === me.unit;
    el.innerHTML = '<div class="page-h"><div><h1>Anggaran</h1><p>' + (isBO() ? 'Ajukan anggaran ke RO dengan memo Digioffice, pakai, lalu pertanggungjawabkan. Mata anggaran ditentukan KP.' : isRO() ? 'Anggaran RO Anda diajukan ke KP. Pertanggungjawaban BO binaan Anda setujui dulu sebelum diteruskan ke KP.' : 'Pagu, pengajuan, pertanggungjawaban, serapan, dan efektivitas anggaran BO & RO.') + '</p></div><div class="acts">' +
      (bisaAju ? '<button class="btn pri lg" data-a="ajukan">' + ic('plus', 'sm') + (isRO() ? 'Ajukan Anggaran RO' : 'Ajukan Anggaran') + '</button>' : '<a class="btn" data-a="pagu" href="#/pengaturan/anggaran/unit">' + ic('sliders', 'sm') + 'Atur Pagu BO & RO</a>') + '</div></div>' + tabKP('unit') +
      '<div class="card"><div class="filters"><div class="fld"><label>Tahun</label><select class="inp" id="th">' + tahunOpsi(st.tahun) + '</select></div>' + (isBO() ? '' : A.filterUnitHtml(st, { produk: false })) + '<div class="fld"><label>Status</label><select class="inp" id="sts"><option value="">Semua</option>' + STATUS.map((s) => '<option value="' + s[0] + '">' + s[1] + '</option>').join('') + '</select></div></div></div><div id="isi" class="mt">' + skel(6) + '</div>';
    let D0 = null;
    $('#th', el).onchange = (e) => { st.tahun = +e.target.value; muat(); };
    $('#sts', el).onchange = (e) => { st.status = e.target.value; muat(); };
    A.ikatFilter(el, st, muat);
    el.onclick = (e) => {
      if (pindahTab(e)) return;
      const fb = e.target.closest('[data-file]'); if (fb) return A.bukaBerkas(fb.dataset.file);
      const b = e.target.closest('[data-a]'); if (!b || b.dataset.a === 'pagu') return;
      const a = D0 ? D0.rows.filter((x) => x.ID_Anggaran === b.dataset.id)[0] : null;
      if (b.dataset.a === 'ajukan') formAnggaran(null, D0, muat);
      if (b.dataset.a === 'lpj') formLpj(a, muat);
      if (b.dataset.a === 'ubah') formAnggaran(a, D0, muat);
      if (b.dataset.a === 'revisi') A.revisiAnggaranRO(a).then((ok) => { if (ok) muat(); });
      if (b.dataset.a === 'detail') detail(a);
    };
    function muat() {
      swr('anggaran.list', { tahun: st.tahun, ro: st.ro, bo: st.bo, status: st.status }, (d) => {
        if (!aktif()) return; D0 = d;
        const ring = d.ringkasan, E = d.efektivitas, adaEfek = !!E && ring.every((r) => r.rec !== undefined);
        const kolEfek = adaEfek ? [{ l: 'Recoveries', n: 1, f: (r) => '<span class="t-main">' + A.rpPendek(r.rec) + '</span><div class="t-sub">KUR ' + A.rpPendek(r.recKur) + ' · NON ' + A.rpPendek(r.recNon) + (r.wilayah ? ' · wilayah' : '') + '</div>' },
          { l: 'Efektivitas', n: 1, f: (r) => (r.efek === null ? '<span class="muted">–</span><div class="t-sub">belum ada realisasi</div>' : '<b>' + kali(r.efek) + '</b><div class="t-sub">' + (r.wilayah ? 'anggaran RO + BO ' + A.rpPendek(r.biayaEfek) : 'KUR ' + kali(r.efekKur) + ' · NON ' + kali(r.efekNon)) + '</div>') }] : [];
        const efek = adaEfek ? '<div class="mt">' + efektivitasKartu(E, isBO() ? 'BO Anda' : isRO() && !st.bo ? 'wilayah Anda (RO + BO binaan)' : st.bo ? A.unitNama(st.bo) : st.ro ? 'wilayah ' + A.unitNama(st.ro) : 'nasional') + '</div>' : '';
        const serapan = isBO() ? '' : '<div class="card mt"><div class="card-h"><h3>Serapan' + (adaEfek ? ' & efektivitas' : '') + ' anggaran per unit</h3><span class="small muted">Serapan = realisasi ÷ pagu (> 100% merah)' + (adaEfek ? ' · Efektivitas = recoveries KUR + NON KUR ÷ realisasi anggaran; baris RO dihitung per wilayah' : '') + '</span></div>' +
          tabel([{ l: 'Unit', f: (r) => '<b>' + esc(r.nama) + '</b>' + (r.level === 'RO' ? ' ' + pill('RO', 'navy') : '') }, { l: 'Pagu', n: 1, f: (r) => rp(r.pagu) }, { l: 'Pengajuan', n: 1, f: (r) => rp(r.pengajuan) }, { l: 'Realisasi', n: 1, f: (r) => rp(r.realisasi) }, { l: 'Serapan', n: 1, f: (r) => '<b class="' + (r.serapan > 1 ? 'bad' : '') + '">' + pct(r.serapan) + '</b>' }, { l: '', f: (r) => '<div style="width:120px">' + A.Chart.hbar(r.serapan, r.serapan > 1 ? 'var(--bad)' : 'var(--navy)') + '</div>' }].concat(kolEfek), ring, { kosong: 'Belum ada pagu tahun ini', maxH: 420 }) + '</div>';
        const berkas = (id, teks) => (id ? '<button class="btn sm" data-file="' + esc(id) + '">' + ic('doc', 'sm') + esc(teks) + '</button>' : '');
        const aksi = (a) => (milik(a) && ['Disetujui', 'Perlu Revisi'].indexOf(a.Status) > -1 ? '<button class="btn sm pri" data-a="lpj" data-id="' + esc(a.ID_Anggaran) + '">' + (a.Status === 'Perlu Revisi' ? 'Revisi LPJ' : 'Pertanggungjawaban') + '</button> '
          : milik(a) && ['Diajukan', 'Ditolak'].indexOf(a.Status) > -1 ? '<button class="btn sm' + (a.Status === 'Ditolak' ? ' pri' : '') + '" data-a="ubah" data-id="' + esc(a.ID_Anggaran) + '">' + (a.Status === 'Ditolak' ? 'Revisi & ajukan lagi' : 'Ubah') + '</button> '
          : isRO() && a.Status === 'Revisi RO' ? '<button class="btn sm pri" data-a="revisi" data-id="' + esc(a.ID_Anggaran) + '">Revisi & kirim ke KP</button> ' : '') + '<button class="btn sm" data-a="detail" data-id="' + esc(a.ID_Anggaran) + '">Detail</button>';
        $('#isi', el).innerHTML = (d.milik ? kartuPagu(d.milik, d.tahun) : '') + (d.milik ? efek : efek.replace('class="mt"', '')) + serapan +
          '<div class="card mt"><div class="card-h"><h3>Pengajuan & pertanggungjawaban ' + st.tahun + '</h3></div>' + tabel([{ l: 'Keperluan', f: (a) => '<span class="t-main">' + esc(a.Keperluan) + '</span><div class="t-sub">' + (isBO() ? MATA_UNIT : esc(A.unitNama(a.Kode_Unit)) + (a.milikRO ? ' (RO)' : '')) + '</div>' }, { l: 'Kegiatan', f: (a) => tgl(a.Tgl_Kegiatan, false) }, { l: 'Pengajuan', n: 1, f: (a) => rp(a.Nominal_Pengajuan) }, { l: 'Realisasi', n: 1, f: (a) => (num(a.Nominal_Realisasi) ? rp(a.Nominal_Realisasi) : '–') },
            { l: 'Status', f: (a) => pill(labelSt(a.Status), NADA[a.Status]) + '<div class="t-sub ag-ket">' + esc(ketSt(a)) + '</div>' },
            { l: 'Memo', f: (a) => '<div class="ag-memo">' + (berkas(a.PDF_Pengajuan, 'Pengajuan') + berkas(a.PDF_Memorandum, 'LPJ') || '–') + '</div>' },
            { l: '', f: (a) => '<div class="ag-aksi">' + aksi(a) + '</div>' }], d.rows, { kosong: 'Belum ada pengajuan anggaran' }) + '</div>';
      }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
    }
    muat();
  }
  /** Kartu pagu unit sendiri: satu batang berisi tahap pemakaian + sisa. */
  function kartuPagu(m, tahun) {
    const bg = [['selesai', 'Selesai', 'var(--navy)'], ['lpj', 'Pertanggungjawaban diproses', 'var(--info)'], ['berjalan', 'Disetujui, sedang dipakai', 'var(--orange)'], ['diajukan', 'Menunggu persetujuan', 'var(--text-3)']], p = m.pagu || 0;
    return '<div class="card pad ag-pagu"><div class="ag-pagu-a"><span class="lab">Sisa pagu ' + esc(m.mata || MATA_UNIT) + ' ' + tahun + '</span><div class="big' + (m.sisa < 0 ? ' bad' : '') + '">' + rp(m.sisa) + '</div><div class="small muted">' + (p ? 'dari pagu ' + rp(p) : 'Pagu belum ditetapkan KP.') + '</div></div>' +
      '<div class="ag-pagu-b"><div class="ag-meter" role="img" aria-label="Pemakaian pagu">' + bg.map((b) => (p && m[b[0]] > 0 ? '<i style="width:' + Math.min(100, m[b[0]] / p * 100).toFixed(2) + '%;background:' + b[2] + '"></i>' : '')).join('') + '</div><div class="ag-leg">' + bg.map((b) => '<span><i style="background:' + b[2] + '"></i>' + b[1] + ' <b>' + rp(m[b[0]]) + '</b></span>').join('') + '</div></div></div>';
  }
  /** Rasio efektivitas: berapa rupiah recoveries untuk tiap Rp 1 anggaran terealisasi. */
  function angkaEfek(v) { return v >= 100 ? A.ribu(v) : v.toFixed(1).replace('.', ','); }
  function kali(v) { return v === null || v === undefined ? '–' : angkaEfek(v) + '×'; }
  function efektivitasKartu(E, cakupan) {
    const kartu = (lab, big, sub) => '<div class="card metric"><span class="lab">' + lab + '</span><div class="big">' + big + '</div><div class="sub">' + sub + '</div></div>';
    return '<div class="small muted" style="margin:0 0 8px"><b>Efektivitas anggaran ' + esc(cakupan) + '</b>' + (E.periode ? ' · recoveries ' + esc(E.periode) : '') + (E.sementara ? ' (termasuk input harian sementara)' : '') + '</div>' +
      '<div class="grid g4 kpis efek">' +
      kartu('Recoveries KUR', A.rpPendek(E.recKur), E.rec ? pct(E.recKur / E.rec) + ' dari total recoveries' : 'Belum ada recoveries') +
      kartu('Recoveries NON KUR', A.rpPendek(E.recNon), E.rec ? pct(E.recNon / E.rec) + ' dari total recoveries' : 'Belum ada recoveries') +
      kartu('Anggaran terpakai', A.rpPendek(E.biaya), 'Realisasi anggaran (LPJ)' + (E.biaya ? '<br>' + rp(E.biaya) : '')) +
      kartu('Efektivitas', E.efek === null ? '–' : kali(E.efek), E.efek === null ? 'Belum ada realisasi anggaran' : 'Rp ' + angkaEfek(E.efek) + ' recoveries tiap Rp 1 anggaran<br>KUR ' + kali(E.efekKur) + ' · NON KUR ' + kali(E.efekNon)) +
      '</div>';
  }

  // ---------- alur & detail satu pengajuan
  function langkah(a) {
    const L = a.milikRO ? [['Pengajuan ke KP', a.Diajukan_Pada], ['Persetujuan KP', a.Diputuskan_Pada], ['Pertanggungjawaban ke KP', a.Tgl_Pertanggungjawaban], ['Persetujuan & klasifikasi KP', a.LPJ_KP_Pada || a.Klasifikasi_Pada]]
      : [['Pengajuan ke RO', a.Diajukan_Pada], ['Persetujuan RO', a.Diputuskan_Pada], ['Pertanggungjawaban ke RO', a.Tgl_Pertanggungjawaban], ['Persetujuan RO', a.LPJ_RO_Pada], ['Persetujuan & klasifikasi KP', a.LPJ_KP_Pada || a.Klasifikasi_Pada]];
    // [langkah yang sedang berjalan (0-based), dikembalikan?]
    const n = L.length, P = { Diajukan: [1], Ditolak: [0, 1], Disetujui: [2], Dipertanggungjawabkan: [3], 'Perlu Revisi': [2, 1], 'Menunggu KP': [4], 'Revisi RO': [3, 1], Diterima: [(a.klas || []).length ? n : n - 1] }[a.Status] || [0];
    return L.map((x, i) => ({ nama: x[0], pada: i < P[0] ? x[1] : '', st: i < P[0] ? 'ok' : i === P[0] ? (P[1] ? 'balik' : 'kini') : '' }));
  }
  function detail(a) {
    const K = (k, v) => (v ? '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>' : '');
    const b = (id, t) => (id ? '<button class="btn sm" data-file="' + esc(id) + '">' + ic('doc', 'sm') + esc(t) + '</button>' : '');
    const m = modal({ title: 'Detail Anggaran', noFocus: true, size: 'wide', body: '<div class="row between" style="align-items:flex-start;gap:12px"><div><h3 style="font-size:18px">' + esc(a.Keperluan) + '</h3><div class="small muted">' + esc(A.unitNama(a.Kode_Unit)) + ' · ' + MATA_UNIT + ' · ' + tgl(a.Tgl_Kegiatan, false) + '</div></div>' + pill(labelSt(a.Status), NADA[a.Status]) + '</div>' +
      '<ol class="ag-alur">' + langkah(a).map((x, i) => '<li class="' + x.st + '"><span class="no">' + (x.st === 'ok' ? ic('check', 'sm') : x.st === 'balik' ? ic('undo', 'sm') : i + 1) + '</span><b>' + x.nama + '</b><span class="small muted">' + (x.st === 'ok' ? (x.pada ? A.waktu(x.pada) : 'selesai') : x.st === 'balik' ? 'dikembalikan, perlu revisi' : x.st === 'kini' ? 'sedang berjalan' : '') + '</span></li>').join('') + '</ol>' +
      '<div class="kv mt">' + K('Nominal pengajuan', rp(a.Nominal_Pengajuan)) + K('Nominal realisasi', num(a.Nominal_Realisasi) ? rp(a.Nominal_Realisasi) : '') + K('Diajukan oleh', esc(a.Diajukan_Oleh)) + K('Pengajuan diputuskan', a.Diputuskan_Oleh ? esc(a.Diputuskan_Oleh) : '') + K('No. memo pengajuan', esc(a.Nomor_Memo_Pengajuan || '')) + K('No. memo pertanggungjawaban', esc(a.Nomor_Memorandum || '')) + K('Catatan ' + (a.milikRO ? 'KP (pengajuan)' : 'RO'), esc(a.Catatan_RO || '')) + K('Catatan KP', esc(a.Catatan_KP || '')) + '</div>' +
      ((a.klas || []).length ? '<div class="box mt"><b>Klasifikasi oleh KP</b>' + a.klas.map((k) => '<div class="row between mt-s"><span>' + pill(k.cob, kls(k.cob)) + ' ' + esc(k.mata) + ' › ' + esc(k.sub) + '</span><b class="tab-num">' + rp(k.nominal) + '</b></div>').join('') + '</div>' : '') +
      (a.PDF_Pengajuan || a.PDF_Memorandum ? '<div class="row mt" style="gap:8px;flex-wrap:wrap">' + b(a.PDF_Pengajuan, 'Memo pengajuan (PDF)') + b(a.PDF_Memorandum, 'Memo pertanggungjawaban (PDF)') + '</div>' : '') });
    m.el.addEventListener('click', (e) => { const f = e.target.closest('[data-file]'); if (f) A.bukaBerkas(f.dataset.file); });
  }

  // ---------- formulir
  /** Field unggah PDF wajib; nilainya ID berkas. */
  const fieldPdf = (k, label, unit) => ({ k, label, type: 'custom', full: 1, req: 1, render: (box, v) => {
    const tulis = (t) => { $('span', box).textContent = t; };
    box.innerHTML = '<div class="row"><button type="button" class="btn">' + ic('up', 'sm') + (v[k] ? 'Ganti PDF' : 'Unggah PDF') + '</button><span class="small">' + (v[k] ? '✓ PDF tersimpan' : 'PDF, maks. 5 MB') + '</span></div>';
    $('button', box).onclick = async () => { const r = await A.pilihPdf('memo', 5, false, unit ? { unit } : null); if (!r) return; v[k] = r.fileId; tulis('✓ ' + r.nama); const w = box.closest('.fld'); if (w) { w.classList.remove('err'); $('.msg', w).textContent = ''; } };
  } });
  async function formAnggaran(a, d, done) {
    const me = A.boot.me, ke = isRO() ? 'KP' : 'RO';
    const m = modal({ title: a ? 'Ubah Pengajuan Anggaran' : isRO() ? 'Ajukan Anggaran RO' : 'Ajukan Anggaran', body: skel(5), foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok disabled>Ajukan ke ' + ke + '</button>' });
    let jd = []; try { jd = (await get('jadwal.list', { dari: addD(today(), -30), sampai: addD(today(), 60), per: 200 }, { ttl: 60 })).rows.filter((j) => j.Status_Jadwal !== 'Cancelled' && j.Kode_Unit === me.unit); } catch (e) { }
    // sisa pagu dihitung untuk tahun tanggal kegiatan
    const sisa = {}; if (d && d.milik) sisa[d.tahun] = d.milik;
    const tulisSisa = async (t) => {
      const y = +String(t || today()).slice(0, 4), h = $('[data-f="Nominal_Pengajuan"] .help', m.el); if (!h || !y) return;
      if (!sisa[y]) { try { sisa[y] = (await get('anggaran.list', { tahun: y, ro: '', bo: '', status: '' }, { ttl: 30, solo: true })).milik; } catch (e) { return; } }
      const s = sisa[y], kini = a && +String(a.Tgl_Kegiatan).slice(0, 4) === y && a.Status === 'Diajukan' ? num(a.Nominal_Pengajuan) : 0;
      h.innerHTML = s && s.pagu ? 'Sisa pagu ' + y + ': <b>' + rp(s.sisa + kini) + '</b>' : 'Pagu ' + y + ' belum ditetapkan KP.';
    };
    const f = buatForm([{ k: 'mata', label: 'Mata anggaran', readonly: 1, full: 1, help: 'Klasifikasi mata anggaran pusat ditentukan KP saat pertanggungjawaban disetujui.' },
      { k: 'Keperluan', label: 'Keperluan', type: 'textarea', req: 1, full: 1, rows: 2 }, { k: 'ID_Jadwal', label: 'Jadwal kegiatan terkait (opsional)', type: 'select', full: 1, opts: jd.map((j) => [j.ID_Jadwal, tglS(j.Tanggal_Kunjungan) + ' · ' + j.Nama_Debitur + ' · ' + j.Tujuan]), onChange: (v, all, api) => { const j = jd.filter((x) => x.ID_Jadwal === v)[0]; if (j) { api.set('Tgl_Kegiatan', j.Tanggal_Kunjungan); tulisSisa(j.Tanggal_Kunjungan); } } },
      { k: 'Tgl_Kegiatan', label: 'Tanggal kegiatan', type: 'date', req: 1, onChange: (v) => tulisSisa(v) }, { k: 'Nominal_Pengajuan', label: 'Nominal (Rp)', type: 'money', req: 1, positif: 1, help: '…' },
      { k: 'Nomor_Memo_Pengajuan', label: 'Nomor memorandum (opsional)', full: 1 }, fieldPdf('PDF_Pengajuan', 'Memorandum Digioffice pengajuan anggaran (PDF)')], Object.assign({ mata: MATA_UNIT }, a || {}));
    m.body.innerHTML = ''; $('[data-ok]', m.el).disabled = false;
    if (a && a.Status === 'Ditolak' && a.Catatan_RO) m.body.insertAdjacentHTML('beforeend', '<div class="box ag-cat" style="margin:0 0 12px"><b>Catatan ' + ke + ':</b> ' + esc(a.Catatan_RO) + '</div>');
    m.body.appendChild(f.el); tulisSisa(a && a.Tgl_Kegiatan);
    $('[data-ok]', m.el).onclick = async (e) => {
      if (!f.validate()) return;
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true); const v = f.values(); delete v.mata;
      try { await act('anggaran.ajukan', Object.assign(v, { ID_Anggaran: a ? a.ID_Anggaran : '' })); m.close(); toast('Pengajuan dikirim ke ' + ke + '.', 'good'); done(); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); }
    };
  }
  /** Formulir pertanggungjawaban (pengaju) dan revisinya oleh RO. */
  function formMemo(o) {
    const a = o.a;
    const m = modal({ title: o.judul, body: '<div class="box" style="margin:0 0 12px"><b>' + esc(a.Keperluan) + '</b><div class="small muted">' + (o.unitNama ? esc(o.unitNama) + ' · ' : '') + 'Disetujui ' + rp(a.Nominal_Pengajuan) + '</div>' + (o.catatan ? '<div class="ag-cat mt-s"><b>Catatan ' + o.dari + ':</b> ' + esc(o.catatan) + '</div>' : '') + '</div>', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>' + esc(o.tombol) + '</button>', onClose: () => { if (o.batal) o.batal(); } });
    const lebih = (v) => { const h = $('[data-f="Nominal_Realisasi"] .help', m.el); if (h) h.innerHTML = num(v) > num(a.Nominal_Pengajuan) ? '<span class="warn">Melebihi pengajuan ' + rp(num(v) - num(a.Nominal_Pengajuan)) + '. Jelaskan di memorandum.</span>' : '&nbsp;'; };
    const f = buatForm([{ k: 'Nominal_Realisasi', label: 'Nominal realisasi (Rp)', type: 'money', req: 1, positif: 1, help: '&nbsp;', onChange: lebih }, { k: 'Nomor_Memorandum', label: 'Nomor memorandum', req: 1 }, fieldPdf('PDF_Memorandum', 'Memorandum Digioffice pertanggungjawaban (PDF)', o.unit)].concat(o.extra || []), { Nominal_Realisasi: num(a.Nominal_Realisasi) || '', Nomor_Memorandum: a.Nomor_Memorandum, PDF_Memorandum: a.PDF_Memorandum || '' });
    m.body.appendChild(f.el);
    $('[data-ok]', m.el).onclick = async (e) => {
      if (!f.validate()) return;
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try { await act(o.aksi, Object.assign(f.values(), { ID_Anggaran: a.ID_Anggaran })); o.batal = null; m.close(); toast(o.pesan, 'good'); o.done(); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); }
    };
  }
  function formLpj(a, done) {
    const ke = a.milikRO ? 'KP' : 'RO';
    formMemo({ a, judul: a.Status === 'Perlu Revisi' ? 'Revisi Pertanggungjawaban' : 'Pertanggungjawaban Anggaran', tombol: 'Kirim ke ' + ke, aksi: 'anggaran.lpj', pesan: 'Pertanggungjawaban dikirim ke ' + ke + '.', done, dari: ke, catatan: a.Status === 'Perlu Revisi' ? (a.milikRO ? a.Catatan_KP || a.Catatan_RO : a.Catatan_RO) : '' });
  }
  /** RO merevisi LPJ BO yang dikembalikan KP. a = baris anggaran, atau item antrean persetujuan. → true bila terkirim */
  A.revisiAnggaranRO = (a) => new Promise((res) => {
    const x = a.ID_Anggaran ? a : { ID_Anggaran: a.id, Keperluan: a.judul, Nominal_Pengajuan: a.pengajuan, Nominal_Realisasi: a.nominal, Nomor_Memorandum: a.memo, PDF_Memorandum: a.pdf, Catatan_KP: a.catatanKP, Kode_Unit: a.unit };
    formMemo({ a: x, judul: 'Revisi Pertanggungjawaban BO', unitNama: A.unitNama(x.Kode_Unit), unit: x.Kode_Unit, tombol: 'Kirim ke KP', aksi: 'anggaran.teruskan', pesan: 'Revisi dikirim ke KP.', dari: 'KP', catatan: x.Catatan_KP, extra: [{ k: 'catatan', label: 'Catatan untuk KP (opsional)', type: 'textarea', full: 1, rows: 2 }], done: () => res(true), batal: () => res(false) });
  });

  // =========================================================== KLASIFIKASI MATA ANGGARAN (KP)
  const kiniPusat = (tahun, fresh) => get('anggaran.pusat', { tahun }, { ttl: fresh ? 0 : 30, solo: true });
  /** Baris pilihan COB → mata → sub mata anggaran + nominal, dengan saldo sebelum & sesudah. klas = klasifikasi yang sudah tersimpan pada tahun P. */
  function editorKlas(box, P, klas, nominal, saatUbah) {
    let semua = [], lama = {}, total = Math.round(num(nominal)), baris = [];
    const by = (k) => semua.filter((x) => x.kode === k)[0], jumlah = () => baris.reduce((t, b) => t + num(b.n), 0);
    const pakaiPusat = (p, simpanan) => {
      semua = []; lama = {}; p.cob.forEach((c) => c.mata.forEach((t) => t.sub.forEach((s) => { if (s.aktif) semua.push({ kode: s.kode, cob: c.cob, mata: t.mata, sub: s.nama, saldo: s.saldo, pagu: s.pagu, mt: t }); })));
      (simpanan || []).forEach((k) => (lama[k.kode] = (lama[k.kode] || 0) + k.nominal));
    };
    pakaiPusat(P, klas);
    baris = (klas || []).length ? klas.map((k) => { const x = by(k.kode); return { cob: x ? x.cob : '', mata: x ? x.mata : '', kode: x ? k.kode : '', n: k.nominal }; }) : [{ cob: '', mata: '', kode: '', n: total }];
    const opsi = (l, v, ph) => '<option value="">' + ph + '</option>' + l.map((x) => '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join(''), unik = (l) => l.filter((x, i) => l.indexOf(x) === i);
    const ketSaldo = (b) => {
      const x = by(b.kode); if (!x) return '';
      // sub tanpa pagu sendiri memakai saldo mata anggarannya
      const sendiri = x.pagu !== 0 || !x.mt.pagu, s0 = (sendiri ? x.saldo : x.mt.saldo) + (sendiri ? lama[b.kode] || 0 : Object.keys(lama).reduce((t, k) => t + (by(k) && by(k).mt === x.mt ? lama[k] : 0), 0));
      const pakai = baris.reduce((t, y) => t + ((sendiri ? y.kode === b.kode : by(y.kode) && by(y.kode).mt === x.mt) ? num(y.n) : 0), 0), s1 = s0 - pakai;
      return 'Saldo ' + (sendiri ? 'sub' : 'mata') + ' anggaran: <b>' + rp(s0) + '</b> → <b class="' + (s1 < 0 ? 'bad' : '') + '">' + rp(s1) + '</b>' + (s1 < 0 ? ' <span class="bad">(melebihi pagu)</span>' : '');
    };
    const teksTotal = () => { const beda = total - jumlah(); return !total ? '' : beda ? '<span class="bad">' + (beda > 0 ? 'Belum terbagi ' : 'Kelebihan ') + rp(Math.abs(beda)) + '</span>' : baris.every((b) => b.kode) ? '<span class="good">✓ Total sesuai</span>' : ''; };
    const isiKet = () => { $$('.ag-kl', box).forEach((r, i) => { $('.ag-kl-s', r).innerHTML = ketSaldo(baris[i]); }); saatUbah(teksTotal()); };
    box.innerHTML = '<div data-baris></div><button type="button" class="btn sm" data-bagi>' + ic('plus', 'sm') + 'Bagi ke mata anggaran lain</button>';
    const gambar = () => {
      $('[data-baris]', box).innerHTML = baris.map((b, i) => '<div class="ag-kl" data-i="' + i + '"><div class="fld"><label>COB</label><select class="inp" data-p="cob" aria-label="COB">' + opsi(COB.map((c) => [c, c]), b.cob, 'Pilih…') + '</select></div><div class="fld"><label>Mata anggaran</label><select class="inp" data-p="mata" aria-label="Mata anggaran"' + (b.cob ? '' : ' disabled') + '>' + opsi(unik(semua.filter((x) => x.cob === b.cob).map((x) => x.mata)).map((x) => [x, x]), b.mata, 'Pilih…') + '</select></div><div class="fld"><label>Sub mata anggaran</label><select class="inp" data-p="kode" aria-label="Sub mata anggaran"' + (b.mata ? '' : ' disabled') + '>' + opsi(semua.filter((x) => x.cob === b.cob && x.mata === b.mata).map((x) => [x.kode, x.sub]), b.kode, 'Pilih…') + '</select></div>' +
        '<div class="fld"><label>Nominal (Rp)</label><input class="inp num" inputmode="numeric" data-p="n" aria-label="Nominal" value="' + (b.n ? A.ribu(b.n) : '') + '"' + (baris.length === 1 ? ' readonly' : '') + '></div>' + (baris.length > 1 ? '<button type="button" class="icon-btn" data-hps aria-label="Hapus baris">' + ic('trash', 'sm') + '</button>' : '') + '<div class="ag-kl-s small muted"></div></div>').join('');
      isiKet();
    };
    box.addEventListener('change', (e) => { const s = e.target.closest('select[data-p]'); if (!s) return; const i = s.closest('.ag-kl').dataset.i, b = baris[+i], p = s.dataset.p; b[p] = s.value; if (p === 'cob') { b.mata = ''; b.kode = ''; } if (p === 'mata') { b.kode = ''; const l = semua.filter((x) => x.cob === b.cob && x.mata === b.mata); if (l.length === 1) b.kode = l[0].kode; } gambar(); const n = $('.ag-kl[data-i="' + i + '"] [data-p="' + p + '"]', box); if (n) n.focus(); });
    box.addEventListener('input', (e) => { const i = e.target.closest('input[data-p="n"]'); if (!i) return; const v = i.value.replace(/\D/g, ''); i.value = v ? A.ribu(v) : ''; baris[+i.closest('.ag-kl').dataset.i].n = num(v); isiKet(); });
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-bagi]')) { baris.push({ cob: '', mata: '', kode: '', n: Math.max(0, total - jumlah()) }); return gambar(); }
      const h = e.target.closest('[data-hps]'); if (h) { baris.splice(+h.closest('.ag-kl').dataset.i, 1); if (baris.length === 1) baris[0].n = total; gambar(); }
    });
    gambar();
    return {
      by, pakai: (x) => { baris[0] = { cob: x.cob, mata: x.mata, kode: x.kode, n: baris[0].n }; gambar(); },
      total: (n) => { total = Math.round(num(n)); if (baris.length === 1) baris[0].n = total; gambar(); },
      pusat: (p, simpanan) => { pakaiPusat(p, simpanan); baris.forEach((b) => { if (!by(b.kode)) { b.cob = b.mata = b.kode = ''; } }); gambar(); },
      periksa: (sebutan) => (baris.some((b) => !b.kode) ? 'Pilih COB, mata anggaran, dan sub mata anggaran di setiap baris.' : baris.some((b) => !(num(b.n) > 0)) ? 'Nominal setiap baris harus lebih dari 0.' : jumlah() !== total ? 'Total klasifikasi ' + rp(jumlah()) + ' harus sama dengan ' + sebutan + ' ' + rp(total) + '.' : ''),
      nilai: () => baris.map((b) => ({ kode: b.kode, nominal: num(b.n) }))
    };
  }
  /** Pilih mata & sub mata anggaran untuk satu LPJ. o: {tahun, unitNama, judul, nominal, pdf, memo, klas, tombol, catatan} → {klasifikasi, catatan} | null */
  A.klasifikasiAnggaran = (o) => new Promise((res) => {
    const m = modal({ title: 'Klasifikasi Mata Anggaran', size: 'wide', noFocus: true, body: skel(4), foot: '<span class="small ag-tot" style="margin-right:auto"></span><button class="btn" data-x>Batal</button><button class="btn pri" data-ok disabled>' + esc(o.tombol || 'Simpan') + '</button>', onClose: () => res(null) });
    kiniPusat(o.tahun).then((P) => {
      m.body.innerHTML = '<div class="box ag-kl-h" style="margin-top:0"><div><b>' + esc(o.judul) + '</b><div class="small muted">' + esc(o.unitNama || '') + (o.memo ? ' · memo ' + esc(o.memo) : '') + '</div></div><div class="ag-kl-n"><span class="small muted">Realisasi</span><b>' + rp(o.nominal) + '</b></div>' + (o.pdf ? '<button class="btn sm" data-file="' + esc(o.pdf) + '">' + ic('doc', 'sm') + 'Memo LPJ</button>' : '') + '</div>' +
        '<div data-akhir-w></div><div id="kl" class="mt"></div>' + (o.catatan === false ? '' : '<div class="fld mt"><label>Catatan (opsional)</label><textarea class="inp" rows="2" id="klCat"></textarea></div>') + '<div class="small bad mt-s" id="klErr" role="alert"></div>';
      const ed = editorKlas($('#kl', m.body), P, o.klas, o.nominal, (t) => { $('.ag-tot', m.el).innerHTML = t; $('#klErr', m.body).textContent = ''; });
      let akhir = null; try { akhir = ed.by(A.store.get('ag_klas_akhir', '')); } catch (e) { }
      if (akhir && !(o.klas || []).length) $('[data-akhir-w]', m.body).innerHTML = '<button type="button" class="btn sm mt" data-akhir>' + ic('refresh', 'sm') + 'Pakai pilihan terakhir: ' + esc(klasTeks(akhir)) + '</button>';
      $('[data-ok]', m.el).disabled = false;
      m.body.addEventListener('click', (e) => { const f = e.target.closest('[data-file]'); if (f) return A.bukaBerkas(f.dataset.file); if (e.target.closest('[data-akhir]')) ed.pakai(akhir); });
      $('[data-ok]', m.el).onclick = () => {
        const er = ed.periksa('realisasi'); if (er) { $('#klErr', m.body).textContent = er; return; }
        const kl = ed.nilai(), c = $('#klCat', m.body); if (kl.length === 1) A.store.set('ag_klas_akhir', kl[0].kode);
        m.el.remove(); res({ klasifikasi: kl, catatan: c ? c.value.trim() : '' });
      };
    }).catch((e) => { m.body.innerHTML = kosong('Gagal memuat mata anggaran', esc(e.message)); });
  });

  // =========================================================== PENGELUARAN KANTOR PUSAT (KP)
  /** Catat / ubah pengeluaran KP. r = baris dari pengeluaranKP.list atau rincian sub mata anggaran. */
  function formKeluarKP(r, done) {
    const m = modal({ title: r ? 'Ubah Pengeluaran KP' : 'Catat Pengeluaran KP', size: 'wide', noFocus: true, body: skel(5), foot: '<span class="small ag-tot" style="margin-right:auto"></span><button class="btn" data-x>Batal</button><button class="btn pri" data-ok disabled>' + (r ? 'Simpan Perubahan' : 'Simpan & Kurangi Saldo') + '</button>' });
    let th = +String(r ? r.tgl : today()).slice(0, 4), ed = null; const th0 = r ? th : 0;
    kiniPusat(th, true).then((P) => {
      const f = buatForm([{ k: 'Tanggal', label: 'Tanggal pengeluaran', type: 'date', req: 1, max: today(), onChange: async (v) => { const y = +String(v).slice(0, 4); if (y < 2020 || y === th || !ed) return; th = y; try { const p = await kiniPusat(y); if (th === y) ed.pusat(p, y === th0 ? r.klas : null); } catch (e) { toast(e.message, 'bad'); } } },
        { k: 'Nominal', label: 'Nominal (Rp)', type: 'money', req: 1, positif: 1, onChange: (v) => { if (ed) ed.total(v); } }, { k: 'Keperluan', label: 'Keperluan', type: 'textarea', req: 1, full: 1, rows: 2, ph: 'mis. Honorarium konsultan hukum perkara subrogasi' },
        { k: 'Nomor_Memorandum', label: 'Nomor memorandum', req: 1 }, Object.assign(fieldPdf('PDF_Memorandum', 'Memorandum Digioffice / bukti pengeluaran (PDF)'), { full: 0 })],
      r ? { Tanggal: r.tgl, Nominal: r.realisasi, Keperluan: r.keperluan, Nomor_Memorandum: r.memo, PDF_Memorandum: r.pdf } : { Tanggal: today() });
      m.body.innerHTML = ''; m.body.appendChild(f.el); m.body.insertAdjacentHTML('beforeend', '<h3 class="ag-kl-j">Diambil dari mata anggaran</h3><div data-kl></div><div class="small bad mt-s" id="klErr" role="alert"></div>');
      ed = editorKlas($('[data-kl]', m.body), P, r ? r.klas : null, r ? r.realisasi : 0, (t) => { $('.ag-tot', m.el).innerHTML = t; $('#klErr', m.body).textContent = ''; });
      $('[data-ok]', m.el).disabled = false;
      $('[data-ok]', m.el).onclick = async (e) => {
        const sah = f.validate(), er = ed.periksa('nominal'); $('#klErr', m.body).textContent = sah ? er : ''; if (!sah || er) return;
        A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
        try { await act('pengeluaranKP.simpan', Object.assign(f.values(), { ID: r ? r.id : '', klasifikasi: ed.nilai() })); m.close(); toast(r ? 'Pengeluaran diperbarui. Saldo disesuaikan.' : 'Pengeluaran tercatat. Saldo anggaran pusat berkurang.', 'good'); done(); } catch (x) { errForm(f, x); A.sibuk(e.tombol, false); }
      };
    }).catch((e) => { m.body.innerHTML = kosong('Gagal memuat mata anggaran', esc(e.message)); });
  }
  function halKeluarKP(el, aktif) {
    const st = { tahun: thAwal() }; let D = null;
    el.innerHTML = '<div class="page-h"><div><h1>Pengeluaran Kantor Pusat</h1><p>Biaya KP di luar anggaran BO & RO, langsung mengurangi saldo anggaran pusat.</p></div><div class="acts"><select class="inp" id="th" aria-label="Tahun anggaran" style="width:auto">' + tahunOpsi(st.tahun) + '</select><button class="btn pri" data-catat>' + ic('plus', 'sm') + 'Catat Pengeluaran</button></div></div>' + tabKP('kp') + '<div id="isi">' + skel(6) + '</div>';
    $('#th', el).onchange = (e) => { st.tahun = +e.target.value; muat(); };
    el.onclick = async (e) => {
      if (pindahTab(e)) return;
      if (e.target.closest('[data-catat]')) return formKeluarKP(null, muat);
      const f = e.target.closest('[data-file]'); if (f) return A.bukaBerkas(f.dataset.file);
      const b = e.target.closest('[data-kpa]'); if (!b) return; const r = D.rows.filter((x) => x.id === b.dataset.id)[0];
      if (b.dataset.kpa === 'ubah') return formKeluarKP(r, muat);
      const al = await A.mintaTeks('Batalkan pengeluaran', 'Alasan pembatalan', true, 'Batalkan Pengeluaran', '<p class="small" style="margin-top:0"><b>' + esc(r.keperluan) + '</b>, ' + rp(r.realisasi) + '. Saldo dikembalikan; catatannya tetap tersimpan sebagai riwayat.</p>'); if (al === null || al === undefined) return;
      A.sibuk(b, true); try { await act('pengeluaranKP.batal', { ID: r.id, alasan: typeof al === 'object' ? al.teks : al }); toast('Pengeluaran dibatalkan. Saldo dikembalikan.', 'good'); muat(); } catch (x) { toast(x.message, 'bad'); A.sibuk(b, false); }
    };
    const muat = () => swr('pengeluaranKP.list', { tahun: st.tahun }, (d) => {
      if (!aktif()) return; D = d; const t = d.total, k = (l, v, s) => '<div class="card metric"><span class="lab">' + l + '</span><div class="big">' + v + '</div><div class="sub">' + s + '</div></div>';
      $('#isi', el).innerHTML = '<div class="grid g3 kpis ag-kp3">' + k('Pengeluaran KP ' + d.tahun, rp(t.nominal), t.n + ' pengeluaran' + (t.batal ? ', ' + t.batal + ' dibatalkan' : '')) + k('Dari anggaran KUR', rp(t.kur), t.nominal ? pct(t.kur / t.nominal) + ' dari pengeluaran KP' : '–') + k('Dari anggaran NON KUR', rp(t.non), t.nominal ? pct(t.non / t.nominal) + ' dari pengeluaran KP' : '–') + '</div>' +
        '<div class="card mt"><div class="card-h"><h3>Daftar pengeluaran ' + d.tahun + '</h3></div>' + tabel([{ l: 'Tanggal', f: (r) => tgl(r.tgl, false) }, { l: 'Keperluan', f: (r) => '<div><span class="t-main">' + esc(r.keperluan) + '</span>' + (r.uji ? ' ' + pill('data uji', '') : '') + '<div class="t-sub">dicatat ' + esc(r.oleh) + (r.status === 'Dibatalkan' ? '' : r.ubahOleh ? ', diubah ' + esc(r.ubahOleh) : '') + '</div>' + (r.status === 'Dibatalkan' ? '<div class="t-sub">' + pill('Dibatalkan', 'bad') + ' ' + esc(r.alasan) + '</div>' : '') + '</div>' },
          { l: 'Mata anggaran', f: (r) => '<div>' + r.klas.map((x) => '<div class="ag-kls">' + pill(x.cob, kls(x.cob)) + ' ' + esc(x.mata) + ' › ' + esc(x.sub) + (x.bagi ? ' <b class="tab-num">' + rp(x.nominal) + '</b>' : '') + '</div>').join('') + '</div>' }, { l: 'Nominal', n: 1, f: (r) => '<b>' + rp(r.realisasi) + '</b>' }, { l: 'Memo', f: (r) => (r.pdf ? '<button class="btn sm" data-file="' + esc(r.pdf) + '">' + ic('doc', 'sm') + esc(r.memo || 'PDF') + '</button>' : esc(r.memo)) },
          { l: '', f: (r) => (r.status === 'Dibatalkan' ? '' : '<div class="ag-aksi"><button class="btn sm" data-kpa="ubah" data-id="' + esc(r.id) + '">Ubah</button><button class="btn sm danger" data-kpa="batal" data-id="' + esc(r.id) + '">Batalkan</button></div>') }], d.rows.map((r) => Object.assign({ _cls: r.status === 'Dibatalkan' ? 'ag-batal' : '' }, r)), { kosong: 'Belum ada pengeluaran KP ' + d.tahun, kosongKet: 'Tekan Catat Pengeluaran untuk mengisi, mis. konsultan hukum atau rapat kerja.' }) + '</div>';
    }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
    muat();
  }

  // =========================================================== INFORMASI ANGGARAN PUSAT (KP)
  const serapan = (o) => (o.pagu > 0 ? o.realisasi / o.pagu : null);
  const meter = (o, w) => { const s = serapan(o); return '<div class="ag-meter" role="img" aria-label="Terpakai ' + (s === null ? 'tanpa pagu' : pct(s)) + '"><i style="width:' + (s === null ? (o.realisasi > 0 ? 100 : 0) : Math.min(100, s * 100).toFixed(2)) + '%;background:' + (s === null || s > 1 ? 'var(--bad)' : w) + '"></i></div>'; };
  const selisih = (n) => (n ? (n > 0 ? '+' : '−') + rp(Math.abs(n)) : 'Rp 0');
  function halPusat(el, aktif) {
    const st = { tahun: thAwal(), cob: '' }; let D = null;
    el.innerHTML = '<div class="page-h"><div><h1>Informasi Anggaran Pusat</h1><p>Saldo setelah LPJ BO & RO yang disetujui dan pengeluaran KP.</p></div><div class="acts"><select class="inp" id="th" aria-label="Tahun anggaran" style="width:auto">' + tahunOpsi(st.tahun) + '</select><a class="btn" href="#/pengaturan/anggaran/pusat">' + ic('sliders', 'sm') + 'Atur Pagu & Revisi</a><button class="btn pri" data-catat>' + ic('plus', 'sm') + 'Catat Pengeluaran KP</button></div></div>' + tabKP('') + '<div id="isi">' + skel(8) + '</div>';
    $('#th', el).onchange = (e) => { st.tahun = +e.target.value; muat(); };
    el.onclick = (e) => {
      if (pindahTab(e)) return;
      const c = e.target.closest('[data-cob]'); if (c) { st.cob = c.dataset.cob; $$('[data-cob]', el).forEach((x) => x.classList.toggle('on', x === c)); $('#mata', el).innerHTML = kartuMata(D, st.cob); return; }
      const s = e.target.closest('[data-sub]'); if (s) return rinciSub(st.tahun, s.dataset.sub, muat);
      if (e.target.closest('[data-catat]')) return formKeluarKP(null, muat);
      if (e.target.closest('[data-belum]')) return belumKlas(D, muat);
      if (e.target.closest('[data-xls]')) return unduhPusat(D, e.target.closest('[data-xls]'));
    };
    const muat = () => swr('anggaran.pusat', { tahun: st.tahun }, (d) => { if (!aktif()) return; D = d; $('#isi', el).innerHTML = isiPusat(d, st); pasangTip($('#isi', el)); })
      .catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
    muat();
  }
  function isiPusat(d, st) {
    const t = d.total, kp = d.antre.lpjKP, jalan = d.antre.pengajuan.nominal + d.antre.berjalan.nominal + d.antre.lpjRO.nominal, w = (n) => (t.pagu > 0 ? Math.max(0, Math.min(100, n / t.pagu * 100)).toFixed(2) : 0);
    const kartuCob = (c) => { const s = serapan(c); return '<div class="card agp-cob ' + kls(c.cob) + '"><div class="row between"><b class="agp-cob-n"><i></i>' + c.cob + '</b><span class="small muted">' + (s === null ? 'Pagu belum diisi' : 'Terpakai ' + pct(s)) + '</span></div><span class="lab">Saldo</span><div class="big' + (c.saldo < 0 ? ' bad' : '') + '">' + rp(c.saldo) + '</div>' + meter(c, 'var(--ag-' + kls(c.cob) + ')') + '<div class="agp-dua"><span>Pagu berlaku<b>' + rp(c.pagu) + '</b></span><span>Realisasi<b>' + rp(c.realisasi) + '</b></span></div></div>'; };
    const kabar = [
      !t.pagu ? '<div class="agp-kb warn">' + ic('info', 'sm') + '<span><b>Pagu anggaran pusat ' + d.tahun + ' belum diisi.</b> Isi pagu per mata atau sub mata anggaran agar saldo dapat dihitung.</span><a class="btn sm" href="#/pengaturan/anggaran/pusat">Isi pagu</a></div>' : '',
      kp.n ? '<div class="agp-kb info">' + ic('approve', 'sm') + '<span><b>' + kp.n + ' pertanggungjawaban menunggu Anda</b> senilai ' + rp(kp.nominal) + '. Pilih mata anggarannya saat menyetujui.</span><a class="btn sm" href="#/persetujuan/anggaran">Buka Persetujuan</a></div>' : '',
      d.belum.n ? '<div class="agp-kb warn">' + ic('alert', 'sm') + '<span><b>' + d.belum.n + ' pertanggungjawaban lama belum diklasifikasikan</b> senilai ' + rp(d.belum.nominal) + ', jadi belum mengurangi saldo.</span><button class="btn sm" data-belum>Klasifikasikan</button></div>' : '',
      d.uji.n ? '<div class="agp-kb">' + ic('info', 'sm') + '<span>Angka termasuk <b>data uji</b> ' + rp(d.uji.nominal) + ' (' + d.uji.n + ' catatan). Hilang saat Data Uji dihapus.</span></div>' : ''].join('');
    return '<div class="agp-atas"><div class="agp-hero"><span class="lab">Saldo anggaran pusat ' + d.tahun + '</span><div class="agp-saldo">' + rp(t.saldo) + '</div><p>Pagu berlaku <b>' + rp(t.pagu) + '</b><br>awal ' + rp(t.awal) + ', revisi ' + selisih(t.revisi) + '</p>' +
      '<div class="agp-hm" role="img" aria-label="Terpakai ' + pct(serapan(t)) + '"><i class="r" style="width:' + w(t.realisasi) + '%"></i><i class="p" style="width:' + w(kp.nominal) + '%"></i></div><div class="agp-hl"><span><i class="r"></i>Realisasi <b>' + rp(t.realisasi) + '</b>' + (t.pagu ? ' (' + pct(serapan(t)) + ')' : '') + '</span><span><i class="p"></i>LPJ menunggu KP <b>' + rp(kp.nominal) + '</b></span><span><i></i>Masih berjalan di BO & RO <b>' + rp(jalan) + '</b></span></div>' + (d.kp && d.kp.n ? '<div class="agp-hk">Realisasi BO & RO <b>' + rp(t.realisasi - d.kp.nominal) + '</b>, Kantor Pusat <b>' + rp(d.kp.nominal) + '</b></div>' : '') + '</div>' + d.cob.map(kartuCob).join('') + '</div>' +
      (kabar ? '<div class="agp-kabar">' + kabar + '</div>' : '') +
      '<div class="row between agp-jdl"><h2>Saldo per mata anggaran</h2><div class="seg navy">' + [['', 'Semua'], ['KUR', 'KUR'], ['NON KUR', 'NON KUR']].map((x) => '<button data-cob="' + x[0] + '" class="' + (st.cob === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div><div id="mata">' + kartuMata(d, st.cob) + '</div>' +
      '<div class="agp-grafik"><div class="card pad"><h3>Realisasi per bulan kegiatan</h3>' + grafikBulan(d) + '</div><div class="card pad"><h3>Unit pengguna anggaran terbesar</h3>' + grafikUnit(d) + '</div></div>' +
      '<div class="card mt"><div class="card-h"><h3>Rincian pagu, revisi, dan saldo ' + d.tahun + '</h3><button class="btn sm" data-xls>' + ic('down', 'sm') + 'Unduh Excel</button></div>' + tabelPusat(d) + '</div>';
  }
  function kartuMata(d, cob) {
    const l = d.cob.filter((c) => (!cob || c.cob === cob) && c.mata.length);
    return l.length ? l.map((k) => '<div class="agp-mata">' + k.mata.map((m) => {
      const c = k.cob, s = serapan(m), w = 'var(--ag-' + kls(c) + ')';
      return '<section class="card agp-m ' + kls(c) + '"><header><div>' + pill(c, kls(c)) + '<h3>' + esc(m.mata) + '</h3></div><span class="agp-ps' + (s > 1 ? ' bad' : '') + '">' + (s === null ? '–' : pct(s)) + '<small>terpakai</small></span></header><div class="agp-m-s"><span class="lab">Saldo</span><b class="' + (m.saldo < 0 ? 'bad' : '') + '">' + rp(m.saldo) + '</b></div>' + meter(m, w) + '<div class="small muted agp-m-k">' + (m.pagu || m.realisasi ? 'Realisasi ' + rp(m.realisasi) + ' dari pagu ' + rp(m.pagu) + (m.revisi ? ' (revisi ' + selisih(m.revisi) + ')' : '') : 'Pagu belum diisi') + '</div>' +
        '<ul>' + m.sub.map((u) => { const punya = u.pagu !== 0, ket = punya ? 'terpakai ' + rp(u.realisasi) + ' dari ' + rp(u.pagu) : u.realisasi ? 'terpakai ' + rp(u.realisasi) + (m.bersama.pagu ? ', memakai pagu mata' : ', tanpa pagu') : ''; return '<li><button data-sub="' + esc(u.kode) + '"><span class="n">' + esc(u.nama) + (u.aktif ? '' : ' <small class="muted">nonaktif</small>') + '</span>' + (ket ? '<b class="tab-num' + (punya && u.saldo < 0 ? ' bad' : '') + '">' + (punya ? rp(u.saldo) : '–') + '</b>' : '<span class="small muted">' + (m.bersama.pagu ? 'pagu mata' : 'pagu belum diisi') + '</span>') + (punya ? meter(u, w) : '') + (ket ? '<small>' + ket + '</small>' : '') + '</button></li>'; }).join('') + '</ul></section>';
    }).join('') + '</div>').join('') : '<div class="card pad">' + kosong('Belum ada mata anggaran', 'Tambahkan di Pengaturan → Anggaran.') + '</div>';
  }
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const legenda = '<div class="ag-leg"><span><i style="background:var(--ag-kur)"></i>KUR</span><span><i style="background:var(--ag-non)"></i>NON KUR</span></div>';
  function grafikBulan(d) {
    const b = BLN.map((x, i) => ({ l: x, a: d.bulan.KUR[i], n: d.bulan.NON[i] })), mx = Math.max.apply(null, b.map((x) => x.a + x.n).concat([1]));
    if (mx <= 1) return '<div class="empty small">Belum ada realisasi yang diklasifikasikan</div>';
    const sk = A.Chart.skala(0, mx, 4), atas = sk[sk.length - 1];
    return legenda + '<div class="agp-bt"><div class="sb">' + sk.slice().reverse().map((t) => '<span style="bottom:' + (t / atas * 100) + '%">' + (t ? A.rpPendek(t).replace('Rp ', '') : '0') + '</span>').join('') + '</div><div class="kl">' + sk.map((t) => '<hr style="bottom:' + (t / atas * 100) + '%">').join('') +
      b.map((x) => '<div class="kol" tabindex="0" data-tip="' + esc(x.l + ' ' + d.tahun + '|KUR ' + rp(x.a) + '|NON KUR ' + rp(x.n) + '|Total ' + rp(x.a + x.n)) + '"><div class="tb">' + (x.n ? '<i style="height:' + (x.n / atas * 100).toFixed(2) + '%;background:var(--ag-non)"></i>' : '') + (x.a ? '<i style="height:' + (x.a / atas * 100).toFixed(2) + '%;background:var(--ag-kur)"></i>' : '') + '</div><small>' + x.l + '</small></div>').join('') + '</div></div>';
  }
  function grafikUnit(d) {
    if (!d.unit.length) return '<div class="empty small">Belum ada realisasi yang diklasifikasikan</div>';
    const mx = d.unit[0].nominal;
    return legenda + '<div class="agp-un">' + d.unit.slice(0, 8).map((u) => '<div data-tip="' + esc(u.nama + '|KUR ' + rp(u.kur) + '|NON KUR ' + rp(u.non) + '|' + u.n + (u.unit === 'KP' ? ' pengeluaran' : ' pertanggungjawaban')) + '" tabindex="0"><span>' + esc(u.nama) + '</span><div class="b">' + (u.kur ? '<i style="width:' + (u.kur / mx * 100).toFixed(2) + '%;background:var(--ag-kur)"></i>' : '') + (u.non ? '<i style="width:' + (u.non / mx * 100).toFixed(2) + '%;background:var(--ag-non)"></i>' : '') + '</div><b class="tab-num">' + A.rpPendek(u.nominal) + '</b></div>').join('') + '</div>';
  }
  /** Keterangan mengambang untuk batang grafik (kursor, sentuh, dan fokus papan ketik). */
  function pasangTip(root) {
    let tip = null; const buang = () => { if (tip) { tip.remove(); tip = null; } };
    const buka = (t) => { buang(); const r = t.getBoundingClientRect(), p = t.dataset.tip.split('|'); tip = document.createElement('div'); tip.className = 'agp-tip'; tip.setAttribute('role', 'tooltip'); tip.innerHTML = '<b>' + esc(p[0]) + '</b>' + p.slice(1).map((x) => '<div>' + esc(x) + '</div>').join(''); document.body.appendChild(tip); const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8) + 'px'; };
    $$('[data-tip]', root).forEach((t) => { t.addEventListener('pointerenter', () => buka(t)); t.addEventListener('pointerleave', buang); t.addEventListener('focus', () => buka(t)); t.addEventListener('blur', buang); });
  }
  function barisPusat(d) {
    const r = []; d.cob.forEach((c) => {
      c.mata.forEach((m) => {
        r.push(Object.assign({ _cls: 'agp-tm', cob: c.cob, nama: m.mata, tk: 1 }, pilihAngka(m)));
        if (m.bersama.awal || m.bersama.revisi) r.push({ cob: c.cob, mata: m.mata, nama: 'Pagu tingkat mata (belum dirinci)', tk: 2, awal: m.bersama.awal, revisi: m.bersama.revisi, pagu: m.bersama.pagu, realisasi: null, saldo: null, ket: m.bersama.ket });
        m.sub.forEach((s) => r.push(Object.assign({ cob: c.cob, mata: m.mata, nama: s.nama, kode: s.kode, tk: 2, ket: s.ket }, pilihAngka(s))));
      });
      r.push(Object.assign({ _cls: 'sub', cob: c.cob, nama: 'Total ' + c.cob, tk: 0 }, pilihAngka(c)));
    });
    return r.concat([Object.assign({ _cls: 'sub', cob: '', nama: 'Total anggaran pusat', tk: 0 }, pilihAngka(d.total))]);
  }
  const pilihAngka = (o) => ({ awal: o.awal, revisi: o.revisi, pagu: o.pagu, realisasi: o.realisasi, saldo: o.saldo });
  function tabelPusat(d) {
    const n = (v) => (v ? rp(v) : v === 0 ? '<span class="muted">–</span>' : '');
    return tabel([{ l: 'Mata / sub mata anggaran', f: (r) => (r.tk === 1 ? pill(r.cob, kls(r.cob)) + ' <b>' + esc(r.nama) + '</b>' : r.tk === 2 ? '<span class="agp-ti">' + esc(r.nama) + '</span>' : '<b>' + esc(r.nama) + '</b>') }, { l: 'Pagu awal', n: 1, f: (r) => n(r.awal) }, { l: 'Revisi', n: 1, f: (r) => (r.revisi ? '<span title="' + esc(r.ket || '') + '">' + selisih(r.revisi) + '</span>' : '–') }, { l: 'Pagu berlaku', n: 1, f: (r) => n(r.pagu) }, { l: 'Realisasi', n: 1, f: (r) => n(r.realisasi) }, { l: 'Saldo', n: 1, f: (r) => (r.saldo === null ? '' : !r.pagu && !r.realisasi ? '<span class="muted">–</span>' : '<b class="' + (r.saldo < 0 ? 'bad' : '') + '">' + rp(r.saldo) + '</b>') }, { l: 'Terpakai', n: 1, f: (r) => (r.pagu > 0 && r.realisasi !== null ? pct(r.realisasi / r.pagu) : '–') }], barisPusat(d), { maxH: 640 });
  }
  async function unduhPusat(d, btn) {
    A.sibuk(btn, true);
    try {
      const X = await A.Lib.xlsx(), wb = X.utils.book_new(), ws = X.utils.aoa_to_sheet([['Informasi Anggaran Pusat ' + d.tahun], ['Dibuat ' + A.waktu(new Date().toISOString().slice(0, 19).replace('T', ' ')) + ' oleh ' + A.boot.me.nama], [], ['COB', 'Mata Anggaran', 'Sub Mata Anggaran', 'Pagu Awal', 'Revisi', 'Pagu Berlaku', 'Realisasi', 'Saldo', 'Keterangan Revisi']]
        .concat(barisPusat(d).map((r) => [r.cob, r.tk === 2 ? r.mata : r.nama, r.tk === 2 ? r.nama : r.tk === 1 ? 'TOTAL MATA' : '', r.awal, r.revisi, r.pagu, r.realisasi === null ? '' : r.realisasi, r.saldo === null ? '' : r.saldo, r.ket || ''])));
      ws['!cols'] = [10, 26, 34, 16, 16, 16, 16, 16, 36].map((w) => ({ wch: w })); X.utils.book_append_sheet(wb, ws, 'Anggaran Pusat ' + d.tahun); X.writeFile(wb, 'Anggaran_Pusat_' + d.tahun + '.xlsx');
    } catch (e) { toast(e.message, 'bad'); } finally { A.sibuk(btn, false); }
  }
  /** Tabel LPJ + tombol klasifikasi, dipakai rincian sub dan daftar yang belum diklasifikasikan. */
  function daftarLpj(m, rows, tahun, done, ubah) {
    m.el.addEventListener('click', async (e) => {
      const f = e.target.closest('[data-file]'); if (f) return A.bukaBerkas(f.dataset.file);
      const k = e.target.closest('[data-kl]'); if (!k) return; const r = rows.filter((x) => x.id === k.dataset.kl)[0];
      if (r.jenis === 'KP') return formKeluarKP(r, () => { m.close(); done(); });
      const h = await A.klasifikasiAnggaran({ tahun, unitNama: r.unitNama, judul: r.keperluan, nominal: r.realisasi, pdf: r.pdf, memo: r.memo, klas: r.klas, catatan: false, tombol: ubah ? 'Simpan perubahan' : 'Simpan klasifikasi' }); if (!h) return;
      A.sibuk(k, true); try { await act('anggaran.klasifikasi', { ID_Anggaran: r.id, klasifikasi: h.klasifikasi }); toast('Klasifikasi tersimpan. Saldo diperbarui.', 'good'); m.close(); done(); } catch (er) { toast(er.message, 'bad'); A.sibuk(k, false); }
    });
    return tabel([{ l: 'Kegiatan', f: (r) => tgl(r.tgl, false) }, { l: 'Unit & keperluan', f: (r) => '<span class="t-main">' + esc(r.unitNama) + '</span><div class="t-sub">' + esc(r.keperluan) + '</div>' }, { l: 'Nominal', n: 1, f: (r) => '<b>' + rp(r.nominal) + '</b>' + (r.nominal !== r.realisasi ? '<div class="t-sub">dari ' + (r.jenis === 'KP' ? 'pengeluaran ' : 'LPJ ') + rp(r.realisasi) + '</div>' : '') }, { l: 'Memo', f: (r) => (r.pdf ? '<button class="btn sm" data-file="' + esc(r.pdf) + '">' + ic('doc', 'sm') + esc(r.memo || 'PDF') + '</button>' : esc(r.memo || '–')) }, { l: '', f: (r) => '<button class="btn sm' + (ubah ? '' : ' pri') + '" data-kl="' + esc(r.id) + '">' + (r.jenis === 'KP' ? 'Ubah pengeluaran' : ubah ? 'Ubah klasifikasi' : 'Klasifikasikan') + '</button>' }], rows, { kosong: 'Belum ada realisasi', maxH: 460 });
  }
  function rinciSub(tahun, kode, done) {
    const m = modal({ title: 'Rincian Realisasi', size: 'wide', noFocus: true, body: skel(5) });
    get('anggaran.pusatRinci', { tahun, kode }, { ttl: 0 }).then((d) => { const s = d.sub; $('.modal-h h2', m.el).textContent = s.sub; m.body.innerHTML = '<div class="row between" style="margin-bottom:12px"><span>' + pill(s.cob, kls(s.cob)) + ' ' + esc(s.mata) + '</span><span>' + d.n + ' catatan, total <b>' + rp(d.total) + '</b></span></div>' + daftarLpj(m, d.rows, tahun, done, true); }).catch((e) => { m.body.innerHTML = kosong('Gagal memuat', esc(e.message)); });
  }
  function belumKlas(d, done) {
    const m = modal({ title: 'Belum Diklasifikasikan', size: 'wide', noFocus: true, body: '' });
    m.body.innerHTML = '<p class="small muted" style="margin-top:0">Pertanggungjawaban yang sudah diterima sebelum klasifikasi mata anggaran tersedia.' + (d.belum.n > d.belum.rows.length ? ' Menampilkan ' + d.belum.rows.length + ' dari ' + d.belum.n + '.' : '') + '</p>' + daftarLpj(m, d.belum.rows, d.tahun, done, false);
  }

  // =========================================================== PENGATURAN → ANGGARAN (KP)
  A.aturAnggaran = function (box, bagian) {
    const T = [['mata', 'Mata Anggaran', aturMata], ['pusat', 'Pagu Anggaran Pusat', aturPusat], ['unit', 'Pagu BO & RO', aturUnit]], buka = (k) => {
      const t = T.filter((x) => x[0] === k)[0] || T[0];
      box.innerHTML = '<div class="seg navy">' + T.map((x) => '<button data-s="' + x[0] + '" class="' + (x === t ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div><div id="agIsi" class="mt">' + skel(5) + '</div>';
      $$('[data-s]', box).forEach((b) => (b.onclick = () => { history.replaceState(null, '', '#/pengaturan/anggaran/' + b.dataset.s); buka(b.dataset.s); }));
      const on = $('.seg button.on', box); if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 8;
      t[2]($('#agIsi', box)).catch((e) => { const i = $('#agIsi', box); if (i) i.innerHTML = kosong('Gagal memuat', esc(e.message)); });
    };
    buka(bagian);
  };
  const angkaInp = (v) => (num(v) < 0 ? '-' : '') + (num(v) ? A.ribu(Math.abs(num(v))) : '');
  const rapikan = (i, minus) => { const neg = minus && /^\s*[-−]/.test(i.value), r = i.value.replace(/\D/g, ''); i.value = (neg ? '-' : '') + (r ? A.ribu(r) : ''); };
  const nilaiInp = (i) => { const n = num(i.value.replace(/\D/g, '')); return /^-/.test(i.value) ? -n : n; };
  async function aturMata(box) {
    const l = await get('mataAnggaran.list', {}, { fresh: true }), ulang = () => aturMata(box);
    box.innerHTML = '<div class="row between" style="gap:12px"><p class="small muted" style="margin:0;max-width:70ch">Pilihan yang Anda pakai saat menyetujui pertanggungjawaban BO & RO dan mencatat pengeluaran KP. Sub yang sudah punya pagu atau dipakai klasifikasi tidak dapat dihapus, cukup dinonaktifkan.</p><button class="btn pri" data-baru>' + ic('plus', 'sm') + 'Tambah Mata Anggaran</button></div>' +
      COB.map((c) => { const m = []; l.filter((x) => x.cob === c).forEach((x) => { let g = m.filter((y) => y.n === x.mata)[0]; if (!g) m.push(g = { n: x.mata, s: [] }); g.s.push(x); }); return '<h3 class="agp-jdl2">' + pill(c, kls(c)) + '</h3><div class="ag-mt">' + (m.map((g) => '<div class="card"><div class="card-h"><h3>' + esc(g.n) + '</h3><div class="row"><button class="btn sm" data-nama="' + esc(c + '|' + g.n) + '">Ubah nama</button><button class="btn sm" data-sub1="' + esc(c + '|' + g.n) + '">' + ic('plus', 'sm') + 'Sub</button></div></div><ul>' + g.s.map((x) => '<li class="' + (x.aktif ? '' : 'mati') + '"><span>' + esc(x.sub) + (x.aktif ? '' : ' ' + pill('nonaktif', '')) + '</span><button class="btn sm" data-ubah="' + esc(x.kode) + '">Ubah</button>' + (x.dipakai ? '' : '<button class="icon-btn" data-hapus="' + esc(x.kode) + '" aria-label="Hapus ' + esc(x.sub) + '">' + ic('trash', 'sm') + '</button>') + '</li>').join('') + '</ul></div>').join('') || '<p class="muted small">Belum ada.</p>') + '</div>'; }).join('');
    const form = (x, awal) => {
      const m = modal({ title: x ? 'Ubah Sub Mata Anggaran' : 'Tambah Mata Anggaran', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>', body: '' });
      const f = buatForm([{ k: 'COB', label: 'COB', type: 'opts', req: 1, full: 1, opts: COB.map((c) => [c, c]), onChange: (v, all) => { all.pilih = ''; } },
        { k: 'pilih', label: 'Mata anggaran', type: 'select', req: 1, full: 1, opts: (v) => l.filter((y) => y.cob === v.COB).map((y) => y.mata).filter((y, i, s) => s.indexOf(y) === i).map((y) => [y, y]).concat([['__baru', '+ Mata anggaran baru…']]) },
        { k: 'baru', label: 'Nama mata anggaran baru', req: 1, full: 1, when: (v) => v.pilih === '__baru', ph: 'mis. Beban Pelatihan' },
        { k: 'Sub_Mata_Anggaran', label: 'Sub mata anggaran', req: 1, full: 1 }].concat(x ? [{ k: 'Status', label: 'Status', type: 'select', req: 1, full: 1, opts: [['Aktif', 'Aktif, dapat dipilih'], ['Nonaktif', 'Nonaktif, disembunyikan dari pilihan']] }] : []),
      x ? { COB: x.cob, pilih: x.mata, Sub_Mata_Anggaran: x.sub, Status: x.aktif ? 'Aktif' : 'Nonaktif' } : Object.assign({ COB: 'KUR', pilih: '' }, awal || {}), { picu: ['COB', 'pilih'] });
      m.body.appendChild(f.el);
      $('[data-ok]', m.el).onclick = async (e) => { if (!f.validate()) return; const v = f.values(); A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await act('mataAnggaran.simpan', { Kode: x ? x.kode : '', COB: v.COB, Mata_Anggaran: v.pilih === '__baru' ? v.baru : v.pilih, Sub_Mata_Anggaran: v.Sub_Mata_Anggaran, Status: v.Status || 'Aktif' }, { sesudah: false }); m.close(); toast('Tersimpan.', 'good'); ulang(); } catch (er) { if (er.fields && er.fields.Mata_Anggaran) er.fields[v.pilih === '__baru' ? 'baru' : 'pilih'] = er.fields.Mata_Anggaran; errForm(f, er); A.sibuk(e.tombol, false); } };
    };
    box.onclick = async (e) => {
      const q = (k) => e.target.closest('[data-' + k + ']');
      if (q('baru')) return form(null);
      if (q('sub1')) { const p = q('sub1').dataset.sub1.split('|'); return form(null, { COB: p[0], pilih: p[1] }); }
      if (q('ubah')) return form(l.filter((x) => x.kode === q('ubah').dataset.ubah)[0]);
      if (q('hapus')) { const x = l.filter((y) => y.kode === q('hapus').dataset.hapus)[0]; if (!(await A.konfirmasi('Hapus sub mata anggaran', 'Hapus <b>' + esc(klasTeks(x)) + '</b>?', 'Hapus', true))) return; try { await act('mataAnggaran.hapus', { Kode: x.kode }, { sesudah: false }); toast('Dihapus.', 'good'); ulang(); } catch (er) { toast(er.message, 'bad'); } return; }
      if (q('nama')) {
        const p = q('nama').dataset.nama.split('|'), m = modal({ title: 'Ubah Nama Mata Anggaran', size: 'narrow', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>' }), f = buatForm([{ k: 'baru', label: 'Nama mata anggaran ' + p[0], req: 1, full: 1, help: 'Berlaku untuk semua sub di dalamnya, termasuk riwayat klasifikasi.' }], { baru: p[1] }); m.body.appendChild(f.el);
        $('[data-ok]', m.el).onclick = async (ev) => { if (!f.validate()) return; A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true); try { await act('mataAnggaran.ubahNama', { cob: p[0], lama: p[1], baru: f.values().baru }, { sesudah: false }); m.close(); toast('Nama diperbarui.', 'good'); ulang(); } catch (er) { errForm(f, er); A.sibuk(ev.tombol, false); } };
      }
    };
  }
  const kepalaTahun = (y, ket, cari) => '<div class="row between ag-kt" style="gap:12px;align-items:flex-end"><p class="small muted" style="margin:0;max-width:70ch">' + ket + '</p><div class="row" style="align-items:flex-end;gap:8px">' + (cari ? '<div class="fld"><label>Cari unit</label><input class="inp" id="agCari" placeholder="Nama atau kode"></div>' : '') + '<div class="fld"><label>Tahun</label><select class="inp" id="agTh">' + tahunOpsi(y) + '</select></div></div></div>';
  const barSimpan = '<div class="ag-simpan"><span class="small muted" id="agUbah">Belum ada perubahan</span><button class="btn pri" id="agSv" disabled>Simpan Pagu</button></div>';
  const hitungUbah = (box) => { const n = $$('tr.ubah', box).length; $('#agUbah', box).textContent = n ? n + ' baris diubah, belum disimpan' : 'Belum ada perubahan'; $('#agSv', box).disabled = !n; };
  const gantiTahun = (box, fn) => { $('#agTh', box).onchange = async (e) => { const y = +e.target.value; if ($$('tr.ubah', box).length && !(await A.konfirmasi('Ganti tahun', 'Perubahan yang belum disimpan akan hilang.', 'Ganti tahun', true))) { e.target.value = box._th; return; } box.innerHTML = skel(5); fn(box, y).catch((er) => { box.innerHTML = kosong('Gagal memuat', esc(er.message)); }); }; };
  async function aturPusat(box, th) {
    th = th || thAwal(); const d = await kiniPusat(th, true); box._th = th;
    const isi = (k, o, cls, nama) => '<tr data-k="' + esc(k) + '" class="' + cls + '"><td>' + nama + '</td><td class="n"><input class="inp num" data-i="awal" inputmode="numeric" aria-label="Pagu awal" value="' + angkaInp(o.awal) + '" placeholder="0"></td><td class="n"><input class="inp num" data-i="revisi" aria-label="Revisi" value="' + angkaInp(o.revisi) + '" placeholder="+ / −"></td><td class="n" data-pagu></td><td class="n">' + (o.realisasi === undefined ? '' : o.realisasi ? rp(o.realisasi) : '–') + '</td><td class="n" data-saldo></td><td><input class="inp" data-i="ket" aria-label="Keterangan revisi" value="' + esc(o.ket || '') + '" placeholder="Wajib bila ada revisi">' + (o.pada ? '<div class="t-sub">direvisi ' + tgl(o.pada, false) + ' oleh ' + esc(o.oleh) + '</div>' : '') + '<div class="msg bad small"></div></td></tr>';
    box.innerHTML = kepalaTahun(th, 'Isi <b>pagu awal</b> di tingkat sub mata anggaran, atau di baris "tingkat mata" bila belum dirinci. Bila anggaran berubah di tengah tahun, isi <b>Revisi</b> dengan selisihnya: tambah (mis. 50.000.000) atau kurang (mis. -20.000.000).') +
      '<div class="tbl-wrap mt ag-tw"><table class="tbl ag-pp"><thead><tr><th>Mata / sub mata anggaran</th><th class="n">Pagu awal (Rp)</th><th class="n">Revisi (±Rp)</th><th class="n">Pagu berlaku</th><th class="n">Realisasi</th><th class="n">Saldo</th><th>Keterangan revisi</th></tr></thead><tbody>' +
      d.cob.map((c) => c.mata.map((m) => '<tr class="agp-tm" data-m="' + esc(m.kunci) + '" data-r="' + m.realisasi + '"><td>' + pill(c.cob, kls(c.cob)) + ' <b>' + esc(m.mata) + '</b></td><td class="n" data-ja></td><td class="n" data-jr></td><td class="n" data-jp></td><td class="n">' + rp(m.realisasi) + '</td><td class="n" data-js></td><td></td></tr>' + isi(m.kunci, Object.assign({}, m.bersama, { realisasi: undefined }), 'bsm', '<span class="agp-ti muted">Tingkat mata, belum dirinci</span>') + m.sub.map((s) => isi(s.kode, s, '', '<span class="agp-ti">' + esc(s.nama) + '</span>')).join('')).join('')).join('') +
      '<tr class="sub" data-total><td><b>Total anggaran pusat</b></td><td class="n" data-ja></td><td class="n" data-jr></td><td class="n" data-jp></td><td class="n">' + rp(d.total.realisasi) + '</td><td class="n" data-js></td><td></td></tr></tbody></table></div>' + barSimpan;
    const real = {}; d.cob.forEach((c) => c.mata.forEach((m) => m.sub.forEach((s) => (real[s.kode] = s.realisasi))));
    const v = (tr, k) => { const i = $('[data-i="' + k + '"]', tr); return k === 'ket' ? i.value.trim() : nilaiInp(i); };
    const hitung = () => {
      let T = { a: 0, r: 0 }, M = null, g = null; const tutup = () => { if (M) tulis(M, g, +M.dataset.r); };
      const tulis = (tr, o, r) => { $('[data-ja]', tr).textContent = o.a ? rp(o.a) : '–'; $('[data-jr]', tr).textContent = o.r ? selisih(o.r) : '–'; $('[data-jp]', tr).textContent = o.a + o.r ? rp(o.a + o.r) : '–'; const s = o.a + o.r - r; $('[data-js]', tr).innerHTML = '<b class="' + (s < 0 ? 'bad' : '') + '">' + rp(s) + '</b>'; };
      $$('tbody tr', box).forEach((tr) => {
        if (tr.dataset.m) { tutup(); M = tr; g = { a: 0, r: 0 }; return; } if (!tr.dataset.k) return;
        const a = v(tr, 'awal'), r = v(tr, 'revisi'); g.a += a; g.r += r; T.a += a; T.r += r; $('[data-pagu]', tr).textContent = a + r ? rp(a + r) : '–';
        if (real[tr.dataset.k] !== undefined) { const s = a + r - real[tr.dataset.k]; $('[data-saldo]', tr).innerHTML = a + r || real[tr.dataset.k] ? '<b class="' + (s < 0 ? 'bad' : '') + '">' + rp(s) + '</b>' : '–'; }
      });
      tutup(); tulis($('[data-total]', box), T, d.total.realisasi);
    };
    const awal = (tr) => JSON.stringify([v(tr, 'awal'), v(tr, 'revisi'), v(tr, 'ket')]); $$('tr[data-k]', box).forEach((tr) => (tr._a = awal(tr))); hitung();
    $('table', box).oninput = (e) => { const i = e.target; if (i.dataset.i === 'awal') rapikan(i); if (i.dataset.i === 'revisi') rapikan(i, true); const tr = i.closest('tr'); tr.classList.toggle('ubah', awal(tr) !== tr._a); tr.classList.remove('salah'); $('.msg', tr).textContent = ''; hitung(); hitungUbah(box); };
    gantiTahun(box, aturPusat);
    $('#agSv', box).onclick = async (e) => {
      const rows = $$('tr.ubah', box).map((tr) => ({ kunci: tr.dataset.k, awal: v(tr, 'awal'), revisi: v(tr, 'revisi'), ket: v(tr, 'ket') })), btn = e.currentTarget;
      A.sibuk(btn, true);
      try { await act('paguPusat.simpan', { tahun: th, rows }, { sesudah: false }); toast('Pagu anggaran pusat ' + th + ' tersimpan.', 'good'); await aturPusat(box, th); }
      catch (er) { Object.keys(er.fields || {}).forEach((k) => { const tr = $$('tr[data-k]', box).filter((x) => x.dataset.k === k)[0]; if (tr) { tr.classList.add('salah'); $('.msg', tr).textContent = er.fields[k]; } }); const s = $('tr.salah', box); if (s) s.scrollIntoView({ block: 'center' }); toast(er.message, 'bad'); A.sibuk(btn, false); }
    };
  }
  async function aturUnit(box, th) {
    th = th || thAwal(); const d = await get('pagu.list', { tahun: th }, { fresh: true, solo: true }); box._th = th;
    const ros = d.rows.filter((r) => r.level === 'RO'), urut = ros.reduce((l, r) => l.concat([r], d.rows.filter((x) => x.level === 'BO' && x.ro === r.unit)), []); d.rows.forEach((r) => { if (urut.indexOf(r) < 0) urut.push(r); });
    box.innerHTML = kepalaTahun(th, 'Satu pagu per unit untuk <b>' + esc(d.mata) + '</b>. Baris RO adalah anggaran Regional Office sendiri, diikuti BO binaannya. Pengajuan yang melebihi sisa pagu ditolak otomatis.', true) +
      '<div class="tbl-wrap mt ag-tw"><table class="tbl ag-pu"><thead><tr><th>Unit</th><th class="n">Pagu ' + th + ' (Rp)</th><th class="n">Terpakai & diajukan</th><th class="n">Sisa</th></tr></thead><tbody>' + urut.map((r) => '<tr data-u="' + esc(r.unit) + '" data-c="' + esc((r.nama + ' ' + r.unit).toLowerCase()) + '" data-t="' + r.terpakai + '" class="' + (r.level === 'RO' ? 'pagu-ro' : '') + '"><td><b>' + esc(r.nama) + '</b>' + (r.level === 'RO' ? ' ' + pill('RO', 'navy') : '') + '<div class="t-sub">' + esc(r.unit) + '</div></td><td class="n"><input class="inp num" inputmode="numeric" aria-label="Pagu ' + esc(r.nama) + '" value="' + angkaInp(r.pagu) + '" placeholder="0"></td><td class="n">' + rp(r.terpakai) + '</td><td class="n" data-sisa></td></tr>').join('') + '<tr class="sub" data-total><td><b>Total</b></td><td class="n"></td><td class="n"></td><td class="n"></td></tr></tbody></table></div>' + barSimpan;
    const hitung = () => { let p = 0, t = 0; $$('tr[data-u]', box).forEach((tr) => { const v = nilaiInp($('input', tr)), k = +tr.dataset.t; p += v; t += k; $('[data-sisa]', tr).innerHTML = v || k ? '<b class="' + (v - k < 0 ? 'bad' : '') + '">' + rp(v - k) + '</b>' : '–'; }); const x = $$('[data-total] td', box); x[1].innerHTML = '<b>' + rp(p) + '</b>'; x[2].innerHTML = '<b>' + rp(t) + '</b>'; x[3].innerHTML = '<b>' + rp(p - t) + '</b>'; };
    $$('tr[data-u]', box).forEach((tr) => (tr._a = nilaiInp($('input', tr)))); hitung();
    $('table', box).oninput = (e) => { rapikan(e.target); const tr = e.target.closest('tr'); tr.classList.toggle('ubah', nilaiInp(e.target) !== tr._a); hitung(); hitungUbah(box); };
    $('#agCari', box).oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('tr[data-u]', box).forEach((tr) => (tr.hidden = !!q && tr.dataset.c.indexOf(q) < 0)); };
    gantiTahun(box, aturUnit);
    $('#agSv', box).onclick = async (e) => { const rows = $$('tr.ubah', box).map((tr) => ({ unit: tr.dataset.u, pagu: nilaiInp($('input', tr)) })), btn = e.currentTarget; A.sibuk(btn, true); try { await act('pagu.simpan', { tahun: th, rows }, { sesudah: false }); toast(rows.length + ' pagu tersimpan.', 'good'); await aturUnit(box, th); } catch (er) { toast(er.message, 'bad'); A.sibuk(btn, false); } };
  }
})();
