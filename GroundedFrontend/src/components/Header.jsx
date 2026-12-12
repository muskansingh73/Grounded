import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductContext.jsx';
import { money } from '../utils/checkout.js';
import AuthLinks from './AuthLinks.jsx';

const popularSearches = ['Espresso', 'Cold Brew', 'Cappuccino', 'Filter Coffee'];

// Reused on every top-level nav link (Shop / Our Story / Contact).
const navLinkBase = `
  text-[0.95rem] font-medium
  px-3.5 py-2.5 rounded-lg
  transition-colors duration-200
`;
const navLinkIdle = 'text-roast hover:bg-espresso/[0.06] hover:text-espresso';
const navLinkActive = 'bg-espresso/[0.08] text-espresso';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, search } = useLocation();

  const isHome = pathname === '/';

  // Transparent only on the homepage, only at the very top, and only
  // while no menu or search panel is open. Everywhere else it is solid.
  const solid = scrolled || !isHome || menuOpen || searchOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close everything whenever the page (or its ?search) changes.
  useEffect(() => {
    setMenuOpen(false);
    setCategoriesOpen(false);
    setSearchOpen(false);
  }, [pathname, search]);

  const navLinkClass = ({ isActive }) =>
    `${navLinkBase} ${isActive ? navLinkActive : navLinkIdle}`;

  function toggleMenu() {
    setMenuOpen((v) => !v);
    setSearchOpen(false);
  }

  function toggleSearch() {
    setSearchOpen((v) => !v);
    setMenuOpen(false);
  }

  const mainBarClass = `
    border-b transition-colors duration-300
    ${solid ? 'border-line bg-beige/95 backdrop-blur' : 'border-transparent bg-transparent'}
  `;

  return (
    <header className="sticky top-0 z-[100]">
      <TopBar />

      <div className={mainBarClass}>
        <div className="wrap flex h-20 items-center justify-between gap-6">
          <Logo />

          <MainNav
            menuOpen={menuOpen}
            categoriesOpen={categoriesOpen}
            setCategoriesOpen={setCategoriesOpen}
            navLinkClass={navLinkClass}
          />

          <HeaderActions
            searchOpen={searchOpen}
            onToggleSearch={toggleSearch}
            onToggleMenu={toggleMenu}
            menuOpen={menuOpen}
          />
        </div>
      </div>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
    </header>
  );
}

function TopBar() {
  return (
    <div className="bg-espresso text-[0.78rem] text-beige">
      <div className="wrap flex items-center justify-between py-2 tracking-[0.01em]">
        <span>Free shipping on orders over $40</span>
        <span className="hidden opacity-75 sm:inline">
          Roasted &amp; shipped every Monday
        </span>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <Link
      to="/"
      className={`
        inline-flex items-baseline gap-2
        whitespace-nowrap
        font-display text-[1.6rem] font-semibold text-espresso
      `}
    >
      Grounded
      <span className="inline-block h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
    </Link>
  );
}

function MainNav({ menuOpen, categoriesOpen, setCategoriesOpen, navLinkClass }) {
  // Below 900px this becomes a full-width dropdown panel under the header.
  const navClass = `
    flex items-center gap-2
    ${menuOpen ? '[@media(max-width:900px)]:flex' : '[@media(max-width:900px)]:hidden'}
    [@media(max-width:900px)]:absolute
    [@media(max-width:900px)]:left-0 [@media(max-width:900px)]:right-0
    [@media(max-width:900px)]:top-full
    [@media(max-width:900px)]:flex-col [@media(max-width:900px)]:items-stretch
    [@media(max-width:900px)]:gap-0.5
    [@media(max-width:900px)]:border-b [@media(max-width:900px)]:border-line
    [@media(max-width:900px)]:bg-cream
    [@media(max-width:900px)]:px-5 [@media(max-width:900px)]:pb-5 [@media(max-width:900px)]:pt-2.5
  `;

  return (
    <nav className={navClass}>
      <NavLink className={navLinkClass} to="/shop" end>
        Shop
      </NavLink>

      <CategoriesDropdown
        open={categoriesOpen}
        setOpen={setCategoriesOpen}
      />

      <NavLink className={navLinkClass} to="/about">
        Our Story
      </NavLink>
      <NavLink className={navLinkClass} to="/contact">
        Contact
      </NavLink>

      <MobileAuthLinks />
    </nav>
  );
}

