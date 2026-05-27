import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  getAllClients,
  banUser,
  unbanUser,
  generatePDF,
  getTopClients,
  getFullLeaderboard,
  resetSeasonPoints,
  createDeliveryDriver,
  getAllDeliveryDrivers,
  updateDeliveryDriver,
  deleteDeliveryDriver,
  resetUserPassword,
  createRestaurantAccount,
  updateRestaurantAccount,
} from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo, adminOnly } from '../middleware/admin.js';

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
 * /api/admin/clients:
 *   get:
 *     summary: Récupérer uniquement les clients
 *     description: Liste de tous les utilisateurs avec le rôle 'client'
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isBanned
 *         schema:
 *           type: boolean
 *         description: Filtrer par statut de bannissement
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Rechercher par nom, email ou téléphone
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, name, loyaltyPoints, seasonPoints]
 *           default: createdAt
 *         description: Champ de tri
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Ordre de tri
 *     responses:
 *       200:
 *         description: Liste des clients
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                 data:
 *                   type: object
 *                   properties:
 *                     clients:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 */
router.get('/clients', getAllClients);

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

/**
 * @swagger
 * /api/admin/top-clients:
 *   get:
 *     summary: Top clients par points de saison
 *     description: Récupère les meilleurs clients selon leurs points de la saison en cours avec leurs stats de commandes
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 5
 *         description: Nombre de clients à retourner
 *     responses:
 *       200:
 *         description: Top clients récupérés
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                 data:
 *                   type: object
 *                   properties:
 *                     topClients:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                           phone:
 *                             type: string
 *                           email:
 *                             type: string
 *                           seasonPoints:
 *                             type: number
 *                           loyaltyPoints:
 *                             type: number
 *                           totalOrders:
 *                             type: number
 *                             description: Nombre total de commandes livrées
 *                           totalSpent:
 *                             type: number
 *                             description: Montant total dépensé (FCFA)
 */
router.get('/top-clients', getTopClients);

/**
 * @swagger
 * /api/admin/leaderboard:
 *   get:
 *     summary: Classement complet des clients
 *     description: Récupère tous les clients classés par points de saison
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Classement complet
 */
router.get('/leaderboard', getFullLeaderboard);

/**
 * @swagger
 * /api/admin/reset-season:
 *   post:
 *     summary: Réinitialiser les points de saison
 *     description: Remet à zéro les points de saison de tous les clients (après récompenses)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Points réinitialisés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     clientsUpdated:
 *                       type: number
 */
router.post('/reset-season', resetSeasonPoints);

/**
 * @swagger
 * /api/admin/delivery-drivers:
 *   post:
 *     summary: Créer un compte livreur
 *     description: Accessible par admin et restaurant owner
 *     tags: [Admin]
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
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Livreur créé
 *   get:
 *     summary: Récupérer tous les livreurs
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des livreurs
 */
router
  .route('/delivery-drivers')
  .post(createDeliveryDriver)
  .get(getAllDeliveryDrivers);

/**
 * @swagger
 * /api/admin/delivery-drivers/{id}:
 *   patch:
 *     summary: Modifier un livreur
 *     tags: [Admin]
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
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Livreur modifié
 *       404:
 *         description: Livreur non trouvé
 *   delete:
 *     summary: Supprimer un livreur
 *     tags: [Admin]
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
 *         description: Livreur supprimé
 *       400:
 *         description: Livreur a des livraisons en cours
 *       404:
 *         description: Livreur non trouvé
 */
router
  .route('/delivery-drivers/:id')
  .patch(updateDeliveryDriver)
  .delete(deleteDeliveryDriver);

/**
 * @swagger
 * /api/admin/reset-password:
 *   post:
 *     summary: Réinitialiser le mot de passe d'un utilisateur
 *     description: Admin only - réinitialise le mot de passe d'un utilisateur
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - newPassword
 *             properties:
 *               userId:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé
 *       403:
 *         description: Admin only
 *       404:
 *         description: Utilisateur non trouvé
 */
router.post('/reset-password', adminOnly, resetUserPassword);

/**
 * @swagger
 * /api/admin/restaurant:
 *   post:
 *     summary: Créer un compte restaurant
 *     description: Admin only - crée un nouveau compte restaurant
 *     tags: [Admin]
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
 *               - phone
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: Compte restaurant créé
 *       400:
 *         description: Données invalides ou restaurant existe déjà
 *       403:
 *         description: Admin only
 *   patch:
 *     summary: Modifier le compte restaurant
 *     description: Admin only - modifie le compte restaurant
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Compte restaurant modifié
 *       403:
 *         description: Admin only
 *       404:
 *         description: Restaurant non trouvé
 */
router
  .route('/restaurant')
  .post(adminOnly, createRestaurantAccount)
  .patch(adminOnly, updateRestaurantAccount);

export default router;
