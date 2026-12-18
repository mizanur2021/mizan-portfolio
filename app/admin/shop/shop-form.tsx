"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, X } from "lucide-react";
import { SHOP_BRANDS, shopCategoryOrder, type ShopBrand, type ShopProduct } from "@/data/shop";
import type { ShopProductRecord } from "@/lib/shop-db";
import { Cover } from "@/app/shop/shop-catalog";
import { Button } from "@/components/ui/button";
import { saveShopProduct, type SaveShopState } from "./actions";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-line bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary/50";
const smallInput =
  "w-full rounded-lg border border-line bg-white/[0.03] px-3 py-2 text-sm outline-none transition-colors focus:border-primary/50";
const fileInputClass =
  "mt-2 block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary";
const labelClass = "block text-xs font-medium text-muted";

type PlanRow = { name: string; label: string; price: string; old: string };

const DURATIONS = ["7 Days", "15 Days", "1 Month", "2 Months", "3 Months", "6 Months", "1 Year", "Lifetime"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? "Saving…" : "Save product"}
    </Button>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-xl border border-line p-5">
      <legend className="px-2 font-display text-sm font-bold">{title}</legend>
      {hint && <p className="-mt-2 text-xs text-muted">{hint}</p>}
      {children}
    </fieldset>
  );
}

