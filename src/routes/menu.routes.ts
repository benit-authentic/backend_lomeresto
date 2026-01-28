import express from 'express';
import {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
  getFeaturedItems,
} from '../controllers/menu.controller.js';
import { protect } from '../middleware/auth.js';
import { restrictTo } from '../middleware/admin.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

/**
 * @swagger
 * /api/menu:
 *   get:
 *     summary: Récupérer tous les plats du menu
 *     tags: [Menu]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrer par catégorie
 *       - in: query
 *         name: available
 *         schema:
 *           type: boolean
 *         description: Filtrer par disponibilité
 *       - in: query
 *         name: restaurant
 *         schema:
 *           type: string
 *         description: Filtrer par ID restaurant
 *     responses:
 *       200:
 *         description: Liste des plats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 results:
 *                   type: number
 *                 data:
 *                   type: object
 *                   properties:
 *                     menuItems:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MenuItem'
 */
router.get('/', getMenuItems);

/**
 * @swagger
 * /api/menu/featured:
 *   get:
 *     summary: Récupérer les plats en vedette
 *     tags: [Menu]
 *     responses:
 *       200:
 *         description: Liste des plats en vedette
 */
router.get('/featured', getFeaturedItems);

/**
 * @swagger
 * /api/menu/{id}:
 *   get:
 *     summary: Récupérer un plat par son ID
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du plat
 *     responses:
 *       200:
 *         description: Détails du plat
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', getMenuItem);

/**
 * @swagger
 * /api/menu:
 *   post:
 *     summary: Créer un nouveau plat
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - category
 *               - image
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *               preparationTime:
 *                 type: number
 *     responses:
 *       201:
 *         description: Plat créé avec succès
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post(
  '/',
  protect,
  restrictTo('admin', 'restaurant'),
  upload.single('image'),
  handleUploadError,
  createMenuItem
);

/**
 * @swagger
 * /api/menu/{id}:
 *   put:
 *     summary: Mettre à jour un plat
 *     tags: [Menu]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Plat mis à jour
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.put(
  '/:id',
  protect,
  restrictTo('admin', 'restaurant'),
  upload.single('image'),
  handleUploadError,
  updateMenuItem
);

/**
 * @swagger
 * /api/menu/{id}:
 *   delete:
 *     summary: Supprimer un plat
 *     tags: [Menu]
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
 *         description: Plat supprimé
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete(
  '/:id',
  protect,
  restrictTo('admin', 'restaurant'),
  deleteMenuItem
);

/**
 * @swagger
 * /api/menu/{id}/availability:
 *   patch:
 *     summary: Basculer la disponibilité d'un plat
 *     tags: [Menu]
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
 *         description: Disponibilité mise à jour
 */
router.patch(
  '/:id/availability',
  protect,
  restrictTo('admin', 'restaurant'),
  toggleAvailability
);

export default router;
