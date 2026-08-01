import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { MapPin, Briefcase, Clock, FileText, Calendar } from "lucide-react";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Karir — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content:
          "Bergabung dengan tim profesional MPU. Lowongan engineering, project management, QHSE, dan lainnya.",
      },
      { property: "og:title", content: "Karir di MPU" },
      { property: "og:description", content: "Bangun karier di proyek-proyek strategis nasional." },
    ],
  }),
  component: CareersPage,
});

const DOCUMENT_LABELS: Record<string, { label: string; description: string }> = {
  cv: {
    label: "Curriculum Vitae (CV)",
    description: "Upload CV Anda dalam format PDF",
  },
  cover_letter: {
    label: "Surat Lamaran",
    description: "Ceritakan mengapa Anda tertarik dengan posisi ini",
  },
  portfolio: {
    label: "Portfolio",
    description: "Kumpulan karya atau project yang pernah dikerjakan",
  },
  certificate: {
    label: "Sertifikat",
    description: "Sertifikat keahlian atau pelatihan relevan",
  },
  id_card: {
    label: "KTP",
    description: "Scan KTP yang masih berlaku",
  },
  diploma: {
    label: "Ijazah",
    description: "Ijazah pendidikan terakhir",
  },
  experience_letter: {
    label: "Surat Pengalaman Kerja",
    description: "Surat referensi dari perusahaan sebelumnya",
  },
};

