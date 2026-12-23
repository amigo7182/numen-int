import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// A Postgres DATE is a calendar day. By default pg turns it into a JS Date at local midnight,
// and toISOString() then gives the previous day on any server east of UTC (Almaty, say).
// Keep DATE values as the 'YYYY-MM-DD' strings Postgres sends. This also matters for editing:
// the admin saves the date it loaded, so a shifted date would move back a day on every save.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

// In prod, managed Postgres providers (Neon, Supabase, Render, etc.) give
// you a single DATABASE_URL. In dev we fall back to PGHOST/PGUSER/...
export const pool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new pg.Pool({
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT) || 5432,
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
    });

export async function query(text, params) {
  return pool.query(text, params);
}
