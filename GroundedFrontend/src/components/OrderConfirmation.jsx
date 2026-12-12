import { Link } from 'react-router-dom';
import { estimatedDelivery, money } from '../utils/checkout.js';

// Keyframes live here so the component works on its own.
const keyframes = `
  @keyframes confirmPop {
    0%   { transform: scale(0.6); opacity: 0; }
    70%  { transform: scale(1.08); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes confirmDraw {
    to { stroke-dashoffset: 0; }
  }
`;

export default function OrderConfirmation({ order }) {
  const firstName = order.customer.name.split(' ')[0];

  return (
    <div className="mx-auto max-w-[760px]">
      <style>{keyframes}</style>

      <div className="text-center">
        <CheckBadge />
        <p className="eyebrow mt-6">Order confirmed</p>
        <h1 className="mt-2.5 text-[clamp(2rem,3.6vw,2.8rem)]">Thank you, {firstName}!</h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-roast">
          Your order <strong className="text-espresso">{order.id}</strong> is in. We will roast
          your coffee fresh and get it on its way.
        </p>
        <EmailNotice status={order.emailStatus} email={order.customer.email} />
      </div>

      <div className="mt-10 grid grid-cols-2 gap-5 [@media(max-width:700px)]:grid-cols-1">
        <InfoCard title="Estimated delivery">
          <p className="font-display text-[1.25rem] text-espresso">
            {estimatedDelivery(order.createdAt)}
          </p>
          <p className="mt-1 text-[0.85rem] text-roastLight">Roasted to order, delivered in about 5 days.</p>
        </InfoCard>

        <InfoCard title="Payment">
          <p className="text-espresso">{order.payment.label}</p>
          <p className="mt-1 text-[0.85rem] text-roastLight">{order.payment.status}</p>
        </InfoCard>

        <InfoCard title="Delivering to">
          <p className="text-espresso">{order.customer.name}</p>
          <p className="text-[0.92rem] text-roast">
            {order.address.line1}
            {order.address.line2 && `, ${order.address.line2}`}
            <br />
            {order.address.city}, {order.address.state} {order.address.postal}
          </p>
          <p className="mt-1 text-[0.85rem] text-roastLight">{order.customer.phone}</p>
        </InfoCard>

        <InfoCard title="Order total">
          <p className="font-display text-[1.25rem] text-espresso">{money(order.totals.total)}</p>
          <p className="mt-1 text-[0.85rem] text-roastLight">
            {order.items.reduce((n, l) => n + l.qty, 0)} item(s)
          </p>
        </InfoCard>
      </div>

      <div className="mt-5 rounded-[22px] border border-line bg-paper p-7">
        <h2 className="text-[1.1rem]">What you ordered</h2>
        <ul className="mt-5 flex flex-col gap-4">
          {order.items.map((line) => (
            <li key={line.id} className="flex items-center gap-3.5">
              <span style={{ background: line.accent }} className="h-12 w-12 shrink-0 rounded-xl" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-espresso">{line.name}</span>
                <span className="block text-[0.8rem] text-roastLight">
                  {line.type} · Qty {line.qty}
                </span>
              </span>
              <span className="font-display text-espresso">{money(line.price * line.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-6 flex flex-col gap-2 border-t border-line pt-5 text-[0.92rem]">
          <TotalRow label="Subtotal" value={money(order.totals.subtotal)} />
          {order.totals.discount > 0 && (
            <TotalRow label={`Discount (${order.promoCode})`} value={`-${money(order.totals.discount)}`} />
          )}
          <TotalRow label="Shipping" value={order.totals.shipping === 0 ? 'Free' : money(order.totals.shipping)} />
          <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
            <dt className="font-semibold text-espresso">Total</dt>
            <dd className="font-display text-[1.2rem] text-espresso">{money(order.totals.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link to={`/track/${order.id}`} className="btn btn-primary">
          Track your order
        </Link>
        <Link to="/shop" className="btn btn-outline">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}

function CheckBadge() {
  return (
    <div
      className="mx-auto flex h-[84px] w-[84px] items-center justify-center rounded-full bg-olive"
      style={{ animation: 'confirmPop 0.6s ease-out both' }}
      aria-hidden="true"
    >
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none">
        <path
          d="M10 22l8 8 14-17"
          stroke="#F6F1E3"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ strokeDasharray: 40, strokeDashoffset: 40, animation: 'confirmDraw 0.5s 0.35s ease-out forwards' }}
        />
      </svg>
    </div>
  );
}

function EmailNotice({ status, email }) {
  const messages = {
    sent: `A confirmation email is on its way to ${email}.`,
    logged: `Email is in test mode: the confirmation for ${email} was printed in the server terminal.`,
    failed: 'We could not send your confirmation email just now, but your order is placed and saved here.',
  };
  if (!messages[status]) return null;

  return (
    <p
      className={`
        mx-auto mt-5 max-w-[52ch] rounded-full px-5 py-2.5 text-[0.88rem]
        ${status === 'failed' ? 'bg-beige text-roast' : 'bg-oliveLight/30 text-oliveDark'}
      `}
    >
      {messages[status]}
    </p>
  );
}

function InfoCard({ title, children }) {
  return (
    <div className="rounded-[22px] border border-line bg-paper p-6">
      <p className="mb-2 text-[0.78rem] font-semibold text-oliveDark">{title}</p>
      {children}
    </div>
  );
}

function TotalRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-roast">{label}</dt>
      <dd className="text-espresso">{value}</dd>
    </div>
  );
}