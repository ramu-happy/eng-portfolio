import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool, type PoolConfig } from "pg";

// Next.jsのホットリロード時にPrismaClientが複数インスタンス生成されるのを防ぐ
// 開発環境ではglobalにキャッシュし、本番環境では毎回新規作成
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPostgresPoolConfig(connectionString: string): PoolConfig {
  const poolConfig: PoolConfig = {
    connectionString,
  };

  if (
    connectionString.includes(".supabase.co") ||
    connectionString.includes(".supabase.com") ||
    connectionString.includes("sslmode=require")
  ) {
    // Prisma 7 の pg アダプターでは URL だけだと SSL 設定が十分に伝播しないことがある。
    // Vercel + Supabase の自動連携 URL をそのまま使えるよう、TLS を明示的に有効化する。
    poolConfig.ssl = {
      rejectUnauthorized: false,
    };
  }

  return poolConfig;
}

function createPrismaClient(): PrismaClient {
  const databaseUrl =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL ??
    "file:./prisma/dev.db";
  const providerFromEnv = (process.env.DATABASE_PROVIDER ?? "").toLowerCase();
  const provider =
    providerFromEnv || (databaseUrl.startsWith("postgres") ? "postgresql" : "sqlite");

  let adapter: PrismaBetterSqlite3 | PrismaPg;
  if (provider === "postgresql") {
    adapter = new PrismaPg(new Pool(createPostgresPoolConfig(databaseUrl)));
  } else {
    // Prisma 7ではスキーマファイルへのurl記述が廃止され、アダプターパターンに移行
    // SQLite運用時はローカルファイルを使い、開発体験をシンプルに保つ
    adapter = new PrismaBetterSqlite3({
      url: databaseUrl,
    });
  }

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
