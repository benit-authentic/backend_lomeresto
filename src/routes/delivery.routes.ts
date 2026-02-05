import { Router } from 'express';
import {
  getAvailableOrders,
  takeOrder,
  getMyDeliveries,
  startDelivery,
  updateLocation,
  completeDelivery,
} from '../controllers/delivery.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

/**
 * Toutes les routes nécessitent une authentification avec rôle 'delivery-driver'
 */

/**
 * @swagger
 * /delivery/available-orders:
 *   get:
 *     summary: Récupérer les commandes disponibles pour livraison
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des commandes disponibles (non assignées, status preparing)
 *       401:
 *         description: Non authentifié
 */
router.get('/available-orders', protect, getAvailableOrders);

/**
 * @swagger
 * /delivery/my-deliveries:
 *   get:
 *     summary: Récupérer les commandes assignées au livreur
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [preparing, delivering, delivered]
 *         description: Filtrer par statut
 *     responses:
 *       200:
 *         description: Liste des commandes du livreur
 */
router.get('/my-deliveries', protect, getMyDeliveries);

/**
 * @swagger
 * /delivery/take-order/{id}:
 *   post:
 *     summary: Prendre une commande en charge
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Commande prise en charge
 *       400:
 *         description: Commande déjà assignée ou non disponible
 */
router.post('/take-order/:id', protect, takeOrder);

/**
 * @swagger
 * /delivery/start/{id}:
 *   patch:
 *     summary: Commencer la livraison (preparing → delivering)
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Livraison commencée
 *       403:
 *         description: Vous n'êtes pas assigné à cette commande
 */
router.patch('/start/:id', protect, startDelivery);

/**
 * @swagger
 * /delivery/update-location:
 *   patch:
 *     summary: Mettre à jour la position GPS du livreur
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *               - latitude
 *               - longitude
 *             properties:
 *               orderId:
 *                 type: string
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *     responses:
 *       200:
 *         description: Position mise à jour
 */
router.patch('/update-location', protect, updateLocation);

/**
 * @swagger
 * /delivery/complete/{id}:
 *   patch:
 *     summary: Marquer la commande comme livrée
 *     tags: [Delivery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Commande livrée avec succès
 *       403:
 *         description: Vous n'êtes pas assigné à cette commande
 */
router.patch('/complete/:id', protect, completeDelivery);

export default router;
