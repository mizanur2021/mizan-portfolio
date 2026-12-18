"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  Sparkles,
  Film,
  Palette,
  Youtube,
  Search,
  PenLine,
  Check,
  ShieldCheck,
  Zap,
  Headphones,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import {
  shopCategories,
  shopProducts,
  type ShopCategory,
  type ShopProduct,
} from "@/data/shop";

const ICONS: Record<ShopProduct["icon"], React.ReactNode> = {
  bot: <Bot size={22} />,
  sparkles: <Sparkles size={22} />,
  film: <Film size={22} />,
  palette: <Palette size={22} />,
  youtube: <Youtube size={22} />,
  search: <Search size={22} />,
  pen: <PenLine size={22} />,
};

const waNumber = site.whatsapp.replace(/\D/g, "");

function orderUrl(product: ShopProduct, planIdx: number) {
  const plan = product.plans[planIdx];
  const text = `Hi Mizan! I want to buy "${product.name}" — ${plan.label} (${plan.price}). Is it available?`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

function ProductCard({ product, index }: { product: ShopProduct; index: number }) {
  const [planIdx, setPlanIdx] = useState(0);
  const plan = product.plans[planIdx];
  const soldOut = product.stock === "out";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-card/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/15 via-transparent to-transparent opacity-60" />

      {product.badge && (
        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
          <Sparkles size={9} />
          {product.badge}
        </div>
      )}

      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-white/[0.03] text-primary transition-transform duration-300 group-hover:scale-110 group-hover:border-primary/40">
          {ICONS[product.icon]}
        </div>

        <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-muted">
          {product.category}
        </p>
        <h2 className="mt-1 font-display text-lg font-bold leading-snug">{product.name}</h2>
        <p className="mt-2 text-sm text-muted">{product.tagline}</p>

        {/* plan selector */}
        {product.plans.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Choose plan">
            {product.plans.map((p, i) => (
              <button
                key={p.label}
                role="radio"
                aria-checked={i === planIdx}
                onClick={() => setPlanIdx(i)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  i === planIdx
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : "border border-line text-muted hover:text-white"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {/* price */}
        <div className="mt-4 rounded-xl bg-white/[0.04] px-4 py-3">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white">{plan.price}</span>
            {plan.oldPrice && (
              <span className="text-sm text-muted line-through decoration-white/30">
                {plan.oldPrice}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-muted">{plan.label}</p>
        </div>

        <div className="my-5 h-px bg-line" />

        <ul className="flex flex-1 flex-col gap-3">
          {product.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm">
              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                <Check size={10} strokeWidth={3} />
              </span>
              <span className="text-muted">{f}</span>
            </li>
          ))}
        </ul>

        {product.stock === "low" && !soldOut && (
          <p className="mt-5 text-xs font-medium text-yellow-400">Only a few left</p>
        )}

        {soldOut ? (
          <span className="mt-7 flex w-full cursor-not-allowed items-center justify-center rounded-full border border-line py-3 text-sm font-semibold text-muted/60">
            Sold out
          </span>
        ) : (
          <a
            href={orderUrl(product, planIdx)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-all duration-200 hover:opacity-90 active:scale-95"
          >
            <FaWhatsapp size={15} />
            Buy on WhatsApp
          </a>
        )}
      </div>
    </motion.div>
  );
}

export function ShopCatalog() {
  const [active, setActive] = useState<ShopCategory | "All">("All");
  const filters: (ShopCategory | "All")[] = [
    "All",
    ...shopCategories.filter((c) => shopProducts.some((p) => p.category === c)),
  ];
  const visible =
    active === "All" ? shopProducts : shopProducts.filter((p) => p.category === active);

  return (
    <>
      {/* trust strip */}
      <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { Icon: Zap, text: "Fast delivery after payment" },
          { Icon: ShieldCheck, text: "Full validity guaranteed" },
          { Icon: Headphones, text: "Setup support on WhatsApp" },
        ].map(({ Icon, text }) => (
          <div
            key={text}
            className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-sm text-muted"
          >
            <Icon size={15} className="shrink-0 text-primary" />
            {text}
          </div>
        ))}
      </div>

      {/* category filter */}
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {filters.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={cn(
              "rounded-full px-4 py-2 text-sm transition-colors",
              active === c
                ? "bg-primary text-primary-foreground"
                : "border border-line text-muted hover:border-primary/50 hover:text-white"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <motion.div layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
