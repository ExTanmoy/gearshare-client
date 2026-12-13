import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

type BookingResponse = {
  booking: {
    id: string;
    equipmentName: string;
    startDate: string;
    endDate: string;
    quantity: number;
    totalAmount: number;
    paymentStatus: string;
    bookingStatus: string;
  };
};

export async function POST(req: Request) {
  try {
    const { bookingId } = (await req.json()) as { bookingId?: string };

    if (!bookingId) {
      return NextResponse.json(
        { error: "bookingId is required" },
        { status: 400 },
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    ).replace(/\/$/, "");

    // Authorization header বা cookie থেকে token নেওয়া
    const authHeader = headersList.get("authorization");
    const cookieStore = await cookies();
    const tokenFromCookie =
      cookieStore.get("better-auth.session_token")?.value ||
      cookieStore.get("token")?.value;

    const bearerToken =
      authHeader || (tokenFromCookie ? `Bearer ${tokenFromCookie}` : "");

    // ব্যাকএন্ড থেকে বুকিংয়ের আসল তথ্য আনা (যাতে ক্লায়েন্ট amount বদলাতে না পারে)
    const bookingRes = await fetch(
      `${apiBaseUrl}/api/customer/rentals/${bookingId}`,
      {
        headers: bearerToken ? { Authorization: bearerToken } : {},
        cache: "no-store",
      },
    );

    if (!bookingRes.ok) {
      const errData = await bookingRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData.message || "Failed to fetch booking" },
        { status: bookingRes.status },
      );
    }

    const { booking } = (await bookingRes.json()) as BookingResponse;

    if (!booking || booking.totalAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid booking amount" },
        { status: 400 },
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "bdt",
            product_data: {
              name: booking.equipmentName,
              description: `${booking.quantity} unit(s) rental`,
            },
            // BDT এর জন্য paisa (smallest unit)
            unit_amount: Math.round(Number(booking.totalAmount) * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId: booking.id,
      },
      success_url: `${origin}/payment/${booking.id}?paid=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/${booking.id}?canceled=true`,
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
