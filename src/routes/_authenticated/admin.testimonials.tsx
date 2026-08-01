import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager, STATUS_OPTIONS, StatusBadge } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/testimonials")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="testimonials"
      title="Testimoni"
      description="Kelola testimoni klien."
      orderBy={{ column: "sort_order", ascending: true }}
      columns={[
        { name: "name", label: "Nama" },
        { name: "company", label: "Perusahaan" },
        { name: "sort_order", label: "Urutan" },
        { name: "status", label: "Status", render: (r) => <StatusBadge status={r["status"]} /> },
      ]}
      fields={[
        { name: "name", label: "Nama", type: "text", required: true },
        { name: "role", label: "Jabatan", type: "text" },
        { name: "company", label: "Perusahaan", type: "text" },
        { name: "quote", label: "Kutipan", type: "textarea", required: true },
        { name: "sort_order", label: "Urutan", type: "number" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
      ]}
      defaults={{ status: "published", sort_order: 0 }}
    />
  );
}
