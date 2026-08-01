import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/projects")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="projects"
      title="Proyek"
      description="Kelola portofolio proyek."
      orderBy={{ column: "sort_order", ascending: true }}
      columns={[
        { name: "name", label: "Nama" },
        { name: "category", label: "Kategori" },
        { name: "client", label: "Klien" },
        { name: "year", label: "Tahun" },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "name", label: "Nama Proyek", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", fromTitle: "name" },
        {
          name: "category",
          label: "Kategori",
          type: "select",
          options: [
            { value: "Construction", label: "Construction" },
            { value: "Infrastructure", label: "Infrastructure" },
            { value: "EPC", label: "EPC" },
          ],
        },
        { name: "client", label: "Klien", type: "text" },
        { name: "location", label: "Lokasi", type: "text" },
        { name: "year", label: "Tahun", type: "number" },
        { name: "value", label: "Nilai Kontrak", type: "text" },
        { name: "scope", label: "Lingkup", type: "text" },
        { name: "description", label: "Deskripsi", type: "richtext" },
        { name: "image_url", label: "Gambar Utama", type: "image" },
        { name: "featured", label: "Unggulan", type: "switch" },
        { name: "sort_order", label: "Urutan", type: "number" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
      ]}
      defaults={{ status: "published", category: "Construction", featured: false, sort_order: 0 }}
    />
  );
}
