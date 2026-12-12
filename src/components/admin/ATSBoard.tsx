import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  Star,
  Mail,
  Phone,
  Linkedin,
  FileText,
  Calendar,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  Search,
  Download,
  FileSpreadsheet,
  FileJson,
  Printer,
  Kanban,
  Table as TableIcon,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  MessageCircle,
  Loader2,
  X,
  Briefcase,
} from "lucide-react";
import type { Database, Json } from "@/integrations/supabase/types";
import { getCurrentUser, logActivity } from "@/lib/admin-api";
import {
  exportApplicantsCsv,
  exportApplicantsExcel,
  exportApplicantsJson,
  exportApplicantsPdfPrint,
  exportApplicantsWord,
  type ApplicantStage,
  type ExportableApplicant,
  type StageHistoryEntry,
} from "@/lib/applicants-export";

type ApplicantDbRow = Database["public"]["Tables"]["applicants"]["Row"] & {
  stage_history?: unknown;
  jobs?: { id: string; title: string; department: string } | null;
};

type JobOption = { id: string; title: string; department: string; status: string };

const STAGES: {
  value: ApplicantStage;
  label: string;
  shortLabel: string;
  dotColor: string;
  badgeClass: string;
  stepIndex: number;
}[] = [
  {
    value: "new",
    label: "Baru",
    shortLabel: "Baru",
    dotColor: "bg-blue-500",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    stepIndex: 1,
  },
  {
    value: "screening",
    label: "Screening",
    shortLabel: "Screening",
    dotColor: "bg-amber-500",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    stepIndex: 2,
  },
  {
    value: "interview",
    label: "Interview",
    shortLabel: "Interview",
    dotColor: "bg-violet-500",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    stepIndex: 3,
  },
  {
    value: "offer",
    label: "Penawaran",
    shortLabel: "Offer",
    dotColor: "bg-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 4,
  },
  {
    value: "hired",
    label: "Diterima",
    shortLabel: "Hired",
    dotColor: "bg-green-600",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    stepIndex: 5,
  },
  {
    value: "rejected",
    label: "Ditolak",
    shortLabel: "Ditolak",
    dotColor: "bg-rose-500",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    stepIndex: 0,
  },
];

const ACTIVE_PIPELINE_STAGES: ApplicantStage[] = [
  "new",
  "screening",
  "interview",
  "offer",
  "hired",
];

const DOC_LABEL_MAP: Record<string, string> = {
  cv: "Curriculum Vitae (CV)",
  cover_letter: "Surat Lamaran",
  portfolio: "Portfolio",
  certificate: "Sertifikat Keahlian",
  id_card: "KTP",
  diploma: "Ijazah",
  experience_letter: "Surat Pengalaman Kerja",
};

function parseStageHistory(
  raw: unknown,
  fallbackStage: ApplicantStage,
  createdAt: string,
): StageHistoryEntry[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item) => ({
        stage: String(item.stage ?? fallbackStage),
        changed_at: String(item.changed_at ?? createdAt),
        changed_by: item.changed_by ? String(item.changed_by) : undefined,
        note: item.note ? String(item.note) : undefined,
      }));
  }
  return [{ stage: fallbackStage, changed_at: createdAt, changed_by: "Sistem" }];
}

function normalizeDocuments(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>)
      .filter(([, v]) => typeof v === "string" && v.trim().length > 0)
      .map(([k, v]) => [k, String(v).trim()]),
  );
}

