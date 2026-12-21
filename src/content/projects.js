/**
 * Data contoh. Saat CMS aktif, isinya diganti data dari Studio (lihat src/cms).
 * DAFTAR KARYA
 * ------------
 * Satu objek = satu film = satu halaman detail di /portfolio/<slug>.
 * Urutan di sini adalah urutan tampil di carousel, Short Movie, dan Commercial.
 *
 *  slug      alamat halaman, huruf kecil dan tanda hubung
 *  category  salah satu dari `categories`
 *  poster    gambar utama 16:9. Taruh file di /public/media lalu tulis '/media/nama.jpg'
 *  video     tautan YouTube / Vimeo, atau file '/media/film.mp4'. Kosong = "belum tersedia"
 *  focusX    titik penting gambar saat dipotong sempit, 0 = kiri, 1 = kanan
 *  featured  true = muncul di Selected Works pada homepage
 *
 * Judul dan sinopsis di bawah adalah placeholder. Nama kru, tahun, durasi, dan
 * genre sengaja belum diisi.
 */
export const categories = [
  'Short Film',
  'Documentary Film',
  'Cinematography',
  'Videography',
  'Commercial Video',
  'Video Editing',
  'Music Video',
];

/** Halaman tempat film tampil: pilihan di CMS, atau ditebak dari kategorinya. */
const COMMERCIAL = ['Commercial Video', 'Music Video', 'Videography'];
export const sectionOf = (p) => p.section || (COMMERCIAL.includes(p.category) ? 'commercial' : 'short');
export const sectionPath = (p) => (sectionOf(p) === 'commercial' ? '/commercial' : '/short-movie');
export const detailPath = (p) => `${sectionPath(p)}/${p.slug}`;
export const inSection = (s) => projects.filter((p) => sectionOf(p) === s);

const blank = {
  year: '20XX',
  duration: '00:00',
  genre: '[Genre]',
  role: '[Role]',
  video: '',
  focusX: 0.5,
  featured: false,
  credits: {
    director: '[Nama Director]',
    dop: '[Nama DOP]',
    editor: '[Nama Editor]',
    crew: [
      { role: 'Producer', name: '[Nama Producer]' },
      { role: 'Sound', name: '[Nama Sound]' },
      { role: 'Art Director', name: '[Nama Art Director]' },
    ],
  },
  behindTheScenes: {
    note: '[Catatan produksi: lokasi, hari syuting, alat, atau keputusan visual yang menarik.]',
    images: [
      { src: '/stills/setfilm-1.webp', alt: 'Suasana set film dengan kamera, lampu, dan boom' },
      { src: '/stills/setfilm-3.webp', alt: 'Operator kamera menyiapkan kamera di set' },
    ],
  },
};

const stills = (id, ...alts) => alts.map((alt, i) => ({ src: `/stills/${id}-${i + 1}.webp`, alt }));

const film = (id, data, alts) => {
  const images = stills(id, ...alts);
  return { ...blank, ...data, poster: images[0].src, posterAlt: images[0].alt, stills: images };
};

