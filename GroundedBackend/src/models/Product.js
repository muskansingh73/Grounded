import mongoose from 'mongoose';

const round2 = (n) => Math.round(n * 100) / 100;

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    // Lower-case copy of the name, so "Pure Espresso" and "pure espresso" count as duplicates.
    nameKey: { type: String, required: true, unique: true },
    type: { type: String, required: true, trim: true, minlength: 2, maxlength: 30 },
    notes: { type: String, required: true, trim: true, minlength: 8, maxlength: 160 },
    strength: { type: Number, required: true, enum: [1, 2, 3] },
    price: { type: Number, required: true, min: 0.01, max: 10000, set: round2 },
    icon: { type: String, enum: ['espresso', 'cappuccino', 'filter', 'coldbrew'], default: 'espresso' },
    accent: { type: String, match: /^#[0-9a-fA-F]{6}$/, default: '#5C3A26' },
    image: { type: String, default: '', match: /^(\/uploads\/[a-f0-9-]{36}\.webp)?$/ },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ active: 1, createdAt: -1 });

// The shape the website already uses: `id` instead of `_id`.
productSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.nameKey;
    return ret;
  },
});

export const Product = mongoose.model('Product', productSchema);