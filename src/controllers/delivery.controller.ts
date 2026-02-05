import type { Response, NextFunction } from 'express';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import type { AuthRequest } from '../types/index.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, ORDER_STATUS } from '../utils/constants.js';
import { emitOrderTaken, emitDriverLocationUpdate, emitOrderStatusUpdate } from '../config/socket.js';

/**
 * Récupérer les commandes disponibles pour livraison (non assignées, status = preparing)
 * Triées par ancienneté (FIFO - First In First Out)
 */
export const getAvailableOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orders = await Order.find({
      status: ORDER_STATUS.PREPARING,
      assignedDriver: { $exists: false }, // Non assignées
    })
      .populate('customer', 'name phone')
      .populate('restaurant', 'name phone address')
      .sort({ createdAt: 1 }) // Les plus anciennes en premier (FIFO)
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Prendre une commande (livreur s'assigne lui-même)
 */
export const takeOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier que la commande est bien en préparation
    if (order.status !== ORDER_STATUS.PREPARING) {
      res.status(400).json({
        success: false,
        message: 'Cette commande n\'est pas disponible pour livraison',
      });
      return;
    }

    // Vérifier qu'elle n'est pas déjà assignée
    if (order.assignedDriver) {
      res.status(400).json({
        success: false,
        message: 'Cette commande est déjà assignée à un livreur',
      });
      return;
    }

    // Assigner le livreur
    order.assignedDriver = req.user!.id as any;
    await order.save();

    await order.populate([
      { path: 'customer', select: 'name phone' },
      { path: 'restaurant', select: 'name phone address' },
      { path: 'assignedDriver', select: 'name phone' },
    ]);

    // 🔔 Notifier le restaurant owner que la commande a été prise
    try {
      const restaurant = await Restaurant.findById(order.restaurant);
      if (restaurant) {
        emitOrderTaken(restaurant.owner.toString(), {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          driverName: (order.assignedDriver as any).name,
        });
        console.log(`📡 Notification envoyée au restaurant : commande #${order.orderNumber} prise par ${(order.assignedDriver as any).name}`);
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de la notification orderTaken:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Commande prise en charge',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer les commandes assignées au livreur connecté
 */
export const getMyDeliveries = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.query;

    const filter: any = {
      assignedDriver: req.user!.id,
    };

    // Filtre par statut si fourni
    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name phone')
      .populate('restaurant', 'name phone address')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Commencer la livraison (preparing → delivering)
 */
export const startDelivery = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier que c'est bien le livreur assigné
    if (order.assignedDriver?.toString() !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas assigné à cette commande',
      });
      return;
    }

    // Vérifier le statut
    if (order.status !== ORDER_STATUS.PREPARING) {
      res.status(400).json({
        success: false,
        message: 'Cette commande n\'est pas prête à être livrée',
      });
      return;
    }

    // Changer le statut
    order.status = ORDER_STATUS.DELIVERING;
    await order.save();

    await order.populate([
      { path: 'customer', select: 'name phone' },
      { path: 'restaurant', select: 'name phone' },
    ]);

    // 🔔 Notifier le client que la livraison a commencé
    try {
      emitOrderStatusUpdate(
        (order.customer as any)._id.toString(),
        order._id.toString(),
        order.status
      );
      console.log(`📡 Notification envoyée au client : livraison commencée pour #${order.orderNumber}`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de la notification de livraison:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Livraison commencée',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour la position GPS du livreur (toutes les 5 minutes)
 */
export const updateLocation = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderId, latitude, longitude } = req.body;

    if (!orderId || latitude === undefined || longitude === undefined) {
      res.status(400).json({
        success: false,
        message: 'orderId, latitude et longitude sont requis',
      });
      return;
    }

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier que c'est bien le livreur assigné
    if (order.assignedDriver?.toString() !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas assigné à cette commande',
      });
      return;
    }

    // Vérifier que la commande est en cours de livraison
    if (order.status !== ORDER_STATUS.DELIVERING) {
      res.status(400).json({
        success: false,
        message: 'Cette commande n\'est pas en cours de livraison',
      });
      return;
    }

    // Mettre à jour la position
    order.driverLocation = {
      latitude,
      longitude,
      lastUpdated: new Date(),
    };
    await order.save();

    // 🔔 Notifier le client de la nouvelle position du livreur
    try {
      emitDriverLocationUpdate(
        (order.customer as any).toString(),
        order.driverLocation
      );
      console.log(`📡 Position GPS envoyée au client pour commande #${order.orderNumber}`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de la position GPS:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Position mise à jour',
      data: {
        location: order.driverLocation,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Marquer la commande comme livrée (delivering → delivered)
 */
export const completeDelivery = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id: orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier que c'est bien le livreur assigné
    if (order.assignedDriver?.toString() !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: 'Vous n\'êtes pas assigné à cette commande',
      });
      return;
    }

    // Vérifier le statut
    if (order.status !== ORDER_STATUS.DELIVERING) {
      res.status(400).json({
        success: false,
        message: 'Cette commande n\'est pas en cours de livraison',
      });
      return;
    }

    // Marquer comme livrée
    order.status = ORDER_STATUS.DELIVERED;
    order.deliveredAt = new Date();
    await order.save();

    await order.populate([
      { path: 'customer', select: 'name phone' },
      { path: 'restaurant', select: 'name phone' },
    ]);

    // 🔔 Notifier le client que la commande est livrée
    try {
      emitOrderStatusUpdate(
        (order.customer as any)._id.toString(),
        order._id.toString(),
        order.status
      );
      console.log(`📡 Notification envoyée au client : commande #${order.orderNumber} livrée`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de la notification de livraison complétée:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Commande livrée avec succès',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};
