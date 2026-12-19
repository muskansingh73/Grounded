import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import OrderTracker from '../components/OrderTracker.jsx';
import Field from '../components/Field.jsx';
import { ORDER_STAGES, money } from '../utils/checkout.js';
import { recallOrder, rememberOrder } from '../utils/lastOrder.js';

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ id: orderId || '', email: user?.email || '' });
  const [order, setOrder] = useState(null);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Asks the server. You need the order number AND the email used at checkout.
  async function lookup(id, email) {
    setBusy(true);
    setError('');
    try {
      const data = await api.post('/api/orders/lookup', { orderId: id, email });
      setOrder(data.order);
      rememberOrder(data.order);
      if (!orderId || orderId.toUpperCase() !== data.order.id) {
        navigate(`/track/${data.order.id}`, { replace: true });
      }
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // Signed-in customers can see all their orders.
  useEffect(() => {
    if (!user) {
      setMine([]);
      return;
    }
    api
      .get('/api/orders/mine')
      .then((data) => setMine(data.orders))
      .catch(() => {});
  }, [user]);

  // Opened a link like /track/GR-ABCD1234: look it up straight away when we
  // already know the email (same browser, or you are signed in).
  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      return;
    }
    setForm((f) => ({ ...f, id: orderId }));

    const known = mine.find((o) => o.id === orderId.toUpperCase());
    if (known) {
      setOrder(known);
      return;
    }
    const email = recallOrder(orderId)?.customer.email || user?.email;
    if (email) lookup(orderId, email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, user, mine]);

  function handleLookup(e) {
    e.preventDefault();
    lookup(form.id.trim(), form.email.trim());
  }

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap">
        <div className="mx-auto mb-10 max-w-[760px]">
          <p className="eyebrow">Order tracking</p>
          <h1 className="mt-2.5 text-[clamp(2rem,3.4vw,2.6rem)]">Where is my coffee?</h1>
        </div>

        {order ? (
          <OrderTracker order={order} />
        ) : (
          <div className="mx-auto max-w-[760px]">
            {busy && orderId && <p className="mb-6 text-roast">Looking up your order…</p>}

            <form
              onSubmit={handleLookup}
              className="flex flex-col gap-4 rounded-[22px] border border-line bg-paper p-8"
            >
              <Field
                label="Order number"
                placeholder="GR-XXXXXXXX"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                required
              />
              <Field
                label="Email used at checkout"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              {error && (
                <p role="alert" className="text-[0.85rem] text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn btn-primary self-start disabled:opacity-60">
                {busy ? 'Looking…' : 'Track order'}
              </button>
            </form>

            {mine.length > 0 && (
              <div className="mt-10">
                <h2 className="text-[1.2rem]">Your orders</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {mine.map((o) => (
                    <li key={o.id}>
                      <Link
                        to={`/track/${o.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-4 transition-colors duration-200 hover:bg-beige"
                      >
                        <span>
                          <span className="block font-semibold text-espresso">{o.id}</span>
                          <span className="block text-[0.8rem] text-roastLight">
                            {new Date(o.createdAt).toLocaleDateString()} · {money(o.totals.total)}
                          </span>
                        </span>
                        <span className="rounded-full bg-cream px-3.5 py-1.5 text-[0.8rem] font-semibold text-oliveDark">
                          {ORDER_STAGES[o.stage].title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {order && (
          <div className="mt-8 text-center">
            <Link to="/track" className="hero-link" onClick={() => setOrder(null)}>
              Track a different order
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}