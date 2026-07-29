import { Request, Response } from 'express';
import { registerAdmin, verifyAdminCredentials, getAdminById } from '../services/authService';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';

/**
 * Registra un nuevo usuario administrador.
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'El correo y la contraseña son requeridos.',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres.',
      });
      return;
    }

    const result = await registerAdmin(email, password, name);

    res.status(201).json({
      success: true,
      message: 'Administrador registrado exitosamente.',
      data: result,
    });
  } catch (error: any) {
    console.error('Error en registro:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Error al registrar el administrador.',
    });
  }
};

/**
 * Inicia sesión y genera token JWT.
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'El correo y la contraseña son requeridos.',
      });
      return;
    }

    const result = await verifyAdminCredentials(email, password);

    if (!result) {
      res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      data: result,
    });
  } catch (error: any) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error en el servidor durante el inicio de sesión.',
    });
  }
};

/**
 * Obtiene la información del perfil del usuario autenticado.
 */
export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Usuario no autenticado.',
      });
      return;
    }

    const userProfile = await getAdminById(userId);
    if (!userProfile) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: userProfile,
    });
  } catch (error: any) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor.',
    });
  }
};
