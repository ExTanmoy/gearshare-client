"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Heart,
  Home,
  LogOut,
  Package,
  Plus,
  ShieldCheck,
  Star,
  Store,
  UserCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { OwnerStatus, UserRole } from "@/lib/types";

type NavItem = { href: string; label: string; icon: typeof Home };

const navigation: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: Home },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ClipboardList },
    { href: "/dashboard/customer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/become-owner", label: "Become an Owner", icon: Store },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserRound },
  ],
  owner: [
    { href: "/dashboard/owner", label: "Overview", icon: Home },
    { href: "/dashboard/owner/listings/create", label: "Create Listing", icon: Plus },
    { href: "/dashboard/owner/listings", label: "My Listings", icon: Package },
    { href: "/dashboard/owner/sales", label: "My Sales", icon: ClipboardList },
    { href: "/dashboard/owner/purchases", label: "My Purchases", icon: CreditCard },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: Home },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/owners", label: "Owners", icon: Store },
    { href: "/dashboard/admin/applications", label: "Owner Apps", icon: UserCheck },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderKanban },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/profile", label: "Profile Settings", icon: UserRound },
  ],
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [liveRole, setLiveRole] = useState<UserRole | null>(null);
  const [ownerStatus, setOwnerStatus] = useState<OwnerStatus>("none");

  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!session) return;

    apiFetch<{ user: { role: UserRole; ownerStatus: OwnerStatus } }>("/api/auth/me")
      .then((res) => {
        if (res.user) {
          setLiveRole(res.user.role);
          setOwnerStatus(res.user.ownerStatus || "none");
        }
      })
      .catch(() => {
        // Fallback to session claims on transient API failure (never log user out)
        const r = session.user.role;
        setLiveRole(r === "admin" || r === "owner" ? r : "customer");
      });
  }, [isPending, session, router, pathname]);

  if (isPending || !session) {
    return (
      <div className="container-shell py-24">
        <div className="h-64 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  }

  const sessionRole =
    session.user.role === "admin" || session.user.role === "owner"
      ? session.user.role
      : "customer";
  const role: UserRole = liveRole || sessionRole;
  const links = navigation[role];

  async function logout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="dashboard-layout bg-[#f4f4ef]">
      <aside className="dashboard-sidebar">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-lime text-forest">
            <Package size={20} />
          </span>
          <span className="font-heading text-xl font-extrabold tracking-[-0.06em] text-white">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>
        <div className="mb-4 px-3">
          <p className="eyebrow text-white/35">Workspace</p>
        </div>
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href ||
              (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`dashboard-nav-link ${active ? "dashboard-nav-active" : ""}`}
              >
                <Icon size={17} />
                <span>{link.label}</span>
                {active && <ChevronRight size={14} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-lime/20 text-lime">
            <ShieldCheck size={18} />
          </div>
          <p className="mt-3 text-xs font-bold text-white">
            {role === "admin"
              ? "Admin Control"
              : role === "owner"
                ? ownerStatus === "approved"
                  ? "Verified Owner"
                  : "Owner Pending"
                : "Buyer Workspace"}
          </p>
          <p className="mt-1 text-[10px] leading-5 text-white/45">
            {role === "admin"
              ? "Approve owners, moderate listings, monitor payments."
              : role === "owner"
                ? ownerStatus === "approved"
                  ? "Manage listings, orders, and buyer reviews."
                  : "Awaiting admin approval to create listings."
                : "Track orders, wishlist, and become a verified owner."}
          </p>
        </div>

        <div className="mt-auto pt-8">
          <button
            onClick={logout}
            className="dashboard-nav-link w-full text-white/55 hover:text-white"
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
          <Link
            href="/listings"
            className="mt-2 flex items-center gap-2 px-3 py-3 text-[11px] font-bold text-white/35 hover:text-white/80"
          >
            <ArrowLeft size={14} /> Browse marketplace
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow text-olive">GearShare workspace</p>
            <p className="mt-1 font-heading text-lg font-extrabold tracking-tight text-ink">
              Welcome, {session.user.name?.split(" ")[0] || "member"}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-lime/40 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-forest">
              {role}
              {role === "owner" && ownerStatus !== "approved"
                ? ` · ${ownerStatus}`
                : ""}
            </span>
            <div className="grid size-10 place-items-center overflow-hidden rounded-full bg-sand text-forest">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt="Profile"
                  width={40}
                  height={40}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={18} />
              )}
            </div>
          </div>
        </header>

        {role === "owner" && ownerStatus === "pending" && (
          <div className="mx-5 mt-5 flex items-start gap-3 rounded-2xl border border-[#e7cb85] bg-[#fff8e6] px-5 py-4 text-xs text-[#7c5612] sm:mx-8 lg:mx-10">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-extrabold">Your owner account is pending approval.</p>
              <p className="mt-1 leading-5">
                You can browse, buy gear, and manage your profile right now. Listing creation and seller order actions unlock as soon as an admin approves your account.
              </p>
            </div>
          </div>
        )}

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
