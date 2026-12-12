import { getRouteApi, Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Phone, Mail, MapPin, ChevronDown, ArrowRight, Building2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { safePublicUrl } from "@/lib/safe-url";

const rootRoute = getRouteApi("__root__");

const NAV_ITEMS = [
  { to: "/", label: "Beranda" },
  { to: "/about", label: "Tentang Kami" },
  { label: "Layanan", children: "services" as const },
  { to: "/projects", label: "Proyek" },
  { to: "/news", label: "Berita" },
  { to: "/careers", label: "Karir" },
  { to: "/sustainability", label: "Sustainability" },
  { to: "/contact", label: "Kontak" },
] as const;

export function Header() {
  const { services, settings } = rootRoute.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoUrl = safePublicUrl(settings.logo_url);

  const hasTopBarInfo = Boolean(
    settings.contact_phone || settings.contact_email || settings.contact_address,
  );
  const showTopBar = settings.landing_theme?.show_top_bar !== false && hasTopBarInfo;
  const headerCtaLabel = settings.landing_theme?.header_cta_label || "Konsultasi Proyek";
  const headerCtaUrl = safePublicUrl(settings.landing_theme?.header_cta_url) || "/contact";
  const isInternalCta = headerCtaUrl.startsWith("/");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const servicesActive = pathname.startsWith("/services");

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-md"
          : "border-b border-border/50 bg-background/90 backdrop-blur-md"
      }`}
    >
      {/* Top Bar - Only shown when contact info is available and enabled */}
      {showTopBar && (
        <div className="hidden border-b border-white/10 bg-primary text-primary-foreground md:block">
          <div className="container-page">
            <div className="flex min-h-9 flex-nowrap items-center justify-between gap-x-6 gap-y-1.5 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 shrink-0">
                {settings.contact_phone && (
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-primary-foreground/90 transition-colors hover:text-accent"
                  >
                    <Phone className="size-3.5 text-accent" />
                    <span>{settings.contact_phone}</span>
                  </a>
                )}
                {settings.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-primary-foreground/90 transition-colors hover:text-accent"
                  >
                    <Mail className="size-3.5 text-accent" />
                    <span>{settings.contact_email}</span>
                  </a>
                )}
              </div>
              {settings.contact_address && (
                <span className="inline-flex max-w-xl items-start justify-end gap-1.5 text-right text-primary-foreground/85">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  <span className="leading-snug">{settings.contact_address}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <div className="container-page">
        <div className="flex min-h-16 items-center justify-between gap-3 py-2 lg:min-h-[4.75rem]">
          {/* Brand Logo */}
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`Logo ${settings.company_name}`}
                className="h-10 w-auto shrink-0 object-contain lg:h-11"
              />
            ) : (
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-lg font-bold text-primary-foreground shadow-sm ring-1 ring-accent/30 transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                M
              </span>
            )}
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-foreground sm:text-base">
                {settings.company_name}
              </span>
              {settings.company_tagline && (
                <span className="mt-0.5 hidden max-w-[260px] text-[10px] font-medium uppercase leading-snug tracking-[0.12em] text-muted-foreground sm:block lg:max-w-[260px] xl:max-w-[320px]">
                  {settings.company_tagline}
                </span>
              )}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              if ("children" in item && item.children === "services") {
                if (!services || services.length === 0) {
                  return (
                    <Link
                      key="services-link"
                      to="/services"
                      className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        servicesActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                      }`}
                    >
                      Layanan
                      {servicesActive && (
                        <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent" />
                      )}
                    </Link>
                  );
                }

                return (
                  <NavigationMenu key="services">
                    <NavigationMenuList>
                      <NavigationMenuItem>
                        <NavigationMenuTrigger
                          className={`relative h-9 rounded-md bg-transparent px-3 py-2 text-sm font-medium shadow-none hover:bg-secondary/60 focus:bg-secondary/60 data-[state=open]:bg-secondary/60 ${
                            servicesActive
                              ? "text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Layanan
                          {servicesActive && (
                            <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent" />
                          )}
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                          <div className="w-[460px] p-3 lg:w-[540px]">
                            <div className="grid gap-1.5 sm:grid-cols-2">
                              {services.slice(0, 6).map((service) => (
                                <NavigationMenuLink key={service.id} asChild>
                                  <Link
                                    to="/services/$slug"
                                    params={{ slug: service.slug }}
                                    className="group/item block select-none rounded-lg p-3 leading-snug no-underline outline-none transition-colors hover:bg-secondary focus:bg-secondary"
                                  >
                                    <div className="text-sm font-semibold text-foreground group-hover/item:text-primary">
                                      {service.title}
                                    </div>
                                    {service.short_description && (
                                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                                        {service.short_description}
                                      </p>
                                    )}
                                  </Link>
                                </NavigationMenuLink>
                              ))}
                            </div>
                            <div className="mt-2 border-t border-border/70 pt-2">
                              <NavigationMenuLink asChild>
                                <Link
                                  to="/services"
                                  className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-accent/15"
                                >
                                  <span>Lihat Semua Layanan</span>
                                  <ArrowRight className="size-3.5" />
                                </Link>
                              </NavigationMenuLink>
                            </div>
                          </div>
                        </NavigationMenuContent>
                      </NavigationMenuItem>
                    </NavigationMenuList>
                  </NavigationMenu>
                );
              }

              if ("to" in item) {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors xl:px-3 ${
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-accent xl:inset-x-3" />
                    )}
                  </Link>
                );
              }
              return null;
            })}
          </nav>

          {/* Desktop CTA Button */}
          <div className="hidden shrink-0 items-center lg:flex">
            <Button
              asChild
              size="sm"
              className="h-9 bg-accent px-4 font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent/90 hover:shadow"
            >
              {isInternalCta ? (
                <Link to={headerCtaUrl}>
                  <Building2 className="mr-1.5 size-4" />
                  {headerCtaLabel}
                </Link>
              ) : (
                <a href={headerCtaUrl}>
                  <Building2 className="mr-1.5 size-4" />
                  {headerCtaLabel}
                </a>
              )}
            </Button>
          </div>

          {/* Mobile Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" aria-label="Buka menu navigasi">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88%] max-w-sm p-0">
              <SheetTitle className="sr-only">Menu Navigasi {settings.company_name}</SheetTitle>
              <div className="flex h-full flex-col">
                {/* Mobile Header */}
                <div className="border-b border-border/70 bg-surface px-5 py-4 pr-12">
                  <div className="flex items-center gap-3">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={`Logo ${settings.company_name}`}
                        className="h-9 w-auto shrink-0 object-contain"
                      />
                    ) : (
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                        M
                      </span>
                    )}
                    <div className="min-w-0">
                      <span className="block text-sm font-bold tracking-tight text-foreground">
                        {settings.company_name}
                      </span>
                      {settings.company_tagline && (
                        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                          {settings.company_tagline}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Mobile Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                  <div className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                      if ("children" in item && item.children === "services") {
                        return (
                          <div key="mobile-services" className="space-y-1">
                            <div className="flex items-center gap-1">
                              <Link
                                to="/services"
                                onClick={() => setOpen(false)}
                                className={`flex-1 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                                  servicesActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-foreground/85 hover:bg-secondary"
                                }`}
                              >
                                Layanan
                              </Link>
                              {services && services.length > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="size-9 shrink-0"
                                  aria-label="Tampilkan daftar layanan"
                                  onClick={() => setMobileServicesOpen((prev) => !prev)}
                                >
                                  <ChevronDown
                                    className={`size-4 transition-transform ${
                                      mobileServicesOpen ? "rotate-180" : ""
                                    }`}
                                  />
                                </Button>
                              )}
                            </div>
                            {mobileServicesOpen && services && services.length > 0 && (
                              <div className="ml-3 space-y-0.5 border-l-2 border-accent/40 pl-3">
                                {services.map((service) => (
                                  <Link
                                    key={service.id}
                                    to="/services/$slug"
                                    params={{ slug: service.slug }}
                                    onClick={() => setOpen(false)}
                                    className="block rounded-md px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                  >
                                    {service.title}
                                  </Link>
                                ))}
                              </div>
                            )}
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
                            className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                              active
                                ? "bg-primary text-primary-foreground"
                                : "text-foreground/85 hover:bg-secondary"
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
                <div className="space-y-3 border-t border-border/70 bg-surface p-4">
                  {settings.contact_phone && (
                    <a
                      href={`tel:${settings.contact_phone}`}
                      className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      <Phone className="size-3.5 text-accent" />
                      {settings.contact_phone}
                    </a>
                  )}
                  {settings.contact_email && (
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      <Mail className="size-3.5 text-accent" />
                      {settings.contact_email}
                    </a>
                  )}
                  <Button
                    asChild
                    className="w-full bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
                  >
                    {isInternalCta ? (
                      <Link to={headerCtaUrl} onClick={() => setOpen(false)}>
                        <Building2 className="mr-2 size-4" />
                        {headerCtaLabel}
                      </Link>
                    ) : (
                      <a href={headerCtaUrl} onClick={() => setOpen(false)}>
                        <Building2 className="mr-2 size-4" />
                        {headerCtaLabel}
                      </a>
                    )}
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
