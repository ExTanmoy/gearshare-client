import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow text-olive">404 · Wrong turn</p>
      <h1 className="mt-4 font-heading text-6xl font-extrabold tracking-[-0.08em] text-forest sm:text-7xl">
        Page not found<span className="text-olive">.</span>
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
        This listing or page seems to have moved on. Let&apos;s get you back to
        the marketplace.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="btn-dark inline-flex h-11 items-center rounded-full px-6 text-xs font-bold"
        >
          Back to home
        </Link>
        <Link
          href="/listings"
          className="inline-flex h-11 items-center rounded-full border border-ink/15 px-6 text-xs font-bold text-ink hover:bg-ink/5"
        >
          Browse listings
        </Link>
      </div>
    </div>
  );
}
