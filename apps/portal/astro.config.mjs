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
      customCss: ['@unison/tokens/fonts', '@unison/tokens/css', './src/styles/portal.css'],
      components: { SocialIcons: './src/components/SiteLinks.astro' },
      pagination: true,
      sidebar: [
        { label: 'Start', items: [{ slug: 'getting-started' }, { slug: 'making-a-kit' }, { slug: 'using-with-ai' }] },
        { label: 'System', items: [{ slug: 'tokens' }, { slug: 'components' }, { slug: 'patterns' }, { slug: 'motion' }, { slug: 'arabic-and-rtl' }] },
        { label: 'Help', items: [{ slug: 'contributing' }, { slug: 'faq' }] },
      ],
    }),
  ],
  vite: {
    server: { fs: { allow: ['../..'] } },
    ssr: { noExternal: ['@base-ui/react', '@hugeicons/react', '@unison/core', '@unison/icons'] },
  },
});
