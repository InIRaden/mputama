import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/partners")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="partners"
      title="Mitra & Klien"
      description="Kelola logo mitra strategis."
      orderBy={{ column: "sort_order", ascending: true }}
      columns={[
        { name: "name", label: "Nama" },
        { name: "sort_order", label: "Urutan" },
        { name: "is_active", label: "Aktif", render: (r) => (r["is_active"] ? "Ya" : "Tidak") },
      ]}
      fields={[
        { name: "name", label: "Nama", type: "text", required: true },
        { name: "logo_url", label: "Logo", type: "image" },
        { name: "website_url", label: "Situs", type: "text" },
        { name: "sort_order", label: "Urutan", type: "number" },
        { name: "is_active", label: "Aktif", type: "switch" },
      ]}
      defaults={{ is_active: true, sort_order: 0 }}
    />
  );
}
