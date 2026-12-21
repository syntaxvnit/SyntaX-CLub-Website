import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: 'https://syntaxvnit.vercel.app',
  integrations: [sitemap(), react()],
  output: 'static',
  devToolbar: {
    enabled: false,
  },
  build: {
    format: 'directory'
  },
  vite: {
    optimizeDeps: {
      include: ['react-dom/client'],
    },
    plugins: [tailwindcss()],
  },
});