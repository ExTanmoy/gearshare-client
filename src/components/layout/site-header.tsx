"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { NotificationsBell } from "@/components/layout/notifications-bell";
import type { UserRole } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveRole, setLiveRole] = useState<{
    userId: string;
    role: UserRole;
  } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { data: session, isPending, refetch } = useSession();

  useEffect(() => {
    if (!session?.user?.id) return;
    const userId = session.user.id;
    let cancelled = false;
    apiFetch<{ user: { role: UserRole } }>("/api/auth/me")
      .then((res) => {
        if (!cancelled && res.user?.role) {
          setLiveRole({ userId, role: res.user.role });
        }
      })
      .catch(() => {
        // fallback to session role
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const sessionRole: UserRole =
    session?.user?.role === "admin" || session?.user?.role === "owner"
      ? session.user.role
      : "customer";
  const resolvedLiveRole =
    session?.user?.id && liveRole?.userId === session.user.id
      ? liveRole.role
      : null;
  const role: UserRole = session ? resolvedLiveRole || sessionRole : "customer";
  // While BetterAuth is hydrating or a logout is in flight, render a neutral
  // placeholder instead of guessing at guest navigation.
  const authLoading = isPending || signingOut;

  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "owner"
        ? "/dashboard/owner"
        : "/dashboard/customer";

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setMobileOpen(false);
    setMenuOpen(false);
    try {
      await signOut({ fetchOptions: { disableSignal: true } });
      await refetch();
    } catch {
      // If logout fails, re-sync with the server so the UI reflects reality.
      try {
        await refetch();
      } catch {
        // keep the last known state
      }
    } finally {
      setSigningOut(false);
    }
    router.push("/");
    router.refresh();
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
  }

  return (
    <header className="site-header sticky top-0 z-50">
      <div className="container-shell flex h-[76px] items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5"
          aria-label="GearShare home"
        >
          <span className="brand-mark">
            <Package size={20} strokeWidth={2.4} />
          </span>
          <span className="font-heading text-[20px] font-extrabold tracking-[-0.06em]">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-6 xl:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link whitespace-nowrap ${active ? "nav-link-active" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <form
          onSubmit={handleSearch}
          className="hidden max-w-60 flex-1 items-center gap-2 rounded-full border border-ink/10 bg-white/80 px-3.5 py-1.5 transition-colors focus-within:border-olive/50 lg:flex"
          role="search"
        >
          <Search size={15} className="shrink-0 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gear…"
            aria-label="Search listings"
            className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted-foreground"
          />
        </form>

        <div className="hidden items-center gap-2.5 lg:flex">
          {authLoading ? (
            <div
              className="h-9 w-28 animate-pulse rounded-full bg-muted"
              aria-label="Loading account"
            />
          ) : session ? (
            <>
              <NotificationsBell />
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/10 bg-white pl-1.5 pr-3 text-xs font-bold text-ink transition-colors hover:border-olive/35"
                >
                  <span className="relative grid size-7 place-items-center overflow-hidden rounded-full bg-sand text-forest">
                    {session.user.image ? (
                      <Image
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        width={28}
                        height={28}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={15} />
                    )}
                  </span>
                  <span className="max-w-24 truncate">
                    {session.user.name?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${menuOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl"
                  >
                    <div className="border-b border-ink/10 px-3 py-2.5">
                      <p className="truncate text-xs font-extrabold text-ink">
                        {session.user.name || "Member"}
                      </p>
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-olive">
                        {role}
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        role="menuitem"
                        href={dashboardHref}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-sand"
                      >
                        <LayoutDashboard size={15} className="text-olive" />
                        Dashboard
                      </Link>
                      {role === "owner" && (
                        <Link
                          role="menuitem"
                          href="/dashboard/owner/listings"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-sand"
                        >
                          <Package size={15} className="text-olive" />
                          My Listings
                        </Link>
                      )}
                      <Link
                        role="menuitem"
                        href={
                          role === "owner"
                            ? "/dashboard/owner/purchases"
                            : "/dashboard/customer/orders"
                        }
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-sand"
                      >
                        <ClipboardList size={15} className="text-olive" />
                        My Orders
                      </Link>
                      <Link
                        role="menuitem"
                        href="/dashboard/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-sand"
                      >
                        <Settings size={15} className="text-olive" />
                        Profile Settings
                      </Link>
                    </div>
                    <div className="border-t border-ink/10 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={15} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link whitespace-nowrap">
                Login
              </Link>
              <Link
                href="/register"
                className="btn-dark inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-xs font-bold"
              >
                Register <ArrowUpRight size={15} />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {session && !authLoading && <NotificationsBell />}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="grid size-10 place-items-center rounded-full border border-ink/10"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-ink/10 bg-paper px-5 py-5 lg:hidden">
          <div className="container-shell space-y-5">
            <form
              onSubmit={handleSearch}
              className="flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2.5"
              role="search"
            >
              <Search size={16} className="shrink-0 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search listings…"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted-foreground"
              />
            </form>

            <nav className="flex flex-col gap-3">
              {links.map((link) => (
                <Link
                  onClick={() => setMobileOpen(false)}
                  key={link.href}
                  href={link.href}
                  className="nav-link py-1"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-col gap-3 border-t border-ink/10 pt-4">
              {authLoading ? (
                <div className="space-y-3" aria-hidden="true">
                  <div className="h-12 animate-pulse rounded-2xl bg-white/80" />
                  <div className="h-4 w-40 animate-pulse rounded-full bg-white/80" />
                  <div className="h-4 w-32 animate-pulse rounded-full bg-white/80" />
                  <div className="h-4 w-36 animate-pulse rounded-full bg-white/80" />
                  <div className="h-10 w-24 animate-pulse rounded-full bg-white/80" />
                </div>
              ) : session ? (
                <>
                  <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white px-3 py-2.5">
                    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-sand text-forest">
                      {session.user.image ? (
                        <Image
                          src={session.user.image}
                          alt={session.user.name || "User"}
                          width={36}
                          height={36}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound size={17} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-extrabold text-ink">
                        {session.user.name || "Member"}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] font-semibold text-muted-foreground">
                        {session.user.email}
                      </span>
                    </span>
                  </div>
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href={dashboardHref}
                    className="nav-link py-1"
                  >
                    Dashboard ({role})
                  </Link>
                  {role === "owner" && (
                    <Link
                      onClick={() => setMobileOpen(false)}
                      href="/dashboard/owner/listings"
                      className="nav-link py-1"
                    >
                      My Listings
                    </Link>
                  )}
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href={
                      role === "owner"
                        ? "/dashboard/owner/purchases"
                        : "/dashboard/customer/orders"
                    }
                    className="nav-link py-1"
                  >
                    My Orders
                  </Link>
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href="/dashboard/profile"
                    className="nav-link py-1"
                  >
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="py-1 text-left text-sm font-bold text-red-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href="/login"
                    className="nav-link py-1"
                  >
                    Login
                  </Link>
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href="/register"
                    className="btn-dark inline-flex h-11 items-center justify-center rounded-full px-5 text-xs font-bold"
                  >
                    Register ↗
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
