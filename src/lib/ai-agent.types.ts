import type { Json } from "@/integrations/supabase/types";

export type AiProviderId = "gemini" | "openai" | "openrouter" | "custom";

export type AiProviderOption = {
  id: AiProviderId;
  name: string;
  description: string;
  hasKey: boolean;
  keySource: "env" | "database" | "none";
  maskedKey: string;
  baseUrl: string;
  defaultModel: string;
  imageModel: string;
  videoModel: string;
  isDefault: boolean;
  suggestedModels: { id: string; label: string }[];
  suggestedImageModels: { id: string; label: string }[];
  suggestedVideoModels: { id: string; label: string }[];
};

export type AiAttachment = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  publicUrl: string;
  mediaId?: string;
  /** Extracted text snippet for text/csv/json/md/code documents */
  extractedText?: string;
  /** Optional base64 data URL (small images/files) if needed for direct multimodal reading */
  previewUrl?: string;
};

export type AiGeneratedAsset = {
  id: string;
  kind: "image" | "video";
  prompt: string;
  publicUrl: string;
  mediaId?: string;
  provider: AiProviderId;
  model: string;
  aspectRatio?: string;
  status: "ready" | "generating" | "client_fallback" | "failed";
  operationName?: string;
  fallbackUrl?: string;
  error?: string;
  targetField?: string;
  createdAt: string;
};

export type AiChangeOperationKind =
  | "update_site_settings"
  | "upsert_banner"
  | "delete_banner"
  | "upsert_service"
  | "delete_service"
  | "upsert_project"
  | "delete_project"
  | "upsert_article"
  | "delete_article"
  | "upsert_testimonial"
  | "delete_testimonial"
  | "upsert_partner"
  | "delete_partner"
  | "upsert_seo"
  | "delete_seo";

export type AiChangeScope = "copy" | "layout" | "theme" | "content" | "seo" | "media";

export type AiChangeOperation = {
  id: string;
  kind: AiChangeOperationKind;
  scope: AiChangeScope;
  title: string;
  description: string;
  /** Human-readable before/after preview entries */
  diffs: Array<{
    label: string;
    before: string;
    after: string;
  }>;
  /** Structured JSON payload consumed by the apply server function */
  payload: Record<string, Json>;
};

export type AiMediaRequest = {
  id: string;
  kind: "image" | "video";
  prompt: string;
  aspectRatio?: "16:9" | "4:3" | "1:1" | "9:16";
  /** Optional target where generated media should be attached, e.g. site_settings.hero_image_url */
  targetSettingKey?: string;
  /** Optional slug/title of an operation (project/service/article/banner) to attach generated image_url to */
  targetOperationSlug?: string;
  label: string;
};

export type AiChangePlan = {
  id: string;
  summary: string;
  operations: AiChangeOperation[];
  mediaRequests?: AiMediaRequest[];
  status: "pending" | "applied" | "rolled_back";
  appliedAt?: string;
  snapshotId?: string;
  appliedCount?: number;
};

export type AiChatMessage = {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  provider?: AiProviderId;
  model?: string;
  attachments?: AiAttachment[];
  changePlan?: AiChangePlan | null;
  generatedAssets?: AiGeneratedAsset[];
  createdAt: string;
};

export type AiChatSession = {
  id: string;
  title: string;
  provider: AiProviderId;
  model: string;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
};

export type AiRollbackSnapshot = {
  id: string;
  sessionId?: string | null;
  messageId?: string | null;
  summary: string;
  status: "applied" | "rolled_back";
  operationCount: number;
  createdAt: string;
  rolledBackAt?: string | null;
  rollbackData?: Record<string, Json>;
};

export type AiParallelTask = {
  id: string;
  type: "chat" | "image" | "video" | "apply" | "rollback";
  title: string;
  status: "running" | "done" | "error";
  detail?: string;
  startedAt: string;
};

export const PROVIDER_CATALOG: Record<
  AiProviderId,
  {
    name: string;
    description: string;
    keyUrl: string;
    envVarName: string;
    defaultBaseUrl: string;
    defaultModel: string;
    defaultImageModel: string;
    defaultVideoModel: string;
    suggestedModels: { id: string; label: string }[];
    suggestedImageModels: { id: string; label: string }[];
    suggestedVideoModels: { id: string; label: string }[];
  }
