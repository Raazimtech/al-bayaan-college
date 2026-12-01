import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({ error: "Server configuration is incomplete." }, 500);

  const authorization = req.headers.get("Authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return json({ error: "Authentication required." }, 401);
  const token = authorization.slice(7);
  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Your session is invalid or expired." }, 401);

  const adminClient = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profile, error: profileError } = await adminClient.from("profiles")
    .select("role").eq("id", authData.user.id).maybeSingle();
  if (profileError || profile?.role !== "admin") return json({ error: "Administrator access required." }, 403);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON body." }, 400); }
  const action = String(body.action ?? "");
  try {
    if (action === "list_users") {
      const { data: listed, error } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) throw error;
      const users = listed.users ?? [];
      const ids = users.map((u) => u.id);
      const { data: profiles, error: profilesError } = ids.length
        ? await adminClient.from("profiles").select("id,full_name,email,role,preferred_language,created_at").in("id", ids)
        : { data: [], error: null };
      if (profilesError) throw profilesError;
      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
      return json({ users: users.map((u) => {
        const p = profileMap.get(u.id);
        return {
          id: u.id, email: u.email ?? p?.email ?? "",
          full_name: p?.full_name ?? String(u.user_metadata?.full_name ?? ""),
          role: p?.role ?? "student", preferred_language: p?.preferred_language ?? "en",
          created_at: u.created_at,
          banned: Boolean(u.banned_until && new Date(u.banned_until).getTime() > Date.now()),
        };
      }) });
    }

    if (action === "update_profile" || action === "update_student") {
      const userId = String(body.user_id ?? "");
      const fullName = String(body.full_name ?? "").trim();
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!userId || !fullName || fullName.length > 100) return json({ error: "Enter a valid student name." }, 400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
      const { data: target, error: targetError } = await adminClient.from("profiles")
        .select("id,role,email").eq("id", userId).maybeSingle();
      if (targetError) throw targetError;
      if (!target || target.role !== "student") return json({ error: "Only student profiles can be edited here." }, 400);
      if (email && email !== target.email) {
        const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(userId, { email, email_confirm: true });
        if (authUpdateError) throw authUpdateError;
      }
      const update: Record<string, string> = { full_name: fullName };
      if (email) update.email = email;
      const { error } = await adminClient.from("profiles").update(update).eq("id", userId);
      if (error) throw error;
      await adminClient.from("audit_logs").insert({
        actor_id: authData.user.id, action: "student_profile_updated",
        entity_type: "profile", entity_id: userId,
        details: { full_name: fullName, email: email || target.email },
      });
      return json({ success: true });
    }

    if (action === "suspend_user" || action === "restore_user") {
      const userId = String(body.user_id ?? "");
      if (!userId || userId === authData.user.id) return json({ error: "Invalid student account." }, 400);
      const { data: target, error: targetError } = await adminClient.from("profiles")
        .select("id,role").eq("id", userId).maybeSingle();
      if (targetError) throw targetError;
      if (!target || target.role !== "student") return json({ error: "Only student accounts can be suspended or restored." }, 400);
      const { data: authTarget, error: authTargetError } = await adminClient.auth.admin.getUserById(userId);
      if (authTargetError || !authTarget.user) return json({ error: "Student account not found." }, 404);
      const { error } = await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: action === "suspend_user" ? "876000h" : "none",
      });
      if (error) throw error;
      await adminClient.from("audit_logs").insert({
        actor_id: authData.user.id,
        action: action === "suspend_user" ? "student_suspended" : "student_restored",
        entity_type: "profile", entity_id: userId, details: {},
      });
      return json({ success: true });
    }

    return json({ error: "Unsupported administrator action." }, 400);
  } catch (error) {
    console.error("admin-users error", error);
    return json({ error: error instanceof Error ? error.message : "Administrator operation failed." }, 500);
  }
});