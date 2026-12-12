import mongoose from 'mongoose';

export const STAGE_COUNT = 6; // placed, confirmed, roasting, shipped, out for delivery, delivered
export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Pay on delivery', 'Refunded'];

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    stage: { type: Number, min: 0, max: STAGE_COUNT - 1, default: 1, index: true },
    courier: { type: String, default: 'Grounded Express' },
    trackingNumber: { type: String, default: '' },

    // A snapshot of each product at the time of the order, so later price
    // changes or deleted products never change an old order.
    items: [
      {
        _id: false,
        productId: { type: mongoose.Schema.Types.ObjectId, required: true },
        name: String,
        // A field literally called "type" must be written like this, otherwise
        // Mongoose reads it as the type of the whole list.
        type: { type: String },
        price: Number,
        qty: Number,
        accent: String,
      },
    ],
    totals: { subtotal: Number, discount: Number, shipping: Number, total: Number },
    promoCode: { type: String, default: '' },

    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true, index: true },
      phone: { type: String, required: true, trim: true },
    },
    address: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, default: '', trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postal: { type: String, required: true, trim: true },
    },
    payment: {
      method: { type: String, required: true },
      label: { type: String, required: true },
      status: { type: String, enum: PAYMENT_STATUSES, required: true },
    },

    note: { type: String, default: '' }, // internal, admins only
    addedByAdmin: { type: Boolean, default: false },
    emailStatus: { type: String, enum: ['pending', 'sent', 'logged', 'failed', 'skipped'], default: 'pending' },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });

// The shape the website already uses: `id` is the order number (GR-XXXXXXXX).
orderSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret) => ({
    id: ret.orderId,
    createdAt: ret.createdAt,
    stage: ret.stage,
    courier: ret.courier,
    trackingNumber: ret.trackingNumber,
    items: ret.items.map((i) => ({
      id: String(i.productId),
      name: i.name,
      type: i.type,
      price: i.price,
      qty: i.qty,
      accent: i.accent,
    })),
    totals: ret.totals,
    promoCode: ret.promoCode,
    customer: ret.customer,
    address: ret.address,
    payment: ret.payment,
    note: ret.note,
    addedByAdmin: ret.addedByAdmin,
    emailStatus: ret.emailStatus,
  }),
});

// What a customer may see: everything except the internal note.
export function toPublicOrder(order) {
  const { note, addedByAdmin, ...rest } = order.toJSON();
  return rest;
}

export const Order = mongoose.model('Order', orderSchema);