export const DEFAULT_AUTHENTICATED_ROUTE = "/dashboard";

export const GUEST_ONLY_ROUTES = ["/login", "/register"] as const;

export function isGuestOnlyRoute(pathname: string) {
  return GUEST_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

/**
 * Only allow same-origin, non-auth paths as post-login destinations.
 * Prevents open redirects and redirect loops back to /login or /register.
 */
export function getSafeNextPath(
  value: string | null | undefined,
  fallback: string = DEFAULT_AUTHENTICATED_ROUTE,
) {
  if (!value) return fallback;
  const candidate = value.trim();
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return fallback;
  }
  const pathname = candidate.split(/[?#]/, 1)[0];
  if (isGuestOnlyRoute(pathname)) return fallback;
  return candidate;
}
