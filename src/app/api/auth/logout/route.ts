import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, authCookieOptions } from "@/app/utils/auth";

function clearSession(res: NextResponse) {
  res.cookies.set(AUTH_COOKIE, "", { ...authCookieOptions, maxAge: 0 });
  return res;
}

export async function POST() {
  return clearSession(NextResponse.json({ success: true }));
}

// Utilisé par les pages privées quand le token est expiré ou invalide.
export async function GET(request: NextRequest) {
  return clearSession(NextResponse.redirect(new URL("/login", request.url)));
}
