import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { auth, ensureAuthMongoConnection } from "@/lib/auth";
import {
  getSafeNextPath,
  isGuestOnlyRoute,
} from "@/lib/auth-redirect";

async function getVerifiedSession(request: NextRequest) {
  try {
    await ensureAuthMongoConnection();
    return await auth.api.getSession({ headers: request.headers });
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  // Guest-only routes: authenticated visitors are sent to the authenticated
  // landing page (or a safe internal `next` destination). The cookie is only an
  // early signal; the session is verified so stale cookies cannot redirect-loop.
  if (isGuestOnlyRoute(pathname)) {
    if (!sessionCookie) return NextResponse.next();

    const session = await getVerifiedSession(request);
    if (!session) return NextResponse.next();

    const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(nextPath, request.url));
  }

  // Protected routes: keep the existing optimistic cookie check in Proxy.
  // Authoritative session and role handling stays in DashboardShell/API guards.
  if (!sessionCookie) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/payment/:path*",
  ],
};
