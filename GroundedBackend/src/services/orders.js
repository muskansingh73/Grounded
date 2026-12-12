import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { HttpError } from '../utils/HttpError.js';
import { makeOrderId, makeTrackingNumber } from '../utils/ids.js';
import { calcTotals, round2 } from './pricing.js';

// Looks every product up in the database. The website only sends product ids
// and quantities, so nobody can change a price by editing the request.
async function resolveLines(items, { activeOnly }) {
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  return items.map((item) => {
    const product = byId.get(item.productId);
    if (!product || (activeOnly && !product.active)) {
      throw new HttpError(400, 'One of the products in your order is no longer available. Please refresh your cart.');
    }
    return {
      productId: product._id,
      name: product.name,
      type: product.type,
      price: round2(item.unitPrice ?? product.price), // unitPrice only exists for admin orders
      qty: item.qty,
      accent: product.accent,
    };
  });
}

export async function createOrder({
  items,
  customer,
  address,
  promoCode,
  payment,
  user = null,
  stage = 1,
  note = '',
  addedByAdmin = false,
  activeOnly = true,
}) {
  const lines = await resolveLines(items, { activeOnly });
  const { promoCode: validPromo, ...totals } = calcTotals(lines, promoCode);

  // Order numbers are random; in the very unlikely case of a clash, try again.
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await Order.create({
        orderId: makeOrderId(),
        user,
        stage,
        trackingNumber: makeTrackingNumber(),
        items: lines,
        totals,
        promoCode: validPromo,
        customer,
        address,
        payment,
        note,
        addedByAdmin,
      });
    } catch (err) {
      if (err?.code === 11000 && /orderId/.test(`${err.message}${JSON.stringify(err.keyPattern ?? {})}`)) continue;
      throw err;
    }
  }
  throw new HttpError(500, 'Could not create the order. Please try again.');
}