import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Handshake, Recycle, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const values: { icon: LucideIcon; label: string }[] = [
  { icon: Recycle, label: "Use resources better" },
  { icon: Handshake, label: "Build trust between people" },
  { icon: ShieldCheck, label: "Keep the process clear" },
];

const steps = [
  {
    number: "01",
    title: "Browse",
    description:
      "Filter approved listings by category, condition, location, and budget.",
  },
  {
    number: "02",
    title: "Order & Pay",
    description:
      "Buy securely with Stripe Checkout and track your order status end to end.",
  },
  {
    number: "03",
    title: "Receive & Review",
    description:
      "Confirm delivery and leave a verified rating for the seller.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper pb-24">
      {/* Hero */}
      <section className="bg-forest py-20 text-white sm:py-28">
        <div className="container-shell">
          <p className="eyebrow text-lime">A little more thoughtful</p>

          <h1 className="mt-4 max-w-3xl font-heading text-5xl font-extrabold leading-[1.02] tracking-[-0.07em] sm:text-7xl">
            A marketplace where good gear{" "}
            <span className="text-lime">keeps going.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-8 text-white/65">
            Gearshare connects people who need reliable equipment with owners
            who have the right gear sitting ready. It is practical, local and
            designed to make more use of what already exists.
          </p>
        </div>
      </section>

      {/* What we believe */}
      <section className="container-shell grid items-center gap-12 py-20 lg:grid-cols-2">
        <div className="relative aspect-[1.1/1] overflow-hidden rounded-[28px]">
          <Image
            src="https://images.unsplash.com/photo-1530124566582-a618bc2615dc?w=1200&q=85"
            alt="Workshop tools ready for a project"
            fill
            className="object-cover"
          />
        </div>

        <div>
          <p className="eyebrow text-olive">What we believe</p>

          <h2 className="section-heading mt-3">
            Tools should be <span className="text-olive">in use.</span>
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted-foreground">
            A camera, a generator, a ladder or a machine can sit unused for
            weeks. Somewhere nearby, another person is looking for exactly that
            thing. We bring those two sides closer together.
          </p>

          <div className="mt-8 space-y-4">
            {values.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 text-sm font-bold"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-lime/40 text-forest">
                  <Icon size={18} />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Three steps */}
      <section className="container-shell rounded-3xl bg-sand p-8 sm:p-12">
        <p className="eyebrow text-olive">The Gearshare way</p>

        <div className="mt-7 grid gap-7 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number}>
              <span className="font-heading text-4xl font-extrabold tracking-tight text-olive">
                {step.number}
              </span>

              <h3 className="mt-4 font-heading text-xl font-extrabold">
                {step.title}
              </h3>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/listings"
          className="mt-10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"
        >
          Browse marketplace
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
