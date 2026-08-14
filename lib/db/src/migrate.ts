/**
 * Applies the SQL migrations in lib/db/migrations in filename order, recording
 * applied files in a `schema_migrations` tracking table so each migration runs
 * exactly once per database. Migrations are also written to be idempotent, so
 * re-running is always safe.
 *
 * Runs automatically on API-server startup, or manually via:
 *   pnpm --filter @workspace/db run migrate
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

// The api-server bundles this module, so import.meta.url may point at the
// bundle instead of lib/db — check known locations for the migrations dir.
async function findMigrationsDir(): Promise<string> {
  const { access } = await import("node:fs/promises");
  const candidates = [
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../migrations"),
    path.resolve(process.cwd(), "lib/db/migrations"),
    path.resolve(process.cwd(), "../../lib/db/migrations"),
  ];
  for (const dir of candidates) {
    try {
      await access(dir);
      return dir;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Migrations directory not found. Tried: ${candidates.join(", ")}`);
}

export async function runMigrations(log: (msg: string) => void = console.log): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL must be set");
  // Dedicated short-lived pool: avoids import cycles with the app pool and
  // works in any context (server startup, CLI, scripts).
  const pool = new Pool({ connectionString: url, max: 1 });
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    const migrationsDir = await findMigrationsDir();
    const files = (await readdir(migrationsDir)).filter(f => f.endsWith(".sql")).sort();
    const { rows } = await pool.query<{ filename: string }>("SELECT filename FROM schema_migrations");
    const applied = new Set(rows.map(r => r.filename));
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = await readFile(path.join(migrationsDir, file), "utf8");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [file]);
        await client.query("COMMIT");
        log(`Applied migration ${file}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    }
  } finally {
    await pool.end();
  }
}
