import { PrismaClient } from '../generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// Lee la variable del archivo .env
const connectionString = process.env.DATABASE_URL;

// Crea el pool de conexiones de 'pg'
const pool = new Pool({ connectionString });

// Pasa el adaptador nativo a Prisma
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });