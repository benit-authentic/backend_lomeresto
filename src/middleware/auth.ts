import jwt from 'jsonwebtoken';
import type { Response, NextFunction } from 'express';
import type { AuthRequest, JWTPayload } from '../types/index.js';
import User from '../models/User.js';

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Récupérer le token depuis le header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Vérifier si le token existe
    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Non autorisé. Veuillez vous connecter.',
      });
      return;
    }

    // Vérifier le token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET n\'est pas défini');
    }

    const decoded = jwt.verify(token, jwtSecret) as JWTPayload;

    // Vérifier si l'utilisateur existe toujours
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'L\'utilisateur n\'existe plus.',
      });
      return;
    }

    // Vérifier si l'utilisateur est actif
    if (!user.isActive) {
      res.status(401).json({
        success: false,
        message: 'Compte désactivé.',
      });
      return;
    }

    // Vérifier si l'utilisateur est banni
    if (user.isBanned) {
      res.status(403).json({
        success: false,
        message: 'Compte banni. Contactez le support.',
      });
      return;
    }

    // Attacher l'utilisateur à la requête
    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token invalide ou expiré.',
    });
  }
};
