# FilmmakerStudio-Porto

Website portofolio React, Studio khusus di /studio dan API Vercel. Semua konten yang diterbitkan bersifat publik.

## Penggunaan

Buka /studio dan masukkan kata sandi. Studio terbagi menjadi Film, Beranda, Biograph, Achievement, dan Kontak. Klik film untuk mengubahnya, atau tekan **+ Film baru**. Teks contoh dalam kurung siku tampil sebagai kolom kosong yang tinggal diisi atau dihapus. Tekan **Terbitkan** untuk menyimpan semua perubahan. Studio memeriksa versi publik setelah penyimpanan. Tunggu hingga status Berhasil diterbitkan muncul sebelum memuat ulang. Draf hanya berada dalam memori tab. Jika editor lain menerbitkan perubahan lebih dulu, muat ulang sebelum menyunting lagi.

Di Beranda, pilih maksimal enam poster sesuai urutan yang diinginkan. Kosongkan pilihan untuk mode otomatis. Di Film, pilih Short Movie atau Commercial. Alamat film harus unik, memakai huruf kecil, angka dan tanda hubung. Mengganti alamat akan mengubah URL detail. Untuk cuplikan otomatis gunakan MP4 H.264 atau WebM mendatar 16:9. Film penuh bisa berupa file, tautan YouTube, atau Vimeo. Klip berhenti di luar layar dan preferensi pengurangan gerak menonaktifkan putar otomatis.

Gambar JPEG, PNG, WebP dan video MP4, WebM dapat diunggah hingga 50 MB per berkas di produksi. Unggahan produksi langsung menjadi file publik di Supabase Storage, termasuk sebelum Terbitkan. Menghapus gambar dari editor melepas tautannya. Untuk menghapus berkas fisik, periksa dahulu penggunaan lainnya di Supabase Storage.

## Lokal

Gunakan Node 22.21+ dan jalankan npm ci lalu npm run dev. Buka alamat yang dicetak Vite dan tambahkan /studio untuk mengedit. Jika STUDIO_HASH belum diatur, terminal mencetak kata sandi sementara untuk sesi lokal. Data lokal disimpan terpisah di .studio/content.json dan public/uploads. Jangan commit berkas kredensial. Gunakan Studio di domain produksi untuk mengubah situs publik.

## Produksi

Build dengan npm run build. Jalankan supabase/migrations/20261222000000_portfolio.sql di proyek Supabase. Pasang rahasia FILMMAKER_TOKEN acak 32 byte dalam bentuk hex di Supabase dan Vercel. Deploy supabase/functions/filmmaker-api dengan --no-verify-jwt karena fungsi memeriksa token khusus ini. Kunci service_role tetap di Supabase. Atur variabel server di Vercel Production berupa SUPABASE_URL, FILMMAKER_TOKEN, dan STUDIO_HASH berupa SHA-256 heksadesimal dari kata sandi acak 24 byte yang dikodekan base64url (32 karakter). Untuk rotasi, buat pasangan baru di mesin pribadi dengan perintah berikut. Simpan kata sandi dalam pengelola sandi, perbarui STUDIO_HASH di pengaturan Vercel lalu deploy ulang. Jangan gunakan awalan VITE_ untuk rahasia.

```sh
node -e "const c=require('node:crypto'),p=c.randomBytes(24).toString('base64url'); console.log(p,c.createHash('sha256').update(p).digest('hex'))"
```

API /api/content membaca satu dokumen di public.filmmaker_content dengan pemeriksaan revisi saat menerbitkan. Data awal dan cadangan tersedia di public/published.json. Bucket filmmaker-media berisi file publik. API /api/upload menerbitkan URL unggah sementara hanya untuk admin.

## Pemulihan setelah pindah penyimpanan

Selama tabel kosong, Studio membaca public/published.json. Publikasi pertama menyimpan dokumen di Supabase. Jika browser di domain yang sama masih menyimpan versi lama yang pernah terbit, buka Studio lalu pilih Film dan Buka draf dari browser ini. Periksa isi draf dan unggah ulang media dari penyimpanan lama yang tidak bisa diakses. Draf hanya menyimpan tautan media. Pilih Batalkan untuk kembali atau Terbitkan untuk menyimpan perubahan.

Jalankan node --test tests/supabase.test.mjs untuk pengujian dengan simulasi database dan Storage.
