import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/analyticsAuth";

export const runtime = "nodejs";

export function POST() {
  const res = new NextResponse(null, { status: 303, headers: { Location: "/analytics" } });
  res.cookies.set(COOKIE, "", { path: "/analytics", maxAge: 0 });
  return res;
}
