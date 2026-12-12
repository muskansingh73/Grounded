import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
    // select: false keeps the hash out of every query unless we ask for it.
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  },
  { timestamps: true }
);

// What the website is allowed to see about a user.
userSchema.set('toJSON', {
  transform: (_doc, ret) => ({ id: String(ret._id), name: ret.name, email: ret.email, role: ret.role }),
});

export const User = mongoose.model('User', userSchema);