"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CreditCard, ShieldCheck, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession, authClient } from "@/lib/auth-client";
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

export default function PaymentPage() {
  const params = useParams<{ bookingId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const loadBooking = useCallback(async () => {
    const result = await apiFetch<{ booking: Booking }>(
      `/api/customer/rentals/${params.bookingId}`,
    );
    setBooking(result.booking);
  }, [params.bookingId]);

  useEffect(() => {
    if (isPending || !session) return;

    const paid = searchParams.get("paid");
    const sessionId = searchParams.get("session_id");
    const canceled = searchParams.get("canceled");

    if (canceled === "true") {
      toast.error("Payment was canceled.");
    }

    const run = async () => {
      try {
        if (paid === "true" && sessionId) {
          await apiFetch(`/api/payments/confirm`, {
            method: "POST",
            body:{
              bookingId: params.bookingId,
              sessionId,
            },
          });
          toast.success("Payment completed!");
        }
        await loadBooking();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load or confirm payment.",
        );
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [isPending, session, params.bookingId, searchParams, loadBooking]);


  const handlePayNow = async () => {
  if (!booking) return;
  try {
    setPaying(true);

    const { data: tokenData, error: tokenError } = await authClient.token();
    if (tokenError || !tokenData?.token) {
      throw new Error("Your session expired. Please sign in again.");
    }

    const res = await fetch("/api/checkout_sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenData.token}`,
      },
      body: JSON.stringify({ bookingId: booking.id }),
    });

    const data: { url?: string; error?: string } = await res.json();
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Could not start checkout.");
    }

    window.location.href = data.url;
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Payment failed to start.",
    );
    setPaying(false);
  }
};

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

  const isPaid = booking.paymentStatus === "paid";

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
              Payment step · Test checkout
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.06em] sm:text-4xl">
              {isPaid ? "Payment received." : "Complete your rental payment."}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/65">
              {isPaid
                ? "Your payment has been recorded for this rental request."
                : "Proceed to Stripe test checkout to complete payment for your booking."}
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
                    Stripe Test Mode Checkout
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    Use test card details on the Stripe checkout page to test
                    successful payment.
                  </p>
                </div>
              </div>
            </div>
            <Button
              onClick={handlePayNow}
              disabled={paying || isPaid}
              className="btn-dark mt-6 h-12 w-full rounded-xl disabled:opacity-65"
            >
              <CreditCard size={16} />
              {isPaid
                ? "Already Paid"
                : paying
                  ? "Redirecting to Stripe..."
                  : "Pay with Stripe"}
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