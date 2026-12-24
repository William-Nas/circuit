import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "circuit_session";
const SESSION_DAYS = 30;

export type UserRole = "staff" | "client";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};

type SessionPayload = AuthUser & { exp: number };

function getSecret() {
  return process.env.AUTH_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function isUserRole(value: unknown): value is UserRole {
  return value === "staff" || value === "client";
}

export function createSessionToken(user: AuthUser) {
  const payload: SessionPayload = { ...user, exp: Date.now() + SESSION_DAYS * 86400000 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined | null): AuthUser | null {
  if (!token || !getSecret()) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload?.id || !payload.email || !payload.exp || payload.exp < Date.now()) return null;
    if (!isUserRole(payload.role)) return null;
    return { id: payload.id, email: payload.email, name: payload.name || payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(user: AuthUser, secure: boolean) {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function clearSessionCookie(secure: boolean) {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 0,
  });
}
