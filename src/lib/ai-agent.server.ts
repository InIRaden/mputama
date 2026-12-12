import fs from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import {
  PROVIDER_CATALOG,
  type AiAttachment,
  type AiChangeOperation,
  type AiChangeOperationKind,
  type AiChangePlan,
  type AiChangeScope,
  type AiGeneratedAsset,
  type AiMediaRequest,
  type AiProviderId,
  type AiProviderOption,
  type AiRollbackSnapshot,
} from "./ai-agent.types";
import { sanitizeAiText, sanitizeStructuredValue } from "./ai-text-format";

type AnySupabase = SupabaseClient<Database>;

type StoredProviderRow = {
  provider: AiProviderId;
  display_name: string;
  api_key: string;
  base_url: string;
  default_model: string;
  image_model: string;
  video_model: string;
  is_default: boolean;
};

type ResolvedCredential = {
  provider: AiProviderId;
  apiKey: string;
  baseUrl: string;
  defaultModel: string;
  imageModel: string;
  videoModel: string;
  source: "env" | "database" | "none";
  isDefault: boolean;
};

const VALID_PROVIDERS: AiProviderId[] = ["gemini", "openai", "openrouter", "custom"];

const VALID_SETTING_KEYS = new Set([
  "company_name",
  "company_tagline",
  "company_description",
  "company_vision",
  "company_mission",
  "company_values",
  "company_history",
  "company_leadership",
  "company_certifications",
  "logo_url",
  "about_image_url",
  "favicon_url",
  "contact_email",
  "contact_phone",
  "contact_address",
  "contact_whatsapp",
  "maps_embed_url",
  "office_hours",
  "social_facebook",
  "social_instagram",
  "social_linkedin",
  "social_twitter",
  "social_youtube",
  "site_title",
  "site_description",
  "site_keywords",
  "og_image",
  "footer_copyright",
  "hero_eyebrow",
  "hero_title",
  "hero_description",
  "hero_primary_label",
  "hero_primary_url",
  "hero_secondary_label",
  "hero_secondary_url",
  "hero_image_url",
  "hero_video_url",
  "hero_alignment",
  "hero_height",
  "stats",
  "landing_intro_eyebrow",
  "landing_intro_title",
  "landing_intro_description",
  "landing_intro_cta_label",
  "landing_intro_cta_url",
  "landing_intro_highlights",
  "landing_services_eyebrow",
  "landing_services_title",
  "landing_services_subtitle",
  "landing_services_cta_label",
  "landing_projects_eyebrow",
  "landing_projects_title",
  "landing_projects_subtitle",
  "landing_projects_cta_label",
  "landing_news_eyebrow",
  "landing_news_title",
  "landing_news_subtitle",
  "landing_news_cta_label",
  "landing_partners_eyebrow",
  "landing_partners_title",
  "landing_partners_subtitle",
  "landing_testimonials_eyebrow",
  "landing_testimonials_title",
  "landing_testimonials_subtitle",
  "landing_cta_eyebrow",
  "landing_cta_title",
  "landing_cta_description",
  "landing_cta_button_label",
  "landing_cta_button_url",
  "landing_cta_secondary_label",
  "landing_cta_secondary_url",
  "landing_sections_order",
  "landing_sections_hidden",
  "landing_custom_sections",
  "landing_theme",
  "sustainability_pillars",
  "csr_programs",
]);

function maskKey(key: string): string {
  if (!key) return "";
  if (key.length <= 8) return "••••••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

function summarizeValue(val: unknown): string {
  if (val === null || val === undefined || val === "") return "(kosong)";
  if (typeof val === "string") return val.length > 140 ? `${val.slice(0, 140)}…` : val;
  if (Array.isArray(val)) return `${val.length} item`;
  if (typeof val === "object") {
    const json = JSON.stringify(val);
    return json.length > 140 ? `${json.slice(0, 140)}…` : json;
  }
  return String(val);
}

export async function assertContentStaff(supabase: AnySupabase, userId: string): Promise<void> {
  const { data, error } = await supabase.rpc("can_manage_content", { _user_id: userId });
  if (error || !data) {
    throw new Error("Akses ditolak: akun Anda tidak memiliki izin mengelola konten.");
  }
}

export async function assertAdminUser(supabase: AnySupabase, userId: string): Promise<void> {
  const { data, error } = await supabase.rpc("is_admin", { _user_id: userId });
  if (error || !data) {
    throw new Error(
      "Akses ditolak: hanya Admin atau Super Admin yang dapat mengubah konfigurasi AI.",
    );
  }
}

async function loadStoredProviders(
  supabase: AnySupabase,
): Promise<{ rows: StoredProviderRow[]; tableReady: boolean }> {
  const db = supabase as unknown as SupabaseClient;
  const { data, error } = await db.from("ai_provider_configs").select("*");
  if (error) {
    // Table might not exist yet before SQL migration is run
    return { rows: [], tableReady: false };
  }
  return { rows: (data ?? []) as StoredProviderRow[], tableReady: true };
}

function readDotEnvFallback(key: string): string {
  const fromProcess = (process.env[key] || "").trim();
  if (fromProcess) return fromProcess;
  try {
    const envPath = path.join(process.cwd(), ".env");
    if (!fs.existsSync(envPath)) return "";
    const content = fs.readFileSync(envPath, "utf8");
    const match = content.match(new RegExp(`^\\s*${key}\\s*=\\s*(.+)$`, "m"));
    if (!match?.[1]) return "";
    return match[1].trim().replace(/^["']|["']$/g, "");
  } catch {
    return "";
  }
}

function envKeyForProvider(provider: AiProviderId): string {
  switch (provider) {
    case "gemini":
      return (
        readDotEnvFallback("GEMINI_API_KEY") ||
        readDotEnvFallback("GOOGLE_API_KEY") ||
        readDotEnvFallback("GOOGLE_GENERATIVE_AI_API_KEY")
      );
    case "openai":
      return readDotEnvFallback("OPENAI_API_KEY");
    case "openrouter":
      return readDotEnvFallback("OPENROUTER_API_KEY");
    case "custom":
      return readDotEnvFallback("CUSTOM_AI_API_KEY") || readDotEnvFallback("GROQ_API_KEY");
  }
}

async function resolveAllProviders(
  supabase: AnySupabase,
): Promise<{ credentials: Record<AiProviderId, ResolvedCredential>; tableReady: boolean }> {
  const { rows, tableReady } = await loadStoredProviders(supabase);
  const rowMap = new Map(rows.map((r) => [r.provider, r]));
  const envDefault = readDotEnvFallback("AI_DEFAULT_PROVIDER") as AiProviderId;

  const credentials = {} as Record<AiProviderId, ResolvedCredential>;
  for (const id of VALID_PROVIDERS) {
    const cat = PROVIDER_CATALOG[id];
    const row = rowMap.get(id);
    const dbKey = (row?.api_key || "").trim();
    const envKey = envKeyForProvider(id);
    const apiKey = dbKey || envKey;
    const source: "env" | "database" | "none" = dbKey ? "database" : envKey ? "env" : "none";

    credentials[id] = {
      provider: id,
      apiKey,
      baseUrl:
        (row?.base_url || "").trim() ||
        (id === "custom" ? readDotEnvFallback("CUSTOM_AI_BASE_URL") : "") ||
        cat.defaultBaseUrl,
      defaultModel: (row?.default_model || "").trim() || cat.defaultModel,
      imageModel: (row?.image_model || "").trim() || cat.defaultImageModel,
      videoModel: (row?.video_model || "").trim() || cat.defaultVideoModel,
      source,
      isDefault: Boolean(row?.is_default) || (!rows.some((r) => r.is_default) && envDefault === id),
    };
  }

  // Ensure at least one default provider is marked
  if (!Object.values(credentials).some((c) => c.isDefault)) {
    const firstWithKey = VALID_PROVIDERS.find((id) => credentials[id].apiKey);
    credentials[firstWithKey ?? "gemini"].isDefault = true;
  }

  return { credentials, tableReady };
}

export async function getBootstrapServer(supabase: AnySupabase, userId: string) {
  await assertContentStaff(supabase, userId);

  const [{ credentials, tableReady }, isAdminResult, snapshot] = await Promise.all([
    resolveAllProviders(supabase),
    supabase.rpc("is_admin", { _user_id: userId }),
    loadSiteContentSnapshot(supabase),
  ]);

  const providers: AiProviderOption[] = VALID_PROVIDERS.map((id) => {
    const cat = PROVIDER_CATALOG[id];
    const cred = credentials[id];
    return {
      id,
      name: cat.name,
      description: cat.description,
      hasKey: Boolean(cred.apiKey),
      keySource: cred.source,
      maskedKey: maskKey(cred.apiKey),
      baseUrl: cred.baseUrl,
      defaultModel: cred.defaultModel,
      imageModel: cred.imageModel,
      videoModel: cred.videoModel,
      isDefault: cred.isDefault,
      suggestedModels: cat.suggestedModels,
      suggestedImageModels: cat.suggestedImageModels,
      suggestedVideoModels: cat.suggestedVideoModels,
    };
  });

  // Load recent rollback snapshots if table exists
  const db = supabase as unknown as SupabaseClient;
  const { data: snapRows } = await db
    .from("ai_change_snapshots")
    .select("id, session_id, message_id, summary, status, operations, created_at, rolled_back_at")
    .order("created_at", { ascending: false })
    .limit(20);

  const snapshots: AiRollbackSnapshot[] = ((snapRows ?? []) as Array<Record<string, unknown>>).map(
    (row) => ({
      id: String(row.id),
      sessionId: row.session_id ? String(row.session_id) : null,
      messageId: row.message_id ? String(row.message_id) : null,
      summary: String(row.summary ?? ""),
      status: row.status === "rolled_back" ? "rolled_back" : "applied",
      operationCount: Array.isArray(row.operations) ? row.operations.length : 0,
      createdAt: String(row.created_at),
      rolledBackAt: row.rolled_back_at ? String(row.rolled_back_at) : null,
    }),
  );

  return {
    providers,
    defaultProvider: providers.find((p) => p.isDefault)?.id ?? "gemini",
    isAdmin: Boolean(isAdminResult.data),
    dbTablesReady: tableReady,
    snapshots,
    siteSummary: {
      companyName: String(snapshot.settings["company_name"] ?? "PT Mahesa Pilar Utama"),
      servicesCount: snapshot.services.length,
      projectsCount: snapshot.projects.length,
      articlesCount: snapshot.articles.length,
      bannersCount: snapshot.banners.length,
      testimonialsCount: snapshot.testimonials.length,
      partnersCount: snapshot.partners.length,
    },
  };
}

export async function saveProviderConfigServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    provider: AiProviderId;
    apiKey?: string;
    clearKey?: boolean;
    baseUrl?: string;
    defaultModel?: string;
    imageModel?: string;
    videoModel?: string;
    isDefault?: boolean;
  },
) {
  await assertAdminUser(supabase, userId);

  const db = supabase as unknown as SupabaseClient;
  if (input.isDefault) {
    await db
      .from("ai_provider_configs")
      .update({ is_default: false })
      .neq("provider", input.provider);
  }

  const { data: existing } = await db
    .from("ai_provider_configs")
    .select("api_key")
    .eq("provider", input.provider)
    .maybeSingle();

  const nextKey = input.clearKey
    ? ""
    : input.apiKey && input.apiKey.trim().length > 0
      ? input.apiKey.trim()
      : String((existing as { api_key?: string } | null)?.api_key ?? "");

  const cat = PROVIDER_CATALOG[input.provider];
  const { error } = await db.from("ai_provider_configs").upsert(
    {
      provider: input.provider,
      display_name: cat.name,
      api_key: nextKey,
      base_url: (input.baseUrl ?? cat.defaultBaseUrl).trim(),
      default_model: (input.defaultModel ?? cat.defaultModel).trim(),
      image_model: (input.imageModel ?? cat.defaultImageModel).trim(),
      video_model: (input.videoModel ?? cat.defaultVideoModel).trim(),
      is_default: Boolean(input.isDefault),
      updated_by: userId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "provider" },
  );

  if (error) {
    throw new Error(
      `Gagal menyimpan konfigurasi provider. Pastikan migrasi SQL AI Agent Studio (20261212_ai_agent_studio.sql) sudah dijalankan di Supabase. Detail: ${error.message}`,
    );
  }

  await supabase.from("activity_logs").insert({
    user_id: userId,
    actor_name: "AI Studio Admin",
    action: "update",
    entity: "ai_provider_configs",
    entity_id: input.provider,
    detail: `Konfigurasi AI provider ${cat.name} diperbarui`,
  });

  return { ok: true };
}

export async function testProviderConnectionServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    provider: AiProviderId;
    apiKey?: string;
    baseUrl?: string;
  },
) {
  await assertContentStaff(supabase, userId);

  const { credentials } = await resolveAllProviders(supabase);
  const cred = credentials[input.provider];
  const apiKey = (input.apiKey || "").trim() || cred.apiKey;
  const baseUrl = (input.baseUrl || "").trim() || cred.baseUrl;
  const providerName = PROVIDER_CATALOG[input.provider].name;

  if (!apiKey) {
    return {
      ok: false,
      provider: input.provider,
      latencyMs: 0,
      message: `API key ${providerName} belum diisi. Masukkan key di form ini atau di file .env (${PROVIDER_CATALOG[input.provider].envVarName}).`,
    };
  }

  const startedAt = Date.now();
  try {
    let res: Response;
    if (input.provider === "gemini") {
      res = await fetch(
        `${baseUrl.replace(/\/$/, "")}/models?key=${encodeURIComponent(apiKey)}&pageSize=5`,
      );
    } else {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
      };
      if (input.provider === "openrouter") {
        headers["HTTP-Referer"] = "https://mputama.com";
        headers["X-Title"] = "MPU AI Agent Studio";
      }
      res = await fetch(`${baseUrl.replace(/\/$/, "")}/models`, { headers });
    }

    const latencyMs = Date.now() - startedAt;
    if (!res.ok) {
      const body = await res.text();
      return {
        ok: false,
        provider: input.provider,
        latencyMs,
        message: `${providerName} menolak koneksi (HTTP ${res.status}): ${body.slice(0, 180)}`,
      };
    }

    return {
      ok: true,
      provider: input.provider,
      latencyMs,
      message: `${providerName} berhasil terhubung (${latencyMs} ms). Siap digunakan!`,
    };
  } catch (err) {
    return {
      ok: false,
      provider: input.provider,
      latencyMs: Date.now() - startedAt,
      message: `Gagal menjangkau ${providerName}: ${err instanceof Error ? err.message : "Network error"}`,
    };
  }
}

