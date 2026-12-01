import { PrismaClient } from "@prisma/client";

// Geliştirme sırasında Next.js dosyaları her kaydettiğinde yeniden yükler.
// Her seferinde yeni bağlantı açılmasın diye istemciyi global'de saklıyoruz.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
