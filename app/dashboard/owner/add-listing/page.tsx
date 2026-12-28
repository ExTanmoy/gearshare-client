import { redirect } from "next/navigation";

export default function AddListingRedirect() {
  redirect("/dashboard/owner/listings/create");
}
