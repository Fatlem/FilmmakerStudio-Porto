/**
 * Data contoh. Saat CMS aktif, isinya diganti data dari Studio (lihat src/cms).
 * HALAMAN ABOUT
 * Teks [dalam kurung siku] adalah placeholder. Bagian `approach` adalah draf
 * umum yang aman dipakai, tapi sebaiknya ditulis ulang dengan kata-kata sendiri.
 */
export let about = {
  portrait: { src: '/stills/setfilm-2.webp', alt: 'Operator kamera dari belakang, menghadap set yang diterangi lampu' },

  bio: '[Deskripsi singkat: siapa kamu, film seperti apa yang kamu buat, dan apa yang membuatmu terus membuatnya. Dua atau tiga kalimat sudah cukup.]',

  education: [
    { title: '[Program Studi Perfilman]', place: '[Nama Kampus]', period: '[20XX – 20XX]' },
  ],

  interest: '[Ketertarikan di dunia sinematografi: cahaya, gerak kamera, warna, atau sutradara dan film yang membentuk cara pandangmu.]',

  skills: ['[Directing]', '[Camera Operating]', '[Lighting]', '[Editing]', '[Color Grading]'],

  experience: [
    { title: '[Posisi]', place: '[Judul produksi / rumah produksi]', period: '[20XX]' },
    { title: '[Posisi]', place: '[Judul produksi / rumah produksi]', period: '[20XX]' },
    { title: '[Posisi]', place: '[Judul produksi / rumah produksi]', period: '[20XX]' },
  ],

  software: ['[DaVinci Resolve]', '[Premiere Pro]', '[After Effects]', '[Software lain]'],

  approach: [
    { title: 'Storytelling', image: { src: '/stills/jendela-1.webp' }, text: 'Mulai dari satu pertanyaan: apa yang berubah pada tokohnya? Semua keputusan lain, dari lokasi sampai lensa, menjawab pertanyaan itu.' },
    { title: 'Visual Composition', image: { src: '/stills/koridor-1.webp' }, text: 'Garis, jarak, dan ruang kosong menentukan ke mana mata pergi. Komposisi yang baik sudah bercerita sebelum ada dialog.' },
    { title: 'Cinematography', image: { src: '/stills/lorong-2.webp' }, text: 'Cahaya dipilih karena alasan dalam cerita, lalu dibentuk sampai terasa seperti memang sudah ada di sana.' },
    { title: 'Directing', image: { src: '/stills/setfilm-1.webp' }, text: 'Memberi aktor ruang dan kru arah yang jelas. Persiapan yang matang membuat kejutan di set bisa diterima.' },
    { title: 'Editing', image: { src: '/stills/meja-2.webp' }, text: 'Film ditulis sekali lagi di meja potong. Ritme dicari dari napas adegan, bukan dari panjang durasinya.' },
    { title: 'Visual Storytelling', image: { src: '/stills/laut-2.webp' }, text: 'Kalau sebuah adegan masih dipahami tanpa suara, gambarnya sudah bekerja.' },
  ],
};

export const setAbout = (v) => { about = v; };
