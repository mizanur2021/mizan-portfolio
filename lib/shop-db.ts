import "server-only";
import { Pool } from "pg";
import type { ShopProduct } from "@/data/shop";

/**
 * Shop products are stored as one JSONB document per row so new product
 * fields can be added later without a schema migration.
 */

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

// Same shared pool as lib/db.ts (both cache it on `global`).
function getPool(): Pool {
  if (!global.__pgPool) {
    const connectionString = process.env.POSTGRES_URL;
    if (!connectionString) throw new Error("POSTGRES_URL environment variable is not set");
    global.__pgPool = new Pool({ connectionString });
  }
  return global.__pgPool;
}

export type ShopProductRecord = ShopProduct & { sortOrder: number };

type Row = { id: string; data: ShopProduct; sort_order: number };

const toRecord = (row: Row): ShopProductRecord => ({ ...row.data, id: row.id, sortOrder: row.sort_order });

/** Idempotent — creates the table on first use. */
export async function ensureShopSchema() {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS shop_products (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

export async function getShopProducts(): Promise<ShopProductRecord[]> {
  await ensureShopSchema();
  const { rows } = await getPool().query<Row>(
    `SELECT id, data, sort_order FROM shop_products ORDER BY sort_order ASC, created_at ASC`
  );
  return rows.map(toRecord);
}

export async function getShopProduct(id: string): Promise<ShopProductRecord | null> {
  await ensureShopSchema();
  const { rows } = await getPool().query<Row>(
    `SELECT id, data, sort_order FROM shop_products WHERE id = $1`,
    [id]
  );
  return rows[0] ? toRecord(rows[0]) : null;
}

export async function createShopProduct(p: ShopProduct, sortOrder: number) {
  await ensureShopSchema();
  await getPool().query(
    `INSERT INTO shop_products (id, data, sort_order) VALUES ($1, $2::jsonb, $3)`,
    [p.id, JSON.stringify(p), sortOrder]
  );
}

export async function updateShopProduct(id: string, p: ShopProduct, sortOrder: number) {
  await ensureShopSchema();
  await getPool().query(
    `UPDATE shop_products SET data = $2::jsonb, sort_order = $3, updated_at = now() WHERE id = $1`,
    [id, JSON.stringify({ ...p, id }), sortOrder]
  );
}

export async function deleteShopProduct(id: string) {
  await ensureShopSchema();
  await getPool().query(`DELETE FROM shop_products WHERE id = $1`, [id]);
}
