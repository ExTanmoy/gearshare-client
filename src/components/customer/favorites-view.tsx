"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { apiFetch, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";

type Equipment = {
  id: string;
  name: string;
  category: string;
  location: string;
  price: number;
  rentalType: string;
  image: string;
  status: string;
};
type Favorite = { id: string; equipment: Equipment };

function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const style = ["approved", "completed", "confirmed", "active", "paid"].includes(key)
    ? "status-success"
    : ["pending", "not_configured", "awaiting_payment"].includes(key)
      ? "status-warning"
      : ["rejected", "cancelled", "suspended", "failed"].includes(key)
        ? "status-danger"
        : "status-neutral";
  return <span className={`status-pill ${style}`}>{titleCase(status)}</span>;
}

export function FavoritesView() {
  const [items, setItems] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() =>
    apiFetch<{ items: Favorite[] }>("/api/customer/favorites")
      .then((result) => setItems(result.items))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false)), []);

  useEffect(() => { void load(); }, [load]);

  async function remove(id: string) {
    try {
      await apiFetch(`/api/customer/favorites/${id}`, { method: "DELETE" });
      toast.success("Removed from favorites.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove favorite.");
    }
  }

  return (
    <section className="space-y-7">
      <div>
        <p className="eyebrow text-olive">Customer workspace</p>
        <h1 className="page-title mt-2">Your favorites.</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          A shortlist of the equipment you may want to rent next.
        </p>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Equipment</th><th>Location</th><th>Rate</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(({ id, equipment }) => (
                <tr key={id}>
                  <td>
                    <div className="flex min-w-[210px] items-center gap-3">
                      <div className="relative size-12 overflow-hidden rounded-xl bg-sand">
                        <Image src={equipment.image} alt={equipment.name} fill sizes="48px" className="object-cover" />
                      </div>
                      <div><p className="font-bold text-ink">{equipment.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{equipment.category}</p></div>
                    </div>
                  </td>
                  <td>{equipment.location}</td>
                  <td><strong>{formatMoney(equipment.price)}</strong><span className="block text-[10px] text-muted-foreground">/{equipment.rentalType}</span></td>
                  <td><StatusPill status={equipment.status} /></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Link href={`/equipment/${equipment.id}`} className="text-xs font-bold text-forest hover:underline">View details</Link>
                      <button onClick={() => remove(equipment.id)} className="table-icon text-red-600" title="Remove favorite"><Heart size={15} fill="currentColor" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <div className="p-10 text-center text-xs text-muted-foreground"><LoaderCircle className="mr-2 inline animate-spin" size={15} /> Loading your data…</div>}
          {!loading && items.length === 0 && <div className="px-6 py-14 text-center text-sm text-muted-foreground">No favorites saved yet. Explore equipment and save something useful.</div>}
        </div>
      </div>
    </section>
  );
}
