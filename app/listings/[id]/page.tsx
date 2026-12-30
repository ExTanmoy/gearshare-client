"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  ArrowLeft,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import type { Listing, Review, WishlistEntry } from "@/lib/types";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const [item, setItem] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      apiFetch<{ item: Listing }>(`/api/listings/${params.id}`, {
        authenticated: Boolean(session),
        signal: controller.signal,
      }),
      apiFetch<{ reviews: Review[] }>(`/api/reviews/listing/${params.id}`, {
        authenticated: false,
        signal: controller.signal,
      }),
    ])
      .then(([listingRes, reviewRes]) => {
        if (controller.signal.aborted) return;
        setItem(listingRes.item);
        setReviews(reviewRes.reviews || []);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setItem(null);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [params.id, session]);

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();

    apiFetch<{ items: WishlistEntry[] }>("/api/wishlist", {
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setWishlisted((res.items || []).some((w) => w.listingId === params.id));
      })
      .catch(() => {});

    return () => controller.abort();
  }, [session, params.id]);

  async function toggleWishlist() {
    if (!session) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${params.id}`)}`);
      return;
    }
    try {
      await apiFetch(`/api/wishlist/${params.id}`, {
        method: wishlisted ? "DELETE" : "POST",
      });
      setWishlisted(!wishlisted);
      toast.success(wishlisted ? "Removed from wishlist." : "Saved to wishlist.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update wishlist.");
    }
  }

  async function handleBuyNow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!shippingAddress.trim()) {
      toast.error("Please enter your shipping address.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ order: { id: string } }>("/api/orders", {
        method: "POST",
        body: {
          listingId: params.id,
          shippingAddress,
          contactNumber,
          notes,
        },
      });
      toast.success("Order created! Redirecting to payment…");
      setCheckoutOpen(false);
      router.push(`/payment/${res.order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container-shell py-20">
        <div className="h-120 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Listing not found.</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This listing may have been removed or is not yet approved.
        </p>
        <Link
          href="/listings"
          className="btn-dark mt-6 inline-flex h-11 items-center rounded-full px-6 text-xs font-bold"
        >
          Back to marketplace
        </Link>
      </div>
    );
  }

  const images =
    item.images?.length > 0
      ? item.images
      : ["https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1000&q=80"];
  const isAvailable = item.status === "approved" || item.status === "active";
  const isOwnListing = session?.user?.id === item.ownerId;

  return (
    <div className="bg-paper pb-20">
      <div className="container-shell pt-8">
        <Link
          href="/listings"
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-forest"
        >
          <ArrowLeft size={15} /> Back to marketplace
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="relative aspect-[1.2/1] overflow-hidden rounded-[28px] bg-sand">
              <Image
                src={images[activeImage] || images[0]}
                alt={item.title}
                unoptimized
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-forest/85 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-lime">
                {titleCase(item.condition)}
              </span>
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeImage === idx
                        ? "border-forest"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={url}
                      alt={`${item.title} ${idx + 1}`}
                      unoptimized
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
              <p className="eyebrow text-olive">About this listing</p>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
                {item.description}
              </p>
              <div className="mt-7 grid grid-cols-2 gap-5 border-t border-ink/10 pt-6 sm:grid-cols-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Condition
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {titleCase(item.condition)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Category
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">
                    {item.categoryName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-extrabold capitalize text-ink">
                    {titleCase(item.status)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Views
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm font-extrabold text-ink">
                    <Eye size={14} className="text-olive" /> {item.views || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow text-olive">Verified reviews</p>
                  <h2 className="mt-1 font-heading text-xl font-extrabold">
                    Buyer feedback ({reviews.length})
                  </h2>
                </div>
                {Boolean(item.reviewCount) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/40 px-3 py-1.5 text-xs font-extrabold text-forest">
                    <Star size={14} fill="currentColor" /> {item.rating?.toFixed(1)}
                  </span>
                )}
              </div>

              {reviews.length === 0 ? (
                <p className="mt-4 text-xs text-muted-foreground">
                  No reviews yet. Reviews can be submitted after an order is delivered.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="rounded-xl border border-ink/[0.08] bg-paper p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-ink">
                          {review.reviewer?.name || "Verified buyer"}
                        </p>
                        <span className="flex items-center gap-0.5 text-xs font-bold text-olive">
                          {"★".repeat(review.rating)}
                          {"☆".repeat(Math.max(0, 5 - review.rating))}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-6 text-muted-foreground">
                        {review.comment}
                      </p>
                      <p className="mt-2 text-[10px] text-muted-foreground/75">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="h-fit rounded-[26px] border border-ink/10 bg-white p-6 sm:p-8 lg:sticky lg:top-24">
            <span className="inline-flex rounded-full bg-lime/40 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-forest">
              {item.categoryName}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-[-0.06em]">
              {item.title}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin size={15} /> {item.location}
            </p>

            <div className="my-7 border-y border-ink/10 py-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Listing price
              </p>
              <p className="mt-1 font-heading text-4xl font-extrabold tracking-[-0.06em] text-forest">
                {formatMoney(item.price)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Secure checkout powered by Stripe. Verified server-side.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-sand p-4">
              <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-forest">
                {item.owner?.profileImage ? (
                  <Image
                    src={item.owner.profileImage}
                    alt={item.owner.name}
                    width={44}
                    height={44}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={18} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Seller
                </p>
                <p className="truncate text-sm font-extrabold text-ink">
                  {item.owner?.businessName || item.owner?.name || "Verified Owner"}
                </p>
              </div>
              <ShieldCheck size={19} className="text-olive" />
            </div>

            <div className="mt-6 flex gap-3">
              <Button
                type="button"
                onClick={toggleWishlist}
                variant="outline"
                className={`h-12 flex-1 rounded-xl ${
                  wishlisted
                    ? "border-forest bg-lime/30 text-forest"
                    : "border-ink/15"
                }`}
              >
                <Heart size={16} fill={wishlisted ? "currentColor" : "none"} />
                {wishlisted ? "Saved" : "Save"}
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (!session) {
                    router.push(`/login?next=${encodeURIComponent(`/listings/${params.id}`)}`);
                    return;
                  }
                  setCheckoutOpen(true);
                }}
                disabled={!isAvailable || isOwnListing}
                className="btn-dark h-12 flex-[1.5] rounded-xl"
              >
                <ShoppingBag size={16} />
                {!isAvailable
                  ? titleCase(item.status)
                  : isOwnListing
                    ? "Your listing"
                    : "Buy Now"}
              </Button>
            </div>
            {isOwnListing && (
              <p className="mt-3 text-[11px] text-muted-foreground">
                You cannot purchase your own listing.
              </p>
            )}
          </aside>
        </div>
      </div>

      {checkoutOpen && (
        <div
          className="fixed inset-0 z-80 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCheckoutOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-3xl bg-paper p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-olive">Confirm purchase</p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight">
                  Order {item.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="rounded-full border border-ink/10 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleBuyNow}>
              <label className="form-label">
                Shipping address
                <textarea
                  className="form-control min-h-24"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House, road, area, city, postal code…"
                />
              </label>
              <label className="form-label">
                Contact number
                <input
                  className="form-control"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </label>
              <label className="form-label">
                Notes{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
                <input
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions for the seller"
                />
              </label>

              <div className="rounded-2xl bg-forest p-5 text-white">
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>Order total</span>
                  <span>No platform fee</span>
                </div>
                <p className="mt-2 font-heading text-3xl font-extrabold text-lime">
                  {formatMoney(item.price)}
                </p>
              </div>

              <Button
                type="submit"
                disabled={busy}
                className="btn-dark h-12 w-full rounded-xl"
              >
                {busy ? "Creating order…" : "Proceed to Payment"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
