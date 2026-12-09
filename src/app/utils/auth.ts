import "server-only";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const AUTH_COOKIE = "auth_token";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface UserPayload {
  userId: string;
  email: string;
  name?: string | null;
  iat?: number;
  exp?: number;
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET manquant");
  return secret;
}

export function signToken(payload: Omit<UserPayload, "iat" | "exp">): string {
  return jwt.sign(payload, getSecret(), { expiresIn: TOKEN_TTL_SECONDS });
}

export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const decoded = jwt.verify(token, getSecret()) as UserPayload;
    return decoded?.userId ? decoded : null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<UserPayload | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return token ? verifyToken(token) : null;
}

export async function requireSession(): Promise<UserPayload> {
  const session = await getSession();
  if (!session) throw new Error("Utilisateur non authentifié");
  return session;
}

export const authCookieOptions = {
  httpOnly: true,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: TOKEN_TTL_SECONDS,
};
