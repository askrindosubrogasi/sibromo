# Logo aplikasi

Logo resmi sudah terpasang (dipangkas dan diperkecil agar cepat dimuat). Aplikasi memilih versi berwarna atau putih sesuai tema terang/gelap.

| Berkas | Dipakai saat |
| --- | --- |
| `Logo_SiBroMo_2024.png` | Tema terang: login, sidebar, header HP, Mode TV, kop PDF |
| `Logo_SiBroMo_2024_white.png` | Tema gelap: login, sidebar, header HP, Mode TV |
| `Logo_SiBroMo_mark.png` / `Logo_SiBroMo_mark_white.png` | Simbol SiBroMo saat sidebar diringkas (terang / gelap) |
| `Logo_Askrindo_1_Logo_Utama_Horizontal.png` | Tema terang: login, sidebar bawah, Mode TV, kop PDF |
| `Logo_Askrindo_5_Logo_Putih.png` | Tema gelap: login, sidebar bawah, Mode TV |

Untuk mengganti logo, timpa berkas dengan nama yang sama (PNG latar transparan), lalu naikkan `VERSI` di `sw.js` agar cache lama dibersihkan.
Ikon PWA di folder `icons/` dibuat dari simbol SiBroMo.

## Ilustrasi kartu pengingat (`assets/pengingat/`)

Gambar 3D berlatar transparan, WebP 320×320 px. Nama berkas = kunci kartu:

| BO | RO & KP | Hiasan |
| --- | --- | --- |
| `hariini` `besok` `belum` `recov` `kembali` `overdue` `menunggu` `feedback` | `rencana` `perubahan` `pipeline` `overdue` `tanpa` `tertunda` `anggaran` `recov` | `kota` (960×288, kepala kartu) |

Untuk mengganti, timpa berkas dengan nama yang sama (WebP transparan, persegi), lalu naikkan `VERSI` di `sw.js`. Warna tiap kartu diatur di `css/style.css` pada kelas `.w-jingga`, `.w-mawar`, dan seterusnya.

## Gambar templat laporan (`assets/laporan/`)
`sampul.jpg` dan `gedung.jpg` (foto gedung), `danantara.png`, serta `sibromo3d.png` dipakai Laporan Kinerja Subrogasi Bulanan (PPT/PDF). Bila mengganti foto, pertahankan nama berkas dan perbandingan sisinya: sampul 1070×1125, gedung 837×1125.
