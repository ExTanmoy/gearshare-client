"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CreditCard, ShieldCheck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";

type Booking = {
  id: string;
  equipmentName: string;
  startDate: string;
  endDate: string;
  quantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
};

export default function PaymentPlaceholderPage() {
  const params = useParams<{ bookingId: string }>();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending || !session) return;
    apiFetch<{ booking: Booking }>(`/api/customer/rentals/${params.bookingId}`)
      .then((result) => setBooking(result.booking))
      .catch((error) =>
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load rental request.",
        ),
      )
      .finally(() => setLoading(false));
  }, [isPending, session, params.bookingId]);

  if (isPending || (session && loading))
    return (
      <div className="container-shell py-24">
        <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  if (!session)
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">
          Sign in to view this payment request.
        </h1>
        <Button
          onClick={() => router.push("/login")}
          className="btn-dark mt-6 rounded-full"
        >
          Sign in
        </Button>
      </div>
    );
  if (session.user.role !== "customer")
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">
          This payment view is for customers only.
        </h1>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex text-sm font-bold text-forest"
        >
          Back to your dashboard
        </Link>
      </div>
    );
  if (!booking)
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Rental request not found.</h1>
        <Link
          href="/dashboard/customer/rentals"
          className="mt-5 inline-flex text-sm font-bold text-forest"
        >
          Back to my rentals
        </Link>
      </div>
    );

  return (
    <main className="bg-paper py-16 sm:py-24">
      <div className="container-shell max-w-3xl">
        <Link
          href="/dashboard/customer/rentals"
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-forest"
        >
          <ArrowLeft size={15} /> Back to my rentals
        </Link>
        <section className="overflow-hidden rounded-[28px] border border-ink/10 bg-white shadow-card">
          <div className="bg-forest px-7 py-9 text-white sm:px-10">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-lime text-forest">
              <WalletCards size={23} />
            </span>
            <p className="eyebrow mt-6 text-lime">
              Payment step · Integration placeholder
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.06em] sm:text-4xl">
              Your booking is saved.
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/65">
              Your rental request has been recorded. Online checkout is not
              enabled in this build, so no money has been charged.
            </p>
          </div>
          <div className="p-7 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
              <div>
                <p className="eyebrow text-olive">Rental summary</p>
                <h2 className="mt-2 font-heading text-xl font-extrabold">
                  {booking.equipmentName}
                </h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatDate(booking.startDate)} –{" "}
                  {formatDate(booking.endDate)} · {booking.quantity} unit(s)
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Amount due
                </p>
                <p className="mt-1 font-heading text-2xl font-extrabold text-forest">
                  {formatMoney(booking.totalAmount)}
                </p>
              </div>
            </div>
            <div className="grid gap-3 py-6 sm:grid-cols-2">
              <div className="rounded-xl bg-sand p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Payment status
                </p>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {titleCase(booking.paymentStatus)}
                </p>
              </div>
              <div className="rounded-xl bg-sand p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Booking status
                </p>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {titleCase(booking.bookingStatus)}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-dashed border-olive/40 bg-[#f8faf3] p-5">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lime/60 text-forest">
                  <ShieldCheck size={19} />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-forest">
                    Payment gateway will be connected here
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    Stripe has intentionally been left out. The booking and
                    payment placeholder records already exist. Implement the
                    checkout session and verified webhook in{" "}
                    <code>POST /api/payments/checkout</code> when you are ready.
                  </p>
                </div>
              </div>
            </div>
            <Button
              disabled
              className="btn-dark mt-6 h-12 w-full rounded-xl opacity-65"
            >
              <CreditCard size={16} /> Online payment is not available yet
            </Button>
            <Link
              href="/dashboard/customer/rentals"
              className="mt-5 block text-center text-xs font-extrabold text-forest hover:underline"
            >
              View all rental requests
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
