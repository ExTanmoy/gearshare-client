"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  CarFront,
  Construction,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const categories: {
  name: string;
  icon: LucideIcon;
  count: string;
  slug: string;
}[] = [
  {
    name: "Construction",
    icon: Construction,
    count: "Build with confidence",
    slug: "Construction Equipment",
  },
  {
    name: "Photography",
    icon: Camera,
    count: "Capture the moment",
    slug: "Photography Equipment",
  },
  {
    name: "Transport",
    icon: Truck,
    count: "Move what matters",
    slug: "Vehicles & Transportation",
  },
  {
    name: "Agriculture",
    icon: Leaf,
    count: "Grow something good",
    slug: "Agriculture Equipment",
  },
  {
    name: "Electronics",
    icon: Sparkles,
    count: "Power your ideas",
    slug: "Electronics",
  },
  {
    name: "Event gear",
    icon: Package,
    count: "Make it memorable",
    slug: "Event Equipment",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Thoughtful listings",
    body: "Equipment goes through an approval step before customers see it.",
  },
  {
    icon: Wrench,
    title: "Made for real work",
    body: "Daily, weekly and monthly rental options fit the job, not the other way around.",
  },
  {
    icon: CarFront,
    title: "Closer to what you need",
    body: "Discover equipment from local owners and spend less time searching.",
  },
];

const steps = [
  ["01", "Find the right gear", "Search equipment by category, location and rental price."],
  ["02", "Send a rental request", "Choose your dates, quantity and delivery details."],
  ["03", "Get to work", "Coordinate with the owner and make your project happen."],
];

export function HomeCategories() {
  return (
    <section className="section-space">
      <div className="container-shell">
        <div className="section-heading-row mb-10">
          <div>
            <p className="eyebrow text-olive">Find your fit</p>
            <h2 className="section-heading mt-3">
              A better way to <span className="text-olive">get equipped.</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
              From the jobsite to the studio, find the tools and equipment that
              move your work forward.
            </p>
          </div>
          <Link
            href="/equipment"
            className="hidden items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-forest sm:inline-flex"
          >
            Browse all gear <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
              >
                <Link
                  href={`/equipment?category=${encodeURIComponent(category.slug)}`}
                  className="category-tile group flex min-h-[156px] flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-olive/30 hover:shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-sand text-forest transition-colors group-hover:bg-lime">
                      <Icon size={21} />
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-ink/30 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-forest"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-extrabold tracking-[-0.04em]">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {category.count}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeBenefits() {
  return (
    <>
      <section className="section-space">
        <div className="container-shell grid items-center gap-14 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[1.12/1] overflow-hidden rounded-[30px] bg-[#d7ded3]">
              <Image
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90&fit=crop"
                alt="Construction worker using professional machinery"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-4 max-w-[220px] rounded-2xl bg-lime p-5 text-forest shadow-card sm:-right-8">
              <p className="font-heading text-3xl font-extrabold tracking-[-0.06em]">
                Use more.
              </p>
              <p className="mt-1 text-xs font-semibold leading-5 text-forest/70">
                Buy less. Make better use of what already exists.
              </p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="eyebrow text-olive">Why Gearshare</p>
            <h2 className="section-heading mt-3">
              Less buying.
              <br />
              <span className="text-olive">More doing.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
              The best equipment is the equipment that gets used. Gearshare makes
              it easier to find dependable gear nearby, while helping owners earn
              from what they already have.
            </p>

            <div className="mt-8 space-y-5">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sand text-forest">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold">{benefit.title}</h3>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">
                        {benefit.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-forest py-20 text-white sm:py-24">
        <div className="container-shell">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-lime">Straightforward by design</p>
              <h2 className="section-heading mt-3 max-w-xl text-white">
                From looking to <span className="text-lime">doing.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-white/60">
              A simple process makes more room for the part that matters: getting
              the work done.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(([number, title, body], index) => (
              <motion.div
                key={number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-white/10 bg-white/[0.045] p-7"
              >
                <span className="font-heading text-4xl font-extrabold tracking-[-0.08em] text-lime/80">
                  {number}
                </span>
                <h3 className="mt-10 font-heading text-xl font-extrabold">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/55">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
