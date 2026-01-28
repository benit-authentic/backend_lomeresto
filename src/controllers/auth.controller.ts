import type { Request, Response, NextFunction } from 'express';
import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { validateRegistrationData, normalizeTogoPhone } from '../utils/validators.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants.js';

/**
 * Inscription d'un nouvel utilisateur
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, phone, password, role } = req.body;

    // Validation des données
    const validation = validateRegistrationData({ name, email, phone, password });
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: validation.errors.join(', '),
      });
      return;
    }

    // Normaliser le numéro de téléphone
    const normalizedPhone = normalizeTogoPhone(phone);

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { phone: normalizedPhone }],
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        res.status(400).json({
          success: false,
          message: ERROR_MESSAGES.EMAIL_EXISTS,
        });
        return;
      }
      if (existingUser.phone === normalizedPhone) {
        res.status(400).json({
          success: false,
          message: ERROR_MESSAGES.PHONE_EXISTS,
        });
        return;
      }
    }

    // Créer l'utilisateur
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: normalizedPhone,
      password,
      role: role || 'client',
    });

    // Générer le token
    const token = generateToken({
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // Réponse
    res.status(201).json({
      success: true,
      message: SUCCESS_MESSAGES.REGISTERED,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          loyaltyPoints: user.loyaltyPoints,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Connexion d'un utilisateur
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      res.status(400).json({
        success: false,
        message: 'Email/Téléphone et mot de passe requis',
      });
      return;
    }

    // Normaliser l'identifiant si c'est un téléphone
    const normalizedIdentifier = identifier.includes('@')
      ? identifier.toLowerCase()
      : normalizeTogoPhone(identifier);

    // Trouver l'utilisateur
    const user = await User.findOne({
      $or: [{ email: normalizedIdentifier }, { phone: normalizedIdentifier }],
    }).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
      return;
    }

    // Vérifier le mot de passe
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      res.status(401).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
      return;
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.ACCOUNT_INACTIVE,
      });
      return;
    }

    // Vérifier si le compte est banni
    if (user.isBanned) {
      res.status(403).json({
        success: false,
        message: ERROR_MESSAGES.ACCOUNT_BANNED,
      });
      return;
    }

    // Générer le token
    const token = generateToken({
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // Réponse
    res.status(200).json({
      success: true,
      message: SUCCESS_MESSAGES.LOGGED_IN,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          loyaltyPoints: user.loyaltyPoints,
          addresses: user.addresses,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer le profil de l'utilisateur connecté
 */
export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user.id;

    const user = await User.findById(userId);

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
          loyaltyPoints: user.loyaltyPoints,
          addresses: user.addresses,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
