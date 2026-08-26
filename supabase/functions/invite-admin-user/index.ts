import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const allowedRoles = new Set(["super_admin", "admin", "editor", "hr", "marketing"]);

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) throw new Error("Server is not configured");

    const authorization = request.headers.get("Authorization") ?? "";
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false },
    });
    const { data: caller, error: callerError } = await callerClient.auth.getUser();
    if (callerError || !caller.user) {
      return new Response("Unauthorized", { status: 401, headers: corsHeaders });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: roleRow } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.user.id)
      .eq("role", "super_admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response("Forbidden", { status: 403, headers: corsHeaders });
    }

    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const role = typeof body.role === "string" ? body.role : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !allowedRoles.has(role)) {
      return new Response("Invalid invitation", { status: 400, headers: corsHeaders });
    }

    const origin = request.headers.get("Origin") ?? "";
    const safeOrigin =
      /^https:\/\/[^/]+$/i.test(origin) || /^http:\/\/localhost(?::\d+)?$/i.test(origin);
    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
      email,
      safeOrigin ? { redirectTo: `${origin}/auth/callback?invite=1` } : undefined,
    );
    if (inviteError || !invited.user) throw inviteError ?? new Error("Invitation failed");

    const { error: roleError } = await adminClient
      .from("user_roles")
      .upsert({ user_id: invited.user.id, role }, { onConflict: "user_id,role" });
    if (roleError) {
      await adminClient.auth.admin.deleteUser(invited.user.id);
      throw roleError;
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("invite-admin-user failed", error instanceof Error ? error.message : "unknown");
    return new Response("Invitation failed", { status: 500, headers: corsHeaders });
  }
});
