import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="site_settings"
      title="Pengaturan Situs"
      description="Data perusahaan, kontak, dan statistik beranda."
      orderBy={{ column: "key", ascending: true }}
      canWrite={false}
      columns={[
        { name: "key", label: "Kunci" },
        { name: "value", label: "Nilai", render: (r) => JSON.stringify(r["value"]).slice(0, 90) },
      ]}
      fields={[]}
    />
  );
}
