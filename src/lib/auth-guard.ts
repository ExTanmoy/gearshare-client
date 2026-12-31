import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionCookie } from "better-auth/cookies";
import { auth, ensureAuthMongoConnection } from "@/lib/auth";
import { DEFAULT_AUTHENTICATED_ROUTE } from "@/lib/auth-redirect";

/**
 * Server-side Guest-Only route guard.
 * Verifies the BetterAuth session before rendering Login/Register and sends
 * authenticated visitors to the existing role-aware /dashboard landing page.
 */
export async function redirectAuthenticatedUsers() {
  const requestHeaders = await headers();

  // No session cookie means the visitor is definitely a guest; skip the DB lookup.
  if (!getSessionCookie(requestHeaders)) return;

  let session = null;
  try {
    await ensureAuthMongoConnection();
    session = await auth.api.getSession({ headers: requestHeaders });
  } catch {
    // If the auth service is temporarily unavailable, let the guest page render
    // instead of trapping the visitor in a redirect failure.
    session = null;
  }

  if (session) {
    redirect(DEFAULT_AUTHENTICATED_ROUTE);
  }
}
