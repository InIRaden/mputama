import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Phone, Mail, MapPin, ChevronDown, Building2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const NAV_ITEMS = [
  { to: "/", label: "Beranda" },
  { to: "/about", label: "Tentang Kami" },
  {
    label: "Layanan",
    children: "services", // Will fetch from DB
  },
  {
    label: "Proyek",
    children: "projects", // Will fetch from DB
  },
  { to: "/news", label: "Berita" },
  { to: "/careers", label: "Karir" },
  { to: "/sustainability", label: "Sustainability" },
  { to: "/contact", label: "Kontak" },
] as const;

export function Header() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Fetch dynamic menu items from database
  const { data: services } = useQuery({
    queryKey: ["header-services"],
    queryFn: async () => {
      const { data } = await supabase
        .from("services")
        .select("id, slug, title, icon")
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .limit(6);
      return data ?? [];
    },
  });

  const { data: settings } = useQuery({
    queryKey: ["site-settings-header"],
    queryFn: async () => {
      const { data } = await supabase
        .from("site_settings")
        .select("key, value")
        .in("key", [
          "contact_email",
          "contact_phone",
          "contact_address",
          "logo_url",
          "company_name",
          "company_tagline",
        ]);

      const settingsMap =
        data?.reduce(
          (acc, item) => {
            // Remove quotes from JSON string values
            const value =
              typeof item.value === "string" ? item.value.replace(/^"|"$/g, "") : item.value;
            acc[item.key] = value;
            return acc;
          },
          {} as Record<string, any>,
        ) ?? {};

      return settingsMap;
    },
  });

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/60 bg-background/95 shadow-sm backdrop-blur-md"
          : "border-b border-border/40 bg-background/90 backdrop-blur-sm"
      }`}
    >
      {/* Top Bar - Contact Info */}
      <div className="hidden border-b border-border/40 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground md:block">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="flex h-10 items-center justify-between text-xs">
            <div className="flex items-center gap-6">
              {settings?.contact_phone && (
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                >
                  <Phone className="size-3.5" />
                  <span>{settings.contact_phone}</span>
                </a>
              )}
              {settings?.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-80"
                >
                  <Mail className="size-3.5" />
                  <span>{settings.contact_email}</span>
                </a>
              )}
              {settings?.contact_address && (
                <span className="inline-flex items-center gap-1.5 opacity-90">
                  <MapPin className="size-3.5" />
                  <span>{settings.contact_address}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
          {/* Logo */}
          <Link
            to="/"
            className="group flex items-center gap-3 transition-transform hover:scale-[1.02]"
          >
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt={settings.company_name || "Company Logo"}
                className="h-11 w-auto object-contain lg:h-14"
              />
            ) : (
              <div className="relative">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-primary to-accent opacity-20 blur-sm transition-opacity group-hover:opacity-30" />
                <span className="relative grid size-11 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-xl shadow-md">
                  M
                </span>
              </div>
            )}
            <span className="hidden sm:flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight lg:text-lg">
                {settings?.company_name || "MAHESA PILAR UTAMA"}
              </span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {settings?.company_tagline || "Engineering · Construction · EPC"}
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              if (item.children === "services" && services) {
                return (
                  <NavigationMenu key="services">
                    <NavigationMenuList>
                      <NavigationMenuItem>
                        <NavigationMenuTrigger className="text-sm font-medium">
                          Layanan
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                          <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                            {services.map((service) => (
                              <li key={service.id}>
                                <NavigationMenuLink asChild>
                                  <Link
                                    to="/services/$slug"
                                    params={{ slug: service.slug }}
                                    className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                                  >
                                    <div className="flex items-center gap-2">
                                      {service.icon && (
                                        <span className="text-lg">{service.icon}</span>
                                      )}
                                      <div className="text-sm font-medium leading-none">
                                        {service.title}
                                      </div>
                                    </div>
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            ))}
                            <li>
                              <NavigationMenuLink asChild>
                                <Link
                                  to="/services"
                                  className="block select-none space-y-1 rounded-md border border-dashed p-3 text-center leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                  <div className="text-sm font-medium">Lihat Semua Layanan →</div>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          </ul>
                        </NavigationMenuContent>
                      </NavigationMenuItem>
                    </NavigationMenuList>
                  </NavigationMenu>
                );
              }

              if (item.children === "projects") {
                return (
                  <Link
                    key="projects"
                    to="/projects"
                    className={`relative rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                      pathname.startsWith("/projects")
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Proyek
                    {pathname.startsWith("/projects") && (
                      <span className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-accent" />
                    )}
                  </Link>
                );
              }

              if ("to" in item) {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-accent" />
                    )}
                  </Link>
                );
              }
              return null;
            })}
          </nav>

          {/* CTA Button */}
          <div className="hidden items-center gap-3 lg:flex">
            <Button
              asChild
              variant="default"
              className="bg-gradient-to-r from-accent to-accent/90 text-accent-foreground shadow-md transition-all hover:scale-105 hover:shadow-lg"
            >
              <Link to="/contact">
                <Building2 className="mr-2 size-4" />
                Konsultasi Proyek
              </Link>
            </Button>
          </div>

          {/* Mobile Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" aria-label="Buka menu" className="relative">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[90%] max-w-sm p-0">
              <div className="flex h-full flex-col">
                {/* Mobile Header */}
                <div className="border-b bg-gradient-to-r from-primary/5 to-accent/5 p-5">
                  <div className="flex items-center gap-3">
                    {settings?.logo_url ? (
                      <img
                        src={settings.logo_url}
                        alt={settings.company_name || "Logo"}
                        className="h-8 w-auto object-contain"
                      />
                    ) : (
                      <span className="grid size-8 place-items-center rounded-md bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-sm">
                        M
                      </span>
                    )}
                    <div>
                      <span className="text-lg font-bold tracking-tight block">
                        {settings?.company_name || "MPU TAMA"}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {settings?.company_tagline || "Engineering · Construction · EPC"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile Navigation */}
                <nav className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                      if (item.children === "services" && services) {
                        return (
                          <div key="services" className="space-y-1">
                            <Link
                              to="/services"
                              onClick={() => setOpen(false)}
                              className="flex items-center justify-between rounded-md px-4 py-3 text-base font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                            >
                              Layanan
                              <ChevronDown className="size-4" />
                            </Link>
                            <div className="ml-4 space-y-1 border-l-2 border-border pl-3">
                              {services.map((service) => (
                                <Link
                                  key={service.id}
                                  to="/services/$slug"
                                  params={{ slug: service.slug }}
                                  onClick={() => setOpen(false)}
                                  className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                                >
                                  {service.title}
                                </Link>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      if ("to" in item) {
                        const active =
                          item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setOpen(false)}
                            className={`block rounded-md px-4 py-3 text-base font-medium transition-colors ${
                              active
                                ? "bg-accent text-accent-foreground"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      }
                      return null;
                    })}
                  </div>
                </nav>

                {/* Mobile Footer */}
                <div className="border-t bg-muted/30 p-4 space-y-3">
                  {settings?.contact_phone && (
                    <a
                      href={`tel:${settings.contact_phone}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Phone className="size-4" />
                      {settings.contact_phone}
                    </a>
                  )}
                  <Button asChild className="w-full bg-gradient-to-r from-accent to-accent/90">
                    <Link to="/contact" onClick={() => setOpen(false)}>
                      <Building2 className="mr-2 size-4" />
                      Konsultasi Proyek
                    </Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
