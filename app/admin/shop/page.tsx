import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, ExternalLink, PlayCircle } from "lucide-react";
import { getShopProducts } from "@/lib/shop-db";
import { shopProducts as defaultProducts } from "@/data/shop";
import { AdminHeader } from "@/components/admin/admin-header";
import { ShopDeleteButton } from "./delete-button";
import { seedShopDefaults } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

const taka = (n: number) => `${n.toLocaleString("en-US")}৳`;

export default async function AdminShopPage() {
  const products = await getShopProducts();

  return (
    <main className="min-h-screen bg-bg text-white">
      <AdminHeader title="Tools & Subscription" />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {products.length} product{products.length === 1 ? "" : "s"} ·{" "}
            <Link href="/shop" target="_blank" className="inline-flex items-center gap-1 text-primary hover:underline">
              View shop page <ExternalLink size={12} />
            </Link>
          </p>
          <Link
            href="/admin/shop/new"
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus size={16} /> Add product
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-muted">
            <p>No products in the database yet.</p>
            <p className="mt-1">
              The shop page is currently showing the {defaultProducts.length} default products. Import them
              to edit their prices, details and covers here, or click &quot;Add product&quot; to start fresh.
            </p>
            <form action={seedShopDefaults} className="mt-4">
              <button
                type="submit"
                className="rounded-full border border-line px-4 py-2 text-sm text-white transition-colors hover:border-primary/40 hover:text-primary"
              >
                Import the {defaultProducts.length} default products
              </button>
            </form>
          </div>
        ) : (
          <div className="divide-y divide-line rounded-xl border border-line">
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-4 p-4">
                <div className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/5 text-[10px] font-bold uppercase text-muted">
                  {p.image ? (
                    <Image src={p.image} alt={p.name} fill sizes="56px" className="object-cover" />
                  ) : p.logo ? (
                    <Image src={p.logo} alt={p.name} fill sizes="56px" className="object-contain p-2" />
                  ) : (
                    p.brand
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {p.name}
                    {p.stock === "out" && <span className="ml-2 text-xs text-red-400">Sold out</span>}
                    {p.stock === "low" && <span className="ml-2 text-xs text-yellow-400">Few left</span>}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {p.category} · #{p.sortOrder} ·{" "}
                    {p.plans.map((pl) => `${pl.label} ${taka(pl.price)}`).join(" / ")}
                  </p>
                </div>
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open demo video"
                    className="hidden h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-white sm:grid"
                  >
                    <PlayCircle size={15} />
                  </a>
                )}
                <Link
                  href={`/admin/shop/${p.id}/edit`}
                  aria-label={`Edit ${p.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Pencil size={15} />
                </Link>
                <ShopDeleteButton id={p.id} name={p.name} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
