import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Store,
} from "lucide-react";

const benefits = [
  {
    icon: BadgeCheck,
    title: "Verified Seller Badge",
    description:
      "Every approved owner is verified by our admin team so buyers shop with trust.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Marketplace",
    description:
      "Quality checks on listings keep spam out and ensure your gear stands out.",
  },
  {
    icon: CreditCard,
    title: "Secure Stripe Checkout",
    description:
      "Track every paid order cleanly with transparent order statuses from confirmed to delivered.",
  },
  {
    icon: Store,
    title: "Buy & Sell in One Account",
    description:
      "Approved owners can manage their own storefront and still buy gear like any customer.",
  },
];

const steps = [
  "Register an account as a customer or owner (or apply from your dashboard).",
  "Submit your business name, description, and NID/verification document.",
  "Our admin team reviews and approves your seller profile.",
  "Publish listings, ship confirmed orders, and collect verified reviews.",
];

export default function BecomeOwnerPage() {
  return (
    <div className="bg-paper pb-24">
      <section className="relative overflow-hidden bg-forest py-20 text-white sm:py-26">
        <div className="container-shell relative z-10">
          <p className="eyebrow text-lime">Sell on GearShare</p>
          <h1 className="mt-4 max-w-3xl font-heading text-4xl font-extrabold leading-[1.03] tracking-[-0.065em] sm:text-6xl">
            Turn trusted gear into{" "}
            <span className="text-lime">real revenue.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-8 text-white/65">
            Join verified sellers listing construction tools, cameras,
            electronics, vehicles, and event equipment to serious buyers across
            the community.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/dashboard/become-owner"
              className="btn-lime inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-bold"
            >
              Apply from dashboard <ArrowUpRight size={17} />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-12 items-center rounded-full border border-white/25 px-7 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              Create an account
            </Link>
          </div>
        </div>
        <div className="absolute -right-24 -top-48 size-120 rounded-full border-70 border-white/4" />
      </section>

      <section className="container-shell py-20">
        <div className="max-w-2xl">
          <p className="eyebrow text-olive">Why sell with us</p>
          <h2 className="section-heading mt-3">
            Built for reliable <span className="text-olive">owners.</span>
          </h2>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-3xl border border-ink/10 bg-white p-6"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-lime/40 text-forest">
                <Icon size={21} />
              </span>
              <h3 className="mt-5 font-heading text-lg font-extrabold">{title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-shell">
        <div className="rounded-3xl bg-sand p-8 sm:p-12">
          <p className="eyebrow text-olive">Verification process</p>
          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight">
            Four quick steps to start selling.
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {steps.map((step, i) => (
              <div
                key={step}
                className="flex items-start gap-4 rounded-2xl bg-white p-5"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest text-xs font-extrabold text-lime">
                  {i + 1}
                </span>
                <p className="text-sm leading-6 text-ink">{step}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-ink/10 pt-6 text-xs font-semibold text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="text-olive" /> No listing fee to apply
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="text-olive" /> Fast admin review
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={15} className="text-olive" /> Full sales &amp; revenue analytics
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
