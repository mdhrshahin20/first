import { NextResponse } from "next/server";
import { profileSchema } from "@/lib/schema";
import { store, toPublic } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ slug: string }> };
const tokenOf = (req: Request) => req.headers.get("x-edit-token");
const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404 });
const tooMany = () => NextResponse.json({ error: "Too many requests" }, { status: 429 });

/** Public read. Owners (valid x-edit-token) get the full profile; everyone else gets only what the owner chose to show. */
export async function GET(req: Request, { params }: Ctx) {
  const { slug } = await params;
  // generous: many mobile users can share one IP
  if (!rateLimit(`read:${clientIp(req)}`, 300, 10 * 60 * 1000)) return tooMany();
  const row = await store.get(slug);
  if (!row) return notFound();
  if (await store.verify(slug, tokenOf(req))) return NextResponse.json({ profile: row.profile, owner: true }, { headers: { "Cache-Control": "no-store" } });
  if (row.profile.visibility !== "public") return notFound();
  return NextResponse.json({ profile: toPublic(row.profile), owner: false }, { headers: { "Cache-Control": "public, max-age=30" } });
}

export async function PUT(req: Request, { params }: Ctx) {
  const { slug } = await params;
  if (!rateLimit(`update:${clientIp(req)}`, 60, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  if (!(await store.verify(slug, tokenOf(req)))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const raw = await req.text();
  if (raw.length > 300_000) return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid profile" }, { status: 422 });
  const ok = await store.update(slug, tokenOf(req) ?? "", parsed.data);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { slug } = await params;
  if (!rateLimit(`delete:${clientIp(req)}`, 30, 60 * 60 * 1000)) return tooMany();
  const ok = await store.remove(slug, tokenOf(req) ?? "");
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
