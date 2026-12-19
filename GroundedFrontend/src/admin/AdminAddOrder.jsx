import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useProducts } from '../context/ProductContext.jsx';
import { ORDER_STAGES, PAYMENT_METHODS, calcTotals, isEmail, isPhone, money } from '../utils/checkout.js';
import { Card, PageHeader, SelectField, TextField, TextAreaField } from './ui.jsx';

// The shop's methods plus two that only make sense when an admin adds the order.
const METHODS = [
  ...PAYMENT_METHODS.map(({ id, title }) => ({ id, title })),
  { id: 'cash', title: 'Cash (in person)' },
  { id: 'bank', title: 'Bank transfer' },
];
const PAYMENT_STATUSES = ['Paid', 'Pending', 'Pay on delivery'];

let rowCounter = 0;
const newRow = (product) => ({ uid: ++rowCounter, productId: product.id, price: product.price, qty: 1 });

// The server names fields like "customer.email"; the form uses just "email".
function mapServerErrors(fields = {}) {
  const out = {};
  for (const [key, message] of Object.entries(fields)) {
    out[key.replace(/^(customer|address)\./, '').replace(/^items.*/, 'items')] = message;
  }
  return out;
}

// An order needs at least one product to sell.
export default function AdminAddOrder() {
  const { allProducts, adminLoading } = useProducts();

  if (allProducts.length === 0) {
    return (
      <>
        <PageHeader title="Add order" />
        {adminLoading ? (
          <p className="text-roast">Loading products…</p>
        ) : (
          <>
            <p className="mb-5 text-roast">There are no products yet, so there is nothing to put in an order.</p>
            <Link to="/admin/products/new" className="btn btn-primary btn-small">Add a product first</Link>
          </>
        )}
      </>
    );
  }

  return <OrderForm products={allProducts} />;
}

