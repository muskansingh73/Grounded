import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import { ORDER_STAGES, money } from '../utils/checkout.js';
import { Card, PageHeader, StatusBadge, formatDateTime } from './ui.jsx';

export default function AdminDashboard() {
  const stats = useApi('/api/admin/stats');
  const recent = useApi('/api/admin/orders?limit=5');

  const s = stats.data;
  const orders = recent.data?.orders ?? [];
  const show = (value) => (s ? value : '…');

  const cards = [
    { label: 'Total orders', value: show(s?.totalOrders) },
    { label: 'Revenue (paid)', value: show(s && money(s.revenue)) },
    { label: 'Open orders', value: show(s?.openOrders) },
    { label: 'Delivered', value: show(s?.delivered) },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="A quick look at how the shop is doing.">
        <Link to="/admin/products/new" className="btn btn-primary btn-small">Add product</Link>
        <Link to="/admin/orders/new" className="btn btn-outline btn-small">Add order</Link>
        <Link to="/admin/seo" className="btn btn-outline btn-small">Edit SEO</Link>
      </PageHeader>

      {(stats.error || recent.error) && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-100 px-5 py-3 text-[0.88rem] text-red-800">
          {stats.error || recent.error}
        </p>
      )}

      <div className="grid grid-cols-4 gap-5 [@media(max-width:1100px)]:grid-cols-2 [@media(max-width:480px)]:grid-cols-1">
        {cards.map((c) => (
          <div key={c.label} className="rounded-[20px] border border-line bg-paper p-6">
            <p className="text-[0.8rem] font-semibold text-oliveDark">{c.label}</p>
            <p className="mt-2 font-display text-[1.9rem] text-espresso">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 [grid-template-columns:1.4fr_1fr] [@media(max-width:1100px)]:grid-cols-1">
        <Card
          title="Recent orders"
          action={<Link to="/admin/orders" className="text-[0.85rem] font-semibold text-oliveDark underline underline-offset-4">View all</Link>}
        >
          {orders.length === 0 ? (
            <p className="text-[0.92rem] text-roast">
              {recent.loading ? 'Loading…' : 'No orders yet. Orders placed on the shop, or added here, will show up.'}
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/admin/orders/${o.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 transition-colors hover:bg-beige/50"
                  >
                    <span>
                      <span className="block font-semibold text-espresso">{o.id}</span>
                      <span className="block text-[0.8rem] text-roastLight">
                        {o.customer.name} · {formatDateTime(o.createdAt)}
                      </span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="font-display text-espresso">{money(o.totals.total)}</span>
                      <StatusBadge stage={o.stage} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Orders by status">
          <ul className="flex flex-col gap-3.5">
            {ORDER_STAGES.map((stage, i) => {
              const count = s?.byStage[i] ?? 0;
              const pct = s?.totalOrders ? (count / s.totalOrders) * 100 : 0;
              return (
                <li key={stage.key}>
                  <div className="mb-1.5 flex justify-between text-[0.85rem]">
                    <span className="text-roast">{stage.title}</span>
                    <span className="font-semibold text-espresso">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-beigeDark/50">
                    <div className="h-full rounded-full bg-olive" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-[0.75rem] text-roastLight">
            Unpaid or cash-on-delivery orders: {s ? s.unpaidOrders : '…'}
          </p>
        </Card>
      </div>
    </>
  );
}