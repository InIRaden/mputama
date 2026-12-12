import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { ContentImage } from "@/components/site/ContentImage";
import { listServices } from "@/lib/content.functions";
import { serviceVisual } from "@/lib/content-visuals";

export const Route = createFileRoute("/services/")({
  loader: () => listServices(),
  component: ServicesPage,
});

function ServicesPage() {
  const services = Route.useLoaderData();
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Layanan"
        title="Pemasangan jaringan listrik dan layanan pendukung."
        description="Pemasangan jaringan listrik menjadi layanan utama kami, didukung ruang lingkup usaha lain yang dikembangkan sesuai kesiapan, perizinan, dan kebutuhan pelanggan."
      />
      <section className="section-y">
        <div className="container-page grid gap-6 md:grid-cols-2">
          {services.map((s) => (
            <Link
              key={s.slug}
              to="/services/$slug"
              params={{ slug: s.slug }}
              className="block h-full"
            >
              <Card className="group flex h-full flex-col overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
                <div className="aspect-[16/9] overflow-hidden bg-muted">
                  <ContentImage
                    src={serviceVisual(s.slug, s.image_url)}
                    alt={`Ilustrasi ${s.title}`}
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <CardContent className="flex flex-1 flex-col p-7 md:p-8">
                  <h3 className="text-xl font-bold leading-snug transition-colors group-hover:text-accent">
                    {s.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {s.short_description}
                  </p>
                  {s.capabilities.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {s.capabilities.map((c) => (
                        <span
                          key={c}
                          className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="mt-auto inline-flex items-center pt-6 text-sm font-semibold text-primary transition-colors group-hover:text-accent">
                    Pelajari selengkapnya{" "}
                    <ArrowRight className="ml-1.5 size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        {services.length === 0 && (
          <div className="container-page rounded-xl border border-dashed border-border py-14 text-center text-muted-foreground">
            Informasi layanan sedang diperbarui. Silakan hubungi kami untuk mendiskusikan kebutuhan
            Anda.
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
