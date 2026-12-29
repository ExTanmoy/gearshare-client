"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { toast } from "@/lib/toast";
import { authClient, useSession } from "@/lib/auth-client";
import { getSafeNextPath } from "@/lib/auth-redirect";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const { refetch } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await authClient.signIn.email(
        { email, password },
        { disableSignal: true },
      );
      if (result.error)
        return toast.error(
          result.error.message ||
            "Unable to sign in. Please check your details.",
        );
      // Refresh the shared BetterAuth session atom before navigating so the
      // Navbar and DashboardShell immediately see the authenticated state.
      await refetch();
      toast.success("Welcome back to Gearshare.");
      router.replace(
        getSafeNextPath(new URLSearchParams(window.location.search).get("next")),
      );
      router.refresh();
    } catch {
      toast.error("Could not reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function googleSignIn() {
    setBusy(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: getSafeNextPath(
          new URLSearchParams(window.location.search).get("next"),
        ),
      });
      if (result.error)
        toast.error(
          result.error.message || "Google sign-in is not configured yet.",
        );
    } catch {
      toast.error(
        "Google sign-in is not configured or the auth service is unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthCard
      mode="login"
      title="Welcome back."
      description="Sign in to manage your orders, listings, and marketplace account."
      footer={
        <>
          New to Gearshare?{" "}
          <Link
            className="font-extrabold text-forest hover:underline"
            href="/register"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="form-label">
          Email address
          <div className="input-wrap">
            <Mail size={17} />
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </label>
        <label className="form-label">
          Password
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="ml-auto text-muted-foreground"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <Button
          type="submit"
          disabled={busy}
          className="btn-dark h-12 w-full rounded-xl"
        >
          {busy ? "Signing in…" : "Sign in to Gearshare"}
        </Button>
      </form>
      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          or continue with
        </span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={googleSignIn}
        className="h-12 w-full rounded-xl border-ink/15 bg-white text-ink"
      >
        <span className="mr-2 font-extrabold">G</span> Continue with Google
      </Button>
      <p className="mt-5 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
        <ShieldCheck size={14} className="text-olive" /> Secure sign-in. Your
        account is protected.
      </p>
    </AuthCard>
  );
}
