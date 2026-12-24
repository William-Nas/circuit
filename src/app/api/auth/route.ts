import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  clearSessionCookie,
  getSessionUser,
  setSessionCookie,
  type AuthUser,
  type UserRole,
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

function userRole(metadata: Record<string, unknown> | undefined): UserRole {
  // Staff accounts already existed before roles were added, so a missing role means staff.
  return metadata?.role === "client" ? "client" : "staff";
}

function toAuthUser(id: string, email: string, metadata: Record<string, unknown> | undefined): AuthUser {
  const rawName = metadata && typeof metadata.name === "string" ? metadata.name.trim() : "";
  return { id, email, name: rawName || email.split("@")[0], role: userRole(metadata) };
}

function fail(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function digits(value: string) {
  return value.replace(/\D/g, "");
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

  let body: { action?: string; email?: string; password?: string; name?: string; phone?: string; portal?: string; credential?: string };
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
  const phone = String(body.phone ?? "").trim();
  const portal = body.portal === "staff" ? "staff" : body.portal === "client" ? "client" : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }
  if (password.length < 6) {
    return fail("Use a password with at least 6 characters.");
  }

  try {
    if (action === "signUp") {
      // Public sign-up creates client accounts only. Staff accounts are made by an administrator.
      if (name.length < 2) return fail("Enter your full name.");
      if (digits(phone).length < 7) return fail("Enter the WhatsApp number on your collection account.");
      // Find an existing customer with the same email and phone; otherwise create one automatically.
      const { data: matches, error: lookupError } = await supabase
        .from("customers")
        .select("id, email, phone")
        .ilike("email", email);
      if (lookupError) return fail("Could not check the customer records. Try again.", 500);
      let existingCustomer = (matches ?? []).find(
        (row) => digits(String((row as Record<string, unknown>).phone ?? "")) === digits(phone),
      ) as Record<string, unknown> | undefined;
      if (!existingCustomer) {
        let newId = "";
        for (let attempt = 0; attempt < 10; attempt++) {
          const candidate = `CUS-${String(Math.floor(Math.random() * 9000) + 1000)}`;
          const { data: clash } = await supabase.from("customers").select("id").eq("id", candidate).maybeSingle();
          if (!clash) { newId = candidate; break; }
        }
        if (!newId) return fail("Could not create the customer record. Try again.", 500);
        const { data: createdCustomer, error: createCustomerError } = await supabase
          .from("customers")
          .insert({
            id: newId,
            name: name.trim(),
            area: "Central Area",
            type: "Residential",
            phone: phone.trim(),
            email,
            status: "Active",
          })
          .select("id")
          .single();
        if (createCustomerError || !createdCustomer) {
          return fail("Could not create the customer record. Try again.", 500);
        }
        existingCustomer = createdCustomer as Record<string, unknown>;
      }
      const { data, error } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, role: "client" },
      });
      if (error || !data.user) {
        const message = String(error?.message ?? "").toLowerCase();
        if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
          return fail("An account with this email already exists. Log in instead.");
        }
        return fail("Could not create the account. Try again.");
      }
      const user = toAuthUser(data.user.id, email, { name, role: "client" });
      await setSessionCookie(user, secure);
      return Response.json({ user });
    }

    if (action === "signIn") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return fail("Wrong email or password.");
      }
      const user = toAuthUser(data.user.id, email, data.user.user_metadata);
      if (portal === "staff" && user.role !== "staff") {
        return fail("This is a client account. Use the Client log in tab.");
      }
      if (portal === "client" && user.role !== "client") {
        return fail("This is a staff account. Use the Staff log in tab.");
      }
      await setSessionCookie(user, secure);
      return Response.json({ user });
    }

    if (action === "google") {
      const credential = String(body.credential ?? "").trim();
      if (!credential) return fail("Missing Google sign-in token.");
      const clientId =
        process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "";
      if (!clientId) return fail("Google sign-in is not set up on the server.", 503);

      // Verify the Google ID token with Google's tokeninfo endpoint.
      let googleUser: { sub: string; email: string; name: string; email_verified: string | boolean } | null = null;
      try {
        const verifyResponse = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`,
          { cache: "no-store" },
        );
        if (!verifyResponse.ok) return fail("Google sign-in failed. Try again.");
        const info = (await verifyResponse.json()) as Record<string, unknown>;
        if (String(info.aud ?? "") !== clientId) return fail("Google sign-in failed. Try again.");
        const iss = String(info.iss ?? "");
        if (iss !== "https://accounts.google.com" && iss !== "accounts.google.com") {
          return fail("Google sign-in failed. Try again.");
        }
        const exp = Number(info.exp ?? 0);
        if (!exp || exp * 1000 < Date.now()) return fail("Google sign-in expired. Try again.");
        const email = String(info.email ?? "").trim().toLowerCase();
        if (!email) return fail("Google account has no email.");
        if (info.email_verified !== true && String(info.email_verified).toLowerCase() !== "true") {
          return fail("Google email is not verified.");
        }
        googleUser = {
          sub: String(info.sub ?? ""),
          email,
          name: String(info.name ?? "").trim(),
          email_verified: info.email_verified as string | boolean,
        };
      } catch {
        return fail("Could not verify Google sign-in. Try again.", 500);
      }

      const portalResolved = portal === "staff" ? "staff" : "client";

      // Find an existing Supabase user with this email.
      let existingUser: { id: string; email: string; user_metadata?: Record<string, unknown> } | null = null;
      try {
        const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 200 });
        if (listError) return fail("Could not check accounts. Try again.", 500);
        const found = (list?.users ?? []).find(
          (u) => (u.email ?? "").toLowerCase() === googleUser!.email,
        );
        if (found) {
          existingUser = { id: found.id, email: found.email ?? googleUser!.email, user_metadata: found.user_metadata as Record<string, unknown> };
        }
      } catch {
        return fail("Could not check accounts. Try again.", 500);
      }

      let authUser: AuthUser;
      if (existingUser) {
        authUser = toAuthUser(existingUser.id, existingUser.email, existingUser.user_metadata);
        if (portalResolved === "staff" && authUser.role !== "staff") {
          return fail("This is a client account. Use the Client log in tab.");
        }
        if (portalResolved === "client" && authUser.role !== "client") {
          return fail("This is a staff account. Use the Staff log in tab.");
        }
      } else {
        // No account yet. Staff accounts must be created by an administrator.
        if (portalResolved === "staff") {
          return fail("No staff account found for this Google email. Contact an administrator.");
        }
        // Client: reuse a matching customer record or create one automatically.
        const { data: matches, error: lookupError } = await supabase
          .from("customers")
          .select("id, email, phone, name")
          .ilike("email", googleUser.email);
        if (lookupError) return fail("Could not check customer records. Try again.", 500);
        let customer = (matches ?? [])[0] as Record<string, unknown> | undefined;
        const displayName = googleUser.name || String(customer?.name ?? "").trim() || googleUser.email.split("@")[0];
        if (!customer) {
          let newId = "";
          for (let attempt = 0; attempt < 10; attempt++) {
            const candidate = `CUS-${String(Math.floor(Math.random() * 9000) + 1000)}`;
            const { data: clash } = await supabase.from("customers").select("id").eq("id", candidate).maybeSingle();
            if (!clash) { newId = candidate; break; }
          }
          if (!newId) return fail("Could not create the customer record. Try again.", 500);
          const { data: createdCustomer, error: createCustomerError } = await supabase
            .from("customers")
            .insert({
              id: newId,
              name: displayName,
              area: "Central Area",
              type: "Residential",
              phone: "",
              email: googleUser.email,
              status: "Active",
            })
            .select("id, name")
            .single();
          if (createCustomerError || !createdCustomer) {
            return fail("Could not create the customer record. Try again.", 500);
          }
          customer = createdCustomer as Record<string, unknown>;
        }
        const { data, error } = await supabase.auth.admin.createUser({
          email: googleUser.email,
          password: `G-${googleUser.sub}-${Date.now()}`,
          email_confirm: true,
          user_metadata: { name: displayName, role: "client" },
        });
        if (error || !data.user) {
          const message = String(error?.message ?? "").toLowerCase();
          if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
            // Race: re-fetch
            const { data: list2 } = await supabase.auth.admin.listUsers({ perPage: 200 });
            const found2 = (list2?.users ?? []).find((u) => (u.email ?? "").toLowerCase() === googleUser!.email);
            if (!found2) return fail("Could not create the account. Try again.");
            authUser = toAuthUser(found2.id, found2.email ?? googleUser.email, found2.user_metadata as Record<string, unknown>);
          } else {
            return fail("Could not create the account. Try again.");
          }
        } else {
          authUser = toAuthUser(data.user.id, googleUser.email, { name: displayName, role: "client" });
        }
      }

      await setSessionCookie(authUser, secure);
      return Response.json({ user: authUser });
    }

    return fail("Unknown action.");
  } catch (error) {
    console.error("Sign-in request failed", error);
    return fail("Could not reach the account service. Try again.", 500);
  }
}
