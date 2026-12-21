import { defineField, defineType } from 'sanity';
import { StarIcon } from '@sanity/icons/Star';
import { picture } from './shared.js';

export const award = defineType({
  name: 'award', title: 'Achievement', type: 'document', icon: StarIcon,
  fields: [
    defineField({ name: 'award', title: 'Nama penghargaan', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'festival', title: 'Festival / penyelenggara', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'year', title: 'Tahun', type: 'string', validation: (r) => r.required().regex(/^\d{4}$/).error('Isi empat angka, mis. 2026.') }),
    defineField({ name: 'film', title: 'Film', type: 'reference', to: [{ type: 'film' }], description: 'Pilih bila filmnya ada di situs ini.' }),
    defineField({ name: 'filmTitle', title: 'Judul film', type: 'string', hidden: ({ document }) => !!document?.film, description: 'Isi bila filmnya tidak ada di daftar.' }),
    picture('image', 'Dokumentasi atau sertifikat'),
  ],
  orderings: [{ title: 'Tahun terbaru', name: 'year', by: [{ field: 'year', direction: 'desc' }] }],
  preview: { select: { title: 'award', subtitle: 'festival', media: 'image' } },
});
