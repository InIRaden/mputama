import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  Eye,
  FileText,
  Film,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  MessageSquarePlus,
  Monitor,
  Paperclip,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Upload,
  User,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { slugify, uploadMedia } from "@/lib/admin-api";
import type { Json } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  applyAiChangePlan,
  generateAiImage,
  getAiAgentBootstrap,
  pollAiVideoGeneration,
  rollbackAiChangeSnapshot,
  runAiAgentTurn,
  startAiVideoGeneration,
} from "@/lib/ai-agent.functions";
import {
  createChatSession,
  deleteChatSession,
  listChatSessions,
  loadLocalSnapshots,
  loadSessionMessages,
  markLocalSnapshotRolledBack,
  saveChatMessage,
  saveLocalSnapshot,
  updateChatMessage,
  updateChatSessionMeta,
  uploadAiAttachment,
} from "@/lib/ai-chat-storage";
import {
  PROVIDER_CATALOG,
  type AiAttachment,
  type AiChangeOperation,
  type AiChatMessage,
  type AiChatSession,
  type AiGeneratedAsset,
  type AiMediaRequest,
  type AiParallelTask,
  type AiProviderId,
  type AiRollbackSnapshot,
} from "@/lib/ai-agent.types";
import { FormattedAiText } from "@/components/admin/ai/FormattedAiText";
import { ChangePlanCard } from "@/components/admin/ai/ChangePlanCard";
import { GeneratedAssetCard } from "@/components/admin/ai/GeneratedAssetCard";
import { AiProviderSettingsDialog } from "@/components/admin/ai/AiProviderSettingsDialog";

export const Route = createFileRoute("/_authenticated/admin/ai-agent")({
  component: AiAgentStudioPage,
});

type ComposerMode = "agent" | "image" | "video";

const STARTER_PROMPTS = [
  {
    category: "Perubahan Kecil",
    title: "Perbarui Copy Hero & Tombol CTA",
    prompt:
      "Perbarui judul hero, deskripsi, dan label tombol CTA beranda agar lebih tegas, korporat, dan persuasif untuk klien industri & komersial.",
  },
  {
    category: "Perubahan Besar",
    title: "Tambah Seksi FAQ & Keunggulan",
    prompt:
      "Tambahkan 2 seksi kustom baru di landing page: seksi Keunggulan Kami (4 poin utama) dan seksi FAQ (5 pertanyaan umum proyek instalasi listrik), lalu atur urutannya sebelum CTA bawah.",
  },
  {
    category: "Multitasking Lengkap",
    title: "Paket Redesign + Layanan + SEO",
    prompt:
      "Lakukan sekaligus: 1) Perbarui headline hero dan statistik beranda, 2) Tambahkan 1 layanan baru pemeliharaan gardu & panel industri, 3) Tambahkan 2 testimoni klien korporat realistis, 4) Perbarui SEO meta beranda, dan 5) Siapkan rekomendasi generate gambar hero baru.",
  },
  {
    category: "Visual & Tema",
    title: "Segarkan Tema & Tata Letak",
    prompt:
      "Segarkan tema visual landing page dengan aksen warna profesional, perbarui copy seksi Tentang dan CTA bawah agar lebih kuat, serta tampilkan 3 highlight keunggulan di seksi Tentang.",
  },
];

