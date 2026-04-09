import { spawnSync } from "node:child_process";

// Vercel ビルド時に SSG が DB を読むため、PostgreSQL 側にテーブルが無いと失敗する。
// ローカル開発では migrate/deploy を明示的に実行し、ビルド時の自動同期は Vercel に限定する。

if (process.env.SKIP_PRISMA_DB_SYNC === "1") {
  console.log("[prisma] skip db sync (SKIP_PRISMA_DB_SYNC=1)");
  process.exit(0);
}

const schemaSyncUrl =
  process.env.DIRECT_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DATABASE_URL ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL ??
  "";

if (!process.env.VERCEL) {
  console.log("[prisma] skip db sync (non-Vercel environment)");
  process.exit(0);
}

if (!schemaSyncUrl) {
  console.error(
    "[prisma] DB URL is required for PostgreSQL db sync (set DIRECT_URL or POSTGRES_URL_NON_POOLING in Vercel)",
  );
  process.exit(1);
}

console.log(
  `[prisma] db push → Postgres (schema.prisma, url: ${
    process.env.DIRECT_URL
      ? "DIRECT_URL"
      : process.env.POSTGRES_URL_NON_POOLING
        ? "POSTGRES_URL_NON_POOLING"
        : "fallback"
  })`,
);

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