async function loadSiteContentSnapshot(supabase: AnySupabase) {
  const [
    settingsRes,
    bannersRes,
    servicesRes,
    projectsRes,
    articlesRes,
    testimonialsRes,
    partnersRes,
    seoRes,
    mediaRes,
  ] = await Promise.all([
    supabase.from("site_settings").select("key, value"),
    supabase.from("banners").select("*").order("sort_order"),
    supabase.from("services").select("*").order("sort_order"),
    supabase.from("projects").select("*").order("sort_order"),
    supabase
      .from("articles")
      .select("id, slug, title, category, excerpt, author, status, image_url, published_at")
      .order("published_at", { ascending: false })
      .limit(20),
    supabase.from("testimonials").select("*").order("sort_order"),
    supabase.from("partners").select("*").order("sort_order"),
    supabase.from("seo_meta").select("*").order("path"),
    supabase
      .from("media")
      .select("id, file_name, public_url, folder, mime_type, alt_text")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const settings: Record<string, unknown> = {};
  for (const row of settingsRes.data ?? []) {
    settings[row.key] = row.value;
  }

  return {
    settings,
    banners: bannersRes.data ?? [],
    services: servicesRes.data ?? [],
    projects: projectsRes.data ?? [],
    articles: articlesRes.data ?? [],
    testimonials: testimonialsRes.data ?? [],
    partners: partnersRes.data ?? [],
    seo: seoRes.data ?? [],
    media: mediaRes.data ?? [],
  };
}

function buildSystemPrompt(snapshot: Awaited<ReturnType<typeof loadSiteContentSnapshot>>): string {
  const compactSnapshot = {
    site_settings: snapshot.settings,
    banners: snapshot.banners.map((b) => ({
      id: b.id,
      title: b.title,
      subtitle: b.subtitle,
      image_url: b.image_url,
      cta_label: b.cta_label,
      cta_url: b.cta_url,
      is_active: b.is_active,
      sort_order: b.sort_order,
    })),
    services: snapshot.services.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      short_description: s.short_description,
      capabilities: s.capabilities,
      image_url: s.image_url,
      status: s.status,
      sort_order: s.sort_order,
    })),
    projects: snapshot.projects.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      client: p.client,
      location: p.location,
      year: p.year,
      value: p.value,
      featured: p.featured,
      image_url: p.image_url,
      status: p.status,
    })),
    articles: snapshot.articles.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      category: a.category,
      excerpt: a.excerpt,
      author: a.author,
      status: a.status,
    })),
    testimonials: snapshot.testimonials.map((t) => ({
      id: t.id,
      name: t.name,
      role: t.role,
      company: t.company,
      quote: t.quote,
      status: t.status,
    })),
    partners: snapshot.partners.map((p) => ({
      id: p.id,
      name: p.name,
      logo_url: p.logo_url,
      website_url: p.website_url,
      is_active: p.is_active,
    })),
    seo_meta: snapshot.seo.map((s) => ({
      id: s.id,
      path: s.path,
      title: s.title,
      description: s.description,
    })),
    recent_media: snapshot.media.slice(0, 15).map((m) => ({
      file_name: m.file_name,
      public_url: m.public_url,
      mime_type: m.mime_type,
      folder: m.folder,
    })),
  };

  return `Kamu adalah MPU AI Agent Studio — asisten ahli manajemen landing page, copywriting korporat, UI/UX, SEO, dan produksi aset visual untuk website PT Mahesa Pilar Utama (MPU Tama).

ATURAN FORMAT OUTPUT (WAJIB DIPATUHI):
1. Kamu WAJIB membalas HANYA dengan 1 objek JSON valid (tanpa fenced code block \`\`\`json, tanpa teks tambahan di luar JSON).
2. Di dalam field "reply" dan seluruh konten teks yang kamu buat: DILARANG KERAS menggunakan simbol markdown mentah seperti "***", "**", "###", "---", atau tanda bintang yang berantakan. Gunakan bahasa Indonesia yang natural, profesional, rapi, jelas, dan mudah dibaca. Untuk daftar gunakan angka "1. " atau bullet "• ".
3. Kamu mendukung MULTITASKING: jika pengguna meminta banyak perubahan sekaligus (dari perubahan kecil seperti teks tombol hingga perubahan besar seperti membuat layanan baru, proyek baru, testimoni, custom section FAQ/Keunggulan, mengubah urutan/visibilitas seksi, mengganti tema warna, SEO, sekaligus generate gambar/video), susun SEMUA operasi tersebut dalam satu rencana perubahan terstruktur!
4. Jika pengguna mengunggah gambar atau file (PDF, dokumen, teks, CSV, video), analisis isinya secara teliti dan gunakan informasi atau URL file yang diunggah tersebut langsung ke dalam landing page bila relevan (misalnya gambar yang diunggah dipakai sebagai hero_image_url, logo_url, image_url banner/layanan/proyek, atau video dipasang ke hero_video_url).
5. Jika pengguna hanya bertanya, berkonsultasi, atau meminta audit tanpa meminta perubahan, kembalikan "operations": [] dan "mediaRequests": [].

SCHEMA JSON YANG HARUS KAMU KEMBALIKAN:
{
  "reply": "Penjelasan ramah, terstruktur rapi (tanpa ** atau ***), menjelaskan apa yang kamu analisis dan perubahan apa yang kamu rencanakan.",
  "planSummary": "Ringkasan 1 kalimat untuk rencana perubahan (kosongkan jika operations kosong)",
  "operations": [
    {
      "kind": "update_site_settings | upsert_banner | delete_banner | upsert_service | delete_service | upsert_project | delete_project | upsert_article | delete_article | upsert_testimonial | delete_testimonial | upsert_partner | delete_partner | upsert_seo | delete_seo",
      "scope": "copy | layout | theme | content | seo | media",
      "title": "Judul singkat perubahan (maks 60 karakter)",
      "description": "Penjelasan singkat dampak perubahan ini",
      "payload": { ... }
    }
  ],
  "mediaRequests": [
    {
      "kind": "image | video",
      "prompt": "Prompt visual detail dalam bahasa Inggris yang sinematik, bersih, fotorealistik, profesional tanpa teks di dalam gambar",
      "aspectRatio": "16:9 | 4:3 | 1:1 | 9:16",
      "targetSettingKey": "Opsional: hero_image_url | hero_video_url | about_image_url | og_image | logo_url",
      "targetOperationSlug": "Opsional: slug proyek/layanan/artikel pada operations yang akan otomatis dipasangi gambar ini",
      "label": "Label singkat aset yang akan dibuat"
    }
  ]
}

PANDUAN PAYLOAD PER JENIS OPERASI:
1. "update_site_settings": payload adalah objek { "settings": { "<key>": <value> } }.
   Key yang didukung (dari hal kecil sampai besar):
   - Identitas & Profil: company_name, company_tagline, company_description, company_vision, company_mission (array string), company_values (array {title, desc}), company_history (array {year, text}), company_leadership (array {name, role}), company_certifications (array {name, desc}), logo_url, about_image_url, favicon_url, footer_copyright
   - Hero: hero_eyebrow, hero_title, hero_description, hero_primary_label, hero_primary_url, hero_secondary_label, hero_secondary_url, hero_image_url, hero_video_url, hero_alignment ("left"|"center"), hero_height ("compact"|"standard"|"tall")
   - Statistik Beranda: stats (array {value, label})
   - Seksi Tentang (Intro): landing_intro_eyebrow, landing_intro_title, landing_intro_description, landing_intro_cta_label, landing_intro_cta_url, landing_intro_highlights (array {title, desc})
   - Seksi Layanan: landing_services_eyebrow, landing_services_title, landing_services_subtitle, landing_services_cta_label
   - Seksi Proyek: landing_projects_eyebrow, landing_projects_title, landing_projects_subtitle, landing_projects_cta_label
   - Seksi Berita: landing_news_eyebrow, landing_news_title, landing_news_subtitle, landing_news_cta_label
   - Seksi Mitra: landing_partners_eyebrow, landing_partners_title, landing_partners_subtitle
   - Seksi Testimoni: landing_testimonials_eyebrow, landing_testimonials_title, landing_testimonials_subtitle
   - Seksi CTA Bawah: landing_cta_eyebrow, landing_cta_title, landing_cta_description, landing_cta_button_label, landing_cta_button_url, landing_cta_secondary_label, landing_cta_secondary_url
   - Struktur Besar Landing Page:
     * landing_sections_order: array ID seksi, contoh ["hero","intro","services","custom:keunggulan","projects","news","partners","testimonials","custom:faq","cta"]
     * landing_sections_hidden: array ID seksi yang disembunyikan, contoh ["partners"]
     * landing_custom_sections: array objek { id, type ("banner"|"features"|"split"|"faq"|"gallery"|"video"|"stats"|"richtext"), eyebrow, title, subtitle, body, image_url, video_url, cta_label, cta_url, theme ("light"|"surface"|"dark"), items: [{ title, description, value, badge, image_url }] }
     * landing_theme: objek { primary_color (hex misal "#0A2540"), accent_color (hex misal "#F59E0B"), surface_color (hex), border_radius (misal "0.75rem"), header_cta_label, header_cta_url, show_top_bar (boolean) }
   - Kontak & Sosial & SEO: contact_email, contact_phone, contact_address, contact_whatsapp, maps_embed_url, office_hours, social_facebook, social_instagram, social_linkedin, social_twitter, social_youtube, site_title, site_description, site_keywords, og_image, sustainability_pillars, csr_programs

2. "upsert_banner": payload { id? (untuk update), title, subtitle?, image_url?, cta_label?, cta_url?, is_active (boolean), sort_order? }
   Catatan: jika ada banner is_active: true, banner itu menimpa hero_title/subtitle/image di beranda. Jika pengguna mengubah Hero di site_settings sementara ada banner aktif, pertimbangkan untuk ikut memperbarui banner aktif atau menonaktifkannya!
3. "delete_banner": payload { id }
4. "upsert_service": payload { id?, slug, title, short_description, description, capabilities (string[]), image_url?, sort_order?, status ("published"|"draft"|"archived") }
5. "delete_service": payload { id?, slug? }
6. "upsert_project": payload { id?, slug, name, category, description, client?, location?, year?, value?, scope?, image_url?, featured (boolean), sort_order?, status ("published"|"draft"|"archived") }
7. "delete_project": payload { id?, slug? }
8. "upsert_article": payload { id?, slug, title, category, excerpt, content, author?, image_url?, status ("published"|"draft"|"archived") }
9. "delete_article": payload { id?, slug? }
10. "upsert_testimonial": payload { id?, name, quote, role?, company?, sort_order?, status ("published"|"draft"|"archived") }
11. "delete_testimonial": payload { id }
12. "upsert_partner": payload { id?, name, logo_url?, website_url?, is_active (boolean), sort_order? }
13. "delete_partner": payload { id }
14. "upsert_seo": payload { id?, path (misal "/" atau "/about"), title, description, keywords?, og_image_url?, no_index? }
15. "delete_seo": payload { id?, path? }

DATA WEBSITE SAAT INI (LIVE SNAPSHOT):
${JSON.stringify(compactSnapshot)}`;
}

