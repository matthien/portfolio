/*
 * Keystatic: a visual editor for the case studies, at /keystatic while the dev
 * server runs. It reads and writes src/content/work/*.mdx directly, so every
 * save is an ordinary file change you can review and commit in git.
 *
 * Each field below mirrors a prop or frontmatter key the site already reads
 * (src/content.config.ts and src/components/case-study/*). Keystatic drops
 * anything it has no field for when it saves, so add new props here too.
 */
import { collection, config, fields } from '@keystatic/core';
import { block, wrapper } from '@keystatic/core/content-components';

/* ---------- shared field helpers ---------- */

const optText = (label: string, description?: string) =>
  fields.text({ label, description });

const optInt = (label: string, description?: string) =>
  fields.integer({ label, description, validation: { isRequired: false } });

const optNum = (label: string, description?: string) =>
  fields.number({ label, description, step: 0.001, validation: { isRequired: false } });

/** [phone, tablet, desktop] in px */
const triple = (label: string, description?: string) =>
  fields.array(fields.integer({ label: 'px', validation: { isRequired: true } }), {
    label,
    description: description ?? 'Three values in px: phone, tablet, desktop. Leave empty for the default.',
    itemLabel: (p) => `${p.value ?? ''}px`,
  });

/** A path to a file in src/assets, e.g. work/genius/03-logistics-home-page.png */
const assetPath = (label = 'File') =>
  fields.text({
    label,
    description: 'Path inside src/assets, e.g. work/genius/03-logistics-home-page.png (images or .mp4)',
    validation: { isRequired: true },
  });

const fit = fields.select({
  label: 'Fit',
  options: [
    { label: 'Default', value: '' },
    { label: 'Cover (crop to fill)', value: 'cover' },
    { label: 'Contain (show whole asset)', value: 'contain' },
  ],
  defaultValue: '',
});

const altText = fields.text({ label: 'Alt text', validation: { isRequired: true } });

/* ---------- body components (src/components/case-study) ---------- */

