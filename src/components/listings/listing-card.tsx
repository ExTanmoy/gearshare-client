"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye, Heart, MapPin, Star } from "lucide-react";
import { formatMoney, titleCase } from "@/lib/api";
import type { Listing } from "@/lib/types";

export function ListingCard({
  item,
  index = 0,
  wishlisted = false,
  onToggleWishlist,
}: {
  item: Listing;
  index?: number;
  wishlisted?: boolean;
  onToggleWishlist?: (listingId: string) => void;
}) {
  const imageUrl =
    item.images?.[0] ||
    item.primaryImage ||
    "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1000&q=80";

  return (
    <article
      className="equipment-card group"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[1.32/1] w-full overflow-hidden bg-sand">
        <Link href={`/listings/${item.id}`} className="block h-full w-full">
          <Image
            src={imageUrl}
            alt={item.title}
            unoptimized
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
          />
        </Link>
        <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full bg-paper/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-forest">
          {item.categoryName || "Gear"}
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3.5 rounded-full bg-forest/85 px-2.5 py-1 text-[10px] font-bold capitalize text-lime">
          {titleCase(item.condition)}
        </span>
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(item.id);
            }}
            aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
            className={`absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-full shadow-sm transition-colors ${
              wishlisted
                ? "bg-forest text-lime"
                : "bg-paper/95 text-forest hover:bg-lime"
            }`}
          >
            <Heart size={15} fill={wishlisted ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 flex items-start justify-between gap-3">
          <Link href={`/listings/${item.id}`} className="min-w-0 flex-1">
            <h3 className="line-clamp-2 font-heading text-[18px] font-extrabold leading-snug tracking-[-0.03em] text-ink transition-colors group-hover:text-olive">
              {item.title}
            </h3>
          </Link>
          <span className="shrink-0 text-right text-sm font-extrabold text-forest">
            {formatMoney(item.price)}
          </span>
        </div>

        {item.description && (
          <p className="mb-3 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {item.description}
          </p>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin size={13} />
            {item.location}
          </span>
          <span className="flex items-center gap-1">
            <Eye size={13} />
            {item.views || 0}
          </span>
          {Boolean(item.reviewCount) && (
            <span className="flex items-center gap-1 font-bold text-olive">
              <Star size={12} fill="currentColor" />
              {item.rating?.toFixed(1)} ({item.reviewCount})
            </span>
          )}
        </div>

        <Link
          href={`/listings/${item.id}`}
          className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-forest transition-colors hover:text-olive"
        >
          View Details
          <span className="grid size-8 place-items-center rounded-full bg-forest text-lime transition-transform group-hover:translate-x-1">
            <ArrowUpRight size={15} />
          </span>
        </Link>
      </div>
    </article>
  );
}
