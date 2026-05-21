import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

// Prisma 7: URL is configured via prisma.config.ts (datasource.url = env('DATABASE_URL'))
// PrismaClientOptions no longer accepts `datasources` — use new PrismaClient() directly
export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
