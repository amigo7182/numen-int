// The site uses HashRouter, so a plain "#analysis" link would be read as the route
// "/analysis". Homepage sections are addressed as "#/?section=analysis" instead: a real URL
// that opens the homepage at that section, from any page or a new tab.

export const HOME_SECTIONS = [
  'what-we-do',
  'platform',
  'forecasting',
  'advisory',
  'digest',
  'central-asia',
  'risks',
  'analysis',
  'podcast',
  'team',
  'mission',
];

// Set when the homepage has already scrolled to a section itself, so the URL update that
// follows doesn't scroll there a second time.
let scrolledInPage: string | null = null;

export function markScrolledInPage(id: string) {
  scrolledInPage = id;
}

export function consumeScrolledInPage(id: string): boolean {
  if (scrolledInPage !== id) return false;
  scrolledInPage = null;
  return true;
}

/**
 * Scrolls a section into view and moves keyboard focus to it, as following a real anchor
 * does. Smooth unless `instant` (or the visitor prefers reduced motion, via base.css).
 */
export function scrollToSection(id: string, { instant = false } = {}): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  const root = document.documentElement;
  if (instant) root.style.scrollBehavior = 'auto';
  target.scrollIntoView({ block: 'start' });
  if (instant) root.style.scrollBehavior = '';
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
}

/** Jumps to the top of the page without the smooth-scroll animation. */
export function jumpToTop() {
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  root.style.scrollBehavior = '';
}
