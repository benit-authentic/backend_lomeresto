import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/index.js';

export const restrictTo = (...roles: Array<'client' | 'admin' | 'restaurant' | 'delivery-driver'>) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Non autorisé.',
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Vous n\'avez pas la permission d\'effectuer cette action.',
      });
      return;
    }

    next();
  };
};

// Middleware spécifique pour vérifier le rôle admin
export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Non autorisé.',
    });
    return;
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Accès réservé aux administrateurs.',
    });
    return;
  }

  next();
};

// Middleware pour vérifier le rôle restaurant
export const restaurantOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Non autorisé.',
    });
    return;
  }

  if (req.user.role !== 'restaurant' && req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Accès réservé aux restaurateurs.',
    });
    return;
  }

  next();
};
