import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext.jsx';

// Short taglines for the original categories. New categories get a default line.
const taglines = {
  Espresso: 'Fine-ground, intense, built for crema',
  Cappuccino: 'Made for steamed milk and thick foam',
  'Filter Coffee': 'Chicory-forward, deep and malty',
  'Cold Brew': 'Steeped 18 hours, smooth and low-acid',
};

export default function CategoryShowcase() {
  const { products, categories } = useProducts();

  if (categories.length === 0) return null;

  // One tile per category, coloured like the first product in it.
  const tiles = categories.map((name) => {
    const inCategory = products.filter((p) => p.type === name);
    return {
      name,
      accent: inCategory[0].accent,
      line: taglines[name] || `${inCategory.length} ${inCategory.length === 1 ? 'coffee' : 'coffees'} to explore`,
    };
  });

  return (
    <section className="bg-paper py-[88px]">
      <div className="wrap">
        <div>
          <p className="eyebrow">Shop by brew</p>
          <h2 className="mt-2 text-[clamp(1.9rem,3vw,2.5rem)]">
            Find the cup that suits your morning
          </h2>
        </div>

        <div
          className={`
            mt-12 grid grid-cols-4 gap-[22px]
            [@media(max-width:1020px)]:grid-cols-2
            [@media(max-width:480px)]:grid-cols-1
          `}
        >
          {tiles.map((tile) => (
            <CategoryTile key={tile.name} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryTile({ tile }) {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(tile.name)}`}
      style={{ background: tile.accent }}
      className={`
        group flex min-h-[220px] flex-col justify-between
        rounded-[22px] p-7 text-cream
        transition-all duration-300
        hover:-translate-y-1.5 hover:shadow-soft
      `}
    >
      <div>
        <h3 className="text-[1.35rem] text-cream">{tile.name}</h3>
        <p className="mt-2.5 max-w-[22ch] text-[0.9rem] text-cream/80">{tile.line}</p>
      </div>

      <span className="text-[0.88rem] font-semibold transition-transform duration-300 group-hover:translate-x-1">
        Shop {tile.name} →
      </span>
    </Link>
  );
}