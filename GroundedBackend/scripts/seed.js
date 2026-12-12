// Creates the first admin account and the sample products.
//   npm run seed                     (safe to run again, never duplicates)
//   npm run seed -- --reset-admin    (also resets the admin password from .env)
import bcrypt from 'bcryptjs';
import { config } from '../src/config.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { Product } from '../src/models/Product.js';
import { User } from '../src/models/User.js';

const resetAdmin = process.argv.includes('--reset-admin');

const sampleProducts = [
  { name: 'Pure Espresso', type: 'Espresso', notes: 'Fine-ground, intense, chocolatey with a fast crema', strength: 3, price: 15, icon: 'espresso', accent: '#34241A', featured: true },
  { name: 'Classic Cappuccino', type: 'Cappuccino', notes: 'Espresso ground, made for steamed milk and thick foam', strength: 2, price: 14, icon: 'cappuccino', accent: '#8A5A38', featured: true },
  { name: 'South Filter Blend', type: 'Filter Coffee', notes: 'Chicory-forward, deep and malty, brews strong', strength: 2, price: 12, icon: 'filter', accent: '#5C3A26', featured: true },
  { name: 'Cold Brew Concentrate', type: 'Cold Brew', notes: 'Steeped 18 hours, smooth, low-acid, naturally sweet', strength: 1, price: 16, icon: 'coldbrew', accent: '#6E7A45', featured: true },
  { name: 'Midnight Espresso', type: 'Espresso', notes: 'Extra-dark blend, smoky and syrupy, built for ristretto', strength: 3, price: 16, icon: 'espresso', accent: '#4B5730', featured: false },
  { name: 'Vanilla Cappuccino', type: 'Cappuccino', notes: 'Madagascar vanilla dusted over classic foam', strength: 2, price: 15, icon: 'cappuccino', accent: '#A8AE79', featured: false },
  { name: 'Everyday Filter', type: 'Filter Coffee', notes: 'Light chicory, smooth and easy for daily brewing', strength: 1, price: 11, icon: 'filter', accent: '#D3BF95', featured: false },
  { name: 'Nitro Cold Brew', type: 'Cold Brew', notes: 'Nitrogen-ready concentrate, creamy without any dairy', strength: 2, price: 18, icon: 'coldbrew', accent: '#34241A', featured: false },
];

async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = config;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.log('Admin: skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one).');
    return;
  }
  if (ADMIN_PASSWORD.length < 10) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters.');
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing && !resetAdmin) {
    console.log(`Admin: ${email} already exists (use --reset-admin to reset its password).`);
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.role = 'admin';
    await existing.save();
    console.log(`Admin: password reset for ${email}.`);
  } else {
    await User.create({ name: 'Admin', email, passwordHash, role: 'admin' });
    console.log(`Admin: created ${email}.`);
  }
}

async function seedProducts() {
  if ((await Product.countDocuments()) > 0) {
    console.log('Products: skipped (the shop already has products).');
    return;
  }
  await Product.insertMany(sampleProducts.map((p) => ({ ...p, nameKey: p.name.toLowerCase() })));
  console.log(`Products: added ${sampleProducts.length} sample products.`);
}

try {
  await connectDb();
  await seedAdmin();
  await seedProducts();
} catch (err) {
  console.error(`Seed failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}