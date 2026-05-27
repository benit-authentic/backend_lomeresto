import express from 'express';
import { getRestaurantInfo } from '../controllers/admin.controller.js';

const router = express.Router();

/**
 * @swagger
 * /api/restaurant:
 *   get:
 *     summary: Récupérer les informations du restaurant
 *     description: Endpoint public pour récupérer l'ID du restaurant (utilisé par Socket.io au frontend)
 *     tags: [Restaurant]
 *     responses:
 *       200:
 *         description: Infos du restaurant
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     restaurant:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         email:
 *                           type: string
 *                         phone:
 *                           type: string
 *                         role:
 *                           type: string
 *       404:
 *         description: Restaurant non trouvé
 */
router.get('/', getRestaurantInfo);

export default router;
