import express from 'express';
import {
  getZones,
  createZone,
  updateZone,
  deleteZone,
  calculateDeliveryFee,
} from '../controllers/zone.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';

const router = express.Router();

// Routes publiques
router.get('/', getZones);
router.post('/calculate-fee', calculateDeliveryFee);

// Routes admin
router.post('/', protect, restrictTo('admin'), createZone);
router.put('/:id', protect, restrictTo('admin'), updateZone);
router.delete('/:id', protect, restrictTo('admin'), deleteZone);

export default router;
