import { createFileRoute } from "@tanstack/react-router";
import { Copy, FileText, Film } from "lucide-react";
import { toast } from "sonner";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/media")({ component: Page });

function MediaPreview({ row }: { row: Record<string, unknown> }) {
  const url = String(row["public_url"] ?? "");
  const mime = String(row["mime_type"] ?? "").toLowerCase();
  const alt = String(row["alt_text"] ?? row["file_name"] ?? "Media");

  if (mime.startsWith("video/") || /\.(mp4|webm|mov)(\?|$)/i.test(url)) {
    return (
      <div className="grid h-10 w-16 place-items-center rounded border bg-primary/10 text-primary">
        <Film className="size-5" />
      </div>
    );
  }

  if (mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(url)) {
    return <img src={url} alt={alt} className="h-10 w-16 rounded border object-cover" />;
  }

  return (
    <div className="grid h-10 w-16 place-items-center rounded border bg-muted text-muted-foreground">
      <FileText className="size-5" />
    </div>
  );
}

function Page() {
  return (
    <ResourceManager
      table="media"
      title="Media Library"
      description="Berkas gambar, video, dan dokumen yang diunggah atau dihasilkan oleh AI Agent."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={true}
      columns={[
        {
          name: "public_url",
          label: "Pratinjau",
          render: (r) => <MediaPreview row={r} />,
        },
        { name: "file_name", label: "Nama Berkas" },
        { name: "folder", label: "Folder" },
        { name: "mime_type", label: "Tipe" },
        {
          name: "id",
          label: "Salin URL",
          render: (r) => (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                void navigator.clipboard.writeText(String(r["public_url"] ?? ""));
                toast.success("URL media disalin");
              }}
            >
              <Copy className="mr-1 size-3" /> Salin
            </Button>
          ),
        },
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
