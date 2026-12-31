/* SiBroMo 3.0 — Tur Panduan untuk KP, RO, dan BO.
   1) Tur interaktif: menyorot setiap menu & tombol penting langkah demi langkah (bisa di laptop & HP).
   2) Topik panduan: cara memakai tiap menu, langkah bernomor, tips, tombol "Tunjukkan di layar".
   3) Tanya Asisten: pertanyaan bebas dijawab AI lewat server (tur.tanya, failover antarpenyedia) memakai isi panduan ini
      sebagai konteks. Bila AI belum aktif/gagal, ditampilkan topik yang paling cocok (pencarian lokal). */
(function () {
  'use strict';
  const A = window.App, { ic, esc, $, $$, toast } = A;
  const D = document, W = window;
  const peran = () => (A.boot && A.boot.me && A.boot.me.role) || (A.Sesi.me && A.Sesi.me.role) || 'BO';
  const pilih = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? (x[peran()] || x.ALL || '') : x);
  const NAMA_PERAN = { KP: 'Kantor Pusat (KP)', RO: 'Regional Office (RO)', BO: 'Branch Office (BO)' };

  // ======================================================================= ISI PANDUAN
  // peran: siapa yang melihat topik; menu: id menu (untuk "Buka menu" & tur); tur: langkah sorotan di halaman itu.
  const TOPIK = [
    { id: 'tampilan', peran: 'KP RO BO', ikon: 'home', judul: 'Mengenal tampilan & navigasi',
      ringkas: 'Menu utama, pencarian, lonceng notifikasi, status sinkron, tema, dan menu akun.',
      langkah: ['Menu utama ada di sisi kiri. Di HP, tekan tombol menu di kiri atas, atau pakai bilah bawah (Beranda, Jadwal, Input, Pipeline, Lainnya).',
        'Tombol **☰** melipat menu jadi **kolom ikon** supaya isi halaman lebih lebar, dan membukanya lagi. Di HP, tombol **«** di bawah menu melipatnya jadi kolom ikon yang tetap tampil; tekan **«** sekali lagi untuk menyembunyikannya.',
        'Kolom **Cari** di atas: ketik nama debitur, Nomor CL, atau nomor pipeline untuk langsung membuka datanya.',
        'Ikon **lonceng** menampilkan hal yang perlu Anda tindak lanjuti: persetujuan, catatan baru, jadwal dikembalikan, pipeline lewat target.',
        'Penanda **Tersinkron** menunjukkan jam data terakhir diterima dari server. Bila muncul **Offline**, periksa koneksi internet.',
        'Ikon bulan/matahari mengganti **tema gelap/terang**.',
        'Tekan nama Anda di kanan atas untuk **Pengingat hari ini**, **Ganti kata sandi**, dan **Keluar Sistem**.'],
      tips: ['Halaman yang pernah dibuka tampil seketika lalu diperbarui otomatis di latar.', 'Setelah menyimpan, tampilan meredup sesaat: data terbaru sedang dimuat.'],
      tur: [{ sel: ['#sidebar .sb-nav', '[data-act="sidebar"]'], judul: 'Menu utama', isi: 'Semua menu sesuai peran Anda ada di sini. Angka oranye di menu = jumlah yang menunggu tindakan.' },
        { sel: ['.gsearch', '.gs-btn'], judul: 'Pencarian cepat', isi: 'Cari debitur, Nomor CL, atau nomor pipeline dari halaman mana pun.' },
        { sel: ['[data-act="bell"]'], judul: 'Notifikasi', isi: 'Persetujuan, catatan baru, jadwal dikembalikan, dan pipeline lewat target ditampilkan di sini.' },
        { sel: ['#sync'], judul: 'Status sinkron', isi: 'Jam data terakhir diterima dari server. "Offline" berarti koneksi terputus.' },
        { sel: ['[data-act="akun"]', '.user-box'], judul: 'Menu akun', isi: 'Pengingat hari ini, ganti kata sandi, tema, dan keluar.' }] },

    { id: 'beranda', menu: 'beranda', peran: 'KP RO BO', ikon: 'home', judul: 'Beranda',
      ringkas: { KP: 'Pusat komando nasional: ringkasan recoveries, target, pipeline, dan kegiatan seluruh RO/BO.', RO: 'Pusat komando wilayah: ringkasan BO binaan, antrean persetujuan, dan **Analisa wilayah & status BO** (BO yang sejalan vs perlu perhatian).', BO: 'Kegiatan hari ini & besok, recoveries hari ini, pipeline yang perlu ditindaklanjuti, dan **Analisa & rekomendasi** apakah recoveries sejalan dengan target seasonal.' },
      langkah: { KP: ['Pilih periode di bagian atas (**Bulan**, **Minggu**, dll.).', 'Saring per RO, BO, atau produk bila perlu.', 'Baca kartu ringkasan, lalu tekan kartu/tautan untuk membuka dashboard terkait.'],
        RO: ['Pilih periode di bagian atas.', 'Lihat ringkasan BO binaan Anda.', 'Tekan **Persetujuan** untuk memproses jadwal, pipeline, dan anggaran BO yang menunggu.', 'Bagian **Analisa wilayah & status BO** menandai BO **Sejalan**, **Waspada**, atau **Perlu perhatian** terhadap target seasonal, lengkap dengan alasan utama dan aksi. Tekan **Detail** untuk rekomendasi per BO, atau **Analisa AI** untuk penjelasan tambahan dari AI.'],
        BO: ['Lihat **kegiatan hari ini & besok** di bagian atas.', 'Cek **recoveries hari ini**; bila belum diisi, buka **Input Recoveries Harian**.', 'Tindak lanjuti pipeline yang mendekati/lewat target.', 'Baca **Analisa & rekomendasi**: status terhadap target seasonal s.d. hari ini, COB/mitra bank yang kurang, dan langkah yang disarankan (tambah kunjungan, isi pipeline, atau tahan anggaran). **Analisa AI** memberi penjelasan tambahan.'] },
      tips: { ALL: ['Saat masuk, kartu **Pengingat** merangkum hal yang perlu dikerjakan hari ini. Bisa dibuka lagi dari menu akun.'] },
      tur: [{ sel: ['#bnr', '.banner'], judul: 'Ringkasan', isi: { KP: 'Cakupan Anda: nasional (semua RO & BO).', RO: 'Cakupan Anda: BO binaan di wilayah Anda.', BO: 'Sapaan dan kegiatan Anda hari ini.' } },
        { sel: ['#per', '.filters', '#kartu'], judul: 'Periode & filter', isi: { KP: 'Pilih periode dan saring per RO/BO/produk.', RO: 'Pilih periode dan saring BO binaan.', BO: 'Ringkasan recoveries, kegiatan, dan pipeline Anda.' } },
        { sel: ['#btnPers', '#kartu', '#ring'], judul: 'Tindakan cepat', isi: { RO: 'Tombol ini membuka antrean persetujuan.', ALL: 'Tekan kartu untuk membuka rinciannya.' } },
        { sel: ['#anl', '#anlWrap'], judul: 'Analisa & rekomendasi', isi: { RO: 'Status tiap BO terhadap target seasonal: mana yang aman, mana yang butuh perhatian, dan apa yang perlu dibina.', BO: 'Apakah recoveries sejalan dengan target seasonal, dan apa yang perlu dilakukan: kunjungan, pipeline, atau anggaran.', KP: 'Analisa tersedia di Beranda RO dan BO.' } }] },

    { id: 'kinerja', menu: 'kinerja', peran: 'KP RO BO', ikon: 'zap', judul: 'Dashboard Kinerja',
      ringkas: 'Realisasi recoveries vs target: MtD, YtD/seasonal, full year, YoY, rincian per produk, RO, dan BO.',
      langkah: ['Pilih **Periode (Bulan)**.', { KP: 'Saring **RO**/**BO** bila ingin melihat satu wilayah atau unit.', RO: 'Saring **BO** binaan bila ingin melihat satu unit.', BO: 'Data otomatis untuk unit Anda.' },
        'Pilih **Kategori Produk**: Semua, KUR, atau NON KUR.', 'Baca kartu **MtD**, **YtD (seasonal)**, dan **Full Year** beserta gap terhadap target.',
        'Di bawah, tab **Rincian per Produk** menampilkan A. KUR per bank dan B. NON KUR per produk' + '' + ', lalu tab **Per RO**/**Per BO** (KP & RO).', 'Tekan **Unduh Excel** untuk menyimpan tabel.', { KP: 'Tekan **Kinerja Hari Ini** untuk layar pantau langsung: penerimaan hari ini per bank dan produk, aktivitas BO dan RO, serta siapa yang sedang online. Layar memperbarui diri tiap ± 15 detik.' }],
      tips: ['Bulan yang sudah diimpor KP memakai data **resmi**; bulan berjalan memakai **input harian BO** sampai data resmi masuk.', 'Angka dalam Milyar Rupiah (M).'],
      tur: [{ sel: ['#ym'], judul: 'Periode', isi: 'Pilih bulan yang ingin dilihat.' }, { sel: ['#kat'], judul: 'Kategori produk', isi: 'Semua, KUR, atau NON KUR.' },
        { sel: ['#m3'], judul: 'Kartu kinerja', isi: 'Realisasi vs target bulan ini (MtD), sejak awal tahun (seasonal), dan setahun penuh.' }, { sel: ['#tabs', '#tbl'], judul: 'Rincian', isi: 'Per produk (KUR per bank & NON KUR per produk), per RO, dan per BO.' }] },

    { id: 'dashpipe', menu: 'dashpipe', peran: 'KP RO', ikon: 'chart', judul: 'Dashboard Pipeline & Produktivitas',
      ringkas: 'Nilai & weighted pipeline, realisasi pipeline, tindak lanjut, dan skor produktivitas PIC.',
      langkah: ['Pilih periode dan saring RO/BO/produk.', 'Lihat total **nilai pipeline**, **weighted pipeline** (nilai × probabilitas prioritas), dan realisasinya.', 'Buka tab untuk peringkat **produktivitas PIC** dan daftar tindak lanjut.'],
      tips: ['Dashboard ini terpisah dari Dashboard Kinerja (kinerja = recoveries resmi; dashboard ini = aktivitas pipeline).'],
      tur: [{ sel: ['#ym', '.filters'], judul: 'Periode & filter', isi: 'Pilih periode dan cakupan.' }, { sel: ['#ptab', '#isi'], judul: 'Ringkasan & tab', isi: 'Nilai, weighted pipeline, realisasi, dan produktivitas PIC.' }] },

    { id: 'persetujuan', menu: 'persetujuan', peran: 'KP RO', ikon: 'approve', judul: 'Persetujuan',
      ringkas: { RO: 'Menyetujui atau mengembalikan jadwal kunjungan, perubahan tanggal, pipeline, dan anggaran dari BO binaan.', KP: 'Memutuskan anggaran RO serta pertanggungjawaban BO & RO, memilih mata anggarannya, dan menggantikan persetujuan RO bila RO berhalangan.' },
      langkah: ['Buka menu **Persetujuan**. Jumlah yang menunggu tampil di menu.', 'Saring jenis (**Jadwal**, **Pipeline**, **Anggaran**) atau BO.', { KP: 'Tekan **Setujui** atau **Kembalikan** (catatan wajib diisi). Pertanggungjawaban memakai tombol **Setujui & klasifikasi**: pilih **COB → Mata Anggaran → Sub Mata Anggaran**, saldo pusat langsung berkurang.', RO: 'Tekan **Setujui** atau **Kembalikan** (catatan wajib diisi). Pertanggungjawaban BO yang disetujui diteruskan ke KP; bila KP mengembalikannya, tekan **Revisi & kirim ke KP** atau **Kembalikan ke BO**.' }, 'Untuk banyak item sekaligus: centang beberapa lalu tekan **Setujui terpilih**.'],
      tips: ['Jadwal yang ditolak/dikembalikan muncul di lonceng BO beserta catatan Anda.', { KP: 'Item bertanda **Persetujuan KP** (anggaran RO dan pertanggungjawaban BO yang sudah disetujui RO) selalu dapat Anda putuskan. Pengajuan BO lainnya hanya diputus bila RO berhalangan; setiap keputusan tercatat di jejak audit.' }],
      tur: [{ sel: ['#jen', '.filters'], judul: 'Saring jenis', isi: 'Jadwal, pipeline, atau anggaran.' }, { sel: ['#list'], judul: 'Daftar menunggu', isi: 'Lihat rincian dan memonya, lalu setujui atau kembalikan.' }, { sel: ['#btnMassal'], judul: 'Setujui sekaligus', isi: 'Centang beberapa item lalu setujui bersamaan.' }] },

    { id: 'jadwal', menu: 'jadwal', peran: 'KP RO BO', ikon: 'cal', judul: 'Jadwal Kegiatan',
      ringkas: { BO: 'Membuat rencana kunjungan ke debitur atau cabang bank dan mengajukannya ke RO.', RO: 'Memantau jadwal BO binaan dan mencatat kegiatan RO sendiri tanpa approval.', KP: 'Memantau jadwal nasional dan mencatat kegiatan Kantor Pusat tanpa approval.' },
      langkah: { BO: ['Tekan **Buat Rencana**.', 'Isi **Tanggal** dan **Jam**, lalu pilih **Produk**; isian berikutnya menyesuaikan. **KBG, AKM, SB/CB, ASKREDAG, LC/SKBDN**: **Nama Debitur/Principal** dan **Nomor Register/CL** (wajib). **KUR (semua bank), PEN, AKK**: **Nama Cabang Bank**; Nomor Register/CL boleh dikosongkan.', 'Bila kunjungan untuk pipeline yang sudah ada, pilih di **Pipeline terkait**: nama, No. CL, dan SHS terisi otomatis. Bila CL pernah dipakai, data juga terisi saat CL diketik.', 'Isi **SHS**, **Tujuan** (boleh lebih dari satu, mis. Penagihan + Rekonsiliasi), **Target Recoveries**, dan **Alamat Kunjungan**.', 'Tekan **Simpan & Ajukan**. Status menjadi **Planned** (menunggu RO), lalu **Approved** setelah disetujui.', 'Untuk mengubah tanggal: buka jadwal → **Ubah Tanggal** (wajib alasan, diajukan ulang ke RO). Untuk membatalkan: **Batalkan** dengan alasan.'],
        RO: ['Pantau jadwal BO binaan (tampilan **Daftar** mingguan atau **Kalender** bulanan).', 'Untuk kegiatan RO sendiri: **Tambah Kegiatan** → isi form → **Simpan Kegiatan** (langsung tercatat tanpa approval).', 'Persetujuan jadwal BO dilakukan di menu **Persetujuan**.'],
        KP: ['Pantau jadwal nasional dengan filter RO/BO.', 'Untuk kegiatan Kantor Pusat: **Tambah Kegiatan** → **Simpan Kegiatan** (langsung tercatat tanpa approval).', 'Bila perlu, tandai data tidak valid dari detail jadwal.'] },
      tips: ['Chip status (Approved, Planned, Rescheduled, Completed, Cancelled) menyaring daftar.', 'Pengingat WhatsApp dikirim H-1 dan hari H untuk jadwal Approved (bila WA aktif).'],
      tur: [{ sel: ['a[href="#/jadwal/baru"]'], judul: { BO: 'Buat Rencana', ALL: 'Tambah Kegiatan' }, isi: { BO: 'Mulai rencana kunjungan baru di sini.', ALL: 'Catat kegiatan unit Anda (tanpa approval).' } },
        { sel: ['#vw'], judul: 'Daftar atau kalender', isi: 'Ganti tampilan mingguan/bulanan.' }, { sel: ['#chips'], judul: 'Status', isi: 'Saring jadwal berdasarkan status.' }, { sel: ['#isi'], judul: 'Daftar jadwal', isi: 'Tekan kartu jadwal untuk detail, ubah tanggal, batal, atau isi realisasi.' }] },

    { id: 'realisasi', menu: 'realisasi', peran: 'KP RO BO', ikon: 'pin', judul: 'Realisasi Kegiatan',
      ringkas: 'Mengisi hasil kunjungan: foto bukti (tanggal divalidasi), titik GPS, hasil penagihan, dan tindak lanjut.',
      langkah: ['Buka tab **Perlu diisi**: daftar jadwal Approved yang sudah jatuh hari/lewat.', 'Pilih jadwal, lalu unggah **1–3 foto bukti**. Tanggal foto dibaca otomatis dan harus sama dengan tanggal kunjungan.', 'Pastikan **titik GPS** terisi (dari foto atau perangkat) dan cek di peta.', 'Isi **Hasil Kunjungan**, **Hasil Penagihan**, **Nominal Tertagih**, **Tindak Lanjut**, dan **Target Tanggal Tindak Lanjut**.', 'Bila tujuan jadwal termasuk **Rekonsiliasi**, isi bagian **Hasil Rekonsiliasi**: potensi recoveries, PDF Berita Acara (boleh lebih dari satu), dan apakah perlu bantuan RO/KP.', 'Tekan **Simpan Realisasi**. Status jadwal menjadi **Completed**.'],
      tips: ['Lokasi yang jauh dari alamat rencana akan ditandai.', 'Tab **Riwayat** menampilkan realisasi 90 hari terakhir.'],
      tur: [{ sel: ['#tb'], judul: 'Perlu diisi & riwayat', isi: 'Jadwal yang menunggu realisasi, dan realisasi yang sudah tersimpan.' }, { sel: ['#isi'], judul: 'Pilih jadwal', isi: 'Tekan jadwal untuk mengisi foto, GPS, dan hasil kunjungan.' }] },

    { id: 'rekon', menu: 'rekon', peran: 'KP RO BO', ikon: 'rekon', judul: 'Monitoring Rekonsiliasi',
      ringkas: { KP: 'Hasil rekonsiliasi seluruh BO beserta Berita Acara, dan permintaan bantuan yang menunggu KP.', RO: 'Meninjau hasil rekonsiliasi BO binaan dan menanggapi permintaan bantuan.', BO: 'Status hasil rekonsiliasi unit Anda dan tanggapan dari RO/KP.' },
      langkah: { BO: ['Buat rencana kunjungan dengan tujuan **Rekonsiliasi Mitra Perbankan** (boleh bersama tujuan lain), lalu tunggu persetujuan RO.', 'Setelah kunjungan, buka **Realisasi Kegiatan** → isi realisasi seperti biasa; bagian **Hasil Rekonsiliasi** muncul otomatis.', 'Isi **Potensi recoveries**, unggah **PDF Berita Acara**, dan pilih **Perlu bantuan tindak lanjut?** (Tidak perlu / RO / KP) beserta kebutuhannya.', 'Tekan **Simpan Realisasi**. Hasil masuk ke **Monitoring Rekonsiliasi** berstatus **Baru** (atau **Perlu Bantuan RO/KP**).', 'Pantau tanggapan RO/KP di menu ini; tekan **Lihat** untuk riwayat dan membalas.'],
        RO: ['Buka **Monitoring Rekonsiliasi**. Baris berwarna oranye perlu tindakan Anda: status **Baru** (belum ditinjau) dan **Perlu Bantuan RO**.', 'Tekan **Tanggapi**: baca tindak lanjut, buka Berita Acara, lalu tulis tanggapan.', 'Pilih status: **Dalam tindak lanjut**, **Minta bantuan KP** (eskalasi), atau **Selesai**. Tanpa pilihan, hasil yang Anda tanggapi menjadi Dalam Tindak Lanjut.', 'PIC BO menerima tanggapan Anda lewat lonceng dan WhatsApp.'],
        KP: ['Buka **Monitoring Rekonsiliasi**: kartu **Perlu bantuan KP** dan pita merah menunjukkan permintaan yang menunggu KP.', 'Tekan **Tanggapi** untuk membaca riwayat RO/BO dan Berita Acara, lalu tulis arahan KP.', 'Pilih **Dalam tindak lanjut** atau **Selesai**; **Minta bantuan RO** mengembalikan tindak lanjut ke RO.', 'Saring per RO, BO, status, atau tanggal, lalu **Ekspor Excel** untuk laporan.'] },
      tips: ['Potensi recoveries ditulis lengkap beserta terbilang; isi 0 bila tidak ada potensi.', 'Mengubah realisasi tidak membuka kembali rekonsiliasi yang sudah Selesai, kecuali BO meminta bantuan baru.'],
      tur: [{ sel: ['#kpi'], judul: 'Ringkasan', isi: { KP: 'Jumlah, potensi recoveries, permintaan bantuan KP, dan yang belum ditinjau RO. Tekan kartu untuk menyaring.', RO: 'Jumlah, potensi, permintaan bantuan RO, dan hasil baru yang belum Anda tinjau.', BO: 'Jumlah, potensi, permintaan bantuan Anda, dan yang sudah selesai.' } },
        { sel: ['#bantuan .rk-alert', '#kpi'], judul: 'Permintaan bantuan', isi: 'Daftar permintaan bantuan yang menunggu Anda. Tekan untuk menyaring.' },
        { sel: ['.filters'], judul: 'Filter', isi: 'Cari debitur atau No. CL, saring RO/BO, status, dan rentang tanggal.' },
        { sel: ['#isi'], judul: 'Daftar rekonsiliasi', isi: { BO: 'Tekan **Lihat** untuk riwayat tanggapan dan membalas.', ALL: 'Tekan **Tanggapi** untuk membaca Berita Acara, riwayat, dan mengubah status.' } },
        { sel: ['#xls'], judul: 'Ekspor Excel', isi: 'Unduh daftar sesuai filter.' }] },

    { id: 'recoveries', menu: 'recoveries', peran: 'BO', ikon: 'money', judul: 'Input Recoveries Harian',
      ringkas: 'Mencatat penerimaan harian per bank KUR dan per produk NON KUR (maks. H+1).',
      langkah: ['Pilih **tanggal** (hari ini, atau kemarin selama masih dalam batas H+1).', 'Isi **nominal** dan **jumlah debitur** pada baris bank KUR dan produk NON KUR yang ada penerimaannya. Total KUR terhitung otomatis.', 'Tekan **Simpan Recoveries**.', 'Bila hari itu tidak ada penerimaan, tekan **Catat Nihil** (tetap dihitung tepat waktu).', 'Lewat batas waktu, hanya **Tambah Koreksi** yang bisa dipakai.'],
      tips: ['Input harian dipakai Dashboard Kinerja untuk bulan berjalan sampai data resmi diimpor KP.', 'Setelah KP menutup buku suatu bulan, input dan koreksi harian bulan itu terkunci; data Anda tetap tersimpan.', 'Ketepatan input harian ikut dinilai di Leaderboard.'],
      tur: [{ sel: ['#tgl'], judul: 'Tanggal', isi: 'Pilih tanggal penerimaan (maks. H+1).' }, { sel: ['#kurL'], judul: 'KUR per bank', isi: 'Isi nominal & jumlah debitur per bank.' }, { sel: ['#nonL'], judul: 'NON KUR per produk', isi: 'Isi nominal & jumlah debitur per produk.' },
        { sel: ['#simpan'], judul: 'Simpan', isi: 'Simpan seluruh baris sekaligus.' }, { sel: ['#btnNihil', '#btnKor'], judul: 'Nihil & koreksi', isi: 'Catat Nihil bila tidak ada penerimaan; koreksi untuk tanggal yang sudah lewat.' }] },

    { id: 'pipeline', menu: 'pipeline', peran: 'KP RO BO', ikon: 'pipe', judul: 'Pipeline Recoveries',
      ringkas: { BO: 'Mencatat calon penerimaan (pipeline) per debitur atau per cabang bank, mengajukannya ke RO, lalu mencatat realisasinya.', ALL: 'Memantau pipeline BO: nilai, prioritas, target, realisasi, dan yang lewat target.' },
      langkah: { BO: ['Tekan **Pipeline Baru**.', 'Pilih **Produk** lebih dulu; isian berikutnya menyesuaikan. **KBG, AKM, SB/CB, ASKREDAG, LC/SKBDN**: isi **Nama Debitur/Principal** dan **Nomor Register/CL** (wajib). **KUR (semua bank), PEN, AKK**: isi **Nama Cabang Bank**; Nomor Register/CL boleh dikosongkan.', 'Isi outstanding (**SHS**), **Prioritas** P1/P2/P3 (P1 wajib **PDF bukti**), dasar & kriteria prioritas, **Nilai Pipeline**, **Target Tanggal Realisasi**, strategi, dan tindak lanjut.', 'Tekan **Simpan & Ajukan**. Nomor pipeline dibuat otomatis dan diajukan ke RO.', 'Setelah disetujui, buka pipeline → **Catat Realisasi** setiap ada penerimaan, atau **Ubah Status** (On Progress, Partial Realized, Realized, Failed, Deferred).'],
        ALL: ['Saring berdasarkan **status** (termasuk **Lewat target**), **prioritas**, unit, atau cari debitur.', 'Buka pipeline untuk melihat riwayat, realisasi, dan bukti.', 'Persetujuan pipeline baru/perubahan dilakukan di menu **Persetujuan** (RO).'] },
      tips: ['**Weighted pipeline** = nilai × probabilitas prioritas.', 'Perubahan nilai, prioritas, atau target pada pipeline yang sudah disetujui memerlukan approval ulang RO.'],
      tur: [{ sel: ['a[href="#/pipeline/baru"]'], judul: 'Pipeline baru', isi: 'Catat calon penerimaan baru.' }, { sel: ['.filters', '#sts'], judul: 'Saring', isi: 'Status, lewat target, prioritas, unit, dan pencarian.' }, { sel: ['#sum'], judul: 'Ringkasan', isi: 'Total nilai, weighted pipeline, dan realisasi sesuai filter.' }, { sel: ['#isi'], judul: 'Daftar pipeline', isi: 'Tekan untuk detail, realisasi, dan ubah status.' }] },

    { id: 'anggaran', menu: 'anggaran', peran: 'KP RO BO', ikon: 'wallet', judul: 'Anggaran',
      ringkas: { BO: 'Mengajukan anggaran ke RO dengan memo Digioffice, lalu mempertanggungjawabkannya.', RO: 'Mengajukan anggaran RO sendiri ke KP, serta memantau anggaran BO binaan.', KP: 'Saldo anggaran pusat per mata & sub mata anggaran, serta pagu, serapan, dan efektivitas BO & RO.' },
      langkah: { BO: ['Tekan **Ajukan Anggaran**: isi keperluan, tanggal kegiatan, nominal (maks. sisa pagu), dan unggah **PDF memorandum Digioffice**. Mata anggaran selalu **Biaya Penagihan Subrogasi**.', 'RO menyetujui atau mengembalikan. Bila **Dikembalikan**, tekan **Revisi & ajukan lagi**.', 'Setelah kegiatan, tekan **Pertanggungjawaban**: isi nominal realisasi, nomor memorandum, dan unggah **PDF memorandum**.', 'RO memeriksa, lalu KP menyetujui dan menentukan mata anggarannya. Buka **Detail** untuk melihat posisi pengajuan di setiap langkah.'],
        RO: ['Tekan **Ajukan Anggaran RO** untuk anggaran RO sendiri; pengajuan dan pertanggungjawabannya langsung ke KP.', 'Pengajuan & pertanggungjawaban BO binaan diputuskan di menu **Persetujuan**.', 'Pertanggungjawaban BO yang dikembalikan KP berstatus **Revisi RO**: tekan **Revisi & kirim ke KP**, atau kembalikan ke BO dari menu **Persetujuan**.', 'Pantau status, serapan, dan **efektivitas** (recoveries ÷ realisasi anggaran) per unit. Baris RO dihitung untuk seluruh wilayah.'],
        KP: ['Tab **Anggaran Pusat**: saldo per COB, mata, dan sub mata anggaran. Tekan sub mata anggaran untuk melihat pertanggungjawaban di dalamnya atau **Ubah klasifikasi**.', 'Saldo berkurang saat Anda menyetujui pertanggungjawaban di menu **Persetujuan** dan memilih mata anggarannya.', 'Tekan **Atur Pagu & Revisi** untuk mengisi pagu awal, revisi angka anggaran, menambah mata anggaran, dan pagu BO & RO (menu **Pengaturan → Anggaran**).', 'Tekan **Catat Pengeluaran KP** untuk biaya Kantor Pusat sendiri (mis. konsultan hukum, rapat kerja): isi tanggal, nominal, keperluan, memo PDF, dan mata anggarannya. Saldo langsung berkurang. Tab **Pengeluaran KP** memuat daftarnya beserta tombol **Ubah** dan **Batalkan**.', 'Tab **Anggaran BO & RO**: pengajuan, realisasi, serapan, dan **efektivitas** nasional, per RO (wilayah), atau per BO.'] },
      tur: [{ sel: ['#th'], judul: 'Tahun', isi: 'Pilih tahun anggaran.' }, { sel: ['.page-h .acts'], judul: { BO: 'Ajukan', RO: 'Ajukan anggaran RO', KP: 'Atur pagu & catat pengeluaran', ALL: 'Aksi' }, isi: { BO: 'Buat pengajuan baru ke RO.', RO: 'Buat pengajuan anggaran RO ke KP.', KP: 'Isi pagu dan revisi, atau catat pengeluaran Kantor Pusat.', ALL: 'Tombol aksi halaman.' } }, { sel: ['.agp-atas', '.ag-pagu', '#isi .efek'], judul: { KP: 'Saldo anggaran pusat', ALL: 'Sisa pagu Anda' }, isi: { KP: 'Pagu berlaku dikurangi pertanggungjawaban BO & RO yang sudah diklasifikasikan dan pengeluaran KP.', ALL: 'Batang menunjukkan pemakaian pagu di setiap tahap.' } }, { sel: ['#mata', '#isi .efek', '#isi'], judul: { KP: 'Mata & sub mata anggaran', ALL: 'Efektivitas anggaran' }, isi: { KP: 'Tekan sub mata anggaran untuk rincian pemakaiannya.', ALL: 'Recoveries KUR & NON KUR dibandingkan anggaran terpakai. Contoh 4.000× = Rp 4.000 recoveries untuk tiap Rp 1 anggaran.' } }] },

    { id: 'prognosa', menu: 'prognosa', peran: 'KP', ikon: 'trend', judul: 'Prognosa Recoveries',
      ringkas: 'Proyeksi penerimaan berbasis rata-rata tertimbang 6 bulan, faktor musiman, laju harian, dan (opsional) pipeline.',
      langkah: ['Pilih horizon: **Per Minggu**, **Bulan Berikutnya**, atau **Setahun Penuh**.', 'Saring RO/BO/produk bila perlu.', 'Aktifkan **sertakan pipeline** untuk menambahkan weighted pipeline yang jatuh tempo.', 'Di bawah grafik total ada **Proyeksi KUR per Bank** dan **Proyeksi NON KUR per CoB**: satu grafik untuk tiap bank/CoB beserta targetnya. Tekan kartu untuk grafik besar dan rinciannya.', '**Unduh Excel** dan **Unduh PDF Evaluasi** ikut memuat angka per bank dan per CoB.'],
      tur: [{ sel: ['#hz'], judul: 'Horizon', isi: 'Proyeksi mingguan atau bulanan.' }, { sel: ['#pip'], judul: 'Pipeline', isi: 'Sertakan weighted pipeline.' }, { sel: ['#isi'], judul: 'Hasil proyeksi', isi: 'Proyeksi total untuk periode yang dipilih.' }, { sel: ['.pg-grup'], judul: 'Per bank & per CoB', isi: 'Satu grafik untuk tiap bank KUR dan tiap CoB NON KUR. Tekan kartu untuk rinciannya.' }] },

    { id: 'leaderboard', menu: 'leaderboard', peran: 'KP RO BO', ikon: 'trophy', judul: 'Leaderboard & Reward',
      ringkas: { KP: 'Peringkat RO/BO per program reward, pengaturan bobot & program, penetapan dan penyerahan hadiah.', ALL: 'Peringkat unit pada program reward yang berjalan.' },
      langkah: { KP: ['Pilih **program**, level (**RO**/**BO**), dan kategori.', 'Tekan **Pengaturan Bobot & Program** untuk mengatur komponen skor dan membuat program.', 'Saat program selesai: **Tetapkan** penerima (skor dibekukan), lalu catat **penyerahan** hadiah beserta bukti PDF.'],
        ALL: ['Pilih program dan kategori.', 'Lihat peringkat dan skor komponen (recoveries, ketepatan input, kegiatan, pipeline, dll.).'] },
      tur: [{ sel: ['#prog'], judul: 'Program', isi: 'Pilih program reward.' }, { sel: ['#lvl', '#kat'], judul: 'Level & kategori', isi: 'Peringkat RO atau BO per kategori.' }] },

    { id: 'impor', menu: 'pengaturan', rute: 'pengaturan/impor', peran: 'KP', ikon: 'up', judul: 'Impor Data (realisasi & target)',
      ringkas: 'Mengunggah laporan resmi Divisi Akuntansi dan target (.xlsx), lalu menutup buku tiap bulan agar input harian BO bulan itu terkunci.',
      langkah: ['Buka menu **Pengaturan** → tab **Impor Data**.', 'Pilih **jenis data** (mis. Realisasi Gabungan, KUR per Bank, Target) dan **tahun**.', 'Pilih file **.xlsx**. File dibaca di browser dan dikirim bertahap.', 'Periksa **pratinjau**: baris valid, baris bermasalah, dan konversi kode.', 'Tekan **Simpan**. Data jenis + periode yang sama diganti seluruhnya (tanpa data ganda). Sejak saat itu kinerja bulan tersebut memakai data resmi, bukan input harian BO.', 'Di **Status data kinerja per bulan**, tekan bulan yang baru diimpor: periksa perbandingan input harian BO vs data resmi per unit (bisa **Unduh Excel**).', 'Tekan **Tutup buku <bulan>**: input dan koreksi harian BO bulan itu terkunci. Data BO tidak dihapus (tetap riwayat & nilai ketepatan input di Leaderboard). Bila perlu, **Buka kembali** dengan alasan.'],
      tips: ['Kolom produk boleh berisi kode (LC_SKBDN) atau nama (NON KUR - LC/SKBDN).', 'Revisi laporan dari Divisi Akuntansi cukup diimpor ulang untuk bulan yang sama, termasuk bulan yang sudah tutup buku.'],
      tur: [{ sel: ['#tb [data-t="impor"]'], judul: 'Tab Impor Data', isi: 'Impor data dan tutup buku berada di menu **Pengaturan**.' }, { sel: ['.tb-card'], judul: 'Status per bulan & tutup buku', isi: 'Hijau = data resmi, oranye = masih input harian BO, biru = sudah tutup buku. Tekan bulan untuk perbandingan dan tutup buku.' }, { sel: ['#jen'], judul: 'Jenis data', isi: 'Pilih jenis yang akan diimpor.' }, { sel: ['#fin', '#fnm'], judul: 'Pilih file', isi: 'File .xlsx sesuai templat.' }, { sel: ['#simpanImp', '#hasil'], judul: 'Pratinjau & simpan', isi: 'Periksa hasil validasi lalu simpan.' }] },

    { id: 'feedback', menu: 'feedback', peran: 'KP RO BO', ikon: 'msg', judul: 'Catatan & Feedback',
      ringkas: { BO: 'Membaca dan membalas catatan dari RO/KP.', ALL: 'Mengirim catatan evaluasi ke RO, BO, atau PIC; bisa dikaitkan ke jadwal, pipeline, atau anggaran.' },
      langkah: { BO: ['Buka percakapan yang bertanda baru.', 'Tulis balasan lalu tekan **Kirim**.'],
        ALL: ['Tekan **Kirim Catatan**.', 'Pilih sasaran (**RO**, **BO**, atau **PIC** tertentu), isi judul dan pesan, kaitkan data bila perlu.', 'Balasan muncul di percakapan yang sama dan di lonceng.'] },
      tur: [{ sel: ['#list'], judul: 'Daftar percakapan', isi: 'Catatan masuk dan terkirim.' }, { sel: ['.page-h .acts'], judul: 'Kirim catatan', isi: { BO: 'BO membalas di dalam percakapan.', ALL: 'Mulai catatan baru.' } }] },

    { id: 'laporan', menu: 'laporan', peran: 'KP RO BO', ikon: 'down', judul: 'Laporan & Unduh',
      ringkas: 'Laporan Kinerja Subrogasi Bulanan (PPT/PDF), serta laporan Kunjungan, Pipeline, Kinerja, dan Anggaran dalam Excel (.xlsx) atau PDF berkop, sesuai cakupan peran.',
      langkah: ['**Laporan Kinerja Subrogasi Bulanan** (kartu paling atas): pilih bulan pada **Laporan s.d. bulan**. Hanya bulan yang laporan keuangannya sudah diimpor dari Divisi Akuntansi yang tersedia.', { KP: 'Pilih **RO** atau **BO** bila ingin laporan tingkat RO/BO; biarkan **Nasional** untuk laporan KP.', RO: 'Pilih **BO** bila ingin laporan satu BO binaan; biarkan **Tingkat RO** untuk laporan RO.', BO: 'Laporan otomatis untuk kantor Anda.' },
        'Tekan **Unduh PPT** (grafik dan tabel bisa disunting di PowerPoint) atau **Unduh PDF**. Buka **Isi laporan** untuk melihat daftar slide.', 'Untuk laporan lain: pilih **jenis laporan**, atur rentang **tanggal** dan filter, tekan **Pratinjau**, lalu **Unduh Excel** atau **Unduh PDF**.'],
      tips: ['Laporan bulanan tidak memakai input harian BO, sehingga angkanya sama dengan laporan keuangan resmi.'],
      tur: [{ sel: ['#lapbln'], judul: 'Laporan Kinerja Subrogasi Bulanan', isi: 'Pilih bulan dan cakupan, lalu unduh PPT atau PDF siap paparan.' }, { sel: ['#jen'], judul: 'Jenis laporan', isi: 'Kunjungan, pipeline, kinerja, atau anggaran.' }, { sel: ['#dari', '.filters'], judul: 'Rentang tanggal', isi: 'Periode laporan.' }, { sel: ['#prev', '.page-h .acts'], judul: 'Pratinjau & unduh', isi: 'Lihat dulu, lalu unduh Excel/PDF.' }] },

    { id: 'dokumen', menu: 'dokumen', peran: 'KP RO BO', ikon: 'book', judul: 'Dokumen & SOP',
      ringkas: { KP: 'Mengunggah dan mengelola SOP; versi lama disimpan berstatus Nonaktif.', ALL: 'Membaca dan mengunduh SOP serta dokumen subrogasi yang berlaku.' },
      langkah: { KP: ['Tekan **Unggah Dokumen**, isi judul/kategori, pilih PDF.', 'Nonaktifkan versi lama bila ada versi baru.'], ALL: ['Cari judul dokumen.', 'Tekan dokumen untuk membuka atau mengunduh.'] },
      tur: [{ sel: ['#q'], judul: 'Cari dokumen', isi: 'Ketik judul atau kategori.' }, { sel: ['#isi'], judul: 'Daftar dokumen', isi: 'Tekan untuk membuka.' }] },

    { id: 'tv', menu: 'tv', peran: 'RO BO', ikon: 'tv', judul: 'Mode TV',
      ringkas: 'Tampilan layar kantor: ringkasan, peringkat, dan peta yang berganti otomatis.',
      langkah: ['Tekan menu **Mode TV**; tampilan terbuka di tab baru.', 'Tekan tombol layar penuh dan biarkan berjalan di TV kantor.', { BO: 'Pada slide **Peta Kinerja**, peta mendekat ke kantor Anda lalu menampilkan **kartu kinerja** berisi KUR, NON KUR, Gabungan, dan rincian per produk.', RO: 'Pada slide **Peta Kinerja**, peta mendekat ke wilayah RO Anda lalu menampilkan **kartu kinerja** tiap BO binaan bergantian.' }] },
    // KP: Mode TV dibuka dari Dashboard Kinerja (tidak ada di menu kiri)
    { id: 'tvkp', menu: 'kinerja', peran: 'KP', ikon: 'tv', judul: 'Mode TV',
      ringkas: 'Tampilan layar kantor: ringkasan, peringkat, dan peta yang berganti otomatis. Dibuka dari Dashboard Kinerja.',
      langkah: ['Buka **Dashboard Kinerja**, lalu tekan tombol **Mode TV** di kanan atas; tampilan terbuka di tab baru.', 'Tekan tombol layar penuh dan biarkan berjalan di TV kantor.', 'Pada slide **Peta Kinerja**, arahkan kursor ke gelembung untuk membuka **kartu kinerja** BO.', 'Tautan TV tanpa login dibuat di **Pengaturan → Mode TV** (Buat Kunci & Tautan Baru).'],
      tur: [{ sel: ['.page-h .acts a[href^="tv.html"]'], judul: 'Tombol Mode TV', isi: 'Membuka Mode TV di tab baru. Di sebelahnya ada **Kinerja Hari Ini**.' }] },

    { id: 'admin', menu: 'admin', peran: 'KP', ikon: 'users', judul: 'Kelola User & Master',
      ringkas: 'Pengguna, unit, produk, dan daftar pilihan; reset sandi dan sandi sementara.',
      langkah: ['Tab **Pengguna**: **Tambah Pengguna**, ubah peran/unit/status, atau **Reset** kata sandi.', '**Daftar Sandi Sementara (Excel)**: centang pengguna → **Buat Sandi & Unduh Excel** (sandi lama tidak berlaku; wajib ganti saat masuk).', '**Kirim Sandi Awal via WA** untuk pengguna yang belum pernah login (WhatsApp harus aktif).', 'Tab **Unit**, **Produk**, dan daftar pilihan untuk master data.'],
      tips: ['Kata sandi yang sudah ada tidak bisa dilihat kembali; yang bisa hanya membuat sandi sementara baru.'],
      tur: [{ sel: ['#tb'], judul: 'Tab master', isi: 'Pengguna, unit, produk, dan daftar pilihan.' }, { sel: ['#tambah'], judul: 'Tambah pengguna', isi: 'Buat akun baru.' }, { sel: ['#sandiXls'], judul: 'Sandi sementara (Excel)', isi: 'Buat sandi sementara untuk pengguna terpilih.' }] },

    { id: 'pengaturan', menu: 'pengaturan', peran: 'KP', ikon: 'gear', judul: 'Pengaturan',
      ringkas: 'Parameter aplikasi, impor data & tutup buku, mata anggaran & pagu, WhatsApp, hari libur, Mode TV, sistem, data uji, dan Penyedia AI.',
      langkah: ['Tab **Parameter**: probabilitas, bobot produktivitas, ambang GPS, jam reminder → **Simpan Pengaturan**.', 'Tab **Impor Data**: unggah realisasi & target (.xlsx), periksa status tiap bulan, lalu tutup buku.', 'Tab **Anggaran**: **Mata Anggaran** (tambah, ubah, nonaktifkan), **Pagu Anggaran Pusat** (pagu awal + revisi), dan **Pagu BO & RO**.', 'Tab **WhatsApp**: simpan token Fonnte lalu **Kirim Pesan Uji**.', 'Tab **Hari Libur**: **Sinkron Hari Libur** atau tambah manual.', 'Tab **Mode TV**: buat kunci & tautan TV.', 'Tab **Sistem**: **Jalankan Sekarang** (rekap) dan bersihkan cache perangkat.', 'Tab **Data Uji**: buat data & akun dummy untuk mencoba, lalu **Hapus Semua Data Uji** sebelum go-live.', 'Tab **Penyedia AI**: tempel kunci API (Gemini/Groq/OpenRouter/Mistral), pilih model, tekan **Uji**, dan atur urutan prioritas untuk Asisten Tur Panduan.'],
      tur: [{ sel: ['#tb'], judul: 'Tab pengaturan', isi: 'Parameter, impor data, anggaran, WhatsApp, hari libur, Mode TV, sistem, data uji, dan Penyedia AI.' }] },

    { id: 'akun', peran: 'KP RO BO', ikon: 'users', judul: 'Akun, kata sandi & keluar',
      ringkas: 'Ganti kata sandi, pengingat hari ini, dan keluar sistem.',
      langkah: ['Tekan nama Anda di kanan atas.', 'Pilih **Ganti kata sandi**: isi sandi saat ini dan sandi baru (min. 8 karakter, huruf dan angka).', 'Pilih **Pengingat hari ini** untuk membuka kembali kartu pengingat.', 'Pilih **Keluar** bila memakai perangkat bersama.'],
      tips: [{ KP: 'Pengguna yang lupa sandi: buat sandi sementara di Kelola User & Master.', ALL: 'Lupa kata sandi? Hubungi Divisi Subrogasi untuk dibuatkan sandi sementara.' }] },

    { id: 'hp', peran: 'KP RO BO', ikon: 'home', judul: 'Memasang SiBroMo di HP',
      ringkas: 'SiBroMo bisa dipasang seperti aplikasi tanpa Play Store/App Store.',
      langkah: ['Android (Chrome): buka alamat SiBroMo → menu **⋮** → **Instal aplikasi** / **Tambahkan ke layar utama**.', 'iPhone (Safari): tombol **Bagikan** → **Tambahkan ke Layar Utama** → **Tambah**.', 'Di HP gunakan bilah bawah: **Beranda**, **Jadwal**, **Input** (+), **Pipeline**, **Lainnya**.'] },

    { id: 'tur', menu: 'tur', peran: 'KP RO BO', ikon: 'compass', judul: 'Tur Panduan & Tanya Asisten',
      ringkas: 'Tur interaktif, topik panduan, dan asisten tanya-jawab.',
      langkah: ['Tekan **Mulai Tur** untuk tur interaktif (tekan **Esc** untuk berhenti).', 'Buka topik untuk langkah lengkap; tekan **Tunjukkan di layar** untuk disorot langsung.', 'Tulis pertanyaan di **Tanya Asisten**. Jawaban AI berdasarkan panduan ini; periksa kembali sebelum bertindak.'] }
  ];
  const topikPeran = () => TOPIK.filter((t) => t.peran.split(' ').indexOf(peran()) > -1 && (!t.menu || t.menu === 'tur' || (A.menuPeranIds && A.menuPeranIds().indexOf(t.menu) > -1) || !A.menuPeranIds));
  const teksLangkah = (t) => [].concat(pilih(t.langkah) || []).map(pilih).filter(Boolean);
  const teksTips = (t) => [].concat(pilih(t.tips) || []).map(pilih).filter(Boolean);
  const mdKecil = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  /** Konteks untuk asisten AI: isi panduan sesuai peran (teks polos, ±10–14 ribu karakter). */
  function konteks() {
    return 'Peran: ' + NAMA_PERAN[peran()] + '\n\n' + topikPeran().map((t) => '## ' + t.judul + '\n' + pilih(t.ringkas) + '\nLangkah:\n' + teksLangkah(t).map((l, i) => (i + 1) + '. ' + l).join('\n') +
      (teksTips(t).length ? '\nTips: ' + teksTips(t).join(' ') : '')).join('\n\n');
  }

  // ======================================================================= MESIN TUR (sorotan)
  const Tur = { daftar: [], i: 0, akar: null, laciKita: false };
  const terlihat = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const cariEl = (sel) => { for (const s of [].concat(sel || [])) { const el = $$(s).find(terlihat); if (el) return el; } return null; };
  const jeda = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function tungguEl(sel, ms) { const t0 = Date.now(); let el; while (!(el = cariEl(sel)) && Date.now() - t0 < (ms || 3500)) await jeda(80); return el; }
  const hp = () => W.innerWidth < 768;
  function laci(buka) { const app = $('#app'); if (!app) return; if (buka && !app.classList.contains('drawer')) { A.Menu.set(true); Tur.laciKita = true; } if (!buka && Tur.laciKita) { A.Menu.tutup(); Tur.laciKita = false; } }

  function mulaiTur(daftar, opsi) {
    tutupTur(true);
    Tur.daftar = daftar.filter(Boolean); Tur.i = 0; Tur.opsi = opsi || {};
    if (!Tur.daftar.length) return;
    const ak = D.createElement('div'); ak.className = 'tur-akar'; ak.setAttribute('role', 'dialog'); ak.setAttribute('aria-modal', 'true');
    ak.innerHTML = '<div class="tur-lapis"></div><div class="tur-sorot" hidden></div><div class="tur-kartu" tabindex="-1"><div class="tur-prog"></div><h3></h3><div class="tur-isi"></div><div class="tur-aksi"><button class="btn sm" data-t="tutup">Selesai</button><span class="tur-sp"></span><button class="btn sm" data-t="kembali">' + ic('cl', 'sm') + 'Kembali</button><button class="btn sm pri" data-t="lanjut">Lanjut</button></div></div>';
    D.body.appendChild(ak); Tur.akar = ak;
    ak.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'lanjut') langkahKe(Tur.i + 1); else if (b.dataset.t === 'kembali') langkahKe(Tur.i - 1); else tutupTur(); });
    D.addEventListener('keydown', kunciTur, true);
    W.addEventListener('resize', posisiUlang); W.addEventListener('scroll', posisiUlang, true);
    langkahKe(0);
  }
  function kunciTur(e) { if (!Tur.akar) return; if (e.key === 'Escape') { e.preventDefault(); tutupTur(); } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !/INPUT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); langkahKe(Tur.i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); langkahKe(Tur.i - 1); } }
  function tutupTur(diam) {
    if (!Tur.akar) return;
    Tur.akar.remove(); Tur.akar = null; laci(false);
    D.removeEventListener('keydown', kunciTur, true); W.removeEventListener('resize', posisiUlang); W.removeEventListener('scroll', posisiUlang, true);
    if (!diam && Tur.opsi && Tur.opsi.lengkap && Tur.i >= Tur.daftar.length - 1) tandaiSelesai();
    if (!diam && Tur.opsi && Tur.opsi.selesai) Tur.opsi.selesai();
  }
  async function langkahKe(i) {
    if (!Tur.akar) return;
    if (i >= Tur.daftar.length) { Tur.i = Tur.daftar.length - 1; return tutupTur(); }
    if (i < 0) i = 0;
    Tur.i = i; const s = Tur.daftar[i], ak = Tur.akar, kartu = $('.tur-kartu', ak);
    kartu.classList.add('memuat');
    if (s.rute && location.hash !== s.rute) { laci(false); location.hash = s.rute; await jeda(120); await tungguEl(['#page .pg'], 3000); }
    let sel = s.sel;
    if (s.nav) {                                       // menu: di HP pakai bilah bawah bila ada, selain itu buka laci menu
      const bn = hp() ? cariEl(['#bnav [data-bn="' + s.nav + '"]']) : null;
      if (bn) { laci(false); sel = ['#bnav [data-bn="' + s.nav + '"]']; } else { if (hp()) laci(true); else laci(false); sel = ['#sidebar [data-nav="' + s.nav + '"]']; await jeda(hp() ? 320 : 0); }
    } else if (!s.rute) laci(false);
    const el = sel ? await tungguEl(sel, s.rute ? 3500 : 600) : null;
    if (Tur.i !== i || !Tur.akar) return;
    if (el) { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }); await jeda(60); }
    Tur.el = el;
    $('.tur-prog', ak).innerHTML = '<span>' + (i + 1) + ' / ' + Tur.daftar.length + '</span><i style="width:' + Math.round((i + 1) / Tur.daftar.length * 100) + '%"></i>';
    $('h3', ak).textContent = pilih(s.judul);
    $('.tur-isi', ak).innerHTML = mdKecil(pilih(s.isi) || '');
    $('[data-t="kembali"]', ak).disabled = i === 0;
    $('[data-t="lanjut"]', ak).textContent = i === Tur.daftar.length - 1 ? 'Selesai' : 'Lanjut';
    kartu.classList.remove('memuat');
    posisiUlang();
    setTimeout(() => { try { kartu.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  function posisiUlang() {
    const ak = Tur.akar; if (!ak) return;
    const kartu = $('.tur-kartu', ak), sorot = $('.tur-sorot', ak), lapis = $('.tur-lapis', ak), el = Tur.el && D.contains(Tur.el) && terlihat(Tur.el) ? Tur.el : null;
    const vw = W.innerWidth, vh = W.innerHeight, kw = Math.min(380, vw - 24);
    kartu.style.width = kw + 'px';
    const kh = kartu.offsetHeight || 180;
    if (!el) { sorot.hidden = true; lapis.classList.add('gelap'); Object.assign(kartu.style, { left: Math.round((vw - kw) / 2) + 'px', top: Math.max(12, Math.round((vh - kh) / 2)) + 'px' }); return; }
    lapis.classList.remove('gelap');
    const r = el.getBoundingClientRect(), pad = 6;
    sorot.hidden = false;
    Object.assign(sorot.style, { left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + pad * 2) + 'px', height: (r.height + pad * 2) + 'px' });
    let top, left;
    if (vh - r.bottom > kh + 20) top = r.bottom + 12;
    else if (r.top > kh + 20) top = r.top - kh - 12;
    else top = vh - kh - 12;
    if (vw >= 700 && r.right + kw + 24 < vw && (top === vh - kh - 12) && r.height > vh * 0.4) { left = r.right + 14; top = Math.max(12, Math.min(vh - kh - 12, r.top)); }
    else left = Math.min(Math.max(12, r.left + r.width / 2 - kw / 2), vw - kw - 12);
    Object.assign(kartu.style, { left: Math.round(left) + 'px', top: Math.round(Math.max(12, top)) + 'px' });
  }

  // ---- daftar langkah
  const lbl = (m) => m[1];
  function turLengkap() {
    const p = peran(), menu = (A.menuPeranList ? A.menuPeranList() : []), langkah = [];
    langkah.push({ judul: 'Selamat datang di SiBroMo 3.0', isi: 'Tur ini menunjukkan tampilan dan setiap menu untuk peran **' + NAMA_PERAN[p] + '** (± 3 menit). Tekan **Lanjut** atau panah kanan, **Esc** untuk berhenti. Tur bisa diulang kapan saja dari menu **Tur Panduan**.', rute: '#/beranda' });
    TOPIK[0].tur.forEach((s) => langkah.push(Object.assign({}, s, { sel: hp() && s.sel[0] === '#sidebar .sb-nav' ? ['[data-act="sidebar"]'] : s.sel })));
    menu.forEach((m) => { const t = TOPIK.find((x) => x.menu === m[0] && !x.rute); if (!t || m[0] === 'tur') return; langkah.push({ nav: m[0], judul: lbl(m), isi: pilih(t.ringkas) }); });
    langkah.push({ nav: 'tur', judul: 'Tur Panduan', isi: 'Buka menu ini kapan saja untuk mengulang tur, membaca langkah lengkap tiap menu, atau **Tanya Asisten**.' });
    langkah.push({ judul: 'Siap digunakan', isi: 'Tur selesai. ' + ({ BO: 'Mulailah dari **Jadwal Kegiatan** dan **Input Recoveries Harian**.', RO: 'Mulailah dari **Persetujuan** dan **Dashboard Kinerja**.', KP: 'Mulailah dari **Pengaturan → Impor Data** dan **Kelola User & Master**.' })[p] + ' Butuh bantuan? Buka **Tur Panduan → Tanya Asisten**.' });
    return langkah;
  }
  function turTopik(t) {
    const awal = t.menu && t.menu !== 'tur' && t.menu !== 'tv' ? [{ rute: '#/' + (t.rute || t.menu), judul: t.judul, isi: pilih(t.ringkas) }] : [{ judul: t.judul, isi: pilih(t.ringkas) }];
    return awal.concat((t.tur || []).map((s) => Object.assign({ rute: t.menu && t.menu !== 'tur' && t.menu !== 'tv' ? '#/' + (t.rute || t.menu) : '' }, s)))
      .concat([{ judul: 'Langkah lengkap', isi: teksLangkah(t).map((l, i) => (i + 1) + '. ' + l).join('\n'), panjang: 1 }]);
  }
  const kunciSelesai = () => 'sbtur_' + ((A.Sesi.me && A.Sesi.me.username) || '-');
  function tandaiSelesai() { A.store.set(kunciSelesai(), { selesai: 1, t: Date.now() }); const b = $('#turTawar'); if (b) b.remove(); }

  // ======================================================================= HALAMAN TUR PANDUAN
  const SARAN = { BO: ['Bagaimana cara membuat rencana kunjungan?', 'Bagaimana mengisi realisasi dengan foto?', 'Kapan batas input recoveries harian?', 'Bagaimana mencatat realisasi pipeline?'],
    RO: ['Bagaimana menyetujui jadwal BO?', 'Bagaimana mengirim catatan ke BO?', 'Apa beda Dashboard Kinerja dan Dashboard Pipeline?', 'Bagaimana mencatat kegiatan RO?'],
    KP: ['Bagaimana mengimpor data realisasi?', 'Bagaimana membuat sandi sementara untuk pengguna?', 'Bagaimana mengaktifkan Asisten AI?', 'Bagaimana menghapus data uji sebelum go-live?'] };
  const KATA_ABAI = /^(yang|dan|atau|untuk|dengan|bagaimana|cara|apa|apakah|saya|bisa|di|ke|dari|ini|itu|kapan|mana|ada|tidak|mau|ingin|harus|perlu|the)$/;
  function cocokTopik(q) {
    const kata = String(q).toLowerCase().split(/[^a-z0-9/]+/).filter((k) => k.length > 2 && !KATA_ABAI.test(k));
    if (!kata.length) return [];
    return topikPeran().map((t) => {
      const j = t.judul.toLowerCase(), isi = (pilih(t.ringkas) + ' ' + teksLangkah(t).join(' ') + ' ' + teksTips(t).join(' ')).toLowerCase();
      return { t, n: kata.reduce((s, k) => s + (j.indexOf(k) > -1 ? 3 : 0) + (isi.indexOf(k) > -1 ? 1 : 0), 0) };
    }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.t);
  }
  const kunciChat = () => 'sbtanya_' + ((A.Sesi.me && A.Sesi.me.username) || '-');
  const chatLama = () => { try { return JSON.parse(sessionStorage.getItem(kunciChat()) || '[]'); } catch (e) { return []; } };
  const chatSimpan = (l) => { try { sessionStorage.setItem(kunciChat(), JSON.stringify(l.slice(-12))); } catch (e) { } };
  const kartuTopik = (t) => '<details class="tur-topik" data-tp="' + t.id + '"><summary><span class="tur-ik">' + ic(t.ikon || 'info') + '</span><span class="tur-tj"><b>' + esc(t.judul) + '</b><small>' + esc(pilih(t.ringkas)) + '</small></span>' + ic('cr', 'sm') + '</summary>' +
    '<div class="tur-badan"><ol>' + teksLangkah(t).map((l) => '<li>' + mdKecil(l) + '</li>').join('') + '</ol>' + (teksTips(t).length ? '<div class="tur-tips">' + ic('info', 'sm') + '<div>' + teksTips(t).map(mdKecil).join('<br>') + '</div></div>' : '') +
    '<div class="row mt-s" style="gap:8px;flex-wrap:wrap">' + (t.tur || t.menu ? '<button class="btn sm pri" data-tunjuk="' + t.id + '">' + ic('zap', 'sm') + 'Tunjukkan di layar</button>' : '') + (t.menu && t.menu !== 'tur' ? '<a class="btn sm" href="#/' + (t.rute || t.menu) + '">Buka menu</a>' : '') + '</div></div></details>';

  A.pages.tur = {
    judul: 'Tur Panduan', bebas: true,
    render(el) {
      const p = peran(), adaAi = !!(A.boot && A.boot.ai), sudah = (A.store.get(kunciSelesai(), {}) || {}).selesai;
      el.innerHTML = '<div class="page-h"><div><h1>Tur Panduan</h1><p>Cara memakai SiBroMo 3.0 untuk peran <b>' + esc(NAMA_PERAN[p]) + '</b>: tur interaktif, langkah per menu, dan asisten tanya-jawab.</p></div></div>' +
        '<div class="grid g2 tur-atas"><div class="card pad tur-hero"><span class="tur-hero-ik">' + ic('compass') + '</span><div><h3>Tur interaktif</h3><p class="muted">Kami sorot tampilan dan setiap menu peran Anda satu per satu (± 3 menit). Bisa di laptop maupun HP.</p>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn pri" id="turMulai">' + ic('zap', 'sm') + (sudah ? 'Ulangi Tur' : 'Mulai Tur') + '</button>' + (sudah ? '<span class="pill good">sudah diikuti</span>' : '') + '</div></div></div>' +
        '<div class="card pad tur-tanya"><h3>' + ic('msg', 'sm') + ' Tanya Asisten</h3>' +
        (adaAi ? '<p class="small muted" style="margin:4px 0 8px">Asisten AI menjawab berdasarkan isi panduan ini. Periksa kembali sebelum bertindak.</p>' : '<p class="small warn" style="margin:4px 0 8px">Asisten AI belum diaktifkan' + (p === 'KP' ? ' — aktifkan di <a href="#/pengaturan/ai">Pengaturan → Penyedia AI</a>' : ' oleh KP') + '. Pertanyaan tetap dicarikan topik panduan yang paling cocok.</p>') +
        '<div class="tur-chat" id="turChat"></div><div class="tur-saran" id="turSaran">' + (SARAN[p] || []).map((s) => '<button class="chip-btn" data-saran>' + esc(s) + '</button>').join('') + '</div>' +
        '<form class="tur-form" id="turForm"><textarea class="inp" id="turQ" rows="2" maxlength="500" placeholder="Tulis pertanyaan, mis. bagaimana cara mengajukan anggaran?"></textarea><button class="btn pri" id="turKirim" aria-label="Kirim pertanyaan">' + ic('send', 'sm') + '</button></form></div></div>' +
        '<div class="card mt"><div class="card-h row between" style="padding:14px 16px;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Topik panduan</h3><input class="inp" id="turCari" placeholder="Cari topik…" style="max-width:260px"></div><div id="turTopik" class="tur-list">' + topikPeran().map(kartuTopik).join('') + '</div></div>';
      const chat = $('#turChat', el), gambarChat = () => {
        const l = chatLama();
        chat.innerHTML = l.length ? l.map((m) => '<div class="tur-msg ' + m.d + '">' + (m.d === 'q' ? esc(m.t) : mdKecil(m.t).replace(/\n/g, '<br>')) + (m.info ? '<small>' + esc(m.info) + '</small>' : '') + (m.topik ? '<div class="tur-msg-tp">' + m.topik.map((id) => { const t = TOPIK.find((x) => x.id === id); return t ? '<button class="chip-btn" data-buka="' + id + '">' + esc(t.judul) + '</button>' : ''; }).join('') + '</div>' : '') + '</div>').join('') : '<div class="tur-msg a">Halo, ' + esc(A.boot.me.nama || '') + '! Tanyakan apa saja tentang cara memakai SiBroMo, atau pilih salah satu pertanyaan di bawah.</div>';
        chat.scrollTop = chat.scrollHeight;
      };
      gambarChat();
      const tanya = async (q) => {
        q = String(q || '').trim(); if (q.length < 3) return;
        const l = chatLama(); l.push({ d: 'q', t: q }); chatSimpan(l); gambarChat();
        const b = $('#turKirim', el); A.sibuk(b, true); $('#turQ', el).value = '';
        chat.insertAdjacentHTML('beforeend', '<div class="tur-msg a tur-ketik"><i></i><i></i><i></i></div>'); chat.scrollTop = chat.scrollHeight;
        let m;
        try {
          if (!(A.boot && A.boot.ai)) throw Object.assign(new Error('Asisten AI belum diaktifkan.'), { code: 'AI_BELUM' });
          const r = await A.kirim('tur.tanya', { pertanyaan: q, konteks: konteks(), halaman: 'Tur Panduan' });
          m = { d: 'a', t: r.jawaban, info: 'Dijawab AI · ' + r.penyedia + ' · ' + r.model + (r.cache ? ' · tersimpan' : ''), topik: cocokTopik(q).map((t) => t.id) };
        } catch (er) {
          const tp = cocokTopik(q);
          m = { d: 'a', t: (er.code === 'AI_BELUM' ? '' : er.message + '\n\n') + (tp.length ? 'Topik panduan yang paling cocok dengan pertanyaan Anda:' : 'Belum ada topik yang cocok. Coba kata lain, atau hubungi Divisi Subrogasi.'), topik: tp.map((t) => t.id) };
        }
        const l2 = chatLama(); l2.push(m); chatSimpan(l2); gambarChat(); A.sibuk(b, false);
      };
      $('#turForm', el).onsubmit = (e) => { e.preventDefault(); tanya($('#turQ', el).value); };
      $('#turQ', el).onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); tanya(e.target.value); } };
      $('#turCari', el).oninput = A.debounce((e) => { const q = e.target.value.toLowerCase().trim(); $$('.tur-topik', el).forEach((d) => { const t = TOPIK.find((x) => x.id === d.dataset.tp); d.hidden = !!q && (t.judul + ' ' + pilih(t.ringkas) + ' ' + teksLangkah(t).join(' ')).toLowerCase().indexOf(q) < 0; }); }, 150);
      el.addEventListener('click', (e) => {
        if (e.target.closest('#turMulai')) { mulaiTur(turLengkap(), { lengkap: true }); return; }
        const s = e.target.closest('[data-saran]'); if (s) { tanya(s.textContent); return; }
        const tj = e.target.closest('[data-tunjuk]'); if (tj) { mulaiTur(turTopik(TOPIK.find((x) => x.id === tj.dataset.tunjuk))); return; }
        const bk = e.target.closest('[data-buka]'); if (bk) { const d = $('.tur-topik[data-tp="' + bk.dataset.buka + '"]', el); if (d) { d.hidden = false; d.open = true; d.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
      });
    }
  };

  // ---- tawaran tur sekali di Beranda (sampai tur diikuti atau ditutup)
  A.setelahRender = (nama, el) => {
    if (nama !== 'beranda' || !A.Sesi.me) return;
    const st = A.store.get(kunciSelesai(), {}) || {};
    if (st.selesai || st.tutup || $('#turTawar')) return;
    const b = D.createElement('div'); b.id = 'turTawar'; b.className = 'tur-tawar';
    b.innerHTML = '<span class="tur-hero-ik">' + ic('compass') + '</span><div><b>Baru menggunakan SiBroMo 3.0?</b><div class="small">Ikuti Tur Panduan ± 3 menit untuk mengenal setiap menu peran ' + esc(NAMA_PERAN[peran()]) + '.</div></div><span class="tur-sp"></span><button class="btn sm pri" data-tawar="mulai">Mulai Tur</button><button class="btn sm ghost" data-tawar="nanti">Nanti saja</button>';
    el.parentNode.insertBefore(b, el);
    b.onclick = (e) => { const x = e.target.closest('[data-tawar]'); if (!x) return; if (x.dataset.tawar === 'mulai') { b.remove(); mulaiTur(turLengkap(), { lengkap: true }); } else { A.store.set(kunciSelesai(), Object.assign(st, { tutup: 1 })); b.remove(); } };
  };
  A.Tur = { mulai: () => mulaiTur(turLengkap(), { lengkap: true }), topik: TOPIK, konteks, cocokTopik };
})();
