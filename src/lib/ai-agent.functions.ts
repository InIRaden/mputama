import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import type { AiAttachment, AiChangeOperation, AiProviderId } from "./ai-agent.types";

export const getAiAgentBootstrap = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getBootstrapServer } = await import("./ai-agent.server");
    return getBootstrapServer(context.supabase, context.userId);
  });

export const saveAiProviderConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      provider: AiProviderId;
      apiKey?: string;
      clearKey?: boolean;
      baseUrl?: string;
      defaultModel?: string;
      imageModel?: string;
      videoModel?: string;
      isDefault?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const { saveProviderConfigServer } = await import("./ai-agent.server");
    return saveProviderConfigServer(context.supabase, context.userId, data);
  });

export const testAiProviderConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { provider: AiProviderId; apiKey?: string; baseUrl?: string }) => d)
  .handler(async ({ data, context }) => {
    const { testProviderConnectionServer } = await import("./ai-agent.server");
    return testProviderConnectionServer(context.supabase, context.userId, data);
  });

export const runAiAgentTurn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      provider?: AiProviderId;
      model?: string;
      message: string;
      history: Array<{ role: "user" | "assistant"; content: string }>;
      attachments?: AiAttachment[];
    }) => {
      const message = (d.message ?? "").trim();
      if (!message && (!d.attachments || d.attachments.length === 0)) {
        throw new Error("Tulis perintah atau unggah berkas terlebih dahulu.");
      }
      return {
        ...d,
        message:
          message ||
          "Analisis lampiran yang saya unggah dan sarankan penerapannya untuk landing page.",
      };
    },
  )
  .handler(async ({ data, context }) => {
    const { runAiTurnServer } = await import("./ai-agent.server");
    return runAiTurnServer(context.supabase, context.userId, data);
  });

export const generateAiImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      provider?: AiProviderId;
      model?: string;
      prompt: string;
      aspectRatio?: "16:9" | "4:3" | "1:1" | "9:16";
      targetField?: string;
    }) => {
      const prompt = (d.prompt ?? "").trim();
      if (!prompt) throw new Error("Prompt gambar tidak boleh kosong.");
      return { ...d, prompt };
    },
  )
  .handler(async ({ data, context }) => {
    const { generateImageServer } = await import("./ai-agent.server");
    return generateImageServer(context.supabase, context.userId, data);
  });

export const startAiVideoGeneration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      provider?: AiProviderId;
      model?: string;
      prompt: string;
      aspectRatio?: "16:9" | "9:16";
      targetField?: string;
    }) => {
      const prompt = (d.prompt ?? "").trim();
      if (!prompt) throw new Error("Prompt video tidak boleh kosong.");
      return { ...d, prompt };
    },
  )
  .handler(async ({ data, context }) => {
    const { startVideoGenerationServer } = await import("./ai-agent.server");
    return startVideoGenerationServer(context.supabase, context.userId, data);
  });

export const pollAiVideoGeneration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      operationName: string;
      prompt: string;
      model: string;
      aspectRatio?: string;
      targetField?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const { pollVideoGenerationServer } = await import("./ai-agent.server");
    return pollVideoGenerationServer(context.supabase, context.userId, data);
  });

export const applyAiChangePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(
    (d: {
      sessionId?: string;
      messageId?: string;
      summary: string;
      operations: AiChangeOperation[];
    }) => {
      if (!Array.isArray(d.operations) || d.operations.length === 0) {
        throw new Error("Tidak ada operasi perubahan yang dipilih.");
      }
      return d;
    },
  )
  .handler(async ({ data, context }) => {
    const { applyChangePlanServer } = await import("./ai-agent.server");
    return applyChangePlanServer(context.supabase, context.userId, data);
  });

export const rollbackAiChangeSnapshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { snapshotId?: string; rollbackData?: Record<string, Json> }) => d)
  .handler(async ({ data, context }) => {
    const { rollbackSnapshotServer } = await import("./ai-agent.server");
    return rollbackSnapshotServer(context.supabase, context.userId, data);
  });
