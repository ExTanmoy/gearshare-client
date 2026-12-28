import { NextResponse } from "next/server";
import { headers } from "next/headers";

/**
 * Proxies checkout session creation to the Express backend so all Stripe secrets,
 * dynamic MongoDB pricing, metadata, and order checks live exclusively on the backend.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const headersList = await headers();
    const authHeader = headersList.get("authorization");
    const fallbackOrigin = (
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000"
    ).replace(/\/$/, "");
    const origin = headersList.get("origin") || fallbackOrigin;

    if (!authHeader) {
      return NextResponse.json(
        { error: "Authentication token is required." },
        { status: 401 },
      );
    }

    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000"
    ).replace(/\/$/, "");

    const backendRes = await fetch(`${apiBaseUrl}/api/payments/checkout-session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
        Origin: origin,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));
    if (!backendRes.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to create checkout session." },
        { status: backendRes.status },
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
