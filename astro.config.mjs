import { defineConfig } from 'astro/config';
import remarkDirective from 'remark-directive';
import remarkCallouts from './src/plugins/remark-callouts.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://zes-z.github.io',
  base: '/SimpleMe',

  markdown: {
    remarkPlugins: [remarkDirective, remarkCallouts],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },

  vite: {
    optimizeDeps: {
      include: ['micromark'],
      exclude: ['pdfjs-dist'],
    },
  },

  compressHTML: true,
  devToolbar: { enabled: false },

  build: {
    inlineStylesheets: 'auto',
  },
});
