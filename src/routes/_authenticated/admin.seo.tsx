import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/seo")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="seo_meta"
      title="SEO Manager"
      description="Kelola meta title, description, dan OG image per halaman."
      orderBy={{ column: "path", ascending: true }}
      columns={[
        { name: "path", label: "Path" },
        { name: "title", label: "Meta Title" },
        { name: "no_index", label: "No-index", render: (r) => (r["no_index"] ? "Ya" : "Tidak") },
      ]}
      fields={[
        {
          name: "path",
          label: "Path Halaman",
          type: "text",
          required: true,
          placeholder: "/about",
        },
        { name: "title", label: "Meta Title", type: "text" },
        { name: "description", label: "Meta Description", type: "textarea" },
        { name: "keywords", label: "Keywords", type: "text" },
        { name: "og_image_url", label: "OG Image", type: "image" },
        { name: "no_index", label: "No-index", type: "switch" },
      ]}
      defaults={{ no_index: false }}
    />
  );
}
