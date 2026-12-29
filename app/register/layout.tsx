import { GuestRouteGuard } from "@/components/auth/guest-route-guard";
import { redirectAuthenticatedUsers } from "@/lib/auth-guard";

export default async function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectAuthenticatedUsers();
  return <GuestRouteGuard>{children}</GuestRouteGuard>;
}
