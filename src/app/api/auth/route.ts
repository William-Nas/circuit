import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  clearSessionCookie,
  getSessionUser,
  setSessionCookie,
  type AuthUser,
} from "../../../lib/auth";

function getAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isSecure(request: Request) {
  return request.headers.get("x-forwarded-proto") === "https" || new URL(request.url).protocol === "https:";
}

function toAuthUser(id: string, email: string, metadata: Record<string, unknown> | undefined): AuthUser {
  const rawName = metadata && typeof metadata.name === "string" ? metadata.name.trim() : "";
  return { id, email, name: rawName || email.split("@")[0] };
}

function fail(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function GET() {
  const supabase = getAdmin();
  if (!supabase) {
    return Response.json({ configured: false, user: null });
  }
  const user = await getSessionUser();
  return Response.json({ configured: true, user });
}

export async function POST(request: Request) {
  const supabase = getAdmin();
  if (!supabase) {
    return fail("Accounts need the Supabase connection. Check the server settings.", 503);
  }

  let body: { action?: string; email?: string; password?: string; name?: string };
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request body.");
  }

  const action = String(body.action ?? "");
  const secure = isSecure(request);

  if (action === "signOut") {
    await clearSessionCookie(secure);
    return Response.json({ ok: true });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }
  if (password.length < 6) {
    return fail("Use a password with at least 6 characters.");
  }

  try {
    if (action === "signUp") {
      if (name.length < 2) return fail("Enter your full name.");
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name },
      });
      if (error || !data.user) {
        const message = String(error?.message ?? "").toLowerCase();
        if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
          return fail("An account with this email already exists. Log in instead.");
        }
        return fail("Could not create the account. Try again.");
      }
      const user = toAuthUser(data.user.id, email, data.user.user_metadata);
      await setSessionCookie(user, secure);
      return Response.json({ user });
    }

    if (action === "signIn") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return fail("Wrong email or password.");
      }
      const user = toAuthUser(data.user.id, email, data.user.user_metadata);
      await setSessionCookie(user, secure);
      return Response.json({ user });
    }

    return fail("Unknown action.");
  } catch (error) {
    console.error("Sign-in request failed", error);
    return fail("Could not reach the account service. Try again.", 500);
  }
}
