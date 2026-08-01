import { supabase } from "@/integrations/supabase/client";

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export async function logActivity(action: string, entity: string, entityId?: string, detail?: string) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("activity_logs").insert({
    user_id: data.user.id,
    actor_name: (data.user.user_metadata as { full_name?: string })?.full_name ?? data.user.email,
    action,
    entity,
    entity_id: entityId ?? null,
    detail: detail ?? null,
  });
}

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export async function uploadMedia(file: File, folder = "general") {
  const { data: auth } = await supabase.auth.getUser();
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error: upErr } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) throw upErr;

  const { data: signed, error: signErr } = await supabase.storage
    .from("media")
    .createSignedUrl(path, TEN_YEARS);
  if (signErr) throw signErr;

  const { data: row, error: insErr } = await supabase
    .from("media")
    .insert({
      file_name: file.name,
      file_path: path,
      public_url: signed.signedUrl,
      mime_type: file.type,
      size_bytes: file.size,
      folder,
      uploaded_by: auth.user?.id ?? null,
    })
    .select()
    .single();
  if (insErr) throw insErr;

  await logActivity("upload", "media", row.id as string, file.name);
  return row as { id: string; public_url: string; file_name: string };
}
