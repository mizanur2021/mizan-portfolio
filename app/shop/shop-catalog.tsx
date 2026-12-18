"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, PlayCircle, Info, ShieldCheck, Zap, Headphones, X, Check } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { SiClaude, SiOpenai, SiCanva, SiYoutube, SiGrammarly } from "react-icons/si";
import { cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { shopCategoryOrder, type ShopBrand, type ShopPlan, type ShopProduct } from "@/data/shop";

/* ── Brand styling: logo + colours used to paint each generated cover ── */

type BrandStyle = {
  accent: string; // main brand colour
  deep: string; // darker shade
  tint: string; // pale background tint
  tile: string; // CSS background of the 3D logo tile
  logo: React.ReactNode;
};

const BRANDS: Record<Exclude<ShopBrand, "custom">, BrandStyle> = {
  claude: {
    accent: "#D97757",
    deep: "#8A3B1E",
    tint: "#FCEDE6",
    tile: "linear-gradient(145deg,#F3B08F 0%,#D97757 50%,#A9492A 100%)",
    logo: <SiClaude size="100%" color="#fff" />,
  },
  openai: {
    accent: "#10A37F",
    deep: "#0A5C48",
    tint: "#E2F6F0",
    tile: "linear-gradient(145deg,#3BD6AB 0%,#10A37F 50%,#0A6650 100%)",
    logo: <SiOpenai size="100%" color="#fff" />,
  },
  capcut: {
    accent: "#0E7490",
    deep: "#0B1220",
    tint: "#E6F6F9",
    tile: "linear-gradient(145deg,#4B5563 0%,#111827 55%,#000 100%)",
    logo: <Image src="/shop/capcut.png" alt="CapCut" width={64} height={64} className="h-full w-full rounded-[22%]" />,
  },
  canva: {
    accent: "#7D2AE8",
    deep: "#3F1A8C",
    tint: "#F0E8FE",
    tile: "linear-gradient(145deg,#00C4CC 0%,#5A32FA 55%,#7D2AE8 100%)",
    logo: <SiCanva size="100%" color="#fff" />,
  },
  youtube: {
    accent: "#FF0000",
    deep: "#990000",
    tint: "#FFE8E8",
    tile: "linear-gradient(145deg,#FF6464 0%,#FF0000 50%,#AD0000 100%)",
    logo: <SiYoutube size="100%" color="#fff" />,
  },
  vidiq: {
    accent: "#2F80FF",
    deep: "#123C8C",
    tint: "#E6EFFF",
    tile: "linear-gradient(145deg,#FFFFFF 0%,#DCE8FF 55%,#A9C6FF 100%)",
    logo: <Image src="/shop/vidiq.png" alt="vidIQ" width={180} height={180} className="h-full w-full" />,
  },
  grammarly: {
    accent: "#15C39A",
    deep: "#0A6B54",
    tint: "#E2F8F1",
    tile: "linear-gradient(145deg,#4FE0BC 0%,#15C39A 50%,#0B7A60 100%)",
    logo: <SiGrammarly size="100%" color="#fff" />,
  },
};

/* colour helpers for custom-brand products */
function mixHex(hex: string, target: string, t: number) {
  const parse = (h: string) => {
    const v = h.replace("#", "");
    const full = v.length === 3 ? v.split("").map((c) => c + c).join("") : v;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0);
  };
  const a = parse(hex);
  const b = parse(target);
  return "#" + a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, "0")).join("");
}

function brandFor(product: ShopProduct): BrandStyle {
  const logoImg = product.logo ? (
    <Image
      src={product.logo}
      alt={product.name}
      width={160}
      height={160}
      unoptimized={product.logo.startsWith("blob:")}
      className="h-full w-full rounded-[18%] object-contain"
    />
  ) : null;

  if (product.brand !== "custom" && BRANDS[product.brand]) {
    const b = BRANDS[product.brand];
    return logoImg ? { ...b, logo: logoImg } : b;
  }

  const accent = /^#[0-9a-f]{6}$/i.test(product.accentColor ?? "") ? product.accentColor! : "#00C46A";
  return {
    accent,
    deep: mixHex(accent, "#000000", 0.45),
    tint: mixHex(accent, "#ffffff", 0.88),
    tile: `linear-gradient(145deg, ${mixHex(accent, "#ffffff", 0.35)} 0%, ${accent} 50%, ${mixHex(accent, "#000000", 0.3)} 100%)`,
    logo: logoImg ?? (
      <span className="grid h-full w-full place-items-center text-[16cqw] font-extrabold leading-none text-white">
        {product.name.trim().charAt(0).toUpperCase()}
      </span>
    ),
  };
}

