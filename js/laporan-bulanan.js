/* SiBroMo 3.0 — Laporan Kinerja Subrogasi Bulanan (PPT & PDF 16:9) untuk KP, RO, dan BO.
   Sumber angka: aksi laporan.bulanan (hanya laporan keuangan resmi Divisi Akuntansi + RKAP). Tata letak mengikuti templat PPT Divisi Subrogasi.
   Alur: susun(d) menghasilkan daftar slide berisi elemen sederhana (kotak, teks, gambar, grafik, tabel) → tulisPpt() memakai grafik & tabel asli PowerPoint
   (bisa disunting), tulisPdf() menggambar slide yang sama. Berkas ini dimuat hanya saat menu Laporan & Unduh dibuka.
   Ikon: Font Awesome Free (CC BY 4.0, fontawesome.com). */
(function () {
  'use strict';
  const A = window.App, D = document, { ic, esc, $, toast, BLN, BULAN } = A;
  const W = 13.333, H = 7.5;
  const C = { navy: '14264A', oranye: 'F08A24', biru: '1F5FAE', abu: '5B6B7F', muda: 'C9D6EA', abuMuda: 'C9D2DE', navyR: '4A6186', panel: 'EEF3FA', merah: 'C2412D', hijau: '1E7F53', kuning: 'A86200', garis: 'D5DDE8',
    trek: 'E6EBF2', putih: 'FFFFFF', tinta: '1E2A3A', lalu: '9AA7B6', sorot: 'FDF0E1', kaki: '98A3B3' };
  const KAT = ['KUR', 'NON', 'GAB'], NK = { KUR: 'KUR', NON: 'NON KUR', GAB: 'Gabungan' }, WK = { KUR: C.biru, NON: C.oranye, GAB: C.navy };
  const IKON = {
    tren: ['512 512', 'M64 64c0-17.7-14.3-32-32-32S0 46.3 0 64L0 400c0 44.2 35.8 80 80 80l400 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L80 416c-8.8 0-16-7.2-16-16L64 64zm406.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L320 210.7l-57.4-57.4c-12.5-12.5-32.8-12.5-45.3 0l-112 112c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L240 221.3l57.4 57.4c12.5 12.5 32.8 12.5 45.3 0l128-128z'],
    persen: ['384 512', 'M374.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-320 320c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l320-320zM128 128A64 64 0 1 0 0 128a64 64 0 1 0 128 0zM384 384a64 64 0 1 0 -128 0 64 64 0 1 0 128 0z'],
    piala: ['576 512', 'M400 0L176 0c-26.5 0-48.1 21.8-47.1 48.2c.2 5.3 .4 10.6 .7 15.8L24 64C10.7 64 0 74.7 0 88c0 92.6 33.5 157 78.5 200.7c44.3 43.1 98.3 64.8 138.1 75.8c23.4 6.5 39.4 26 39.4 45.6c0 20.9-17 37.9-37.9 37.9L192 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-26.1 0C337 448 320 431 320 410.1c0-19.6 15.9-39.2 39.4-45.6c39.9-11 93.9-32.7 138.2-75.8C542.5 245 576 180.6 576 88c0-13.3-10.7-24-24-24L446.4 64c.3-5.2 .5-10.4 .7-15.8C448.1 21.8 426.5 0 400 0zM48.9 112l84.4 0c9.1 90.1 29.2 150.3 51.9 190.6c-24.9-11-50.8-26.5-73.2-48.3c-32-31.1-58-76-63-142.3zM464.1 254.3c-22.4 21.8-48.3 37.3-73.2 48.3c22.7-40.3 42.8-100.5 51.9-190.6l84.4 0c-5.1 66.3-31.1 111.2-63 142.3z'],
    target: ['512 512', 'M448 256A192 192 0 1 0 64 256a192 192 0 1 0 384 0zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256zm256 80a80 80 0 1 0 0-160 80 80 0 1 0 0 160zm0-224a144 144 0 1 1 0 288 144 144 0 1 1 0-288zM224 256a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z'],
    koin: ['512 512', 'M512 80c0 18-14.3 34.6-38.4 48c-29.1 16.1-72.5 27.5-122.3 30.9c-3.7-1.8-7.4-3.5-11.3-5C300.6 137.4 248.2 128 192 128c-8.3 0-16.4 .2-24.5 .6l-1.1-.6C142.3 114.6 128 98 128 80c0-44.2 86-80 192-80S512 35.8 512 80zM160.7 161.1c10.2-.7 20.7-1.1 31.3-1.1c62.2 0 117.4 12.3 152.5 31.4C369.3 204.9 384 221.7 384 240c0 4-.7 7.9-2.1 11.7c-4.6 13.2-17 25.3-35 35.5c0 0 0 0 0 0c-.1 .1-.3 .1-.4 .2c0 0 0 0 0 0s0 0 0 0c-.3 .2-.6 .3-.9 .5c-35 19.4-90.8 32-153.6 32c-59.6 0-112.9-11.3-148.2-29.1c-1.9-.9-3.7-1.9-5.5-2.9C14.3 274.6 0 258 0 240c0-34.8 53.4-64.5 128-75.4c10.5-1.5 21.4-2.7 32.7-3.5zM416 240c0-21.9-10.6-39.9-24.1-53.4c28.3-4.4 54.2-11.4 76.2-20.5c16.3-6.8 31.5-15.2 43.9-25.5l0 35.4c0 19.3-16.5 37.1-43.8 50.9c-14.6 7.4-32.4 13.7-52.4 18.5c.1-1.8 .2-3.5 .2-5.3zm-32 96c0 18-14.3 34.6-38.4 48c-1.8 1-3.6 1.9-5.5 2.9C304.9 404.7 251.6 416 192 416c-62.8 0-118.6-12.6-153.6-32C14.3 370.6 0 354 0 336l0-35.4c12.5 10.3 27.6 18.7 43.9 25.5C83.4 342.6 135.8 352 192 352s108.6-9.4 148.1-25.9c7.8-3.2 15.3-6.9 22.4-10.9c6.1-3.4 11.8-7.2 17.2-11.2c1.5-1.1 2.9-2.3 4.3-3.4l0 3.4 0 5.7 0 26.3zm32 0l0-32 0-25.9c19-4.2 36.5-9.5 52.1-16c16.3-6.8 31.5-15.2 43.9-25.5l0 35.4c0 10.5-5 21-14.9 30.9c-16.3 16.3-45 29.7-81.3 38.4c.1-1.7 .2-3.5 .2-5.3zM192 448c56.2 0 108.6-9.4 148.1-25.9c16.3-6.8 31.5-15.2 43.9-25.5l0 35.4c0 44.2-86 80-192 80S0 476.2 0 432l0-35.4c12.5 10.3 27.6 18.7 43.9 25.5C83.4 438.6 135.8 448 192 448z'],
    turun: ['384 512', 'M169.4 470.6c12.5 12.5 32.8 12.5 45.3 0l160-160c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L224 370.8 224 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 306.7L54.6 265.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l160 160z'],
    naik: ['384 512', 'M214.6 41.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 141.2 160 448c0 17.7 14.3 32 32 32s32-14.3 32-32l0-306.7L329.4 246.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z'],
    kalender: ['448 512', 'M128 0c17.7 0 32 14.3 32 32l0 32 128 0 0-32c0-17.7 14.3-32 32-32s32 14.3 32 32l0 32 48 0c26.5 0 48 21.5 48 48l0 48L0 160l0-48C0 85.5 21.5 64 48 64l48 0 0-32c0-17.7 14.3-32 32-32zM0 192l448 0 0 272c0 26.5-21.5 48-48 48L48 512c-26.5 0-48-21.5-48-48L0 192zM329 305c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-95 95-47-47c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l64 64c9.4 9.4 24.6 9.4 33.9 0L329 305z'],
    bendera: ['448 512', 'M32 0C49.7 0 64 14.3 64 32l0 16 69-17.2c38.1-9.5 78.3-5.1 113.5 12.5c46.3 23.2 100.8 23.2 147.1 0l9.6-4.8C423.8 28.1 448 43.1 448 66.1l0 279.7c0 13.3-8.3 25.3-20.8 30l-34.7 13c-46.2 17.3-97.6 14.6-141.7-7.4c-37.9-19-81.3-23.7-122.5-13.4L64 384l0 96c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-80 0-66L0 64 0 32C0 14.3 14.3 0 32 0zM64 187.1l64-13.9 0 65.5L64 252.6 64 318l48.8-12.2c5.1-1.3 10.1-2.4 15.2-3.3l0-63.9 38.9-8.4c8.3-1.8 16.7-2.5 25.1-2.1l0-64c13.6 .4 27.2 2.6 40.4 6.4l23.6 6.9 0 66.7-41.7-12.3c-7.3-2.1-14.8-3.4-22.3-3.8l0 71.4c21.8 1.9 43.3 6.7 64 14.4l0-69.8 22.7 6.7c13.5 4 27.3 6.4 41.3 7.4l0-64.2c-7.8-.8-15.6-2.3-23.2-4.5l-40.8-12 0-62c-13-3.8-25.8-8.8-38.2-15c-8.2-4.1-16.9-7-25.8-8.8l0 72.4c-13-.4-26 .8-38.7 3.6L128 173.2 128 98 64 114l0 73.1zM320 335.7c16.8 1.5 33.9-.7 50-6.8l14-5.2 0-71.7-7.9 1.8c-18.4 4.3-37.3 5.7-56.1 4.5l0 77.4zm64-149.4l0-70.8c-20.9 6.1-42.4 9.1-64 9.1l0 69.4c13.9 1.4 28 .5 41.7-2.6l22.3-5.2z'],
    gedung: ['384 512', 'M48 0C21.5 0 0 21.5 0 48L0 464c0 26.5 21.5 48 48 48l96 0 0-80c0-26.5 21.5-48 48-48s48 21.5 48 48l0 80 96 0c26.5 0 48-21.5 48-48l0-416c0-26.5-21.5-48-48-48L48 0zM64 240c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zm112-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zM80 96l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zM272 96l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16z'],
    peringkat: ['640 512', 'M353.8 54.1L330.2 6.3c-3.9-8.3-16.1-8.6-20.4 0L286.2 54.1l-52.3 7.5c-9.3 1.4-13.3 12.9-6.4 19.8l38 37-9 52.1c-1.4 9.3 8.2 16.5 16.8 12.2l46.9-24.8 46.6 24.4c8.6 4.3 18.3-2.9 16.8-12.2l-9-52.1 38-36.6c6.8-6.8 2.9-18.3-6.4-19.8l-52.3-7.5zM256 256c-17.7 0-32 14.3-32 32l0 192c0 17.7 14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-192c0-17.7-14.3-32-32-32l-128 0zM32 320c-17.7 0-32 14.3-32 32L0 480c0 17.7 14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-128c0-17.7-14.3-32-32-32L32 320zm416 96l0 64c0 17.7 14.3 32 32 32l128 0c17.7 0 32-14.3 32-32l0-64c0-17.7-14.3-32-32-32l-128 0c-17.7 0-32 14.3-32 32z'],
    kompas: ['640 512', 'M384 32l128 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L398.4 96c-5.2 25.8-22.9 47.1-46.4 57.3L352 448l160 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-192 0-192 0c-17.7 0-32-14.3-32-32s14.3-32 32-32l160 0 0-294.7c-23.5-10.3-41.2-31.6-46.4-57.3L128 96c-17.7 0-32-14.3-32-32s14.3-32 32-32l128 0c14.6-19.4 37.8-32 64-32s49.4 12.6 64 32zm55.6 288l144.9 0L512 195.8 439.6 320zM512 416c-62.9 0-115.2-34-126-78.9c-2.6-11 1-22.3 6.7-32.1l95.2-163.2c5-8.6 14.2-13.8 24.1-13.8s19.1 5.3 24.1 13.8l95.2 163.2c5.7 9.8 9.3 21.1 6.7 32.1C627.2 382 574.9 416 512 416zM126.8 195.8L54.4 320l144.9 0L126.8 195.8zM.9 337.1c-2.6-11 1-22.3 6.7-32.1l95.2-163.2c5-8.6 14.2-13.8 24.1-13.8s19.1 5.3 24.1 13.8l95.2 163.2c5.7 9.8 9.3 21.1 6.7 32.1C242 382 189.7 416 126.8 416S11.7 382 .9 337.1z'],
    lampu: ['384 512', 'M272 384c9.6-31.9 29.5-59.1 49.2-86.2c0 0 0 0 0 0c5.2-7.1 10.4-14.2 15.4-21.4c19.8-28.5 31.4-63 31.4-100.3C368 78.8 289.2 0 192 0S16 78.8 16 176c0 37.3 11.6 71.9 31.4 100.3c5 7.2 10.2 14.3 15.4 21.4c0 0 0 0 0 0c19.8 27.1 39.7 54.4 49.2 86.2l160 0zM192 512c44.2 0 80-35.8 80-80l0-16-160 0 0 16c0 44.2 35.8 80 80 80zM112 176c0 8.8-7.2 16-16 16s-16-7.2-16-16c0-61.9 50.1-112 112-112c8.8 0 16 7.2 16 16s-7.2 16-16 16c-44.2 0-80 35.8-80 80z'],
    timbang: ['512 512', 'M406.6 374.6l96-96c12.5-12.5 12.5-32.8 0-45.3l-96-96c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224l-293.5 0 41.4-41.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-96 96c-12.5 12.5-12.5 32.8 0 45.3l96 96c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288l293.5 0-41.4 41.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0z'],
    toko: ['640 512', 'M48 0C21.5 0 0 21.5 0 48L0 464c0 26.5 21.5 48 48 48l96 0 0-80c0-26.5 21.5-48 48-48s48 21.5 48 48l0 80 89.9 0c-6.3-10.2-9.9-22.2-9.9-35.1c0-46.9 25.8-87.8 64-109.2l0-95.9L384 48c0-26.5-21.5-48-48-48L48 0zM64 240c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zm112-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zM80 96l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32zM272 96l32 0c8.8 0 16 7.2 16 16l0 32c0 8.8-7.2 16-16 16l-32 0c-8.8 0-16-7.2-16-16l0-32c0-8.8 7.2-16 16-16zM576 272a80 80 0 1 0 -160 0 80 80 0 1 0 160 0zM352 477.1c0 19.3 15.6 34.9 34.9 34.9l218.2 0c19.3 0 34.9-15.6 34.9-34.9c0-51.4-41.7-93.1-93.1-93.1l-101.8 0c-51.4 0-93.1 41.7-93.1 93.1z']
  };

  // ======================================================================= angka & teks
  const NB = '\u00a0';                                         // spasi tak terputus: angka dan satuannya tidak terpisah baris
  const rb = (s) => s.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  // satuan angka di tabel & grafik: miliar; kantor kecil (RKAP di bawah 10 M) memakai juta supaya angkanya tidak tampil 0,00
  const MILIAR = { n: 1e9, nama: 'miliar' }, JUTA = { n: 1e6, nama: 'juta' }; let SAT = MILIAR;
  const nyata = (v, d) => Math.abs(v || 0) / SAT.n >= 0.5 * Math.pow(10, -d);                      // masih terlihat setelah dibulatkan?
  const mil = (v, d) => (v === null || v === undefined ? '–' : (v < 0 && nyata(v, d) ? '−' : '') + rb((Math.round(Math.abs(v) / SAT.n * Math.pow(10, d) + 1e-7) / Math.pow(10, d)).toFixed(d)));
  /** Rupiah ringkas: ≥ 10 M satu desimal, 1–10 M dua desimal, di bawah 1 M dalam juta. */
  const rp = (v) => { const a = Math.abs(v || 0), t = v < 0 ? '−' : ''; return a >= 1e10 ? t + 'Rp' + rb((a / 1e9).toFixed(1)) + NB + 'M' : a >= 1e9 ? t + 'Rp' + rb((a / 1e9).toFixed(2)) + NB + 'M' : a >= 5e5 ? t + 'Rp' + rb((a / 1e6).toFixed(a >= 1e7 ? 0 : 1)) + NB + 'jt' : 'Rp0'; };
  const bagi = (a, b) => (b ? a / b : null);
  const pc = (x) => (x === null || x === undefined || !isFinite(x) ? '–' : (x < 0 && x <= -0.0005 ? '−' : '') + rb((Math.abs(x) * 100).toFixed(1)) + '%');
  const spc = (x) => (x === null || x === undefined ? '–' : (x > 0.0005 ? '+' : '') + pc(x));
  const smil = (v, d) => (v > 0 ? '+' : '') + mil(v, d);
  const yoy = (u) => (u.p ? (u.r - u.p) / Math.abs(u.p) : null);
  const wPct = (x) => (x === null || x === undefined ? C.abu : x >= 1 ? C.hijau : x >= 0.8 ? C.kuning : C.merah);
  const wYoy = (x) => (x === null || x === undefined ? C.abu : x >= 0 ? C.hijau : C.merah);
  const naik = (x) => (x >= 0 ? 'naik' : 'turun');
  const tglPanjang = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +m[3] + ' ' + BULAN[+m[2] - 1] + ' ' + m[1] : ''; };
  const desimal = (l) => { const m = Math.max.apply(null, l.map((v) => Math.abs(v || 0)).concat([0])); return SAT === JUTA ? (m >= 1e8 ? 0 : 1) : m >= 1e11 ? 1 : 2; };      // miliar: di bawah 100 M dua desimal
  const urut = (l, k) => l.slice().sort((a, b) => { const x = bagi(a.u[k].r, a.u[k].ts), y = bagi(b.u[k].r, b.u[k].ts); if (x === null && y === null) return b.u[k].r - a.u[k].r; if (x === null) return 1; if (y === null) return -1; return y - x || b.u[k].r - a.u[k].r; });
  const capai = (l, k) => l.filter((b) => b.u[k].ts && b.u[k].r >= b.u[k].ts).length;      // jumlah unit yang mencapai target seasonal
  const pos = (l, k, kode) => urut(l, k).findIndex((x) => x.kode === kode) + 1;

  // ---- ukuran teks (kanvas) agar judul & nama panjang selalu muat
  const cv = D.createElement('canvas').getContext('2d');
  const lebar = (s, f, uk, b) => { cv.font = (b ? 'bold ' : '') + '100px ' + (f === 'j' ? 'Arial, Helvetica, sans-serif' : 'Calibri, Carlito, Arial, sans-serif'); return cv.measureText(String(s)).width / 100 * uk / 72; };
  const baris = (s, f, uk, b, w) => { let n = 1, isi = ''; String(s).split(/[ \n]+/).forEach((k) => { const t = isi ? isi + ' ' + k : k; if (lebar(t, f, uk, b) > w && isi) { n++; isi = k; } else isi = t; }); return n; };
  /** Ukuran huruf terbesar (≤ uk, ≥ min) supaya teks muat dalam `n` baris selebar w inci. */
  const muat = (s, f, uk, b, w, n, min) => { let u = uk; while (u > min && (baris(s, f, u, b, w * 0.985) > n || String(s).split(/[ \n]+/).some((k) => lebar(k, f, u, b) > w))) u -= 0.5; return u; };

  // ======================================================================= elemen slide
  const kotak = (x, y, w, h, o) => Object.assign({ t: 'kotak', x, y, w, h, isi: C.putih }, o);
  const kartu = (x, y, w, h, o) => kotak(x, y, w, h, Object.assign({ garis: C.garis, r: 0.12, bayang: 1 }, o));
  const teks = (x, y, w, h, s, uk, o) => Object.assign({ t: 'teks', x, y, w, h, uk, f: 'i', c: C.tinta, va: 'top', p: (Array.isArray(s) ? s : [s]).map((q) => (typeof q === 'string' ? { r: [{ s: q }] } : Array.isArray(q) ? { r: q } : q)) }, o);
  const gambar = (k, x, y, w, h, alt) => ({ t: 'gambar', k, x, y, w, h, alt });
  const ikon = (nama, c, x, y, w) => ({ t: 'gambar', k: 'ikon:' + nama + ':' + c, x, y, w, h: w, alt: '' });
  const bulatIkon = (nama, x, y, d, latar, c) => [{ t: 'oval', x, y, w: d, h: d, isi: latar }, ikon(nama, c || C.putih, x + d * 0.27, y + d * 0.27, d * 0.46)];
  const chevron = (x, y, w1, w2, w3) => [w1, w2, w3].map((c, i) => ({ t: 'chevron', x: x + i * 0.27, y, w: 0.42, h: 0.5, isi: c }));
  const S2 = (s, c, b) => ({ s: String(s), c, b });

  // ======================================================================= susunan slide per tingkat (KP / RO / BO)
  function susun(d) {
    SAT = d.level === 'BO' && Math.max(d.u3.GAB.tf, d.u3.GAB.r) < 1e10 ? JUTA : MILIAR;
    const P = d.periode, M = P.M, bl = BULAN[M - 1], th = P.y, lalu = th - 1, rent = (M === 1 ? 'Jan' : 'Jan–' + BLN[M - 1]), rentP = M === 1 ? 'Januari' : 'Januari – ' + bl, G = d.u3.GAB, out = [];
    const KP = d.level === 'KP', RO = d.level === 'RO', BO = d.level === 'BO';
    const namaUnit = KP ? 'Divisi Subrogasi' : d.nama, boRO = d.bo.filter((b) => b.ro === (RO ? d.kode : d.ro_induk)), roNama = BO ? d.roNama : d.nama;
    const ST = SAT.nama, ketSat = SAT === JUTA ? 'Angka tabel dan grafik dalam juta rupiah.' : 'M = miliar rupiah.', kosong = (l) => l.map((m) => BLN[m - 1]).join(', ');
    const sumber = d.uji ? 'Sumber: DATA UJI (contoh), bukan angka sebenarnya. ' + ketSat
      : 'Sumber: laporan keuangan Divisi Akuntansi s.d. ' + P.label + (tglPanjang(d.impor) ? ' (diimpor ' + tglPanjang(d.impor) + ')' : '') + ' dan RKAP ' + th + '. ' + ketSat + (d.kosong.length ? ' Belum termasuk ' + kosong(d.kosong) + ' ' + th + ': laporannya belum ada.' : '');
    const sumberYoy = sumber + (d.kosongLalu.length && !d.uji ? (d.kosongLalu.length === M ? ' Data ' + lalu + ' belum ada.' : ' Data ' + lalu + ' belum termasuk ' + kosong(d.kosongLalu) + '.') : '');
    const bagian = KP ? [['tren', 'Ringkasan Eksekutif', 'Capaian seasonal, RKAP, tren bulanan, dan rincian produk'], ['timbang', 'Pertumbuhan YoY', 'KUR per bank dan NON KUR per produk, ' + rent + ' ' + th + ' vs ' + lalu], ['gedung', 'Peringkat Regional Office', d.ro.length + ' RO menurut KUR, NON KUR, dan Gabungan'], ['piala', 'Peringkat Branch Office', '10 terbaik, 10 terendah, dan peringkat lengkap ' + d.bo.length + NB + 'BO']]
      : RO ? [['tren', 'Ringkasan Eksekutif', 'Capaian seasonal, RKAP, tren bulanan, dan rincian produk'], ['timbang', 'Pertumbuhan YoY', 'KUR per bank dan NON KUR per produk, ' + rent + ' ' + th + ' vs ' + lalu], ['gedung', 'Posisi antar-RO', 'Peringkat di antara ' + d.ro.length + ' RO menurut KUR, NON KUR, dan Gabungan'], ['piala', 'Peringkat BO Binaan', boRO.length + ' BO binaan menurut KUR, NON KUR, dan Gabungan']]
        : [['tren', 'Ringkasan Eksekutif', 'Capaian seasonal, RKAP, tren bulanan, dan rincian produk'], ['timbang', 'Pertumbuhan YoY', 'KUR per bank dan NON KUR per produk, ' + rent + ' ' + th + ' vs ' + lalu], ['piala', 'Peringkat Branch Office', 'Posisi nasional dan di ' + (d.roNama || 'Regional Office')]];
    const adaBO = d.bo.some((b) => b.kode === d.kode);
    if (RO && !boRO.length) bagian.pop();
    if (BO && !adaBO) bagian.pop();
    let sek = 'Pembuka';
    const isi = (kicker, judul, el, o) => { o = o || {}; out.push({ tipe: 'isi', bagian: sek, kicker, judul, uji: d.uji, catatan: o.catatan || '', el: el.concat(o.sumber === false ? [] : [teks(0.6, 6.62, 12.1, 0.28, o.sumber || sumber, muat(o.sumber || sumber, 'i', 10, 0, 12.1, 1, 8.5), { i: 1, c: C.abu, va: 'middle', nama: 'Sumber' })]) }); };
    const pembatas = (i) => { sek = bagian[i][1]; out.push({ tipe: 'bagian', bagian: sek, no: '0' + (i + 1), judul: sek, ket: bagian[i][2] + '.' }); };

    // ---- 1. sampul
    const kick = KP ? 'DIVISI SUBROGASI ' + th : (d.nama + ' · ' + th).toUpperCase(), jSampul = 'Laporan Kinerja Subrogasi s.d. ' + bl + NB + th, kota = KP ? 'Jakarta' : d.kota;
    out.push({ tipe: 'polos', bagian: sek, judulTersembunyi: jSampul, catatan: 'Laporan bulanan tingkat ' + (KP ? 'nasional' : d.nama) + ', dibuat dari SiBroMo pada ' + tglPanjang(d.dibuat) + ' oleh ' + d.oleh + '.', el: [
      gambar('sampul', 6.2, 0, 7.133, 7.5, 'Gedung Askrindo'), kotak(6.2, 0, 7.133, 7.5, { isi: C.navy, tembus: 70 }),
      gambar('danantara', 0.7, 0.6, 1.75, 0.46, 'Danantara Indonesia'), gambar('askrindo', 2.72, 0.55, 1.76, 0.47, 'Askrindo Insurance'), gambar('sibromo', 4.62, 0.57, 1.33, 0.42, 'SiBroMo')]
      .concat(chevron(0.7, 2.05, C.oranye, C.navy, C.abuMuda), [
        teks(0.7, 2.75, 5.2, 0.35, kick, muat(kick, 'j', 13, 1, 5.2, 1, 9), { f: 'j', b: 1, c: C.oranye, va: 'middle' }),
        teks(0.7, 3.15, 5.3, 1.75, jSampul, muat(jSampul, 'j', 32, 1, 5.3, 3, 24), { f: 'j', b: 1, c: C.navy, judul: 1 }),
        teks(0.7, 5.02, 5.1, 0.35, 'Pencapaian Kinerja Subrogasi KUR dan NON KUR', 16, { c: C.abu, va: 'middle' }),
        teks(0.7, 6.35, 5, 0.35, (kota ? kota.replace(/^(kota|kabupaten|kab\.?)\s+/i, '') + ', ' : '') + tglPanjang(d.dibuat), 14, { b: 1, c: C.navy, va: 'middle' }),
        kartu(9, 5.35, 3.7, 1.35, {}), teks(9.25, 5.5, 3.3, 0.3, 'Recoveries s.d. ' + P.label, 12, { c: C.abu, va: 'middle' }), teks(9.25, 5.82, 3.3, 0.5, rp(G.r), 26, { f: 'j', b: 1, c: C.navy, va: 'middle' }),
        teks(9.25, 6.32, 3.3, 0.28, G.ts ? pc(bagi(G.r, G.ts)) + ' dari target seasonal' : 'Target seasonal belum ada', 12, { b: 1, c: C.oranye, va: 'middle' })],
      d.uji ? [kotak(0.7, 5.6, 2.35, 0.36, { isi: C.oranye, r: 0.1 }), teks(0.7, 5.6, 2.35, 0.36, 'DATA UJI (CONTOH)', 12, { b: 1, c: C.putih, al: 'center', va: 'middle' })] : []) });

    // ---- 2. alur paparan
    const nB = bagian.length, lk = nB === 4 ? 2.85 : nB === 3 ? 3.9 : 5.92, jk = nB === 4 ? 3.12 : lk + 0.27, alur = [];
    bagian.forEach((b, i) => {
      const x = 0.6 + i * jk, akhir = i === nB - 1;
      alur.push(kartu(x, 1.85, lk, 4.4, akhir ? { isi: C.navy, garis: '' } : {}), ...bulatIkon(b[0], x + 0.35, 2.25, 0.95, akhir ? C.oranye : C.navy), teks(x + 1.55, 2.35, 1.2, 0.75, '0' + (i + 1), 40, { f: 'j', b: 1, c: akhir ? C.navyR : C.oranye, va: 'middle' }),
        teks(x + 0.35, 3.6, lk - 0.6, 1, b[1], muat(b[1], 'j', 18, 1, lk - 0.6, 2, 14), { f: 'j', b: 1, c: akhir ? C.putih : C.navy }), teks(x + 0.35, 4.75, lk - 0.65, 1.3, b[2], 14, { c: akhir ? C.muda : C.abu }));
    });
    isi('AGENDA', 'Alur Paparan', alur, { sumber: false });

    // ---- 3. ringkasan eksekutif
    pembatas(0);
    const pS = bagi(G.r, G.ts), pF = bagi(G.r, G.tf), y = yoy(G), pM = bagi(G.rm, G.tm), gS = G.r - G.ts, gF = G.tf - G.r, sisa = 12 - M;
    const blok = (y0, l, v, c) => [teks(10.6, y0, 1.95, 0.27, l, 12, { c: C.abu, va: 'middle' }), teks(10.6, y0 + 0.27, 1.95, 0.35, v, muat(v, 'i', 16, 1, 1.95, 1, 11), { b: 1, c, va: 'middle' })];
    const nilaiBesar = rp(G.r), nK = [['KUR', d.u3.KUR], ['NON KUR', d.u3.NON]];
    const donat = (x, p, w, l, ket) => [kartu(x, 1.7, 2.45, 2.95), { t: 'donat', x: x + 0.25, y: 1.78, w: 1.95, h: 1.95, p, isi: w, alt: l + ': ' + pc(p) }, teks(x + 0.25, 2.5, 1.95, 0.5, pc(p), 20, { f: 'j', b: 1, c: C.navy, al: 'center', va: 'middle' }),
      teks(x + 0.1, 3.78, 2.25, 0.3, l, 13, { f: 'j', b: 1, c: C.navy, al: 'center', va: 'middle' }), teks(x + 0.1, 4.1, 2.25, 0.35, ket, muat(ket, 'i', 12, 0, 2.25, 1, 9), { c: C.abu, al: 'center', va: 'middle' })];
    const kecil = (x, ik, v, c, l, ket) => [kartu(x, 4.9, 2.45, 1.65), ikon(ik, c, x + 0.22, 5.12, 0.38), teks(x + 0.75, 5.05, 1.6, 0.5, v, muat(v, 'j', 21, 1, 1.6, 1, 14), { f: 'j', b: 1, c, va: 'middle' }), teks(x + 0.22, 5.65, 2.15, 0.3, l, muat(l, 'i', 13, 1, 2.15, 1, 10), { b: 1, c: C.navy, va: 'middle' }), teks(x + 0.22, 5.95, 2.13, 0.45, ket, muat(ket, 'i', 12, 0, 2.13, 2, 9), { c: C.abu })];
    isi('KINERJA · RINGKASAN', 'Recoveries ' + rp(G.r) + ' s.d. ' + P.label, [
      kartu(0.6, 1.7, 4.3, 4.85, { isi: C.navy, garis: '' }), ikon('koin', C.oranye, 0.95, 2, 0.6), teks(0.95, 2.8, 3.7, 0.35, 'Realisasi Recoveries YTD', 15, { c: C.muda, va: 'middle' }),
      teks(0.95, 3.15, 3.8, 0.75, nilaiBesar, muat(nilaiBesar, 'j', 36, 1, 3.8, 1, 24), { f: 'j', b: 1, c: C.putih, va: 'middle' }), teks(0.95, 3.95, 3.7, 0.3, rentP + ' ' + th, 13, { c: C.muda, va: 'middle' }),
      teks(0.95, 4.65, 3.7, 0.8, nK.map((x) => [{ s: x[0] + '  ', c: C.muda }, { s: rp(x[1].r), b: 1, c: C.putih }]), 16, { c: C.putih, ps: 4 }),
      teks(0.95, 5.62, 3.7, 0.7, G.p ? lalu + ': KUR ' + rp(d.u3.KUR.p) + ' dan NON KUR ' + rp(d.u3.NON.p) + '.' : 'Data ' + lalu + ' belum ada.', 12, { i: 1, c: C.muda })]
      .concat(donat(5.15, pS, C.oranye, 'vs Target Seasonal', 'Target YTD ' + rp(G.ts)), donat(7.75, pF, C.biru, 'vs RKAP ' + th, 'RKAP ' + rp(G.tf)),
        kecil(5.15, y === null ? 'timbang' : y >= 0 ? 'naik' : 'turun', spc(y), wYoy(y), 'Pertumbuhan YoY', G.p ? 'vs ' + rent + ' ' + lalu + ' ' + rp(G.p) : 'Data ' + lalu + ' belum ada'),
        kecil(7.75, 'kalender', pc(pM), wPct(pM), 'Capaian bulan ' + bl, rp(G.rm) + ' vs target ' + rp(G.tm)),
        [kotak(10.35, 1.7, 2.35, 4.85, { isi: C.panel, r: 0.12 })], bulatIkon('bendera', 10.6, 1.95, 0.6, C.oranye), [teks(10.6, 2.75, 1.95, 0.35, 'Gap terhadap target', 13, { f: 'j', b: 1, c: C.navy, va: 'middle' })],
        blok(3.25, gS >= 0 ? 'Lebih dari seasonal' : 'Kurang dari seasonal', rp(Math.abs(gS)), gS >= 0 ? C.hijau : C.merah), blok(4.05, gF > 0 ? 'Sisa RKAP ' + th : 'Di atas RKAP ' + th, rp(Math.abs(gF)), gF > 0 ? C.navy : C.hijau),
        sisa && gF > 0 ? blok(4.85, sisa === 1 ? 'Perlu di Desember' : 'Perlu per bulan', rp(gF / sisa), C.navy).concat([teks(10.6, 5.55, 1.95, 0.8, 'Rata-rata per bulan s.d. ' + BLN[M - 1] + ' ' + rp(G.r / M) + '.', 11, { c: C.abu })]) : []),
    { catatan: 'Realisasi YTD = jumlah recoveries ' + rentP + ' ' + th + ' menurut laporan keuangan Divisi Akuntansi. Target seasonal = jumlah target bulanan pada periode yang sama. RKAP = target setahun penuh.' });

    // ---- 4. capaian per kategori + sorotan
    const kolK = [{ w: 1.7 }, { w: 1.25, al: 'right' }, { w: 1.25, al: 'right' }, { w: 0.95, al: 'right' }, { w: 1.25, al: 'right' }, { w: 0.95, al: 'right' }, { w: 1.2, al: 'right' }, { w: 1.2, al: 'right' }, { w: 0.95, al: 'right' }, { w: 1.4, al: 'right' }], dK = desimal([G.tf, G.r]);
    const barK = KAT.map((k) => { const u = d.u3[k], a = bagi(u.r, u.ts), b = bagi(u.r, u.tf), c = bagi(u.rm, u.tm), e = yoy(u); return { sorot: k === 'GAB', sel: [S2(NK[k], WK[k], 1), S2(mil(u.r, dK), C.tinta, 1), mil(u.ts, dK), S2(pc(a), wPct(a), 1), mil(u.tf, dK), S2(pc(b), C.tinta, 1), mil(u.rm, dK), mil(u.tm, dK), S2(pc(c), wPct(c), 1), S2(spc(e), wYoy(e), 1)] }; });
    const sor = sorotan(), elS = [];
    sor.forEach((s, i) => { const x = 0.6 + (i % 3) * 4.1, yy = 4 + Math.floor(i / 3) * 1.32, uj = muat(s.j, 'i', 14, 1, 2.9, 1, 11); elS.push(kartu(x, yy, 3.9, 1.18), ...bulatIkon(s.ik, x + 0.17, yy + 0.2, 0.52, s.c || C.navy), teks(x + 0.83, yy + 0.13, 2.95, 0.3, s.j, uj, { b: 1, c: C.navy, va: 'middle' }), teks(x + 0.83, yy + 0.44, 2.95, 0.68, s.t, muat(s.t, 'i', 12, 0, 2.95, 3, 9.5), { c: C.abu })); });
    isi('KINERJA · CAPAIAN PER KATEGORI', 'KUR ' + pc(bagi(d.u3.KUR.r, d.u3.KUR.ts)) + ' dan NON KUR ' + pc(bagi(d.u3.NON.r, d.u3.NON.ts)) + ' dari target seasonal',
      [{ t: 'tabel', x: 0.6, y: 1.65, kol: kolK, kepala: ['Kategori', 'Realisasi YTD', 'Target seasonal', '% Seasonal', 'RKAP ' + th, '% RKAP', 'Real. ' + BLN[M - 1], 'Target ' + BLN[M - 1], '% ' + BLN[M - 1], 'YoY vs ' + lalu], baris: barK, hk: 0.42, hb: 0.48, uk: 14, ukk: 12 }].concat(elS),
      { catatan: 'Tabel dalam ' + ST + ' rupiah. Warna persen: hijau 100% ke atas, kuning 80–99,9%, merah di bawah 80%. Sorotan disusun otomatis dari angka laporan.' });

    // ---- 5. tren bulanan
    const grafikTren = (k, x, yy, w, h, besar) => { const t = d.tren[k]; return [kartu(x, yy, w, h), teks(x + 0.2, yy + 0.1, w - 0.4, 0.3, NK[k] + ': realisasi per bulan (' + ST + ' Rp)', besar ? 13 : 12, { b: 1, c: C.navy, va: 'middle' }),
      { t: 'kolom', x: x + 0.1, y: yy + 0.42, w: w - 0.2, h: h - 0.5, label: BLN, seri: [{ nama: 'Realisasi ' + th, c: WK[k], data: BLN.map((_, i) => (i < M ? t.R[i] : null)) }], garis: [{ nama: 'Target', c: C.merah, data: t.T, putus: 1 }].concat(besar ? [{ nama: 'Realisasi ' + lalu, c: C.lalu, data: t.P }] : []), nilai: besar, uk: besar ? 10 : 9, alt: 'Tren bulanan ' + NK[k] }]; };
    const lwt = d.tren.GAB.R.filter((v, i) => d.tren.GAB.T[i] && v >= d.tren.GAB.T[i]).length;
    isi('KINERJA · TREN BULANAN', 'Realisasi ' + bl + ' ' + rp(G.rm) + ', ' + pc(pM) + ' dari target bulan itu', grafikTren('GAB', 0.6, 1.65, 7.3, 4.9, 1).concat(grafikTren('KUR', 8.1, 1.65, 4.6, 2.36), grafikTren('NON', 8.1, 4.19, 4.6, 2.36)),
      { catatan: 'Target bulanan tercapai pada ' + lwt + ' dari ' + M + ' bulan. Garis putus-putus = target bulanan menurut RKAP; garis abu-abu = realisasi ' + lalu + '.' });

    // ---- 6. rincian produk
    const tabProduk = (list, tot, k, x) => { const all = list.concat([Object.assign({ nama: 'Total ' + NK[k], tot: 1 }, tot)]), de = desimal(all.map((a) => a.tf || a.r)), tanpaT = k === 'KUR' && !d.bankTarget;
      return [kotak(x, 1.65, 5.92, 0.4, { isi: WK[k], r: 0.08 }), teks(x + 0.18, 1.65, 5.5, 0.4, k === 'KUR' ? 'KUR per bank' : 'NON KUR per produk', 13, { f: 'j', b: 1, c: C.putih, va: 'middle' }),
        { t: 'tabel', x, y: 2.12, kol: [{ w: 1.62 }, { w: 0.86, al: 'right' }, { w: 0.92, al: 'right' }, { w: 0.92, al: 'right' }, { w: 0.8, al: 'right' }, { w: 0.8, al: 'right' }], kepala: [k === 'KUR' ? 'Bank' : 'Produk', 'Real. ' + BLN[M - 1], 'Real. YTD', 'Seasonal', '% Seas.', '% RKAP'], hk: 0.38, hb: Math.min(0.46, 3.95 / all.length), uk: 13, ukk: 11,
          baris: all.map((a) => { const s = tanpaT && !a.tot ? null : bagi(a.r, a.ts), f = tanpaT && !a.tot ? null : bagi(a.r, a.tf); return { sorot: a.tot, sel: [S2(a.nama, C.tinta, a.tot), S2(mil(a.rm, de), '', a.tot), S2(mil(a.r, de), '', 1), S2(tanpaT && !a.tot ? '–' : mil(a.ts, de), '', a.tot), S2(pc(s), wPct(s), 1), S2(pc(f), '', a.tot)] }; }) }]; };
    const maks = (l) => l.slice().sort((a, b) => b.r - a.r)[0] || { nama: '–' }, mb = maks(d.bank.filter((b) => b.kode !== 'KUR_LAIN')), mn = maks(d.non);
    isi('KINERJA · RINCIAN PRODUK', 'Penyumbang terbesar: ' + mb.nama + ' (KUR) dan ' + mn.nama + ' (NON KUR)', tabProduk(d.bank, d.u3.KUR, 'KUR', 0.6).concat(tabProduk(d.non, d.u3.NON, 'NON', 6.78)), { catatan: 'Angka dalam ' + ST + ' rupiah.' + (d.bankTarget ? '' : ' Target per bank belum diimpor, sehingga persentase per bank tampil "–".') });

    // ---- 7. YoY: ikhtisar, KUR per bank, NON KUR per produk
    pembatas(1);
    const kYoy = KAT.map((k, i) => { const u = d.u3[k], x = 0.6 + i * 4.1, v = yoy(u), t = spc(v); return [kartu(x, 1.65, 3.9, 1.5), teks(x + 0.25, 1.77, 1.9, 0.3, NK[k], 14, { f: 'j', b: 1, c: WK[k], va: 'middle' }), teks(x + 0.25, 2.1, 2.1, 0.42, rp(u.r), 20, { f: 'j', b: 1, c: C.navy, va: 'middle' }), teks(x + 0.25, 2.58, 2.1, 0.4, lalu + ': ' + (u.p ? rp(u.p) : 'belum ada'), 12, { c: C.abu, va: 'middle' }),
      ikon(v === null ? 'timbang' : v >= 0 ? 'naik' : 'turun', wYoy(v), x + 2.36, 1.98, 0.3), teks(x + 2.76, 1.9, 1.06, 0.45, t, muat(t, 'j', 18, 1, 1.04, 1, 12), { f: 'j', b: 1, c: wYoy(v), va: 'middle' }), teks(x + 2.36, 2.58, 1.45, 0.4, u.p ? (u.r > u.p ? '+' : '') + rp(u.r - u.p) : '', 12, { c: C.abu, va: 'middle' })]; }).flat();
    const gYoy = (k, x) => [kartu(x, 3.35, 5.95, 3.2), teks(x + 0.2, 3.44, 5.5, 0.3, NK[k] + ' per bulan (' + ST + ' Rp)', 13, { b: 1, c: C.navy, va: 'middle' }), { t: 'kolom', x: x + 0.1, y: 3.74, w: 5.75, h: 2.75, label: BLN.slice(0, M), seri: [{ nama: String(lalu), c: C.lalu, data: d.tren[k].P.slice(0, M) }, { nama: String(th), c: WK[k], data: d.tren[k].R.slice(0, M) }], nilai: 0, uk: 10, alt: NK[k] + ' per bulan ' + lalu + ' dan ' + th }];
    isi('YOY · KUR & NON KUR', y === null ? 'Data ' + lalu + ' belum ada untuk perbandingan YoY' : 'Recoveries ' + naik(y) + ' ' + pc(Math.abs(y)) + ' dibanding ' + rent + ' ' + lalu, kYoy.concat(gYoy('KUR', 0.6), gYoy('NON', 6.75)), { sumber: sumberYoy, catatan: 'YoY membandingkan ' + rentP + ' ' + th + ' dengan periode yang sama tahun ' + lalu + '.' });
    const slideYoy = (list, k) => {
      const tot = d.u3[k], v = yoy(tot), all = list.concat([Object.assign({ nama: 'Total ' + NK[k], tot: 1 }, tot)]), de = desimal(all.map((a) => a.r)), dl = list.slice().sort((a, b) => (a.r - a.p) - (b.r - b.p)), g = (v !== null && v < 0 ? dl[0] : dl[dl.length - 1]) || tot;
      const jd = v === null ? NK[k] + ': data ' + lalu + ' belum ada' : NK[k] + ' ' + naik(v) + ' ' + pc(Math.abs(v)) + '; ' + (v < 0 ? 'penurunan' : 'kenaikan') + ' terbesar di ' + g.nama;
      isi('YOY · ' + (k === 'KUR' ? 'KUR PER BANK' : 'NON KUR PER PRODUK'), jd, [kartu(0.6, 1.65, 6.35, 4.9), teks(0.8, 1.77, 5.9, 0.3, 'Realisasi ' + rent + ' (' + ST + ' Rp)', 13, { b: 1, c: C.navy, va: 'middle' }),
        { t: 'kolom', x: 0.7, y: 2.1, w: 6.15, h: 4.35, label: list.map((a) => a.nama), seri: [{ nama: String(lalu), c: C.lalu, data: list.map((a) => a.p) }, { nama: String(th), c: WK[k], data: list.map((a) => a.r) }], nilai: 1, uk: list.length > 7 ? 9 : 10, alt: 'Realisasi ' + NK[k] + ' ' + lalu + ' dan ' + th },
        { t: 'tabel', x: 7.15, y: 1.65, kol: [{ w: 1.55 }, { w: 1, al: 'right' }, { w: 1, al: 'right' }, { w: 1, al: 'right' }, { w: 1, al: 'right' }], kepala: [k === 'KUR' ? 'Bank' : 'Produk', String(lalu), String(th), 'Selisih', 'YoY'], hk: 0.42, hb: Math.min(0.5, 4.45 / all.length), uk: 13, ukk: 12,
          baris: all.map((a) => { const e = yoy(a); return { sorot: a.tot, sel: [S2(a.nama, C.tinta, a.tot), S2(a.p ? mil(a.p, de) : '–', '', a.tot), S2(mil(a.r, de), '', 1), S2(a.p ? smil(a.r - a.p, de) : '–', a.p ? wYoy(a.r - a.p) : C.abu, a.tot), S2(spc(e), wYoy(e), 1)] }; }) }], { sumber: sumberYoy, catatan: 'Angka tabel dan grafik dalam ' + ST + ' rupiah.' });
    };
    slideYoy(d.bank, 'KUR'); slideYoy(d.non, 'NON');

    // ---- 8. peringkat
    /** Tabel peringkat + grafik realisasi vs target. nas = peta kode → peringkat nasional (kolom tambahan). */
    const slidePeringkat = (list, k, kicker, judul, sebut, o) => {
      o = o || {}; const l = urut(list, k), tot = o.total, de = desimal(l.map((b) => b.u[k].ts || b.u[k].r)), per = 14, hal = Math.ceil(l.length / per) || 1;
      for (let h = 0; h < hal; h++) {
        const bag = l.slice(h * per, (h + 1) * per), akhir = h === hal - 1, n = bag.length + (akhir && tot ? 1 : 0), hb = Math.min(0.5, 4.45 / Math.max(n, 6)), uk = hb >= 0.38 ? 13 : 11.5;
        const kol = [{ w: 0.45, al: 'center' }, { w: o.nas ? 1.75 : 2.05 }].concat(o.nas ? [{ w: 0.6, al: 'center' }] : [], [{ w: 0.95, al: 'right' }, { w: 0.95, al: 'right' }, { w: 0.95, al: 'right' }, { w: 0.85, al: 'right' }, { w: 0.95, al: 'right' }]), lw = kol.reduce((s, c) => s + c.w, 0), gx = 0.6 + lw + 0.2;
        const br = (b, no, tt) => { const u = b.u[k], s = bagi(u.r, u.ts), e = yoy(u), ku = tt || b.kode === d.kode; return { sorot: tt ? 1 : b.kode === d.kode ? 2 : 0, sel: [S2(no, tt ? '' : no <= 3 ? C.oranye : C.abu, 1), S2(b.nama, C.tinta, ku)].concat(o.nas ? [S2(tt ? '' : o.nas[b.kode] || '–', C.abu)] : [], [S2(mil(u.r, de), '', 1), S2(mil(u.ts, de), '', tt), S2(pc(s), wPct(s), 1), S2(pc(bagi(u.r, u.tf)), '', tt), S2(spc(e), wYoy(e), tt)]) }; };
        isi(kicker + ' · ' + NK[k].toUpperCase(), judul + (hal > 1 ? ' (' + (h + 1) + '/' + hal + ')' : ''), [{ t: 'tabel', x: 0.6, y: 1.65, kol, kepala: ['#', sebut].concat(o.nas ? ['Nas.'] : [], ['Real. YTD', 'Seasonal', '% Seas.', '% RKAP', 'YoY']), hk: 0.42, hb, uk, ukk: 11.5, baris: bag.map((b, i) => br(b, h * per + i + 1)).concat(akhir && tot ? [br(tot, '', 1)] : []) },
          kartu(gx, 1.65, 12.7 - gx, 4.9), teks(gx + 0.2, 1.75, 12.7 - gx - 0.4, 0.3, 'Realisasi vs target seasonal (' + ST + ' Rp)', 12, { b: 1, c: C.navy, va: 'middle' }),
          { t: 'batang', x: gx + 0.08, y: 2.05, w: 12.7 - gx - 0.16, h: 4.42, label: bag.map((b) => b.nama), seri: [{ nama: 'Realisasi', c: WK[k], data: bag.map((b) => b.u[k].r) }, { nama: 'Target seasonal', c: C.abuMuda, data: bag.map((b) => b.u[k].ts) }], uk: bag.length > 10 ? 9 : 10, alt: 'Realisasi dan target seasonal ' + NK[k] + ' per ' + sebut }],
        { catatan: 'Urutan menurut % capaian target seasonal ' + NK[k] + '. Angka dalam ' + ST + ' rupiah.' + (o.nas ? ' Kolom Nas. = peringkat di antara ' + d.bo.length + ' BO nasional.' : '') });
      }
    };
    const nasional = KP || d.nas ? { nama: 'Nasional', u: d.nas || d.u3 } : null, petaNas = (k) => { const o = {}; urut(d.bo, k).forEach((b, i) => { o[b.kode] = i + 1; }); return o; };
    if (!BO) {
      pembatas(2);
      KAT.forEach((k) => { const l = urut(d.ro, k), a = l[0], n = pos(d.ro, k, d.kode); slidePeringkat(d.ro, k, 'PERINGKAT RO', KP ? NK[k] + ': ' + a.nama + ' teratas, ' + pc(bagi(a.u[k].r, a.u[k].ts)) + ' target seasonal' : NK[k] + ': ' + d.nama + ' peringkat ' + n + ' dari ' + l.length + ' RO', 'Regional Office', { total: nasional }); });
    }
    if (KP) {
      pembatas(3);
      KAT.forEach((k) => {
        const l = urut(d.bo.filter((b) => b.u[k].ts), k), nT = Math.min(10, Math.ceil(l.length / 2)), nB2 = Math.min(10, Math.floor(l.length / 2)), de = 2;
        const tab = (arr, x, jdl, c, ik, no) => [kotak(x, 1.65, 5.95, 0.42, { isi: c, r: 0.08 }), ikon(ik, C.putih, x + 0.16, 1.75, 0.22), teks(x + 0.5, 1.65, 5.2, 0.42, jdl, 13, { f: 'j', b: 1, c: C.putih, va: 'middle' }),
          { t: 'tabel', x, y: 2.14, kol: [{ w: 0.5, al: 'center' }, { w: 1.72 }, { w: 1.33 }, { w: 0.8, al: 'right' }, { w: 0.8, al: 'right' }, { w: 0.8, al: 'right' }], kepala: ['#', 'Branch Office', 'RO', 'Real. YTD', '% Seas.', 'YoY'], hk: 0.38, hb: 0.4, uk: 12.5, ukk: 11, baris: arr.map((b, i) => { const u = b.u[k], s = bagi(u.r, u.ts), e = yoy(u); return { sel: [S2(no(i), C.abu, 1), S2(b.nama, C.tinta, 1), S2(b.roNama, C.abu), mil(u.r, de), S2(pc(s), wPct(s), 1), S2(spc(e), wYoy(e))] }; }) }];
        isi('PERINGKAT BO · ' + NK[k].toUpperCase(), l.length ? NK[k] + ': ' + capai(l, k) + ' dari ' + l.length + ' BO mencapai target seasonal' : NK[k] + ': target per BO belum ada', tab(l.slice(0, nT), 0.6, nT + ' BO terbaik', C.hijau, 'piala', (i) => i + 1).concat(tab(l.slice(l.length - nB2).reverse(), 6.75, nB2 + ' BO terendah', C.merah, 'turun', (i) => l.length - i)),
          { catatan: 'Urutan menurut % capaian target seasonal ' + NK[k] + '. BO terendah ditampilkan mulai dari peringkat paling bawah. Realisasi dalam ' + ST + ' rupiah.' });
      });
      const per = 21;
      KAT.forEach((k) => { const l = urut(d.bo, k), hal = Math.ceil(l.length / per);
        for (let h = 0; h < hal; h++) isi('PERINGKAT LENGKAP BO · ' + NK[k].toUpperCase(), 'Peringkat lengkap ' + NK[k] + ': ' + l.length + ' Branch Office' + (hal > 1 ? ' (' + (h + 1) + '/' + hal + ')' : ''), [{ t: 'tabel', x: 0.6, y: 1.5, rapat: 1,
          kol: [{ w: 0.5, al: 'center' }, { w: 2.35 }, { w: 1.95 }, { w: 1.05, al: 'right' }, { w: 1.15, al: 'right' }, { w: 1, al: 'right' }, { w: 1.05, al: 'right' }, { w: 0.95, al: 'right' }, { w: 1.1, al: 'right' }, { w: 1, al: 'right' }], kepala: ['#', 'Branch Office', 'Regional Office', 'Real. YTD', 'Seasonal', '% Seas.', 'RKAP ' + th, '% RKAP', 'YTD ' + lalu, 'YoY'], hk: 0.3, hb: 0.226, uk: 10.5, ukk: 10.5,
          baris: l.slice(h * per, (h + 1) * per).map((b, i) => { const u = b.u[k], s = bagi(u.r, u.ts), e = yoy(u); return { sel: [S2(h * per + i + 1, C.abu, 1), S2(b.nama, C.tinta, 1), S2(b.roNama, C.abu), S2(mil(u.r, 2), '', 1), mil(u.ts, 2), S2(pc(s), wPct(s), 1), mil(u.tf, 2), pc(bagi(u.r, u.tf)), u.p ? mil(u.p, 2) : '–', S2(spc(e), wYoy(e))] }; }) }],
        { catatan: 'Lampiran. Urutan menurut % capaian target seasonal ' + NK[k] + '. Angka dalam ' + ST + ' rupiah.' }); });
    }
    if (RO && boRO.length) { pembatas(3); KAT.forEach((k) => { const a = urut(boRO, k)[0]; slidePeringkat(boRO, k, 'PERINGKAT BO BINAAN', boRO.length === 1 ? NK[k] + ': ' + a.nama + ' ' + pc(bagi(a.u[k].r, a.u[k].ts)) + ' target seasonal' : NK[k] + ': ' + capai(boRO, k) + ' dari ' + boRO.length + ' BO mencapai target seasonal', 'Branch Office', { nas: petaNas(k), total: { nama: d.nama, u: d.u3 } }); }); }
    if (BO && adaBO) {
      pembatas(2);
      const induk = d.ro.find((r) => r.kode === d.ro_induk), posG = pos(d.bo, 'GAB', d.kode), kp = KAT.map((k, i) => { const x = 0.6 + i * 4.1, u = d.u3[k], a = pos(d.bo, k, d.kode), b = pos(boRO, k, d.kode), s = bagi(u.r, u.ts), e = yoy(u);
        return [kartu(x, 1.7, 3.9, 4.85), kotak(x, 1.7, 3.9, 0.55, { isi: WK[k], r: 0.12 }), teks(x + 0.28, 1.7, 3.3, 0.55, NK[k], 15, { f: 'j', b: 1, c: C.putih, va: 'middle' }), teks(x + 0.28, 2.45, 1.75, 0.9, String(a), 54, { f: 'j', b: 1, c: C.navy, va: 'middle' }), teks(x + 1.75, 2.62, 2, 0.6, ['dari ' + d.bo.length + ' BO', 'nasional'], 13, { c: C.abu, va: 'middle' }),
          teks(x + 0.28, 3.55, 3.4, 0.35, [[{ s: 'Peringkat ' + b, b: 1, c: C.navy }, { s: ' dari ' + boRO.length + ' BO di ' + d.roNama }]], muat('Peringkat ' + b + ' dari ' + boRO.length + ' BO di ' + d.roNama, 'i', 13, 1, 3.4, 1, 10), { c: C.abu, va: 'middle' }),
          ...[['Realisasi YTD', rp(u.r), C.navy], ['Capaian seasonal', pc(s), wPct(s)], ['Capaian RKAP ' + th, pc(bagi(u.r, u.tf)), C.navy], ['YoY vs ' + lalu, spc(e), wYoy(e)]].map((z, j) => [teks(x + 0.28, 4.1 + j * 0.55, 1.9, 0.45, z[0], 13, { c: C.abu, va: 'middle' }), teks(x + 2.05, 4.1 + j * 0.55, 1.6, 0.45, z[1], 15, { b: 1, c: z[2], al: 'right', va: 'middle' })]).flat()]; }).flat();
      isi('PERINGKAT BO · POSISI', d.nama + ' peringkat ' + posG + ' dari ' + d.bo.length + ' BO nasional (Gabungan)', kp, { catatan: 'Urutan menurut % capaian target seasonal.' });
      if (boRO.length > 1) KAT.forEach((k) => slidePeringkat(boRO, k, 'PERINGKAT BO DI ' + roNama.toUpperCase(), NK[k] + ': peringkat ' + pos(boRO, k, d.kode) + ' dari ' + boRO.length + ' BO di ' + d.roNama, 'Branch Office', { nas: petaNas(k), total: induk ? { nama: induk.nama, u: induk.u } : null }));
    }

    // ---- 9. penutup
    sek = 'Penutup'; const pn = (KP ? 'Divisi Subrogasi' : namaUnit) + ' · PT Asuransi Kredit Indonesia';
    out.push({ tipe: 'navy', bagian: sek, el: chevron(0.8, 1.3, C.oranye, C.putih, C.navyR).concat([teks(0.8, 2.1, 6, 1, 'Terima Kasih', 60, { f: 'j', b: 1, c: C.putih, va: 'middle', judul: 1 }), teks(0.8, 3.2, 5.8, 0.65, 'Subrogasi! Siap juara!', 32, { i: 1, c: C.oranye, va: 'middle' }), teks(0.8, 4.3, 5.3, 0.4, pn, muat(pn, 'i', 15, 0, 5.3, 1, 10), { c: C.muda, va: 'middle' }),
      kotak(0.8, 5.75, 4.7, 0.85, { r: 0.1 }), gambar('danantara', 1.05, 5.95, 1.7, 0.448, 'Danantara Indonesia'), gambar('askrindo', 3.2, 5.93, 1.87, 0.5, 'Askrindo Insurance'), gambar('sibromo3d', 6.5, 0.75, 6.2, 5.915, 'Logo SiBroMo')]) });
    out.sat = SAT; return out;

    /** Enam poin utama yang disusun dari angka laporan (tanpa AI). */
    function sorotan() {
      const l = [], K = d.u3.KUR, N = d.u3.NON, ku = (u) => (u.r >= u.ts ? 'lebih ' : 'kurang ') + rp(Math.abs(u.r - u.ts)), semua = d.bank.concat(d.non), geser = semua.filter((a) => a.p || a.r).sort((a, b) => (a.r - a.p) - (b.r - b.p)), sebelum = M > 1 ? d.tren.GAB.R[M - 2] : null, mom = sebelum ? (G.rm - sebelum) / Math.abs(sebelum) : null;
      l.push({ ik: 'bendera', c: gS >= 0 ? C.hijau : C.merah, j: (gS >= 0 ? 'Lebih ' : 'Kurang ') + rp(Math.abs(gS)) + ' dari seasonal', t: G.ts ? 'KUR ' + ku(K) + '; NON KUR ' + ku(N) + ' terhadap target ' + rent + '.' : 'Target seasonal belum diimpor.' });
      const t0 = geser[0], t1 = geser[geser.length - 1]; l.push(y === null ? { ik: 'timbang', j: 'YoY belum bisa dihitung', t: 'Data realisasi ' + lalu + ' belum ada.' } : { ik: y >= 0 ? 'naik' : 'turun', c: y >= 0 ? C.hijau : C.merah, j: (y >= 0 ? 'Naik ' : 'Turun ') + pc(Math.abs(y)) + ' dari ' + rent + ' ' + lalu, t: (t1.r > t1.p ? 'Kenaikan terbesar ' + t1.nama + ' (+' + rp(t1.r - t1.p) + ')' : 'Tidak ada produk yang naik') + '; ' + (t0.r < t0.p ? 'penurunan terbesar ' + t0.nama + ' (−' + rp(t0.p - t0.r) + ').' : 'tidak ada produk yang turun.') });
      l.push({ ik: 'kalender', c: pM === null ? C.navy : wPct(pM), j: bl + ': ' + pc(pM) + ' dari target bulan', t: rp(G.rm) + ' dari target ' + rp(G.tm) + (mom === null ? '.' : ', ' + naik(mom) + ' ' + pc(Math.abs(mom)) + ' dari ' + BULAN[M - 2] + '.') });
      l.push(!G.tf ? { ik: 'target', j: 'RKAP belum diimpor', t: 'Impor target setahun di Pengaturan, tab Impor Data.' } : gF <= 0 ? { ik: 'target', c: C.hijau, j: 'RKAP ' + th + ' terlampaui', t: 'Realisasi ' + rp(G.r) + ' dari RKAP ' + rp(G.tf) + '.' } : sisa ? { ik: 'target', j: 'Perlu ' + rp(gF / sisa) + (sisa === 1 ? ' di Desember' : ' per bulan'), t: 'untuk mencapai RKAP dalam ' + sisa + ' bulan tersisa. Rata-rata sejauh ini ' + rp(G.r / M) + ' per bulan.' } : { ik: 'target', c: wPct(pF), j: 'RKAP ' + th + ' tercapai ' + pc(pF), t: 'Kurang ' + rp(gF) + ' dari RKAP ' + rp(G.tf) + '.' });
      if (KP) {
        const r = urut(d.ro, 'GAB'), b = urut(d.bo, 'GAB'), rb2 = r[r.length - 1], p = (x) => pc(bagi(x.u.GAB.r, x.u.GAB.ts)), rendah = d.bo.filter((x) => x.u.GAB.ts && x.u.GAB.r < 0.8 * x.u.GAB.ts).length;
        if (r.length) l.push({ ik: 'gedung', j: capai(d.ro, 'GAB') + ' dari ' + r.length + ' RO mencapai seasonal', t: 'Teratas ' + r[0].nama + ' (' + p(r[0]) + '), terendah ' + rb2.nama + ' (' + p(rb2) + ').' });
        if (b.length) l.push({ ik: 'piala', j: capai(d.bo, 'GAB') + ' dari ' + b.length + ' BO mencapai seasonal', t: 'Teratas ' + b[0].nama + ' (' + p(b[0]) + '). ' + rendah + ' BO masih di bawah 80%.' });
      } else if (RO) {
        l.push({ ik: 'gedung', j: 'Peringkat ' + pos(d.ro, 'GAB', d.kode) + ' dari ' + d.ro.length + ' RO', t: 'KUR peringkat ' + pos(d.ro, 'KUR', d.kode) + ', NON KUR peringkat ' + pos(d.ro, 'NON', d.kode) + ' menurut capaian seasonal.' });
        if (boRO.length) { const b = urut(boRO, 'GAB'), z = b[b.length - 1]; l.push({ ik: 'piala', j: capai(boRO, 'GAB') + ' dari ' + boRO.length + ' BO mencapai seasonal', t: 'Teratas ' + b[0].nama + ' (' + pc(bagi(b[0].u.GAB.r, b[0].u.GAB.ts)) + ')' + (b.length > 1 ? ', terendah ' + z.nama + ' (' + pc(bagi(z.u.GAB.r, z.u.GAB.ts)) + ').' : '.') }); }
      } else if (adaBO) {
        l.push({ ik: 'piala', j: 'Peringkat ' + pos(d.bo, 'GAB', d.kode) + ' dari ' + d.bo.length + ' BO nasional', t: 'KUR peringkat ' + pos(d.bo, 'KUR', d.kode) + ', NON KUR peringkat ' + pos(d.bo, 'NON', d.kode) + ' menurut capaian seasonal.' });
        if (boRO.length > 1) { const b = urut(boRO, 'GAB')[0]; l.push({ ik: 'gedung', j: 'Peringkat ' + pos(boRO, 'GAB', d.kode) + ' dari ' + boRO.length + ' BO di RO', t: 'Teratas di ' + d.roNama + ': ' + b.nama + ' (' + pc(bagi(b.u.GAB.r, b.u.GAB.ts)) + ').' }); }
      }
      return l;
    }
  }

  // ======================================================================= gambar & ikon
  const BERKAS = { sampul: 'assets/laporan/sampul.jpg', gedung: 'assets/laporan/gedung.jpg', danantara: 'assets/laporan/danantara.png', sibromo3d: 'assets/laporan/sibromo3d.png', askrindo: 'assets/Logo_Askrindo_1_Logo_Utama_Horizontal.png', sibromo: 'assets/Logo_SiBroMo_2024.png' };
  const _gb = {};
  const ambilGambar = (k) => _gb[k] || (_gb[k] = (k.indexOf('ikon:') === 0 ? Promise.resolve(lukisIkon(k)) : fetch(BERKAS[k]).then((r) => { if (!r.ok) throw new Error(BERKAS[k]); return r.blob(); }).then((b) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); })))
    .catch(() => { delete _gb[k]; throw new Error('Gambar templat laporan tidak ditemukan (' + BERKAS[k] + '). Pastikan folder assets/laporan sudah terunggah.'); }));
  function lukisIkon(k) {
    const p = k.split(':'), I = IKON[p[1]], v = I[0].split(' ').map(Number), n = 192, c = D.createElement('canvas'), g = c.getContext('2d'), z = n / Math.max(v[0], v[1]);
    c.width = c.height = n; g.translate((n - v[0] * z) / 2, (n - v[1] * z) / 2); g.scale(z, z); g.fillStyle = '#' + p[2]; g.fill(new Path2D(I[1])); return c.toDataURL('image/png');
  }
  async function siapkanGambar(slides) {
    const perlu = { gedung: 1, danantara: 1, askrindo: 1 }, G = {}; slides.forEach((s) => s.el && s.el.forEach((e) => { if (e.t === 'gambar') perlu[e.k] = 1; }));
    await Promise.all(Object.keys(perlu).map(async (k) => { G[k] = await ambilGambar(k); })); return G;
  }
  const KAKI = 'This information is strictly confidential and prepared by PT Asuransi Kredit Indonesia.';

  // ======================================================================= PowerPoint (pptxgenjs; grafik & tabel asli)
  const TEMA = '<a:clrScheme name="Askrindo Subrogasi">' + [['dk1', C.tinta], ['lt1', C.putih], ['dk2', C.navy], ['lt2', C.panel], ['accent1', C.biru], ['accent2', C.oranye], ['accent3', '1E8A5A'], ['accent4', C.lalu], ['accent5', '6C8EBF'], ['accent6', C.merah], ['hlink', C.biru], ['folHlink', '6C8EBF']].map((x) => '<a:' + x[0] + '><a:srgbClr val="' + x[1] + '"/></a:' + x[0] + '>').join('') + '</a:clrScheme>';
  const FT = { j: 'Arial', i: 'Calibri' };
  async function tulisPpt(d, slides) {
    SAT = slides.sat || MILIAR;
    const Pg = await A.Lib.pptx(), G = await siapkanGambar(slides), pp = new Pg(), CH = pp.charts;
    pp.layout = 'LAYOUT_WIDE'; pp.theme = { headFontFace: 'Arial', bodyFontFace: 'Calibri' };
    pp.title = 'Laporan Kinerja Subrogasi ' + d.nama + ' s.d. ' + d.periode.label; pp.author = 'SiBroMo 3.0'; pp.company = 'PT Asuransi Kredit Indonesia'; pp.subject = 'Laporan Kinerja Subrogasi Bulanan';
    // pptxgenjs hanya mengenal bentuk kotak/teks/gambar/garis di layout: chevron dilukis lewat ikon agar tetap satu kali di layout
    const chvGb = (warna) => { const c = D.createElement('canvas'), z = 200, g = c.getContext('2d'); c.width = 0.96 * z; c.height = 0.5 * z; warna.forEach((w, i) => { const x = i * 0.27 * z, l = 0.42 * z, h = 0.5 * z, m = 0.21 * z; g.fillStyle = '#' + w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + l - m, 0); g.lineTo(x + l, h / 2); g.lineTo(x + l - m, h); g.lineTo(x, h); g.lineTo(x + m, h / 2); g.closePath(); g.fill(); }); return c.toDataURL('image/png'); };
    const tempat = (nama, tipe, x, y, w, h, o) => ({ placeholder: { options: Object.assign({ name: nama, type: tipe, x, y, w, h, margin: 0, valign: 'middle', align: 'left' }, o), text: '' } });
    pp.defineSlideMaster({ title: 'ISI', background: { color: C.putih }, objects: [
      { text: { text: KAKI, options: { x: 0.6, y: 7.02, w: 6.5, h: 0.25, margin: 0, fontFace: 'Calibri', fontSize: 9, color: C.kaki, valign: 'middle' } } }, { image: { x: 10.36, y: 6.96, w: 1, h: 0.263, data: G.danantara } }, { image: { x: 11.5, y: 6.94, w: 1.09, h: 0.291, data: G.askrindo } }, { image: { x: 11.95, y: 0.42, w: 0.96, h: 0.5, data: chvGb([C.oranye, C.navy, C.abuMuda]) } },
      tempat('kicker', 'body', 0.6, 0.36, 9.5, 0.3, { fontFace: 'Arial', fontSize: 11, bold: true, color: C.oranye }), tempat('judul', 'title', 0.6, 0.64, 10.9, 0.75, { fontFace: 'Arial', fontSize: 26, bold: true, color: C.navy })],
      slideNumber: { x: 12.62, y: 7.0, w: 0.4, h: 0.25, fontFace: 'Calibri', fontSize: 10, color: C.abu, align: 'right' } });
    pp.defineSlideMaster({ title: 'BAGIAN', background: { color: C.navy }, objects: [{ image: { x: 7.75, y: 0, w: 5.583, h: 7.5, data: G.gedung } }, { rect: { x: 7.75, y: 0, w: 5.583, h: 7.5, fill: { color: C.navy, transparency: 55 } } }, { image: { x: 0.8, y: 1.2, w: 0.96, h: 0.5, data: chvGb([C.oranye, C.putih, C.navyR]) } },
      tempat('nomor', 'body', 0.8, 1.9, 3, 1.2, { fontFace: 'Arial', fontSize: 72, bold: true, color: C.oranye }), tempat('judul', 'title', 0.8, 3.2, 6.4, 1.5, { fontFace: 'Arial', fontSize: 36, bold: true, color: C.putih, valign: 'top' }), tempat('ket', 'body', 0.8, 4.85, 6, 1.2, { fontFace: 'Calibri', fontSize: 16, color: C.muda, valign: 'top' })] });
    pp.defineSlideMaster({ title: 'SAMPUL', background: { color: C.putih }, objects: [tempat('judul', 'title', 0.7, 3.15, 5.3, 1.75, { fontFace: 'Arial', fontSize: 32, bold: true, color: C.navy, valign: 'top' })] });
    pp.defineSlideMaster({ title: 'PENUTUP', background: { color: C.navy }, objects: [tempat('judul', 'title', 0.8, 2.1, 6, 1, { fontFace: 'Arial', fontSize: 60, bold: true, color: C.putih })] });

    const uruf = (e) => { const r = []; e.p.forEach((q, i) => q.r.forEach((x, j) => { const o = { bold: !!(x.b === undefined ? e.b : x.b), italic: !!(x.i === undefined ? e.i : x.i), color: x.c || e.c, fontSize: x.uk || e.uk }; if (j === q.r.length - 1 && i < e.p.length - 1) o.breakLine = true; r.push({ text: x.s, options: o }); })); return r; };
    const FMT = (de) => { const n = '#,##0' + (de ? '.' + '0'.repeat(de) : ''); return n + ';-' + n + ';'; };
    const nilaiM = (l) => l.map((v) => Math.round((v || 0) / SAT.n * 1e6) / 1e6), celah = (n) => (n <= 2 ? 280 : n === 3 ? 140 : 50);
    const maksG = (e) => Math.max.apply(null, e.seri.concat(e.garis || []).flatMap((s) => s.data.map((v) => Math.abs(v || 0))).concat([0]));
    const deG = (e) => desimal(e.seri.concat(e.garis || []).flatMap((s) => s.data));
    const lukis = (s, e) => {
      const pos4 = { x: e.x, y: e.y, w: e.w, h: e.h };
      if (e.t === 'kotak' || e.t === 'oval' || e.t === 'chevron') {
        const o = Object.assign(pos4, { fill: e.tembus ? { color: e.isi, transparency: e.tembus } : { color: e.isi } }); if (e.garis) o.line = { color: e.garis, width: 0.75 }; if (e.r) o.rectRadius = e.r; if (e.bayang) o.shadow = { type: 'outer', color: C.tinta, opacity: 0.12, blur: 8, offset: 2, angle: 90 };
        s.addShape(e.t === 'oval' ? 'ellipse' : e.t === 'chevron' ? 'chevron' : e.r ? 'roundRect' : 'rect', o);
      } else if (e.t === 'teks') {
        if (e.judul) return s.addText(uruf(e), { placeholder: 'judul' });
        s.addText(uruf(e), Object.assign(pos4, { margin: 0, isTextBox: true, fontFace: FT[e.f], fontSize: e.uk, color: e.c, bold: !!e.b, italic: !!e.i, align: e.al || 'left', valign: e.va }, e.ps ? { paraSpaceAfter: e.ps } : {}, e.nama ? { objectName: e.nama } : {}));
      } else if (e.t === 'gambar') s.addImage(Object.assign(pos4, { data: G[e.k], altText: e.alt || 'Ikon' }));
      else if (e.t === 'donat') { const v = Math.max(0, Math.min(1, e.p || 0)); s.addChart(CH.DOUGHNUT, [{ name: e.alt, labels: ['Tercapai', 'Sisa'], values: [Math.round(v * 1e4) / 1e4, Math.round((1 - v) * 1e4) / 1e4] }], Object.assign(pos4, { holeSize: 72, chartColors: [e.isi, C.trek], showLegend: false, showLabel: false, showPercent: false, showValue: false, showTitle: false, dataBorder: { pt: 1, color: C.putih }, altText: e.alt })); }
      else if (e.t === 'kolom' || e.t === 'batang') {
        const de = deG(e), dasar = { catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: e.uk, valAxisLabelFontSize: e.uk, catAxisLabelColor: C.abu, valAxisLabelColor: C.abu, valGridLine: { color: C.trek, size: 0.5 }, catGridLine: { style: 'none' }, valAxisLineShow: false, valAxisLabelFormatCode: '#,##0' + (maksG(e) / SAT.n < 10 ? '.0' : ''), showLegend: true, legendPos: 't', legendFontFace: '+mn-lt', legendFontSize: e.uk, legendColor: C.abu, showTitle: false, altText: e.alt };
        const nilai = { showValue: true, dataLabelPosition: 'outEnd', dataLabelFontFace: '+mn-lt', dataLabelFontSize: e.uk - 1, dataLabelColor: C.tinta, dataLabelFormatCode: FMT(de), dataLabelFontBold: false }, data = (l) => l.map((q) => ({ name: q.nama, labels: e.label, values: nilaiM(q.data) }));
        if (e.t === 'batang') return s.addChart(CH.BAR, data(e.seri), Object.assign(pos4, dasar, nilai, { barDir: 'bar', barGrouping: 'clustered', barGapWidthPct: 45, chartColors: e.seri.map((q) => q.c), catAxisOrientation: 'maxMin', valAxisHidden: true, valGridLine: { style: 'none' } }));
        const batang = { chartColors: e.seri.map((q) => q.c), barGrouping: 'clustered', barDir: 'col', barGapWidthPct: celah(e.label.length) };
        if (!e.garis) return s.addChart(CH.BAR, data(e.seri), Object.assign(pos4, dasar, batang, e.nilai ? nilai : {}));
        s.addChart([{ type: CH.BAR, data: data(e.seri), options: Object.assign({}, batang, e.nilai ? nilai : {}, e.nilai ? { dataLabelPosition: 'inBase', dataLabelColor: C.putih } : {}) }].concat(e.garis.map((q) => ({ type: CH.LINE, data: data([q]), options: { chartColors: [q.c], lineSize: 2, lineDash: q.putus ? 'sysDash' : 'solid', lineDataSymbol: 'none', showValue: false } }))), Object.assign(pos4, dasar));
      } else if (e.t === 'tabel') {
        const mg = e.rapat ? [0.01, 0.06, 0.01, 0.06] : [0.02, 0.07, 0.02, 0.07], tepi = (c) => [{ type: 'none' }, { type: 'none' }, { type: 'solid', pt: 0.5, color: c }, { type: 'none' }];
        const kep = e.kepala.map((t, i) => ({ text: t, options: { bold: true, color: C.navy, fill: { color: C.panel }, align: e.kol[i].al || 'left', valign: 'middle', fontSize: e.ukk, margin: mg, border: tepi(C.abuMuda) } }));
        const isi = e.baris.map((b) => b.sel.map((c, i) => { const q = typeof c === 'object' && c ? c : { s: c }, o = { bold: !!q.b, color: q.c || C.tinta, align: e.kol[i].al || 'left', valign: 'middle', margin: mg, border: tepi(C.trek), fontSize: pasUk(q, e, i) }; if (b.sorot) o.fill = { color: b.sorot === 2 ? C.sorot : C.panel }; return { text: String(q.s === undefined || q.s === null ? '' : q.s), options: o }; }));
        s.addTable([kep].concat(isi), { x: e.x, y: e.y, w: e.kol.reduce((a, k) => a + k.w, 0), colW: e.kol.map((k) => k.w), rowH: [e.hk].concat(isi.map(() => e.hb)), fontFace: 'Calibri', fontSize: e.uk });
      }
    };
    let bg = '';
    slides.forEach((x) => {
      if (x.bagian !== bg) { bg = x.bagian; pp.addSection({ title: bg }); }
      const s = pp.addSlide({ masterName: { isi: 'ISI', bagian: 'BAGIAN', polos: 'SAMPUL', navy: 'PENUTUP' }[x.tipe], sectionTitle: bg });
      if (x.tipe === 'bagian') { s.addText(x.no, { placeholder: 'nomor' }); s.addText([{ text: x.judul, options: { fontSize: muat(x.judul, 'j', 36, 1, 6.4, 2, 26) } }], { placeholder: 'judul' }); s.addText(x.ket, { placeholder: 'ket' }); }
      if (x.tipe === 'isi') { s.addText(x.kicker, { placeholder: 'kicker' }); s.addText([{ text: x.judul, options: { fontSize: muat(x.judul, 'j', 26, 1, 10.9, 1, 18) } }], { placeholder: 'judul' }); if (x.uji) pilUji().forEach((e) => lukis(s, e)); }
      (x.el || []).forEach((e) => lukis(s, e)); if (x.catatan) s.addNotes(x.catatan);
    });
    // rapikan paket: palet warna templat pada tema, tanpa entri folder (sebagian layanan awan menolak berkas yang memilikinya)
    const Z = window.JSZip, z = await Z.loadAsync(await pp.write({ outputType: 'arraybuffer' })), baru = new Z();
    for (const n of Object.keys(z.files)) { if (z.files[n].dir) continue; const isi = /^ppt\/theme\/theme\d+\.xml$/.test(n) ? (await z.file(n).async('string')).replace(/<a:clrScheme[\s\S]*?<\/a:clrScheme>/, TEMA) : await z.file(n).async('uint8array'); baru.file(n, isi, { createFolders: false }); }
    return baru.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
  }
  const pilUji = () => [kotak(10.35, 0.36, 1.35, 0.3, { isi: C.oranye, r: 0.08 }), teks(10.35, 0.36, 1.35, 0.3, 'DATA UJI', 11, { b: 1, c: C.putih, al: 'center', va: 'middle' })];
  /** Ukuran huruf sel: mengecil bila isi lebih lebar dari kolom (nama panjang / angka besar) supaya tinggi baris tetap. */
  const pasUk = (q, e, i) => muat(String(q.s === undefined || q.s === null ? '' : q.s).replace(/\s/g, '\u00a0'), 'i', e.uk, q.b, e.kol[i].w - (e.rapat ? 0.13 : 0.15), 1, 7);

  // ======================================================================= PDF 16:9 (jsPDF, digambar dari elemen yang sama)
  async function tulisPdf(d, slides) {
    SAT = slides.sat || MILIAR;
    const J = await A.Lib.pdf(), G = await siapkanGambar(slides), doc = new J.jsPDF({ orientation: 'landscape', unit: 'in', format: [W, H], compress: true });
    doc.setProperties({ title: 'Laporan Kinerja Subrogasi ' + d.nama + ' s.d. ' + d.periode.label, author: 'SiBroMo 3.0', subject: 'Laporan Kinerja Subrogasi Bulanan' });
    const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)), isiW = (c) => doc.setFillColor.apply(doc, rgb(c)), grsW = (c) => doc.setDrawColor.apply(doc, rgb(c)), tksW = (c) => doc.setTextColor.apply(doc, rgb(c));
    // huruf bawaan PDF (Helvetica) lebih lebar dari Calibri → teks isi diperkecil sedikit; tanda minus matematika tidak tersedia di WinAnsi
    const bersih = (s) => String(s).replace(/−/g, '-'), SK = { j: 1, i: 0.9 };
    const hrf = (b, i, uk) => { doc.setFont('helvetica', b && i ? 'bolditalic' : b ? 'bold' : i ? 'italic' : 'normal'); doc.setFontSize(uk); };
    const lbr = (s) => doc.getStringUnitWidth(String(s).replace(/\u00a0/g, ' '), { kerning: {} }) * doc.getFontSize() / 72;      // tanpa kerning: jsPDF menghitungnya tetapi tidak menggambarnya
    const tulis = (s, x, y) => doc.text(String(s).replace(/\u00a0/g, ' '), x, y, { baseline: 'alphabetic' });
    const poli = (t, c) => { isiW(c); const l = t.slice(1).map((p, i) => [p[0] - t[i][0], p[1] - t[i][1]]); doc.lines(l, t[0][0], t[0][1], [1, 1], 'F', true); };
    const cincin = (cx, cy, r1, r2, a, b, c) => { const n = Math.max(2, Math.ceil((b - a) / 0.05)), t = []; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; t.push([cx + r1 * Math.sin(q), cy - r1 * Math.cos(q)]); } for (let i = n; i >= 0; i--) { const q = a + (b - a) * i / n; t.push([cx + r2 * Math.sin(q), cy - r2 * Math.cos(q)]); } poli(t, c); };
    const chv = (x, y, c) => poli([[x, y], [x + 0.21, y], [x + 0.42, y + 0.25], [x + 0.21, y + 0.5], [x, y + 0.5], [x + 0.21, y + 0.25]], c);
    function teksPdf(e, sk) {
      const bar = []; let tinggi = 0;
      e.p.forEach((q, qi) => {
        let b = { k: [], w: 0, uk: 0 }; const tutup = (akhir) => { if (!b.k.length) b.uk = e.uk * sk; b.h = b.uk * 1.2 / 72; b.ps = akhir && e.ps && qi < e.p.length - 1 ? e.ps / 72 : 0; tinggi += b.h + b.ps; bar.push(b); b = { k: [], w: 0, uk: 0 }; };
        q.r.forEach((r) => { const B = r.b === undefined ? e.b : r.b, I = r.i === undefined ? e.i : r.i, uk = (r.uk || e.uk) * sk; hrf(B, I, uk);
          bersih(r.s).split(/([ \n]+)/).filter((t) => t !== '').forEach((t) => { const l = lbr(t); if (b.w + l > e.w + 0.01 && b.k.length && t.trim()) { while (b.k.length && !b.k[b.k.length - 1].s.trim()) b.w -= b.k.pop().l; tutup(); hrf(B, I, uk); } if (!b.k.length && !t.trim() && bar.length) return; b.k.push({ s: t, l, B, I, uk, c: r.c || e.c }); b.w += l; b.uk = Math.max(b.uk, uk); }); });
        tutup(1);
      });
      return { bar, tinggi };
    }
    const lukisTeks = (e) => {
      let sk = SK[e.f], t = teksPdf(e, sk); for (let i = 0; i < 8 && (t.tinggi > e.h + 0.06 || t.bar.some((b) => b.w > e.w + 0.02)); i++) { sk *= 0.95; t = teksPdf(e, sk); }
      let y = e.y + (e.va === 'middle' ? (e.h - t.tinggi) / 2 : e.va === 'bottom' ? e.h - t.tinggi : 0);
      t.bar.forEach((b) => { let x = e.x + (e.al === 'center' ? (e.w - b.w) / 2 : e.al === 'right' ? e.w - b.w : 0); const dsr = y + b.h * 0.5 + b.uk * 0.36 / 72; b.k.forEach((k) => { hrf(k.B, k.I, k.uk); tksW(k.c); tulis(k.s, x, dsr); x += k.l; }); y += b.h + b.ps; });
    };
    const satu = (s, x, y, w, uk, o) => { s = bersih(s); let u = uk; hrf(o.b, 0, u); while (u > 5 && lbr(s) > w) { u -= 0.25; doc.setFontSize(u); } tksW(o.c); const l = lbr(s); tulis(s, o.al === 'right' ? x + w - l : o.al === 'center' ? x + (w - l) / 2 : x, y + u * 0.36 / 72); };
    const skala = (mx) => { if (!mx) return { mx: 1, l: 1 }; const p = Math.pow(10, Math.floor(Math.log10(mx))), l = [0.2, 0.25, 0.5, 1, 2, 2.5].map((q) => q * p).find((q) => mx / q <= 5) || p * 2; return { mx: Math.ceil(mx / l - 1e-9) * l, l }; };
    const legenda = (list, x, y, w, uk) => { hrf(0, 0, uk * 0.92); const lb = list.map((q) => lbr(q.nama) + 0.38), tot = lb.reduce((a, b) => a + b, 0); let cx = x + (w - tot) / 2; list.forEach((q, i) => { if (q.grs) { grsW(q.c); doc.setLineWidth(0.025); if (q.putus) doc.setLineDashPattern([0.05, 0.04], 0); doc.line(cx, y, cx + 0.2, y); doc.setLineDashPattern([], 0); } else { isiW(q.c); doc.rect(cx + 0.08, y - 0.045, 0.1, 0.1, 'F'); } hrf(0, 0, uk * 0.92); tksW(C.abu); tulis(q.nama, cx + 0.24, y + uk * 0.33 / 72); cx += lb[i]; }); };
    const deG = (e) => desimal(e.seri.concat(e.garis || []).flatMap((s) => s.data));
    const nol = (v, de) => !nyata(v, de);
    function kolomPdf(e) {
      const de = deG(e), semua = e.seri.concat(e.garis || []).flatMap((s) => s.data.map((v) => (v || 0) / SAT.n)), sk = skala(Math.max.apply(null, semua.concat([0]))), mn = Math.min.apply(null, semua.concat([0])), bw = mn < 0 ? -Math.ceil(-mn / sk.l) * sk.l : 0, uk = e.uk;
      legenda(e.seri.concat((e.garis || []).map((g) => Object.assign({ grs: 1 }, g))), e.x, e.y + 0.14, e.w, uk);
      const x0 = e.x + 0.5, x1 = e.x + e.w - 0.1, y0 = e.y + 0.42, y1 = e.y + e.h - 0.28, Y = (v) => y1 - (v - bw) / (sk.mx - bw) * (y1 - y0), n = e.label.length, lb = (x1 - x0) / n;
      for (let v = bw; v <= sk.mx + sk.l / 100; v += sk.l) { grsW(C.trek); doc.setLineWidth(0.007); doc.line(x0, Y(v), x1, Y(v)); satu((v < -1e-9 ? '-' : '') + rb(Math.abs(v).toFixed(sk.l < 0.1 ? 2 : sk.l % 1 ? 1 : 0)), e.x, Y(v), 0.42, uk * 0.88, { al: 'right', c: C.abu }); }
      const isiK = Math.min(lb * 0.68, 1.5), ls = isiK / e.seri.length;
      e.label.forEach((l, i) => { satu(l, x0 + i * lb + 0.02, y1 + 0.14, lb - 0.04, uk * 0.9, { al: 'center', c: C.abu });
        e.seri.forEach((s, j) => { const v = (s.data[i] || 0) / SAT.n; if (!s.data[i]) return; const x = x0 + i * lb + (lb - isiK) / 2 + j * ls; isiW(s.c); doc.rect(x, Math.min(Y(v), Y(0)), ls * 0.94, Math.max(0.005, Math.abs(Y(v) - Y(0))), 'F'); if (e.nilai && !nol(s.data[i], de)) { const dl = e.garis && Y(0) - Y(v) > 0.2; satu(mil(s.data[i], de), x - (dl ? 0 : ls * 0.12), dl ? Y(0) - 0.1 : v >= 0 ? Y(v) - 0.08 : Y(v) + 0.08, ls * (dl ? 0.94 : 1.18), (uk - 1) * 0.9, { al: 'center', c: dl ? C.putih : C.tinta }); } }); });
      grsW(C.abuMuda); doc.setLineWidth(0.01); doc.line(x0, Y(0), x1, Y(0));
      (e.garis || []).forEach((g) => { grsW(g.c); doc.setLineWidth(0.026); if (g.putus) doc.setLineDashPattern([0.06, 0.05], 0); for (let i = 1; i < n; i++) if (g.data[i] !== null && g.data[i - 1] !== null) doc.line(x0 + (i - 0.5) * lb, Y((g.data[i - 1] || 0) / SAT.n), x0 + (i + 0.5) * lb, Y((g.data[i] || 0) / SAT.n)); doc.setLineDashPattern([], 0); });
    }
    function batangPdf(e) {
      const de = deG(e), uk = e.uk, mx = Math.max.apply(null, e.seri.flatMap((s) => s.data.map((v) => Math.abs(v || 0))).concat([1])); legenda(e.seri, e.x, e.y + 0.14, e.w, uk);
      hrf(0, 0, uk * 0.9); const ll = Math.min(e.w * 0.36, Math.max.apply(null, e.label.map((l) => lbr(bersih(l)))) + 0.1), x0 = e.x + 0.05 + ll + 0.08, lw = e.x + e.w - 0.5 - x0, y0 = e.y + 0.36, hb = (e.h - 0.46) / e.label.length, hs = Math.min(0.24, hb * 0.7 / e.seri.length);
      e.label.forEach((l, i) => { const yt = y0 + i * hb + (hb - hs * e.seri.length) / 2; satu(l, e.x + 0.05, y0 + (i + 0.5) * hb, ll, uk * 0.9, { al: 'right', c: C.abu });
        e.seri.forEach((s, j) => { const v = Math.max(0, s.data[i] || 0), w = v / mx * lw; isiW(s.c); if (w > 0.002) doc.rect(x0, yt + j * hs, w, hs * 0.92, 'F'); if (!nol(s.data[i], de)) satu(mil(s.data[i], de), x0 + w + 0.05, yt + (j + 0.46) * hs, 0.45, (uk - 1) * 0.9, { c: C.tinta }); }); });
      grsW(C.abuMuda); doc.setLineWidth(0.01); doc.line(x0, y0, x0, e.y + e.h - 0.1);
    }
    function tabelPdf(e) {
      const lw = e.kol.reduce((a, k) => a + k.w, 0), pad = e.rapat ? 0.06 : 0.07; isiW(C.panel); doc.rect(e.x, e.y, lw, e.hk, 'F'); let x = e.x;
      e.kepala.forEach((t, i) => { const k = e.kol[i]; satu(t, x + pad, e.y + e.hk / 2, k.w - pad * 2, e.ukk * 0.9, { b: 1, al: k.al, c: C.navy }); x += k.w; }); grsW(C.abuMuda); doc.setLineWidth(0.008); doc.line(e.x, e.y + e.hk, e.x + lw, e.y + e.hk);
      e.baris.forEach((b, r) => { const y = e.y + e.hk + r * e.hb; if (b.sorot) { isiW(b.sorot === 2 ? C.sorot : C.panel); doc.rect(e.x, y, lw, e.hb, 'F'); } let xx = e.x; b.sel.forEach((c, i) => { const q = typeof c === 'object' && c ? c : { s: c }, k = e.kol[i]; satu(q.s === undefined || q.s === null ? '' : q.s, xx + pad, y + e.hb / 2, k.w - pad * 2, e.uk * 0.9, { b: q.b, al: k.al, c: q.c || C.tinta }); xx += k.w; }); grsW(C.trek); doc.setLineWidth(0.007); doc.line(e.x, y + e.hb, e.x + lw, y + e.hb); });
    }
    const lukis = (e) => {
      if (e.t === 'kotak') { isiW(e.isi); const g = e.garis; if (g) { grsW(g); doc.setLineWidth(0.01); } if (e.tembus) { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 1 - e.tembus / 100 })); } if (e.r) doc.roundedRect(e.x, e.y, e.w, e.h, e.r, e.r, g ? 'FD' : 'F'); else doc.rect(e.x, e.y, e.w, e.h, g ? 'FD' : 'F'); if (e.tembus) doc.restoreGraphicsState(); }
      else if (e.t === 'oval') { isiW(e.isi); doc.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, e.h / 2, 'F'); } else if (e.t === 'chevron') chv(e.x, e.y, e.isi);
      else if (e.t === 'teks') lukisTeks(e); else if (e.t === 'gambar') doc.addImage(G[e.k], /^data:image\/jpe?g/.test(G[e.k]) ? 'JPEG' : 'PNG', e.x, e.y, e.w, e.h, e.k, 'FAST');
      else if (e.t === 'donat') { const v = Math.max(0, Math.min(1, e.p || 0)), cx = e.x + e.w / 2, cy = e.y + e.h / 2, r = e.w * 0.43, q = v * Math.PI * 2; if (v < 1) cincin(cx, cy, r, r * 0.72, q, Math.PI * 2, C.trek); if (v > 0) cincin(cx, cy, r, r * 0.72, 0, q, e.isi); }
      else if (e.t === 'kolom') kolomPdf(e); else if (e.t === 'batang') batangPdf(e); else if (e.t === 'tabel') tabelPdf(e);
    };
    slides.forEach((x, i) => {
      if (i) doc.addPage([W, H], 'landscape');
      if (x.tipe === 'navy' || x.tipe === 'bagian') { isiW(C.navy); doc.rect(0, 0, W, H, 'F'); }
      if (x.tipe === 'bagian') [gambar('gedung', 7.75, 0, 5.583, 7.5), kotak(7.75, 0, 5.583, 7.5, { isi: C.navy, tembus: 55 })].concat(chevron(0.8, 1.2, C.oranye, C.putih, C.navyR), [teks(0.8, 1.9, 3, 1.2, x.no, 72, { f: 'j', b: 1, c: C.oranye, va: 'middle' }), teks(0.8, 3.2, 6.4, 1.5, x.judul, muat(x.judul, 'j', 36, 1, 6.4, 2, 26), { f: 'j', b: 1, c: C.putih }), teks(0.8, 4.85, 6, 1.2, x.ket, 16, { c: C.muda })]).forEach(lukis);
      if (x.tipe === 'isi') [teks(0.6, 7.02, 6.5, 0.25, KAKI, 9, { c: C.kaki, va: 'middle' }), gambar('danantara', 10.36, 6.96, 1, 0.263), gambar('askrindo', 11.5, 6.94, 1.09, 0.291), teks(12.62, 7, 0.4, 0.25, String(i + 1), 10, { c: C.abu, al: 'right', va: 'middle' })].concat(chevron(11.95, 0.42, C.oranye, C.navy, C.abuMuda), x.uji ? pilUji() : [], [teks(0.6, 0.36, 9.5, 0.3, x.kicker, 11, { f: 'j', b: 1, c: C.oranye, va: 'middle' }), teks(0.6, 0.64, 10.9, 0.75, x.judul, muat(x.judul, 'j', 26, 1, 10.9, 1, 18), { f: 'j', b: 1, c: C.navy, va: 'middle' })]).forEach(lukis);
      (x.el || []).forEach(lukis);
    });
    return doc.output('blob');
  }

  // ======================================================================= kartu di menu Laporan & Unduh
  const namaBerkas = (d) => 'Laporan_Kinerja_Subrogasi_' + (d.level === 'KP' ? 'Nasional' : d.nama).replace(/[^A-Za-z0-9]+/g, '_') + '_' + d.periode.ym + (d.uji ? '_DATA_UJI' : '');
  function simpan(blob, nama) { const u = URL.createObjectURL(blob), a = D.createElement('a'); a.href = u; a.download = nama; D.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  async function unduh(d, jenis) { const s = susun(d), b = jenis === 'pdf' ? await tulisPdf(d, s) : await tulisPpt(d, s); simpan(b, namaBerkas(d) + (jenis === 'pdf' ? '.pdf' : '.pptx')); return s.length; }

  function pasang(el, aktif) {
    const me = A.boot.me, st = { ym: '', ro: '', bo: '' }; let d = null, urutan = 0;
    const nmU = (u) => (u.Kode_Unit === 'RO00' ? 'Main Branch Office' : u.Nama_Singkat || u.Nama_Unit), ros = (A.boot.units || []).filter((u) => u.Level === 'RO');
    const pilihan = () => (me.role === 'KP' ? '<div class="fld"><label for="lbnRo">Regional Office (RO)</label><select class="inp" id="lbnRo" data-lbn="ro"><option value="">Nasional (semua RO)</option>' + ros.map((u) => '<option value="' + esc(u.Kode_Unit) + '"' + (st.ro === u.Kode_Unit ? ' selected' : '') + '>' + esc(nmU(u)) + '</option>').join('') + '</select></div>' : '') +
      (me.role !== 'BO' ? '<div class="fld"><label for="lbnBo">Branch Office (BO)</label><select class="inp" id="lbnBo" data-lbn="bo"><option value="">' + (me.role === 'KP' && !st.ro ? 'Semua BO' : 'Tingkat RO (semua BO binaan)') + '</option>' + A.opsiBO(st.ro).map((u) => '<option value="' + esc(u.Kode_Unit) + '"' + (st.bo === u.Kode_Unit ? ' selected' : '') + '>' + esc(nmU(u)) + '</option>').join('') + '</select></div>' : '');
    const bulan = () => '<div class="fld"><label for="lbnYm">Laporan s.d. bulan</label><select class="inp" id="lbnYm" data-lbn="ym"' + (d && d.daftar.length ? '' : ' disabled') + '>' + (d && d.daftar.length ? d.daftar.map((x) => '<option value="' + x.ym + '"' + (d.ada && d.periode.ym === x.ym ? ' selected' : '') + '>' + esc(A.ymLabel(x.ym)) + (x.jenis === 'uji' ? ' (data uji)' : '') + '</option>').join('') : '<option>' + (d ? 'Belum ada laporan' : 'Memuat…') + '</option>') + '</select></div>';
    const angka = (l, v, s, k) => '<div class="lbn-k"><span>' + l + '</span><b' + (k ? ' class="' + k + '"' : '') + '>' + v + '</b><small>' + s + '</small></div>';
    function tulis() {
      if (!el.isConnected) return;
      let isi = '';
      if (!d) isi = A.skel(2);
      else if (!d.ada) isi = '<div class="note-box warn">' + ic('info', 'sm') + '<span>' + (me.role === 'KP' ? 'Belum ada laporan keuangan resmi dari Divisi Akuntansi' + (st.ro || st.bo ? ' untuk kantor ini' : '') + '. Impor dulu realisasi bulanannya di <a href="#/pengaturan/impor"><b>Pengaturan → Impor Data</b></a>, lalu buka lagi halaman ini.' : 'Laporan keuangan resmi dari Divisi Akuntansi belum tersedia. Laporan ini terbuka setelah Kantor Pusat mengimpornya.') + '</span></div>';
      else {
        const G = d.u3.GAB, ps = bagi(G.r, G.ts), pf = bagi(G.r, G.tf), y = yoy(G), n = susun(d), kl = (x) => A.kelas(x);
        isi = '<div class="lbn-a">' + angka('Realisasi YTD', rp(G.r), 'KUR ' + rp(d.u3.KUR.r) + ' · NON' + NB + 'KUR' + NB + rp(d.u3.NON.r)) + angka('Target seasonal', pc(ps), 'dari ' + rp(G.ts), kl(ps)) + angka('RKAP ' + d.periode.y, pc(pf), 'dari ' + rp(G.tf)) + angka('YoY', spc(y), G.p ? 'dari ' + rp(G.p) : 'data ' + (d.periode.y - 1) + ' belum ada', y === null ? '' : y >= 0 ? 'good' : 'bad') + '</div>' +
          (d.uji ? '<div class="note-box warn">' + ic('info', 'sm') + '<span>Belum ada laporan keuangan resmi, jadi laporan ini memakai <b>Data Uji</b>. Setiap slide diberi tanda DATA UJI.</span></div>' : '') +
          (d.kosong.length && !d.uji ? '<div class="note-box warn">' + ic('info', 'sm') + '<span>Laporan akuntansi bulan <b>' + d.kosong.map((m) => BULAN[m - 1]).join(', ') + ' ' + d.periode.y + '</b> belum diimpor, sehingga angka YTD belum lengkap. Hal ini ikut ditulis di sumber data tiap slide.</span></div>' : '') +
          '<details class="lbn-d"><summary>Isi laporan: ' + n.length + ' slide</summary><ol>' + n.map((s) => '<li>' + (s.tipe === 'bagian' ? '<b>' + esc('Bagian ' + +s.no + ': ' + s.judul) + '</b>' : esc(s.tipe === 'polos' ? 'Sampul' : s.tipe === 'navy' ? 'Penutup' : s.judul)) + '</li>').join('') + '</ol></details>';
      }
      const siap = d && d.ada;
      el.innerHTML = '<div class="card-h lbn-h"><span class="lbn-ic">' + ic('chart') + '</span><div><h3>Laporan Kinerja Subrogasi Bulanan</h3><p>Paparan 16:9 dari laporan keuangan resmi Divisi Akuntansi: ringkasan eksekutif, YoY, dan peringkat ' + (me.role === 'BO' ? 'BO' : 'RO & BO') + '</p></div></div><div class="filters">' + bulan() + pilihan() + '</div><div class="lbn-b">' + isi + '</div>' +
        '<div class="lbn-t"><button class="btn" data-unduh="pdf"' + (siap ? '' : ' disabled') + '>' + ic('doc', 'sm') + 'Unduh PDF</button><button class="btn pri" data-unduh="ppt"' + (siap ? '' : ' disabled') + '>' + ic('down', 'sm') + 'Unduh PPT</button></div>';
    }
    async function muatData() {
      const n = ++urutan; d = null; tulis();
      try { const r = await A.get('laporan.bulanan', { ym: st.ym, ro: st.ro, bo: st.bo }, { ttl: 300 }); if (n !== urutan || (aktif && !aktif())) return; if (!r.ada && st.ym) { st.ym = ''; return muatData(); } d = r; tulis(); }
      catch (e) { if (n !== urutan || !el.isConnected) return; tulis(); $('.lbn-b', el).innerHTML = '<div class="note-box bad">' + ic('alert', 'sm') + '<span>' + esc(e.message) + ' <button class="btn sm" data-ulang>Coba lagi</button></span></div>'; }
    }
    el.addEventListener('change', (e) => { const s = e.target.closest('[data-lbn]'); if (!s) return; st[s.dataset.lbn] = s.value; if (s.dataset.lbn === 'ro') st.bo = ''; const f = s.id; muatData().then(() => { const x = D.getElementById(f); if (x && el.contains(x)) x.focus({ preventScroll: true }); }); });
    el.addEventListener('click', async (e) => {
      if (e.target.closest('[data-ulang]')) return muatData();
      const b = e.target.closest('[data-unduh]'); if (!b || !d || !d.ada) return; const kini = d; A.sibuk(b, true);
      try { const n = await unduh(kini, b.dataset.unduh); toast('Laporan ' + (b.dataset.unduh === 'pdf' ? 'PDF' : 'PPT') + ' ' + n + ' slide diunduh.', 'good'); } catch (er) { console.error(er); toast(er.message || 'Laporan gagal dibuat.', 'bad'); } finally { A.sibuk(b, false); }
    });
    muatData();
  }
  window.LaporanBulanan = { pasang, susun, tulisPpt, tulisPdf };
})();
