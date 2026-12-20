import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
const MAX_BYTES = 600_000;

/** Owner-only: stores the share-preview JPEG that the owner's browser rendered from the real card. */
export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!rateLimit(`preview:${clientIp(req)}`, 60, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  if (!(await store.verify(slug, req.headers.get("x-edit-token")))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0 || buf.length > MAX_BYTES) return NextResponse.json({ error: "Bad size" }, { status: 413 });
  if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) return NextResponse.json({ error: "JPEG only" }, { status: 415 });
  await store.savePreview(slug, buf);
  return NextResponse.json({ ok: true });
}
