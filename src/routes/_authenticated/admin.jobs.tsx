import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/admin/jobs")({ component: Page });

const DOCUMENT_OPTIONS = [
  { value: "cv", label: "CV / Resume" },
  { value: "cover_letter", label: "Surat Lamaran" },
  { value: "portfolio", label: "Portfolio" },
  { value: "certificate", label: "Sertifikat Keahlian" },
  { value: "id_card", label: "KTP" },
  { value: "diploma", label: "Ijazah" },
  { value: "experience_letter", label: "Surat Pengalaman Kerja" },
];

function Page() {
  return (
    <ResourceManager
      table="jobs"
      title="Lowongan Kerja"
      description="Kelola lowongan yang tayang di halaman Karir. Tentukan dokumen apa saja yang wajib diupload pelamar."
      orderBy={{ column: "posted_at", ascending: false }}
      columns={[
        { name: "title", label: "Posisi" },
        { name: "department", label: "Departemen" },
        { name: "location", label: "Lokasi" },
        { name: "employment_type", label: "Tipe" },
        {
          name: "required_documents",
          label: "Dok. Wajib",
          render: (r) => {
            const docs = r.required_documents as string[] | null;
            if (!docs || docs.length === 0)
              return <span className="text-muted-foreground text-sm">Tidak ada</span>;
            return (
              <div className="flex flex-wrap gap-1">
                {docs.slice(0, 2).map((doc: string) => (
                  <Badge key={doc} variant="secondary" className="text-xs">
                    {DOCUMENT_OPTIONS.find((opt) => opt.value === doc)?.label || doc}
                  </Badge>
                ))}
                {docs.length > 2 && (
                  <Badge variant="secondary" className="text-xs">
                    +{docs.length - 2}
                  </Badge>
                )}
              </div>
            );
          },
        },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "title", label: "Posisi", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", fromTitle: "title" },
        { name: "department", label: "Departemen", type: "text", required: true },
        { name: "location", label: "Lokasi", type: "text", required: true },
        {
          name: "employment_type",
          label: "Tipe Pekerjaan",
          type: "select",
          required: true,
          options: [
            { value: "Full-time", label: "Full-time" },
            { value: "Part-time", label: "Part-time" },
            { value: "Contract", label: "Contract" },
            { value: "Internship", label: "Internship" },
            { value: "Freelance", label: "Freelance" },
          ],
        },
        { name: "posted_at", label: "Tanggal Posting", type: "date", required: true },
        { name: "closes_at", label: "Batas Lamaran (Optional)", type: "date" },
        { name: "description", label: "Deskripsi Pekerjaan", type: "richtext", required: true },
        {
          name: "requirements",
          label: "Persyaratan & Kualifikasi",
          type: "richtext",
          required: true,
        },
        {
          name: "required_documents",
          label: "Dokumen yang Wajib Diupload",
          type: "multiselect",
          options: DOCUMENT_OPTIONS,
          description: "Pilih dokumen apa saja yang harus diupload oleh pelamar",
        },
        {
          name: "document_instructions",
          label: "Instruksi Upload Dokumen",
          type: "textarea",
          description:
            "Berikan instruksi spesifik untuk pelamar tentang dokumen yang harus diupload (optional)",
        },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: STATUS_OPTIONS,
          required: true,
        },
      ]}
      defaults={{
        status: "draft",
        employment_type: "Full-time",
        posted_at: new Date().toISOString().split("T")[0],
        required_documents: ["cv", "cover_letter"],
      }}
    />
  );
}
