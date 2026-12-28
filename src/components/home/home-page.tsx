"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Camera,
  Check,
  Construction,
  CreditCard,
  Leaf,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  UserPlus,
  Wrench,
} from "lucide-react";
import { ListingCard } from "@/components/listings/listing-card";
import { apiFetch, formatDate } from "@/lib/api";
import type { Category, Listing, Review } from "@/lib/types";

const categoryIcons: Record<string, typeof Package> = {
  "Construction Equipment": Construction,
  "Photography Equipment": Camera,
  "Vehicles & Transportation": Truck,
  "Agriculture Equipment": Leaf,
  Electronics: Sparkles,
  "Event Equipment": Package,
};

const howItWorksSteps = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create an account",
    description:
      "Sign up as a buyer or apply as a verified owner in just a couple of minutes.",
  },
  {
    step: "02",
    icon: Search,
    title: "Browse or list a product",
    description:
      "Filter approved listings with advanced search, or upload your own gear for moderation.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Complete a secure transaction",
    description:
      "Pay safely with Stripe Checkout and follow real-time order updates through shipping.",
  },
  {
    step: "04",
    icon: Star,
    title: "Receive the product and leave a review",
    description:
      "Confirm delivery once your gear arrives and share an honest rating with the community.",
  },
];

const whyChooseItems = [
  {
    icon: BadgeCheck,
    title: "Verified Owner",
    description:
      "Every seller submits business details and verification documents reviewed by admins.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    description:
      "Listings start as pending and go live only after passing quality moderation.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "Server-verified Stripe Checkout protects every order with idempotent payment records.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    description:
      "Only confirmed, delivered orders can leave reviews so ratings stay genuine.",
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    description:
      "Ask our Gemini-powered assistant to recommend real, approved gear tailored to your budget.",
  },
];

