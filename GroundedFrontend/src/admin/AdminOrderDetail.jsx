import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks/useApi.js';
import { ORDER_STAGES, money } from '../utils/checkout.js';
import { Card, PageHeader, PaymentBadge, SelectField, StatusBadge, TextAreaField, TextField, formatDateTime } from './ui.jsx';

const PAYMENT_STATUSES = ['Paid', 'Pending', 'Pay on delivery', 'Refunded'];

export default function AdminOrderDetail() {
  const { orderId } = useParams();
  const { data, error, loading } = useApi(`/api/admin/orders/${encodeURIComponent(orderId)}`);

  if (loading && !data) return <p className="text-roast">Loading…</p>;

  if (!data) {
    return (
      <>
        <PageHeader title="Order not found" subtitle={error} />
        <Link to="/admin/orders" className="btn btn-primary btn-small">Back to orders</Link>
      </>
    );
  }

  // key resets the edit form if you open a different order
  return <OrderView key={data.order.id} initial={data.order} />;
}

function OrderView({ initial }) {
  const [order, setOrder] = useState(initial);
  const [draft, setDraft] = useState({
    stage: initial.stage,
    paymentStatus: initial.payment.status,
    courier: initial.courier || '',
    trackingNumber: initial.trackingNumber || '',
    note: initial.note || '',
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => {
    setDraft({ ...draft, [key]: e.target.value });
    setSaved(false);
  };

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      const data = await api.patch(`/api/admin/orders/${order.id}`, {
        stage: Number(draft.stage),
        paymentStatus: draft.paymentStatus,
        courier: draft.courier.trim(),
        trackingNumber: draft.trackingNumber.trim(),
        note: draft.note.trim(),
      });
      setOrder(data.order);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const { customer, address, totals } = order;

  return (
    <>
      <PageHeader title={order.id} subtitle={`Placed ${formatDateTime(order.createdAt)}`}>
        <Link to="/admin/orders" className="btn btn-outline btn-small">All orders</Link>
        <Link to={`/track/${order.id}`} target="_blank" className="btn btn-outline btn-small">Customer tracking page ↗</Link>
      </PageHeader>

      <div className="grid items-start gap-6 [grid-template-columns:1.4fr_1fr] [@media(max-width:1100px)]:grid-cols-1">
        <div className="flex flex-col gap-6">
          <Card title="Items">
            <ul className="flex flex-col gap-4">
              {order.items.map((line) => (
                <li key={line.id} className="flex items-center gap-3.5">
                  <span style={{ background: line.accent }} className="h-11 w-11 shrink-0 rounded-xl" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-espresso">{line.name}</span>
                    <span className="block text-[0.78rem] text-roastLight">
                      {money(line.price)} × {line.qty}
                    </span>
                  </span>
                  <span className="font-display text-espresso">{money(line.price * line.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 flex flex-col gap-2 border-t border-line pt-4 text-[0.9rem]">
              <Row label="Subtotal" value={money(totals.subtotal)} />
              {totals.discount > 0 && <Row label={`Discount (${order.promoCode})`} value={`-${money(totals.discount)}`} />}
              <Row label="Shipping" value={totals.shipping === 0 ? 'Free' : money(totals.shipping)} />
              <div className="mt-1 flex justify-between border-t border-line pt-3">
                <dt className="font-semibold text-espresso">Total</dt>
                <dd className="font-display text-[1.2rem] text-espresso">{money(totals.total)}</dd>
              </div>
            </dl>
          </Card>

          <div className="grid grid-cols-2 gap-6 [@media(max-width:700px)]:grid-cols-1">
            <Card title="Customer">
              <p className="text-espresso">{customer.name}</p>
              <p className="mt-1 text-[0.88rem] text-roast">{customer.email}</p>
              <p className="text-[0.88rem] text-roast">{customer.phone}</p>
            </Card>
            <Card title="Delivery address">
              <p className="text-[0.9rem] text-roast">
                {address.line1}
                {address.line2 && <><br />{address.line2}</>}
                <br />
                {address.city}, {address.state} {address.postal}
              </p>
            </Card>
          </div>
        </div>

        <Card title="Manage order">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <StatusBadge stage={order.stage} />
            <PaymentBadge status={order.payment.status} />
          </div>
          <p className="mb-5 text-[0.82rem] text-roastLight">Paid with: {order.payment.label}</p>

          <div className="flex flex-col gap-4">
            <SelectField label="Order status" value={draft.stage} onChange={set('stage')}>
              {ORDER_STAGES.map((s, i) => (
                <option key={s.key} value={i}>{s.title}</option>
              ))}
            </SelectField>
            <SelectField label="Payment status" value={draft.paymentStatus} onChange={set('paymentStatus')}>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectField>
            <TextField label="Courier" value={draft.courier} onChange={set('courier')} />
            <TextField label="Tracking number" value={draft.trackingNumber} onChange={set('trackingNumber')} />
            <TextAreaField
              label="Internal note"
              rows={3}
              hint="Only admins see this."
              value={draft.note}
              onChange={set('note')}
            />

            {error && (
              <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
                {error}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button type="button" onClick={handleSave} disabled={saving} className="btn btn-primary btn-small disabled:opacity-60">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              {saved && <span className="text-[0.82rem] font-semibold text-oliveDark">Saved</span>}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-roast">{label}</dt>
      <dd className="text-espresso">{value}</dd>
    </div>
  );
}