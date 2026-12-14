"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import {
  EquipmentCard,
  type EquipmentItem,
} from "@/components/equipment/equipment-card";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

type ListingResponse = {
  items: EquipmentItem[];
  pagination: { page: number; pages: number; total: number; limit: number };
};
const categoryOptions = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
];

export default function EquipmentListingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell py-20 text-center">
          Loading equipment...
        </div>
      }
    >
      <EquipmentListingContent />
    </Suspense>
  );
}  


function EquipmentListingContent() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [search, setSearch] = useState("");
 
  const [category, setCategory] = useState(
  () => searchParams.get("category") || "all",
);

// Rental filter
const [rentalType, setRentalType] = useState("all");

// Sorting
const [sort, setSort] = useState("recent");

// Price filters
const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");

// Availability filter
const [available, setAvailable] = useState(false);

// Pagination
const [page, setPage] = useState(1);
const [pages, setPages] = useState(1);
const [total, setTotal] = useState(0);



  const query = new URLSearchParams({
  page: String(page),
  limit: "9",
  sort,
});

if (search.trim()) query.set("search", search.trim());
if (category !== "all") query.set("category", category);
if (rentalType !== "all") query.set("rentalType", rentalType);
if (minPrice) query.set("minPrice", minPrice);
if (maxPrice) query.set("maxPrice", maxPrice);
if (available) query.set("available", "true");

const queryString = query.toString();

const loading = loadedQuery !== queryString;

 useEffect(() => {
  let cancelled = false;

  apiFetch<ListingResponse>(`/api/equipment?${queryString}`, {
    authenticated: false,
  })
    .then((result) => {
      if (!cancelled) {
        setItems(result.items || []);
        setPages(result.pagination?.pages || 1);
        setTotal(result.pagination?.total || 0);
      }
    })
    .catch(() => {
      if (!cancelled) {
        setItems([]);
      }
    })
    .finally(() => {
      if (!cancelled) {
        setLoadedQuery(queryString);
      }
    });

  return () => {
    cancelled = true;
  };
}, [queryString]);

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setRentalType("all");
    setSort("recent");
    setMinPrice("");
    setMaxPrice("");
    setAvailable(false);
    setPage(1);
  }

  return (
    <div className="bg-paper pb-20">
      <section className="relative overflow-hidden bg-forest py-16 text-white sm:py-20">
        <div className="container-shell relative z-10">
          <p className="eyebrow text-lime">The equipment library</p>
          <h1 className="mt-3 max-w-2xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-6xl">
            Good gear, <span className="text-lime">within reach.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/60">
            Search the community marketplace for equipment that fits your
            project, schedule and budget.
          </p>
        </div>
        <div className="absolute -right-20 -top-56 size-130 rounded-full border-80 border-white/4" />
      </section>
      <section className="container-shell -mt-6 relative z-20">
        <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-card sm:p-6">
          <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr_1fr_auto]">
            <label className="search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search equipment or location..."
              />
            </label>
            <select
              className="filter-select"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {categoryOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <select
              className="filter-select"
              value={rentalType}
              onChange={(event) => {
                setRentalType(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">Any rental period</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAvailable(!available)}
              className={`h-12 rounded-xl px-4 ${available ? "border-forest bg-forest text-white hover:bg-forest/90" : "border-ink/10"}`}
            >
              <Filter size={16} /> Available only
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4">
            <span className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <SlidersHorizontal size={14} /> Refine
            </span>
            <div className="flex flex-wrap gap-2">
              <input
                aria-label="Minimum price"
                className="mini-filter"
                type="number"
                min="0"
                placeholder="Min price"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value);
                  setPage(1);
                }}
              />
              <input
                aria-label="Maximum price"
                className="mini-filter"
                type="number"
                min="0"
                placeholder="Max price"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="text-xs text-muted-foreground">
                Sort by
              </label>
              <select
                id="sort"
                className="mini-filter min-w-40"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="recent">Recently added</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-olive hover:text-forest"
              >
                <X size={14} /> Reset
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="container-shell pt-12">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <p className="eyebrow text-olive">Browse the collection</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tighter">
              {total} pieces of gear{" "}
              <span className="text-muted-foreground">to explore</span>
            </h2>
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Showing page {page} of {pages}
          </p>
        </div>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-92.5 animate-pulse rounded-2xl bg-sand"
              />
            ))}
          </div>
        ) : items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <EquipmentCard key={item.id} item={item} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/15 bg-white px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-sand text-forest">
              <Search size={24} />
            </span>
            <h3 className="mt-5 font-heading text-2xl font-extrabold">
              No matching equipment yet.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a different search or clear a filter. New approved listings
              will show up here.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 text-xs font-extrabold uppercase tracking-widest text-forest"
            >
              Clear all filters ↗
            </button>
          </div>
        )}
        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="rounded-full"
            >
              Previous
            </Button>
            <span className="px-3 text-xs font-bold text-muted-foreground">
              {page} / {pages}
            </span>
            <Button
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage((value) => Math.min(pages, value + 1))}
              className="rounded-full"
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
