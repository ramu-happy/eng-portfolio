import { spawnSync } from "node:child_process";

// Vercel ビルド時に SSG が DB を読むため、PostgreSQL 側にテーブルが無いと失敗する。
// ローカル開発では migrate/deploy を明示的に実行し、ビルド時の自動同期は Vercel に限定する。
//
// Supabase 新プロジェクトは直接接続（port 5432）が IPv6 のみのため Vercel から到達不可。
// POSTGRES_URL_NON_POOLING には Session pooler（pooler ホスト port 5432）を設定すること。
// Session pooler は advisory lock をサポートするため Prisma の db push が正常に動作する。
// Transaction pooler（port 6543）は advisory lock 非対応でハングするため使用しない。

if (process.env.SKIP_PRISMA_DB_SYNC === "1") {
  console.log("[prisma] skip db sync (SKIP_PRISMA_DB_SYNC=1)");
  process.exit(0);
}

const schemaSyncUrl =
  process.env.DIRECT_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DATABASE_URL ??
  "";

if (!process.env.VERCEL) {
  console.log("[prisma] skip db sync (non-Vercel environment)");
  process.exit(0);
}

if (!schemaSyncUrl) {
  console.error(
    "[prisma] DB URL is required for PostgreSQL db sync (set POSTGRES_URL_NON_POOLING to Supabase Session pooler URL in Vercel)",
  );
  process.exit(1);
}

console.log("[prisma] db push → Postgres (schema.prisma, url: POSTGRES_URL_NON_POOLING via Session pooler)");

const result = spawnSync(
  "npx",
  ["prisma", "db", "push", "--schema", "prisma/schema.prisma"],
  {
    env: {
      ...process.env,
      DATABASE_URL: schemaSyncUrl,
    },
    stdio: "inherit",
    shell: process.platform === "win32",
  },
);

if (result.error) {
  console.error("[prisma] db push failed:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
