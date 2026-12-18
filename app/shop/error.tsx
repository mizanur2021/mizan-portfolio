"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCw } from "lucide-react";

/**
 * Shop error boundary. The most common cause is a tab that was opened before
 * a new deploy (its JS chunks no longer exist), which a single reload fixes —
 * so reload automatically once, then fall back to a manual retry.
 */
export default function ShopError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    const key = "shop-auto-reloaded";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
    }
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-bold">Something went wrong loading the shop</h1>
      <p className="mt-2 text-sm text-muted">Please try again — it usually works on the next try.</p>
      {/* technical details, for debugging */}
      <pre className="mt-4 max-w-2xl whitespace-pre-wrap break-all rounded-lg border border-line bg-white/[0.03] p-3 text-left text-[11px] text-muted/80">
        {[
          `${error.name}: ${error.message}`,
          error.digest ? `digest: ${error.digest}` : "",
          ...(error.stack ?? "").split("\n").slice(1, 5),
        ]
          .filter(Boolean)
          .join("\n")}
      </pre>
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => {
            sessionStorage.removeItem("shop-auto-reloaded");
            reset();
            window.location.reload();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <RotateCw size={15} /> Try again
        </button>
        <Link href="/" className="rounded-full border border-line px-5 py-2.5 text-sm text-muted hover:text-white">
          Back to home
        </Link>
      </div>
    </main>
  );
}
