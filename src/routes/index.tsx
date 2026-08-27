import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Construction,
  Quote,
  Code2,
  Package,
  Radio,
  SolarPanel,
  Truck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { getHomeData } from "@/lib/content.functions";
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

function HomePage() {
  const { services, projects, articles, testimonials, partners, stats, settings, banner } =
    Route.useLoaderData();
  const featured = projects.filter((p) => p.featured);
  const heroTitle = banner?.title || settings.hero_title;
  const heroDescription = banner?.subtitle || settings.hero_description;
  const primaryLabel = banner?.cta_label || settings.hero_primary_label;
  const primaryUrl = safePublicUrl(banner?.cta_url || settings.hero_primary_url) || "/services";
  const secondaryUrl = safePublicUrl(settings.hero_secondary_url) || "/contact";

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <ContentImage
          src={banner?.image_url || heroElectricalImage}
          alt={heroTitle}
          width={1920}
          height={1080}
          className="absolute inset-0 size-full object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative container-page flex min-h-[78vh] flex-col justify-end py-20 text-primary-foreground md:min-h-[88vh] md:py-28">
          <div className="max-w-3xl">
            <span className="eyebrow">{settings.hero_eyebrow}</span>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] md:text-6xl lg:text-7xl">
              {heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed opacity-90 md:text-lg">
              {heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <a href={primaryUrl}>
                  {primaryLabel} <ArrowRight className="ml-1.5 size-4" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <a href={secondaryUrl}>{settings.hero_secondary_label}</a>
              </Button>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        {stats.length > 0 && (
          <div className="relative border-y border-white/10 bg-primary/85 backdrop-blur text-primary-foreground">
            <div className="container-page grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-3xl font-bold text-accent md:text-4xl">{s.value}</div>
                  <div className="mt-1 text-xs uppercase tracking-wider opacity-75 md:text-sm md:normal-case md:tracking-normal">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* INTRO */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="eyebrow">Tentang MPU</span>
            <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
              Mitra untuk kebutuhan instalasi jaringan listrik Anda.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
              {settings.company_description}
            </p>
            <Button asChild variant="link" className="mt-6 h-auto p-0 text-primary">
              <Link to="/about">
                Pelajari Profil Perusahaan <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      {services.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="eyebrow">Layanan Inti</span>
                <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                  Pemasangan jaringan listrik dan layanan pendukung sesuai kebutuhan Anda.
                </h2>
              </div>
              <Button asChild variant="outline">
                <Link to="/services">
                  Semua Layanan <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => {
                const Icon = SERVICE_ICONS[s.slug] ?? Building2;
                return (
                  <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }}>
                    <Card className="group h-full border-border/60 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
                      <CardContent className="p-7">
                        <div className="grid size-12 place-items-center rounded-md bg-primary text-primary-foreground transition group-hover:bg-accent group-hover:text-accent-foreground">
                          <Icon className="size-5" />
                        </div>
                        <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {s.short_description}
                        </p>
                        <span className="mt-5 inline-flex items-center text-xs font-semibold uppercase tracking-wider text-primary group-hover:text-accent">
                          Selengkapnya <ArrowRight className="ml-1 size-3.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* PROJECTS */}
      {featured.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="eyebrow">Proyek Pilihan</span>
                <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                  Karya yang menggerakkan Indonesia.
                </h2>
              </div>
              <Button asChild variant="outline">
                <Link to="/projects">
                  Semua Proyek <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <Link key={p.slug} to="/projects/$slug" params={{ slug: p.slug }} className="group">
                  <Card className="h-full overflow-hidden border-border/60 transition hover:shadow-[var(--shadow-card)]">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <ContentImage
                        src={projectVisual(p.slug, p.image_url)}
                        alt={p.name}
                        width={1280}
                        height={800}
                        loading="lazy"
                        className="size-full object-cover transition duration-700 group-hover:scale-105"
                      />
                      <Badge className="absolute left-4 top-4 bg-accent text-accent-foreground hover:bg-accent">
                        {p.category}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">
                        {[p.client, p.year].filter(Boolean).join(" · ")}
                      </div>
                      <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-accent">
                        {p.name}
                      </h3>
                      {p.location && (
                        <p className="mt-2 text-sm text-muted-foreground">{p.location}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* NEWS */}
      {articles.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Wawasan Terbaru</span>
                <h2 className="mt-3 text-3xl font-bold md:text-4xl">Informasi praktis dari MPU.</h2>
              </div>
              <Button asChild variant="outline">
                <Link to="/news">
                  Semua Berita <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.slice(0, 3).map((a) => (
                <Link key={a.slug} to="/news/$slug" params={{ slug: a.slug }} className="group">
                  <Card className="h-full overflow-hidden border-border/60">
                    <div className="aspect-[16/10] overflow-hidden">
                      <ContentImage
                        src={articleVisual(a.slug, a.image_url)}
                        alt={a.title}
                        width={1280}
                        height={800}
                        loading="lazy"
                        className="size-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                        <Badge variant="outline" className="border-accent text-accent">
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
                      <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-accent">
                        {a.title}
                      </h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PARTNERS */}
      {partners.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="text-center">
              <span className="eyebrow">Mitra Strategis</span>
              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                Kolaborasi yang mendukung pekerjaan kami.
              </h2>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-x-6 gap-y-8 sm:grid-cols-4 md:grid-cols-6">
              {partners.map((p) => (
                <div
                  key={p.id}
                  className="grid h-16 place-items-center rounded-md border border-border/60 bg-card px-3 text-center text-sm font-semibold text-muted-foreground transition hover:border-accent hover:text-foreground"
                >
                  {p.logo_url ? (
                    <ContentImage
                      src={p.logo_url}
                      alt={p.name}
                      className="max-h-10 max-w-full object-contain"
                    />
                  ) : (
                    p.name
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="section-y bg-brand-gradient text-primary-foreground">
          <div className="container-page">
            <div className="max-w-2xl">
              <span className="eyebrow">Testimoni</span>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">Suara para mitra kami.</h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg border border-white/10 bg-white/5 p-7 backdrop-blur"
                >
                  <Quote className="size-7 text-accent" />
                  <p className="mt-4 text-sm leading-relaxed opacity-90">"{t.quote}"</p>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <div className="font-semibold">{t.name}</div>
                    {(t.role || t.company) && (
                      <div className="text-xs opacity-75">
                        {[t.role, t.company].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-y">
        <div className="container-page">
          <div className="overflow-hidden rounded-xl bg-primary p-10 text-primary-foreground md:p-16">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-8">
                <span className="eyebrow">Konsultasi Proyek</span>
                <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                  Mari diskusikan kebutuhan proyek Anda dengan tim kami.
                </h2>
                <p className="mt-3 max-w-2xl opacity-85">
                  Sampaikan ruang lingkup, target, dan kebutuhan proyek Anda melalui formulir
                  kontak.
                </p>
              </div>
              <div className="md:col-span-4 md:text-right">
                <Button
                  asChild
                  size="lg"
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  <Link to="/contact">
                    Mulai Diskusi <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