function formatBytes(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AiAgentStudioPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Bootstrap providers & snapshots
  const {
    data: bootstrap,
    isLoading: bootstrapLoading,
    refetch: refetchBootstrap,
  } = useQuery({
    queryKey: ["admin", "ai-agent-bootstrap"],
    queryFn: () => getAiAgentBootstrap(),
  });

  // Chat sessions state
  const [sessions, setSessions] = useState<AiChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [sessionSearch, setSessionSearch] = useState("");
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AiChatSession | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  // Provider & composer state
  const [provider, setProvider] = useState<AiProviderId>("gemini");
  const [model, setModel] = useState<string>("");
  const [mode, setMode] = useState<ComposerMode>("agent");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "4:3" | "1:1" | "9:16">("16:9");
  const [prompt, setPrompt] = useState("");
  const [attachments, setAttachments] = useState<AiAttachment[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Multitasking & modals state
  const [tasks, setTasks] = useState<AiParallelTask[]>([]);
  const [runningMediaIds, setRunningMediaIds] = useState<Set<string>>(new Set());
  const [applyingMessageId, setApplyingMessageId] = useState<string | null>(null);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [previewKey, setPreviewKey] = useState(0);
  const [rollbackDrawerOpen, setRollbackDrawerOpen] = useState(false);
  const [localSnapshots, setLocalSnapshots] = useState<AiRollbackSnapshot[]>([]);

  // Initialize provider/model from bootstrap
  useEffect(() => {
    if (!bootstrap) return;
    const def = bootstrap.defaultProvider;
    setProvider((prev) => {
      const hasCurrent = bootstrap.providers.find((p) => p.id === prev)?.hasKey;
      return hasCurrent ? prev : def;
    });
    setLocalSnapshots(loadLocalSnapshots());
  }, [bootstrap]);

  const currentProviderOption = useMemo(
    () => bootstrap?.providers.find((p) => p.id === provider),
    [bootstrap, provider],
  );

  useEffect(() => {
    if (!currentProviderOption) return;
    setModel(currentProviderOption.defaultModel || PROVIDER_CATALOG[provider].defaultModel);
  }, [provider, currentProviderOption?.defaultModel]);

  // Load sessions on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await listChatSessions();
        if (!mounted) return;
        setSessions(res.sessions);
        if (res.sessions.length > 0) {
          setActiveSessionId(res.sessions[0].id);
        }
      } finally {
        if (mounted) setLoadingSessions(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Load messages when active session changes
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    let mounted = true;
    setLoadingMessages(true);
    loadSessionMessages(activeSessionId)
      .then((loaded) => {
        if (mounted) setMessages(loaded);
      })
      .finally(() => {
        if (mounted) setLoadingMessages(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Task helpers for Multitasking
  const addTask = (task: Omit<AiParallelTask, "startedAt">): string => {
    const entry: AiParallelTask = { ...task, startedAt: new Date().toISOString() };
    setTasks((prev) => [entry, ...prev].slice(0, 20));
    return entry.id;
  };

  const updateTask = (id: string, patch: Partial<AiParallelTask>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const runningTasksCount = tasks.filter((t) => t.status === "running").length;

  // Merge DB snapshots and local snapshots for Rollback Drawer
  const allSnapshots = useMemo(() => {
    const map = new Map<string, AiRollbackSnapshot>();
    for (const s of bootstrap?.snapshots ?? []) map.set(s.id, s);
    for (const s of localSnapshots) {
      if (!map.has(s.id)) map.set(s.id, s);
    }
    return [...map.values()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [bootstrap?.snapshots, localSnapshots]);

  const filteredSessions = useMemo(() => {
    if (!sessionSearch.trim()) return sessions;
    const q = sessionSearch.toLowerCase();
    return sessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, sessionSearch]);

  const ensureActiveSession = async (firstTitle: string): Promise<string> => {
    if (activeSessionId) return activeSessionId;
    const title = firstTitle.trim().slice(0, 56) || "Percakapan Baru";
    const { session } = await createChatSession({
      title,
      provider,
      model: model || PROVIDER_CATALOG[provider].defaultModel,
    });
    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(session.id);
    return session.id;
  };

  const handleNewChat = async () => {
    const { session } = await createChatSession({
      title: "Percakapan Baru",
      provider,
      model: model || PROVIDER_CATALOG[provider].defaultModel,
    });
    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(session.id);
    setMessages([]);
    setMobileHistoryOpen(false);
  };

  const handleRenameSubmit = async (sessionId: string) => {
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    await updateChatSessionMeta(sessionId, { title: trimmed });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, title: trimmed } : s)));
    setRenamingId(null);
    toast.success("Judul riwayat diperbarui");
  };

  const handleDeleteSession = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    await deleteChatSession(id);
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
    setDeleteTarget(null);
    toast.success("Riwayat chat dihapus");
  };

  const handleFilesSelected = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setUploadingFiles(true);
    try {
      const uploaded = await Promise.all(list.map((f) => uploadAiAttachment(f)));
      setAttachments((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} berkas siap dianalisis AI`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah berkas");
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const appendMessage = async (msg: AiChatMessage): Promise<AiChatMessage> => {
    const saved = await saveChatMessage(msg);
    setMessages((prev) => {
      if (activeSessionId && msg.sessionId !== activeSessionId) return prev;
      return [...prev, saved];
    });
    return saved;
  };

  // Async background polling for Veo video generation (true multitasking)
  const pollVideoAssetInBackground = (
    sessionId: string,
    messageId: string,
    initialAsset: AiGeneratedAsset,
    taskId: string,
  ) => {
    let attempts = 0;
    const maxAttempts = 45; // up to ~6 minutes

    const tick = async () => {
      attempts += 1;
      try {
        const result = await pollAiVideoGeneration({
          data: {
            operationName: initialAsset.operationName!,
            prompt: initialAsset.prompt,
            model: initialAsset.model,
            aspectRatio: initialAsset.aspectRatio,
            targetField: initialAsset.targetField,
          },
        });

        if (result.status === "generating" && attempts < maxAttempts) {
          updateTask(taskId, {
            detail: `Merender video di server AI (cek #${attempts})…`,
          });
          setTimeout(() => void tick(), 8000);
          return;
        }

        const finalAsset: AiGeneratedAsset =
          result.status === "generating"
            ? {
                ...initialAsset,
                status: "failed",
                error: "Waktu tunggu render video habis. Coba ulangi beberapa saat lagi.",
              }
            : { ...result, id: initialAsset.id };

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  generatedAssets: (m.generatedAssets ?? []).map((a) =>
                    a.id === initialAsset.id ? finalAsset : a,
                  ),
                }
              : m,
          ),
        );

        const targetMsg = (await loadSessionMessages(sessionId)).find((m) => m.id === messageId);
        if (targetMsg) {
          const updatedAssets = (targetMsg.generatedAssets ?? []).map((a) =>
            a.id === initialAsset.id ? finalAsset : a,
          );
          await updateChatMessage(sessionId, messageId, { generatedAssets: updatedAssets });
        }

        if (finalAsset.status === "ready") {
          updateTask(taskId, {
            status: "done",
            detail: "Video selesai & disimpan ke Media Library",
          });
          toast.success("Video AI selesai dibuat dan disimpan ke Media Library!");
          queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
        } else {
          updateTask(taskId, { status: "error", detail: finalAsset.error || "Render video gagal" });
          toast.error(finalAsset.error || "Gagal membuat video AI");
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal memeriksa status video";
        updateTask(taskId, { status: "error", detail: msg });
        toast.error(msg);
      }
    };

    setTimeout(() => void tick(), 6000);
  };

  // Resolve client_fallback images directly from browser IP (bypasses Vercel shared IP rate limits)
  // and upload straight to Supabase Storage media bucket, wiring URLs into matching change plan ops.
  const resolveClientFallbackImages = async (
    sessionId: string,
    messageId: string,
    pendingAssets: AiGeneratedAsset[],
    initialChangePlan: AiChatMessage["changePlan"],
    taskId?: string,
  ) => {
    const fallbackList = pendingAssets.filter(
      (a) => a.status === "client_fallback" && Boolean(a.fallbackUrl),
    );
    if (fallbackList.length === 0) return;

    const workingPlan = initialChangePlan
      ? {
          ...initialChangePlan,
          operations: initialChangePlan.operations.map((op) => ({
            ...op,
            payload: { ...op.payload },
            diffs: [...op.diffs],
          })),
        }
      : null;

    const patchMessageAsset = async (assetId: string, nextAsset: AiGeneratedAsset) => {
      let nextAssetsSnapshot: AiGeneratedAsset[] = [];
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== messageId) return m;
          const updatedAssets = (m.generatedAssets ?? []).map((a) =>
            a.id === assetId ? nextAsset : a,
          );
          nextAssetsSnapshot = updatedAssets;
          return {
            ...m,
            generatedAssets: updatedAssets,
            changePlan: workingPlan ?? m.changePlan,
          };
        }),
      );
      if (nextAssetsSnapshot.length > 0) {
        await updateChatMessage(sessionId, messageId, {
          generatedAssets: nextAssetsSnapshot,
          ...(workingPlan ? { changePlan: workingPlan } : {}),
        });
      }
    };

    const fetchWithRetry = async (asset: AiGeneratedAsset, maxRetries = 2): Promise<Blob> => {
      for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
        const res = await fetch(asset.fallbackUrl!, { mode: "cors" });
        const ct = res.headers.get("content-type") || "";
        if (res.ok && ct.startsWith("image/")) {
          const blob = await res.blob();
          if (blob.size > 2000) return blob;
        }
        if (res.status === 402 || res.status === 429) {
          const errBody = await res.text().catch(() => "");
          const retryMatch = errBody.match(/retry after\s+(\d+)\s*s/i);
          const waitSec = retryMatch ? Math.min(50, Number(retryMatch[1]) + 2) : 20;
          if (attempt < maxRetries) {
            const waitMsg = `Antrean server gambar gratis sedang cooldown ${waitSec} detik, otomatis mencoba ulang…`;
            if (taskId) updateTask(taskId, { detail: waitMsg });
            await patchMessageAsset(asset.id, { ...asset, error: waitMsg });
            await new Promise((r) => setTimeout(r, waitSec * 1000));
            continue;
          }
          throw new Error(
            `Batas antrean gambar gratis tercapai (coba lagi dalam ${waitSec} detik) — atau aktifkan billing Gemini / isi saldo OpenRouter / OpenAI untuk generate instan tanpa jeda.`,
          );
        }
        throw new Error(`Server gambar mengembalikan status ${res.status}.`);
      }
      throw new Error("Gagal mengambil hasil gambar.");
    };

    let succeeded = 0;
    for (const asset of fallbackList) {
      try {
        if (taskId) {
          updateTask(taskId, { detail: `Membuat gambar AI: ${asset.prompt.slice(0, 50)}…` });
        }
        const blob = await fetchWithRetry(asset);
        const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
        const fileName = `ai-${slugify(asset.prompt).slice(0, 36) || "visual"}-${Date.now()}.${ext}`;
        const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });
        const uploaded = await uploadMedia(file, "gallery");

        const readyAsset: AiGeneratedAsset = {
          ...asset,
          publicUrl: uploaded.public_url,
          mediaId: uploaded.id,
          status: "ready",
          error: undefined,
        };

        // Wire uploaded image URL into matching change plan operation if present
        if (workingPlan) {
          const targetSlug = asset.targetField ? slugify(asset.targetField) : "";
          const matchOp =
            workingPlan.operations.find((op) => {
              if (!op.kind.startsWith("upsert_")) return false;
              const opSlug = slugify(
                String(op.payload.slug || op.payload.title || op.payload.name || ""),
              );
              return (
                targetSlug &&
                (opSlug === targetSlug ||
                  opSlug.includes(targetSlug) ||
                  targetSlug.includes(opSlug))
              );
            }) ??
            workingPlan.operations.find(
              (op) =>
                (op.kind === "upsert_project" ||
                  op.kind === "upsert_service" ||
                  op.kind === "upsert_article" ||
                  op.kind === "upsert_banner") &&
                !op.payload.image_url,
            );

          if (matchOp) {
            matchOp.payload.image_url = uploaded.public_url;
            matchOp.diffs.push({
              label: "image_url",
              before: "(otomatis dari AI)",
              after: uploaded.public_url,
            });
          } else if (asset.targetField) {
            const settingOp = workingPlan.operations.find(
              (op) => op.kind === "update_site_settings",
            );
            if (
              settingOp &&
              settingOp.payload.settings &&
              typeof settingOp.payload.settings === "object"
            ) {
              (settingOp.payload.settings as Record<string, Json>)[asset.targetField] =
                uploaded.public_url;
              settingOp.diffs.push({
                label: asset.targetField,
                before: "(otomatis dari AI)",
                after: uploaded.public_url,
              });
            }
          }
        }

        await patchMessageAsset(asset.id, readyAsset);
        succeeded += 1;
        queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Gagal membuat gambar AI";
        await patchMessageAsset(asset.id, {
          ...asset,
          status: "failed",
          error: errMsg,
        });
      }
    }

    if (taskId) {
      if (succeeded > 0) {
        updateTask(taskId, {
          status: "done",
          detail: `${succeeded} gambar AI berhasil dibuat & disimpan ke Media Library`,
        });
        toast.success(`${succeeded} gambar AI siap dan tersimpan di Media Library!`);
      } else {
        updateTask(taskId, {
          status: "error",
          detail: "Antrean gambar gratis sedang sibuk, klik Coba Lagi pada kartu gambar",
        });
      }
    }
  };

  // Run image or video generation (can be triggered directly from composer OR from AI plan mediaRequests!)
  const runMediaGeneration = async (
    kind: "image" | "video",
    mediaPrompt: string,
    ratio: "16:9" | "4:3" | "1:1" | "9:16",
    targetSessionId: string,
    targetField?: string,
    requestId?: string,
  ) => {
    const taskId = addTask({
      id: `task-${crypto.randomUUID()}`,
      type: kind,
      title: kind === "video" ? "Generate Video AI" : "Generate Gambar AI",
      status: "running",
      detail: mediaPrompt.slice(0, 70),
    });

    if (requestId) {
      setRunningMediaIds((prev) => new Set(prev).add(requestId));
    }

    try {
      if (kind === "image") {
        const asset = await generateAiImage({
          data: {
            provider,
            model: currentProviderOption?.imageModel || undefined,
            prompt: mediaPrompt,
            aspectRatio: ratio,
            targetField,
          },
        });

        const savedMsg = await appendMessage({
          id: `local-msg-${crypto.randomUUID()}`,
          sessionId: targetSessionId,
          role: "assistant",
          content:
            asset.status === "client_fallback"
              ? `Sedang merender gambar AI menggunakan ${asset.model} dan menyimpannya ke Media Library…`
              : `Gambar berhasil dibuat menggunakan ${asset.model} dan disimpan otomatis ke Media Library. Anda dapat langsung memasangnya ke Hero atau halaman Tentang Kami dengan satu klik di bawah.`,
          provider: asset.provider,
          model: asset.model,
          generatedAssets: [asset],
          createdAt: new Date().toISOString(),
        });

        if (asset.status === "client_fallback") {
          void resolveClientFallbackImages(targetSessionId, savedMsg.id, [asset], null, taskId);
        } else {
          updateTask(taskId, {
            status: "done",
            detail: "Gambar siap & tersimpan di Media Library",
          });
          toast.success("Gambar AI berhasil dibuat!");
          queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
        }
      } else {
        const startedAsset = await startAiVideoGeneration({
          data: {
            provider,
            model: currentProviderOption?.videoModel || undefined,
            prompt: mediaPrompt,
            aspectRatio: ratio === "9:16" ? "9:16" : "16:9",
            targetField,
          },
        });

        const savedMsg = await appendMessage({
          id: `local-msg-${crypto.randomUUID()}`,
          sessionId: targetSessionId,
          role: "assistant",
          content: `Permintaan video AI telah dimulai dengan model ${startedAsset.model}. Proses render berjalan di latar belakang sehingga Anda tetap bisa melanjutkan percakapan atau tugas lainnya.`,
          provider: startedAsset.provider,
          model: startedAsset.model,
          generatedAssets: [startedAsset],
          createdAt: new Date().toISOString(),
        });

        if (startedAsset.operationName) {
          pollVideoAssetInBackground(targetSessionId, savedMsg.id, startedAsset, taskId);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Gagal membuat ${kind}`;
      updateTask(taskId, { status: "error", detail: msg });
      toast.error(msg);
      await appendMessage({
        id: `local-msg-${crypto.randomUUID()}`,
        sessionId: targetSessionId,
        role: "assistant",
        content: `Proses generate ${kind === "video" ? "video" : "gambar"} belum berhasil: ${msg}`,
        provider,
        model,
        createdAt: new Date().toISOString(),
      });
    } finally {
      if (requestId) {
        setRunningMediaIds((prev) => {
          const next = new Set(prev);
          next.delete(requestId);
          return next;
        });
      }
    }
  };

  // Main submit handler (supports concurrent multitasking — composer stays unlocked!)
  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? prompt).trim();
    if (!text && attachments.length === 0) return;

    const currentAttachments = [...attachments];
    const currentMode = mode;
    setPrompt("");
    setAttachments([]);

    const sessionId = await ensureActiveSession(
      text || currentAttachments[0]?.fileName || "Percakapan Baru",
    );
    const activeSession = sessions.find((s) => s.id === sessionId);
    if (activeSession && activeSession.title === "Percakapan Baru" && text) {
      const newTitle = text.slice(0, 56);
      void updateChatSessionMeta(sessionId, { title: newTitle, provider, model });
      setSessions((prev) => prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle } : s)));
    }

    const userMsg: AiChatMessage = {
      id: `local-msg-${crypto.randomUUID()}`,
      sessionId,
      role: "user",
      content:
        text ||
        `Mengunggah ${currentAttachments.length} berkas untuk dianalisis dan diterapkan ke landing page.`,
      attachments: currentAttachments,
      createdAt: new Date().toISOString(),
    };
    await appendMessage(userMsg);

    if (currentMode === "image" || currentMode === "video") {
      void runMediaGeneration(currentMode, text, aspectRatio, sessionId);
      return;
    }

    const taskId = addTask({
      id: `task-${crypto.randomUUID()}`,
      type: "chat",
      title: `Analisis & Rencana AI (${PROVIDER_CATALOG[provider].name})`,
      status: "running",
      detail: text.slice(0, 70),
    });

    const historyPayload = messages
      .filter((m) => m.sessionId === sessionId)
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const result = await runAiAgentTurn({
        data: {
          provider,
          model: model || undefined,
          message: text,
          history: historyPayload,
          attachments: currentAttachments,
        },
      });

      const savedAssistantMsg = await appendMessage({
        id: `local-msg-${crypto.randomUUID()}`,
        sessionId,
        role: "assistant",
        content: result.reply,
        provider: result.provider,
        model: result.model,
        changePlan: result.changePlan,
        generatedAssets: result.generatedAssets ?? [],
        createdAt: new Date().toISOString(),
      });

      const pendingClientImages = (result.generatedAssets ?? []).filter(
        (a) => a.status === "client_fallback" && Boolean(a.fallbackUrl),
      );
      if (pendingClientImages.length > 0) {
        const imgTaskId = addTask({
          id: `task-${crypto.randomUUID()}`,
          type: "image",
          title: `Generate ${pendingClientImages.length} Gambar AI`,
          status: "running",
          detail: "Merender gambar dan mengunggah ke Media Library…",
        });
        void resolveClientFallbackImages(
          sessionId,
          savedAssistantMsg.id,
          pendingClientImages,
          result.changePlan,
          imgTaskId,
        );
      }

      updateTask(taskId, {
        status: "done",
        detail: result.changePlan
          ? `${result.changePlan.operations.length} perubahan siap ditinjau`
          : "Respons selesai",
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Terjadi kesalahan saat menghubungi AI";
      updateTask(taskId, { status: "error", detail: errMsg });
      toast.error(errMsg);
      await appendMessage({
        id: `local-msg-${crypto.randomUUID()}`,
        sessionId,
        role: "assistant",
        content: `Permintaan tidak dapat diproses: ${errMsg}`,
        provider,
        model,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const handleApplyPlan = async (
    message: AiChatMessage,
    selectedOps: AiChangeOperation[],
    openPreviewAfter = false,
  ) => {
    if (!message.changePlan || selectedOps.length === 0) return;
    setApplyingMessageId(message.id);
    const taskId = addTask({
      id: `task-${crypto.randomUUID()}`,
      type: "apply",
      title: `Menerapkan ${selectedOps.length} perubahan`,
      status: "running",
      detail: message.changePlan.summary,
    });

    try {
      const res = await applyAiChangePlan({
        data: {
          sessionId: message.sessionId.startsWith("local-") ? undefined : message.sessionId,
          messageId: message.id.startsWith("local-") ? undefined : message.id,
          summary: message.changePlan.summary,
          operations: selectedOps,
        },
      });

      const updatedPlan = {
        ...message.changePlan,
        status: "applied" as const,
        appliedAt: new Date().toISOString(),
        snapshotId: res.snapshotId,
        appliedCount: res.appliedCount,
      };

      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, changePlan: updatedPlan } : m)),
      );
      await updateChatMessage(message.sessionId, message.id, { changePlan: updatedPlan });

      const snap: AiRollbackSnapshot = {
        id: res.snapshotId,
        sessionId: message.sessionId,
        messageId: message.id,
        summary: message.changePlan.summary,
        status: "applied",
        operationCount: res.appliedCount,
        createdAt: new Date().toISOString(),
        rollbackData: res.rollbackData,
      };
      saveLocalSnapshot(snap);
      setLocalSnapshots(loadLocalSnapshots());

      queryClient.invalidateQueries();
      void refetchBootstrap();
      setPreviewKey((k) => k + 1);

      updateTask(taskId, {
        status: "done",
        detail: `${res.appliedCount} perubahan diterapkan ke website`,
      });
      toast.success(`${res.appliedCount} perubahan berhasil diterapkan ke landing page!`);
      if (openPreviewAfter) setPreviewOpen(true);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Gagal menerapkan perubahan";
      updateTask(taskId, { status: "error", detail: errMsg });
      toast.error(errMsg);
    } finally {
      setApplyingMessageId(null);
    }
  };

  const handleRollback = async (snapshotId: string, linkedMessage?: AiChatMessage) => {
    setRollingBackId(snapshotId);
    const taskId = addTask({
      id: `task-${crypto.randomUUID()}`,
      type: "rollback",
      title: "Undo / Rollback Perubahan",
      status: "running",
      detail: `Mengembalikan snapshot ${snapshotId.slice(0, 12)}…`,
    });

    try {
      const localMatch = allSnapshots.find((s) => s.id === snapshotId);
      await rollbackAiChangeSnapshot({
        data: {
          snapshotId,
          rollbackData: localMatch?.rollbackData,
        },
      });

      markLocalSnapshotRolledBack(snapshotId);
      setLocalSnapshots(loadLocalSnapshots());

      if (linkedMessage?.changePlan) {
        const nextPlan = { ...linkedMessage.changePlan, status: "rolled_back" as const };
        setMessages((prev) =>
          prev.map((m) => (m.id === linkedMessage.id ? { ...m, changePlan: nextPlan } : m)),
        );
        await updateChatMessage(linkedMessage.sessionId, linkedMessage.id, {
          changePlan: nextPlan,
        });
      }

      queryClient.invalidateQueries();
      void refetchBootstrap();
      setPreviewKey((k) => k + 1);
      updateTask(taskId, { status: "done", detail: "Perubahan berhasil dikembalikan" });
      toast.success("Perubahan berhasil di-rollback ke kondisi sebelumnya!");
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Gagal melakukan rollback";
      updateTask(taskId, { status: "error", detail: errMsg });
      toast.error(errMsg);
    } finally {
      setRollingBackId(null);
    }
  };

  const handleQuickApplyAsset = async (
    asset: AiGeneratedAsset,
    targetKey: "hero_image_url" | "hero_video_url" | "about_image_url",
  ) => {
    const labelMap = {
      hero_image_url: "Gambar Hero Beranda",
      hero_video_url: "Video Background Hero Beranda",
      about_image_url: "Gambar Halaman Tentang Kami",
    };

    const op: AiChangeOperation = {
      id: `op-asset-${Date.now()}`,
      kind: "update_site_settings",
      scope: "media",
      title: `Pasang aset ke ${labelMap[targetKey]}`,
      description: `Memasang URL hasil generate AI ke ${targetKey}`,
      diffs: [{ label: targetKey, before: "(sebelumnya)", after: asset.publicUrl }],
      payload: {
        settings: {
          [targetKey]: asset.publicUrl,
        },
      },
    };

    try {
      const res = await applyAiChangePlan({
        data: {
          summary: `Pasang ${asset.kind} AI ke ${labelMap[targetKey]}`,
          operations: [op],
        },
      });
      saveLocalSnapshot({
        id: res.snapshotId,
        summary: `Pasang ${asset.kind} AI ke ${labelMap[targetKey]}`,
        status: "applied",
        operationCount: 1,
        createdAt: new Date().toISOString(),
        rollbackData: res.rollbackData,
      });
      setLocalSnapshots(loadLocalSnapshots());
      setPreviewKey((k) => k + 1);
      toast.success(`Berhasil dipasang ke ${labelMap[targetKey]}!`, {
        action: {
          label: "Undo",
          onClick: () => void handleRollback(res.snapshotId),
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memasang aset");
    }
  };

  const handleRunMediaRequest = (req: AiMediaRequest, sessionId: string) => {
    void runMediaGeneration(
      req.kind,
      req.prompt,
      req.aspectRatio ?? "16:9",
      sessionId,
      req.targetSettingKey,
      req.id,
    );
  };

  const renderHistorySidebar = () => (
    <div className="flex h-full flex-col bg-background">
      <div className="border-b p-3">
        <Button
          type="button"
          onClick={() => void handleNewChat()}
          className="w-full justify-start bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <MessageSquarePlus className="mr-2 size-4 text-accent" />
          Percakapan Baru
        </Button>
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={sessionSearch}
            onChange={(e) => setSessionSearch(e.target.value)}
            placeholder="Cari riwayat chat…"
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loadingSessions ? (
          <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
            <Loader2 className="mr-2 size-4 animate-spin" /> Memuat riwayat…
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-muted-foreground">
            Belum ada riwayat percakapan. Mulai chat baru untuk mengubah landing page dengan AI.
          </div>
        ) : (
          <div className="space-y-1">
            {filteredSessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isRenaming = renamingId === session.id;
              return (
                <div
                  key={session.id}
                  className={`group relative rounded-lg border p-2.5 transition-colors ${
                    isActive
                      ? "border-accent/60 bg-accent/10"
                      : "border-transparent hover:border-border/70 hover:bg-muted/40"
                  }`}
                >
                  {isRenaming ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleRenameSubmit(session.id);
                      }}
                      className="flex items-center gap-1"
                    >
                      <Input
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        className="h-7 text-xs"
                        autoFocus
                      />
                      <Button type="submit" size="icon" variant="ghost" className="size-7 shrink-0">
                        <Check className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 shrink-0"
                        onClick={() => setRenamingId(null)}
                      >
                        <X className="size-3.5" />
                      </Button>
                    </form>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setActiveSessionId(session.id);
                        setMobileHistoryOpen(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setActiveSessionId(session.id);
                          setMobileHistoryOpen(false);
                        }
                      }}
                      className="cursor-pointer pr-12"
                    >
                      <div className="truncate text-xs font-semibold text-foreground">
                        {session.title}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <span className="uppercase">{session.provider}</span>
                        <span>·</span>
                        <span>
                          {new Date(session.updatedAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>
                  )}

                  {!isRenaming && (
                    <div className="absolute right-1.5 top-2 flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-6"
                        title="Ubah judul"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingId(session.id);
                          setRenameDraft(session.title);
                        }}
                      >
                        <Pencil className="size-3" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-6 text-destructive hover:text-destructive"
                        title="Hapus chat"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(session);
                        }}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t bg-muted/20 p-3 text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>Konten Situs Aktif</span>
          <Badge variant="secondary" className="text-[10px]">
            {bootstrap?.siteSummary.servicesCount ?? 0} Layanan ·{" "}
            {bootstrap?.siteSummary.projectsCount ?? 0} Proyek
          </Badge>
        </div>
      </div>
    </div>
  );

  const availableModels = useMemo(() => {
    const suggested =
      currentProviderOption?.suggestedModels ?? PROVIDER_CATALOG[provider].suggestedModels;
    const exists = suggested.some((m) => m.id === model);
    return exists || !model ? suggested : [{ id: model, label: model }, ...suggested];
  }, [currentProviderOption, provider, model]);

  const anyProviderConfigured = Boolean(bootstrap?.providers.some((p) => p.hasKey));

  return (
    <div className="flex h-[calc(100vh-5.25rem)] overflow-hidden rounded-xl border border-border/80 bg-background shadow-xs">
      {/* Desktop Chat History Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-border/80 lg:block">
        {renderHistorySidebar()}
      </aside>

      {/* Main Workspace */}
      <div
        className={`relative flex min-w-0 flex-1 flex-col ${
          isDragging ? "ring-2 ring-inset ring-accent" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            void handleFilesSelected(e.dataTransfer.files);
          }
        }}
      >
        {isDragging && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-background/85 backdrop-blur-xs">
            <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-accent bg-surface px-10 py-8 text-center shadow-lg">
              <Upload className="size-10 text-accent" />
              <p className="mt-3 text-base font-bold">Lepaskan berkas di sini</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Mendukung gambar, video, PDF, dokumen, teks, CSV, JSON, dan lainnya
              </p>
            </div>
          </div>
        )}

        {/* Top Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-surface px-3 py-2.5 md:px-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile History Button */}
            <Sheet open={mobileHistoryOpen} onOpenChange={setMobileHistoryOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 lg:hidden"
                  aria-label="Riwayat chat"
                >
                  <History className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <SheetTitle className="sr-only">Riwayat Chat AI Agent</SheetTitle>
                {renderHistorySidebar()}
              </SheetContent>
            </Sheet>

            {/* Provider Switcher */}
            <Select value={provider} onValueChange={(v) => setProvider(v as AiProviderId)}>
              <SelectTrigger className="h-8 w-[145px] bg-background text-xs font-medium">
                <Cpu className="mr-1.5 size-3.5 text-accent" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(bootstrap?.providers ?? []).map((p) => (
                  <SelectItem key={p.id} value={p.id} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span>{p.name}</span>
                      {p.hasKey ? (
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Model Switcher */}
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger className="hidden h-8 w-[210px] bg-background text-xs sm:flex">
                <SelectValue placeholder="Pilih model…" />
              </SelectTrigger>
              <SelectContent>
                {availableModels.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="text-xs">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Multitasking Task Monitor */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                  {runningTasksCount > 0 ? (
                    <Loader2 className="size-3.5 animate-spin text-accent" />
                  ) : (
                    <Layers className="size-3.5 text-muted-foreground" />
                  )}
                  <span className="hidden sm:inline">
                    {runningTasksCount > 0 ? `${runningTasksCount} Tugas Aktif` : "Multitasking"}
                  </span>
                  {tasks.length > 0 && (
                    <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                      {tasks.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-xs font-bold">Antrean Tugas Paralel AI</span>
                  {tasks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTasks((prev) => prev.filter((t) => t.status === "running"))}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Bersihkan selesai
                    </button>
                  )}
                </div>
                {tasks.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Belum ada tugas berjalan. Anda dapat mengirim beberapa permintaan atau generate
                    gambar dan video bersamaan.
                  </p>
                ) : (
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {tasks.map((task) => (
                      <div key={task.id} className="rounded-lg border p-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{task.title}</span>
                          {task.status === "running" ? (
                            <Loader2 className="size-3.5 animate-spin text-accent" />
                          ) : task.status === "done" ? (
                            <CheckCircle2 className="size-3.5 text-emerald-600" />
                          ) : (
                            <X className="size-3.5 text-destructive" />
                          )}
                        </div>
                        {task.detail && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                            {task.detail}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </PopoverContent>
            </Popover>

            {/* Live Preview Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                setPreviewKey((k) => k + 1);
                setPreviewOpen(true);
              }}
            >
              <Eye className="size-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Live Preview</span>
            </Button>

            {/* Rollback History Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => setRollbackDrawerOpen(true)}
            >
              <RotateCcw className="size-3.5 sm:mr-1.5" />
              <span className="hidden md:inline">Rollback</span>
            </Button>

            {/* AI Settings Button */}
            <Button
              type="button"
              variant={anyProviderConfigured ? "outline" : "default"}
              size="sm"
              className={`h-8 text-xs ${
                !anyProviderConfigured
                  ? "bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                  : ""
              }`}
              onClick={() => setSettingsOpen(true)}
            >
              <Settings2 className="size-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Pengaturan AI</span>
            </Button>
          </div>
        </div>

        {/* Missing API key notice */}
        {!bootstrapLoading && !currentProviderOption?.hasKey && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-xs text-amber-950">
            <span>
              API key untuk <strong>{PROVIDER_CATALOG[provider].name}</strong> belum aktif. Atur di{" "}
              <strong>Pengaturan AI</strong> atau pilih provider lain yang sudah terhubung.
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 border-amber-300 bg-white text-xs"
              onClick={() => setSettingsOpen(true)}
            >
              Konfigurasi Sekarang
            </Button>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-4 py-5 md:px-6">
          {loadingMessages ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 size-4 animate-spin" /> Memuat percakapan…
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex max-w-3xl flex-col items-center py-6 text-center md:py-10">
              <div className="grid size-14 place-items-center rounded-2xl bg-brand-gradient text-primary-foreground shadow-md">
                <Sparkles className="size-7 text-accent" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight md:text-2xl">
                MPU AI Agent Studio
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Ubah seluruh bagian landing page dari perbaikan kalimat kecil hingga membuat seksi
                baru, mengganti tema, mengelola layanan &amp; proyek, menganalisis file/gambar yang
                diunggah, serta generate gambar dan video AI.
              </p>

              <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => {
                      setMode("agent");
                      setPrompt(item.prompt);
                    }}
                    className="group rounded-xl border border-border/80 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-sm"
                  >
                    <Badge variant="secondary" className="text-[10px] font-semibold">
                      {item.category}
                    </Badge>
                    <div className="mt-2 text-sm font-bold text-foreground group-hover:text-primary">
                      {item.title}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {item.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-5">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && (
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                        <Bot className="size-4 text-accent" />
                      </div>
                    )}

                    <div
                      className={`min-w-0 max-w-[90%] sm:max-w-[85%] ${
                        isUser
                          ? "rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground shadow-xs"
                          : "flex-1 rounded-2xl rounded-tl-sm border border-border/80 bg-card px-4 py-3.5 shadow-2xs"
                      }`}
                    >
                      {!isUser && (msg.provider || msg.model) && (
                        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <span>{msg.provider ? PROVIDER_CATALOG[msg.provider].name : "AI"}</span>
                          {msg.model && (
                            <>
                              <span>·</span>
                              <span className="truncate font-mono normal-case">{msg.model}</span>
                            </>
                          )}
                        </div>
                      )}

                      {isUser ? (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                      ) : (
                        <FormattedAiText text={msg.content} />
                      )}

                      {/* Attachments preview */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {msg.attachments.map((att) => (
                            <div
                              key={att.id}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                                isUser
                                  ? "border-white/20 bg-white/10 text-white"
                                  : "border-border bg-muted/40 text-foreground"
                              }`}
                            >
                              {att.mimeType.startsWith("image/") &&
                              att.publicUrl.startsWith("http") ? (
                                <img
                                  src={att.publicUrl}
                                  alt={att.fileName}
                                  className="size-7 rounded object-cover"
                                />
                              ) : (
                                <FileText className="size-4 shrink-0 text-accent" />
                              )}
                              <div className="max-w-[160px] truncate font-medium">
                                {att.fileName}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Generated Images / Videos */}
                      {msg.generatedAssets &&
                        msg.generatedAssets.map((asset) => (
                          <GeneratedAssetCard
                            key={asset.id}
                            asset={asset}
                            onApplyAssetToSite={handleQuickApplyAsset}
                            onRetryAsset={(failedAsset) => {
                              if (failedAsset.fallbackUrl) {
                                const retryTaskId = addTask({
                                  id: `task-${crypto.randomUUID()}`,
                                  type: "image",
                                  title: "Ulangi Generate Gambar AI",
                                  status: "running",
                                  detail: failedAsset.prompt.slice(0, 60),
                                });
                                const resetAsset: AiGeneratedAsset = {
                                  ...failedAsset,
                                  status: "client_fallback",
                                  error: undefined,
                                };
                                setMessages((prev) =>
                                  prev.map((m) =>
                                    m.id === msg.id
                                      ? {
                                          ...m,
                                          generatedAssets: (m.generatedAssets ?? []).map((a) =>
                                            a.id === failedAsset.id ? resetAsset : a,
                                          ),
                                        }
                                      : m,
                                  ),
                                );
                                void resolveClientFallbackImages(
                                  msg.sessionId,
                                  msg.id,
                                  [resetAsset],
                                  msg.changePlan ?? null,
                                  retryTaskId,
                                );
                              } else {
                                void runMediaGeneration(
                                  failedAsset.kind,
                                  failedAsset.prompt,
                                  (failedAsset.aspectRatio as "16:9" | "4:3" | "1:1" | "9:16") ||
                                    "16:9",
                                  msg.sessionId,
                                  failedAsset.targetField,
                                );
                              }
                            }}
                          />
                        ))}

                      {/* Structured Change Plan */}
                      {msg.changePlan && (
                        <ChangePlanCard
                          plan={msg.changePlan}
                          applying={applyingMessageId === msg.id}
                          rollingBack={
                            Boolean(msg.changePlan.snapshotId) &&
                            rollingBackId === msg.changePlan.snapshotId
                          }
                          onApply={(ops, openPreview) =>
                            void handleApplyPlan(msg, ops, openPreview)
                          }
                          onRollback={(snapId) => void handleRollback(snapId, msg)}
                          onRunMediaRequest={(req) => handleRunMediaRequest(req, msg.sessionId)}
                          runningMediaIds={runningMediaIds}
                        />
                      )}
                    </div>

                    {isUser && (
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground shadow-xs">
                        <User className="size-4" />
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-border/80 bg-surface p-3 md:px-6 md:py-3.5">
          <div className="mx-auto max-w-4xl">
            {/* Mode Switcher + Aspect Ratio */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border/80 bg-background p-1">
                <button
                  type="button"
                  onClick={() => setMode("agent")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    mode === "agent"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Wand2 className="size-3.5" /> Agent Chat &amp; Edit
                </button>
                <button
                  type="button"
                  onClick={() => setMode("image")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    mode === "image"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ImageIcon className="size-3.5" /> Generate Gambar
                </button>
                <button
                  type="button"
                  onClick={() => setMode("video")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    mode === "video"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Film className="size-3.5" /> Generate Video
                </button>
              </div>

              {(mode === "image" || mode === "video") && (
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground">Rasio:</span>
                  {(mode === "video"
                    ? (["16:9", "9:16"] as const)
                    : (["16:9", "4:3", "1:1", "9:16"] as const)
                  ).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAspectRatio(r)}
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                        aspectRatio === r
                          ? "border-accent bg-accent/15 text-foreground"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Uploaded Attachment Chips */}
            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs shadow-2xs"
                  >
                    {att.mimeType.startsWith("image/") && att.publicUrl.startsWith("http") ? (
                      <img
                        src={att.publicUrl}
                        alt={att.fileName}
                        className="size-7 rounded object-cover"
                      />
                    ) : (
                      <FileText className="size-4 text-accent" />
                    )}
                    <div className="max-w-[180px]">
                      <div className="truncate font-medium">{att.fileName}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {formatBytes(att.sizeBytes)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                      }
                      className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label={`Hapus ${att.fileName}`}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Input Box */}
            <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 shadow-2xs focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="*/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) void handleFilesSelected(e.target.files);
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={uploadingFiles}
                onClick={() => fileInputRef.current?.click()}
                title="Unggah gambar, PDF, dokumen, video, atau file lainnya"
                className="size-9 shrink-0 text-muted-foreground hover:text-foreground"
              >
                {uploadingFiles ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Paperclip className="size-4" />
                )}
              </Button>

              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                rows={2}
                placeholder={
                  mode === "image"
                    ? "Jelaskan gambar yang ingin dibuat (misal: Teknisi listrik profesional memasang panel distribusi modern di gedung komersial, pencahayaan sinematik)…"
                    : mode === "video"
                      ? "Jelaskan video yang ingin dibuat (misal: Drone view sinematik proyek instalasi jaringan listrik dan panel surya di kawasan industri modern)…"
                      : "Perintahkan AI mengubah landing page dari hal kecil sampai besar, atau unggah file/gambar… (Enter untuk kirim, Shift+Enter baris baru)"
                }
                className="min-h-[44px] max-h-36 flex-1 resize-none border-0 bg-transparent px-1 py-1.5 text-sm shadow-none focus-visible:ring-0"
              />

              <Button
                type="button"
                onClick={() => void handleSend()}
                disabled={(!prompt.trim() && attachments.length === 0) || uploadingFiles}
                className="h-9 shrink-0 bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/90"
              >
                <Send className="mr-1.5 size-4" />
                {mode === "image" ? "Buat Gambar" : mode === "video" ? "Buat Video" : "Kirim"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Provider AI Settings Modal */}
      <AiProviderSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        providers={bootstrap?.providers ?? []}
        isAdmin={Boolean(bootstrap?.isAdmin)}
        dbTablesReady={Boolean(bootstrap?.dbTablesReady)}
        onSaved={() => void refetchBootstrap()}
      />

      {/* Live Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="flex h-[90vh] max-w-6xl flex-col p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 pr-12">
            <div>
              <DialogTitle className="text-sm font-bold">Live Preview Landing Page</DialogTitle>
              <DialogDescription className="text-xs">
                Tampilan langsung halaman beranda publik setelah perubahan diterapkan.
              </DialogDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center rounded-md border p-0.5">
                <Button
                  type="button"
                  size="icon"
                  variant={previewViewport === "desktop" ? "secondary" : "ghost"}
                  className="size-7"
                  onClick={() => setPreviewViewport("desktop")}
                  title="Desktop"
                >
                  <Monitor className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant={previewViewport === "tablet" ? "secondary" : "ghost"}
                  className="size-7"
                  onClick={() => setPreviewViewport("tablet")}
                  title="Tablet"
                >
                  <Tablet className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant={previewViewport === "mobile" ? "secondary" : "ghost"}
                  className="size-7"
                  onClick={() => setPreviewViewport("mobile")}
                  title="Mobile"
                >
                  <Smartphone className="size-3.5" />
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-xs"
                onClick={() => setPreviewKey((k) => k + 1)}
              >
                <RefreshCw className="mr-1.5 size-3.5" /> Muat Ulang
              </Button>
            </div>
          </div>
          <div className="flex flex-1 justify-center overflow-auto bg-muted/50 p-4">
            <iframe
              key={previewKey}
              src={`/?preview=${previewKey}`}
              title="Live Preview Beranda MPU"
              className={`h-full rounded-lg border bg-background shadow-lg transition-all ${
                previewViewport === "mobile"
                  ? "w-[390px]"
                  : previewViewport === "tablet"
                    ? "w-[768px]"
                    : "w-full"
              }`}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Rollback History Dialog */}
      <Dialog open={rollbackDrawerOpen} onOpenChange={setRollbackDrawerOpen}>
        <DialogContent className="max-h-[85vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="size-4 text-accent" />
              Riwayat Perubahan &amp; Rollback
            </DialogTitle>
            <DialogDescription>
              Kembalikan setiap perubahan yang pernah diterapkan oleh AI Agent ke kondisi sebelumnya
              secara aman.
            </DialogDescription>
          </DialogHeader>
          {allSnapshots.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Belum ada perubahan AI yang diterapkan.
            </p>
          ) : (
            <div className="space-y-2.5">
              {allSnapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{snap.summary}</span>
                      <Badge
                        variant={snap.status === "applied" ? "default" : "secondary"}
                        className="text-[10px]"
                      >
                        {snap.status === "applied" ? "Aktif" : "Di-Rollback"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {snap.operationCount} operasi ·{" "}
                      {new Date(snap.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  {snap.status === "applied" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={rollingBackId === snap.id}
                      onClick={() => void handleRollback(snap.id)}
                      className="h-8 border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                    >
                      {rollingBackId === snap.id ? (
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="mr-1.5 size-3.5" />
                      )}
                      Rollback
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Chat Confirmation */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus riwayat percakapan ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Percakapan "{deleteTarget?.title}" dan seluruh pesannya akan dihapus permanen.
              Perubahan yang sudah diterapkan di website tidak akan terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleDeleteSession()}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
