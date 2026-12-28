"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "@/components/listings/listing-card";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import type { Category, Listing, WishlistEntry } from "@/lib/types";

type ListingResponse = {
  items: Listing[];
  pagination: {
    page: number;
    pages: number;
    totalPages?: number;
    total: number;
    totalResults?: number;
    limit: number;
    pageSize?: number;
  };
};

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell py-20 text-center text-sm text-muted-foreground">
          Loading marketplace…
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Listing[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState(
    () => searchParams.get("categoryId") || "all",
  );
  const [condition, setCondition] = useState(
    () => searchParams.get("condition") || "all",
  );
  const [location, setLocation] = useState(
    () => searchParams.get("location") || "",
  );
  const [minPrice, setMinPrice] = useState(
    () => searchParams.get("minPrice") || "",
  );
  const [maxPrice, setMaxPrice] = useState(
    () => searchParams.get("maxPrice") || "",
  );
  const [sort, setSort] = useState(() => searchParams.get("sort") || "recent");
  const [page, setPage] = useState(() =>
    Math.max(1, Number(searchParams.get("page")) || 1),
  );
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const lastUrlRef = useRef<string>(searchParams.toString());

  // Sync incoming URL changes (e.g. header search or category links)
  useEffect(() => {
    const incoming = searchParams.toString();
    if (incoming === lastUrlRef.current) return;
    lastUrlRef.current = incoming;
    setSearch(searchParams.get("search") || "");
    setCategoryId(searchParams.get("categoryId") || "all");
    setCondition(searchParams.get("condition") || "all");
    setLocation(searchParams.get("location") || "");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setSort(searchParams.get("sort") || "recent");
    setPage(Math.max(1, Number(searchParams.get("page")) || 1));
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories", {
      authenticated: false,
    })
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!session) return;
    apiFetch<{ items: WishlistEntry[] }>("/api/wishlist")
      .then((res) => {
        if (!cancelled) {
          setWishlistIds(new Set((res.items || []).map((w) => w.listingId)));
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const query = new URLSearchParams({
    page: String(page),
    limit: "12",
    sort,
  });
  if (search.trim()) query.set("search", search.trim());
  if (categoryId !== "all") query.set("categoryId", categoryId);
  if (condition !== "all") query.set("condition", condition);
  if (location.trim()) query.set("location", location.trim());
  if (minPrice) query.set("minPrice", minPrice);
  if (maxPrice) query.set("maxPrice", maxPrice);

  const queryString = query.toString();
  const loading = loadedQuery !== queryString;

  // Push clean filter state back to URL
  useEffect(() => {
    const urlParams = new URLSearchParams();
    if (search.trim()) urlParams.set("search", search.trim());
    if (categoryId !== "all") urlParams.set("categoryId", categoryId);
    if (condition !== "all") urlParams.set("condition", condition);
    if (location.trim()) urlParams.set("location", location.trim());
    if (minPrice) urlParams.set("minPrice", minPrice);
    if (maxPrice) urlParams.set("maxPrice", maxPrice);
    if (sort !== "recent") urlParams.set("sort", sort);
    if (page > 1) urlParams.set("page", String(page));

    const next = urlParams.toString();
    if (next !== lastUrlRef.current) {
      lastUrlRef.current = next;
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort, page, pathname, router]);

  useEffect(() => {
    let cancelled = false;
    apiFetch<ListingResponse>(`/api/listings?${queryString}`, {
      authenticated: false,
    })
      .then((res) => {
        if (!cancelled) {
          setItems(res.items || []);
          setPages(res.pagination?.totalPages || res.pagination?.pages || 1);
          setTotal(res.pagination?.totalResults ?? res.pagination?.total ?? 0);
        }
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoadedQuery(queryString);
      });
    return () => {
      cancelled = true;
    };
  }, [queryString]);

  async function toggleWishlist(listingId: string) {
    if (!session) {
      toast.error("Please sign in to save listings to your wishlist.");
      return;
    }
    const isSaved = wishlistIds.has(listingId);
    try {
      await apiFetch(`/api/wishlist/${listingId}`, {
        method: isSaved ? "DELETE" : "POST",
      });
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (isSaved) next.delete(listingId);
        else next.add(listingId);
        return next;
      });
      toast.success(isSaved ? "Removed from wishlist." : "Saved to wishlist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update wishlist.");
    }
  }

  function resetFilters() {
    setSearch("");
    setCategoryId("all");
    setCondition("all");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("recent");
    setPage(1);
  }

  return (
    <div className="bg-paper pb-20">
      <section className="relative overflow-hidden bg-forest py-16 text-white sm:py-20">
        <div className="container-shell relative z-10">
          <p className="eyebrow text-lime">GearShare Marketplace</p>
          <h1 className="mt-3 max-w-2xl font-heading text-4xl font-extrabold leading-[1.04] tracking-[-0.065em] sm:text-6xl">
            Verified gear, <span className="text-lime">ready to go.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/60">
            Browse admin-approved listings from verified owners. Filter by
            category, condition, location, and budget.
          </p>
        </div>
        <div className="absolute -right-20 -top-56 size-130 rounded-full border-80 border-white/4" />
      </section>

      <section className="container-shell relative z-20 -mt-6">
        <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-card sm:p-6">
          <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
            <label className="search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search title, description, or brand…"
              />
            </label>
            <select
              className="filter-select"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              className="filter-select"
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">Any condition</option>
              <option value="new">New</option>
              <option value="like-new">Like-new</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
            <input
              className="filter-select"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="Location (e.g. Dhaka)"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-4">
            <span className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <SlidersHorizontal size={14} /> Price &amp; Sort
            </span>
            <input
              aria-label="Minimum price"
              className="mini-filter w-28"
              type="number"
              min="0"
              placeholder="Min BDT"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
            />
            <input
              aria-label="Maximum price"
              className="mini-filter w-28"
              type="number"
              min="0"
              placeholder="Max BDT"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
            />
            <div className="ml-auto flex items-center gap-2">
              <select
                aria-label="Sort listings"
                className="mini-filter min-w-44"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="recent">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="popular">Most popular (views)</option>
              </select>
              <button
                type="button"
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
            <p className="eyebrow text-olive">Marketplace catalog</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tighter">
              {total} listing{total === 1 ? "" : "s"}{" "}
              <span className="text-muted-foreground">available</span>
            </h2>
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Page {page} of {pages}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-92.5 animate-pulse rounded-2xl bg-sand" />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <ListingCard
                key={item.id}
                item={item}
                index={idx}
                wishlisted={Boolean(session) && wishlistIds.has(item.id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-ink/15 bg-white px-6 py-16 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-sand text-forest">
              <Search size={24} />
            </span>
            <h3 className="mt-5 font-heading text-2xl font-extrabold">
              No matching listings found.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try adjusting your search or clearing filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 text-xs font-extrabold uppercase tracking-widest text-forest"
            >
              Clear all filters ↗
            </button>
          </div>
        )}

        {pages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full"
            >
              Previous
            </Button>
            {Array.from({ length: pages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 3), Math.min(pages, page + 2))
              .map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`grid size-9 place-items-center rounded-full text-xs font-extrabold transition-colors ${
                    num === page
                      ? "bg-forest text-white"
                      : "border border-ink/10 bg-white text-ink hover:bg-sand"
                  }`}
                >
                  {num}
                </button>
              ))}
            <Button
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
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
