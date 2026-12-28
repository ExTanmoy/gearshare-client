"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Eye,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { Category, Listing, ListingCondition, Order, OwnerStatus } from "@/lib/types";
import { ConfirmDialog, Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

type OwnerAnalytics = {
  listingCount: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalOrders: number;
  deliveredOrders: number;
  pendingShipments: number;
  totalEarnings: number;
  avgRating: number;
  reviewCount: number;
  monthlyEarnings: { month: string; earnings: number }[];
  recentOrders: Order[];
};

export function OwnerPendingGate({
  status,
  businessName,
}: {
  status: OwnerStatus;
  businessName?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-ink/10 bg-white p-8 text-center sm:p-12">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#fff8e6] text-[#9b6a12]">
        <AlertCircle size={30} />
      </span>
      <p className="eyebrow mt-6 text-olive">Owner application status</p>
      <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {status === "rejected"
          ? "Application needs attention."
          : status === "pending"
            ? "Your owner account is pending review."
            : "Owner approval required."}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
        {status === "rejected"
          ? "Your previous seller application was rejected. Review feedback and submit an updated application to start listing gear."
          : status === "pending"
            ? `Thank you for applying${businessName ? ` with ${businessName}` : ""}. Our admin team is reviewing your business profile. Meanwhile, you can browse and purchase items like any customer.`
            : "Only approved owners can access seller tools and publish listings. Submit your application to get verified."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/become-owner"
          className="btn-dark inline-flex h-11 items-center rounded-full px-6 text-xs font-bold"
        >
          View Application Status
        </Link>
        <Link
          href="/dashboard/customer/orders"
          className="inline-flex h-11 items-center rounded-full border border-ink/15 px-6 text-xs font-bold text-ink hover:bg-sand"
        >
          My Purchases
        </Link>
      </div>
    </div>
  );
}

export function OwnerOverviewView() {
  const [ownerStatus, setOwnerStatus] = useState<OwnerStatus | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [role, setRole] = useState<string>("");
  const [data, setData] = useState<OwnerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ user: { role: string; ownerStatus: OwnerStatus; businessName?: string } }>(
      "/api/auth/me",
    )
      .then((me) => {
        setRole(me.user.role);
        setOwnerStatus(me.user.ownerStatus || "none");
        setBusinessName(me.user.businessName || "");
        if (me.user.role === "owner" && me.user.ownerStatus === "approved") {
          return apiFetch<{ analytics: OwnerAnalytics }>("/api/dashboard/owner").then(
            (res) => setData(res.analytics),
          );
        }
        return null;
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-sand" />
      </div>
    );
  }

  if (role !== "admin" && ownerStatus !== "approved") {
    return (
      <OwnerPendingGate
        status={ownerStatus || "none"}
        businessName={businessName}
      />
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white p-10 text-center text-sm text-muted-foreground">
        Could not load owner analytics.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow="Owner dashboard"
        title="Seller overview."
        description="Monitor your listings, incoming orders, pending shipments, and total sales revenue."
        action={
          <Link
            href="/dashboard/owner/listings/create"
            className="btn-dark inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold"
          >
            <Plus size={15} /> Create Listing
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Listings</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Package size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.listingCount || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">All non-archived listings</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Active Listings</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><BadgeCheck size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.activeListings || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Live on marketplace</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Pending Listings</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Clock size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.pendingListings || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Awaiting admin approval</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Sold Listings</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Package size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.soldListings || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Completed sales</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Orders Received</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><ClipboardList size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.totalOrders || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.deliveredOrders || 0} delivered</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Sales Revenue</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><CircleDollarSign size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{formatMoney(data.totalEarnings || 0)}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Paid Stripe orders</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Pending Shipments</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Truck size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.pendingShipments || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Confirmed, ready to ship</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Seller Rating</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><BadgeCheck size={18} /></span>
          </div>
          <p className="mt-5 font-heading text-3xl font-extrabold">{data.avgRating ? `${data.avgRating}/5` : "—"}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.reviewCount || 0} verified reviews</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="chart-card">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <p className="eyebrow text-olive">Revenue trend</p>
              <h2 className="mt-2 font-heading text-xl font-extrabold">Monthly earnings</h2>
            </div>
            <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold text-muted-foreground">
              BDT · This year
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyEarnings || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Bar dataKey="earnings" fill="#4c6849" radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-xl font-extrabold">Recent Orders</h2>
            <Link href="/dashboard/owner/sales" className="text-xs font-bold text-forest hover:underline">
              Manage ↗
            </Link>
          </div>
          {data.recentOrders?.length ? (
            <div className="divide-y divide-ink/10">
              {data.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{order.listingTitle}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      #{order.id.slice(-6).toUpperCase()} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs font-extrabold text-forest">{formatMoney(order.amount)}</span>
                    <StatusPill status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No incoming orders yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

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
  const [ownerStatus, setOwnerStatus] = useState<OwnerStatus | null>(null);
  const [role, setRole] = useState("");
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ user: { role: string; ownerStatus: OwnerStatus } }>("/api/auth/me"),
      apiFetch<{ categories: Category[] }>("/api/categories", {
        authenticated: false,
      }),
    ])
      .then(([me, cats]) => {
        setRole(me.user.role);
        setOwnerStatus(me.user.ownerStatus || "none");
        setCategories(cats.categories || []);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return <div className="h-80 animate-pulse rounded-2xl bg-sand" />;
  }

  if (role !== "admin" && ownerStatus !== "approved") {
    return <OwnerPendingGate status={ownerStatus || "none"} />;
  }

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
        title="Create a new listing."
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

export function EditListingView({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ user: { id: string; role: string } }>("/api/auth/me"),
      apiFetch<{ item: Listing }>(`/api/listings/${listingId}`),
      apiFetch<{ categories: Category[] }>("/api/categories", {
        authenticated: false,
      }),
    ])
      .then(([me, l, c]) => {
        if (me.user.role !== "admin" && l.item.ownerId !== me.user.id) {
          setErrorMsg("You can only edit your own listings.");
          return;
        }
        setListing(l.item);
        setCategories(c.categories || []);
      })
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : "Listing not found."))
      .finally(() => setLoading(false));
  }, [listingId]);

  if (loading) {
    return <div className="h-80 animate-pulse rounded-2xl bg-sand" />;
  }

  if (errorMsg || !listing) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white p-12 text-center">
        <p className="font-heading text-xl font-extrabold text-ink">
          {errorMsg || "Listing not found."}
        </p>
        <Link
          href="/dashboard/owner/listings"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline"
        >
          <ArrowLeft size={14} /> Back to My Listings
        </Link>
      </div>
    );
  }

  async function handleUpdate(data: Record<string, unknown>) {
    setBusy(true);
    try {
      await apiFetch(`/api/listings/${listingId}`, { method: "PATCH", body: data });
      toast.success("Listing updated successfully.");
      router.push("/dashboard/owner/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Link
        href="/dashboard/owner/listings"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-olive hover:text-forest"
      >
        <ArrowLeft size={14} /> Back to My Listings
      </Link>
      <PageIntro
        eyebrow="Owner workspace"
        title="Edit listing."
        description="Update photos, details, or pricing. Existing historical orders are always preserved safely."
      />
      {Boolean(listing.salesCount) && (
        <div className="mb-6 max-w-4xl rounded-xl border border-[#e7cb85] bg-[#fff8e6] px-4 py-3 text-xs text-[#7c5612]">
          This listing has <strong>{listing.salesCount}</strong> existing order(s). Changes will not alter past order snapshots or amounts.
        </div>
      )}
      <div className="max-w-4xl rounded-2xl border border-ink/10 bg-white p-5 sm:p-8">
        <ListingForm
          initial={listing}
          categories={categories}
          onSubmit={handleUpdate}
          submitText="Save changes"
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
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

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
    setDeleteBusy(true);
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete listing.");
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="My listings."
        description="Edit your gear, check approval status, and monitor views and sales."
        action={
          <Link
            href="/dashboard/owner/listings/create"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            <Plus size={15} /> Create Listing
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
            <th>Sales</th>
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
                <p className="font-bold text-ink">{item.salesCount || 0} order{item.salesCount === 1 ? "" : "s"}</p>
                {Boolean(item.salesRevenue) && (
                  <p className="text-[10px] text-olive">{formatMoney(item.salesRevenue || 0)}</p>
                )}
              </td>
              <td>
                <StatusPill status={item.status} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  <Link
                    title="Edit"
                    href={`/dashboard/owner/listings/${item.id}/edit`}
                    className="table-icon"
                  >
                    <Pencil size={15} />
                  </Link>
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
                    onClick={() => setDeleteTarget(item.id)}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this listing?"
        description="Listings with historical orders are archived to preserve order records; otherwise they are permanently deleted."
        confirmLabel="Delete Listing"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void handleDelete(deleteTarget);
        }}
      />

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
        title="My sales."
        description="View incoming orders, buyer shipping details, and mark eligible orders as shipped."
      />
      <TableFrame
        loading={loading}
        count={orders.length}
        empty="No buyer orders yet."
      >
        <thead>
          <tr>
            <th>Buyer</th>
            <th>Product</th>
            <th>Shipping</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Action</th>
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
                <div className="flex flex-col items-start gap-1.5">
                  {order.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "confirmed")}
                      className="text-xs font-extrabold text-forest hover:underline"
                    >
                      Confirm order
                    </button>
                  )}
                  {order.status === "confirmed" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "shipped")}
                      className="inline-flex items-center gap-1 rounded-full bg-forest px-3 py-1 text-[10px] font-bold text-lime hover:opacity-90"
                    >
                      <Truck size={12} /> Mark Shipped
                    </button>
                  )}
                  {order.status === "shipped" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "delivered")}
                      className="text-xs font-bold text-olive hover:underline"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {["pending", "confirmed"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "cancelled")}
                      className="text-[11px] font-bold text-red-600 hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                  {["delivered", "cancelled", "refunded"].includes(order.status) && (
                    <span className="text-[10px] text-muted-foreground">Completed</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}
