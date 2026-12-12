import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useOrders } from '../context/OrderContext.jsx';
import OrderTracker from '../components/OrderTracker.jsx';
import Field from '../components/Field.jsx';
import { ORDER_STAGES, money } from '../utils/checkout.js';

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const { orders, getOrder, findOrder, advanceStage } = useOrders();
  const navigate = useNavigate();

  const [form, setForm] = useState({ id: '', email: '' });
  const [error, setError] = useState('');

  const order = orderId ? getOrder(orderId) : null;

  function handleLookup(e) {
    e.preventDefault();
    const found = findOrder(form.id, form.email);
    if (!found) {
      setError('We could not find an order with that number and email.');
      return;
    }
    setError('');
    navigate(`/track/${found.id}`);
  }

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap">
        <div className="mx-auto mb-10 max-w-[760px]">
          <p className="eyebrow">Order tracking</p>
          <h1 className="mt-2.5 text-[clamp(2rem,3.4vw,2.6rem)]">Where is my coffee?</h1>
        </div>

        {order ? (
          <OrderTracker order={order} onAdvance={() => advanceStage(order.id)} />
        ) : (
          <div className="mx-auto max-w-[760px]">
            {orderId && (
              <p className="mb-6 rounded-2xl bg-beige px-5 py-3 text-[0.9rem] text-roast">
                We could not find order {orderId} in this browser. Look it up below.
              </p>
            )}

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
              <button type="submit" className="btn btn-primary self-start">
                Track order
              </button>
            </form>

            {orders.length > 0 && (
              <div className="mt-10">
                <h2 className="text-[1.2rem]">Your recent orders</h2>
                <ul className="mt-4 flex flex-col gap-3">
                  {orders.map((o) => (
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
      </div>
    </section>
  );
}