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
    const existingQuery: any[] = [{ phone: normalizedPhone }];
    
    // Ajouter l'email à la recherche seulement s'il est fourni
    if (email) {
      existingQuery.push({ email: email.toLowerCase() });
    }
    
    const existingUser = await User.findOne({
      $or: existingQuery,
    });

    if (existingUser) {
      if (email && existingUser.email === email.toLowerCase()) {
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
    const userData: any = {
      name: name.trim(),
      phone: normalizedPhone,
      password,
      role: role || 'client',
    };
    
    // Ajouter l'email seulement s'il est fourni
    if (email) {
      userData.email = email.toLowerCase().trim();
    }
    
    const user = await User.create(userData);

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
    const { identifier, email, phone, password } = req.body;
    
    // Accepter identifier, email ou phone (priorité au téléphone)
    const loginIdentifier = identifier || phone || email;

    if (!loginIdentifier || !password) {
      res.status(400).json({
        success: false,
        message: 'Téléphone/Email et mot de passe requis',
      });
      return;
    }

    // Normaliser l'identifiant si c'est un téléphone
    const normalizedIdentifier = loginIdentifier.includes('@')
      ? loginIdentifier.toLowerCase()
      : normalizeTogoPhone(loginIdentifier);

    // Trouver l'utilisateur (priorité au téléphone)
    const user = await User.findOne({
      $or: [{ phone: normalizedIdentifier }, { email: normalizedIdentifier }],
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
