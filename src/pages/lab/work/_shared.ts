/*
 * Shared data for the Work grid card prototypes in this folder. Every
 * variant shows the real work entries in the Home grid's two columns, so
 * only the card's interaction differs. Files starting with "_" are not routes.
 */
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import { videoUrl } from '../../../lib/videos';

export const variants = [
  {
    slug: 'reveal',
    name: 'Quiet caption',
    summary: 'The thumbnail stands alone. On hover, the title and tag wipe in underneath it.',
  },
  {
    slug: 'tags',
    name: 'Tags in the frame',
    summary: "The title stays under the thumbnail. On hover, the project's tags wipe in as labels inside it.",
  },
  {
    slug: 'title-frame',
    name: 'Title in the frame',
    summary:
      'No caption. On hover, the tags and then the title wipe in as labels inside the thumbnail, tags above the title.',
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    summary:
      "No caption. On hover, a panel slides up over the bottom of the thumbnail with the title, the case study's headline and its tags.",
  },
  {
    slug: 'swap',
    name: 'Title swap',
    summary:
      "The caption stays. On hover it rolls over: the title becomes the case study's headline, and the tag becomes the client and timeline.",
  },
  {
    slug: 'cursor',
    name: 'Cursor caption',
    summary: 'Thumbnails only. The label that follows the cursor carries the title and tags.',
  },
] as const;

export type Variant = (typeof variants)[number]['slug'];

export interface CardData {
  href: string;
  external: boolean;
  title: string;
  /** The case study's own headline, or the title where there is none. */
  headline: string;
  tag: string;
  tags: string[];
  /** The company or kind of project, and whether the card opens another site. */
  meta: string[];
  cover?: ImageMetadata;
  hoverVideo?: string;
}

export async function loadCards(): Promise<CardData[]> {
  const work = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
  return work.map(({ id, data }) => ({
    href: data.link ?? `/work/${id}`,
    external: Boolean(data.link),
    title: data.title,
    headline: data.heading ?? data.title,
    tag: data.tag,
    tags: data.tags ?? [data.tag],
    meta: [data.client ?? 'Personal project', data.link && 'External'].filter(
      (value): value is string => Boolean(value),
    ),
    cover: data.cover,
    hoverVideo: data.hoverVideo && videoUrl(data.hoverVideo),
  }));
}
