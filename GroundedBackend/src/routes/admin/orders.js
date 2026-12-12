import { Router } from 'express';
import { z } from 'zod';
import { Order, PAYMENT_STATUSES, STAGE_COUNT } from '../../models/Order.js';
import { HttpError } from '../../utils/HttpError.js';
import { escapeRegex } from '../../utils/text.js';
import { validate } from '../../middleware/validate.js';
import { createOrder } from '../../services/orders.js';
import { sendOrderConfirmation } from '../../services/email.js';
import { toPublicOrder } from '../../models/Order.js';
import { address, customer, objectId, promoCode } from '../../validation/common.js';

const router = Router();

const stage = z.number().int().min(0).max(STAGE_COUNT - 1);
const orderIdParams = z.object({ orderId: z.string().regex(/^GR-[A-Z0-9]{8}$/, 'Invalid order number') });

const listQuery = z.object({
  q: z.string().trim().max(60).optional(),
  stage: z.coerce.number().int().min(0).max(STAGE_COUNT - 1).optional(),
  payment: z.enum(['paid', 'unpaid']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

router.get('/', validate({ query: listQuery }), async (req, res) => {
  const { q, stage, payment, page, limit } = req.valid.query;

  const filter = {};
  if (stage !== undefined) filter.stage = stage;
  if (payment === 'paid') filter['payment.status'] = 'Paid';
  if (payment === 'unpaid') filter['payment.status'] = { $ne: 'Paid' };
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { orderId: pattern },
      { 'customer.name': pattern },
      { 'customer.email': pattern },
      { 'customer.phone': pattern },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/:orderId', validate({ params: orderIdParams }), async (req, res) => {
  const order = await Order.findOne({ orderId: req.valid.params.orderId });
  if (!order) throw new HttpError(404, 'That order was not found.');
  res.json({ order });
});

// ---------- Add an order by hand (phone, WhatsApp, in person) ----------
const METHOD_TITLES = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net banking',
  wallet: 'Wallet',
  cod: 'Cash on delivery',
  cash: 'Cash (in person)',
  bank: 'Bank transfer',
};

const createBody = z.object({
  items: z
    .array(
      z.object({
        productId: objectId,
        qty: z.number().int().min(1).max(99),
        unitPrice: z.number().min(0).max(10000).optional(), // admins may change a price
      })
    )
    .min(1, 'Add at least one item')
    .max(30),
  customer,
  address,
  promoCode,
  payment: z.strictObject({
    method: z.enum(Object.keys(METHOD_TITLES)),
    label: z.string().trim().max(60).optional(),
    status: z.enum(['Paid', 'Pending', 'Pay on delivery']),
  }),
  stage: stage.default(1),
  note: z.string().trim().max(500).default(''),
  sendEmail: z.boolean().default(true),
});

router.post('/', validate({ body: createBody }), async (req, res) => {
  const { sendEmail, payment, ...rest } = req.valid.body;

  const order = await createOrder({
    ...rest,
    payment: { method: payment.method, label: payment.label || METHOD_TITLES[payment.method], status: payment.status },
    addedByAdmin: true,
    activeOnly: false, // an admin may sell a product that is hidden from the shop
  });

  order.emailStatus = sendEmail ? await sendOrderConfirmation(toPublicOrder(order)) : 'skipped';
  await Order.updateOne({ _id: order._id }, { emailStatus: order.emailStatus });

  res.status(201).json({ order });
});

// ---------- Change an order ----------
const patchBody = z.strictObject({
  stage: stage.optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  courier: z.string().trim().max(60).optional(),
  trackingNumber: z.string().trim().max(60).optional(),
  note: z.string().trim().max(500).optional(),
});

router.patch('/:orderId', validate({ params: orderIdParams, body: patchBody }), async (req, res) => {
  const order = await Order.findOne({ orderId: req.valid.params.orderId });
  if (!order) throw new HttpError(404, 'That order was not found.');

  const { stage, paymentStatus, courier, trackingNumber, note } = req.valid.body;
  if (stage !== undefined) order.stage = stage;
  if (paymentStatus !== undefined) order.payment.status = paymentStatus;
  if (courier !== undefined) order.courier = courier;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  if (note !== undefined) order.note = note;
  await order.save();

  res.json({ order });
});

export default router;