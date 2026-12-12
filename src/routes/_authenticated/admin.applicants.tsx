import { createFileRoute } from "@tanstack/react-router";
import { PageTitle } from "@/components/admin/AdminShell";
import { ATSBoard } from "@/components/admin/ATSBoard";

export const Route = createFileRoute("/_authenticated/admin/applicants")({ component: Page });

function Page() {
  return (
    <div>
      <PageTitle
        title="Pelamar & Applicant Tracking System (ATS)"
        description="Pantau progres tahap seleksi setiap pelamar, pindahkan tahap lewat drag-and-drop atau tabel, dan ekspor data ke Excel, CSV, Word, JSON, maupun PDF."
      />
      <ATSBoard />
    </div>
  );
}
