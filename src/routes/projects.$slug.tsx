import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Calendar, MapPin, Briefcase, DollarSign } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { RichContent } from "@/components/site/RichContent";
import { getPageSeo, getProjectBySlug } from "@/lib/content.functions";
import { isFounderExperience, projectVisual } from "@/lib/content-visuals";
import { safePublicUrl } from "@/lib/safe-url";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ params }) => {
    const [project, seo] = await Promise.all([
      getProjectBySlug({ data: { slug: params.slug } }),
      getPageSeo({ data: { path: `/projects/${params.slug}` } }),
    ]);
    if (!project) throw notFound();
    return { project, seo };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: loaderData.seo?.title || `${loaderData.project.name} — MPU` },
          {
            name: "description",
            content: loaderData.seo?.description || loaderData.project.description,
          },
          { property: "og:title", content: loaderData.seo?.title || loaderData.project.name },
          {
            property: "og:description",
            content: loaderData.seo?.description || loaderData.project.description,
          },
          ...(loaderData.seo?.keywords
            ? [{ name: "keywords", content: loaderData.seo.keywords }]
            : []),
          ...(loaderData.seo?.no_index ? [{ name: "robots", content: "noindex, nofollow" }] : []),
          ...(safePublicUrl(loaderData.seo?.og_image_url || loaderData.project.image_url, false)
            ? [
                {
                  property: "og:image",
                  content: safePublicUrl(
                    loaderData.seo?.og_image_url || loaderData.project.image_url,
                    false,
                  ),
                },
                {
                  name: "twitter:image",
                  content: safePublicUrl(
                    loaderData.seo?.og_image_url || loaderData.project.image_url,
                    false,
                  ),
                },
              ]
            : []),
        ]
      : [],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-2xl font-bold">Proyek tidak ditemukan</h1>
        <Button asChild className="mt-6">
          <Link to="/projects">Kembali ke Portfolio</Link>
        </Button>
      </div>
    </SiteLayout>
  ),
  component: ProjectDetail,
});

function ProjectDetail() {
  const { project } = Route.useLoaderData();
  const founderExperience = isFounderExperience(project);
  return (
    <SiteLayout>
      <section className="relative isolate">
        <ContentImage
          src={projectVisual(project.slug, project.image_url)}
          alt={project.name}
          width={1920}
          height={1080}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative container-page flex min-h-[60vh] flex-col justify-end py-16 text-primary-foreground">
          <Badge className="w-fit bg-accent text-accent-foreground hover:bg-accent">
            {founderExperience ? "Pengalaman Pendiri" : project.category}
          </Badge>
          <h1 className="mt-4 text-3xl font-bold md:text-5xl lg:text-6xl max-w-4xl">
            {project.name}
          </h1>
          {project.location && <p className="mt-3 max-w-2xl opacity-85">{project.location}</p>}
        </div>
      </section>

      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-2xl font-bold">
              {founderExperience ? "Ringkasan Pengalaman" : "Ringkasan Proyek"}
            </h2>
            <RichContent
              value={project.description}
              className="mt-4 text-lg leading-relaxed text-muted-foreground"
            />

            {project.scope && (
              <>
                <h3 className="mt-10 text-xl font-bold">
                  {founderExperience ? "Lingkup Pengalaman" : "Lingkup Pekerjaan"}
                </h3>
                <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
                  {project.scope}
                </p>
              </>
            )}
          </div>
          <aside className="lg:col-span-4">
            <div className="rounded-lg border border-border bg-surface p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                {founderExperience ? "Informasi Pengalaman" : "Informasi Proyek"}
              </h3>
              <dl className="mt-5 space-y-4 text-sm">
                {project.client && <Fact icon={Briefcase} label="Klien" value={project.client} />}
                {project.location && <Fact icon={MapPin} label="Lokasi" value={project.location} />}
                {project.year && (
                  <Fact icon={Calendar} label="Tahun Selesai" value={String(project.year)} />
                )}
                {project.value && (
                  <Fact icon={DollarSign} label="Nilai Proyek" value={project.value} />
                )}
              </dl>
            </div>
          </aside>
        </div>
        <div className="container-page mt-10">
          <Button asChild variant="ghost">
            <Link to="/projects">
              <ArrowLeft className="mr-2 size-4" /> Semua Proyek
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 text-accent" />
      <div>
        <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
        <dd className="font-semibold">{value}</dd>
      </div>
    </div>
  );
}
