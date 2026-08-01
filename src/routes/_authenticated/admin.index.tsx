import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageTitle } from "@/components/admin/AdminShell";
import {
  LayoutDashboard,
  Building2,
  Newspaper,
  Briefcase,
  Users,
  Mail,
  Images,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Dashboard });

const STAT_CARDS = [
  {
    key: "projects",
    label: "Total Proyek",
    to: "/admin/projects",
    icon: Building2,
    color: "text-blue-600",
  },
  {
    key: "articles",
    label: "Artikel Berita",
    to: "/admin/articles",
    icon: Newspaper,
    color: "text-green-600",
  },
  {
    key: "jobs",
    label: "Lowongan Aktif",
    to: "/admin/jobs",
    icon: Briefcase,
    color: "text-purple-600",
  },
  {
    key: "applicants",
    label: "Total Pelamar",
    to: "/admin/applicants",
    icon: Users,
    color: "text-orange-600",
  },
  {
    key: "contacts",
    label: "Pesan Masuk",
    to: "/admin/contacts",
    icon: Mail,
    color: "text-pink-600",
  },
  {
    key: "media",
    label: "Media Files",
    to: "/admin/media",
    icon: Images,
    color: "text-indigo-600",
  },
] as const;

function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: async () => {
      const [projects, articles, jobs, applicants, contacts, media, recentActivity] =
        await Promise.all([
          supabase.from("projects").select("*", { count: "exact", head: true }),
          supabase.from("articles").select("*", { count: "exact", head: true }),
          supabase
            .from("jobs")
            .select("*", { count: "exact", head: true })
            .eq("status", "published"),
          supabase.from("applicants").select("*", { count: "exact", head: true }),
          supabase.from("contacts").select("*", { count: "exact", head: true }).eq("status", "new"),
          supabase.from("media").select("*", { count: "exact", head: true }),
          supabase
            .from("activity_logs")
            .select("*, profiles(full_name)")
            .order("created_at", { ascending: false })
            .limit(10),
        ]);

      // Get applicants by stage
      const { data: applicantsByStage } = await supabase.from("applicants").select("stage");

      const stageCounts =
        applicantsByStage?.reduce(
          (acc, app) => {
            acc[app.stage] = (acc[app.stage] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        ) ?? {};

      // Get recent contacts
      const { data: recentContacts } = await supabase
        .from("contacts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      return {
        counts: {
          projects: projects.count ?? 0,
          articles: articles.count ?? 0,
          jobs: jobs.count ?? 0,
          applicants: applicants.count ?? 0,
          contacts: contacts.count ?? 0,
          media: media.count ?? 0,
        },
        stageCounts,
        recentActivity: recentActivity.data ?? [],
        recentContacts: recentContacts ?? [],
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  return (
    <div className="space-y-6">
      <PageTitle
        title="Dashboard Analytics"
        description="Ringkasan konten dan aktivitas website korporat MPU Tama."
      />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const count = stats?.counts[card.key];

          return (
            <Link key={card.key} to={card.to}>
              <Card className="transition-all hover:border-accent hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </CardTitle>
                  <Icon className={`size-4 ${card.color}`} />
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-bold tracking-tight">{count ?? 0}</p>
                      {card.key === "contacts" && count && count > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          Baru
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Applicant Pipeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5" />
              Pipeline Rekrutmen
            </CardTitle>
            <CardDescription>Status pelamar saat ini</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { key: "new", label: "Baru", color: "bg-blue-500" },
                  { key: "screening", label: "Screening", color: "bg-yellow-500" },
                  { key: "interview", label: "Interview", color: "bg-purple-500" },
                  { key: "offer", label: "Penawaran", color: "bg-green-500" },
                ].map(({ key, label, color }) => {
                  const count = stats?.stageCounts[key] ?? 0;
                  const total = stats?.counts.applicants ?? 1;
                  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

                  return (
                    <div key={key} className="flex items-center gap-3">
                      <div className="w-24 text-sm font-medium">{label}</div>
                      <div className="flex-1">
                        <div className="h-8 w-full rounded-md bg-muted">
                          <div
                            className={`h-full rounded-md ${color} flex items-center justify-end px-2 text-xs font-medium text-white transition-all`}
                            style={{ width: `${percentage}%` }}
                          >
                            {count > 0 && `${count}`}
                          </div>
                        </div>
                      </div>
                      <div className="w-12 text-right text-xs text-muted-foreground">
                        {percentage}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Contacts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="size-5" />
              Pesan Masuk Terbaru
            </CardTitle>
            <CardDescription>5 pesan kontak terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : stats?.recentContacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada pesan masuk</p>
            ) : (
              <div className="space-y-3">
                {stats?.recentContacts.map((contact) => (
                  <Link
                    key={contact.id}
                    to="/admin/contacts"
                    className="block rounded-md border p-3 transition-colors hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{contact.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{contact.email}</p>
                      </div>
                      <Badge
                        variant={contact.status === "new" ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {contact.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {contact.subject}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Aktivitas Terbaru
          </CardTitle>
          <CardDescription>10 aktivitas admin terakhir</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : stats?.recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada aktivitas</p>
          ) : (
            <div className="space-y-2">
              {stats?.recentActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-3 rounded-md border p-3 text-sm">
                  <Clock className="size-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{log.actor_name || "Unknown"}</p>
                    <p className="text-muted-foreground">
                      <span className="font-medium">{log.action}</span> {log.entity}
                      {log.detail && ` — ${log.detail}`}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(log.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
