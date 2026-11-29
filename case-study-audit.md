# Case study audit

28 November 2026. The five local case studies compared against the live Framer
site (matthewthien.com), which was not changed.

## How they were checked

- **Layout:** every text block and image on each page, measured live and
  locally at 10 widths: 1920, 1500, 1300, 1200, 1199, 1000, 810, 809, 600 and
  390px. That covers both sides of each Framer breakpoint (810, 1200, 1440).
  Extra spot checks at 1600, 1440, 1150, 1100, 700 and 500px.
- **Health:** each local page at 1920 and 390px: console errors, failed
  requests, broken images, missing alt text, section nav anchors, sideways
  overflow, and the status of every link.
- **Details:** page titles, descriptions, section nav labels, the "Next
  project" card, and outside links, live vs local.

## Summary

Page height difference, local minus live, in px. 0 means the page matches to
the pixel; ±1–2 is sub-pixel rounding.

| Page | 1920 | 1500 | 1300 | 1200 | 1199 | 1000 | 810 | 809 | 600 | 390 |
|---|---|---|---|---|---|---|---|---|---|---|
| ClassPass | 0 | 0 | 0 | 0 | **−73** | 0 | **−48** | **−192** | **−144** | 0 |
| Thoughtscape | +2 | **+88** | +1 | +1 | −1 | 0 | 0 | +3 | +2 | +1 |
| Notifications | +1 | +1 | 0 | +1 | 0 | +1 | +1 | +1 | 0 | +1 |
| Navigate | 0 | 0 | 0 | 0 | −40 | −40 | −40 | 0 | 0 | 0 |
| Genius | 0 | 0 | 0 | 0 | −1 | −1 | 0 | 0 | 0 | 0 |

- **Notifications and Genius** match at every width.
- **Navigate's** −40 at tablet widths is the card grid you decided to leave.
- **Thoughtscape's** +88 is a Framer slip (see 3).
- **ClassPass** is the only page with real work left (see 2).

The health check was clean on every page: no console errors, broken images,
images without alt text, dead section nav links, or sideways scrolling. All
titles, nav labels, "Next project" cards and outside links match live.

## Fixed during the audit

**ClassPass "Consciously scalable" card ran full width on phones.** I caused
this earlier today. The 480px cap I added for Genius's stacked cards overrode
the card's existing 480px cap below 810px. Fixed in `Cards.astro`: the card is
480px again, and Genius still matches.

## Needs a look

### 1. Italic text uses a faked italic (all pages) — fixed

Done: the font request now includes Geist Italic 400, and ClassPass at 500px
now matches live (0px).

Live loads a real Geist Italic. The site loads Geist from Google Fonts without
the italic, so the browser slants the upright letters instead. Those are
slightly wider, so italic text can wrap differently. That's why ClassPass is
+24px at 500px: its italic footnote ("\*ClassPass has both…") wraps onto a
fourth line.

**Fix:** add the italic to the font request in `src/layouts/BaseLayout.astro`,
changing `family=Geist:wght@400;500;600;700` to
`family=Geist:ital,wght@0,400;0,500;0,600;0,700;1,400`. Google Fonts serves
it, and it's a one-line change.

### 2. ClassPass cards are capped at 480px wide on live (recommended fix)

Live caps every card on this page at 480px and centres each row. Local only
caps the "Consciously scalable" card. It shows up wherever the cards would
otherwise be wider than 480px:

- **Phones from about 500 to 809px:** live's stacked cards are 480px and
  centred; local's fill the column. Local cards are wider, so they're shorter,
  and the page is 144–192px shorter than live. Affects the two Problem cards,
  the five Principles (the first four are left-aligned on live, the last
  centred) and the four Adoption KPIs.
- **Tablets from about 1100 to 1199px:** two cards side by side would be
  wider than 480px, so live centres a narrower row. That puts local −24 to
  −73px, and the cards are 68–75px off sideways. Below about 1100px the cards
  are under 480px anyway, so it doesn't show.
- **Notifications** has the same cap on its "Web portal" and "SMS messaging"
  cards at 1199px. They shift 68px sideways, with no height change.

**Fix:** set `max: 480` on all of ClassPass's card rows in
`scripts/case-study-fixes/classpass-design-system.mjs` (and on Notifications'
channel cards). Then add a way to centre stacked cards on phones, since
Genius's capped cards stay left-aligned and ClassPass's are centred.

