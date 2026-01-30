import type { Response, NextFunction } from 'express';
import Zone from '../models/Zone.js';
import type { AuthRequest } from '../types/index.js';
import { ERROR_MESSAGES } from '../utils/constants.js';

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
