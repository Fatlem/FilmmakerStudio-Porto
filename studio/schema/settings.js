import HomeEditor from '../HomeEditor.jsx';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { CogIcon } from '@sanity/icons/Cog';
import { picture } from './shared.js';

export const settings = defineType({
  name: 'siteSettings', title: 'Pengaturan situs & kontak', type: 'document', icon: CogIcon,
  groups: [{ name: 'identity', title: 'Identitas', default: true }, { name: 'contact', title: 'Kontak' }, { name: 'home', title: 'Homepage' }],
  fields: [
    defineField({ name: 'brand', title: 'Nama di header', type: 'string', group: 'identity', validation: (r) => r.required() }),
    defineField({ name: 'name', title: 'Nama filmmaker', type: 'string', group: 'identity' }),
    defineField({ name: 'tagline', title: 'Tagline', type: 'string', group: 'identity' }),
    defineField({ name: 'showPlaceholderNotice', title: 'Tampilkan keterangan "masih placeholder" di footer', type: 'boolean', group: 'identity', description: 'Matikan setelah semua isi contoh diganti.' }),

    defineField({ name: 'email', title: 'Email', type: 'string', group: 'contact', validation: (r) => r.custom((v) => !v || v.startsWith('[') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? true : 'Format email belum benar.') }),
    defineField({ name: 'location', title: 'Lokasi', type: 'string', group: 'contact' }),
    defineField({
      name: 'socials', title: 'Media sosial & WhatsApp', type: 'array', group: 'contact',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({ name: 'label', title: 'Nama', type: 'string', options: { list: ['Instagram', 'WhatsApp', 'Vimeo', 'YouTube', 'TikTok', 'LinkedIn', 'IMDb'] }, validation: (r) => r.required() }),
          defineField({ name: 'handle', title: 'Teks yang tampil', type: 'string', placeholder: '@namaakun' }),
          defineField({ name: 'url', title: 'Link', type: 'url', description: 'WhatsApp: https://wa.me/62812xxxxxxx (tanpa 0 di depan).', validation: (r) => r.required() }),
        ],
        preview: { select: { title: 'label', subtitle: 'handle' } },
      })],
    }),
    picture('contactImage', 'Gambar halaman Contact', { group: 'contact' }),
    defineField({
      name: 'formEndpoint', title: 'Alamat pengiriman form', type: 'url', group: 'contact',
      description: 'Dari Formspree, mis. https://formspree.io/f/xxxx. Selama kosong, form memberi tahu pengunjung bahwa pesan belum terkirim.',
      validation: (r) => r.uri({ scheme: ['https'] }),
    }),

    defineField({
      name:'homeFilms',title:'Pilihan film beranda',type:'array',group:'home',
      description:'Pilih hingga enam film dan geser untuk mengurutkan. Film pertama menjadi latar jika tidak ada video. Kosongkan untuk memilih otomatis.',
      of:[defineArrayMember({type:'reference',to:[{type:'film'}],options:{disableNew:true}})],
      validation:r=>r.unique().max(6),components:{input:HomeEditor}
    }),
    picture('aboutImage', 'Gambar cadangan jika tidak ada film', { group: 'home' }),
    defineField({ name: 'homeClip', title: 'Video clip homepage', type: 'file', group: 'home', options: { accept: 'video/mp4,video/webm' }, description: 'Latar alternatif jika showreel kosong.' }),
    defineField({ name: 'showreel', title: 'Showreel latar homepage', type: 'file', group: 'home', options: { accept: 'video/mp4,video/webm' }, description: 'Opsional, diputar tanpa suara. 10–20 detik, 1280x720, di bawah 5 MB.' }),
  ],
  preview: { prepare: () => ({ title: 'Pengaturan situs & kontak' }) },
});
