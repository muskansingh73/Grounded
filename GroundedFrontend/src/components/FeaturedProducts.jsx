import { Link } from 'react-router-dom';
import products from '../data/products.js';
import ProductCard from './ProductCard.jsx';

export default function FeaturedProducts() {
  const featured = products.filter((p) => p.featured);

  return (
    <section id="featured" className="bg-cream py-[88px]">
      <div className="wrap">
        <FeaturedHead />

        <div
          className={`
            grid gap-[26px]
            grid-cols-4
            [@media(max-width:1020px)]:grid-cols-2
            [@media(max-width:480px)]:grid-cols-1
          `}
        >
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-11 text-center">
          <Link to="/shop" className="hero-link">
            View the full shop
          </Link>
        </div>
      </div>
    </section>
  );
}

function FeaturedHead() {
  return (
    <div
      className={`
        mb-11 flex items-end justify-between gap-8
        [@media(max-width:720px)]:flex-col [@media(max-width:720px)]:items-start
      `}
    >
      <div>
        <p className="eyebrow">This week&rsquo;s roast</p>
        <h2 className="mt-2 text-[clamp(1.9rem,3vw,2.5rem)]">Our favorites</h2>
      </div>

      <p
        className={`
          max-w-[34ch] text-[0.95rem] text-roast
          text-right [@media(max-width:720px)]:text-left
        `}
      >
        Four ways to drink your coffee — ground fresh for the brew
        method you already love.
      </p>
    </div>
  );
}
