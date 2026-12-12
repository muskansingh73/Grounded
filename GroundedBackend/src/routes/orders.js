import { Router } from 'express';
import { z } from 'zod';
import { Order, toPublicOrder } from '../models/Order.js';
import { HttpError } from '../utils/HttpError.js';
import { validate } from '../middleware/validate.js';
import { lookupLimiter, orderLimiter } from '../middleware/security.js';
import { requireAuth } from '../middleware/auth.js';
import { createOrder } from '../services/orders.js';
import { sendOrderConfirmation } from '../services/email.js';
import { address, customer, email, objectId, promoCode } from '../validation/common.js';

const router = Router();

// The website sends product ids and quantities only. Prices, discounts and
// shipping are worked out on the server. Card details are never accepted:
// the payment object is strict, so any extra field is refused.
const placeOrderBody = z.object({
  items: z
    .array(z.object({ productId: objectId, qty: z.number().int().min(1).max(99) }))
    .min(1, 'Your cart is empty')
    .max(30),
  customer,
  address,
  promoCode,
  payment: z.strictObject({
    method: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod']),
    label: z.string().trim().min(2).max(60),
  }),
});

router.post('/', orderLimiter, validate({ body: placeOrderBody }), async (req, res) => {
  const body = req.valid.body;

  // PAYMENT_MODE=demo: no money moves, so non-cash orders are marked paid.
  // When real payments are added, they start as "Pending" until the gateway confirms.
  const status = body.payment.method === 'cod' ? 'Pay on delivery' : 'Paid';

  const order = await createOrder({
    ...body,
    payment: { ...body.payment, status },
    user: req.user?._id ?? null,
  });

  const emailStatus = await sendOrderConfirmation(toPublicOrder(order));
  order.emailStatus = emailStatus;
  await Order.updateOne({ _id: order._id }, { emailStatus });

  res.status(201).json({ order: toPublicOrder(order) });
});

// Tracking: you need the order number AND the email used at checkout.
const lookupBody = z.object({
  orderId: z.string().trim().toUpperCase().max(20),
  email,
});

router.post('/lookup', lookupLimiter, validate({ body: lookupBody }), async (req, res) => {
  const { orderId, email } = req.valid.body;
  const order = await Order.findOne({ orderId, 'customer.email': email });
  if (!order) throw new HttpError(404, 'We could not find an order with that number and email.');
  res.json({ order: toPublicOrder(order) });
});

// Orders placed while signed in.
router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ orders: orders.map(toPublicOrder) });
});

export default router;