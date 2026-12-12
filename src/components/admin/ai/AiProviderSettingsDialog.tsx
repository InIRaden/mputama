import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  PlugZap,
  Save,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { saveAiProviderConfig, testAiProviderConnection } from "@/lib/ai-agent.functions";
import { PROVIDER_CATALOG, type AiProviderId, type AiProviderOption } from "@/lib/ai-agent.types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providers: AiProviderOption[];
  isAdmin: boolean;
  dbTablesReady: boolean;
  onSaved: () => void;
};

type FormDraft = {
  apiKey: string;
  baseUrl: string;
  defaultModel: string;
  imageModel: string;
  videoModel: string;
  isDefault: boolean;
};

type TestResult = {
  ok: boolean;
  message: string;
};

export function AiProviderSettingsDialog({
  open,
  onOpenChange,
  providers,
  isAdmin,
  dbTablesReady,
  onSaved,
}: Props) {
  const [activeTab, setActiveTab] = useState<AiProviderId>("gemini");
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<Partial<Record<AiProviderId, TestResult>>>({});
  const [drafts, setDrafts] = useState<Record<AiProviderId, FormDraft>>(
    {} as Record<AiProviderId, FormDraft>,
  );

  useEffect(() => {
    const next = {} as Record<AiProviderId, FormDraft>;
    for (const p of providers) {
      next[p.id] = {
        apiKey: "",
        baseUrl: p.baseUrl,
        defaultModel: p.defaultModel,
        imageModel: p.imageModel,
        videoModel: p.videoModel,
        isDefault: p.isDefault,
      };
    }
    setDrafts(next);
    setTestResults({});
  }, [providers, open]);

  const updateDraft = (provider: AiProviderId, patch: Partial<FormDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [provider]: { ...prev[provider], ...patch },
    }));
  };

  const handleTest = async (provider: AiProviderId) => {
    const draft = drafts[provider];
    setTesting(true);
    try {
      const res = await testAiProviderConnection({
        data: {
          provider,
          apiKey: draft?.apiKey || undefined,
          baseUrl: draft?.baseUrl || undefined,
        },
      });
      setTestResults((prev) => ({ ...prev, [provider]: { ok: res.ok, message: res.message } }));
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengetes koneksi API";
      setTestResults((prev) => ({ ...prev, [provider]: { ok: false, message: msg } }));
      toast.error(msg);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (provider: AiProviderId) => {
    const draft = drafts[provider];
    if (!draft) return;
    setSaving(true);
    try {
      await saveAiProviderConfig({
        data: {
          provider,
          apiKey: draft.apiKey || undefined,
          baseUrl: draft.baseUrl,
          defaultModel: draft.defaultModel,
          imageModel: draft.imageModel,
          videoModel: draft.videoModel,
          isDefault: draft.isDefault,
        },
      });
      toast.success(`Konfigurasi ${providers.find((p) => p.id === provider)?.name} disimpan`);
      updateDraft(provider, { apiKey: "" });
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan konfigurasi AI");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-5 text-accent" />
            Pengaturan &amp; Koneksi Multi-Provider AI
          </DialogTitle>
          <DialogDescription>
            Sambungkan API key untuk Google Gemini, OpenAI, OpenRouter, atau endpoint
            OpenAI-compatible. Key disimpan aman di tabel khusus Admin (RLS terkunci) atau dibaca
            dari environment variable server.
          </DialogDescription>
        </DialogHeader>

        {/* Database & Storage Connection Status */}
        {dbTablesReady ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
            <span className="inline-flex items-center gap-2 font-medium">
              <Database className="size-4 text-emerald-600" />
              Supabase AI Tables &amp; Storage (50MB semua tipe file) aktif dan terhubung.
            </span>
            <Badge className="bg-emerald-600 text-[10px] text-white hover:bg-emerald-600">
              Terhubung
            </Badge>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <strong>Info Migrasi Database:</strong> Tabel <code>ai_provider_configs</code> belum
              terdeteksi di Supabase. Jalankan file migrasi{" "}
              <code>supabase/migrations/20261212_ai_agent_studio.sql</code> di Supabase SQL Editor.
            </div>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AiProviderId)}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
            {providers.map((p) => (
              <TabsTrigger key={p.id} value={p.id} className="gap-1.5 text-xs">
                <span>{p.id === "custom" ? "Custom" : p.name.replace("Google ", "")}</span>
                {p.hasKey && <CheckCircle2 className="size-3 text-emerald-600" />}
              </TabsTrigger>
            ))}
          </TabsList>

          {providers.map((p) => {
            const draft = drafts[p.id];
            const catalog = PROVIDER_CATALOG[p.id];
            const testResult = testResults[p.id];
            if (!draft) return null;
            return (
              <TabsContent key={p.id} value={p.id} className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-surface p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{p.name}</span>
                      <a
                        href={catalog.keyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:text-accent hover:underline"
                      >
                        Dapatkan API Key <ExternalLink className="size-3" />
                      </a>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
                  </div>
                  <Badge variant={p.hasKey ? "default" : "secondary"}>
                    {p.hasKey
                      ? p.keySource === "database"
                        ? `Aktif (DB: ${p.maskedKey})`
                        : `Aktif (ENV: ${p.maskedKey})`
                      : "Belum Diatur"}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`key-${p.id}`}>
                      API Key {p.hasKey ? "(kosongkan jika tidak ingin mengubah)" : ""}
                    </Label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      ENV: {catalog.envVarName}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      id={`key-${p.id}`}
                      type={showKey ? "text" : "password"}
                      value={draft.apiKey}
                      onChange={(e) => updateDraft(p.id, { apiKey: e.target.value })}
                      placeholder={
                        p.hasKey
                          ? `Tersimpan (${p.maskedKey}) — ketik key baru untuk mengganti`
                          : `Masukkan ${catalog.envVarName}...`
                      }
                      disabled={!isAdmin}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setShowKey((s) => !s)}
                      aria-label="Tampilkan atau sembunyikan API key"
                    >
                      {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </div>
                </div>

                {testResult && (
                  <div
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                      testResult.ok
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-rose-200 bg-rose-50 text-rose-900"
                    }`}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                    )}
                    <span>{testResult.message}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`model-${p.id}`}>Model Chat Utama</Label>
                    <Input
                      id={`model-${p.id}`}
                      value={draft.defaultModel}
                      onChange={(e) => updateDraft(p.id, { defaultModel: e.target.value })}
                      disabled={!isAdmin}
                    />
                    {p.suggestedModels.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {p.suggestedModels.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => updateDraft(p.id, { defaultModel: m.id })}
                            className="rounded border px-2 py-0.5 text-[11px] text-muted-foreground hover:border-accent hover:text-foreground"
                          >
                            {m.id}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`img-${p.id}`}>Model Generate Gambar</Label>
                    <Input
                      id={`img-${p.id}`}
                      value={draft.imageModel}
                      onChange={(e) => updateDraft(p.id, { imageModel: e.target.value })}
                      disabled={!isAdmin}
                    />
                    {p.suggestedImageModels.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {p.suggestedImageModels.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => updateDraft(p.id, { imageModel: m.id })}
                            className="rounded border px-2 py-0.5 text-[11px] text-muted-foreground hover:border-accent hover:text-foreground"
                          >
                            {m.id}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`vid-${p.id}`}>Model Generate Video</Label>
                    <Input
                      id={`vid-${p.id}`}
                      value={draft.videoModel}
                      onChange={(e) => updateDraft(p.id, { videoModel: e.target.value })}
                      placeholder={p.id === "gemini" ? "veo-2.0-generate-001" : "Opsional"}
                      disabled={!isAdmin}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`url-${p.id}`}>Base URL Endpoint</Label>
                    <Input
                      id={`url-${p.id}`}
                      value={draft.baseUrl}
                      onChange={(e) => updateDraft(p.id, { baseUrl: e.target.value })}
                      disabled={!isAdmin}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <div className="text-sm font-medium">Jadikan Provider Utama</div>
                    <p className="text-xs text-muted-foreground">
                      Dipilih otomatis setiap membuka AI Agent Studio.
                    </p>
                  </div>
                  <Switch
                    checked={draft.isDefault}
                    onCheckedChange={(checked) => updateDraft(p.id, { isDefault: checked })}
                    disabled={!isAdmin}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={testing}
                    onClick={() => void handleTest(p.id)}
                  >
                    {testing ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" /> Mengetes…
                      </>
                    ) : (
                      <>
                        <PlugZap className="mr-2 size-4 text-accent" /> Tes Koneksi API
                      </>
                    )}
                  </Button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                      Tutup
                    </Button>
                    <Button
                      type="button"
                      disabled={!isAdmin || saving}
                      onClick={() => void handleSave(p.id)}
                      className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 size-4 animate-spin" /> Menyimpan…
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 size-4" /> Simpan {p.name}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
