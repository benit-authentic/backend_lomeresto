import type { Response, NextFunction } from 'express';
import User from '../models/User.js';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import type { AuthRequest } from '../types/index.js';
import { generateOrderPDF } from '../services/pdfService.js';
import { ORDER_STATUS, ERROR_MESSAGES } from '../utils/constants.js';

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
 * Bannir un utilisateur
 */
export const banUser = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { reason } = req.body;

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
 */
export const getTopClients = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 5;

    const topClients = await User.find({ role: 'client' })
      .select('name phone email seasonPoints loyaltyPoints')
      .sort({ seasonPoints: -1 })
      .limit(limit);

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

