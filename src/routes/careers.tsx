import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  ShieldCheck,
  BookOpen,
  Users,
  Search,
  CheckCircle2,
  FileText,
  ArrowRight,
  Send,
  Loader2,
} from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DocumentUploader } from "@/components/site/DocumentUploader";
import { RichContent } from "@/components/site/RichContent";
import { toast } from "sonner";
import { listJobs, submitJobApplication, type JobRow } from "@/lib/content.functions";
import { ContentImage } from "@/components/site/ContentImage";
import { careersTrainingImage } from "@/lib/content-visuals";

export const Route = createFileRoute("/careers")({
  loader: () => listJobs(),
  component: CareersPage,
});

const DOCUMENT_META: Record<string, { label: string; description: string; accept: string }> = {
  cv: {
    label: "Curriculum Vitae (CV)",
    description: "Unggah CV terbaru Anda dalam format PDF atau DOC/DOCX",
    accept: ".pdf,.doc,.docx",
  },
  cover_letter: {
    label: "Surat Lamaran (Opsional jika sudah menulis di kolom atas)",
    description: "Anda dapat mengunggah file surat lamaran atau menuliskannya langsung di atas",
    accept: ".pdf,.doc,.docx",
  },
  portfolio: {
    label: "Portfolio",
    description: "Kumpulan proyek atau karya yang relevan (PDF / gambar)",
    accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp",
  },
  certificate: {
    label: "Sertifikat Keahlian",
    description: "Sertifikat pelatihan, K3, atau kompetensi terkait (PDF / foto)",
    accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp",
  },
  id_card: {
    label: "KTP",
    description: "Foto atau scan KTP yang masih berlaku (PDF / JPG / PNG)",
    accept: ".pdf,.jpg,.jpeg,.png,.webp",
  },
  diploma: {
    label: "Ijazah",
    description: "Scan atau foto ijazah pendidikan terakhir (PDF / JPG / PNG)",
    accept: ".pdf,.jpg,.jpeg,.png,.webp",
  },
  experience_letter: {
    label: "Surat Pengalaman Kerja",
    description: "Paklaring atau referensi kerja sebelumnya (PDF / foto)",
    accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp",
  },
};