function CategoriesDropdown({ open, setOpen }) {
  const { categories } = useProducts();

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`${navLinkBase} ${navLinkIdle}`}
      >
        Categories
      </button>

      {open && (
        <ul
          className={`
            absolute left-0 top-[calc(100%+6px)]
            min-w-[190px] rounded-2xl border border-line bg-cream p-2 shadow-soft
            [@media(max-width:900px)]:static [@media(max-width:900px)]:mt-1 [@media(max-width:900px)]:shadow-none
          `}
        >
          {categories.map((c) => (
            <li key={c}>
              <Link
                to={`/shop?category=${encodeURIComponent(c)}`}
                className="block rounded-lg px-3 py-2.5 text-[0.92rem] text-roast hover:bg-beige hover:text-espresso"
              >
                {c}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MobileAuthLinks() {
  return (
    <div
      className={`
        hidden
        [@media(max-width:900px)]:mt-2 [@media(max-width:900px)]:flex
        [@media(max-width:900px)]:items-center [@media(max-width:900px)]:gap-3
        [@media(max-width:900px)]:border-t [@media(max-width:900px)]:border-line
        [@media(max-width:900px)]:px-3.5 [@media(max-width:900px)]:pb-1 [@media(max-width:900px)]:pt-3.5
      `}
    >
      <AuthLinks mobile />
    </div>
  );
}

function HeaderActions({ searchOpen, onToggleSearch, onToggleMenu, menuOpen }) {
  const { count } = useCart();

  return (
    <div className="flex items-center gap-3.5">
      <button
        type="button"
        onClick={onToggleSearch}
        aria-label={searchOpen ? 'Close search' : 'Open search'}
        aria-expanded={searchOpen}
        className={`
          flex h-10 w-10 items-center justify-center rounded-full
          text-espresso transition-colors duration-200
          hover:bg-espresso/[0.08]
          ${searchOpen ? 'bg-espresso/[0.08]' : ''}
        `}
      >
        <SearchIcon />
      </button>

      <AuthLinks />

      <Link to="/cart" aria-label="View cart" className="relative inline-flex text-espresso">
        <CartIcon />
        {count > 0 && (
          <span
            className={`
              absolute -right-2.5 -top-1.5
              flex h-[17px] w-[17px] items-center justify-center rounded-full
              bg-oliveDark text-[0.65rem] font-bold text-cream
            `}
          >
            {count}
          </span>
        )}
      </Link>

      <button
        onClick={onToggleMenu}
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        className="hidden flex-col gap-[5px] p-1.5 [@media(max-width:900px)]:flex"
      >
        <span className="h-0.5 w-[22px] rounded-sm bg-espresso" />
        <span className="h-0.5 w-[22px] rounded-sm bg-espresso" />
        <span className="h-0.5 w-[22px] rounded-sm bg-espresso" />
      </button>
    </div>
  );
}

// The search drops down under the header, full width, with live results.
function SearchPanel({ onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { products } = useProducts();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const trimmed = query.trim();
  const needle = trimmed.toLowerCase();
  const results = needle
    ? products
        .filter((p) => `${p.name} ${p.type} ${p.notes}`.toLowerCase().includes(needle))
        .slice(0, 4)
    : [];

  function handleSubmit(e) {
    e.preventDefault();
    if (!trimmed) return;
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    onClose();
  }

  return (
    <>
      {/* Dim backdrop: clicking anywhere outside the panel closes it. */}
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="fixed inset-0 -z-10 cursor-default bg-espresso/30"
      />

      <div
        role="search"
        className="absolute left-0 right-0 top-full animate-fadeDown border-b border-line bg-cream shadow-soft"
      >
        <div className="wrap py-7">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-4 border-b-2 border-espresso pb-3"
          >
            <SearchIcon />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search espresso, cold brew, filter…"
              aria-label="Search products"
              className={`
                min-w-0 flex-1 bg-transparent
                font-display text-[1.5rem] text-espresso
                placeholder:text-roastLight/60
                focus:outline-none
              `}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 2l12 12M14 2L2 14" stroke="#34241A" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </form>

          <SearchBody
            query={trimmed}
            results={results}
            onClose={onClose}
          />
        </div>
      </div>
    </>
  );
}

function SearchBody({ query, results, onClose }) {
  if (!query) {
    return (
      <div className="mt-6">
        <p className="eyebrow">Popular searches</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {popularSearches.map((term) => (
            <Link
              key={term}
              to={`/shop?q=${encodeURIComponent(term)}`}
              onClick={onClose}
              className={`
                rounded-full border-[1.5px] border-beigeDark px-4 py-2
                text-[0.88rem] font-semibold text-roast
                transition-colors duration-200 hover:border-olive
              `}
            >
              {term}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <p className="mt-6 text-[0.92rem] text-roast">
        No matches for &ldquo;{query}&rdquo;. Try &ldquo;espresso&rdquo; or &ldquo;cold brew&rdquo;.
      </p>
    );
  }

  return (
    <div className="mt-6">
      <ul className="grid grid-cols-2 gap-3 [@media(max-width:700px)]:grid-cols-1">
        {results.map((p) => (
          <li key={p.id}>
            <Link
              to={`/shop?q=${encodeURIComponent(p.name)}`}
              onClick={onClose}
              className={`
                flex items-center gap-4 rounded-2xl border border-line bg-paper p-3
                transition-colors duration-200 hover:bg-beige
              `}
            >
              <span
                style={{ background: p.accent }}
                className="h-12 w-12 shrink-0 rounded-xl"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[1rem] text-espresso">
                  {p.name}
                </span>
                <span className="block text-[0.8rem] text-roastLight">{p.type}</span>
              </span>
              <span className="font-display text-espresso">{money(p.price)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        to={`/shop?q=${encodeURIComponent(query)}`}
        onClick={onClose}
        className="hero-link mt-5"
      >
        See all results for &ldquo;{query}&rdquo;
      </Link>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 4h2l1.6 9.6a2 2 0 0 0 2 1.7h8a2 2 0 0 0 2-1.6L20 8H6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="20" r="1.3" fill="currentColor" />
      <circle cx="17" cy="20" r="1.3" fill="currentColor" />
    </svg>
  );
}