import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileCheck2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import { logActivity, slugify } from "@/lib/admin-api";
import { PageTitle } from "@/components/admin/AdminShell";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { StatusBadge } from "@/components/admin/ResourceManager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
  DialogFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin/jobs")({ component: JobsAdminPage });

type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
type ContentStatus = Database["public"]["Enums"]["content_status"];

const DOCUMENT_OPTIONS = [
  { value: "cv", label: "CV / Resume" },
  { value: "cover_letter", label: "Surat Lamaran" },
  { value: "portfolio", label: "Portfolio" },
  { value: "certificate", label: "Sertifikat Keahlian" },
  { value: "id_card", label: "KTP" },
  { value: "diploma", label: "Ijazah" },
  { value: "experience_letter", label: "Surat Pengalaman Kerja" },
];

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

type JobFormState = {
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: string;
  posted_at: string;
  closes_at: string;
  description: string;
  requirements: string;
  required_documents: string[];
  document_instructions: string;
  status: ContentStatus;
};

function makeEmptyForm(): JobFormState {
  return {
    title: "",
    slug: "",
    department: "",
    location: "Jakarta",
    employment_type: "Full-time",
    posted_at: new Date().toISOString().slice(0, 10),
    closes_at: "",
    description: "",
    requirements: "",
    required_documents: ["cv"],
    document_instructions: "",
    status: "published",
  };
}

function isClosed(closesAt: string | null): boolean {
  if (!closesAt) return false;
  const parsed = new Date(closesAt);
  if (Number.isNaN(parsed.getTime())) return false;
  if (parsed.getUTCHours() === 0 && parsed.getUTCMinutes() === 0 && parsed.getUTCSeconds() === 0) {
    parsed.setUTCHours(23, 59, 59, 999);
  }
  return parsed.getTime() < Date.now();
}

function JobsAdminPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobRow | null>(null);
  const [form, setForm] = useState<JobFormState>(makeEmptyForm);

  const { data: jobsData, isLoading } = useQuery({
    queryKey: ["admin", "jobs"],
    queryFn: async () => {
      const [jobsRes, applicantsRes] = await Promise.all([
        supabase.from("jobs").select("*").order("posted_at", { ascending: false }),
        supabase.from("applicants").select("id, job_id"),
      ]);
      if (jobsRes.error) throw jobsRes.error;
      const counts: Record<string, number> = {};
      for (const app of applicantsRes.data ?? []) {
        if (app.job_id) counts[app.job_id] = (counts[app.job_id] || 0) + 1;
      }
      return {
        jobs: (jobsRes.data ?? []) as JobRow[],
        applicantCounts: counts,
        totalApplicants: (applicantsRes.data ?? []).length,
      };
    },
  });

  const jobs = useMemo(() => jobsData?.jobs ?? [], [jobsData?.jobs]);
  const applicantCounts = useMemo(
    () => jobsData?.applicantCounts ?? {},
    [jobsData?.applicantCounts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      if (!q) return true;
      return `${job.title} ${job.department} ${job.location} ${job.employment_type}`
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, search, statusFilter]);

  const stats = useMemo(() => {
    const published = jobs.filter((j) => j.status === "published" && !isClosed(j.closes_at)).length;
    const draft = jobs.filter((j) => j.status === "draft").length;
    return {
      total: jobs.length,
      published,
      draft,
      totalApplicants: jobsData?.totalApplicants ?? 0,
    };
  }, [jobs, jobsData?.totalApplicants]);

  const saveJob = useMutation({
    mutationFn: async (state: JobFormState) => {
      const title = state.title.trim();
      const department = state.department.trim();
      const location = state.location.trim();
      if (!title || !department || !location) {
        throw new Error("Posisi, departemen, dan lokasi wajib diisi.");
      }

      const rawSlug = slugify(state.slug.trim() || title) || `lowongan-${Date.now()}`;
      const slugTaken = jobs.some((j) => j.slug === rawSlug && j.id !== editingJob?.id);
      const finalSlug = slugTaken ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;

      const postedIso = state.posted_at
        ? new Date(`${state.posted_at}T00:00:00.000Z`).toISOString()
        : new Date().toISOString();
      const closesIso = state.closes_at.trim()
        ? new Date(`${state.closes_at.trim()}T23:59:59.000Z`).toISOString()
        : null;

      const payload = {
        title,
        slug: finalSlug,
        department,
        location,
        employment_type: state.employment_type || "Full-time",
        posted_at: postedIso,
        closes_at: closesIso,
        description: state.description.trim() || `<p>${title} — ${department}</p>`,
        requirements: state.requirements.trim() || "",
        required_documents: state.required_documents as unknown as Json,
        document_instructions: state.document_instructions.trim() || null,
        status: state.status,
      };

      if (editingJob) {
        const { error } = await supabase.from("jobs").update(payload).eq("id", editingJob.id);
        if (error) throw error;
        await logActivity("update", "jobs", editingJob.id, `Perbarui lowongan: ${title}`);
      } else {
        const { data, error } = await supabase.from("jobs").insert(payload).select("id").single();
        if (error) throw error;
        await logActivity("create", "jobs", data.id, `Buat lowongan: ${title}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-stats"] });
      toast.success(
        editingJob
          ? "Lowongan berhasil diperbarui"
          : "Lowongan berhasil ditambahkan dan siap tayang di halaman Karir",
      );
      setDialogOpen(false);
      setEditingJob(null);
      setForm(makeEmptyForm());
    },
    onError: (err: Error) => {
      toast.error(err.message || "Gagal menyimpan lowongan");
    },
  });

  const toggleStatus = useMutation({
    mutationFn: async ({ job, nextStatus }: { job: JobRow; nextStatus: ContentStatus }) => {
      const { error } = await supabase.from("jobs").update({ status: nextStatus }).eq("id", job.id);
      if (error) throw error;
      await logActivity("update", "jobs", job.id, `Ubah status ${job.title} menjadi ${nextStatus}`);
    },
    onSuccess: (_, { nextStatus }) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-stats"] });
      toast.success(
        nextStatus === "published"
          ? "Lowongan sekarang tayang di halaman Karir"
          : "Lowongan dipindahkan ke Draft",
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteJob = useMutation({
    mutationFn: async (job: JobRow) => {
      const { error } = await supabase.from("jobs").delete().eq("id", job.id);
      if (error) throw error;
      await logActivity("delete", "jobs", job.id, `Hapus lowongan: ${job.title}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-stats"] });
      toast.success("Lowongan berhasil dihapus");
      setDeleteTarget(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const openCreate = () => {
    setEditingJob(null);
    setForm(makeEmptyForm());
    setDialogOpen(true);
  };

  const openEdit = (job: JobRow) => {
    setEditingJob(job);
    setForm({
      title: job.title,
      slug: job.slug,
      department: job.department,
      location: job.location,
      employment_type: job.employment_type,
      posted_at: job.posted_at ? job.posted_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
      closes_at: job.closes_at ? job.closes_at.slice(0, 10) : "",
      description: job.description || "",
      requirements: job.requirements || "",
      required_documents: Array.isArray(job.required_documents)
        ? (job.required_documents as string[])
        : [],
      document_instructions: job.document_instructions || "",
      status: job.status,
    });
    setDialogOpen(true);
  };

  const openDuplicate = (job: JobRow) => {
    setEditingJob(null);
    setForm({
      title: `${job.title} (Salinan)`,
      slug: "",
      department: job.department,
      location: job.location,
      employment_type: job.employment_type,
      posted_at: new Date().toISOString().slice(0, 10),
      closes_at: "",
      description: job.description || "",
      requirements: job.requirements || "",
      required_documents: Array.isArray(job.required_documents)
        ? (job.required_documents as string[])
        : ["cv"],
      document_instructions: job.document_instructions || "",
      status: "draft",
    });
    setDialogOpen(true);
  };

  const toggleDoc = (value: string) => {
    setForm((prev) => ({
      ...prev,
      required_documents: prev.required_documents.includes(value)
        ? prev.required_documents.filter((d) => d !== value)
        : [...prev.required_documents, value],
    }));
  };

  return (
    <div className="space-y-6">
      <PageTitle
        title="Lowongan Kerja"
        description="Kelola posisi terbuka yang tampil di halaman Karir beserta syarat dokumen pelamar."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/careers">
                <ExternalLink className="mr-1.5 size-4" /> Lihat Halaman Karir
              </Link>
            </Button>
            <Button
              onClick={openCreate}
              className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
            >
              <Plus className="mr-1.5 size-4" /> Tambah Lowongan
            </Button>
          </div>
        }
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="border-border/70">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
              <Briefcase className="size-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Total Lowongan</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.published}</div>
              <div className="text-xs text-muted-foreground">Sedang Tayang</div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid size-10 place-items-center rounded-lg bg-amber-500/10 text-amber-600">
              <Clock className="size-5" />
            </div>
            <div>
              <div className="text-2xl font-bold">{stats.draft}</div>
              <div className="text-xs text-muted-foreground">Draft</div>
            </div>
          </CardContent>
        </Card>
        <Link to="/admin/applicants" className="block">
          <Card className="border-border/70 transition-all hover:border-accent hover:shadow-sm">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="grid size-10 place-items-center rounded-lg bg-blue-500/10 text-blue-600">
                <Users className="size-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalApplicants}</div>
                <div className="text-xs text-muted-foreground">Total Pelamar (ATS)</div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-xl border border-border/70 bg-background shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 border-b bg-muted/20 p-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari posisi, departemen, atau lokasi…"
              className="h-9 pl-9 pr-8"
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
          <div className="flex flex-wrap gap-1">
            {(
              [
                { value: "all", label: "Semua" },
                { value: "published", label: "Terbit" },
                { value: "draft", label: "Draft" },
                { value: "archived", label: "Arsip" },
              ] as const
            ).map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={statusFilter === opt.value ? "default" : "outline"}
                className="h-8 text-xs"
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Posisi</TableHead>
                <TableHead>Departemen &amp; Lokasi</TableHead>
                <TableHead>Dokumen Wajib</TableHead>
                <TableHead>Pelamar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Loader2 className="mx-auto size-5 animate-spin" />
                    <span className="mt-2 block text-xs">Memuat lowongan…</span>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-14 text-center">
                    <Briefcase className="mx-auto size-9 text-muted-foreground/40" />
                    <p className="mt-3 text-sm font-medium text-foreground">
                      {jobs.length === 0
                        ? "Belum ada lowongan kerja yang dibuat"
                        : "Tidak ada lowongan yang cocok dengan filter"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Tambahkan lowongan berstatus Terbit agar langsung tampil di halaman Karir.
                    </p>
                    {jobs.length === 0 && (
                      <Button onClick={openCreate} size="sm" className="mt-4">
                        <Plus className="mr-1.5 size-4" /> Buat Lowongan Pertama
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((job) => {
                  const docs = Array.isArray(job.required_documents)
                    ? (job.required_documents as string[])
                    : [];
                  const expired = isClosed(job.closes_at);
                  const appCount = applicantCounts[job.id] ?? 0;

                  return (
                    <TableRow key={job.id}>
                      <TableCell>
                        <div className="font-semibold text-foreground">{job.title}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="secondary" className="h-5 text-[10px]">
                            {job.employment_type}
                          </Badge>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3" />
                            {new Date(job.posted_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          {job.closes_at && (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                expired ? "font-medium text-destructive" : ""
                              }`}
                            >
                              · Tutup{" "}
                              {new Date(job.closes_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                              {expired && " (Berakhir)"}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{job.department}</div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3" /> {job.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        {docs.length === 0 ? (
                          <span className="text-xs text-muted-foreground">Opsional</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {docs.slice(0, 2).map((doc) => (
                              <Badge key={doc} variant="outline" className="text-[11px]">
                                {DOCUMENT_OPTIONS.find((o) => o.value === doc)?.label || doc}
                              </Badge>
                            ))}
                            {docs.length > 2 && (
                              <Badge variant="outline" className="text-[11px]">
                                +{docs.length - 2}
                              </Badge>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link
                          to="/admin/applicants"
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-primary"
                        >
                          <Users className="size-3 text-accent" />
                          {appCount} pelamar
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={job.status} />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                            disabled={toggleStatus.isPending}
                            onClick={() =>
                              toggleStatus.mutate({
                                job,
                                nextStatus: job.status === "published" ? "draft" : "published",
                              })
                            }
                          >
                            {job.status === "published" ? "Jadikan Draft" : "Terbitkan"}
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => openEdit(job)}
                            title="Ubah lowongan"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => openDuplicate(job)}
                            title="Duplikat lowongan"
                          >
                            <Copy className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(job)}
                            title="Hapus lowongan"
                          >
                            <Trash2 className="size-4" />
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

      {/* Create / Edit Job Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingJob ? "Ubah Lowongan Kerja" : "Tambah Lowongan Baru"}</DialogTitle>
            <DialogDescription>
              Lowongan berstatus <strong>Terbit</strong> langsung tayang di halaman Karir publik dan
              bisa langsung dilamar kandidat.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveJob.mutate(form);
            }}
            className="space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="job-title">
                  Nama Posisi <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="job-title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      slug: editingJob ? prev.slug : slugify(e.target.value),
                    }))
                  }
                  placeholder="Contoh: Teknisi Instalasi Listrik"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-slug">Slug URL (otomatis)</Label>
                <Input
                  id="job-slug"
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="teknisi-instalasi-listrik"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-dept">
                  Departemen <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="job-dept"
                  value={form.department}
                  onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                  placeholder="Contoh: Engineering / Operasional"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-loc">
                  Lokasi Kerja <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="job-loc"
                  value={form.location}
                  onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="Contoh: Jakarta Barat / Site Proyek"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-type">Tipe Pekerjaan</Label>
                <Select
                  value={form.employment_type}
                  onValueChange={(v) => setForm((prev) => ({ ...prev, employment_type: v }))}
                >
                  <SelectTrigger id="job-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLOYMENT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-status">Status Tayang</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    setForm((prev) => ({ ...prev, status: v as ContentStatus }))
                  }
                >
                  <SelectTrigger id="job-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Terbit (Tampil di Halaman Karir)</SelectItem>
                    <SelectItem value="draft">Draft (Belum Tayang)</SelectItem>
                    <SelectItem value="archived">Arsip (Ditutup)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-posted">Tanggal Posting</Label>
                <Input
                  id="job-posted"
                  type="date"
                  value={form.posted_at}
                  onChange={(e) => setForm((prev) => ({ ...prev, posted_at: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="job-closes">Batas Lamaran (Opsional)</Label>
                <Input
                  id="job-closes"
                  type="date"
                  value={form.closes_at}
                  onChange={(e) => setForm((prev) => ({ ...prev, closes_at: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Deskripsi Pekerjaan &amp; Tanggung Jawab</Label>
              <RichTextEditor
                value={form.description}
                onChange={(html) => setForm((prev) => ({ ...prev, description: html }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Persyaratan &amp; Kualifikasi</Label>
              <RichTextEditor
                value={form.requirements}
                onChange={(html) => setForm((prev) => ({ ...prev, requirements: html }))}
              />
            </div>

            <div className="space-y-2 rounded-xl border border-border/70 bg-surface p-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="size-4 text-accent" />
                <Label className="text-sm font-semibold">Dokumen Wajib Diupload Pelamar</Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Pilih berkas yang harus diunggah kandidat (mendukung PDF, DOC/DOCX, serta foto
                JPG/PNG untuk KTP/Ijazah/Sertifikat hingga 10MB).
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {DOCUMENT_OPTIONS.map((opt) => {
                  const selected = form.required_documents.includes(opt.value);
                  return (
                    <Button
                      key={opt.value}
                      type="button"
                      size="sm"
                      variant={selected ? "default" : "outline"}
                      onClick={() => toggleDoc(opt.value)}
                      className="h-8 text-xs"
                    >
                      {opt.label}
                    </Button>
                  );
                })}
              </div>
              <div className="pt-2">
                <Label htmlFor="doc-inst" className="text-xs">
                  Instruksi Tambahan Dokumen (Opsional)
                </Label>
                <Textarea
                  id="doc-inst"
                  value={form.document_instructions}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, document_instructions: e.target.value }))
                  }
                  placeholder="Contoh: Gabungkan sertifikat K3/keahlian listrik dalam 1 PDF jika lebih dari satu."
                  rows={2}
                  className="mt-1.5"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saveJob.isPending}
                className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
              >
                {saveJob.isPending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" /> Menyimpan…
                  </>
                ) : editingJob ? (
                  "Simpan Perubahan"
                ) : (
                  <>
                    <Eye className="mr-2 size-4" /> Simpan Lowongan
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus lowongan "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Lowongan akan dihapus dari halaman Karir. Data pelamar yang sudah masuk akan tetap
              tersimpan aman di ATS.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTarget && deleteJob.mutate(deleteTarget)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
