import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Without this, React Router keeps your scroll position when you navigate
// between pages, so clicking "Contact" from halfway down the homepage
// would land you halfway down the Contact page instead of at the top.
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}
