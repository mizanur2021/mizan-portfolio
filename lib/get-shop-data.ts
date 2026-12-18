import "server-only";
import { shopProducts as defaultProducts, type ShopPlan, type ShopProduct } from "@/data/shop";
import { getShopProducts } from "@/lib/shop-db";

/** Makes a database row safe to render: fills missing fields, drops broken plans. */
function normalize(raw: ShopProduct): ShopProduct | null {
  const plans: ShopPlan[] = (Array.isArray(raw.plans) ? raw.plans : [])
    .filter((p) => p && typeof p.label === "string" && p.label.trim() && Number.isFinite(Number(p.price)))
    .map((p) => ({
      ...(p.name ? { name: String(p.name) } : {}),
      label: p.label,
      price: Number(p.price),
      ...(Number(p.oldPrice) > Number(p.price) ? { oldPrice: Number(p.oldPrice) } : {}),
    }));
  if (!raw.id || !raw.name || plans.length === 0) return null;

  const cover = raw.cover ?? ({} as ShopProduct["cover"]);
  return {
    ...raw,
    category: raw.category || "Other",
    brand: raw.brand || "custom",
    cover: {
      ribbon: cover.ribbon || "SUBSCRIPTION",
      title: cover.title || raw.name,
      subtitle: cover.subtitle || "",
      ...(cover.pill ? { pill: cover.pill } : {}),
      words: Array.isArray(cover.words) ? cover.words.filter((w) => typeof w === "string") : [],
    },
    features: Array.isArray(raw.features) ? raw.features.filter((f) => typeof f === "string") : undefined,
    plans,
  };
}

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
    return rows
      .map((r) => {
        const p: ShopProduct & { sortOrder?: number } = { ...r };
        delete p.sortOrder;
        return normalize(p);
      })
      .filter((p): p is ShopProduct => p !== null);
  } catch (err) {
    console.error("[shop] failed to load products from database, falling back to defaults:", err);
    return defaultProducts;
  }
}
