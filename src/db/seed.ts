import { ensureDatabaseReady } from "./index";
import { seedDatabase } from "./seed-data";

function sanitizeDbUrl(raw: string): string {
  if (raw.startsWith("file:")) return raw;
  try {
    const parsed = new URL(raw);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`;
  } catch {
    return "[invalid-url]";
  }
}

async function main() {
  const safeTarget = sanitizeDbUrl(process.env.TURSO_DATABASE_URL || "file:local.db");
  console.log("Connecting to database:", safeTarget);
  await ensureDatabaseReady();
  await seedDatabase();
  console.log("Done! All ASAMA Helmet data synced to Turso.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : "unknown error");
  process.exit(1);
});
