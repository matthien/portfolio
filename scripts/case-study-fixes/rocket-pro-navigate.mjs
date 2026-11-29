/*
 * Rocket Pro Navigate (the AI Sales Coach): where the old site's data differs
 * from the live Framer page (matthewthien.com/rocket-pro-navigate), measured
 * 2026-11-27 at 390, 1000 and 1920px wide.
 *
 * Known Framer bug, deliberately not copied: at tablet widths (810-1199px)
 * the live page shows the "Loan-officer-to-client roleplay" and "Objection
 * Handling" cards twice, at the end of Brief and again inside Observation,
 * so Brief runs 72px shorter there and Observation 112px shorter. Here the six
 * Brief cards are one grid: three across, two on tablets, one on phones.
 */
export default {
  frontmatter: {
    // 720px on tablets, 840px from 1440px (Notifications fills the row instead)
    column: 'narrow',
    // As the "Next project" card on Notifications shows it
    client: 'Rocket Mortgage',
    cardTitle: 'Crafting a system prompt for an AI sales coach',
    tags: ['AI', 'Conversation design'],
  },

  // Section spacing, [phone, tablet, desktop] in px. Framer's blocks on this
  // page sit 32px apart on tablets, not 48px.
  sectionDefaults: { gap: [48, 32, 48] },
  sections: {
    CONTEXT: { gap: [48, 48, 48] },
    BRIEF: { gap: [24, 32, 48] },
    OBSERVATION: { gap: [24, 32, 48] },
    RESEARCH: { pad: [32, 32, 96] },
    'FINAL DESIGN': { gap: [48, 48, 48] },
  },

  // The Initiating / Mid-conversation / Ending lists aren't on the live page
  skipBlock: (block) => block.kind === 'columns',

  media: {
    '01-context-rocket-pro-navigate-marketing-page-and-product-u.png': {
      panel: { padding: 16, radius: 8 },
    },
    '03-problem-loan-officer-journey-map-before-and-after.png': {
      panel: { padding: 16, radius: 16 },
    },
    // 1430px tall from 810px, the image contained; its own proportions on phones
    '06-final-design-sales-coach-conversations-hesitant-first-time-bu.png': {
      ratio: null,
      tabletHeight: 1430,
    },
  },

  cards: {
    // The Brief's six apps: outlined, no fill, one grid of both rows
    'Loan Estimate Competitive Comparison': { outline: true, merge: true, cols: [1, 2, 3] },
    // Benefits: 32px apart, stacked below 1200px
    'Turns quote-givers into advisors': { gap: 32, cols: [1, 1, 3] },
  },
};
