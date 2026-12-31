import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth, ensureAuthMongoConnection } from "@/lib/auth";
import { WEBSITE_CONTEXT } from "@/lib/ai/website-context";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (process.env.CHATBOT_REQUIRE_AUTH === "true") {
      await ensureAuthMongoConnection();
      const session = await auth.api.getSession({
        headers: await headers(),
      });
      if (!session) {
        return NextResponse.json(
          { error: "Please sign in to use the GearShare Assistant." },
          { status: 401 },
        );
      }
    }

    const body = await request.json();
    const messages = Array.isArray(body?.messages)
      ? body.messages
          .filter(
            (item: { role?: string; content?: unknown } | null) =>
              ["user", "assistant"].includes(item?.role ?? "") &&
              typeof item?.content === "string",
          )
          .slice(-12)
          .map((item: { role: "user" | "assistant"; content: string }) => ({
            role: item.role,
            content: item.content.trim().slice(0, 2000),
          }))
      : [];

    if (!messages.length || messages.at(-1).role !== "user") {
      return NextResponse.json(
        { error: "Please send a valid message." },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }

    // Fetch live approved listings context from backend so AI never hallucinates prices/items
    const latestQuery = messages.at(-1).content;
    const apiBaseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000"
    ).replace(/\/$/, "");

    let liveInventory = "Live inventory unavailable right now.";
    try {
      const ctxRes = await fetch(
        `${apiBaseUrl}/api/ai-assistant/context?q=${encodeURIComponent(latestQuery)}`,
        { cache: "no-store" },
      );
      if (ctxRes.ok) {
        const ctxData = await ctxRes.json();
        liveInventory = JSON.stringify({
          categories: ctxData.categories || [],
          matchingApprovedListings: ctxData.listings || [],
        });
      }
    } catch {
      // Keep fallback message
    }

    const ai = new GoogleGenAI({ apiKey });
    const conversation = messages
      .map((message: { role: "user" | "assistant"; content: string }) => {
        const speaker = message.role === "assistant" ? "Assistant" : "Visitor";
        return `${speaker}: ${message.content}`;
      })
      .join("\n\n");

    const result = await ai.interactions.create({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      system_instruction: `
        You are the official GearShare Marketplace Assistant.
        Answer using the website context and the LIVE INVENTORY JSON below.
        When recommending items, only cite listings from LIVE INVENTORY JSON with their exact title, price (in BDT), condition, and location. Include /listings/<id> link hints.
        Never invent listings, prices, availability, or policies.
        Reply in Bangla when the visitor writes in Bangla, otherwise English.
        Keep answers concise, friendly, and accurate.

        WEBSITE CONTEXT:
        ${WEBSITE_CONTEXT}

        LIVE INVENTORY JSON:
        ${liveInventory}
      `,
      input: conversation,
      store: false,
      generation_config: {
        max_output_tokens: 700,
        thinking_level: "low",
      },
    });

    return NextResponse.json({
      reply:
        result.output_text ||
        "Sorry, I could not generate a response right now.",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Sorry, the assistant is temporarily unavailable." },
      { status: 500 },
    );
  }
}
