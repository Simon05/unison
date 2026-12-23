import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import config from '../../unison.config.json' with { type: 'json' };

const base = process.env.BASE_PATH || '/';

// The docs site. Plain static output in dist/. BASE_PATH puts the site under a folder, for example BASE_PATH=/docs/.
// Links between pages are relative (../tokens/), so they work under any base path.
export default defineConfig({
  site: config.sites.portal,
  base,
  trailingSlash: 'always',
  integrations: [
    react(),
    starlight({
      title: 'Unison',
      description: 'An open design system: one core, many looks.',
      logo: { src: './public/favicon.svg', alt: '' },
      favicon: '/favicon.svg',
      customCss: ['@unison/tokens/fonts', '@unison/tokens/css', './src/styles/portal.css', './src/styles/shell.css'],
      // The frame of the site: a short menu, a quiet top bar and a calm page header.
      components: Object.fromEntries(['PageTitle', 'Pagination', 'Sidebar', 'SiteTitle', 'SocialIcons'].map((n) => [n, `./src/components/overrides/${n}.astro`])),
      // In the page itself, not the stylesheet: the browser checks this before the stylesheet has arrived.
      head: [{ tag: 'style', content: '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }' }],
      pagination: true,
      // Nine rows with Home. What only some people need folds away.
      sidebar: [
        { slug: 'getting-started', label: 'Get started' },
        { slug: 'projects' },
        { slug: 'using-with-ai', label: 'Claude plugin' },
        { slug: 'making-a-kit', label: 'Kits' },
        { slug: 'tokens' },
        { slug: 'components' },
        { label: 'Guidelines', items: [{ slug: 'patterns' }, { slug: 'motion' }, { slug: 'arabic-and-rtl' }] },
        { label: 'Help', items: [{ slug: 'contributing' }, { slug: 'faq', label: 'Questions' }] },
      ],
    }),
  ],
  vite: {
    server: { fs: { allow: ['../..'] } },
    ssr: { noExternal: ['@base-ui/react', '@hugeicons/react', '@unison/core', '@unison/icons'] },
  },
});
