import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * The Keystatic editor writes blank fields as "", null, [] or an object of
 * blanks. Treat those as left out, so the schema below sees the same data
 * as hand-written frontmatter.
 */
function dropBlanks(value: unknown): unknown {
  if (value === '' || value === null) return undefined;
  if (Array.isArray(value)) return value.length ? value : undefined;
  if (typeof value === 'object' && !(value instanceof Date)) {
    const out = Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .map(([k, v]) => [k, dropBlanks(v)])
        .filter(([, v]) => v !== undefined),
    );
    return Object.keys(out).length ? out : undefined;
  }
  return value;
}

const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: ({ image }) =>
    z.preprocess((data) => dropBlanks(data) ?? {}, z.object({
      title: z.string(),
      tag: z.string(),
      /** Optional path to an image in src/assets, relative to the markdown file. */
      cover: image().optional(),
      /**
       * Optional muted MP4 that plays over the cover when the homepage card is
       * hovered. Path relative to src/assets, e.g. "home/videos/thoughtscape.mp4".
       */
      hoverVideo: z.string().optional(),
      /** Keep the top of the cover, not the center, when it is cropped for link previews. */
      shareCrop: z.enum(['top']).optional(),
      /** Alt text for the cover, when the case study page shows it as its hero. */
      coverAlt: z.string().optional(),
      /** The case study page's own headline. Defaults to `title`, which the homepage card uses. */
      heading: z.string().optional(),
      /** Browser tab title, used as is (matches the live Framer site). Defaults to `Matthew Thien — title`. */
      pageTitle: z.string().optional(),
      /** Shown above the headline, e.g. "8m read" and "882 words". Worked out from the text if left out. */
      readTime: z.string().optional(),
      wordCount: z.string().optional(),
      /** Image in the colored panel below the headline. Falls back to `cover`. */
      heroImage: image().optional(),
      heroAlt: z.string().optional(),
      /** The panel's color. Without one the image runs bare at full width. */
      heroBand: z.string().optional(),
      /** The panel's fixed height in px from 1440px wide up. Below that the image sets it. */
      heroBandHeight: z.number().int().optional(),
      /** "desktop" fixes the panel's height from 1200px instead of 1440px. */
      heroBandFrom: z.enum(['desktop']).optional(),
      /**
       * A bare hero image's height in px, [phone, tablet, desktop], where
       * Framer fixes it; the image is cropped to fill.
       */
      /** Drop the 64px above the headline, as some Framer case studies do. */
      flushTop: z.boolean().optional(),
      heroHeights: z.tuple([z.number(), z.number(), z.number()]).optional(),
      /**
       * A video in place of the hero image: a YouTube embed URL, on a light grey
       * panel. Its height steps at each breakpoint, as on Framer.
       */
      heroEmbed: z.string().url().optional(),
      heroEmbedTitle: z.string().optional(),
      /** A muted looping video in place of the hero image, path relative to src/assets. */
      heroVideo: z.string().optional(),
      /** The hero video's width / height, so its box is sized before it loads. */
      heroRatio: z.number().optional(),
      /** A full-width pill link under the meta row. */
      heroCta: z.object({ label: z.string(), href: z.string().url() }).optional(),
      /** The case study the "Next project" card links to. Defaults to the next by `order`. */
      next: z.string().optional(),
      /** Width cap in px on the "Next project" card from 1440px wide. */
      nextMax: z.number().int().optional(),
      /**
       * Body column width. "fill" (the default) runs it the full row. "narrow"
       * is 720px on tablets and 840px from 1440px, as some Framer case studies are.
       */
      column: z.enum(['fill', 'narrow']).optional(),
      /**
       * The page's usual gap between blocks in a section, [phone, tablet,
       * desktop] in px, where it isn't Framer's usual 48. The converter sets
       * each section's own gap; this one is for the "Next project" section.
       */
      sectionGap: z.tuple([z.number(), z.number(), z.number()]).optional(),
      /** Space between consecutive paragraphs in px. Framer's usual is 16. */
      paragraphGap: z.number().int().optional(),
      /** Space in px above and below a list that runs on from the text around it. */
      listGap: z.number().int().optional(),
      /** Client line on the "Next project" card, e.g. "Rocket Mortgage". */
      client: z.string().optional(),
      /** Title on other pages' "Next project" card. Defaults to `heading`, then `title`. */
      cardTitle: z.string().optional(),
      /** Chips on the "Next project" card. Defaults to `tag`. */
      tags: z.array(z.string()).optional(),
      /**
       * An outside page the homepage card opens in a new tab, for work
       * written up elsewhere. Such entries get no case study page.
       */
      link: z.string().url().optional(),
      /** Sort order in the grid, lowest first. */
      order: z.number().int(),
      /** Meta row on the case study page. Any that are left out are not shown. */
      role: z.string().optional(),
      tools: z.string().optional(),
      /** Space in px between the meta groups on phones, where it isn't 24. */
      metaGap: z.number().int().optional(),
      timeline: z.string().optional(),
      team: z.string().optional(),
    })),
});

export const collections = { work };
