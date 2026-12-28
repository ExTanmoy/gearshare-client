"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

type VerifyResponse = {
  verified?: boolean;
  alreadyPaid?: boolean;
  paymentStatus?: string;
  orderStatus?: string;
  stripeStatus?: string;
  message?: string;
};

const MAX_POLLS = 4;
const POLL_DELAY_MS = 2500;

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-shell py-24 text-center text-sm text-muted-foreground">
          Checking payment status…
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const sessionId = searchParams.get("session_id") || "";
  const orderId = searchParams.get("order_id") || "";

  const [state, setState] = useState<
    "verifying" | "paid" | "pending" | "expired" | "error"
  >("verifying");
  const [message, setMessage] = useState("Verifying your payment securely with Stripe…");
  const [pollCount, setPollCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const verifyPayment = useCallback(
    async (startAttempt = 0, showSpinner = true) => {
      if (!orderId || !sessionId) {
        setState("error");
        setMessage("Missing order or Stripe session reference in return URL.");
        return;
      }

      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const scheduleNext = (nextAttempt: number) => {
        setPollCount(nextAttempt);
        timerRef.current = setTimeout(async () => {
          await runCheck(nextAttempt, true);
        }, POLL_DELAY_MS);
      };

      const runCheck = async (attempt: number, spin: boolean) => {
        if (spin) setState("verifying");
        try {
          const res = await apiFetch<VerifyResponse>("/api/payments/verify", {
            method: "POST",
            body: { orderId, sessionId },
          });

          if (res.verified || res.paymentStatus === "paid") {
            setState("paid");
            setMessage(
              res.alreadyPaid
                ? "Your payment was already verified and confirmed."
                : "Payment verified! Your order is confirmed and the seller has been notified.",
            );
            return;
          }

          if (res.stripeStatus === "expired") {
            setState("expired");
            setMessage(
              res.message || "This Checkout session expired. You can retry payment from your order page.",
            );
            return;
          }

          // Pending / incomplete — bounded polling stops when max attempts reached
          setState("pending");
          setMessage(
            res.message || "Stripe has not reported payment completion yet.",
          );
          if (attempt < MAX_POLLS) {
            scheduleNext(attempt + 1);
          }
        } catch (err) {
          // Never log user out or clear tokens on verification errors
          setState("error");
          setMessage(
            err instanceof Error
              ? err.message
              : "We could not verify payment right now due to a network error. Please retry.",
          );
        }
      };

      await runCheck(startAttempt, showSpinner);
    },
    [orderId, sessionId],
  );

  useEffect(() => {
    if (isPending || !session) return;
    timerRef.current = setTimeout(() => {
      void verifyPayment(0, false);
    }, 0);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPending, session, verifyPayment]);

  return (
    <main className="bg-paper py-20">
      <div className="container-shell max-w-xl">
        <div className="rounded-[28px] border border-ink/10 bg-white p-8 text-center shadow-card sm:p-12">
          {isPending ? (
            <>
              <LoaderCircle className="mx-auto animate-spin text-olive" size={32} />
              <h1 className="mt-6 font-heading text-2xl font-extrabold text-forest">
                Loading your session…
              </h1>
            </>
          ) : !session ? (
            <>
              <AlertTriangle className="mx-auto text-olive" size={32} />
              <h1 className="mt-6 font-heading text-2xl font-extrabold text-forest">
                Sign in to confirm your order.
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Your session is required to verify payment safely on the server.
              </p>
              <Link
                href={`/login?next=${encodeURIComponent(
                  `/success?order_id=${orderId}&session_id=${sessionId}`,
                )}`}
                className="btn-dark mt-7 inline-flex h-11 items-center rounded-full px-7 text-xs font-bold"
              >
                Sign in
              </Link>
            </>
          ) : state === "verifying" ? (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-sand text-forest">
                <LoaderCircle className="animate-spin" size={26} />
              </span>
              <h1 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-forest">
                Verifying payment…
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{message}</p>
            </>
          ) : state === "paid" ? (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-lime text-forest">
                <CheckCircle2 size={28} />
              </span>
              <h1 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-forest">
                Payment successful.
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{message}</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                {orderId && (
                  <Link
                    href={`/dashboard/customer/orders/${orderId}`}
                    className="btn-dark inline-flex h-12 items-center rounded-full px-7 text-xs font-bold"
                  >
                    View Order &amp; Receipt
                  </Link>
                )}
                <Link
                  href="/dashboard/customer/orders"
                  className="inline-flex h-12 items-center rounded-full border border-ink/15 px-7 text-xs font-bold text-ink hover:bg-sand"
                >
                  My Orders
                </Link>
              </div>
            </>
          ) : (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff8e6] text-[#9b6a12]">
                <AlertTriangle size={28} />
              </span>
              <h1 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-forest">
                {state === "expired"
                  ? "Session expired."
                  : state === "pending"
                    ? "Payment still pending."
                    : "Verification paused."}
              </h1>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {message}
              </p>
              {state === "pending" && pollCount > 0 && pollCount <= MAX_POLLS && (
                <p className="mt-2 text-xs text-olive">
                  Check {pollCount} of {MAX_POLLS}…
                </p>
              )}
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  onClick={() => void verifyPayment(0)}
                  className="btn-dark h-11 rounded-full px-6"
                >
                  <RefreshCw size={15} /> Retry Verification
                </Button>
                {orderId && (
                  <Link
                    href={`/payment/${orderId}`}
                    className="inline-flex h-11 items-center rounded-full border border-ink/15 px-6 text-xs font-bold text-ink hover:bg-sand"
                  >
                    Return to Payment
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
