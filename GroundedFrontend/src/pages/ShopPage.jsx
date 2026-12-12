import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function ShopPage() {
  const { products, loading, error } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  // The filter pills come from the products themselves, so a category the
  // admin creates appears here automatically.
  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.type))],
    [products]
  );

  // Both filters live in the URL (?category=... and ?q=...), so the header
  // menu, the header search and the pills below all stay in sync.
  const param = searchParams.get('category');
  const active = categories.includes(param) ? param : 'All';
  const q = (searchParams.get('q') || '').trim();
  const needle = q.toLowerCase();

  function updateParams(change) {
    const next = new URLSearchParams(searchParams);
    change(next);
    setSearchParams(next, { replace: true });
  }

  function selectCategory(cat) {
    updateParams((next) => {
      if (cat === 'All') next.delete('category');
      else next.set('category', cat);
    });
  }

  function clearSearch() {
    updateParams((next) => next.delete('q'));
  }

  function clearAll() {
    setSearchParams({}, { replace: true });
  }

  const visible = products.filter((p) => {
    const matchesCategory = active === 'All' || p.type === active;
    const matchesSearch =
      !needle || `${p.name} ${p.type} ${p.notes}`.toLowerCase().includes(needle);
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap">
        <ShopHead />

        <CategoryFilters
          categories={categories}
          active={active}
          onSelect={selectCategory}
        />

        <p className="mt-6 text-[0.85rem] text-roastLight">
          {visible.length} {visible.length === 1 ? 'product' : 'products'}
          {q && <> for &ldquo;{q}&rdquo;</>}
          {q && (
            <button
              type="button"
              onClick={clearSearch}
              className="ml-3 font-semibold text-oliveDark underline underline-offset-4"
            >
              Clear search
            </button>
          )}
        </p>

        {loading ? (
          <Message>Loading the shop…</Message>
        ) : error && products.length === 0 ? (
          <Message>{error}</Message>
        ) : products.length === 0 ? (
          <Message>New coffee is on its way. Please check back soon.</Message>
        ) : visible.length === 0 ? (
          <EmptyResults onClear={clearAll} />
        ) : (
          <ProductGrid products={visible} />
        )}
      </div>
    </section>
  );
}

function ShopHead() {
  return (
    <div className="max-w-[62ch]">
      <p className="eyebrow">Full catalog</p>
      <h1 className="mt-2.5 text-[clamp(2.1rem,3.6vw,2.9rem)]">Shop all coffee</h1>
      <p className="mt-4 text-[1rem] text-roast">
        Every grind we carry — filter by how you brew, then add straight
        to your cart. No bundles, no banners, just the coffee.
      </p>
    </div>
  );
}

function CategoryFilters({ categories, active, onSelect }) {
  return (
    <div
      role="tablist"
      aria-label="Filter by coffee type"
      className="mt-10 flex flex-wrap gap-2.5"
    >
      {categories.map((cat) => {
        const isActive = active === cat;
        const pillClass = isActive
          ? 'border-espresso bg-espresso text-cream'
          : 'border-beigeDark bg-transparent text-roast hover:border-olive';

        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(cat)}
            className={`
              rounded-full border-[1.5px] px-5 py-[9px]
              text-[0.88rem] font-semibold
              transition-colors duration-200
              ${pillClass}
            `}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

function Message({ children }) {
  return (
    <div className="mt-5 rounded-[22px] border border-line bg-paper px-8 py-14 text-center">
      <p className="text-roast">{children}</p>
    </div>
  );
}

function EmptyResults({ onClear }) {
  return (
    <div className="mt-5 rounded-[22px] border border-line bg-paper px-8 py-14 text-center">
      <p className="text-roast">Nothing matches that search yet.</p>
      <button type="button" onClick={onClear} className="btn btn-primary mt-6">
        Show all coffee
      </button>
    </div>
  );
}

function ProductGrid({ products }) {
  return (
    <div
      className={`
        mt-5 grid gap-[26px]
        grid-cols-4
        [@media(max-width:1020px)]:grid-cols-2
        [@media(max-width:480px)]:grid-cols-1
      `}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}