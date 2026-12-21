import { defineArrayMember, defineField, defineType } from 'sanity';
import { UserIcon } from '@sanity/icons/User';
import { history, picture, tags } from './shared.js';

export const about = defineType({
  name: 'aboutPage', title: 'Halaman About', type: 'document', icon: UserIcon,
  fields: [
    picture('portrait', 'Foto profil'),
    defineField({ name: 'bio', title: 'Deskripsi singkat', type: 'text', rows: 5, description: 'Tampil juga di homepage. Dua atau tiga kalimat cukup.' }),
    defineField({ name: 'interest', title: 'Ketertarikan di sinematografi', type: 'text', rows: 4 }),
    history('education', 'Pendidikan', ['Program studi', 'Kampus']),
    history('experience', 'Pengalaman produksi', ['Posisi', 'Judul produksi / rumah produksi'], { note: 'Keterangan singkat (opsional)', description: 'Tampil sebagai timeline di homepage dan di halaman Biograph. Geser untuk mengurutkan.' }),
    tags('skills', 'Keahlian'),
    tags('software', 'Software'),
    defineField({
      name: 'approach', title: 'My creative approach', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'title', title: 'Judul', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'text', title: 'Penjelasan', type: 'text', rows: 3 }),
          picture('image', 'Gambar'),
        ],
        preview: { select: { title: 'title', subtitle: 'text', media: 'image' } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Halaman About' }) },
});
