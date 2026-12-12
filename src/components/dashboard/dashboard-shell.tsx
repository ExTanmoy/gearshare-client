"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Heart,
  Home,
  Package,
  Plus,
  ShieldCheck,
  UserRound,
  Users,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";

const navigation = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: Home },
    {
      href: "/dashboard/customer/rentals",
      label: "My rentals",
      icon: ClipboardList,
    },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: Heart },
    { href: "/dashboard/profile", label: "My profile", icon: UserRound },
  ],
  owner: [
    { href: "/dashboard", label: "Overview", icon: Home },
    {
      href: "/dashboard/owner/add-equipment",
      label: "Add equipment",
      icon: Plus,
    },
    {
      href: "/dashboard/owner/equipment",
      label: "My equipment",
      icon: Package,
    },
    {
      href: "/dashboard/owner/rentals",
      label: "Rental requests",
      icon: ClipboardList,
    },
    { href: "/dashboard/profile", label: "My profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/admin/users", label: "All users", icon: Users },
    {
      href: "/dashboard/admin/equipment",
      label: "All equipment",
      icon: Package,
    },
    {
      href: "/dashboard/admin/rentals",
      label: "All rentals",
      icon: ClipboardList,
    },
    { href: "/dashboard/profile", label: "My profile", icon: UserRound },
  ],
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session)
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    if (!isPending && session) {
      const role =
        session.user.role === "admin" || session.user.role === "owner"
          ? session.user.role
          : "customer";
      const isAdminRoute = pathname.startsWith("/dashboard/admin");
      const isOwnerRoute = pathname.startsWith("/dashboard/owner");
      const isCustomerRoute = pathname.startsWith("/dashboard/customer");
      if (
        (isAdminRoute && role !== "admin") ||
        (isOwnerRoute && role !== "owner") ||
        (isCustomerRoute && role !== "customer")
      )
        router.replace("/dashboard");
    }
  }, [isPending, session, router, pathname]);

  if (isPending || !session)
    return (
      <div className="container-shell py-24">
        <div className="h-64 animate-pulse rounded-3xl bg-sand" />
      </div>
    );
  const role =
    session.user.role === "admin" || session.user.role === "owner"
      ? session.user.role
      : "customer";
  const links = navigation[role];

  async function logout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="dashboard-layout bg-[#f4f4ef]">
      <aside className="dashboard-sidebar">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-lime text-forest">
            <Package size={20} />
          </span>
          <span className="font-heading text-xl font-extrabold tracking-[-0.06em] text-white">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>
        <div className="mb-5 px-3">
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
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-lime/20 text-lime">
            <ShieldCheck size={18} />
          </div>
          <p className="mt-3 text-xs font-bold text-white">
            {role === "admin"
              ? "Platform control"
              : role === "owner"
                ? "Your rental business"
                : "Your Gearshare space"}
          </p>
          <p className="mt-1 text-[10px] leading-5 text-white/45">
            {role === "admin"
              ? "Keep the marketplace healthy and trusted."
              : role === "owner"
                ? "Manage your listings and rental activity."
                : "Keep your rental plans and saved gear close."}
          </p>
        </div>
        <div className="mt-auto pt-10">
          <button
            onClick={logout}
            className="dashboard-nav-link w-full text-white/55 hover:text-white"
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
          <Link
            href="/"
            className="mt-2 flex items-center gap-2 px-3 py-3 text-[11px] font-bold text-white/35 hover:text-white/80"
          >
            <ArrowLeft size={14} /> Back to marketplace
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="dashboard-topbar">
          <div>
            <p className="eyebrow text-olive">Gearshare workspace</p>
            <p className="mt-1 font-heading text-lg font-extrabold tracking-tight text-ink">
              Good to see you, {session.user.name?.split(" ")[0] || "there"}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-lime/40 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-forest">
              {role}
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
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
