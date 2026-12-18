import { AdminHeader } from "@/components/admin/admin-header";
import { ShopForm } from "../shop-form";

export const metadata = { robots: { index: false, follow: false } };

export default function NewShopProductPage() {
  return (
    <main className="min-h-screen bg-bg text-white">
      <AdminHeader title="Add product" />
      <div className="mx-auto max-w-6xl px-6 py-8">
        <ShopForm />
      </div>
    </main>
  );
}
