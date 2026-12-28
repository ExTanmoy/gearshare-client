"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Check,
  CircleDollarSign,
  ClipboardList,
  Eye,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  UserCheck,
  Users,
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
import type {
  Category,
  Listing,
  Order,
  OwnerApplication,
  PaymentRecord,
  Review,
  UserProfile,
} from "@/lib/types";
import { ConfirmDialog, Field, Modal, PageIntro, StatusPill, TableFrame } from "./shared";

type AdminAnalytics = {
  totalUsers: number;
  totalCustomers: number;
  totalOwners: number;
  pendingOwners: number;
  approvedOwners: number;
  pendingApplications: number;
  totalCategories: number;
  totalListings: number;
  pendingListings: number;
  listingStatusDistribution: { status: string; count: number }[];
  totalOrders: number;
  deliveredOrders: number;
  totalReviews: number;
  totalRevenue: number;
  monthlyRevenue: { month: string; revenue: number }[];
  monthlyOrders: { month: string; orders: number }[];
  monthlyListings: { month: string; listings: number }[];
  ownerApprovalTrends: { month: string; approvals: number }[];
  popularCategories: { categoryId: string; name: string; listingCount: number; totalViews: number }[];
};

export function AdminOverviewView() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ analytics: AdminAnalytics }>("/api/dashboard/admin")
      .then((res) => setData(res.analytics))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-sand" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageIntro
        eyebrow="Admin dashboard"
        title="Platform analytics."
        description="Live marketplace metrics powered by MongoDB aggregation pipelines."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Customers</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Users size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.totalCustomers || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.totalUsers || 0} total accounts</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Owners</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Store size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.totalOwners || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Seller accounts</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Pending Owners</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><UserCheck size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.pendingOwners || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.pendingApplications || 0} open applications</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Approved Owners</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Check size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.approvedOwners || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Verified sellers</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Listings</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Package size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.totalListings || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.pendingListings || 0} pending moderation</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Orders</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><ClipboardList size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.totalOrders || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.deliveredOrders || 0} delivered</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Revenue</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><CircleDollarSign size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{formatMoney(data.totalRevenue || 0)}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">Verified Stripe payments</p>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground">Total Reviews</p>
            <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest"><Star size={18} /></span>
          </div>
          <p className="mt-4 font-heading text-3xl font-extrabold">{data.totalReviews || 0}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{data.totalCategories || 0} categories</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="chart-card">
          <p className="eyebrow text-olive">Trends</p>
          <h2 className="mb-5 mt-1 font-heading text-xl font-extrabold">Monthly order trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyOrders || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#4c6849" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <p className="eyebrow text-olive">Catalog growth</p>
          <h2 className="mb-5 mt-1 font-heading text-xl font-extrabold">Monthly listing trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyListings || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="listings" fill="#172b23" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <p className="eyebrow text-olive">Revenue</p>
          <h2 className="mb-5 mt-1 font-heading text-xl font-extrabold">Monthly revenue (BDT)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Bar dataKey="revenue" fill="#58734e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <p className="eyebrow text-olive">Onboarding</p>
          <h2 className="mb-5 mt-1 font-heading text-xl font-extrabold">Owner approval trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.ownerApprovalTrends || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="approvals" fill="#88a65e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-heading text-xl font-extrabold">Listing Status Distribution</h2>
          <div className="mt-5 space-y-3">
            {data.listingStatusDistribution?.length ? (
              data.listingStatusDistribution.map((row) => (
                <div key={row.status} className="flex items-center justify-between rounded-xl bg-sand/60 px-4 py-3 text-xs">
                  <StatusPill status={row.status} />
                  <span className="font-extrabold text-ink">{row.count} listing{row.count === 1 ? "" : "s"}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No listing data yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-heading text-xl font-extrabold">Popular Categories</h2>
          <div className="mt-5 space-y-3">
            {data.popularCategories?.length ? (
              data.popularCategories.map((cat) => (
                <div key={cat.categoryId} className="flex items-center justify-between rounded-xl bg-sand/60 px-4 py-3 text-xs">
                  <div>
                    <p className="font-bold text-ink">{cat.name}</p>
                    <p className="text-[10px] text-muted-foreground">{cat.totalViews} total views</p>
                  </div>
                  <span className="font-extrabold text-forest">{cat.listingCount} live</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No category activity yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    const qs = params.toString();
    return apiFetch<{ users: UserProfile[] }>(`/api/users${qs ? `?${qs}` : ""}`)
      .then((res) => setUsers(res.users || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [search]);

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

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Manage users."
        description="Search accounts by name or email, view details, ban/unban, or promote eligible customers to owner."
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <label className="search-field max-w-sm">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
          />
        </label>
        <span className="text-xs text-muted-foreground">{users.length} users</span>
      </div>
      <TableFrame
        loading={loading}
        count={users.length}
        empty="No users match this search."
      >
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Owner status</th>
            <th>Account</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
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
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(user)}
                    title="View details"
                    className="table-icon"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBan(user)}
                    className={`text-xs font-bold ${
                      user.isBanned ? "text-olive" : "text-red-600"
                    }`}
                  >
                    {user.isBanned ? "Unban" : "Ban"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>

      {selectedUser && (
        <Modal
          title={selectedUser.name}
          onClose={() => setSelectedUser(null)}
        >
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Email</p>
                <p className="mt-1 font-semibold">{selectedUser.email}</p>
              </div>
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Phone</p>
                <p className="mt-1 font-semibold">{selectedUser.phone || "—"}</p>
              </div>
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Role</p>
                <p className="mt-1 font-semibold capitalize">{selectedUser.role}</p>
              </div>
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Owner Status</p>
                <p className="mt-1 font-semibold capitalize">{selectedUser.ownerStatus || "none"}</p>
              </div>
            </div>
            <div className="rounded-xl bg-sand/60 p-4">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">Address</p>
              <p className="mt-1 font-semibold">{selectedUser.address || "—"}</p>
            </div>
            {selectedUser.role === "customer" && (
              <Button
                type="button"
                onClick={async () => {
                  await setRole(selectedUser.id, "owner");
                  setSelectedUser(null);
                }}
                className="btn-dark h-11 w-full rounded-xl"
              >
                Promote to Approved Owner
              </Button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

export function AdminOwnersView() {
  const [owners, setOwners] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({ role: "owner" });
    if (statusFilter !== "all") params.set("ownerStatus", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    return apiFetch<{ users: UserProfile[] }>(`/api/users?${params.toString()}`)
      .then((res) => setOwners(res.users || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [statusFilter, search]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleBan(owner: UserProfile) {
    try {
      await apiFetch(`/api/users/${owner.id}/status`, {
        method: "PATCH",
        body: { isBanned: !owner.isBanned },
      });
      toast.success(owner.isBanned ? "Owner restored." : "Owner suspended.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update owner.");
    }
  }

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Manage owners."
        description="Inspect owner accounts, verification status, listing counts, and paid sales revenue."
        action={
          <Link
            href="/dashboard/admin/applications"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            <UserCheck size={15} /> Review Applications
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "rejected"].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`rounded-full px-4 py-2 text-[11px] font-extrabold capitalize ${
                statusFilter === val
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
          placeholder="Search owner or business…"
          className="mini-filter min-w-56"
        />
      </div>

      <TableFrame
        loading={loading}
        count={owners.length}
        empty="No owner accounts match this filter."
      >
        <thead>
          <tr>
            <th>Owner</th>
            <th>Business</th>
            <th>Listings</th>
            <th>Sales</th>
            <th>Verification</th>
            <th>Account</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {owners.map((owner) => (
            <tr key={owner.id}>
              <td>
                <p className="font-bold text-ink">{owner.name}</p>
                <p className="text-[10px] text-muted-foreground">{owner.email}</p>
              </td>
              <td>{owner.businessName || "—"}</td>
              <td className="font-bold text-ink">{owner.listingCount || 0}</td>
              <td>
                <p className="font-bold text-ink">{formatMoney(owner.salesRevenue || 0)}</p>
                <p className="text-[10px] text-muted-foreground">{owner.salesCount || 0} paid orders</p>
              </td>
              <td>
                <StatusPill status={owner.ownerStatus || "none"} />
              </td>
              <td>
                <StatusPill status={owner.isBanned ? "banned" : "active"} />
              </td>
              <td>
                <button
                  type="button"
                  onClick={() => toggleBan(owner)}
                  className={`text-xs font-bold ${
                    owner.isBanned ? "text-olive" : "text-red-600"
                  }`}
                >
                  {owner.isBanned ? "Restore" : "Suspend"}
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
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectBusy, setRejectBusy] = useState(false);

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

  async function decide(
    id: string,
    status: "approved" | "rejected",
    rejectionReason = "",
  ) {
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
                      onClick={() => setRejectTarget(app.id)}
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

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Reject owner application?"
        description="The applicant will be notified of your decision and may reapply later."
        confirmLabel="Reject Application"
        inputLabel="Optional rejection reason"
        inputPlaceholder="e.g. Please upload a clearer NID document."
        busy={rejectBusy}
        onCancel={() => setRejectTarget(null)}
        onConfirm={async (reason) => {
          if (!rejectTarget) return;
          setRejectBusy(true);
          await decide(rejectTarget, "rejected", reason.trim());
          setRejectBusy(false);
          setRejectTarget(null);
        }}
      />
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

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function remove(id: string) {
    setDeleteBusy(true);
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      toast.success("Category deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category.");
    } finally {
      setDeleteBusy(false);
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
                    onClick={() => setDeleteTarget(cat.id)}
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
        title="Delete category?"
        description="This action permanently removes the category if no listings depend on it."
        confirmLabel="Delete Category"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void remove(deleteTarget);
        }}
      />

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
  const [sort, setSort] = useState("recent");

  const load = useCallback(
    () => {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search.trim()) params.set("search", search.trim());
      if (sort !== "recent") params.set("sort", sort);
      const qs = params.toString();
      return apiFetch<{ items: Listing[] }>(
        `/api/listings/admin/all${qs ? `?${qs}` : ""}`,
      )
        .then((res) => setItems(res.items || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false));
    },
    [filter, search, sort],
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

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function remove(id: string) {
    setDeleteBusy(true);
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast.success("Listing removed.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete listing.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const visible = items;

  return (
    <>
      <PageIntro
        eyebrow="Admin workspace"
        title="Listings moderation."
        description="Search, filter, sort, approve, reject, feature, or remove marketplace listings."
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
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings…"
            aria-label="Search admin listings"
            className="mini-filter min-w-48"
          />
          <select
            aria-label="Sort admin listings"
            className="mini-filter"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="recent">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="views">Most viewed</option>
          </select>
        </div>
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
        title="Remove listing?"
        description="Listings with historical orders are archived to preserve order records; otherwise they are permanently deleted."
        confirmLabel="Remove Listing"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void remove(deleteTarget);
        }}
      />
    </>
  );
}

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundTarget, setRefundTarget] = useState<string | null>(null);
  const [refundBusy, setRefundBusy] = useState(false);

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status !== "all") params.set("status", status);
    if (paymentStatus !== "all") params.set("paymentStatus", paymentStatus);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const qs = params.toString();
    return apiFetch<{ orders: Order[] }>(`/api/orders/admin/all${qs ? `?${qs}` : ""}`)
      .then((res) => setOrders(res.orders || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [search, status, paymentStatus, from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  async function update(id: string, body: { status?: string; paymentStatus?: string }) {
    try {
      await apiFetch(`/api/orders/admin/${id}/status`, {
        method: "PATCH",
        body,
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
        title="Manage orders."
        description="Search by order ID or customer, filter by status, payment status, and date, or handle refunds."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID or customer…"
          className="mini-filter min-w-56"
        />
        <select
          aria-label="Filter order status"
          className="mini-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((st) => (
            <option key={st} value={st}>{titleCase(st)}</option>
          ))}
        </select>
        <select
          aria-label="Filter payment status"
          className="mini-filter"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
        >
          <option value="all">All payments</option>
          {["unpaid", "paid", "failed", "refunded"].map((ps) => (
            <option key={ps} value={ps}>{titleCase(ps)}</option>
          ))}
        </select>
        <input
          type="date"
          aria-label="From date"
          className="mini-filter"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <input
          type="date"
          aria-label="To date"
          className="mini-filter"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>

      <TableFrame loading={loading} count={orders.length} empty="No orders match these filters.">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Listing</th>
            <th>Customer</th>
            <th>Owner</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Manage</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="font-mono text-[10px] font-bold">
                #{order.id.slice(-8).toUpperCase()}
              </td>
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="View details"
                    onClick={() => setSelectedOrder(order)}
                    className="table-icon"
                  >
                    <Eye size={15} />
                  </button>
                  <select
                    aria-label="Manage order"
                    className="mini-filter min-w-28"
                    value={order.status}
                    onChange={(e) => update(order.id, { status: e.target.value })}
                  >
                    {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((st) => (
                      <option key={st} value={st}>
                        {titleCase(st)}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>

      {selectedOrder && (
        <Modal
          title={`Order #${selectedOrder.id.slice(-8).toUpperCase()}`}
          onClose={() => setSelectedOrder(null)}
        >
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Customer</p>
                <p className="mt-1 font-bold">{selectedOrder.customer?.name || "—"}</p>
                <p className="text-xs text-muted-foreground">{selectedOrder.customer?.email}</p>
              </div>
              <div className="rounded-xl bg-sand/60 p-4">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Owner</p>
                <p className="mt-1 font-bold">{selectedOrder.owner?.businessName || selectedOrder.owner?.name || "—"}</p>
                <p className="text-xs text-muted-foreground">{selectedOrder.owner?.email}</p>
              </div>
            </div>
            <div className="rounded-xl bg-sand/60 p-4">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">Listing &amp; Shipping</p>
              <p className="mt-1 font-bold">{selectedOrder.listingTitle} — {formatMoney(selectedOrder.amount)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{selectedOrder.shippingAddress}</p>
            </div>
            {selectedOrder.paymentStatus === "paid" && selectedOrder.status !== "refunded" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setRefundTarget(selectedOrder.id)}
                className="w-full rounded-xl border-red-200 text-red-600 hover:bg-red-50"
              >
                Process Refund Status
              </Button>
            )}
          </div>
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Mark order as refunded?"
        description="This updates the order and payment ledger records to refunded status."
        confirmLabel="Confirm Refund"
        busy={refundBusy}
        onCancel={() => setRefundTarget(null)}
        onConfirm={async () => {
          if (!refundTarget) return;
          setRefundBusy(true);
          await update(refundTarget, { status: "refunded", paymentStatus: "refunded" });
          setRefundBusy(false);
          setRefundTarget(null);
          setSelectedOrder(null);
        }}
      />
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
        title="Transactions."
        description="Verified Stripe transactions across the marketplace."
      />
      <TableFrame
        loading={loading}
        count={payments.length}
        empty="No payment records yet."
      >
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Owner</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="font-mono text-[10px]">{p.transactionId || "—"}</td>
              <td className="font-mono text-[10px]">{p.orderId}</td>
              <td>{p.customer?.name || "—"}</td>
              <td>{p.owner?.businessName || p.owner?.name || "—"}</td>
              <td className="font-bold text-ink">{formatMoney(p.amount)}</td>
              <td className="uppercase">{p.method}</td>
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

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function remove(id: string) {
    setDeleteBusy(true);
    try {
      await apiFetch(`/api/reviews/admin/${id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    } finally {
      setDeleteBusy(false);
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
                  onClick={() => setDeleteTarget(r.id)}
                  className="table-icon text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete review?"
        description="This permanently removes the buyer review from the listing and seller profile."
        confirmLabel="Delete Review"
        busy={deleteBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void remove(deleteTarget);
        }}
      />
    </>
  );
}
