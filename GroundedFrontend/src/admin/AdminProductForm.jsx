import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Card, PageHeader, SelectField, TextAreaField, TextField } from './ui.jsx';

const NEW_CATEGORY = '__new__';

const ICONS = [
  { value: 'espresso', label: 'Espresso cup' },
  { value: 'cappuccino', label: 'Cappuccino cup' },
  { value: 'filter', label: 'Filter / pour-over' },
  { value: 'coldbrew', label: 'Cold brew glass' },
];

const STRENGTHS = [
  { value: 1, label: 'Mild' },
  { value: 2, label: 'Medium' },
  { value: 3, label: 'Strong' },
];

const SWATCHES = ['#34241A', '#5C3A26', '#8A5A38', '#6E7A45', '#4B5730', '#A8AE79'];

// ---------- Two pages that share one form ----------
export function AdminProductNew() {
  return <ProductForm />;
}

export function AdminProductEdit() {
  const { productId } = useParams();
  const { allProducts, adminLoading } = useProducts();
  const product = allProducts.find((p) => p.id === productId);

  if (!product) {
    if (adminLoading) return <p className="text-roast">Loading…</p>;
    return (
      <>
        <PageHeader title="Product not found" />
        <Link to="/admin/products" className="btn btn-primary btn-small">Back to products</Link>
      </>
    );
  }

  return <ProductForm key={product.id} product={product} />;
}

