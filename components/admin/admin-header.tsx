import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";

export function AdminHeader({ title }: { title: string }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted">Admin</p>
        <h1 className="font-display text-lg font-bold">{title}</h1>
      </div>
      <nav className="order-last flex w-full items-center justify-center gap-1 rounded-full border border-line p-1 text-sm sm:order-none sm:w-auto">
        <Link href="/admin" className="rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-white/5 hover:text-white">
          Work Projects
        </Link>
        <Link href="/admin/shop" className="rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-white/5 hover:text-white">
          Tools &amp; Subscription
        </Link>
      </nav>
      <div className="flex items-center gap-3">
        <Link href="/" className="text-sm text-muted transition-colors hover:text-white">
          View site
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-primary/40 hover:text-primary"
          >
            <LogOut size={14} /> Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
