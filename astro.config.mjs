// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://matthewthien.com',

  redirects: {
    // The Contact page was replaced by the contact links in the sidebar and menu.
    '/contact': '/',
    // Case studies lived at the top level on the old site.
    '/rocket-pro-notifications': '/work/rocket-pro-notifications',
    '/rocket-pro-navigate': '/work/rocket-pro-navigate',
  },

  // Code in case studies is plain white on black, as on Framer
  markdown: { syntaxHighlight: false },

  integrations: [mdx()],
});