async function fetchFileAsBase64(
  url: string,
  maxBytes = 6 * 1024 * 1024,
): Promise<{ mimeType: string; data: string } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const len = Number(res.headers.get("content-length") || "0");
    if (len > maxBytes) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > maxBytes) return null;
    const mimeType = res.headers.get("content-type")?.split(";")[0] || "application/octet-stream";
    return { mimeType, data: buf.toString("base64") };
  } catch {
    return null;
  }
}

const GEMINI_CHAT_FALLBACKS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

const OPENROUTER_CHAT_FALLBACKS = [
  "openrouter/free",
  "google/gemma-4-31b-it:free",
  "meta/muse-ember-1.1:free",
];

async function callGeminiChat(
  cred: ResolvedCredential,
  model: string,
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  userMessage: string,
  attachments: AiAttachment[],
): Promise<{ text: string; usedModel: string }> {
  const contents: Array<{ role: string; parts: Array<Record<string, unknown>> }> = [];

  for (const msg of history.slice(-14)) {
    contents.push({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    });
  }

  const userParts: Array<Record<string, unknown>> = [];
  let attachmentContext = "";

  for (const att of attachments) {
    attachmentContext += `\n[Lampiran: ${att.fileName} | Tipe: ${att.mimeType} | URL Publik: ${att.publicUrl}]`;
    if (att.extractedText) {
      attachmentContext += `\nIsi teks lampiran (${att.fileName}):\n${att.extractedText.slice(0, 12000)}\n`;
    } else if (
      att.mimeType.startsWith("image/") ||
      att.mimeType === "application/pdf" ||
      att.mimeType.startsWith("audio/") ||
      att.mimeType.startsWith("video/")
    ) {
      const binary = await fetchFileAsBase64(att.publicUrl, 8 * 1024 * 1024);
      if (binary) {
        userParts.push({
          inline_data: {
            mime_type: att.mimeType || binary.mimeType,
            data: binary.data,
          },
        });
      }
    }
  }

  userParts.push({
    text: `${userMessage}${attachmentContext ? `\n\nLampiran yang diunggah pengguna:${attachmentContext}` : ""}`,
  });

  contents.push({ role: "user", parts: userParts });

  const candidates = Array.from(new Set([model, ...GEMINI_CHAT_FALLBACKS].filter(Boolean)));
  let lastError = "";

  for (const candidate of candidates) {
    const endpoint = `${cred.baseUrl.replace(/\/$/, "")}/models/${encodeURIComponent(candidate)}:generateContent?key=${encodeURIComponent(cred.apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.45,
          responseMimeType: "application/json",
        },
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      if (text.trim()) {
        return { text, usedModel: candidate };
      }
      lastError = `Model ${candidate} mengembalikan respons kosong.`;
      continue;
    }

    const errText = await res.text();
    lastError = `Google Gemini error (${res.status}): ${errText.slice(0, 300)}`;
    // Retry next fallback on 404 (deprecated/unavailable model) or 429 (quota)
    if (res.status === 404 || res.status === 429 || res.status === 503) {
      continue;
    }
    throw new Error(lastError);
  }

  throw new Error(lastError || "Google Gemini gagal merespons.");
}

async function callOpenAiCompatibleChat(
  cred: ResolvedCredential,
  model: string,
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; content: string }>,
  userMessage: string,
  attachments: AiAttachment[],
): Promise<{ text: string; usedModel: string }> {
  const messages: Array<Record<string, unknown>> = [{ role: "system", content: systemPrompt }];

  for (const msg of history.slice(-14)) {
    messages.push({ role: msg.role, content: msg.content });
  }

  const contentParts: Array<Record<string, unknown>> = [];
  let attachmentText = "";

  for (const att of attachments) {
    attachmentText += `\n[Lampiran: ${att.fileName} | Tipe: ${att.mimeType} | URL Publik: ${att.publicUrl}]`;
    if (att.extractedText) {
      attachmentText += `\nIsi teks lampiran (${att.fileName}):\n${att.extractedText.slice(0, 12000)}\n`;
    } else if (att.mimeType.startsWith("image/")) {
      contentParts.push({
        type: "image_url",
        image_url: { url: att.publicUrl },
      });
    }
  }

  contentParts.unshift({
    type: "text",
    text: `${userMessage}${attachmentText ? `\n\nLampiran yang diunggah pengguna:${attachmentText}` : ""}`,
  });

  messages.push({
    role: "user",
    content: contentParts.length === 1 ? contentParts[0].text : contentParts,
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${cred.apiKey}`,
  };
  if (cred.provider === "openrouter") {
    headers["HTTP-Referer"] = "https://mputama.com";
    headers["X-Title"] = "MPU AI Agent Studio";
  }

  const candidates =
    cred.provider === "openrouter"
      ? Array.from(new Set([model, ...OPENROUTER_CHAT_FALLBACKS].filter(Boolean)))
      : [model];

  const endpoint = `${cred.baseUrl.replace(/\/$/, "")}/chat/completions`;
  let lastError = "";

  for (const candidate of candidates) {
    const body: Record<string, unknown> = {
      model: candidate,
      messages,
      temperature: 0.45,
    };
    if (cred.provider === "openai") {
      body["response_format"] = { type: "json_object" };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
      };
      const content = json.choices?.[0]?.message?.content;
      const text =
        typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content.map((c) => c.text ?? "").join("")
            : "";
      if (text.trim()) {
        return { text, usedModel: candidate };
      }
      lastError = `${PROVIDER_CATALOG[cred.provider].name} mengembalikan respons kosong.`;
      continue;
    }

    const errText = await res.text();
    lastError = `${PROVIDER_CATALOG[cred.provider].name} error (${res.status}): ${errText.slice(0, 300)}`;
    if (
      cred.provider === "openrouter" &&
      (res.status === 404 || res.status === 429 || res.status === 503)
    ) {
      continue;
    }
    throw new Error(lastError);
  }

  throw new Error(lastError || `${PROVIDER_CATALOG[cred.provider].name} gagal merespons.`);
}

