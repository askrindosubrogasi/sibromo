/* SiBroMo 3.2 — Monitoring Rekonsiliasi.
   KP: seluruh BO; RO: BO binaan; BO: unit sendiri. Ringkasan, permintaan bantuan, filter, tabel, Tanggapi (riwayat + ubah status), Ekspor Excel. */
(function () {
  'use strict';
  const A = window.App, { ic, esc, $, $$, num, rp, tgl, tglS, waktu, toast, swr, get, act, kosong, skel, stPill } = A;
  const peran = () => A.boot.me.role;
  const STATUS = ['Baru', 'Perlu Bantuan RO', 'Perlu Bantuan KP', 'Dalam Tindak Lanjut', 'Selesai'];
  const LABEL_PILIHAN = { 'Perlu Bantuan RO': 'Minta bantuan RO', 'Perlu Bantuan KP': 'Minta bantuan KP', 'Dalam Tindak Lanjut': 'Dalam tindak lanjut', Selesai: 'Selesai' };
  const kartu = (lab, val, sub, ikon, kls, status) => '<button type="button" class="card rk-kpi ' + (kls || '') + '"' + (status !== undefined ? ' data-st="' + esc(status) + '"' : '') + '><span class="rk-kpi-ik">' + ic(ikon) + '</span><span class="lab">' + lab + '</span><b class="big">' + val + '</b><span class="sub">' + sub + '</span></button>';
  const awalSt = () => ({ q: '', ro: '', bo: '', status: '', dari: '', sampai: '', hal: 1 });
  const parameter = (st) => ({ q: st.q, ro: st.ro, bo: st.bo, status: st.status, dari: st.dari, sampai: st.sampai });

  A.pages.rekon = {
    judul: 'Monitoring Rekonsiliasi',
    muat: () => { const st = A.store.get('st_rekon', awalSt()); return [['rekon.list', parameter(st)]]; },
    async render(el, args, aktif) {
      const r = peran(), st = Object.assign(awalSt(), A.store.get('st_rekon', {})), simpan = () => A.store.set('st_rekon', st);
      const sub = { KP: 'Hasil rekonsiliasi seluruh BO beserta Berita Acara. Tanggapi permintaan bantuan tindak lanjut dari BO dan RO.', RO: 'Hasil rekonsiliasi BO binaan. Tinjau hasil yang baru masuk dan tanggapi permintaan bantuan.', BO: 'Hasil rekonsiliasi unit Anda beserta tanggapan RO dan KP. Hasil baru berasal dari form Realisasi Kegiatan.' }[r];
      el.innerHTML = '<div class="page-h"><div><h1>Monitoring Rekonsiliasi</h1><p>' + sub + '</p></div><div class="acts"><button class="btn" id="xls">' + ic('down', 'sm') + 'Ekspor Excel</button></div></div>' +
        '<div class="grid g4 kpis" id="kpi">' + skel(1) + '</div><div id="bantuan"></div>' +
        '<div class="card mt"><div class="filters"><div class="fld" style="flex:1;min-width:220px"><label>Cari</label><input class="inp" id="q" placeholder="Debitur, No. CL, BO, PIC" value="' + esc(st.q) + '"></div>' + A.filterUnitHtml(st, { produk: false }) +
        '<div class="fld"><label>Status</label><select class="inp" id="sts"><option value="">Semua status</option>' + STATUS.map((s) => '<option' + (st.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' +
        '<div class="fld"><label>Dari</label><input class="inp" type="date" id="dari" value="' + esc(st.dari) + '"></div><div class="fld"><label>Sampai</label><input class="inp" type="date" id="sampai" value="' + esc(st.sampai) + '"></div>' +
        '<div class="fld"><label>&nbsp;</label><button class="btn ghost" id="reset">' + ic('refresh', 'sm') + 'Reset</button></div></div><div id="isi">' + skel(6) + '</div></div>';
      let data = null;
      const muat = () => swr('rekon.list', parameter(st), (d) => { if (!aktif()) return; data = d; tulis(d); }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = kosong('Gagal memuat', esc(e.message)); });
      const ubah = () => { st.hal = 1; simpan(); muat(); };
      A.ikatFilter(el, st, ubah);
      $('#q', el).oninput = A.debounce((e) => { st.q = e.target.value.trim(); ubah(); }, 350);
      $('#sts', el).onchange = (e) => { st.status = e.target.value; ubah(); };
      $('#dari', el).onchange = (e) => { st.dari = e.target.value; ubah(); };
      $('#sampai', el).onchange = (e) => { st.sampai = e.target.value; ubah(); };
      $('#reset', el).onclick = () => { Object.assign(st, awalSt()); simpan(); A.route(); };
      $('#kpi', el).onclick = (e) => { const b = e.target.closest('[data-st]'); if (!b) return; st.status = st.status === b.dataset.st ? '' : b.dataset.st; $('#sts', el).value = st.status; ubah(); };
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-tanggapi]'), dk = e.target.closest('[data-dok]'), fb = e.target.closest('[data-fokus]');
        if (t) { e.stopPropagation(); bukaDetail(t.dataset.tanggapi, muat); }
        else if (dk) { e.stopPropagation(); A.bukaBerkas(dk.dataset.dok); }
        else if (fb) { st.status = fb.dataset.fokus; $('#sts', el).value = st.status; ubah(); }
      });
      $('#xls', el).onclick = () => ekspor(data);

      function tulis(d) {
        const g = d.ringkas, kp = r === 'KP', ro = r === 'RO';
        $('#kpi', el).innerHTML =
          kartu('Jumlah rekonsiliasi', g.jumlah, g.unit + (r === 'BO' ? ' unit' : ' kantor cabang'), 'rekon', 'aksen') +
          kartu('Potensi recoveries', '<small>Rp</small> ' + A.ribu(g.potensi), 'dari hasil rekonsiliasi', 'money') +
          (kp ? kartu('Perlu bantuan KP', g.bantuanKP, 'menunggu tanggapan KP', 'lifebuoy', g.bantuanKP ? 'bahaya' : '', 'Perlu Bantuan KP')
            : ro ? kartu('Perlu bantuan RO', g.bantuanRO, 'permintaan dari BO binaan', 'lifebuoy', g.bantuanRO ? 'bahaya' : '', 'Perlu Bantuan RO')
              : kartu('Menunggu tanggapan', g.bantuanRO + g.bantuanKP, 'permintaan bantuan Anda', 'lifebuoy', '', '')) +
          (r === 'BO' ? kartu('Selesai', g.selesai, 'sudah ditutup RO/KP', 'check', '', 'Selesai') : kartu('Belum ditinjau RO', g.baru, 'status Baru', 'hourglass', g.baru && ro ? 'waspada' : '', 'Baru'));
        $$('[data-st]', $('#kpi', el)).forEach((b) => b.classList.toggle('on', !!st.status && b.dataset.st === st.status));
        const bt = d.bantuan || [];
        $('#bantuan', el).innerHTML = bt.length && r !== 'BO' ? '<button type="button" class="rk-alert mt" data-fokus="' + (kp ? 'Perlu Bantuan KP' : 'Perlu Bantuan RO') + '">' + ic('lifebuoy') + '<span><b>' + bt.length + ' permintaan bantuan tindak lanjut' + (kp ? ' menunggu KP.' : ' dari BO binaan.') + '</b> ' +
          bt.map((x) => esc(x.unit) + ', ' + esc(x.debitur)).join('; ') + '</span></button>' : '';
        const per = 25, hal = Math.min(st.hal, Math.max(1, Math.ceil(d.rows.length / per))), rows = d.rows.slice((hal - 1) * per, hal * per).map((x) => Object.assign({ _cls: x.perluSaya ? 'rk-perlu' : '' }, x));
        $('#isi', el).innerHTML = A.tabel([
          { l: 'Tanggal', f: (x) => '<div><b>' + tglS(x.Tanggal_Rekon) + '</b><div class="t-sub mono">' + esc(x.ID_Rekon) + '</div></div>' },
          { l: 'Kantor cabang', cls: 'rk-unit', f: (x) => '<div>' + esc(x.Nama_Unit) + '<div class="t-sub">' + esc(x.Nama_PIC || '') + (r === 'KP' && x.Nama_RO ? ' · ' + esc(x.Nama_RO) : '') + '</div></div>' },
          { l: 'Debitur', cls: 'rk-deb', f: (x) => '<div><span class="t-main">' + esc(x.Nama_Debitur) + '</span><div class="t-sub mono">' + esc(x.Nomor_CL) + '</div></div>' },
          { l: 'Potensi recoveries', n: 1, f: (x) => '<b>' + rp(x.Potensi_Recoveries) + '</b>' },
          { l: 'Tindak lanjut', cls: 'rk-tl', f: (x) => '<div class="rk-tl-isi"><div class="rk-klip">' + esc(x.Tindak_Lanjut || '—') + '</div>' + (x.Catatan_Bantuan && /Perlu Bantuan/.test(x.Status_Monitor) ? '<div class="rk-catatan">' + ic('lifebuoy', 'sm') + '<span>' + esc(x.Catatan_Bantuan) + '</span></div>' : '') +
            (x.Tanggapan_Terakhir ? '<div class="rk-catatan">' + ic('msg', 'sm') + '<span><b>' + esc(String(x.Tanggapan_Oleh || '').replace(/^.*\((\w+)\)$/, '$1')) + ':</b> ' + esc(x.Tanggapan_Terakhir) + '</span></div>' : '') + '</div>' },
          { l: 'Dokumen', f: (x) => (x.Jml_Dokumen ? '<button type="button" class="rk-pdf" data-dok="' + esc(String(x.Dokumen_BA || x.PDF_BA).split(',')[0]) + '" title="Buka Berita Acara" aria-label="Buka Berita Acara ' + esc(x.Nama_Debitur) + '">' + ic('doc') + (x.Jml_Dokumen > 1 ? '<small>' + x.Jml_Dokumen + '</small>' : '') + '</button>' : '<span class="muted">—</span>') },
          { l: 'Status', f: (x) => stPill(x.Status_Monitor) },
          { l: 'Aksi', f: (x) => '<button type="button" class="btn sm' + (x.perluSaya ? ' pri' : '') + '" data-tanggapi="' + esc(x.ID_Rekon) + '">' + ic('reply', 'sm') + (r === 'BO' ? 'Lihat' : 'Tanggapi') + '</button>' }
        ], rows, {
          kelas: 'rk-tabel',
          kosong: st.status || st.q || st.dari || st.sampai || st.bo || st.ro ? 'Tidak ada data yang cocok dengan filter' : 'Belum ada hasil rekonsiliasi',
          kosongKet: r === 'BO' ? 'Ajukan jadwal dengan tujuan Rekonsiliasi, lalu isi Hasil Rekonsiliasi saat mengisi realisasinya.' : 'Hasil rekonsiliasi muncul di sini setelah BO mengisi realisasi kunjungan bertujuan Rekonsiliasi.',
          kosongAksi: r === 'BO' && !st.status ? '<a class="btn pri" href="#/jadwal/baru">' + ic('plus', 'sm') + 'Buat Rencana</a>' : ''
        }) + (d.rows.length > per ? A.pager(d.rows.length, hal, per, (h) => { st.hal = h; simpan(); tulis(d); $('#isi', el).scrollIntoView({ block: 'start', behavior: 'smooth' }); }) : '');
      }
      muat();
      if (args[0]) setTimeout(() => bukaDetail(args[0], muat), 50);
    }
  };

  /** Panel detail + riwayat + tanggapan. */
  async function bukaDetail(id, segarkan) {
    const m = A.modal({ title: 'Rekonsiliasi', size: 'wide', body: skel(5), foot: false });
    let d;
    try { d = await get('rekon.get', { id }, { fresh: true, solo: true }); } catch (e) { m.body.innerHTML = kosong('Tidak dapat dibuka', esc(e.message)); return; }
    const x = d.rekon, r = peran(), pil = d.pilihan || [];
    $('h2', m.el).textContent = x.Nama_Debitur;
    const kv = (k, v) => '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>';
    const riwayat = d.tanggapan.length ? '<ol class="rk-riwayat">' + d.tanggapan.map((t) => '<li><span class="rk-av ' + esc(t.Peran) + '">' + esc(t.Peran) + '</span><div><div class="rk-rw-h"><b>' + esc(t.Nama) + '</b><span class="muted small">' + esc(waktu ? waktu(t.Dibuat_Pada) : t.Dibuat_Pada) + '</span>' +
      (t.Status_Sesudah !== t.Status_Sebelum ? '<span class="small">' + esc(t.Status_Sebelum) + ' → ' + stPill(t.Status_Sesudah) + '</span>' : '') + '</div><p>' + esc(t.Pesan) + '</p></div></li>').join('') + '</ol>' : '<p class="muted small" style="margin:0">Belum ada tanggapan.</p>';
    m.body.innerHTML = '<div class="rk-det-h"><div><div class="mono small muted">' + esc(x.Nomor_CL) + ' · ' + esc(x.ID_Rekon) + '</div><div class="small">' + esc(x.Nama_Unit) + (x.Nama_RO ? ' · ' + esc(x.Nama_RO) : '') + ' · PIC ' + esc(x.Nama_PIC || '') + '</div></div>' + stPill(x.Status_Monitor) + '</div>' +
      '<div class="kv mt">' + kv('Tanggal rekonsiliasi', tgl(x.Tanggal_Rekon)) + kv('Potensi recoveries', '<b>' + rp(x.Potensi_Recoveries) + '</b><div class="small muted">' + esc(A.terbilang(x.Potensi_Recoveries)) + '</div>') +
      kv('Tujuan kunjungan', esc(d.jadwal ? d.jadwal.Tujuan : '—')) + kv('Hasil penagihan', esc(d.realisasi ? d.realisasi.Hasil_Penagihan + (num(d.realisasi.Nominal_Tertagih) ? ' · ' + rp(d.realisasi.Nominal_Tertagih) : '') : '—')) + '</div>' +
      '<div class="box mt"><div class="k small muted">Tindak lanjut</div><div>' + esc(x.Tindak_Lanjut || (d.realisasi && d.realisasi.Tindak_Lanjut) || '—') + '</div>' + (d.realisasi && d.realisasi.Hasil_Kunjungan ? '<div class="k small muted mt-s">Hasil kunjungan</div><div>' + esc(d.realisasi.Hasil_Kunjungan) + '</div>' : '') + '</div>' +
      (x.Catatan_Bantuan ? '<div class="rk-minta mt">' + ic('lifebuoy', 'sm') + '<div><b>Permintaan bantuan ' + esc(x.Bantuan) + ' dari BO</b><div>' + esc(x.Catatan_Bantuan) + '</div></div></div>' : '') +
      (x.Mitra_Bank ? '<div class="box mt small">Data mitra ' + esc(x.Mitra_Bank) + ' · ' + esc(x.Periode_Data || '') + ' · status ' + esc(x.Status_Rekon || '—') + (num(x.Selisih_Nominal) ? ' · selisih ' + rp(x.Selisih_Nominal) : '') + (x.Penyebab ? ' · ' + esc(x.Penyebab) : '') + '</div>' : '') +
      '<h3 class="mt">Berita Acara (' + x.dokumen.length + ')</h3><div class="rk-dok-l">' + x.dokumen.map((f, i) => '<button type="button" class="btn sm" data-dok="' + esc(f) + '">' + ic('doc', 'sm') + 'Berita Acara ' + (i + 1) + '</button>').join('') + '</div>' +
      '<h3 class="mt">Riwayat tanggapan</h3>' + riwayat +
      '<form class="rk-form mt" id="rkF"><label for="rkPesan"><b>' + (r === 'BO' ? 'Balas / tambah informasi' : 'Tanggapan ' + r) + '</b></label><textarea class="inp" id="rkPesan" rows="3" maxlength="2000" placeholder="' + (r === 'BO' ? 'mis. Debitur sudah membayar termin pertama.' : 'mis. Lanjutkan penagihan sesuai jadwal pembayaran.') + '"></textarea>' +
      '<div class="rk-pil" role="radiogroup" aria-label="Status setelah tanggapan"><span class="small muted">Status setelah dikirim:</span><button type="button" class="on" data-s="">' + (r === 'BO' ? 'Tetap ' : 'Otomatis ') + '</button>' + pil.filter((s) => s !== x.Status_Monitor).map((s) => '<button type="button" data-s="' + esc(s) + '">' + esc(LABEL_PILIHAN[s] || s) + '</button>').join('') + '</div>' +
      '<div class="msg bad small" id="rkMsg"></div><div class="row" style="justify-content:flex-end;gap:8px"><a class="btn ghost" href="#/jadwal/' + esc(x.ID_Jadwal) + '">Lihat jadwal</a><button class="btn pri" id="rkKirim">' + ic('send', 'sm') + 'Kirim tanggapan</button></div></form>';
    const otomatis = r === 'RO' && (x.Status_Monitor === 'Baru' || x.Status_Monitor === 'Perlu Bantuan RO') || r === 'KP' && x.Status_Monitor === 'Perlu Bantuan KP' ? 'Dalam tindak lanjut' : (r === 'BO' && x.Status_Monitor === 'Selesai' ? 'Dibuka lagi' : 'Tetap ' + x.Status_Monitor.toLowerCase());
    $('[data-s=""]', m.body).textContent = otomatis;
    let pilihan = '';
    m.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-s]'), dk = e.target.closest('[data-dok]');
      if (b) { pilihan = b.dataset.s; $$('[data-s]', m.body).forEach((y) => { y.classList.toggle('on', y === b); y.setAttribute('aria-checked', String(y === b)); }); }
      if (dk) A.bukaBerkas(dk.dataset.dok);
    });
    $('#rkF', m.body).onsubmit = async (e) => {
      e.preventDefault(); const pesan = $('#rkPesan', m.body).value.trim(), btn = $('#rkKirim', m.body);
      if (pesan.length < 3) { $('#rkMsg', m.body).textContent = 'Tulis tanggapan (min. 3 karakter).'; $('#rkPesan', m.body).focus(); return; }
      A.sibuk(btn, true);
      try {
        const res = await act('rekon.tanggapi', { id: x.ID_Rekon, pesan, status: pilihan }, { ke: 'rekon' });
        toast(res && res.rekon ? 'Tanggapan terkirim. Status: ' + res.rekon.Status_Monitor + '.' : 'Tanggapan terkirim.', 'good');
        m.close(); if (segarkan) segarkan();
      } catch (er) { $('#rkMsg', m.body).textContent = er.message; A.sibuk(btn, false); }
    };
  }

  async function ekspor(d) {
    if (!d || !d.rows.length) { toast('Tidak ada data untuk diekspor.', 'bad'); return; }
    try {
      const X = await A.Lib.xlsx(), wb = X.utils.book_new();
      const ws = X.utils.json_to_sheet(d.rows.map((x) => ({ Tanggal: x.Tanggal_Rekon, ID: x.ID_Rekon, RO: x.Nama_RO, 'Kantor Cabang': x.Nama_Unit, PIC: x.Nama_PIC, Debitur: x.Nama_Debitur, 'Nomor CL': x.Nomor_CL,
        'Potensi Recoveries': num(x.Potensi_Recoveries), 'Tindak Lanjut': x.Tindak_Lanjut, 'Permintaan Bantuan': x.Bantuan === 'Tidak' ? '' : x.Bantuan + ': ' + (x.Catatan_Bantuan || ''), Status: x.Status_Monitor,
        'Tanggapan Terakhir': x.Tanggapan_Terakhir ? x.Tanggapan_Oleh + ': ' + x.Tanggapan_Terakhir : '', 'Jumlah Dokumen BA': x.Jml_Dokumen })));
      ws['!cols'] = [12, 22, 18, 22, 20, 28, 16, 18, 40, 40, 18, 40, 10].map((w) => ({ wch: w }));
      X.utils.book_append_sheet(wb, ws, 'Rekonsiliasi');
      X.writeFile(wb, 'Monitoring_Rekonsiliasi_' + A.today() + '.xlsx');
    } catch (e) { toast('Gagal membuat Excel: ' + e.message, 'bad'); }
  }
  A.bukaRekon = bukaDetail;
})();
