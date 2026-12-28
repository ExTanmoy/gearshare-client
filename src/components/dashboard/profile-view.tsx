"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { apiFetch, formatDate, titleCase } from "@/lib/api";
import { toast } from "@/lib/toast";
import type { UserProfile } from "@/lib/types";
import { Field, PageIntro } from "./shared";

export function ProfileView() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ profile: UserProfile }>("/api/auth/profile")
      .then((res) => setProfile(res.profile))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setBusy(true);
    try {
      const payload: Record<string, string> = {
        name: profile.name,
        profileImage: profile.profileImage,
        phone: profile.phone,
        address: profile.address,
      };
      if (profile.role === "owner") {
        payload.businessName = profile.businessName || "";
        payload.businessDescription = profile.businessDescription || "";
      }
      const res = await apiFetch<{ profile: UserProfile }>("/api/auth/profile", {
        method: "PATCH",
        body: payload,
      });
      setProfile(res.profile);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setBusy(false);
    }
  }

  if (loading || !profile) {
    return <div className="h-80 animate-pulse rounded-2xl bg-sand" />;
  }

  return (
    <>
      <PageIntro
        eyebrow="Your account"
        title="My profile."
        description="Update your photo, phone number, and shipping address."
      />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[0.65fr_1.35fr]">
        <div className="rounded-2xl bg-forest p-7 text-white">
          <div className="relative grid size-20 place-items-center overflow-hidden rounded-2xl bg-lime text-forest">
            {profile.profileImage ? (
              <Image
                src={profile.profileImage}
                alt={profile.name}
                unoptimized
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <span className="font-heading text-3xl font-extrabold">
                {profile.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <h2 className="mt-5 font-heading text-xl font-extrabold">{profile.name}</h2>
          <p className="mt-1 break-all text-xs text-white/55">{profile.email}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex rounded-full bg-lime/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-lime">
              {profile.role}
            </span>
            {profile.role === "owner" && (
              <span className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white/80">
                {titleCase(profile.ownerStatus)}
              </span>
            )}
          </div>
          {profile.businessName && (
            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-[10px] uppercase tracking-widest text-white/35">
                Business
              </p>
              <p className="mt-1 text-sm font-semibold">{profile.businessName}</p>
            </div>
          )}
          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="text-[10px] uppercase tracking-widest text-white/35">
              Member since
            </p>
            <p className="mt-1 text-sm font-semibold">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>

        <form
          onSubmit={save}
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <h3 className="font-heading text-lg font-extrabold">Personal information</h3>
          <p className="mb-7 mt-1 text-xs text-muted-foreground">
            Your email address is managed by BetterAuth and cannot be changed here.
          </p>
          <div className="space-y-5">
            <Field label="Full name">
              <input
                className="form-control"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </Field>
            <Field label="Email address">
              <input className="form-control bg-sand/60" readOnly value={profile.email} />
            </Field>
            <div className="space-y-2">
              <span className="text-xs font-bold text-ink">
                Profile photo (uploaded via ImgBB)
              </span>
              <ImageUploader
                value={profile.profileImage || ""}
                onChange={(url) => setProfile({ ...profile, profileImage: url })}
                label="Upload profile photo"
              />
            </div>
            <Field label="Phone number">
              <input
                className="form-control"
                value={profile.phone || ""}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </Field>
            <Field label="Address">
              <textarea
                className="form-control min-h-20"
                value={profile.address || ""}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                placeholder="Your default shipping address"
              />
            </Field>
            {profile.role === "owner" && (
              <>
                <div className="border-t border-ink/10 pt-5">
                  <p className="eyebrow text-olive">Owner business details</p>
                </div>
                <Field label="Business name">
                  <input
                    className="form-control"
                    value={profile.businessName || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, businessName: e.target.value })
                    }
                    placeholder="e.g. Dhaka Camera Hub"
                  />
                </Field>
                <Field label="Business description">
                  <textarea
                    className="form-control min-h-24"
                    value={profile.businessDescription || ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        businessDescription: e.target.value,
                      })
                    }
                    placeholder="Describe your shop or equipment specialties…"
                  />
                </Field>
              </>
            )}
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="btn-dark mt-7 h-12 w-full rounded-xl"
          >
            {busy ? "Saving profile…" : "Save profile changes"}
          </Button>
        </form>
      </div>
    </>
  );
}
