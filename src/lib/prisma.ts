import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// Next.jsのホットリロード時にPrismaClientが複数インスタンス生成されるのを防ぐ
// 開発環境ではglobalにキャッシュし、本番環境では毎回新規作成
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  // Prisma 7ではスキーマファイルへのurl記述が廃止され、アダプターパターンに移行
  // PrismaBetterSqlite3は { url } オブジェクトを受け取り、内部でDB接続を管理する
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
