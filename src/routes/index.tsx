import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  CheckCircle2,
  Code2,
  Construction,
  MapPin,
  Package,
  Quote,
  Radio,
  SolarPanel,
  Truck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { LandingCustomSectionRenderer } from "@/components/site/LandingCustomSectionRenderer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { DEFAULT_LANDING_SECTIONS_ORDER, getHomeData } from "@/lib/content.functions";
import { safePublicUrl } from "@/lib/safe-url";
import { articleVisual, heroElectricalImage, projectVisual } from "@/lib/content-visuals";

export const Route = createFileRoute("/")({
  loader: () => getHomeData(),
  component: HomePage,
});

const SERVICE_ICONS: Record<string, typeof Building2> = {
  "pemasangan-jaringan-listrik-bangunan": Building2,
  "perbaikan-pemeliharaan-jaringan-listrik": Wrench,
  "instalasi-listrik-tegangan-rendah": Zap,
  "sistem-fotovoltaik": SolarPanel,
  "penyimpanan-daya-pengisi-daya-listrik": BatteryCharging,
  "jaringan-listrik-infrastruktur-sipil": Construction,
  "aktivitas-arsitektural-manajemen-konstruksi": Building2,
  "pemasangan-jaringan-telekomunikasi": Radio,
  "konstruksi-renovasi-gedung": Construction,
  "pengadaan-perdagangan-besar": Package,
  "aktivitas-kurir-pengiriman": Truck,
  "penyediaan-tenaga-kerja-sdm": Users,
  "pengembangan-perangkat-lunak": Code2,
};

function SmartButtonLink({
  href,
  children,
  className,
  variant = "default",
  size = "lg",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: "default" | "outline" | "link" | "secondary";
  size?: "default" | "sm" | "lg";
}) {
  const safeHref = safePublicUrl(href) || "/";
  const isInternal = safeHref.startsWith("/");
  return (
    <Button asChild size={size} variant={variant} className={className}>
      {isInternal ? (
        <Link to={safeHref}>{children}</Link>
      ) : (
        <a href={safeHref} target="_blank" rel="noreferrer">
          {children}
        </a>
      )}
    </Button>
  );
}

