import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { uploadMedia } from "@/lib/admin-api";
import type {
  AiAttachment,
  AiChatMessage,
  AiChatSession,
  AiProviderId,
  AiRollbackSnapshot,
} from "./ai-agent.types";

const db = supabase as unknown as SupabaseClient;
const LOCAL_SESSIONS_KEY = "mpu_ai_studio_sessions_v1";
const LOCAL_MESSAGES_PREFIX = "mpu_ai_studio_messages_v1_";
const LOCAL_SNAPSHOTS_KEY = "mpu_ai_studio_snapshots_v1";

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "csv",
  "tsv",
  "json",
  "xml",
  "yaml",
  "yml",
  "html",
  "htm",
  "css",
  "js",
  "ts",
  "tsx",
  "sql",
  "log",
  "ini",
  "env",
]);

function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export async function listChatSessions(): Promise<{
  sessions: AiChatSession[];
  storageMode: "supabase" | "local";
}> {
  const { data, error } = await db
    .from("ai_chat_sessions")
    .select("id, title, provider, model, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (!error && data) {
    const sessions: AiChatSession[] = (data as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      title: String(row.title || "Percakapan Baru"),
      provider: (row.provider as AiProviderId) || "gemini",
      model: String(row.model || ""),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));
    return { sessions, storageMode: "supabase" };
  }

  const localSessions = readLocalJson<AiChatSession[]>(LOCAL_SESSIONS_KEY, []);
  return {
    sessions: [...localSessions].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    ),
    storageMode: "local",
  };
}

export async function createChatSession(input: {
  title: string;
  provider: AiProviderId;
  model: string;
}): Promise<{ session: AiChatSession; storageMode: "supabase" | "local" }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data, error } = await db
      .from("ai_chat_sessions")
      .insert({
        user_id: user.id,
        title: input.title.slice(0, 120),
        provider: input.provider,
        model: input.model,
      })
      .select("id, title, provider, model, created_at, updated_at")
      .single();

    if (!error && data) {
      const row = data as Record<string, unknown>;
      return {
        storageMode: "supabase",
        session: {
          id: String(row.id),
          title: String(row.title),
          provider: (row.provider as AiProviderId) || input.provider,
          model: String(row.model || input.model),
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at),
        },
      };
    }
  }

  const now = new Date().toISOString();
  const session: AiChatSession = {
    id: `local-${crypto.randomUUID()}`,
    title: input.title.slice(0, 120),
    provider: input.provider,
    model: input.model,
    createdAt: now,
    updatedAt: now,
  };
  const current = readLocalJson<AiChatSession[]>(LOCAL_SESSIONS_KEY, []);
  writeLocalJson(LOCAL_SESSIONS_KEY, [session, ...current]);
  return { session, storageMode: "local" };
}

export async function updateChatSessionMeta(
  sessionId: string,
  updates: Partial<{ title: string; provider: AiProviderId; model: string }>,
): Promise<void> {
  const now = new Date().toISOString();
  if (!sessionId.startsWith("local-")) {
    const { error } = await db
      .from("ai_chat_sessions")
      .update({ ...updates, updated_at: now })
      .eq("id", sessionId);
    if (!error) return;
  }

  const current = readLocalJson<AiChatSession[]>(LOCAL_SESSIONS_KEY, []);
  writeLocalJson(
    LOCAL_SESSIONS_KEY,
    current.map((s) => (s.id === sessionId ? { ...s, ...updates, updatedAt: now } : s)),
  );
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  if (!sessionId.startsWith("local-")) {
    const { error } = await db.from("ai_chat_sessions").delete().eq("id", sessionId);
    if (!error) return;
  }

  const current = readLocalJson<AiChatSession[]>(LOCAL_SESSIONS_KEY, []);
  writeLocalJson(
    LOCAL_SESSIONS_KEY,
    current.filter((s) => s.id !== sessionId),
  );
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(`${LOCAL_MESSAGES_PREFIX}${sessionId}`);
  }
}

export async function loadSessionMessages(sessionId: string): Promise<AiChatMessage[]> {
  if (!sessionId.startsWith("local-")) {
    const { data, error } = await db
      .from("ai_chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (!error && data) {
      return (data as Array<Record<string, unknown>>).map((row) => ({
        id: String(row.id),
        sessionId: String(row.session_id),
        role: row.role === "assistant" ? "assistant" : "user",
        content: String(row.content ?? ""),
        provider: row.provider ? (row.provider as AiProviderId) : undefined,
        model: row.model ? String(row.model) : undefined,
        attachments: Array.isArray(row.attachments) ? (row.attachments as AiAttachment[]) : [],
        changePlan: (row.change_plan as AiChatMessage["changePlan"]) ?? null,
        generatedAssets: Array.isArray(row.generated_assets)
          ? (row.generated_assets as AiChatMessage["generatedAssets"])
          : [],
        createdAt: String(row.created_at),
      }));
    }
  }

  return readLocalJson<AiChatMessage[]>(`${LOCAL_MESSAGES_PREFIX}${sessionId}`, []);
}

