"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Package,
  ShieldCheck,
  Users,
  Wrench,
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
import { Button } from "@/components/ui/button";

type Analytics = {
  totalUsers?: number;
  totalEquipment?: number;
  totalBookings?: number;
  pendingApprovals?: number;
  completedRentals?: number;
  totalRevenue?: number;
  equipmentCount?: number;
  totalEarnings?: number;
  monthlyBookings?: { month: string; bookings: number }[];
  monthlyEarnings?: { month: string; earnings: number }[];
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

export function DashboardHome() {
  const { data: session } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics>({});
  const [customerSummary, setCustomerSummary] = useState({
    rentals: 0,
    favorites: 0,
  });
  const [loading, setLoading] = useState(true);
  const role = session?.user.role || "customer";
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    const endpoint =
      role === "admin"
        ? "/api/analytics/admin"
        : role === "owner"
          ? "/api/analytics/owner"
          : null;
    if (endpoint)
      apiFetch<{ analytics: Analytics }>(endpoint)
        .then((result) => {
          if (!cancelled) setAnalytics(result.analytics);
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    else
      Promise.all([
        apiFetch<{ bookings: unknown[] }>("/api/customer/rentals"),
        apiFetch<{ items: unknown[] }>("/api/customer/favorites"),
      ])
        .then(([rentals, favorites]) => {
          if (!cancelled)
            setCustomerSummary({
              rentals: rentals.bookings.length,
              favorites: favorites.items.length,
            });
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
  const ownerChart = analytics.monthlyEarnings || [];
  const adminChart = analytics.monthlyBookings || [];
  const chartData = role === "owner" ? ownerChart : adminChart;
  const dataKey = role === "owner" ? "earnings" : "bookings";

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-olive">Overview</p>
          <h1 className="page-title mt-2">
            Your work, <span className="text-olive">at a glance.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A clear view of what is happening in your Gearshare space.
          </p>
        </div>
        {role === "owner" && (
          <Button
            onClick={() => router.push("/dashboard/owner/add-equipment")}
            className="btn-dark rounded-full"
          >
            <Wrench size={16} /> Add equipment
          </Button>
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
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Metric
              label="Total users"
              value={analytics.totalUsers || 0}
              note="Registered Gearshare members"
              icon={Users}
            />
            <Metric
              label="Equipment listings"
              value={analytics.totalEquipment || 0}
              note="Across all owners"
              icon={Package}
            />
            <Metric
              label="Rental requests"
              value={analytics.totalBookings || 0}
              note="All booking records"
              icon={ClipboardList}
            />
            <Metric
              label="Needs approval"
              value={analytics.pendingApprovals || 0}
              note="Equipment awaiting review"
              icon={ShieldCheck}
            />
            <Metric
              label="Completed rentals"
              value={analytics.completedRentals || 0}
              note="Marked as completed"
              icon={BadgeCheck}
            />
            <Metric
              label="Recorded revenue"
              value={formatMoney(analytics.totalRevenue || 0)}
              note="Paid transactions only"
              icon={CircleDollarSign}
            />
          </div>
          <div className="chart-card">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="eyebrow text-olive">Platform activity</p>
                <h2 className="mt-2 font-heading text-xl font-extrabold">
                  Monthly rental requests
                </h2>
              </div>
              <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold text-muted-foreground">
                This year
              </span>
            </div>
            <div className="h-[280px]">
              {chartData.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e8e8df"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b9188", fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b9188", fontSize: 11 }}
                    />
                    <Tooltip cursor={{ fill: "#eef1e5" }} />
                    <Bar
                      dataKey={dataKey}
                      fill="#4c6849"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-sm text-muted-foreground">
                  No rental statistics yet.
                </p>
              )}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <QuickLink
              title="Review new equipment"
              body="Approve or reject owner listings."
              href="/dashboard/admin/equipment"
              icon={Package}
            />
            <QuickLink
              title="Manage platform users"
              body="Update member roles and account status."
              href="/dashboard/admin/users"
              icon={Users}
            />
          </div>
        </>
      ) : role === "owner" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Metric
              label="Listed equipment"
              value={analytics.equipmentCount || 0}
              note="Your total submissions"
              icon={Package}
            />
            <Metric
              label="Completed rentals"
              value={analytics.completedRentals || 0}
              note="Successfully completed"
              icon={CalendarDays}
            />
            <Metric
              label="Recorded earnings"
              value={formatMoney(analytics.totalEarnings || 0)}
              note="Paid transactions only"
              icon={CircleDollarSign}
            />
          </div>
          <div className="chart-card">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="eyebrow text-olive">Your rental business</p>
                <h2 className="mt-2 font-heading text-xl font-extrabold">
                  Monthly earnings
                </h2>
              </div>
              <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold text-muted-foreground">
                This year · BDT
              </span>
            </div>
            <div className="h-[280px]">
              {ownerChart.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={ownerChart}
                    margin={{ top: 5, right: 5, left: -15, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e8e8df"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b9188", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b9188", fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value) => formatMoney(Number(value))}
                    />
                    <Bar
                      dataKey="earnings"
                      fill="#4c6849"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-sm text-muted-foreground">
                  No earnings have been recorded yet. The payment gateway is
                  currently a placeholder.
                </p>
              )}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <QuickLink
              title="Add a new listing"
              body="Share your equipment with the marketplace."
              href="/dashboard/owner/add-equipment"
              icon={Wrench}
            />
            <QuickLink
              title="Review rental requests"
              body="See customers requesting your equipment."
              href="/dashboard/owner/rentals"
              icon={ClipboardList}
            />
          </div>
        </>
      ) : (
        <>
          <div className="rounded-3xl bg-forest p-7 text-white sm:p-10">
            <p className="eyebrow text-lime">Your Gearshare space</p>
            <h2 className="mt-3 max-w-xl font-heading text-3xl font-extrabold tracking-[-0.06em] sm:text-4xl">
              Find it. Book it.{" "}
              <span className="text-lime">Make it happen.</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-white/60">
              Explore equipment for your next project or keep the things you
              love close in your favorites.
            </p>
            <Button
              onClick={() => router.push("/equipment")}
              className="btn-lime mt-6 rounded-full"
            >
              Explore equipment <ArrowUpRight size={16} />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Metric
              label="Your rental requests"
              value={customerSummary.rentals}
              note="All your rental activity"
              icon={ClipboardList}
            />
            <Metric
              label="Saved equipment"
              value={customerSummary.favorites}
              note="Items in your favorites"
              icon={Package}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <QuickLink
              title="Your rentals"
              body="Track request status and payment information."
              href="/dashboard/customer/rentals"
              icon={CalendarDays}
            />
            <QuickLink
              title="Your favorites"
              body="Return to equipment you want to remember."
              href="/dashboard/customer/favorites"
              icon={Package}
            />
          </div>
        </>
      )}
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
    <a href={href} className="quick-link-card group">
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
    </a>
  );
}
