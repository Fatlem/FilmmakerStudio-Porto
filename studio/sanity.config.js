import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import { CogIcon } from '@sanity/icons/Cog';
import { PlayIcon } from '@sanity/icons/Play';
import { StarIcon } from '@sanity/icons/Star';
import { UserIcon } from '@sanity/icons/User';
import { cms } from '../src/cms/config.js';
import { about } from './schema/about.js';
import { award } from './schema/award.js';
import { film } from './schema/film.js';
import { settings } from './schema/settings.js';

export default defineConfig({
  name: 'default',
  title: 'Lazuardi Fadillah',
  projectId: cms.projectId,
  dataset: cms.dataset,
  basePath: '/studio',
  plugins: [
    structureTool({
      title: 'Konten',
      structure: (S, context) => S.list().title('Konten').items([
        orderableDocumentListDeskItem({ type: 'film', title: 'Film (geser untuk mengurutkan)', icon: PlayIcon, S, context }),
        S.documentTypeListItem('award').title('Achievement').icon(StarIcon),
        S.divider(),
        S.listItem().singleton('aboutPage'),
        S.listItem().singleton('siteSettings'),
      ]),
    }),
  ],
  schema: { types: (prev, context) => [...prev, film(context), award, about, settings] },
  document: {
    singletons: [
      { id: 'aboutPage', documentId: 'aboutPage', schemaType: 'aboutPage', title: 'Halaman About', icon: UserIcon },
      { id: 'siteSettings', documentId: 'siteSettings', schemaType: 'siteSettings', title: 'Pengaturan situs & kontak', icon: CogIcon },
    ],
    productionUrl: async (prev, { document }) => (
      document._type === 'film' && document.slug?.current ? `${window.location.origin}/portfolio/${document.slug.current}` : prev
    ),
  },
});
