"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { authClient } from "@/lib/auth-client";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    )
      return toast.error(
        "Password must contain at least 6 characters, including one uppercase and one lowercase letter.",
      );
    if (image && !/^https?:\/\//i.test(image))
      return toast.error(
        "Please enter a valid photo URL beginning with http:// or https://.",
      );
    setBusy(true);
    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        image: image || undefined,
      });
      console.log(result);

      if (result.error)
        return toast.error(
          result.error.message || "Could not create your account.",
        );
      toast.success("Your Gearshare account is ready.");
      router.push("/dashboard");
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
      title="Make things happen."
      description="Create your account to rent equipment or put your own gear to work."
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
        <label className="form-label">
          Your name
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
        <label className="form-label">
          Profile photo URL{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
          <div className="input-wrap">
            <Camera size={17} />
            <input
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://images.unsplash.com/..."
            />
          </div>
        </label>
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
          Use at least 6 characters with one uppercase and one lowercase letter.
          New accounts start as Customer.
        </p>
        <Button
          type="submit"
          disabled={busy}
          className="btn-dark mt-2 h-12 w-full rounded-xl"
        >
          {busy ? "Creating account…" : "Create your account"}
        </Button>
      </form>
    </AuthCard>
  );
}
