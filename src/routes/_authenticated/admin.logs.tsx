import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/logs")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="activity_logs"
      title="Activity Log"
      description="Riwayat perubahan konten oleh pengelola."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={false}
      columns={[
        {
          name: "created_at",
          label: "Waktu",
          render: (r) => new Date(String(r["created_at"])).toLocaleString("id-ID"),
        },
        { name: "actor_name", label: "Pengguna" },
        { name: "action", label: "Aksi" },
        { name: "entity", label: "Modul" },
        { name: "detail", label: "Detail" },
      ]}
      fields={[]}
    />
  );
}
