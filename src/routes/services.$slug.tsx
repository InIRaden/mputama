import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { RichContent } from "@/components/site/RichContent";
import { getPageSeo, getServiceBySlug, listProjects } from "@/lib/content.functions";
import { projectVisual, serviceVisual } from "@/lib/content-visuals";
import { safePublicUrl } from "@/lib/safe-url";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params }) => {
    const [service, projects, seo] = await Promise.all([
      getServiceBySlug({ data: { slug: params.slug } }),
      listProjects(),
      getPageSeo({ data: { path: `/services/${params.slug}` } }),
    ]);
    if (!service) throw notFound();
    return { service, projects, seo };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.seo?.title || `${loaderData.service.title} — MPU` },
          {
            name: "description",
            content: loaderData.seo?.description || loaderData.service.short_description,
          },
          {
            property: "og:title",
            content: loaderData.seo?.title || `${loaderData.service.title} — MPU`,
          },
          {
            property: "og:description",
            content: loaderData.seo?.description || loaderData.service.short_description,
          },
          ...(loaderData.seo?.keywords
            ? [{ name: "keywords", content: loaderData.seo.keywords }]
            : []),
          ...(safePublicUrl(loaderData.seo?.og_image_url, false)
            ? [
                {
                  property: "og:image",
                  content: safePublicUrl(loaderData.seo?.og_image_url, false),
                },
              ]
            : []),
          ...(loaderData.seo?.no_index ? [{ name: "robots", content: "noindex, nofollow" }] : []),
        ]
      : [],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-bold">Layanan tidak ditemukan</h1>
        <Button asChild className="mt-6">
          <Link to="/services">Kembali ke Layanan</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  component: ServiceDetail,
});

function ServiceDetail() {
  const { service, projects } = Route.useLoaderData();
  const related = projects
    .filter((project) => project.category.toLowerCase().includes(service.title.toLowerCase()))
    .slice(0, 3);
  return (
    <SiteLayout>
      <PageHeader eyebrow="Layanan" title={service.title} description={service.short_description} />
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ContentImage
              src={serviceVisual(service.slug, service.image_url)}
              alt={`Ilustrasi ${service.title}`}
              width={1280}
              height={720}
              className="mb-8 aspect-video w-full rounded-xl object-cover shadow-[var(--shadow-card)]"
            />
            <RichContent
              value={service.description}
              className="text-lg leading-relaxed text-muted-foreground"
            />
            <h3 className="mt-10 text-xl font-bold">Kapabilitas Utama</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {service.capabilities.map((c: string) => (
                <li
                  key={c}
                  className="flex items-start gap-2.5 rounded-md border border-border/60 bg-surface p-4"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" />
                  <span className="font-medium">{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="lg:col-span-4">
            <Card className="bg-primary text-primary-foreground border-0">
              <CardContent className="p-7">
                <h3 className="text-lg font-bold">Tertarik dengan layanan ini?</h3>
                <p className="mt-2 text-sm opacity-85">
                  Tim kami siap mendiskusikan kebutuhan dan ruang lingkup pekerjaan Anda.
                </p>
                <Button
                  asChild
                  className="mt-5 w-full bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  <Link to="/contact">Hubungi Tim</Link>
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-y bg-surface">
          <div className="container-page">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold md:text-3xl">Proyek Terkait</h2>
              <Link to="/projects" className="text-sm font-semibold text-primary hover:text-accent">
                Lihat semua →
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <Link key={p.slug} to="/projects/$slug" params={{ slug: p.slug }} className="group">
                  <Card className="h-full overflow-hidden border-border/60">
                    <div className="aspect-[4/3] overflow-hidden">
                      <ContentImage
                        src={projectVisual(p.slug, p.image_url)}
                        alt={p.name}
                        width={1280}
                        height={800}
                        loading="lazy"
                        className="size-full object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <CardContent className="p-5">
                      <Badge variant="outline" className="border-accent text-accent">
                        {p.category}
                      </Badge>
                      <h3 className="mt-3 font-bold leading-snug group-hover:text-accent">
                        {p.name}
                      </h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="container-page pb-16">
        <Button asChild variant="ghost">
          <Link to="/services">
            <ArrowLeft className="mr-2 size-4" /> Semua Layanan
          </Link>
        </Button>
      </div>
    </SiteLayout>
  );
}
