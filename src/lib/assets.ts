/*
 * Case study images in src/assets/work. MDX refers to them by path relative
 * to src/assets, the same way hoverVideo does, so pages need no imports.
 */
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>(
  '../assets/work/**/*.{png,jpg,jpeg,webp,avif,gif}',
  { eager: true, import: 'default' },
);

/** An image in src/assets/work, ready for <Image>. Fails the build if the file is missing. */
export function imageAsset(path: string): ImageMetadata {
  const image = images[`../assets/${path}`];
  if (!image) throw new Error(`Image not found: src/assets/${path}`);
  return image;
}
