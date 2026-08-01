import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/jobs")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="jobs"
      title="Lowongan Kerja"
      description="Kelola lowongan yang tayang di halaman Karir."
      orderBy={{ column: "posted_at", ascending: false }}
      columns={[
        { name: "title", label: "Posisi" },
        { name: "department", label: "Departemen" },
        { name: "location", label: "Lokasi" },
        { name: "employment_type", label: "Tipe" },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "title", label: "Posisi", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", fromTitle: "title" },
        { name: "department", label: "Departemen", type: "text" },
        { name: "location", label: "Lokasi", type: "text" },
        { name: "employment_type", label: "Tipe", type: "select", options: [
          { value: "Full-time", label: "Full-time" },
          { value: "Contract", label: "Contract" },
          { value: "Internship", label: "Internship" },
        ] },
        { name: "posted_at", label: "Tanggal Posting", type: "date" },
        { name: "closes_at", label: "Batas Lamaran", type: "date" },
        { name: "description", label: "Deskripsi", type: "richtext" },
        { name: "requirements", label: "Persyaratan", type: "richtext" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
      ]}
      defaults={{ status: "published", employment_type: "Full-time" }}
    />
  );
}
