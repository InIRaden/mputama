import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ARTICLES } from "@/lib/site-data";

export const Route = createFileRoute("/news/")({
  head: () => ({
    meta: [
      { title: "Berita & Artikel — PT Mahesa Pilar Utama" },
      {
        name: "description",
        content: "Berita perusahaan, update proyek, dan publikasi terbaru dari MPU.",
      },
      { property: "og:title", content: "Berita MPU" },
      { property: "og:description", content: "Kabar terbaru dari PT Mahesa Pilar Utama." },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  const [featured, ...rest] = ARTICLES;
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Berita"
        title="Berita & Artikel."
        description="Update terbaru dari ruang redaksi korporat MPU."
      />
      <section className="section-y">
        <div className="container-page">
          <Link to="/news/$slug" params={{ slug: featured.slug }} className="group block">
            <Card className="overflow-hidden border-border/60">
              <div className="grid md:grid-cols-2">
                <div className="aspect-[16/10] overflow-hidden md:aspect-auto">
                  <img
                    src={featured.image}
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
                    {new Date(featured.date).toLocaleDateString("id-ID", { dateStyle: "long" })} ·{" "}
                    {featured.author}
                  </div>
                </CardContent>
              </div>
            </Card>
          </Link>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => (
              <Link key={a.slug} to="/news/$slug" params={{ slug: a.slug }} className="group">
                <Card className="h-full overflow-hidden border-border/60">
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={a.image}
                      alt={a.title}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="size-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-6">
                    <Badge variant="outline" className="border-accent text-accent">
                      {a.category}
                    </Badge>
                    <h3 className="mt-3 text-lg font-bold leading-snug group-hover:text-accent">
                      {a.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{a.excerpt}</p>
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
