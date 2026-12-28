import { CustomerOrderDetailsView } from "@/components/dashboard/customer-views";

export default async function CustomerOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerOrderDetailsView orderId={id} />;
}
