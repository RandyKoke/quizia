// ============================================================================
// lib/db.ts
// ============================================================================
// Client Prisma singleton pour se connecter à la base de données PostgreSQL.
// Ce fichier est utilisé dans TOUTES les routes API et les server actions.



import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;