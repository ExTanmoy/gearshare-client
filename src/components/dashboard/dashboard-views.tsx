"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import {
  Check,
  Eye,
  Heart,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { apiFetch, formatDate, formatMoney, titleCase } from "@/lib/api";
import { Button } from "@/components/ui/button";

type Equipment = {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  price: number;
  rentalType: string;
  quantity: number;
  condition: string;
  brand: string;
  model: string;
  image: string;
  terms: string;
  status: string;
  createdAt: string;
  ownerId?: string;
};
type Booking = {
  id: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage: string;
  customer?: { name: string; email: string };
  owner?: { name: string; email: string };
  customerId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  quantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
};
type Member = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  status: string;
  createdAt: string;
};

function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow text-olive">{eyebrow}</p>
        <h1 className="page-title mt-2">{title}</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const style = [
    "approved",
    "completed",
    "confirmed",
    "active",
    "paid",
  ].includes(key)
    ? "status-success"
    : ["pending", "not_configured", "awaiting_payment"].includes(key)
      ? "status-warning"
      : ["rejected", "cancelled", "suspended", "failed"].includes(key)
        ? "status-danger"
        : "status-neutral";
  return <span className={`status-pill ${style}`}>{titleCase(status)}</span>;
}

function TableFrame({
  children,
  empty,
  loading,
  columns,
}: {
  children: React.ReactNode;
  empty: string;
  loading: boolean;
  columns: number;
}) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="data-table">{children}</table>
        {loading && (
          <div className="p-10 text-center text-xs text-muted-foreground">
            <LoaderCircle className="mr-2 inline animate-spin" size={15} />{" "}
            Loading your data…
          </div>
        )}
        {!loading && columns === 0 && (
          <div className="px-6 py-14 text-center text-sm text-muted-foreground">
            {empty}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="form-label">
      {label}
      {children}
    </label>
  );
}

