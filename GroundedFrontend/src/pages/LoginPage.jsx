import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const inputClass = `
  rounded-[10px] border-[1.5px] border-beigeDark bg-cream
  px-3.5 py-3
  font-body text-[0.96rem] text-espresso
  focus:border-olive focus:outline-none
`;
const labelClass = 'flex flex-col gap-2 text-[0.85rem] font-semibold text-roast';

export default function LoginPage() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const signedIn = await login(form.email, form.password);
      navigate(signedIn.role === 'admin' ? '/admin' : location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-cream px-5 py-16">
        <div className="w-full max-w-[420px] rounded-[22px] border border-line bg-paper p-9 text-center">
          <h1 className="text-[1.6rem]">You are signed in</h1>
          <p className="mt-3 text-roast">Signed in as {user.email}.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="btn btn-primary btn-small">Continue shopping</Link>
            <button type="button" onClick={logout} className="btn btn-outline btn-small">Sign out</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-cream px-5 py-16">
      <div className="w-full max-w-[420px] rounded-[22px] border border-line bg-paper p-9">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2.5 text-[1.8rem]">Log in</h1>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-[18px]">
          <label className={labelClass}>
            Email
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label className={labelClass}>
            Password
            <input
              className={inputClass}
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary mt-1 disabled:opacity-60">
            {busy ? 'Signing in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-7 text-[0.88rem] text-roast">
          New here?{' '}
          <Link to="/register" className="font-semibold text-espresso underline decoration-olive/40 underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}