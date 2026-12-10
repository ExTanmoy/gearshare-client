
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Menu,
  Package,
  X,
} from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "Explore gear" },
  { href: "/about", label: "How it works" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-50">
      <div className="container-shell flex h-19 items-center justify-between gap-5">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="Gearshare home"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark">
            <Package size={21} strokeWidth={2.4} />
          </span>

          <span className="font-heading text-[21px] font-extrabold tracking-[-0.06em]">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${
                pathname === link.href ? "nav-link-active" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="nav-link">
            Log in
          </Link>

          <Link
            href="/register"
            className="btn-dark inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
          >
            Get started
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          className="grid size-10 place-items-center rounded-full border border-ink/10 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-ink/10 bg-paper px-5 py-5 lg:hidden">
          <nav className="container-shell flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`nav-link ${
                  pathname === link.href ? "nav-link-active" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-1 border-t border-ink/10" />

            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="nav-link"
            >
              Log in
            </Link>

            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="text-sm font-bold text-forest"
            >
              Create account ↗
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
