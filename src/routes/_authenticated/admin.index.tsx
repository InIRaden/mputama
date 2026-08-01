import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTitle } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Dashboard });

const CARDS = [
  { table: "projects", label: "Proyek", to: "/admin/projects" },
  { table: "articles", label: "Berita", to: "/admin/articles" },
  { table: "jobs", label: "Lowongan", to: "/admin/jobs" },
  { table: "applicants", label: "Pelamar", to: "/admin/applicants" },
  { table: "contacts", label: "Pesan Masuk", to: "/admin/contacts" },
  { table: "media", label: "Media", to: "/admin/media" },
] as const;

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "dashboard-counts"],
    queryFn: async () => {
      const entries = await Promise.all(
        CARDS.map(async (c) => {
          const { count } = await supabase.from(c.table).select("*", { count: "exact", head: true });
          return [c.table, count ?? 0] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<string, number>;
    },
  });

  return (
    <div>
      <PageTitle title="Dashboard" description="Ringkasan konten dan aktivitas website korporat." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c) => (
          <Link key={c.table} to={c.to}>
            <Card className="transition-colors hover:border-accent">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{c.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold tracking-tight">{data?.[c.table] ?? "—"}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
