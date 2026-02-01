import type { Response, NextFunction } from 'express';
import User from '../models/User.js';
import type { AuthRequest } from '../types/index.js';
import { isValidCoordinates } from '../utils/validators.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants.js';

/**
 * Récupérer le profil utilisateur
 */
export const getUserProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          loyaltyPoints: user.loyaltyPoints,        // Points totaux à vie
          seasonPoints: user.seasonPoints,          // Points de saison
          addresses: user.addresses,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Ajouter une adresse
 */
export const addAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { label, gpsCoordinates, landmark, zone } = req.body;

    // Validation
    if (!gpsCoordinates || !landmark || !zone) {
      res.status(400).json({
        success: false,
        message: 'Coordonnées GPS, point de repère et zone sont requis',
      });
      return;
    }

    if (!isValidCoordinates(gpsCoordinates.latitude, gpsCoordinates.longitude)) {
      res.status(400).json({
        success: false,
        message: 'Coordonnées GPS invalides',
      });
      return;
    }

    const user = await User.findById(req.user!.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    user.addresses.push({
      label,
      gpsCoordinates,
      landmark,
      zone,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Adresse ajoutée',
      data: { addresses: user.addresses },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour une adresse
 */
export const updateAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { label, gpsCoordinates, landmark, zone } = req.body;

    const user = await User.findById(req.user!.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    const addressIndex = user.addresses.findIndex(addr => addr._id?.toString() === id);

    if (addressIndex === -1) {
      res.status(404).json({
        success: false,
        message: 'Adresse non trouvée',
      });
      return;
    }

    const address = user.addresses[addressIndex];

    if (label) address.label = label;
    if (gpsCoordinates) {
      if (!isValidCoordinates(gpsCoordinates.latitude, gpsCoordinates.longitude)) {
        res.status(400).json({
          success: false,
          message: 'Coordonnées GPS invalides',
        });
        return;
      }
      address.gpsCoordinates = gpsCoordinates;
    }
    if (landmark) address.landmark = landmark;
    if (zone) address.zone = zone;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Adresse mise à jour',
      data: { addresses: user.addresses },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer une adresse
 */
export const deleteAddress = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user!.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    // Filtrer pour supprimer l'adresse
    user.addresses = user.addresses.filter(addr => addr._id?.toString() !== id);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Adresse supprimée',
      data: { addresses: user.addresses },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer les points de fidélité
 */
export const getLoyaltyPoints = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id).select('loyaltyPoints');

    if (!user) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        loyaltyPoints: user.loyaltyPoints,
      },
    });
  } catch (error) {
    next(error);
  }
};
