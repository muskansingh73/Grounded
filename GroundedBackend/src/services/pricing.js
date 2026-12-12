// Prices are always worked out here, on the server, from the database.
// Keep these rules in sync with src/utils/checkout.js on the website.
export const FREE_SHIPPING_OVER = 40;
export const SHIPPING_FEE = 5;
export const PROMOS = { FIRSTBREW: 0.2 };

export const round2 = (n) => Math.round(n * 100) / 100;

export function calcTotals(lines, promoCode = '') {
  const code = promoCode.trim().toUpperCase();
  const rate = PROMOS[code] ?? 0;

  const subtotal = round2(lines.reduce((sum, l) => sum + l.price * l.qty, 0));
  const discount = round2(subtotal * rate);
  const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const total = round2(subtotal - discount + shipping);

  return { subtotal, discount, shipping, total, promoCode: rate ? code : '' };
}