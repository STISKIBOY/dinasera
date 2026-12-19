# Dinasera

Web latihan tes masuk sekolah kedinasan (Polstat STIS, PKN STAN, IPDN) dan CPNS. Peserta memilih sekolah tujuan, lalu latihan per tahap seleksi: SKD, Matematika, dan Psikotes.

**Lihat web:** https://stiskiboy.github.io/dinasera

![Tampilan Dinasera](preview.jpg)

## Isi repo ini

Repo ini hanya berisi **tampilan halaman publik** Dinasera dalam bentuk HTML statis: halaman pilih tujuan, halaman tiap sekolah, halaman per tahap seleksi STIS (SKD, Matematika, Psikotes), paket, serta masuk dan daftar. Kode server, database, bank soal, dan sistem pembayaran tidak disertakan.

Karena statis, form masuk dan daftar di sini tidak mengirim apa pun.

## Yang saya kerjakan

- Desain UI/UX dan alur peserta, dari pilih tujuan sampai mulai latihan
- Front-end: HTML, CSS, dan JavaScript tanpa framework
- Tampilan responsif untuk HP, tablet, dan laptop
- Aplikasi aslinya dibuat dengan PHP dan MySQL, dengan pembayaran lewat Midtrans

## Struktur

```
index.html              pilih sekolah tujuan
tujuan-*.html           halaman per sekolah dan per tahap
kedinasan/              daftar dan detail program kedinasan
paket.html              paket dan harga
masuk.html, daftar.html
assets/css, assets/js, assets/fonts
```

Mahsus Auwabin
