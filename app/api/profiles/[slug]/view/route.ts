import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { recordView, viewCount } from "@/lib/stats";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

/** Called by the public page once it is open in a browser. The owner's own visits are not counted. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!rateLimit(`view:${clientIp(req)}`, 300, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const row = await store.get(slug);
  if (!row || row.profile.visibility !== "public") return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => null);
  const visitor: unknown = body?.visitor;
  if (typeof visitor !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(visitor)) return NextResponse.json({ error: "Invalid visitor" }, { status: 400 });
  if (!(await store.verify(slug, req.headers.get("x-edit-token")))) recordView(slug, visitor);
  return NextResponse.json({ views: viewCount(slug) }, { headers: { "Cache-Control": "no-store" } });
}
