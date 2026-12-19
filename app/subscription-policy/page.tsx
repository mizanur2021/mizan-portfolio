import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Subscription Policy",
  description: `Rules for buying subscriptions and tools from ${site.name}: ordering, payment, delivery, validity, replacements and refunds.`,
  alternates: { canonical: `${site.url}/subscription-policy` },
};

const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}`;

export default function SubscriptionPolicyPage() {
  return (
    <main className="relative min-h-screen py-16 sm:py-24">
      <div className="container max-w-3xl">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-primary">
          <ArrowLeft size={15} /> Back to Tools &amp; Subscription
        </Link>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">Subscription Policy</h1>
        <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

        <div className="mt-8 max-w-none space-y-6 text-sm leading-relaxed text-muted [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_li]:mt-1.5 [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
          <p>
            This policy applies to every subscription and tool bought from the{" "}
            <Link href="/shop" className="text-primary hover:underline">Tools &amp; Subscription</Link> page
            of {site.url}. By placing an order, you agree to these rules.
          </p>

          <div>
            <h2>What you are buying</h2>
            <p>
              You are buying access to third-party software, subscriptions and tools (for example AI,
              video, design and YouTube tools) for the package and duration (meyad) shown on the
              product. {site.name} is an independent seller and is not affiliated with or endorsed by
              the companies that make these products. Product names and logos belong to their owners.
            </p>
          </div>

          <div>
            <h2>Ordering &amp; payment</h2>
            <ul>
              <li>Orders are placed on WhatsApp using the &quot;Buy Now&quot; button.</li>
              <li>Prices are in Bangladeshi Taka (৳) and are the prices shown on the shop when you order.</li>
              <li>Payment is made in advance by bKash, Nagad, Rocket or bank transfer.</li>
              <li>Please send your payment details (transaction ID / screenshot) on WhatsApp so the order can be confirmed.</li>
            </ul>
          </div>

          <div>
            <h2>Delivery</h2>
            <p>
              Access is delivered on WhatsApp after the payment is confirmed. The expected delivery time
              is confirmed with you before you pay. Setup help is available on WhatsApp if you need it.
            </p>
          </div>

          <div>
            <h2>Validity (meyad)</h2>
            <ul>
              <li>The validity starts from the day access is delivered or activated.</li>
              <li>&quot;1 Month&quot; means 30 days, unless the product says otherwise.</li>
              <li>
                &quot;Lifetime&quot; means for as long as the tool or its provider keeps the product
                available and working.
              </li>
              <li>Renewing before expiry is possible — message on WhatsApp a few days before.</li>
            </ul>
          </div>

          <div>
            <h2>Account rules</h2>
            <p>If an account or login is provided to you, please:</p>
            <ul>
              <li>Use it only for yourself — don&apos;t share, resell or give it to anyone else.</li>
              <li>Don&apos;t change the password, email, profile or plan settings unless told you can.</li>
              <li>Follow the tool provider&apos;s own terms of use.</li>
            </ul>
            <p>Breaking these rules can end your access without a refund or replacement.</p>
          </div>

          <div>
            <h2>Problems &amp; replacement</h2>
            <p>
              If your access stops working during the validity period and it isn&apos;t caused by
              breaking the account rules, message on WhatsApp. The problem will be fixed, or the access
              replaced for the remaining validity. If neither is possible, a fair refund for the unused
              period will be discussed with you.
            </p>
          </div>

          <div>
            <h2>Refunds</h2>
            <ul>
              <li>If an order can&apos;t be delivered, you get a full refund.</li>
              <li>
                After access has been delivered and works, refunds aren&apos;t given for a change of mind,
                except as described under &quot;Problems &amp; replacement&quot;.
              </li>
            </ul>
          </div>

          <div>
            <h2>Changes by the tool provider</h2>
            <p>
              Tool providers can change their features, limits, prices or policies at any time. Such
              changes are outside {site.name}&apos;s control; the replacement promise above still applies
              when access stops working.
            </p>
          </div>

          <div>
            <h2>Contact</h2>
            <p>
              Questions about an order? Message on{" "}
              <a href={wa} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                WhatsApp ({site.whatsapp})
              </a>{" "}
              or email{" "}
              <a href={`mailto:${site.email}`} className="text-primary hover:underline">
                {site.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
