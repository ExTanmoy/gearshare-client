"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { authClient, useSession } from "@/lib/auth-client";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";

export default function RegisterPage() {
  const router = useRouter();
  const { refetch } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "owner">("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      return toast.error(
        "Password must be at least 6 characters with one uppercase and one lowercase letter.",
      );
    }
    if (image && !/^https?:\/\//i.test(image)) {
      return toast.error(
        "Please upload an image or enter a valid http(s) photo URL.",
      );
    }

    setBusy(true);
    try {
      const result = await authClient.signUp.email(
        {
          name,
          email,
          password,
          image: image || undefined,
          role,
        },
        { disableSignal: true },
      );

      if (result.error) {
        return toast.error(
          result.error.message || "Could not create your account.",
        );
      }

      // Registration signs the user in automatically; sync the shared session
      // atom before navigating so guest navigation never flashes.
      await refetch();

      toast.success(
        role === "owner"
          ? "Owner account created! Admin approval is required before creating listings."
          : "Welcome to GearShare! Your account is active.",
      );
      router.replace("/dashboard");
      router.refresh();
    } catch {
      toast.error(
        "Could not reach the registration service. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      mode="register"
      title="Join GearShare."
      description="Create an account to buy quality gear or apply as a verified marketplace owner."
      footer={
        <>
          Already have an account?{" "}
          <Link
            className="font-extrabold text-forest hover:underline"
            href="/login"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-ink">Account type</span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                role === "customer"
                  ? "border-forest bg-forest text-white shadow-sm"
                  : "border-ink/10 bg-white text-ink hover:border-olive/40"
              }`}
            >
              <ShoppingBag
                size={18}
                className={role === "customer" ? "text-lime" : "text-olive"}
              />
              <span className="mt-2 text-xs font-extrabold">Customer</span>
              <span
                className={`mt-0.5 text-[10px] leading-4 ${
                  role === "customer" ? "text-white/70" : "text-muted-foreground"
                }`}
              >
                Buy &amp; review gear immediately
              </span>
            </button>
            <button
              type="button"
              onClick={() => setRole("owner")}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                role === "owner"
                  ? "border-forest bg-forest text-white shadow-sm"
                  : "border-ink/10 bg-white text-ink hover:border-olive/40"
              }`}
            >
              <Store
                size={18}
                className={role === "owner" ? "text-lime" : "text-olive"}
              />
              <span className="mt-2 text-xs font-extrabold">Owner</span>
              <span
                className={`mt-0.5 text-[10px] leading-4 ${
                  role === "owner" ? "text-white/70" : "text-muted-foreground"
                }`}
              >
                Sell gear (admin approval required)
              </span>
            </button>
          </div>
          {role === "owner" && (
            <p className="rounded-xl bg-[#fff3d8] px-3 py-2 text-[11px] leading-5 text-[#7c5612]">
              Owner accounts start with <strong>pending</strong> verification. You can sign in right away, and list items after an admin approves your account.
            </p>
          )}
        </div>

        <label className="form-label">
          Full name
          <div className="input-wrap">
            <UserRound size={17} />
            <input
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your full name"
            />
          </div>
        </label>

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

        <div className="space-y-2">
          <span className="text-xs font-bold text-ink">
            Profile photo{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <ImageUploader
            value={image}
            onChange={setImage}
            label="Upload avatar"
            compact
          />
        </div>

        <label className="form-label">
          Password
          <div className="input-wrap">
            <LockKeyhole size={17} />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="ml-auto text-muted-foreground"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <p className="text-[11px] leading-5 text-muted-foreground">
          Use at least 6 characters including one uppercase and one lowercase letter.
        </p>

        <Button
          type="submit"
          disabled={busy}
          className="btn-dark mt-2 h-12 w-full rounded-xl"
        >
          {busy
            ? "Creating account…"
            : role === "owner"
              ? "Register as Owner"
              : "Create Customer Account"}
        </Button>
      </form>
    </AuthCard>
  );
}
