import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const usernamePattern = /^[a-z0-9_]{3,24}$/;
const internalDomain = "accounts.albayaan.invalid";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "Authentication service is not configured." }, 500);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const action = String(body.action ?? "");
  if (action !== "register" && action !== "login" && action !== "bootstrap_admin") return json({ error: "Unsupported authentication action." }, 400);
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("cf-connecting-ip") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(forwarded));
  const ipHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const limit = action === "register" ? 4 : action === "bootstrap_admin" ? 3 : 10;
  const { count, error: rateError } = await admin.from("username_auth_rate_limits")
    .select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).eq("action", action).gte("created_at", since);
  if (rateError) throw rateError;
  if ((count ?? 0) >= limit) return json({ error: "Too many attempts. Please wait 15 minutes and try again." }, 429);
  const { error: rateInsertError } = await admin.from("username_auth_rate_limits").insert({ ip_hash: ipHash, action });
  if (rateInsertError) throw rateInsertError;
    const publicClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });

    const username = String(body.username ?? "").trim().toLowerCase();
    if (!usernamePattern.test(username)) return json({ error: "Enter a username using 3–24 letters, numbers or underscores." }, 400);
    const email = crypto.randomUUID() + "@" + internalDomain;

    if (action === "bootstrap_admin") {
      const fullName = String(body.full_name ?? "").trim();
      const password = String(body.password ?? "");
      const bootstrapCode = String(body.bootstrap_code ?? "").trim();
      if (fullName.length < 2 || fullName.length > 100) return json({ error: "Enter your full name." }, 400);
      if (password.length < 12 || password.length > 128) return json({ error: "Administrator password must be at least 12 characters." }, 400);
      if (bootstrapCode.length < 30 || bootstrapCode.length > 120) return json({ error: "The one-time setup code is invalid." }, 400);
      const { data: existingAdmin, error: adminLookupError } = await admin.from("profiles").select("id").eq("role", "admin").limit(1).maybeSingle();
      if (adminLookupError) throw adminLookupError;
      if (existingAdmin) return json({ error: "An administrator already exists. First-admin setup is permanently closed." }, 409);
      const { data: existing, error: lookupError } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) return json({ error: "That username cannot be used for the first administrator. Choose another username." }, 409);
      const { error: ticketError } = await admin.from("username_auth_registration_tickets").insert({ email, username, full_name: fullName });
      if (ticketError) throw ticketError;
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name: fullName, username },
      });
      if (createError) {
        await admin.from("username_auth_registration_tickets").delete().eq("email", email);
        if (/already|exists|duplicate/i.test(createError.message)) return json({ success: true, pending: true, message: "If this username is available, your registration has been received and will be reviewed. If it is already in use, try a different username." });
        throw createError;
      }
      const { error: claimError } = await admin.rpc("bootstrap_first_admin_claim", {
        p_code: bootstrapCode, p_user_id: created.user.id,
      });
      if (claimError) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: "The one-time setup code is invalid, expired, or already used. No administrator account was created." }, 403);
      }
      return json({ success: true, message: "The first administrator account has been created. You can now sign in using your username and password." });
    }

    if (action === "register") {
      const fullName = String(body.full_name ?? "").trim();
      const password = String(body.password ?? "");
      if (fullName.length < 2 || fullName.length > 100) return json({ error: "Enter your full name." }, 400);
      if (password.length < 8 || password.length > 128) return json({ error: "Password must be at least 8 characters." }, 400);
      const { data: existing, error: lookupError } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) return json({ success: true, pending: true, message: "If this username is available, your registration has been received and will be reviewed. If it is already in use, try a different username." });

      const { error: ticketError } = await admin.from("username_auth_registration_tickets").insert({ email, username, full_name: fullName });
      if (ticketError) throw ticketError;
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, username },
      });
      if (createError) {
        await admin.from("username_auth_registration_tickets").delete().eq("email", email);
        if (/already|exists|duplicate/i.test(createError.message)) return json({ error: "Registration could not be completed. Check the details and try another username." }, 400);
        throw createError;
      }
      return json({ success: true, pending: true, message: "Registration received. Your account is waiting for college approval." });
    }

    if (action === "login") {
      const { data: profile, error: profileError } = await admin.from("profiles")
        .select("id, email, account_status, account_review_note").eq("username", username).maybeSingle();
      if (profileError) throw profileError;
      const password = String(body.password ?? "");
      if (!profile || !password || password.length > 128) {
        return json({ error: "Invalid username or password." }, 401);
      }

      // Verify the password before disclosing a rejection note. A username alone
      // must not reveal private account-review information.
      const { data, error } = await publicClient.auth.signInWithPassword({ email: profile.email, password });
      if (error || !data.session) return json({ error: "Invalid username or password." }, 401);

      if (profile.account_status === "rejected") {
        const note = String(profile.account_review_note ?? "").trim();
        return json({
          error: note
            ? "Your registration was not approved. Reason: " + note
            : "Your registration was not approved. Please contact the college administrator.",
        }, 403);
      }
      if (profile.account_status !== "approved") {
        return json({ error: "Your account is awaiting college approval. Please try again after the college reviews it." }, 403);
      }

      return json({
        success: true,
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
        expires_in: data.session.expires_in,
        token_type: data.session.token_type,
      });
    }
    return json({ error: "Unsupported authentication action." }, 400);
  } catch (error) {
    console.error("username-auth error", error);
    return json({ error: "The authentication request could not be completed. Please try again." }, 500);
  }
});