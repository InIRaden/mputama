import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/media")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="media"
      title="Media Library"
      description="Berkas gambar dan dokumen yang diunggah."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={true}
      columns={[
        {
          name: "public_url",
          label: "Pratinjau",
          render: (r) => (
            <img
              src={String(r["public_url"])}
              alt={String(r["alt_text"] ?? r["file_name"])}
              className="h-10 w-16 rounded object-cover"
            />
          ),
        },
        { name: "file_name", label: "Nama Berkas" },
        { name: "folder", label: "Folder" },
        { name: "mime_type", label: "Tipe" },
      ]}
      fields={[
        { name: "file_name", label: "Nama Berkas", type: "text", required: true },
        { name: "public_url", label: "Berkas", type: "image" },
        { name: "file_path", label: "Path", type: "text" },
        { name: "alt_text", label: "Teks Alternatif", type: "text" },
        { name: "folder", label: "Folder", type: "text" },
      ]}
    />
  );
}
