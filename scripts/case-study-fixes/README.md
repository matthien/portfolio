# Case study fixes

`scripts/port-case-study.mjs` builds each case study's MDX from the old Next.js
site's data. That data doesn't fully match the live Framer pages, so each case
study can have a file here, named after its old slug (for example
`rocket-pro-notifications.mjs`). The converter applies it on every run.

Make corrections here, not in the generated MDX. Re-running the converter
overwrites the MDX.

Sizes per breakpoint are `[phone, tablet (810px+), desktop (1200px+)]` in px.

```js
export default {
  // Frontmatter the old data doesn't have
  frontmatter: {
    column: 'narrow', // 720px on tablets, 840px from 1440px; default fills the row
    client: 'Rocket Mortgage', // on other pages' "Next project" card
    cardTitle: 'Title on the card',
    tags: ['AI', 'Conversation design'], // chips on the card
    next: 'rocket-pro-notifications', // the "Next project" card; default is the next by order
    nextMax: 840, // cap on the "Next project" card from 1440px
    paragraphGap: 20, // between paragraphs; default 16
    listGap: 20, // above and below a list that runs on from the text around it
  },

  // Curl straight quotes and apostrophes in card text, captions and props,
  // where Framer's copy uses curly ones (Astro already curls them in prose)
  smartQuotes: true,

  // Paragraphs set apart on a grey panel in italics, matched by their start
  notes: ['*ClassPass has both'],

  // Keyed by button label: the space above it in px, where Framer groups it
  // with the block before instead of using the section's gap
  ctas: { 'View Documentation': { above: 32 } },

  // Copy changes: [old text, new text], replaced in the generated MDX. **bold** works.
  text: [['old sentence', 'new sentence']],

  // Leave a block out
  skipBlock: (block, section) => block.kind === 'columns',

  // Section spacing. Framer defaults: padding [32, 32, 48], gap [48, 48, 48].
  sectionDefaults: { gap: [48, 32, 48] }, // this page's usual gap
  sections: {
    // Keyed by the section's eyebrow in the old data ('' for none)
    RESEARCH: { pad: [32, 32, 96] },
    BRIEF: { gap: [24, 32, 48] },
    CONTEXT: { tabletMax: 720 }, // section width cap on tablets only
    PROBLEM: { textMax: 700 }, // eyebrow, heading and text width, where it isn't 800
    SOLUTION: { wideMax: 840 }, // section width cap from 1440px
  },
  // sectionDefaults can also take tabletMax, wideMax and textMax, for every section

  // Definitions with media become feature rows (text beside media). Without
  // media they're headings with descriptions, or with 'terms', bold 16px
  // terms 16px apart. Keyed by the section's eyebrow.
  definitions: { 'NEXT STEPS': 'terms' },

  // Keyed by asset file name (the name in src/assets/work/<slug>/)
  media: {
    'clip.mp4': { panel: true }, // grey panel, 32px padding, 16px corners
    'shot.png': { panel: { padding: 16, radius: 8 } }, // other panel sizes
    'chart.png': { height: 150 }, // fixed height at every width; replaces the ratio
    'tall.png': { ratio: null, tabletHeight: 1430 }, // fixed from 810px, natural on phones
    'wide.png': { ratio: 1.5, fit: 'contain' }, // box ratio (width / height)
    'a.png': { caption: '**Design 1:** All notifications' },
    'b.mp4': { radius: 4 }, // corner radius of the asset itself
    'c.png': { caption: 'Screenshot', labelCaption: true }, // caption as a small grey mono label
    'd.jpg': { ratio: 1.536, max: 840 }, // width cap, centred
    // A box Framer sizes per breakpoint, [phone, tablet, desktop, wide (1440px+)];
    // three items keep desktop's from 1440px. The image is centred in it at
    // `width` (px or a CSS width like '76%') and cut off outside it.
    'e.png': { ratio: null, crop: { height: [null, 633], width: [null, '76.24%', 741.3] } },
    // The image at a fixed size beside the quotes that follow it; `lead`
    // paragraphs of the block stay above
    'f.png': { aside: { lead: 1, width: 344, height: 459 } },
  },

  // Keyed by card title. stack, outline, gap, cols and merge apply to the card's whole row.
  cards: {
    'Web Portal': { icon: 'yes' }, // 'yes' (check) or 'no' (cross)
    Email: { stack: true }, // whether the row stacks on phones
    'Loan Estimate': { outline: true, merge: true, cols: [1, 2, 3] }, // merge the next rows into one grid
    'Turns quote-givers': { gap: 32 },
    'Clarity over cleverness': { above: 16, max: 480 }, // space above the row; card width cap, centred
    'Excessive text styles': { titleMin: 32 }, // title row at least this tall
  },
};
```

The hero's panel height is fixed from 1440px by `heroBandHeight` in the old
data; `band.from: 'desktop'` there fixes it from 1200px instead.

## Hand-built pages

Pages with no old data (Genius) are written by hand in `src/content/work`.
Besides the components above they can use `Steps`, `Compare`, `QuoteCards`,
`Statement`, `Carousel` and `BeforeAfter`, and frontmatter such as
`flushTop`, `heroHeights` and `metaGap`; see each component's header and
`src/content.config.ts`. Group a heading, its text and a block with
`<div class="cs-group">` (16px apart), and stack groups 48px apart in a
`<div class="cs-group loose">`.

## Checking a page against Framer

Compare every text element and image on the live page with localhost at 390,
1000, 1300, 1500 and 1920px wide: position, size, font, weight and colour.
Scroll the live page first so its lazy media loads. Framer's section padding
and gaps differ per section and per breakpoint, so measure them rather than
assume.

The converter lists any fix that matched nothing, so renamed assets or edited
copy don't fail silently.
