import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle } from "@/components/admin/AdminShell";
import { ATSBoard } from "@/components/admin/ATSBoard";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Kanban, Table } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/applicants")({ component: Page });

function Page() {
  const [view, setView] = useState<"board" | "table">("board");

  return (
    <div>
      <PageTitle
        title="Applicant Tracking System (ATS)"
        description="Kelola pipeline seleksi kandidat dengan visual kanban board"
      />

      <Tabs
        value={view}
        onValueChange={(v) => setView(v as "board" | "table")}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="board" className="flex items-center gap-2">
            <Kanban className="size-4" />
            Kanban Board
          </TabsTrigger>
          <TabsTrigger value="table" className="flex items-center gap-2">
            <Table className="size-4" />
            Table View
          </TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="mt-0">
          <ATSBoard />
        </TabsContent>

        <TabsContent value="table" className="mt-0">
          <ResourceManager
            table="applicants"
            title=""
            description=""
            orderBy={{ column: "created_at", ascending: false }}
            canWrite={true}
            columns={[
              { name: "full_name", label: "Nama" },
              { name: "email", label: "Email" },
              {
                name: "stage",
                label: "Tahap",
                render: (r) => {
                  const stageLabels = {
                    new: "Baru",
                    screening: "Screening",
                    interview: "Interview",
                    offer: "Penawaran",
                    hired: "Diterima",
                    rejected: "Ditolak",
                  };
                  return stageLabels[r.stage as keyof typeof stageLabels] || String(r.stage ?? "-");
                },
              },
              {
                name: "rating",
                label: "Rating",
                render: (r) => (r.rating ? `⭐ ${r.rating}/5` : "-"),
              },
              {
                name: "created_at",
                label: "Tanggal Melamar",
                render: (r) =>
                  new Date(String(r["created_at"])).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }),
              },
            ]}
            fields={[
              { name: "job_id", label: "Lowongan", type: "text" },
              { name: "full_name", label: "Nama Lengkap", type: "text", required: true },
              { name: "email", label: "Email", type: "text", required: true },
              { name: "phone", label: "Telepon", type: "text" },
              { name: "linkedin_url", label: "LinkedIn URL", type: "text" },
              { name: "cv_url", label: "URL CV", type: "text" },
              { name: "years_experience", label: "Pengalaman (tahun)", type: "number" },
              {
                name: "stage",
                label: "Tahap Seleksi",
                type: "select",
                options: [
                  { value: "new", label: "Baru" },
                  { value: "screening", label: "Screening" },
                  { value: "interview", label: "Interview" },
                  { value: "offer", label: "Penawaran" },
                  { value: "hired", label: "Diterima" },
                  { value: "rejected", label: "Ditolak" },
                ],
                required: true,
              },
              { name: "rating", label: "Rating (1-5)", type: "number" },
              { name: "cover_letter", label: "Surat Lamaran", type: "textarea" },
              { name: "notes", label: "Catatan Internal (Privat)", type: "textarea" },
            ]}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