export function HomePage() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Review[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    apiFetch<{ items: Listing[] }>("/api/listings/featured?limit=6", {
      authenticated: false,
    })
      .then((res) => setFeatured(res.items || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoadingFeatured(false));

    apiFetch<{ categories: Category[] }>("/api/categories", {
      authenticated: false,
    })
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoadingCategories(false));

    apiFetch<{ testimonials: Review[] }>("/api/reviews/recent?limit=3", {
      authenticated: false,
    })
      .then((res) => setTestimonials(res.testimonials || []))
      .catch(() => setTestimonials([]));
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero-section relative overflow-hidden bg-paper">
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-shell relative grid min-h-[640px] items-center gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative z-10 max-w-xl"
          >
            <p className="eyebrow mb-7 flex items-center gap-2 text-olive">
              <span className="size-2 rounded-full bg-lime" /> Verified GearShare Marketplace
            </p>
            <h1 className="display-heading">
              Trade gear for{" "}
              <span className="relative inline-block">
                better work
                <span className="scribble-line" />
              </span>
              <span className="text-olive">.</span>
            </h1>
            <p className="mt-7 max-w-md text-base leading-8 text-muted-foreground">
              Buy and sell inspected, dependable second-hand equipment from
              verified owners. Smart search, secure Stripe checkout, and trusted
              community reviews.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/listings"
                className="btn-dark inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                Explore Listings <ArrowUpRight size={17} />
              </Link>
              <Link
                href="/become-owner"
                className="inline-flex h-12 items-center rounded-full border border-ink/15 px-7 text-sm font-bold text-ink transition-colors hover:bg-ink/5"
              >
                Start Selling
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-5 border-t border-ink/10 pt-6">
              <div className="flex -space-x-3">
                {[
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces",
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces",
                  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=96&h=96&fit=crop&crop=faces",
                ].map((src) => (
                  <span
                    key={src}
                    className="relative size-9 overflow-hidden rounded-full border-2 border-paper"
                  >
                    <Image
                      src={src}
                      alt="GearShare member"
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </div>
              <div>
                <p className="text-xs font-extrabold text-ink">
                  Verified owners &amp; real reviews
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Every owner and listing is reviewed by an admin before going live.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative mx-auto w-full max-w-[650px]"
          >
            <div className="relative aspect-[1.06/1] overflow-hidden rounded-[34px] bg-[#d7ded3]">
              <Image
                src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1400&q=90&fit=crop"
                alt="Professional equipment on GearShare"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-forest/45 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <p className="eyebrow text-lime">Trusted marketplace</p>
                  <p className="mt-2 max-w-xs font-heading text-2xl font-extrabold tracking-[-0.04em]">
                    Good gear. Verified sellers.
                  </p>
                </div>
                <span className="grid size-12 place-items-center rounded-full bg-lime text-forest">
                  <ArrowDownRight size={21} />
                </span>
              </div>
            </div>
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-5 top-12 hidden w-48 rounded-2xl border border-ink/5 bg-white p-4 shadow-card sm:block lg:-left-12"
            >
              <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-lime/40 text-forest">
                <ShieldCheck size={18} />
              </div>
              <p className="text-sm font-extrabold text-ink">Admin-moderated</p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                Every listing is approved before appearing in search.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-forest py-5 text-white">
        <div className="container-shell flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/65 sm:justify-between">
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Verified owners
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Moderated listings
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> Stripe secure payments
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-lime" /> AI shopping assistant
          </span>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="bg-sand/70 py-20 sm:py-24">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">Featured Listings</p>
              <h2 className="section-heading mt-3">
                Gear worth <span className="text-olive">a closer look.</span>
              </h2>
            </div>
            <Link
              href="/listings"
              className="hidden items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-xs font-bold text-ink transition-colors hover:bg-white sm:inline-flex"
            >
              See all listings <ArrowRight size={16} />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-ink/5 bg-white"
                >
                  <div className="aspect-[1.32/1] animate-pulse bg-sand" />
                  <div className="space-y-3 p-6">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-sand" />
                    <div className="h-3.5 w-full animate-pulse rounded bg-sand" />
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-sand" />
                    <div className="mt-4 h-8 w-full animate-pulse rounded bg-sand" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, index) => (
                <ListingCard key={item.id} item={item} index={index} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-white/70 px-6 py-12 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-lime/50 text-forest">
                <Wrench size={22} />
              </span>
              <h3 className="mt-4 font-heading text-xl font-extrabold">
                No approved listings yet.
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Verified owner listings will appear here as soon as they are
                approved by an admin.
              </p>
              <Link
                href="/become-owner"
                className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"
              >
                Start selling today <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section-space">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">Popular Categories</p>
              <h2 className="section-heading mt-3">
                Find the right <span className="text-olive">category.</span>
              </h2>
            </div>
            <Link
              href="/categories"
              className="hidden items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-forest sm:inline-flex"
            >
              All categories <ArrowUpRight size={17} />
            </Link>
          </div>
          {loadingCategories ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[156px] animate-pulse rounded-2xl bg-sand" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => {
                const Icon = categoryIcons[category.name] || Package;
                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: index * 0.04 }}
                  >
                    <Link
                      href={`/listings?categoryId=${encodeURIComponent(category.id)}`}
                      className="group flex min-h-[156px] flex-col justify-between rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-olive/30 hover:shadow-card"
                    >
                      <div className="flex items-start justify-between">
                        <span className="grid size-11 place-items-center rounded-xl bg-sand text-forest transition-colors group-hover:bg-lime">
                          <Icon size={21} />
                        </span>
                        <span className="rounded-full bg-sand px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
                          {category.listingCount || 0} live
                        </span>
                      </div>
                      <div>
                        <h3 className="font-heading text-lg font-extrabold tracking-[-0.04em]">
                          {category.name}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                          {category.description || "Explore available gear"}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink/15 bg-white px-6 py-10 text-center text-sm text-muted-foreground">
              Categories will appear once configured by the admin.
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20 sm:py-24">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-olive">How It Works</p>
            <h2 className="section-heading mt-3">
              Four simple steps to <span className="text-olive">trade smarter.</span>
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorksSteps.map(({ step, icon: Icon, title, description }, index) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="rounded-2xl border border-ink/10 bg-paper p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-lime/45 text-forest">
                    <Icon size={20} />
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-olive/45">
                    {step}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-extrabold tracking-tight text-ink">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose GearShare */}
      <section className="bg-forest py-20 text-white sm:py-24">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="eyebrow text-lime">Why Choose GearShare?</p>
            <h2 className="mt-3 font-heading text-4xl font-extrabold leading-[1.06] tracking-[-0.06em] sm:text-5xl">
              Built for <span className="text-lime">trust &amp; clarity.</span>
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyChooseItems.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition-colors hover:border-lime/40"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-lime/20 text-lime">
                  <Icon size={20} />
                </span>
                <h3 className="mt-5 font-heading text-lg font-extrabold text-white">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-white/65">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (only rendered when real verified reviews exist) */}
      {testimonials.length > 0 && (
        <section className="section-space">
          <div className="container-shell">
            <div className="max-w-2xl">
              <p className="eyebrow text-olive">Community Reviews</p>
              <h2 className="section-heading mt-3">
                What verified buyers <span className="text-olive">say.</span>
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col rounded-2xl border border-ink/10 bg-white p-6"
                >
                  <div className="flex items-center gap-1 text-olive">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < review.rating ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-7 text-ink">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 text-xs">
                    <div>
                      <p className="font-extrabold text-ink">
                        {review.reviewer?.name || "Verified Buyer"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {review.listingTitle || "GearShare listing"}
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Selling CTA */}
      <section className="pb-20 pt-16 sm:pb-24">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-[30px] bg-lime px-7 py-12 text-forest sm:px-12 sm:py-16">
            <div className="absolute -right-12 -top-28 size-80 rounded-full border-[48px] border-forest/5" />
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div>
                <p className="eyebrow text-forest/65">Start selling today</p>
                <h2 className="mt-3 max-w-xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-5xl">
                  Turn idle gear into income.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-7 text-forest/70">
                  Apply as a verified owner with your business details and NID
                  document. Once approved, publish your listings immediately.
                </p>
              </div>
              <Link
                href="/become-owner"
                className="btn-dark inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                Start Selling <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
