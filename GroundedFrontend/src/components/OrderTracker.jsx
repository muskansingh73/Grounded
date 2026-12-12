import { Link } from 'react-router-dom';
import { ORDER_STAGES, estimatedDelivery, money } from '../utils/checkout.js';

const keyframes = `
  @keyframes trackPulse {
    0%   { box-shadow: 0 0 0 0 rgba(110, 122, 69, 0.45); }
    100% { box-shadow: 0 0 0 12px rgba(110, 122, 69, 0); }
  }
`;

const lastStage = ORDER_STAGES.length - 1;

export default function OrderTracker({ order, onAdvance }) {
  const delivered = order.stage === lastStage;
  const shipped = order.stage >= 3;

  return (
    <div className="mx-auto max-w-[760px]">
      <style>{keyframes}</style>

      <div className="rounded-[22px] border border-line bg-paper p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[0.78rem] font-semibold text-oliveDark">Order</p>
            <h2 className="mt-1 text-[1.5rem]">{order.id}</h2>
            <p className="mt-1 text-[0.85rem] text-roastLight">
              Placed {new Date(order.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>
          <span className="rounded-full bg-olive px-4 py-2 text-[0.82rem] font-semibold text-cream">
            {ORDER_STAGES[order.stage].title}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-5 border-t border-line pt-5 [@media(max-width:560px)]:grid-cols-1">
          <div>
            <p className="text-[0.78rem] font-semibold text-oliveDark">
              {delivered ? 'Delivered' : 'Estimated delivery'}
            </p>
            <p className="mt-1 text-espresso">{estimatedDelivery(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-[0.78rem] font-semibold text-oliveDark">Courier tracking</p>
            {shipped ? (
              <p className="mt-1 text-espresso">
                {order.courier}
                <br />
                <span className="font-mono text-[0.9rem]">{order.trackingNumber}</span>
              </p>
            ) : (
              <p className="mt-1 text-[0.9rem] text-roast">The tracking number appears once your order ships.</p>
            )}
          </div>
        </div>
      </div>

      <ol className="mt-8 flex flex-col" aria-label="Order progress">
        {ORDER_STAGES.map((stage, i) => {
          const done = i < order.stage || delivered;
          const current = i === order.stage && !delivered;
          return (
            <li key={stage.key} className="flex gap-5">
              <div className="flex flex-col items-center">
                <span
                  style={current ? { animation: 'trackPulse 1.6s ease-out infinite' } : undefined}
                  className={`
                    flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2
                    ${done ? 'border-olive bg-olive' : current ? 'border-olive bg-cream' : 'border-beigeDark bg-cream'}
                  `}
                >
                  {done ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8.5l3.2 3.2L13 4.8" stroke="#F6F1E3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : current ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-olive" />
                  ) : null}
                </span>
                {i < lastStage && (
                  <span className={`w-0.5 flex-1 ${i < order.stage ? 'bg-olive' : 'bg-beigeDark'}`} style={{ minHeight: 36 }} />
                )}
              </div>

              <div className="pb-8">
                <p className={`text-[1.02rem] font-semibold ${done || current ? 'text-espresso' : 'text-roastLight'}`}>
                  {stage.title}
                </p>
                <p className={`mt-0.5 text-[0.88rem] ${done || current ? 'text-roast' : 'text-roastLight/80'}`}>
                  {stage.text}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="rounded-[22px] border border-line bg-paper p-6">
        <p className="text-[0.78rem] font-semibold text-oliveDark">Delivering to</p>
        <p className="mt-2 text-espresso">{order.customer.name}</p>
        <p className="text-[0.92rem] text-roast">
          {order.address.line1}
          {order.address.line2 && `, ${order.address.line2}`}, {order.address.city}, {order.address.state} {order.address.postal}
        </p>
        <p className="mt-3 text-[0.85rem] text-roastLight">
          {order.items.reduce((n, l) => n + l.qty, 0)} item(s) · {money(order.totals.total)} · {order.payment.label}
        </p>
      </div>

      {!delivered && onAdvance && (
        <div className="mt-6 rounded-[18px] border border-dashed border-beigeDark p-5 text-center">
          <button type="button" onClick={onAdvance} className="btn btn-outline btn-small">
            Demo: move to the next step
          </button>
          <p className="mt-2 text-[0.75rem] text-roastLight">
            Demo control only. A real backend will update the stage as the roastery and courier report progress.
          </p>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link to="/track" className="hero-link">
          Track a different order
        </Link>
      </div>
    </div>
  );
}