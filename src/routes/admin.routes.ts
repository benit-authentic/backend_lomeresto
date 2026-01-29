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

/**
 * @swagger
 * /api/admin/dashboard/stats:
 *   get:
 *     summary: Récupérer les statistiques du tableau de bord
 *     description: Statistiques pour admin/restaurant (commandes, revenus, clients, etc.)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques récupérées
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *       403:
 *         description: Accès refusé
 */
router.get('/dashboard/stats', getDashboardStats);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Récupérer tous les utilisateurs
 *     description: Liste de tous les utilisateurs (admin uniquement)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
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
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 */
router.get('/users', getAllUsers);

/**
 * @swagger
 * /api/admin/users/{id}/ban:
 *   patch:
 *     summary: Bannir un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Utilisateur banni
 *       404:
 *         description: Utilisateur non trouvé
 */
router.patch('/users/:id/ban', banUser);

/**
 * @swagger
 * /api/admin/users/{id}/unban:
 *   patch:
 *     summary: Débannir un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Utilisateur débanni
 *       404:
 *         description: Utilisateur non trouvé
 */
router.patch('/users/:id/unban', unbanUser);

/**
 * @swagger
 * /api/admin/orders/{id}/pdf:
 *   get:
 *     summary: Générer un PDF de commande
 *     description: Génère un PDF pour une commande spécifique
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la commande
 *     responses:
 *       200:
 *         description: PDF généré
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Commande non trouvée
 */
router.get('/orders/:id/pdf', generatePDF);

export default router;
