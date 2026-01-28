import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  banUser,
  unbanUser,
  generatePDF,
} from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';

const router = express.Router();

// Toutes les routes nécessitent admin/restaurant
router.use(protect);
router.use(restrictTo('admin', 'restaurant'));

router.get('/dashboard/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/ban', banUser);
router.patch('/users/:id/unban', unbanUser);
router.get('/orders/:id/pdf', generatePDF);

export default router;