const components = {
  Section: wrapper({
    label: 'Section',
    description: 'A band of the page. Put an Eyebrow, a heading, text and media inside.',
    schema: {
      pad: triple('Padding above and below'),
      gap: triple('Gap between blocks'),
      tabletMax: optInt('Max width on tablets below 900px (px)'),
      textMax: optInt('Max text width (px)'),
    },
  }),

  Eyebrow: block({
    label: 'Eyebrow',
    description: 'The small label above a section heading.',
    schema: {
      text: fields.text({ label: 'Label', validation: { isRequired: true } }),
      nav: optText('Section nav label', 'Fill in to list this section in the side nav.'),
      rail: optText('Name in the side nav', 'Only if the label above says too little on its own, such as "Part 1".'),
    },
  }),

  Figure: block({
    label: 'Figure (image or video)',
    schema: {
      src: assetPath(),
      alt: altText,
      caption: optText('Caption'),
      labelCaption: fields.checkbox({ label: 'Caption styled as a small grey label' }),
      ratio: optNum('Aspect ratio (width ÷ height)', 'e.g. 1.5 for 3:2. Sizes the box before it loads.'),
      height: optInt('Fixed height (px)'),
      tabletHeight: optInt('Fixed height from 810px wide (px)'),
      fit,
      size: fields.select({
        label: 'Size',
        options: [
          { label: 'Full width', value: 'full' },
          { label: 'Half width, centred', value: 'half' },
        ],
        defaultValue: 'full',
      }),
      max: optInt('Max width (px)'),
      panel: fields.checkbox({ label: 'On a light grey panel' }),
      panelPadding: optInt('Panel padding (px)', 'Default 32'),
      crop: optText(
        'Advanced: per-breakpoint crop (JSON)',
        'Leave alone unless you know you need it.',
      ),
    },
  }),

  FigureRow: block({
    label: 'Figure row',
    description: 'Images side by side.',
    schema: {
      items: fields.array(
        fields.object({
          src: assetPath(),
          alt: altText,
          caption: optText('Caption'),
          ratio: optNum('Aspect ratio (width ÷ height)'),
          fit,
        }),
        { label: 'Images', itemLabel: (p) => p.fields.alt.value || p.fields.src.value },
      ),
      stack: fields.checkbox({ label: 'Stack on phones' }),
    },
  }),

  Graphic: block({
    label: 'Graphic (drawn diagram or cropped screens)',
    schema: {
      name: fields.text({
        label: 'Name',
        description: 'A file in src/components/case-study/graphics, without .astro, e.g. navigate/Journey',
        validation: { isRequired: true },
      }),
      items: fields.array(
        fields.object({
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          body: fields.text({ label: 'Body', multiline: true }),
        }),
        {
          label: 'Words',
          description: 'Only for graphics that take their text from here.',
          itemLabel: (p) => p.fields.title.value,
        },
      ),
    },
  }),

  Feature: block({
    label: 'Feature',
    schema: {
      title: fields.text({ label: 'Title', validation: { isRequired: true } }),
      src: assetPath(),
      alt: altText,
      ratio: optNum('Aspect ratio (width ÷ height)'),
      fit,
    },
  }),

  Carousel: block({
    label: 'Carousel',
    schema: {
      label: fields.text({ label: 'Label', validation: { isRequired: true } }),
      images: fields.array(
        fields.object({ src: assetPath('Image'), alt: altText }),
        { label: 'Slides', itemLabel: (p) => p.fields.alt.value || p.fields.src.value },
      ),
      panel: fields.checkbox({ label: 'On a light grey panel' }),
      height: triple('Height'),
      slideWidth: optInt('Slide width (px)'),
    },
  }),

  Cards: block({
    label: 'Cards',
    schema: {
      items: fields.array(
        fields.object({
          label: optText('Small label'),
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          body: fields.text({ label: 'Body', multiline: true }),
          tint: optText('Background color', 'Hex, e.g. #f4e4da'),
          icon: fields.select({
            label: 'Icon',
            options: [
              { label: 'None', value: '' },
              { label: 'Check (yes)', value: 'yes' },
              { label: 'Cross (no)', value: 'no' },
            ],
            defaultValue: '',
          }),
        }),
        { label: 'Cards', itemLabel: (p) => p.fields.title.value },
      ),
      size: fields.select({
        label: 'Size',
        options: [
          { label: 'Default', value: '' },
          { label: 'Small', value: 'sm' },
          { label: 'Large', value: 'lg' },
        ],
        defaultValue: '',
      }),
      cols: triple('Columns', 'Three numbers: columns on phone, tablet, desktop.'),
      gap: optInt('Gap between cards (px)'),
      max: optInt('Max width (px)'),
      above: optInt('Space above (px)'),
      titleMin: optInt('Min title height (px)'),
      stackMax: optInt('Stack below this width (px)'),
      // Checked by default, as the component stacks unless told not to
      stack: fields.checkbox({ label: 'Stack on phones', defaultValue: true }),
      muted: fields.checkbox({ label: 'Grey body text' }),
      outline: fields.checkbox({ label: 'Outlined' }),
      top: fields.checkbox({ label: 'Align to top' }),
    },
  }),

  Steps: block({
    label: 'Steps',
    schema: {
      items: fields.array(
        fields.object({
          title: fields.text({ label: 'Title', validation: { isRequired: true } }),
          body: fields.text({ label: 'Body', multiline: true }),
        }),
        { label: 'Steps', itemLabel: (p) => p.fields.title.value },
      ),
    },
  }),

  QuoteCards: block({
    label: 'Quote cards',
    schema: {
      items: fields.array(
        fields.object({
          quote: fields.text({ label: 'Quote', multiline: true }),
          by: fields.text({ label: 'By' }),
        }),
        { label: 'Quotes', itemLabel: (p) => p.fields.by.value || p.fields.quote.value },
      ),
    },
  }),

  MediaAside: block({
    label: 'Image with quotes',
    schema: {
      src: assetPath(),
      alt: altText,
      width: fields.integer({ label: 'Image width (px)', validation: { isRequired: true } }),
      height: fields.integer({ label: 'Image height (px)', validation: { isRequired: true } }),
      quotes: fields.array(fields.text({ label: 'Quote', multiline: true }), {
        label: 'Quotes',
        itemLabel: (p) => p.value,
      }),
    },
  }),

  Compare: block({
    label: 'Compare text',
    schema: {
      before: fields.text({ label: 'Before', multiline: true }),
      after: fields.text({ label: 'After', multiline: true }),
      beforeLabel: optText('Before label', 'Default "Original"'),
      afterLabel: optText('After label', 'Default "Rewritten"'),
    },
  }),

  BeforeAfter: block({
    label: 'Before / after images',
    schema: {
      before: fields.object({ src: assetPath(), alt: altText }, { label: 'Before' }),
      after: fields.object({ src: assetPath(), alt: altText }, { label: 'After' }),
    },
  }),

  Statement: block({
    label: 'Statement',
    schema: {
      label: fields.text({ label: 'Label', validation: { isRequired: true } }),
      text: fields.text({ label: 'Statement', multiline: true, validation: { isRequired: true } }),
    },
  }),

  Callout: wrapper({
    label: 'Callout (red panel)',
    schema: {},
  }),

  Cta: block({
    label: 'Button link',
    schema: {
      label: fields.text({ label: 'Label', validation: { isRequired: true } }),
      href: fields.url({ label: 'Link', validation: { isRequired: true } }),
      above: optInt('Space above (px)'),
    },
  }),
};

