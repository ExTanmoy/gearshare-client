import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

const authBaseUrl = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  (typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:3000")
).replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
