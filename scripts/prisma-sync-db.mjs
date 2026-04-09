import { spawnSync } from "node:child_process";

// Vercel ビルド時に SSG が DB を読むため、PostgreSQL 側にテーブルが無いと失敗する。
// ローカルの npm install では走らせない（postinstall からは呼ばない）。

if (process.env.SKIP_PRISMA_DB_SYNC === "1") {
  console.log("[prisma] skip db sync (SKIP_PRISMA_DB_SYNC=1)");
  process.exit(0);
}

const databaseUrl =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.POSTGRES_URL ??
  "";
const schemaSyncUrl =
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DATABASE_URL ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL ??
  "";
const providerFromEnv = (process.env.DATABASE_PROVIDER ?? "").toLowerCase();
const provider =
  providerFromEnv || (databaseUrl.startsWith("postgres") ? "postgresql" : "sqlite");

if (provider !== "postgresql") {
  console.log("[prisma] skip db sync (not postgresql)");
  process.exit(0);
}

if (!schemaSyncUrl) {
  console.error(
    "[prisma] DB URL is required for PostgreSQL db sync (set POSTGRES_URL_NON_POOLING or POSTGRES_PRISMA_URL in Vercel)",
  );
  process.exit(1);
}

console.log(
  `[prisma] db push → Supabase / Postgres (schema.postgres.prisma, url: ${
    process.env.POSTGRES_URL_NON_POOLING ? "POSTGRES_URL_NON_POOLING" : "fallback"
  })`,
);

const result = spawnSync(
  "npx",
  ["prisma", "db", "push", "--schema", "prisma/schema.postgres.prisma"],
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
