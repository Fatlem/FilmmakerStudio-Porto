/**
 * Alamat CMS. Project ID dan nama dataset bukan rahasia: keduanya memang
 * terlihat di browser. Jangan pernah menaruh token Sanity di project ini.
 */
export const cms = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'bh8pcvnh',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: '2026-02-01',
  // VITE_CMS=off memakai data contoh di src/content (berguna untuk kerja offline)
  enabled: import.meta.env.VITE_CMS !== 'off',
};
