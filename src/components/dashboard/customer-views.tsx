"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Heart, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { Order, OwnerApplication, WishlistEntry } from "@/lib/types";
import { Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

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

  async function cancelOrder(id: string) {
    if (!window.confirm("Cancel this pending order?")) return;
    try {
      await apiFetch(`/api/orders/${id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel order.");
    }
  }

  async function markDelivered(id: string) {
    if (!window.confirm("Confirm you have received this item?")) return;
    try {
      await apiFetch(`/api/orders/${id}/deliver`, { method: "PATCH" });
      toast.success("Order marked as delivered! You can now leave a review.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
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
            <th>Listing</th>
            <th>Seller</th>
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
                  <p className="font-bold text-ink">{order.listingTitle}</p>
                </div>
              </td>
              <td>{order.owner?.businessName || order.owner?.name || "Owner"}</td>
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
                  {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
                    <Link
                      href={`/payment/${order.id}`}
                      className="text-xs font-extrabold text-forest hover:underline"
                    >
                      Pay now ↗
                    </Link>
                  )}
                  {["shipped", "confirmed"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => markDelivered(order.id)}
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
                      onClick={() => cancelOrder(order.id)}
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
