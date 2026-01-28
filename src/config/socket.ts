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

    // Rejoindre une salle restaurant (pour les admins)
    socket.on('joinRestaurant', (restaurantId: string) => {
      socket.join(`restaurant-${restaurantId}`);
      console.log(`🏪 Client ${socket.id} a rejoint le restaurant ${restaurantId}`);
    });

    // Rejoindre une salle client (pour recevoir les mises à jour de commande)
    socket.on('joinCustomer', (customerId: string) => {
      socket.join(`customer-${customerId}`);
      console.log(`👤 Client ${socket.id} a rejoint la salle client ${customerId}`);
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
 * Émettre une nouvelle commande au restaurant
 */
export const emitNewOrder = (restaurantId: string, order: any): void => {
  const io = getIO();
  io.to(`restaurant-${restaurantId}`).emit('newOrder', order);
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
 * Émettre une mise à jour d'item de menu (disponibilité, etc.)
 */
export const emitMenuItemUpdate = (restaurantId: string, menuItem: any): void => {
  const io = getIO();
  io.to(`restaurant-${restaurantId}`).emit('menuItemUpdate', menuItem);
};
