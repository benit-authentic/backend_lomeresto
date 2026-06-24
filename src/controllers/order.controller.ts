import type { Response, NextFunction } from 'express';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';
import Zone from '../models/Zone.js';
import Restaurant from '../models/Restaurant.js';
import type { AuthRequest } from '../types/index.js';
import { calculateLoyaltyPoints } from '../services/pointsService.js';
import { validateOrderData } from '../utils/validators.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES, ORDER_STATUS, USER_ROLES } from '../utils/constants.js';
import { emitNewOrder, emitOrderStatusUpdate, emitLoyaltyPointsUpdate, emitNewOrderReady, emitOrderTaken, getIO } from '../config/socket.js';
import {
  calculateDistance,
  calculateDeliveryFee as calculateFeeByDistance,
  generateGoogleMapsUrl,
  estimateDeliveryTime,
} from '../utils/distance.js';

/**
 * Créer une nouvelle commande
 */
export const createOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { items, deliveryAddress, paymentMethod, notes, restaurantId } = req.body;

    // Validation des données
    const validation = validateOrderData({ items, deliveryAddress, paymentMethod });
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: validation.errors.join(', '),
      });
      return;
    }

    // Vérifier et calculer le total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);

      if (!menuItem) {
        res.status(404).json({
          success: false,
          message: `Article ${item.menuItem} non trouvé`,
        });
        return;
      }

      if (!menuItem.isAvailable) {
        res.status(400).json({
          success: false,
          message: `${menuItem.name} n'est plus disponible`,
        });
        return;
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
      });
    }

    // Récupérer le restaurant
    const restaurant = restaurantId
      ? await Restaurant.findById(restaurantId)
      : await Restaurant.findOne({ isActive: true });

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'Restaurant non trouvé',
      });
      return;
    }

    // Calculer les frais de livraison
    let deliveryFee = 0;
    let distance: number | undefined;
    let estimatedTime: number | undefined;
    let googleMapsUrl: string | undefined;
    let calculationMethod: 'gps' | 'zone' = 'zone';

    // PRIORITÉ 1 : Si les coordonnées GPS sont fournies ET le restaurant a des coordonnées
    // → CALCUL PAR DISTANCE (zone ignorée même si fournie)
    if (
      deliveryAddress.gpsCoordinates?.latitude &&
      deliveryAddress.gpsCoordinates?.longitude &&
      restaurant.location?.latitude &&
      restaurant.location?.longitude
    ) {
      // ✅ Calcul basé sur la distance GPS (PRIORITAIRE)
      distance = calculateDistance(
        restaurant.location.latitude,
        restaurant.location.longitude,
        deliveryAddress.gpsCoordinates.latitude,
        deliveryAddress.gpsCoordinates.longitude
      );
      deliveryFee = calculateFeeByDistance(distance);
      estimatedTime = estimateDeliveryTime(distance);
      googleMapsUrl = generateGoogleMapsUrl(
        deliveryAddress.gpsCoordinates.latitude,
        deliveryAddress.gpsCoordinates.longitude
      );
      calculationMethod = 'gps';

      console.log(`📍 Calcul GPS: ${distance} km → ${deliveryFee} FCFA`);
    } else {
      // PRIORITÉ 2 : Pas de GPS → Calcul basé sur la zone (mode manuel)
      if (!deliveryAddress.zone) {
        res.status(400).json({
          success: false,
          message: 'Coordonnées GPS ou nom de zone requis pour calculer les frais de livraison',
        });
        return;
      }

      const zone = await Zone.findOne({
        name: deliveryAddress.zone,
        isActive: true,
      });

      if (!zone) {
        res.status(400).json({
          success: false,
          message: `Zone "${deliveryAddress.zone}" non trouvée ou inactive`,
        });
        return;
      }

      deliveryFee = zone.deliveryFee;
      calculationMethod = 'zone';

      console.log(`📌 Calcul par zone: ${deliveryAddress.zone} → ${deliveryFee} FCFA`);
    }

    totalAmount += deliveryFee;

    // Calculer les points de fidélité
    const pointsEarned = calculateLoyaltyPoints(totalAmount);

    // Créer la commande avec les nouvelles informations
    const orderData: any = {
      customer: req.user!.id,
      restaurant: restaurant._id,
      items: orderItems,
      totalAmount,
      deliveryFee,
      deliveryAddress: {
        ...deliveryAddress,
        googleMapsUrl,
      },
      paymentMethod,
      notes,
      pointsEarned,
      status: ORDER_STATUS.PENDING,
    };

    // Ajouter distance et temps estimé si calculés
    if (distance !== undefined) orderData.distance = distance;
    if (estimatedTime !== undefined) orderData.estimatedDeliveryTime = estimatedTime;

    const order = await Order.create(orderData);

    // Mettre à jour les points de l'utilisateur (total à vie + saison)
    const updatedUser = await User.findByIdAndUpdate(
      req.user!.id,
      {
        $inc: {
          loyaltyPoints: pointsEarned, // Points totaux à vie
          seasonPoints: pointsEarned, // Points de saison
        },
      },
      { new: true }
    );

    // 🔔 Émettre la notification Socket.io de mise à jour des points
    if (updatedUser && pointsEarned > 0) {
      try {
        emitLoyaltyPointsUpdate(
          req.user!.id,
          updatedUser.loyaltyPoints,
          updatedUser.seasonPoints,
          pointsEarned
        );
        console.log(`📡 Notification points de fidélité envoyée au client (+${pointsEarned} points)`);
      } catch (error) {
        console.error('❌ Erreur lors de l\'émission de la notification de points:', error);
      }
    }

    // Populer les informations
    await order.populate([
      { path: 'customer', select: 'name phone email' },
      { path: 'restaurant', select: 'name phone whatsappNumber' },
    ]);

    // 🔔 Émettre la notification Socket.io au propriétaire du restaurant
    try {
      emitNewOrder(restaurant.owner.toString(), {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        clientName: (order.customer as any).name,
        items: order.items,
        totalAmount: order.totalAmount,
        deliveryAddress: order.deliveryAddress,
      });
      console.log(`📡 Notification nouvelle commande envoyée au propriétaire du restaurant (owner: ${restaurant.owner})`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'émission de la notification Socket.io:', error);
    }

    res.status(201).json({
      success: true,
      message: SUCCESS_MESSAGES.ORDER_CREATED,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer les commandes de l'utilisateur connecté
 */
export const getMyOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orders = await Order.find({ customer: req.user!.id })
      .populate('restaurant', 'name logo phone')
      .populate('assignedDriver', 'name phone')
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
 * Récupérer une commande spécifique
 */
export const getOrderById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone email')
      .populate('restaurant', 'name phone whatsappNumber logo')
      .populate('assignedDriver', 'name phone')
      .populate('items.menuItem', 'name imageUrl');

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier les permissions
    if (
      req.user!.role === 'client' &&
      order.customer._id.toString() !== req.user!.id
    ) {
      res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.FORBIDDEN,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer toutes les commandes (Admin/Restaurant)
 */
export const getAllOrders = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, startDate, endDate, restaurant } = req.query;

    const filter: any = {};

    if (status) filter.status = status;
    if (restaurant) filter.restaurant = restaurant;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate as string);
      if (endDate) filter.createdAt.$lte = new Date(endDate as string);
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name phone email')
      .populate('restaurant', 'name')
      .populate('assignedDriver', 'name phone')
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
 * Mettre à jour le statut d'une commande (uniquement pour delivering → delivered)
 */
export const updateOrderStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Mettre à jour le statut
    order.status = status;

    if (status === ORDER_STATUS.DELIVERED) {
      order.deliveredAt = new Date();
    }

    await order.save();

    // Populer les informations
    await order.populate([
      { path: 'customer', select: 'name phone email' },
      { path: 'restaurant', select: 'name phone whatsappNumber' },
    ]);

    // 🔔 Émettre la notification Socket.io au client
    try {
      emitOrderStatusUpdate(
        order.customer._id.toString(),
        order._id.toString(),
        order.status
      );
      console.log(`📡 Notification Socket.io envoyée au client ${order.customer._id} pour la commande ${order.orderNumber}`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'émission de la notification Socket.io:', error);
    }

    res.status(200).json({
      success: true,
      message: SUCCESS_MESSAGES.ORDER_UPDATED,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Marquer une commande comme prête (les livreurs peuvent la prendre)
 */
export const markAsReady = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    if (order.status !== ORDER_STATUS.PENDING) {
      res.status(400).json({
        success: false,
        message: 'Seules les commandes en attente peuvent être marquées comme prêtes',
      });
      return;
    }

    order.status = ORDER_STATUS.READY;
    order.readyAt = new Date();

    await order.save();
    await order.populate([
      { path: 'customer', select: 'name phone email' },
      { path: 'restaurant', select: 'name phone whatsappNumber' },
    ]);

    // Notifier le client
    try {
      emitOrderStatusUpdate(
        order.customer._id.toString(),
        order._id.toString(),
        order.status
      );
    } catch (error) {
      console.error('❌ Erreur notification client:', error);
    }

    // Notifier TOUS les livreurs que la commande est prête !
    try {
      emitNewOrderReady({
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        clientName: (order.customer as any).name,
        deliveryAddress: order.deliveryAddress,
        totalAmount: order.totalAmount,
        distance: order.distance,
        estimatedDeliveryTime: order.estimatedDeliveryTime,
      });
      console.log(`📡 Notification newOrderReady envoyée à TOUS les livreurs pour #${order.orderNumber}`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'émission de la notification aux livreurs:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Commande marquée comme prête',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Assigner un livreur et commencer la livraison
 */
export const assignDriverAndStartDelivery = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { driverId } = req.body;

    if (!driverId) {
      res.status(400).json({
        success: false,
        message: 'ID du livreur requis',
      });
      return;
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    if (order.status !== ORDER_STATUS.PENDING && order.status !== ORDER_STATUS.READY) {
      res.status(400).json({
        success: false,
        message: 'Seules les commandes en attente ou prêtes peuvent être assignées à un livreur',
      });
      return;
    }

    const driver = await User.findOne({
      _id: driverId,
      role: USER_ROLES.DELIVERY_DRIVER,
      isActive: true,
    });

    if (!driver) {
      res.status(404).json({
        success: false,
        message: 'Livreur introuvable ou inactif',
      });
      return;
    }

    order.assignedDriver = driver._id;
    order.status = ORDER_STATUS.DELIVERING;
    order.readyAt = order.readyAt || new Date();

    await order.save();
    await order.populate([
      { path: 'customer', select: 'name phone email' },
      { path: 'restaurant', select: 'name phone whatsappNumber' },
      { path: 'assignedDriver', select: 'name phone' },
    ]);

    try {
      emitOrderStatusUpdate(
        order.customer._id.toString(),
        order._id.toString(),
        order.status
      );
    } catch (error) {
      console.error('❌ Erreur notification client:', error);
    }

    try {
      const io = getIO();
      io.to('delivery-drivers').emit('orderTaken', {
        orderId: order._id.toString(),
      } as never);
    } catch (error) {
      console.error('❌ Erreur notification livreurs:', error);
    }

    try {
      const restaurant = await Restaurant.findById(order.restaurant);
      if (restaurant) {
        emitOrderTaken(restaurant.owner.toString(), {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          driverName: driver.name,
        });
      }
    } catch (error) {
      console.error('❌ Erreur notification restaurant:', error);
    }

    res.status(200).json({
      success: true,
      message: 'Livreur assigné et livraison commencée',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Attribuer un livreur à une commande (Restaurant/Admin)
 */
export const assignDriverToOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { driverId } = req.body;

    if (!driverId) {
      res.status(400).json({
        success: false,
        message: 'ID du livreur requis',
      });
      return;
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    if (order.status !== ORDER_STATUS.READY) {
      res.status(400).json({
        success: false,
        message: 'Seules les commandes prêtes peuvent être assignées à un livreur',
      });
      return;
    }

    if (order.assignedDriver) {
      res.status(400).json({
        success: false,
        message: 'Cette commande est déjà assignée à un livreur',
      });
      return;
    }

    const driver = await User.findOne({
      _id: driverId,
      role: USER_ROLES.DELIVERY_DRIVER,
      isActive: true,
    });

    if (!driver) {
      res.status(404).json({
        success: false,
        message: 'Livreur introuvable ou inactif',
      });
      return;
    }

    order.assignedDriver = driver._id;
    order.status = ORDER_STATUS.DELIVERING;
    await order.save();

    await order.populate([
      { path: 'customer', select: 'name phone email' },
      { path: 'restaurant', select: 'name phone whatsappNumber' },
      { path: 'assignedDriver', select: 'name phone' },
    ]);

    try {
      emitOrderStatusUpdate(
        order.customer._id.toString(),
        order._id.toString(),
        order.status
      );
    } catch (error) {
      console.error('❌ Erreur notification client (assignation livreur):', error);
    }

    try {
      const io = getIO();
      io.to('delivery-drivers').emit('orderTaken', {
        orderId: order._id.toString(),
      } as never);
    } catch (error) {
      console.error('❌ Erreur notification livreurs (assignation):', error);
    }

    try {
      const restaurant = await Restaurant.findById(order.restaurant);
      if (restaurant) {
        emitOrderTaken(restaurant.owner.toString(), {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          driverName: driver.name,
        });
      }
    } catch (error) {
      console.error('❌ Erreur notification restaurant (assignation livreur):', error);
    }

    res.status(200).json({
      success: true,
      message: 'Livreur attribué avec succès',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Annuler une commande
 */
export const cancelOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier si la commande peut être annulée
    if (
      order.status === ORDER_STATUS.DELIVERED ||
      order.status === ORDER_STATUS.CANCELLED
    ) {
      res.status(400).json({
        success: false,
        message: 'Cette commande ne peut pas être annulée',
      });
      return;
    }

    order.status = ORDER_STATUS.CANCELLED;
    order.cancelledAt = new Date();
    order.cancelReason = reason;

    await order.save();

    // Retirer les points de fidélité si nécessaire
    if (order.pointsEarned > 0) {
      const updatedUser = await User.findByIdAndUpdate(
        order.customer,
        {
          $inc: {
            loyaltyPoints: -order.pointsEarned,
            seasonPoints: -order.pointsEarned,
          },
        },
        { new: true }
      );

      // 🔔 Émettre la notification Socket.io de retrait des points
      if (updatedUser) {
        try {
          emitLoyaltyPointsUpdate(
            order.customer.toString(),
            updatedUser.loyaltyPoints,
            updatedUser.seasonPoints,
            -order.pointsEarned
          );
          console.log(`📡 Notification retrait points envoyée au client (-${order.pointsEarned} points)`);
        } catch (error) {
          console.error('❌ Erreur lors de l\'émission de la notification de retrait de points:', error);
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Commande annulée',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Statistiques du jour
 */
export const getTodayStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: ORDER_STATUS.CANCELLED },
    });

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === ORDER_STATUS.PENDING).length;
    const deliveredOrders = orders.filter((o) => o.status === ORDER_STATUS.DELIVERED).length;

    res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Recommander (créer une nouvelle commande basée sur une ancienne)
 */
export const reorder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const previousOrder = await Order.findById(req.params.id);

    if (!previousOrder) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.ORDER_NOT_FOUND,
      });
      return;
    }

    // Vérifier que c'est bien la commande de l'utilisateur
    if (previousOrder.customer.toString() !== req.user!.id) {
      res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.FORBIDDEN,
      });
      return;
    }

    // Créer une nouvelle commande avec les mêmes items
    const { deliveryAddress, paymentMethod } = req.body;

    req.body.items = previousOrder.items.map((item) => ({
      menuItem: item.menuItem,
      quantity: item.quantity,
    }));
    req.body.restaurantId = previousOrder.restaurant;
    req.body.deliveryAddress = deliveryAddress || previousOrder.deliveryAddress;
    req.body.paymentMethod = paymentMethod || previousOrder.paymentMethod;

    // Appeler createOrder
    await createOrder(req, res, next);
  } catch (error) {
    next(error);
  }
};
