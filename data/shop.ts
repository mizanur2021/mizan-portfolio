/**
 * Shop catalogue types + default products for the "Tools & Subscription" page (/shop).
 *
 * Products are managed from the admin panel (/admin/shop). The list below is
 * only the default set: it is shown while the database has no shop products,
 * and the admin "Import default products" button copies it into the database.
 *
 * Fields:
 *  - brand     logo + cover colours (see BRANDS in app/shop/shop-catalog.tsx);
 *              "custom" uses `accentColor` + an uploaded `logo`
 *  - cover     text printed on the generated cover image
 *  - plans     price in Taka (numbers only). `oldPrice` shows the "Sale!"
 *              badge, the crossed-out regular price and "SAVE X TK".
 *  - demoUrl   optional YouTube/Drive link, shows a "Watch Demo" button
 *  - image     optional own cover image; replaces the generated cover
 *  - stock     "in" | "low" (few left) | "out" (sold out, button disabled)
 */

export type ShopBrand =
  | "claude"
  | "openai"
  | "capcut"
  | "canva"
  | "youtube"
  | "vidiq"
  | "grammarly"
  | "custom";

export const SHOP_BRANDS: { value: ShopBrand; label: string }[] = [
  { value: "claude", label: "Claude (Anthropic)" },
  { value: "openai", label: "ChatGPT (OpenAI)" },
  { value: "capcut", label: "CapCut" },
  { value: "canva", label: "Canva" },
  { value: "youtube", label: "YouTube" },
  { value: "vidiq", label: "vidIQ" },
  { value: "grammarly", label: "Grammarly" },
  { value: "custom", label: "Custom — my own logo & colour" },
];

export type ShopPlan = {
  name?: string; // optional package, e.g. "Pro" / "Max" (replaces the cover badge)
  label: string; // meyad (duration), e.g. "1 Month"
  price: number; // in Taka, e.g. 2500
  oldPrice?: number; // regular price (optional)
};

export type ShopProduct = {
  id: string;
  name: string;
  category: string; // filter buttons are built from these
  brand: ShopBrand;
  accentColor?: string; // hex, used when brand = "custom"
  logo?: string; // uploaded logo URL (overrides the brand logo)
  cover: {
    ribbon: string; // small label on top, e.g. "SUBSCRIPTION"
    title: string; // big coloured word, e.g. "Claude"
    subtitle: string; // second line, e.g. "AI Premium"
    pill?: string; // small badge after subtitle, e.g. "Pro"
    words: string[]; // up to 3, e.g. ["Write", "Code", "Research"]
  };
  plans: ShopPlan[];
  description?: string; // shown in the "Details" popup
  features?: string[]; // shown in the "Details" popup
  demoUrl?: string;
  image?: string;
  stock?: "in" | "low" | "out";
};

/** Preferred order of the category filter buttons; other categories follow. */
export const shopCategoryOrder = ["AI Tools", "Video & Design", "YouTube Tools", "Productivity"];

export const shopProducts: ShopProduct[] = [
  {
    id: "claude-pro",
    name: "Claude AI Subscription",
    category: "AI Tools",
    brand: "claude",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "Claude",
      subtitle: "AI Premium",
      pill: "Pro",
      words: ["Write", "Code", "Research"],
    },
    description:
      "Anthropic's Claude Pro or Max plan, ideal for writing, coding, research and working with long documents.",
    features: [
      "Higher usage limits than the free plan",
      "Access to the latest Claude models",
      "Projects & file uploads",
      "Activation support on WhatsApp",
    ],
    plans: [
      { name: "Pro", label: "1 Month", price: 1350 },
      { name: "Max", label: "1 Month", price: 6000 },
    ],
  },
  {
    id: "chatgpt-plus",
    name: "ChatGPT Plus Subscription",
    category: "AI Tools",
    brand: "openai",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "ChatGPT",
      subtitle: "Premium",
      pill: "Plus",
      words: ["Ask", "Create", "Analyze"],
    },
    description: "ChatGPT Plus for faster, smarter AI help every day.",
    features: [
      "Higher limits & priority access",
      "Image generation & file analysis",
      "Custom GPTs",
      "Activation support on WhatsApp",
    ],
    plans: [{ label: "1 Month", price: 2500 }],
  },
  {
    id: "capcut-pro",
    name: "CapCut Pro",
    category: "Video & Design",
    brand: "capcut",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "CapCut",
      subtitle: "Video Editor",
      pill: "Pro",
      words: ["Edit", "Effects", "Export"],
    },
    description: "Unlock every CapCut Pro effect, template and export option.",
    features: [
      "All Pro effects, filters & transitions",
      "Watermark-free exports",
      "Cloud storage",
      "Works on mobile & PC",
    ],
    plans: [{ label: "1 Month", price: 450 }],
  },
  {
    id: "canva-pro",
    name: "Canva Pro",
    category: "Video & Design",
    brand: "canva",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "Canva",
      subtitle: "Design Studio",
      pill: "Pro",
      words: ["Design", "Brand", "Publish"],
    },
    description: "Canva Pro with premium templates, brand kit and background remover.",
    features: [
      "Premium photos, elements & templates",
      "Background remover & Magic Resize",
      "Brand kit",
      "Works on your own email",
    ],
    plans: [{ label: "1 Month", price: 300 }],
  },
  {
    id: "yt-lead-hunter",
    name: "YT Lead Hunter Pro",
    category: "YouTube Tools",
    brand: "youtube",
    cover: {
      ribbon: "EXTENSION",
      title: "YT Lead",
      subtitle: "Hunter",
      pill: "Pro",
      words: ["Discover", "Connect", "Grow"],
    },
    description: "Find YouTube channels in any niche and collect client leads in minutes.",
    features: [
      "Search channels by niche & keyword",
      "Extract channel contact info",
      "Export leads to CSV / Sheets",
      "Setup guide included",
    ],
    plans: [
      { label: "1 Month", price: 200 },
      { label: "Lifetime", price: 2000 },
    ],
  },
  {
    id: "vidiq-boost",
    name: "vidIQ Boost",
    category: "YouTube Tools",
    brand: "vidiq",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "vidIQ",
      subtitle: "YouTube SEO",
      pill: "Boost",
      words: ["Research", "Rank", "Grow"],
    },
    description: "vidIQ Boost for keyword research and daily video ideas.",
    features: [
      "Keyword research tool",
      "Daily video ideas",
      "Competitor tracking",
      "SEO score for your videos",
    ],
    plans: [{ label: "1 Month", price: 1200 }],
    stock: "low",
  },
  {
    id: "grammarly-premium",
    name: "Grammarly Premium",
    category: "Productivity",
    brand: "grammarly",
    cover: {
      ribbon: "SUBSCRIPTION",
      title: "Grammarly",
      subtitle: "Writing AI",
      pill: "Premium",
      words: ["Write", "Fix", "Polish"],
    },
    description: "Clear, mistake-free writing for clients and content.",
    features: [
      "Advanced grammar & tone checks",
      "Full-sentence rewrites",
      "Plagiarism checker",
      "Browser & desktop apps",
    ],
    plans: [{ label: "1 Month", price: 600 }],
  },
];