> = {
  gemini: {
    name: "Google Gemini",
    description:
      "Multimodal native (gambar, PDF, dokumen), Gemini Image & Veo video. Tersedia free tier.",
    keyUrl: "https://aistudio.google.com/apikey",
    envVarName: "GEMINI_API_KEY",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta",
    defaultModel: "gemini-3.5-flash",
    defaultImageModel: "gemini-3.1-flash-image",
    defaultVideoModel: "veo-2.0-generate-001",
    suggestedModels: [
      { id: "gemini-3.5-flash", label: "Gemini 3.5 Flash (Cepat & Akurat)" },
      { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite (Super Cepat)" },
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Terbaru)" },
      { id: "gemini-flash-latest", label: "Gemini Flash Latest (Auto)" },
    ],
    suggestedImageModels: [
      { id: "gemini-3.1-flash-image", label: "Gemini 3.1 Flash Image" },
      { id: "gemini-3.1-flash-lite-image", label: "Gemini 3.1 Flash Lite Image" },
      { id: "gemini-3-pro-image", label: "Gemini 3 Pro Image" },
      { id: "pollinations-flux", label: "Pollinations Flux (Gratis Tanpa Kuota)" },
    ],
    suggestedVideoModels: [
      { id: "veo-2.0-generate-001", label: "Google Veo 2.0" },
      { id: "veo-3.0-generate-preview", label: "Google Veo 3.0 Preview" },
    ],
  },
  openai: {
    name: "OpenAI",
    description: "GPT-4.1 / GPT-4o untuk copywriting & perencanaan, plus GPT Image / DALL-E 3.",
    keyUrl: "https://platform.openai.com/api-keys",
    envVarName: "OPENAI_API_KEY",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4.1-mini",
    defaultImageModel: "gpt-image-1",
    defaultVideoModel: "sora-2",
    suggestedModels: [
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini (Cepat & Hemat)" },
      { id: "gpt-4.1", label: "GPT-4.1 (Kualitas Tinggi)" },
      { id: "gpt-4o", label: "GPT-4o (Multimodal)" },
    ],
    suggestedImageModels: [
      { id: "gpt-image-1", label: "GPT Image 1" },
      { id: "dall-e-3", label: "DALL-E 3" },
      { id: "pollinations-flux", label: "Pollinations Flux (Gratis Tanpa Kuota)" },
    ],
    suggestedVideoModels: [{ id: "sora-2", label: "Sora 2 (Jika aktif di akun)" }],
  },
  openrouter: {
    name: "OpenRouter",
    description: "Satu API key untuk banyak model AI (termasuk model gratis & multimodal).",
    keyUrl: "https://openrouter.ai/keys",
    envVarName: "OPENROUTER_API_KEY",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "openrouter/free",
    defaultImageModel: "pollinations-flux",
    defaultVideoModel: "",
    suggestedModels: [
      { id: "openrouter/free", label: "OpenRouter Auto Free (Gratis)" },
      { id: "google/gemma-4-31b-it:free", label: "Google Gemma 4 31B (Gratis)" },
      { id: "nvidia/nemotron-3.5-super-vl:free", label: "Nemotron 3.5 Vision (Gratis)" },
      { id: "meta/muse-ember-1.1:free", label: "Meta Muse Ember 1.1 (Gratis)" },
      { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet 4 (Berbayar)" },
      { id: "openai/gpt-4.1-mini", label: "OpenAI GPT-4.1 Mini (Berbayar)" },
    ],
    suggestedImageModels: [
      { id: "pollinations-flux", label: "Pollinations Flux (Gratis Tanpa Kuota)" },
      { id: "black-forest-labs/flux-1.1-pro", label: "FLUX 1.1 Pro (Berbayar)" },
    ],
    suggestedVideoModels: [],
  },
  custom: {
    name: "Custom (OpenAI-Compatible)",
    description: "Hubungkan endpoint lokal/proxy seperti LiteLLM, Ollama, vLLM, atau Groq.",
    keyUrl: "https://console.groq.com/keys",
    envVarName: "CUSTOM_AI_API_KEY",
    defaultBaseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    defaultImageModel: "dall-e-3",
    defaultVideoModel: "",
    suggestedModels: [{ id: "gpt-4o-mini", label: "Custom Model" }],
    suggestedImageModels: [{ id: "dall-e-3", label: "Custom Image Model" }],
    suggestedVideoModels: [],
  },
};