### 3. Thoughtscape: a paragraph disappears on live between 1440 and ~1599px (decided: keep it locally)

Live doesn't include "Thoughtscape is a single canvas holding every book…" at
1440 and 1500px. It's there at 1439px and at 1600px and up. That one hidden
paragraph is the whole +88px at 1500px.

This looks like a Framer breakpoint slip, a paragraph missing from one
variant. **Recommendation:** keep it locally, and add it back in Framer if the
live site stays up.

### 4. ClassPass: on live, the pitch image runs off the screen at 810–919px

At tablet widths live keeps the final "Hercules pitch" image at a fixed
840×547px. At 810px the column is only 730px wide, so the image hangs 55px
past each side and is cut off at the screen edges. Local fits it to the
column. This accounts for part of the −48px at 810px.

**Recommendation:** keep local as it is; this is a Framer bug.

### 5. Notifications: a caption is cut off on phones (both sites) — fixed

Done: below 810px the two testing screenshots now stack (Design 1 screenshot,
its caption, Design 2 screenshot, its caption), up to 480px wide and centred,
with 32px between the pairs. Tablet and desktop are unchanged and still match
live. The page is now taller than live on phones by design.

At 390px the caption "**Design 2:** Tabbed notifications" under the
side-by-side screenshots is wider than its half of the row. It's centred and
not allowed to wrap, so it runs 9px past the right edge of the screen and the
last letters are cut off. Live does exactly the same, so local matches, but
both are wrong.

**Recommendation:** let these captions wrap on phones, or set them smaller.
This would differ from live slightly, so it's your call.

### 6. ClassPass: a KPI card title overflows on live at 810px (decided: wrap, as local does)

At 810px the "Percentage of components reused" title is 307px wide in a 296px
space. Live lets it spill 11px into the card's padding; local wraps it onto a
second line, making the card 27px taller. Local's behaviour is the better
one. **Recommendation:** leave it.

### 7. Navigate: the six-card grid at tablet widths (decided: leave it)

At 810–1199px live reorders the six "apps" cards and makes the last two
shorter, which leaves the page 40px off. You chose to keep the consistent
grid.

## Minor, no action needed

- **"BACK" vs "Back":** the back link above the section nav is "BACK" in
  capitals on live Notifications and Genius, and "Back" on the other three.
  Local now uses "BACK" on all five (changed after the audit).
- **Header:** removed from all five local case studies after the audit
  (live still has it), so every local page is about 72px shorter than live.
  The site's menu button now sits top right on every case study, at all
  widths.
- **Page titles:** now match live ("Matthew Thien — Classpass Design System"
  and so on). Genius uses "Matthew Thien — Genius"; live has the generic
  "Matthew Thien | Product Designer" there. Descriptions are still local's
  own one-liners (live uses one generic line on every page).
- **No share image:** neither site sets an `og:image`, so shared links have no
  preview picture. Worth adding (the cover image would do), but it isn't a
  difference from live.
- **Figma link:** ClassPass's "Explore Hercules Design System" Figma link
  returns 403 to automated checks. That's Figma blocking bots; it's the same
  link as live.
- **Video requests:** the "aborted" requests on pages with video are normal.
  The browser fetches videos in pieces and cancels the rest; every video
  loaded fully.
- **Navigate's video embed** logs a harmless browser warning because the
  YouTube iframe has both `allow="…fullscreen"` and `allowfullscreen`.
  Removing `allowfullscreen` from the hero embed in `src/pages/work/[slug].astro`
  silences it.
- **Genius hypothesis panel at 1199px:** one centred line breaks in a slightly
  different place (17px sideways, 1px in height).
- **Apostrophes:** a few Navigate and Thoughtscape lines use straight
  apostrophes on live and curly ones locally (Astro curls them). The
  difference is about 2px per line and doesn't change any wrapping.

## Measurement noise (ignored)

These show up in every comparison and aren't real differences:

- **Eyebrow labels:** live colour rgba(0,0,0,.5) vs local rgba(117,117,117,.75),
  and uppercase done by CSS locally.
- **Read-time row:** sits 4px differently because its line height differs.
- **Buttons:** measured as text on live and as the whole button locally.
- **Next-project chips:** 4px off.
- **ClassPass quote bars:** 10px sideways.
- **Cropped and letterboxed images:** Framer reports the image's box, local
  reports the image as drawn.
- **Carousel slides:** Framer lists the slides in a different order.
