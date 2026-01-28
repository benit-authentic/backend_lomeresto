/**
 * Service de notification pour les commandes et événements
 */

/**
 * Génère un message WhatsApp pour une commande
 */
export const generateWhatsAppMessage = (order: any): string => {
  const items = order.items
    .map((item: any) => `- ${item.name} x${item.quantity}`)
    .join('\n');

  return `Bonjour ${order.customer.name},

Votre commande *${order.orderNumber}* a été ${getStatusMessage(order.status)}.

📋 *Détails:*
${items}

💰 *Total:* ${order.totalAmount} F CFA

📍 *Livraison:*
${order.deliveryAddress.zone}
${order.deliveryAddress.landmark}

Merci pour votre commande !
_Lomé Food Express_`;
};

/**
 * Convertit le statut en message
 */
const getStatusMessage = (status: string): string => {
  const messages: { [key: string]: string } = {
    pending: 'reçue et en attente de traitement',
    accepted: 'acceptée',
    preparing: 'en cours de préparation',
    delivering: 'en cours de livraison',
    delivered: 'livrée avec succès',
    cancelled: 'annulée',
  };
  return messages[status] || status;
};

/**
 * Génère une URL WhatsApp avec message pré-rempli
 */
export const generateWhatsAppURL = (phoneNumber: string, message: string): string => {
  // Nettoyer le numéro de téléphone
  const cleanPhone = phoneNumber.replace(/[^0-9+]/g, '');
  
  // Encoder le message
  const encodedMessage = encodeURIComponent(message);
  
  // Retourner l'URL WhatsApp
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

/**
 * Notifie un changement de statut de commande
 */
export const notifyOrderStatusChange = (order: any): {
  message: string;
  whatsappURL: string;
} => {
  const message = generateWhatsAppMessage(order);
  const whatsappURL = generateWhatsAppURL(order.customer.phone, message);

  return {
    message,
    whatsappURL,
  };
};
