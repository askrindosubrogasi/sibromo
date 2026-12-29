/* SiBroMo 3.0 — halaman operasional: Jadwal Kegiatan, Realisasi (foto EXIF/OCR + peta GPS + rekonsiliasi), Input Recoveries Harian,
   Pipeline Recoveries, Anggaran. */
(function () {
  'use strict';
  const A = window.App, { ic, esc, $, $$, num, rp, M, Mn, pct, tgl, tglS, today, addD, pd, ds, pill, stPill, katPill, swr, get, act, toast, modal, kosong, skel, tabel, buatForm } = A;
  const isBO = () => A.boot.me.role === 'BO';
  // KP & RO mencatat kegiatan unitnya sendiri tanpa approval; BO mengajukan ke RO.
  const langsung = () => A.boot.me.role === 'KP' || A.boot.me.role === 'RO';
  const milik = (j) => j && j.Kode_Unit === A.boot.me.unit;
  const lblBuat = () => (isBO() ? 'Buat Rencana' : 'Tambah Kegiatan');
  // Produk yang pipeline & jadwalnya dicatat per cabang bank: KUR (semua bank), PEN, AKK → isian Nama Cabang Bank, No. CL opsional. Samakan dengan produkCabangBank_() di Pipeline.gs.
  const cabangBank = (kode) => { const p = A.prod(kode); return (p ? !/^NON/i.test(p.Kategori) : /^KUR/.test(kode)) || ['PEN', 'AKK'].indexOf(kode) > -1; };
  const kelompok = (kode) => (!kode ? '' : cabangBank(kode) ? 'bank' : 'debitur');
  /** Dipanggil saat Produk berganti: isian nama & CL tiap kelompok disimpan terpisah agar nama debitur tidak terbawa menjadi nama cabang bank. */
  function pemisahKelompok(kode0) {
    let kel = kelompok(kode0); const draf = {};
    return (kode, v) => { const k = kelompok(kode); if (k === kel) return; if (kel) draf[kel] = [v.Nama_Debitur, v.Nomor_CL]; const s = draf[k] || []; v.Nama_Debitur = s[0] || ''; v.Nomor_CL = s[1] || ''; kel = k; };
  }
  const prodOpsi = () => (A.boot.produk || []).filter((p) => p.Produk_Code !== 'KUR').map((p) => [p.Produk_Code, p.Nama_Produk]);
  const tujuanOpsi = () => (A.boot.tujuan || []).map((t) => [t.Nama, t.Nama]);
  const wajibTarget1 = (t) => { const x = (A.boot.tujuan || []).filter((y) => y.Nama === t)[0]; return x ? String(x.Wajib_Target).toUpperCase() === 'YA' : /penagihan|negosiasi|agunan/i.test(t || ''); };
  const wajibTarget = (t) => String(t || '').split(/\s*,\s*/).filter(String).some(wajibTarget1);
  const libur = () => { const m = {}; (A.boot.libur || []).forEach((x) => (m[x[0]] = x[1])); return m; };
  function errForm(f, e) { if (e.fields) f.errors(e.fields); toast(e.message, 'bad'); }
  const senin = (s) => { const d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ds(d); };
  const rentangJadwal = (st) => (st.view === 'daftar' ? { dari: st.mulai, sampai: addD(st.mulai, 6) } : (() => { const a = pd(st.bulan + '-01'); const s = senin(ds(a)); const b = new Date(a); b.setMonth(b.getMonth() + 1); b.setDate(0); return { dari: s, sampai: addD(senin(ds(b)), 6) }; })());

  // =========================================================== PETA (Leaflet + OSM, tanpa API key)
  /** Pemilih titik: klik/geser pin, cari alamat, lokasi saya. o.onPick(lat,lng,sumber) */
  async function peta(box, o) {
    box.innerHTML = '<div class="row" style="margin-bottom:8px"><input class="inp" placeholder="Cari alamat / tempel link Google Maps" data-q style="flex:1;min-width:180px"><button type="button" class="btn sm" data-cari>' + ic('search', 'sm') + 'Cari</button><button type="button" class="btn sm" data-gps>' + ic('gps', 'sm') + 'Ambil lokasi saya</button></div><div class="map' + (o.tall ? ' tall' : '') + '"></div><div class="small muted mt-s" data-info>' + (o.lat ? 'Titik: ' + (+o.lat).toFixed(5) + ', ' + (+o.lng).toFixed(5) : 'Ketuk peta untuk menentukan titik.') + '</div>';
    let L; try { L = await A.Lib.leaflet(); } catch (e) { $('.map', box).innerHTML = '<div class="empty small">Peta tidak dapat dimuat (offline). Koordinat tetap bisa dari foto/GPS.</div>'; return { set() { } }; }
    const el = $('.map', box), c = o.lat ? [+o.lat, +o.lng] : [-2.5, 118], map = L.map(el, { zoomControl: true, attributionControl: true }).setView(c, o.lat ? 16 : 4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    let mk = null, ref = null;
    if (o.ref && o.ref[0]) ref = L.circleMarker(o.ref, { radius: 7, color: '#EF7F26', fillOpacity: 0.8 }).addTo(map).bindTooltip('Titik rencana');
    const set = (lat, lng, sumber, diam) => {
      if (!mk) { mk = L.marker([lat, lng], { draggable: true }).addTo(map); mk.on('dragend', () => { const p = mk.getLatLng(); set(p.lat, p.lng, 'Pilih di Peta', true); }); } else mk.setLatLng([lat, lng]);
      if (!diam) map.setView([lat, lng], 16);
      const jr = o.ref && o.ref[0] ? map.distance([lat, lng], o.ref) : null;
      $('[data-info]', box).innerHTML = 'Titik: <b>' + lat.toFixed(5) + ', ' + lng.toFixed(5) + '</b> · Sumber: <b>' + esc(sumber) + '</b>' + (jr !== null ? ' · Jarak ke rencana <b class="' + (jr > (+(A.boot.cfg.AMBANG_GPS_M || 1000)) ? 'bad' : 'good') + '">' + Math.round(jr) + ' m</b>' : '');
      if (o.onPick) o.onPick(lat, lng, sumber);
    };
    if (o.lat) set(+o.lat, +o.lng, o.sumber || 'Tersimpan', true);
    map.on('click', (e) => set(e.latlng.lat, e.latlng.lng, 'Pilih di Peta', true));
    $('[data-gps]', box).onclick = () => { if (!navigator.geolocation) return toast('Perangkat tidak mendukung GPS.', 'bad'); toast('Mengambil lokasi…'); navigator.geolocation.getCurrentPosition((p) => set(p.coords.latitude, p.coords.longitude, 'GPS HP'), (e) => toast('Lokasi tidak tersedia: ' + e.message, 'bad'), { enableHighAccuracy: true, timeout: 12000 }); };
    const cari = async () => {
      const q = $('[data-q]', box).value.trim(); if (!q) return;
      const m = q.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || q.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || q.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || q.match(/^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/);
      if (m) { set(+m[1], +m[2], o.sumberLink || 'Pilih di Peta'); if (o.onLink) o.onLink(q); return; }
      try { const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q)); const j = await r.json(); if (j[0]) set(+j[0].lat, +j[0].lon, 'Pilih di Peta'); else toast('Alamat tidak ditemukan.', 'bad'); } catch (e) { toast('Pencarian alamat gagal.', 'bad'); }
    };
    $('[data-cari]', box).onclick = cari; $('[data-q]', box).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); cari(); } };
    setTimeout(() => map.invalidateSize(), 200);
    return { set, map };
  }
  A.peta = peta;

  // =========================================================== JADWAL KEGIATAN
  A.pages.jadwal = {
    judul: 'Jadwal Kegiatan',
    async render(el, args, aktif) {
      if (args[0] === 'baru') return formJadwal(el, null);
      if (args[0] && args[0] !== 'baru') { A.pages.jadwal.render(el, [], aktif); return detailJadwal(args[0]); }
      const me = A.boot.me, st = A.store.get('st_jadwal', { view: 'daftar', status: '', mulai: senin(today()), ro: '', bo: '', bulan: today().slice(0, 7) });
      if (st.mulai < addD(senin(today()), -70) || st.mulai > addD(senin(today()), 70)) st.mulai = senin(today());
      el.innerHTML = '<div class="page-h"><div><h1>Jadwal Kegiatan</h1><p>Rencana kunjungan mingguan & bulanan' + (isBO() ? '' : ' BO ' + (me.role === 'RO' ? 'binaan' : 'nasional') + ', ditambah kegiatan ' + (me.role === 'RO' ? 'RO' : 'Kantor Pusat') + ' yang dicatat langsung tanpa approval') + '</p></div><div class="acts"><a class="btn pri lg" href="#/jadwal/baru">' + ic('plus', 'sm') + lblBuat() + '</a></div></div>' +
        '<div class="card"><div class="filters" style="align-items:center"><div class="seg navy" id="vw"><button data-v="daftar" class="' + (st.view === 'daftar' ? 'on' : '') + '">' + ic('list', 'sm') + ' Daftar</button><button data-v="kalender" class="' + (st.view === 'kalender' ? 'on' : '') + '">' + ic('cal', 'sm') + ' Kalender</button></div>' +
        (isBO() ? '' : '<div class="row" style="align-items:flex-end">' + A.filterUnitHtml(st, { produk: false }) + '</div>') + '<span class="hdr-sp"></span><div class="row" id="nav"></div></div>' +
        '<div class="filters" style="padding-top:0" id="chips"></div></div><div id="isi" class="mt">' + skel(5) + '</div>';
      const simpan = () => A.store.set('st_jadwal', st);
      $('#vw', el).onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; st.view = b.dataset.v; simpan(); A.route(); };
      A.ikatFilter(el, st, () => { simpan(); A.route(); });
      const rentang = () => rentangJadwal(st);
      const tulisNav = () => {
        const r = rentang();
        $('#nav', el).innerHTML = '<button class="icon-btn bordered" data-n="-1">' + ic('cl') + '</button><b style="min-width:190px;text-align:center">' + (st.view === 'daftar' ? (st.mulai === senin(today()) ? 'Minggu Ini: ' : '') + pd(r.dari).getDate() + '–' + tglS(r.sampai) + ' ' + r.sampai.slice(0, 4) : A.ymLabel(st.bulan)) + '</b><button class="icon-btn bordered" data-n="1">' + ic('cr') + '</button>';
      };
      $('#nav', el).onclick = (e) => { const b = e.target.closest('[data-n]'); if (!b) return; if (st.view === 'daftar') st.mulai = addD(st.mulai, 7 * +b.dataset.n); else { const d = pd(st.bulan + '-01'); d.setMonth(d.getMonth() + +b.dataset.n); st.bulan = ds(d).slice(0, 7); } simpan(); tulisNav(); muat(); };
      $('#chips', el).onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; st.status = b.dataset.s; simpan(); muat(true); };
      let rowsTerakhir = [];
      const tulis = (d) => {
        const h = d.hitung || {}, tot = Object.keys(h).reduce((s, k) => s + h[k], 0);
        $('#chips', el).innerHTML = '<div class="opts">' + [['', 'Semua', tot], ['Approved', 'Approved', h.Approved], ['Planned', 'Planned', h.Planned], ['Rescheduled', 'Rescheduled', h.Rescheduled], ['Completed', 'Completed', h.Completed], ['Cancelled', 'Cancelled', h.Cancelled]].map((c) => '<button data-s="' + c[0] + '" class="' + (st.status === c[0] ? 'on' : '') + '">' + c[1] + ' (' + (c[2] || 0) + ')</button>').join('') + '</div>';
        let rows = d.rows.filter((r) => !st.status || r.Status_Jadwal === st.status); rowsTerakhir = rows;
        if (st.view === 'kalender') { $('#isi', el).innerHTML = '<div class="card" style="overflow:hidden">' + kalender(rows, rentang(), st.bulan) + '</div>'; return; }
        $('#isi', el).innerHTML = rows.length ? '<div class="items">' + rows.map(kartuJadwal).join('') + '</div>' : '<div class="card pad">' + kosong('Belum ada jadwal pada periode ini', isBO() ? 'Rencana yang Anda buat akan diajukan ke RO.' : 'Kegiatan yang Anda tambahkan langsung tercatat tanpa approval.', '<a class="btn pri" href="#/jadwal/baru">' + ic('plus', 'sm') + lblBuat() + '</a>') + '</div>';
        A.detailSenggang($('#isi', el), 6);
      };
      $('#isi', el).onclick = (e) => { const c = e.target.closest('[data-jd]'); if (c && !e.target.closest('a')) detailJadwal(c.dataset.jd, rowsTerakhir.filter((r) => r.ID_Jadwal === c.dataset.jd)[0]); };
      const muat = (lokal) => { const r = rentang(); swr('jadwal.list', { dari: r.dari, sampai: r.sampai, ro: st.ro, bo: st.bo, urut: 'lama', per: 500 }, (d) => { if (aktif()) tulis(d); }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; }); };
      tulisNav(); muat();
    }
  };
  function kartuJadwal(j) {
    const menunggu = j.Status_Approval === 'Menunggu' && (j.Status_Jadwal === 'Planned' || j.Status_Jadwal === 'Rescheduled');
    return '<div class="item" data-jd="' + esc(j.ID_Jadwal) + '" style="cursor:pointer"><div class="body"><div class="row between"><div class="tags" style="margin:0">' + stPill(j.Status_Jadwal) + (unitNonBO(j) ? pill('Kegiatan ' + unitNonBO(j) + ' · tanpa approval', 'navy') : '') + (j.Status_Approval === 'Dikembalikan' ? pill('Dikembalikan RO', 'bad') : '') + (j.Dibatalkan_KP ? pill('Dibatalkan KP', 'bad') : '') + '</div><span class="muted small">' + tgl(j.Tanggal_Kunjungan) + (j.Jam_Kunjungan ? ' · ' + esc(j.Jam_Kunjungan) : '') + '</span></div>' +
      '<div class="ttl mt-s">' + esc(j.Nama_Debitur) + (j.Nomor_CL ? ' <span class="cl">' + esc(j.Nomor_CL) + '</span>' : '') + '</div><div class="meta">' + katPill(j.Produk_Code) + '<span>Tujuan: <b>' + esc(j.Tujuan) + '</b></span>' + (isBO() ? '' : '<span>' + esc(A.unitNama(j.Kode_Unit)) + ' · ' + esc(j.Nama_PIC) + '</span>') + '</div>' +
      '<div class="box row between"><span class="muted">Target Recoveries</span><b class="big">' + (j.Target_Recoveries ? rp(j.Target_Recoveries) : '–') + '</b></div>' +
      '<div class="meta">' + (menunggu ? '<span class="warn">' + ic('clock', 'sm') + ' Menunggu approval RO</span>' : '<span>' + ic('pin', 'sm') + ' ' + esc(j.Alamat_Kunjungan) + '</span>') + (j.Catatan_RO ? '<span>Catatan RO: <b>' + esc(j.Catatan_RO) + '</b></span>' : '') + '</div>' +
      (milik(j) && j.Status_Jadwal === 'Approved' && j.Tanggal_Kunjungan <= today() ? '<a class="btn pri block mt" href="#/realisasi/' + encodeURIComponent(j.ID_Jadwal) + '">Isi Realisasi ' + ic('cr', 'sm') + '</a>' : '') + '</div></div>';
  }
  // 'KP' / 'RO' bila jadwal milik unit non-BO (dicatat tanpa approval), selain itu ''
  function unitNonBO(j) { const u = (A.boot.units || []).filter((x) => x.Kode_Unit === j.Kode_Unit)[0]; return u && u.Level !== 'BO' ? (u.Level === 'KP' ? 'KP' : 'RO') : ''; }
  function kalender(rows, r, bulan) {
    const lb = libur(), by = {}; rows.forEach((j) => (by[j.Tanggal_Kunjungan] = by[j.Tanggal_Kunjungan] || []).push(j));
    const warna = { Planned: 'var(--surface-3)', Approved: 'var(--good-bg)', Rescheduled: 'var(--warn-bg)', Cancelled: 'var(--bad-bg)', Completed: 'var(--navy-bg)' };
    let h = '<div class="cal">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => '<div class="hd">' + x + '</div>').join('');
    for (let t = r.dari; t <= r.sampai; t = addD(t, 1)) {
      const out = t.slice(0, 7) !== bulan, dw = pd(t).getDay();
      h += '<div class="d' + (out ? ' out' : '') + (t === today() ? ' today' : '') + (lb[t] || dw === 0 || dw === 6 ? ' hol' : '') + '"' + (lb[t] ? ' title="' + esc(lb[t]) + '"' : '') + '><div class="n">' + pd(t).getDate() + '</div>' + (by[t] || []).map((j) => '<span class="ev" data-jd="' + esc(j.ID_Jadwal) + '" style="background:' + (warna[j.Status_Jadwal] || 'var(--surface-3)') + '">' + esc((j.Jam_Kunjungan ? j.Jam_Kunjungan + ' ' : '') + j.Nama_Debitur) + '</span>').join('') + '</div>';
    }
    return h + '</div>';
  }
  async function detailJadwal(id, cache) {
    const m = modal({ title: 'Detail Jadwal', size: 'wide', body: skel(6), foot: '' });
    /* sementara = digambar seketika dari baris daftar (cache) selagi detail lengkap diambil; tombol aksi muncul setelah data lengkap tiba */
    const gambar = (d, sementara) => {
      const j = d.jadwal, re = d.realisasi, me = A.boot.me;
      const bisaEdit = milik(j) && (langsung() ? ['Planned', 'Rescheduled', 'Approved'].indexOf(j.Status_Jadwal) > -1 : ['Planned', 'Rescheduled'].indexOf(j.Status_Jadwal) > -1 && j.Status_Approval !== 'Disetujui');
      m.body.innerHTML = '<div class="tags">' + stPill(j.Status_Jadwal) + (unitNonBO(j) ? pill('Kegiatan ' + unitNonBO(j) + ' · tanpa approval', 'navy') : pill('Approval: ' + j.Status_Approval, j.Status_Approval === 'Disetujui' ? 'good' : j.Status_Approval === 'Dikembalikan' ? 'bad' : 'warn')) + katPill(j.Produk_Code) + (j.Dibatalkan_KP ? pill('Dibatalkan KP: ' + j.Dibatalkan_KP, 'bad') : '') + '</div>' +
        '<h2 class="mt-s">' + esc(j.Nama_Debitur) + (j.Nomor_CL ? ' <span class="muted small">' + esc(j.Nomor_CL) + '</span>' : '') + '</h2><div class="kv mt">' +
        [['Tanggal', tgl(j.Tanggal_Kunjungan) + (j.Jam_Kunjungan ? ' · ' + j.Jam_Kunjungan : '')], [unitNonBO(j) ? 'Unit' : 'Kantor Cabang', A.unitNama(j.Kode_Unit)], ['PIC', j.Nama_PIC], ['Tujuan', j.Tujuan], ['SHS', rp(j.SHS)], ['Target Recoveries', j.Target_Recoveries ? rp(j.Target_Recoveries) : '–'],
          ['Alamat', j.Alamat_Kunjungan], ['Koordinat', j.Latitude ? '<a href="' + esc(j.Link_Maps || 'https://www.google.com/maps?q=' + j.Latitude + ',' + j.Longitude) + '" target="_blank" rel="noopener">' + (+j.Latitude).toFixed(5) + ', ' + (+j.Longitude).toFixed(5) + '</a>' : '–'], ['No. Pipeline', j.Nomor_Pipeline || '–'], ['Diajukan', A.waktu(j.Diajukan_Pada)],
          ['Diputuskan', j.Diputuskan_Pada ? A.waktu(j.Diputuskan_Pada) + ' · ' + esc(j.Diputuskan_Oleh) : '–'], ['Catatan RO', j.Catatan_RO || '–']].concat(j.Tanggal_Lama ? [['Tanggal lama', tgl(j.Tanggal_Lama)], ['Alasan perubahan', j.Alasan_Perubahan]] : []).concat(j.Keterangan ? [['Keterangan', j.Keterangan]] : [])
          .map((x) => '<div><div class="k">' + x[0] + '</div><div class="v">' + (/^<a/.test(x[1]) ? x[1] : esc(x[1])) + '</div></div>').join('') + '</div>' +
        (re ? '<h3 class="mt">Realisasi</h3><div class="box"><div class="kv">' + [['Tanggal', tgl(re.Tanggal_Realisasi) + (re.Jam_Realisasi ? ' · ' + re.Jam_Realisasi : '')], ['Hasil penagihan', re.Hasil_Penagihan], ['Nominal tertagih', rp(re.Nominal_Tertagih)], ['Tindak lanjut', re.Tindak_Lanjut + (re.Target_Tgl_Tindak_Lanjut ? ' (target ' + tgl(re.Target_Tgl_Tindak_Lanjut, false) + ')' : '')],
          ['Tanggal foto terbaca', tgl(re.Tanggal_Foto_Terbaca) + ' · ' + (re.Metode_Baca_Tanggal || '')], ['Lokasi', re.Latitude ? (+re.Latitude).toFixed(5) + ', ' + (+re.Longitude).toFixed(5) + ' · ' + (re.Sumber_GPS || '') : '–'], ['Jarak ke rencana', re.Jarak_Rencana_M !== '' ? re.Jarak_Rencana_M + ' m' + (re.Flag_Jarak === 'YA' ? ' ⚠ melebihi ambang' : '') : '–'], ['Hasil kunjungan', re.Hasil_Kunjungan]]
          .map((x) => '<div><div class="k">' + x[0] + '</div><div class="v' + (/⚠/.test(x[1]) ? ' bad' : '') + '">' + esc(x[1]) + '</div></div>').join('') + '</div><div class="row mt">' + [re.Foto_1, re.Foto_2, re.Foto_3].filter(String).map((f, i) => '<button class="btn sm" data-file="' + esc(f) + '">' + ic('image', 'sm') + 'Foto ' + (i + 1) + '</button>').join('') + (re.PDF_Pendukung ? '<button class="btn sm" data-file="' + esc(re.PDF_Pendukung) + '">' + ic('doc', 'sm') + 'PDF pendukung</button>' : '') + '</div></div>' : '') +
        (d.rekon ? '<h3 class="mt">Hasil Rekonsiliasi</h3><div class="box"><div class="row between" style="gap:8px;flex-wrap:wrap">' + stPill(d.rekon.Status_Monitor || 'Baru') + '<a class="btn sm" href="#/rekon/' + esc(d.rekon.ID_Rekon) + '">' + ic('rekon', 'sm') + 'Buka di Monitoring Rekonsiliasi</a></div><div class="kv mt-s">' +
          [['Potensi recoveries', rp(d.rekon.Potensi_Recoveries)], ['Permintaan bantuan', d.rekon.Bantuan && d.rekon.Bantuan !== 'Tidak' ? d.rekon.Bantuan + ': ' + (d.rekon.Catatan_Bantuan || '') : 'Tidak'], ['Tanggapan terakhir', d.rekon.Tanggapan_Terakhir ? d.rekon.Tanggapan_Oleh + ': ' + d.rekon.Tanggapan_Terakhir : '–']]
            .concat(d.rekon.Mitra_Bank ? [['Data mitra', d.rekon.Mitra_Bank + ' · ' + (d.rekon.Periode_Data || '') + ' · ' + (d.rekon.Status_Rekon || '')], ['Selisih', rp(d.rekon.Selisih_Nominal) + ' · ' + d.rekon.Selisih_Debitur + ' debitur']] : [])
            .map((x) => '<div><div class="k">' + x[0] + '</div><div class="v">' + esc(x[1]) + '</div></div>').join('') + '</div>' +
          String(d.rekon.Dokumen_BA || d.rekon.PDF_BA || '').split(',').filter(String).map((f, i) => '<button class="btn sm mt" data-file="' + esc(f.trim()) + '">' + ic('doc', 'sm') + 'Berita Acara ' + (i + 1) + '</button> ').join('') + '</div>' : '');
      m.el.toggleAttribute('data-sementara', !!sementara);
      if (sementara) { if (j.Status_Jadwal === 'Completed') m.body.insertAdjacentHTML('beforeend', '<h3 class="mt">Realisasi</h3>' + skel(2)); m.foot.innerHTML = '<button class="btn" data-x>Tutup</button>'; return; }
      const f = [];
      if (bisaEdit) f.push('<button class="btn" data-a="edit">' + ic('edit', 'sm') + 'Ubah</button>');
      if (milik(j) && ['Approved', 'Planned', 'Rescheduled'].indexOf(j.Status_Jadwal) > -1) f.push('<button class="btn" data-a="resch">' + ic('cal', 'sm') + 'Ubah Tanggal</button>', '<button class="btn danger" data-a="batal">Batalkan</button>');
      if (milik(j) && (j.Status_Jadwal === 'Approved' || j.Status_Jadwal === 'Completed') && j.Tanggal_Kunjungan <= today()) f.push('<a class="btn pri" href="#/realisasi/' + encodeURIComponent(j.ID_Jadwal) + '">' + (re ? 'Ubah Realisasi' : 'Isi Realisasi') + '</a>');
      if (!isBO() && !milik(j)) f.push('<button class="btn" data-a="catat">' + ic('msg', 'sm') + 'Kirim Catatan</button>');
      if (me.role === 'KP' && !milik(j) && !j.Dibatalkan_KP) f.push('<button class="btn danger" data-a="invalid">Tandai Tidak Valid</button>');
      f.push('<button class="btn" data-x>Tutup</button>');
      m.foot.innerHTML = f.join('');
      m.el.onclick = async (e) => {
        const fb = e.target.closest('[data-file]'); if (fb) return A.bukaBerkas(fb.dataset.file);
        if (e.target.closest('a[href]')) { m.close(); return; }
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'edit') { m.close(); const pg = $('#page'), box = document.createElement('div'); pg.innerHTML = ''; pg.appendChild(box); formJadwal(box, j); }
        if (b.dataset.a === 'resch') {
          const r = await A.mintaTeks('Ubah tanggal kunjungan', 'Alasan perubahan', true, langsung() ? 'Simpan' : 'Ajukan ulang', '<div class="fgrid" style="margin-bottom:12px"><div class="fld"><label>Tanggal baru</label><input class="inp" type="date" data-ex="tanggal" min="' + today() + '" value="' + esc(j.Tanggal_Kunjungan) + '"></div><div class="fld"><label>Jam</label><input class="inp" type="time" data-ex="jam" value="' + esc(j.Jam_Kunjungan) + '"></div></div>');
          if (!r) return;
          try { await act('jadwal.ubahTanggal', { id: j.ID_Jadwal, tanggal: r.extra.tanggal, jam: r.extra.jam, alasan: r.teks }); toast(langsung() ? 'Tanggal kegiatan diubah.' : 'Perubahan diajukan ulang ke RO.', 'good'); m.close(); A.route(); } catch (er) { toast(er.message, 'bad'); }
        }
        if (b.dataset.a === 'batal') { const al = await A.mintaTeks('Batalkan jadwal', 'Alasan pembatalan', true, 'Batalkan'); if (al === null) return; try { await act('jadwal.batal', { id: j.ID_Jadwal, alasan: al }); toast('Jadwal dibatalkan.', 'good'); m.close(); A.route(); } catch (er) { toast(er.message, 'bad'); } }
        if (b.dataset.a === 'catat') { m.close(); A.kirimCatatan && A.kirimCatatan({ refJenis: 'jadwal', refId: j.ID_Jadwal, unit: j.Kode_Unit, pic: j.Username_PIC, judul: 'Jadwal ' + j.Nama_Debitur }); }
        if (b.dataset.a === 'invalid') { const al = await A.mintaTeks('Tandai data tidak valid', 'Alasan (memengaruhi kelayakan reward)', true, 'Tandai'); if (al === null) return; try { await act('data.batalkan', { jenis: 'jadwal', id: j.ID_Jadwal, alasan: al }); toast('Ditandai tidak valid.', 'good'); m.close(); A.route(); } catch (er) { toast(er.message, 'bad'); } }
      };
    };
    const c0 = A.Cache.get(A.Cache.k('jadwal.get', { id }));
    if (cache && !(c0 && c0.ep === A.Cache.epoch)) { try { gambar({ jadwal: cache }, true); } catch (e) { } }
    try { gambar(await get('jadwal.get', { id }, { ttl: 30, solo: true }), false); }
    catch (e) { m.body.innerHTML = kosong('Gagal memuat', esc(e.message)); }
  }
  A.detailJadwal = detailJadwal;
  A.daftarDetail('[data-jd]', (t) => ['jadwal.get', { id: t.dataset.jd }]);
  A.daftarDetail('.pl-tabel tr[data-id]', (t) => ['pipeline.get', { id: t.dataset.id }]);
  function formJadwal(el, j) {
    const me = A.boot.me, pics = (A.boot.pics || []).filter((p) => p.unit === me.unit);
    el.innerHTML = '<div class="page-h"><div><a href="#/jadwal" class="small">' + ic('cl', 'sm') + ' Jadwal Kegiatan</a><h1>' + (langsung() ? (j ? 'Ubah Kegiatan' : 'Tambah Kegiatan') : (j ? 'Ubah Rencana Kunjungan' : 'Buat Rencana Kunjungan')) + '</h1><p>' + (langsung() ? 'Kegiatan ' + (me.role === 'RO' ? 'RO' : 'Kantor Pusat') + ' dicatat langsung tanpa approval dan dapat direalisasi pada harinya. Reminder H-1 dan Hari H tetap berjalan.' : 'Rencana diajukan ke RO. Reminder H-1 dan Hari H berjalan setelah disetujui.') + '</p></div></div><div class="card"><div class="card-b" id="fbox"></div><div class="savebar"><a class="btn" href="#/jadwal">Batal</a><button class="btn pri" id="simpan">' + ic(langsung() ? 'check' : 'send', 'sm') + (langsung() ? 'Simpan Kegiatan' : 'Simpan & Ajukan ke RO') + '</button></div></div>';
    let pt = null, pipa = [];
    // pilihan pipeline aktif sesuai produk; kaitan yang sudah tersimpan tetap tampil walau pipeline-nya sudah selesai
    const opsiPipa = (v) => {
      const l = pipa.filter((p) => p.Produk_Code === v.Produk_Code).map((p) => [p.Nomor_Pipeline, p.Nama_Debitur + ' · sisa ' + A.M(p.Sisa) + ' · ' + p.Nomor_Pipeline]);
      if (v.Nomor_Pipeline && !l.some((o) => o[0] === v.Nomor_Pipeline)) l.push([v.Nomor_Pipeline, v.Nomor_Pipeline]);
      return l;
    };
    const segarPipa = () => { const s = $('[data-k="Nomor_Pipeline"]', el), v = f.values(); if (s) s.innerHTML = '<option value="">Tanpa pipeline</option>' + opsiPipa(v).map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === v.Nomor_Pipeline ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join(''); };
    const cariPipa = (no) => pipa.filter((p) => p.Nomor_Pipeline === no)[0];
    const pilihPipa = (no, v, api) => { const p = cariPipa(no); if (!p) return; api.set('Nama_Debitur', p.Nama_Debitur); api.set('Nomor_CL', p.Nomor_CL || ''); api.set('SHS', p.Outstanding_SHS); };
    const pisah = pemisahKelompok(j && j.Produk_Code);
    // ganti produk: kaitan pipeline beserta isian yang berasal darinya dilepas
    const gantiProduk = (kode, v) => { if (v.Nomor_Pipeline) { v.Nomor_Pipeline = ''; v.Nama_Debitur = ''; v.Nomor_CL = ''; v.SHS = ''; } pisah(kode, v); };
    const cariNanti = A.debounce((cl, api) => cariCL(cl, api), 600);
    const ketikCL = (cl, v, api) => { const p = cariPipa(v.Nomor_Pipeline); if (p && p.Nomor_CL && String(cl).trim().toLowerCase() !== String(p.Nomor_CL).toLowerCase()) api.set('Nomor_Pipeline', ''); cariNanti(cl, api); };
    const f = buatForm([
      { section: 'Kegiatan', icon: 'cal' },
      { k: 'Tanggal_Kunjungan', label: 'a. Tanggal Kunjungan', type: 'date', req: 1, min: today(), check: (x) => (x && x < today() ? 'Tidak boleh tanggal lampau.' : '') },
      { k: 'Jam_Kunjungan', label: 'Jam (opsional)', type: 'time' },
      { k: 'Username_PIC', label: 'b. Nama PIC', type: 'select', req: 1, opts: pics.map((p) => [p.username, p.nama]) },
      { k: 'kc', label: isBO() ? 'c. Kantor Cabang' : 'c. Unit', readonly: 1 },
      { section: 'Produk & debitur', icon: 'user' },
      { k: 'Produk_Code', label: 'd. Produk', type: 'select', req: 1, opts: prodOpsi, onChange: gantiProduk, help: 'Isian berikutnya menyesuaikan produk yang dipilih.' },
      { k: 'Nomor_Pipeline', label: 'Pipeline terkait (opsional)', type: 'select', ph: 'Tanpa pipeline', opts: opsiPipa, onChange: pilihPipa, help: 'Pilih bila kunjungan ini untuk pipeline yang sudah ada: nama, No. CL, dan SHS terisi otomatis.', when: (v) => isBO() && !!v.Produk_Code },
      { k: 'Nama_Debitur', label: 'e. Nama Debitur/Principal', req: 1, when: (v) => kelompok(v.Produk_Code) === 'debitur' },
      { k: 'Nomor_CL', label: 'f. Nomor Register/CL', req: 1, help: 'Bila CL sudah pernah dipakai, data debitur terisi otomatis.', onChange: ketikCL, when: (v) => kelompok(v.Produk_Code) === 'debitur' },
      { k: 'Nama_Debitur', label: 'e. Nama Cabang Bank', req: 1, ph: 'mis. BRI Cabang Veteran', when: (v) => kelompok(v.Produk_Code) === 'bank' },
      { k: 'Nomor_CL', label: 'f. Nomor Register/CL (opsional)', help: 'Boleh dikosongkan. Bila CL sudah pernah dipakai, data terisi otomatis.', onChange: ketikCL, when: (v) => kelompok(v.Produk_Code) === 'bank' },
      { k: 'SHS', label: 'g. SHS (Rp)', type: 'money', req: 1 },
      { section: 'Tujuan & target', icon: 'target' },
      { k: 'Tujuan', label: 'i. Tujuan Kunjungan / Kegiatan (boleh lebih dari satu)', type: 'multi', req: 1, full: 1, opts: tujuanOpsi, help: 'Pilih <b>Rekonsiliasi</b> bila kunjungan ini untuk rekonsiliasi: bagian Hasil Rekonsiliasi akan muncul saat mengisi realisasi.' },
      { k: 'Target_Recoveries', label: 'j. Target Recoveries (Rp)', type: 'money', req: (v) => wajibTarget(v.Tujuan), positif: 1, help: 'Wajib > 0 untuk Penagihan, Negosiasi, Monitoring Agunan.', check: (x, v) => (wajibTarget(v.Tujuan) && !(num(x) > 0) ? 'Target recoveries wajib > 0.' : '') },
      { k: 'Keterangan', label: 'k. Keterangan', type: 'textarea', full: 1, rows: 2 },
      { section: 'Lokasi', icon: 'pin' },
      { k: 'Alamat_Kunjungan', label: 'h. Alamat Kunjungan', type: 'textarea', req: 1, full: 1, rows: 2 },
      { k: 'peta', label: 'Titik koordinat (dianjurkan)', type: 'custom', full: 1, tetap: 1, render: (box, v) => { peta(box, { lat: v.Latitude, lng: v.Longitude, sumberLink: 'Link Google Maps', onPick: (a, b) => { v.Latitude = a; v.Longitude = b; }, onLink: (l) => (v.Link_Maps = l) }).then((p) => (pt = p)); } }
    ], Object.assign({ Username_PIC: me.username, kc: me.unitNama }, j || {}), { picu: ['Produk_Code'] });
    $('#fbox', el).appendChild(f.el);
    // pipeline aktif BO dimuat di latar; pilihan disegarkan tanpa menggambar ulang form
    if (isBO()) get('pipeline.list', { status: 'Aktif', per: 1000 }, { ttl: 60 }).then((d) => {
      pipa = (d && d.rows) || []; segarPipa();
    }).catch(() => { });
    async function cariCL(cl, api) {
      if (!cl || cl.length < 3) return;
      try {
        const r = await get('jadwal.cariCL', { cl }, { ttl: 60, solo: true });
        if (!r || String(api.get('Nomor_CL') || '').trim() !== String(cl).trim()) return;                       // CL/produk sudah diganti selagi mencari
        if (r.Produk_Code && r.Produk_Code !== api.get('Produk_Code')) { toast('CL ini tercatat pada produk ' + ((A.prod(r.Produk_Code) || {}).Nama_Produk || r.Produk_Code) + '. Periksa pilihan produk.', 'bad'); return; }
        ['Nama_Debitur', 'SHS', 'Alamat_Kunjungan'].forEach((k) => { if (r[k] !== undefined && r[k] !== '' && !api.get(k)) api.set(k, r[k]); }); if (r.Nomor_Pipeline) { api.set('Nomor_Pipeline', r.Nomor_Pipeline); segarPipa(); } toast('Data terisi dari ' + (r.sumber === 'pipeline' ? 'Pipeline ' + (r.Nomor_Pipeline || '') : 'jadwal sebelumnya') + '.', 'good'); } catch (e) { }
    }
    $('#simpan', el).onclick = async (e) => {
      if (!f.validate()) return toast('Periksa isian yang ditandai.', 'bad');
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try { const r = await act('jadwal.simpan', f.values(), { ke: 'jadwal' }); toast(langsung() ? 'Kegiatan tercatat (tanpa approval).' : 'Jadwal disimpan & diajukan ke RO.', 'good'); location.hash = '#/jadwal'; } catch (er) { errForm(f, er); } finally { A.sibuk(e.tombol, false); }
    };
  }

  // =========================================================== REALISASI KEGIATAN
  A.pages.realisasi = {
    judul: 'Realisasi Kegiatan',
    async render(el, args, aktif) {
      if (args[0]) return formRealisasi(el, args[0], aktif);
      const st = { tab: 'perlu' };
      el.innerHTML = '<div class="page-h"><div><h1>Realisasi Kegiatan</h1><p>Isi hasil kunjungan dari jadwal berstatus Approved: foto bukti (tanggal divalidasi), titik GPS, hasil penagihan, dan tindak lanjut.</p></div></div><div class="card"><div class="tabs" id="tb"><button data-t="perlu" class="on">Perlu diisi</button><button data-t="riwayat">Riwayat realisasi</button></div><div id="isi" class="card-b">' + skel(4) + '</div></div>';
      $('#tb', el).onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; st.tab = b.dataset.t; $$('#tb button', el).forEach((x) => x.classList.toggle('on', x === b)); muat(); };
      const muat = () => {
        if (st.tab === 'perlu') swr('jadwal.list', Object.assign({ realisasi: 1, dari: addD(today(), -60), sampai: today(), urut: 'lama', per: 200 }, isBO() ? {} : { milik: 1 }), (d) => { if (aktif() && st.tab === 'perlu') $('#isi', el).innerHTML = d.rows.length ? '<div class="items">' + d.rows.map(kartuJadwal).join('') + '</div>' : kosong('Tidak ada jadwal yang perlu direalisasi', 'Jadwal Approved akan muncul di sini pada hari kunjungan.'); });
        else swr('realisasi.list', { dari: addD(today(), -90), per: 100 }, (d) => {
          if (!aktif() || st.tab !== 'riwayat') return;
          $('#isi', el).innerHTML = tabel([{ l: 'Tanggal', f: (r) => tgl(r.Tanggal_Realisasi, false) }, { l: 'Debitur', f: (r) => '<span class="t-main">' + esc(r.Nama_Debitur) + '</span><div class="t-sub">' + (r.Nomor_CL ? esc(r.Nomor_CL) + ' · ' : '') + esc(r.Tujuan) + '</div>' }, { l: 'Hasil', f: (r) => pill(r.Hasil_Penagihan, r.Hasil_Penagihan === 'Bayar' ? 'good' : r.Hasil_Penagihan === 'Janji Bayar' ? 'info' : 'warn') }, { l: 'Tertagih', n: 1, f: (r) => rp(r.Nominal_Tertagih) }, { l: 'Foto', f: (r) => pill(r.Metode_Baca_Tanggal || '-', 'navy') }, { l: 'Jarak', n: 1, f: (r) => (r.Jarak_Rencana_M !== '' ? '<span class="' + (r.Flag_Jarak === 'YA' ? 'bad' : '') + '">' + r.Jarak_Rencana_M + ' m</span>' : '–') }], d.rows, { klik: true });
          $$('tr[data-i]', el).forEach((tr) => (tr.onclick = () => detailJadwal(d.rows[+tr.dataset.i].ID_Jadwal)));
        });
      };
      muat();
    }
  };
  async function fotoKecil(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Berkas bukan gambar yang dapat dibaca.')); i.src = url; });
      const s = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { b64: c.toDataURL('image/jpeg', 0.8).split(',')[1], url: c.toDataURL('image/jpeg', 0.5) };
    } finally { URL.revokeObjectURL(url); }
  }
  async function formRealisasi(el, idJadwal, aktif) {
    el.innerHTML = skel(8);
    let d; try { d = await get('jadwal.get', { id: idJadwal }, { ttl: 5, solo: true }); } catch (e) { el.innerHTML = '<div class="card pad">' + kosong('Jadwal tidak dapat dibuka', esc(e.message)) + '</div>'; return; }
    if (!aktif()) return;
    const j = d.jadwal, re = d.realisasi || {}, rk = d.rekon || {}, isRekon = /rekonsiliasi/i.test(j.Tujuan);
    if (['Approved', 'Completed'].indexOf(j.Status_Jadwal) < 0) { el.innerHTML = '<div class="card pad">' + kosong('Realisasi belum dapat diisi', 'Jadwal berstatus ' + esc(j.Status_Jadwal) + '. Realisasi hanya untuk jadwal Approved.', '<a class="btn" href="#/jadwal">Kembali</a>') + '</div>'; return; }
    const fotos = [re.Foto_1, re.Foto_2, re.Foto_3].filter(Boolean).map((id) => ({ id, ok: true, pesan: 'Tersimpan · ' + (re.Metode_Baca_Tanggal || '') }));
    const gps = { lat: re.Latitude || '', lng: re.Longitude || '', sumber: re.Sumber_GPS || '' };
    let pt = null, pdfP = re.PDF_Pendukung || '';
    const dokBA = String(rk.Dokumen_BA || rk.PDF_BA || '').split(',').map((x) => x.trim()).filter(String).map((id, i) => ({ id, nama: 'Berita Acara ' + (i + 1) + ' (tersimpan)' }));
    el.innerHTML = '<div class="page-h"><div><a href="#/realisasi" class="small">' + ic('cl', 'sm') + ' Realisasi Kegiatan</a><h1>Isi Realisasi Kegiatan</h1></div>' + stPill(j.Status_Jadwal) + '</div>' +
      '<div class="card pad"><div class="row between"><span class="small muted">' + (cabangBank(j.Produk_Code) ? 'Cabang bank' : 'Debitur') + (j.Nomor_CL ? ' & Nomor CL' : '') + '</span>' + katPill(j.Produk_Code) + '</div><h2 class="mt-s">' + esc(j.Nama_Debitur) + (j.Nomor_CL ? ' · ' + esc(j.Nomor_CL) : '') + '</h2><div class="kv mt"><div><div class="k">Tujuan</div><div class="v">' + esc(j.Tujuan) + '</div></div><div><div class="k">Jadwal</div><div class="v">' + tgl(j.Tanggal_Kunjungan) + (j.Jam_Kunjungan ? ' · ' + esc(j.Jam_Kunjungan) : '') + '</div></div><div><div class="k">Target Recoveries</div><div class="v">' + (j.Target_Recoveries ? rp(j.Target_Recoveries) : '–') + '</div></div><div><div class="k">Alamat</div><div class="v">' + esc(j.Alamat_Kunjungan) + '</div></div></div></div>' +
      '<div class="card mt"><div class="card-b" id="fbox"></div><div class="card-b" style="border-top:1px solid var(--border)"><h3>5. Validasi Foto Bukti (wajib 1–3 foto)</h3><p class="small muted">Tanggal foto (EXIF, atau watermark lewat OCR bila EXIF kosong) harus sama dengan tanggal kunjungan ' + tgl(j.Tanggal_Kunjungan) + '. Foto yang tidak sesuai ditolak dan tidak disimpan.</p><label class="drop" id="drop">' + ic('image') + ' Unggah Foto dari Galeri<input type="file" accept="image/*" multiple hidden id="fin"></label><div class="photos mt" id="fotos"></div></div>' +
      '<div class="card-b" style="border-top:1px solid var(--border)"><h3>6. Lokasi Kegiatan (GPS)</h3><p class="small muted">Pin otomatis dari EXIF foto atau GPS HP; dapat digeser/ketuk peta (tercatat "Pilih di Peta"). Dianjurkan, tidak wajib.</p><div id="peta"></div></div>' +
      '<div class="card-b" style="border-top:1px solid var(--border)"><h3>7. Bukti Pendukung (opsional)</h3><div class="row"><button class="btn" id="pdfP">' + ic('doc', 'sm') + 'Unggah PDF (maks. 5 MB)</button><span class="small" id="pdfPInfo">' + (pdfP ? 'PDF tersimpan' : '') + '</span></div></div>' +
      (isRekon ? '<div class="card-b rk-sec" id="rkSec"><div class="rk-kepala"><span class="rk-tanda">R</span><div><h3>Hasil Rekonsiliasi</h3><p class="small muted">Muncul karena tujuan kunjungan ini termasuk Rekonsiliasi. Hasilnya tampil di menu Monitoring Rekonsiliasi untuk RO dan KP.</p></div>' +
        (rk.Status_Monitor ? '<a class="rk-st" href="#/rekon/' + esc(rk.ID_Rekon) + '">' + stPill(rk.Status_Monitor) + '</a>' : '') + '</div><div id="rkbox"></div>' +
        '<details class="rk-mitra mt"' + (rk.Mitra_Bank ? ' open' : '') + '><summary>Rincian data mitra perbankan (opsional)</summary><div id="rkMitra" class="mt-s"></div></details></div>' : '') +
      '<div class="savebar"><a class="btn" href="#/realisasi">Batal</a><button class="btn pri" id="simpan">' + ic('check', 'sm') + 'Simpan Realisasi</button></div></div>';
    const f = buatForm([
      { k: 'Tanggal_Realisasi', label: '1. Tanggal Realisasi', type: 'date', req: 1, min: j.Tanggal_Kunjungan, max: today() },
      { k: 'Jam_Realisasi', label: 'Jam Realisasi', type: 'time' },
      { k: 'Hasil_Penagihan', label: '2. Hasil Penagihan', type: 'opts', req: 1, full: 1, opts: [['Bayar', 'Bayar'], ['Janji Bayar', 'Janji Bayar'], ['Tidak Bayar', 'Tidak Bayar'], ['Tidak Bertemu', 'Tidak Bertemu']] },
      { k: 'Nominal_Tertagih', label: '3. Nominal Tertagih (Rp)', type: 'money', req: (v) => v.Hasil_Penagihan === 'Bayar', check: (x, v) => (v.Hasil_Penagihan === 'Bayar' && !(num(x) > 0) ? 'Wajib > 0 bila hasil Bayar.' : '') },
      { k: 'Target_Tgl_Tindak_Lanjut', label: 'Target Tanggal Tindak Lanjut', type: 'date' },
      { k: 'Hasil_Kunjungan', label: '4. Hasil Kunjungan', type: 'textarea', req: 1, full: 1, rows: 3, ph: 'Debitur melakukan pembayaran sebagian, sisa dijanjikan minggu depan.' },
      { k: 'Tindak_Lanjut', label: 'Tindak Lanjut', type: 'textarea', req: 1, full: 1, rows: 2 }
    ], Object.assign({ Tanggal_Realisasi: j.Tanggal_Kunjungan <= today() ? (re.Tanggal_Realisasi || j.Tanggal_Kunjungan) : today(), Jam_Realisasi: re.Jam_Realisasi || new Date().toTimeString().slice(0, 5) }, re));
    $('#fbox', el).appendChild(f.el);
    let frk = null, frm = null;
    if (isRekon) {
      const gambarDok = (box) => {
        box.innerHTML = '<button type="button" class="rk-drop" id="baPilih">' + ic('up', 'lg') + '<b>Unggah Berita Acara Rekonsiliasi (PDF)</b><span>Hanya .pdf · maks. 5 MB per berkas · boleh lebih dari satu</span></button>' +
          (dokBA.length ? '<ul class="rk-dok">' + dokBA.map((d, i) => '<li>' + ic('doc', 'sm') + '<span>' + esc(d.nama) + '</span><button type="button" class="btn sm ghost" data-lihat="' + esc(d.id) + '">Lihat</button><button type="button" class="btn sm ghost" data-hapus="' + i + '" aria-label="Hapus ' + esc(d.nama) + '">' + ic('x', 'sm') + '</button></li>').join('') + '</ul>' : '');
      };
      frk = buatForm([
        { k: 'Potensi_Recoveries', label: 'Potensi recoveries hasil rekonsiliasi (Rp)', type: 'money', req: 1, help: '<span id="rkTerbilang">' + (rk.Potensi_Recoveries !== undefined && rk.Potensi_Recoveries !== '' ? 'Terbilang: ' + esc(A.terbilang(rk.Potensi_Recoveries)) : 'Isi 0 bila tidak ada potensi.') + '</span>',
          onChange: (x) => { const t = $('#rkTerbilang', el); if (t) t.textContent = x === '' ? 'Isi 0 bila tidak ada potensi.' : 'Terbilang: ' + A.terbilang(x); } },
        { k: 'dokumen', label: 'Dokumen / bukti pendukung', type: 'custom', req: 1, full: 1, render: (box) => gambarDok(box), check: (x) => (x ? '' : 'Unggah minimal satu PDF Berita Acara Rekonsiliasi.') },
        { k: 'Bantuan', label: 'Perlu bantuan tindak lanjut?', type: 'opts', req: 1, full: 1, opts: [['Tidak', 'Tidak perlu'], ['RO', 'Perlu bantuan RO'], ['KP', 'Perlu bantuan KP']] },
        { k: 'Catatan_Bantuan', label: 'Bantuan yang dibutuhkan', type: 'textarea', rows: 2, full: 1, when: (v) => v.Bantuan === 'RO' || v.Bantuan === 'KP', req: (v) => v.Bantuan === 'RO' || v.Bantuan === 'KP', ph: 'mis. Debitur grup usaha di kota lain, mohon bantuan eskalasi penagihan.' }
      ], Object.assign({ Bantuan: 'Tidak' }, rk, { Potensi_Recoveries: rk.Potensi_Recoveries === undefined ? '' : rk.Potensi_Recoveries, dokumen: dokBA.length ? 'ada' : '' }));
      const tandaiDok = () => { frk.v.dokumen = dokBA.length ? 'ada' : ''; };
      $('#rkbox', el).appendChild(frk.el);
      frm = buatForm([
        { k: 'Mitra_Bank', label: 'Mitra bank', type: 'select', opts: (A.boot.mitra || []).map((m) => [m.Kode, m.Nama]) }, { k: 'Periode_Data', label: 'Periode data', ph: 'mis. November 2026' },
        { k: 'Jml_Debitur_Mitra', label: 'Jumlah debitur versi mitra', type: 'number', min: 0 }, { k: 'Jml_Debitur_Internal', label: 'Jumlah debitur internal', type: 'number', min: 0 },
        { k: 'Nominal_Mitra', label: 'Nominal versi mitra (Rp)', type: 'money' }, { k: 'Nominal_Internal', label: 'Nominal internal (Rp)', type: 'money' },
        { k: 'Status_Rekon', label: 'Status data mitra', type: 'opts', full: 1, opts: [['Sesuai', 'Sesuai'], ['Selisih', 'Selisih'], ['Dalam Proses', 'Dalam Proses']] },
        { k: 'Penyebab', label: 'Penyebab selisih', type: 'textarea', rows: 2, req: (v) => v.Status_Rekon === 'Selisih', full: 1 }, { k: 'Tindak_Lanjut', label: 'Tindak lanjut rekonsiliasi (bila beda dari tindak lanjut kunjungan)', type: 'textarea', rows: 2, full: 1 }
      ], rk);
      $('#rkMitra', el).appendChild(frm.el);
      $('#rkbox', el).addEventListener('click', async (e) => {
        const pil = e.target.closest('#baPilih'), lh = e.target.closest('[data-lihat]'), hp = e.target.closest('[data-hapus]'), box = $('[data-custom="dokumen"]', el);
        if (pil) { const r = await A.pilihPdf('ba', 5, true); if (r && r.length) { r.forEach((x) => dokBA.push({ id: x.fileId, nama: x.nama })); tandaiDok(); gambarDok(box); const fe = box.closest('.fld'); fe.classList.remove('err'); $('.msg', fe).textContent = ''; } }
        else if (lh) A.bukaBerkas(lh.dataset.lihat);
        else if (hp) { dokBA.splice(+hp.dataset.hapus, 1); tandaiDok(); gambarDok(box); }
      });
    }
    $('#pdfP', el).onclick = async () => { const r = await A.pilihPdf('pendukung'); if (r) { pdfP = r.fileId; $('#pdfPInfo', el).textContent = '✓ ' + r.nama; } };
    const tulisFoto = () => { $('#fotos', el).innerHTML = fotos.map((x, i) => '<div class="photo">' + (x.url ? '<img src="' + x.url + '" alt="">' : '<div style="height:96px;display:grid;place-items:center" class="muted">' + ic('image', 'lg') + '</div>') + '<div class="st ' + (x.ok === true ? 'ok' : x.ok === false ? 'no' : 'wait') + '">' + (x.ok === true ? '✓ ' : x.ok === false ? '! ' : '… ') + esc(x.pesan) + '</div><button class="x" data-del="' + i + '" aria-label="Hapus">' + ic('x', 'sm') + '</button></div>').join(''); $('#drop', el).hidden = fotos.filter((x) => x.ok !== false).length >= 3; };
    $('#fotos', el).onclick = (e) => { const b = e.target.closest('[data-del]'); if (b) { fotos.splice(+b.dataset.del, 1); tulisFoto(); } };
    tulisFoto();
    $('#fin', el).onchange = async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 3 - fotos.filter((x) => x.ok !== false).length); e.target.value = '';
      let exifr = null; try { exifr = await A.Lib.exifr(); } catch (x) { }
      for (const file of files) {
        const x = { ok: null, pesan: 'Memeriksa tanggal…' }; fotos.push(x); tulisFoto();
        try {
          let tg = '', lat = null, lng = null;
          if (exifr) { try { const ex = await exifr.parse(file, { tiff: true, exif: true, gps: true, pick: ['DateTimeOriginal', 'CreateDate', 'ModifyDate', 'latitude', 'longitude', 'GPSLatitude', 'GPSLongitude', 'GPSLatitudeRef', 'GPSLongitudeRef'] }) || {}; const dt = ex.DateTimeOriginal || ex.CreateDate; if (dt instanceof Date && !isNaN(dt)) tg = ds(dt); if (isFinite(ex.latitude) && isFinite(ex.longitude)) { lat = ex.latitude; lng = ex.longitude; } } catch (er) { } }
          const k = await fotoKecil(file); x.url = k.url;
          x.pesan = tg ? 'Memvalidasi (EXIF)…' : 'EXIF kosong, membaca watermark (OCR)…'; tulisFoto();
          const r = await A.kirim('realisasi.foto', { idJadwal: j.ID_Jadwal, b64: k.b64, mime: 'image/jpeg', exifTanggal: tg, exifLat: lat, exifLng: lng });
          x.ok = r.diterima; x.pesan = r.diterima ? 'Tanggal sesuai (' + tglS(r.tanggal) + ' · ' + r.metode + ')' : r.pesan; if (r.diterima) x.id = r.fileId;
          if (r.diterima && lat !== null && pt && (!gps.lat || gps.sumber !== 'Pilih di Peta')) pt.set(lat, lng, 'EXIF Foto');
        } catch (er) { x.ok = false; x.pesan = er.message; }
        tulisFoto();
      }
    };
    peta($('#peta', el), { lat: gps.lat, lng: gps.lng, sumber: gps.sumber, ref: j.Latitude ? [+j.Latitude, +j.Longitude] : null, onPick: (a, b, s) => { gps.lat = a; gps.lng = b; gps.sumber = s; } }).then((p) => {
      pt = p;
      if (!gps.lat && navigator.geolocation) navigator.geolocation.getCurrentPosition((pos) => { if (!gps.lat) p.set(pos.coords.latitude, pos.coords.longitude, 'GPS HP'); }, () => { }, { enableHighAccuracy: true, timeout: 10000 });
    });
    $('#simpan', el).onclick = async (e) => {
      let ok = f.validate(); if (frk && !frk.validate()) ok = false; if (frm && !frm.validate()) { ok = false; $('.rk-mitra', el).open = true; }
      const ids = fotos.filter((x) => x.ok === true && x.id).map((x) => x.id);
      if (!ids.length) { toast('Unggah minimal 1 foto bukti dengan tanggal sesuai.', 'bad'); ok = false; }
      if (fotos.some((x) => x.ok === null)) { toast('Tunggu validasi foto selesai.', 'bad'); return; }
      if (!ok) return;
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try {
        const r = await act('realisasi.simpan', Object.assign(f.values(), { ID_Jadwal: j.ID_Jadwal, fotos: ids, Latitude: gps.lat, Longitude: gps.lng, Sumber_GPS: gps.sumber, PDF_Pendukung: pdfP, rekon: frk ? Object.assign(frm.values(), frk.values(), { Dokumen_BA: dokBA.map((d) => d.id) }) : null }), { ke: 'realisasi' });
        toast('Realisasi tersimpan. Jadwal Completed.' + (r.flagJarak ? ' ⚠ Jarak ' + r.jarak + ' m melebihi ambang.' : ''), r.flagJarak ? '' : 'good', 5000);
        location.hash = '#/realisasi';
      } catch (er) { if (er.fields) { f.errors(er.fields); if (frk) { const m = {}; Object.keys(er.fields).forEach((k) => { if (k.indexOf('rekon.') === 0) m[k.slice(6) === 'Dokumen_BA' ? 'dokumen' : k.slice(6)] = er.fields[k]; }); frk.errors(m); frm.errors(m); } } toast(er.message, 'bad'); } finally { A.sibuk(e.tombol, false); }
    };
  }

  // =========================================================== INPUT RECOVERIES HARIAN
  A.pages.recoveries = {
    judul: 'Input Recoveries Harian',
    async render(el, args, aktif) {
      const st = { tanggal: args[0] || today() }, PR = (A.boot.produk || []).filter((p) => p.Produk_Code !== 'KUR'), kur = PR.filter((p) => String(p.Kategori).indexOf('NON') !== 0), non = PR.filter((p) => String(p.Kategori).indexOf('NON') === 0);
      el.innerHTML = '<div class="page-h"><div><h1>Input Recoveries Harian</h1><p>Pencatatan penerimaan harian BO per produk (maks. H+1). Total KUR dihitung otomatis dari rincian bank.</p></div></div><div id="isi">' + skel(8) + '</div>';
      const tulis = (d) => {
        const rows = d.rows, pen = {}, kor = rows.filter((r) => r.Jenis === 'Koreksi'), nihil = rows.some((r) => r.Jenis === 'Nihil');
        rows.filter((r) => r.Jenis === 'Penerimaan').forEach((r) => (pen[r.Produk_Code] = r));
        const baris = (p) => { const r = pen[p.Produk_Code] || {}, kunci = r.ID && !r.bisaUbah; return '<div class="item rv" data-p="' + p.Produk_Code + '"><div class="body"><b>' + esc(p.Nama_Produk) + '</b><div class="small ' + (r.ID ? 'good' : 'muted') + '">' + (r.ID ? (kunci ? 'Terkunci (> ' + d.batasHari + ' hari) · gunakan Koreksi' : '✓ Terisi') : 'Siap diisi') + '</div></div><div class="row" style="flex-wrap:nowrap;gap:8px;width:min(100%,360px)"><div class="fld" style="flex:2"><label class="tiny">Nominal (Rp)</label><input class="inp num" inputmode="numeric" data-nom value="' + (r.Nominal ? A.ribu(r.Nominal) : '') + '"' + (kunci || !d.bisaPenerimaan ? ' readonly' : '') + ' placeholder="0"></div><div class="fld" style="flex:1"><label class="tiny">Debitur</label><input class="inp num" inputmode="numeric" data-deb value="' + (r.Jumlah_Debitur || '') + '"' + (kunci || !d.bisaPenerimaan ? ' readonly' : '') + ' placeholder="0"></div></div></div>'; };
        const hist = d.riwayat.map((h) => '<div title="' + esc(tgl(h.t)) + '" style="flex:1;min-width:18px;text-align:center"><div style="height:46px;display:flex;align-items:flex-end;justify-content:center"><i style="display:block;width:70%;border-radius:4px 4px 0 0;background:' + (h.ada ? 'var(--navy)' : h.kerja ? 'var(--bad-bg)' : 'var(--surface-3)') + ';height:' + Math.max(4, Math.min(46, (h.kur + h.non) / 2e6)) + 'px"></i></div><div class="tiny muted">' + pd(h.t).getDate() + '</div></div>').join('');
        $('#isi', el).innerHTML = '<div class="grid g-1-2"><div class="stack"><div class="card pad"><div class="row between"><span class="small muted">Tanggal Penerimaan</span>' + pill('Dapat diubah s.d. ' + d.batasHari + ' hari', 'info') + '</div><input class="inp mt-s" type="date" id="tgl" max="' + today() + '" value="' + esc(d.tanggal) + '"></div>' +
          '<div class="card pad" style="background:var(--banner);color:#fff;border:0"><div class="row between"><span class="small" style="opacity:.85">Total Gabungan ' + (d.tanggal === today() ? 'Hari Ini' : tgl(d.tanggal, false)) + '</span><span class="pill" style="background:rgba(255,255,255,.15);color:#fff">Otomatis</span></div><div style="font-family:var(--f-h);font-size:30px;font-weight:700;margin:6px 0" id="tot">Rp 0</div><div class="grid g2" style="gap:8px"><div class="box" style="background:rgba(255,255,255,.08);margin:0;color:#fff"><div class="tiny" style="opacity:.8">● Total KUR</div><b id="tKur">Rp 0</b></div><div class="box" style="background:rgba(255,255,255,.08);margin:0;color:#fff"><div class="tiny" style="opacity:.8">● Total NON KUR</div><b id="tNon">Rp 0</b></div></div></div>' +
          '<div class="card pad"><b>Riwayat 14 hari</b><div class="small muted">Merah = hari kerja tanpa input (disiplin H+1)</div><div class="row mt-s" style="gap:2px;flex-wrap:nowrap">' + hist + '</div></div>' +
          '<div class="card pad"><b>Koreksi tersimpan</b>' + (kor.length ? kor.map((k) => '<div class="row between small mt-s"><span>' + esc((A.prod(k.Produk_Code) || {}).Nama_Produk || k.Produk_Code) + '<div class="muted">' + esc(k.Keterangan) + '</div></span><b class="' + (k.Nominal < 0 ? 'bad' : '') + '">' + rp(k.Nominal) + '</b></div>').join('') : '<div class="small muted mt-s">Belum ada koreksi.</div>') + '<button class="btn block mt" id="btnKor">' + ic('plus', 'sm') + 'Tambah Koreksi</button></div>' +
          '<button class="btn block' + (nihil ? ' pri' : '') + '" id="btnNihil"' + (rows.some((r) => r.Jenis !== 'Nihil') ? ' disabled' : '') + '>' + (nihil ? '✓ Tercatat Nihil (tidak ada penerimaan)' : 'Tidak ada penerimaan hari ini (Nihil)') + '</button></div>' +
          '<div class="card"><div class="card-h"><h3><span style="border-left:4px solid var(--kur);padding-left:8px">Produk KUR (' + kur.length + ' Bank)</span></h3>' + pill('Total otomatis', 'kur') + '</div><div class="card-b stack" style="gap:8px" id="kurL">' + kur.map(baris).join('') + '</div>' +
          '<div class="card-h" style="border-top:1px solid var(--border)"><h3><span style="border-left:4px solid var(--non);padding-left:8px">Produk NON KUR (' + non.length + ' Produk)</span></h3>' + pill('Total otomatis', 'non') + '</div><div class="card-b stack" style="gap:8px" id="nonL">' + non.map(baris).join('') + '</div>' +
          '<div class="savebar">' + (d.bisaPenerimaan ? '' : '<span class="small warn" style="margin-right:auto">Lewat ' + d.batasHari + ' hari: hanya Koreksi.</span>') + '<button class="btn pri" id="simpan"' + (d.bisaPenerimaan ? '' : ' disabled') + '>' + ic('check', 'sm') + 'Simpan Recoveries</button></div></div></div>';
        if (d.tutupBuku) {   // bulan sudah tutup buku: data resmi Divisi Akuntansi menggantikan input harian
          $('#isi', el).insertAdjacentHTML('afterbegin', '<div class="tb-kunci">' + ic('lock') + '<div><b>' + esc(A.ymLabel(d.tutupBuku.periode)) + ' sudah tutup buku.</b> Kinerja bulan ini memakai laporan resmi Divisi Akuntansi, sehingga input dan koreksi harian bulan ini dikunci. Data yang sudah Anda isi tetap tersimpan sebagai riwayat dan nilai ketepatan input.</div></div>');
          $$('#simpan, #btnNihil, #btnKor, [data-nom], [data-deb]', el).forEach((x) => { x.disabled = true; if ('readOnly' in x) x.readOnly = true; });
        }
        const hitung = () => {
          let k = 0, n = 0;
          $$('[data-p]', el).forEach((r) => { const v = num($('[data-nom]', r).value); if (kur.some((p) => p.Produk_Code === r.dataset.p)) k += v; else n += v; });
          kor.forEach((x) => { if (kur.some((p) => p.Produk_Code === x.Produk_Code)) k += x.Nominal; else n += x.Nominal; });
          $('#tot', el).textContent = rp(k + n); $('#tKur', el).textContent = rp(k); $('#tNon', el).textContent = rp(n);
        };
        el.oninput = (e) => { if (e.target.matches('[data-nom]')) { const raw = e.target.value.replace(/[^\d]/g, ''); e.target.value = raw ? A.ribu(raw) : ''; } hitung(); };
        hitung();
        $('#tgl', el).onchange = (e) => { st.tanggal = e.target.value; muat(); };
        $('#simpan', el).onclick = async (e) => {
          const baris = $$('[data-p]', el).filter((r) => !$('[data-nom]', r).readOnly).map((r) => ({ produk: r.dataset.p, nominal: num($('[data-nom]', r).value), debitur: num($('[data-deb]', r).value) })).filter((b) => b.nominal || b.debitur || pen[b.produk]);
          if (!baris.length) return toast('Isi minimal satu nominal, atau pilih Nihil.', 'bad');
          A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
          try { const r = await act('recov.simpan', { tanggal: st.tanggal, baris }); toast(r.berubah ? 'Recoveries ' + tgl(st.tanggal, false) + ' tersimpan.' : 'Tidak ada perubahan.', 'good'); muat(true); } catch (er) { toast(er.message + (er.fields ? ' ' + Object.values(er.fields).join(' ') : ''), 'bad', 7000); } finally { A.sibuk(e.tombol, false); }
        };
        $('#btnNihil', el).onclick = async (e) => { if (nihil) return; if (!(await A.konfirmasi('Catat Nihil', 'Tidak ada penerimaan pada ' + tgl(st.tanggal) + '? Ini tetap dihitung sebagai input tepat waktu.', 'Catat Nihil'))) return; try { await act('recov.simpan', { tanggal: st.tanggal, nihil: true }); toast('Tercatat nihil.', 'good'); muat(true); } catch (er) { toast(er.message, 'bad'); } };
        $('#btnKor', el).onclick = () => {
          const m = modal({ title: 'Tambah Koreksi', size: 'narrow', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan Koreksi</button>' });
          const fk = buatForm([{ k: 'produk', label: 'Produk', type: 'select', req: 1, full: 1, opts: prodOpsi }, { k: 'nominal', label: 'Nominal koreksi (Rp, negatif untuk mengurangi)', type: 'money', req: 1, full: 1, ph: '-1.500.000', check: (x) => (!num(x) ? 'Nominal tidak boleh 0.' : '') }, { k: 'debitur', label: 'Jumlah debitur', type: 'number', full: 1 }, { k: 'keterangan', label: 'Keterangan koreksi', type: 'textarea', req: 1, full: 1, rows: 2 }], {});
          m.body.appendChild(fk.el);
          $('[data-ok]', m.el).onclick = async (e) => { if (!fk.validate()) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { const v = fk.values(); await act('recov.simpan', { tanggal: st.tanggal, baris: [{ produk: v.produk, jenis: 'Koreksi', nominal: v.nominal, debitur: v.debitur, keterangan: v.keterangan }] }); m.close(); toast('Koreksi tersimpan.', 'good'); muat(true); } catch (er) { toast(er.message, 'bad'); A.sibuk(e.tombol, false); } };
        };
      };
      const muat = (fresh) => (fresh ? get('recov.get', { tanggal: st.tanggal }, { fresh: true }).then((d) => aktif() && tulis(d)) : swr('recov.get', { tanggal: st.tanggal }, (d) => { if (aktif()) tulis(d); })).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      muat();
    }
  };

  // =========================================================== PIPELINE RECOVERIES
  A.pages.pipeline = {
    judul: 'Pipeline Recoveries',
    async render(el, args, aktif) {
      if (args[0] === 'baru' && isBO()) return formPipeline(el, null);
      if (args[0] && args[0] !== 'baru' && args[0] !== 'overdue') return detailPipeline(el, args.join('/'), aktif);
      const st = Object.assign(A.store.get('st_pipe', { status: 'Aktif', prioritas: '', ro: '', bo: '', produk: '', q: '', hal: 1 }), args[0] === 'overdue' ? { status: 'overdue' } : {});
      el.innerHTML = '<div class="page-h"><div><h1>Pipeline Recoveries</h1><p>Pipeline bernomor otomatis, prioritas P1/P2/P3, weighted pipeline & realisasi</p></div><div class="acts">' + (isBO() ? '<a class="btn pri lg" href="#/pipeline/baru">' + ic('plus', 'sm') + 'Pipeline Baru</a>' : '') + '</div></div>' +
        '<div class="card"><div class="filters"><div class="fld" style="flex:1;min-width:200px"><label>Cari</label><input class="inp" id="q" placeholder="Debitur/cabang bank, No. CL, No. pipeline" value="' + esc(st.q) + '"></div>' + A.filterUnitHtml(st) + '<div class="fld"><label>Prioritas</label><select class="inp" id="pr"><option value="">Semua</option><option>P1</option><option>P2</option><option>P3</option></select></div></div><div class="filters" style="padding-top:0"><div class="opts" id="sts"></div></div></div>' +
        '<div class="grid g4 kpis mt" id="sum"></div><div class="card mt" id="isi">' + skel(6) + '</div>';
      $('#pr', el).value = st.prioritas;
      const simpan = () => A.store.set('st_pipe', st);
      A.ikatFilter(el, st, () => { st.hal = 1; st.status = st.status === 'overdue' ? 'Aktif' : st.status; simpan(); if (location.hash !== '#/pipeline') location.hash = '#/pipeline'; else A.route(); });
      $('#pr', el).onchange = (e) => { st.prioritas = e.target.value; st.hal = 1; simpan(); muat(); };
      $('#q', el).oninput = A.debounce((e) => { st.q = e.target.value; st.hal = 1; simpan(); muat(); }, 350);
      const STS = [['Aktif', 'Aktif'], ['Menunggu', 'Menunggu RO'], ['overdue', 'Perlu Tindak Lanjut'], ['Open', 'Open'], ['On Progress', 'On Progress'], ['Partial Realized', 'Partial'], ['Realized', 'Realized'], ['Failed', 'Failed'], ['Deferred', 'Deferred'], ['', 'Semua']];
      const tulisSts = () => { $('#sts', el).innerHTML = STS.map((s) => '<button data-s="' + s[0] + '" class="' + (st.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>').join(''); };
      $('#sts', el).onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; st.status = b.dataset.s; st.hal = 1; simpan(); tulisSts(); muat(); };
      tulisSts();
      const muat = () => swr('pipeline.list', { status: st.status === 'overdue' ? '' : st.status, overdue: st.status === 'overdue' ? 1 : '', prioritas: st.prioritas, ro: st.ro, bo: st.bo, produk: st.produk, q: st.q, hal: st.hal, per: 50 }, (d) => {
        if (!aktif()) return; const r = d.ringkasan;
        $('#sum', el).innerHTML = '<div class="card metric"><span class="lab">Nilai pipeline</span><div class="big">' + M(r.nilai) + '</div><div class="sub">' + r.jumlah + ' pipeline</div></div><div class="card metric"><span class="lab">Weighted pipeline</span><div class="big">' + M(r.weighted) + '</div><div class="sub">P1 ' + pct(+(A.boot.cfg.PROB_P1 || 0.9), 0) + ' · P2 ' + pct(+(A.boot.cfg.PROB_P2 || 0.5), 0) + ' · P3 ' + pct(+(A.boot.cfg.PROB_P3 || 0.25), 0) + '</div></div>' +
          '<div class="card metric"><span class="lab">Total realisasi</span><div class="big">' + M(r.realisasi) + '</div><div class="sub">Rasio ' + pct(r.nilai ? r.realisasi / r.nilai : null) + '</div></div><div class="card metric"><span class="lab">Per prioritas</span><div class="row mt-s">' + ['P1', 'P2', 'P3'].map((p) => pill(p + ': ' + ((r.perPrioritas[p] || {}).n || 0), p.toLowerCase())).join('') + '</div></div>';
        $('#isi', el).innerHTML = tabel([{ l: 'Pipeline', f: (p) => '<span class="t-main">' + esc(p.Nama_Debitur) + '</span><div class="t-sub">' + esc(p.Nomor_Pipeline) + (p.Nomor_CL ? ' · CL ' + esc(p.Nomor_CL) : '') + '</div>' }, { l: 'Unit / PIC', f: (p) => esc(A.unitNama(p.Kode_Unit)) + '<div class="t-sub">' + esc(p.Nama_PIC) + '</div>' }, { l: 'Prioritas', f: (p) => pill(p.Prioritas, p.Prioritas.toLowerCase()) },
          { l: 'Status', f: (p) => stPill(p.Status_Pipeline) + (p.Status_Approval !== 'Disetujui' ? ' ' + pill(p.Status_Approval, p.Status_Approval === 'Dikembalikan' ? 'bad' : 'warn') : '') + (p.Perlu_Tindak_Lanjut === 'YA' ? ' ' + pill('TL ' + p.umur + ' hr', 'bad') : '') }, { l: 'Nilai', n: 1, f: (p) => M(p.Nilai_Pipeline, 2) }, { l: 'Weighted', n: 1, f: (p) => M(p.Weighted_Pipeline, 2) }, { l: 'Realisasi', n: 1, f: (p) => M(p.Total_Realisasi, 2) }, { l: 'Target', f: (p) => tgl(p.Target_Tgl_Realisasi, false) }],
          d.rows, { klik: true, kelas: 'pl-tabel', idBaris: (x) => x.Nomor_Pipeline, kosong: 'Belum ada pipeline', kosongAksi: isBO() ? '<a class="btn pri" href="#/pipeline/baru">' + ic('plus', 'sm') + 'Pipeline baru</a>' : '' }) + A.pager(d.total, st.hal, 50, (h) => { st.hal = h; simpan(); muat(); });
        $$('tr[data-i]', el).forEach((tr) => (tr.onclick = () => (location.hash = '#/pipeline/' + d.rows[+tr.dataset.i].Nomor_Pipeline)));
        A.detailSenggang(el, 5);
      }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = kosong('Gagal memuat', esc(e.message)); });
      muat();
    }
  };
  function formPipeline(el, p) {
    const me = A.boot.me, pics = (A.boot.pics || []).filter((x) => x.unit === me.unit), prob = (k) => +(A.boot.cfg['PROB_' + k] || { P1: 0.9, P2: 0.5, P3: 0.25 }[k] || 0);
    let pdf = p ? p.PDF_Bukti : '', pdfNama = '', siap = false;
    const gantiProduk = pemisahKelompok(p && p.Produk_Code);   // isian nama & CL mengikuti kelompok produk
    // pipeline Perlu Tindak Lanjut: boleh diubah ke P1 tanpa PDF bukti (sama dengan aturan server)
    const bebasPdf = !!p && (p.Perlu_Tindak_Lanjut === 'YA' || (p.Prioritas === 'P1' && !p.PDF_Bukti));
    el.innerHTML = '<div class="page-h"><div><a href="#/pipeline" class="small">' + ic('cl', 'sm') + ' Pipeline Recoveries</a><h1>' + (p ? 'Ubah Pipeline ' + esc(p.Nomor_Pipeline) : 'Pipeline Baru') + '</h1><p>' + (p && p.Status_Approval === 'Disetujui' ? 'Perubahan nilai, prioritas, atau target tanggal memerlukan approval ulang RO.' : 'Nomor pipeline dibuat otomatis oleh server saat disimpan.') + '</p></div></div><div class="card"><div class="card-b" id="fbox"></div><div class="savebar"><a class="btn" href="#/pipeline">Batal</a><button class="btn pri" id="simpan">' + ic('send', 'sm') + 'Simpan & Ajukan</button></div></div>';
    const f = buatForm([
      { section: 'Identitas', icon: 'pipe' },
      { k: 'Nomor_Pipeline', label: 'a. Nomor Pipeline', readonly: 1, ph: 'Otomatis: 0001/' + me.unit + '/MM/YYYY' },
      { k: 'Username_PIC', label: 'b. Nama PIC', type: 'select', req: 1, opts: pics.map((x) => [x.username, x.nama]) },
      { k: 'kc', label: isBO() ? 'c. Kantor Cabang' : 'c. Unit', readonly: 1 },
      { k: 'Produk_Code', label: 'd. Produk', type: 'select', req: 1, opts: prodOpsi, onChange: gantiProduk, help: 'Isian berikutnya menyesuaikan produk yang dipilih.' },
      { k: 'Nama_Debitur', label: 'e. Nama Debitur/Principal', req: 1, when: (v) => kelompok(v.Produk_Code) === 'debitur' },
      { k: 'Nomor_CL', label: 'f. Nomor Register/CL', req: 1, help: 'Satu CL hanya boleh satu pipeline aktif.', when: (v) => kelompok(v.Produk_Code) === 'debitur' },
      { k: 'Nama_Debitur', label: 'e. Nama Cabang Bank', req: 1, ph: 'mis. BRI Cabang Veteran', when: (v) => kelompok(v.Produk_Code) === 'bank' },
      { k: 'Nomor_CL', label: 'f. Nomor Register/CL (opsional)', help: 'Boleh dikosongkan. Bila diisi, satu CL hanya boleh satu pipeline aktif.', when: (v) => kelompok(v.Produk_Code) === 'bank' },
      { k: 'Outstanding_SHS', label: 'g. Outstanding SHS (Rp)', type: 'money', req: 1, positif: 1 },
      { section: 'Prioritas & nilai', icon: 'target' },
      { k: 'Prioritas', label: 'h. Kategori Prioritas', type: 'opts', req: 1, opts: [['P1', 'P1 (' + pct(prob('P1'), 0) + ')'], ['P2', 'P2 (' + pct(prob('P2'), 0) + ')'], ['P3', 'P3 (' + pct(prob('P3'), 0) + ')']], onChange: () => wp() },
      { k: 'Kriteria_Prioritas', label: 'Kriteria master', type: 'custom', render: (box, v) => { const x = (A.boot.prioritas || []).filter((q) => q.Kode === v.Prioritas)[0]; box.innerHTML = '<div class="box small" style="margin:0">' + esc(x ? x.Dasar_Penetapan : 'Pilih prioritas untuk melihat kriteria.') + '</div>'; } },
      { k: 'Dasar_Prioritas', label: 'i. Dasar Penetapan Prioritas', type: 'textarea', req: 1, full: 1, rows: 2 },
      { k: 'Nilai_Pipeline', label: 'j. Nilai Pipeline (Rp)', type: 'money', req: 1, positif: 1, onChange: () => wp(), check: (x, v) => (num(x) > num(v.Outstanding_SHS) ? 'Tidak boleh melebihi Outstanding SHS.' : '') },
      { k: 'wp', label: 'k–l. Probabilitas & Weighted Pipeline (otomatis)', type: 'custom', render: (box) => { box.id = 'wpBox'; if (siap) wp(); } },
      { section: 'Target & bukti', icon: 'cal' },
      { k: 'Target_Tgl_Realisasi', label: 'm. Target Tanggal Realisasi', type: 'date', req: 1, min: today() },
      { k: 'Target_Tindak_Lanjut', label: 'q. Target Tindak Lanjut', type: 'date', req: 1, check: (x, v) => (x && v.Target_Tgl_Realisasi && x > v.Target_Tgl_Realisasi ? 'Harus ≤ target tanggal realisasi.' : '') },
      { k: 'Jenis_Bukti', label: 'n. Dasar / Bukti Pendukung', type: 'select', req: 1, opts: (A.boot.bukti || []).map((b) => [b.Kode, b.Nama]) },
      { k: 'pdf', label: bebasPdf ? 'PDF bukti (opsional — pipeline Perlu Tindak Lanjut)' : 'PDF bukti (wajib untuk P1)', type: 'custom', render: (box, v) => { box.innerHTML = '<div class="row"><button type="button" class="btn" data-up>' + ic('doc', 'sm') + 'Unggah PDF</button><span class="small" data-info>' + (pdf ? '✓ ' + esc(pdfNama || 'PDF tersimpan') : '') + '</span></div>'; $('[data-up]', box).onclick = async () => { const r = await A.pilihPdf('pipeline'); if (r) { pdf = r.fileId; pdfNama = r.nama; $('[data-info]', box).textContent = '✓ ' + r.nama; } }; } },
      { k: 'Strategi_Penagihan', label: 'o. Strategi Penagihan', type: 'textarea', req: 1, full: 1, rows: 2 },
      { k: 'Tindak_Lanjut', label: 'p. Tindak Lanjut', type: 'textarea', req: 1, full: 1, rows: 2 },
      { k: 'Keterangan', label: 's. Keterangan (perkembangan)', type: 'textarea', full: 1, rows: 2, help: 'Setiap perubahan disimpan sebagai riwayat.' }
    ], Object.assign({ Username_PIC: me.username, kc: me.unitNama }, p || {}), { picu: ['Produk_Code'] });
    $('#fbox', el).appendChild(f.el);
    const wp = () => { const b = $('#wpBox', el); if (!b) return; const pr = f.get('Prioritas'), n = num(f.get('Nilai_Pipeline')), pb = p && p.Prioritas === pr && num(p.Nilai_Pipeline) === n ? +p.Probabilitas : prob(pr); b.innerHTML = '<div class="box" style="margin:0">Probabilitas <b>' + (pr ? pct(pb, 0) : '–') + '</b> · Weighted <b>' + rp(n * (pr ? pb : 0)) + '</b></div>'; const kr = $('[data-custom="Kriteria_Prioritas"]', el); if (kr) { const x = (A.boot.prioritas || []).filter((q) => q.Kode === pr)[0]; kr.innerHTML = '<div class="box small" style="margin:0">' + esc(x ? x.Dasar_Penetapan : '') + '</div>'; } };
    siap = true; wp();
    $('#simpan', el).onclick = async (e) => {
      if (!f.validate()) return toast('Periksa isian yang ditandai.', 'bad');
      if (f.get('Prioritas') === 'P1' && !pdf && !bebasPdf) return toast('PDF bukti wajib untuk prioritas P1.', 'bad');
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try {
        const r = await act('pipeline.simpan', Object.assign(f.values(), { PDF_Bukti: pdf }));
        toast(r.Status_Approval === 'Menunggu' ? 'Pipeline ' + r.Nomor_Pipeline + ' diajukan ke RO.' : 'Perubahan disimpan.', 'good');
        // form ubah dibuka di alamat detail yang sama: hashchange tidak terjadi, jadi gambar ulang detailnya langsung
        const tujuan = '#/pipeline/' + r.Nomor_Pipeline;
        if (location.hash === tujuan) A.route(); else location.hash = tujuan;
      } catch (er) { errForm(f, er); } finally { A.sibuk(e.tombol, false); }
    };
  }
  async function detailPipeline(el, nomor, aktif) {
    el.innerHTML = skel(8);
    let d; try { d = await get('pipeline.get', { id: nomor }, { ttl: 30, solo: true }); } catch (e) { el.innerHTML = '<div class="card pad">' + kosong('Pipeline tidak dapat dibuka', esc(e.message), '<a class="btn" href="#/pipeline">Kembali</a>') + '</div>'; return; }
    if (!aktif()) return;
    const p = d.pipeline, me = A.boot.me, selesai = ['Realized', 'Failed'].indexOf(p.Status_Pipeline) > -1, prog = num(p.Nilai_Pipeline) ? num(p.Total_Realisasi) / num(p.Nilai_Pipeline) : 0;
    el.innerHTML = '<div class="page-h"><div><a href="#/pipeline" class="small">' + ic('cl', 'sm') + ' Pipeline Recoveries</a><div class="row"><h1>' + esc(p.Nama_Debitur) + '</h1>' + pill(p.Prioritas, p.Prioritas.toLowerCase()) + stPill(p.Status_Pipeline) + pill('Approval: ' + p.Status_Approval, p.Status_Approval === 'Disetujui' ? 'good' : p.Status_Approval === 'Dikembalikan' ? 'bad' : 'warn') + (p.Perlu_Tindak_Lanjut === 'YA' ? pill('Perlu tindak lanjut', 'bad') : '') + '</div><p class="num">' + esc(p.Nomor_Pipeline) + (p.Nomor_CL ? ' · CL ' + esc(p.Nomor_CL) : '') + ' · ' + esc(A.unitNama(p.Kode_Unit)) + ' · ' + esc(p.Nama_PIC) + '</p></div><div class="acts">' +
      (isBO() && !selesai ? '<button class="btn pri" data-a="terima">' + ic('money', 'sm') + 'Catat Penerimaan</button><button class="btn" data-a="status">Ubah Status</button><button class="btn" data-a="edit">' + ic('edit', 'sm') + 'Ubah</button>' : '') + (!isBO() ? '<button class="btn" data-a="catat">' + ic('msg', 'sm') + 'Kirim Catatan</button>' : '') + (me.role === 'KP' && !p.Dibatalkan_KP ? '<button class="btn danger" data-a="invalid">Tandai Tidak Valid</button>' : '') + '</div></div>' +
      '<div class="grid g4 kpis"><div class="card metric"><span class="lab">Nilai pipeline</span><div class="big">' + rp(p.Nilai_Pipeline) + '</div><div class="sub">Outstanding SHS ' + rp(p.Outstanding_SHS) + '</div></div><div class="card metric"><span class="lab">Weighted (' + pct(+p.Probabilitas, 0) + ')</span><div class="big">' + rp(p.Weighted_Pipeline) + '</div></div><div class="card metric"><span class="lab">Total realisasi</span><div class="big good">' + rp(p.Total_Realisasi) + '</div>' + A.Chart.hbar(prog, 'var(--good)') + '<div class="sub">Sisa ' + rp(p.Sisa) + '</div></div><div class="card metric"><span class="lab">Target realisasi</span><div class="big">' + tgl(p.Target_Tgl_Realisasi, false) + '</div><div class="sub">Tindak lanjut ' + tgl(p.Target_Tindak_Lanjut, false) + '</div></div></div>' +
      '<div class="grid g2 mt"><div class="card pad"><h3>Rincian (field a–s)</h3><div class="kv mt">' + [['Produk', (A.prod(p.Produk_Code) || {}).Nama_Produk || p.Produk_Code], ['Dasar prioritas', p.Dasar_Prioritas], ['Dasar/bukti', ((A.boot.bukti || []).filter((b) => b.Kode === p.Jenis_Bukti)[0] || {}).Nama || p.Jenis_Bukti], ['Strategi penagihan', p.Strategi_Penagihan], ['Tindak lanjut', p.Tindak_Lanjut], ['Keterangan', p.Keterangan || '–'], ['Diajukan', A.waktu(p.Diajukan_Pada)], ['Diputuskan', p.Diputuskan_Pada ? A.waktu(p.Diputuskan_Pada) + ' · ' + p.Diputuskan_Oleh : '–'], ['Catatan RO', p.Catatan_RO || '–']].concat(p.Dibatalkan_KP ? [['Dibatalkan KP', p.Dibatalkan_KP]] : [])
        .map((x) => '<div><div class="k">' + x[0] + '</div><div class="v">' + esc(x[1]) + '</div></div>').join('') + '</div>' + (p.PDF_Bukti ? '<button class="btn sm mt" data-file="' + esc(p.PDF_Bukti) + '">' + ic('doc', 'sm') + 'PDF bukti</button>' : '') + '</div>' +
      '<div class="stack"><div class="card"><div class="card-h"><h3>Riwayat penerimaan</h3></div>' + tabel([{ l: 'Tanggal', f: (r) => tgl(r.Tanggal, false) }, { l: 'Nominal', n: 1, f: (r) => rp(r.Nominal) }, { l: 'Keterangan', f: (r) => esc(r.Keterangan) + (r.PDF_Bukti ? ' <button class="btn sm" data-file="' + esc(r.PDF_Bukti) + '">PDF</button>' : '') }], d.realisasi, { kosong: 'Belum ada penerimaan', cards: false }) + '</div>' +
      '<div class="card"><div class="card-h"><h3>Riwayat perubahan</h3></div><div class="card-b">' + (d.riwayat.length ? d.riwayat.map((r) => '<div style="padding:8px 0;border-bottom:1px solid var(--border)"><div class="small muted">' + A.waktu(r.Waktu) + ' · ' + esc(r.Username) + '</div><div>' + esc(r.Perubahan) + '</div>' + (r.Keterangan ? '<div class="small muted">' + esc(r.Keterangan) + '</div>' : '') + '</div>').join('') : '<div class="small muted">Belum ada riwayat.</div>') + '</div></div>' +
      (d.jadwal.length ? '<div class="card"><div class="card-h"><h3>Kunjungan terkait</h3></div>' + tabel([{ l: 'Tanggal', f: (j) => tgl(j.Tanggal_Kunjungan, false) }, { l: 'Tujuan', k: 'Tujuan' }, { l: 'Status', f: (j) => stPill(j.Status_Jadwal) }], d.jadwal, { klik: true, cards: false }) + '</div>' : '') + '</div></div>';
    el.onclick = async (e) => {
      const fb = e.target.closest('[data-file]'); if (fb) return A.bukaBerkas(fb.dataset.file);
      const tr = e.target.closest('tr[data-i]'); if (tr && d.jadwal[+tr.dataset.i]) return detailJadwal(d.jadwal[+tr.dataset.i].ID_Jadwal);
      const b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'edit') { const box = document.createElement('div'); el.replaceWith(box); formPipeline(box, p); }
      if (b.dataset.a === 'terima') {
        let pdf = '';
        const m = modal({ title: 'Catat Penerimaan Pipeline', size: 'narrow', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>' });
        const fm = buatForm([{ k: 'tanggal', label: 'Tanggal penerimaan', type: 'date', req: 1, max: today(), full: 1 }, { k: 'nominal', label: 'Nominal (Rp)', type: 'money', req: 1, positif: 1, full: 1, help: 'Sisa pipeline: ' + rp(p.Sisa) }, { k: 'keterangan', label: 'Keterangan', type: 'textarea', rows: 2, full: 1 }, { k: 'pdf', label: 'Bukti PDF (opsional)', type: 'custom', full: 1, render: (box) => { box.innerHTML = '<button type="button" class="btn sm">' + ic('doc', 'sm') + 'Unggah PDF</button> <span class="small"></span>'; $('button', box).onclick = async () => { const r = await A.pilihPdf('pipeline'); if (r) { pdf = r.fileId; $('span', box).textContent = '✓ ' + r.nama; } }; } }], { tanggal: today() });
        m.body.appendChild(fm.el);
        $('[data-ok]', m.el).onclick = async (ev) => { if (!fm.validate()) return; A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true); try { await act('pipeline.realisasi', Object.assign(fm.values(), { id: p.Nomor_Pipeline, pdf })); m.close(); toast('Penerimaan tercatat.', 'good'); detailPipeline(el, nomor, aktif); } catch (er) { errForm(fm, er); A.sibuk(ev.tombol, false); } };
      }
      if (b.dataset.a === 'status') {
        const m = modal({ title: 'Ubah Status Pipeline', size: 'narrow', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Simpan</button>' });
        const fm = buatForm([{ k: 'status', label: 'Status', type: 'select', req: 1, full: 1, opts: [['Open', 'Open'], ['On Progress', 'On Progress'], ['Failed', 'Failed (wajib keterangan)'], ['Deferred', 'Deferred (wajib target baru)']] }, { k: 'targetBaru', label: 'Target tanggal baru', type: 'date', full: 1, min: today(), req: (v) => v.status === 'Deferred', when: (v) => v.status === 'Deferred' }, { k: 'keterangan', label: 'Keterangan', type: 'textarea', full: 1, rows: 2, req: (v) => v.status === 'Failed' }], { status: p.Status_Pipeline });
        m.body.appendChild(fm.el);
        $('[data-ok]', m.el).onclick = async (ev) => { if (!fm.validate()) return; A.sibuk(ev.tombol = ev.tombol || ev.currentTarget, true); try { await act('pipeline.status', Object.assign(fm.values(), { id: p.Nomor_Pipeline })); m.close(); toast('Status diperbarui.', 'good'); detailPipeline(el, nomor, aktif); } catch (er) { errForm(fm, er); A.sibuk(ev.tombol, false); } };
      }
      if (b.dataset.a === 'catat' && A.kirimCatatan) A.kirimCatatan({ refJenis: 'pipeline', refId: p.Nomor_Pipeline, unit: p.Kode_Unit, pic: p.Username_PIC, judul: 'Pipeline ' + p.Nomor_Pipeline });
      if (b.dataset.a === 'invalid') { const al = await A.mintaTeks('Tandai data tidak valid', 'Alasan', true, 'Tandai'); if (al === null) return; try { await act('data.batalkan', { jenis: 'pipeline', id: p.Nomor_Pipeline, alasan: al }); toast('Ditandai tidak valid.', 'good'); detailPipeline(el, nomor, aktif); } catch (er) { toast(er.message, 'bad'); } }
    };
  }

  // =========================================================== ANGGARAN
  A.pages.anggaran = {
    judul: 'Anggaran',
    async render(el, args, aktif) {
      const me = A.boot.me, st = { tahun: +today().slice(0, 4), ro: '', bo: '', status: '' }, isRO = me.role === 'RO', bisaAju = isBO() || isRO;
      const milik = (a) => bisaAju && a.Kode_Unit === me.unit;       // BO: anggaran BO-nya; RO: anggaran RO sendiri (disetujui KP)
      el.innerHTML = '<div class="page-h"><div><h1>Anggaran</h1><p>' + (isBO() ? 'Pengajuan penggunaan anggaran, approval RO, dan pertanggungjawaban dengan PDF memorandum' : isRO ? 'Anggaran RO Anda (diajukan ke KP) serta pengajuan, realisasi, dan serapan anggaran BO binaan' : 'Pagu, pengajuan, approval, realisasi, dan serapan anggaran RO & BO. Anggaran RO disetujui KP.') + '</p></div><div class="acts">' + (bisaAju ? '<button class="btn pri lg" data-a="ajukan">' + ic('plus', 'sm') + (isRO ? 'Ajukan Anggaran RO' : 'Ajukan Anggaran') + '</button>' : '') + (me.role === 'KP' ? '<button class="btn" data-a="pagu">' + ic('sliders', 'sm') + 'Kelola Pagu</button>' : '') + '</div></div>' +
        '<div class="card"><div class="filters"><div class="fld"><label>Tahun</label><select class="inp" id="th">' + [st.tahun + 1, st.tahun, st.tahun - 1].map((y) => '<option' + (y === st.tahun ? ' selected' : '') + '>' + y + '</option>').join('') + '</select></div>' + (isBO() ? '' : A.filterUnitHtml(st, { produk: false })) + '<div class="fld"><label>Status</label><select class="inp" id="sts"><option value="">Semua</option>' + ['Diajukan', 'Disetujui', 'Ditolak', 'Dipertanggungjawabkan', 'Diterima', 'Perlu Revisi'].map((s) => '<option>' + s + '</option>').join('') + '</select></div></div></div><div id="isi" class="mt">' + skel(6) + '</div>';
      let D0 = null;
      $('#th', el).onchange = (e) => { st.tahun = +e.target.value; muat(); };
      $('#sts', el).onchange = (e) => { st.status = e.target.value; muat(); };
      A.ikatFilter(el, st, muat);
      el.onclick = (e) => {
        const fb = e.target.closest('[data-file]'); if (fb) return A.bukaBerkas(fb.dataset.file);
        const b = e.target.closest('[data-a]'); if (!b) return;
        if (b.dataset.a === 'ajukan') formAnggaran(null, D0, muat);
        if (b.dataset.a === 'pagu') kelolaPagu(st.tahun, muat);
        if (b.dataset.a === 'lpj') { const a = D0.rows.filter((x) => x.ID_Anggaran === b.dataset.id)[0]; lpj(a, muat); }
        if (b.dataset.a === 'ubah') { const a = D0.rows.filter((x) => x.ID_Anggaran === b.dataset.id)[0]; formAnggaran(a, D0, muat); }
      };
      function muat() {
        swr('anggaran.list', { tahun: st.tahun, ro: st.ro, bo: st.bo, status: st.status }, (d) => {
          if (!aktif()) return; D0 = d;
          const ring = d.ringkasan;
          const mataN = (k) => ((A.boot.mata || []).filter((m) => m.Kode === k)[0] || {}).Nama || k;
          const kartuSisa = Object.keys(d.pagu).filter((k) => k.split('|')[0] === me.unit);
          const sisaSaya = (isBO() || isRO) && kartuSisa.length ? (isRO ? '<div class="small muted" style="margin:0 0 8px"><b>Sisa pagu anggaran RO Anda</b></div>' : '') + '<div class="grid g3">' + kartuSisa.map((k) => { const mt = k.split('|')[1], pg = d.pagu[k], sisa = d.sisa[k], ser = pg ? (pg - sisa) / pg : 0; return '<div class="card metric"><span class="lab">' + esc(mataN(mt)) + '</span><div class="big">' + rp(sisa) + '</div><div class="sub">Sisa dari pagu ' + rp(pg) + '</div>' + A.Chart.hbar(ser, ser > 1 ? 'var(--bad)' : 'var(--navy)') + '</div>'; }).join('') + '</div>' : '';
          // Efektivitas anggaran (backend ≥ 3.6.0): recoveries diterima KUR + NON KUR ÷ realisasi anggaran (LPJ)
          const E = d.efektivitas, adaEfek = !!E && ring.every((r) => r.rec !== undefined);
          const kolEfek = adaEfek ? [{ l: 'Recoveries', n: 1, f: (r) => '<span class="t-main">' + A.rpPendek(r.rec) + '</span><div class="t-sub">KUR ' + A.rpPendek(r.recKur) + ' · NON ' + A.rpPendek(r.recNon) + (r.wilayah ? ' · wilayah' : '') + '</div>' },
            { l: 'Efektivitas', n: 1, f: (r) => (r.efek === null ? '<span class="muted">–</span><div class="t-sub">belum ada realisasi</div>' : '<b>' + kali(r.efek) + '</b><div class="t-sub">' + (r.wilayah ? 'anggaran RO + BO ' + A.rpPendek(r.biayaEfek) : 'KUR ' + kali(r.efekKur) + ' · NON ' + kali(r.efekNon)) + '</div>') }] : [];
          const efekHtml = adaEfek ? efektivitasKartu(E, isBO() ? 'BO Anda' : isRO && !st.bo ? 'wilayah Anda (RO + BO binaan)' : st.bo ? A.unitNama(st.bo) : st.ro ? 'wilayah ' + A.unitNama(st.ro) : 'nasional') : '';
          const atas = isBO() ? sisaSaya + (efekHtml ? '<div class="' + (sisaSaya ? 'mt' : '') + '">' + efekHtml + '</div>' : '')
            : sisaSaya + (efekHtml ? '<div class="' + (sisaSaya ? 'mt' : '') + '">' + efekHtml + '</div>' : '') + '<div class="card' + (sisaSaya || efekHtml ? ' mt' : '') + '"><div class="card-h"><h3>Serapan' + (adaEfek ? ' & efektivitas' : '') + ' anggaran per unit</h3><span class="small muted">Serapan = realisasi ÷ pagu (> 100% merah)' + (adaEfek ? ' · Efektivitas = recoveries KUR + NON KUR ÷ realisasi anggaran; baris RO dihitung per wilayah' : '') + '</span></div>' + tabel([{ l: 'Unit', f: (r) => '<b>' + esc(r.nama) + '</b>' + (r.level === 'RO' ? ' ' + pill('RO', 'navy') : '') }, { l: 'Pagu', n: 1, f: (r) => rp(r.pagu) }, { l: 'Pengajuan', n: 1, f: (r) => rp(r.pengajuan) }, { l: 'Realisasi', n: 1, f: (r) => rp(r.realisasi) }, { l: 'Serapan', n: 1, f: (r) => '<b class="' + (r.serapan > 1 ? 'bad' : '') + '">' + pct(r.serapan) + '</b>' }, { l: '', f: (r) => '<div style="width:120px">' + A.Chart.hbar(r.serapan, r.serapan > 1 ? 'var(--bad)' : 'var(--navy)') + '</div>' }].concat(kolEfek), ring, { kosong: 'Belum ada pagu tahun ini', maxH: 420 }) + '</div>';
          $('#isi', el).innerHTML = atas + '<div class="card mt"><div class="card-h"><h3>Pengajuan & pertanggungjawaban ' + st.tahun + '</h3></div>' + tabel([{ l: 'Keperluan', f: (a) => '<span class="t-main">' + esc(a.Keperluan) + '</span><div class="t-sub">' + esc(mataN(a.Mata_Anggaran)) + (isBO() ? '' : ' · ' + esc(A.unitNama(a.Kode_Unit)) + (a.penyetuju === 'KP' ? ' (RO)' : '')) + '</div>' }, { l: 'Kegiatan', f: (a) => tgl(a.Tgl_Kegiatan, false) }, { l: 'Pengajuan', n: 1, f: (a) => rp(a.Nominal_Pengajuan) }, { l: 'Realisasi', n: 1, f: (a) => (a.Nominal_Realisasi !== '' ? rp(a.Nominal_Realisasi) : '–') },
            { l: 'Status', f: (a) => pill(a.Status, { Diajukan: '', Disetujui: 'good', Ditolak: 'bad', Dipertanggungjawabkan: 'info', Diterima: 'navy', 'Perlu Revisi': 'warn' }[a.Status]) + (a.penyetuju === 'KP' && ['Diajukan', 'Dipertanggungjawabkan'].indexOf(a.Status) > -1 ? '<div class="t-sub">Menunggu persetujuan KP</div>' : '') + (a.Catatan_RO ? '<div class="t-sub">' + (a.penyetuju === 'KP' ? 'KP: ' : '') + esc(a.Catatan_RO) + '</div>' : '') },
            { l: 'Memorandum', f: (a) => (a.PDF_Memorandum ? '<button class="btn sm" data-file="' + esc(a.PDF_Memorandum) + '">' + ic('doc', 'sm') + esc(a.Nomor_Memorandum || 'PDF') + '</button>' : '–') },
            { l: '', f: (a) => (milik(a) && ['Disetujui', 'Perlu Revisi'].indexOf(a.Status) > -1 ? '<button class="btn sm pri" data-a="lpj" data-id="' + esc(a.ID_Anggaran) + '">Pertanggungjawaban</button>' : milik(a) && ['Diajukan', 'Ditolak'].indexOf(a.Status) > -1 ? '<button class="btn sm" data-a="ubah" data-id="' + esc(a.ID_Anggaran) + '">Ubah</button>' : '') }], d.rows, { kosong: 'Belum ada pengajuan anggaran' }) + '</div>';
        }).catch((e) => { if (aktif()) $('#isi', el).innerHTML = '<div class="card pad">' + kosong('Gagal memuat', esc(e.message)) + '</div>'; });
      }
      muat();
    }
  };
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
  async function formAnggaran(a, d, done) {
    const me = A.boot.me, ke = me.role === 'RO' ? 'KP' : 'RO', m = modal({ title: a ? 'Ubah Pengajuan Anggaran' : me.role === 'RO' ? 'Ajukan Anggaran RO' : 'Ajukan Anggaran', body: '', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Ajukan ke ' + ke + '</button>' });
    let jd = []; try { jd = (await get('jadwal.list', { dari: addD(today(), -30), sampai: addD(today(), 60), per: 200 }, { ttl: 60 })).rows.filter((j) => j.Status_Jadwal !== 'Cancelled' && j.Kode_Unit === me.unit); } catch (e) { }
    // RO: sisa pagu RO sendiri selalu dari data tanpa filter BO (kunci sama dengan halaman → biasanya sudah ada di cache)
    if (me.role === 'RO' && !(d && Object.keys(d.sisa || {}).some((k) => k.indexOf(me.unit + '|') === 0))) { try { d = await get('anggaran.list', { tahun: +today().slice(0, 4), ro: '', bo: '', status: '' }, { ttl: 30 }); } catch (e) { } }
    const sisaTxt = (mata) => { const k = me.unit + '|' + mata; return d && d.sisa[k] !== undefined ? 'Sisa pagu: <b>' + rp(d.sisa[k]) + '</b>' : 'Pagu belum ditetapkan KP.'; };
    const f = buatForm([{ k: 'Mata_Anggaran', label: 'Mata anggaran', type: 'select', req: 1, full: 1, opts: (A.boot.mata || []).map((x) => [x.Kode, x.Nama]), onChange: (v) => { const h = $('[data-f="Nominal_Pengajuan"] .help', m.el); if (h) h.innerHTML = sisaTxt(v); } },
      { k: 'Keperluan', label: 'Keperluan', type: 'textarea', req: 1, full: 1, rows: 2 }, { k: 'ID_Jadwal', label: 'Jadwal kegiatan terkait (opsional)', type: 'select', full: 1, opts: jd.map((j) => [j.ID_Jadwal, tglS(j.Tanggal_Kunjungan) + ' · ' + j.Nama_Debitur + ' · ' + j.Tujuan]), onChange: (v, all, api) => { const j = jd.filter((x) => x.ID_Jadwal === v)[0]; if (j) api.set('Tgl_Kegiatan', j.Tanggal_Kunjungan); } },
      { k: 'Tgl_Kegiatan', label: 'Tanggal kegiatan', type: 'date', req: 1 }, { k: 'Nominal_Pengajuan', label: 'Nominal (Rp)', type: 'money', req: 1, positif: 1, help: 'Pilih mata anggaran untuk melihat sisa pagu.' }], a || {});
    m.body.appendChild(f.el);
    if (a) { const h = $('[data-f="Nominal_Pengajuan"] .help', m.el); if (h) h.innerHTML = sisaTxt(a.Mata_Anggaran); }
    $('[data-ok]', m.el).onclick = async (e) => { if (!f.validate()) return; A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await act('anggaran.ajukan', Object.assign(f.values(), { ID_Anggaran: a ? a.ID_Anggaran : '' })); m.close(); toast('Pengajuan dikirim ke ' + ke + '.', 'good'); done(); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); } };
  }
  function lpj(a, done) {
    let pdf = a.PDF_Memorandum || '';
    const ke = a.penyetuju === 'KP' ? 'KP' : 'RO';
    const m = modal({ title: 'Pertanggungjawaban Anggaran', body: '<div class="box" style="margin-top:0"><b>' + esc(a.Keperluan) + '</b><div class="small muted">Disetujui ' + rp(a.Nominal_Pengajuan) + (a.Catatan_RO ? ' · Catatan ' + ke + ': ' + esc(a.Catatan_RO) : '') + '</div></div>', foot: '<button class="btn" data-x>Batal</button><button class="btn pri" data-ok>Kirim</button>' });
    const f = buatForm([{ k: 'Nominal_Realisasi', label: 'Nominal realisasi (Rp)', type: 'money', req: 1, positif: 1 }, { k: 'Nomor_Memorandum', label: 'Nomor memorandum', req: 1 }, { k: 'PDF_Memorandum', label: 'PDF memorandum pertanggungjawaban (wajib)', type: 'custom', full: 1, render: (box) => { box.innerHTML = '<div class="row"><button type="button" class="btn">' + ic('doc', 'sm') + 'Unggah PDF</button><span class="small">' + (pdf ? '✓ PDF tersimpan' : '') + '</span></div>'; $('button', box).onclick = async () => { const r = await A.pilihPdf('memo'); if (r) { pdf = r.fileId; $('span', box).textContent = '✓ ' + r.nama; } }; } }], a);
    m.body.appendChild(f.el);
    $('[data-ok]', m.el).onclick = async (e) => { if (!f.validate()) return; if (!pdf) { f.errors({ PDF_Memorandum: 'PDF memorandum wajib diunggah.' }); return; } A.sibuk(e.tombol = e.tombol || e.currentTarget, true); try { await act('anggaran.lpj', Object.assign(f.values(), { ID_Anggaran: a.ID_Anggaran, PDF_Memorandum: pdf })); m.close(); toast('Pertanggungjawaban dikirim ke ' + ke + '.', 'good'); done(); } catch (er) { errForm(f, er); A.sibuk(e.tombol, false); } };
  }
  async function kelolaPagu(tahun, done) {
    const m = modal({ title: 'Kelola Pagu Anggaran ' + tahun, size: 'wide', body: skel(6), foot: '<button class="btn" data-x>Tutup</button><button class="btn pri" data-ok>Simpan Pagu</button>' });
    const mata = A.boot.mata || [], semua = A.boot.units || [], ros = semua.filter((u) => u.Level === 'RO');
    // urutan: tiap RO (anggaran RO, disetujui KP) diikuti BO binaannya; BO tanpa RO di akhir
    const bos = ros.reduce((l, r) => l.concat([r], semua.filter((u) => u.Level === 'BO' && u.Kode_RO_Induk === r.Kode_Unit)), []).concat(semua.filter((u) => u.Level === 'BO' && !ros.some((r) => r.Kode_Unit === u.Kode_RO_Induk)));
    let d; try { d = await get('pagu.list', { tahun }, { fresh: true }); } catch (e) { m.body.innerHTML = kosong('Gagal', esc(e.message)); return; }
    const cur = {}; d.rows.forEach((r) => (cur[r.Kode_Unit + '|' + r.Mata_Anggaran] = r.Pagu));
    m.body.innerHTML = '<p class="small muted" style="margin-top:0">Pagu per unit × mata anggaran (Rupiah). Baris <b>RO</b> = anggaran Regional Office sendiri (pengajuannya disetujui KP); baris BO disetujui RO pembina. Kosongkan bila tidak ada pagu.</p><div class="tbl-wrap" style="max-height:60vh"><table class="tbl"><thead><tr><th>Unit</th>' + mata.map((x) => '<th>' + esc(x.Nama) + '</th>').join('') + '</tr></thead><tbody>' +
      bos.map((u) => '<tr' + (u.Level === 'RO' ? ' class="pagu-ro"' : '') + '><td><b>' + esc(u.Nama_Singkat || u.Nama_Unit) + '</b>' + (u.Level === 'RO' ? ' ' + pill('RO', 'navy') : '') + '<div class="t-sub">' + u.Kode_Unit + '</div></td>' + mata.map((x) => '<td><input class="inp num" style="min-width:120px" data-u="' + u.Kode_Unit + '" data-m="' + x.Kode + '" value="' + (cur[u.Kode_Unit + '|' + x.Kode] ? A.ribu(cur[u.Kode_Unit + '|' + x.Kode]) : '') + '"></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    m.body.oninput = (e) => { if (e.target.dataset.u) { const r = e.target.value.replace(/[^\d]/g, ''); e.target.value = r ? A.ribu(r) : ''; e.target.dataset.ubah = 1; } };
    $('[data-ok]', m.el).onclick = async (e) => {
      const rows = $$('input[data-ubah]', m.body).map((i) => ({ unit: i.dataset.u, mata: i.dataset.m, pagu: num(i.value) }));
      if (!rows.length) return toast('Tidak ada perubahan.');
      A.sibuk(e.tombol = e.tombol || e.currentTarget, true);
      try { await act('pagu.simpan', { tahun, rows }); toast(rows.length + ' pagu tersimpan.', 'good'); m.close(); done(); } catch (er) { toast(er.message, 'bad'); A.sibuk(e.tombol, false); }
    };
  }

  // ---- Data awal tiap halaman (kunci sama persis dengan yang diminta render) → prefetch menu & baca-sesudah-simpan
  A.pages.jadwal.muat = () => { const st = A.store.get('st_jadwal', { view: 'daftar', status: '', mulai: senin(today()), ro: '', bo: '', bulan: today().slice(0, 7) }), r = rentangJadwal(st); return [['jadwal.list', { dari: r.dari, sampai: r.sampai, ro: st.ro, bo: st.bo, urut: 'lama', per: 500 }]]; };
  A.pages.realisasi.muat = () => [['jadwal.list', Object.assign({ realisasi: 1, dari: addD(today(), -60), sampai: today(), urut: 'lama', per: 200 }, isBO() ? {} : { milik: 1 })]];
  A.pages.recoveries.muat = () => [['recov.get', { tanggal: today() }]];
  A.pages.pipeline.muat = () => { const st = A.store.get('st_pipe', { status: 'Aktif', prioritas: '', ro: '', bo: '', produk: '', q: '', hal: 1 }); return [['pipeline.list', { status: st.status === 'overdue' ? '' : st.status, overdue: st.status === 'overdue' ? 1 : '', prioritas: st.prioritas, ro: st.ro, bo: st.bo, produk: st.produk, q: st.q, hal: st.hal, per: 50 }]]; };
  A.pages.anggaran.muat = () => [['anggaran.list', { tahun: +today().slice(0, 4), ro: '', bo: '', status: '' }]];
})();
