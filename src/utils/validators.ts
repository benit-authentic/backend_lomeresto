/**
 * Validateurs pour les données de l'application
 */

/**
 * Valide un numéro de téléphone togolais
 */
export const isValidTogoPhone = (phone: string): boolean => {
  // Format: +22890123456 ou 90123456
  const phoneRegex = /^(\+228)?[0-9]{8}$/;
  return phoneRegex.test(phone);
};

/**
 * Valide un email
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^\S+@\S+\.\S+$/;
  return emailRegex.test(email);
};

/**
 * Valide un mot de passe
 * Minimum 6 caractères
 */
export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

/**
 * Valide les coordonnées GPS
 */
export const isValidCoordinates = (latitude: number, longitude: number): boolean => {
  return (
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
};

/**
 * Valide le prix
 */
export const isValidPrice = (price: number): boolean => {
  return price >= 0 && Number.isFinite(price);
};

/**
 * Valide la quantité
 */
export const isValidQuantity = (quantity: number): boolean => {
  return Number.isInteger(quantity) && quantity > 0;
};

/**
 * Normalise un numéro de téléphone togolais
 * Gère tous les formats possibles :
 * - 90123456 → +22890123456
 * - 22890123456 → +22890123456
 * - +22890123456 → +22890123456
 * - 0022890123456 → +22890123456
 * - 90 12 34 56 → +22890123456
 */
export const normalizeTogoPhone = (phone: string): string => {
  // Enlever les espaces, tirets, parenthèses
  let cleaned = phone.replace(/[\s\-()]/g, '');
  
  // Remplacer 00 par + au début
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.substring(2);
  }
  
  // Si commence par +228, c'est bon
  if (cleaned.startsWith('+228')) {
    return cleaned;
  }
  
  // Si commence par 228 (sans +), ajouter le +
  if (cleaned.startsWith('228') && cleaned.length === 11) {
    return '+' + cleaned;
  }
  
  // Si c'est juste 8 chiffres (90123456), ajouter +228
  if (cleaned.length === 8 && /^[0-9]{8}$/.test(cleaned)) {
    return '+228' + cleaned;
  }
  
  // Retourner tel quel si aucun format reconnu (sera invalidé par la validation)
  return cleaned;
};

/**
 * Formatte un prix en FCFA
 */
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(price);
};

/**
 * Valide les données d'inscription
 */
export const validateRegistrationData = (data: {
  name: string;
  email?: string;
  phone: string;
  password: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push('Le nom doit contenir au moins 2 caractères');
  }

  // Email optionnel mais validé si fourni
  if (data.email && !isValidEmail(data.email)) {
    errors.push('Email invalide');
  }

  if (!isValidTogoPhone(data.phone)) {
    errors.push('Numéro de téléphone invalide');
  }

  if (!isValidPassword(data.password)) {
    errors.push('Le mot de passe doit contenir au moins 6 caractères');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Valide les données d'une commande
 */
export const validateOrderData = (data: {
  items: any[];
  deliveryAddress: any;
  paymentMethod: string;
}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.items || data.items.length === 0) {
    errors.push('La commande doit contenir au moins un article');
  }

  if (!data.deliveryAddress || !data.deliveryAddress.landmark) {
    errors.push('L\'adresse de livraison est requise');
  }

  if (!['cash', 'mobile_money'].includes(data.paymentMethod)) {
    errors.push('Méthode de paiement invalide');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
