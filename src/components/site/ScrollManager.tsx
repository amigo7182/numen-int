import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { jumpToTop } from '../../lib/sections';

// HashRouter keeps the scroll position between pages, so opening an article from the
// bottom of the homepage would land halfway down it. New pages start at the top; going
// back or forward leaves the browser's own restoration alone, and a link to a homepage
// section is scrolled by the homepage itself.
export function ScrollManager() {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === 'POP') return;
    if (new URLSearchParams(search).has('section')) return;
    jumpToTop();
    // Only page changes count: a section link on the homepage changes just the search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
