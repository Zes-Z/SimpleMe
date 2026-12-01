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
    // Keep lazy imports fresh and preserve the player's relative CSS/cover URLs.
    optimizeDeps: {
      include: ['micromark'],
      exclude: ['pdfjs-dist', 'zsplayer'],
    },
  },

  compressHTML: true,
  devToolbar: { enabled: false },

  build: {
    inlineStylesheets: 'auto',
  },
});
