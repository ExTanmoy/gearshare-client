"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  CircleDollarSign,
  ClipboardList,
  FolderKanban,
  Heart,
  Package,
  ShieldCheck,
  Star,
  Store,
  UserCheck,
  Users,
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
import { useSession } from "@/lib/auth-client";
import { apiFetch, formatMoney } from "@/lib/api";
import type { UserRole } from "@/lib/types";

type Analytics = {
  totalOrders?: number;
  deliveredOrders?: number;
  wishlistCount?: number;
  reviewsWritten?: number;
  totalSpent?: number;
  listingCount?: number;
  activeListings?: number;
  pendingListings?: number;
  totalEarnings?: number;
  avgRating?: number;
  reviewCount?: number;
  monthlyEarnings?: { month: string; earnings: number }[];
  totalUsers?: number;
  totalOwners?: number;
  pendingApplications?: number;
  totalCategories?: number;
  totalListings?: number;
  totalReviews?: number;
  totalRevenue?: number;
  monthlyOrders?: { month: string; orders: number }[];
};

function Metric({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  note: string;
  icon: typeof Users;
}) {
  return (
    <div className="metric-card">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-muted-foreground">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-lime/40 text-forest">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-5 font-heading text-3xl font-extrabold tracking-[-0.06em] text-ink">
        {value}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">{note}</p>
    </div>
  );
}

function QuickLink({
  title,
  body,
  href,
  icon: Icon,
}: {
  title: string;
  body: string;
  href: string;
  icon: typeof Package;
}) {
  return (
    <Link href={href} className="quick-link-card group">
      <span className="grid size-11 place-items-center rounded-xl bg-lime/40 text-forest">
        <Icon size={20} />
      </span>
      <div className="mt-5 flex items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-extrabold">{title}</h3>
        <ArrowUpRight
          size={17}
          className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
        />
      </div>
      <p className="mt-2 text-xs leading-6 text-muted-foreground">{body}</p>
    </Link>
  );
}