function StageProgressBar({ stage }: { stage: ApplicantStage }) {
  if (stage === "rejected") {
    return (
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600">
        <XCircle className="size-3.5" /> Tidak Lolos / Ditolak
      </div>
    );
  }
  const currentStep = STAGES.find((s) => s.value === stage)?.stepIndex ?? 1;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground">
        <span>Tahap {currentStep} dari 5</span>
        <span className="text-foreground">{STAGES.find((s) => s.value === stage)?.label}</span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {ACTIVE_PIPELINE_STAGES.map((st, idx) => (
          <div
            key={st}
            className={`h-1.5 rounded-full transition-colors ${
              idx + 1 <= currentStep ? "bg-accent" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function ATSBoard() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"board" | "table">("board");
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState<"all" | ApplicantStage>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [stageNoteDraft, setStageNoteDraft] = useState("");
  const [draggedApplicantId, setDraggedApplicantId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<ApplicantStage | null>(null);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<ApplicantDbRow | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    job_id: "none",
    full_name: "",
    email: "",
    phone: "",
    years_experience: "",
    linkedin_url: "",
    stage: "new" as ApplicantStage,
    notes: "",
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["admin", "jobs-options"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("id, title, department, status")
        .order("posted_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as JobOption[];
    },
  });

  const { data: applicants = [], isLoading } = useQuery({
    queryKey: ["admin", "applicants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applicants")
        .select("*, jobs(id, title, department)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ApplicantDbRow[];
    },
  });

  const selectedApplicant = useMemo(
    () => applicants.find((a) => a.id === selectedId) ?? null,
    [applicants, selectedId],
  );

  const filteredApplicants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applicants.filter((a) => {
      if (jobFilter !== "all" && (a.job_id ?? "none") !== jobFilter) return false;
      if (stageFilter !== "all" && a.stage !== stageFilter) return false;
      if (!q) return true;
      return `${a.full_name} ${a.email} ${a.phone ?? ""} ${a.jobs?.title ?? ""} ${a.notes ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [applicants, search, jobFilter, stageFilter]);

  const stageCounts = useMemo(() => {
    const counts: Record<ApplicantStage, number> = {
      new: 0,
      screening: 0,
      interview: 0,
      offer: 0,
      hired: 0,
      rejected: 0,
    };
    for (const a of applicants) {
      if (jobFilter !== "all" && (a.job_id ?? "none") !== jobFilter) continue;
      counts[a.stage] = (counts[a.stage] || 0) + 1;
    }
    return counts;
  }, [applicants, jobFilter]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "applicants"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-stats"] });
  };

  const openDocument = async (path: string) => {
    if (/^https?:\/\//i.test(path)) {
      window.open(path, "_blank", "noopener,noreferrer");
      return;
    }
    const popup = window.open("", "_blank");
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 600);
    if (error || !data?.signedUrl) {
      popup?.close();
      toast.error(error?.message || "Dokumen tidak dapat dibuka");
      return;
    }
    if (popup) {
      popup.opener = null;
      popup.location.href = data.signedUrl;
    }
  };

  const moveApplicant = useMutation({
    mutationFn: async ({
      applicant,
      newStage,
      note,
    }: {
      applicant: ApplicantDbRow;
      newStage: ApplicantStage;
      note?: string;
    }) => {
      const user = await getCurrentUser();
      const actor =
        (user?.user_metadata as { full_name?: string } | undefined)?.full_name ||
        user?.email ||
        "Admin HR";
      const prevHistory = parseStageHistory(
        applicant.stage_history,
        applicant.stage,
        applicant.created_at,
      );
      const nextHistory: StageHistoryEntry[] = [
        ...prevHistory,
        {
          stage: newStage,
          changed_at: new Date().toISOString(),
          changed_by: actor,
          ...(note?.trim() ? { note: note.trim() } : {}),
        },
      ];

      const { error } = await supabase
        .from("applicants")
        .update({
          stage: newStage,
          stage_history: nextHistory as unknown as Json,
        } as Database["public"]["Tables"]["applicants"]["Update"])
        .eq("id", applicant.id);
      if (error) throw error;

      const label = STAGES.find((s) => s.value === newStage)?.label ?? newStage;
      await logActivity(
        "update_stage",
        "applicants",
        applicant.id,
        `${applicant.full_name} dipindahkan ke tahap ${label}`,
      );
    },
    onSuccess: (_, { newStage }) => {
      invalidateAll();
      setStageNoteDraft("");
      const label = STAGES.find((s) => s.value === newStage)?.label ?? newStage;
      toast.success(`Tahap pelamar diubah menjadi "${label}"`);
    },
    onError: (error: Error) => toast.error(`Gagal mengubah tahap: ${error.message}`),
  });

  const bulkMoveStage = useMutation({
    mutationFn: async ({ ids, newStage }: { ids: string[]; newStage: ApplicantStage }) => {
      const user = await getCurrentUser();
      const actor =
        (user?.user_metadata as { full_name?: string } | undefined)?.full_name ||
        user?.email ||
        "Admin HR";
      const targets = applicants.filter((a) => ids.includes(a.id));
      for (const applicant of targets) {
        const prevHistory = parseStageHistory(
          applicant.stage_history,
          applicant.stage,
          applicant.created_at,
        );
        const nextHistory = [
          ...prevHistory,
          {
            stage: newStage,
            changed_at: new Date().toISOString(),
            changed_by: actor,
            note: "Perubahan massal",
          },
        ];
        const { error } = await supabase
          .from("applicants")
          .update({
            stage: newStage,
            stage_history: nextHistory as unknown as Json,
          } as Database["public"]["Tables"]["applicants"]["Update"])
          .eq("id", applicant.id);
        if (error) throw error;
      }
      await logActivity(
        "bulk_update_stage",
        "applicants",
        "bulk",
        `${targets.length} pelamar dipindahkan ke ${newStage}`,
      );
    },
    onSuccess: (_, { ids, newStage }) => {
      invalidateAll();
      setCheckedIds(new Set());
      const label = STAGES.find((s) => s.value === newStage)?.label ?? newStage;
      toast.success(`${ids.length} pelamar dipindahkan ke tahap "${label}"`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateRating = useMutation({
    mutationFn: async ({ id, rating }: { id: string; rating: number }) => {
      const { error } = await supabase.from("applicants").update({ rating }).eq("id", id);
      if (error) throw error;
      await logActivity("rate", "applicants", id, `Beri rating ${rating}/5`);
    },
    onSuccess: () => {
      invalidateAll();
      toast.success("Rating pelamar diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateNotes = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase.from("applicants").update({ notes }).eq("id", id);
      if (error) throw error;
      await logActivity("add_note", "applicants", id, "Simpan catatan internal HR");
    },
    onSuccess: () => {
      invalidateAll();
      toast.success("Catatan internal berhasil disimpan");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const createApplicant = useMutation({
    mutationFn: async () => {
      const full_name = newForm.full_name.trim();
      const email = newForm.email.trim();
      if (!full_name || !email) throw new Error("Nama lengkap dan email wajib diisi.");
      const user = await getCurrentUser();
      const actor =
        (user?.user_metadata as { full_name?: string } | undefined)?.full_name ||
        user?.email ||
        "Admin HR";
      const { data, error } = await supabase
        .from("applicants")
        .insert({
          job_id: newForm.job_id === "none" ? null : newForm.job_id,
          full_name,
          email,
          phone: newForm.phone.trim() || null,
          linkedin_url: newForm.linkedin_url.trim() || null,
          years_experience: newForm.years_experience
            ? Number.parseInt(newForm.years_experience, 10)
            : null,
          stage: newForm.stage,
          notes: newForm.notes.trim() || null,
          stage_history: [
            {
              stage: newForm.stage,
              changed_at: new Date().toISOString(),
              changed_by: actor,
              note: "Ditambahkan manual oleh HR",
            },
          ] as unknown as Json,
        } as Database["public"]["Tables"]["applicants"]["Insert"])
        .select("id")
        .single();
      if (error) throw error;
      await logActivity("create", "applicants", data.id, `Tambah pelamar manual: ${full_name}`);
    },
    onSuccess: () => {
      invalidateAll();
      toast.success("Pelamar baru berhasil ditambahkan");
      setCreateOpen(false);
      setNewForm({
        job_id: "none",
        full_name: "",
        email: "",
        phone: "",
        years_experience: "",
        linkedin_url: "",
        stage: "new",
        notes: "",
      });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteApplicant = useMutation({
    mutationFn: async (applicant: ApplicantDbRow) => {
      const { error } = await supabase.from("applicants").delete().eq("id", applicant.id);
      if (error) throw error;
      await logActivity(
        "delete",
        "applicants",
        applicant.id,
        `Hapus pelamar: ${applicant.full_name}`,
      );
    },
    onSuccess: () => {
      invalidateAll();
      if (deleteTarget && selectedId === deleteTarget.id) setSelectedId(null);
      setDeleteTarget(null);
      toast.success("Data pelamar dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const openDetail = (applicant: ApplicantDbRow) => {
    setSelectedId(applicant.id);
    setNotesDraft(applicant.notes ?? "");
    setStageNoteDraft("");
  };

  const toExportRows = (list: ApplicantDbRow[]): ExportableApplicant[] =>
    list.map((a) => ({
      id: a.id,
      full_name: a.full_name,
      email: a.email,
      phone: a.phone,
      linkedin_url: a.linkedin_url,
      years_experience: a.years_experience,
      stage: a.stage,
      rating: a.rating,
      cover_letter: a.cover_letter,
      notes: a.notes,
      cv_url: a.cv_url,
      documents: normalizeDocuments(a.documents),
      stage_history: parseStageHistory(a.stage_history, a.stage, a.created_at),
      created_at: a.created_at,
      updated_at: a.updated_at,
      job_title: a.jobs?.title || "Umum",
      job_department: a.jobs?.department || "-",
    }));

  const exportTargetList = useMemo(() => {
    if (checkedIds.size > 0) {
      return filteredApplicants.filter((a) => checkedIds.has(a.id));
    }
    return filteredApplicants;
  }, [filteredApplicants, checkedIds]);

  const filterSummaryLabel = useMemo(() => {
    const parts: string[] = [];
    if (checkedIds.size > 0) parts.push(`${checkedIds.size} pelamar terpilih`);
    if (jobFilter !== "all") {
      parts.push(jobs.find((j) => j.id === jobFilter)?.title || "Lowongan terpilih");
    }
    if (stageFilter !== "all") {
      parts.push(`Tahap ${STAGES.find((s) => s.value === stageFilter)?.label}`);
    }
    if (search.trim()) parts.push(`Cari: "${search.trim()}"`);
    return parts.length > 0 ? parts.join(" · ") : "Semua Pelamar";
  }, [checkedIds.size, jobFilter, jobs, stageFilter, search]);

  const handleExport = (format: "excel" | "csv" | "json" | "word" | "pdf") => {
    if (exportTargetList.length === 0) {
      toast.error("Tidak ada data pelamar untuk diekspor.");
      return;
    }
    try {
      const rows = toExportRows(exportTargetList);
      if (format === "excel") exportApplicantsExcel(rows);
      else if (format === "csv") exportApplicantsCsv(rows);
      else if (format === "json") exportApplicantsJson(rows);
      else if (format === "word") exportApplicantsWord(rows, filterSummaryLabel);
      else exportApplicantsPdfPrint(rows, filterSummaryLabel);
      toast.success(`Berhasil mengekspor ${rows.length} pelamar ke format ${format.toUpperCase()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengekspor data pelamar");
    }
  };

  const quickStepStage = (applicant: ApplicantDbRow, dir: 1 | -1) => {
    const idx = ACTIVE_PIPELINE_STAGES.indexOf(applicant.stage);
    if (idx === -1) {
      if (dir === 1) moveApplicant.mutate({ applicant, newStage: "new" });
      return;
    }
    const nextIdx = idx + dir;
    if (nextIdx >= 0 && nextIdx < ACTIVE_PIPELINE_STAGES.length) {
      moveApplicant.mutate({ applicant, newStage: ACTIVE_PIPELINE_STAGES[nextIdx] });
    }
  };

  const applicantsByStage = STAGES.map((stage) => ({
    ...stage,
    applicants: filteredApplicants.filter((a) => a.stage === stage.value),
  }));

  return (
    <div className="space-y-5">
      {/* Pipeline Summary Cards — Clickable to filter */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((stage) => {
          const count = stageCounts[stage.value];
          const active = stageFilter === stage.value;
          return (
            <button
              key={stage.value}
              type="button"
              onClick={() => setStageFilter(active ? "all" : stage.value)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                active
                  ? "border-accent bg-accent/10 shadow-xs"
                  : "border-border/70 bg-background hover:border-accent/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`size-2.5 rounded-full ${stage.dotColor}`} />
                <span className="text-[11px] font-medium text-muted-foreground">
                  {stage.stepIndex > 0 ? `Tahap ${stage.stepIndex}` : "Akhir"}
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight">{count}</div>
              <div className="text-xs font-medium text-muted-foreground">{stage.label}</div>
            </button>
          );
        })}
      </div>

      {/* Controls Bar: Search, Filters, View Switcher, Add, Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background p-3 shadow-2xs">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, telepon…"
              className="h-9 pl-9 pr-8 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Hapus pencarian"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <Select value={jobFilter} onValueChange={setJobFilter}>
            <SelectTrigger className="h-9 w-[190px] text-xs">
              <Briefcase className="mr-1.5 size-3.5 text-muted-foreground" />
              <SelectValue placeholder="Semua Lowongan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Lowongan</SelectItem>
              {jobs.map((job) => (
                <SelectItem key={job.id} value={job.id}>
                  {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {stageFilter !== "all" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 text-xs text-muted-foreground"
              onClick={() => setStageFilter("all")}
            >
              Reset Tahap <X className="ml-1 size-3.5" />
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center rounded-lg border bg-muted/40 p-0.5">
            <Button
              type="button"
              size="sm"
              variant={view === "board" ? "default" : "ghost"}
              className="h-7 px-2.5 text-xs"
              onClick={() => setView("board")}
            >
              <Kanban className="mr-1.5 size-3.5" /> Kanban
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "table" ? "default" : "ghost"}
              className="h-7 px-2.5 text-xs"
              onClick={() => setView("table")}
            >
              <TableIcon className="mr-1.5 size-3.5" /> Tabel
            </Button>
          </div>

          {/* Export Multi-Format Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 text-xs font-medium">
                <Download className="mr-1.5 size-4 text-accent" />
                Ekspor ({exportTargetList.length})
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs">
                Ekspor{" "}
                {checkedIds.size > 0
                  ? `${checkedIds.size} Pelamar Terpilih`
                  : `${exportTargetList.length} Pelamar`}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport("excel")}>
                <FileSpreadsheet className="mr-2 size-4 text-emerald-600" />
                Excel Spreadsheet (.xls)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("csv")}>
                <FileText className="mr-2 size-4 text-sky-600" />
                CSV Universal (.csv)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("word")}>
                <FileText className="mr-2 size-4 text-blue-700" />
                Dokumen Word (.doc)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("json")}>
                <FileJson className="mr-2 size-4 text-amber-600" />
                Data Mentah JSON (.json)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport("pdf")}>
                <Printer className="mr-2 size-4 text-rose-600" />
                Laporan PDF / Cetak
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            type="button"
            size="sm"
            onClick={() => setCreateOpen(true)}
            className="h-9 bg-accent text-xs font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus className="mr-1.5 size-4" /> Tambah Pelamar
          </Button>
        </div>
      </div>

      {/* Bulk Action Bar (when checkboxes selected in table view) */}
      {checkedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/50 bg-accent/10 px-4 py-2.5 text-sm">
          <span className="font-semibold text-foreground">{checkedIds.size} pelamar dipilih</span>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              onValueChange={(v) =>
                bulkMoveStage.mutate({
                  ids: Array.from(checkedIds),
                  newStage: v as ApplicantStage,
                })
              }
            >
              <SelectTrigger className="h-8 w-[195px] bg-background text-xs">
                <SelectValue placeholder="Pindahkan tahap massal…" />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-xs">
                    Pindah ke: {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 text-xs"
              onClick={() => setCheckedIds(new Set())}
            >
              Batal Pilih
            </Button>
          </div>
        </div>
      )}

      {/* Main Content: Kanban Board or Table View */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          <Loader2 className="mr-2 size-5 animate-spin" /> Memuat data pelamar…
        </div>
      ) : view === "board" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {applicantsByStage.map((stage) => {
            const isOver = dragOverStage === stage.value;
            return (
              <div
                key={stage.value}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.value);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  const appId = e.dataTransfer.getData("text/plain") || draggedApplicantId;
                  setDraggedApplicantId(null);
                  const dragged = applicants.find((a) => a.id === appId);
                  if (dragged && dragged.stage !== stage.value) {
                    moveApplicant.mutate({ applicant: dragged, newStage: stage.value });
                  }
                }}
                className={`w-80 shrink-0 rounded-xl border p-3 transition-colors ${
                  isOver ? "border-accent bg-accent/10" : "border-border/70 bg-muted/25"
                }`}
              >
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className={`size-2.5 rounded-full ${stage.dotColor}`} />
                  <h3 className="text-sm font-bold text-foreground">{stage.label}</h3>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {stage.applicants.length}
                  </Badge>
                </div>

                <div className="space-y-2.5">
                  {stage.applicants.map((applicant) => {
                    const docs = normalizeDocuments(applicant.documents);
                    const docCount = Object.keys(docs).length || (applicant.cv_url ? 1 : 0);
                    const pipeIdx = ACTIVE_PIPELINE_STAGES.indexOf(applicant.stage);
                    return (
                      <Card
                        key={applicant.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", applicant.id);
                          setDraggedApplicantId(applicant.id);
                        }}
                        onDragEnd={() => {
                          setDraggedApplicantId(null);
                          setDragOverStage(null);
                        }}
                        className="cursor-grab border-border/80 bg-background transition-all hover:border-accent hover:shadow-md active:cursor-grabbing"
                      >
                        <CardContent className="p-4">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => openDetail(applicant)}
                            onKeyDown={(e) => e.key === "Enter" && openDetail(applicant)}
                            className="cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold text-sm text-foreground">
                                {applicant.full_name}
                              </h4>
                              {applicant.rating ? (
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-amber-600">
                                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                  {applicant.rating}
                                </span>
                              ) : null}
                            </div>

                            <p className="mt-0.5 text-xs font-medium text-primary">
                              {applicant.jobs?.title || "Lamaran Umum"}
                            </p>

                            <div className="mt-2.5 space-y-1 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1.5 truncate">
                                <Mail className="size-3 shrink-0" />
                                <span className="truncate">{applicant.email}</span>
                              </div>
                              {applicant.phone && (
                                <div className="flex items-center gap-1.5">
                                  <Phone className="size-3 shrink-0" />
                                  <span>{applicant.phone}</span>
                                </div>
                              )}
                            </div>

                            <div className="mt-3">
                              <StageProgressBar stage={applicant.stage} />
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5 text-[11px] text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <span>
                                {new Date(applicant.created_at).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </span>
                              {docCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-foreground/80">
                                  <FileText className="size-3 text-accent" /> {docCount}
                                </span>
                              )}
                              {applicant.notes && <MessageSquare className="size-3 text-accent" />}
                            </div>

                            {/* Quick 1-click stage prev/next */}
                            <div className="flex items-center gap-1">
                              {pipeIdx > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-6"
                                  title="Mundurkan tahap"
                                  onClick={() => quickStepStage(applicant, -1)}
                                >
                                  <ChevronLeft className="size-3.5" />
                                </Button>
                              )}
                              {pipeIdx !== -1 && pipeIdx < ACTIVE_PIPELINE_STAGES.length - 1 && (
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  className="h-6 px-2 text-[10px] font-semibold"
                                  title="Lanjut ke tahap berikutnya"
                                  onClick={() => quickStepStage(applicant, 1)}
                                >
                                  Lanjut <ChevronRight className="ml-0.5 size-3" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}

                  {stage.applicants.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border bg-background/60 p-5 text-center text-xs text-muted-foreground">
                      Seret kartu kandidat ke sini atau belum ada pelamar di tahap {stage.label}.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View with Inline Stage Switcher & Checkboxes */
        <div className="overflow-hidden rounded-xl border border-border/70 bg-background shadow-2xs">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={
                        filteredApplicants.length > 0 &&
                        checkedIds.size === filteredApplicants.length
                      }
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setCheckedIds(new Set(filteredApplicants.map((a) => a.id)));
                        } else {
                          setCheckedIds(new Set());
                        }
                      }}
                      aria-label="Pilih semua pelamar"
                    />
                  </TableHead>
                  <TableHead>Kandidat</TableHead>
                  <TableHead>Posisi Dilamar</TableHead>
                  <TableHead>Progres &amp; Ubah Tahap</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApplicants.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-12 text-center text-sm text-muted-foreground"
                    >
                      Belum ada data pelamar yang cocok.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredApplicants.map((applicant) => {
                    const checked = checkedIds.has(applicant.id);
                    const docs = normalizeDocuments(applicant.documents);
                    const docCount = Object.keys(docs).length || (applicant.cv_url ? 1 : 0);
                    return (
                      <TableRow key={applicant.id}>
                        <TableCell>
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(val) => {
                              setCheckedIds((prev) => {
                                const next = new Set(prev);
                                if (val) next.add(applicant.id);
                                else next.delete(applicant.id);
                                return next;
                              });
                            }}
                            aria-label={`Pilih ${applicant.full_name}`}
                          />
                        </TableCell>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => openDetail(applicant)}
                            className="text-left hover:text-primary"
                          >
                            <div className="font-semibold text-foreground">
                              {applicant.full_name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {applicant.email}
                              {applicant.phone ? ` · ${applicant.phone}` : ""}
                            </div>
                          </button>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium">
                            {applicant.jobs?.title || "Lamaran Umum"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {applicant.years_experience != null
                              ? `${applicant.years_experience} thn pengalaman`
                              : "Pengalaman -"}{" "}
                            · {docCount} berkas
                          </div>
                        </TableCell>
                        <TableCell className="min-w-[200px]">
                          <div className="space-y-1.5">
                            <Select
                              value={applicant.stage}
                              onValueChange={(v) =>
                                moveApplicant.mutate({
                                  applicant,
                                  newStage: v as ApplicantStage,
                                })
                              }
                            >
                              <SelectTrigger className="h-8 w-[150px] text-xs font-medium">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STAGES.map((s) => (
                                  <SelectItem key={s.value} value={s.value} className="text-xs">
                                    <span className="inline-flex items-center gap-2">
                                      <span className={`size-2 rounded-full ${s.dotColor}`} />
                                      {s.label}
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <StageProgressBar stage={applicant.stage} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => updateRating.mutate({ id: applicant.id, rating: r })}
                                aria-label={`Beri rating ${r}`}
                              >
                                <Star
                                  className={`size-3.5 ${
                                    applicant.rating && r <= applicant.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-muted-foreground/30 hover:text-amber-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(applicant.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2.5 text-xs"
                              onClick={() => openDetail(applicant)}
                            >
                              Detail
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-destructive hover:text-destructive"
                              onClick={() => setDeleteTarget(applicant)}
                              title="Hapus pelamar"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Candidate Detail & Stage Tracker Dialog */}
      <Dialog open={Boolean(selectedApplicant)} onOpenChange={(o) => !o && setSelectedId(null)}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          {selectedApplicant && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-start justify-between gap-2 pr-8">
                  <div>
                    <DialogTitle className="text-xl">{selectedApplicant.full_name}</DialogTitle>
                    <DialogDescription className="mt-1">
                      {selectedApplicant.jobs?.title || "Lamaran Umum"}
                      {selectedApplicant.jobs?.department
                        ? ` · ${selectedApplicant.jobs.department}`
                        : ""}{" "}
                      · Melamar{" "}
                      {new Date(selectedApplicant.created_at).toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}
                    </DialogDescription>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      STAGES.find((s) => s.value === selectedApplicant.stage)?.badgeClass || ""
                    }
                  >
                    {STAGES.find((s) => s.value === selectedApplicant.stage)?.label}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="space-y-6 py-1">
                {/* Visual Stage Stepper & Transition Control */}
                <div className="rounded-xl border border-border/80 bg-surface p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                      Tahap Seleksi Kandidat
                    </h4>
                    <span className="text-xs text-muted-foreground">
                      Klik tahap di bawah untuk memindahkan kandidat
                    </span>
                  </div>

                  {/* Stepper Bar */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {ACTIVE_PIPELINE_STAGES.map((st, idx) => {
                      const info = STAGES.find((s) => s.value === st)!;
                      const currentStep =
                        STAGES.find((s) => s.value === selectedApplicant.stage)?.stepIndex ?? 0;
                      const isDone = currentStep >= idx + 1;
                      const isCurrent = selectedApplicant.stage === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={moveApplicant.isPending}
                          onClick={() =>
                            moveApplicant.mutate({
                              applicant: selectedApplicant,
                              newStage: st,
                              note: stageNoteDraft,
                            })
                          }
                          className={`rounded-lg border px-2 py-2 text-center transition-all ${
                            isCurrent
                              ? "border-primary bg-primary text-primary-foreground shadow-xs"
                              : isDone
                                ? "border-accent/60 bg-accent/15 text-foreground hover:border-accent"
                                : "border-border bg-background text-muted-foreground hover:border-accent hover:text-foreground"
                          }`}
                        >
                          <div className="text-[10px] font-bold opacity-80">Tahap {idx + 1}</div>
                          <div className="mt-0.5 text-xs font-semibold">{info.label}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Input
                      value={stageNoteDraft}
                      onChange={(e) => setStageNoteDraft(e.target.value)}
                      placeholder="Catatan perpindahan tahap (opsional, mis: Lolos tes teknis, lanjut interview HR)…"
                      className="h-8 flex-1 bg-background text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant={selectedApplicant.stage === "rejected" ? "destructive" : "outline"}
                      className="h-8 text-xs"
                      disabled={moveApplicant.isPending}
                      onClick={() =>
                        moveApplicant.mutate({
                          applicant: selectedApplicant,
                          newStage: "rejected",
                          note: stageNoteDraft,
                        })
                      }
                    >
                      <XCircle className="mr-1.5 size-3.5" /> Tandai Ditolak
                    </Button>
                  </div>
                </div>

                {/* Contact & Quick Actions + Rating */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2.5 rounded-xl border border-border/70 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Kontak &amp; Profil
                    </h4>
                    <div className="space-y-2 text-sm">
                      <a
                        href={`mailto:${selectedApplicant.email}`}
                        className="flex items-center gap-2 text-primary hover:underline"
                      >
                        <Mail className="size-4 shrink-0 text-accent" />
                        <span className="truncate">{selectedApplicant.email}</span>
                      </a>
                      {selectedApplicant.phone && (
                        <div className="flex flex-wrap items-center gap-3">
                          <a
                            href={`tel:${selectedApplicant.phone}`}
                            className="flex items-center gap-2 text-primary hover:underline"
                          >
                            <Phone className="size-4 shrink-0 text-accent" />
                            <span>{selectedApplicant.phone}</span>
                          </a>
                          <a
                            href={`https://wa.me/${selectedApplicant.phone.replace(/[^\d]/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Halo ${selectedApplicant.full_name}, kami dari Tim HR PT Mahesa Pilar Utama terkait lamaran Anda untuk posisi ${selectedApplicant.jobs?.title || "yang dilamar"}.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <MessageCircle className="size-3" /> WhatsApp
                          </a>
                        </div>
                      )}
                      {selectedApplicant.linkedin_url && (
                        <a
                          href={selectedApplicant.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-primary hover:underline"
                        >
                          <Linkedin className="size-4 shrink-0 text-accent" />
                          <span>Profil LinkedIn</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                      {selectedApplicant.years_experience != null && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="size-4 shrink-0 text-accent" />
                          <span>{selectedApplicant.years_experience} tahun pengalaman kerja</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rating & Documents */}
                  <div className="space-y-3 rounded-xl border border-border/70 p-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Penilaian Kandidat
                      </h4>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() =>
                              updateRating.mutate({ id: selectedApplicant.id, rating: r })
                            }
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              className={`size-6 ${
                                selectedApplicant.rating && r <= selectedApplicant.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/30 hover:text-amber-300"
                              }`}
                            />
                          </button>
                        ))}
                        {selectedApplicant.rating && (
                          <span className="ml-2 text-xs font-semibold text-muted-foreground">
                            {selectedApplicant.rating}/5
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Dokumen Lamaran
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(() => {
                          const docs = normalizeDocuments(selectedApplicant.documents);
                          const entries = Object.entries(docs);
                          if (entries.length === 0 && selectedApplicant.cv_url) {
                            entries.push(["cv", selectedApplicant.cv_url]);
                          }
                          if (entries.length === 0) {
                            return (
                              <span className="text-xs text-muted-foreground">
                                Tidak ada berkas terunggah
                              </span>
                            );
                          }
                          return entries.map(([key, path]) => (
                            <Button
                              key={key}
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => void openDocument(path)}
                            >
                              <FileText className="mr-1.5 size-3.5 text-accent" />
                              {DOC_LABEL_MAP[key] || key.replaceAll("_", " ")}
                              <ExternalLink className="ml-1.5 size-3" />
                            </Button>
                          ));
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cover Letter */}
                {selectedApplicant.cover_letter && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Surat Lamaran / Ringkasan Kandidat
                    </h4>
                    <div className="whitespace-pre-wrap rounded-xl border bg-muted/30 p-3.5 text-sm leading-relaxed">
                      {selectedApplicant.cover_letter}
                    </div>
                  </div>
                )}

                {/* Stage Transition Timeline */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Riwayat Perpindahan Tahap
                  </h4>
                  <ol className="space-y-2 rounded-xl border bg-surface p-3.5">
                    {parseStageHistory(
                      selectedApplicant.stage_history,
                      selectedApplicant.stage,
                      selectedApplicant.created_at,
                    )
                      .slice()
                      .reverse()
                      .map((h, idx) => (
                        <li
                          key={`${h.changed_at}-${idx}`}
                          className="flex items-start gap-2.5 text-xs"
                        >
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-accent" />
                          <div className="flex-1">
                            <span className="font-semibold text-foreground">
                              {STAGES.find((s) => s.value === h.stage)?.label || h.stage}
                            </span>
                            {h.changed_by && (
                              <span className="text-muted-foreground"> · oleh {h.changed_by}</span>
                            )}
                            {h.note && <p className="mt-0.5 text-muted-foreground">{h.note}</p>}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="size-3" />
                            {new Date(h.changed_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </li>
                      ))}
                  </ol>
                </div>

                {/* Internal Notes */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="hr-notes"
                    className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Catatan Internal HR (Privat)
                  </Label>
                  <Textarea
                    id="hr-notes"
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Tulis hasil screening, jadwal interview, ekspektasi gaji, atau catatan evaluasi tim…"
                    rows={3}
                  />
                </div>
              </div>

              <DialogFooter className="flex-wrap justify-between gap-2 border-t pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setDeleteTarget(selectedApplicant)}
                >
                  <Trash2 className="mr-1.5 size-4" /> Hapus Pelamar
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelectedId(null)}>
                    Tutup
                  </Button>
                  <Button
                    disabled={updateNotes.isPending}
                    onClick={() =>
                      updateNotes.mutate({ id: selectedApplicant.id, notes: notesDraft })
                    }
                    className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                  >
                    {updateNotes.isPending ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" /> Menyimpan…
                      </>
                    ) : (
                      "Simpan Catatan"
                    )}
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Manual Add Applicant Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Pelamar Manual</DialogTitle>
            <DialogDescription>
              Catat kandidat yang melamar lewat email, WhatsApp, atau referensi langsung ke pipeline
              ATS.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createApplicant.mutate();
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="new-job">Posisi Lowongan</Label>
              <Select
                value={newForm.job_id}
                onValueChange={(v) => setNewForm((p) => ({ ...p, job_id: v }))}
              >
                <SelectTrigger id="new-job">
                  <SelectValue placeholder="Pilih lowongan…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Lamaran Umum (Tanpa Lowongan Spesifik)</SelectItem>
                  {jobs.map((j) => (
                    <SelectItem key={j.id} value={j.id}>
                      {j.title} ({j.department})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new-name">Nama Lengkap *</Label>
                <Input
                  id="new-name"
                  value={newForm.full_name}
                  onChange={(e) => setNewForm((p) => ({ ...p, full_name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-email">Email *</Label>
                <Input
                  id="new-email"
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-phone">No. Telepon / WA</Label>
                <Input
                  id="new-phone"
                  value={newForm.phone}
                  onChange={(e) => setNewForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-exp">Pengalaman (Tahun)</Label>
                <Input
                  id="new-exp"
                  type="number"
                  min={0}
                  max={50}
                  value={newForm.years_experience}
                  onChange={(e) => setNewForm((p) => ({ ...p, years_experience: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-stage">Tahap Awal</Label>
              <Select
                value={newForm.stage}
                onValueChange={(v) => setNewForm((p) => ({ ...p, stage: v as ApplicantStage }))}
              >
                <SelectTrigger id="new-stage">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-notes">Catatan Awal</Label>
              <Textarea
                id="new-notes"
                rows={2}
                value={newForm.notes}
                onChange={(e) => setNewForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={createApplicant.isPending}>
                {createApplicant.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Simpan Pelamar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Applicant Confirmation */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data pelamar "{deleteTarget?.full_name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan dan akan menghapus riwayat seleksi pelamar ini.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTarget && deleteApplicant.mutate(deleteTarget)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