export async function saveChatMessage(message: AiChatMessage): Promise<AiChatMessage> {
  if (!message.sessionId.startsWith("local-")) {
    const { data, error } = await db
      .from("ai_chat_messages")
      .insert({
        session_id: message.sessionId,
        role: message.role,
        content: message.content,
        provider: message.provider ?? null,
        model: message.model ?? null,
        attachments: message.attachments ?? [],
        change_plan: message.changePlan ?? null,
        generated_assets: message.generatedAssets ?? [],
        snapshot_id:
          message.changePlan?.snapshotId && !message.changePlan.snapshotId.startsWith("local-")
            ? message.changePlan.snapshotId
            : null,
      })
      .select("id, created_at")
      .single();

    if (!error && data) {
      const row = data as { id: string; created_at: string };
      await db
        .from("ai_chat_sessions")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", message.sessionId);
      return { ...message, id: row.id, createdAt: row.created_at };
    }
  }

  const current = readLocalJson<AiChatMessage[]>(
    `${LOCAL_MESSAGES_PREFIX}${message.sessionId}`,
    [],
  );
  writeLocalJson(`${LOCAL_MESSAGES_PREFIX}${message.sessionId}`, [...current, message]);
  await updateChatSessionMeta(message.sessionId, {});
  return message;
}

export async function updateChatMessage(
  sessionId: string,
  messageId: string,
  patch: Partial<Pick<AiChatMessage, "content" | "changePlan" | "generatedAssets">>,
): Promise<void> {
  if (!sessionId.startsWith("local-") && !messageId.startsWith("local-")) {
    const updateBody: Record<string, unknown> = {};
    if (patch.content !== undefined) updateBody.content = patch.content;
    if (patch.changePlan !== undefined) {
      updateBody.change_plan = patch.changePlan;
      if (patch.changePlan?.snapshotId && !patch.changePlan.snapshotId.startsWith("local-")) {
        updateBody.snapshot_id = patch.changePlan.snapshotId;
      }
    }
    if (patch.generatedAssets !== undefined) updateBody.generated_assets = patch.generatedAssets;

    const { error } = await db.from("ai_chat_messages").update(updateBody).eq("id", messageId);
    if (!error) return;
  }

  const current = readLocalJson<AiChatMessage[]>(`${LOCAL_MESSAGES_PREFIX}${sessionId}`, []);
  writeLocalJson(
    `${LOCAL_MESSAGES_PREFIX}${sessionId}`,
    current.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
  );
}

export function loadLocalSnapshots(): AiRollbackSnapshot[] {
  return readLocalJson<AiRollbackSnapshot[]>(LOCAL_SNAPSHOTS_KEY, []);
}

export function saveLocalSnapshot(snapshot: AiRollbackSnapshot): void {
  const current = readLocalJson<AiRollbackSnapshot[]>(LOCAL_SNAPSHOTS_KEY, []);
  const next = [snapshot, ...current.filter((s) => s.id !== snapshot.id)].slice(0, 30);
  writeLocalJson(LOCAL_SNAPSHOTS_KEY, next);
}

export function markLocalSnapshotRolledBack(snapshotId: string): void {
  const current = readLocalJson<AiRollbackSnapshot[]>(LOCAL_SNAPSHOTS_KEY, []);
  writeLocalJson(
    LOCAL_SNAPSHOTS_KEY,
    current.map((s) =>
      s.id === snapshotId
        ? { ...s, status: "rolled_back" as const, rolledBackAt: new Date().toISOString() }
        : s,
    ),
  );
}

export async function uploadAiAttachment(file: File): Promise<AiAttachment> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  let extractedText: string | undefined;

  // Read plain-text / CSV / JSON / Markdown files directly so any AI provider can analyze their full contents
  if (
    (file.type.startsWith("text/") ||
      file.type === "application/json" ||
      TEXT_EXTENSIONS.has(ext)) &&
    file.size <= 1024 * 1024
  ) {
    try {
      extractedText = (await file.text()).slice(0, 20000);
    } catch {
      // ignore read failure
    }
  }

  const folder = file.type.startsWith("video/")
    ? "video"
    : file.type.startsWith("image/")
      ? "gallery"
      : "publication";

  let publicUrl = "";
  let mediaId: string | undefined;

  try {
    const uploaded = await uploadMedia(file, folder);
    publicUrl = uploaded.public_url;
    mediaId = uploaded.id;
  } catch (err) {
    // If bucket MIME/size restriction rejects non-image files before migration is run,
    // still allow text-extracted files to be analyzed cleanly in chat!
    if (extractedText) {
      publicUrl = `local-text://${encodeURIComponent(file.name)}`;
    } else {
      throw new Error(
        err instanceof Error
          ? `${err.message} (Jika mengunggah PDF/video/dokumen >2MB, jalankan migrasi SQL 20261212_ai_agent_studio.sql terlebih dahulu.)`
          : "Gagal mengunggah berkas.",
      );
    }
  }

  return {
    id: `att-${crypto.randomUUID()}`,
    fileName: file.name,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
    publicUrl,
    mediaId,
    extractedText,
  };
}
