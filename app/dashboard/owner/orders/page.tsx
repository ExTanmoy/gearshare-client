import { redirect } from "next/navigation";

export default function OwnerOrdersRedirect() {
  redirect("/dashboard/owner/sales");
}
