import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/admin/AdminShell";
import {
  Building2,
  Newspaper,
  Briefcase,
  Users,
  Mail,
  Images,
  TrendingUp,
  Activity,
  Clock,
  Sparkles,
  ArrowRight,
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
    iconBg: "bg-blue-500/10 text-blue-600",
  },
  {
    key: "articles",
    label: "Artikel Berita",
    to: "/admin/articles",
    icon: Newspaper,
    iconBg: "bg-emerald-500/10 text-emerald-600",
  },
  {
    key: "jobs",
    label: "Lowongan Aktif",
    to: "/admin/jobs",
    icon: Briefcase,
    iconBg: "bg-violet-500/10 text-violet-600",
  },
  {
    key: "applicants",
    label: "Total Pelamar",
    to: "/admin/applicants",
    icon: Users,
    iconBg: "bg-amber-500/10 text-amber-600",
  },
  {
    key: "contacts",
    label: "Pesan Baru",
    to: "/admin/contacts",
    icon: Mail,
    iconBg: "bg-rose-500/10 text-rose-600",
  },
  {
    key: "media",
    label: "Media Files",
    to: "/admin/media",
    icon: Images,
    iconBg: "bg-indigo-500/10 text-indigo-600",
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

      const { data: applicantsByStage } = await supabase.from("applicants").select("stage");

      const stageCounts =
        applicantsByStage?.reduce(
          (acc, app) => {
            acc[app.stage] = (acc[app.stage] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        ) ?? {};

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
    refetchInterval: 30000,
  });

  return (
    <div className="space-y-6">
      <PageTitle
        title="Dashboard Analytics"
        description="Ringkasan konten dan aktivitas website korporat MPU Tama."
      />

      {/* AI Agent Studio Banner */}
      <div className="relative isolate overflow-hidden rounded-xl bg-brand-gradient p-6 text-primary-foreground shadow-sm">
        <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-30" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground shadow-xs">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold sm:text-lg">MPU AI Agent Studio</h2>
                <Badge className="bg-white/15 text-[10px] text-white hover:bg-white/20">
                  Multi-Provider
                </Badge>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-primary-foreground/80 sm:text-sm">
                Ubah seluruh konten landing page dari teks kecil hingga struktur seksi, tema,
                layanan, proyek, serta generate gambar dan video langsung lewat percakapan AI.
              </p>
            </div>
          </div>
          <Button
            asChild
            className="shrink-0 bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Link to="/admin/ai-agent">
              Buka AI Studio <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          const count = stats?.counts[card.key] ?? 0;

          return (
            <Link key={card.key} to={card.to} className="block">
              <Card className="border-border/70 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </CardTitle>
                  <div className={`grid size-8 place-items-center rounded-lg ${card.iconBg}`}>
                    <Icon className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <div className="flex items-baseline gap-2.5">
                      <p className="text-3xl font-bold tracking-tight">{count}</p>
                      {card.key === "contacts" && count > 0 ? (
                        <Badge variant="destructive" className="text-xs">
                          Perlu Ditindaklanjuti
                        </Badge>
                      ) : null}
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
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="size-4 text-accent" />
              Pipeline Rekrutmen
            </CardTitle>
            <CardDescription>Distribusi status pelamar saat ini</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  { key: "new", label: "Baru", color: "bg-blue-500" },
                  { key: "screening", label: "Screening", color: "bg-amber-500" },
                  { key: "interview", label: "Interview", color: "bg-violet-500" },
                  { key: "offer", label: "Penawaran", color: "bg-emerald-500" },
                ].map(({ key, label, color }) => {
                  const count = stats?.stageCounts[key] ?? 0;
                  const total = stats?.counts.applicants ?? 0;
                  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

                  return (
                    <div key={key} className="flex items-center gap-3">
                      <div className="w-24 shrink-0 text-sm font-medium">{label}</div>
                      <div className="flex-1">
                        <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${color} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-16 shrink-0 text-right text-xs font-medium text-muted-foreground">
                        {count} ({percentage}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Contacts */}
        <Card className="border-border/70">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="size-4 text-accent" />
                Pesan Masuk Terbaru
              </CardTitle>
              <CardDescription>5 pesan kontak terakhir</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="h-8 text-xs">
              <Link to="/admin/contacts">Lihat Semua</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : stats?.recentContacts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada pesan masuk
              </p>
            ) : (
              <div className="space-y-2.5">
                {stats?.recentContacts.map((contact) => (
                  <Link
                    key={contact.id}
                    to="/admin/contacts"
                    className="block rounded-lg border border-border/70 p-3 transition-colors hover:border-accent/60 hover:bg-muted/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{contact.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{contact.email}</p>
                      </div>
                      <Badge
                        variant={contact.status === "new" ? "default" : "secondary"}
                        className="shrink-0 text-[11px]"
                      >
                        {contact.status}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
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
      <Card className="border-border/70">
        <CardHeader className="flex flex-row items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="size-4 text-accent" />
              Aktivitas Terbaru
            </CardTitle>
            <CardDescription>10 aktivitas admin terakhir</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm" className="h-8 text-xs">
            <Link to="/admin/logs">Semua Log</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : stats?.recentActivity.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Belum ada aktivitas</p>
          ) : (
            <div className="space-y-2">
              {stats?.recentActivity.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 rounded-lg border border-border/60 p-3 text-sm"
                >
                  <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{log.actor_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      <span className="font-medium text-foreground/85">{log.action}</span>{" "}
                      {log.entity}
                      {log.detail && ` — ${log.detail}`}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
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
