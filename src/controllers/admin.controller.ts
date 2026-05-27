import type { Request, Response, NextFunction } from 'express';
import User from '../models/User.js';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import type { AuthRequest } from '../types/index.js';
import { generateOrderPDF } from '../services/pdfService.js';
import { ORDER_STATUS, ERROR_MESSAGES } from '../utils/constants.js';
import { normalizeTogoPhone } from '../utils/validators.js';

/**
 * Statistiques du dashboard
 */
export const getDashboardStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Statistiques générales
    const totalUsers = await User.countDocuments({ role: 'client' });
    const totalOrders = await Order.countDocuments();
    const totalMenuItems = await MenuItem.countDocuments();

    // Commandes en attente
    const pendingOrders = await Order.countDocuments({
      status: ORDER_STATUS.PENDING,
    });

    // Revenus du jour
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayOrders = await Order.find({
      createdAt: { $gte: startOfDay },
      status: { $ne: ORDER_STATUS.CANCELLED },
    });

    const todayRevenue = todayOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Revenus du mois
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthOrders = await Order.find({
      createdAt: { $gte: startOfMonth },
      status: { $ne: ORDER_STATUS.CANCELLED },
    });

    const monthRevenue = monthOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Top 5 articles les plus commandés
    const topItems = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          totalOrdered: { $sum: '$items.quantity' },
        },
      },
      { $sort: { totalOrdered: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalMenuItems,
        pendingOrders,
        todayRevenue,
        todayOrdersCount: todayOrders.length,
        monthRevenue,
        monthOrdersCount: monthOrders.length,
        topItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer tous les utilisateurs
 */
export const getAllUsers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { role, isBanned, search } = req.query;

    const filter: any = {};

    if (role) filter.role = role;
    if (isBanned !== undefined) filter.isBanned = isBanned === 'true';

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer uniquement les clients
 */
export const getAllClients = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { isBanned, search, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter: any = { role: 'client' };

    if (isBanned !== undefined) filter.isBanned = isBanned === 'true';

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    // Options de tri
    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'asc' ? 1 : -1;

    const clients = await User.find(filter)
      .select('-password')
      .sort(sortOptions);

    res.status(200).json({
      success: true,
      count: clients.length,
      data: { clients },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bannir un utilisateur
 */
export const banUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Le reason est optionnel
    const reason = req.body?.reason || 'Aucune raison fournie';

    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    if (user.role === 'admin') {
      res.status(403).json({
        success: false,
        message: 'Impossible de bannir un administrateur',
      });
      return;
    }

    user.isBanned = true;
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Utilisateur banni',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Débannir un utilisateur
 */
export const unbanUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    user.isBanned = false;
    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Utilisateur débanni',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Générer un PDF pour une commande
 */
export const generatePDF = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone email')
      .populate('restaurant', 'name phone whatsappNumber')
      .populate('items.menuItem', 'name');

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Générer le PDF
    const pdfBuffer = await generateOrderPDF(order);

    // Définir les headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=commande-${order.orderNumber}.pdf`
    );

    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer le top des clients par points de saison
 * Inclut les stats de commandes (nombre + montant total dépensé)
 */
export const getTopClients = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    // Agrégation pour calculer les stats de commandes par client
    const topClients = await User.aggregate([
      // 1. Filtrer uniquement les clients
      { $match: { role: 'client' } },
      
      // 2. Joindre avec les commandes
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'customer',
          as: 'orders',
        },
      },
      
      // 3. Calculer les stats des commandes livrées
      {
        $addFields: {
          totalOrders: {
            $size: {
              $filter: {
                input: '$orders',
                as: 'order',
                cond: { $eq: ['$$order.status', ORDER_STATUS.DELIVERED] },
              },
            },
          },
          totalSpent: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$orders',
                    as: 'order',
                    cond: { $eq: ['$$order.status', ORDER_STATUS.DELIVERED] },
                  },
                },
                as: 'order',
                in: '$$order.totalAmount',
              },
            },
          },
        },
      },
      
      // 4. Sélectionner les champs à retourner
      {
        $project: {
          name: 1,
          phone: 1,
          email: 1,
          seasonPoints: 1,
          loyaltyPoints: 1,
          totalOrders: 1,
          totalSpent: 1,
        },
      },
      
      // 5. Trier par points de saison
      { $sort: { seasonPoints: -1 } },
      
      // 6. Limiter les résultats
      { $limit: limit },
    ]);

    res.status(200).json({
      success: true,
      count: topClients.length,
      data: { topClients },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer le classement complet des clients
 */
export const getFullLeaderboard = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const clients = await User.find({ role: 'client' })
      .select('name phone email seasonPoints loyaltyPoints')
      .sort({ seasonPoints: -1 });

    res.status(200).json({
      success: true,
      count: clients.length,
      data: { clients },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réinitialiser les points de saison pour tous les clients
 */
export const resetSeasonPoints = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await User.updateMany(
      { role: 'client' },
      { $set: { seasonPoints: 0 } }
    );

    res.status(200).json({
      success: true,
      message: 'Points de saison réinitialisés avec succès',
      data: {
        clientsUpdated: result.modifiedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Créer un compte livreur (Admin ou Restaurant owner)
 */
export const createDeliveryDriver = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, phone, password } = req.body;

    // Validation
    if (!name || !phone || !password) {
      res.status(400).json({
        success: false,
        message: 'Nom, téléphone et mot de passe sont requis',
      });
      return;
    }

    // Normaliser le téléphone (format Togo)
    const normalizedPhone = normalizeTogoPhone(phone);

    // Vérifier si le téléphone existe déjà
    const existingUser = await User.findOne({ phone: normalizedPhone });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'Ce numéro de téléphone est déjà utilisé',
      });
      return;
    }

    // Créer le livreur
    const deliveryDriver = await User.create({
      name,
      phone: normalizedPhone,
      password,
      role: 'delivery-driver',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Livreur créé avec succès',
      data: {
        deliveryDriver: {
          _id: deliveryDriver._id,
          name: deliveryDriver.name,
          phone: deliveryDriver.phone,
          role: deliveryDriver.role,
          isActive: deliveryDriver.isActive,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer tous les livreurs
 */
export const getAllDeliveryDrivers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const deliveryDrivers = await User.find({ role: 'delivery-driver' })
      .select('name phone isActive createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deliveryDrivers.length,
      data: { deliveryDrivers },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Modifier un livreur
 */
export const updateDeliveryDriver = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, phone, password } = req.body;

    // Vérifier que le livreur existe
    const deliveryDriver = await User.findOne({
      _id: id,
      role: 'delivery-driver',
    });

    if (!deliveryDriver) {
      res.status(404).json({
        success: false,
        message: 'Livreur non trouvé',
      });
      return;
    }

    // Si le téléphone change, normaliser et vérifier qu'il n'est pas déjà utilisé
    if (phone) {
      const normalizedPhone = normalizeTogoPhone(phone);

      if (normalizedPhone !== deliveryDriver.phone) {
        const existingUser = await User.findOne({ phone: normalizedPhone } as any);

        if (existingUser && existingUser._id.toString() !== deliveryDriver._id.toString()) {
          res.status(400).json({
            success: false,
            message: 'Ce numéro de téléphone est déjà utilisé',
          });
          return;
        }

        deliveryDriver.phone = normalizedPhone;
      }
    }

    // Mettre à jour les autres champs
    if (name) deliveryDriver.name = name;
    if (password) deliveryDriver.password = password; // Le hook pre-save va hasher

    await deliveryDriver.save();

    res.status(200).json({
      success: true,
      message: 'Livreur modifié avec succès',
      data: {
        deliveryDriver: {
          _id: deliveryDriver._id,
          name: deliveryDriver.name,
          phone: deliveryDriver.phone,
          role: deliveryDriver.role,
          isActive: deliveryDriver.isActive,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer un livreur
 */
export const deleteDeliveryDriver = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    // Vérifier que le livreur existe
    const deliveryDriver = await User.findOne({
      _id: id,
      role: 'delivery-driver',
    });

    if (!deliveryDriver) {
      res.status(404).json({
        success: false,
        message: 'Livreur non trouvé',
      });
      return;
    }

    // Vérifier si le livreur a des livraisons en cours
    const activeDeliveries = await Order.countDocuments({
      assignedDriver: id,
      status: { $in: [ORDER_STATUS.READY, ORDER_STATUS.DELIVERING] },
    });

    if (activeDeliveries > 0) {
      res.status(400).json({
        success: false,
        message: `Impossible de supprimer ce livreur : ${activeDeliveries} livraison(s) en cours`,
      });
      return;
    }

    // Supprimer le livreur
    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Livreur supprimé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Réinitialiser le mot de passe d'un utilisateur (Admin only)
 */
export const resetUserPassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId, newPassword } = req.body;

    // Validation
    if (!userId || !newPassword) {
      res.status(400).json({
        success: false,
        message: 'ID utilisateur et nouveau mot de passe requis',
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 6 caractères',
      });
      return;
    }

    // Vérifier que c'est un admin qui le fait
    if (req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Seul un administrateur peut réinitialiser les mots de passe',
      });
      return;
    }

    // Récupérer l'utilisateur
    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
      return;
    }

    // Mettre à jour le mot de passe
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Créer un compte restaurant (Admin only)
 */
export const createRestaurantAccount = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    // Validation
    if (!name || !phone || !password) {
      res.status(400).json({
        success: false,
        message: 'Nom, téléphone et mot de passe requis',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 6 caractères',
      });
      return;
    }

    // Vérifier que c'est un admin
    if (req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Seul un administrateur peut créer un compte restaurant',
      });
      return;
    }

    // Normaliser le téléphone
    const normalizedPhone = normalizeTogoPhone(phone);

    // Vérifier si ce téléphone existe déjà
    const existingUser = await User.findOne({ phone: normalizedPhone });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'Ce numéro de téléphone est déjà utilisé',
      });
      return;
    }

    // Vérifier s'il y a déjà un compte restaurant
    const existingRestaurant = await User.findOne({ role: 'restaurant' });
    if (existingRestaurant) {
      res.status(400).json({
        success: false,
        message: 'Un compte restaurant existe déjà',
      });
      return;
    }

    // Créer le compte restaurant
    const restaurantUser = await User.create({
      name,
      email: email || undefined,
      phone: normalizedPhone,
      password,
      role: 'restaurant',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Compte restaurant créé avec succès',
      data: {
        user: {
          id: restaurantUser._id,
          name: restaurantUser.name,
          email: restaurantUser.email,
          phone: restaurantUser.phone,
          role: restaurantUser.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer les infos du restaurant (Public - pour Socket)
 */
export const getRestaurantInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    console.log('📡 [getRestaurantInfo] Recherche du restaurant avec role: restaurant');
    const restaurant = await User.findOne({ role: 'restaurant' }).select('-password');
    console.log('🔍 [getRestaurantInfo] Résultat:', restaurant);

    if (!restaurant) {
      console.warn('⚠️ [getRestaurantInfo] Aucun restaurant trouvé en BD');
      res.status(404).json({
        success: false,
        message: 'Restaurant non trouvé',
      });
      return;
    }

    console.log('✅ [getRestaurantInfo] Restaurant trouvé:', restaurant.name);
    res.status(200).json({
      success: true,
      data: {
        restaurant: {
          id: restaurant._id,
          name: restaurant.name,
          email: restaurant.email,
          phone: restaurant.phone,
          role: restaurant.role,
        },
      },
    });
  } catch (error) {
    console.error('❌ [getRestaurantInfo] Erreur:', error);
    next(error);
  }
};

/**
 * Mettre à jour le compte restaurant (Admin only)
 */
export const updateRestaurantAccount = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    // Vérifier que c'est un admin
    if (req.user?.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Seul un administrateur peut modifier le compte restaurant',
      });
      return;
    }

    // Récupérer le compte restaurant
    const restaurant = await User.findOne({ role: 'restaurant' });

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'Restaurant non trouvé',
      });
      return;
    }

    // Mettre à jour les champs
    if (name) restaurant.name = name;
    if (email) restaurant.email = email;

    // Si le téléphone change
    if (phone) {
      const normalizedPhone = normalizeTogoPhone(phone);

      if (normalizedPhone !== restaurant.phone) {
        const existingUser = await User.findOne({ phone: normalizedPhone });

        if (existingUser && existingUser._id.toString() !== restaurant._id.toString()) {
          res.status(400).json({
            success: false,
            message: 'Ce numéro de téléphone est déjà utilisé',
          });
          return;
        }

        restaurant.phone = normalizedPhone;
      }
    }

    // Si le mot de passe change
    if (password) {
      if (password.length < 6) {
        res.status(400).json({
          success: false,
          message: 'Le mot de passe doit contenir au moins 6 caractères',
        });
        return;
      }
      restaurant.password = password;
    }

    await restaurant.save();

    res.status(200).json({
      success: true,
      message: 'Compte restaurant modifié avec succès',
      data: {
        user: {
          id: restaurant._id,
          name: restaurant.name,
          email: restaurant.email,
          phone: restaurant.phone,
          role: restaurant.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};


