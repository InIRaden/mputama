import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Wrench,
  Building2,
  Newspaper,
  Briefcase,
  Users,
  Quote,
  Handshake,
  Images,
  Mail,
  Search,
  Settings,
  ScrollText,
  UserCog,
  LogOut,
  ExternalLink,
  PanelsTopLeft,
  Sparkles,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuth, ROLE_LABEL } from "@/hooks/useAuth";

type AdminNavItem = {
  to:
    | "/admin"
    | "/admin/ai-agent"
    | "/admin/services"
    | "/admin/projects"
    | "/admin/articles"
    | "/admin/banners"
    | "/admin/testimonials"
    | "/admin/partners"
    | "/admin/jobs"
    | "/admin/applicants"
    | "/admin/media"
    | "/admin/contacts"
    | "/admin/seo"
    | "/admin/users"
    | "/admin/settings"
    | "/admin/logs";
  label: string;
  icon: LucideIcon;
  badge?: string;
};

const GROUPS: Array<{ label: string; items: AdminNavItem[] }> = [
  {
    label: "Ikhtisar & AI",
    items: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/ai-agent", label: "AI Agent Studio", icon: Sparkles, badge: "AI" },
    ],
  },
  {
    label: "Konten",
    items: [
      { to: "/admin/services", label: "Layanan", icon: Wrench },
      { to: "/admin/projects", label: "Proyek", icon: Building2 },
      { to: "/admin/articles", label: "Berita", icon: Newspaper },
      { to: "/admin/banners", label: "Banner", icon: PanelsTopLeft },
      { to: "/admin/testimonials", label: "Testimoni", icon: Quote },
      { to: "/admin/partners", label: "Mitra", icon: Handshake },
    ],
  },
  {
    label: "Rekrutmen",
    items: [
      { to: "/admin/jobs", label: "Lowongan", icon: Briefcase },
      { to: "/admin/applicants", label: "Pelamar (ATS)", icon: Users },
    ],
  },
  {
    label: "Operasional",
    items: [
      { to: "/admin/media", label: "Media Library", icon: Images },
      { to: "/admin/contacts", label: "Pesan Masuk", icon: Mail },
      { to: "/admin/seo", label: "SEO Manager", icon: Search },
      { to: "/admin/users", label: "Pengguna & Peran", icon: UserCog },
      { to: "/admin/settings", label: "Pengaturan", icon: Settings },
      { to: "/admin/logs", label: "Activity Log", icon: ScrollText },
    ],
  },
];

function AdminSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <div className="flex items-center gap-2.5 border-b border-sidebar-border/80 px-4 py-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground shadow-xs">
            M
          </span>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-bold tracking-tight text-sidebar-foreground">
              MPU Content Studio
            </span>
            <span className="block truncate text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/60">
              Admin Workspace
            </span>
          </div>
        </div>
        {GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/55">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active =
                    item.to === "/admin" ? pathname === "/admin" : pathname.startsWith(item.to);
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.label}>
                        <Link to={item.to}>
                          <item.icon className="size-4" />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span className="rounded bg-sidebar-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-sidebar-primary-foreground group-data-[collapsible=icon]:hidden">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, roles, isStaff, loading } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const currentNavLabel =
    GROUPS.flatMap((g) => g.items).find((item) =>
      item.to === "/admin" ? pathname === "/admin" : pathname.startsWith(item.to),
    )?.label ?? "Panel Administrasi";

  const isAiPage = pathname.startsWith("/admin/ai-agent");

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border/80 bg-background/95 px-4 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-2.5">
              <SidebarTrigger />
              <span className="h-4 w-px bg-border" />
              <span className="truncate text-sm font-semibold text-foreground">
                {currentNavLabel}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {!isAiPage && (
                <Button
                  asChild
                  size="sm"
                  className="hidden bg-accent font-semibold text-accent-foreground hover:bg-accent/90 sm:inline-flex"
                >
                  <Link to="/admin/ai-agent">
                    <Sparkles className="mr-1.5 size-3.5" /> AI Agent
                  </Link>
                </Button>
              )}
              <div className="hidden items-center gap-2 rounded-md border border-border/70 bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground lg:flex">
                <span className="max-w-[180px] truncate font-medium text-foreground">
                  {user?.email}
                </span>
                {roles.length > 0 && (
                  <Badge variant="secondary" className="px-1.5 py-0 text-[10px] font-semibold">
                    {roles.map((r) => ROLE_LABEL[r]).join(", ")}
                  </Badge>
                )}
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/">
                  <ExternalLink className="mr-1.5 size-4" />
                  <span className="hidden sm:inline">Lihat Situs</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="mr-1.5 size-4" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </div>
          </header>
          <main className={`flex-1 ${isAiPage ? "p-3 md:p-4" : "p-4 md:p-6"}`}>
            {loading ? (
              <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
                Memuat ruang kerja…
              </div>
            ) : !isStaff ? (
              <div className="mx-auto max-w-lg rounded-xl border bg-background p-8 text-center shadow-xs">
                <h2 className="text-lg font-semibold">Akun belum memiliki peran</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Akun <strong>{user?.email}</strong> belum diberi peran akses. Hubungi Super Admin
                  untuk mendapatkan hak akses ke Content Studio.
                </p>
                <Button variant="outline" className="mt-6" onClick={signOut}>
                  Keluar
                </Button>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export function PageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
