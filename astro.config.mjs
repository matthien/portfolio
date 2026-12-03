// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { argv } from 'node:process';

// The Keystatic editor (/keystatic) runs only under `astro dev`. It needs
// server routes, so leaving it out of builds keeps the published site static.
const isDev = argv.includes('dev');

// https://astro.build/config
export default defineConfig({
  site: 'https://www.matthewthien.com',

  redirects: {
    // The Contact page was replaced by the contact links in the sidebar and menu.
    '/contact': '/',
    // Case studies lived at the top level on the old site.
    '/rocket-pro-notifications': '/work/rocket-pro-notifications',
    '/rocket-pro-navigate': '/work/rocket-pro-navigate',
    '/classpass-design-system': '/work/classpass-design-system',
    '/genius': '/work/genius',
  },

  // Code in case studies is plain white on black, as on Framer
  markdown: { syntaxHighlight: false },

  integrations: [mdx(), ...(isDev ? [react(), keystatic()] : [])],
});