function stripHtmlPreview(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const EMPTY_FORM = {
  full_name: "",
  email: "",
  phone: "",
  linkedin_url: "",
  years_experience: "",
  cover_letter_text: "",
  documents: {} as Record<string, string>,
};

function CareersPage() {
  const jobs = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("Semua");
  const [detailJob, setDetailJob] = useState<JobRow | null>(null);
  const [applyJob, setApplyJob] = useState<JobRow | null>(null);
  const [applying, setApplying] = useState(false);
  const [submittedJobTitle, setSubmittedJobTitle] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const departments = useMemo(
    () => ["Semua", ...new Set(jobs.map((j) => j.department).filter(Boolean))],
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (deptFilter !== "Semua" && job.department !== deptFilter) return false;
      if (!q) return true;
      return `${job.title} ${job.department} ${job.location} ${job.employment_type} ${stripHtmlPreview(job.description)}`
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, search, deptFilter]);

  const openApplyModal = (job: JobRow) => {
    setDetailJob(null);
    setSubmittedJobTitle(null);
    setFormData(EMPTY_FORM);
    setApplyJob(job);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyJob) return;
    setApplying(true);

    try {
      const requiredDocs = Array.isArray(applyJob.required_documents)
        ? applyJob.required_documents
        : [];
      const missingDocs = requiredDocs.filter((doc) => {
        if (doc === "cover_letter") {
          return !formData.documents.cover_letter && !formData.cover_letter_text.trim();
        }
        return !formData.documents[doc];
      });

      if (missingDocs.length > 0) {
        throw new Error(
          `Dokumen wajib belum lengkap: ${missingDocs
            .map((doc) => DOCUMENT_META[doc]?.label.split(" (")[0] || doc)
            .join(", ")}`,
        );
      }

      const res = await submitJobApplication({
        data: {
          job_id: applyJob.id,
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone || undefined,
          linkedin_url: formData.linkedin_url || undefined,
          years_experience: formData.years_experience
            ? parseInt(formData.years_experience, 10)
            : undefined,
          cover_letter: formData.cover_letter_text || undefined,
          documents: formData.documents,
        },
      });

      toast.success("Lamaran berhasil terkirim!", { description: res.message });
      setSubmittedJobTitle(applyJob.title);
      setFormData(EMPTY_FORM);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim lamaran");
    } finally {
      setApplying(false);
    }
  };

  const handleDocumentChange = (docType: string, path: string) => {
    setFormData((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [docType]: path,
      },
    }));
  };

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Karir"
        title="Bertumbuh bersama budaya kerja yang aman dan profesional."
        description="Jelajahi posisi terbuka resmi PT Mahesa Pilar Utama dan kirimkan lamaran Anda secara langsung melalui portal rekrutmen kami."
      />

      <section className="section-y bg-surface">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
          <ContentImage
            src={careersTrainingImage}
            alt="Ilustrasi pembelajaran dan kerja sama tim"
            width={1280}
            height={800}
            className="aspect-[16/10] w-full rounded-xl object-cover shadow-[var(--shadow-card)]"
          />
          <div>
            <span className="eyebrow">Budaya yang Kami Bangun</span>
            <h2 className="mt-3 text-3xl font-bold">Prinsip kerja untuk tumbuh bersama.</h2>
            <div className="mt-7 grid gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Keselamatan",
                  text: "Menempatkan keselamatan sebagai dasar perencanaan dan pelaksanaan pekerjaan.",
                },
                {
                  icon: BookOpen,
                  title: "Pembelajaran",
                  text: "Mendorong peningkatan kompetensi sesuai kebutuhan peran dan perkembangan teknologi.",
                },
                {
                  icon: Users,
                  title: "Kolaborasi",
                  text: "Membangun komunikasi yang jelas, saling menghargai, dan bertanggung jawab.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="flex gap-4 rounded-xl border border-border/70 bg-background p-4 shadow-2xs"
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Icon className="size-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow">Lowongan Aktif</span>
              <h2 className="mt-3 text-3xl font-bold">
                {jobs.length > 0 ? `${jobs.length} posisi terbuka` : "Lowongan Pekerjaan"}
              </h2>
            </div>

            {jobs.length > 0 && (
              <div className="relative md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari posisi atau lokasi…"
                  className="pl-9"
                />
              </div>
            )}
          </div>

          {departments.length > 2 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDeptFilter(dept)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    deptFilter === dept
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-accent hover:text-foreground"
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          )}

          {filteredJobs.length > 0 ? (
            <div className="mt-8 space-y-4">
              {filteredJobs.map((job) => {
                const previewText = stripHtmlPreview(job.description);
                const reqDocs = Array.isArray(job.required_documents) ? job.required_documents : [];

                return (
                  <Card
                    key={job.id}
                    className="border-border/70 transition-all hover:border-accent hover:shadow-[var(--shadow-card)]"
                  >
                    <CardContent className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="border-accent text-accent">
                            {job.department}
                          </Badge>
                          <Badge variant="secondary">{job.employment_type}</Badge>
                          {reqDocs.length > 0 && (
                            <Badge variant="secondary" className="bg-muted text-muted-foreground">
                              <FileText className="mr-1 size-3" /> {reqDocs.length} dokumen syarat
                            </Badge>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-xl font-bold text-foreground">{job.title}</h3>
                        {previewText && (
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                            {previewText}
                          </p>
                        )}
                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-3.5 text-accent" />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Briefcase className="size-3.5 text-accent" />
                            {job.department}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-accent" />
                            Diposting{" "}
                            {new Date(job.posted_at).toLocaleDateString("id-ID", {
                              dateStyle: "medium",
                            })}
                          </span>
                          {job.closes_at && (
                            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                              <Clock className="size-3.5" />
                              Batas lamaran{" "}
                              {new Date(job.closes_at).toLocaleDateString("id-ID", {
                                dateStyle: "medium",
                              })}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 md:shrink-0">
                        <Button variant="outline" onClick={() => setDetailJob(job)}>
                          Lihat Detail
                        </Button>
                        <Button
                          onClick={() => openApplyModal(job)}
                          className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                        >
                          Lamar Sekarang <ArrowRight className="ml-1.5 size-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed border-border bg-surface px-6 py-16 text-center">
              <Briefcase className="mx-auto size-10 text-muted-foreground/40" />
              <p className="mt-3 font-semibold text-foreground">
                {jobs.length === 0
                  ? "Belum ada lowongan terbuka saat ini"
                  : "Tidak ada lowongan yang sesuai pencarian Anda"}
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                Informasi rekrutmen resmi akan segera dipublikasikan di halaman ini ketika posisi
                baru tersedia.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Job Detail Dialog */}
      <Dialog open={Boolean(detailJob)} onOpenChange={(o) => !o && setDetailJob(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {detailJob && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="border-accent text-accent">
                    {detailJob.department}
                  </Badge>
                  <Badge variant="secondary">{detailJob.employment_type}</Badge>
                </div>
                <DialogTitle className="pt-2 text-2xl">{detailJob.title}</DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-accent" /> {detailJob.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5 text-accent" /> Diposting{" "}
                    {new Date(detailJob.posted_at).toLocaleDateString("id-ID", {
                      dateStyle: "long",
                    })}
                  </span>
                  {detailJob.closes_at && (
                    <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                      <Clock className="size-3.5" /> Batas{" "}
                      {new Date(detailJob.closes_at).toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-2">
                {detailJob.description && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-primary">
                      Deskripsi Pekerjaan
                    </h4>
                    <RichContent
                      value={detailJob.description}
                      className="mt-2.5 text-sm leading-relaxed text-muted-foreground"
                    />
                  </div>
                )}

                {detailJob.requirements && (
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-primary">
                      Persyaratan &amp; Kualifikasi
                    </h4>
                    <RichContent
                      value={detailJob.requirements}
                      className="mt-2.5 text-sm leading-relaxed text-muted-foreground"
                    />
                  </div>
                )}

                {Array.isArray(detailJob.required_documents) &&
                  detailJob.required_documents.length > 0 && (
                    <div className="rounded-xl border border-border/70 bg-surface p-4">
                      <h4 className="text-sm font-bold text-foreground">Dokumen yang Diperlukan</h4>
                      {detailJob.document_instructions && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {detailJob.document_instructions}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {detailJob.required_documents.map((doc) => (
                          <Badge key={doc} variant="secondary">
                            <CheckCircle2 className="mr-1 size-3 text-accent" />
                            {DOCUMENT_META[doc]?.label.split(" (")[0] || doc}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <Button variant="outline" onClick={() => setDetailJob(null)}>
                  Tutup
                </Button>
                <Button
                  onClick={() => openApplyModal(detailJob)}
                  className="bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                >
                  Lamar Posisi Ini <ArrowRight className="ml-1.5 size-4" />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Application Form Dialog */}
      <Dialog
        open={Boolean(applyJob)}
        onOpenChange={(o) => {
          if (!o) {
            setApplyJob(null);
            setSubmittedJobTitle(null);
          }
        }}
      >
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          {submittedJobTitle ? (
            <div className="py-8 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="size-8" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-foreground">Lamaran Berhasil Terkirim</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Terima kasih telah melamar posisi <strong>{submittedJobTitle}</strong>. Data dan
                dokumen Anda telah masuk ke sistem rekrutmen HR PT Mahesa Pilar Utama.
              </p>
              <Button
                className="mt-6 bg-primary text-primary-foreground"
                onClick={() => {
                  setApplyJob(null);
                  setSubmittedJobTitle(null);
                }}
              >
                Kembali ke Daftar Lowongan
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Lamar: {applyJob?.title}</DialogTitle>
                <DialogDescription>
                  {applyJob?.department} · {applyJob?.location} · {applyJob?.employment_type}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                    1. Informasi Pribadi
                  </h3>

                  <div className="space-y-1.5">
                    <Label htmlFor="full_name">
                      Nama Lengkap <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, full_name: e.target.value }))
                      }
                      placeholder="Nama lengkap sesuai KTP"
                      required
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="email">
                        Email Aktif <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, email: e.target.value }))
                        }
                        placeholder="nama@email.com"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="phone">
                        No. WhatsApp / Telepon <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+62 812-3456-7890"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="linkedin_url">LinkedIn / Portfolio URL (Opsional)</Label>
                      <Input
                        id="linkedin_url"
                        type="url"
                        placeholder="https://linkedin.com/in/username"
                        value={formData.linkedin_url}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, linkedin_url: e.target.value }))
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="years_experience">Pengalaman Kerja (Tahun)</Label>
                      <Input
                        id="years_experience"
                        type="number"
                        min="0"
                        max="50"
                        placeholder="0"
                        value={formData.years_experience}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, years_experience: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="cover_letter_text">Ringkasan Diri / Surat Lamaran</Label>
                    <Textarea
                      id="cover_letter_text"
                      rows={4}
                      placeholder="Ceritakan pengalaman relevan Anda dan alasan tertarik bergabung dengan PT Mahesa Pilar Utama…"
                      value={formData.cover_letter_text}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, cover_letter_text: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {Array.isArray(applyJob?.required_documents) &&
                  applyJob.required_documents.length > 0 && (
                    <div className="space-y-4 border-t pt-5">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                          2. Unggah Dokumen Pendukung
                        </h3>
                        {applyJob.document_instructions && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {applyJob.document_instructions}
                          </p>
                        )}
                      </div>

                      {applyJob.required_documents.map((docType) => {
                        const docInfo = DOCUMENT_META[docType] || {
                          label: docType,
                          description: `Unggah berkas ${docType}`,
                          accept: ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp",
                        };
                        const isCoverLetterWithText =
                          docType === "cover_letter" &&
                          formData.cover_letter_text.trim().length > 0;

                        return (
                          <DocumentUploader
                            key={docType}
                            documentType={docType}
                            label={docInfo.label}
                            description={docInfo.description}
                            required={!isCoverLetterWithText}
                            accept={docInfo.accept}
                            maxSize={10}
                            value={formData.documents[docType]}
                            onChange={(path) => handleDocumentChange(docType, path)}
                          />
                        );
                      })}
                    </div>
                  )}

                <div className="flex gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setApplyJob(null)}
                    className="flex-1"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={applying}
                    className="flex-1 bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                  >
                    {applying ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" /> Mengirim Lamaran…
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 size-4" /> Kirim Lamaran
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
