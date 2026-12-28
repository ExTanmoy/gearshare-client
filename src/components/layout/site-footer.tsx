"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowRight, Mail, MapPin, Package, Phone } from "lucide-react";
import { toast } from "@/lib/toast";

function XLogo({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribed(true);
    setEmail("");
    toast.success("Subscribed to GearShare updates!");
  }

  return (
    <footer className="bg-forest text-white">
      <div className="container-shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1.2fr] lg:py-20">
        <div>
          <Link href="/" className="mb-5 inline-flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-lime text-forest">
              <Package size={21} />
            </span>
            <span className="font-heading text-2xl font-extrabold tracking-[-0.06em]">
              gearshare<span className="text-lime">.</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-7 text-white/60">
            A verified second-hand marketplace for buying and selling dependable
            gear, tools, electronics, and equipment with confidence.
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow GearShare on X"
              className="grid size-9 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-lime hover:text-lime"
            >
              <XLogo size={14} />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow GearShare on Facebook"
              className="grid size-9 place-items-center rounded-full border border-white/15 text-xs font-extrabold text-white/70 transition-colors hover:border-lime hover:text-lime"
            >
              f
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow GearShare on Instagram"
              className="grid size-9 place-items-center rounded-full border border-white/15 text-[10px] font-extrabold uppercase text-white/70 transition-colors hover:border-lime hover:text-lime"
            >
              ig
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Follow GearShare on LinkedIn"
              className="grid size-9 place-items-center rounded-full border border-white/15 text-[10px] font-extrabold uppercase text-white/70 transition-colors hover:border-lime hover:text-lime"
            >
              in
            </a>
          </div>
        </div>

        <div>
          <p className="eyebrow mb-5 text-lime">Explore</p>
          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link className="hover:text-white" href="/">
              Home
            </Link>
            <Link className="hover:text-white" href="/listings">
              Browse Listings
            </Link>
            <Link className="hover:text-white" href="/categories">
              Categories
            </Link>
            <Link className="hover:text-white" href="/become-owner">
              Become an Owner
            </Link>
          </div>
        </div>

        <div>
          <p className="eyebrow mb-5 text-lime">Company</p>
          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link className="hover:text-white" href="/about">
              About Us
            </Link>
            <Link className="hover:text-white" href="/contact">
              Contact
            </Link>
            <Link className="hover:text-white" href="/terms">
              Terms
            </Link>
          </div>
          <div className="mt-6 space-y-2 text-xs text-white/55">
            <p className="flex items-center gap-2">
              <Mail size={13} className="text-lime" /> support@gearshare.marketplace
            </p>
            <p className="flex items-center gap-2">
              <Phone size={13} className="text-lime" /> +880 1700-000000
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={13} className="text-lime" /> Banani, Dhaka 1213
            </p>
          </div>
        </div>

        <div>
          <p className="eyebrow mb-5 text-lime">Newsletter</p>
          <p className="text-sm leading-6 text-white/60">
            Get notified about newly approved gear, featured finds, and seller
            updates.
          </p>
          {subscribed ? (
            <p className="mt-4 rounded-xl bg-lime/15 px-4 py-3 text-xs font-semibold text-lime">
              Thanks for subscribing!
            </p>
          ) : (
            <form onSubmit={handleNewsletter} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
                className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-white placeholder:text-white/40 focus:border-lime focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-forest transition-transform hover:scale-105"
              >
                <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col justify-between gap-3 py-5 text-xs text-white/45 sm:flex-row">
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} GearShare Marketplace. All rights reserved.
          </span>
          <span>Verified owners · Moderated listings · Secure Stripe checkout</span>
        </div>
      </div>
    </footer>
  );
}
