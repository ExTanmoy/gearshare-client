"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  Construction,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
} from "lucide-react";
import { ListingCard } from "@/components/listings/listing-card";
import { apiFetch } from "@/lib/api";
import type { Category, Listing } from "@/lib/types";

const categoryIcons: Record<string, typeof Package> = {
  "Construction Equipment": Construction,
  "Photography Equipment": Camera,
  "Vehicles & Transportation": Truck,
  "Agriculture Equipment": Leaf,
  Electronics: Sparkles,
  "Event Equipment": Package,
};

export function HomePage() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    apiFetch<{ items: Listing[] }>("/api/listings/featured?limit=6", {
      authenticated: false,
    })
      .then((res) => setFeatured(res.items || []))
      .catch(() => setFeatured([]));

    apiFetch<{ categories: Category[] }>("/api/categories", {
      authenticated: false,
    })
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]));
  }, []);

  return (
    <>
      <section className="hero-section relative overflow-hidden bg-paper">
        <div className="hero-grid-pattern pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-shell relative grid min-h-[640px] items-center gap-12 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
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
              Buy and sell inspected, dependable gear from verified local owners.
              Structured search, secure Stripe checkout, and trusted reviews.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/listings"
                className="btn-dark inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                Explore marketplace <ArrowUpRight size={17} />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-12 items-center rounded-full border border-ink/15 px-7 text-sm font-bold text-ink transition-colors hover:bg-ink/5"
              >
                Become an owner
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
            initial={{ opacity: 0, scale: 0.96, rotate: 1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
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
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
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
            <Check size={14} className="text-lime" /> Delivered-only reviews
          </span>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">Browse by category</p>
              <h2 className="section-heading mt-3">
                Find the right <span className="text-olive">category.</span>
              </h2>
            </div>
            <Link
              href="/listings"
              className="hidden items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-forest sm:inline-flex"
            >
              Browse all listings <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const Icon = categoryIcons[category.name] || Package;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.05 }}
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
        </div>
      </section>

      <section className="bg-sand/70 py-20 sm:py-24">
        <div className="container-shell">
          <div className="section-heading-row mb-10">
            <div>
              <p className="eyebrow text-olive">Featured finds</p>
              <h2 className="section-heading mt-3">
                Gear worth <span className="text-olive">a closer look.</span>
              </h2>
            </div>
            <Link
              href="/listings"
              className="hidden items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-xs font-bold text-ink sm:inline-flex"
            >
              See all listings <ArrowRight size={16} />
            </Link>
          </div>

          {featured.length > 0 ? (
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
                Verified owner listings will appear here as soon as they are approved by an admin.
              </p>
              <Link
                href="/register"
                className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"
              >
                Register as an owner <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="pb-20 pt-20 sm:pb-24">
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
                  Apply as a verified owner with your business details and NID document. Once approved, publish your listings immediately.
                </p>
              </div>
              <Link
                href="/register"
                className="btn-dark inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-7 text-sm font-bold"
              >
                Get started <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
