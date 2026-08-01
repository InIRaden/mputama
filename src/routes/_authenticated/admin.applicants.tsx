import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/applicants")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="applicants"
      title="Pelamar (ATS)"
      description="Kelola pipeline seleksi kandidat."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={true}
      columns={[
        { name: "full_name", label: "Nama" },
        { name: "email", label: "Email" },
        { name: "stage", label: "Tahap" },
        { name: "rating", label: "Rating" },
        { name: "created_at", label: "Masuk", render: (r) => new Date(String(r["created_at"])).toLocaleDateString("id-ID") },
      ]}
      fields={[
        { name: "full_name", label: "Nama", type: "text", required: true },
        { name: "email", label: "Email", type: "text", required: true },
        { name: "phone", label: "Telepon", type: "text" },
        { name: "linkedin_url", label: "LinkedIn", type: "text" },
        { name: "cv_url", label: "URL CV", type: "text" },
        { name: "years_experience", label: "Pengalaman (tahun)", type: "number" },
        { name: "stage", label: "Tahap", type: "select", options: [
          { value: "new", label: "Baru" },
          { value: "screening", label: "Screening" },
          { value: "interview", label: "Interview" },
          { value: "offer", label: "Offer" },
          { value: "hired", label: "Diterima" },
          { value: "rejected", label: "Ditolak" },
        ] },
        { name: "rating", label: "Rating (1-5)", type: "number" },
        { name: "cover_letter", label: "Surat Lamaran", type: "textarea" },
        { name: "notes", label: "Catatan Internal", type: "textarea" },
      ]}
    />
  );
}