export function DashboardHome() {
  const { data: session } = useSession();
  const [role, setRole] = useState<UserRole>(
    session?.user?.role === "admin" || session?.user?.role === "owner"
      ? session.user.role
      : "customer",
  );
  const [analytics, setAnalytics] = useState<Analytics>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;

    apiFetch<{ user: { role: UserRole } }>("/api/auth/me")
      .then((res) => {
        const resolvedRole = res.user?.role || role;
        if (!cancelled) setRole(resolvedRole);
        const endpoint =
          resolvedRole === "admin"
            ? "/api/dashboard/admin"
            : resolvedRole === "owner"
              ? "/api/dashboard/owner"
              : "/api/dashboard/customer";
        return apiFetch<{ analytics: Analytics }>(endpoint);
      })
      .then((res) => {
        if (!cancelled && res?.analytics) setAnalytics(res.analytics);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session, role]);

  if (!session) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-olive">Overview</p>
          <h1 className="page-title mt-2">
            Marketplace <span className="text-olive">at a glance.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Live metrics from your GearShare account.
          </p>
        </div>
        {role === "owner" && (
          <Link
            href="/dashboard/owner/listings/create"
            className="btn-dark inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold"
          >
            <Package size={16} /> Create Listing
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-sand" />
          ))}
        </div>
      ) : role === "admin" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Total Users" value={analytics.totalUsers || 0} note={`${analytics.totalOwners || 0} verified owners`} icon={Users} />
            <Metric label="Pending Owner Apps" value={analytics.pendingApplications || 0} note="Awaiting review" icon={UserCheck} />
            <Metric label="Listings" value={analytics.totalListings || 0} note={`${analytics.pendingListings || 0} pending approval`} icon={Package} />
            <Metric label="Total Revenue" value={formatMoney(analytics.totalRevenue || 0)} note="Paid Stripe orders" icon={CircleDollarSign} />
            <Metric label="Total Orders" value={analytics.totalOrders || 0} note={`${analytics.deliveredOrders || 0} delivered`} icon={ClipboardList} />
            <Metric label="Categories" value={analytics.totalCategories || 0} note="Marketplace catalog" icon={FolderKanban} />
            <Metric label="Reviews" value={analytics.totalReviews || 0} note="Verified buyer feedback" icon={Star} />
            <Metric label="Moderation Queue" value={(analytics.pendingListings || 0) + (analytics.pendingApplications || 0)} note="Listings + applications" icon={ShieldCheck} />
          </div>

          <div className="chart-card">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="eyebrow text-olive">Platform activity</p>
                <h2 className="mt-2 font-heading text-xl font-extrabold">Monthly orders</h2>
              </div>
              <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold text-muted-foreground">
                This year
              </span>
            </div>
            <div className="h-70">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyOrders || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                  <Tooltip cursor={{ fill: "#eef1e5" }} />
                  <Bar dataKey="orders" fill="#4c6849" radius={[7, 7, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <QuickLink title="Review owner applications" body="Approve or reject sellers applying with business & NID documents." href="/dashboard/admin/applications" icon={UserCheck} />
            <QuickLink title="Moderate listings" body="Approve pending gear and feature top listings on the homepage." href="/dashboard/admin/listings" icon={Package} />
            <QuickLink title="Manage categories" body="Create, update, or deactivate marketplace categories." href="/dashboard/admin/categories" icon={FolderKanban} />
          </div>
        </>
      ) : role === "owner" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Total Listings" value={analytics.listingCount || 0} note={`${analytics.activeListings || 0} live · ${analytics.pendingListings || 0} pending`} icon={Package} />
            <Metric label="Total Earnings" value={formatMoney(analytics.totalEarnings || 0)} note="Paid orders" icon={CircleDollarSign} />
            <Metric label="Delivered Orders" value={analytics.deliveredOrders || 0} note={`of ${analytics.totalOrders || 0} total orders`} icon={BadgeCheck} />
            <Metric label="Seller Rating" value={analytics.avgRating ? `${analytics.avgRating}/5` : "—"} note={`${analytics.reviewCount || 0} verified reviews`} icon={Star} />
          </div>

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
            <div className="h-70">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyEarnings || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8e8df" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8b9188", fontSize: 11 }} />
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                  <Bar dataKey="earnings" fill="#4c6849" radius={[7, 7, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <QuickLink title="Manage my listings" body="Edit details, images, and monitor admin approval status." href="/dashboard/owner/listings" icon={Package} />
            <QuickLink title="Process seller orders" body="Confirm, ship, and track orders from buyers." href="/dashboard/owner/sales" icon={ClipboardList} />
          </div>
        </>
      ) : (
        <>
          <div className="rounded-3xl bg-forest p-7 text-white sm:p-10">
            <p className="eyebrow text-lime">Buyer workspace</p>
            <h2 className="mt-3 max-w-xl font-heading text-3xl font-extrabold tracking-[-0.06em] sm:text-4xl">
              Find trusted gear. <span className="text-lime">Buy with confidence.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/60">
              Track your orders, manage saved items in your wishlist, or apply to become a verified owner.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/listings"
                className="btn-lime inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold"
              >
                Browse marketplace <ArrowUpRight size={16} />
              </Link>
              <Link
                href="/dashboard/become-owner"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-6 text-xs font-bold text-white hover:bg-white/10"
              >
                <Store size={15} /> Become an owner
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="My Orders" value={analytics.totalOrders || 0} note={`${analytics.deliveredOrders || 0} delivered`} icon={ClipboardList} />
            <Metric label="Total Spent" value={formatMoney(analytics.totalSpent || 0)} note="Completed payments" icon={CircleDollarSign} />
            <Metric label="Wishlist" value={analytics.wishlistCount || 0} note="Saved listings" icon={Heart} />
            <Metric label="Reviews Written" value={analytics.reviewsWritten || 0} note="Delivered orders" icon={Star} />
          </div>
        </>
      )}
    </div>
  );
}
