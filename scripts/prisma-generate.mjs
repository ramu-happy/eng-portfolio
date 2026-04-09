import { spawnSync } from "node:child_process";

const databaseUrl =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.POSTGRES_URL ??
  "";
const providerFromEnv = (process.env.DATABASE_PROVIDER ?? "").toLowerCase();
const provider =
  providerFromEnv || (databaseUrl.startsWith("postgres") ? "postgresql" : "sqlite");

const schemaPath =
  provider === "postgresql" ? "prisma/schema.postgres.prisma" : "prisma/schema.prisma";

console.log(
  `[prisma] generate with ${schemaPath} (provider: ${provider}${
    providerFromEnv ? "" : ", auto-detected"
  })`,
);

const result = spawnSync("npx", ["prisma", "generate", "--schema", schemaPath], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error("[prisma] generate failed:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
