import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { SERVICES } from "@/lib/site-data";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Layanan — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content:
          "Konstruksi, infrastruktur, EPC, industrial services, procurement, dan project management consultancy.",
      },
      { property: "og:title", content: "Layanan MPU" },
      {
        property: "og:description",
        content: "Solusi rekayasa end-to-end untuk pembangunan Indonesia.",
      },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Layanan"
        title="Solusi rekayasa end-to-end."
        description="Dari pra-studi hingga commissioning — MPU menyediakan kapabilitas terintegrasi untuk proyek skala nasional."
      />
      <section className="section-y">
        <div className="container-page grid gap-6 md:grid-cols-2">
          {SERVICES.map((s) => (
            <Link key={s.slug} to="/services/$slug" params={{ slug: s.slug }}>
              <Card className="group h-full border-border/60 transition hover:border-accent hover:shadow-[var(--shadow-card)]">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold group-hover:text-accent">{s.title}</h3>
                  <p className="mt-3 text-muted-foreground">{s.description}</p>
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
                  <span className="mt-6 inline-flex items-center text-sm font-semibold text-primary group-hover:text-accent">
                    Pelajari selengkapnya <ArrowRight className="ml-1 size-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
