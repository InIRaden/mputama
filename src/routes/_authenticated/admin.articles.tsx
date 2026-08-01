import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/articles")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="articles"
      title="Berita & Artikel"
      description="Kelola publikasi berita korporat."
      orderBy={{ column: "published_at", ascending: false }}
      columns={[
        { name: "title", label: "Judul" },
        { name: "category", label: "Kategori" },
        { name: "author", label: "Penulis" },
        {
          name: "published_at",
          label: "Terbit",
          render: (r) => new Date(String(r["published_at"])).toLocaleDateString("id-ID"),
        },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "title", label: "Judul", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", fromTitle: "title" },
        { name: "category", label: "Kategori", type: "text" },
        { name: "author", label: "Penulis", type: "text" },
        { name: "published_at", label: "Tanggal Terbit", type: "date" },
        { name: "excerpt", label: "Ringkasan", type: "textarea" },
        { name: "content", label: "Isi Artikel", type: "richtext" },
        { name: "image_url", label: "Gambar", type: "image" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
      ]}
      defaults={{
        status: "published",
        category: "Corporate News",
        author: "Corporate Communication",
      }}
    />
  );
}
