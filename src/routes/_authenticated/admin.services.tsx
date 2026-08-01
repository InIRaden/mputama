import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/services")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="services"
      title="Layanan"
      description="Kelola daftar layanan perusahaan."
      orderBy={{ column: "sort_order", ascending: true }}
      columns={[
        { name: "title", label: "Judul" },
        { name: "slug", label: "Slug" },
        { name: "sort_order", label: "Urutan" },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "title", label: "Judul", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", fromTitle: "title" },
        { name: "short_description", label: "Ringkasan", type: "textarea" },
        { name: "description", label: "Deskripsi", type: "richtext" },
        { name: "capabilities", label: "Kapabilitas", type: "tags" },
        { name: "image_url", label: "Gambar", type: "image" },
        { name: "sort_order", label: "Urutan", type: "number" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
      ]}
      defaults={{ status: "published", sort_order: 0 }}
    />
  );
}
