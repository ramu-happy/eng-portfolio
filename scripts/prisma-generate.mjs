import { spawnSync } from "node:child_process";

const schemaPath = "prisma/schema.prisma";

console.log(`[prisma] generate with ${schemaPath}`);

const result = spawnSync("npx", ["prisma", "generate", "--schema", schemaPath], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error("[prisma] generate failed:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
