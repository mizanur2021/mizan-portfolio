import { notFound } from "next/navigation";
import { getShopProduct } from "@/lib/shop-db";
import { AdminHeader } from "@/components/admin/admin-header";
import { ShopForm } from "../../shop-form";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function EditShopProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getShopProduct(id);
  if (!product) notFound();

  return (
    <main className="min-h-screen bg-bg text-white">
      <AdminHeader title={`Edit — ${product.name}`} />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <ShopForm product={product} />
      </div>
    </main>
  );
}
