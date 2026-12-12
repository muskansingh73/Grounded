import { Link } from 'react-router-dom';

const footerLinkClass = 'text-[0.9rem] hover:text-cream';
const socialLinkClass = `
  flex h-[34px] w-[34px] items-center justify-center rounded-full
  border border-cream/30
  text-[0.7rem] font-semibold text-cream
  transition-colors duration-200
  hover:border-olive hover:bg-olive
`;

export default function Footer() {
  return (
    <footer className="bg-espresso pt-[72px] text-cream/80">
      <div
        className={`
          wrap grid gap-10 border-b border-cream/[0.14] pb-14
          [grid-template-columns:1.4fr_0.8fr_0.8fr_1.1fr]
          [@media(max-width:900px)]:grid-cols-2 [@media(max-width:900px)]:gap-y-10
          [@media(max-width:560px)]:grid-cols-1
        `}
      >
        <BrandColumn />
        <LinkColumn
          title="Shop"
          links={[
            { label: 'All beans', to: '/shop' },
            { label: 'Light roast', to: '/shop' },
            { label: 'Dark roast', to: '/shop' },
            { label: 'Subscriptions', href: '#featured' },
          ]}
        />
        <LinkColumn
          title="Company"
          links={[
            { label: 'Our story', to: '/about' },
            { label: 'Contact', to: '/contact' },
            { label: 'Track order', to: '/track' },
            { label: 'Log in', to: '/login' },
            { label: 'Register', to: '/register' },
          ]}
        />
        <NewsletterColumn />
      </div>

      <FooterBottom />
    </footer>
  );
}

function BrandColumn() {
  return (
    <div>
      <Link to="/" className="inline-flex items-baseline gap-2 font-display text-[1.4rem] text-cream">
        Grounded
        <span className="inline-block h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
      </Link>
      <p className="mt-4 max-w-[32ch] text-[0.9rem]">
        Small-batch coffee, roasted weekly in Chicago and shipped across
        the country.
      </p>
      <div className="mt-[22px] flex gap-2.5">
        <a href="#" aria-label="Instagram" className={socialLinkClass}>IG</a>
        <a href="#" aria-label="Twitter" className={socialLinkClass}>TW</a>
        <a href="#" aria-label="Pinterest" className={socialLinkClass}>PT</a>
      </div>
    </div>
  );
}

function LinkColumn({ title, links }) {
  return (
    <div>
      <h4 className="text-[0.95rem] text-cream">{title}</h4>
      <ul className="mt-[18px] flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            {link.to ? (
              <Link to={link.to} className={footerLinkClass}>
                {link.label}
              </Link>
            ) : (
              <a href={link.href} className={footerLinkClass}>
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function NewsletterColumn() {
  return (
    <div>
      <h4 className="text-[0.95rem] text-cream">Stay in the loop</h4>
      <p className="mt-3.5 max-w-[26ch] text-[0.88rem]">
        New harvests and roast notes, twice a month.
      </p>
      <form onSubmit={(e) => e.preventDefault()} className="mt-[18px] flex gap-2">
        <input
          type="email"
          placeholder="you@email.com"
          aria-label="Email address"
          className={`
            min-w-0 flex-1 rounded-full
            border border-cream/30 bg-transparent
            px-3.5 py-[11px] text-[0.88rem] text-cream
            placeholder:text-cream/50
            focus:border-oliveLight focus:outline-none
          `}
        />
        <button type="submit" className="btn btn-cream btn-small">
          Join
        </button>
      </form>
    </div>
  );
}

function FooterBottom() {
  return (
    <div
      className={`
        wrap flex items-center justify-between py-[22px] text-[0.82rem]
        [@media(max-width:560px)]:flex-col [@media(max-width:560px)]:gap-2.5
        [@media(max-width:560px)]:text-center
      `}
    >
      <span>© {new Date().getFullYear()} Grounded Coffee Co.</span>
      <div className="flex gap-[18px]">
        <a href="#">Privacy</a>
        <a href="#">Terms</a>
        <a href="#">Shipping</a>
      </div>
    </div>
  );
}
