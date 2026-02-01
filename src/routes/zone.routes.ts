import express from 'express';
import {
  getZones,
  createZone,
  updateZone,
  deleteZone,
  calculateDeliveryFee,
  calculateDeliveryFeeByDistance,
} from '../controllers/zone.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';

const router = express.Router();

/**
 * @swagger
 * /api/zones:
 *   get:
 *     summary: Récupérer toutes les zones de livraison
 *     description: Liste de toutes les zones disponibles avec leurs frais de livraison
 *     tags: [Zones]
 *     responses:
 *       200:
 *         description: Liste des zones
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
 *                     zones:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                             example: Hédzranawoé
 *                           deliveryFee:
 *                             type: number
 *                             example: 500
 *                           isActive:
 *                             type: boolean
 */
router.get('/', getZones);

/**
 * @swagger
 * /api/zones/calculate-fee:
 *   post:
 *     summary: Calculer les frais de livraison
 *     description: Calcule les frais en fonction de la zone
 *     tags: [Zones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - zone
 *             properties:
 *               zone:
 *                 type: string
 *                 description: Nom de la zone
 *                 example: Hédzranawoé
 *     responses:
 *       200:
 *         description: Frais calculés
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
 *                     deliveryFee:
 *                       type: number
 *                       example: 500
 *       404:
 *         description: Zone non trouvée
 */
router.post('/calculate-fee', calculateDeliveryFee);

// Routes admin
/**
 * @swagger
 * /api/zones:
 *   post:
 *     summary: Créer une nouvelle zone
 *     description: Ajouter une nouvelle zone de livraison (Admin/Restaurant)
 *     tags: [Zones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - deliveryFee
 *             properties:
 *               name:
 *                 type: string
 *                 example: Nyékonakpoè
 *               deliveryFee:
 *                 type: number
 *                 example: 1200
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Zone créée
 */
router.post('/', protect, restrictTo('admin', 'restaurant'), createZone);

/**
 * @swagger
 * /api/zones/{id}:
 *   put:
 *     summary: Mettre à jour une zone
 *     description: Modifier une zone de livraison (Admin/Restaurant)
 *     tags: [Zones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               deliveryFee:
 *                 type: number
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Zone mise à jour
 */
router.put('/:id', protect, restrictTo('admin', 'restaurant'), updateZone);

/**
 * @swagger
 * /api/zones/{id}:
 *   delete:
 *     summary: Supprimer une zone
 *     description: Supprimer une zone de livraison (Admin/Restaurant)
 *     tags: [Zones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Zone supprimée
 */
router.delete('/:id', protect, restrictTo('admin', 'restaurant'), deleteZone);

/**
 * @swagger
 * /api/zones/calculate-fee-by-distance:
 *   post:
 *     summary: Calculer frais de livraison par distance GPS
 *     description: Calcule automatiquement les frais de livraison en fonction de la distance entre le restaurant et le client (formule Haversine)
 *     tags: [Zones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - latitude
 *               - longitude
 *             properties:
 *               latitude:
 *                 type: number
 *                 example: 6.1319
 *                 description: Latitude du client
 *               longitude:
 *                 type: number
 *                 example: 1.2228
 *                 description: Longitude du client
 *               restaurantId:
 *                 type: string
 *                 description: ID du restaurant (optionnel, utilise CHEF T par défaut)
 *     responses:
 *       200:
 *         description: Frais calculés avec succès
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
 *                     distance:
 *                       type: number
 *                       example: 3.25
 *                       description: Distance en kilomètres
 *                     deliveryFee:
 *                       type: number
 *                       example: 500
 *                       description: Frais de livraison en FCFA
 *                     googleMapsUrl:
 *                       type: string
 *                       example: https://www.google.com/maps?q=6.1319,1.2228
 *                       description: Lien Google Maps pour navigation
 *                     estimatedDeliveryTime:
 *                       type: number
 *                       example: 15
 *                       description: Temps estimé en minutes
 *                     restaurant:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: CHEF T
 *                         location:
 *                           type: object
 *                           properties:
 *                             latitude:
 *                               type: number
 *                             longitude:
 *                               type: number
 */
router.post('/calculate-fee-by-distance', calculateDeliveryFeeByDistance);

export default router;
