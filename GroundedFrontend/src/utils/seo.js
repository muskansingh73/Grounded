export const SEO_LIMITS = { title: 60, description: 160 };

// The pages whose meta tags the admin can edit.
export const SEO_PAGES = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'shop', label: 'Shop', path: '/shop' },
  { key: 'about', label: 'Our Story', path: '/about' },
  { key: 'contact', label: 'Contact', path: '/contact' },
  { key: 'track', label: 'Track order', path: '/track' },
  { key: 'cart', label: 'Cart', path: '/cart' },
  { key: 'login', label: 'Log in', path: '/login' },
  { key: 'register', label: 'Register', path: '/register' },
];

// Never indexed, whatever the admin enters.
const PRIVATE_PREFIXES = ['/checkout', '/order-confirmed', '/admin'];

export const DEFAULT_SITE = {
  siteName: 'Grounded',
  titleTemplate: '%s | Grounded Coffee',
  defaultTitle: 'Grounded: small-batch coffee, roasted weekly',
  defaultDescription:
    'Small-batch coffee roasted weekly and shipped fresh. Espresso, cappuccino, filter coffee and cold brew.',
  baseUrl: '',
  ogImage: '',
};

const blank = {
  title: '',
  description: '',
  keywords: '',
  canonical: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  noindex: false,
};

export const DEFAULT_PAGES = {
  home: {
    ...blank,
    title: 'Small-batch coffee, roasted weekly',
    description:
      'Espresso, cappuccino, filter coffee and cold brew, roasted in small batches and shipped within days. Free shipping over $40.',
    keywords: 'small batch coffee, fresh roasted coffee, cold brew, espresso',
  },
  shop: {
    ...blank,
    title: 'Shop all coffee',
    description:
      'Browse espresso, cappuccino, filter coffee and cold brew. Roasted to order and ground for your brew method.',
  },
  about: {
    ...blank,
    title: 'Our story',
    description:
      'How Grounded started in a garage roaster in 2014 and still buys direct from farms in small lots.',
  },
  contact: {
    ...blank,
    title: 'Contact us',
    description:
      'Questions about an order or just want to talk beans? Our roasters reply on weekdays.',
  },
  track: { ...blank, title: 'Track your order', noindex: true },
  cart: { ...blank, title: 'Your cart', noindex: true },
  login: { ...blank, title: 'Log in', noindex: true },
  register: { ...blank, title: 'Create an account', noindex: true },
};

export function pageKeyForPath(pathname) {
  const exact = SEO_PAGES.find((p) => p.path === pathname);
  if (exact) return exact.key;
  if (pathname.startsWith('/track')) return 'track';
  return null;
}

// Works out the final tags for the page being viewed.
export function resolveSeo(pathname, settings) {
  const { site, pages } = settings;

  if (pathname.startsWith('/admin')) {
    return { ...blank, title: `Admin | ${site.siteName}`, noindex: true, siteName: site.siteName };
  }

  const key = pageKeyForPath(pathname);
  const page = (key && pages[key]) || blank;
  const isPrivate = PRIVATE_PREFIXES.some((p) => pathname.startsWith(p));
  const title = page.title ? site.titleTemplate.replace('%s', page.title) : site.defaultTitle;
  const description = page.description || site.defaultDescription;
  const base = site.baseUrl.replace(/\/$/, '');

  return {
    title,
    description,
    keywords: page.keywords,
    canonical: page.canonical || (base ? `${base}${pathname}` : ''),
    ogTitle: page.ogTitle || title,
    ogDescription: page.ogDescription || description,
    ogImage: page.ogImage || site.ogImage,
    noindex: isPrivate || page.noindex,
    siteName: site.siteName,
  };
}

// ---------- Writing the tags into <head> ----------
function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applySeo(seo) {
  document.title = seo.title;
  setMeta('name', 'description', seo.description);
  setMeta('name', 'keywords', seo.keywords);
  setMeta('name', 'robots', seo.noindex ? 'noindex, nofollow' : 'index, follow');
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', seo.siteName);
  setMeta('property', 'og:title', seo.ogTitle);
  setMeta('property', 'og:description', seo.ogDescription);
  setMeta('property', 'og:image', seo.ogImage);
  setMeta('name', 'twitter:card', seo.ogImage ? 'summary_large_image' : 'summary');
  setCanonical(seo.canonical);
}