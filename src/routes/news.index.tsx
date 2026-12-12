import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ContentImage } from "@/components/site/ContentImage";
import { listArticles } from "@/lib/content.functions";
import { articleVisual } from "@/lib/content-visuals";

export const Route = createFileRoute("/news/")({
  loader: () => listArticles(),
  component: NewsPage,
});

function NewsPage() {
  const [featured, ...rest] = Route.useLoaderData();
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Wawasan"
        title="Artikel & Informasi."
        description="Informasi praktis seputar kelistrikan, bangunan, energi, dan ruang lingkup layanan PT Mahesa Pilar Utama."
      />
      <section className="section-y">
        <div className="container-page">
          {featured ? (
            <Link to="/news/$slug" params={{ slug: featured.slug }} className="group block">
              <Card className="overflow-hidden border-border/60">
                <div className="grid md:grid-cols-2">
                  <div className="aspect-[16/10] overflow-hidden md:aspect-auto">
                    <ContentImage
                      src={articleVisual(featured.slug, featured.image_url)}
                      alt={featured.title}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="size-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="flex flex-col justify-center p-8 md:p-12">
                    <Badge variant="outline" className="w-fit border-accent text-accent">
                      {featured.category}
                    </Badge>
                    <h2 className="mt-4 text-2xl font-bold leading-snug md:text-3xl group-hover:text-accent">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
                    <div className="mt-5 text-sm text-muted-foreground">
                      {new Date(featured.published_at).toLocaleDateString("id-ID", {
                        dateStyle: "long",
                      })}{" "}
                      · {featured.author}
                    </div>
                  </CardContent>
                </div>
              </Card>
            </Link>
          ) : (
            <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
              Belum ada berita yang dipublikasikan.
            </div>
          )}

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => (
              <Link
                key={a.slug}
                to="/news/$slug"
                params={{ slug: a.slug }}
                className="group block h-full"
              >
                <Card className="flex h-full flex-col overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-card)]">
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
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                      {a.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {a.excerpt}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
