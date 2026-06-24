import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  assignDriverToOrder,
  markAsReady,
  assignDriverAndStartDelivery,
  cancelOrder,
  getTodayStats,
  reorder,
} from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';

const router = express.Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Créer une nouvelle commande
 *     description: Créer une commande avec les articles du panier
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - deliveryAddress
 *               - paymentMethod
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     menuItem:
 *                       type: string
 *                       description: ID du plat
 *                     quantity:
 *                       type: number
 *                       minimum: 1
 *               deliveryAddress:
 *                 type: object
 *                 properties:
 *                   gpsCoordinates:
 *                     type: object
 *                     properties:
 *                       latitude:
 *                         type: number
 *                       longitude:
 *                         type: number
 *                   landmark:
 *                     type: string
 *                   zone:
 *                     type: string
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, mobile_money]
 *     responses:
 *       201:
 *         description: Commande créée
 *       400:
 *         description: Données invalides
 */
router.post('/', protect, createOrder);

/**
 * @swagger
 * /api/orders/my-orders:
 *   get:
 *     summary: Récupérer mes commandes
 *     description: Liste des commandes de l'utilisateur connecté
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des commandes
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
 *                     orders:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Order'
 */
router.get('/my-orders', protect, getMyOrders);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Récupérer une commande par ID
 *     tags: [Orders]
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
 *         description: Détails de la commande
 *       404:
 *         description: Commande non trouvée
 */
router.get('/:id', protect, getOrderById);

/**
 * @swagger
 * /api/orders/{id}/reorder:
 *   post:
 *     summary: Recommander la même commande
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Nouvelle commande créée
 */
router.post('/:id/reorder', protect, reorder);

/**
 * @swagger
 * /api/orders/{id}/cancel:
 *   patch:
 *     summary: Annuler une commande
 *     tags: [Orders]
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
 *         description: Commande annulée
 *       400:
 *         description: Impossible d'annuler
 */
router.patch('/:id/cancel', protect, cancelOrder);

// Routes admin/restaurant
/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Récupérer toutes les commandes (Admin/Restaurant)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des commandes
 */
router.get(
  '/',
  protect,
  restrictTo('admin', 'restaurant'),
  getAllOrders
);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Mettre à jour le statut d'une commande
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, ready, delivering, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Statut mis à jour
 */
router.patch(
  '/:id/status',
  protect,
  restrictTo('admin', 'restaurant'),
  updateOrderStatus
);

/**
 * @swagger
 * /api/orders/{id}/ready:
 *   patch:
 *     summary: Marquer une commande comme prête
 *     tags: [Orders]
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
 *         description: Commande marquée comme prête
 */
router.patch(
  '/:id/ready',
  protect,
  restrictTo('admin', 'restaurant'),
  markAsReady
);

/**
 * @swagger
 * /api/orders/{id}/assign-driver:
 *   patch:
 *     summary: Attribuer un livreur à une commande
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - driverId
 *             properties:
 *               driverId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Livreur attribué
 */
router.patch(
  '/:id/assign-driver',
  protect,
  restrictTo('admin', 'restaurant'),
  assignDriverToOrder
);

/**
 * @swagger
 * /api/orders/{id}/assign-driver-and-start:
 *   patch:
 *     summary: Assigner un livreur et commencer la livraison
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - driverId
 *             properties:
 *               driverId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Livreur assigné et livraison commencée
 */
router.patch(
  '/:id/assign-driver-and-start',
  protect,
  restrictTo('admin', 'restaurant'),
  assignDriverAndStartDelivery
);

/**
 * @swagger
 * /api/orders/stats/today:
 *   get:
 *     summary: Statistiques du jour
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques du jour
 */
router.get(
  '/stats/today',
  protect,
  restrictTo('admin', 'restaurant'),
  getTodayStats
);

export default router;
