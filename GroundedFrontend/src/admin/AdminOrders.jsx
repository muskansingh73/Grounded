import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../context/OrderContext.jsx';
import { ORDER_STAGES, money } from '../utils/checkout.js';
import { PageHeader, PaymentBadge, SelectField, StatusBadge, TextField, formatDateTime } from './ui.jsx';

// Stops spreadsheet formulas (=, +, -, @) from running when the CSV is opened.
const csvCell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

function downloadCsv(orders) {
  const header = ['Order', 'Date', 'Customer', 'Email', 'Phone', 'Items', 'Total', 'Payment', 'Payment status', 'Status'];
  const rows = orders.map((o) => [
    o.id,
    o.createdAt,
    o.customer.name,
    o.customer.email,
    o.customer.phone,
    o.items.map((i) => `${i.name} x${i.qty}`).join('; '),
    o.totals.total.toFixed(2),
    o.payment.label,
    o.payment.status,
    ORDER_STAGES[o.stage].title,
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');

  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminOrders() {
  const { orders } = useOrders();
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('all');
  const [payment, setPayment] = useState('all');

  const needle = query.trim().toLowerCase();
  const visible = orders.filter((o) => {
    const matchesText =
      !needle ||
      `${o.id} ${o.customer.name} ${o.customer.email} ${o.customer.phone}`.toLowerCase().includes(needle);
    const matchesStage = stage === 'all' || o.stage === Number(stage);
    const matchesPayment =
      payment === 'all' || (payment === 'paid' ? o.payment.status === 'Paid' : o.payment.status !== 'Paid');
    return matchesText && matchesStage && matchesPayment;
  });

  return (
    <>
      <PageHeader title="Orders" subtitle={`${orders.length} order(s) in total.`}>
        <button
          type="button"
          disabled={visible.length === 0}
          onClick={() => downloadCsv(visible)}
          className="btn btn-outline btn-small disabled:opacity-50"
        >
          Export CSV
        </button>
        <Link to="/admin/orders/new" className="btn btn-primary btn-small">Add order</Link>
      </PageHeader>

      <div className="mb-5 grid grid-cols-3 gap-4 [@media(max-width:800px)]:grid-cols-1">
        <TextField
          label="Search"
          placeholder="Order number, name, email or phone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SelectField label="Status" value={stage} onChange={(e) => setStage(e.target.value)}>
          <option value="all">All statuses</option>
          {ORDER_STAGES.map((s, i) => (
            <option key={s.key} value={i}>{s.title}</option>
          ))}
        </SelectField>
        <SelectField label="Payment" value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Not paid yet</option>
        </SelectField>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-paper px-6 py-14 text-center text-roast">
          {orders.length === 0 ? 'No orders yet.' : 'No orders match these filters.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-line bg-paper">
          <table className="w-full min-w-[820px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line text-[0.75rem] font-semibold text-oliveDark">
                {['Order', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status'].map((h) => (
                  <th key={h} className="px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0 hover:bg-beige/50">
                  <td className="whitespace-nowrap px-5 py-4">
                    <Link to={`/admin/orders/${o.id}`} className="font-semibold text-espresso underline decoration-olive/40 underline-offset-4">
                      {o.id}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <span className="block text-espresso">{o.customer.name}</span>
                    <span className="block text-[0.78rem] text-roastLight">{o.customer.email}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-roast">{formatDateTime(o.createdAt)}</td>
                  <td className="px-5 py-4 text-roast">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-display text-espresso">{money(o.totals.total)}</td>
                  <td className="px-5 py-4"><PaymentBadge status={o.payment.status} /></td>
                  <td className="px-5 py-4"><StatusBadge stage={o.stage} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}