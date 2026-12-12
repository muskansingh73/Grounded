import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useProducts } from '../context/ProductContext.jsx';
import { PageHeader, SelectField, TextField } from './ui.jsx';

const strengthLabel = { 1: 'Mild', 2: 'Medium', 3: 'Strong' };
const money = (n) => `$${Number(n).toFixed(2)}`;

export default function AdminProducts() {
  const { allProducts, allCategories, adminLoading, updateProduct, deleteProduct } = useProducts();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');
  const notice = location.state?.notice;

  const needle = query.trim().toLowerCase();
  const visible = allProducts.filter(
    (p) =>
      (category === 'all' || p.type === category) &&
      (!needle || `${p.name} ${p.type}`.toLowerCase().includes(needle))
  );

  async function run(id, action) {
    setBusyId(id);
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function handleDelete(product) {
    if (window.confirm(`Delete "${product.name}"? It will disappear from the shop. Past orders are not affected.`)) {
      run(product.id, () => deleteProduct(product.id));
    }
  }

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${allProducts.length} product(s). Anything switched on appears on the shop page straight away.`}
      >
        <Link to="/shop" target="_blank" className="btn btn-outline btn-small">View shop ↗</Link>
        <Link to="/admin/products/new" className="btn btn-primary btn-small">Add product</Link>
      </PageHeader>

      {notice && (
        <p role="status" className="mb-5 rounded-2xl bg-oliveLight/30 px-5 py-3 text-[0.88rem] text-oliveDark">
          {notice}{' '}
          <Link to="/shop" target="_blank" className="font-semibold underline underline-offset-4">View in shop ↗</Link>
        </p>
      )}

      {actionError && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-100 px-5 py-3 text-[0.88rem] text-red-800">
          {actionError}
        </p>
      )}

      <div className="mb-5 grid grid-cols-2 gap-4 [@media(max-width:700px)]:grid-cols-1">
        <TextField label="Search" placeholder="Product name or category" value={query} onChange={(e) => setQuery(e.target.value)} />
        <SelectField label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </SelectField>
      </div>

      {adminLoading && allProducts.length === 0 ? (
        <p className="text-roast">Loading products…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-paper px-6 py-14 text-center text-roast">
          {allProducts.length === 0 ? (
            <>
              <p>There are no products yet, so the shop is empty.</p>
              <Link to="/admin/products/new" className="btn btn-primary btn-small mt-5">Add your first product</Link>
            </>
          ) : (
            'No products match these filters.'
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-line bg-paper">
          <table className="w-full min-w-[820px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line text-[0.75rem] font-semibold text-oliveDark">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Strength</th>
                <th className="px-5 py-3.5">On shop</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id} className={`border-b border-line last:border-0 hover:bg-beige/50 ${busyId === p.id ? 'opacity-60' : ''}`}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <Thumb product={p} />
                      <span>
                        <span className="block font-semibold text-espresso">{p.name}</span>
                        <span className="block text-[0.78rem] text-roastLight">{p.type}</span>
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-display text-espresso">{money(p.price)}</td>
                  <td className="px-5 py-3.5 text-roast">{strengthLabel[p.strength]}</td>
                  <td className="px-5 py-3.5">
                    <Toggle
                      label={`${p.name} is on the shop`}
                      checked={p.active}
                      disabled={busyId === p.id}
                      onChange={(value) => run(p.id, () => updateProduct(p.id, { active: value }))}
                    />
                  </td>
                  <td className="px-5 py-3.5">
                    <Toggle
                      label={`${p.name} is featured on the home page`}
                      checked={p.featured}
                      disabled={busyId === p.id}
                      onChange={(value) => run(p.id, () => updateProduct(p.id, { featured: value }))}
                    />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <Link
                      to={`/admin/products/${p.id}/edit`}
                      className="mr-2 inline-block rounded-full border border-line px-4 py-1.5 text-[0.8rem] font-semibold text-espresso hover:bg-beige"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() => handleDelete(p)}
                      className="rounded-full border border-line px-4 py-1.5 text-[0.8rem] font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Thumb({ product }) {
  if (product.image) {
    return <img src={product.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />;
  }
  return <span style={{ background: product.accent }} className="h-12 w-12 shrink-0 rounded-xl" aria-hidden="true" />;
}

function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors duration-200 disabled:opacity-60 ${checked ? 'bg-olive' : 'bg-beigeDark'}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-cream transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`}
      />
    </button>
  );
}