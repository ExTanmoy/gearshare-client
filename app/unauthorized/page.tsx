import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-red-50 text-red-600">
        <ShieldAlert size={30} />
      </span>
      <p className="eyebrow mt-6 text-olive">403 · Restricted area</p>
      <h1 className="mt-3 font-heading text-5xl font-extrabold tracking-[-0.07em] text-forest sm:text-6xl">
        Unauthorized access<span className="text-olive">.</span>
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
        You don&apos;t have permission to view this page. If you believe this is a
        mistake, sign in with the right account or return to your dashboard.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard"
          className="btn-dark inline-flex h-11 items-center rounded-full px-6 text-xs font-bold"
        >
          Go to dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-ink/15 px-6 text-xs font-bold text-ink hover:bg-ink/5"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
