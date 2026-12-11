"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { formatMoney } from "@/lib/api";

export type EquipmentItem = {
  id: string;
  name: string;
  category: string;
  location: string;
  price: number;
  rentalType: string;
  image: string;
  status?: string;
  availableQuantity?: number;
  isAvailable?: boolean;
};

export function EquipmentCard({
  item,
  index = 0,
}: {
  item: EquipmentItem;
  index?: number;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const available = item.isAvailable ?? Number(item.availableQuantity ?? 1) > 0;

  function openDetails() {
    router.push(
      session
        ? `/equipment/${item.id}`
        : `/login?next=${encodeURIComponent(`/equipment/${item.id}`)}`,
    );
  }

  return (
    <article
      className="equipment-card group"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <button
        type="button"
        onClick={openDetails}
        className="relative block aspect-[1.32/1] w-full overflow-hidden bg-sand text-left"
      >
        <Image
          src={
            item.image ||
            "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=1000&q=80"
          }
          alt={item.name}
          unoptimized
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-paper/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-forest">
          {item.category}
        </span>
        <span
          className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-bold ${available ? "bg-lime text-forest" : "bg-white/90 text-muted-foreground"}`}
        >
          {available ? "Available" : "Booked"}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 className="font-heading text-[19px] font-extrabold leading-snug tracking-[-0.04em] text-ink">
            {item.name}
          </h3>
          <span className="shrink-0 text-right text-sm font-extrabold text-forest">
            {formatMoney(item.price)}
            <span className="block text-[10px] font-medium text-muted-foreground">
              /{item.rentalType}
            </span>
          </span>
        </div>
        <p className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin size={14} />
          {item.location}
        </p>
        <button
          type="button"
          onClick={openDetails}
          className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-forest transition-colors hover:text-olive"
        >
          View details{" "}
          <span className="grid size-8 place-items-center rounded-full bg-forest text-lime transition-transform group-hover:translate-x-1">
            <ArrowUpRight size={16} />
          </span>
        </button>
      </div>
    </article>
  );
}
