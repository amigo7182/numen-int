import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// The logo link: from another page it opens the homepage; on the homepage it scrolls to the top.
export function HomeLink({ onClick, children, ...rest }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (pathname === '/') {
      window.scrollTo({ top: 0 });
      if (search) navigate('/', { replace: true });
    } else {
      navigate('/');
    }
  }

  return (
    <a href="#/" onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