function EquipmentForm({
  initial,
  onSubmit,
  submitText,
  busy,
}: {
  initial?: Partial<Equipment>;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  submitText: string;
  busy: boolean;
}) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
    category: initial?.category || "Construction Equipment",
    location: initial?.location || "",
    price: String(initial?.price || ""),
    rentalType: initial?.rentalType || "daily",
    quantity: String(initial?.quantity || 1),
    condition: initial?.condition || "Good",
    brand: initial?.brand || "",
    model: initial?.model || "",
    image: initial?.image || "",
    terms: initial?.terms || "",
  });
  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
    });
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Equipment name">
          <input
            className="form-control"
            required
            maxLength={90}
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. 3-ton mini excavator"
          />
        </Field>
        <Field label="Category">
          <select
            className="form-control"
            value={form.category}
            onChange={(e) => update("category", e.target.value)}
          >
            {[
              "Construction Equipment",
              "Photography Equipment",
              "Vehicles & Transportation",
              "Agriculture Equipment",
              "Electronics",
              "Event Equipment",
            ].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Description">
        <textarea
          className="form-control min-h-28"
          required
          maxLength={2400}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Tell renters what makes this equipment useful…"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Location">
          <input
            className="form-control"
            required
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="City, area or pickup point"
          />
        </Field>
        <Field label="Equipment image URL">
          <input
            className="form-control"
            type="url"
            required
            value={form.image}
            onChange={(e) => update("image", e.target.value)}
            placeholder="https://images.unsplash.com/..."
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Rental price (BDT)">
          <input
            className="form-control"
            type="number"
            min="1"
            required
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            placeholder="1500"
          />
        </Field>
        <Field label="Rental type">
          <select
            className="form-control"
            value={form.rentalType}
            onChange={(e) => update("rentalType", e.target.value)}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </Field>
        <Field label="Available quantity">
          <input
            className="form-control"
            type="number"
            min="1"
            required
            value={form.quantity}
            onChange={(e) => update("quantity", e.target.value)}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Condition">
          <select
            className="form-control"
            value={form.condition}
            onChange={(e) => update("condition", e.target.value)}
          >
            <option>New</option>
            <option>Excellent</option>
            <option>Good</option>
            <option>Fair</option>
          </select>
        </Field>
        <Field label="Brand">
          <input
            className="form-control"
            value={form.brand}
            onChange={(e) => update("brand", e.target.value)}
            placeholder="Brand name"
          />
        </Field>
        <Field label="Model">
          <input
            className="form-control"
            value={form.model}
            onChange={(e) => update("model", e.target.value)}
            placeholder="Model / reference"
          />
        </Field>
      </div>
      <Field label="Rental terms and conditions">
        <textarea
          className="form-control min-h-24"
          value={form.terms}
          onChange={(e) => update("terms", e.target.value)}
          placeholder="Collection, return, care and usage conditions…"
        />
      </Field>
      <div className="rounded-xl bg-sand px-4 py-3 text-xs leading-6 text-muted-foreground">
        <ShieldCheck className="mr-2 inline text-olive" size={15} />
        New listings are submitted with{" "}
        <strong className="text-ink">Pending</strong> status and become visible
        after Admin approval.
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

export function AddEquipmentView() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function createEquipment(data: Record<string, unknown>) {
    setBusy(true);
    try {
      await apiFetch("/api/equipment", { method: "POST", body: data });
      toast.success("Equipment submitted for approval.");
      router.push("/dashboard/owner/equipment");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save equipment.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="Add equipment."
        description="List a useful piece of gear and let the right people find it."
      />
      <div className="max-w-4xl rounded-2xl border border-ink/10 bg-white p-5 sm:p-8">
        <EquipmentForm
          onSubmit={createEquipment}
          submitText="Submit for approval"
          busy={busy}
        />
      </div>
    </>
  );
}

export function OwnerEquipmentView() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      apiFetch<{ items: Equipment[] }>("/api/owner/equipment")
        .then((r) => setItems(r.items))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function updateEquipment(data: Record<string, unknown>) {
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/equipment/${editing.id}`, {
        method: "PATCH",
        body: data,
      });
      toast.success("Equipment updated.");
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update equipment.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function deleteEquipment(id: string) {
    if (
      !window.confirm("Delete this equipment listing? This cannot be undone.")
    )
      return;
    try {
      await apiFetch(`/api/equipment/${id}`, { method: "DELETE" });
      toast.success("Equipment deleted.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete equipment.",
      );
    }
  }
  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="My equipment."
        description="Keep your listings accurate, available and ready for their next project."
        action={
          <Link
            href="/dashboard/owner/add-equipment"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            <Plus size={15} /> Add equipment
          </Link>
        }
      />
      <TableFrame
        loading={loading}
        columns={items.length}
        empty="You have not listed any equipment yet. Add your first item to get started."
      >
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Category</th>
            <th>Rate</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="flex min-w-[220px] items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={item.image}
                      alt={item.name}
                      unoptimized
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-ink">{item.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Added {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>
              </td>
              <td>{item.category}</td>
              <td>
                <strong>{formatMoney(item.price)}</strong>
                <span className="block text-[10px] text-muted-foreground">
                  /{item.rentalType}
                </span>
              </td>
              <td>{item.quantity}</td>
              <td>
                <StatusPill status={item.status} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  <button
                    title="Edit"
                    onClick={() => setEditing(item)}
                    className="table-icon"
                  >
                    <Pencil size={15} />
                  </button>
                  <Link
                    title="View"
                    href={`/equipment/${item.id}`}
                    className="table-icon"
                  >
                    <Eye size={15} />
                  </Link>
                  <button
                    title="Delete"
                    onClick={() => deleteEquipment(item.id)}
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
        <Modal title="Edit equipment" onClose={() => setEditing(null)}>
          <EquipmentForm
            initial={editing}
            onSubmit={updateEquipment}
            submitText="Save changes"
            busy={busy}
          />
        </Modal>
      )}
    </>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full border border-ink/10"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CustomerRentalsView() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(
    () =>
      apiFetch<{ bookings: Booking[] }>("/api/customer/rentals")
        .then((r) => setItems(r.bookings))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function cancel(id: string) {
    if (!window.confirm("Cancel this pending rental request?")) return;
    try {
      await apiFetch(`/api/customer/rentals/${id}/cancel`, { method: "PATCH" });
      toast.success("Rental request cancelled.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel request.",
      );
    }
  }
  return (
    <>
      <PageIntro
        eyebrow="Customer workspace"
        title="My rentals."
        description="Follow your rental requests, dates and payment status in one place."
      />
      <TableFrame
        loading={loading}
        columns={items.length}
        empty="No rental requests yet. Find equipment for your next project."
      >
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Rental dates</th>
            <th>Booked on</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Booking</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <p className="min-w-[145px] font-bold text-ink">
                  {item.equipmentName}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {item.quantity} unit(s)
                </p>
              </td>
              <td className="whitespace-nowrap">
                {formatDate(item.startDate)} – {formatDate(item.endDate)}
              </td>
              <td>{formatDate(item.createdAt)}</td>
              <td className="font-bold">{formatMoney(item.totalAmount)}</td>
              <td>
                <StatusPill status={item.paymentStatus} />
              </td>
              <td>
                <StatusPill status={item.bookingStatus} />
              </td>
              <td>
                <div className="flex min-w-[110px] flex-col items-start gap-2">
                  <Link
                    href={`/payment/${item.id}`}
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    Payment details
                  </Link>
                  {item.bookingStatus === "pending" && (
                    <button
                      onClick={() => cancel(item.id)}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Cancel request
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
      <div className="mt-5 rounded-2xl border border-ink/10 bg-white p-5">
        <p className="text-xs font-extrabold text-ink">Payment status note</p>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          Online payments are intentionally disabled in this version. Rental
          requests are saved with a <strong>Not configured</strong> payment
          status until a payment gateway is integrated.
        </p>
      </div>
    </>
  );
}

export function FavoritesView() {
  const [items, setItems] = useState<{ id: string; equipment: Equipment }[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const load = useCallback(
    () =>
      apiFetch<{ items: { id: string; equipment: Equipment }[] }>(
        "/api/customer/favorites",
      )
        .then((r) => setItems(r.items))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function remove(id: string) {
    try {
      await apiFetch(`/api/customer/favorites/${id}`, { method: "DELETE" });
      toast.success("Removed from favorites.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove favorite.",
      );
    }
  }
  return (
    <>
      <PageIntro
        eyebrow="Customer workspace"
        title="Your favorites."
        description="A shortlist of the equipment you may want to rent next."
      />
      <TableFrame
        loading={loading}
        columns={items.length}
        empty="No favorites saved yet. Explore equipment and save something useful."
      >
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Location</th>
            <th>Rate</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ id, equipment }) => (
            <tr key={id}>
              <td>
                <div className="flex min-w-[210px] items-center gap-3">
                  <div className="relative size-12 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={equipment.image}
                      alt={equipment.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-ink">{equipment.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {equipment.category}
                    </p>
                  </div>
                </div>
              </td>
              <td>{equipment.location}</td>
              <td>
                <strong>{formatMoney(equipment.price)}</strong>
                <span className="block text-[10px] text-muted-foreground">
                  /{equipment.rentalType}
                </span>
              </td>
              <td>
                <StatusPill status={equipment.status} />
              </td>
              <td>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/equipment/${equipment.id}`}
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    View details
                  </Link>
                  <button
                    onClick={() => remove(equipment.id)}
                    className="table-icon text-red-600"
                    title="Remove favorite"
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

export function OwnerRentalsView() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(
    () =>
      apiFetch<{ bookings: Booking[] }>("/api/owner/rentals")
        .then((r) => setItems(r.bookings))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function update(id: string, status: string) {
    try {
      await apiFetch(`/api/owner/rentals/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(`Rental ${titleCase(status)}.`);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update rental.",
      );
    }
  }
  return (
    <>
      <PageIntro
        eyebrow="Owner workspace"
        title="Rental requests."
        description="Review customer details, dates and booking status for your equipment."
      />
      <TableFrame
        loading={loading}
        columns={items.length}
        empty="You have no rental requests yet. Approved listings will appear here when customers book them."
      >
        <thead>
          <tr>
            <th>Customer</th>
            <th>Equipment</th>
            <th>Rental duration</th>
            <th>Quantity</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Booking status</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <p className="min-w-[130px] font-bold text-ink">
                  {item.customer?.name || "Customer"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {item.customer?.email}
                </p>
              </td>
              <td className="min-w-[130px]">{item.equipmentName}</td>
              <td className="whitespace-nowrap">
                {formatDate(item.startDate)} – {formatDate(item.endDate)}
              </td>
              <td>{item.quantity}</td>
              <td className="font-bold">{formatMoney(item.totalAmount)}</td>
              <td>
                <StatusPill status={item.paymentStatus} />
              </td>
              <td>
                <StatusPill status={item.bookingStatus} />
              </td>
              <td>
                <select
                  aria-label="Update rental status"
                  className="mini-filter min-w-[125px]"
                  value={item.bookingStatus}
                  onChange={(e) => update(item.id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="rejected">Rejected</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminUsersView() {
  const [users, setUsers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const load = useCallback(
    () =>
      apiFetch<{ users: Member[] }>("/api/admin/users")
        .then((r) => setUsers(r.users))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function setRole(id: string, role: string) {
    try {
      await apiFetch(`/api/admin/users/${id}/role`, {
        method: "PATCH",
        body: { role },
      });
      toast.success("Member role updated.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update role.",
      );
    }
  }
  async function setStatus(id: string, status: string) {
    try {
      await apiFetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success("Member account updated.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update account.",
      );
    }
  }
  const visible = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="People behind the work."
        description="Manage Gearshare members, roles and account access."
      />
      <div className="mb-4 flex items-center justify-between">
        <label className="search-field max-w-sm">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
          />
        </label>
        <span className="text-xs text-muted-foreground">
          {visible.length} members
        </span>
      </div>
      <TableFrame
        loading={loading}
        columns={visible.length}
        empty="No members match this search."
      >
        <thead>
          <tr>
            <th>Member</th>
            <th>Joined</th>
            <th>Role</th>
            <th>Account status</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="flex min-w-[220px] items-center gap-3">
                  <div className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-sand text-xs font-extrabold text-forest">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name}
                        unoptimized
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      user.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink">{user.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </td>
              <td>{formatDate(user.createdAt)}</td>
              <td>
                <select
                  aria-label="Change member role"
                  className="mini-filter min-w-[120px]"
                  value={user.role}
                  onChange={(e) => setRole(user.id, e.target.value)}
                >
                  <option value="customer">Customer</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td>
                <StatusPill status={user.status} />
              </td>
              <td>
                <button
                  onClick={() =>
                    setStatus(
                      user.id,
                      user.status === "suspended" ? "active" : "suspended",
                    )
                  }
                  className={`text-xs font-bold ${user.status === "suspended" ? "text-olive" : "text-red-600"}`}
                >
                  {user.status === "suspended"
                    ? "Restore access"
                    : "Suspend user"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    </>
  );
}

export function AdminEquipmentView() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      apiFetch<{ items: Equipment[] }>("/api/admin/equipment")
        .then((r) => setItems(r.items))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function setStatus(id: string, status: string) {
    try {
      await apiFetch(`/api/admin/equipment/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(`Listing ${status}.`);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not change listing status.",
      );
    }
  }
  async function save(data: Record<string, unknown>) {
    if (!editing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/equipment/${editing.id}`, {
        method: "PATCH",
        body: data,
      });
      toast.success("Listing updated.");
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update listing.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!window.confirm("Delete this equipment listing?")) return;
    try {
      await apiFetch(`/api/equipment/${id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete listing.",
      );
    }
  }
  const visible =
    filter === "all" ? items : items.filter((item) => item.status === filter);
  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Equipment review."
        description="Approve quality listings, manage inaccurate details and keep the marketplace useful."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {["all", "pending", "approved", "rejected"].map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-2 text-[11px] font-extrabold capitalize ${filter === value ? "bg-forest text-white" : "border border-ink/10 bg-white text-muted-foreground"}`}
          >
            {value}{" "}
            {value === "all"
              ? `(${items.length})`
              : `(${items.filter((item) => item.status === value).length})`}
          </button>
        ))}
      </div>
      <TableFrame
        loading={loading}
        columns={visible.length}
        empty="No equipment listings in this view."
      >
        <thead>
          <tr>
            <th>Equipment</th>
            <th>Owner</th>
            <th>Category</th>
            <th>Rate</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="flex min-w-[205px] items-center gap-3">
                  <div className="relative size-11 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={item.image}
                      alt={item.name}
                      unoptimized
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <p className="font-bold text-ink">{item.name}</p>
                </div>
              </td>
              <td>{item.ownerId || "—"}</td>
              <td>{item.category}</td>
              <td>
                <strong>{formatMoney(item.price)}</strong>
                <span className="block text-[10px] text-muted-foreground">
                  /{item.rentalType}
                </span>
              </td>
              <td>{formatDate(item.createdAt)}</td>
              <td>
                <StatusPill status={item.status} />
              </td>
              <td>
                <div className="flex items-center gap-1">
                  {item.status === "pending" && (
                    <>
                      <button
                        title="Approve"
                        onClick={() => setStatus(item.id, "approved")}
                        className="table-icon text-olive"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        title="Reject"
                        onClick={() => setStatus(item.id, "rejected")}
                        className="table-icon text-red-600"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  <button
                    title="Edit"
                    onClick={() => setEditing(item)}
                    className="table-icon"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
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
      {editing && (
        <Modal title="Edit equipment listing" onClose={() => setEditing(null)}>
          <EquipmentForm
            initial={editing}
            onSubmit={save}
            submitText="Save listing"
            busy={busy}
          />
        </Modal>
      )}
    </>
  );
}

export function AdminRentalsView() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const load = useCallback(
    () =>
      apiFetch<{ bookings: Booking[] }>("/api/admin/rentals")
        .then((r) => setItems(r.bookings))
        .catch((e) => toast.error(e.message))
        .finally(() => setLoading(false)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function update(id: string, status: string) {
    try {
      await apiFetch(`/api/admin/rentals/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success("Rental status updated.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update rental.",
      );
    }
  }
  const visible =
    filter === "all"
      ? items
      : items.filter((item) => item.bookingStatus === filter);
  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Rental activity."
        description="Monitor bookings from customers and owners across the marketplace."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          "all",
          "pending",
          "confirmed",
          "active",
          "completed",
          "cancelled",
        ].map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-2 text-[11px] font-extrabold capitalize ${filter === value ? "bg-forest text-white" : "border border-ink/10 bg-white text-muted-foreground"}`}
          >
            {value}
          </button>
        ))}
      </div>
      <TableFrame
        loading={loading}
        columns={visible.length}
        empty="No rental records to show."
      >
        <thead>
          <tr>
            <th>Customer</th>
            <th>Owner</th>
            <th>Equipment</th>
            <th>Rental duration</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Booking</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((item) => (
            <tr key={item.id}>
              <td>
                <p className="min-w-[120px] font-bold">
                  {item.customer?.name || "Customer"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {item.customer?.email}
                </p>
              </td>
              <td className="min-w-[120px]">{item.owner?.name || "Owner"}</td>
              <td className="min-w-[140px] font-bold">{item.equipmentName}</td>
              <td className="whitespace-nowrap">
                {formatDate(item.startDate)} – {formatDate(item.endDate)}
              </td>
              <td className="font-bold">{formatMoney(item.totalAmount)}</td>
              <td>
                <StatusPill status={item.paymentStatus} />
              </td>
              <td>
                <StatusPill status={item.bookingStatus} />
              </td>
              <td>
                <select
                  aria-label="Manage rental status"
                  className="mini-filter min-w-[125px]"
                  value={item.bookingStatus}
                  onChange={(e) => update(item.id, e.target.value)}
                >
                  {[
                    "pending",
                    "confirmed",
                    "active",
                    "completed",
                    "cancelled",
                    "rejected",
                  ].map((option) => (
                    <option key={option} value={option}>
                      {titleCase(option)}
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

export function ProfileView() {
  const [profile, setProfile] = useState<{
    name: string;
    email: string;
    image: string;
    role: string;
    phone: string;
    address: string;
    createdAt?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiFetch<{ profile: NonNullable<typeof profile> }>("/api/profile")
      .then((result) => setProfile(result.profile))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    try {
      await apiFetch("/api/profile", { method: "PATCH", body: profile });
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update profile.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading || !profile)
    return <div className="h-80 animate-pulse rounded-2xl bg-sand" />;
  return (
    <>
      <PageIntro
        eyebrow="Your account"
        title="Your profile."
        description="Keep your contact details up to date so people can coordinate with you."
      />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[0.65fr_1.35fr]">
        <div className="rounded-2xl bg-forest p-7 text-white">
          <div className="relative grid size-20 place-items-center overflow-hidden rounded-2xl bg-lime text-forest">
            {profile.image ? (
              <Image
                src={profile.image}
                alt={profile.name}
                unoptimized
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <span className="font-heading text-3xl font-extrabold">
                {profile.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <h2 className="mt-5 font-heading text-xl font-extrabold">
            {profile.name}
          </h2>
          <p className="mt-1 break-all text-xs text-white/55">
            {profile.email}
          </p>
          <span className="mt-5 inline-flex rounded-full bg-lime/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-lime">
            {profile.role}
          </span>
          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="text-[10px] uppercase tracking-widest text-white/35">
              Member since
            </p>
            <p className="mt-1 text-sm font-semibold">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>
        <form
          onSubmit={save}
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <h3 className="font-heading text-lg font-extrabold">
            Personal information
          </h3>
          <p className="mb-7 mt-1 text-xs text-muted-foreground">
            Your email address is managed by the authentication system and
            cannot be changed here.
          </p>
          <div className="space-y-5">
            <Field label="Full name">
              <input
                className="form-control"
                required
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
              />
            </Field>
            <Field label="Email address">
              <input
                className="form-control bg-sand/60"
                readOnly
                value={profile.email}
              />
            </Field>
            <Field label="Profile image URL">
              <input
                className="form-control"
                type="url"
                value={profile.image}
                onChange={(e) =>
                  setProfile({ ...profile, image: e.target.value })
                }
                placeholder="https://…"
              />
            </Field>
            <Field label="Phone number">
              <input
                className="form-control"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                placeholder="Your contact number"
              />
            </Field>
            <Field label="Address">
              <textarea
                className="form-control min-h-20"
                value={profile.address}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                placeholder="Your current address"
              />
            </Field>
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="btn-dark mt-7 h-12 w-full rounded-xl"
          >
            {busy ? "Saving profile…" : "Save profile changes"}
          </Button>
        </form>
      </div>
    </>
  );
}
