/**
 * Data contoh. Saat CMS aktif, isinya diganti data dari Sanity (lihat src/cms).
 * PENGHARGAAN
 * -----------
 * Biarkan kosong selama belum ada. Halaman Awards akan mengatakannya apa adanya.
 * Begitu ada satu data di sini, daftar tampil otomatis dan section penghargaan
 * ikut muncul di homepage.
 *
 * Contoh bentuk data:
 * {
 *   award: 'Nama penghargaan',
 *   festival: 'Nama festival',
 *   year: '2026',
 *   film: 'Judul film',
 *   projectSlug: 'lorong-hujan',            // opsional, menautkan ke halaman karya
 *   image: '/media/sertifikat.jpg',         // opsional, dokumentasi / sertifikat
 *   imageAlt: 'Sertifikat ...',
 * }
 */
export let awards = [];

export const setAwards = (v) => { awards = v; };
