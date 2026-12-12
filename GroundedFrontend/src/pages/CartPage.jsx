import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/checkout.js';

export default function CartPage() {
  const { items, removeItem, setQty, subtotal } = useCart();

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap max-w-[760px]">
        <p className="eyebrow">Your bag</p>
        <h1 className="mt-2.5 text-[clamp(2rem,3.4vw,2.6rem)]">Cart</h1>

        {items.length === 0 ? <EmptyCart /> : <CartContents items={items} removeItem={removeItem} setQty={setQty} subtotal={subtotal} />}
      </div>
    </section>
  );
}

function EmptyCart() {
  return (
    <div className="mt-10 rounded-[22px] border border-line bg-paper px-8 py-14 text-center">
      <p className="text-roast">Your cart is empty — go find something worth brewing.</p>
      <Link to="/shop" className="btn btn-primary mt-6 inline-flex">
        Browse the shop
      </Link>
    </div>
  );
}

function CartContents({ items, removeItem, setQty, subtotal }) {
  return (
    <>
      <ul className="mt-10 flex flex-col gap-4">
        {items.map((line) => (
          <CartLine key={line.id} line={line} removeItem={removeItem} setQty={setQty} />
        ))}
      </ul>

      <CartSummary subtotal={subtotal} />
    </>
  );
}

function CartLine({ line, removeItem, setQty }) {
  return (
    <li
      className={`
        flex items-center gap-5 rounded-[18px] border border-line bg-paper
        p-5
        [@media(max-width:560px)]:flex-wrap
      `}
    >
      <div
        style={{ background: line.accent }}
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-[0.65rem] font-semibold uppercase text-cream/90"
      >
        {line.icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[1.02rem] text-espresso">{line.name}</p>
        <p className="text-[0.85rem] text-roastLight">{money(line.price)} each</p>
      </div>

      <QtyStepper line={line} setQty={setQty} />

      <span className="w-16 text-right font-display text-[1.1rem] text-espresso">
        {money(line.price * line.qty)}
      </span>

      <button
        type="button"
        onClick={() => removeItem(line.id)}
        aria-label={`Remove ${line.name}`}
        className="text-[0.8rem] font-semibold text-roastLight hover:text-roast"
      >
        Remove
      </button>
    </li>
  );
}

function QtyStepper({ line, setQty }) {
  return (
    <div className="flex items-center gap-2.5 rounded-full border border-beigeDark px-2.5 py-1.5">
      <button
        type="button"
        onClick={() => setQty(line.id, line.qty - 1)}
        aria-label="Decrease quantity"
        className="flex h-6 w-6 items-center justify-center rounded-full text-roast hover:bg-beige"
      >
        −
      </button>
      <span className="w-4 text-center text-[0.9rem] text-espresso">{line.qty}</span>
      <button
        type="button"
        onClick={() => setQty(line.id, line.qty + 1)}
        aria-label="Increase quantity"
        className="flex h-6 w-6 items-center justify-center rounded-full text-roast hover:bg-beige"
      >
        +
      </button>
    </div>
  );
}

function CartSummary({ subtotal }) {
  return (
    <div className="mt-8 flex flex-col items-end gap-4 border-t border-line pt-6">
      <div className="flex w-full max-w-[280px] items-center justify-between text-[1.05rem]">
        <span className="text-roast">Subtotal</span>
        <span className="font-display text-[1.3rem] text-espresso">{money(subtotal)}</span>
      </div>
      <p className="max-w-[280px] text-right text-[0.78rem] text-roastLight">
        Shipping and taxes calculated at checkout.
      </p>
      <Link to="/checkout" className="btn btn-primary">
        Proceed to checkout
      </Link>
    </div>
  );
}