function HomePage() {
  const { services, projects, articles, testimonials, partners, stats, settings, banner } =
    Route.useLoaderData();

  const featuredProjects = projects.filter((p) => p.featured);
  const nonFeaturedProjects = projects.filter((p) => !p.featured);
  const featured =
    featuredProjects.length >= 3
      ? featuredProjects
      : [...featuredProjects, ...nonFeaturedProjects].slice(0, Math.min(3, projects.length));
  const heroTitle = banner?.title || settings.hero_title;
  const heroDescription = banner?.subtitle || settings.hero_description;
  const heroImage = banner?.image_url || settings.hero_image_url || heroElectricalImage;
  const heroVideo = safePublicUrl(settings.hero_video_url);
  const primaryLabel = banner?.cta_label || settings.hero_primary_label;
  const primaryUrl = safePublicUrl(banner?.cta_url || settings.hero_primary_url) || "/services";
  const secondaryLabel = settings.hero_secondary_label;
  const secondaryUrl = safePublicUrl(settings.hero_secondary_url) || "/contact";

  const heroHeightClass =
    settings.hero_height === "compact"
      ? "min-h-[62vh] md:min-h-[68vh]"
      : settings.hero_height === "tall"
        ? "min-h-[84vh] md:min-h-[92vh]"
        : "min-h-[72vh] md:min-h-[82vh]";
  const isHeroCenter = settings.hero_alignment === "center";

  const hiddenSet = new Set(settings.landing_sections_hidden);
  const customMap = new Map(
    settings.landing_custom_sections.map((section) => [section.id, section]),
  );

  // Merge configured order with any custom sections that might not yet be listed in order
  const baseOrder =
    settings.landing_sections_order.length > 0
      ? settings.landing_sections_order
      : DEFAULT_LANDING_SECTIONS_ORDER;
  const seen = new Set<string>(baseOrder);
  const extraCustomIds = settings.landing_custom_sections
    .map((section) => `custom:${section.id}` as const)
    .filter((id) => !seen.has(id));
  const orderedSections = [...baseOrder, ...extraCustomIds];

  const renderSection = (sectionId: string): ReactNode => {
    if (hiddenSet.has(sectionId)) return null;

    if (sectionId.startsWith("custom:")) {
      const customId = sectionId.slice("custom:".length);
      const customSection = customMap.get(customId);
      if (!customSection) return null;
      return <LandingCustomSectionRenderer key={sectionId} section={customSection} />;
    }

    switch (sectionId) {
      case "hero":
        return (
          <section key="hero" className="relative isolate overflow-hidden bg-primary">
            {heroVideo ? (
              <video
                src={heroVideo}
                poster={safePublicUrl(heroImage) || undefined}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <ContentImage
                src={heroImage}
                alt={heroTitle}
                width={1920}
                height={1080}
                className="absolute inset-0 size-full object-cover"
                loading="eager"
                fetchPriority="high"
              />
            )}
            <div className="absolute inset-0 bg-hero-overlay" />
            <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-25" />

            <div
              className={`relative container-page flex flex-col justify-end py-16 text-primary-foreground md:py-24 ${heroHeightClass} ${
                isHeroCenter ? "items-center justify-center text-center" : ""
              }`}
            >
              <div className={isHeroCenter ? "max-w-4xl" : "max-w-3xl"}>
                {settings.hero_eyebrow && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent backdrop-blur-sm">
                    <span className="size-1.5 rounded-full bg-accent" />
                    {settings.hero_eyebrow}
                  </span>
                )}
                <h1 className="mt-5 text-4xl font-bold leading-[1.06] tracking-tight md:text-6xl lg:text-[4rem]">
                  {heroTitle}
                </h1>
                {heroDescription && (
                  <p
                    className={`mt-5 text-base leading-relaxed text-primary-foreground/85 md:text-lg ${
                      isHeroCenter ? "mx-auto max-w-2xl" : "max-w-xl"
                    }`}
                  >
                    {heroDescription}
                  </p>
                )}
                <div
                  className={`mt-8 flex flex-wrap gap-3 ${isHeroCenter ? "justify-center" : ""}`}
                >
                  {primaryLabel && (
                    <SmartButtonLink
                      href={primaryUrl}
                      className="bg-accent font-semibold text-accent-foreground shadow-md hover:bg-accent/90"
                    >
                      {primaryLabel} <ArrowRight className="ml-1.5 size-4" />
                    </SmartButtonLink>
                  )}
                  {secondaryLabel && (
                    <SmartButtonLink
                      href={secondaryUrl}
                      variant="outline"
                      className="border-white/30 bg-white/10 font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
                    >
                      {secondaryLabel}
                    </SmartButtonLink>
                  )}
                </div>
              </div>
            </div>

            {stats.length > 0 && (
              <div className="relative border-t border-white/15 bg-primary/90 text-primary-foreground backdrop-blur-md">
                <div
                  className={`container-page grid grid-cols-2 divide-white/10 py-7 md:divide-x ${
                    stats.length === 2
                      ? "md:grid-cols-2"
                      : stats.length === 3
                        ? "md:grid-cols-3"
                        : "md:grid-cols-4"
                  }`}
                >
                  {stats.map((s, idx) => (
                    <div
                      key={`${s.label}-${idx}`}
                      className={`py-2 ${idx > 0 ? "md:pl-8" : ""} md:pr-6`}
                    >
                      <div className="text-3xl font-bold tracking-tight text-accent md:text-4xl">
                        {s.value}
                      </div>
                      <div className="mt-1 text-xs font-medium uppercase tracking-wider text-primary-foreground/80 md:text-sm md:normal-case md:tracking-normal">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        );

      case "intro":
        return (
          <section key="intro" className="section-y bg-background">
            <div className="container-page">
              <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                  <span className="eyebrow">{settings.landing_intro_eyebrow}</span>
                  <h2 className="mt-3 text-3xl font-bold leading-[1.15] tracking-tight md:text-4xl">
                    {settings.landing_intro_title}
                  </h2>
                </div>
                <div className="border-l-2 border-accent/40 pl-6 lg:col-span-7">
                  <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
                    {settings.landing_intro_description || settings.company_description}
                  </p>
                  {settings.landing_intro_highlights.length > 0 && (
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {settings.landing_intro_highlights.map((item, idx) => (
                        <div
                          key={`${item.title}-${idx}`}
                          className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-surface p-4"
                        >
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
                          <div>
                            <div className="text-sm font-semibold text-foreground">
                              {item.title}
                            </div>
                            {item.desc && (
                              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                                {item.desc}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-6">
                    <SmartButtonLink
                      href={settings.landing_intro_cta_url}
                      variant="link"
                      size="default"
                      className="h-auto p-0 font-semibold text-primary hover:text-accent"
                    >
                      {settings.landing_intro_cta_label} <ArrowRight className="ml-1.5 size-4" />
                    </SmartButtonLink>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "services":
        if (services.length === 0) return null;
        return (
          <section key="services" className="section-y bg-surface">
            <div className="container-page">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <span className="eyebrow">{settings.landing_services_eyebrow}</span>
                  <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
                    {settings.landing_services_title}
                  </h2>
                  {settings.landing_services_subtitle && (
                    <p className="mt-3 text-base text-muted-foreground">
                      {settings.landing_services_subtitle}
                    </p>
                  )}
                </div>
                <Button asChild variant="outline" className="shrink-0">
                  <Link to="/services">
                    {settings.landing_services_cta_label} <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {services.map((s) => {
                  const Icon = SERVICE_ICONS[s.slug] ?? Building2;
                  return (
                    <Link
                      key={s.slug}
                      to="/services/$slug"
                      params={{ slug: s.slug }}
                      className="block h-full"
                    >
                      <Card className="group relative flex h-full flex-col overflow-hidden border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
                        <div className="h-1 w-full bg-transparent transition-colors duration-300 group-hover:bg-accent" />
                        <CardContent className="flex flex-1 flex-col p-6 md:p-7">
                          <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-foreground">
                            <Icon className="size-5" />
                          </div>
                          <h3 className="mt-5 text-lg font-bold leading-snug text-foreground group-hover:text-primary">
                            {s.title}
                          </h3>
                          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                            {s.short_description}
                          </p>
                          <span className="mt-6 inline-flex items-center text-xs font-semibold uppercase tracking-wider text-primary transition-colors group-hover:text-accent">
                            Selengkapnya{" "}
                            <ArrowRight className="ml-1.5 size-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case "projects":
        if (featured.length === 0) return null;
        return (
          <section key="projects" className="section-y bg-background">
            <div className="container-page">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <span className="eyebrow">{settings.landing_projects_eyebrow}</span>
                  <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
                    {settings.landing_projects_title}
                  </h2>
                  {settings.landing_projects_subtitle && (
                    <p className="mt-3 text-base text-muted-foreground">
                      {settings.landing_projects_subtitle}
                    </p>
                  )}
                </div>
                <Button asChild variant="outline" className="shrink-0">
                  <Link to="/projects">
                    {settings.landing_projects_cta_label} <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((p) => (
                  <Link
                    key={p.slug}
                    to="/projects/$slug"
                    params={{ slug: p.slug }}
                    className="group block h-full"
                  >
                    <Card className="flex h-full flex-col overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
                      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        <ContentImage
                          src={projectVisual(p.slug, p.image_url)}
                          alt={p.name}
                          width={1280}
                          height={800}
                          loading="lazy"
                          className="size-full object-cover transition duration-700 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
                        <Badge className="absolute left-4 top-4 bg-accent text-accent-foreground shadow-xs hover:bg-accent">
                          {p.category}
                        </Badge>
                      </div>
                      <CardContent className="flex flex-1 flex-col p-6">
                        {(p.client || p.year) && (
                          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {[p.client, p.year].filter(Boolean).join(" · ")}
                          </div>
                        )}
                        <h3 className="mt-2 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                          {p.name}
                        </h3>
                        {p.location && (
                          <p className="mt-auto flex items-start gap-1.5 pt-4 text-sm text-muted-foreground">
                            <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" />
                            <span>{p.location}</span>
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case "news":
        if (articles.length === 0) return null;
        return (
          <section key="news" className="section-y bg-surface">
            <div className="container-page">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <span className="eyebrow">{settings.landing_news_eyebrow}</span>
                  <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
                    {settings.landing_news_title}
                  </h2>
                  {settings.landing_news_subtitle && (
                    <p className="mt-3 text-base text-muted-foreground">
                      {settings.landing_news_subtitle}
                    </p>
                  )}
                </div>
                <Button asChild variant="outline" className="shrink-0">
                  <Link to="/news">
                    {settings.landing_news_cta_label} <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.slice(0, 3).map((a) => (
                  <Link
                    key={a.slug}
                    to="/news/$slug"
                    params={{ slug: a.slug }}
                    className="group block h-full"
                  >
                    <Card className="flex h-full flex-col overflow-hidden border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
                      <div className="aspect-[16/10] overflow-hidden bg-muted">
                        <ContentImage
                          src={articleVisual(a.slug, a.image_url)}
                          alt={a.title}
                          width={1280}
                          height={800}
                          loading="lazy"
                          className="size-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      </div>
                      <CardContent className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className="border-accent/60 text-accent">
                            {a.category}
                          </Badge>
                          <span>
                            {new Date(a.published_at).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                          {a.title}
                        </h3>
                        {a.excerpt && (
                          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                            {a.excerpt}
                          </p>
                        )}
                        <span className="mt-5 inline-flex items-center text-xs font-semibold uppercase tracking-wider text-primary group-hover:text-accent">
                          Baca Artikel{" "}
                          <ArrowRight className="ml-1.5 size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case "partners":
        if (partners.length === 0) return null;
        return (
          <section key="partners" className="section-y bg-background">
            <div className="container-page">
              <div className="mx-auto max-w-2xl text-center">
                <span className="eyebrow">{settings.landing_partners_eyebrow}</span>
                <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                  {settings.landing_partners_title}
                </h2>
                {settings.landing_partners_subtitle && (
                  <p className="mt-3 text-sm text-muted-foreground md:text-base">
                    {settings.landing_partners_subtitle}
                  </p>
                )}
              </div>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="grid h-20 w-40 place-items-center rounded-xl border border-border/70 bg-card px-4 text-center text-sm font-semibold text-muted-foreground shadow-2xs transition-all hover:border-accent hover:text-foreground hover:shadow-sm sm:w-44"
                  >
                    {p.logo_url ? (
                      <ContentImage
                        src={p.logo_url}
                        alt={p.name}
                        className="max-h-11 max-w-full object-contain opacity-85 transition hover:opacity-100"
                      />
                    ) : (
                      <span className="line-clamp-2">{p.name}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "testimonials":
        if (testimonials.length === 0) return null;
        return (
          <section
            key="testimonials"
            className="relative overflow-hidden section-y bg-brand-gradient text-primary-foreground"
          >
            <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-30" />
            <div className="relative container-page">
              <div className="max-w-2xl">
                <span className="eyebrow">{settings.landing_testimonials_eyebrow}</span>
                <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                  {settings.landing_testimonials_title}
                </h2>
                {settings.landing_testimonials_subtitle && (
                  <p className="mt-3 text-primary-foreground/80">
                    {settings.landing_testimonials_subtitle}
                  </p>
                )}
              </div>
              <div
                className={`mt-10 grid gap-6 ${
                  testimonials.length === 1
                    ? "max-w-2xl"
                    : testimonials.length === 2
                      ? "md:grid-cols-2"
                      : "md:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex h-full flex-col rounded-xl border border-white/15 bg-white/5 p-7 backdrop-blur-sm transition-colors hover:border-accent/50"
                  >
                    <Quote className="size-7 shrink-0 text-accent" />
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-primary-foreground/90">
                      "{t.quote}"
                    </p>
                    <div className="mt-6 border-t border-white/10 pt-4">
                      <div className="font-semibold">{t.name}</div>
                      {(t.role || t.company) && (
                        <div className="mt-0.5 text-xs text-primary-foreground/75">
                          {[t.role, t.company].filter(Boolean).join(" · ")}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "cta":
        return (
          <section key="cta" className="section-y bg-background">
            <div className="container-page">
              <div className="relative isolate overflow-hidden rounded-2xl bg-brand-gradient p-8 text-primary-foreground shadow-[var(--shadow-elegant)] md:p-14 lg:p-16">
                <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-40" />
                <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-accent/20 blur-3xl" />
                <div className="relative grid items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <span className="eyebrow">{settings.landing_cta_eyebrow}</span>
                    <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
                      {settings.landing_cta_title}
                    </h2>
                    {settings.landing_cta_description && (
                      <p className="mt-3 max-w-2xl text-base leading-relaxed text-primary-foreground/85">
                        {settings.landing_cta_description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                    <SmartButtonLink
                      href={settings.landing_cta_button_url}
                      className="bg-accent font-semibold text-accent-foreground shadow-md hover:bg-accent/90"
                    >
                      {settings.landing_cta_button_label} <ArrowRight className="ml-1.5 size-4" />
                    </SmartButtonLink>
                    {settings.landing_cta_secondary_label && (
                      <SmartButtonLink
                        href={settings.landing_cta_secondary_url || "/services"}
                        variant="outline"
                        className="border-white/30 bg-white/10 font-semibold text-white hover:bg-white/20 hover:text-white"
                      >
                        {settings.landing_cta_secondary_label}
                      </SmartButtonLink>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <SiteLayout>{orderedSections.map((sectionId) => renderSection(sectionId))}</SiteLayout>;
}
