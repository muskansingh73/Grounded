import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks/useApi.js';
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

const PAGE_SIZE = 20;

export default function AdminOrders() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('all');
  const [payment, setPayment] = useState('all');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // Wait a moment after typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  function filterParams() {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (stage !== 'all') params.set('stage', stage);
    if (payment !== 'all') params.set('payment', payment);
    return params;
  }

  const params = filterParams();
  params.set('page', page);
  params.set('limit', PAGE_SIZE);
  const { data, error, loading } = useApi(`/api/admin/orders?${params}`);
  const orders = data?.orders ?? [];

  async function exportCsv() {
    setExporting(true);
    setExportError('');
    try {
      const all = [];
      let next = 1;
      let pages = 1;
      while (next <= pages && next <= 50) {
        const p = filterParams();
        p.set('page', next);
        p.set('limit', 100);
        const result = await api.get(`/api/admin/orders?${p}`);
        all.push(...result.orders);
        pages = result.pages;
        next += 1;
      }
      downloadCsv(all);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <PageHeader title="Orders" subtitle={data ? `${data.total} order(s) match.` : 'Loading…'}>
        <button
          type="button"
          disabled={exporting || orders.length === 0}
          onClick={exportCsv}
          className="btn btn-outline btn-small disabled:opacity-50"
        >
          {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
        <Link to="/admin/orders/new" className="btn btn-primary btn-small">Add order</Link>
      </PageHeader>

      {(error || exportError) && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-100 px-5 py-3 text-[0.88rem] text-red-800">
          {error || exportError}
        </p>
      )}

      <div className="mb-5 grid grid-cols-3 gap-4 [@media(max-width:800px)]:grid-cols-1">
        <TextField
          label="Search"
          placeholder="Order number, name, email or phone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SelectField
          label="Status"
          value={stage}
          onChange={(e) => {
            setStage(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          {ORDER_STAGES.map((s, i) => (
            <option key={s.key} value={i}>{s.title}</option>
          ))}
        </SelectField>
        <SelectField
          label="Payment"
          value={payment}
          onChange={(e) => {
            setPayment(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Not paid yet</option>
        </SelectField>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[20px] border border-line bg-paper px-6 py-14 text-center text-roast">
          {loading ? 'Loading orders…' : 'No orders match these filters.'}
        </div>
      ) : (
        <div className={`overflow-x-auto rounded-[20px] border border-line bg-paper ${loading ? 'opacity-60' : ''}`}>
          <table className="w-full min-w-[820px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line text-[0.75rem] font-semibold text-oliveDark">
                {['Order', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status'].map((h) => (
                  <th key={h} className="px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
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

      {data && data.pages > 1 && (
        <div className="mt-5 flex items-center justify-between gap-3 text-[0.88rem] text-roast">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn btn-outline btn-small disabled:opacity-40"
          >
            ← Previous
          </button>
          <span>
            Page {data.page} of {data.pages}
          </span>
          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => p + 1)}
            className="btn btn-outline btn-small disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </>
  );
}