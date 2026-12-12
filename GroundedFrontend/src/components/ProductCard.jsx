import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/checkout.js';

const strengthLabel = { 1: 'Mild', 2: 'Medium', 3: 'Strong' };

export default function ProductCard({ product }) {
  const { name, type, notes, strength, price, icon, accent, image } = product;
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  function handleAddToCart() {
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article
      className={`
        flex flex-col overflow-hidden rounded-[22px]
        border border-line bg-cream
        transition-all duration-300
        hover:-translate-y-1.5 hover:shadow-soft
      `}
    >
      <ProductVisual icon={icon} accent={accent} strength={strength} image={image} name={name} />
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pb-6 pt-5">
        <h3 className="text-[1.2rem]">{name}</h3>
        <p className="text-[0.85rem] font-semibold text-oliveDark">{type}</p>
        <p className="mt-0.5 text-[0.9rem] text-roast">{notes}</p>

        <RoastScale strength={strength} />

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-display text-[1.3rem] text-espresso">
            {money(price)}
          </span>
          <button
            type="button"
            onClick={handleAddToCart}
            className="btn btn-primary btn-small"
          >
            {justAdded ? 'Added ✓' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductVisual({ icon, accent, strength, image, name }) {
  return (
    <div
      style={{ background: accent }}
      className={`
        relative flex items-end justify-center overflow-hidden
        ${image ? 'h-[190px]' : 'min-h-[148px] pt-[30px]'}
      `}
    >
      {image ? (
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <CoffeeIcon variant={icon} />
      )}

      <span
        className={`
          absolute right-3.5 top-3.5 rounded-full
          bg-cream/[0.92] px-[11px] py-[5px]
          text-[0.72rem] font-semibold text-espresso
        `}
      >
        {strengthLabel[strength]}
      </span>
    </div>
  );
}

function RoastScale({ strength }) {
  return (
    <div
      className="mt-2.5 flex items-center gap-1.5"
      aria-label={`Strength: ${strengthLabel[strength]}`}
    >
      {[1, 2, 3].map((level) => (
        <span
          key={level}
          className={`h-2 w-2 rounded-full ${level <= strength ? 'bg-roast' : 'bg-beigeDark'}`}
        />
      ))}
      <span className="ml-1.5 text-[0.72rem] text-roastLight">Mild — Strong</span>
    </div>
  );
}

function CoffeeIcon({ variant }) {
  switch (variant) {
    case 'espresso':
      return (
        <svg width="72" height="76" viewBox="0 0 72 76" fill="none">
          <ellipse cx="36" cy="66" rx="26" ry="5" fill="rgba(0,0,0,0.18)" />
          <path d="M18 30h36l-4 30a8 8 0 0 1-8 7H30a8 8 0 0 1-8-7l-4-30z" fill="rgba(52,36,26,0.9)" />
          <ellipse cx="36" cy="30" rx="18" ry="5" fill="rgba(246,241,227,0.85)" />
          <ellipse cx="36" cy="30" rx="18" ry="5" fill="url(#espGrad)" />
          <path d="M53 34c9-1 15 5 15 12s-7 12-15 11" stroke="rgba(246,241,227,0.85)" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M30 12c-1 3-1 5 0 8M40 10c-1 3-1 5 0 8" stroke="rgba(246,241,227,0.55)" strokeWidth="2.6" strokeLinecap="round" />
          <defs>
            <radialGradient id="espGrad" cx="0.4" cy="0.3" r="0.8">
              <stop offset="0%" stopColor="#8A5A38" />
              <stop offset="100%" stopColor="#34241A" />
            </radialGradient>
          </defs>
        </svg>
      );

    case 'cappuccino':
      return (
        <svg width="76" height="78" viewBox="0 0 76 78" fill="none">
          <ellipse cx="38" cy="68" rx="30" ry="5.5" fill="rgba(0,0,0,0.18)" />
          <path d="M14 30h48l-5 33a9 9 0 0 1-9 8H28a9 9 0 0 1-9-8l-5-33z" fill="rgba(52,36,26,0.85)" />
          <ellipse cx="38" cy="30" rx="24" ry="6" fill="rgba(246,241,227,0.95)" />
          <path d="M20 29c4-3 8-4 18-4s14 1 18 4" stroke="rgba(140,110,80,0.5)" strokeWidth="2" fill="none" />
          <circle cx="30" cy="29" r="1.6" fill="rgba(140,110,80,0.6)" />
          <circle cx="38" cy="27.5" r="1.6" fill="rgba(140,110,80,0.6)" />
          <circle cx="46" cy="29" r="1.6" fill="rgba(140,110,80,0.6)" />
          <path d="M59 36c9-1 15 5 15 12s-7 12-15 11" stroke="rgba(246,241,227,0.85)" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'filter':
      return (
        <svg width="72" height="82" viewBox="0 0 72 82" fill="none">
          <ellipse cx="36" cy="76" rx="24" ry="5" fill="rgba(0,0,0,0.18)" />
          <path d="M16 8h40l-6 30a4 4 0 0 1-4 3H26a4 4 0 0 1-4-3L16 8z" fill="rgba(246,241,227,0.9)" />
          <path d="M20 12h32" stroke="rgba(52,36,26,0.5)" strokeWidth="2" />
          <path d="M35 41v14" stroke="rgba(52,36,26,0.55)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M18 55h36l-4 16a7 7 0 0 1-7 6H29a7 7 0 0 1-7-6l-4-16z" fill="rgba(52,36,26,0.9)" />
          <ellipse cx="36" cy="55" rx="18" ry="4.5" fill="#8A5A38" />
        </svg>
      );

    case 'coldbrew':
    default:
      return (
        <svg width="66" height="82" viewBox="0 0 66 82" fill="none">
          <ellipse cx="33" cy="76" rx="22" ry="5" fill="rgba(0,0,0,0.18)" />
          <path d="M14 14h38l-5 56a7 7 0 0 1-7 6H26a7 7 0 0 1-7-6l-5-56z" fill="rgba(255,255,255,0.14)" />
          <path d="M16 34h34l-4 34a6 6 0 0 1-6 5H26a6 6 0 0 1-6-5l-4-34z" fill="rgba(52,36,26,0.85)" />
          <rect x="24" y="20" width="8" height="10" rx="2" fill="rgba(246,241,227,0.8)" />
          <rect x="35" y="26" width="7" height="9" rx="2" fill="rgba(246,241,227,0.7)" />
          <path d="M33 6v14" stroke="rgba(246,241,227,0.85)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}
