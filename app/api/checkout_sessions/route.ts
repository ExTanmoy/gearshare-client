import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

type OrderResponse = {
  order: {
    id: string;
    listingTitle: string;
    listingImage?: string;
    amount: number;
    paymentStatus: string;
    status: string;
  };
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { orderId?: string };
    const orderId = body.orderId;

    if (!orderId) {
      return NextResponse.json(
        { error: "orderId is required" },
        { status: 400 },
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000"
    ).replace(/\/$/, "");

    const authHeader = headersList.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { error: "Authentication token is required." },
        { status: 401 },
      );
    }

    // Fetch authoritative order amount from Express backend (never trust client amount)
    const orderRes = await fetch(`${apiBaseUrl}/api/orders/${orderId}`, {
      headers: { Authorization: authHeader },
      cache: "no-store",
    });

    if (!orderRes.ok) {
      const errData = await orderRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.message || "Failed to fetch order." },
        { status: orderRes.status },
      );
    }

    const { order } = (await orderRes.json()) as OrderResponse;

    if (!order || order.amount <= 0) {
      return NextResponse.json(
        { error: "Invalid order amount." },
        { status: 400 },
      );
    }

    if (order.paymentStatus === "paid") {
      return NextResponse.json(
        { error: "This order has already been paid." },
        { status: 409 },
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: order.listingTitle,
              description: "GearShare Marketplace Order",
              ...(order.listingImage ? { images: [order.listingImage] } : {}),
            },
            unit_amount: Math.round(Number(order.amount) * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        orderId: order.id,
      },
      success_url: `${origin}/payment/${order.id}?paid=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/${order.id}?canceled=true`,
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
