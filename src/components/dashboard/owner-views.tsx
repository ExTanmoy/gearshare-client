"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Eye, Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { Category, Listing, ListingCondition, Order } from "@/lib/types";
import { Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

function ListingForm({
  initial,
  categories,
  onSubmit,
  submitText,
  busy,
}: {
  initial?: Partial<Listing>;
  categories: Category[];
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  submitText: string;
  busy: boolean;
}) {
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId || "",
  );
  const [condition, setCondition] = useState<ListingCondition>(
    initial?.condition || "used",
  );
  const [location, setLocation] = useState(initial?.location || "");
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [newImage, setNewImage] = useState("");
  const effectiveCategoryId = categoryId || categories[0]?.id || "";

  function addUploadedImage(url: string) {
    if (!url) return;
    setImages((prev) => (prev.length >= 6 ? prev : [...prev, url]));
    setNewImage("");
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload at least one listing image.");
      return;
    }
    await onSubmit({
      title,
      description,
      price: Number(price),
      categoryId: effectiveCategoryId,
      condition,
      location,
      images,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Listing title">
          <input
            className="form-control"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sony A7 III Mirrorless Camera"
          />
        </Field>
        <Field label="Category">
          <select
            className="form-control"
            required
            value={effectiveCategoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Description">
        <textarea
          className="form-control min-h-28"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe specs, condition, accessories included, and usage history…"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price (BDT)">
          <input
            className="form-control"
            type="number"
            min="1"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="25000"
          />
        </Field>
        <Field label="Condition">
          <select
            className="form-control"
            value={condition}
            onChange={(e) => setCondition(e.target.value as ListingCondition)}
          >
            <option value="new">New</option>
            <option value="like-new">Like-new</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </Field>
        <Field label="Location">
          <input
            className="form-control"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Banani, Dhaka"
          />
        </Field>
      </div>

      <div className="space-y-3">
        <span className="text-xs font-bold text-ink">
          Listing images ({images.length}/6) — uploaded via ImgBB
        </span>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((url, idx) => (
              <div
                key={url + idx}
                className="relative size-20 overflow-hidden rounded-xl border border-ink/10 bg-sand"
              >
                <Image
                  src={url}
                  alt={`Listing ${idx + 1}`}
                  unoptimized
                  fill
                  sizes="80px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-forest/85 text-white"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
        {images.length < 6 && (
          <ImageUploader
            value={newImage}
            onChange={addUploadedImage}
            label="Add listing photo"
          />
        )}
      </div>

      <div className="rounded-xl bg-sand px-4 py-3 text-xs leading-6 text-muted-foreground">
        <ShieldCheck className="mr-2 inline text-olive" size={15} />
        New listings start as <strong className="text-ink">Pending</strong> and appear in the public marketplace once approved by an admin.
      </div>

      <Button
        type="submit"
        disabled={busy}
        className="btn-dark h-12 w-full rounded-xl"
      >
        {busy ? "Saving…" : submitText}
      </Button>
    </form>
  );
}

export function AddListingView() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories", {
      authenticated: false,
    })
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  async function handleCreate(data: Record<string, unknown>) {
    setBusy(true);
    try {
      await apiFetch("/api/listings", { method: "POST", body: data });
      toast.success("Listing submitted for admin approval!");
      router.push("/dashboard/owner/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="Add a new listing."
        description="Upload photos, describe your gear clearly, and submit for admin approval."
      />
      <div className="max-w-4xl rounded-2xl border border-ink/10 bg-white p-5 sm:p-8">
        <ListingForm
          categories={categories}
          onSubmit={handleCreate}
          submitText="Submit listing for approval"
          busy={busy}
        />
      </div>
    </>
  );
}

export function OwnerListingsView() {
  const [items, setItems] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([
        apiFetch<{ items: Listing[] }>("/api/listings/owner/me"),
        apiFetch<{ categories: Category[] }>("/api/categories", {
          authenticated: false,
        }),
      ])
        .then(([l, c]) => {
          setItems(l.items || []);
          setCategories(c.categories || []);
        })
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function handleUpdate(data: Record<string, unknown>) {
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/listings/${editing.id}`, {
        method: "PATCH",
        body: data,
      });
      toast.success("Listing updated.");
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete listing.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="My listings."
        description="Edit your gear, check approval status, and monitor views."
        action={
          <Link
            href="/dashboard/owner/add-listing"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            <Plus size={15} /> Add Listing
          </Link>
        }
      />
      <TableFrame
        loading={loading}
        count={items.length}
        empty="You haven't created any listings yet."
      >
        <thead>
          <tr>
            <th>Listing</th>
            <th>Category</th>
            <th>Condition</th>
            <th>Price</th>
            <th>Views</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="flex min-w-52 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {item.images?.[0] && (
                      <Image
                        src={item.images[0]}
                        alt={item.title}
                        unoptimized
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink">{item.title}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>
              </td>
              <td>{item.categoryName}</td>
              <td>{titleCase(item.condition)}</td>
              <td className="font-bold text-ink">{formatMoney(item.price)}</td>
              <td>{item.views || 0}</td>
              <td>
                <StatusPill status={item.status} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => setEditing(item)}
                    className="table-icon"
                  >
                    <Pencil size={15} />
                  </button>
                  <Link
                    title="Preview"
                    href={`/listings/${item.id}`}
                    className="table-icon"
                  >
                    <Eye size={15} />
                  </Link>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => handleDelete(item.id)}
                    className="table-icon text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>

      {editing && (
        <Modal title="Edit listing" onClose={() => setEditing(null)}>
          <ListingForm
            initial={editing}
            categories={categories}
            onSubmit={handleUpdate}
            submitText="Save changes"
            busy={busy}
          />
        </Modal>
      )}
    </>
  );
}

export function OwnerOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      apiFetch<{ orders: Order[] }>("/api/orders/owner/me")
        .then((res) => setOrders(res.orders || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    try {
      await apiFetch(`/api/orders/owner/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(`Order updated to ${titleCase(status)}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="Seller orders."
        description="Confirm, ship, and track orders placed for your listings."
      />
      <TableFrame
        loading={loading}
        count={orders.length}
        empty="No buyer orders yet."
      >
        <thead>
          <tr>
            <th>Buyer</th>
            <th>Listing</th>
            <th>Shipping</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <p className="font-bold text-ink">{order.customer?.name || "Buyer"}</p>
                <p className="text-[10px] text-muted-foreground">{order.customer?.email}</p>
              </td>
              <td className="min-w-36 font-semibold text-ink">{order.listingTitle}</td>
              <td className="max-w-xs text-[11px]">{order.shippingAddress}</td>
              <td className="font-bold text-ink">{formatMoney(order.amount)}</td>
              <td>
                <StatusPill status={order.paymentStatus} />
              </td>
              <td>
                <StatusPill status={order.status} />
              </td>
              <td>
                <select
                  aria-label="Update order status"
                  className="mini-filter min-w-32"
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}
