"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put, del } from "@vercel/blob";
import {
  createShopProduct,
  deleteShopProduct,
  getShopProduct,
  getShopProducts,
  updateShopProduct,
} from "@/lib/shop-db";
import { requireAdmin } from "@/lib/auth";
import { SHOP_BRANDS, shopProducts as defaultProducts, type ShopPlan, type ShopProduct } from "@/data/shop";

/** Thrown for validation failures we want to show the admin verbatim. */
class ValidationError extends Error {}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // SVG intentionally excluded (can carry <script>)

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function uploadImage(file: File, folder: string): Promise<string> {
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) throw new ValidationError(`"${file.name}" isn't a supported image type. Use JPEG, PNG, WebP, or GIF.`);
  if (file.size > MAX_IMAGE_BYTES) throw new ValidationError(`"${file.name}" is too large — max 8MB.`);
  // never trust the client filename for the storage path
  const name = `shop/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const blob = await put(name, file, { access: "public" });
  return blob.url;
}

const isBlobUrl = (url?: string) => Boolean(url && url.includes(".public.blob.vercel-storage.com"));

async function deleteBlobs(urls: (string | undefined)[]) {
  await Promise.allSettled(urls.filter(isBlobUrl).map((u) => del(u!)));
}

const str = (formData: FormData, key: string) => ((formData.get(key) as string | null) ?? "").trim();

function toTaka(raw: string, field: string): number | undefined {
  const cleaned = raw.replace(/[,\s৳tk]/gi, "");
  if (!cleaned) return undefined;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0) throw new ValidationError(`"${raw}" isn't a valid ${field}. Use numbers only.`);
  return Math.round(n);
}

function parsePlans(formData: FormData): ShopPlan[] {
  const names = formData.getAll("plan_name") as string[];
  const labels = formData.getAll("plan_label") as string[];
  const prices = formData.getAll("plan_price") as string[];
  const olds = formData.getAll("plan_old") as string[];
  const plans: ShopPlan[] = [];
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i]?.trim();
    if (!label) continue;
    const price = toTaka(prices[i] ?? "", "price");
    if (price === undefined) throw new ValidationError(`"${[names[i]?.trim(), label].filter(Boolean).join(" ")}" needs a price.`);
    const oldPrice = toTaka(olds[i] ?? "", "regular price");
    const name = names[i]?.trim();
    plans.push({ ...(name ? { name } : {}), label, price, ...(oldPrice && oldPrice > price ? { oldPrice } : {}) });
  }
  if (plans.length === 0) throw new ValidationError("Add the meyad (duration) and price.");
  return plans;
}

export type SaveShopState = { error?: string } | undefined;

export async function saveShopProduct(_prev: SaveShopState, formData: FormData): Promise<SaveShopState> {
  await requireAdmin();
  const isEdit = formData.get("mode") === "edit";
  const name = str(formData, "name");
  const id = isEdit ? str(formData, "id") : slugify(name);

  try {
    if (!name) throw new ValidationError("Product name is required.");
    if (!id) throw new ValidationError("Couldn't make a URL id from that name — add some letters or numbers.");

    const existing = isEdit ? await getShopProduct(id) : null;
    if (isEdit && !existing) throw new ValidationError("That product no longer exists.");

    const brand = str(formData, "brand") as ShopProduct["brand"];
    if (!SHOP_BRANDS.some((b) => b.value === brand)) throw new ValidationError("Choose a brand.");

    const accentColor = str(formData, "accentColor");
    if (accentColor && !/^#[0-9a-f]{6}$/i.test(accentColor)) {
      throw new ValidationError("Colour must be a hex value like #FF0000.");
    }

    const demoUrl = str(formData, "demoUrl");
    if (demoUrl && !/^https?:\/\/\S+$/i.test(demoUrl)) {
      throw new ValidationError("Demo video link must start with https://");
    }

    const stock = str(formData, "stock") as ShopProduct["stock"];
    const plans = parsePlans(formData);

    // images: new upload > keep existing (unless "remove" ticked)
    const toDelete: (string | undefined)[] = [];
    const imageFile = formData.get("image");
    let image = existing?.image;
    if (imageFile instanceof File && imageFile.size > 0) {
      toDelete.push(image);
      image = await uploadImage(imageFile, "covers");
    } else if (formData.get("remove_image") === "on") {
      toDelete.push(image);
      image = undefined;
    }

    const logoFile = formData.get("logo");
    let logo = existing?.logo;
    if (logoFile instanceof File && logoFile.size > 0) {
      toDelete.push(logo);
      logo = await uploadImage(logoFile, "logos");
    } else if (formData.get("remove_logo") === "on") {
      toDelete.push(logo);
      logo = undefined;
    }

    const words = str(formData, "cover_words")
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean)
      .slice(0, 3);

    const features = str(formData, "features")
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    const product: ShopProduct = {
      id,
      name,
      category: str(formData, "category") || "Other",
      brand,
      ...(accentColor ? { accentColor } : {}),
      ...(logo ? { logo } : {}),
      cover: {
        ribbon: str(formData, "cover_ribbon").toUpperCase() || "SUBSCRIPTION",
        title: str(formData, "cover_title") || name,
        subtitle: str(formData, "cover_subtitle"),
        ...(str(formData, "cover_pill") ? { pill: str(formData, "cover_pill") } : {}),
        words,
      },
      plans,
      ...(str(formData, "description") ? { description: str(formData, "description") } : {}),
      ...(features.length ? { features } : {}),
      ...(demoUrl ? { demoUrl } : {}),
      ...(image ? { image } : {}),
      ...(stock === "low" || stock === "out" ? { stock } : {}),
    };

    const orderRaw = str(formData, "sortOrder");
    if (isEdit) {
      const sortOrder = orderRaw ? Number(orderRaw) : existing!.sortOrder;
      await updateShopProduct(id, product, Number.isFinite(sortOrder) ? sortOrder : existing!.sortOrder);
    } else {
      const all = await getShopProducts();
      const sortOrder = orderRaw && Number.isFinite(Number(orderRaw)) ? Number(orderRaw) : all.length;
      await createShopProduct(product, sortOrder);
    }

    await deleteBlobs(toDelete); // best effort, only after the save succeeded

    revalidatePath("/shop");
    revalidatePath("/admin/shop");
  } catch (err) {
    if (err instanceof ValidationError) return { error: err.message };
    if (!isEdit && (err as { code?: string })?.code === "23505") {
      return { error: `A product with the id "${id}" already exists — try a different name.` };
    }
    // never echo raw DB/Blob errors (may contain connection details)
    console.error("[admin] saveShopProduct failed:", err);
    return { error: "Something went wrong while saving. Please try again." };
  }

  redirect("/admin/shop");
}

export async function removeShopProduct(id: string): Promise<void> {
  await requireAdmin();
  const product = await getShopProduct(id);
  await deleteShopProduct(id);
  if (product) await deleteBlobs([product.image, product.logo]);
  revalidatePath("/shop");
  revalidatePath("/admin/shop");
}

/** Copies the bundled default products into the database. Never overwrites existing rows. */
export async function seedShopDefaults(): Promise<void> {
  await requireAdmin();
  const existing = await getShopProducts();
  if (existing.length > 0) return;
  for (let i = 0; i < defaultProducts.length; i++) {
    await createShopProduct(defaultProducts[i], i);
  }
  revalidatePath("/shop");
  revalidatePath("/admin/shop");
}
