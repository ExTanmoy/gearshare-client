import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-forest text-white">
      <div className="container-shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        {/* Brand Information */}
        <div>
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-3"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-lime text-forest">
              <Package size={21} />
            </span>

            <span className="font-heading text-2xl font-extrabold tracking-[-0.06em]">
              gearshare<span className="text-lime">.</span>
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-7 text-white/60">
            Good equipment deserves a longer life. Find trusted gear
            nearby, rent what you need, and get back to making things
            happen.
          </p>
        </div>

        {/* Explore Links */}
        <div>
          <p className="eyebrow mb-5 text-lime">Explore</p>

          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link
              className="hover:text-white"
              href="/equipment"
            >
              All equipment
            </Link>

            <Link
              className="hover:text-white"
              href="/about"
            >
              How it works
            </Link>

            <Link
              className="hover:text-white"
              href="/register"
            >
              Create an account
            </Link>
          </div>
        </div>

        {/* Owner CTA */}
        <div>
          <p className="eyebrow mb-5 text-lime">
            Make it happen
          </p>

          <p className="max-w-xs text-sm leading-7 text-white/60">
            Have equipment sitting idle? Put it to work for someone
            who needs it.
          </p>

          <Link
            href="/register"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-lime transition-all hover:gap-3"
          >
            List your equipment
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col justify-between gap-3 py-5 text-xs text-white/45 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Gearshare. Made for people
            who make things.
          </span>

          <span>Rent less owned. Do more.</span>
        </div>
      </div>
    </footer>
  );
}
