import Link from "next/link";
import { ArrowUpRight, Package, ShieldCheck } from "lucide-react";

export function AuthCard({
  title,
  description,
  children,
  footer,
  mode = "login",
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  mode?: "login" | "register";
}) {
  return (
    <div className="auth-layout">
      <div className="auth-aside hidden lg:flex">
        <Link href="/" className="relative z-10 inline-flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-lime text-forest">
            <Package size={21} />
          </span>
          <span className="font-heading text-2xl font-extrabold tracking-[-0.06em]">
            gearshare<span className="text-lime">.</span>
          </span>
        </Link>
        <div className="relative z-10 my-auto max-w-md">
          <p className="eyebrow text-lime">
            {mode === "login"
              ? "Good to have you back"
              : "More possibilities, together"}
          </p>
          <h2 className="mt-5 font-heading text-5xl font-extrabold leading-[1.02] tracking-[-0.065em] text-white">
            {mode === "login" ? (
              <>
                Pick up where
                <br />
                the work left off.
              </>
            ) : (
              <>
                Find your next
                <br />
                <span className="text-lime">good find.</span>
              </>
            )}
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
            {mode === "login"
              ? "Your next project, rental request or equipment listing is only a sign-in away."
              : "Join a community that helps good equipment get used and good ideas get moving."}
          </p>
          <div className="mt-10 flex items-center gap-3 text-xs font-semibold text-white/65">
            <ShieldCheck className="text-lime" size={17} /> A more considered
            way to rent and share equipment
          </div>
        </div>
        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} Gearshare
        </p>
        <div className="auth-aside-orb" />
      </div>
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center px-5 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-[430px]">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-forest lg:hidden"
          >
            <ArrowUpRight size={15} className="rotate-[225deg]" /> Back to
            Gearshare
          </Link>
          <p className="eyebrow text-olive">
            {mode === "login" ? "Welcome back" : "Get started"}
          </p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-[-0.065em] text-ink">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 border-t border-ink/10 pt-6 text-center text-sm text-muted-foreground">
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
