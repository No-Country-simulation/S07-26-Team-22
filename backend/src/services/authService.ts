import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10; // Número de rondas de encriptación recomendadas

/**
 * Registra o crea un nuevo usuario administrador encriptando su clave con bcrypt.
 */
export async function registerAdmin(email: string, plainPassword: String, name?: string) {
  // 1. Convertimos la clave en texto plano a un hash seguro
  const passwordHash = await bcrypt.hash(plainPassword as string, SALT_ROUNDS);

  // 2. Guardamos el registro en la base de datos con Prisma
  const newAdmin = await prisma.adminUser.create({
    data: {
      email,
      passwordHash,
      name,
      role: 'ADMIN',
    },
  });

  return newAdmin;
}

/**
 * Verifica si las credenciales de inicio de sesión son correctas.
 */
export async function verifyAdminCredentials(email: string, plainPassword: String) {
  // 1. Buscamos al usuario por correo
  const admin = await prisma.adminUser.findUnique({
    where: { email },
  });

  if (!admin) {
    return null; // Usuario no encontrado
  }

  // 2. Comparamos la contraseña en texto plano ingresada contra el hash guardado
  const isPasswordValid = await bcrypt.compare(plainPassword as string, admin.passwordHash);

  if (!isPasswordValid) {
    return null; // Contraseña incorrecta
  }

  return admin; // Autenticación exitosa
}