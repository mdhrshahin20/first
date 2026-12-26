import { NextResponse } from "next/server";
import { COOKIE, SESSION_SECONDS, analyticsEnabled, checkPassword, newSession } from "@/lib/analyticsAuth";
import { clientIp, rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
// a relative Location stays correct behind a proxy
const back = (query = "") => new NextResponse(null, { status: 303, headers: { Location: `/analytics${query}` } });

export async function POST(req: Request) {
  if (!analyticsEnabled()) return new NextResponse(null, { status: 404 });
  const window = 15 * 60 * 1000;
  // the second limit counts everyone together, so faking an IP address does not buy unlimited guesses
  if (!rateLimit(`login:${clientIp(req)}`, 10, window) || !rateLimit("login:all", 100, window)) return back("?error=limit");
  const form = await req.formData().catch(() => null);
  const input = form?.get("password");
  if (typeof input !== "string" || !checkPassword(input)) return back("?error=wrong");
  const res = back();
  res.cookies.set(COOKIE, newSession(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/analytics", maxAge: SESSION_SECONDS });
  return res;
}
