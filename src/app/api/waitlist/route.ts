import { NextResponse } from "next/server";
import { isValidEmail } from "@/utils/email";
import { rateLimit } from "@/utils/rateLimit";
import { getSupabaseAdmin } from "@/utils/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 1024;

function clientAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    // Proxies append the address they observed. Using the leftmost value lets
    // clients spoof their rate-limit key by supplying their own X-Forwarded-For.
    const addresses = forwarded.split(",").map((address) => address.trim()).filter(Boolean);
    const proxyObservedAddress = addresses[addresses.length - 1];
    if (proxyObservedAddress) {
      return proxyObservedAddress;
    }
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

async function readBoundedJson(request: Request): Promise<unknown> {
  if (!request.body) {
    throw new Error("Missing request body");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("Request body is too large");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return JSON.parse(new TextDecoder().decode(body)) as unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!rateLimit(`waitlist:${clientAddress(request)}`)) {
    return NextResponse.json({ error: "Please try again later." }, { status: 429 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await readBoundedJson(request);
  } catch {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const email =
    typeof payload === "object" &&
    payload !== null &&
    "email" in payload &&
    typeof payload.email === "string"
      ? payload.email.trim()
      : "";

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("Waitlist storage is not configured");
    return NextResponse.json({ error: "Unable to subscribe right now." }, { status: 503 });
  }

  const { error } = await supabase.from("email").insert({ email });

  if (error && error.code !== "23505") {
    console.error("Waitlist insert failed", error.code || "unknown");
    return NextResponse.json({ error: "Unable to subscribe right now." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
