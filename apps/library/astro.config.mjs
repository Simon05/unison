import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import config from '../../unison.config.json' with { type: 'json' };

// The Library site. Pieces live in the top-level library/ folder; this app only shows them.
// Plain static output in dist/. BASE_PATH puts the site under a folder, for example BASE_PATH=/library/.
export default defineConfig({
  site: config.sites.library,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [react()],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: {
    server: { fs: { allow: ['../..'] } },
    // Pieces sit outside this app: make them use this app's single copy of each library.
    resolve: { dedupe: ['react', 'react-dom', '@base-ui/react', '@hugeicons/react', '@hugeicons/core-free-icons', '@unison/core', '@unison/icons'] },
    ssr: { noExternal: ['@base-ui/react', '@hugeicons/react', '@unison/core', '@unison/icons'] },
  },
});
