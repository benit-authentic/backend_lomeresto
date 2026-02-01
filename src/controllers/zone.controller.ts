import type { Response, NextFunction } from 'express';
import Zone from '../models/Zone.js';
import Restaurant from '../models/Restaurant.js';
import type { AuthRequest } from '../types/index.js';
import { ERROR_MESSAGES } from '../utils/constants.js';
import {
  calculateDistance,
  calculateDeliveryFee as calculateFeeByDistance,
  generateGoogleMapsUrl,
  estimateDeliveryTime,
} from '../utils/distance.js';

/**
 * Récupérer toutes les zones actives
 */
export const getZones = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const zones = await Zone.find({ isActive: true }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: zones.length,
      data: { zones },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Créer une nouvelle zone
 */
export const createZone = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, deliveryFee, coordinates } = req.body;

    const zone = await Zone.create({
      name,
      deliveryFee,
      coordinates,
    });

    res.status(201).json({
      success: true,
      message: 'Zone créée avec succès',
      data: { zone },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour une zone
 */
export const updateZone = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const zone = await Zone.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!zone) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Zone mise à jour',
      data: { zone },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer une zone
 */
export const deleteZone = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const zone = await Zone.findById(req.params.id);

    if (!zone) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    // Désactiver plutôt que supprimer
    zone.isActive = false;
    await zone.save();

    res.status(200).json({
      success: true,
      message: 'Zone désactivée',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Calculer les frais de livraison pour une zone
 */
export const calculateDeliveryFee = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Accepter "zone" ou "zoneName" pour plus de flexibilité
    const { zoneName, zone } = req.body;
    const zoneNameToSearch = zoneName || zone;

    if (!zoneNameToSearch) {
      res.status(400).json({
        success: false,
        message: 'Le nom de la zone est requis',
      });
      return;
    }

    const foundZone = await Zone.findOne({
      name: zoneNameToSearch,
      isActive: true,
    });

    if (!foundZone) {
      res.status(404).json({
        success: false,
        message: 'Zone non trouvée ou inactive',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        zone: foundZone.name,
        deliveryFee: foundZone.deliveryFee,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Calculer les frais de livraison en fonction de la distance GPS
 * Utilise la formule de Haversine pour calculer la distance entre le restaurant et le client
 */
export const calculateDeliveryFeeByDistance = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { latitude, longitude, restaurantId } = req.body;

    // Validation des coordonnées
    if (
      latitude === undefined ||
      longitude === undefined ||
      typeof latitude !== 'number' ||
      typeof longitude !== 'number'
    ) {
      res.status(400).json({
        success: false,
        message: 'Coordonnées GPS invalides (latitude et longitude requises)',
      });
      return;
    }

    // Validation des limites GPS
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      res.status(400).json({
        success: false,
        message: 'Coordonnées GPS hors limites',
      });
      return;
    }

    // Récupérer le restaurant (par défaut le premier actif si non spécifié)
    let restaurant;
    if (restaurantId) {
      restaurant = await Restaurant.findById(restaurantId);
      if (!restaurant) {
        res.status(404).json({
          success: false,
          message: 'Restaurant non trouvé',
        });
        return;
      }
    } else {
      // Utiliser le premier restaurant actif (CHEF T)
      restaurant = await Restaurant.findOne({ isActive: true });
      if (!restaurant) {
        res.status(404).json({
          success: false,
          message: 'Aucun restaurant disponible',
        });
        return;
      }
    }

    // Vérifier que le restaurant a des coordonnées
    if (!restaurant.location?.latitude || !restaurant.location?.longitude) {
      res.status(500).json({
        success: false,
        message: 'Les coordonnées du restaurant ne sont pas configurées',
      });
      return;
    }

    // Calculer la distance avec Haversine
    const distance = calculateDistance(
      restaurant.location.latitude,
      restaurant.location.longitude,
      latitude,
      longitude
    );

    // Calculer les frais de livraison en fonction de la distance
    const deliveryFee = calculateFeeByDistance(distance);

    // Générer le lien Google Maps
    const googleMapsUrl = generateGoogleMapsUrl(latitude, longitude);

    // Estimer le temps de livraison
    const estimatedTime = estimateDeliveryTime(distance);

    res.status(200).json({
      success: true,
      data: {
        distance,
        deliveryFee,
        googleMapsUrl,
        estimatedDeliveryTime: estimatedTime,
        restaurant: {
          name: restaurant.name,
          location: restaurant.location,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
