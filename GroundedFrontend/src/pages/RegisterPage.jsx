import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const inputClass = `
  rounded-[10px] border-[1.5px] bg-cream
  px-3.5 py-3
  font-body text-[0.96rem] text-espresso
  focus:border-olive focus:outline-none
`;
const labelClass = 'flex flex-col gap-2 text-[0.85rem] font-semibold text-roast';

function Field({ label, error, ...props }) {
  return (
    <label className={labelClass}>
      {label}
      <input
        {...props}
        aria-invalid={Boolean(error)}
        className={`${inputClass} ${error ? 'border-red-700' : 'border-beigeDark'}`}
      />
      {error && (
        <span role="alert" className="text-[0.78rem] font-normal text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}

export default function RegisterPage() {
  const { user, register, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setErrors({ ...errors, [key]: undefined });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const found = {};
    if (form.name.trim().length < 2) found.name = 'Enter your name';
    if (form.password.length < 8) found.password = 'Use at least 8 characters';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      await register(form.name.trim(), form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      // Show the server's message next to the field it names.
      setErrors({ name: err.fields.name, email: err.fields.email, password: err.fields.password });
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
        <p className="eyebrow">Join Grounded</p>
        <h1 className="mt-2.5 text-[1.8rem]">Create an account</h1>

        <form onSubmit={handleSubmit} noValidate className="mt-7 flex flex-col gap-[18px]">
          <Field label="Name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
          <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
          <Field
            label="Password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
          />

          {error && (
            <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary mt-1 disabled:opacity-60">
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-7 text-[0.88rem] text-roast">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-espresso underline decoration-olive/40 underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}