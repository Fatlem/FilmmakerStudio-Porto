/**
 * Data contoh. Saat CMS aktif, isinya diganti data dari Sanity (lihat src/cms).
 * IDENTITAS & KONTAK
 * ------------------
 * Semua teks dalam [kurung siku] adalah placeholder. Di halaman, placeholder
 * tampil redup dan tidak pernah dijadikan tautan. Ganti teksnya (tanpa kurung)
 * dan tampilannya otomatis berubah normal.
 */
export let site = {
  brand: 'Lazuardi Fadillah',
  name: 'Lazuardi Fadillah',
  tagline: 'Every Frame Tells a Story.',
  description: 'Portfolio film pendek, dokumenter, sinematografi, dan penyuntingan.',

  // Showreel tanpa suara sebagai latar homepage, mis. '/media/showreel.mp4'.
  // Sarankan 10–20 detik, 1280x720, di bawah 5 MB. Kosong = latar dari still film.
  showreel: '',

  // Video clip berulang di bawah deretan foto homepage.
  clip: '/media/clip-contoh.mp4',

  // Jam di header. Pakai nama zona IANA.
  timezone: 'Asia/Jakarta',
  timezoneLabel: 'WIB',

  contact: {
    email: '[email@domain.com]',
    location: '[Kota, Negara]',
    image: { src: '/stills/punggung-1.webp', alt: 'Seorang pria bermantel gelap berdiri membelakangi kamera di depan dinding ubin', focusY: 0.3 },
  },

  // Gambar lebar di bagian profil homepage
  aboutImage: { src: '/stills/setfilm-1.webp', alt: 'Suasana set film dengan kamera, lampu, dan boom' },

  // url kosong = tampil sebagai placeholder, bukan tautan mati.
  socials: [
    { label: 'Instagram', handle: '[@instagram]', url: '' },
    // WhatsApp: url 'https://wa.me/62xxxxxxxxxxx' (tanpa 0 di depan)
    { label: 'WhatsApp', handle: '[+62 nomor WhatsApp]', url: '' },
    { label: 'Vimeo', handle: '[vimeo.com/nama]', url: '' },
    { label: 'YouTube', handle: '[youtube.com/@nama]', url: '' },
  ],

  // Keterangan kecil di footer. Ubah ke false setelah semua data asli masuk.
  showPlaceholderNotice: true,
  placeholderNotice: 'Still, judul, dan sinopsis di situs ini masih placeholder.',
};

export const nav = [
  { to: '/short-movie', label: 'Short Movie' },
  { to: '/commercial', label: 'Commercial' },
  { to: '/biograph', label: 'Biograph' },
  { to: '/achievement', label: 'Achievement' },
];

export const setSite = (v) => { site = v; };