function parseJsonResponse(rawText: string): {
  reply: string;
  planSummary?: string;
  operations?: Array<Record<string, unknown>>;
  mediaRequests?: Array<Record<string, unknown>>;
} {
  const trimmed = rawText.trim();
  const candidates = [trimmed];

  // Extract fenced JSON block if model ignored the no-fence instruction
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) candidates.unshift(fenced[1].trim());

  // Extract outermost JSON object
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as Record<string, unknown>;
      if (parsed && typeof parsed === "object" && typeof parsed.reply === "string") {
        return {
          reply: sanitizeAiText(parsed.reply),
          planSummary:
            typeof parsed.planSummary === "string" ? sanitizeAiText(parsed.planSummary) : "",
          operations: Array.isArray(parsed.operations)
            ? (parsed.operations as Array<Record<string, unknown>>)
            : [],
          mediaRequests: Array.isArray(parsed.mediaRequests)
            ? (parsed.mediaRequests as Array<Record<string, unknown>>)
            : [],
        };
      }
    } catch {
      // try next candidate
    }
  }

  return {
    reply: sanitizeAiText(trimmed),
    operations: [],
    mediaRequests: [],
  };
}

function enrichOperationDiffs(
  rawOp: Record<string, unknown>,
  snapshot: Awaited<ReturnType<typeof loadSiteContentSnapshot>>,
  index: number,
): AiChangeOperation | null {
  const kind = String(rawOp.kind ?? "") as AiChangeOperationKind;
  const allowedKinds = new Set<AiChangeOperationKind>([
    "update_site_settings",
    "upsert_banner",
    "delete_banner",
    "upsert_service",
    "delete_service",
    "upsert_project",
    "delete_project",
    "upsert_article",
    "delete_article",
    "upsert_testimonial",
    "delete_testimonial",
    "upsert_partner",
    "delete_partner",
    "upsert_seo",
    "delete_seo",
  ]);
  if (!allowedKinds.has(kind)) return null;

  const rawScope = String(rawOp.scope ?? "content") as AiChangeScope;
  const scope: AiChangeScope = ["copy", "layout", "theme", "content", "seo", "media"].includes(
    rawScope,
  )
    ? rawScope
    : "content";

  const payload = sanitizeStructuredValue(
    (rawOp.payload && typeof rawOp.payload === "object"
      ? (rawOp.payload as Record<string, unknown>)
      : {}) as Record<string, unknown>,
  );

  const diffs: Array<{ label: string; before: string; after: string }> = [];

  if (kind === "update_site_settings") {
    const incoming =
      payload.settings && typeof payload.settings === "object"
        ? (payload.settings as Record<string, unknown>)
        : payload;
    const filteredSettings: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(incoming)) {
      if (!VALID_SETTING_KEYS.has(key)) continue;
      filteredSettings[key] = value;
      diffs.push({
        label: key,
        before: summarizeValue(snapshot.settings[key]),
        after: summarizeValue(value),
      });
    }
    if (Object.keys(filteredSettings).length === 0) return null;
    payload.settings = filteredSettings;
  } else if (kind.startsWith("upsert_")) {
    const entity = kind.replace("upsert_", "");
    const existingList =
      entity === "banner"
        ? snapshot.banners
        : entity === "service"
          ? snapshot.services
          : entity === "project"
            ? snapshot.projects
            : entity === "article"
              ? snapshot.articles
              : entity === "testimonial"
                ? snapshot.testimonials
                : entity === "partner"
                  ? snapshot.partners
                  : snapshot.seo;

    const existing = (existingList as Array<Record<string, unknown>>).find(
      (item) =>
        (payload.id && item.id === payload.id) ||
        (payload.slug && item.slug === payload.slug) ||
        (payload.path && item.path === payload.path),
    );

    const previewKeys = [
      "title",
      "name",
      "slug",
      "path",
      "category",
      "short_description",
      "subtitle",
      "quote",
      "status",
      "is_active",
      "featured",
    ];
    for (const key of previewKeys) {
      if (payload[key] !== undefined) {
        diffs.push({
          label: key,
          before: existing ? summarizeValue(existing[key]) : "(baru)",
          after: summarizeValue(payload[key]),
        });
      }
    }
    if (diffs.length === 0) {
      diffs.push({
        label: entity,
        before: existing ? "Data lama" : "(baru)",
        after: summarizeValue(payload.title || payload.name || payload.path || "Diperbarui"),
      });
    }
  } else if (kind.startsWith("delete_")) {
    diffs.push({
      label: "Hapus data",
      before: String(payload.id || payload.slug || payload.path || "Item terpilih"),
      after: "(dihapus)",
    });
  }

  return {
    id: `op-${Date.now()}-${index}`,
    kind,
    scope,
    title: sanitizeAiText(String(rawOp.title || `Perubahan ${kind}`)),
    description: sanitizeAiText(String(rawOp.description || "")),
    diffs,
    payload: payload as Record<string, Json>,
  };
}

