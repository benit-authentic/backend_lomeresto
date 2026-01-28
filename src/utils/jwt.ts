import jwt from 'jsonwebtoken';
import type { JWTPayload } from '../types/index.js';

/**
 * Génère un token JWT
 */
export const generateToken = (payload: JWTPayload): string => {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpire = process.env.JWT_EXPIRE || '7d';

  if (!jwtSecret) {
    throw new Error('JWT_SECRET n\'est pas défini');
  }

  return jwt.sign(payload, jwtSecret, {
    expiresIn: jwtExpire,
  } as jwt.SignOptions);
};

/**
 * Vérifie un token JWT
 */
export const verifyToken = (token: string): JWTPayload => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error('JWT_SECRET n\'est pas défini');
  }

  return jwt.verify(token, jwtSecret) as JWTPayload;
};

/**
 * Décode un token JWT sans le vérifier
 */
export const decodeToken = (token: string): JWTPayload | null => {
  return jwt.decode(token) as JWTPayload | null;
};
