/**
 * Constantes de l'application
 */

// Rôles utilisateurs
export const USER_ROLES = {
  CLIENT: 'client',
  ADMIN: 'admin',
  RESTAURANT: 'restaurant',
  DELIVERY_DRIVER: 'delivery-driver',
} as const;

// Statuts de commande
export const ORDER_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  PREPARING: 'preparing',
  READY: 'ready',
  DELIVERING: 'delivering',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
} as const;

// Catégories de menu
export const MENU_CATEGORIES = {
  PLAT: 'plat',
  PACK: 'pack',
  BOISSON: 'boisson',
  DESSERT: 'dessert',
} as const;

// Méthodes de paiement
export const PAYMENT_METHODS = {
  CASH: 'cash',
  MOBILE_MONEY: 'mobile_money',
} as const;

// Règles de points de fidélité
export const LOYALTY_RULES = {
  POINTS_PER_1000F: 1,
  POINTS_FOR_DISCOUNT: 100, // 100 points = 1000 F
  MIN_ORDER_FOR_POINTS: 5000, // Minimum 5000 F pour utiliser les points
  MAX_DISCOUNT_PERCENT: 30, // Maximum 30% de réduction
} as const;

// Limites
export const LIMITS = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_ITEMS_PER_ORDER: 20,
  MIN_ORDER_AMOUNT: 1000, // 1000 F minimum
} as const;

// Messages d'erreur
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Non autorisé',
  FORBIDDEN: 'Accès interdit',
  NOT_FOUND: 'Ressource non trouvée',
  BAD_REQUEST: 'Requête invalide',
  SERVER_ERROR: 'Erreur serveur',
  INVALID_CREDENTIALS: 'Identifiants invalides',
  EMAIL_EXISTS: 'Cet email existe déjà',
  PHONE_EXISTS: 'Ce numéro de téléphone existe déjà',
  ACCOUNT_BANNED: 'Compte banni',
  ACCOUNT_INACTIVE: 'Compte inactif',
  INVALID_TOKEN: 'Token invalide ou expiré',
  MENU_ITEM_UNAVAILABLE: 'Article non disponible',
  INSUFFICIENT_POINTS: 'Points insuffisants',
  ORDER_NOT_FOUND: 'Commande non trouvée',
} as const;

// Messages de succès
export const SUCCESS_MESSAGES = {
  REGISTERED: 'Inscription réussie',
  LOGGED_IN: 'Connexion réussie',
  LOGGED_OUT: 'Déconnexion réussie',
  PROFILE_UPDATED: 'Profil mis à jour',
  ORDER_CREATED: 'Commande créée avec succès',
  ORDER_UPDATED: 'Commande mise à jour',
  MENU_ITEM_CREATED: 'Article créé avec succès',
  MENU_ITEM_UPDATED: 'Article mis à jour',
  MENU_ITEM_DELETED: 'Article supprimé',
} as const;
