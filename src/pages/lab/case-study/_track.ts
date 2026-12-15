/*
 * Section tracking for the prototypes' section navs. Calls `onChange` with
 * the index of the section being read: the last whose anchor has passed
 * `offset` px from the top of the window, -1 before the first.
 *
 * An IntersectionObserver watches everything above a line `offset` px down
 * the window, so this runs only when an anchor crosses that line (including
 * jumps straight past it), not on every scroll event. Reading progress is
 * drawn in CSS (animation-timeline: scroll()).
 */
export function trackSections(ids: string[], onChange: (current: number) => void, offset = 96) {
  const targets = ids
    .map((id) => document.getElementById(id))
    .filter((target): target is HTMLElement => Boolean(target));

  const update = () => {
    let current = -1;
    targets.forEach((target, i) => {
      if (target.getBoundingClientRect().top <= offset) current = i;
    });
    onChange(current);
  };

  let observer: IntersectionObserver | undefined;
  const observe = () => {
    observer?.disconnect();
    // The watched area runs from far above the page down to the line
    observer = new IntersectionObserver(update, {
      rootMargin: `1000000px 0px ${offset - window.innerHeight}px 0px`,
    });
    targets.forEach((target) => observer!.observe(target));
  };

  observe();
  window.addEventListener('resize', observe);
}
