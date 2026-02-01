/**
 * Calcule les points de fidélité gagnés sur une commande
 * Règle: 1 point pour chaque tranche de 5000 FCFA dépensés
 * Exemple: 10 000 FCFA = 2 points, 15 000 FCFA = 3 points
 */
export const calculateLoyaltyPoints = (totalAmount: number): number => {
  return Math.floor(totalAmount / 5000);
};

/**
 * Vérifie si un utilisateur peut utiliser des points
 */
export const canUsePoints = (userPoints: number, pointsToUse: number): boolean => {
  return userPoints >= pointsToUse && pointsToUse > 0;
};

/**
 * Convertit les points en réduction monétaire
 * Règle: 100 points = 1000 F de réduction
 */
export const convertPointsToDiscount = (points: number): number => {
  return Math.floor(points / 100) * 1000;
};

/**
 * Calcule le nombre de points nécessaires pour une réduction donnée
 */
export const calculatePointsNeeded = (discountAmount: number): number => {
  return Math.ceil(discountAmount / 10);
};

/**
 * Vérifie si le montant de la commande permet d'utiliser des points
 * Minimum: 5000 F pour utiliser des points
 */
export const canApplyPointsDiscount = (orderAmount: number): boolean => {
  return orderAmount >= 5000;
};

/**
 * Calcule la réduction maximale applicable en fonction du montant de la commande
 * Maximum: 30% du montant de la commande
 */
export const getMaxDiscountFromPoints = (orderAmount: number, userPoints: number): number => {
  const maxDiscount = Math.floor(orderAmount * 0.3); // 30% max
  const availableDiscount = convertPointsToDiscount(userPoints);
  return Math.min(maxDiscount, availableDiscount);
};
