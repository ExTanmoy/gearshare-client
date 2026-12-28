"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Package } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories", {
      authenticated: false,
    })
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-paper pb-24">
      <section className="relative overflow-hidden bg-forest py-16 text-white sm:py-22">
        <div className="container-shell relative z-10">
          <p className="eyebrow text-lime">Explore by category</p>
          <h1 className="mt-3 max-w-2xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-6xl">
            Browse every <span className="text-lime">category.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/65">
            Find inspected second-hand gear across construction, photography,
            vehicles, agriculture, electronics, and events.
          </p>
        </div>
        <div className="absolute -right-20 -top-56 size-130 rounded-full border-80 border-white/4" />
      </section>

      <section className="container-shell pt-14">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-3xl bg-sand" />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/listings?categoryId=${encodeURIComponent(cat.id)}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-olive/30 hover:shadow-card"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      unoptimized
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-forest/40">
                      <Package size={36} />
                    </div>
                  )}
                  <span className="absolute right-4 top-4 rounded-full bg-paper/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-forest">
                    {cat.listingCount || 0} live
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-heading text-xl font-extrabold tracking-tight text-ink group-hover:text-olive">
                    {cat.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-muted-foreground">
                    {cat.description || "Browse approved listings in this category."}
                  </p>
                  <span className="mt-auto inline-flex items-center justify-between border-t border-ink/10 pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-forest">
                    Explore listings
                    <ArrowUpRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/20 bg-white px-6 py-16 text-center">
            <Package className="mx-auto text-olive" size={32} />
            <h2 className="mt-4 font-heading text-2xl font-extrabold">
              No active categories yet.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Check back soon or browse all marketplace listings.
            </p>
            <Link
              href="/listings"
              className="btn-dark mt-6 inline-flex h-11 items-center rounded-full px-6 text-xs font-bold"
            >
              Browse listings
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
