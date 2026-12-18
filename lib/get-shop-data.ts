import "server-only";
import { shopProducts as defaultProducts, type ShopProduct } from "@/data/shop";
import { getShopProducts } from "@/lib/shop-db";

/**
 * Products for the public /shop page. Falls back to the bundled default list
 * when the database isn't configured/reachable or has no shop products yet,
 * so the page never breaks because of a database hiccup.
 */
export async function getShopCatalog(): Promise<ShopProduct[]> {
  if (!process.env.POSTGRES_URL) return defaultProducts;
  try {
    const rows = await getShopProducts();
    if (rows.length === 0) return defaultProducts;
    return rows.map((r) => {
      const p: ShopProduct & { sortOrder?: number } = { ...r };
      delete p.sortOrder;
      return p;
    });
  } catch (err) {
    console.error("[shop] failed to load products from database, falling back to defaults:", err);
    return defaultProducts;
  }
}
