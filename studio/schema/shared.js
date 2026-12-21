import { defineArrayMember, defineField } from 'sanity';

const alt = defineField({
  name: 'alt', title: 'Deskripsi gambar', type: 'string',
  description: 'Satu kalimat tentang isi gambar, untuk pembaca layar dan Google.',
});

/** Gambar dengan crop dan titik fokus. Titik fokus menentukan bagian yang tetap terlihat di layar sempit. */
export const picture = (name, title, extra = {}) => defineField({ name, title, type: 'image', options: { hotspot: true }, fields: [alt], ...extra });

export const pictures = (name, title, extra = {}) => defineField({
  name, title, type: 'array', options: { layout: 'grid' },
  of: [defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [alt] })],
  ...extra,
});

export const history = (name, title, labels, { note, ...extra } = {}) => defineField({
  name, title, type: 'array', ...extra,
  of: [defineArrayMember({
    type: 'object',
    fields: [
      defineField({ name: 'title', title: labels[0], type: 'string', validation: (r) => r.required() }),
      defineField({ name: 'place', title: labels[1], type: 'string' }),
      defineField({ name: 'period', title: 'Tahun', type: 'string', placeholder: '2022 – 2026' }),
      ...(note ? [defineField({ name: 'note', title: note, type: 'text', rows: 2 })] : []),
    ],
    preview: { select: { title: 'title', subtitle: 'place' } },
  })],
});

export const tags = (name, title) => defineField({ name, title, type: 'array', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' } });
