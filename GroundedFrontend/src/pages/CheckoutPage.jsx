import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import Field from '../components/Field.jsx';
import PaymentMethods from '../components/PaymentMethods.jsx';
import {
  PROMOS,
  calcTotals,
  isEmail,
  isPhone,
  money,
  paymentLabel,
  validatePayment,
} from '../utils/checkout.js';
import { rememberOrder } from '../utils/lastOrder.js';

const emptyDetails = {
  upiId: '',
  cardNumber: '',
  cardName: '',
  expiry: '',
  cvv: '',
  bank: '',
  wallet: '',
};

function validateShipping(contact, address) {
  const errors = {};
  if (contact.name.trim().length < 2) errors.name = 'Enter your full name';
  if (!isEmail(contact.email)) errors.email = 'Enter a valid email address';
  if (!isPhone(contact.phone)) errors.phone = 'Enter a valid phone number';
  if (address.line1.trim().length < 3) errors.line1 = 'Enter your street address';
  if (address.city.trim().length < 2) errors.city = 'Enter your city';
  if (address.state.trim().length < 2) errors.state = 'Enter your state';
  if (!/^[A-Za-z0-9 -]{4,10}$/.test(address.postal.trim())) errors.postal = 'Enter a valid postal code';
  return errors;
}

// The server names fields like "customer.email"; the form uses just "email".
function mapServerErrors(fields = {}) {
  const out = {};
  for (const [key, message] of Object.entries(fields)) {
    out[key.replace(/^(customer|address)\./, '')] = message;
  }
  return out;
}

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [address, setAddress] = useState({ line1: '', line2: '', city: '', state: '', postal: '' });
  const [method, setMethod] = useState('upi');
  const [details, setDetails] = useState(emptyDetails);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [placing, setPlacing] = useState(false);

  const totals = calcTotals(items, promo);

  if (items.length === 0) {
    return (
      <section className="min-h-[60vh] bg-cream py-20">
        <div className="wrap max-w-[560px] text-center">
          <h1 className="text-[2rem]">Your cart is empty</h1>
          <p className="mt-3 text-roast">Add something to your cart before checking out.</p>
          <Link to="/shop" className="btn btn-primary mt-7">
            Browse the shop
          </Link>
        </div>
      </section>
    );
  }

  // An error disappears as soon as the customer edits that field.
  function clearErrors(keys) {
    setErrors((current) => {
      if (!keys.some((k) => k in current)) return current;
      const next = { ...current };
      keys.forEach((k) => delete next[k]);
      return next;
    });
  }

  const setContactField = (key) => (e) => {
    setContact({ ...contact, [key]: e.target.value });
    clearErrors([key]);
  };

  const setAddressField = (key) => (e) => {
    setAddress({ ...address, [key]: e.target.value });
    clearErrors([key]);
  };

  function handleDetailsChange(next) {
    const changed = Object.keys(next).filter((k) => next[k] !== details[k]);
    setDetails(next);
    clearErrors(changed);
  }

  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMOS[code]) {
      setPromo(code);
      setPromoMessage({ ok: true, text: `${code} applied: ${PROMOS[code].label}` });
    } else {
      setPromo('');
      setPromoMessage({ ok: false, text: 'That code is not valid.' });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (placing) return;
    setSubmitError('');

    const found = { ...validateShipping(contact, address), ...validatePayment(method, details) };
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }

    setPlacing(true);
    try {
      // Only product ids and quantities are sent. The server looks up the real
      // prices, so nobody can change what they pay. Card numbers are never sent.
      const { order } = await api.post('/api/orders', {
        items: items.map(({ id, qty }) => ({ productId: id, qty })),
        customer: {
          name: contact.name.trim(),
          email: contact.email.trim(),
          phone: contact.phone.trim(),
        },
        address: {
          line1: address.line1.trim(),
          line2: address.line2.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          postal: address.postal.trim(),
        },
        promoCode: promo,
        payment: { method, label: paymentLabel(method, details).slice(0, 60) },
      });

      rememberOrder(order);
      navigate(`/order-confirmed/${order.id}`, { state: { order } });
      clearCart();
    } catch (err) {
      setErrors(mapServerErrors(err.fields));
      setSubmitError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="min-h-[60vh] bg-cream py-14 pb-[100px]">
      <div className="wrap">
        <p className="eyebrow">Almost there</p>
        <h1 className="mt-2.5 text-[clamp(2rem,3.4vw,2.6rem)]">Checkout</h1>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={`
            mt-10 grid items-start gap-10
            [grid-template-columns:1.25fr_0.75fr]
            [@media(max-width:900px)]:grid-cols-1
          `}
        >
          <div className="flex flex-col gap-10">
            <Section title="Contact">
              <Field label="Full name" autoComplete="name" value={contact.name} onChange={setContactField('name')} error={errors.name} />
              <div className="grid grid-cols-2 gap-4 [@media(max-width:560px)]:grid-cols-1">
                <Field label="Email" type="email" autoComplete="email" value={contact.email} onChange={setContactField('email')} error={errors.email} />
                <Field label="Phone" type="tel" autoComplete="tel" value={contact.phone} onChange={setContactField('phone')} error={errors.phone} />
              </div>
            </Section>

            <Section title="Delivery address">
              <Field label="Street address" autoComplete="address-line1" value={address.line1} onChange={setAddressField('line1')} error={errors.line1} />
              <Field label="Apartment, suite, landmark (optional)" autoComplete="address-line2" value={address.line2} onChange={setAddressField('line2')} />
              <div className="grid grid-cols-3 gap-4 [@media(max-width:560px)]:grid-cols-1">
                <Field label="City" autoComplete="address-level2" value={address.city} onChange={setAddressField('city')} error={errors.city} />
                <Field label="State" autoComplete="address-level1" value={address.state} onChange={setAddressField('state')} error={errors.state} />
                <Field label="Postal code" autoComplete="postal-code" value={address.postal} onChange={setAddressField('postal')} error={errors.postal} />
              </div>
            </Section>

            <Section title="Payment">
              <PaymentMethods
                method={method}
                onMethodChange={(m) => {
                  setMethod(m);
                  setErrors({});
                }}
                details={details}
                onDetailsChange={handleDetailsChange}
                errors={errors}
              />
            </Section>
          </div>

          <OrderSummary
            items={items}
            totals={totals}
            method={method}
            placing={placing}
            submitError={submitError}
            promoInput={promoInput}
            onPromoInput={setPromoInput}
            onApplyPromo={applyPromo}
            promoMessage={promoMessage}
          />
        </form>
      </div>
    </section>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-[1.3rem]">{title}</h2>
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </div>
  );
}

