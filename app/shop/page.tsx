import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ChevronRight, MessageCircle, CreditCard, PackageCheck } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { site } from "@/lib/site";
import { Footer } from "@/sections/footer";
import { getShopCatalog } from "@/lib/get-shop-data";
import { ShopCatalog } from "./shop-catalog";

// Re-generated at most hourly; admin edits revalidate it immediately.
export const revalidate = 3600;

const title = "Tools & Subscription — Premium AI, Video & YouTube Tools";
const description =
  "Buy Claude Pro, ChatGPT Plus, CapCut Pro, Canva Pro, YT Lead Hunter and more premium subscriptions & digital tools from Freelancer Mizan. Fast delivery, setup support on WhatsApp.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${site.url}/shop` },
  openGraph: { title, description, url: `${site.url}/shop` },
  twitter: { card: "summary_large_image", title, description },
};

const steps = [
  { Icon: MessageCircle, title: "Choose & message", text: "Pick a product and plan, then tap “Buy on WhatsApp”." },
  { Icon: CreditCard, title: "Pay", text: "Pay with bKash, Nagad, Rocket or bank transfer." },
  { Icon: PackageCheck, title: "Get access", text: "Receive your access quickly, with setup help if you need it." },
];

export default async function ShopPage() {
  const products = await getShopCatalog();
  const waUrl = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Hi Mizan! I'm looking for a subscription/tool that isn't listed on your shop."
  )}`;

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-3 py-2.5 shadow-cinematic">
          <Link href="/" className="flex items-center gap-2 pl-2 font-display text-sm font-bold tracking-tight">
            <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-primary">
              <Image src="/logo.png" alt="Mizanur Logo" width={28} height={28} className="object-cover" />
            </span>
            <span className="hidden sm:block">Mizanur</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm text-muted transition-colors hover:text-white"
            >
              <ArrowLeft size={15} /> Portfolio
            </Link>
            <Link
              href="/#contact"
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-glow transition-opacity hover:opacity-90"
            >
              Hire Me
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 pb-20 pt-24 sm:pt-28">
        <div className="container">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center justify-center gap-1.5 text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-primary">Home</Link>
            <ChevronRight size={12} className="shrink-0" />
            <span className="text-white/70">Tools &amp; Subscription</span>
          </nav>

          <div className="text-center">
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Premium tools, <span className="text-gradient">affordable prices</span>
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
              AI, video &amp; YouTube tools I use for client work. Pick a plan and order on WhatsApp.
            </p>
          </div>

          <ShopCatalog products={products} />

          {/* how to order */}
          <section className="mx-auto mt-20 max-w-4xl">
            <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">How to order</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {steps.map(({ Icon, title, text }, i) => (
                <div key={title} className="rounded-2xl border border-line bg-white/[0.02] p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon size={18} />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-widest text-muted">Step {i + 1}</span>
                  </div>
                  <h3 className="mt-4 font-display font-bold">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="mt-14 text-center text-sm text-muted">
            Looking for a tool that isn&apos;t listed?{" "}
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              <FaWhatsapp size={13} /> Ask on WhatsApp
            </a>
          </p>

          <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-muted/60">
            Product names and trademarks belong to their respective owners. {site.name} is not
            affiliated with or endorsed by these companies. Please read the{" "}
            <Link href="/subscription-policy" className="text-primary/80 underline-offset-2 hover:underline">
              Subscription Policy
            </Link>{" "}
            before ordering.
          </p>
        </div>
      </main>

      <Footer />
    </>
  );
}
