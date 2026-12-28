import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 7 * 1024 * 1024;
const MAX_BASE64_LENGTH = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 128;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Image upload is not configured (IMGBB_API_KEY missing)." },
        { status: 503 },
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let base64Image = "";
    let name = "gearshare_upload";

    if (contentType.includes("multipart/form-data")) {
      const incoming = await request.formData();
      const file = incoming.get("image");
      const rawName = incoming.get("name");
      if (typeof rawName === "string" && rawName.trim()) {
        name = rawName.trim();
      }
      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { error: "Please attach an image file." },
          { status: 400 },
        );
      }
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: "Only JPG, PNG, WebP, or GIF image files are supported." },
          { status: 400 },
        );
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: "Image size must be under 7MB." },
          { status: 413 },
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      base64Image = buffer.toString("base64");
    } else {
      const body = (await request.json().catch(() => ({}))) as {
        image?: string;
        name?: string;
      };
      if (!body.image || typeof body.image !== "string") {
        return NextResponse.json(
          { error: "Image data is required." },
          { status: 400 },
        );
      }
      base64Image = body.image.replace(
        /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,/i,
        "",
      );
      if (base64Image.length > MAX_BASE64_LENGTH) {
        return NextResponse.json(
          { error: "Image size must be under 7MB." },
          { status: 413 },
        );
      }
      if (body.name) name = body.name;
    }

    const formData = new FormData();
    formData.append("image", base64Image);
    formData.append("name", name.slice(0, 80).replace(/[^a-zA-Z0-9_-]/g, "_"));

    const imgbbRes = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await imgbbRes.json().catch(() => null);
    if (!imgbbRes.ok || !result?.success || !result?.data?.url) {
      return NextResponse.json(
        { error: result?.error?.message || "ImgBB upload failed." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      url: result.data.display_url || result.data.url,
      deleteUrl: result.data.delete_url || null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to upload image.",
      },
      { status: 500 },
    );
  }
}