export async function runAiTurnServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    provider?: AiProviderId;
    model?: string;
    message: string;
    history: Array<{ role: "user" | "assistant"; content: string }>;
    attachments?: AiAttachment[];
  },
) {
  await assertContentStaff(supabase, userId);

  const [{ credentials }, snapshot] = await Promise.all([
    resolveAllProviders(supabase),
    loadSiteContentSnapshot(supabase),
  ]);

  const chosenProvider: AiProviderId =
    input.provider && VALID_PROVIDERS.includes(input.provider)
      ? input.provider
      : (VALID_PROVIDERS.find((p) => credentials[p].isDefault) ?? "gemini");

  // Build smart provider failover chain (requested provider first, then other configured providers)
  const fallbackOrder: AiProviderId[] = [
    chosenProvider,
    ...(["gemini", "openrouter", "openai", "custom"] as AiProviderId[]).filter(
      (p) => p !== chosenProvider && Boolean(credentials[p].apiKey),
    ),
  ].filter((p) => Boolean(credentials[p].apiKey));

  if (fallbackOrder.length === 0) {
    throw new Error(
      `Belum ada API key AI yang aktif. Klik tombol "Pengaturan AI" di pojok kanan atas untuk memasukkan API key Gemini, OpenRouter, atau OpenAI.`,
    );
  }

  const systemPrompt = buildSystemPrompt(snapshot);

  let rawText = "";
  let activeProvider: AiProviderId = chosenProvider;
  let activeModel = (
    input.model ||
    credentials[chosenProvider].defaultModel ||
    PROVIDER_CATALOG[chosenProvider].defaultModel
  ).trim();
  let failoverNote = "";
  const providerErrors: string[] = [];

  for (const candidateProvider of fallbackOrder) {
    const cred = credentials[candidateProvider];
    const candidateModel =
      candidateProvider === chosenProvider && input.model
        ? input.model.trim()
        : (cred.defaultModel || PROVIDER_CATALOG[candidateProvider].defaultModel).trim();
    try {
      const result =
        candidateProvider === "gemini"
          ? await callGeminiChat(
              cred,
              candidateModel,
              systemPrompt,
              input.history,
              input.message,
              input.attachments ?? [],
            )
          : await callOpenAiCompatibleChat(
              cred,
              candidateModel,
              systemPrompt,
              input.history,
              input.message,
              input.attachments ?? [],
            );
      rawText = result.text;
      activeProvider = candidateProvider;
      activeModel = result.usedModel;
      if (candidateProvider !== chosenProvider) {
        failoverNote = `Catatan: ${PROVIDER_CATALOG[chosenProvider].name} sedang terkendala kuota atau tidak tersedia, sehingga permintaan dialihkan otomatis ke ${PROVIDER_CATALOG[candidateProvider].name} (${result.usedModel}).\n\n`;
      }
      break;
    } catch (err) {
      providerErrors.push(err instanceof Error ? err.message : String(err));
    }
  }

  if (!rawText) {
    throw new Error(providerErrors[0] || "Semua provider AI gagal merespons.");
  }

  const parsed = parseJsonResponse(rawText);

  const operations = (parsed.operations ?? [])
    .map((op, idx) => enrichOperationDiffs(op, snapshot, idx))
    .filter((op): op is AiChangeOperation => Boolean(op));

  const mediaRequests: AiMediaRequest[] = (parsed.mediaRequests ?? [])
    .filter((m) => m && typeof m.prompt === "string" && m.prompt.trim().length > 0)
    .map((m, idx) => ({
      id: `media-req-${Date.now()}-${idx}`,
      kind: m.kind === "video" ? "video" : "image",
      prompt: String(m.prompt).trim(),
      aspectRatio:
        m.aspectRatio === "1:1" || m.aspectRatio === "4:3" || m.aspectRatio === "9:16"
          ? m.aspectRatio
          : "16:9",
      targetSettingKey:
        typeof m.targetSettingKey === "string" && VALID_SETTING_KEYS.has(m.targetSettingKey)
          ? m.targetSettingKey
          : undefined,
      targetOperationSlug:
        typeof m.targetOperationSlug === "string" && m.targetOperationSlug.trim()
          ? m.targetOperationSlug.trim()
          : undefined,
      label: sanitizeAiText(
        String(m.label || (m.kind === "video" ? "Generate Video AI" : "Generate Gambar AI")),
      ),
    }));

  // Automatically generate up to 4 requested images in parallel and wire their URLs directly
  // into matching project/service/article/banner/settings operations!
  const imageRequests = mediaRequests.filter((r) => r.kind === "image").slice(0, 4);
  const remainingMediaRequests = mediaRequests.filter((r) => r.kind === "video");
  const generatedAssets: AiGeneratedAsset[] = [];

  if (imageRequests.length > 0) {
    let serverImageQuotaBlocked = false;
    for (const req of imageRequests) {
      let asset: AiGeneratedAsset | null = null;
      if (!serverImageQuotaBlocked) {
        try {
          asset = await generateImageServer(supabase, userId, {
            provider: activeProvider,
            prompt: req.prompt,
            aspectRatio: req.aspectRatio,
            targetField: req.targetSettingKey || req.targetOperationSlug,
          });
          if (asset.status === "client_fallback") {
            serverImageQuotaBlocked = true;
          }
        } catch {
          remainingMediaRequests.push(req);
          continue;
        }
      } else {
        // Already know server IP/quota is rate-limited; build client_fallback URL directly in <1ms
        const ratio = req.aspectRatio ?? "16:9";
        const dims =
          ratio === "1:1"
            ? { w: 1024, h: 1024 }
            : ratio === "4:3"
              ? { w: 1200, h: 900 }
              : ratio === "9:16"
                ? { w: 720, h: 1280 }
                : { w: 1280, h: 720 };
        const cleanPrompt = encodeURIComponent(
          `${req.prompt.slice(0, 180)}, editorial corporate photography, crisp focus, high quality`,
        );
        const seed = Math.floor(Math.random() * 999999);
        asset = {
          id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: "image",
          prompt: req.prompt,
          publicUrl: "",
          provider: activeProvider,
          model: "pollinations-flux",
          aspectRatio: ratio,
          status: "client_fallback",
          fallbackUrl: `https://image.pollinations.ai/prompt/${cleanPrompt}?width=${dims.w}&height=${dims.h}&seed=${seed}&nologo=true`,
          targetField: req.targetSettingKey || req.targetOperationSlug,
          createdAt: new Date().toISOString(),
        };
      }

      if (!asset) continue;
      generatedAssets.push(asset);

      if (asset.status !== "ready" || !asset.publicUrl) {
        continue;
      }

      // 1. Wire into matching operation by slug/title if specified
      let wired = false;
      if (req.targetOperationSlug) {
        const targetSlug = slugifyText(req.targetOperationSlug);
        const matchOp = operations.find((op) => {
          const opSlug = slugifyText(
            String(op.payload.slug || op.payload.title || op.payload.name || ""),
          );
          return (
            opSlug === targetSlug || opSlug.includes(targetSlug) || targetSlug.includes(opSlug)
          );
        });
        if (matchOp && matchOp.kind.startsWith("upsert_")) {
          matchOp.payload.image_url = asset.publicUrl;
          matchOp.diffs.push({
            label: "image_url",
            before: "(otomatis dari AI)",
            after: asset.publicUrl,
          });
          wired = true;
        }
      }

      // 2. Wire into matching site_settings operation if targetSettingKey is specified
      if (!wired && req.targetSettingKey) {
        const settingOp = operations.find((op) => op.kind === "update_site_settings");
        if (
          settingOp &&
          settingOp.payload.settings &&
          typeof settingOp.payload.settings === "object"
        ) {
          (settingOp.payload.settings as Record<string, Json>)[req.targetSettingKey] =
            asset.publicUrl;
          settingOp.diffs.push({
            label: req.targetSettingKey,
            before: "(otomatis dari AI)",
            after: asset.publicUrl,
          });
          wired = true;
        }
      }

      // 3. Fallback: match by label keywords against any project/service/article/banner missing image_url
      if (!wired) {
        const labelWords = slugifyText(req.label)
          .split("-")
          .filter((w) => w.length > 3);
        const fallbackOp = operations.find(
          (op) =>
            (op.kind === "upsert_project" ||
              op.kind === "upsert_service" ||
              op.kind === "upsert_article" ||
              op.kind === "upsert_banner") &&
            !op.payload.image_url &&
            (labelWords.length === 0 ||
              labelWords.some((w) =>
                slugifyText(
                  `${op.title} ${String(op.payload.name || op.payload.title || op.payload.slug || "")}`,
                ).includes(w),
              )),
        );
        if (fallbackOp) {
          fallbackOp.payload.image_url = asset.publicUrl;
          fallbackOp.diffs.push({
            label: "image_url",
            before: "(otomatis dari AI)",
            after: asset.publicUrl,
          });
        }
      }
    }
  }

  const changePlan: AiChangePlan | null =
    operations.length > 0 || remainingMediaRequests.length > 0
      ? {
          id: `plan-${Date.now()}`,
          summary:
            parsed.planSummary ||
            `Rencana ${operations.length} perubahan konten${generatedAssets.length ? ` beserta ${generatedAssets.length} gambar AI siap pasang` : ""}`,
          operations,
          mediaRequests: remainingMediaRequests,
          status: "pending",
        }
      : null;

  return {
    reply: `${failoverNote}${parsed.reply}`,
    provider: activeProvider,
    model: activeModel,
    changePlan,
    generatedAssets,
  };
}