/* ---------- the collection ---------- */

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Portfolio' } },
  collections: {
    work: collection({
      label: 'Case studies',
      path: 'src/content/work/*',
      slugField: 'title',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['title', 'order'],
      schema: {
        title: fields.slug({
          name: { label: 'Title', description: 'Used on the homepage card.' },
          slug: { label: 'URL slug', description: 'The page lives at /work/<slug>.' },
        }),
        heading: optText('Page headline', 'Defaults to Title.'),
        pageTitle: optText('Browser tab title'),
        tag: fields.text({ label: 'Homepage tag', validation: { isRequired: true } }),
        order: fields.integer({ label: 'Order on homepage', validation: { isRequired: true } }),

        // Homepage card
        cover: optText('Cover image', 'Relative to this file, e.g. ../../assets/home/images/genius.png'),
        coverAlt: optText('Cover alt text'),
        hoverVideo: optText('Hover video', 'Path inside src/assets, e.g. home/videos/genius.mp4'),
        shareCrop: fields.select({
          label: 'Share image crop',
          description: 'Which part of the cover to keep when it is cropped to 1200x630 for link previews.',
          options: [
            { label: 'Center (default)', value: '' },
            { label: 'Top', value: 'top' },
          ],
          defaultValue: '',
        }),
        link: fields.url({ label: 'External link', description: 'Only for work written up elsewhere. Disables the case study page.' }),

        // Meta row
        readTime: optText('Read time', 'e.g. "9m read". Worked out automatically if empty.'),
        wordCount: optText('Word count', 'e.g. "960 words". Worked out automatically if empty.'),
        role: optText('Role'),
        tools: optText('Tools'),
        timeline: optText('Timeline'),
        team: optText('Team'),
        metaGap: optInt('Meta row gap on phones (px)'),

        // Hero
        heroImage: optText('Hero image', 'Relative to this file, e.g. ../../assets/work/genius/01-hero.png'),
        heroAlt: optText('Hero alt text'),
        heroFront: optText('Hero cut-out panel', 'Shown whole on the backdrop. The hero image is what opens on click.'),
        heroBackdrop: optText('Hero backdrop', 'Gradient behind the cut-out panel.'),
        heroBand: optText('Hero panel color', 'Hex. Leave empty for a bare full-width image.'),
        heroBandHeight: optInt('Hero panel height from 1440px (px)'),
        heroBandFrom: fields.select({
          label: 'Hero panel fixed height starts at',
          options: [
            { label: '1440px (default)', value: '' },
            { label: '1200px', value: 'desktop' },
          ],
          defaultValue: '',
        }),
        heroHeights: triple('Bare hero image height'),
        heroVideo: optText('Hero video', 'Path inside src/assets. Replaces the hero image.'),
        heroRatio: optNum('Hero video ratio (width ÷ height)'),
        heroEmbed: fields.url({ label: 'Hero YouTube embed URL' }),
        heroEmbedTitle: optText('Hero embed title'),
        heroCta: fields.object(
          {
            label: optText('Button label', 'Leave both empty for no button.'),
            href: optText('Button link'),
          },
          { label: 'Button under the meta row' },
        ),

        // Layout
        paragraphGap: optInt('Space between paragraphs (px)', 'Default 16'),
        listGap: optInt('Space around lists (px)'),

        // Home card and sidebar
        client: optText('Client (shown on the Home card on hover)'),
        navTitle: optText('Short name in the sidebar', 'Under Work. Defaults to the title; keep it to one line.'),

        content: fields.mdx({
          label: 'Content',
          extension: 'mdx',
          components,
        }),
      },
    }),
  },
});
