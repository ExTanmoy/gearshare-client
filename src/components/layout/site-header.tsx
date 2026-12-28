"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, CircleUserRound, Menu, Package, X } from "lucide-react";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { NotificationsBell } from "@/components/layout/notifications-bell";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Marketplace" },
  { href: "/about", label: "How it works" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = useSession();

  async function handleSignOut() {
    await signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header sticky top-0 z-50">
      <div className="container-shell flex h-[76px] items-center justify-between gap-5">
        <Link
          href="/"
          className="inline-flex items-center gap-3"
          aria-label="GearShare home"
        >
          <span className="brand-mark">
            <Package size={21} strokeWidth={2.4} />
          </span>
          <span className="font-heading text-[21px] font-extrabold tracking-[-0.06em]">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${pathname === link.href ? "nav-link-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
          ) : session ? (
            <>
              <NotificationsBell />
              <Link
                href="/dashboard"
                className="nav-link flex items-center gap-2"
              >
                <CircleUserRound size={17} /> Dashboard
              </Link>
              <Button
                variant="outline"
                className="rounded-full border-ink/15 px-5"
                onClick={handleSignOut}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Log in
              </Link>
              <Link
                href="/register"
                className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
              >
                Get started <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="grid size-10 place-items-center rounded-full border border-ink/10 lg:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink/10 bg-paper px-5 py-5 lg:hidden">
          <nav className="container-shell flex flex-col gap-4">
            {links.map((link) => (
              <Link
                onClick={() => setOpen(false)}
                key={link.href}
                href={link.href}
                className="nav-link"
              >
                {link.label}
              </Link>
            ))}
            {session ? (
              <>
                <Link
                  onClick={() => setOpen(false)}
                  href="/dashboard"
                  className="nav-link"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="text-left text-sm font-semibold"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  onClick={() => setOpen(false)}
                  href="/login"
                  className="nav-link"
                >
                  Log in
                </Link>
                <Link
                  onClick={() => setOpen(false)}
                  href="/register"
                  className="text-sm font-bold text-forest"
                >
                  Create account ↗
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
