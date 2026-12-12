import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_PAGES, DEFAULT_SITE, SEO_PAGES } from '../utils/seo.js';

const SeoContext = createContext(null);
const STORAGE_KEY = 'grounded.seo.v1';

// Stored values are merged over the defaults, so new fields never break old data.
function loadSeo() {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    stored = {};
  }
  return {
    site: { ...DEFAULT_SITE, ...stored.site },
    pages: Object.fromEntries(
      SEO_PAGES.map((p) => [p.key, { ...DEFAULT_PAGES[p.key], ...stored.pages?.[p.key] }])
    ),
  };
}

// Saved in this browser for now. Once the backend has a database, load and
// save these through the API so every visitor gets the same meta tags.
export function SeoProvider({ children }) {
  const [seo, setSeo] = useState(loadSeo);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seo));
    } catch {
      // storage blocked: settings last for this session only
    }
  }, [seo]);

  const updateSite = (patch) => setSeo((c) => ({ ...c, site: { ...c.site, ...patch } }));
  const updatePage = (key, patch) =>
    setSeo((c) => ({ ...c, pages: { ...c.pages, [key]: { ...c.pages[key], ...patch } } }));
  const resetPage = (key) =>
    setSeo((c) => ({ ...c, pages: { ...c.pages, [key]: { ...DEFAULT_PAGES[key] } } }));

  return (
    <SeoContext.Provider value={{ seo, updateSite, updatePage, resetPage }}>
      {children}
    </SeoContext.Provider>
  );
}

export function useSeo() {
  const ctx = useContext(SeoContext);
  if (!ctx) throw new Error('useSeo must be used inside a SeoProvider');
  return ctx;
}