import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/users")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="profiles"
      title="Pengguna"
      description="Profil pengelola Content Studio."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={true}
      columns={[
        { name: "full_name", label: "Nama" },
        { name: "job_title", label: "Jabatan" },
        { name: "is_active", label: "Aktif", render: (r) => (r["is_active"] ? "Ya" : "Tidak") },
      ]}
      fields={[
        { name: "full_name", label: "Nama", type: "text", required: true },
        { name: "job_title", label: "Jabatan", type: "text" },
        { name: "avatar_url", label: "Foto", type: "image" },
        { name: "is_active", label: "Aktif", type: "switch" },
      ]}
    />
  );
}
