# Lazuardi Fadillah

Portofolio film React + Vite dengan Sanity Studio dan editor beranda khusus.

## Mengatur beranda

Masuk ke **/studio → Konten → Pengaturan situs & kontak → Homepage**. Pilih poster untuk memasukkan atau mengeluarkan film. Geser daftar di bawah poster untuk mengatur urutan, lalu klik **Publish**. Pratinjau mensimulasikan posisi judul di desktop menggunakan poster film yang sudah terbit. Kosongkan pilihan untuk kembali ke mode otomatis. Mode ini mendahulukan film prioritas lalu mengisi hingga enam posisi sesuai urutan Film.

Showreel menjadi latar awal. Jika kosong, beranda memakai video clip, lalu pratinjau atau poster film pertama. Mode contoh menyediakan klip bawaan. Arahkan kursor atau gunakan Tab untuk mengganti latar. Klik judul untuk menuju detail film. **Archive** membuka Short Movie dan Commercial. **About** membuka Biograph, Achievement, dan Contact.

## Klip otomatis

Di **Film → Media → Klip pratinjau otomatis**, unggah MP4 atau WebM 16:9 lalu klik Publish. Jika kosong, situs memakai file film yang diunggah. Untuk tautan YouTube atau Vimeo gunakan klip terpisah. Selama keterangan contoh diaktifkan, sepuluh film bawaan juga memiliki montase dari still masing-masing. Video pratinjau diputar tanpa suara ketika terlihat dan berhenti saat keluar layar. Pengaturan pengurangan gerak menonaktifkan animasi serta pratinjau otomatis.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di /dist
npm run preview  # cek hasil build
```

Perlu Node 22.21 atau lebih baru.

## Mengganti konten (CMS)

Semua isi situs diedit di **/studio** (mis. `https://domain-kamu/studio`), tanpa menyentuh kode.

| Menu | Isi |
| --- | --- |
| Film | Judul, halaman (Short Movie / Commercial), gambar utama, still, link film, kredit, behind the scenes. Geser untuk mengurutkan |
| Achievement | Penghargaan, festival, dan sertifikat. Halaman tetap tersedia saat daftar kosong |
| Halaman About | Isi halaman Biograph. Foto, bio, pendidikan, pengalaman, skill, My Creative Approach |
| Pengaturan situs & kontak | Nama, email, media sosial, WhatsApp, showreel, alamat form |

- Perubahan baru tampil di situs setelah tombol **Publish** ditekan. Tunggu sekitar satu menit, lalu refresh.
- Kolom yang dikosongkan tidak ditampilkan di situs.
- Teks dalam `[kurung siku]` dianggap placeholder: tampil redup dan tidak menjadi tautan.
- Titik fokus gambar (ikon crop di Studio) menentukan bagian yang tetap terlihat di layar sempit.

### Memberi akses ke klien

Buka https://www.sanity.io/manage, pilih project Filmmaker Portfolio, lalu Members > Invite.

### Ganti domain

Setiap domain baru harus didaftarkan: sanity.io/manage > API > CORS origins > Add, isi
`https://domain-baru.com` dan centang Allow credentials. Tanpa ini situs tidak bisa memuat isinya.

### Project Sanity lain

Isi `VITE_SANITY_PROJECT_ID` dan `VITE_SANITY_DATASET`. Keduanya bukan rahasia. Jangan pernah
menaruh token Sanity di project ini. `VITE_CMS=off` memakai data contoh di `src/content/`.

## Halaman

`/short-movie` dan `/commercial` menampilkan kartu film: klik kartu membuka detail, tombol play memutar film di dalam kartu. Pembagiannya dari isian **Tampil di halaman**;
kalau kosong, kategori Commercial Video, Music Video, dan Videography masuk Commercial, sisanya Short Movie.
Alamat lama `/portfolio`, `/about`, dan `/awards` dialihkan otomatis.

## Form Contact

Isi alamat pengiriman (misalnya dari Formspree) di Studio > Pengaturan situs & kontak > Kontak. Selama kosong, form memberi tahu pengunjung bahwa pesan belum terkirim.

## Deploy

Netlify dan Vercel sudah siap (`public/_redirects` dan `vercel.json` menangani alamat halaman).
Build command `npm run build`, folder hasil `dist`.

## Struktur

```
src/
  cms/          pengambil data dari Sanity (config, query, load)
  content/      data contoh, dipakai bila VITE_CMS=off
  pages/        satu file per halaman
  components/   VideoCard, ContactForm, Gallery, VideoPlayer, Header, dan lainnya
  lib/          selection.js, utils.js
  styles/       base.css, home.css, pages.css
studio/         halaman admin /studio dan skema kontennya
```

## Deployment Vercel

Di Vercel, situs membaca konten terbit melalui `/api/content`. Bila permintaan gagal, situs memakai cache pengunjung atau `/published.json` dari build. Snapshot hanya berisi hasil kueri publik, tanpa draf. Perubahan yang diterbitkan setelah build memerlukan API aktif atau build baru agar muncul pada kunjungan pertama.

Akses editor tetap memerlukan izin Sanity. Untuk domain produksi, daftarkan `https://filmmakerstudio-porto.vercel.app` dengan Allow credentials di pengaturan CORS proyek Sanity. Jangan masukkan path /studio ke origin.