export function ShopForm({ product }: { product?: ShopProductRecord }) {
  const isEdit = Boolean(product);
  const [state, formAction] = useActionState<SaveShopState, FormData>(saveShopProduct, undefined);

  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "AI Tools");
  const [brand, setBrand] = useState<ShopBrand>(product?.brand ?? "custom");
  const [accentColor, setAccentColor] = useState(product?.accentColor ?? "#00C46A");
  const [ribbon, setRibbon] = useState(product?.cover.ribbon ?? "SUBSCRIPTION");
  const [title, setTitle] = useState(product?.cover.title ?? "");
  const [subtitle, setSubtitle] = useState(product?.cover.subtitle ?? "");
  const [pill, setPill] = useState(product?.cover.pill ?? "Pro");
  const [words, setWords] = useState(product?.cover.words.join(", ") ?? "");
  const [plans, setPlans] = useState<PlanRow[]>(
    product?.plans.map((p) => ({ name: p.name ?? "", label: p.label, price: String(p.price), old: p.oldPrice ? String(p.oldPrice) : "" })) ?? [
      { name: "", label: "1 Month", price: "", old: "" },
    ]
  );
  const [stock, setStock] = useState(product?.stock ?? "in");

  // image previews (new uploads) + "remove" toggles for existing ones
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [previewPlan, setPreviewPlan] = useState(0);

  // file inputs are cleared after a failed submit — drop their previews too
  useEffect(() => {
    if (state?.error) {
      setImagePreview(null);
      setLogoPreview(null);
    }
  }, [state]);

  const toNum = (v: string) => {
    const n = Number(v.replace(/[,\s]/g, ""));
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  };

  const previewPlans = plans
    .filter((p) => p.label.trim())
    .map((p) => {
      const price = toNum(p.price);
      const old = toNum(p.old);
      return { ...(p.name.trim() ? { name: p.name.trim() } : {}), label: p.label, price, ...(old > price ? { oldPrice: old } : {}) };
    });
  const planIdx = Math.min(previewPlan, Math.max(previewPlans.length - 1, 0));

  const currentImage = imagePreview ?? (removeImage ? undefined : product?.image);
  const currentLogo = logoPreview ?? (removeLogo ? undefined : product?.logo);

  const preview: ShopProduct = {
    id: "preview",
    name: name || "Product",
    category,
    brand,
    accentColor,
    logo: currentLogo,
    cover: {
      ribbon: ribbon.toUpperCase() || "SUBSCRIPTION",
      title: title || name || "Title",
      subtitle,
      pill: pill || undefined,
      words: words.split(",").map((w) => w.trim()).filter(Boolean).slice(0, 3),
    },
    plans: previewPlans.length ? previewPlans : [{ label: "1 Month", price: 0 }],
  };

  const updatePlan = (i: number, key: keyof PlanRow, value: string) =>
    setPlans((rows) => rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <input type="hidden" name="mode" value={isEdit ? "edit" : "create"} />
      {isEdit && <input type="hidden" name="id" value={product!.id} />}

      <div className="space-y-6">
        <Section title="Basic info">
          <div>
            <label className={labelClass} htmlFor="name">Product name</label>
            <input
              id="name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Claude Pro Subscription"
              className={inputClass}
            />
            {isEdit && <p className="mt-1 text-[11px] text-muted">ID: {product!.id} (doesn&apos;t change)</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="category">Category (filter button)</label>
              <input
                id="category"
                name="category"
                list="shop-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              />
              <datalist id="shop-categories">
                {shopCategoryOrder.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelClass} htmlFor="stock">Stock</label>
              <select
                id="stock"
                name="stock"
                value={stock}
                onChange={(e) => setStock(e.target.value as typeof stock)}
                className={inputClass}
              >
                <option value="in">In stock</option>
                <option value="low">Only a few left</option>
                <option value="out">Sold out</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="sortOrder">Display order (smaller number shows first)</label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              defaultValue={product?.sortOrder}
              placeholder="Leave empty to add at the end"
              className={inputClass}
            />
          </div>
        </Section>

        <Section
          title="Meyad (duration) & price (Taka)"
          hint="Package is optional (e.g. Pro / Max — it replaces the cover badge). Pick the duration or type your own, e.g. 28 Days. Add a regular price to show the Sale! badge, crossed-out price and SAVE amount."
        >
          <datalist id="shop-durations">
            {DURATIONS.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          <div className="space-y-2">
            <div className="grid grid-cols-[0.8fr_1fr_0.8fr_0.9fr_36px] gap-2 text-[11px] text-muted">
              <span>Package (optional)</span>
              <span>Meyad (duration)</span>
              <span>Price (now)</span>
              <span>Regular price (optional)</span>
            </div>
            {plans.map((p, i) => (
              <div key={i} className="grid grid-cols-[0.8fr_1fr_0.8fr_0.9fr_36px] gap-2">
                <input
                  name="plan_name"
                  value={p.name}
                  onChange={(e) => updatePlan(i, "name", e.target.value)}
                  placeholder="Pro / Max"
                  className={smallInput}
                />
                <input
                  name="plan_label"
                  list="shop-durations"
                  value={p.label}
                  onChange={(e) => updatePlan(i, "label", e.target.value)}
                  placeholder="1 Month"
                  className={smallInput}
                />
                <input
                  name="plan_price"
                  inputMode="numeric"
                  value={p.price}
                  onChange={(e) => updatePlan(i, "price", e.target.value)}
                  placeholder="2500"
                  className={smallInput}
                />
                <input
                  name="plan_old"
                  inputMode="numeric"
                  value={p.old}
                  onChange={(e) => updatePlan(i, "old", e.target.value)}
                  placeholder="2900"
                  className={smallInput}
                />
                <button
                  type="button"
                  onClick={() => setPlans((rows) => rows.filter((_, idx) => idx !== i))}
                  disabled={plans.length === 1}
                  aria-label="Remove plan"
                  className="grid h-9 w-9 place-items-center self-center rounded-full text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          {plans.length < 6 && (
            <button
              type="button"
              onClick={() => setPlans((rows) => [...rows, { name: "", label: "1 Month", price: "", old: "" }])}
              className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-primary/40 hover:text-primary"
            >
              <Plus size={13} /> Add another package / duration
            </button>
          )}
        </Section>

        <Section title="Details popup" hint="Shown when a visitor clicks Details / View details.">
          <div>
            <label className={labelClass} htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              defaultValue={product?.description}
              placeholder="What the buyer gets, how delivery works, validity…"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="features">Features (one per line)</label>
            <textarea
              id="features"
              name="features"
              rows={4}
              defaultValue={product?.features?.join("\n")}
              placeholder={"Higher usage limits\nWorks on your own email\nSetup support on WhatsApp"}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="demoUrl">Demo video link (YouTube) — shows a &quot;Watch Demo&quot; button</label>
            <input
              id="demoUrl"
              name="demoUrl"
              type="url"
              defaultValue={product?.demoUrl}
              placeholder="https://www.youtube.com/watch?v=…"
              className={inputClass}
            />
          </div>
        </Section>

        <Section title="Cover design" hint="The cover is generated from these settings. Upload your own cover image below to use that instead.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="brand">Brand logo &amp; colours</label>
              <select
                id="brand"
                name="brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value as ShopBrand)}
                className={inputClass}
              >
                {SHOP_BRANDS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="accentColor">
                Colour {brand !== "custom" && <span className="text-muted/60">(used with Custom brand)</span>}
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-transparent"
                  aria-label="Pick colour"
                />
                <input
                  id="accentColor"
                  name="accentColor"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className={smallInput}
                />
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="logo">
              Own logo (PNG with transparent background works best) {brand !== "custom" && "— replaces the brand logo"}
            </label>
            {currentLogo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentLogo} alt="" className="mt-2 h-16 w-16 rounded-lg bg-white/5 object-contain p-1" />
            )}
            <input
              id="logo"
              type="file"
              name="logo"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setLogoPreview(f ? URL.createObjectURL(f) : null);
              }}
              className={fileInputClass}
            />
            {product?.logo && (
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  name="remove_logo"
                  checked={removeLogo}
                  onChange={(e) => setRemoveLogo(e.target.checked)}
                />
                Remove current logo
              </label>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="cover_ribbon">Top label</label>
              <input id="cover_ribbon" name="cover_ribbon" value={ribbon} onChange={(e) => setRibbon(e.target.value)} placeholder="SUBSCRIPTION / EXTENSION" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="cover_title">Big title</label>
              <input id="cover_title" name="cover_title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Claude" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="cover_subtitle">Second line</label>
              <input id="cover_subtitle" name="cover_subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="AI Premium" className={inputClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="cover_pill">Badge</label>
              <input id="cover_pill" name="cover_pill" value={pill} onChange={(e) => setPill(e.target.value)} placeholder="Pro" className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass} htmlFor="cover_words">3 keywords (comma-separated)</label>
            <input id="cover_words" name="cover_words" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Write, Code, Research" className={inputClass} />
          </div>

          <div>
            <label className={labelClass} htmlFor="image">Own cover image (square, e.g. 1080×1080) — optional</label>
            <input
              id="image"
              type="file"
              name="image"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setImagePreview(f ? URL.createObjectURL(f) : null);
              }}
              className={fileInputClass}
            />
            {product?.image && (
              <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  name="remove_image"
                  checked={removeImage}
                  onChange={(e) => setRemoveImage(e.target.checked)}
                />
                Remove current cover image (use the generated cover)
              </label>
            )}
          </div>
        </Section>

        {state?.error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
            {state.error}
          </p>
        )}

        <SubmitButton />
      </div>

      {/* live preview */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted">Live preview</p>
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="relative aspect-square">
            {currentImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <Cover product={preview} planIdx={planIdx} />
            )}
          </div>
          <div className="p-4 text-center">
            <p className="font-display font-bold">{name || "Product name"}</p>
            {previewPlans.length > 1 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {previewPlans.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPreviewPlan(i)}
                    className={
                      i === planIdx
                        ? "rounded-full bg-primary/15 px-3 py-1 text-xs text-primary ring-1 ring-primary/40"
                        : "rounded-full border border-line px-3 py-1 text-xs text-muted"
                    }
                  >
                    {[p.name, p.label].filter(Boolean).join(" · ")}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </form>
  );
}
