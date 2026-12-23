/*
 * The attributes that make a case study image open in the lightbox
 * (components/case-study/Lightbox.astro). Spread them on an <Image>:
 *
 *   <Image src={asset} alt={alt} {...await zoomable(asset, alt)} />
 */
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

/** Widest copy the lightbox loads: sharp on a large screen, still a reasonable download. */
const MAX_WIDTH = 2400;

/** An image without alt text is decoration, so it gets no attributes and stays a plain image. */
export async function zoomable(src: ImageMetadata, alt: string) {
  if (!alt) return {};
  const width = Math.min(src.width, MAX_WIDTH);
  const full = await getImage({ src, width });
  return {
    'data-zoom-src': full.src,
    'data-zoom-width': width,
    'data-zoom-height': Math.round((width * src.height) / src.width),
  };
}
