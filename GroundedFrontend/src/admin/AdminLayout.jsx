import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AdminLogin from './AdminLogin.jsx';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders', end: true },
  { to: '/admin/orders/new', label: 'Add order', end: true },
  { to: '/admin/products', label: 'Products', end: false },
  { to: '/admin/seo', label: 'SEO & meta', end: true },
];

export default function AdminLayout() {
  const { user, loading, isAdmin, logout } = useAuth();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-cream text-roast">Loading…</div>;
  }
  if (!user) return <AdminLogin />;
  if (!isAdmin) return <NotAnAdmin user={user} onSignOut={logout} />;

  return (
    <div className="min-h-screen bg-cream [@media(min-width:901px)]:grid [@media(min-width:901px)]:[grid-template-columns:250px_1fr]">
      <aside
        className={`
          flex flex-col gap-8 bg-espresso p-6 text-cream
          [@media(min-width:901px)]:sticky [@media(min-width:901px)]:top-0 [@media(min-width:901px)]:h-screen
          [@media(max-width:900px)]:flex-row [@media(max-width:900px)]:items-center
          [@media(max-width:900px)]:gap-4 [@media(max-width:900px)]:overflow-x-auto [@media(max-width:900px)]:p-4
        `}
      >
        <div className="whitespace-nowrap font-display text-[1.4rem]">
          Grounded <span className="text-[0.8rem] text-oliveLight">admin</span>
        </div>

        <nav className="flex flex-col gap-1 [@media(max-width:900px)]:flex-row">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `
                whitespace-nowrap rounded-xl px-4 py-2.5 text-[0.92rem] font-medium
                transition-colors duration-200
                ${isActive ? 'bg-cream text-espresso' : 'text-cream/80 hover:bg-cream/10 hover:text-cream'}
              `}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1 text-[0.88rem] [@media(max-width:900px)]:ml-auto [@media(max-width:900px)]:mt-0 [@media(max-width:900px)]:flex-row">
          <span className="truncate px-4 pb-1 text-[0.75rem] text-cream/60 [@media(max-width:900px)]:hidden">{user.email}</span>
          <a href="/" target="_blank" rel="noreferrer" className="whitespace-nowrap rounded-xl px-4 py-2.5 text-cream/80 hover:bg-cream/10 hover:text-cream">
            View shop ↗
          </a>
          <button
            type="button"
            onClick={logout}
            className="whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-cream/80 hover:bg-cream/10 hover:text-cream"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 p-8 [@media(max-width:560px)]:p-5">
        <Outlet />
      </main>
    </div>
  );
}

// Signed in, but with a normal customer account.
function NotAnAdmin({ user, onSignOut }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5">
      <div className="w-full max-w-[420px] rounded-[22px] border border-line bg-paper p-9 text-center">
        <h1 className="text-[1.5rem]">This is not an admin account</h1>
        <p className="mt-3 text-[0.92rem] text-roast">
          You are signed in as {user.email}. Sign out, then sign in with the admin email.
        </p>
        <button type="button" onClick={onSignOut} className="btn btn-primary mt-6">
          Sign out
        </button>
      </div>
    </div>
  );
}