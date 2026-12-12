import { useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Type,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type {
  AiChangeOperation,
  AiChangePlan,
  AiChangeScope,
  AiMediaRequest,
} from "@/lib/ai-agent.types";

const SCOPE_META: Record<AiChangeScope, { label: string; icon: typeof Type; className: string }> = {
  copy: {
    label: "Teks / Copy",
    icon: Type,
    className: "bg-sky-500/10 text-sky-700 border-sky-200",
  },
  layout: {
    label: "Struktur & Layout",
    icon: Layers,
    className: "bg-violet-500/10 text-violet-700 border-violet-200",
  },
  theme: {
    label: "Tema & Visual",
    icon: Palette,
    className: "bg-amber-500/10 text-amber-700 border-amber-200",
  },
  content: {
    label: "Konten Database",
    icon: Sparkles,
    className: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
  },
  seo: {
    label: "SEO",
    icon: Search,
    className: "bg-indigo-500/10 text-indigo-700 border-indigo-200",
  },
  media: {
    label: "Media",
    icon: ImageIcon,
    className: "bg-pink-500/10 text-pink-700 border-pink-200",
  },
};

type Props = {
  plan: AiChangePlan;
  applying?: boolean;
  rollingBack?: boolean;
  onApply: (selectedOps: AiChangeOperation[], openPreviewAfter?: boolean) => void;
  onRollback: (snapshotId: string) => void;
  onRunMediaRequest: (req: AiMediaRequest) => void;
  runningMediaIds?: Set<string>;
};

export function ChangePlanCard({
  plan,
  applying = false,
  rollingBack = false,
  onApply,
  onRollback,
  onRunMediaRequest,
  runningMediaIds,
}: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(plan.operations.map((op) => op.id)),
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(plan.operations.slice(0, 2).map((op) => op.id)),
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedOps = plan.operations.filter((op) => selectedIds.has(op.id));
  const isApplied = plan.status === "applied";
  const isRolledBack = plan.status === "rolled_back";

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border bg-background shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Wand2 className="size-3.5 text-accent" />
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-primary">
              Rencana Perubahan Landing Page
            </div>
            <p className="text-xs text-muted-foreground">{plan.summary}</p>
          </div>
        </div>
        {isApplied ? (
          <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
            <CheckCircle2 className="mr-1 size-3" /> Sudah Diterapkan
          </Badge>
        ) : isRolledBack ? (
          <Badge variant="secondary">
            <RotateCcw className="mr-1 size-3" /> Sudah Di-Rollback
          </Badge>
        ) : (
          <Badge variant="outline" className="border-accent text-accent">
            Menunggu Persetujuan ({plan.operations.length})
          </Badge>
        )}
      </div>

      {/* Operations List */}
      {plan.operations.length > 0 && (
        <div className="divide-y divide-border/70">
          {plan.operations.map((op) => {
            const meta = SCOPE_META[op.scope] ?? SCOPE_META.content;
            const ScopeIcon = meta.icon;
            const checked = selectedIds.has(op.id);
            const expanded = expandedIds.has(op.id);

            return (
              <div key={op.id} className="px-4 py-3">
                <div className="flex items-start gap-3">
                  {!isApplied && !isRolledBack && (
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleSelect(op.id)}
                      className="mt-1"
                      aria-label={`Pilih ${op.title}`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{op.title}</span>
                      <Badge
                        variant="outline"
                        className={`h-5 px-1.5 text-[10px] ${meta.className}`}
                      >
                        <ScopeIcon className="mr-1 size-3" />
                        {meta.label}
                      </Badge>
                    </div>
                    {op.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{op.description}</p>
                    )}

                    {/* Expandable Diff Preview */}
                    {op.diffs.length > 0 && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => toggleExpand(op.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-accent"
                        >
                          {expanded ? (
                            <>
                              Sembunyikan Preview Diff <ChevronUp className="size-3" />
                            </>
                          ) : (
                            <>
                              Lihat Preview Sebelum → Sesudah ({op.diffs.length}){" "}
                              <ChevronDown className="size-3" />
                            </>
                          )}
                        </button>
                        {expanded && (
                          <div className="mt-2 space-y-1.5 rounded-lg border border-border/70 bg-muted/30 p-2.5 text-xs">
                            {op.diffs.map((d, idx) => (
                              <div
                                key={`${d.label}-${idx}`}
                                className="grid gap-1 border-b border-border/50 pb-1.5 last:border-0 last:pb-0 sm:grid-cols-12"
                              >
                                <div className="font-mono text-[11px] font-semibold text-muted-foreground sm:col-span-3">
                                  {d.label}
                                </div>
                                <div className="rounded bg-rose-500/10 px-2 py-0.5 text-rose-700 line-through sm:col-span-4">
                                  {d.before}
                                </div>
                                <div className="rounded bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-800 sm:col-span-5">
                                  {d.after}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Proposed Media Generation Requests */}
      {plan.mediaRequests && plan.mediaRequests.length > 0 && (
        <div className="border-t bg-muted/20 px-4 py-3">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Rekomendasi Generate Aset Visual ({plan.mediaRequests.length})
          </div>
          <div className="space-y-2">
            {plan.mediaRequests.map((req) => {
              const isRunning = runningMediaIds?.has(req.id) ?? false;
              return (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 bg-background p-2.5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <div className="grid size-8 shrink-0 place-items-center rounded-md bg-accent/15 text-accent">
                      {req.kind === "video" ? (
                        <Film className="size-4" />
                      ) : (
                        <ImageIcon className="size-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-foreground">{req.label}</div>
                      <p className="line-clamp-2 text-[11px] text-muted-foreground">{req.prompt}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isRunning}
                    onClick={() => onRunMediaRequest(req)}
                    className="h-8 shrink-0 text-xs"
                  >
                    {isRunning ? (
                      <>
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Memproses…
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-1.5 size-3.5 text-accent" />
                        {req.kind === "video" ? "Generate Video" : "Generate Gambar"}
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      {plan.operations.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-surface px-4 py-3">
          {!isApplied && !isRolledBack ? (
            <>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() =>
                    setSelectedIds(
                      selectedIds.size === plan.operations.length
                        ? new Set()
                        : new Set(plan.operations.map((o) => o.id)),
                    )
                  }
                >
                  {selectedIds.size === plan.operations.length
                    ? "Batal Pilih Semua"
                    : "Pilih Semua"}
                </button>
                <span>·</span>
                <span>
                  {selectedOps.length} dari {plan.operations.length} dipilih
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={applying || selectedOps.length === 0}
                  onClick={() => onApply(selectedOps, true)}
                >
                  <Eye className="mr-1.5 size-3.5" /> Terapkan &amp; Preview
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={applying || selectedOps.length === 0}
                  onClick={() => onApply(selectedOps, false)}
                  className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                >
                  {applying ? (
                    <>
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Menerapkan…
                    </>
                  ) : (
                    <>
                      <Check className="mr-1.5 size-3.5" /> Terapkan ({selectedOps.length})
                    </>
                  )}
                </Button>
              </div>
            </>
          ) : isApplied && plan.snapshotId ? (
            <>
              <span className="text-xs text-emerald-700">
                Perubahan aktif di website. Anda dapat membatalkan kapan saja.
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={rollingBack}
                onClick={() => onRollback(plan.snapshotId!)}
                className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              >
                {rollingBack ? (
                  <>
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" /> Mengembalikan…
                  </>
                ) : (
                  <>
                    <RotateCcw className="mr-1.5 size-3.5" /> Undo / Rollback
                  </>
                )}
              </Button>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">
              Perubahan ini telah dikembalikan ke versi sebelumnya.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
