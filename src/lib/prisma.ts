import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolConfig } from "pg";

// Next.jsのホットリロード時にPrismaClientが複数インスタンス生成されるのを防ぐ
// 開発環境ではglobalにキャッシュし、本番環境では毎回新規作成
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPostgresPoolConfig(connectionString: string): PoolConfig {
  const needsSsl =
    connectionString.includes(".supabase.co") ||
    connectionString.includes(".supabase.com") ||
    connectionString.includes("sslmode=");

  if (!needsSsl) {
    return { connectionString };
  }

  // sslmode=require を URL に残したまま ssl config も渡すと pg が競合して
  // rejectUnauthorized: true（証明書検証あり）で動いてしまう。
  // URL から sslmode を除去し ssl オプションで一元管理することで競合を防ぐ。
  // new URL() はパスワードに特殊文字が含まれると失敗するため regex で除去する。
  const cleanUrl = connectionString
    .replace(/\?sslmode=[^&]*&/, "?") // sslmode が先頭パラメータで後続あり
    .replace(/&sslmode=[^&]*/, "")    // sslmode が後続パラメータ
    .replace(/\?sslmode=[^&]*/, "");  // sslmode のみのパラメータ

  return {
    connectionString: cleanUrl,
    ssl: { rejectUnauthorized: false },
  };
}

function createPrismaClient(): PrismaClient {
  const databaseUrl =
    process.env.DATABASE_URL ??
    process.env.DIRECT_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL ??
    "";

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }

  return new PrismaClient({
    adapter: new PrismaPg(new Pool(createPostgresPoolConfig(databaseUrl))),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
