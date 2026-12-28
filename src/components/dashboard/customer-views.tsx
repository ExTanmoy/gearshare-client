"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Heart,
  Package,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { Order, OwnerApplication, Review, WishlistEntry } from "@/lib/types";
import { ConfirmDialog, Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

type CustomerAnalytics = {
  totalOrders: number;
  deliveredOrders: number;
  wishlistCount: number;
  reviewsWritten: number;
  totalSpent: number;
  recentOrders: Order[];
  recentReviews: Review[];
};

export function CustomerOverviewView() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ analytics: CustomerAnalytics }>("/api/dashboard/customer")
      .then((res) => setData(res.analytics))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-sand" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow="Customer dashboard"
        title="My overview."
        description="Track your orders, total spending, saved items, and recent reviews."
        action={
          <Link
            href="/dashboard/become-owner"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            <Store size={15} /> Become an Owner
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Orders</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest">
              <ClipboardList size={18} />
            </span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-ink">
            {data.totalOrders || 0}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {data.deliveredOrders || 0} delivered
          </p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Amount Spent</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest">
              <CreditCard size={18} />
            </span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-ink">
            {formatMoney(data.totalSpent || 0)}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">Paid transactions</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Wishlist Count</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest">
              <Heart size={18} />
            </span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-ink">
            {data.wishlistCount || 0}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">Saved listings</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">My Reviews</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest">
              <Star size={18} />
            </span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-ink">
            {data.reviewsWritten || 0}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground">Verified feedback</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold">Recent Orders</h2>
            <Link
              href="/dashboard/customer/orders"
              className="text-xs font-bold text-forest hover:underline"
            >
              View all ↗
            </Link>
          </div>
          {data.recentOrders?.length ? (
            <div className="divide-y divide-ink/10">
              {data.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/customer/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-sand/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {order.listingTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      #{order.id.slice(-6).toUpperCase()} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs font-extrabold text-forest">
                      {formatMoney(order.amount)}
                    </span>
                    <StatusPill status={order.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No orders yet. Explore the marketplace to get started.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold">Recent Reviews</h2>
            <Link
              href="/dashboard/customer/reviews"
              className="text-xs font-bold text-forest hover:underline"
            >
              View all ↗
            </Link>
          </div>
          {data.recentReviews?.length ? (
            <div className="divide-y divide-ink/10">
              {data.recentReviews.map((review) => (
                <div key={review.id} className="py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-olive">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(Math.max(0, 5 - review.rating))}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-ink">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Reviews you leave after delivery will appear here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function CustomerReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ reviews: Review[] }>("/api/reviews/my")
      .then((res) => setReviews(res.reviews || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageIntro
        eyebrow="Buyer workspace"
        title="My reviews."
        description="Verified reviews you submitted for delivered orders. Duplicate reviews are prevented automatically."
      />
      <TableFrame
        loading={loading}
        count={reviews.length}
        empty="You haven't submitted any reviews yet. Mark an order delivered to leave feedback."
      >
        <thead>
          <tr>
            <th>Listing</th>
            <th>Rating</th>
            <th>Comment</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => (
            <tr key={review.id}>
              <td>
                <div className="flex min-w-44 items-center gap-3">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {review.listing?.image && (
                      <Image
                        src={review.listing.image}
                        alt={review.listing.title}
                        unoptimized
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <Link
                    href={`/listings/${review.listingId}`}
                    className="font-bold text-ink hover:underline"
                  >
                    {review.listing?.title || "Listing"}
                  </Link>
                </div>
              </td>
              <td className="whitespace-nowrap font-bold text-olive">
                {"★".repeat(review.rating)} ({review.rating}/5)
              </td>
              <td className="max-w-md text-xs leading-6">{review.comment}</td>
              <td className="whitespace-nowrap">{formatDate(review.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function CustomerOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      apiFetch<{ orders: Order[] }>("/api/orders/my")
        .then((res) => setOrders(res.orders || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const [confirmState, setConfirmState] = useState<{
    id: string;
    action: "cancel" | "deliver";
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  async function cancelOrder(id: string) {
    setConfirmBusy(true);
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      setConfirmState(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel order.");
    } finally {
      setConfirmBusy(false);
    }
  }

  async function markDelivered(id: string) {
    setConfirmBusy(true);
    try {
      await apiFetch(`/api/orders/${id}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered! You can now leave a review.");
      setConfirmState(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    } finally {
      setConfirmBusy(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewOrder) return;
    setBusy(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: { orderId: reviewOrder.id, rating, comment },
      });
      toast.success("Review submitted! Thank you.");
      setReviewOrder(null);
      setRating(5);
      setComment("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Buyer workspace"
        title="My orders."
        description="Track your purchases, complete payments, confirm delivery, and leave reviews."
      />
      <TableFrame
        loading={loading}
        count={orders.length}
        empty="You haven't placed any orders yet. Browse the marketplace to find gear."
      >
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Listing</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="whitespace-nowrap font-mono text-xs font-bold text-forest">
                <Link
                  href={`/dashboard/customer/orders/${order.id}`}
                  className="hover:underline"
                >
                  #{order.id.slice(-8).toUpperCase()}
                </Link>
              </td>
              <td>
                <div className="flex min-w-48 items-center gap-3">
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {order.listingImage && (
                      <Image
                        src={order.listingImage}
                        alt={order.listingTitle}
                        unoptimized
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink">{order.listingTitle}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {order.owner?.businessName || order.owner?.name || "Owner"}
                    </p>
                  </div>
                </div>
              </td>
              <td className="font-bold text-ink">{formatMoney(order.amount)}</td>
              <td>
                <StatusPill status={order.paymentStatus} />
              </td>
              <td>
                <StatusPill status={order.status} />
              </td>
              <td className="whitespace-nowrap">{formatDate(order.createdAt)}</td>
              <td>
                <div className="flex min-w-32 flex-col items-start gap-1.5">
                  <Link
                    href={`/dashboard/customer/orders/${order.id}`}
                    className="text-xs font-extrabold text-forest hover:underline"
                  >
                    Order details
                  </Link>
                  {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
                    <Link
                      href={`/payment/${order.id}`}
                      className="text-xs font-bold text-olive hover:underline"
                    >
                      Pay now ↗
                    </Link>
                  )}
                  {["shipped", "confirmed"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => setConfirmState({ id: order.id, action: "deliver" })}
                      className="text-xs font-bold text-olive hover:underline"
                    >
                      Mark delivered
                    </button>
                  )}
                  {order.status === "delivered" && !order.review && (
                    <button
                      type="button"
                      onClick={() => setReviewOrder(order)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                    >
                      <Star size={12} /> Leave review
                    </button>
                  )}
                  {order.review && (
                    <span className="text-[10px] font-bold text-olive">
                      Reviewed ({order.review.rating}★)
                    </span>
                  )}
                  {order.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => setConfirmState({ id: order.id, action: "cancel" })}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={
          confirmState?.action === "cancel"
            ? "Cancel this pending order?"
            : "Confirm item delivery?"
        }
        description={
          confirmState?.action === "cancel"
            ? "This cancels your unpaid pending order. You can always place a new order later."
            : "Confirm that you have received this item. After confirming, you can leave a verified review."
        }
        confirmLabel={
          confirmState?.action === "cancel" ? "Cancel Order" : "Confirm Delivery"
        }
        destructive={confirmState?.action === "cancel"}
        busy={confirmBusy}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (!confirmState) return;
          if (confirmState.action === "cancel") {
            void cancelOrder(confirmState.id);
          } else {
            void markDelivered(confirmState.id);
          }
        }}
      />

      {reviewOrder && (
        <Modal
          title={`Review ${reviewOrder.listingTitle}`}
          onClose={() => setReviewOrder(null)}
        >
          <form onSubmit={submitReview} className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-ink">Your rating</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`grid size-11 place-items-center rounded-xl border text-lg transition-colors ${
                      value <= rating
                        ? "border-forest bg-lime text-forest"
                        : "border-ink/10 bg-white text-muted-foreground"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <Field label="Comment">
              <textarea
                className="form-control min-h-28"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the item condition, delivery, and seller experience went…"
              />
            </Field>
            <Button
              type="submit"
              disabled={busy}
              className="btn-dark h-12 w-full rounded-xl"
            >
              {busy ? "Submitting…" : "Submit review"}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function CustomerOrderDetailsView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [deliverConfirmOpen, setDeliverConfirmOpen] = useState(false);
  const [deliverBusy, setDeliverBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      apiFetch<{ order: Order }>(`/api/orders/${orderId}`)
        .then((res) => setOrder(res.order))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [orderId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function markDelivered() {
    if (!order) return;
    setDeliverBusy(true);
    try {
      await apiFetch(`/api/orders/${order.id}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered! You can now leave a review.");
      setDeliverConfirmOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    } finally {
      setDeliverBusy(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order) return;
    setBusy(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        body: { orderId: order.id, rating, comment },
      });
      toast.success("Review submitted! Thank you.");
      setReviewOpen(false);
      setRating(5);
      setComment("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setBusy(false);
    }
  }

  function downloadReceipt() {
    if (!order || order.paymentStatus !== "paid") return;
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GearShare Receipt #${order.id.slice(-8).toUpperCase()}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1b2720; max-width: 680px; margin: 40px auto; padding: 32px; border: 1px solid #ddd; border-radius: 12px; }
    .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #172b23; padding-bottom: 16px; }
    .brand { font-size: 24px; font-weight: 800; color: #172b23; }
    .tag { background: #d7f36a; color: #172b23; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin: 24px 0; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #eee; font-size: 14px; }
    .total { font-size: 18px; font-weight: 800; text-align: right; }
    .meta { font-size: 12px; color: #555; line-height: 1.7; }
  </style>
</head>
<body>
  <div class="head">
    <div class="brand">gearshare.</div>
    <span class="tag">Paid Receipt</span>
  </div>
  <p class="meta" style="margin-top:20px;">
    <strong>Order ID:</strong> ${order.id}<br/>
    <strong>Order Date:</strong> ${formatDate(order.createdAt)}<br/>
    <strong>Paid Date:</strong> ${formatDate(order.paidAt || order.updatedAt || order.createdAt)}<br/>
    <strong>Seller:</strong> ${order.owner?.businessName || order.owner?.name || "Verified Owner"}<br/>
    <strong>Shipping Address:</strong> ${order.shippingAddress}
  </p>
  <table>
    <thead><tr><th>Item</th><th>Status</th><th>Amount</th></tr></thead>
    <tbody>
      <tr>
        <td>${order.listingTitle}</td>
        <td>${titleCase(order.status)}</td>
        <td>${formatMoney(order.amount)}</td>
      </tr>
    </tbody>
  </table>
  <p class="total">Total Paid: ${formatMoney(order.amount)}</p>
  <p class="meta" style="margin-top:32px; border-top:1px solid #eee; padding-top:12px;">
    Thank you for trading on GearShare Marketplace.
  </p>
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gearshare-receipt-${order.id.slice(-8).toLowerCase()}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <div className="h-80 animate-pulse rounded-2xl bg-sand" />;
  }

  if (!order) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white p-12 text-center">
        <p className="font-heading text-xl font-extrabold">Order not found.</p>
        <Link
          href="/dashboard/customer/orders"
          className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-forest hover:underline"
        >
          <ArrowLeft size={14} /> Back to My Orders
        </Link>
      </div>
    );
  }

  const timelineSteps = [
    {
      key: "pending",
      label: "Order Placed",
      done: true,
      date: formatDate(order.createdAt),
      icon: Clock,
    },
    {
      key: "confirmed",
      label: "Confirmed & Paid",
      done: ["confirmed", "shipped", "delivered"].includes(order.status) || order.paymentStatus === "paid",
      date: order.paidAt ? formatDate(order.paidAt) : "—",
      icon: CreditCard,
    },
    {
      key: "shipped",
      label: "Shipped by Owner",
      done: ["shipped", "delivered"].includes(order.status),
      date: order.shippedAt ? formatDate(order.shippedAt) : "—",
      icon: Truck,
    },
    {
      key: "delivered",
      label: "Delivered",
      done: order.status === "delivered",
      date: order.deliveredAt ? formatDate(order.deliveredAt) : "—",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/dashboard/customer/orders"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-olive hover:text-forest"
        >
          <ArrowLeft size={14} /> Back to My Orders
        </Link>
        <PageIntro
          eyebrow={`Order #${order.id.slice(-8).toUpperCase()}`}
          title="Order details."
          description={`Placed on ${formatDate(order.createdAt)}. Track fulfillment, confirm delivery, or download your receipt.`}
          action={
            <div className="flex flex-wrap gap-2">
              {order.paymentStatus === "paid" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={downloadReceipt}
                  className="rounded-full"
                >
                  <Download size={15} /> Download Receipt
                </Button>
              )}
              {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
                <Link
                  href={`/payment/${order.id}`}
                  className="btn-dark inline-flex h-10 items-center rounded-full px-5 text-xs font-bold"
                >
                  Pay now ↗
                </Link>
              )}
            </div>
          }
        />
      </div>

      {/* Order Timeline */}
      <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-extrabold">Order Timeline</h2>
          <div className="flex items-center gap-2">
            <StatusPill status={order.paymentStatus} />
            <StatusPill status={order.status} />
          </div>
        </div>
        {["cancelled", "refunded"].includes(order.status) ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-xs font-semibold text-red-700">
            This order is currently marked as <strong>{titleCase(order.status)}</strong>.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-4">
            {timelineSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.key}
                  className={`rounded-2xl border p-4 ${
                    step.done
                      ? "border-olive/30 bg-lime/20 text-forest"
                      : "border-ink/10 bg-sand/40 text-muted-foreground"
                  }`}
                >
                  <span
                    className={`grid size-9 place-items-center rounded-xl ${
                      step.done ? "bg-forest text-lime" : "bg-white text-muted-foreground"
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <p className="mt-3 text-xs font-extrabold">{step.label}</p>
                  <p className="mt-1 text-[10px]">{step.date}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        {/* Listing Details */}
        <div className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8">
          <h2 className="mb-5 font-heading text-xl font-extrabold">Listing Details</h2>
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-sand sm:w-44">
              {order.listingImage ? (
                <Image
                  src={order.listingImage}
                  alt={order.listingTitle}
                  unoptimized
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-muted-foreground">
                  <Package size={24} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-heading text-xl font-extrabold text-ink">
                {order.listingTitle}
              </p>
              <p className="text-lg font-extrabold text-forest">
                {formatMoney(order.amount)}
              </p>
              <p className="text-xs text-muted-foreground">
                Shipping address: <span className="text-ink">{order.shippingAddress}</span>
              </p>
              {order.contactNumber && (
                <p className="text-xs text-muted-foreground">
                  Contact: <span className="text-ink">{order.contactNumber}</span>
                </p>
              )}
              {order.notes && (
                <p className="text-xs text-muted-foreground">
                  Notes: <span className="text-ink">{order.notes}</span>
                </p>
              )}
              {order.listing && (
                <Link
                  href={`/listings/${order.listingId}`}
                  className="mt-2 inline-flex text-xs font-bold text-forest hover:underline"
                >
                  View original listing ↗
                </Link>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3 border-t border-ink/10 pt-5">
            {["shipped", "confirmed"].includes(order.status) && (
              <Button
                type="button"
                onClick={() => setDeliverConfirmOpen(true)}
                className="btn-dark rounded-full"
              >
                <CheckCircle2 size={15} /> Mark as Delivered
              </Button>
            )}
            {order.status === "delivered" && !order.review && (
              <Button
                type="button"
                onClick={() => setReviewOpen(true)}
                className="btn-lime rounded-full"
              >
                <Star size={15} /> Leave Review
              </Button>
            )}
            {order.review && (
              <div className="rounded-xl bg-lime/25 px-4 py-3 text-xs text-forest">
                <p className="font-extrabold">
                  Your review: {"★".repeat(order.review.rating)} ({order.review.rating}/5)
                </p>
                <p className="mt-1">{order.review.comment}</p>
              </div>
            )}
          </div>
        </div>

        {/* Owner Info */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <h2 className="font-heading text-lg font-extrabold">Owner Information</h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-sand font-heading font-extrabold text-forest">
                {order.owner?.profileImage ? (
                  <Image
                    src={order.owner.profileImage}
                    alt={order.owner.name || "Owner"}
                    unoptimized
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  (order.owner?.name || "O").slice(0, 1).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-ink">
                  {order.owner?.businessName || order.owner?.name || "Verified Owner"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {order.owner?.email || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-forest p-6 text-white">
            <p className="eyebrow text-lime">Summary</p>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-white/65">Amount</span>
                <span className="font-extrabold">{formatMoney(order.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/65">Payment</span>
                <span className="font-bold capitalize">{order.paymentStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/65">Order Status</span>
                <span className="font-bold capitalize">{order.status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deliverConfirmOpen}
        title="Confirm item delivery?"
        description="Confirm that you have received this item. After confirming, you can submit a verified review."
        confirmLabel="Confirm Delivery"
        destructive={false}
        busy={deliverBusy}
        onCancel={() => setDeliverConfirmOpen(false)}
        onConfirm={() => void markDelivered()}
      />

      {reviewOpen && (
        <Modal
          title={`Review ${order.listingTitle}`}
          onClose={() => setReviewOpen(false)}
        >
          <form onSubmit={submitReview} className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-ink">Your rating</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`grid size-11 place-items-center rounded-xl border text-lg transition-colors ${
                      value <= rating
                        ? "border-forest bg-lime text-forest"
                        : "border-ink/10 bg-white text-muted-foreground"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <Field label="Comment">
              <textarea
                className="form-control min-h-28"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the item condition, delivery, and seller experience went…"
              />
            </Field>
            <Button
              type="submit"
              disabled={busy}
              className="btn-dark h-12 w-full rounded-xl"
            >
              {busy ? "Submitting…" : "Submit review"}
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function WishlistView() {
  const [items, setItems] = useState<WishlistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      apiFetch<{ items: WishlistEntry[] }>("/api/wishlist")
        .then((res) => setItems(res.items || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(listingId: string) {
    try {
      await apiFetch(`/api/wishlist/${listingId}`, { method: "DELETE" });
      toast.success("Removed from wishlist.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove item.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Buyer workspace"
        title="My wishlist."
        description="Listings you saved to review or purchase later."
      />
      <TableFrame
        loading={loading}
        count={items.length}
        empty="Your wishlist is empty. Save listings from the marketplace to keep track of them."
      >
        <thead>
          <tr>
            <th>Listing</th>
            <th>Condition</th>
            <th>Location</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((entry) => (
            <tr key={entry.id}>
              <td>
                <div className="flex min-w-52 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {entry.listing.images?.[0] && (
                      <Image
                        src={entry.listing.images[0]}
                        alt={entry.listing.title}
                        unoptimized
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="font-bold text-ink">{entry.listing.title}</p>
                </div>
              </td>
              <td>{titleCase(entry.listing.condition)}</td>
              <td>{entry.listing.location}</td>
              <td className="font-bold text-ink">{formatMoney(entry.listing.price)}</td>
              <td>
                <StatusPill status={entry.listing.status} />
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/listings/${entry.listing.id}`}
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(entry.listing.id)}
                    className="table-icon text-red-600"
                    title="Remove from wishlist"
                  >
                    <Heart size={15} fill="currentColor" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function BecomeOwnerView() {
  const [applications, setApplications] = useState<OwnerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      apiFetch<{ applications: OwnerApplication[] }>("/api/owner-applications/me")
        .then((res) => setApplications(res.applications || []))
        .catch(() => {})
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const hasPending = applications.some((a) => a.status === "pending");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nidOrDocument) {
      toast.error("Please upload your NID or verification document image.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/owner-applications", {
        method: "POST",
        body: { businessName, businessDescription, nidOrDocument },
      });
      toast.success("Application submitted for admin review.");
      setBusinessName("");
      setBusinessDescription("");
      setNidOrDocument("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit application.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow="Seller onboarding"
        title="Become a verified owner."
        description="Submit your business details and verification document. Once approved by an admin, you can publish listings."
      />

      {!hasPending && (
        <form
          onSubmit={submit}
          className="max-w-2xl space-y-5 rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <Field label="Business name">
            <input
              className="form-control"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Dhaka Camera Hub"
            />
          </Field>
          <Field label="Business description">
            <textarea
              className="form-control min-h-28"
              required
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              placeholder="Tell admins what kind of gear you plan to sell…"
            />
          </Field>
          <div className="space-y-2">
            <span className="text-xs font-bold text-ink">
              NID / Verification document (uploaded via ImgBB)
            </span>
            <ImageUploader
              value={nidOrDocument}
              onChange={setNidOrDocument}
              label="Upload NID / Document"
            />
          </div>
          <div className="rounded-xl bg-sand px-4 py-3 text-xs leading-6 text-muted-foreground">
            <ShieldCheck className="mr-2 inline text-olive" size={15} />
            Your document is only visible to platform admins during verification.
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="btn-dark h-12 w-full rounded-xl"
          >
            {busy ? "Submitting application…" : "Submit Owner Application"}
          </Button>
        </form>
      )}

      <div>
        <h2 className="mb-4 font-heading text-xl font-extrabold">
          Application history
        </h2>
        <TableFrame
          loading={loading}
          count={applications.length}
          empty="No owner applications submitted yet."
        >
          <thead>
            <tr>
              <th>Business</th>
              <th>Document</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td>
                  <p className="font-bold text-ink">{app.businessName}</p>
                  <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">
                    {app.businessDescription}
                  </p>
                </td>
                <td>
                  <a
                    href={app.nidOrDocument}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    View document ↗
                  </a>
                </td>
                <td className="whitespace-nowrap">{formatDate(app.createdAt)}</td>
                <td>
                  <StatusPill status={app.status} />
                </td>
                <td className="text-xs">
                  {app.rejectionReason || (app.status === "pending" ? "Under review" : "—")}
                </td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      </div>
    </div>
  );
}
