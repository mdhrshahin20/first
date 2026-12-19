import { NextResponse } from "next/server";
import { profileSchema } from "@/lib/schema";
import { store } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
const MAX_BODY = 300_000;

export async function POST(req: Request) {
  if (!rateLimit(`create:${clientIp(req)}`, 20, 60 * 60 * 1000))
    return NextResponse.json({ error: "Too many cards created. Try again later." }, { status: 429 });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid profile", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 422 });
  const { slug, token } = await store.create(parsed.data);
  return NextResponse.json({ slug, token }, { status: 201 });
}
