import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { markScrolledInPage, scrollToSection } from '../../lib/sections';

interface SectionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Id of a homepage section, e.g. 'analysis'. */
  section: string;
  /** Runs before navigating, e.g. to close the mobile menu. */
  onNavigate?: () => void;
}

// A link to a homepage section. On the homepage it scrolls there and keeps the URL in step;
// elsewhere it opens the homepage at that section. Modified clicks (new tab) use the href.
export function SectionLink({ section, onNavigate, onClick, children, ...rest }: SectionLinkProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const target = { pathname: '/', search: `?section=${section}` };

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate?.();
    if (pathname === '/' && document.getElementById(section)) {
      markScrolledInPage(section);
      navigate(target, { replace: true });
      // A frame later, once onNavigate's changes are on screen: closing the mobile menu moves
      // everything below it up, so a target measured with the menu open would overshoot.
      requestAnimationFrame(() => scrollToSection(section));
    } else {
      navigate(target);
    }
  }

  return (
    <a href={`#/?section=${section}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
