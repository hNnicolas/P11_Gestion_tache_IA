import { NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/app/actions/users/loginUserAction";
import { AUTH_COOKIE, authCookieOptions } from "@/app/utils/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const { user, token } = await loginUser({ email, password });

    const res = NextResponse.json({ user });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions);
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Erreur serveur" },
      { status: 400 }
    );
  }
}