export let projects = [
  film('lorong', {
    slug: 'lorong-hujan',
    title: 'Lorong Hujan',
    category: 'Short Film',
    featured: true,
    synopsis: 'Malam, hujan baru reda. Seseorang berjalan menyusuri lorong yang ia kenal, menuju lampu yang belum pernah menyala sebelumnya.',
  }, [
    'Sosok berpayung berjalan di lorong basah menuju lampu mobil',
    'Sosok berpayung dari sudut rendah, aspal memantulkan cahaya kota',
    'Sosok berpayung dari dekat, lampu jalan kabur di belakangnya',
  ]),
  film('laut', {
    slug: 'pulang-melaut',
    title: 'Pulang Melaut',
    category: 'Documentary Film',
    featured: true,
    focusX: 0.36,
    synopsis: 'Satu perahu, satu lentera, dan jam-jam terakhir sebelum matahari naik. Sebuah catatan tentang pulang.',
  }, [
    'Nelayan berdiri di perahu kecil dengan lentera saat fajar',
    'Perahu kecil di tengah laut luas di bawah matahari terbit',
    'Nelayan memegang galah di atas perahu',
  ]),
  film('koridor', {
    slug: 'koridor-tiga',
    title: 'Koridor Tiga',
    category: 'Cinematography',
    featured: true,
    synopsis: 'Studi cahaya di satu koridor panjang: neon yang setengah mati, lantai yang memantul, dan satu pintu yang terlalu terang.',
  }, [
    'Siluet di ujung koridor panjang dengan cahaya jingga',
    'Siluet di koridor dilihat dari lantai yang mengilap',
    'Siluet dari belakang menghadap pintu bercahaya',
  ]),
  film('jendela', {
    slug: 'jendela-timur',
    focusX: 0.55,
    title: 'Jendela Timur',
    category: 'Short Film',
    featured: true,
    synopsis: 'Setiap pagi ia berdiri di jendela yang sama. Pagi ini ada yang berbeda di luar sana, dan hanya ia yang melihatnya.',
  }, [
    'Perempuan berdiri menghadap jendela besar di kamar gelap',
    'Kursi kosong dan perempuan di dekat jendela, dari sudut rendah',
    'Perempuan dari belakang menatap keluar jendela',
  ]),
  film('panggung', {
    slug: 'panggung-merah',
    title: 'Panggung Merah',
    category: 'Music Video',
    synopsis: 'Sebuah lagu, satu kali ambil, dan dinding lampu yang bernapas mengikuti ketukannya.',
  }, [
    'Band tampil di depan dinding lampu panggung',
    'Vokalis di mikrofon dengan lampu panggung di belakangnya',
    'Vokalis dari dekat, lampu panggung menjadi bokeh',
  ]),
  film('kabut', {
    slug: 'di-atas-kabut',
    title: 'Di Atas Kabut',
    category: 'Videography',
    focusX: 0.66,
    synopsis: 'Menunggu gunung membuka diri. Perjalanan menuju satu bukit untuk merekam satu menit cahaya.',
  }, [
    'Videografer dan kamera di punggung bukit menghadap gunung berkabut',
    'Videografer di samping tripod, gunung di kejauhan',
    'Puncak gunung di atas lapisan kabut',
  ]),
  film('amber', {
    slug: 'amber',
    title: 'Amber',
    category: 'Commercial Video',
    synopsis: 'Film produk tanpa dialog: kaca, cairan, batu basah, dan satu sumber cahaya yang bergerak perlahan.',
  }, [
    'Botol kaca berisi cairan amber di atas batu basah',
    'Botol kaca dari sudut rendah dengan garis cahaya di tepinya',
    'Detail bahu botol kaca dan tutupnya',
  ]),
  film('warung', {
    slug: 'warung-malam',
    focusX: 0.48,
    title: 'Warung Malam',
    category: 'Documentary Film',
    synopsis: 'Satu lampu neon di pinggir jalan gelap. Siapa saja yang singgah, dan apa yang mereka ceritakan sambil menunggu kopi.',
  }, [
    'Warung kecil menyala di tengah malam di antara pohon kelapa',
    'Pembeli duduk di depan warung, penjual di balik meja',
    'Penjual warung di balik deretan stoples',
  ]),
  film('meja', {
    slug: 'meja-potong',
    title: 'Meja Potong',
    category: 'Video Editing',
    synopsis: 'Reel penyuntingan: ritme, jeda, dan potongan yang tidak terasa sebagai potongan.',
  }, [
    'Editor bekerja di depan dua monitor di ruang gelap',
    'Editor dari samping, layar memantulkan cahaya ke meja',
    'Tangan di atas keyboard di depan monitor',
  ]),
  film('bioskop', {
    slug: 'baris-kosong',
    focusX: 0.55,
    title: 'Baris Kosong',
    category: 'Short Film',
    synopsis: 'Pemutaran terakhir di bioskop yang akan ditutup. Penontonnya satu orang, dan ia sudah hafal seluruh dialognya.',
  }, [
    'Satu penonton di antara kursi merah kosong, proyektor menyala di belakang',
    'Layar putih bioskop dilihat dari kursi belakang',
    'Penonton tunggal di kursi merah dari samping',
  ]),
];

export const getProject = (slug) => projects.find((p) => p.slug === slug);

const neighbor = (slug, step) => {
  const list = inSection(sectionOf(getProject(slug)));
  return list[(list.findIndex((p) => p.slug === slug) + step + list.length) % list.length];
};
export const getNextProject = (slug) => neighbor(slug, 1);
export const getPrevProject = (slug) => neighbor(slug, -1);

/** Kredit yang terisi, sebagai pasangan [peran, nama]. */
export const creditsOf = ({ credits: c, role }) => [
  ['Directed by', c.director], ['Cinematography by', c.dop], ['Edit', c.editor],
  ...c.crew.map((x) => [x.role, x.name]), ['Role', role],
].filter(([, name]) => name);

export const setProjects = (v) => { projects = v; };
