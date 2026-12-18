/**
 * Shop catalogue — subscriptions & tools for sale on /shop.
 *
 * To add / edit / remove a product, just edit this array. No other file
 * needs to change. Orders go through WhatsApp with a pre-filled message
 * containing the product name + chosen plan.
 *
 * `icon` must be one of the keys in ICONS inside app/shop/shop-catalog.tsx.
 * `stock`: "in" (available), "low" (few left), "out" (sold out — button disabled).
 */

export type ShopCategory = "AI Tools" | "Video & Design" | "YouTube Tools" | "Productivity";

export type ShopPlan = {
  label: string; // e.g. "1 Month"
  price: string; // shown as-is, e.g. "৳2,400"
  oldPrice?: string; // optional strike-through price
};

export type ShopProduct = {
  id: string;
  name: string;
  category: ShopCategory;
  icon: "bot" | "sparkles" | "film" | "palette" | "youtube" | "search" | "pen";
  tagline: string;
  features: string[];
  plans: ShopPlan[];
  badge?: string; // e.g. "Best Seller"
  stock?: "in" | "low" | "out";
};

export const shopCategories: ShopCategory[] = [
  "AI Tools",
  "Video & Design",
  "YouTube Tools",
  "Productivity",
];

// NOTE: prices below are placeholders — replace them with your real prices.
export const shopProducts: ShopProduct[] = [
  {
    id: "claude-pro",
    name: "Claude Pro Subscription",
    category: "AI Tools",
    icon: "bot",
    tagline: "Anthropic's Claude Pro — for writing, coding & research.",
    badge: "Best Seller",
    features: [
      "Higher usage limits than free",
      "Access to the latest Claude models",
      "Projects & file uploads",
      "Activation support on WhatsApp",
    ],
    plans: [
      { label: "1 Month", price: "৳2,500", oldPrice: "৳2,900" },
      { label: "3 Months", price: "৳7,200" },
    ],
    stock: "in",
  },
  {
    id: "chatgpt-plus",
    name: "ChatGPT Plus Subscription",
    category: "AI Tools",
    icon: "sparkles",
    tagline: "ChatGPT Plus for faster, smarter AI help every day.",
    features: [
      "Priority access & higher limits",
      "Image generation & file analysis",
      "Custom GPTs",
      "Activation support on WhatsApp",
    ],
    plans: [
      { label: "1 Month", price: "৳2,500" },
      { label: "3 Months", price: "৳7,200" },
    ],
    stock: "in",
  },
  {
    id: "capcut-pro",
    name: "CapCut Pro",
    category: "Video & Design",
    icon: "film",
    tagline: "Unlock every pro effect, template & export option.",
    badge: "Popular",
    features: [
      "All Pro effects, filters & transitions",
      "Watermark-free exports",
      "Cloud storage",
      "Works on mobile & PC",
    ],
    plans: [
      { label: "1 Month", price: "৳450" },
      { label: "1 Year", price: "৳3,500", oldPrice: "৳5,400" },
    ],
    stock: "in",
  },
  {
    id: "canva-pro",
    name: "Canva Pro",
    category: "Video & Design",
    icon: "palette",
    tagline: "Premium templates, brand kit & background remover.",
    features: [
      "100M+ premium photos & elements",
      "Background remover & Magic Resize",
      "Brand kit",
      "Works on your own email",
    ],
    plans: [
      { label: "1 Month", price: "৳300" },
      { label: "1 Year", price: "৳1,500" },
    ],
    stock: "in",
  },
  {
    id: "yt-lead-hunter",
    name: "YT Lead Hunter",
    category: "YouTube Tools",
    icon: "youtube",
    tagline: "Find YouTube channels & collect client leads in minutes.",
    badge: "New",
    features: [
      "Search channels by niche & keyword",
      "Extract channel contact info",
      "Export leads to CSV / Sheets",
      "Setup guide included",
    ],
    plans: [
      { label: "1 Month", price: "৳1,000" },
      { label: "Lifetime", price: "৳3,500" },
    ],
    stock: "in",
  },
  {
    id: "vidiq-boost",
    name: "vidIQ Boost",
    category: "YouTube Tools",
    icon: "search",
    tagline: "Keyword research & daily video ideas for YouTube growth.",
    features: [
      "Keyword research tool",
      "Daily video ideas",
      "Competitor tracking",
      "SEO score for your videos",
    ],
    plans: [{ label: "1 Month", price: "৳1,200" }],
    stock: "low",
  },
  {
    id: "grammarly-premium",
    name: "Grammarly Premium",
    category: "Productivity",
    icon: "pen",
    tagline: "Clear, mistake-free writing for clients & content.",
    features: [
      "Advanced grammar & tone checks",
      "Full-sentence rewrites",
      "Plagiarism checker",
      "Browser & desktop apps",
    ],
    plans: [{ label: "1 Month", price: "৳600" }],
    stock: "in",
  },
];
