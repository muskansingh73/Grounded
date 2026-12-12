import { z } from 'zod';
import { Setting } from '../models/Setting.js';

export const PAGE_KEYS = ['home', 'shop', 'about', 'contact', 'track', 'cart', 'login', 'register'];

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
    description: 'How Grounded started in a garage roaster in 2014 and still buys direct from farms in small lots.',
  },
  contact: {
    ...blank,
    title: 'Contact us',
    description: 'Questions about an order or just want to talk beans? Our roasters reply on weekdays.',
  },
  track: { ...blank, title: 'Track your order', noindex: true },
  cart: { ...blank, title: 'Your cart', noindex: true },
  login: { ...blank, title: 'Log in', noindex: true },
  register: { ...blank, title: 'Create an account', noindex: true },
};

// ---------- What the admin is allowed to save ----------
const url = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Must start with http:// or https://');

const pageSchema = z.strictObject({
  title: z.string().trim().max(120),
  description: z.string().trim().max(300),
  keywords: z.string().trim().max(300),
  canonical: url,
  ogTitle: z.string().trim().max(120),
  ogDescription: z.string().trim().max(300),
  ogImage: url,
  noindex: z.boolean(),
});

const siteSchema = z.strictObject({
  siteName: z.string().trim().min(1, 'Enter a site name').max(60),
  titleTemplate: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v.includes('%s'), 'The title template must contain %s'),
  defaultTitle: z.string().trim().max(120),
  defaultDescription: z.string().trim().max(300),
  baseUrl: url,
  ogImage: url,
});

export const seoSchema = z.strictObject({
  site: siteSchema,
  pages: z.strictObject(Object.fromEntries(PAGE_KEYS.map((key) => [key, pageSchema]))),
});

// Saved values laid over the defaults, so a missing field never breaks the site.
export async function getSeo() {
  const doc = await Setting.findOne({ key: 'seo' }).lean();
  const stored = doc?.value ?? {};
  return {
    site: { ...DEFAULT_SITE, ...stored.site },
    pages: Object.fromEntries(PAGE_KEYS.map((key) => [key, { ...DEFAULT_PAGES[key], ...stored.pages?.[key] }])),
  };
}

export async function saveSeo(value) {
  await Setting.findOneAndUpdate({ key: 'seo' }, { key: 'seo', value }, { upsert: true, new: true });
  return getSeo();
}