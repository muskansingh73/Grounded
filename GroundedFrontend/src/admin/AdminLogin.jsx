import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { TextField } from './ui.jsx';

export default function AdminLogin() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5">
      <form onSubmit={handleSubmit} className="w-full max-w-[400px] rounded-[22px] border border-line bg-paper p-9">
        <p className="eyebrow">Grounded admin</p>
        <h1 className="mt-2.5 text-[1.7rem]">Sign in</h1>

        <div className="mt-7 flex flex-col gap-5">
          <TextField
            label="Email"
            type="email"
            autoComplete="username"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            autoFocus
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          {error && (
            <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary justify-center disabled:opacity-60">
            {busy ? 'Signing in…' : 'Enter admin'}
          </button>
        </div>

        <Link to="/" className="hero-link mt-6">
          Back to the shop
        </Link>
      </form>
    </div>
  );
}