const waNumber = site.whatsapp.replace(/\D/g, "");
const wa = (text: string) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
const taka = (n: number) => `${n.toLocaleString("en-US")}৳`;
/** Video id from any common YouTube link (watch, youtu.be, shorts, live, embed), else null. */
function youTubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|live|embed)\/([^/?#]+)/)?.[1] ?? null;
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** "Pro · 1 Month" or just "1 Month" */
const planText = (p: ShopPlan) => [p.name, p.label].filter(Boolean).join(" · ");

/* ── Generated square cover (sizes in cqw so it scales like an image) ── */

export function Cover({ product, planIdx }: { product: ShopProduct; planIdx: number }) {
  const b = brandFor(product);
  const plan = product.plans[planIdx];
  const { cover } = product;
  const gradText = {
    backgroundImage: `linear-gradient(180deg, ${b.accent} 20%, ${b.deep} 100%)`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
  } as const;

  return (
    <div
      className="absolute inset-0 select-none overflow-hidden font-display [container-type:inline-size]"
      style={{
        background: `radial-gradient(110% 90% at 30% 78%, #ffffff 0%, ${b.tint} 48%, ${b.accent}66 100%)`,
      }}
    >
      {/* decoration: dotted texture + diagonal brand band */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${b.accent}40 1px, transparent 1.3px)`,
          backgroundSize: "4cqw 4cqw",
          maskImage: "linear-gradient(180deg, #000 0%, transparent 55%)",
          WebkitMaskImage: "linear-gradient(180deg, #000 0%, transparent 55%)",
        }}
      />
      <div
        className="absolute -right-[24cqw] -top-[10cqw] h-[130cqw] w-[28cqw] rotate-[14deg]"
        style={{ background: `linear-gradient(180deg, ${b.accent}, ${b.deep})` }}
      />
      <div className="absolute -right-[12cqw] -top-[10cqw] h-[130cqw] w-[2.5cqw] rotate-[14deg] bg-white/70" />

      {/* Sale! */}
      {plan.oldPrice && (
        <span className="absolute left-[3.5cqw] top-[3.5cqw] z-10 rounded-full bg-[#EC1C7E] px-[3cqw] py-[1cqw] text-[3.6cqw] font-semibold leading-none text-white shadow-md">
          Sale!
        </span>
      )}

      {/* heading */}
      <div className="absolute inset-x-0 top-[4cqw] flex flex-col items-center">
        <span
          className="rounded-full px-[3cqw] py-[0.7cqw] text-[2.6cqw] font-extrabold leading-none tracking-[0.3em] text-white"
          style={{ background: b.deep }}
        >
          {cover.ribbon}
        </span>
        <span
          className="mt-[1cqw] whitespace-nowrap text-[13cqw] font-extrabold leading-[1.02] tracking-tight"
          style={{ ...gradText, filter: "drop-shadow(0 0.5cqw 0 rgba(255,255,255,0.9))" }}
        >
          {cover.title}
        </span>
        <span className="flex items-center gap-[1.5cqw] whitespace-nowrap">
          <span className="text-[7.5cqw] font-extrabold leading-none tracking-tight text-[#111]">
            {cover.subtitle}
          </span>
          {(plan.name || cover.pill) && (
            <span
              className="rounded-[1.6cqw] px-[1.8cqw] py-[0.6cqw] text-[6cqw] font-extrabold leading-none text-white"
              style={{ background: `linear-gradient(180deg, ${b.accent}, ${b.deep})` }}
            >
              {plan.name || cover.pill}
            </span>
          )}
        </span>
        {cover.words.filter(Boolean).length > 0 && (
          <span className="mt-[1.6cqw] flex items-center gap-[1.4cqw] whitespace-nowrap text-[2.5cqw] font-bold tracking-[0.18em] text-[#333]">
            <span className="h-px w-[7cqw] bg-[#333]/60" />
            {cover.words.filter(Boolean).join(" • ").toUpperCase()}
            <span className="h-px w-[7cqw] bg-[#333]/60" />
          </span>
        )}
      </div>

      {/* podium + 3D logo tile */}
      <div
        className="absolute bottom-[11cqw] left-[3cqw] h-[10cqw] w-[44cqw] rounded-[50%]"
        style={{
          background: "linear-gradient(180deg,#ffffff 0%,#e5e7eb 70%,#cbd5e1 100%)",
          boxShadow: `0 2cqw 4cqw -1cqw ${b.deep}66`,
        }}
      />
      <div
        className="absolute bottom-[16cqw] left-[7cqw] grid h-[36cqw] w-[36cqw] place-items-center rounded-[9cqw] transition-transform duration-500 group-hover:-translate-y-[1.5cqw] group-hover:rotate-[-3deg]"
        style={{
          background: b.tile,
          boxShadow: `0 3cqw 5cqw -1cqw ${b.deep}aa, inset 0 0.9cqw 0 rgba(255,255,255,.45), inset 0 -1.4cqw 0 rgba(0,0,0,.2)`,
        }}
      >
        <span className="pointer-events-none absolute inset-x-[12%] top-[6%] h-[30%] rounded-full bg-white/25 blur-[1cqw]" />
        <span className="relative h-[19cqw] w-[19cqw] drop-shadow-[0_0.8cqw_0.8cqw_rgba(0,0,0,0.25)]">
          {b.logo}
        </span>
      </div>

      {/* price block */}
      <div
        className={cn(
          "absolute right-[5cqw] flex w-[45cqw] flex-col items-center",
          plan.oldPrice ? "top-[41cqw]" : "top-[47cqw]"
        )}
      >
        <span className="text-[2.6cqw] font-bold tracking-wide text-[#333]">
          {plan.oldPrice ? "REGULAR PRICE:" : "SPECIAL PRICE:"}
        </span>
        {plan.oldPrice && (
          <span className="relative mt-[0.4cqw] text-[8.5cqw] font-extrabold leading-none text-[#111]">
            {plan.oldPrice}
            <span className="ml-[0.6cqw] text-[3.4cqw]">TK</span>
            <span className="absolute inset-x-[-1cqw] top-1/2 h-[0.7cqw] -rotate-[8deg] rounded-full bg-[#E11D48]" />
          </span>
        )}
        <span
          className="mt-[1.4cqw] flex w-full flex-col items-center rounded-[2cqw] border-[0.5cqw] bg-white/90 px-[2cqw] py-[1.2cqw] shadow-sm"
          style={{ borderColor: `${b.accent}aa` }}
        >
          <span className="text-[3.4cqw] font-bold leading-none text-[#222]">এখন মাত্র</span>
          <span className="mt-[0.6cqw] flex items-end gap-[0.6cqw]">
            <span className="text-[12.5cqw] font-extrabold leading-[0.9] tracking-tight" style={gradText}>
              {plan.price}
            </span>
            <span
              className="mb-[0.6cqw] rounded-[0.8cqw] px-[0.9cqw] py-[0.3cqw] text-[2.8cqw] font-extrabold leading-none text-white"
              style={{ background: b.accent }}
            >
              TK
            </span>
          </span>
          <span className="mt-[0.8cqw] text-[2.8cqw] font-bold leading-none text-[#444]">মেয়াদ: {plan.label}</span>
        </span>
        {plan.oldPrice && (
          <span
            className="mt-[1.4cqw] rounded-[1cqw] px-[2.5cqw] py-[0.8cqw] text-[3.1cqw] font-extrabold leading-none text-white shadow"
            style={{ background: `linear-gradient(90deg, ${b.deep}, ${b.accent})` }}
          >
            SAVE {plan.oldPrice - plan.price} TK
          </span>
        )}
      </div>

      {/* ORDER NOW */}
      <span
        className="absolute bottom-[4cqw] left-1/2 flex -translate-x-1/2 items-center gap-[1.5cqw] whitespace-nowrap rounded-full border-[0.6cqw] border-white px-[5cqw] py-[1.8cqw] text-[4cqw] font-extrabold leading-none text-white transition-transform duration-300 group-hover:scale-105"
        style={{
          background: `linear-gradient(180deg, ${b.accent}, ${b.deep})`,
          boxShadow: `0 1.5cqw 3cqw -0.5cqw ${b.deep}`,
        }}
      >
        ORDER NOW
        <span className="grid h-[4.4cqw] w-[4.4cqw] place-items-center rounded-full bg-white" style={{ color: b.deep }}>
          <ArrowRight className="h-[3cqw] w-[3cqw]" strokeWidth={3} />
        </span>
      </span>
    </div>
  );
}

/* ── Card ── */

function ProductCard({ product, index }: { product: ShopProduct; index: number }) {
  const [planIdx, setPlanIdx] = useState(0);
  const plan = product.plans[planIdx];
  const soldOut = product.stock === "out";
  const buyUrl = wa(
    `Hi Mizan! I want to buy "${product.name}" — ${planText(plan)} (${taka(plan.price)}). Is it available?`
  );
  const [showDetails, setShowDetails] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const videoId = youTubeId(product.demoUrl);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-card/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
    >
      <a
        href={soldOut ? undefined : buyUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Order ${product.name}`}
        className="relative block aspect-square overflow-hidden"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Cover product={product} planIdx={planIdx} />
        )}
        {soldOut && (
          <span className="absolute inset-0 grid place-items-center bg-black/60 font-display text-2xl font-bold tracking-widest text-white">
            SOLD OUT
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col items-center px-5 pb-6 pt-5 text-center">
        <h2 className="font-display text-lg font-bold leading-snug text-white">{product.name}</h2>

        <p className="mt-1.5 flex items-baseline gap-2">
          {plan.oldPrice && (
            <span className="text-sm text-muted line-through decoration-white/40">{taka(plan.oldPrice)}</span>
          )}
          <span className="font-display text-lg font-bold text-primary">{taka(plan.price)}</span>
          <span className="text-xs text-muted">/ {planText(plan)}</span>
        </p>

        {product.plans.length > 1 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5" role="radiogroup" aria-label="Choose plan">
            {product.plans.map((p, i) => (
              <button
                key={i}
                role="radio"
                aria-checked={i === planIdx}
                onClick={() => setPlanIdx(i)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  i === planIdx
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : "border border-line text-muted hover:text-white"
                )}
              >
                {planText(p)} · {taka(p.price)}
              </button>
            ))}
          </div>
        )}

        {product.stock === "low" && !soldOut && (
          <p className="mt-2 text-xs font-medium text-yellow-400">Only a few left</p>
        )}

        <div className="mt-auto flex w-full gap-2.5 pt-5">
          {soldOut ? (
            <span className="flex flex-1 cursor-not-allowed items-center justify-center rounded-full border border-line py-2.5 text-sm font-semibold text-muted/60">
              Sold out
            </span>
          ) : (
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:opacity-90 active:scale-95"
            >
              <FaWhatsapp size={14} /> Buy Now
            </a>
          )}
          {product.demoUrl && videoId ? (
            <button type="button" onClick={() => setShowVideo(true)} className={secondaryBtn}>
              <PlayCircle size={14} /> Watch Demo
            </button>
          ) : product.demoUrl ? (
            <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              <PlayCircle size={14} /> Watch Demo
            </a>
          ) : (
            <button type="button" onClick={() => setShowDetails(true)} className={secondaryBtn}>
              <Info size={14} /> Details
            </button>
          )}
        </div>
        {product.demoUrl && (
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="mt-3 text-xs text-muted underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            View details
          </button>
        )}
      </div>

      {/* portal: the card's hover transform would otherwise trap the fixed overlay */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showDetails && (
              <DetailsModal
                product={product}
                planIdx={planIdx}
                setPlanIdx={setPlanIdx}
                onClose={() => setShowDetails(false)}
                onWatchDemo={
                  videoId
                    ? () => {
                        setShowDetails(false);
                        setShowVideo(true);
                      }
                    : undefined
                }
              />
            )}
            {showVideo && videoId && (
              <VideoModal videoId={videoId} title={product.name} onClose={() => setShowVideo(false)} />
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}

const secondaryBtn =
  "flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 py-2.5 text-sm font-semibold text-sky-300 transition-colors hover:bg-sky-500/20";

/* ── Demo video popup (YouTube embed, fullscreen allowed) ── */

function VideoModal({ videoId, title, onClose }: { videoId: string; title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} demo video`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="truncate font-display text-sm font-bold text-white sm:text-base">{title} — Demo</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            <X size={16} />
          </button>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-black shadow-2xl">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={`${title} demo video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Details popup ── */

function DetailsModal({
  product,
  planIdx,
  setPlanIdx,
  onClose,
  onWatchDemo,
}: {
  product: ShopProduct;
  planIdx: number;
  setPlanIdx: (i: number) => void;
  onClose: () => void;
  onWatchDemo?: () => void;
}) {
  const plan = product.plans[planIdx];
  const soldOut = product.stock === "out";
  const buyUrl = wa(
    `Hi Mizan! I want to buy "${product.name}" — ${planText(plan)} (${taka(plan.price)}). Is it available?`
  );
  const askUrl = wa(`Hi Mizan! Can you share more details about "${product.name}"?`);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-[#0b0b0b] sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 transition-colors hover:bg-black/80"
        >
          <X size={16} />
        </button>

        <div className="relative aspect-square sm:self-start">
          {product.image ? (
            <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />
          ) : (
            <Cover product={product} planIdx={planIdx} />
          )}
        </div>

        <div className="flex flex-col p-6 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">{product.category}</p>
          <h3 className="mt-1 font-display text-xl font-bold">{product.name}</h3>
          <p className="mt-2 flex items-baseline gap-2">
            {plan.oldPrice && (
              <span className="text-sm text-muted line-through decoration-white/40">{taka(plan.oldPrice)}</span>
            )}
            <span className="font-display text-2xl font-bold text-primary">{taka(plan.price)}</span>
            <span className="text-xs text-muted">/ {planText(plan)}</span>
          </p>

          {product.plans.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.plans.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setPlanIdx(i)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    i === planIdx
                      ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                      : "border border-line text-muted hover:text-white"
                  )}
                >
                  {planText(p)} · {taka(p.price)}
                </button>
              ))}
            </div>
          )}

          {product.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">{product.description}</p>
          )}

          {product.features && product.features.length > 0 && (
            <ul className="mt-4 space-y-2.5">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span className="text-muted">{f}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-auto flex flex-col gap-2.5 pt-6">
            {soldOut ? (
              <span className="flex items-center justify-center rounded-full border border-line py-3 text-sm font-semibold text-muted/60">
                Sold out
              </span>
            ) : (
              <a
                href={buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
              >
                <FaWhatsapp size={15} /> Buy Now — {planText(plan)}
              </a>
            )}
            <div className="flex gap-2.5">
              {product.demoUrl && onWatchDemo && (
                <button type="button" onClick={onWatchDemo} className={secondaryBtn}>
                  <PlayCircle size={14} /> Watch Demo
                </button>
              )}
              {product.demoUrl && !onWatchDemo && (
                <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
                  <PlayCircle size={14} /> Watch Demo
                </a>
              )}
              <a href={askUrl} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
                <FaWhatsapp size={14} /> Ask a question
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ShopCatalog({ products }: { products: ShopProduct[] }) {
  const [active, setActive] = useState<string>("All");
  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort((a, b) => {
    const ia = shopCategoryOrder.indexOf(a);
    const ib = shopCategoryOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const filters = ["All", ...categories];
  // sold-out products always go last; everything else keeps the admin's display order
  const visible = (active === "All" ? products : products.filter((p) => p.category === active))
    .map((p, i) => ({ p, i }))
    .sort((a, b) => Number(a.p.stock === "out") - Number(b.p.stock === "out") || a.i - b.i)
    .map(({ p }) => p);

  return (
    <>
      {/* trust strip */}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {[
          { Icon: Zap, text: "Fast delivery after payment" },
          { Icon: ShieldCheck, text: "Full validity guaranteed" },
          { Icon: Headphones, text: "Setup support on WhatsApp" },
        ].map(({ Icon, text }) => (
          <div
            key={text}
            className="flex items-center gap-1.5 rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-xs text-muted"
          >
            <Icon size={13} className="shrink-0 text-primary" />
            {text}
          </div>
        ))}
      </div>

      {/* category filter */}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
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

      <motion.div layout className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
