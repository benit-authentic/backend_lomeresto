import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
  getTodayStats,
  reorder,
} from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';

const router = express.Router();

// Routes client
router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.post('/:id/reorder', protect, reorder);
router.patch('/:id/cancel', protect, cancelOrder);

// Routes admin/restaurant
router.get(
  '/',
  protect,
  restrictTo('admin', 'restaurant'),
  getAllOrders
);

router.patch(
  '/:id/status',
  protect,
  restrictTo('admin', 'restaurant'),
  updateOrderStatus
);

router.get(
  '/stats/today',
  protect,
  restrictTo('admin', 'restaurant'),
  getTodayStats
);

export default router;
