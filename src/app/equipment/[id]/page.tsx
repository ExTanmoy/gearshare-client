"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Heart, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "@/lib/toast";
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatMoney, titleCase } from "@/lib/api";
import { Button } from "@/components/ui/button";
import type { EquipmentItem } from "@/components/equipment/equipment-card";

type EquipmentDetail = EquipmentItem & {
  description: string;
  terms: string;
  quantity: number;
  condition: string;
  brand: string;
  model: string;
  owner?: { name: string; email: string; image?: string };
};

export default function EquipmentDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [item, setItem] = useState<EquipmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isPending || !session) return;
    apiFetch<{ item: EquipmentDetail }>(`/api/equipment/${params.id}`)
      .then((result) => setItem(result.item))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, [params.id, session, isPending]);

  const estimate = useMemo(() => {
    if (!item || !startDate || !endDate) return 0;
    const days = Math.max(
      1,
      Math.floor(
        (new Date(endDate).getTime() - new Date(startDate).getTime()) /
          86400000,
      ) + 1,
    );
    const periods =
      item.rentalType === "weekly"
        ? Math.ceil(days / 7)
        : item.rentalType === "monthly"
          ? Math.ceil(days / 30)
          : days;
    return periods * item.price * quantity;
  }, [item, startDate, endDate, quantity]);

  async function saveFavorite() {
    try {
      await apiFetch(`/api/customer/favorites/${params.id}`, {
        method: "POST",
      });
      toast.success("Added to your favorites.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save this item.",
      );
    }
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!startDate || !endDate) return toast.error("Choose your rental dates.");
    setBusy(true);
    try {
      const result = await apiFetch<{
        booking: { id: string };
        payment: { message: string };
      }>("/api/customer/rentals", {
        method: "POST",
        body: {
          equipmentId: params.id,
          startDate,
          endDate,
          quantity,
          contactNumber,
          deliveryAddress,
          notes,
        },
      });
      toast.success("Rental request saved. Payment is not enabled yet.");
      setBookingOpen(false);
      router.push(`/payment/${result.booking.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your rental request.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (isPending || (Boolean(session) && loading))
    return (
      <div className="container-shell py-20">
        <div className="h-120 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  if (!session)
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Sign in to see equipment details.</h1>
        <Button
          onClick={() => router.push(`/login?next=/equipment/${params.id}`)}
          className="btn-dark mt-6 rounded-full"
        >
          Sign in to continue
        </Button>
      </div>
    );
  if (!item)
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Equipment not found.</h1>
        <Button
          onClick={() => router.push("/equipment")}
          variant="outline"
          className="mt-6 rounded-full"
        >
          Back to equipment
        </Button>
      </div>
    );

  return (
    <div className="bg-paper pb-20">
      <div className="container-shell pt-8">
        <button
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-forest"
        >
          <ArrowLeft size={15} /> Back to equipment
        </button>
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="relative aspect-[1.15/1] overflow-hidden rounded-[28px] bg-sand">
              <Image
                src={item.image}
                alt={item.name}
                unoptimized
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
            <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
              <p className="eyebrow text-olive">About this equipment</p>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
                {item.description}
              </p>
              <div className="mt-7 grid grid-cols-2 gap-5 border-t border-ink/10 pt-6 sm:grid-cols-3">
                {[
                  ["Condition", item.condition],
                  ["Brand", item.brand || "Not specified"],
                  ["Model", item.model || "Not specified"],
                  ["Stock", `${item.quantity} units`],
                  ["Rental type", titleCase(item.rentalType)],
                  ["Category", item.category],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-ink/10 bg-white p-6">
              <p className="eyebrow text-olive">Rental terms</p>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {item.terms ||
                  "Please coordinate collection, safe operation and return conditions with the equipment owner."}
              </p>
            </div>
          </div>
          <aside className="h-fit rounded-[26px] border border-ink/10 bg-white p-6 sm:p-8">
            <span className="inline-flex rounded-full bg-lime/40 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-forest">
              {item.category}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight tracking-[-0.06em]">
              {item.name}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin size={15} /> {item.location}
            </p>
            <div className="my-7 border-y border-ink/10 py-6">
              <p className="font-heading text-3xl font-extrabold tracking-[-0.06em] text-forest">
                {formatMoney(item.price)}
                <span className="ml-2 text-xs font-medium text-muted-foreground">
                  / {item.rentalType}
                </span>
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Final total is calculated from rental duration and quantity.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-sand p-4">
              <span className="grid size-10 place-items-center rounded-full bg-white text-forest">
                <UserRound size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Listed by
                </p>
                <p className="mt-0.5 truncate text-sm font-extrabold">
                  {item.owner?.name || "Gearshare owner"}
                </p>
              </div>
              <ShieldCheck size={19} className="text-olive" />
            </div>
            <div className="mt-6 flex gap-3">
              {session.user.role === "customer" && (
                <Button
                  onClick={saveFavorite}
                  variant="outline"
                  className="h-12 flex-1 rounded-xl border-ink/15"
                >
                  <Heart size={16} /> Save
                </Button>
              )}
              <Button
                onClick={() => setBookingOpen(true)}
                disabled={
                  session.user.role !== "customer" ||
                  (item.availableQuantity !== undefined &&
                    item.availableQuantity < 1)
                }
                className={`btn-dark h-12 rounded-xl ${session.user.role === "customer" ? "flex-[1.5]" : "w-full"}`}
              >
                Book equipment
              </Button>
            </div>
            {session.user.role !== "customer" && (
              <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                Only Customer accounts can make rental requests.
              </p>
            )}
          </aside>
        </div>
      </div>

      {bookingOpen && (
        <div
          className="fixed inset-0 z-80 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setBookingOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-olive">Rental request</p>
                <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight">
                  Book {item.name}
                </h2>
              </div>
              <button
                onClick={() => setBookingOpen(false)}
                className="rounded-full border border-ink/10 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
            <form className="mt-6 space-y-4" onSubmit={submitBooking}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="form-label">
                  Rental start date
                  <input
                    className="form-control"
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    required
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                </label>
                <label className="form-label">
                  Rental end date
                  <input
                    className="form-control"
                    type="date"
                    min={startDate || new Date().toISOString().slice(0, 10)}
                    required
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                  />
                </label>
              </div>
              <label className="form-label">
                Required quantity
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  max={item.quantity}
                  required
                  value={quantity}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                />
              </label>
              <label className="form-label">
                Contact number
                <input
                  className="form-control"
                  required
                  value={contactNumber}
                  onChange={(event) => setContactNumber(event.target.value)}
                  placeholder="Your phone number"
                />
              </label>
              <label className="form-label">
                Delivery address
                <textarea
                  className="form-control min-h-20"
                  required
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="Where should the equipment be delivered?"
                />
              </label>
              <label className="form-label">
                Additional notes{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
                <textarea
                  className="form-control min-h-20"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Anything the owner should know?"
                />
              </label>
              <div className="rounded-2xl bg-forest p-5 text-white">
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>Estimated rental total</span>
                  <span>{item.rentalType} rate × quantity</span>
                </div>
                <p className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.06em] text-lime">
                  {formatMoney(estimate)}
                </p>
                <p className="mt-2 text-[10px] leading-5 text-white/50">
                  Payment is not enabled in this build. The request will be
                  saved with a payment placeholder.
                </p>
              </div>
              <Button
                type="submit"
                disabled={busy}
                className="btn-dark h-12 w-full rounded-xl"
              >
                {busy ? "Saving request…" : "Confirm rental request"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
