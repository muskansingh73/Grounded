import { useState } from 'react';
import { useSeo } from '../context/SeoContext.jsx';
import { DEFAULT_PAGES, SEO_LIMITS, SEO_PAGES } from '../utils/seo.js';
import { Card, PageHeader, TextAreaField, TextField } from './ui.jsx';

export default function AdminSeo() {
  const [tab, setTab] = useState('pages');

  return (
    <>
      <PageHeader
        title="SEO & meta tags"
        subtitle="Control how each page looks in Google and when it is shared. Changes apply to the live pages as soon as you save."
      />

      <p className="mb-6 rounded-2xl bg-beige px-5 py-3 text-[0.82rem] text-roast">
        Preview mode: settings are saved in this browser only. Visitors will see them once
        the backend stores them in a database.
      </p>

      <div className="mb-6 flex gap-2" role="tablist">
        {[
          { id: 'pages', label: 'Pages' },
          { id: 'site', label: 'Site-wide' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`
              rounded-full border-[1.5px] px-5 py-2 text-[0.88rem] font-semibold transition-colors duration-200
              ${tab === t.id ? 'border-espresso bg-espresso text-cream' : 'border-beigeDark text-roast hover:border-olive'}
            `}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pages' ? <PagesTab /> : <SiteTab />}
    </>
  );
}

// ---------- Pages ----------
function PagesTab() {
  const { seo, updatePage, resetPage } = useSeo();
  const [selected, setSelected] = useState('home');
  const page = SEO_PAGES.find((p) => p.key === selected);

  return (
    <div className="grid items-start gap-6 [grid-template-columns:230px_1fr] [@media(max-width:900px)]:grid-cols-1">
      <ul className="flex flex-col gap-1.5 [@media(max-width:900px)]:flex-row [@media(max-width:900px)]:flex-wrap">
        {SEO_PAGES.map((p) => {
          const meta = seo.pages[p.key];
          const complete = Boolean(meta.title && meta.description);
          return (
            <li key={p.key}>
              <button
                type="button"
                onClick={() => setSelected(p.key)}
                className={`
                  flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-[0.9rem] font-medium
                  transition-colors duration-200
                  ${selected === p.key ? 'bg-espresso text-cream' : 'bg-paper text-roast hover:bg-beige'}
                `}
              >
                <span>{p.label}</span>
                <span className="flex items-center gap-1.5 text-[0.7rem]">
                  {meta.noindex && <span className="rounded-full bg-beigeDark/60 px-2 py-0.5 text-espresso">noindex</span>}
                  <span
                    title={complete ? 'Title and description set' : 'Missing title or description'}
                    className={`h-2 w-2 rounded-full ${complete ? 'bg-oliveLight' : 'bg-beigeDark'}`}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <PageEditor
        key={selected}
        page={page}
        meta={seo.pages[selected]}
        site={seo.site}
        onSave={(draft) => updatePage(selected, draft)}
        onReset={() => resetPage(selected)}
      />
    </div>
  );
}

function PageEditor({ page, meta, site, onSave, onReset }) {
  const [draft, setDraft] = useState(meta);
  const [saved, setSaved] = useState(false);

  const set = (key) => (e) => {
    setDraft({ ...draft, [key]: e.target.value });
    setSaved(false);
  };

  const fullTitle = draft.title ? site.titleTemplate.replace('%s', draft.title) : site.defaultTitle;
  const description = draft.description || site.defaultDescription;
  const url = `${(site.baseUrl || 'https://yourstore.com').replace(/\/$/, '')}${page.path}`;

  function handleSave() {
    onSave(draft);
    setSaved(true);
  }

  function handleReset() {
    onReset();
    setDraft(DEFAULT_PAGES[page.key]);
    setSaved(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="How it looks on Google">
        <SearchPreview title={fullTitle} description={description} url={url} />
      </Card>

      <Card title={`${page.label}: search tags`}>
        <div className="flex flex-col gap-5">
          <TextField
            label="Meta title"
            placeholder="Short and specific"
            value={draft.title}
            onChange={set('title')}
            hint={`Shown on Google as: ${fullTitle}`}
          />
          <CounterRow value={fullTitle} max={SEO_LIMITS.title} label="Full title length" />

          <TextAreaField
            label="Meta description"
            rows={3}
            value={draft.description}
            onChange={set('description')}
            placeholder="One or two sentences that make people want to click."
          />
          <CounterRow value={description} max={SEO_LIMITS.description} label="Description length" />

          <TextField label="Keywords (comma separated)" value={draft.keywords} onChange={set('keywords')} hint="Optional. Google ignores these, some other search engines still read them." />
          <TextField label="Canonical URL (optional)" placeholder="https://yourstore.com/shop" value={draft.canonical} onChange={set('canonical')} hint="Leave empty to use the page's own address." />

          <label className="flex cursor-pointer items-start gap-3 text-[0.88rem] text-roast">
            <input
              type="checkbox"
              checked={draft.noindex}
              onChange={(e) => {
                setDraft({ ...draft, noindex: e.target.checked });
                setSaved(false);
              }}
              className="mt-1 h-4 w-4 accent-olive"
            />
            Hide this page from search engines (noindex)
          </label>
        </div>
      </Card>

      <Card title="Social sharing (Open Graph)">
        <div className="flex flex-col gap-5">
          <TextField label="Share title" placeholder="Leave empty to use the meta title" value={draft.ogTitle} onChange={set('ogTitle')} />
          <TextAreaField label="Share description" rows={2} placeholder="Leave empty to use the meta description" value={draft.ogDescription} onChange={set('ogDescription')} />
          <TextField label="Share image URL" placeholder="https://yourstore.com/share.jpg" value={draft.ogImage} onChange={set('ogImage')} hint="About 1200 × 630 pixels works best." />
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleSave} className="btn btn-primary btn-small">Save {page.label}</button>
        <button type="button" onClick={handleReset} className="btn btn-outline btn-small">Reset to defaults</button>
        {saved && <span className="text-[0.85rem] font-semibold text-oliveDark">Saved</span>}
      </div>
    </div>
  );
}

// ---------- Site-wide ----------
function SiteTab() {
  const { seo, updateSite } = useSeo();
  const [draft, setDraft] = useState(seo.site);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => {
    setDraft({ ...draft, [key]: e.target.value });
    setSaved(false);
    setError('');
  };

  function handleSave() {
    if (!draft.titleTemplate.includes('%s')) {
      setError('The title template must contain %s, where the page title goes.');
      return;
    }
    updateSite(draft);
    setSaved(true);
  }

  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <Card title="Defaults for every page">
        <div className="flex flex-col gap-5">
          <TextField label="Site name" value={draft.siteName} onChange={set('siteName')} />
          <TextField
            label="Title template"
            value={draft.titleTemplate}
            onChange={set('titleTemplate')}
            error={error}
            hint="%s becomes the page's meta title. Example: %s | Grounded Coffee"
          />
          <TextField label="Fallback title" value={draft.defaultTitle} onChange={set('defaultTitle')} hint="Used when a page has no meta title." />
          <TextAreaField label="Fallback description" rows={3} value={draft.defaultDescription} onChange={set('defaultDescription')} />
          <TextField label="Website address" placeholder="https://yourstore.com" value={draft.baseUrl} onChange={set('baseUrl')} hint="Used to build canonical links." />
          <TextField label="Default share image URL" placeholder="https://yourstore.com/share.jpg" value={draft.ogImage} onChange={set('ogImage')} />
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <button type="button" onClick={handleSave} className="btn btn-primary btn-small">Save site-wide settings</button>
        {saved && <span className="text-[0.85rem] font-semibold text-oliveDark">Saved</span>}
      </div>
    </div>
  );
}

// ---------- Small pieces ----------
function SearchPreview({ title, description, url }) {
  const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <p className="truncate text-[0.8rem] text-[#4d5156]">{url}</p>
      <p className="mt-1 text-[1.15rem] leading-snug text-[#1a0dab]">{clip(title, SEO_LIMITS.title)}</p>
      <p className="mt-1 text-[0.88rem] leading-snug text-[#4d5156]">{clip(description, SEO_LIMITS.description)}</p>
    </div>
  );
}

function CounterRow({ value, max, label }) {
  const length = value.length;
  const over = length > max;
  return (
    <p className={`-mt-3 text-[0.75rem] ${over ? 'font-semibold text-red-700' : 'text-roastLight'}`}>
      {label}: {length} / {max} {over && '(Google will cut the end off)'}
    </p>
  );
}