function CareersPage() {
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [applying, setApplying] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    linkedin_url: "",
    years_experience: "",
    cover_letter_text: "",
    documents: {} as Record<string, string>,
  });

  // Fetch active jobs from database
  const { data: jobs, isLoading } = useQuery({
    queryKey: ["jobs-public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("status", "published")
        .order("posted_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);

    try {
      if (!selectedJob) throw new Error("Job not selected");

      // Validate required documents
      const requiredDocs = selectedJob.required_documents || [];
      const missingDocs = requiredDocs.filter((doc: string) => !formData.documents[doc]);

      if (missingDocs.length > 0) {
        throw new Error(
          `Dokumen berikut wajib diupload: ${missingDocs
            .map((doc: string) => DOCUMENT_LABELS[doc]?.label || doc)
            .join(", ")}`,
        );
      }

      // Submit application
      const { error } = await supabase.from("applicants").insert({
        job_id: selectedJob.id,
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone || null,
        linkedin_url: formData.linkedin_url || null,
        years_experience: formData.years_experience ? parseInt(formData.years_experience) : null,
        cover_letter: formData.cover_letter_text || null,
        documents: formData.documents,
        stage: "new",
      });

      if (error) throw error;

      toast.success("Lamaran berhasil terkirim!");
      toast.info("Tim HR kami akan menghubungi Anda segera");

      // Reset form
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        linkedin_url: "",
        years_experience: "",
        cover_letter_text: "",
        documents: {},
      });
      setSelectedJob(null);
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error instanceof Error ? error.message : "Gagal mengirim lamaran");
    } finally {
      setApplying(false);
    }
  };

  const handleDocumentChange = (docType: string, url: string) => {
    setFormData((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [docType]: url,
      },
    }));
  };

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Karir"
        title="Bangun karier di proyek strategis nasional."
        description="Kami mencari profesional yang berani membangun, berinovasi, dan menjunjung tinggi mutu serta keselamatan."
      />

      <section className="section-y">
        <div className="container-page">
          <div className="flex items-end justify-between">
            <div>
              <span className="eyebrow">Lowongan Aktif</span>
              <h2 className="mt-3 text-3xl font-bold">
                {isLoading ? "..." : `${jobs?.length || 0} posisi terbuka`}
              </h2>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-8 space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 w-1/3 bg-muted rounded" />
                    <div className="mt-2 h-4 w-2/3 bg-muted rounded" />
                    <div className="mt-4 h-4 w-1/2 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : jobs && jobs.length > 0 ? (
            <div className="mt-8 space-y-3">
              {jobs.map((job) => (
                <Card key={job.id} className="border-border/60 transition hover:border-accent">
                  <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="border-accent text-accent">
                          {job.department}
                        </Badge>
                        <Badge variant="secondary">{job.employment_type}</Badge>
                      </div>
                      <h3 className="mt-2 text-lg font-bold">{job.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {job.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="size-3.5" />
                          {job.department}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5" />
                          Diposting{" "}
                          {new Date(job.posted_at).toLocaleDateString("id-ID", {
                            dateStyle: "medium",
                          })}
                        </span>
                        {job.closes_at && new Date(job.closes_at) > new Date() && (
                          <span className="inline-flex items-center gap-1 text-orange-600">
                            <Clock className="size-3.5" />
                            Ditutup{" "}
                            {new Date(job.closes_at).toLocaleDateString("id-ID", {
                              dateStyle: "short",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      onClick={() => setSelectedJob(job)}
                      className="bg-accent text-accent-foreground hover:bg-accent/90 md:shrink-0"
                    >
                      Lamar Sekarang
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="mt-8 text-center py-12">
              <p className="text-muted-foreground">
                Saat ini tidak ada lowongan aktif. Silakan cek kembali nanti.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section-y bg-surface">
        <div className="container-page">
          <div className="max-w-2xl">
            <span className="eyebrow">Mengapa MPU</span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Tempat berkarya bagi profesional terbaik.
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Proyek Berskala Nasional",
                desc: "Terlibat dalam proyek tol, EPC, dan gedung pencakar langit.",
              },
              {
                title: "Pengembangan SDM",
                desc: "Sertifikasi profesional, training internal, dan jenjang karir jelas.",
              },
              {
                title: "Kultur Keselamatan",
                desc: "QHSE sebagai prioritas — zero harm budaya kerja kami.",
              },
            ].map((x) => (
              <Card key={x.title} className="border-border/60">
                <CardContent className="p-7">
                  <h3 className="text-lg font-bold">{x.title}</h3>
                  <p className="mt-2 text-muted-foreground">{x.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Application Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lamar: {selectedJob?.title}</DialogTitle>
            <DialogDescription>
              {selectedJob?.department} • {selectedJob?.location}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-sm">Informasi Pribadi</h3>

              <div className="space-y-2">
                <Label htmlFor="full_name">
                  Nama Lengkap <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      full_name: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">No. Telepon</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+62812345678"
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="linkedin_url">LinkedIn URL</Label>
                  <Input
                    id="linkedin_url"
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={formData.linkedin_url}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        linkedin_url: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="years_experience">Pengalaman (tahun)</Label>
                  <Input
                    id="years_experience"
                    type="number"
                    min="0"
                    max="50"
                    value={formData.years_experience}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        years_experience: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cover_letter_text">Surat Lamaran</Label>
                <Textarea
                  id="cover_letter_text"
                  rows={4}
                  placeholder="Ceritakan mengapa Anda tertarik dengan posisi ini dan apa yang membuat Anda kandidat yang tepat..."
                  value={formData.cover_letter_text}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      cover_letter_text: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {/* Documents Upload */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-sm">Dokumen Pendukung</h3>
                {selectedJob?.document_instructions && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedJob.document_instructions}
                  </p>
                )}
              </div>

              {selectedJob?.required_documents?.map((docType: string) => {
                const docInfo = DOCUMENT_LABELS[docType] || {
                  label: docType,
                  description: `Upload ${docType}`,
                };

                return (
                  <DocumentUploader
                    key={docType}
                    documentType={docType}
                    label={docInfo.label}
                    description={docInfo.description}
                    required={true}
                    accept=".pdf,.doc,.docx"
                    maxSize={5}
                    value={formData.documents[docType]}
                    onChange={(url) => handleDocumentChange(docType, url)}
                  />
                );
              })}
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedJob(null)}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={applying}
                className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {applying ? "Mengirim..." : "Kirim Lamaran"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