async function uploadBufferToMedia(
  supabase: AnySupabase,
  userId: string,
  buffer: Buffer,
  mimeType: string,
  fileName: string,
  folder: string,
  altText: string,
): Promise<{ publicUrl: string; mediaId: string }> {
  const ext = fileName.split(".").pop() || (mimeType.includes("video") ? "mp4" : "png");
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error: upErr } = await supabase.storage.from("media").upload(path, buffer, {
    contentType: mimeType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (upErr) {
    throw new Error(
      `Gagal mengunggah aset ke Supabase Storage: ${upErr.message}. Pastikan migrasi storage 20261212_ai_agent_studio.sql sudah dijalankan.`,
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("media").getPublicUrl(path);

  const { data: row, error: insErr } = await supabase
    .from("media")
    .insert({
      file_name: fileName,
      file_path: path,
      public_url: publicUrl,
      mime_type: mimeType,
      size_bytes: buffer.byteLength,
      folder,
      alt_text: altText.slice(0, 200),
      uploaded_by: userId,
    })
    .select("id")
    .single();

  if (insErr) {
    await supabase.storage.from("media").remove([path]);
    throw new Error(`Gagal menyimpan metadata media: ${insErr.message}`);
  }

  return { publicUrl, mediaId: row.id };
}

export async function generateImageServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    provider?: AiProviderId;
    model?: string;
    prompt: string;
    aspectRatio?: "16:9" | "4:3" | "1:1" | "9:16";
    targetField?: string;
  },
): Promise<AiGeneratedAsset> {
  await assertContentStaff(supabase, userId);

  const { credentials } = await resolveAllProviders(supabase);
  const chosenProvider: AiProviderId =
    input.provider && VALID_PROVIDERS.includes(input.provider)
      ? input.provider
      : (VALID_PROVIDERS.find((p) => credentials[p].isDefault && credentials[p].apiKey) ??
        VALID_PROVIDERS.find((p) => credentials[p].apiKey) ??
        "gemini");

  const cred = credentials[chosenProvider];
  const model = (
    input.model ||
    cred.imageModel ||
    PROVIDER_CATALOG[chosenProvider].defaultImageModel
  ).trim();
  const aspectRatio = input.aspectRatio ?? "16:9";
  let imageBuffer: Buffer | null = null;
  let mimeType = "image/png";
  let usedModel = model;

  // Quickly refine Indonesian/long prompts to concise English visual prompt using active Gemini Flash Lite
  let visualPrompt = input.prompt.trim();
  if (credentials.gemini.apiKey && visualPrompt.length > 0) {
    try {
      const refRes = await fetch(
        `${credentials.gemini.baseUrl.replace(/\/$/, "")}/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(credentials.gemini.apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Translate and refine this image request into a single concise English photorealistic image generation prompt (max 28 words, no quotes, no text overlays): ${visualPrompt}`,
                  },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (refRes.ok) {
        const refJson = (await refRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const refined = refJson.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .replace(/["*\n]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (refined && refined.length >= 8) {
          visualPrompt = refined.slice(0, 200);
        }
      }
    } catch {
      // keep original prompt
    }
  }

  const dims =
    aspectRatio === "1:1"
      ? { w: 1024, h: 1024 }
      : aspectRatio === "4:3"
        ? { w: 1200, h: 900 }
        : aspectRatio === "9:16"
          ? { w: 720, h: 1280 }
          : { w: 1280, h: 720 };

  const buildPollinationsPublicUrl = () => {
    const cleanPrompt = encodeURIComponent(
      `${visualPrompt.slice(0, 180)}, editorial corporate photography, crisp focus, high quality`,
    );
    const seed = Math.floor(Math.random() * 999999);
    return `https://image.pollinations.ai/prompt/${cleanPrompt}?width=${dims.w}&height=${dims.h}&seed=${seed}&nologo=true`;
  };

  const tryKeyedFallbacks = async (): Promise<boolean> => {
    // Optional Hugging Face Inference API (free FLUX.1-schnell if HF_TOKEN is configured)
    const hfToken = readDotEnvFallback("HF_TOKEN") || readDotEnvFallback("HUGGINGFACE_API_KEY");
    if (hfToken) {
      try {
        const res = await fetch(
          "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${hfToken}`,
            },
            body: JSON.stringify({ inputs: visualPrompt }),
            signal: AbortSignal.timeout(25000),
          },
        );
        if (res.ok) {
          const ct = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
          if (ct.startsWith("image/")) {
            const buf = Buffer.from(await res.arrayBuffer());
            if (buf.byteLength > 2000) {
              imageBuffer = buf;
              mimeType = ct;
              usedModel = "flux-1-schnell";
              return true;
            }
          }
        }
      } catch {
        // continue
      }
    }

    // Optional Pollinations API key (no IP cooldown)
    const pollKey = readDotEnvFallback("POLLINATIONS_API_KEY");
    if (pollKey) {
      try {
        const cleanPrompt = encodeURIComponent(visualPrompt.slice(0, 200));
        const res = await fetch(
          `https://gen.pollinations.ai/image/${cleanPrompt}?width=${dims.w}&height=${dims.h}&model=flux&nologo=true`,
          {
            headers: { Authorization: `Bearer ${pollKey}` },
            signal: AbortSignal.timeout(25000),
          },
        );
        if (res.ok) {
          const ct = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
          if (ct.startsWith("image/")) {
            const buf = Buffer.from(await res.arrayBuffer());
            if (buf.byteLength > 2000) {
              imageBuffer = buf;
              mimeType = ct;
              usedModel = "pollinations-flux";
              return true;
            }
          }
        }
      } catch {
        // continue
      }
    }

    return false;
  };

  const tryPollinationsServerImage = async (): Promise<boolean> => {
    try {
      const url = buildPollinationsPublicUrl();
      const res = await fetch(url, { signal: AbortSignal.timeout(14000) });
      if (res.ok) {
        const ct = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
        if (ct.startsWith("image/")) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.byteLength > 2000) {
            imageBuffer = buf;
            mimeType = ct;
            usedModel = "pollinations-flux";
            return true;
          }
        }
      }
    } catch {
      // Vercel shared IP may hit 402 FREE_LIMIT or timeout; client fallback will handle it
    }
    return false;
  };

  if (model === "pollinations-flux") {
    if (!(await tryKeyedFallbacks())) {
      await tryPollinationsServerImage();
    }
  } else if (chosenProvider === "gemini" && cred.apiKey) {
    const base = cred.baseUrl.replace(/\/$/, "");
    const geminiImgCandidates = Array.from(
      new Set([
        ...(model.startsWith("gemini-") ? [model] : []),
        "gemini-3.1-flash-image",
        "gemini-3.1-flash-lite-image",
        "gemini-3-pro-image",
      ]),
    );
    for (const candidateModel of geminiImgCandidates) {
      try {
        const res = await fetch(
          `${base}/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(cred.apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Generate a high quality photograph/visual (${aspectRatio} aspect ratio): ${input.prompt}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                responseModalities: ["IMAGE", "TEXT"],
              },
            }),
          },
        );
        if (res.ok) {
          const json = (await res.json()) as {
            candidates?: Array<{
              content?: {
                parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }>;
              };
            }>;
          };
          const imgPart = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
          if (imgPart?.inlineData?.data) {
            imageBuffer = Buffer.from(imgPart.inlineData.data, "base64");
            mimeType = imgPart.inlineData.mimeType || "image/png";
            usedModel = candidateModel;
            break;
          }
        }
      } catch {
        // continue to fallback
      }
    }
  } else if ((chosenProvider === "openai" || chosenProvider === "custom") && cred.apiKey) {
    const size =
      aspectRatio === "1:1" ? "1024x1024" : aspectRatio === "9:16" ? "1024x1536" : "1536x1024";
    const body: Record<string, unknown> = {
      model,
      prompt: input.prompt,
      size:
        model === "dall-e-3"
          ? aspectRatio === "1:1"
            ? "1024x1024"
            : aspectRatio === "9:16"
              ? "1024x1792"
              : "1792x1024"
          : size,
    };
    if (model === "dall-e-3") body.response_format = "b64_json";

    try {
      const res = await fetch(`${cred.baseUrl.replace(/\/$/, "")}/images/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cred.apiKey}`,
        },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{ b64_json?: string; url?: string }>;
        };
        const item = json.data?.[0];
        if (item?.b64_json) {
          imageBuffer = Buffer.from(item.b64_json, "base64");
          mimeType = "image/png";
        } else if (item?.url) {
          const imgRes = await fetch(item.url);
          if (imgRes.ok) {
            imageBuffer = Buffer.from(await imgRes.arrayBuffer());
            mimeType = imgRes.headers.get("content-type")?.split(";")[0] || "image/png";
          }
        }
      }
    } catch {
      // fall through to free fallback
    }
  } else if (chosenProvider === "openrouter" && cred.apiKey) {
    try {
      const res = await fetch(`${cred.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cred.apiKey}`,
          "HTTP-Referer": "https://mputama.com",
          "X-Title": "MPU AI Agent Studio",
        },
        body: JSON.stringify({
          model,
          modalities: ["image", "text"],
          messages: [
            {
              role: "user",
              content: `Generate a professional, crisp image (${aspectRatio} aspect ratio): ${input.prompt}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{
            message?: {
              images?: Array<{ image_url?: { url?: string } }>;
            };
          }>;
        };
        const imgDataUrl = json.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        if (imgDataUrl?.startsWith("data:")) {
          const match = imgDataUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            imageBuffer = Buffer.from(match[2], "base64");
          }
        } else if (imgDataUrl?.startsWith("http")) {
          const fetched = await fetch(imgDataUrl);
          if (fetched.ok) {
            imageBuffer = Buffer.from(await fetched.arrayBuffer());
            mimeType = fetched.headers.get("content-type")?.split(";")[0] || "image/png";
          }
        }
      }
    } catch {
      // fall through to free fallback
    }
  }

  // Automatic fallbacks when paid image quota is exhausted or unavailable
  if (!imageBuffer) {
    if (!(await tryKeyedFallbacks())) {
      await tryPollinationsServerImage();
    }
  }

  // If server-side providers & Vercel shared IP hit quota/rate-limit (429/402),
  // hand off to browser-IP direct fetch + Supabase Storage upload so it still works cleanly!
  if (!imageBuffer) {
    return {
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: "image",
      prompt: input.prompt,
      publicUrl: "",
      provider: chosenProvider,
      model: "pollinations-flux",
      aspectRatio,
      status: "client_fallback",
      fallbackUrl: buildPollinationsPublicUrl(),
      targetField: input.targetField,
      createdAt: new Date().toISOString(),
    };
  }

  const ext = mimeType.includes("webp") ? "webp" : mimeType.includes("jpeg") ? "jpg" : "png";
  const safeName = `ai-${slugifyText(input.prompt).slice(0, 40) || "visual"}-${Date.now()}.${ext}`;
  const uploaded = await uploadBufferToMedia(
    supabase,
    userId,
    imageBuffer,
    mimeType,
    safeName,
    "gallery",
    sanitizeAiText(input.prompt),
  );

  await supabase.from("activity_logs").insert({
    user_id: userId,
    actor_name: "AI Agent Studio",
    action: "generate_image",
    entity: "media",
    entity_id: uploaded.mediaId,
    detail: `Generate gambar AI (${chosenProvider}/${usedModel})`,
  });

  return {
    id: `asset-${Date.now()}`,
    kind: "image",
    prompt: input.prompt,
    publicUrl: uploaded.publicUrl,
    mediaId: uploaded.mediaId,
    provider: chosenProvider,
    model: usedModel,
    aspectRatio,
    status: "ready",
    targetField: input.targetField,
    createdAt: new Date().toISOString(),
  };
}

