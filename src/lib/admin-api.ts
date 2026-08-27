import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
type ContentStatus = Database["public"]["Enums"]["content_status"];
type AppRole = Database["public"]["Enums"]["app_role"];

// =============================================
// UTILITY FUNCTIONS
// =============================================

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function getUserRoles(userId?: string): Promise<AppRole[]> {
  const uid = userId ?? (await getCurrentUser())?.id;
  if (!uid) return [];

  const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid);

  return (data ?? []).map((r) => r.role);
}

export async function checkRole(role: AppRole): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase.rpc("has_role", {
    _user_id: user.id,
    _role: role,
  });

  return data ?? false;
}

export async function checkAnyRole(roles: AppRole[]): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase.rpc("has_any_role", {
    _user_id: user.id,
    _roles: roles,
  });

  return data ?? false;
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase.rpc("is_admin", {
    _user_id: user.id,
  });

  return data ?? false;
}

export async function canManageContent(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase.rpc("can_manage_content", {
    _user_id: user.id,
  });

  return data ?? false;
}

export async function canManageHR(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const { data } = await supabase.rpc("can_manage_hr", {
    _user_id: user.id,
  });

  return data ?? false;
}

// =============================================
// ACTIVITY LOGGING
// =============================================

export async function logActivity(
  action: string,
  entity: string,
  entityId?: string,
  detail?: string,
) {
  const user = await getCurrentUser();
  if (!user) return;

  await supabase.from("activity_logs").insert({
    user_id: user.id,
    actor_name:
      (user.user_metadata as { full_name?: string })?.full_name ?? user.email ?? "Unknown",
    action,
    entity,
    entity_id: entityId ?? null,
    detail: detail ?? null,
  });
}

// =============================================
// MEDIA MANAGEMENT
// =============================================

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export async function uploadMedia(file: File, folder = "general") {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error: upErr } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) throw upErr;

  const {
    data: { publicUrl },
  } = supabase.storage.from("media").getPublicUrl(path);

  const { data: row, error: insErr } = await supabase
    .from("media")
    .insert({
      file_name: file.name,
      file_path: path,
      public_url: publicUrl,
      mime_type: file.type,
      size_bytes: file.size,
      folder,
      uploaded_by: user.id,
    })
    .select()
    .single();
  if (insErr) {
    await supabase.storage.from("media").remove([path]);
    throw insErr;
  }

  await logActivity("upload", "media", row.id, file.name);
  return row as Tables["media"]["Row"];
}

export async function listMedia(folder?: string) {
  const query = supabase.from("media").select("*").order("created_at", { ascending: false });

  if (folder) {
    query.eq("folder", folder);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data as Tables["media"]["Row"][];
}

export async function deleteMedia(id: string) {
  const admin = await isAdmin();
  if (!admin) throw new Error("Unauthorized: Admin access required");

  const { data: media } = await supabase
    .from("media")
    .select("file_path, file_name")
    .eq("id", id)
    .single();

  if (media) {
    await supabase.storage.from("media").remove([media.file_path]);
    await supabase.from("media").delete().eq("id", id);
    await logActivity("delete", "media", id, media.file_name);
  }
}

// =============================================
// USER & ROLE MANAGEMENT
// =============================================

export async function listUsers() {
  const admin = await isAdmin();
  if (!admin) throw new Error("Unauthorized: Admin access required");

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*, user_roles(role)")
    .order("created_at", { ascending: false });

  return profiles ?? [];
}

export async function assignRole(userId: string, role: AppRole) {
  const isSuperAdmin = await checkRole("super_admin");
  if (!isSuperAdmin) throw new Error("Unauthorized: Super Admin access required");

  const { error } = await supabase.from("user_roles").insert({
    user_id: userId,
    role,
  });

  if (error) throw error;
  await logActivity("assign_role", "user_roles", userId, `Assigned role: ${role}`);
}

export async function removeRole(userId: string, role: AppRole) {
  const isSuperAdmin = await checkRole("super_admin");
  if (!isSuperAdmin) throw new Error("Unauthorized: Super Admin access required");

  const { error } = await supabase
    .from("user_roles")
    .delete()
    .eq("user_id", userId)
    .eq("role", role);

  if (error) throw error;
  await logActivity("remove_role", "user_roles", userId, `Removed role: ${role}`);
}

export async function updateProfile(
  userId: string,
  updates: Partial<Tables["profiles"]["Update"]>,
) {
  const user = await getCurrentUser();
  const admin = await isAdmin();

  // Users can update own profile, admins can update anyone
  if (user?.id !== userId && !admin) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase.from("profiles").update(updates).eq("id", userId);

  if (error) throw error;
  await logActivity("update", "profiles", userId, "Profile updated");
}

// =============================================
// ANALYTICS
// =============================================

export async function getDashboardStats() {
  const [
    { count: servicesCount },
    { count: projectsCount },
    { count: articlesCount },
    { count: jobsCount },
    { count: applicantsCount },
    { count: contactsCount },
    { count: usersCount },
  ] = await Promise.all([
    supabase.from("services").select("*", { count: "exact", head: true }),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("articles").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("applicants").select("*", { count: "exact", head: true }),
    supabase.from("contacts").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  return {
    services: servicesCount ?? 0,
    projects: projectsCount ?? 0,
    articles: articlesCount ?? 0,
    jobs: jobsCount ?? 0,
    applicants: applicantsCount ?? 0,
    contacts: contactsCount ?? 0,
    users: usersCount ?? 0,
  };
}

export async function getRecentActivity(limit = 20) {
  const { data } = await supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  return data ?? [];
}

// =============================================
// CONTENT ANALYTICS
// =============================================

export async function getArticleViews(articleId: string) {
  const { data } = await supabase.from("articles").select("views").eq("id", articleId).single();

  return data?.views ?? 0;
}

export async function incrementArticleViews(articleId: string) {
  const views = await getArticleViews(articleId);
  await supabase
    .from("articles")
    .update({ views: views + 1 })
    .eq("id", articleId);
}

// =============================================
// SITE SETTINGS
// =============================================

export async function getSiteSetting(key: string) {
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).single();

  return data?.value ?? null;
}

export async function updateSiteSetting(key: string, value: Json) {
  const admin = await isAdmin();
  if (!admin) throw new Error("Unauthorized: Admin access required");

  const { error } = await supabase.from("site_settings").upsert({ key, value });

  if (error) throw error;
  await logActivity("update", "site_settings", key, `Updated setting: ${key}`);
}
