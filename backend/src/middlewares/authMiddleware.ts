import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AdminPayload } from '../services/authService';

export interface AuthenticatedRequest extends Request {
  user?: AdminPayload;
}

export const authenticateToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({
      success: false,
      message: 'Error de servidor: Configuración de seguridad ausente (JWT_SECRET).',
    });
    return;
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Formato: "Bearer TOKEN"

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Acceso no autorizado: No se proporcionó token de autenticación.',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as AdminPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({
      success: false,
      message: 'Token inválido o expirado.',
    });
    return;
  }
};
