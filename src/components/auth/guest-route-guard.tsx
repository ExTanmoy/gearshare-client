"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { DEFAULT_AUTHENTICATED_ROUTE } from "@/lib/auth-redirect";
import { Spinner } from "@/components/ui/spinner";

/**
 * Client-side complement to the server Guest-Only layout guard.
 * Covers in-app/client transitions (for example browser Back) where a cached
 * Login/Register view could briefly exist, and never flashes guest forms while
 * the BetterAuth session is still hydrating.
 */
export function GuestRouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && session) {
      router.replace(DEFAULT_AUTHENTICATED_ROUTE);
    }
  }, [isPending, session, router]);

  if (isPending || session) {
    return (
      <div className="auth-layout" aria-busy="true">
        <div className="auth-aside hidden lg:flex" aria-hidden="true" />
        <div className="grid place-items-center px-5 py-12">
          <Spinner
            className="size-6 text-olive"
            aria-label="Checking your session"
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
