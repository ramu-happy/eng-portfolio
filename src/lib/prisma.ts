import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";

// Next.jsのホットリロード時にPrismaClientが複数インスタンス生成されるのを防ぐ
// 開発環境ではglobalにキャッシュし、本番環境では毎回新規作成
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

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
    adapter = new PrismaPg({
      connectionString: databaseUrl,
    });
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
