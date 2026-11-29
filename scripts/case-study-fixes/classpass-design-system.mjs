/*
 * ClassPass (Hercules design system): where the old site's data differs from
 * the live Framer page (matthewthien.com/classpass-design-system), measured
 * 2026-11-28 at 390, 1000, 1300, 1500 and 1920px wide, and at the edges of
 * each breakpoint.
 *
 * Several images sit in boxes Framer sizes separately at each breakpoint,
 * often taller or shorter than the image, so they're `crop`s (see
 * Figure.astro). Each is the image as Framer draws it: Framer's own image
 * boxes are bigger than the drawn image, which is letterboxed inside.
 */
export default {
  frontmatter: {
    client: 'Coursework',
    cardTitle: 'Building an unofficial design system for ClassPass',
    tags: ['Design system', 'Product design'],
    // Live's "Next project" card here is Notifications, not the next by order
    next: 'rocket-pro-notifications',
    nextMax: 840,
    // Paragraphs sit 20px apart, and the Token System list 20px from the
    // text above and below it
    paragraphGap: 20,
    listGap: 20,
  },

  // Framer's copy here uses curly quotes and apostrophes
  smartQuotes: true,

  // The body fills the row up to 1440px, then every section is 840px
  sectionDefaults: { wideMax: 840 },
  sections: {
    // The first three sections' text is 700px wide from 810px, not 800.
    // On tablets Framer nests Context's text and image in padded blocks, so
    // the section has 64px above and below and the image sits 112px under
    // the text.
    CONTEXT: { textMax: 700, pad: [32, 64, 48], gap: [48, 112, 48] },
    PROBLEM: { textMax: 700 },
    SOLUTION: { textMax: 700 },
  },

  // The footnote under Part 1 sits on a grey panel, in italics
  notes: ['*ClassPass has both'],

  // Part 2's button is grouped with the image above it, 8px under it;
  // Documentation's sits 32px under the video
  ctas: {
    'Explore Hercules Design System': { above: 8 },
    'View Documentation': { above: 32 },
  },

  media: {
    // Captions set as labels, 8px under the screenshots
    '05-identifying-the-problem-screenshot-of-the-typography-styles-we-found.png': {
      caption: 'Screenshot of the typography styles we found',
      labelCaption: true,
    },
    '06-identifying-the-problem-screenshot-of-the-button-styles-we-found.png': {
      caption: 'Screenshot of the button styles we found',
      labelCaption: true,
    },
    // 140px tall at every width, cropped
    '02-context-classpass-and-mindbody-merged.png': { height: 140 },
    // Solution and Documentation: the walkthrough on a grey panel
    'hercules-walkthrough.mp4': { panel: true },
    // A 311px band at every width, the diagram centred in it at 679px wide
    // on tablets, 716px on desktop and 848px from 1440px
    '08-token-system-the-three-token-tiers.png': {
      ratio: null,
      crop: { height: [311], width: [null, 679, 716, 848] },
    },
    // Own proportions on phones; a 633px box from 810px, the image 76% of the
    // column wide on tablets (so it's cut off top and bottom near 1200px) and
    // 633px tall from 1200px
    '09-contributions-the-standardized-color-system.png': {
      ratio: null,
      crop: { height: [null, 633], width: [null, '76.24%', 741.3] },
    },
    // A 1.536 box on phones, 686px from 810px; the image 68% of the column
    // wide below 1200px, 686px tall from there
    '10-contributions-the-11-spacing-tokens.png': {
      ratio: null,
      crop: { ratio: [1.536, null], height: [null, 686], width: ['67.56%', '67.56%', 711.9] },
    },
    // The same for the grid, in a 662px box
    '11-contributions-the-4-column-responsive-grid.png': {
      ratio: null,
      crop: { ratio: [1.536, null], height: [null, 662], width: ['52.57%', '52.57%', 534.5] },
    },
    // 344 x 459 beside the two quotes; the paragraph before them runs above
    '13-user-testing-user-test-session.png': { aside: { lead: 1, width: 344, height: 459 } },
    // At most 840px wide, centred, cropped to 1.536
    '15-outcome-the-hercules-pitch.jpg': { ratio: 1.536, max: 840 },
  },

  cards: {
    // Problem: each title row is 32px tall, as if it had an icon
    'Excessive text styles': { titleMin: 32 },
    // The five principles: 16px apart both ways, the last card at most 480px, centred
    'Clarity over cleverness': { gap: 16 },
    'Inclusive by construction': { gap: 16, above: 16 },
    'Consciously scalable': { above: 16, max: 480 },
    // Adoption's KPIs: 10px apart both ways
    'Percentage of components reused': { gap: 10 },
    'Accessibility compliance scores': { gap: 10, above: 10 },
  },
};
