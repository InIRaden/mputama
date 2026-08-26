import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  MessageSquare,
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { logActivity } from "@/lib/admin-api";

type Applicant = Database["public"]["Tables"]["applicants"]["Row"];
type ApplicantStage = Database["public"]["Enums"]["applicant_stage"];

const STAGES: { value: ApplicantStage; label: string; color: string }[] = [
  { value: "new", label: "Baru", color: "bg-blue-500" },
  { value: "screening", label: "Screening", color: "bg-yellow-500" },
  { value: "interview", label: "Interview", color: "bg-purple-500" },
  { value: "offer", label: "Penawaran", color: "bg-green-500" },
  { value: "hired", label: "Diterima", color: "bg-emerald-600" },
  { value: "rejected", label: "Ditolak", color: "bg-red-500" },
];

export function ATSBoard() {
  const queryClient = useQueryClient();
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [notes, setNotes] = useState("");

  const openDocument = async (path: string) => {
    if (/^https:\/\//i.test(path)) {
      window.open(path, "_blank", "noopener,noreferrer");
      return;
    }
    const popup = window.open("", "_blank");
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(path, 300);
    if (error || !data?.signedUrl) {
      popup?.close();
      toast.error("Dokumen tidak dapat dibuka");
      return;
    }
    if (popup) {
      popup.opener = null;
      popup.location.href = data.signedUrl;
    }
  };

  const { data: applicants, isLoading } = useQuery({
    queryKey: ["applicants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("applicants")
        .select("*, jobs(title)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as (Applicant & { jobs: { title: string } | null })[];
    },
  });

  const moveApplicant = useMutation({
    mutationFn: async ({ id, newStage }: { id: string; newStage: ApplicantStage }) => {
      const { error } = await supabase.from("applicants").update({ stage: newStage }).eq("id", id);

      if (error) throw error;
      await logActivity("update_stage", "applicants", id, `Changed stage to ${newStage}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applicants"] });
      toast.success("Status pelamar berhasil diupdate");
    },
    onError: (error) => {
      toast.error("Gagal update status: " + error.message);
    },
  });

  const updateRating = useMutation({
    mutationFn: async ({ id, rating }: { id: string; rating: number }) => {
      const { error } = await supabase.from("applicants").update({ rating }).eq("id", id);

      if (error) throw error;
      await logActivity("rate", "applicants", id, `Rated ${rating}/5`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applicants"] });
      toast.success("Rating berhasil diupdate");
    },
  });

  const updateNotes = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase.from("applicants").update({ notes }).eq("id", id);

      if (error) throw error;
      await logActivity("add_note", "applicants", id, "Added internal note");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applicants"] });
      toast.success("Catatan berhasil disimpan");
      setSelectedApplicant(null);
      setNotes("");
    },
  });

  const applicantsByStage = STAGES.map((stage) => ({
    ...stage,
    applicants: applicants?.filter((a) => a.stage === stage.value) ?? [],
  }));

  const handleCardClick = (applicant: Applicant) => {
    setSelectedApplicant(applicant);
    setNotes(applicant.notes ?? "");
  };

  const handleStageChange = (applicantId: string, newStage: ApplicantStage) => {
    moveApplicant.mutate({ id: applicantId, newStage });
  };

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading...</div>;
  }

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {applicantsByStage.map((stage) => (
          <div key={stage.value} className="flex-shrink-0 w-80">
            <div className="mb-3 flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${stage.color}`} />
              <h3 className="font-semibold text-sm">{stage.label}</h3>
              <Badge variant="secondary" className="ml-auto">
                {stage.applicants.length}
              </Badge>
            </div>

            <div className="space-y-2">
              {stage.applicants.map((applicant) => (
                <Card
                  key={applicant.id}
                  className="cursor-pointer transition-all hover:shadow-md hover:border-accent"
                  onClick={() => handleCardClick(applicant)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-medium text-sm">{applicant.full_name}</h4>
                      {applicant.rating && (
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`size-3 ${
                                i < applicant.rating!
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {applicant.jobs && (
                      <p className="text-xs text-muted-foreground mb-2">{applicant.jobs.title}</p>
                    )}

                    <div className="space-y-1 text-xs text-muted-foreground">
                      {applicant.email && (
                        <div className="flex items-center gap-1.5 truncate">
                          <Mail className="size-3 flex-shrink-0" />
                          <span className="truncate">{applicant.email}</span>
                        </div>
                      )}
                      {applicant.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="size-3 flex-shrink-0" />
                          <span>{applicant.phone}</span>
                        </div>
                      )}
                      {applicant.years_experience && (
                        <div className="flex items-center gap-1.5">
                          <FileText className="size-3 flex-shrink-0" />
                          <span>{applicant.years_experience} tahun pengalaman</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 pt-2 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {new Date(applicant.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      {applicant.notes && <MessageSquare className="size-3" />}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {stage.applicants.length === 0 && (
                <Card>
                  <CardContent className="p-4 text-center text-sm text-muted-foreground">
                    Tidak ada pelamar
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedApplicant} onOpenChange={() => setSelectedApplicant(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedApplicant?.full_name}</DialogTitle>
            <DialogDescription>Detail kandidat dan riwayat lamaran</DialogDescription>
          </DialogHeader>

          {selectedApplicant && (
            <div className="space-y-4">
              {/* Contact Info */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Informasi Kontak</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="size-4 text-muted-foreground" />
                    <a
                      href={`mailto:${selectedApplicant.email}`}
                      className="text-blue-600 hover:underline"
                    >
                      {selectedApplicant.email}
                    </a>
                  </div>
                  {selectedApplicant.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="size-4 text-muted-foreground" />
                      <a
                        href={`tel:${selectedApplicant.phone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {selectedApplicant.phone}
                      </a>
                    </div>
                  )}
                  {selectedApplicant.linkedin_url && (
                    <div className="flex items-center gap-2">
                      <Linkedin className="size-4 text-muted-foreground" />
                      <a
                        href={selectedApplicant.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        LinkedIn Profile <ExternalLink className="size-3" />
                      </a>
                    </div>
                  )}
                  {selectedApplicant.cv_url && !selectedApplicant.documents && (
                    <div className="flex items-center gap-2">
                      <FileText className="size-4 text-muted-foreground" />
                      <button
                        type="button"
                        onClick={() => void openDocument(selectedApplicant.cv_url!)}
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        Download CV <ExternalLink className="size-3" />
                      </button>
                    </div>
                  )}
                  {selectedApplicant.documents &&
                    typeof selectedApplicant.documents === "object" &&
                    !Array.isArray(selectedApplicant.documents) &&
                    Object.entries(selectedApplicant.documents).map(([label, path]) =>
                      typeof path === "string" && path ? (
                        <div key={label} className="flex items-center gap-2">
                          <FileText className="size-4 text-muted-foreground" />
                          <button
                            type="button"
                            onClick={() => void openDocument(path)}
                            className="flex items-center gap-1 text-blue-600 hover:underline"
                          >
                            {label.replaceAll("_", " ")} <ExternalLink className="size-3" />
                          </button>
                        </div>
                      ) : null,
                    )}
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-muted-foreground" />
                    <span>
                      Melamar:{" "}
                      {new Date(selectedApplicant.created_at).toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Rating</h4>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => updateRating.mutate({ id: selectedApplicant.id, rating })}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`size-6 ${
                          selectedApplicant.rating && rating <= selectedApplicant.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300 hover:text-yellow-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Stage */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Tahap Seleksi</h4>
                <div className="flex flex-wrap gap-2">
                  {STAGES.map((stage) => (
                    <Button
                      key={stage.value}
                      size="sm"
                      variant={selectedApplicant.stage === stage.value ? "default" : "outline"}
                      onClick={() => handleStageChange(selectedApplicant.id, stage.value)}
                      className="flex items-center gap-1"
                    >
                      {stage.label}
                      {selectedApplicant.stage === stage.value && (
                        <ChevronRight className="size-3" />
                      )}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Cover Letter */}
              {selectedApplicant.cover_letter && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Surat Lamaran</h4>
                  <div className="rounded-md border p-3 text-sm whitespace-pre-wrap bg-muted/30">
                    {selectedApplicant.cover_letter}
                  </div>
                </div>
              )}

              {/* Internal Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Catatan Internal (Tidak terlihat oleh pelamar)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tambahkan catatan internal untuk tim rekrutmen..."
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedApplicant(null)}>
              Tutup
            </Button>
            <Button
              onClick={() =>
                selectedApplicant && updateNotes.mutate({ id: selectedApplicant.id, notes })
              }
              disabled={updateNotes.isPending}
            >
              Simpan Catatan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