function OrderForm({ products }) {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [address, setAddress] = useState({ line1: '', line2: '', city: '', state: '', postal: '' });
  const [rows, setRows] = useState(() => [newRow(products[0])]);
  const [promo, setPromo] = useState('');
  const [method, setMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [stage, setStage] = useState(1);
  const [note, setNote] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const lines = rows.map((r) => {
    const product = products.find((p) => p.id === r.productId);
    return { ...product, price: Number(r.price) || 0, qty: Number(r.qty) || 0 };
  });
  const totals = calcTotals(lines, promo);

  const setC = (key) => (e) => setCustomer({ ...customer, [key]: e.target.value });
  const setA = (key) => (e) => setAddress({ ...address, [key]: e.target.value });

  function updateRow(uid, patch) {
    setRows((current) => current.map((r) => (r.uid === uid ? { ...r, ...patch } : r)));
  }

  function changeProduct(uid, productId) {
    const product = products.find((p) => p.id === productId);
    updateRow(uid, { productId, price: product.price });
  }

  function validate() {
    const found = {};
    if (customer.name.trim().length < 2) found.name = 'Enter the customer name';
    if (!isEmail(customer.email)) found.email = 'Enter a valid email';
    if (!isPhone(customer.phone)) found.phone = 'Enter a valid phone number';
    if (address.line1.trim().length < 3) found.line1 = 'Enter the street address';
    if (address.city.trim().length < 2) found.city = 'Enter the city';
    if (address.state.trim().length < 2) found.state = 'Enter the state';
    if (!/^[A-Za-z0-9 -]{4,10}$/.test(address.postal.trim())) found.postal = 'Enter a valid postal code';
    if (lines.some((l) => l.qty < 1 || l.qty > 99 || !Number.isInteger(l.qty))) found.items = 'Quantity must be a whole number from 1 to 99';
    if (lines.some((l) => l.price < 0)) found.items = 'Price cannot be negative';
    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setSubmitError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    setSaving(true);
    try {
      const methodTitle = METHODS.find((m) => m.id === method).title;
      const { order } = await api.post('/api/admin/orders', {
        items: rows.map((r) => ({ productId: r.productId, qty: Number(r.qty), unitPrice: Number(r.price) })),
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          phone: customer.phone.trim(),
        },
        address: {
          line1: address.line1.trim(),
          line2: address.line2.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          postal: address.postal.trim(),
        },
        promoCode: promo.trim(),
        payment: {
          method,
          label: reference.trim() ? `${methodTitle} · ${reference.trim()}` : undefined,
          status: paymentStatus,
        },
        stage: Number(stage),
        note: note.trim(),
        sendEmail,
      });
      navigate(`/admin/orders/${order.id}`);
    } catch (err) {
      setErrors(mapServerErrors(err.fields));
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Add order" subtitle="For phone, WhatsApp or in-person orders. It appears in the order list straight away.">
        <Link to="/admin/orders" className="btn btn-outline btn-small">Cancel</Link>
      </PageHeader>

      <form onSubmit={handleSubmit} noValidate className="grid items-start gap-6 [grid-template-columns:1.5fr_1fr] [@media(max-width:1100px)]:grid-cols-1">
        <div className="flex flex-col gap-6">
          <Card title="Customer">
            <div className="flex flex-col gap-4">
              <TextField label="Full name" value={customer.name} onChange={setC('name')} error={errors.name} />
              <div className="grid grid-cols-2 gap-4 [@media(max-width:560px)]:grid-cols-1">
                <TextField label="Email" type="email" value={customer.email} onChange={setC('email')} error={errors.email} />
                <TextField label="Phone" type="tel" value={customer.phone} onChange={setC('phone')} error={errors.phone} />
              </div>
            </div>
          </Card>

          <Card title="Delivery address">
            <div className="flex flex-col gap-4">
              <TextField label="Street address" value={address.line1} onChange={setA('line1')} error={errors.line1} />
              <TextField label="Apartment, suite, landmark (optional)" value={address.line2} onChange={setA('line2')} />
              <div className="grid grid-cols-3 gap-4 [@media(max-width:560px)]:grid-cols-1">
                <TextField label="City" value={address.city} onChange={setA('city')} error={errors.city} />
                <TextField label="State" value={address.state} onChange={setA('state')} error={errors.state} />
                <TextField label="Postal code" value={address.postal} onChange={setA('postal')} error={errors.postal} />
              </div>
            </div>
          </Card>

          <Card
            title="Items"
            action={
              <button type="button" onClick={() => setRows([...rows, newRow(products[0])])} className="btn btn-outline btn-small">
                Add item
              </button>
            }
          >
            <ul className="flex flex-col gap-4">
              {rows.map((row) => (
                <li key={row.uid} className="grid items-end gap-3 [grid-template-columns:1.6fr_0.7fr_0.5fr_auto] [@media(max-width:700px)]:grid-cols-2">
                  <SelectField label="Product" value={row.productId} onChange={(e) => changeProduct(row.uid, e.target.value)} className="[@media(max-width:700px)]:col-span-2">
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({money(p.price)})</option>
                    ))}
                  </SelectField>
                  <TextField label="Unit price" type="number" min="0" step="0.01" value={row.price} onChange={(e) => updateRow(row.uid, { price: e.target.value })} />
                  <TextField label="Qty" type="number" min="1" max="99" value={row.qty} onChange={(e) => updateRow(row.uid, { qty: e.target.value })} />
                  <button
                    type="button"
                    disabled={rows.length === 1}
                    onClick={() => setRows(rows.filter((r) => r.uid !== row.uid))}
                    aria-label="Remove item"
                    className="h-[42px] rounded-full border border-line px-4 text-[0.82rem] font-semibold text-roast hover:bg-beige disabled:opacity-40"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            {errors.items && <p role="alert" className="mt-3 text-[0.8rem] text-red-700">{errors.items}</p>}
          </Card>

          <Card title="Payment and status">
            <div className="grid grid-cols-2 gap-4 [@media(max-width:560px)]:grid-cols-1">
              <SelectField label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}>
                {METHODS.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </SelectField>
              <SelectField label="Payment status" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </SelectField>
              <TextField label="Payment reference (optional)" placeholder="UPI ID, transaction no." maxLength={30} value={reference} onChange={(e) => setReference(e.target.value)} />
              <SelectField label="Order status" value={stage} onChange={(e) => setStage(e.target.value)}>
                {ORDER_STAGES.map((s, i) => (
                  <option key={s.key} value={i}>{s.title}</option>
                ))}
              </SelectField>
            </div>
            <TextAreaField className="mt-4" label="Internal note (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} hint="Only admins see this." />
          </Card>
        </div>

        <aside className="sticky top-6 [@media(max-width:1100px)]:static">
          <Card title="Summary">
            <ul className="flex flex-col gap-2 text-[0.88rem]">
              {lines.map((l, i) => (
                <li key={rows[i].uid} className="flex justify-between gap-3">
                  <span className="truncate text-roast">{l.name} × {l.qty}</span>
                  <span className="text-espresso">{money(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>

            <TextField className="mt-5" label="Promo code (optional)" placeholder="FIRSTBREW" value={promo} onChange={(e) => setPromo(e.target.value)} />

            <dl className="mt-5 flex flex-col gap-2 border-t border-line pt-4 text-[0.9rem]">
              <SummaryRow label="Subtotal" value={money(totals.subtotal)} />
              {totals.discount > 0 && <SummaryRow label="Discount" value={`-${money(totals.discount)}`} />}
              <SummaryRow label="Shipping" value={totals.shipping === 0 ? 'Free' : money(totals.shipping)} />
              <div className="mt-1 flex justify-between border-t border-line pt-3">
                <dt className="font-semibold text-espresso">Total</dt>
                <dd className="font-display text-[1.3rem] text-espresso">{money(totals.total)}</dd>
              </div>
            </dl>

            <label className="mt-5 flex cursor-pointer items-start gap-3 text-[0.85rem] text-roast">
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} className="mt-1 h-4 w-4 accent-olive" />
              Email the customer an order confirmation
            </label>

            {submitError && (
              <p role="alert" className="mt-5 rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
                {submitError}
              </p>
            )}

            <button type="submit" disabled={saving} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">
              {saving ? 'Saving…' : 'Create order'}
            </button>
          </Card>
        </aside>
      </form>
    </>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-roast">{label}</dt>
      <dd className="text-espresso">{value}</dd>
    </div>
  );
}