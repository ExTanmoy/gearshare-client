"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Check, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type {
  Category,
  Listing,
  Order,
  OwnerApplication,
  PaymentRecord,
  Review,
  UserProfile,
} from "@/lib/types";
import { Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

export function AdminUsersView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(
    () =>
      apiFetch<{ users: UserProfile[] }>("/api/users")
        .then((res) => setUsers(res.users || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function setRole(id: string, role: string) {
    try {
      await apiFetch(`/api/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      });
      toast.success("Role updated.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update role.");
    }
  }

  async function toggleBan(user: UserProfile) {
    try {
      await apiFetch(`/api/users/${user.id}/status`, {
        method: "PATCH",
        body: { isBanned: !user.isBanned },
      });
      toast.success(user.isBanned ? "User restored." : "User banned.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  const visible = users.filter((u) =>
    `${u.name} ${u.email} ${u.businessName || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Users & owners."
        description="Manage member roles, owner verification status, and account access."
      />
      <div className="mb-4 flex items-center justify-between gap-4">
        <label className="search-field max-w-sm">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
          />
        </label>
        <span className="text-xs text-muted-foreground">{visible.length} users</span>
      </div>
      <TableFrame
        loading={loading}
        count={visible.length}
        empty="No users match this search."
      >
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Owner status</th>
            <th>Account</th>
            <th>Joined</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="flex min-w-52 items-center gap-3">
                  <div className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-sand text-xs font-extrabold text-forest">
                    {user.profileImage ? (
                      <Image
                        src={user.profileImage}
                        alt={user.name}
                        unoptimized
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : (
                      user.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink">{user.name}</p>
                    <p className="text-[10px] text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </td>
              <td>
                <select
                  aria-label="User role"
                  className="mini-filter min-w-28"
                  value={user.role}
                  onChange={(e) => setRole(user.id, e.target.value)}
                >
                  <option value="customer">Customer</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td>
                <StatusPill status={user.ownerStatus || "none"} />
              </td>
              <td>
                <StatusPill status={user.isBanned ? "banned" : "active"} />
              </td>
              <td className="whitespace-nowrap">{formatDate(user.createdAt)}</td>
              <td>
                <button
                  type="button"
                  onClick={() => toggleBan(user)}
                  className={`text-xs font-bold ${
                    user.isBanned ? "text-olive" : "text-red-600"
                  }`}
                >
                  {user.isBanned ? "Unban" : "Ban user"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminApplicationsView() {
  const [apps, setApps] = useState<OwnerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = useCallback(
    () =>
      apiFetch<{ applications: OwnerApplication[] }>("/api/owner-applications/admin")
        .then((res) => setApps(res.applications || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function decide(id: string, status: "approved" | "rejected") {
    let rejectionReason = "";
    if (status === "rejected") {
      rejectionReason = window.prompt("Optional rejection reason:") || "";
    }
    try {
      await apiFetch(`/api/owner-applications/admin/${id}`, {
        method: "PATCH",
        body: { status, rejectionReason },
      });
      toast.success(`Application ${status}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not review application.");
    }
  }

  const visible =
    filter === "all" ? apps : apps.filter((a) => a.status === filter);

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Owner applications."
        description="Verify business details and NID documents before granting owner listing privileges."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {["all", "pending", "approved", "rejected"].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`rounded-full px-4 py-2 text-[11px] font-extrabold capitalize ${
              filter === val
                ? "bg-forest text-white"
                : "border border-ink/10 bg-white text-muted-foreground"
            }`}
          >
            {val}
          </button>
        ))}
      </div>
      <TableFrame
        loading={loading}
        count={visible.length}
        empty="No owner applications in this view."
      >
        <thead>
          <tr>
            <th>Applicant</th>
            <th>Business</th>
            <th>Document</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((app) => (
            <tr key={app.id}>
              <td>
                <p className="font-bold text-ink">{app.customer?.name || "User"}</p>
                <p className="text-[10px] text-muted-foreground">{app.customer?.email}</p>
              </td>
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
                  Open NID ↗
                </a>
              </td>
              <td className="whitespace-nowrap">{formatDate(app.createdAt)}</td>
              <td>
                <StatusPill status={app.status} />
              </td>
              <td>
                {app.status === "pending" ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Approve"
                      onClick={() => decide(app.id, "approved")}
                      className="table-icon text-olive"
                    >
                      <Check size={16} />
                    </button>
                    <button
                      type="button"
                      title="Reject"
                      onClick={() => decide(app.id, "rejected")}
                      className="table-icon text-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] text-muted-foreground">Reviewed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminCategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      apiFetch<{ categories: Category[] }>("/api/categories/admin")
        .then((res) => setCategories(res.categories || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description || "");
    setImage(cat.image || "");
    setIsActive(cat.isActive);
    setModalOpen(true);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const payload = { name, description, image, isActive };
      if (editing) {
        await apiFetch(`/api/categories/${editing.id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Category updated.");
      } else {
        await apiFetch("/api/categories", { method: "POST", body: payload });
        toast.success("Category created.");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this category?")) return;
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Categories."
        description="Manage marketplace categories and their visibility."
        action={
          <Button onClick={openNew} className="btn-dark rounded-full">
            <Plus size={15} /> Add Category
          </Button>
        }
      />
      <TableFrame
        loading={loading}
        count={categories.length}
        empty="No categories created yet."
      >
        <thead>
          <tr>
            <th>Category</th>
            <th>Description</th>
            <th>Live Listings</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id}>
              <td>
                <div className="flex min-w-44 items-center gap-3">
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {cat.image && (
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        unoptimized
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="font-bold text-ink">{cat.name}</p>
                </div>
              </td>
              <td className="max-w-xs">{cat.description || "—"}</td>
              <td className="font-bold text-ink">{cat.listingCount || 0}</td>
              <td>
                <StatusPill status={cat.isActive ? "active" : "inactive"} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="table-icon"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(cat.id)}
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

      {modalOpen && (
        <Modal
          title={editing ? "Edit category" : "New category"}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={save} className="space-y-4">
            <Field label="Name">
              <input
                className="form-control"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label="Description">
              <textarea
                className="form-control min-h-20"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <div className="space-y-2">
              <span className="text-xs font-bold text-ink">Category image</span>
              <ImageUploader value={image} onChange={setImage} compact />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-ink">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active (visible on marketplace)
            </label>
            <Button
              type="submit"
              disabled={busy}
              className="btn-dark h-12 w-full rounded-xl"
            >
              {busy ? "Saving…" : editing ? "Save changes" : "Create category"}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function AdminListingsView() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(
    () => {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search.trim()) params.set("search", search.trim());
      const qs = params.toString();
      return apiFetch<{ items: Listing[] }>(
        `/api/listings/admin/all${qs ? `?${qs}` : ""}`,
      )
        .then((res) => setItems(res.items || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false));
    },
    [filter, search],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function moderate(id: string, body: Record<string, unknown>) {
    try {
      await apiFetch(`/api/listings/admin/${id}/status`, {
        method: "PATCH",
        body,
      });
      toast.success("Listing updated.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this listing?")) return;
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast.success("Listing removed.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete listing.");
    }
  }

  const visible = items;

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Listings moderation."
        description="Search, filter, approve, reject, feature, or remove marketplace listings."
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "active", "sold", "rejected", "removed"].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`rounded-full px-4 py-2 text-[11px] font-extrabold capitalize ${
                filter === val
                  ? "bg-forest text-white"
                  : "border border-ink/10 bg-white text-muted-foreground"
              }`}
            >
              {val}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search listings…"
          aria-label="Search admin listings"
          className="mini-filter min-w-56"
        />
      </div>
      <TableFrame
        loading={loading}
        count={visible.length}
        empty="No listings in this status."
      >
        <thead>
          <tr>
            <th>Listing</th>
            <th>Owner</th>
            <th>Category</th>
            <th>Price</th>
            <th>Featured</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="flex min-w-48 items-center gap-3">
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {item.images?.[0] && (
                      <Image
                        src={item.images[0]}
                        alt={item.title}
                        unoptimized
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="font-bold text-ink">{item.title}</p>
                </div>
              </td>
              <td>{item.owner?.name || item.ownerId}</td>
              <td>{item.categoryName}</td>
              <td className="font-bold text-ink">{formatMoney(item.price)}</td>
              <td>
                <button
                  type="button"
                  onClick={() => moderate(item.id, { isFeatured: !item.isFeatured })}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    item.isFeatured
                      ? "bg-lime text-forest"
                      : "bg-sand text-muted-foreground"
                  }`}
                >
                  <Star size={11} fill={item.isFeatured ? "currentColor" : "none"} />
                  {item.isFeatured ? "Featured" : "Feature"}
                </button>
              </td>
              <td>
                <StatusPill status={item.status} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  {item.status === "pending" && (
                    <>
                      <button
                        type="button"
                        title="Approve"
                        onClick={() => moderate(item.id, { status: "approved" })}
                        className="table-icon text-olive"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        type="button"
                        title="Reject"
                        onClick={() => moderate(item.id, { status: "rejected" })}
                        className="table-icon text-red-600"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => remove(item.id)}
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
    </>
  );
}

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      apiFetch<{ orders: Order[] }>("/api/orders/admin/all")
        .then((res) => setOrders(res.orders || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function update(id: string, status: string) {
    try {
      await apiFetch(`/api/orders/admin/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success("Order updated.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Orders."
        description="Monitor marketplace orders and manage refunds or status overrides."
      />
      <TableFrame loading={loading} count={orders.length} empty="No orders yet.">
        <thead>
          <tr>
            <th>Listing</th>
            <th>Buyer</th>
            <th>Seller</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="min-w-36 font-bold text-ink">{order.listingTitle}</td>
              <td>{order.customer?.name || "Buyer"}</td>
              <td>{order.owner?.name || "Seller"}</td>
              <td className="font-bold text-ink">{formatMoney(order.amount)}</td>
              <td>
                <StatusPill status={order.paymentStatus} />
              </td>
              <td>
                <StatusPill status={order.status} />
              </td>
              <td>
                <select
                  aria-label="Manage order"
                  className="mini-filter min-w-32"
                  value={order.status}
                  onChange={(e) => update(order.id, e.target.value)}
                >
                  {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((st) => (
                    <option key={st} value={st}>
                      {titleCase(st)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminPaymentsView() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ payments: PaymentRecord[] }>("/api/payments/admin/all")
      .then((res) => setPayments(res.payments || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Payments."
        description="Verified Stripe transactions across the marketplace."
      />
      <TableFrame
        loading={loading}
        count={payments.length}
        empty="No payment records yet."
      >
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Transaction ID</th>
            <th>Method</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="font-mono text-[10px]">{p.orderId}</td>
              <td className="font-mono text-[10px]">{p.transactionId || "—"}</td>
              <td className="uppercase">{p.method}</td>
              <td className="font-bold text-ink">{formatMoney(p.amount)}</td>
              <td>
                <StatusPill status={p.status} />
              </td>
              <td className="whitespace-nowrap">{formatDate(p.paidAt || p.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      apiFetch<{ reviews: Review[] }>("/api/reviews/admin/all")
        .then((res) => setReviews(res.reviews || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(id: string) {
    if (!window.confirm("Delete this review?")) return;
    try {
      await apiFetch(`/api/reviews/admin/${id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Reviews."
        description="Monitor buyer feedback and remove inappropriate reviews."
      />
      <TableFrame
        loading={loading}
        count={reviews.length}
        empty="No reviews submitted yet."
      >
        <thead>
          <tr>
            <th>Reviewer</th>
            <th>Rating</th>
            <th>Comment</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id}>
              <td className="font-bold text-ink">{r.reviewer?.name || r.reviewerId}</td>
              <td className="font-bold text-olive">{"★".repeat(r.rating)}</td>
              <td className="max-w-sm">{r.comment}</td>
              <td className="whitespace-nowrap">{formatDate(r.createdAt)}</td>
              <td>
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  className="table-icon text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}