// ---------- The form ----------
function ProductForm({ product }) {
  const editing = Boolean(product);
  const { allProducts, allCategories, addProduct, updateProduct, uploadPhoto } = useProducts();
  const navigate = useNavigate();

  const [draft, setDraft] = useState({
    name: product?.name ?? '',
    category: product?.type ?? allCategories[0] ?? NEW_CATEGORY,
    newCategory: '',
    price: product ? String(product.price) : '',
    strength: product?.strength ?? 2,
    notes: product?.notes ?? '',
    icon: product?.icon ?? 'espresso',
    accent: product?.accent ?? '#5C3A26',
    image: product?.image ?? '',
    featured: product?.featured ?? false,
    active: product?.active ?? true,
  });
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const set = (key, value) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const onText = (key) => (e) => set(key, e.target.value);

  const categoryName = draft.category === NEW_CATEGORY ? draft.newCategory.trim() : draft.category;

  // The photo goes to the server straight away. The server checks it, shrinks it
  // and gives back its address. It is attached to the product when you save.
  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets you pick the same file again later
    if (!file) return;
    setPhotoError('');
    setPhotoBusy(true);
    try {
      set('image', await uploadPhoto(file));
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setPhotoBusy(false);
    }
  }

  function validate() {
    const found = {};
    const name = draft.name.trim();
    if (name.length < 2) found.name = 'Enter a product name';
    else if (allProducts.some((p) => p.id !== product?.id && p.name.toLowerCase() === name.toLowerCase())) {
      found.name = 'A product with this name already exists';
    }
    if (categoryName.length < 2) found.newCategory = 'Enter a category name';
    else if (categoryName.length > 30) found.newCategory = 'Keep the category under 30 characters';
    const price = Number(draft.price);
    if (!draft.price || !Number.isFinite(price) || price <= 0 || price > 10000) {
      found.price = 'Enter a price above 0';
    }
    if (draft.notes.trim().length < 8) found.notes = 'Write a short description (at least 8 characters)';
    else if (draft.notes.length > 160) found.notes = 'Keep the description under 160 characters';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setSubmitError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    const data = {
      name: draft.name.trim(),
      type: categoryName,
      notes: draft.notes.trim(),
      strength: Number(draft.strength),
      price: Math.round(Number(draft.price) * 100) / 100,
      icon: draft.icon,
      accent: draft.accent,
      image: draft.image,
      featured: draft.featured,
      active: draft.active,
    };

    setSaving(true);
    try {
      if (editing) await updateProduct(product.id, data);
      else await addProduct(data);

      navigate('/admin/products', {
        state: {
          notice: editing
            ? `Saved "${data.name}".`
            : `Added "${data.name}".${data.active ? ' It is now on the shop page.' : ' It is switched off, so it is not on the shop yet.'}`,
        },
      });
    } catch (err) {
      // Show the server's message next to the right field when it names one.
      const fieldErrors = {};
      for (const [key, message] of Object.entries(err.fields ?? {})) {
        fieldErrors[key === 'type' ? 'newCategory' : key] = message;
      }
      if (err.status === 409) fieldErrors.name = err.message;
      setErrors(fieldErrors);
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const preview = {
    id: 'preview',
    name: draft.name.trim() || 'Product name',
    type: categoryName || 'Category',
    notes: draft.notes.trim() || 'The short description appears here.',
    strength: Number(draft.strength),
    price: Number(draft.price) || 0,
    icon: draft.icon,
    accent: draft.accent,
    image: draft.image,
  };

  return (
    <>
      <PageHeader
        title={editing ? `Edit ${product.name}` : 'Add product'}
        subtitle="Fill this in and it shows on the shop page as soon as you save."
      >
        <Link to="/admin/products" className="btn btn-outline btn-small">Cancel</Link>
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid items-start gap-6 [grid-template-columns:1.5fr_1fr] [@media(max-width:1100px)]:grid-cols-1"
      >
        <div className="flex flex-col gap-6">
          <Card title="Basics">
            <div className="flex flex-col gap-4">
              <TextField label="Product name" value={draft.name} onChange={onText('name')} error={errors.name} />

              <div className="grid grid-cols-2 gap-4 [@media(max-width:560px)]:grid-cols-1">
                <SelectField label="Category" value={draft.category} onChange={onText('category')}>
                  {allCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value={NEW_CATEGORY}>+ New category…</option>
                </SelectField>
                <TextField
                  label="Price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="14.99"
                  value={draft.price}
                  onChange={onText('price')}
                  error={errors.price}
                />
              </div>

              {draft.category === NEW_CATEGORY && (
                <TextField
                  label="New category name"
                  placeholder="Single Origin"
                  value={draft.newCategory}
                  onChange={onText('newCategory')}
                  error={errors.newCategory}
                  hint="It appears as a new filter on the shop page."
                />
              )}

              <TextAreaField
                label="Short description"
                rows={3}
                value={draft.notes}
                onChange={onText('notes')}
                error={errors.notes}
                hint={`${draft.notes.length} / 160 characters. Shown on the product card.`}
              />

              <fieldset>
                <legend className="mb-2 text-[0.82rem] font-semibold text-roast">Strength</legend>
                <div className="flex flex-wrap gap-2.5">
                  {STRENGTHS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      aria-pressed={Number(draft.strength) === s.value}
                      onClick={() => set('strength', s.value)}
                      className={`
                        rounded-full border-[1.5px] px-5 py-2 text-[0.88rem] font-semibold transition-colors duration-200
                        ${Number(draft.strength) === s.value
                          ? 'border-espresso bg-espresso text-cream'
                          : 'border-beigeDark text-roast hover:border-olive'}
                      `}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </Card>

          <Card title="Photo and look">
            <div className="flex flex-col gap-5">
              <div>
                <p className="mb-2 text-[0.82rem] font-semibold text-roast">Product photo</p>
                <div className="flex flex-wrap items-center gap-4">
                  {draft.image ? (
                    <img src={draft.image} alt="Product preview" className="h-24 w-24 rounded-2xl border border-line object-cover" />
                  ) : (
                    <span className="flex h-24 w-24 items-center justify-center rounded-2xl border border-dashed border-beigeDark text-center text-[0.72rem] text-roastLight">
                      No photo
                    </span>
                  )}
                  <div className="flex flex-col items-start gap-2">
                    <label className="btn btn-outline btn-small cursor-pointer">
                      {photoBusy ? 'Uploading…' : draft.image ? 'Change photo' : 'Upload photo'}
                      <input type="file" accept="image/*" onChange={handlePhoto} disabled={photoBusy} className="sr-only" />
                    </label>
                    {draft.image && (
                      <button type="button" onClick={() => set('image', '')} className="text-[0.8rem] font-semibold text-roast underline underline-offset-4">
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
                {photoError && <p role="alert" className="mt-2 text-[0.8rem] text-red-700">{photoError}</p>}
                <p className="mt-2 text-[0.75rem] text-roastLight">
                  Optional. JPEG, PNG, WebP or GIF up to 5 MB. Without a photo the card shows the illustration below.
                </p>
              </div>

              <SelectField label="Illustration (used when there is no photo)" value={draft.icon} onChange={onText('icon')}>
                {ICONS.map((i) => (
                  <option key={i.value} value={i.value}>{i.label}</option>
                ))}
              </SelectField>

              <div>
                <p className="mb-2 text-[0.82rem] font-semibold text-roast">Card colour</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Use colour ${color}`}
                      aria-pressed={draft.accent.toLowerCase() === color.toLowerCase()}
                      onClick={() => set('accent', color)}
                      style={{ background: color }}
                      className={`h-9 w-9 rounded-full border-2 ${draft.accent.toLowerCase() === color.toLowerCase() ? 'border-espresso ring-2 ring-cream ring-offset-2 ring-offset-espresso' : 'border-transparent'}`}
                    />
                  ))}
                  <label className="ml-1 flex items-center gap-2 text-[0.8rem] text-roast">
                    Custom
                    <input
                      type="color"
                      value={draft.accent}
                      onChange={onText('accent')}
                      className="h-9 w-12 cursor-pointer rounded-lg border border-beigeDark bg-cream p-0.5"
                    />
                  </label>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Where it shows">
            <div className="flex flex-col gap-4">
              <label className="flex cursor-pointer items-start gap-3 text-[0.9rem] text-roast">
                <input type="checkbox" checked={draft.active} onChange={(e) => set('active', e.target.checked)} className="mt-1 h-4 w-4 accent-olive" />
                <span>
                  <span className="block font-semibold text-espresso">Show on the shop</span>
                  Turn this off to hide the product without deleting it.
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-[0.9rem] text-roast">
                <input type="checkbox" checked={draft.featured} onChange={(e) => set('featured', e.target.checked)} className="mt-1 h-4 w-4 accent-olive" />
                <span>
                  <span className="block font-semibold text-espresso">Feature on the home page</span>
                  Shows in the &ldquo;Our favorites&rdquo; section.
                </span>
              </label>
            </div>
          </Card>
        </div>

        <aside className="sticky top-6 flex flex-col gap-5 [@media(max-width:1100px)]:static">
          <Card title="Preview">
            {/* A disabled fieldset switches off the card's Add to cart button. */}
            <fieldset disabled className="m-0 border-0 p-0">
              <ProductCard product={preview} />
            </fieldset>
            <p className="mt-3 text-[0.75rem] text-roastLight">This is how the card looks in the shop.</p>
          </Card>

          {submitError && (
            <p role="alert" className="rounded-2xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
              {submitError}
            </p>
          )}

          <button type="submit" disabled={saving || photoBusy} className="btn btn-primary w-full justify-center disabled:opacity-60">
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add product'}
          </button>
        </aside>
      </form>
    </>
  );
}