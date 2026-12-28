import { EditListingView } from "@/components/dashboard/owner-views";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditListingView listingId={id} />;
}
