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

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Récupérer mon profil
 *     description: Profil de l'utilisateur connecté
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré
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
 *                     user:
 *                       $ref: '#/components/schemas/User'
 */
router.get('/profile', getUserProfile);

/**
 * @swagger
 * /api/users/loyalty-points:
 *   get:
 *     summary: Récupérer mes points de fidélité
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Points de fidélité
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
 *                     points:
 *                       type: number
 */
router.get('/loyalty-points', getLoyaltyPoints);

/**
 * @swagger
 * /api/users/addresses:
 *   post:
 *     summary: Ajouter une adresse
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - gpsCoordinates
 *               - landmark
 *               - zone
 *             properties:
 *               label:
 *                 type: string
 *                 example: Maison
 *               gpsCoordinates:
 *                 type: object
 *                 properties:
 *                   latitude:
 *                     type: number
 *                     example: 6.1319
 *                   longitude:
 *                     type: number
 *                     example: 1.2228
 *               landmark:
 *                 type: string
 *                 example: Face à la pharmacie
 *               zone:
 *                 type: string
 *                 example: Hédzranawoé
 *     responses:
 *       201:
 *         description: Adresse ajoutée
 */
router.post('/addresses', addAddress);

/**
 * @swagger
 * /api/users/addresses/{id}:
 *   put:
 *     summary: Mettre à jour une adresse
 *     tags: [Users]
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
 *               label:
 *                 type: string
 *               landmark:
 *                 type: string
 *               zone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Adresse mise à jour
 */
router.put('/addresses/:id', updateAddress);

/**
 * @swagger
 * /api/users/addresses/{id}:
 *   delete:
 *     summary: Supprimer une adresse
 *     tags: [Users]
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
 *         description: Adresse supprimée
 */
router.delete('/addresses/:id', deleteAddress);

export default router;
