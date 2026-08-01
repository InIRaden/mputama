import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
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
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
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

const GROUPS = [
  {
    label: "Ikhtisar",
    items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard }],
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
] as const;

function AdminSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <div className="flex items-center gap-2 px-4 py-4">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground text-sm font-bold">
            M
          </span>
          <span className="text-sm font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            MPU Content Studio
          </span>
        </div>
        {GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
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
                          <span>{item.label}</span>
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <span className="text-sm font-medium text-muted-foreground">Panel Administrasi</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {user?.email}
                {roles.length > 0 && ` · ${roles.map((r) => ROLE_LABEL[r]).join(", ")}`}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link to="/">
                  <ExternalLink className="mr-1.5 size-4" /> Lihat Situs
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="mr-1.5 size-4" /> Keluar
              </Button>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6">
            {loading ? (
              <p className="text-sm text-muted-foreground">Memuat…</p>
            ) : !isStaff ? (
              <div className="mx-auto max-w-lg rounded-lg border bg-background p-8 text-center">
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
        <h1 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
