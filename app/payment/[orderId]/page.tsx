"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { Order } from "@/lib/types";

type CheckoutSessionResponse = {
  orderId: string;
  sessionId: string;
  url: string | null;
  alreadyPaid?: boolean;
};

type PaymentStatusResponse = {
  verified?: boolean;
  alreadyPaid?: boolean;
  paymentStatus: string;
  orderStatus: string;
  stripeStatus?: string;
  message?: string;
};

export default function PaymentPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const canceled = searchParams.get("canceled") === "true";

  const loadOrderAndSync = useCallback(
    async (verifySessionId?: string | null) => {
      setErrorMessage("");
      try {
        if (verifySessionId) {
          const verifyRes = await apiFetch<PaymentStatusResponse>(
            "/api/payments/verify",
            {
              method: "POST",
              body: {
                orderId: params.orderId,
                sessionId: verifySessionId,
              },
            },
          );
          if (verifyRes.verified || verifyRes.paymentStatus === "paid") {
            setStatusMessage("Payment verified and confirmed.");
            toast.success("Payment confirmed! Your order is now confirmed.");
          } else if (verifyRes.message) {
            setStatusMessage(verifyRes.message);
          }
        } else {
          // Sync pending Stripe status without webhooks
          const statusRes = await apiFetch<PaymentStatusResponse>(
            `/api/payments/status/${params.orderId}`,
          );
          if (statusRes.stripeStatus === "expired") {
            setStatusMessage("Previous Checkout session expired. You can safely retry payment below.");
          } else if (statusRes.stripeStatus === "sync_unavailable" && statusRes.message) {
            setErrorMessage(statusRes.message);
          }
        }
      } catch (err) {
        // Keep session intact & allow retry on transient network/Stripe errors
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not verify payment status right now. Please retry.",
        );
      }

      try {
        const result = await apiFetch<{ order: Order }>(
          `/api/orders/${params.orderId}`,
        );
        setOrder(result.order);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Could not load order details.",
        );
      }
    },
    [params.orderId],
  );

  useEffect(() => {
    if (isPending || !session) return;

    const paid = searchParams.get("paid");
    const sessionId = searchParams.get("session_id");

    let active = true;
    const run = async () => {
      await loadOrderAndSync(paid === "true" && sessionId ? sessionId : null);
      if (active) setLoading(false);
    };
    void run();
    return () => {
      active = false;
    };
  }, [isPending, session, searchParams, loadOrderAndSync]);

  async function handleCheckStatus() {
    setChecking(true);
    await loadOrderAndSync(searchParams.get("session_id"));
    setChecking(false);
  }

  async function handlePayNow() {
    if (!order) return;
    try {
      setPaying(true);
      setErrorMessage("");
      const data = await apiFetch<CheckoutSessionResponse>(
        "/api/payments/checkout-session",
        {
          method: "POST",
          body: { orderId: order.id },
        },
      );

      if (data.alreadyPaid) {
        toast.success("This order is already paid!");
        await loadOrderAndSync();
        setPaying(false);
        return;
      }

      if (!data.url) {
        throw new Error("Could not start Stripe Checkout.");
      }

      window.location.href = data.url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment failed to start.";
      setErrorMessage(msg);
      toast.error(msg);
      setPaying(false);
    }
  }

  if (isPending || (session && loading)) {
    return (
      <div className="container-shell py-24">
        <div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Sign in to complete payment.</h1>
        <Button onClick={() => router.push(`/login?next=${encodeURIComponent(`/payment/${params.orderId}`)}`)} className="btn-dark mt-6 rounded-full">
          Sign in
        </Button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-shell py-24 text-center">
        <h1 className="section-heading">Order not found.</h1>
        {errorMessage && (
          <p className="mx-auto mt-3 max-w-md text-xs text-red-600">{errorMessage}</p>
        )}
        <Link
          href="/dashboard/customer/orders"
          className="mt-5 inline-flex text-sm font-bold text-forest hover:underline"
        >
          Back to my orders
        </Link>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const isEligible = !isPaid && !["cancelled", "refunded"].includes(order.status);

  return (
    <main className="bg-paper py-16 sm:py-24">
      <div className="container-shell max-w-3xl">
        <Link
          href={`/dashboard/customer/orders/${order.id}`}
          className="mb-8 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-forest"
        >
          <ArrowLeft size={15} /> Back to order details
        </Link>

        {canceled && !isPaid && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#e7cb85] bg-[#fff8e6] px-5 py-4 text-xs text-[#7c5612]">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-extrabold">Checkout was cancelled.</p>
              <p className="mt-1 leading-5">
                No payment was captured and your account remains signed in. Your
                order is still pending — you can retry payment anytime below
                without creating a duplicate order.
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-700">
            <p className="leading-5">{errorMessage}</p>
            <button
              type="button"
              onClick={handleCheckStatus}
              disabled={checking}
              className="shrink-0 font-extrabold underline"
            >
              Retry
            </button>
          </div>
        )}

        {statusMessage && !errorMessage && (
          <div className="mb-6 rounded-2xl border border-olive/25 bg-lime/25 px-5 py-4 text-xs font-semibold text-forest">
            {statusMessage}
          </div>
        )}

        <section className="overflow-hidden rounded-[28px] border border-ink/10 bg-white shadow-card">
          <div className="bg-forest px-7 py-9 text-white sm:px-10">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-lime text-forest">
              {isPaid ? <CheckCircle2 size={24} /> : <WalletCards size={23} />}
            </span>
            <p className="eyebrow mt-6 text-lime">Stripe secure checkout</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.06em] sm:text-4xl">
              {isPaid ? "Payment verified." : "Complete your order payment."}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/65">
              {isPaid
                ? "Your payment has been verified directly with Stripe and recorded. The seller has been notified."
                : "Proceed to Stripe Checkout to pay securely. Pricing, ownership, and payment verification are all enforced on the server."}
            </p>
          </div>
          <div className="p-7 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-6">
              <div>
                <p className="eyebrow text-olive">Order #{order.id.slice(-8).toUpperCase()}</p>
                <h2 className="mt-2 font-heading text-xl font-extrabold">
                  {order.listingTitle}
                </h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  Ship to: {order.shippingAddress}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Total due
                </p>
                <p className="mt-1 font-heading text-2xl font-extrabold text-forest">
                  {formatMoney(order.amount)}
                </p>
              </div>
            </div>

            <div className="grid gap-3 py-6 sm:grid-cols-2">
              <div className="rounded-xl bg-sand p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Payment status
                </p>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {titleCase(order.paymentStatus)}
                </p>
              </div>
              <div className="rounded-xl bg-sand p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Order status
                </p>
                <p className="mt-2 text-sm font-extrabold text-forest">
                  {titleCase(order.status)}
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
                    Server-side Stripe verification
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    Amounts, currency, metadata, and customer ownership are verified directly against Stripe API with idempotent database updates.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                onClick={handlePayNow}
                disabled={paying || !isEligible}
                className="btn-dark h-12 flex-1 rounded-xl disabled:opacity-65"
              >
                <CreditCard size={16} />
                {isPaid
                  ? "Already Paid"
                  : !isEligible
                    ? "Order Not Eligible"
                    : paying
                      ? "Redirecting to Stripe…"
                      : canceled
                        ? "Retry Payment with Stripe"
                        : "Pay with Stripe"}
              </Button>
              {!isPaid && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCheckStatus}
                  disabled={checking}
                  className="h-12 rounded-xl px-5"
                >
                  <RefreshCw size={15} className={checking ? "animate-spin" : ""} />
                  Check Status
                </Button>
              )}
            </div>

            <Link
              href={`/dashboard/customer/orders/${order.id}`}
              className="mt-5 block text-center text-xs font-extrabold text-forest hover:underline"
            >
              View order details &amp; receipt
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
