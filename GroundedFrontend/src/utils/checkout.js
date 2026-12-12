// ---------- Pricing ----------
export const FREE_SHIPPING_OVER = 40;
export const SHIPPING_FEE = 5;

// Promo codes. Keep this in sync with server/index.js.
export const PROMOS = {
  FIRSTBREW: { label: '20% off your first order', rate: 0.2 },
};

const round2 = (n) => Math.round(n * 100) / 100;

export const money = (n) => `$${round2(n).toFixed(2)}`;

export function calcTotals(items, promoCode = '') {
  const subtotal = round2(items.reduce((sum, l) => sum + l.price * l.qty, 0));
  const promo = PROMOS[promoCode.trim().toUpperCase()];
  const discount = promo ? round2(subtotal * promo.rate) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const total = round2(subtotal - discount + shipping);
  return { subtotal, discount, shipping, total };
}

// ---------- Order helpers ----------
const ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

function randomChars(length) {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ID_CHARS[b % ID_CHARS.length]).join('');
}

export const makeOrderId = () => `GR-${randomChars(8)}`;
export const makeTrackingNumber = () => `GRX${randomChars(10)}`;

export function estimatedDelivery(createdAt) {
  const d = new Date(createdAt);
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

export const ORDER_STAGES = [
  { key: 'placed', title: 'Order placed', text: 'We have your order.' },
  { key: 'confirmed', title: 'Order confirmed', text: 'Payment checked and the order is queued for the roastery.' },
  { key: 'roasting', title: 'Roasting your beans', text: 'Your coffee is being roasted and ground to order.' },
  { key: 'shipped', title: 'Shipped', text: 'Packed in a one-way valve bag and handed to the courier.' },
  { key: 'out', title: 'Out for delivery', text: 'The courier is on the way to your address.' },
  { key: 'delivered', title: 'Delivered', text: 'Enjoy your coffee.' },
];

// ---------- Validators ----------
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isPhone = (v) => {
  const digits = v.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
};
export const isUpiId = (v) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.trim());

export function luhnValid(number) {
  const digits = number.replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function expiryValid(value) {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth >= new Date();
}

// ---------- Input formatting ----------
export const formatCardNumber = (v) =>
  v.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();

export function formatExpiry(v) {
  const digits = v.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

// ---------- Payment methods ----------
export const PAYMENT_METHODS = [
  { id: 'upi', title: 'UPI', hint: 'Google Pay, PhonePe, Paytm and any UPI app' },
  { id: 'card', title: 'Credit / Debit card', hint: 'Visa, Mastercard, RuPay, Amex' },
  { id: 'netbanking', title: 'Net banking', hint: 'Pay from your bank account' },
  { id: 'wallet', title: 'Wallets', hint: 'Paytm, PhonePe, Amazon Pay and more' },
  { id: 'cod', title: 'Cash on delivery', hint: 'Pay in cash when the order arrives' },
];

export const BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Yes Bank',
  'Punjab National Bank',
  'Bank of Baroda',
];

export const WALLETS = ['Paytm', 'PhonePe', 'Amazon Pay', 'MobiKwik', 'Freecharge'];

export function validatePayment(method, d) {
  const errors = {};
  if (method === 'upi' && !isUpiId(d.upiId)) {
    errors.upiId = 'Enter a valid UPI ID, like name@bank';
  }
  if (method === 'card') {
    if (!luhnValid(d.cardNumber)) errors.cardNumber = 'Enter a valid card number';
    if (d.cardName.trim().length < 2) errors.cardName = 'Enter the name on the card';
    if (!expiryValid(d.expiry)) errors.expiry = 'Use a future date, MM/YY';
    if (!/^\d{3,4}$/.test(d.cvv)) errors.cvv = '3 or 4 digits';
  }
  if (method === 'netbanking' && !d.bank) errors.bank = 'Choose your bank';
  if (method === 'wallet' && !d.wallet) errors.wallet = 'Choose a wallet';
  return errors;
}

// Only a safe label is ever kept: never the full card number or CVV.
export function paymentLabel(method, d) {
  switch (method) {
    case 'upi':
      return `UPI · ${d.upiId.trim()}`;
    case 'card':
      return `Card ending ${d.cardNumber.replace(/\s/g, '').slice(-4)}`;
    case 'netbanking':
      return `Net banking · ${d.bank}`;
    case 'wallet':
      return `Wallet · ${d.wallet}`;
    default:
      return 'Cash on delivery';
  }
}