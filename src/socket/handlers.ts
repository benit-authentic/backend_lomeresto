import type { Socket } from 'socket.io';
import Order from '../models/Order.js';
import { emitNewOrder, emitOrderStatusUpdate } from '../config/socket.js';

/**
 * Gestionnaires d'événements Socket.io
 */
export const handleSocketEvents = (socket: Socket): void => {
  // Rejoindre une salle restaurant
  socket.on('joinRestaurant', async (restaurantId: string) => {
    socket.join(`restaurant-${restaurantId}`);
    
    // Envoyer les commandes en attente
    const pendingOrders = await Order.find({
      restaurant: restaurantId,
      status: 'pending',
    })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 })
      .limit(10);

    socket.emit('pendingOrders', pendingOrders);
  });

  // Rejoindre une salle client
  socket.on('joinCustomer', (customerId: string) => {
    socket.join(`customer-${customerId}`);
  });

  // Quitter une salle
  socket.on('leaveRoom', (room: string) => {
    socket.leave(room);
  });

  // Notification de lecture de commande
  socket.on('orderRead', async (orderId: string) => {
    console.log(`Commande ${orderId} lue par le restaurant`);
  });

  // Déconnexion
  socket.on('disconnect', () => {
    console.log(`Client déconnecté: ${socket.id}`);
  });
};
