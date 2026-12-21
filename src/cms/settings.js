export const settings = (env) => ({
  projectId: env.VITE_SANITY_PROJECT_ID?.trim() || 'bh8pcvnh',
  dataset: env.VITE_SANITY_DATASET?.trim() || 'production',
  apiVersion: '2026-02-01',
  enabled: env.VITE_CMS !== 'off',
});
