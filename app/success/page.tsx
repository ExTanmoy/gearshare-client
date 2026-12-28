import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { stripe } from "@/lib/stripe";

interface SuccessProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function Success({ searchParams }: SuccessProps) {
  const { session_id } = await searchParams;

  if (!session_id) {
    redirect("/dashboard/customer/orders");
  }

  const { status, customer_details } = await stripe.checkout.sessions.retrieve(
    session_id,
    { expand: ["line_items", "payment_intent"] },
  );

  if (status === "open") {
    return redirect("/listings");
  }

  return (
    <main className="bg-paper py-20">
      <div className="container-shell max-w-xl">
        <div className="rounded-[28px] border border-ink/10 bg-white p-8 text-center shadow-card sm:p-12">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-lime text-forest">
            <CheckCircle2 size={28} />
          </span>
          <h1 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-forest">
            Payment successful.
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Thank you for your order
            {customer_details?.email ? ` (${customer_details.email})` : ""}. You can
            track shipping status and leave a review once delivered.
          </p>
          <Link
            href="/dashboard/customer/orders"
            className="btn-dark mt-7 inline-flex h-12 items-center rounded-full px-7 text-xs font-bold"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </main>
  );
}
