import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/banners")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="banners"
      title="Banner Beranda"
      description="Kelola banner hero pada halaman depan."
      orderBy={{ column: "sort_order", ascending: true }}
      columns={[
        { name: "title", label: "Judul" },
        { name: "sort_order", label: "Urutan" },
        { name: "is_active", label: "Aktif", render: (r) => (r["is_active"] ? "Ya" : "Tidak") },
      ]}
      fields={[
        { name: "title", label: "Judul", type: "text", required: true },
        { name: "subtitle", label: "Subjudul", type: "textarea" },
        { name: "image_url", label: "Gambar", type: "image" },
        { name: "cta_label", label: "Label Tombol", type: "text" },
        { name: "cta_url", label: "URL Tombol", type: "text" },
        { name: "sort_order", label: "Urutan", type: "number" },
        { name: "is_active", label: "Aktif", type: "switch" },
      ]}
      defaults={{ is_active: true, sort_order: 0 }}
    />
  );
}
