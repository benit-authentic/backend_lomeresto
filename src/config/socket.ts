import type { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import type { ServerToClientEvents, ClientToServerEvents } from '../types/index.js';

let io: Server<ClientToServerEvents, ServerToClientEvents>;

/**
 * Configure Socket.io
 */
export const configureSocket = (server: HTTPServer): void => {
  io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log(`✅ Client connecté: ${socket.id}`);

    // Rejoindre une salle restaurant owner (pour les gérants de restaurant)
    socket.on('joinRestaurant', (ownerId: string) => {
      socket.join(`restaurant-owner-${ownerId}`);
      console.log(`🏪 Client ${socket.id} (owner) a rejoint la salle restaurant-owner-${ownerId}`);
    });

    // Rejoindre une salle client (pour recevoir les mises à jour de commande)
    socket.on('joinCustomer', (customerId: string) => {
      socket.join(`customer-${customerId}`);
      console.log(`👤 Client ${socket.id} a rejoint la salle client ${customerId}`);
    });

    // Rejoindre la salle des livreurs (pour recevoir les nouvelles commandes prêtes)
    socket.on('joinDeliveryDriver', (driverId: string) => {
      socket.join('delivery-drivers'); // Salle globale pour tous les livreurs
      socket.join(`driver-${driverId}`); // Salle individuelle du livreur
      console.log(`🚚 Livreur ${socket.id} a rejoint les salles de livraison`);
    });

    // S'abonner aux mises à jour du menu (salle globale pour tous les clients)
    socket.on('joinMenuUpdates', () => {
      socket.join('menu-updates');
      console.log(`📋 Client ${socket.id} s'abonne aux updates du menu`);
    });

    // Se désabonner des mises à jour du menu
    socket.on('leaveMenuUpdates', () => {
      socket.leave('menu-updates');
      console.log(`📋 Client ${socket.id} se désabonne des updates du menu`);
    });

    // Déconnexion
    socket.on('disconnect', () => {
      console.log(`❌ Client déconnecté: ${socket.id}`);
    });
  });

  console.log('✅ Socket.io configuré');
};

/**
 * Obtenir l'instance Socket.io
 */
export const getIO = (): Server<ClientToServerEvents, ServerToClientEvents> => {
  if (!io) {
    throw new Error('Socket.io n\'est pas initialisé');
  }
  return io;
};

/**
 * Émettre une nouvelle commande au propriétaire du restaurant
 */
export const emitNewOrder = (restaurantOwnerId: string, order: any): void => {
  const io = getIO();
  io.to(`restaurant-owner-${restaurantOwnerId}`).emit('newOrder', order);
};

/**
 * Émettre une mise à jour de statut de commande au client
 */
export const emitOrderStatusUpdate = (
  customerId: string,
  orderId: string,
  status: any
): void => {
  const io = getIO();
  io.to(`customer-${customerId}`).emit('orderStatusUpdate', {
    orderId,
    status,
  });
};

/**
 * Émettre une mise à jour d'item de menu
 * - Au propriétaire du restaurant (notification admin)
 * - À tous les clients abonnés aux updates menu (salle globale)
 */
export const emitMenuItemUpdate = (restaurantOwnerId: string, menuItem: any): void => {
  const io = getIO();
  // Notifier le propriétaire du restaurant
  io.to(`restaurant-owner-${restaurantOwnerId}`).emit('menuItemUpdate', menuItem);
  // Notifier tous les clients abonnés (broadcast global)
  io.to('menu-updates').emit('menuItemUpdate', menuItem);
};

/**
 * Émettre une mise à jour des points de fidélité au client
 */
export const emitLoyaltyPointsUpdate = (
  customerId: string,
  loyaltyPoints: number,
  seasonPoints: number,
  pointsChange: number
): void => {
  const io = getIO();
  io.to(`customer-${customerId}`).emit('loyaltyPointsUpdate', {
    loyaltyPoints,
    seasonPoints,
    pointsChange,
  });
};

/**
 * Émettre une nouvelle commande prête à TOUS les livreurs
 */
export const emitNewOrderReady = (order: any): void => {
  const io = getIO();
  io.to('delivery-drivers').emit('newOrderReady', order);
};

/**
 * Émettre une notification qu'une commande a été prise par un livreur (vers le restaurant owner)
 */
export const emitOrderTaken = (restaurantOwnerId: string, order: any): void => {
  const io = getIO();
  io.to(`restaurant-owner-${restaurantOwnerId}`).emit('orderTaken', order);
};

/**
 * Émettre la position GPS du livreur au client
 */
export const emitDriverLocationUpdate = (
  customerId: string,
  location: { latitude: number; longitude: number; lastUpdated: Date }
): void => {
  const io = getIO();
  io.to(`customer-${customerId}`).emit('driverLocationUpdate', location);
};
