// Applies supabase/migrations/*.sql (and seed.sql once) to the Supabase
// database before `next build`. Runs on Vercel production builds, where the
// Supabase integration provides POSTGRES_URL_NON_POOLING. Each file runs once,
// inside a transaction, and is recorded in shomii_private.schema_migrations.
//
// Skipped (build continues) when no database URL is set, e.g. local builds.
// Set RUN_MIGRATIONS=1 to run outside Vercel production.
// Fails the build on any SQL error, so the site never deploys against a
// half-migrated database. A failed Vercel build keeps the previous deploy live.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

const ROOT = join(import.meta.dirname, "..", "supabase");

const shouldRun = process.env.VERCEL_ENV === "production" || process.env.RUN_MIGRATIONS === "1";
const candidates = [process.env.POSTGRES_URL_NON_POOLING, process.env.POSTGRES_URL].filter(
  (u) => u && u.startsWith("postgres"),
);

if (!shouldRun) {
  console.log("[migrate] Not a production build; skipping database migrations.");
  process.exit(0);
}
if (candidates.length === 0) {
  console.log("[migrate] No POSTGRES_URL set; skipping database migrations.");
  process.exit(0);
}

/**
 * Supabase serves its own certificate chain. Newer `pg` versions treat
 * sslmode=require as full verification, which rejects it, so the sslmode
 * parameter is removed and TLS is kept on without CA pinning. The connection
 * is still encrypted.
 */
function clientFor(url) {
  const u = new URL(url);
  u.searchParams.delete("sslmode");
  u.searchParams.delete("supa");
  return new pg.Client({
    connectionString: u.toString(),
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
}

async function connect() {
  let lastError;
  for (const url of candidates) {
    const client = clientFor(url);
    try {
      await client.connect();
      console.log(`[migrate] Connected to ${new URL(url).hostname}`);
      return client;
    } catch (error) {
      lastError = error;
      console.warn(`[migrate] Could not connect to ${new URL(url).hostname}: ${error.message}`);
      await client.end().catch(() => {});
    }
  }
  throw lastError;
}

// No session-level advisory lock: through Supabase's transaction pooler it could
// be left held on a pooled connection. Each file instead runs in its own
// transaction together with its schema_migrations row, so a concurrent build
// that races on the same file fails and rolls back rather than applying twice.
const client = await connect();
try {
  await client.query(`
    create schema if not exists shomii_private;
    revoke all on schema shomii_private from public;
    create table if not exists shomii_private.schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  const { rows } = await client.query("select name from shomii_private.schema_migrations");
  const applied = new Set(rows.map((r) => r.name));

  const files = readdirSync(join(ROOT, "migrations"))
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => ({ name: f, path: join(ROOT, "migrations", f) }));
  files.push({ name: "seed.sql", path: join(ROOT, "seed.sql") });

  let count = 0;
  for (const file of files) {
    if (applied.has(file.name)) continue;
    console.log(`[migrate] Applying ${file.name}`);
    await client.query("begin");
    try {
      await client.query(readFileSync(file.path, "utf8"));
      await client.query("insert into shomii_private.schema_migrations (name) values ($1)", [file.name]);
      await client.query("commit");
      count++;
    } catch (error) {
      await client.query("rollback");
      throw new Error(`${file.name} failed: ${error.message}`);
    }
  }
  console.log(count ? `[migrate] Applied ${count} file(s).` : "[migrate] Database is up to date.");

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail) {
    await client.query("insert into public.admin_emails (email) values ($1) on conflict do nothing", [adminEmail]);
    const promoted = await client.query(
      `insert into public.profiles (id, role)
       select u.id, 'admin' from auth.users u
       where lower(u.email) = $1 and u.email_confirmed_at is not null
       on conflict (id) do update set role = 'admin'
       returning id`,
      [adminEmail],
    );
    console.log(
      promoted.rowCount
        ? "[migrate] Admin account is ready."
        : "[migrate] Admin email allow-listed. It becomes admin as soon as that account is created and confirmed.",
    );
  }
} finally {
  await client.end();
}