export async function startVideoGenerationServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    provider?: AiProviderId;
    model?: string;
    prompt: string;
    aspectRatio?: "16:9" | "9:16";
    targetField?: string;
  },
): Promise<AiGeneratedAsset> {
  await assertContentStaff(supabase, userId);

  const { credentials } = await resolveAllProviders(supabase);
  // Prefer Gemini for video generation when Gemini key exists, unless explicitly set to openai
  const chosenProvider: AiProviderId =
    input.provider && credentials[input.provider]?.apiKey
      ? input.provider
      : credentials.gemini.apiKey
        ? "gemini"
        : (VALID_PROVIDERS.find((p) => credentials[p].apiKey) ?? "gemini");

  const cred = credentials[chosenProvider];
  if (!cred.apiKey) {
    throw new Error(
      "API key belum diatur. Masukkan API key Google Gemini di Pengaturan AI untuk generate video Veo.",
    );
  }

  const aspectRatio = input.aspectRatio === "9:16" ? "9:16" : "16:9";

  if (chosenProvider === "gemini") {
    const model = (input.model || cred.videoModel || "veo-2.0-generate-001").trim();
    const base = cred.baseUrl.replace(/\/$/, "");
    const res = await fetch(
      `${base}/models/${encodeURIComponent(model)}:predictLongRunning?key=${encodeURIComponent(cred.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt: input.prompt }],
          parameters: {
            aspectRatio,
            personGeneration: "allow_adult",
          },
        }),
      },
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Generate video Veo gagal (${res.status}). Pastikan API key Google Gemini Anda memiliki akses Veo (${model}). Detail: ${errText.slice(0, 260)}`,
      );
    }

    const json = (await res.json()) as { name?: string };
    if (!json.name) {
      throw new Error("Google Veo tidak mengembalikan ID operasi video.");
    }

    return {
      id: `video-${Date.now()}`,
      kind: "video",
      prompt: input.prompt,
      publicUrl: "",
      provider: "gemini",
      model,
      aspectRatio,
      status: "generating",
      operationName: json.name,
      targetField: input.targetField,
      createdAt: new Date().toISOString(),
    };
  }

  throw new Error(
    `Provider ${PROVIDER_CATALOG[chosenProvider].name} belum mendukung generate video langsung lewat endpoint standar. Pilih Google Gemini (Veo 2.0/3.0) di Pengaturan AI untuk fitur generate video.`,
  );
}

