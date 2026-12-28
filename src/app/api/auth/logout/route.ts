import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, revokeCurrentSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await revokeCurrentSession();
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, isHttps);
  return response;
}
