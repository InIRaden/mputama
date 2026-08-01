import { createFileRoute } from "@tanstack/react-router";
import { ResourceManager } from "@/components/admin/ResourceManager";

export const Route = createFileRoute("/_authenticated/admin/contacts")({ component: Page });

function Page() {
  return (
    <ResourceManager
      table="contacts"
      title="Pesan Masuk"
      description="Pesan dari formulir kontak website."
      orderBy={{ column: "created_at", ascending: false }}
      canWrite={true}
      columns={[
        { name: "name", label: "Nama" },
        { name: "email", label: "Email" },
        { name: "subject", label: "Subjek" },
        { name: "status", label: "Status" },
        {
          name: "created_at",
          label: "Tanggal",
          render: (r) => new Date(String(r["created_at"])).toLocaleDateString("id-ID"),
        },
      ]}
      fields={[
        { name: "name", label: "Nama", type: "text", required: true },
        { name: "email", label: "Email", type: "text", required: true },
        { name: "phone", label: "Telepon", type: "text" },
        { name: "company", label: "Perusahaan", type: "text" },
        { name: "subject", label: "Subjek", type: "text" },
        { name: "message", label: "Pesan", type: "textarea" },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "new", label: "Baru" },
            { value: "in_progress", label: "Diproses" },
            { value: "resolved", label: "Selesai" },
            { value: "spam", label: "Spam" },
          ],
        },
        { name: "internal_note", label: "Catatan Internal", type: "textarea" },
      ]}
    />
  );
}
