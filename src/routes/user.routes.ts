import express from 'express';
import {
  getUserProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  getLoyaltyPoints,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Toutes les routes nécessitent l'authentification
router.use(protect);

router.get('/profile', getUserProfile);
router.get('/loyalty-points', getLoyaltyPoints);
router.post('/addresses', addAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);

export default router;
