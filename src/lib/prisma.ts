import { PrismaClient } from "@prisma/client";

function createPrismaClient(): PrismaClient {
  const runtimeUrl = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  return new PrismaClient({
    ...(runtimeUrl ? { datasources: { db: { url: runtimeUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalThis.prismaGlobal ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = prisma;
}
