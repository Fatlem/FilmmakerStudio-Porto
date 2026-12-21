import { defineArrayMember, defineField, defineType } from 'sanity';
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list';
import { PlayIcon } from '@sanity/icons/Play';
import { categories } from '../../src/content/projects.js';
import { parseVideo } from '../../src/lib/utils.js';
import { picture, pictures } from './shared.js';

export const film = () => defineType({
  name: 'film', title: 'Film', type: 'document', icon: PlayIcon,
  orderings: [orderRankOrdering],
  groups: [
    { name: 'main', title: 'Utama', default: true },
    { name: 'media', title: 'Gambar & video' },
    { name: 'credits', title: 'Kredit' },
    { name: 'bts', title: 'Behind the scenes' },
  ],
  fields: [
    orderRankField({ type: 'film' }),
    defineField({ name: 'title', title: 'Judul film', type: 'string', group: 'main', validation: (r) => r.required().error('Judul wajib diisi.') }),
    defineField({
      name: 'slug', title: 'Alamat halaman', type: 'slug', group: 'main', options: { source: 'title', maxLength: 80 },
      description: 'Klik Generate setelah mengisi judul. Jangan diubah setelah link-nya dibagikan.',
      validation: (r) => r.required().error('Klik Generate untuk membuat alamat halaman.'),
    }),
    defineField({
      name: 'section', title: 'Tampil di halaman', type: 'string', group: 'main',
      options: { list: [{ title: 'Short Movie', value: 'short' }, { title: 'Commercial', value: 'commercial' }], layout: 'radio', direction: 'horizontal' },
      description: 'Kosong = mengikuti kategori: Commercial Video, Music Video, dan Videography masuk Commercial, sisanya Short Movie.',
    }),
    defineField({ name: 'category', title: 'Kategori', type: 'string', group: 'main', options: { list: categories }, validation: (r) => r.required().error('Pilih satu kategori.') }),
    defineField({ name: 'year', title: 'Tahun produksi', type: 'string', group: 'main', placeholder: '2026' }),
    defineField({ name: 'duration', title: 'Durasi', type: 'string', group: 'main', placeholder: '12:30' }),
    defineField({ name: 'genre', title: 'Genre', type: 'string', group: 'main' }),
    defineField({ name: 'role', title: 'Posisimu di produksi ini', type: 'string', group: 'main', placeholder: 'Director' }),
    defineField({ name: 'synopsis', title: 'Sinopsis', type: 'text', rows: 5, group: 'main' }),
    defineField({ name: 'featured', title: 'Prioritaskan di beranda otomatis', type: 'boolean', group: 'main', initialValue: false, description: 'Berlaku jika pilihan manual di Pengaturan situs kosong.' }),

    picture('poster', 'Gambar utama', { group: 'media', description: 'Mendatar 16:9, lebar minimal 1600 px. Dipakai di homepage dan kartu video.', validation: (r) => r.required().error('Film tanpa gambar utama tidak ditampilkan di situs.') }),
    defineField({
      name: 'previewClip', title: 'Klip pratinjau otomatis', type: 'file', group: 'media',
      options: { accept: 'video/mp4,video/webm' },
      description: 'Klip 16:9 tanpa suara, 5–12 detik untuk beranda, arsip, dan detail. Untuk film YouTube atau Vimeo, unggah cuplikan di sini.',
    }),
    defineField({
      name: 'trailerUrl', title: 'Link film', type: 'url', group: 'media', description: 'YouTube atau Vimeo. Diputar saat kartu film diklik.',
      validation: (r) => r.custom((v) => !v || parseVideo(v) ? true : 'Link ini tidak dikenali. Pakai link video YouTube atau Vimeo.'),
    }),
    defineField({
      name: 'trailerFile', title: 'Atau unggah file video', type: 'file', group: 'media', options: { accept: 'video/mp4,video/webm' },
      description: 'Hanya dipakai bila link film kosong. YouTube/Vimeo lebih hemat kuota.',
    }),
    pictures('stills', 'Galeri still film', { group: 'media', description: 'Tarik banyak file sekaligus ke sini. Geser untuk mengurutkan.' }),

    defineField({ name: 'director', title: 'Director', type: 'string', group: 'credits' }),
    defineField({ name: 'dop', title: 'Cinematographer / DOP', type: 'string', group: 'credits' }),
    defineField({ name: 'editor', title: 'Editor', type: 'string', group: 'credits' }),
    defineField({
      name: 'crew', title: 'Kru lainnya', type: 'array', group: 'credits',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'role', title: 'Posisi', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'name', title: 'Nama', type: 'string', validation: (r) => r.required() }),
        ],
        preview: { select: { title: 'name', subtitle: 'role' } },
      })],
    }),

    defineField({ name: 'btsNote', title: 'Catatan produksi', type: 'text', rows: 4, group: 'bts' }),
    pictures('btsImages', 'Foto di balik layar', { group: 'bts' }),
  ],
  preview: {
    select: { title: 'title', category: 'category', year: 'year', media: 'poster' },
    prepare: ({ title, category, year, media }) => ({ title, subtitle: [category, year].filter(Boolean).join(' · '), media }),
  },
});
