import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSeo } from '../context/SeoContext.jsx';
import { applySeo, resolveSeo } from '../utils/seo.js';

// Renders nothing. Writes the right title and meta tags into <head>
// every time the page (or the admin's SEO settings) change.
export default function SeoHead() {
  const { pathname } = useLocation();
  const { seo } = useSeo();

  useEffect(() => {
    applySeo(resolveSeo(pathname, seo));
  }, [pathname, seo]);

  return null;
}