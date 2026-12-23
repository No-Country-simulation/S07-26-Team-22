import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;

export interface AdminPayload {
  id: string;
  email: string;
  role: string;
}

/**
 * Genera un token JWT firmado para un usuario administrador.
 */
export function generateToken(payload: AdminPayload): string {
  if (!JWT_SECRET || !JWT_EXPIRES_IN) {
    throw new Error('JWT_SECRET o JWT_EXPIRES_IN no están definidos en las variables de entorno');
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Registra un nuevo usuario administrador.
 */
export async function registerAdmin(email: string, plainPassword: string, name?: string) {
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email } });
  if (existingAdmin) {
    throw new Error('El correo electrónico ya se encuentra registrado.');
  }

  const passwordHash = await bcrypt.hash(plainPassword, SALT_ROUNDS);

  const newAdmin = await prisma.adminUser.create({
    data: {
      email,
      passwordHash,
      name,
      role: 'ADMIN',
    },
  });

  const { passwordHash: _, ...adminWithoutPassword } = newAdmin;
  const token = generateToken({
    id: adminWithoutPassword.id,
    email: adminWithoutPassword.email,
    role: adminWithoutPassword.role,
  });

  return { user: adminWithoutPassword, token };
}

/**
 * Verifica las credenciales de un administrador y genera el token de sesión.
 */
export async function verifyAdminCredentials(email: string, plainPassword: string) {
  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (!admin) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(plainPassword, admin.passwordHash);
  if (!isPasswordValid) {
    return null;
  }

  const { passwordHash: _, ...adminWithoutPassword } = admin;
  const token = generateToken({
    id: adminWithoutPassword.id,
    email: adminWithoutPassword.email,
    role: adminWithoutPassword.role,
  });

  return { user: adminWithoutPassword, token };
}

/**
 * Obtiene el perfil de un administrador por su ID.
 */
export async function getAdminById(id: string) {
  const admin = await prisma.adminUser.findUnique({
    where: { id },
  });

  if (!admin) return null;

  const { passwordHash: _, ...adminWithoutPassword } = admin;
  return adminWithoutPassword;
}