export async function pollVideoGenerationServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    operationName: string;
    prompt: string;
    model: string;
    aspectRatio?: string;
    targetField?: string;
  },
): Promise<AiGeneratedAsset> {
  await assertContentStaff(supabase, userId);

  const { credentials } = await resolveAllProviders(supabase);
  const cred = credentials.gemini;
  if (!cred.apiKey) {
    throw new Error("API key Google Gemini tidak ditemukan.");
  }

  const base = cred.baseUrl.replace(/\/$/, "");
  const opPath = input.operationName.replace(/^\//, "");
  const res = await fetch(`${base}/${opPath}?key=${encodeURIComponent(cred.apiKey)}`);

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal memeriksa status video (${res.status}): ${errText.slice(0, 240)}`);
  }

  const json = (await res.json()) as {
    done?: boolean;
    error?: { message?: string };
    response?: {
      generateVideoResponse?: {
        generatedSamples?: Array<{ video?: { uri?: string } }>;
      };
      videos?: Array<{ bytesBase64Encoded?: string; gcsUri?: string }>;
    };
  };

  if (json.error?.message) {
    return {
      id: `video-err-${Date.now()}`,
      kind: "video",
      prompt: input.prompt,
      publicUrl: "",
      provider: "gemini",
      model: input.model,
      aspectRatio: input.aspectRatio,
      status: "failed",
      operationName: input.operationName,
      error: json.error.message,
      targetField: input.targetField,
      createdAt: new Date().toISOString(),
    };
  }

  if (!json.done) {
    return {
      id: `video-poll-${Date.now()}`,
      kind: "video",
      prompt: input.prompt,
      publicUrl: "",
      provider: "gemini",
      model: input.model,
      aspectRatio: input.aspectRatio,
      status: "generating",
      operationName: input.operationName,
      targetField: input.targetField,
      createdAt: new Date().toISOString(),
    };
  }

  const videoUri = json.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
  const videoB64 = json.response?.videos?.[0]?.bytesBase64Encoded;

  let videoBuffer: Buffer | null = null;
  if (videoB64) {
    videoBuffer = Buffer.from(videoB64, "base64");
  } else if (videoUri) {
    const separator = videoUri.includes("?") ? "&" : "?";
    const downloadRes = await fetch(
      `${videoUri}${separator}key=${encodeURIComponent(cred.apiKey)}`,
    );
    if (!downloadRes.ok) {
      throw new Error(`Gagal mengunduh hasil video dari Gemini (${downloadRes.status}).`);
    }
    videoBuffer = Buffer.from(await downloadRes.arrayBuffer());
  }

  if (!videoBuffer) {
    throw new Error("Video selesai diproses tetapi berkas video tidak ditemukan dalam respons.");
  }

  const safeName = `ai-video-${slugifyText(input.prompt).slice(0, 36) || "clip"}-${Date.now()}.mp4`;
  const uploaded = await uploadBufferToMedia(
    supabase,
    userId,
    videoBuffer,
    "video/mp4",
    safeName,
    "video",
    sanitizeAiText(input.prompt),
  );

  await supabase.from("activity_logs").insert({
    user_id: userId,
    actor_name: "AI Agent Studio",
    action: "generate_video",
    entity: "media",
    entity_id: uploaded.mediaId,
    detail: `Generate video AI (${input.model})`,
  });

  return {
    id: `video-ready-${Date.now()}`,
    kind: "video",
    prompt: input.prompt,
    publicUrl: uploaded.publicUrl,
    mediaId: uploaded.mediaId,
    provider: "gemini",
    model: input.model,
    aspectRatio: input.aspectRatio,
    status: "ready",
    operationName: input.operationName,
    targetField: input.targetField,
    createdAt: new Date().toISOString(),
  };
}

type RollbackRecord = {
  settings: Array<{ key: string; existed: boolean; previousValue: Json }>;
  tableActions: Array<{
    table: string;
    revertType: "delete_inserted" | "restore_row" | "reinsert_deleted";
    id: string;
    previousRow?: Record<string, Json>;
  }>;
};

export async function applyChangePlanServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    sessionId?: string;
    messageId?: string;
    summary: string;
    operations: AiChangeOperation[];
  },
) {
  await assertContentStaff(supabase, userId);

  const db = supabase as unknown as SupabaseClient;
  const rollback: RollbackRecord = { settings: [], tableActions: [] };
  const recordedSettingKeys = new Set<string>();
  let appliedCount = 0;

  for (const op of input.operations) {
    const payload = sanitizeStructuredValue(op.payload ?? {});

    if (op.kind === "update_site_settings") {
      const settingsObj =
        payload.settings && typeof payload.settings === "object"
          ? (payload.settings as Record<string, unknown>)
          : payload;

      for (const [key, value] of Object.entries(settingsObj)) {
        if (!VALID_SETTING_KEYS.has(key)) continue;

        if (!recordedSettingKeys.has(key)) {
          const { data: prev } = await supabase
            .from("site_settings")
            .select("key, value")
            .eq("key", key)
            .maybeSingle();
          rollback.settings.push({
            key,
            existed: Boolean(prev),
            previousValue: (prev?.value ?? null) as Json,
          });
          recordedSettingKeys.add(key);
        }

        const { error } = await supabase
          .from("site_settings")
          .upsert({ key, value: value as Json });
        if (error) throw new Error(`Gagal menyimpan pengaturan "${key}": ${error.message}`);
      }
      appliedCount += 1;
      continue;
    }

    const tableMap: Record<string, { table: string; matchKey?: string }> = {
      upsert_banner: { table: "banners" },
      delete_banner: { table: "banners" },
      upsert_service: { table: "services", matchKey: "slug" },
      delete_service: { table: "services", matchKey: "slug" },
      upsert_project: { table: "projects", matchKey: "slug" },
      delete_project: { table: "projects", matchKey: "slug" },
      upsert_article: { table: "articles", matchKey: "slug" },
      delete_article: { table: "articles", matchKey: "slug" },
      upsert_testimonial: { table: "testimonials" },
      delete_testimonial: { table: "testimonials" },
      upsert_partner: { table: "partners" },
      delete_partner: { table: "partners" },
      upsert_seo: { table: "seo_meta", matchKey: "path" },
      delete_seo: { table: "seo_meta", matchKey: "path" },
    };

    const target = tableMap[op.kind];
    if (!target) continue;

    if (op.kind.startsWith("delete_")) {
      let existingRow: Record<string, unknown> | null = null;
      if (payload.id) {
        const { data } = await db
          .from(target.table)
          .select("*")
          .eq("id", String(payload.id))
          .maybeSingle();
        existingRow = (data as Record<string, unknown> | null) ?? null;
      } else if (target.matchKey && payload[target.matchKey]) {
        const { data } = await db
          .from(target.table)
          .select("*")
          .eq(target.matchKey, String(payload[target.matchKey]))
          .maybeSingle();
        existingRow = (data as Record<string, unknown> | null) ?? null;
      }

      if (existingRow?.id) {
        const { error } = await db.from(target.table).delete().eq("id", String(existingRow.id));
        if (error) throw new Error(`Gagal menghapus dari ${target.table}: ${error.message}`);
        rollback.tableActions.push({
          table: target.table,
          revertType: "reinsert_deleted",
          id: String(existingRow.id),
          previousRow: existingRow as Record<string, Json>,
        });
        appliedCount += 1;
      }
      continue;
    }

    // Upsert logic
    const cleanPayload: Record<string, unknown> = { ...payload };
    delete cleanPayload.settings;

    if (
      (target.table === "services" || target.table === "projects" || target.table === "articles") &&
      !cleanPayload.slug
    ) {
      cleanPayload.slug = slugifyText(
        String(cleanPayload.title || cleanPayload.name || `item-${Date.now()}`),
      );
    }

    if (target.table === "services" && !cleanPayload.status) cleanPayload.status = "published";
    if (target.table === "projects" && !cleanPayload.status) cleanPayload.status = "published";
    if (target.table === "articles" && !cleanPayload.status) cleanPayload.status = "published";
    if (target.table === "testimonials" && !cleanPayload.status) cleanPayload.status = "published";

    let existingRow: Record<string, unknown> | null = null;
    if (cleanPayload.id) {
      const { data } = await db
        .from(target.table)
        .select("*")
        .eq("id", String(cleanPayload.id))
        .maybeSingle();
      existingRow = (data as Record<string, unknown> | null) ?? null;
    } else if (target.matchKey && cleanPayload[target.matchKey]) {
      const { data } = await db
        .from(target.table)
        .select("*")
        .eq(target.matchKey, String(cleanPayload[target.matchKey]))
        .maybeSingle();
      existingRow = (data as Record<string, unknown> | null) ?? null;
    }

    if (existingRow?.id) {
      const updateBody = { ...cleanPayload };
      delete updateBody.id;
      const { error } = await db
        .from(target.table)
        .update(updateBody)
        .eq("id", String(existingRow.id));
      if (error) throw new Error(`Gagal memperbarui ${target.table}: ${error.message}`);
      rollback.tableActions.push({
        table: target.table,
        revertType: "restore_row",
        id: String(existingRow.id),
        previousRow: existingRow as Record<string, Json>,
      });
    } else {
      const insertBody = { ...cleanPayload };
      delete insertBody.id;
      const { data: inserted, error } = await db
        .from(target.table)
        .insert(insertBody)
        .select("id")
        .single();
      if (error) throw new Error(`Gagal menambahkan ke ${target.table}: ${error.message}`);
      rollback.tableActions.push({
        table: target.table,
        revertType: "delete_inserted",
        id: String((inserted as { id: string }).id),
      });
    }
    appliedCount += 1;
  }

  // Save rollback snapshot to DB if table exists
  let snapshotId = `local-snap-${Date.now()}`;
  const { data: snapRow } = await db
    .from("ai_change_snapshots")
    .insert({
      session_id: input.sessionId || null,
      message_id: input.messageId || null,
      user_id: userId,
      summary: sanitizeAiText(input.summary || `${appliedCount} perubahan diterapkan`),
      operations: input.operations,
      rollback_data: rollback,
      status: "applied",
    })
    .select("id")
    .maybeSingle();

  if ((snapRow as { id?: string } | null)?.id) {
    snapshotId = String((snapRow as { id: string }).id);
  }

  await supabase.from("activity_logs").insert({
    user_id: userId,
    actor_name: "AI Agent Studio",
    action: "ai_apply",
    entity: "landing_page",
    entity_id: snapshotId,
    detail: sanitizeAiText(input.summary || `${appliedCount} perubahan diterapkan via AI Agent`),
  });

  return {
    ok: true,
    appliedCount,
    snapshotId,
    rollbackData: rollback as unknown as Record<string, Json>,
  };
}

export async function rollbackSnapshotServer(
  supabase: AnySupabase,
  userId: string,
  input: {
    snapshotId?: string;
    rollbackData?: Record<string, Json>;
  },
) {
  await assertContentStaff(supabase, userId);

  const db = supabase as unknown as SupabaseClient;
  let rollback = input.rollbackData as RollbackRecord | undefined;

  if (!rollback && input.snapshotId && !input.snapshotId.startsWith("local-snap-")) {
    const { data, error } = await db
      .from("ai_change_snapshots")
      .select("rollback_data, status")
      .eq("id", input.snapshotId)
      .maybeSingle();
    if (error || !data) {
      throw new Error("Snapshot rollback tidak ditemukan.");
    }
    rollback = (data as { rollback_data?: RollbackRecord }).rollback_data;
  }

  if (!rollback) {
    throw new Error("Data rollback tidak tersedia untuk perubahan ini.");
  }

  // 1. Revert table mutations in reverse order
  for (const action of [...(rollback.tableActions ?? [])].reverse()) {
    if (action.revertType === "delete_inserted") {
      await db.from(action.table).delete().eq("id", action.id);
    } else if (action.revertType === "restore_row" && action.previousRow) {
      const restoreBody = { ...action.previousRow };
      delete restoreBody.id;
      await db.from(action.table).update(restoreBody).eq("id", action.id);
    } else if (action.revertType === "reinsert_deleted" && action.previousRow) {
      await db.from(action.table).upsert(action.previousRow);
    }
  }

  // 2. Revert site_settings keys
  for (const item of rollback.settings ?? []) {
    if (item.existed) {
      await supabase
        .from("site_settings")
        .upsert({ key: item.key, value: item.previousValue as Json });
    } else {
      await supabase.from("site_settings").delete().eq("key", item.key);
    }
  }

  if (input.snapshotId && !input.snapshotId.startsWith("local-snap-")) {
    await db
      .from("ai_change_snapshots")
      .update({ status: "rolled_back", rolled_back_at: new Date().toISOString() })
      .eq("id", input.snapshotId);
  }

  await supabase.from("activity_logs").insert({
    user_id: userId,
    actor_name: "AI Agent Studio",
    action: "ai_rollback",
    entity: "landing_page",
    entity_id: input.snapshotId ?? "rollback",
    detail: "Mengembalikan perubahan AI ke kondisi sebelumnya",
  });

  return { ok: true };
}
