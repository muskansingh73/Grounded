import { Router } from 'express';
import { Order } from '../../models/Order.js';
import { Product } from '../../models/Product.js';
import { requireAdmin } from '../../middleware/auth.js';
import products from './products.js';
import orders from './orders.js';
import settings from './settings.js';
import uploads from './uploads.js';

const router = Router();

// Everything under /api/admin needs a signed-in admin.
router.use(requireAdmin);

router.use('/products', products);
router.use('/orders', orders);
router.use('/settings', settings);
router.use('/uploads', uploads);

router.get('/stats', async (_req, res) => {
  const [byStage, paid, totalOrders, unpaidOrders, productCount] = await Promise.all([
    Order.aggregate([{ $group: { _id: '$stage', count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { 'payment.status': 'Paid' } }, { $group: { _id: null, revenue: { $sum: '$totals.total' } } }]),
    Order.countDocuments(),
    Order.countDocuments({ 'payment.status': { $ne: 'Paid' } }),
    Product.countDocuments(),
  ]);

  const stages = [0, 1, 2, 3, 4, 5].map((s) => byStage.find((row) => row._id === s)?.count ?? 0);
  const delivered = stages[5];

  res.json({
    totalOrders,
    revenue: Math.round((paid[0]?.revenue ?? 0) * 100) / 100,
    openOrders: totalOrders - delivered,
    delivered,
    unpaidOrders,
    products: productCount,
    byStage: stages,
  });
});

export default router;