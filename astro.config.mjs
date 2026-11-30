import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://zes-z.github.io',
  base: '/SimpleMe',

  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },

  vite: {
    // PDF.js is loaded only by the résumé page; avoid stale optimized-dependency URLs after HMR.
    optimizeDeps: { exclude: ['pdfjs-dist'] },
  },

  compressHTML: true,
  devToolbar: { enabled: false },

  build: {
    inlineStylesheets: 'auto',
  },
});