function OrderSummary({ items, totals, method, placing, submitError, promoInput, onPromoInput, onApplyPromo, promoMessage }) {
  return (
    <aside className="sticky top-28 rounded-[22px] border border-line bg-paper p-7 [@media(max-width:900px)]:static">
      <h2 className="text-[1.2rem]">Order summary</h2>

      <ul className="mt-5 flex flex-col gap-4">
        {items.map((line) => (
          <li key={line.id} className="flex items-center gap-3.5">
            <span
              style={{ background: line.accent }}
              className="h-12 w-12 shrink-0 rounded-xl"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.95rem] text-espresso">{line.name}</span>
              <span className="block text-[0.8rem] text-roastLight">Qty {line.qty}</span>
            </span>
            <span className="font-display text-espresso">{money(line.price * line.qty)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 border-t border-line pt-5">
        <div className="flex gap-2">
          <input
            value={promoInput}
            onChange={(e) => onPromoInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onApplyPromo();
              }
            }}
            placeholder="Promo code"
            aria-label="Promo code"
            className="min-w-0 flex-1 rounded-full border-[1.5px] border-beigeDark bg-cream px-4 py-2.5 text-[0.9rem] focus:border-olive focus:outline-none"
          />
          <button type="button" onClick={onApplyPromo} className="btn btn-outline btn-small">
            Apply
          </button>
        </div>
        {promoMessage && (
          <p className={`mt-2 text-[0.8rem] ${promoMessage.ok ? 'text-oliveDark' : 'text-red-700'}`}>
            {promoMessage.text}
          </p>
        )}
      </div>

      <dl className="mt-5 flex flex-col gap-2.5 text-[0.92rem]">
        <Row label="Subtotal" value={money(totals.subtotal)} />
        {totals.discount > 0 && <Row label="Discount" value={`-${money(totals.discount)}`} />}
        <Row label="Shipping" value={totals.shipping === 0 ? 'Free' : money(totals.shipping)} />
        <div className="mt-2 flex items-center justify-between border-t border-line pt-4">
          <dt className="font-semibold text-espresso">Total</dt>
          <dd className="font-display text-[1.4rem] text-espresso">{money(totals.total)}</dd>
        </div>
      </dl>

      {submitError && (
        <p role="alert" className="mt-5 rounded-xl bg-red-100 px-4 py-3 text-[0.85rem] text-red-800">
          {submitError}
        </p>
      )}

      <button type="submit" disabled={placing} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-60">
        {placing ? 'Placing your order…' : method === 'cod' ? 'Place order' : `Pay ${money(totals.total)}`}
      </button>

      <p className="mt-4 text-center text-[0.75rem] text-roastLight">
        Demo checkout: no real payment is taken.
      </p>
    </aside>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-roast">{label}</dt>
      <dd className="text-espresso">{value}</dd>
    </div>
  );
}