import mongoose from 'mongoose';

// Product photos live in the database, so they survive on hosts (like Render)
// whose disk is wiped on every restart. Each photo is a small WebP (about 50-200 KB).
const imageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. 3f2a...-....webp
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const Image = mongoose.model('Image', imageSchema);